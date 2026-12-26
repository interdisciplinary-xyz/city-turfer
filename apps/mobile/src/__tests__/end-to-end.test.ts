import { RouterUnreachable } from '@/contexts/activity-log';
import type { Fix } from '@/contexts/recording/domain/fix';
import { migrate } from '@/platform/migrations';
import { loadFixes } from '@/test-support/fixtures';
import { openNodeDatabase } from '@/test-support/node-database';
import { oracleStats } from '@/test-support/oracle';
import { wire } from '@/wiring';

/** Fake street router: an L-shaped route (1.3× the straight line); `offline` makes it throw. */
const router = {
  offline: false,
  calls: 0,
  async route(from: { lat: number; lon: number }, to: { lat: number; lon: number }) {
    router.calls++;
    if (router.offline) {
      throw new RouterUnreachable('offline');
    }
    const corner: [number, number] = [to.lon, from.lat];
    const dy = (to.lat - from.lat) * 111_320;
    const dx = (to.lon - from.lon) * 111_320 * Math.cos((from.lat * Math.PI) / 180);
    return {
      distanceM: Math.abs(dx) + Math.abs(dy),
      coords: [[from.lon, from.lat], corner, [to.lon, to.lat]] as [number, number][],
    };
  },
};

function fakes() {
  let running = false;
  let n = 0;
  let now = Date.parse('2026-01-01T07:00:00Z');
  return {
    tracker: {
      start: async () => void (running = true),
      stop: async () => void (running = false),
      isRunning: async () => running,
      reacquire: async () => null,
    },
    permissions: { ensureForeground: async () => 'granted' as const, requestBackground: async () => true },
    notifier: { publish: () => undefined },
    router,
    gapRouting: {
      setting: { isEnabled: async () => true, setEnabled: async () => undefined },
      isForeground: () => true,
      wait: async (ms: number) => void (now += ms),
    },
    ids: { next: () => `id-${++n}` },
    clock: { now: () => now },
    advance: (ms: number) => void (now += ms),
    isRunning: () => running,
  };
}

const runMaintenanceJobs = (db: Awaited<ReturnType<typeof setup>>['db']) =>
  db.all<{ name: string; done_at: number }>('SELECT name, done_at FROM sys_jobs ORDER BY name');

async function setup() {
  const db = openNodeDatabase();
  await migrate(db);
  const f = fakes();
  return { c: wire('test', db, f), f, db };
}

async function recordFixture(c: ReturnType<typeof wire>, fixes: Fix[], type: 'walk' | 'run' | 'cycle' = 'run') {
  const started = await c.recording.start.execute(type);
  expect(started.kind).toBe('started');
  for (let i = 0; i < fixes.length; i += 25) {
    await c.recording.ingestFixes.execute(fixes.slice(i, i + 25));
  }
  const finished = await c.recording.finish.execute();
  expect(finished.kind).toBe('finished');
  await c.dispatcher.dispatchPending();
  return (finished as { sessionId: string }).sessionId;
}

