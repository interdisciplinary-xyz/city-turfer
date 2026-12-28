/**
 * Pure pieces of `pnpm qa:release`: read Maestro's JUnit report and write the two tool sections of
 * the QA record. The orchestration (running the gate, the build, the simulator) is qa-release.mjs.
 */
import { formatStamp } from './qa-doc.mjs';

const decode = (s) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');

const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`));
  return m ? decode(m[1]) : undefined;
};

/**
 * Maestro's `--format junit` report: one <testcase> per flow, a <failure> child when it failed.
 * @returns {{ name: string, seconds: number, failure: string | null }[]}
 */
export function parseJunit(xml) {
  const cases = [];
  const re = /<testcase\b([^>]*?)(\/>|>([\s\S]*?)<\/testcase>)/g;
  let m;
  while ((m = re.exec(xml))) {
    const tag = m[1];
    const inner = m[3] ?? '';
    const name = attr(tag, 'id') ?? attr(tag, 'name') ?? '?';
    const failed = /<(failure|error)\b/.test(inner);
    let failure = null;
    if (failed) {
      const f = inner.match(/<(?:failure|error)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:failure|error)>)/);
      failure = decode((f?.[2] ?? attr(f?.[1] ?? '', 'message') ?? 'failed').trim()) || 'failed';
    }
    cases.push({ name, seconds: Number(attr(tag, 'time') ?? 0), failure });
  }
  return cases;
}

/** Flow names in the suite's order, from `executionOrder.flowsOrder` in apps/mobile/e2e/config.yaml. */
export function flowsOrder(configYaml) {
  const out = [];
  let inside = false;
  for (const line of configYaml.split('\n')) {
    if (/^\s*flowsOrder:\s*$/.test(line)) {
      inside = true;
      continue;
    }
    if (inside) {
      const m = line.match(/^\s*-\s*([\w-]+)/);
      if (m) {
        out.push(m[1]);
      } else if (line.trim() && !line.trim().startsWith('#')) {
        break;
      }
    }
  }
  return out;
}

const duration = (s) => (s >= 60 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)} s` : `${Math.round(s)} s`);
const short = (sha) => sha.slice(0, 12);
const oneLine = (s, max = 300) => {
  const t = s.replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
};

/**
 * Result of the e2e run: PASS only when every flow of the suite ran and passed.
 * @returns {{ result: 'PASS'|'FAIL'|'INCOMPLETE', rows: {flow: string, status: string, seconds: number}[], reasons: string[] }}
 */
export function e2eOutcome({ expected, cases, filtered, exitCode }) {
  const byName = new Map(cases.map((c) => [c.name, c]));
  const rows = [];
  const reasons = [];
  const names = filtered ? cases.map((c) => c.name) : [...new Set([...expected, ...cases.map((c) => c.name)])];
  for (const flow of names) {
    const c = byName.get(flow);
    rows.push({ flow, status: c ? (c.failure ? 'FAIL' : 'PASS') : 'not run', seconds: c?.seconds ?? 0 });
  }
  const failed = rows.filter((r) => r.status === 'FAIL').length;
  const notRun = rows.filter((r) => r.status === 'not run').map((r) => r.flow);
  if (failed) {
    reasons.push(`${failed} flow(s) failed.`);
  }
  if (notRun.length) {
    reasons.push(`Not run: ${notRun.join(', ')}.`);
  }
  if (filtered) {
    reasons.push('Only part of the suite was run (--flow).');
  }
  if (!cases.length) {
    reasons.push(`No report was produced (Maestro exit ${exitCode}).`);
  }
  let result = 'PASS';
  if (failed) {
    result = 'FAIL';
  } else if (notRun.length || filtered || !cases.length || exitCode !== 0) {
    result = 'INCOMPLETE';
  }
  return { result, rows, reasons };
}

