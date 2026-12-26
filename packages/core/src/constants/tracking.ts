import type { ActivityTypeName } from './activity';

/** A gap longer than this (no fixes at all) starts a new segment: never draw, measure or claim across it. */
export const MAX_FIX_GAP_MS = 45_000;

/** Speed (m/s) at or above which time counts as moving. Shared by Recording and Activity Log. */
export const MOVING_SPEED_MPS: Record<ActivityTypeName, number> = { walk: 0.5, run: 1.0, cycle: 1.5 };

/**
 * Elevation gain (shared-kernel `elevationGain`): the smallest climb, valley to peak in metres of
 * time-smoothed altitude, that counts. Phone GPS altitude drifts 5-15 m over tens of seconds, so
 * smaller swings can't be told from noise and are not counted at all. Same values in
 * apps/mobile/tools/lib/geo.mjs PROFILES (the oracle). Tuning: docs in the route-metrics skill.
 */
export const ELEV_HYSTERESIS_M: Record<ActivityTypeName, number> = { walk: 15, run: 18, cycle: 18 };

/**
 * Altitude is averaged over this centred window (seconds), after a 5-fix median removes spikes.
 * Longer for walks: the same hill takes longer to walk, and longer windows average more noise away.
 */
export const ELEV_SMOOTHING_WINDOW_S: Record<ActivityTypeName, number> = { walk: 180, run: 120, cycle: 120 };

/** An altitude whose reported vertical accuracy is worse than this (metres) is dropped at intake. */
export const MAX_VERTICAL_ACCURACY_M = 20;