describe('Recording → Activity Log → Territory', () => {
  it('turns a finished session into an activity and claims turf', async () => {
    const { c, f } = await setup();
    const id = await recordFixture(c, loadFixes('run-5k-outliers-pause.gpx'));
    expect(f.isRunning()).toBe(false);

    const detail = await c.activityLog.detail.execute(id);
    expect(detail).not.toBeNull();
    const oracle = oracleStats('run-5k-outliers-pause.gpx');
    expect(Math.abs(detail!.distanceM - oracle.distanceM) / oracle.distanceM).toBeLessThan(0.03);
    expect(detail!.splits.length).toBe(oracle.splits.length);

    const claim = await c.territory.claimOf.execute(id);
    expect(claim!.cellCount).toBeGreaterThan(50);
    expect(claim!.newCellCount).toBe(claim!.cellCount); // first activity: everything is new

    const summary = await c.territory.summary.execute();
    expect(summary.cellCount).toBe(claim!.cellCount);
    expect(summary.areaKm2).toBeGreaterThan(0.1);

    // Recording purged its copy once the activity log owned the track.
    expect(await c.recording.finishedTrack.execute(id)).toEqual([]);
  });

  it('reinforces cells on a repeated route and releases exactly that turf on delete', async () => {
    const { c } = await setup();
    const fixes = loadFixes('walk-2k.gpx');
    const first = await recordFixture(c, fixes, 'walk');
    const before = await c.territory.summary.execute();
    const shifted = fixes.map((x) => ({ ...x, t: x.t + 86_400_000 }));
    const second = await recordFixture(c, shifted, 'walk');

    const claim2 = await c.territory.claimOf.execute(second);
    expect(claim2!.newCellCount).toBe(0); // same route: all reinforced
    const cells = await c.territory.viewport.execute([20.9, 52.1, 21.1, 52.3], 16);
    expect(Math.max(...cells.map((x) => x.visits))).toBe(2);

    await c.activityLog.remove.execute(second);
    await c.dispatcher.dispatchPending();
    const after = await c.territory.summary.execute();
    expect(after.cellCount).toBe(before.cellCount);
    const cellsAfter = await c.territory.viewport.execute([20.9, 52.1, 21.1, 52.3], 16);
    expect(Math.max(...cellsAfter.map((x) => x.visits))).toBe(1);
    expect(await c.activityLog.detail.execute(first)).not.toBeNull();
  });

  it('completes the chain after a crash between Finish and the activity being written', async () => {
    const { c, db } = await setup();
    await c.recording.start.execute('walk');
    await c.recording.ingestFixes.execute(loadFixes('walk-2k.gpx').slice(0, 200));
    // Simulate the process dying right after Finish committed: no dispatch.
    const handlerless = wire('test', db, fakes());
    const res = await c.recording.finish.execute();
    const id = (res as { sessionId: string }).sessionId;
    // "Next launch": a fresh container dispatches pending outbox events.
    await handlerless.dispatcher.dispatchPending();
    expect(await handlerless.activityLog.detail.execute(id)).not.toBeNull();
    expect(await handlerless.territory.claimOf.execute(id)).not.toBeNull();
  });

  it('is idempotent when the same event is delivered twice', async () => {
    const { c } = await setup();
    const id = await recordFixture(c, loadFixes('walk-2k.gpx'), 'walk');
    await c.activityLog.recordFromSession.execute({ sessionId: id, activityType: 'walk', startedAt: 0, endedAt: 1 });
    await c.territory.claimFromActivity.execute({ activityId: id, activityType: 'walk', startedAt: 0 });
    expect((await c.activityLog.list.execute()).length).toBe(1);
    const cells = await c.territory.viewport.execute([20.9, 52.1, 21.1, 52.3], 16);
    expect(Math.max(...cells.map((x) => x.visits))).toBe(1);
  });

  it('refuses to start a second session and recovers an orphaned tracker', async () => {
    const { c, f } = await setup();
    await c.recording.start.execute('run');
    expect((await c.recording.start.execute('walk')).kind).toBe('already-active');
    await f.tracker.stop();
    expect((await c.recording.recover.execute()).kind).toBe('resumed-tracking');
    expect(f.isRunning()).toBe(true);
  });
});

