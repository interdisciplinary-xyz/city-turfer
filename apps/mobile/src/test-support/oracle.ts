import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

export interface OracleStats {
  type: 'walk' | 'run' | 'cycle';
  points: number;
  rejected: number;
  rawDistanceM: number;
  distanceM: number;
  elapsedS: number;
  movingS: number;
  elevGainM: number;
  elevLossM: number;
  splits: { km: number; seconds: number }[];
}

const root = join(__dirname, '../..');

/** Reference stats from the independent oracle (tools/route-stats.mjs --json), never from app code. */
export function oracleStats(fixture: string): OracleStats {
  const out = execFileSync(
    'node',
    [join(root, 'tools/route-stats.mjs'), join(root, 'tools/fixtures', fixture), '--json'],
    { encoding: 'utf8' }
  );
  return JSON.parse(out) as OracleStats;
}

/**
 * Ground truth of a fixture from the generator that made it (tools/gen-route.mjs --format json):
 * the noise-free route's distance, times and elevation gain. `args` are the fixture's generation
 * arguments (the mobile-testing skill lists them).
 */
export function generatorTruth(args: readonly string[]): { distanceM: number; elevGainM: number } {
  const out = execFileSync('node', [join(root, 'tools/gen-route.mjs'), ...args, '--format', 'json'], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  return (JSON.parse(out) as { truth: { distanceM: number; elevGainM: number } }).truth;
}
