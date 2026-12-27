import { ELEV_HYSTERESIS_M, ELEV_SMOOTHING_WINDOW_S, MOVING_SPEED_MPS } from '../../../constants/tracking';
import {
  type ActivityType,
  analyzeTrack,
  type BoundingBox,
  boundingBoxOf,
  DomainError,
  elevationGain,
  pointsOf,
  simplify,
  type Split,
  type Track,
} from '../../../shared-kernel';
import type {
  ActivityDeleted,
  ActivityOrigin,
  ActivityRecorded,
  ActivityRenamed,
  ActivityTrackCorrected,
} from '../contract';
import { acceptRoute, estimatedMovingS, type Gap, type GapRoute, routableGaps } from './gap-route';

export interface ActivitySummary {
  readonly distanceM: number;
  readonly movingS: number;
  readonly elapsedS: number;
  readonly elevGainM: number | null;
  readonly splits: readonly Split[];
}

export interface ActivityState {
  readonly id: string;
  readonly type: ActivityType;
  readonly name: string;
  readonly startedAt: number;
  readonly endedAt: number;
  readonly summary: ActivitySummary;
  readonly bbox: BoundingBox | null;
  readonly preview: readonly [number, number][];
  /** Segment numbers that began with a manual Resume; null when unknown (older or imported activity). */
  readonly resumedSegments: readonly number[] | null;
  /** IANA zone the phone was in when the Activity was saved; null when unknown. Never changes afterwards. */
  readonly timeZone: string | null;
  /** When the Turfer last renamed it; null: never (the name is the default one or came with an import). */
  readonly renamedAt: number | null;
}

type ActivityEvent = ActivityRecorded | ActivityDeleted | ActivityTrackCorrected | ActivityRenamed;

/** Longest Activity name, in UTF-16 code units after trimming (the server checks the same). */
export const ACTIVITY_NAME_MAX_LENGTH = 80;

/**
 * What is wrong with a proposed Activity name, or null when it is fine: names are trimmed, and must
 * be 1–80 characters. Exposed so a rename form can say why before it calls RenameActivity.
 */
export function activityNameProblem(name: string): 'empty' | 'too-long' | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'empty';
  }
  return trimmed.length > ACTIVITY_NAME_MAX_LENGTH ? 'too-long' : null;
}

function validName(name: string): string {
  if (activityNameProblem(name) != null) {
    throw new DomainError('activity.invalid-name');
  }
  return name.trim();
}

/** An IANA zone as reported by the phone (1–64 characters), or null. */
function validTimeZone(tz: string | null | undefined): string | null {
  const t = tz?.trim();
  return t && t.length <= 64 ? t : null;
}

/** When in the day an Activity began (the device's local time), for its default name. */
export type PartOfDay = 'morning' | 'afternoon' | 'evening' | 'night';

/**
 * The words of a default Activity name: "Morning run" for (morning, run). The app passes them in the
 * language active when the Activity is created (core stays free of i18n); the name is then stored
 * and never rewritten.
 */
export type DefaultNameWords = (partOfDay: PartOfDay, type: ActivityType) => string;

const PART_EN: Record<PartOfDay, string> = {
  morning: 'Morning',
  afternoon: 'Afternoon',
  evening: 'Evening',
  night: 'Night',
};
const TYPE_EN: Record<ActivityType, string> = { walk: 'walk', run: 'run', cycle: 'ride' };

/** Core's own words (the API and every caller that passes none): "Morning run", "Night ride". */
export const ENGLISH_DEFAULT_NAME_WORDS: DefaultNameWords = (part, type) => `${PART_EN[part]} ${TYPE_EN[type]}`;

/** Night before 05:00 and from 21:00, morning to 12:00, afternoon to 17:00, evening to 21:00 (local time). */
export function partOfDay(startedAt: number): PartOfDay {
  const h = new Date(startedAt).getHours();
  return h < 5 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night';
}

/**
 * The name a new Activity gets. Words that throw or give an unusable name (empty, too long) fall
 * back to English: a translation never stops an Activity from being saved.
 */
export function defaultName(
  type: ActivityType,
  startedAt: number,
  words: DefaultNameWords = ENGLISH_DEFAULT_NAME_WORDS
): string {
  const part = partOfDay(startedAt);
  if (words !== ENGLISH_DEFAULT_NAME_WORDS) {
    try {
      const name = words(part, type);
      if (typeof name === 'string' && activityNameProblem(name) == null) {
        return name.trim();
      }
    } catch {
      // fall through to English
    }
  }
  return ENGLISH_DEFAULT_NAME_WORDS(part, type);
}

/** Aggregate root of the Activity Log: a finished, saved recording or an imported track. */
export class Activity {
  private events: ActivityEvent[] = [];
  private constructor(private state: ActivityState) {}

  static record(input: {
    id: string;
    type: ActivityType;
    startedAt: number;
    endedAt: number;
    track: Track;
    now: number;
    resumedSegments?: readonly number[] | null;
    /** Default 'recording'. */
    origin?: ActivityOrigin;
    /** The phone's IANA zone when it was saved. */
    timeZone?: string | null;
    /** Words of the default name, in the language active now. Default: English. */
    nameWords?: DefaultNameWords;
  }): Activity {
    const points = pointsOf(input.track);
    if (points.length < 2) {
      throw new DomainError('activity.track-too-short');
    }
    if (input.endedAt < input.startedAt) {
      throw new DomainError('activity.ends-before-start');
    }
    const a = new Activity({
      id: input.id,
      type: input.type,
      name: defaultName(input.type, input.startedAt, input.nameWords),
      startedAt: input.startedAt,
      endedAt: input.endedAt,
      ...derive(input.type, input.track, input.startedAt, input.endedAt),
      resumedSegments: input.resumedSegments ? [...input.resumedSegments] : null,
      timeZone: validTimeZone(input.timeZone),
      renamedAt: null,
    });
    a.events.push({
      type: 'ActivityRecorded',
      v: 1,
      at: input.now,
      activityId: input.id,
      activityType: input.type,
      startedAt: input.startedAt,
      endedAt: input.endedAt,
      origin: input.origin ?? 'recording',
    });
    return a;
  }