describe('Data repair: split legacy tracks at recording gaps', () => {
  beforeEach(() => void (router.offline = true)); // keep gap estimation out of these totals
  afterEach(() => void (router.offline = false));

  /** walk-2k with a 4-minute GPS outage in the middle, stored as ONE segment (pre-fix data). */
  function legacyTrack() {
    const fixes = loadFixes('walk-2k.gpx');
    const a = Math.floor(fixes.length * 0.4);
    const b = Math.floor(fixes.length * 0.6);
    const kept = [...fixes.slice(0, a), ...fixes.slice(b).map((x) => ({ ...x, t: x.t + 240_000 }))];
    return kept.map((x) => ({ ...x, segment: 0, alt: x.alt, accuracy: x.accuracy, speed: x.speed }));
  }

  it('re-splits the track, recomputes totals and rebuilds turf exactly as if recorded correctly', async () => {
    const { c, db } = await setup();
    const points = legacyTrack();
    await c.activityLog.importActivity.execute({ id: 'legacy', type: 'walk', points });
    await c.dispatcher.dispatchPending();
    const before = {
      detail: await c.activityLog.detail.execute('legacy'),
      claim: await c.territory.claimOf.execute('legacy'),
    };

    await c.runMaintenance();
    await c.dispatcher.dispatchPending();
    const after = {
      detail: await c.activityLog.detail.execute('legacy'),
      claim: await c.territory.claimOf.execute('legacy'),
    };

    expect(new Set(after.detail!.track.map((p) => p.segment))).toEqual(new Set([0, 1]));
    expect(after.detail!.track).toHaveLength(points.length); // no fix lost
    expect(after.detail!.distanceM).toBeLessThan(before.detail!.distanceM); // straight line across the gap removed
    expect(after.detail!.elapsedS).toBe(before.detail!.elapsedS);
    expect(after.claim!.cellCount).toBeLessThan(before.claim!.cellCount); // false turf released

    // Reference: the same fixes recorded correctly (two segments) from the start.
    const ref = await setup();
    const split = points.map((p, i) => ({
      ...p,
      segment: i < Math.floor(loadFixes('walk-2k.gpx').length * 0.4) ? 0 : 1,
    }));
    await ref.c.activityLog.importActivity.execute({ id: 'legacy', type: 'walk', points: split });
    await ref.c.dispatcher.dispatchPending();
    const refClaim = await ref.c.territory.claimOf.execute('legacy');
    expect(after.claim!.cellCount).toBe(refClaim!.cellCount);
    expect((await c.territory.summary.execute()).cellCount).toBe((await ref.c.territory.summary.execute()).cellCount);
    expect(Math.round(after.detail!.distanceM)).toBe(
      Math.round((await ref.c.activityLog.detail.execute('legacy'))!.distanceM)
    );

    // Runs once per database.
    expect(await db.first("SELECT name FROM sys_jobs WHERE name = 'split-track-gaps-v1'")).toBeTruthy();
    const ran = await runMaintenanceJobs(db);
    await c.runMaintenance();
    expect(await runMaintenanceJobs(db)).toEqual(ran);
  });

  it('retries the time-zone repair on a later launch while the zone is unknown; the other jobs still run', async () => {
    const { c, f, db } = await setup(); // no time zone wired: unknown
    await c.runMaintenance();
    const names = (await runMaintenanceJobs(db)).map((j) => j.name);
    expect(names).not.toContain('activity-time-zones-v1');
    expect(names).toContain('scrub-closed-sessions-v2');

    const later = wire('test', db, { ...f, timeZone: () => 'Europe/Warsaw' });
    await later.runMaintenance();
    expect((await runMaintenanceJobs(db)).map((j) => j.name)).toContain('activity-time-zones-v1');
  });

  it('leaves correct tracks untouched and is idempotent', async () => {
    const { c, f } = await setup();
    f.advance(2 * 86_400_000);
    const id = await recordFixture(c, loadFixes('walk-2k.gpx'), 'walk');
    expect(await c.activityLog.splitTrackGaps.execute()).toEqual({ checked: 1, corrected: 0 });

    const legacy = legacyTrack().map((p) => ({ ...p, t: p.t + 86_400_000 }));
    await c.activityLog.importActivity.execute({ id: 'legacy', type: 'walk', points: legacy });
    await c.dispatcher.dispatchPending();
    expect(await c.activityLog.splitTrackGaps.execute()).toEqual({ checked: 2, corrected: 1 });
    await c.dispatcher.dispatchPending();
    const repaired = await c.territory.claimOf.execute('legacy');
    const total = (await c.territory.summary.execute()).cellCount;
    expect(await c.activityLog.splitTrackGaps.execute()).toEqual({ checked: 2, corrected: 0 });

    // A redelivered correction event rebuilds the same claim and leaves the territory unchanged.
    await c.territory.reclaim.execute({ activityId: 'legacy', activityType: 'walk', startedAt: legacy[0].t });
    expect((await c.territory.claimOf.execute('legacy'))!.cellCount).toBe(repaired!.cellCount);
    expect((await c.territory.summary.execute()).cellCount).toBe(total);
    expect(await c.territory.claimOf.execute(id)).not.toBeNull();
  });
});

