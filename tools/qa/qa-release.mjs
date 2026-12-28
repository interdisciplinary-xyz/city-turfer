#!/usr/bin/env node
/**
 * pnpm qa:release: run the release QA on this machine and write the results into the version's QA
 * record, docs/sessions/vX.Y.Z-qa.md (docs/process/release-manager.md, "The QA record"). No GitHub
 * Actions minutes: everything runs here.
 *
 *   pnpm qa:release                 both steps on a clean checkout of the release head
 *   pnpm qa:release -- --only gate  the local gate only (CI's two workflows)
 *   pnpm qa:release -- --only e2e   the Maestro suite only
 *   pnpm qa:release -- --flow 19-daily-goal   one flow (stamped filtered: never ships)
 *
 * 1. Local gate: check:secret-files --tracked, ci:quality (turbo cache off), commitlint over
 *    origin/main..HEAD. The admin's Postgres tests run when PAYLOAD_TEST_DATABASE_URL is set, as in
 *    CI; without it the gate is INCOMPLETE.
 * 2. E2E: a Release build of this commit for the booted iOS Simulator (its API URL baked in as
 *    http://127.0.0.1:8787), the API dev server started if it is not running (AUTH_FIXED_CODE), then
 *    apps/mobile/e2e/run.sh over the whole suite and its JUnit report.
 *
 * It refuses a tree with uncommitted changes (other than the QA record itself), and exits with the
 * worse step's code: 0 PASS, 1 FAIL, 2 INCOMPLETE or refused.
 */
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { qaDocPath, readSection, writeSection } from './qa-doc.mjs';
import { e2eOutcome, e2eSection, flowsOrder, gateSection, parseJunit } from './qa-report.mjs';

const API_URL = 'http://127.0.0.1:8787';
const BUNDLE = 'com.cityturfer.app';
const TEMPLATE = 'docs/quality/qa-record-template.md';
/** In apps/mobile/ios: the iOS fingerprint that native project was generated for (written here). */
const NATIVE_MARKER = '.qa-fingerprint';

function sh(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, ...opts });
  return { code: r.status ?? 1, out: `${r.stdout ?? ''}${r.stderr ?? ''}` };
}

function parseArgs(argv) {
  const a = { only: null, flow: null };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--only') {
      a.only = argv[++i];
    } else if (argv[i] === '--flow') {
      a.flow = argv[++i];
    } else if (argv[i] !== '--') {
      throw new Error(`unknown argument: ${argv[i]}`);
    }
  }
  if (a.only && !['gate', 'e2e'].includes(a.only)) {
    throw new Error('--only is gate or e2e');
  }
  return a;
}

const root = sh('git', ['rev-parse', '--show-toplevel']).out.trim();
const logDir = join(tmpdir(), `cityturfer-qa-${Date.now()}`);
mkdirSync(logDir, { recursive: true });

/** Run one gate step, its output to a log file; keep the last lines for the record. */
function step(name, command, args, env = {}) {
  process.stdout.write(`qa:release: ${name}… `);
  const t0 = Date.now();
  const r = sh(command, args, { cwd: root, env: { ...process.env, ...env } });
  const seconds = (Date.now() - t0) / 1000;
  const log = join(logDir, `${name.replace(/\W+/g, '-')}.log`);
  writeFileSync(log, r.out);
  console.log(r.code === 0 ? `PASS (${Math.round(seconds)} s)` : `FAIL (exit ${r.code}, log ${log})`);
  const tail = r.out.split('\n').slice(-25).join('\n');
  return { name, command: [command, ...args].join(' '), code: r.code, seconds, tail };
}

function runGate() {
  sh('git', ['-C', root, 'fetch', '-q', 'origin', 'main']);
  const steps = [
    step('Secret files', 'pnpm', ['run', 'check:secret-files', '--', '--tracked']),
    step('ci:quality', 'pnpm', ['run', 'ci:quality'], { TURBO_FORCE: 'true' }),
    step('Commit naming', 'pnpm', ['exec', 'commitlint', '--from', 'origin/main', '--to', 'HEAD']),
  ];
  if (process.env.PAYLOAD_TEST_DATABASE_URL) {
    steps.push({
      name: 'Admin Postgres tests',
      command: 'in ci:quality (PAYLOAD_TEST_DATABASE_URL set)',
      code: 0,
      seconds: 0,
    });
  } else {
    steps.push({
      name: 'Admin Postgres tests',
      command: 'pnpm --filter @cityturfer/admin run test:unit',
      code: null,
      seconds: 0,
      skipped: 'PAYLOAD_TEST_DATABASE_URL is not set, so ci:quality skipped them (CI runs them on Postgres 17).',
    });
  }
  return steps;
}