  /**
   * An Activity brought back from the user's cloud backup, as it was on the phone that backed it up
   * (name, times, resumed segments, time zone). Origin `restore`: it is not a new recording, so it is
   * never exported to Apple Health or uploaded again.
   */
  static restore(input: {
    id: string;
    type: ActivityType;
    name: string;
    startedAt: number;
    endedAt: number;
    track: Track;
    resumedSegments: readonly number[] | null;
    timeZone: string | null;
    renamedAt: number | null;
    now: number;
  }): Activity {
    const a = Activity.record({ ...input, origin: 'restore' });
    a.state = { ...a.state, name: validName(input.name), renamedAt: input.renamedAt };
    return a;
  }

  static rehydrate(state: ActivityState) {
    return new Activity(state);
  }

  get id() {
    return this.state.id;
  }
  toState() {
    return this.state;
  }

  /** A new name (1–80 characters, trimmed). The same name again changes nothing and records nothing. */
  rename(name: string, now: number) {
    const trimmed = validName(name);
    if (trimmed === this.state.name) {
      return;
    }
    this.state = { ...this.state, name: trimmed, renamedAt: now };
    this.events.push({
      type: 'ActivityRenamed',
      v: 1,
      at: now,
      activityId: this.state.id,
      name: trimmed,
      renamedAt: now,
    });
  }

  /** Data repair for Activities saved before the time zone was kept: only fills a missing one. */
  assignTimeZone(timeZone: string | null): boolean {
    const tz = validTimeZone(timeZone);
    if (this.state.timeZone != null || tz == null) {
      return false;
    }
    this.state = { ...this.state, timeZone: tz };
    return true;
  }

  /**
   * Data repair after the elevation algorithm changed: the gain again from the stored track, nothing
   * else touched. True when the number changed. No event: no other context reads the gain.
   */
  recomputeElevationGain(track: Track): boolean {
    const type = this.state.type;
    const elevGainM = elevationGain(track, ELEV_HYSTERESIS_M[type], ELEV_SMOOTHING_WINDOW_S[type]);
    if (elevGainM === this.state.summary.elevGainM) {
      return false;
    }
    this.state = { ...this.state, summary: { ...this.state.summary, elevGainM } };
    return true;
  }

  /** Replace the track (same fixes, corrected segmentation): totals, bbox and preview are recomputed. */
  correctTrack(track: Track, now: number) {
    if (pointsOf(track).length < 2) {
      throw new DomainError('activity.track-too-short');
    }
    const s = this.state;
    // Segments are renumbered by a correction, so which ones began with a Resume is no longer known.
    this.state = { ...s, ...derive(s.type, track, s.startedAt, s.endedAt), resumedSegments: null };
    this.events.push({
      type: 'ActivityTrackCorrected',
      v: 1,
      at: now,
      activityId: s.id,
      activityType: s.type,
      startedAt: s.startedAt,
    });
  }

  /** Breaks of this activity's track worth estimating along streets (GPS gaps, not pauses; not near home). */
  gapsToRoute(track: Track): Gap[] {
    return routableGaps(track, this.state.resumedSegments);
  }

  /** A routed path across one of its gaps, or null when nobody doing this activity could have taken it. */
  gapRoute(gap: Gap, route: { distanceM: number; coords: readonly [number, number][] }): GapRoute | null {
    if (!acceptRoute(this.state.type, gap, route.distanceM)) {
      return null;
    }
    return {
      afterSegment: gap.afterSegment,
      distanceM: route.distanceM,
      movingS: estimatedMovingS(gap.durationS, route.distanceM, this.avgMovingSpeedMps()),
      coords: route.coords.map(([lon, lat]) => [lon, lat] as [number, number]),
    };
  }

  /** Data repair for routes estimated before moving time was capped: `movingS` then held the whole gap duration. */
  capGapRoute(route: GapRoute): GapRoute {
    const movingS = estimatedMovingS(route.movingS, route.distanceM, this.avgMovingSpeedMps());
    return movingS === route.movingS ? route : { ...route, movingS };
  }

  markDeleted(now: number) {
    this.events.push({ type: 'ActivityDeleted', v: 1, at: now, activityId: this.state.id });
  }

  pullEvents() {
    const e = this.events;
    this.events = [];
    return e;
  }

  private avgMovingSpeedMps(): number {
    const { distanceM, movingS } = this.state.summary;
    return movingS > 0 ? distanceM / movingS : 0;
  }
}

const round5 = (n: number) => Math.round(n * 1e5) / 1e5;

function derive(type: ActivityType, track: Track, startedAt: number, endedAt: number) {
  const points = pointsOf(track);
  const stats = analyzeTrack(track, MOVING_SPEED_MPS[type], ELEV_HYSTERESIS_M[type], ELEV_SMOOTHING_WINDOW_S[type]);
  return {
    summary: { ...stats, elapsedS: Math.round((endedAt - startedAt) / 1000) },
    bbox: boundingBoxOf(points),
    preview: simplify(points, 15).map((p) => [round5(p.lon), round5(p.lat)] as [number, number]),
  };
}
