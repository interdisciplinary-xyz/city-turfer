#!/usr/bin/env node
// PreToolUse (Bash): enforce the branch/release policy (docs/process/release-manager.md), the
// release-tooling rule and the device-data rule. deny = Claude must change course; ask = the user
// confirms in the prompt.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { gitBranch, gitContext } from '../../tools/harness/git-context.mjs';
import { bashFindings, prMergeSelectors } from '../../tools/harness/hook-rules.mjs';

const payload = JSON.parse(readFileSync(0, 'utf8') || '{}');
const command = payload.tool_input?.command ?? '';
// Cheap prefilter: only commands that can mention a guarded tool pay for git and parsing.
// Keep in step with bashFindings: a repo script that copies device data (DEVICE_COPY_SCRIPTS) too.
if (!/\b(git|gh|xcrun|idevice\w*|commit-and-tag-version|release|device-diagnose\.sh)\b/.test(command)) {
  process.exit(0);
}

// The checkout Claude is in: payload.cwd follows Claude into worktrees and after `cd`, while
// CLAUDE_PROJECT_DIR stays where the session started (https://code.claude.com/docs/en/hooks).
const root = payload.cwd ?? process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
// `cd <dir> && git push` and `git -C <dir> push` are judged on that folder's branch.
const findings = bashFindings(command, { ...gitContext(root), cwd: resolve(root), branchAt: gitBranch });

// release-qa: a PR into release/* needs the version's QA record, a PR into main a complete one
// (docs/process/release-manager.md, "The QA record"). Checked here, locally, not in GitHub Actions.
const qaCheck = fileURLToPath(new URL('../../tools/qa/qa-check.mjs', import.meta.url));
for (const selector of prMergeSelectors(command)) {
  const pr = selector || gitBranch(root);
  const r = spawnSync(process.execPath, [qaCheck, '--pr', pr], { cwd: root, encoding: 'utf8', timeout: 60_000 });
  const out = `${r.stdout ?? ''}${r.stderr ?? ''}`.trim();
  if (r.status === 1) {
    findings.push({
      decision: 'deny',
      rule: 'release-qa',
      message: `The QA record does not allow this merge yet:\n${out}`,
    });
  } else if (r.status !== 0) {
    findings.push({
      decision: 'ask',
      rule: 'release-qa',
      message: `Could not check the QA record for PR ${pr} (pnpm qa:check --pr ${pr}): ${out || r.error?.message || 'no output'}`,
    });
  }
}
if (findings.length) {
  const decision = findings.some((f) => f.decision === 'deny') ? 'deny' : 'ask';
  const reason = findings
    .filter((f) => f.decision === decision)
    .map((f) => `[${f.rule}] ${f.message}`)
    .join('\n');
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: decision,
        permissionDecisionReason: `.claude/hooks/pre-bash.mjs:\n${reason}`,
      },
    })
  );
}
