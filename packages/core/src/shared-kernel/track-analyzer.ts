import { EARTH_RADIUS_M } from '../constants/geo';
import { ELEV_HYSTERESIS_M, ELEV_SMOOTHING_WINDOW_S } from '../constants/tracking';
import { distanceM, type GeoPoint } from './geo';
import type { Track } from './track';

export interface Split {
  readonly km: number;
  readonly seconds: number;
}

export interface TrackStats {
  readonly distanceM: number;
  readonly movingS: number;
  readonly elapsedS: number;
  readonly elevGainM: number | null;
  readonly splits: readonly Split[];
}

/**
 * Pure track analytics. Distance is summed within segments only; moving time
 * counts intervals whose speed is at least `movingSpeed` (m/s).
 */
export function analyzeTrack(
  track: Track,
  movingSpeed: number,
  elevHysteresisM: number = ELEV_HYSTERESIS_M.run,
  elevWindowS: number = ELEV_SMOOTHING_WINDOW_S.run
): TrackStats {
  let distance = 0;
  let moving = 0;
  const splits: Split[] = [];
  let nextSplit = 1000;
  let movingAtLastSplit = 0;
  let first: number | null = null;
  let last: number | null = null;

  for (const seg of track.segments) {
    for (let i = 0; i < seg.length; i++) {
      const p = seg[i];
      first = first == null ? p.t : Math.min(first, p.t);
      last = last == null ? p.t : Math.max(last, p.t);
      if (i === 0) {
        continue;
      }
      const prev = seg[i - 1];
      const d = distanceM(prev, p);
      const dt = (p.t - prev.t) / 1000;
      if (dt <= 0) {
        continue;
      }
      distance += d;
      if (d / dt >= movingSpeed) {
        moving += dt;
      }
      while (distance >= nextSplit) {
        splits.push({ km: nextSplit / 1000, seconds: Math.round(moving - movingAtLastSplit) });
        movingAtLastSplit = moving;
        nextSplit += 1000;
      }
    }
  }

  return {
    distanceM: distance,
    movingS: Math.round(moving),
    elapsedS: first != null && last != null ? Math.round((last - first) / 1000) : 0,
    elevGainM: elevationGain(track, elevHysteresisM, elevWindowS),
    splits,
  };
}

/** Fixes each side of the spike-rejecting median (5 fixes in all). */
const ELEV_MEDIAN_HALF = 2;

/**
 * Metres climbed, per segment: a 5-fix median (drops single-fix spikes), then a moving average over
 * a centred time window of `windowS` seconds (GPS altitude error drifts over tens of seconds, so a
 * window counted in fixes is far too short at 1 Hz), then the sum of every rise from a valley to the
 * next peak that is at least `minSwingM` (a swing ends when altitude falls `minSwingM` below its
 * peak). Whole swings count, so rolling hills keep their height; smaller swings count nothing.
 * Null when no segment has 5 altitudes.
 */
export function elevationGain(
  track: Track,
  minSwingM: number,
  windowS: number = ELEV_SMOOTHING_WINDOW_S.run
): number | null {
  let gain = 0;
  let any = false;
  for (const seg of track.segments) {
    const pts = seg.filter((p) => p.alt != null && Number.isFinite(p.alt));
    if (pts.length < 5) {
      continue;
    }
    any = true;
    const alts = pts.map((p) => p.alt as number);
    const median = alts.map((_, i) =>
      medianOf(alts.slice(Math.max(0, i - ELEV_MEDIAN_HALF), i + ELEV_MEDIAN_HALF + 1))
    );
    const halfMs = (windowS * 1000) / 2;
    const smooth: number[] = [];
    let lo = 0;
    let hi = 0;
    let sum = 0;
    for (let i = 0; i < pts.length; i++) {
      while (hi < pts.length && pts[hi].t <= pts[i].t + halfMs) {
        sum += median[hi++];
      }
      while (lo < i && pts[lo].t < pts[i].t - halfMs) {
        sum -= median[lo++];
      }
      smooth.push(sum / (hi - lo));
    }
    gain += swingGain(smooth, minSwingM);
  }
  return any ? Math.round(gain) : null;
}

/** Sum of valley-to-peak rises of at least `minSwing`; a fall of `minSwing` from the peak ends one. */
function swingGain(alts: readonly number[], minSwing: number): number {
  let gain = 0;
  let trend: 'up' | 'down' | null = null;
  let low = alts[0];
  let high = alts[0];
  let valley = alts[0];
  for (const e of alts) {
    if (trend === 'up') {
      if (e > high) {
        high = e;
      } else if (high - e >= minSwing) {
        gain += high - valley;
        trend = 'down';
        low = e;
      }
    } else if (trend === 'down') {
      if (e < low) {
        low = e;
      } else if (e - low >= minSwing) {
        trend = 'up';
        valley = low;
        high = e;
      }
    } else {
      low = Math.min(low, e);
      high = Math.max(high, e);
      if (e - low >= minSwing) {
        trend = 'up';
        valley = low;
        high = e;
      } else if (high - e >= minSwing) {
        trend = 'down';
        low = e;
      }
    }
  }
  return trend === 'up' ? gain + high - valley : gain;
}

function medianOf(values: readonly number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** Douglas–Peucker in local metres. For rendering only — never simplify stored data. */
export function simplify<T extends GeoPoint>(points: readonly T[], epsilonM: number): T[] {
  if (points.length < 3) {
    return [...points];
  }
  const lat0 = (points[0].lat * Math.PI) / 180;
  const k = (Math.PI / 180) * EARTH_RADIUS_M;
  const xy = points.map((p) => [p.lon * k * Math.cos(lat0), p.lat * k] as const);
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack: [number, number][] = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [ax, ay] = xy[a];
    const [bx, by] = xy[b];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    let maxD = 0;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = xy[i];
      const d = Math.abs((by - ay) * px - (bx - ax) * py + bx * ay - by * ax) / len;
      if (d > maxD) {
        maxD = d;
        idx = i;
      }
    }
    if (idx >= 0 && maxD > epsilonM) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return points.filter((_, i) => keep[i]);
}