describe('Gap routes: estimated street paths across recording gaps', () => {
  /**
   * cycle-20k with a 4-minute GPS outage between 40 % and 60 % of the ride, both ends
   * kilometres away from the start and finish (gaps near those are never routed).
   */
  function gappedRide() {
    const fixes = loadFixes('cycle-20k.gpx');
    const a = Math.floor(fixes.length * 0.4);
    const b = Math.floor(fixes.length * 0.6);
    return [
      ...fixes.slice(0, a).map((x) => ({ ...x, segment: 0 })),
      ...fixes.slice(b).map((x) => ({ ...x, t: x.t + 240_000, segment: 1 })),
    ];
  }

  it('adds the routed distance (marked), draws the route and never claims turf for it', async () => {
    const { c } = await setup();
    await c.activityLog.importActivity.execute({ id: 'w', type: 'cycle', points: gappedRide() });
    await c.dispatcher.dispatchPending();
    await c.estimateGaps();
    const before = (await c.territory.summary.execute()).cellCount;

    const d = (await c.activityLog.detail.execute('w'))!;
    expect(d.estimatedDistanceM).toBeGreaterThan(0);
    expect(d.gapRoutes).toHaveLength(1);
    expect(d.gapRoutes[0].afterSegment).toBe(0);
    const list = await c.activityLog.list.execute();
    expect(list[0].distanceM).toBeCloseTo(d.distanceM, 6);
    expect(list[0].estimatedDistanceM).toBeCloseTo(d.estimatedDistanceM, 6);
    expect((await c.territory.summary.execute()).cellCount).toBe(before); // turf untouched

    // Checked once: no further router calls.
    const calls = router.calls;
    expect(await c.estimateGaps()).toBe(0);
    expect(router.calls).toBe(calls);
  });

  it('retries later when the router is unreachable', async () => {
    const { c, f } = await setup();
    router.offline = true;
    await c.activityLog.importActivity.execute({ id: 'w', type: 'cycle', points: gappedRide() });
    await c.dispatcher.dispatchPending();
    await c.estimateGaps();
    expect((await c.activityLog.detail.execute('w'))!.estimatedDistanceM).toBe(0);

    router.offline = false;
    expect(await c.estimateGaps()).toBe(0); // offline pause still running: no request
    f.advance(60_000);
    expect(await c.estimateGaps()).toBe(1);
    expect((await c.activityLog.detail.execute('w'))!.estimatedDistanceM).toBeGreaterThan(0);
  });

  it('rejects a gap no rider could have covered (e.g. a train ride)', async () => {
    const { c } = await setup();
    const ride = gappedRide();
    const lastA = ride.filter((p) => p.segment === 0).at(-1)!;
    const firstB = ride.find((p) => p.segment === 1)!;
    const shift = firstB.t - lastA.t - 10_000; // kilometres in 10 s
    const pts = ride.map((p) => (p.segment === 1 ? { ...p, t: p.t - shift } : p));
    await c.activityLog.importActivity.execute({ id: 'w', type: 'cycle', points: pts });
    await c.dispatcher.dispatchPending();
    await c.estimateGaps();
    const d = (await c.activityLog.detail.execute('w'))!;
    expect(d.estimatedDistanceM).toBe(0);
    expect(d.gapRoutes).toHaveLength(0);
  });

  /** Records cycle-20k live, breaking it between 40 % and 60 %: by a manual pause or by a GPS outage. */
  async function recordBrokenRide(c: ReturnType<typeof wire>, f: ReturnType<typeof fakes>, by: 'pause' | 'outage') {
    const fixes = loadFixes('cycle-20k.gpx');
    const a = Math.floor(fixes.length * 0.4);
    const b = Math.floor(fixes.length * 0.6);
    const breakMs = 600_000;
    await c.recording.start.execute('cycle');
    for (let i = 0; i < a; i += 25) {
      await c.recording.ingestFixes.execute(fixes.slice(i, Math.min(a, i + 25)));
    }
    f.advance(fixes[a - 1].t - fixes[0].t);
    if (by === 'pause') {
      await c.recording.pause.execute();
    }
    f.advance(fixes[b].t - fixes[a - 1].t + breakMs);
    if (by === 'pause') {
      await c.recording.resume.execute();
    }
    const rest = fixes.slice(b).map((x) => ({ ...x, t: x.t + breakMs }));
    for (let i = 0; i < rest.length; i += 25) {
      await c.recording.ingestFixes.execute(rest.slice(i, i + 25));
    }
    f.advance(rest.at(-1)!.t - fixes[b].t - breakMs);
    const res = await c.recording.finish.execute();
    await c.dispatcher.dispatchPending();
    return (res as { sessionId: string }).sessionId;
  }

  it('never routes a manual pause: no request, no estimated distance, paused time not moving', async () => {
    const { c, f } = await setup();
    const calls = router.calls;
    const id = await recordBrokenRide(c, f, 'pause');
    await c.estimateGaps();
    const d = (await c.activityLog.detail.execute(id))!;
    expect(new Set(d.track.map((p) => p.segment)).size).toBe(2);
    expect(router.calls).toBe(calls);
    expect(d.estimatedDistanceM).toBe(0);
    expect(d.gapRoutes).toHaveLength(0);
    expect(d.movingS).toBeLessThan(d.elapsedS - 600);
  });

  it('routes a GPS outage and credits moving time at the ride’s own average speed', async () => {
    const { c, f, db } = await setup();
    const calls = router.calls;
    const id = await recordBrokenRide(c, f, 'outage');
    await c.estimateGaps();
    const d = (await c.activityLog.detail.execute(id))!;
    expect(router.calls).toBe(calls + 1);
    expect(d.gapRoutes).toHaveLength(1);
    const row = (await db.first<{
      distance_m: number;
      moving_s: number;
      estimated_m: number;
      estimated_moving_s: number;
    }>('SELECT distance_m, moving_s, estimated_m, estimated_moving_s FROM log_activities WHERE id = ?', [id]))!;
    const avgSpeed = row.distance_m / row.moving_s;
    expect(row.estimated_m).toBeGreaterThan(0);
    expect(row.estimated_moving_s).toBe(Math.round(row.estimated_m / avgSpeed));
    const gapS = (d.track.find((p) => p.segment === 1)!.t - d.track.filter((p) => p.segment === 0).at(-1)!.t) / 1000;
    expect(row.estimated_moving_s).toBeLessThan(gapS); // not the whole gap: standing still is not moving
  });
});