function bootedSimulator() {
  const r = sh('xcrun', ['simctl', 'list', 'devices', 'booted', '-j']);
  if (r.code !== 0) {
    return null;
  }
  for (const [runtime, devices] of Object.entries(JSON.parse(r.out).devices ?? {})) {
    const d = devices.find((x) => x.state === 'Booted');
    if (d) {
      const os = runtime.replace(/^.*SimRuntime\./, '').replace(/^iOS-(\d+)-(\d+)$/, 'iOS $1.$2');
      return { udid: d.udid, label: `${d.name} Simulator (${os})` };
    }
  }
  return null;
}

async function apiUp() {
  try {
    const r = await fetch(`${API_URL}/v1/health`, { signal: AbortSignal.timeout(2000) });
    return r.status < 500;
  } catch {
    return false;
  }
}

async function startApi() {
  if (await apiUp()) {
    return null;
  }
  console.log('qa:release: starting the API dev server (PGlite, AUTH_FIXED_CODE=000000)…');
  const child = spawn('pnpm', ['--filter', '@cityturfer/api', 'dev'], {
    cwd: root,
    env: { ...process.env, AUTH_FIXED_CODE: '000000' },
    stdio: 'ignore',
    detached: true,
  });
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 1000));
    if (await apiUp()) {
      return child;
    }
  }
  return child;
}

function stopApi(child) {
  if (child?.pid) {
    try {
      process.kill(-child.pid, 'SIGTERM');
    } catch {
      // already gone
    }
  }
}

function newestResultsDir() {
  const dir = join(root, 'apps/mobile/e2e-results');
  if (!existsSync(dir)) {
    return null;
  }
  const runs = readdirSync(dir)
    .map((d) => join(dir, d))
    .filter((p) => statSync(p).isDirectory())
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  return runs[0] ?? null;
}

async function runE2e({ commit, ran, flow }) {
  const device = bootedSimulator();
  const command = `apps/mobile/e2e/run.sh${flow ? ` ${flow}` : ''}`;
  const expected = flowsOrder(readFileSync(join(root, 'apps/mobile/e2e/config.yaml'), 'utf8'));
  const incomplete = (note, result = 'INCOMPLETE') =>
    e2eSection({
      commit,
      ran,
      device: device?.label ?? 'none',
      command,
      cases: [],
      note,
      outcome: { ...e2eOutcome({ expected, cases: [], filtered: Boolean(flow), exitCode: 1 }), result },
    });
  if (!device) {
    console.log('qa:release: e2e not run: no booted iOS Simulator (xcrun simctl boot <udid>).');
    return { result: 'INCOMPLETE', text: incomplete('No booted iOS Simulator.') };
  }

  // apps/mobile/ios is generated and gitignored: it may come from an older commit. Its fingerprint
  // marker says which native project it is; when it is not this commit's, prebuild first.
  const fp = sh('pnpm', ['-C', 'apps/mobile', 'exec', 'expo-updates', 'fingerprint:generate', '--platform', 'ios'], {
    cwd: root,
  });
  let fingerprint = null;
  try {
    fingerprint = JSON.parse(fp.out.slice(fp.out.indexOf('{'))).hash ?? null;
  } catch {
    fingerprint = null;
  }
  if (!fingerprint) {
    return { result: 'INCOMPLETE', text: incomplete('Could not compute the iOS fingerprint of this commit.') };
  }
  const marker = join(root, 'apps/mobile/ios', NATIVE_MARKER);
  let native = 'matched the existing native project';
  if (!existsSync(marker) || readFileSync(marker, 'utf8').trim() !== fingerprint) {
    console.log('qa:release: the native iOS project is not known to match this commit; expo prebuild --platform ios…');
    const prebuild = sh('pnpm', ['-C', 'apps/mobile', 'exec', 'expo', 'prebuild', '--platform', 'ios'], {
      cwd: root,
      env: { ...process.env, CI: '1' },
    });
    writeFileSync(join(logDir, 'prebuild.log'), prebuild.out);
    if (prebuild.code !== 0) {
      return { result: 'INCOMPLETE', text: incomplete(`expo prebuild failed (log ${join(logDir, 'prebuild.log')}).`) };
    }
    writeFileSync(marker, `${fingerprint}\n`);
    native = 'prebuilt in this run';
  }
  const nativeNote = `iOS fingerprint \`${fingerprint.slice(0, 12)}\`, native project ${native}`;

  const api = await startApi();
  try {
    console.log(`qa:release: building a Release app of ${commit.slice(0, 8)} for the Simulator (10+ min)…`);
    const derived = join(root, 'apps/mobile/ios/build/qa-sim');
    const build = sh(
      'xcodebuild',
      [
        '-workspace',
        'CityTurfer.xcworkspace',
        '-scheme',
        'CityTurfer',
        '-configuration',
        'Release',
        '-sdk',
        'iphonesimulator',
        '-destination',
        'generic/platform=iOS Simulator',
        '-derivedDataPath',
        derived,
      ],
      {
        cwd: join(root, 'apps/mobile/ios'),
        env: { ...process.env, SENTRY_DISABLE_AUTO_UPLOAD: 'true', EXPO_PUBLIC_API_URL: API_URL },
      }
    );
    writeFileSync(join(logDir, 'xcodebuild.log'), build.out);
    if (build.code !== 0) {
      console.log(`qa:release: build FAILED (log ${join(logDir, 'xcodebuild.log')})`);
      return {
        result: 'FAIL',
        text: incomplete(`The Release build failed (xcodebuild exit ${build.code}).`, 'FAIL'),
      };
    }
    const app = join(derived, 'Build/Products/Release-iphonesimulator/CityTurfer.app');
    sh('xcrun', ['simctl', 'terminate', device.udid, BUNDLE]);
    const install = sh('xcrun', ['simctl', 'install', device.udid, app]);
    if (install.code !== 0) {
      return {
        result: 'INCOMPLETE',
        text: incomplete(`Installing the build failed: ${install.out.trim().slice(0, 200)}`),
      };
    }

    console.log(`qa:release: running the Maestro suite on ${device.label}…`);
    const before = newestResultsDir();
    const e2e = sh('bash', ['e2e/run.sh', ...(flow ? [flow] : [])], {
      cwd: join(root, 'apps/mobile'),
      env: { ...process.env, DEVICE: device.udid, DEV_URL: '', E2E_API_URL: API_URL },
    });
    writeFileSync(join(logDir, 'maestro.log'), e2e.out);
    const out = newestResultsDir();
    const report = out && out !== before ? join(out, 'report.xml') : null;
    const cases = report && existsSync(report) ? parseJunit(readFileSync(report, 'utf8')) : [];
    const outcome = e2eOutcome({ expected, cases, filtered: Boolean(flow), exitCode: e2e.code });
    console.log(`qa:release: e2e ${outcome.result} (log ${join(logDir, 'maestro.log')})`);
    return {
      result: outcome.result,
      text: e2eSection({ commit, ran, device: device.label, command, cases, outcome, note: nativeNote, fingerprint }),
    };
  } finally {
    stopApi(api);
  }
}

