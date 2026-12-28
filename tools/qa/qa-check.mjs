#!/usr/bin/env node
/**
 * pnpm qa:check: is the version's QA record there (PR into release/*) and complete for the code
 * being shipped (PR into main)? Local only: no GitHub Actions minutes. The rule is ./check.mjs.
 *
 *   pnpm qa:check                         the record on disk against HEAD, as for a merge into main
 *   pnpm qa:check --stage release         only "is the record there"
 *   pnpm qa:check --pr 245                the PR's head as pushed, stage from its base branch
 *   pnpm qa:check --pr 245 --post-status  also set the commit status `release-qa` on the PR head
 *   pnpm qa:check --head origin/release/v0.18.0 [--stage ship|release]
 *
 * Exit: 0 pass (or nothing required), 1 fail, 2 could not check.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { evaluateQa, stageForBase } from './check.mjs';
import { qaDocPath } from './qa-doc.mjs';

export const STATUS_CONTEXT = 'release-qa';

function run(bin, args, opts = {}) {
  return execFileSync(bin, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...opts }).trim();
}

function tryRun(bin, args) {
  try {
    return { ok: true, out: run(bin, args) };
  } catch (e) {
    return { ok: false, out: String(e.stderr ?? e.message ?? '').trim() };
  }
}

function parseArgs(argv) {
  const args = { postStatus: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--post-status') {
      args.postStatus = true;
    } else if (a === '--pr' || a === '--head' || a === '--stage') {
      args[a.slice(2)] = argv[++i];
    } else if (a === '--') {
      continue;
    } else {
      throw new Error(`unknown argument: ${a}`);
    }
  }
  if (args.stage && !['release', 'ship'].includes(args.stage)) {
    throw new Error('--stage is release or ship');
  }
  if (args.postStatus && !args.pr && !args.head) {
    throw new Error('--post-status needs --pr or --head (a pushed commit)');
  }
  return args;
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`qa:check: ${e.message}`);
    return 2;
  }
  const root = run('git', ['rev-parse', '--show-toplevel']);
  const git = (a) => run('git', ['-C', root, ...a]);

  let head;
  let stage = args.stage;
  let label;
  if (args.pr) {
    const pr = tryRun('gh', ['pr', 'view', args.pr, '--json', 'number,baseRefName,headRefName,headRefOid']);
    if (!pr.ok) {
      console.error(`qa:check: could not read PR ${args.pr}: ${pr.out}`);
      return 2;
    }
    const info = JSON.parse(pr.out);
    stage = stage ?? stageForBase(info.baseRefName);
    label = `PR #${info.number} (${info.headRefName} → ${info.baseRefName})`;
    if (!stage) {
      console.log(`qa:check: ${label}: no QA record required for a PR into ${info.baseRefName}.`);
      return 0;
    }
    tryRun('git', ['-C', root, 'fetch', '-q', 'origin', 'main', info.headRefName]);
    head = info.headRefOid;
  } else if (args.head) {
    tryRun('git', ['-C', root, 'fetch', '-q', 'origin']);
    head = git(['rev-parse', `${args.head}^{commit}`]);
    label = args.head;
  }
  stage = stage ?? 'ship';

  const onDisk = !head;
  const headSha = head ?? git(['rev-parse', 'HEAD']);
  label = label ?? `working tree at ${headSha.slice(0, 8)}`;

  const readAtHead = (path) => {
    if (onDisk) {
      const file = join(root, path);
      return existsSync(file) ? readFileSync(file, 'utf8') : null;
    }
    const r = tryRun('git', ['-C', root, 'show', `${headSha}:${path}`]);
    return r.ok ? r.out + '\n' : null;
  };

  const pkg = readAtHead('package.json');
  if (!pkg) {
    console.error('qa:check: no package.json at the head');
    return 2;
  }
  const version = JSON.parse(pkg).version;
  const md = readAtHead(qaDocPath(version));

  const hasMain = tryRun('git', ['-C', root, 'rev-parse', '--verify', '-q', 'origin/main']).ok;
  const result = evaluateQa({
    stage,
    version,
    md,
    containsMain: hasMain
      ? tryRun('git', ['-C', root, 'merge-base', '--is-ancestor', 'origin/main', headSha]).ok
      : undefined,
    isAncestor: (sha) => tryRun('git', ['-C', root, 'merge-base', '--is-ancestor', sha, headSha]).ok,
    changedSince: (sha) => {
      // On disk: the working tree, uncommitted edits included; otherwise the head commit.
      const range = onDisk ? [sha] : [sha, headSha];
      return git(['diff', '--name-only', '--no-renames', ...range])
        .split('\n')
        .filter(Boolean);
    },
  });

  const what = stage === 'ship' ? 'complete for release → main' : 'present on the release branch';
  console.log(`qa:check: ${label}, v${version}, ${qaDocPath(version)} ${what}?`);
  for (const n of result.notes) {
    console.log(`  note: ${n}`);
  }
  for (const p of result.problems) {
    console.log(`  ✗ ${p}`);
  }
  console.log(result.ok ? 'qa:check: PASS' : `qa:check: FAIL (${result.problems.length} problem(s))`);

  if (args.postStatus) {
    const description = result.ok
      ? `QA record ${stage === 'ship' ? 'complete' : 'present'} (pnpm qa:check, local)`
      : result.problems[0].slice(0, 139);
    const posted = tryRun('gh', [
      'api',
      '-X',
      'POST',
      `repos/{owner}/{repo}/statuses/${headSha}`,
      '-f',
      `state=${result.ok ? 'success' : 'failure'}`,
      '-f',
      `context=${STATUS_CONTEXT}`,
      '-f',
      `description=${description}`,
    ]);
    console.log(
      posted.ok
        ? `qa:check: status ${STATUS_CONTEXT} set on ${headSha.slice(0, 8)}`
        : `qa:check: could not set the status: ${posted.out}`
    );
  }
  return result.ok ? 0 : 1;
}

process.exitCode = main();
