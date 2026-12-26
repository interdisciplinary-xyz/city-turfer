import { ELEV_HYSTERESIS_M } from '../../constants/tracking';
import type { Track, TrackPoint } from '../track';
import { analyzeTrack, elevationGain } from '../track-analyzer';

/**
 * Elevation gain under realistic phone GPS altitude error. The error drifts (AR(1): standard
 * deviation SIGMA_M, correlation time TAU_S) on top of white jitter, with a few single-fix spikes:
 * the shape of a real iPhone trace on a flat ride (a 22.7 km, 75 min ride along the Vistula read
 * +1225 m with the old 5-point average). Seeded, so the numbers are reproducible.
 */
const SIGMA_M = 7;
const TAU_S = 25;
const WHITE_M = 5;
const T0 = Date.parse('2026-01-01T07:00:00Z');

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** One segment, a fix every `stepS` seconds, true altitude `truth(t)` plus the noise above. */
function noisyTrack(opts: { seed: number; durationS: number; stepS?: number; truth?: (s: number) => number }): Track {
  const { seed, durationS, stepS = 1, truth = () => 100 } = opts;
  const rand = mulberry32(seed);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
  const phi = Math.exp(-stepS / TAU_S);
  const innov = Math.sqrt(1 - phi * phi);
  let drift = gauss() * SIGMA_M;
  const points: TrackPoint[] = [];
  for (let s = 0; s <= durationS; s += stepS) {
    drift = phi * drift + innov * gauss() * SIGMA_M;
    points.push({
      lat: 52.2 + s * 1e-5, // positions don't matter for elevation
      lon: 21,
      t: T0 + s * 1000,
      segment: 0,
      alt: truth(s) + drift + gauss() * WHITE_M,
      accuracy: 5,
      speed: 5,
    });
  }
  for (let i = 0; i < 6; i++) {
    const k = 5 + Math.floor(rand() * (points.length - 10));
    const p = points[k];
    points[k] = { ...p, alt: p.alt! + (rand() < 0.5 ? -1 : 1) * (20 + rand() * 20) };
  }
  return { segments: [points] };
}

const RIDE_S = 4479; // 1:14:39
const SEEDS = [1, 2, 3, 4, 5];
/** Flat, then +120 m over 750 s (3 km at 4 m/s), a plateau, a fast descent, flat again. */
const climb120 = (s: number) =>
  s < 1500
    ? 100
    : s < 2250
      ? 100 + (120 * (s - 1500)) / 750
      : s < 2500
        ? 220
        : s < 2700
          ? 220 - (120 * (s - 2500)) / 200
          : 100;
/** A walk: flat, +50 m over 700 s, flat. */
const climb50 = (s: number) => (s < 1000 ? 50 : s < 1700 ? 50 + (50 * (s - 1000)) / 700 : 100);

describe('elevationGain under GPS altitude noise', () => {
  it.each(SEEDS)('a flat 75-minute ride at 1 Hz stays under 30 m (seed %i)', (seed) => {
    const gain = elevationGain(noisyTrack({ seed, durationS: RIDE_S }), ELEV_HYSTERESIS_M.cycle);
    expect(gain).toBeLessThan(30);
  });

  it.each(SEEDS)('a real +120 m climb on the same ride reads within 15 percent (seed %i)', (seed) => {
    const gain = elevationGain(
      noisyTrack({ seed: seed + 100, durationS: RIDE_S, truth: climb120 }),
      ELEV_HYSTERESIS_M.cycle
    );
    expect(gain).toBeGreaterThanOrEqual(120 * 0.85);
    expect(gain).toBeLessThanOrEqual(120 * 1.15);
  });

  it.each(SEEDS)(
    'walk (a fix every 2 s): flat hour under 30 m; +50 m climb at least 85 percent, at most +30 m of noise (seed %i)',
    (seed) => {
      const flat = elevationGain(noisyTrack({ seed: seed + 200, durationS: 3600, stepS: 2 }), ELEV_HYSTERESIS_M.walk);
      expect(flat).toBeLessThan(30);
      const up = elevationGain(
        noisyTrack({ seed: seed + 300, durationS: 3600, stepS: 2, truth: climb50 }),
        ELEV_HYSTERESIS_M.walk
      );
      expect(up).toBeGreaterThanOrEqual(50 * 0.85);
      expect(up).toBeLessThan(50 + 30);
    }
  );

  it('run: a flat 45-minute run stays under 30 m', () => {
    expect(elevationGain(noisyTrack({ seed: 7, durationS: 2700 }), ELEV_HYSTERESIS_M.run)).toBeLessThan(30);
  });
});

describe('elevationGain basics', () => {
  const pts = (alts: (number | null)[], stepS = 1, segment = 0, t0 = T0): TrackPoint[] =>
    alts.map((alt, i) => ({ lat: 52.2, lon: 21, t: t0 + i * stepS * 1000, segment, alt, accuracy: null, speed: null }));

  it('is null without altitude, and with fewer than 5 altitudes in every segment', () => {
    expect(elevationGain({ segments: [pts([null, null, null, null, null, null])] }, 10)).toBeNull();
    expect(elevationGain({ segments: [pts([100, 101, 102, 103]), pts([1, 2], 1, 1)] }, 10)).toBeNull();
  });

  it('counts a clean steady climb in full (smoothing keeps a ramp between flats)', () => {
    // 10 min flat at 100 m, 10 min climbing 0.1 m/s (+60 m), 10 min flat at 160 m.
    const alts = Array.from({ length: 1801 }, (_, s) => (s < 600 ? 100 : s < 1200 ? 100 + (s - 600) / 10 : 160));
    expect(elevationGain({ segments: [pts(alts)] }, 10)).toBe(60);
  });

  it('ignores a single-fix spike', () => {
    const alts = Array.from({ length: 600 }, (_, s) => (s === 300 ? 160 : 100));
    expect(elevationGain({ segments: [pts(alts)] }, 10)).toBe(0);
  });

  it('smooths by time, not by fix count: sparse and dense sampling of one climb agree', () => {
    const ramp = (s: number) => (s < 600 ? 100 : s < 1200 ? 100 + (s - 600) / 10 : 160);
    const dense = Array.from({ length: 1801 }, (_, s) => ramp(s));
    const sparse = Array.from({ length: 361 }, (_, i) => ramp(i * 5));
    expect(elevationGain({ segments: [pts(dense, 1)] }, 10)).toBe(elevationGain({ segments: [pts(sparse, 5)] }, 10));
  });

  it('never measures across segments', () => {
    // Each segment is flat; only the jump between them (a gap) differs by 50 m.
    const a = pts(Array(300).fill(100), 1, 0, T0);
    const b = pts(Array(300).fill(150), 1, 1, T0 + 400_000);
    expect(elevationGain({ segments: [a, b] }, 10)).toBe(0);
  });

  it('analyzeTrack uses the same gain', () => {
    const track = noisyTrack({ seed: 3, durationS: 1800, truth: climb120 });
    expect(analyzeTrack(track, 1.5, ELEV_HYSTERESIS_M.cycle).elevGainM).toBe(
      elevationGain(track, ELEV_HYSTERESIS_M.cycle)
    );
  });
});