const EXIT = { PASS: 0, FAIL: 1, INCOMPLETE: 2 };

async function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`qa:release: ${e.message}`);
    return 2;
  }
  const version = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')).version;
  const docPath = qaDocPath(version);
  const dirty = sh('git', ['-C', root, 'status', '--porcelain'])
    .out.split('\n')
    .filter(Boolean)
    .map((l) => l.slice(3))
    .filter((p) => p !== docPath && !p.startsWith('.claude/agent-memory/'));
  if (dirty.length) {
    console.error(
      `qa:release: refused: uncommitted changes would not be what ships (${dirty.slice(0, 5).join(', ')}).`
    );
    console.error('Commit or stash them, or run on a clean checkout of the release head.');
    return 2;
  }

  const commit = sh('git', ['-C', root, 'rev-parse', 'HEAD']).out.trim();
  const file = join(root, docPath);
  let md;
  if (existsSync(file)) {
    md = readFileSync(file, 'utf8');
  } else {
    const body = readFileSync(join(root, TEMPLATE), 'utf8').replace(/^---\n[\s\S]*?\n---\n/, '');
    md =
      [
        '---',
        'status: proposed',
        `verified: ${new Date().toISOString().slice(0, 10)}`,
        'owner: qa-engineer',
        'scope: []',
        `summary: QA record for v${version} (in progress) — local gate, e2e run, manual tests and sign-off`,
        '---',
      ].join('\n') + body.replaceAll('vX.Y.Z', `v${version}`);
    console.log(`qa:release: started ${docPath} from ${TEMPLATE}`);
  }

  const results = [];
  if (args.only !== 'e2e') {
    const gate = gateSection({ commit, ran: new Date().toISOString(), steps: runGate() });
    md = writeSection(md, 'gate', gate.text);
    writeFileSync(file, md);
    results.push(['gate', gate.result]);
  }
  if (args.only !== 'gate') {
    const e2e = await runE2e({ commit, ran: new Date().toISOString(), flow: args.flow });
    md = writeSection(md, 'e2e', e2e.text);
    writeFileSync(file, md);
    results.push(['e2e', e2e.result]);
  }

  console.log('');
  for (const [name, result] of results) {
    console.log(`qa:release: ${name}: ${result}`);
  }
  for (const name of ['gate', 'e2e'].filter((n) => !results.some(([r]) => r === n))) {
    const s = readSection(md, name);
    console.log(
      `qa:release: ${name}: kept from the earlier run${s?.stamp.ok ? ` (${s.stamp.meta.result} on ${s.stamp.meta.commit.slice(0, 8)})` : ''}`
    );
  }
  console.log(`\nNext: fill in the manual tests in ${docPath}, then`);
  console.log(`  git add ${docPath} && git commit -m "docs(release): QA record for v${version}"`);
  console.log('  pnpm qa:check                 (the record against this head)');
  console.log(`Logs: ${logDir}`);
  return Math.max(...results.map(([, r]) => EXIT[r]));
}

process.exitCode = await main();
