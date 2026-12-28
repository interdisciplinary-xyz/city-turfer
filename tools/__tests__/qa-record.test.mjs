import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { evaluateQa, stageForBase } from '../qa/check.mjs';
import {
  formatStamp,
  manualRows,
  openSignOff,
  parseStamp,
  qaDocPath,
  readSection,
  resultProblem,
  waivers,
  writeSection,
} from '../qa/qa-doc.mjs';
import { e2eOutcome, e2eSection, flowsOrder, gateSection, parseJunit } from '../qa/qa-report.mjs';

const SHA = 'a'.repeat(40);
const OTHER = 'b'.repeat(40);
const RAN = '2026-12-28T10:00:00.000Z';
const template = readFileSync(new URL('../../docs/quality/qa-record-template.md', import.meta.url), 'utf8');

/** A complete record: both sections PASS on SHA, every manual row passed, sign-off ticked. */
function completeRecord({ gate = 'PASS', e2e = 'PASS', extra = '' } = {}) {
  let md = template.replace(/\| —(\s*)\|$/gm, '| pass$1|').replace(/- \[ \]/g, '- [x]') + extra;
  md = writeSection(md, 'gate', `${formatStamp({ commit: SHA, result: gate, ran: RAN })}\n\n## Local gate`);
  md = writeSection(md, 'e2e', `${formatStamp({ commit: SHA, result: e2e, ran: RAN })}\n\n## E2E run`);
  return md;
}

const git = { containsMain: true, isAncestor: (sha) => sha === SHA, changedSince: () => [] };
const ship = (md, over = {}) => evaluateQa({ stage: 'ship', version: '0.18.0', md, ...git, ...over });

test('qaDocPath names the version record in docs/sessions', () => {
  assert.equal(qaDocPath('0.18.0'), 'docs/sessions/v0.18.0-qa.md');
});

test('stamps round-trip and bad stamps are named', () => {
  const meta = { commit: SHA, result: 'PASS', ran: RAN };
  assert.deepEqual(parseStamp(formatStamp(meta)), { ok: true, meta });
  assert.equal(parseStamp('').reason, 'no stamp');
  assert.match(parseStamp(formatStamp({ ...meta, commit: 'abc' })).reason, /full commit/);
  assert.match(parseStamp(formatStamp({ ...meta, result: 'OK' })).reason, /result/);
  assert.match(parseStamp('<!-- qa:meta {nope} -->').reason, /JSON/);
});

test('writeSection replaces a fenced section in place and leaves the hand-written text alone', () => {
  const md = 'intro\n<!-- e2e:start -->\nold\n<!-- e2e:end -->\noutro\n';
  const out = writeSection(md, 'e2e', 'new');
  assert.equal(out, 'intro\n<!-- e2e:start -->\nnew\n<!-- e2e:end -->\noutro\n');
  assert.equal(readSection(out, 'e2e').body.trim(), 'new');
  assert.match(writeSection('only text', 'gate', 'x'), /only text\n\n<!-- gate:start -->\nx\n<!-- gate:end -->\n$/);
});

test('manual results: pass, known, n/a and fail #PR are results; the rest is named', () => {
  for (const ok of ['pass', '**pass**', 'known', 'n/a', 'fail #251']) {
    assert.equal(resultProblem(ok), null, ok);
  }
  assert.equal(resultProblem('—'), 'no result yet');
  assert.equal(resultProblem(''), 'no result yet');
  assert.match(resultProblem('fail'), /PR/);
  assert.match(resultProblem('ok'), /unknown result/);
});

test('the template parses: manual rows without results, sign-off unticked, empty sections', () => {
  const { rows, missing } = manualRows(template);
  assert.equal(missing, false);
  assert.ok(rows.length >= 5);
  assert.ok(rows.every((r) => r.problem === 'no result yet'));
  assert.equal(openSignOff(template).length, 4);
  assert.equal(readSection(template, 'gate').stamp.reason, 'no stamp');
});

test('release stage: the record only has to be there', () => {
  assert.equal(evaluateQa({ stage: 'release', version: '0.18.0', md: template }).ok, true);
  const missing = evaluateQa({ stage: 'release', version: '0.18.0', md: null });
  assert.equal(missing.ok, false);
  assert.match(missing.problems[0], /docs\/sessions\/v0\.18\.0-qa\.md is missing/);
});

test('ship stage: a complete record passes', () => {
  const r = ship(completeRecord());
  assert.deepEqual(r.problems, []);
  assert.equal(r.ok, true);
});

test('ship stage: the template as started fails on every open item', () => {
  const r = ship(template);
  assert.equal(r.ok, false);
  assert.ok(r.problems.some((p) => /"gate" section has no run yet/.test(p)));
  assert.ok(r.problems.some((p) => /"e2e" section has no run yet/.test(p)));
  assert.ok(r.problems.some((p) => /no result yet/.test(p)));
  assert.ok(r.problems.some((p) => /Sign-off not ticked/.test(p)));
});

test('ship stage: results for another commit, or code changed since, need a re-run', () => {
  assert.ok(
    ship(completeRecord(), { isAncestor: () => false }).problems.some((p) => /not in the release head/.test(p))
  );
  const changed = ship(completeRecord(), { changedSince: () => ['apps/mobile/src/app/index.tsx', 'docs/x.md'] });
  assert.ok(changed.problems.some((p) => /code changed since \(apps\/mobile\/src\/app\/index\.tsx\)/.test(p)));
  assert.equal(ship(completeRecord(), { changedSince: () => ['docs/sessions/v0.18.0-qa.md'] }).ok, true);
});

test('ship stage: the release must contain main', () => {
  assert.ok(
    ship(completeRecord(), { containsMain: false }).problems.some((p) => /merge main into the release/.test(p))
  );
});

