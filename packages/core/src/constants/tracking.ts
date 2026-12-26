import type { ActivityTypeName } from './activity';

/** A gap longer than this (no fixes at all) starts a new segment: never draw, measure or claim across it. */
export const MAX_FIX_GAP_MS = 45_000;

/** Speed (m/s) at or above which time counts as moving. Shared by Recording and Activity Log. */
export const MOVING_SPEED_MPS: Record<ActivityTypeName, number> = { walk: 0.5, run: 1.0, cycle: 1.5 };

/**
 * Elevation gain (shared-kernel `elevationGain`). Phone GPS altitude drifts by 5-15 m over tens of
 * seconds, so a climb counts only once the time-smoothed altitude has risen this far. The error is
 * the phone's, not the activity's, so all types share one value (a per-type record so the tuning can
 * still differ). Same values in apps/mobile/tools/lib/geo.mjs PROFILES (the oracle).
 */
export const ELEV_HYSTERESIS_M: Record<ActivityTypeName, number> = { walk: 10, run: 10, cycle: 10 };

/** Altitude is averaged over this centred window (seconds), after a 5-fix median removes spikes. */
export const ELEV_SMOOTHING_WINDOW_S = 180;

/** An altitude whose reported vertical accuracy is worse than this (metres) is dropped at intake. */
export const MAX_VERTICAL_ACCURACY_M = 20;
