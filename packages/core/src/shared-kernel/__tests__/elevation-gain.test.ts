import { ELEV_HYSTERESIS_M, ELEV_SMOOTHING_WINDOW_S } from '../../constants/tracking';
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
const SEEDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** True gain of an altitude profile: every rise, sampled each second (the generator's definition). */
function truthGain(truth: (s: number) => number, durationS: number): number {
  let gain = 0;
  for (let s = 1; s <= durationS; s++) {
    gain += Math.max(0, truth(s) - truth(s - 1));
  }
  return gain;
}

/** Rolling hills: +-amp metres, one hill every `periodM`, ridden at `speed` m/s. */
const rolling = (amp: number, periodM: number, speed: number) => (s: number) =>
  100 + amp * Math.sin((2 * Math.PI * s * speed) / periodM);
/** Short hills, repeated: 300 s flat, up `heightM` in `upS`, 60 s on top, down in 40 s. */
const shortHills = (heightM: number, upS: number) => (s: number) => {
  const c = s % (300 + upS + 100);
  if (c < 300) {
    return 100;
  }
  if (c < 300 + upS) {
    return 100 + (heightM * (c - 300)) / upS;
  }
  return c < 360 + upS ? 100 + heightM : 100 + heightM - (heightM * (c - 360 - upS)) / 40;
};
/** One climb of `heightM` between `fromS` and `toS`, flat before and after. */
const climb = (fromS: number, toS: number, heightM: number) => (s: number) =>
  s < fromS ? 100 : s < toS ? 100 + (heightM * (s - fromS)) / (toS - fromS) : 100 + heightM;

type Kind = 'walk' | 'run' | 'cycle';
const STEP_S: Record<Kind, number> = { walk: 2, run: 1, cycle: 1 };
const gainOf = (kind: Kind, track: Track) =>
  elevationGain(track, ELEV_HYSTERESIS_M[kind], ELEV_SMOOTHING_WINDOW_S[kind])!;
/** Mean of gain / truth over SEEDS (a single ride's noise can move it a lot either way). */
function meanRatio(kind: Kind, truth: (s: number) => number, durationS: number, salt: number): number {
  const expected = truthGain(truth, durationS);
  const ratios = SEEDS.map(
    (seed) => gainOf(kind, noisyTrack({ seed: seed * 31 + salt, durationS, stepS: STEP_S[kind], truth })) / expected
  );
  return ratios.reduce((a, b) => a + b, 0) / ratios.length;
}

describe('elevationGain under GPS altitude noise: flat routes read flat', () => {
  it.each([
    ['cycle', RIDE_S],
    ['run', 2700],
    ['walk', 3600],
  ] as const)('%s: flat for %i s stays at or under 30 m on every seed', (kind, durationS) => {
    for (const seed of SEEDS) {
      expect(gainOf(kind, noisyTrack({ seed, durationS, stepS: STEP_S[kind] }))).toBeLessThanOrEqual(30);
    }
  });
});

/**
 * Truth-pinned: the expected number is the noise-free profile's gain. GPS-only altitude can't meet
 * +-20 % on every single ride (see the route-metrics skill for the sweep); these pin the mean.
 */
describe('elevationGain under GPS altitude noise: real hills keep their height', () => {
  it.each([
    ['cycle: +-15 m rolling hills every 2.5 km at 6.5 m/s', 'cycle', rolling(15, 2500, 6.5), RIDE_S, 0.75, 1.2],
    ['run: +-15 m rolling hills every 2.5 km at 3 m/s', 'run', rolling(15, 2500, 3), 2700, 0.8, 1.2],
    ['walk: +-10 m rolling hills every 1 km at 1.4 m/s', 'walk', rolling(10, 1000, 1.4), 3600, 0.7, 1.2],
    ['cycle: 30 m hills climbed in 70 s', 'cycle', shortHills(30, 70), 3760, 0.8, 1.2],
    ['run: 30 m hills climbed in 90 s', 'run', shortHills(30, 90), 3000, 0.8, 1.2],
  ] as const)('%s', (_name, kind, truth, durationS, low, high) => {
    const r = meanRatio(kind, truth, durationS, 1);
    expect(r).toBeGreaterThanOrEqual(low);
    expect(r).toBeLessThanOrEqual(high);
  });

  // One long climb reads high: the counted valley and peak carry the noise's extremes.
  it.each([
    ['cycle: +120 m over 750 s', 'cycle', climb(1500, 2250, 120), RIDE_S],
    ['run: +60 m over 800 s', 'run', climb(900, 1700, 60), 2700],
    ['walk: +50 m over 700 s', 'walk', climb(1000, 1700, 50), 3600],
  ] as const)('%s reads 100-130 percent', (_name, kind, truth, durationS) => {
    const r = meanRatio(kind, truth, durationS, 2);
    expect(r).toBeGreaterThanOrEqual(1);
    expect(r).toBeLessThanOrEqual(1.3);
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

  it('counts rolling hills valley to peak, in full (no threshold lost at each turn)', () => {
    // Clean +-15 m hills, 10-minute period, 1 h: five whole 30 m rises; the 15 m half-rises at the
    // start and the end are under the 18 m threshold.
    const alts = Array.from({ length: 3601 }, (_, s) => 100 + 15 * Math.sin((2 * Math.PI * s) / 600));
    const gain = elevationGain({ segments: [pts(alts)] }, 18, 60)!;
    expect(gain).toBeGreaterThanOrEqual(0.95 * 150);
    expect(gain).toBeLessThanOrEqual(150);
  });

  it('counts nothing for swings under the threshold', () => {
    const alts = Array.from({ length: 3601 }, (_, s) => 100 + 4 * Math.sin((2 * Math.PI * s) / 600));
    expect(elevationGain({ segments: [pts(alts)] }, 10, 60)).toBe(0);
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
    const track = noisyTrack({ seed: 3, durationS: 1800, truth: rolling(15, 2500, 6.5) });
    expect(analyzeTrack(track, 1.5, ELEV_HYSTERESIS_M.cycle, ELEV_SMOOTHING_WINDOW_S.cycle).elevGainM).toBe(
      elevationGain(track, ELEV_HYSTERESIS_M.cycle, ELEV_SMOOTHING_WINDOW_S.cycle)
    );
  });
});