test('ship stage: FAIL or INCOMPLETE ships only when waived by name', () => {
  assert.ok(ship(completeRecord({ e2e: 'INCOMPLETE' })).problems.some((p) => /"e2e" run is INCOMPLETE/.test(p)));
  const waiver = '\n<!-- qa:waive {"section":"e2e","reason":"flow 11 needs Health data","by":"Michał"} -->\n';
  const r = ship(completeRecord({ e2e: 'INCOMPLETE', extra: waiver }));
  assert.equal(r.ok, true);
  assert.match(r.notes.join('\n'), /waived by Michał/);
  const bad = ship(completeRecord({ e2e: 'FAIL', extra: '\n<!-- qa:waive {"section":"e2e"} -->\n' }));
  assert.ok(bad.problems.some((p) => /malformed waiver/.test(p)));
});

test('a waiver inside a tool section does not count', () => {
  let md = completeRecord({ e2e: 'FAIL' });
  md = writeSection(
    md,
    'e2e',
    `${formatStamp({ commit: SHA, result: 'FAIL', ran: RAN })}\n<!-- qa:waive {"section":"e2e","reason":"x","by":"y"} -->`
  );
  assert.equal(waivers(md).waivers.length, 0);
  assert.equal(ship(md).ok, false);
});

test('dirty and filtered runs never ship', () => {
  let md = completeRecord();
  md = writeSection(md, 'e2e', formatStamp({ commit: SHA, result: 'PASS', ran: RAN, filtered: true }));
  md = writeSection(md, 'gate', formatStamp({ commit: SHA, result: 'PASS', ran: RAN, dirty: true }));
  const r = ship(md);
  assert.ok(r.problems.some((p) => /part of the suite/.test(p)));
  assert.ok(r.problems.some((p) => /uncommitted changes/.test(p)));
});

test('stageForBase: main ships, release/* needs the record, anything else is free', () => {
  assert.equal(stageForBase('main'), 'ship');
  assert.equal(stageForBase('release/v0.18.0'), 'release');
  assert.equal(stageForBase('scope/v0.18.0'), null);
});

const JUNIT = `<?xml version="1.0" encoding="UTF-8"?>
<testsuites>
  <testsuite name="Test Suite" device="iPhone" tests="3" failures="1" time="90">
    <testcase id="01-auth" name="01-auth" classname="01-auth" time="20.5"/>
    <testcase id="10-dashboard" name="10-dashboard" classname="10-dashboard" time="40">
    </testcase>
    <testcase id="19-daily-goal" name="19-daily-goal" classname="19-daily-goal" time="29.5">
      <failure>Element not found: Id matching regex: goal-today &amp; more</failure>
    </testcase>
  </testsuite>
</testsuites>`;

test('parseJunit reads Maestro flows, failures decoded', () => {
  assert.deepEqual(parseJunit(JUNIT), [
    { name: '01-auth', seconds: 20.5, failure: null },
    { name: '10-dashboard', seconds: 40, failure: null },
    { name: '19-daily-goal', seconds: 29.5, failure: 'Element not found: Id matching regex: goal-today & more' },
  ]);
});

test('flowsOrder reads the suite order from config.yaml', () => {
  const config = readFileSync(new URL('../../apps/mobile/e2e/config.yaml', import.meta.url), 'utf8');
  const order = flowsOrder(config);
  assert.equal(order[0], '01-auth');
  assert.equal(order.at(-1), '08-sign-out');
  assert.ok(order.includes('19-daily-goal'));
});

test('e2e outcome: PASS only when every expected flow ran and passed', () => {
  const pass = parseJunit(JUNIT).map((c) => ({ ...c, failure: null }));
  assert.equal(
    e2eOutcome({ expected: ['01-auth', '10-dashboard', '19-daily-goal'], cases: pass, exitCode: 0 }).result,
    'PASS'
  );
  const missing = e2eOutcome({
    expected: ['01-auth', '10-dashboard', '19-daily-goal', '15-account-settings'],
    cases: pass,
    exitCode: 0,
  });
  assert.equal(missing.result, 'INCOMPLETE');
  assert.match(missing.reasons.join(' '), /Not run: 15-account-settings/);
  assert.equal(e2eOutcome({ expected: [], cases: parseJunit(JUNIT), exitCode: 1 }).result, 'FAIL');
  assert.equal(
    e2eOutcome({ expected: ['01-auth'], cases: pass.slice(0, 1), filtered: true, exitCode: 0 }).result,
    'INCOMPLETE'
  );
});

test('the written sections carry a valid stamp with their result', () => {
  const cases = parseJunit(JUNIT);
  const outcome = e2eOutcome({ expected: [], cases, exitCode: 1 });
  const text = e2eSection({
    commit: SHA,
    ran: RAN,
    outcome,
    cases,
    device: 'iPhone 17 Pro Simulator (iOS 27.0)',
    command: 'run.sh',
  });
  const stamp = parseStamp(text);
  assert.equal(stamp.ok, true);
  assert.equal(stamp.meta.result, 'FAIL');
  assert.match(text, /`19-daily-goal`: Element not found/);

  const gate = gateSection({
    commit: OTHER,
    ran: RAN,
    steps: [
      { name: 'ci:quality', command: 'pnpm run ci:quality', code: 0, seconds: 300 },
      { name: 'Admin Postgres tests', command: 'x', code: null, seconds: 0, skipped: 'no database' },
    ],
  });
  assert.equal(gate.result, 'INCOMPLETE');
  assert.equal(parseStamp(gate.text).meta.commit, OTHER);
  assert.match(gate.text, /Admin Postgres tests not run: no database/);
});