/** The `e2e` section (without its fences). */
export function e2eSection({ commit, ran, outcome, cases, device, command, note, fingerprint }) {
  const meta = { commit, result: outcome.result, ran, device };
  if (fingerprint) {
    meta.fingerprint = fingerprint;
  }
  if (outcome.reasons.some((r) => r.startsWith('Only part'))) {
    meta.filtered = true;
  }
  const passed = outcome.rows.filter((r) => r.status === 'PASS').length;
  const failed = outcome.rows.filter((r) => r.status === 'FAIL').length;
  const notRun = outcome.rows.filter((r) => r.status === 'not run').length;
  const total = cases.reduce((s, c) => s + c.seconds, 0);
  const lines = [
    formatStamp(meta),
    '',
    '## E2E run (tool-written)',
    '',
    '_Written by `pnpm qa:release`; a re-run replaces this section. The hand-written tables of the record stay the per-flow record._',
    '',
    `- Run: ${ran}`,
    `- Commit: \`${short(commit)}\``,
    `- Device: ${device}`,
    `- Command: \`${command}\``,
    `- Flows: ${passed} passed, ${failed} failed, ${notRun} not run, in ${duration(total)}`,
    `- Result: **${outcome.result}**`,
    ...outcome.reasons.map((r) => `  - ${r}`),
  ];
  if (note) {
    lines.push(`- Note: ${note}`);
  }
  const failures = cases.filter((c) => c.failure);
  if (failures.length) {
    lines.push('', '### Failed flows', '');
    for (const c of failures) {
      lines.push(`- \`${c.name}\`: ${oneLine(c.failure)}`);
    }
  }
  lines.push('', '### By flow', '', '| Flow | Result | Time |', '| --- | --- | --- |');
  for (const r of outcome.rows) {
    lines.push(`| \`${r.flow}\` | ${r.status} | ${r.status === 'not run' ? '—' : duration(r.seconds)} |`);
  }
  return lines.join('\n');
}

/**
 * The `gate` section: the steps CI's two workflows run, run locally.
 * @param {{ name: string, command: string, code: number | null, seconds: number, tail?: string, skipped?: string }[]} steps
 */
export function gateOutcome(steps) {
  const failed = steps.filter((s) => s.code !== null && s.code !== 0);
  const skipped = steps.filter((s) => s.code === null);
  const reasons = [
    ...failed.map((s) => `${s.name} failed (exit ${s.code}).`),
    ...skipped.map((s) => `${s.name} not run: ${s.skipped}`),
  ];
  return { result: failed.length ? 'FAIL' : skipped.length ? 'INCOMPLETE' : 'PASS', reasons };
}

export function gateSection({ commit, ran, steps }) {
  const outcome = gateOutcome(steps);
  const lines = [
    formatStamp({ commit, result: outcome.result, ran }),
    '',
    '## Local gate (tool-written)',
    '',
    '_Written by `pnpm qa:release`: the steps of `.github/workflows/ci.yml` and `commit-naming.yml`, run on this machine (no GitHub Actions minutes). A re-run replaces this section._',
    '',
    `- Run: ${ran}`,
    `- Commit: \`${short(commit)}\``,
    `- Result: **${outcome.result}**`,
    ...outcome.reasons.map((r) => `  - ${r}`),
    '',
    '| Step | Command | Result | Time |',
    '| --- | --- | --- | --- |',
  ];
  for (const s of steps) {
    const res = s.code === null ? 'not run' : s.code === 0 ? 'PASS' : `FAIL (exit ${s.code})`;
    lines.push(`| ${s.name} | \`${s.command}\` | ${res} | ${s.code === null ? '—' : duration(s.seconds)} |`);
  }
  const failing = steps.filter((s) => s.code && s.tail);
  if (failing.length) {
    lines.push('', '### Failing output (last lines)');
    for (const s of failing) {
      lines.push('', `**${s.name}**`, '', '```text', s.tail.trimEnd(), '```');
    }
  }
  return { result: outcome.result, text: lines.join('\n') };
}