describe('Data repair: elevation gain recomputed from stored tracks (recompute-elevation-gain-v1)', () => {
  const asPoints = (file: string) => loadFixes(file).map((x) => ({ ...x, segment: 0 }));

  it('replaces the old noisy gain with the smoothed one, touches nothing else, runs once', async () => {
    const { c, db } = await setup();
    await c.activityLog.importActivity.execute({ id: 'ride', type: 'cycle', points: asPoints('cycle-20k.gpx') });
    const noAlt = asPoints('walk-2k.gpx').map((p) => ({ ...p, t: p.t + 86_400_000, alt: null }));
    await c.activityLog.importActivity.execute({ id: 'no-alt', type: 'walk', points: noAlt });
    await c.dispatcher.dispatchPending();
    const fresh = await c.activityLog.detail.execute('ride');
    // As saved before the fix (a flat ride read +1225 m).
    await db.run("UPDATE log_activities SET elev_gain_m = 1225 WHERE id = 'ride'");
    const ran = await db.all('SELECT name FROM sys_jobs');

    await c.runMaintenance();

    const after = await c.activityLog.detail.execute('ride');
    expect(after!.elevGainM).toBe(fresh!.elevGainM);
    expect(after!.elevGainM).not.toBe(1225);
    // Same number as the oracle on the same GPX (tools/route-stats.mjs; it filters fixes its own way).
    const oracle = oracleStats('cycle-20k.gpx');
    expect(Math.abs(after!.elevGainM! - oracle.elevGainM)).toBeLessThanOrEqual(oracle.elevGainM * 0.1);
    expect({ ...after, elevGainM: 0 }).toEqual({ ...fresh, elevGainM: 0 }); // nothing else changed
    expect((await c.activityLog.detail.execute('no-alt'))!.elevGainM).toBeNull();
    expect(await db.first("SELECT result FROM sys_jobs WHERE name = 'recompute-elevation-gain-v1'")).toEqual({
      result: JSON.stringify({ checked: 2, changed: 1 }),
    });
    expect(ran).not.toContainEqual({ name: 'recompute-elevation-gain-v1' });

    // Idempotent, and once per database.
    expect(await c.activityLog.recomputeElevationGain.execute()).toEqual({ checked: 2, changed: 0 });
    await db.run("UPDATE log_activities SET elev_gain_m = 1225 WHERE id = 'ride'");
    await c.runMaintenance();
    expect((await c.activityLog.detail.execute('ride'))!.elevGainM).toBe(1225);
  });
});
