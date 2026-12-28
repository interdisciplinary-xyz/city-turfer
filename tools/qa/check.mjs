/**
 * The rule behind `pnpm qa:check` (docs/process/release-manager.md, "The QA record"). Pure: git
 * answers come in as functions, so the rule is unit-tested without a repository.
 *
 * Stages:
 * - `release`: a PR into `release/vX.Y.Z` (scope → release, or a fix on the release branch). The
 *   head must carry the version's QA record: a release branch never exists without one.
 * - `ship`: a PR into `main` (release → main). The record must be complete for the code being
 *   shipped: both tool sections stamped on an ancestor of the head with no code changed since,
 *   PASS or waived by name, every manual row with a result and the sign-off ticked.
 */
import { manualRows, openSignOff, qaDocPath, readSection, SECTIONS, waivers } from './qa-doc.mjs';

/**
 * Paths that may change after a stamp without invalidating it: documentation, and agent memory
 * (`.claude/agent-memory/`, notes that never ship; qa:release ignores them in its clean-tree check).
 */
export function changeAllowedAfterStamp(path) {
  return path.startsWith('docs/') || path.startsWith('.claude/agent-memory/');
}

/**
 * @param {object} input
 * @param {'release'|'ship'} input.stage
 * @param {string} input.version          version in the head's package.json
 * @param {string | null} input.md        the QA record at the head, or null when missing
 * @param {boolean} [input.containsMain]  the head contains origin/main (ship only)
 * @param {(sha: string) => boolean} [input.isAncestor]   sha is in the head's history
 * @param {(sha: string) => string[]} [input.changedSince] files changed from sha to the head
 * @returns {{ ok: boolean, problems: string[], notes: string[] }}
 */
export function evaluateQa({ stage, version, md, containsMain, isAncestor, changedSince }) {
  const problems = [];
  const notes = [];
  const path = qaDocPath(version);

  if (md === null) {
    problems.push(
      `${path} is missing. Every release branch carries its QA record: start it from ` +
        'docs/quality/qa-record-template.md (or run `pnpm qa:release`, which creates it).'
    );
    return { ok: false, problems, notes };
  }
  if (!md.startsWith('---\n')) {
    problems.push(`${path} has no frontmatter (docs/process/docs-conventions.md).`);
  }
  if (stage === 'release') {
    notes.push(`${path} is present; it must be complete before the release → main merge.`);
    return { ok: problems.length === 0, problems, notes };
  }

  if (containsMain === false) {
    problems.push('The release head does not contain origin/main: merge main into the release first, then re-run QA.');
  }

  const { waivers: waived, problems: waiverProblems } = waivers(md);
  problems.push(...waiverProblems);

  for (const name of SECTIONS) {
    const section = readSection(md, name);
    if (!section) {
      problems.push(`The "${name}" section is missing: run \`pnpm qa:release\` on the release head.`);
      continue;
    }
    if (!section.stamp.ok && section.stamp.reason === 'no stamp') {
      problems.push(`The "${name}" section has no run yet: run \`pnpm qa:release\` on the release head.`);
      continue;
    }
    if (!section.stamp.ok) {
      problems.push(`The "${name}" section's stamp is invalid: ${section.stamp.reason}.`);
      continue;
    }
    const { meta } = section.stamp;
    const short = meta.commit.slice(0, 8);
    if (meta.dirty) {
      problems.push(`The "${name}" run (${short}) was on a tree with uncommitted changes: re-run on a clean checkout.`);
    }
    if (meta.filtered) {
      problems.push(`The "${name}" run (${short}) covered only part of the suite: re-run it whole.`);
    }
    if (!isAncestor(meta.commit)) {
      problems.push(`The "${name}" run is for ${short}, which is not in the release head's history: re-run.`);
      continue;
    }
    const changed = changedSince(meta.commit).filter((f) => !changeAllowedAfterStamp(f));
    if (changed.length) {
      const list = changed.slice(0, 5).join(', ') + (changed.length > 5 ? ', …' : '');
      problems.push(`The "${name}" results are for ${short}; code changed since (${list}): re-run.`);
    }
    if (meta.result !== 'PASS') {
      const w = waived.find((x) => x.section === name);
      if (w) {
        notes.push(`"${name}" is ${meta.result}, waived by ${w.by}: ${w.reason}`);
      } else {
        problems.push(`The "${name}" run is ${meta.result}: fix it and re-run, or waive it by name in the record.`);
      }
    }
  }

  const manual = manualRows(md);
  if (manual.missing) {
    problems.push('The "## 2. Manual tests" chapter is missing.');
  } else if (manual.rows.length === 0) {
    problems.push('"## 2. Manual tests" lists no test.');
  } else {
    for (const row of manual.rows.filter((r) => r.problem)) {
      problems.push(`Manual test "${row.test}": ${row.problem}.`);
    }
  }

  const open = openSignOff(md);
  if (open === null) {
    problems.push('The "## 3. Sign-off" chapter is missing.');
  } else {
    for (const item of open) {
      problems.push(`Sign-off not ticked: ${item}`);
    }
  }

  return { ok: problems.length === 0, problems, notes };
}

/** Stage for a PR's base branch, or null when the QA record is not required for it. */
export function stageForBase(base) {
  if (base === 'main') {
    return 'ship';
  }
  if (/^release\/v\d+\.\d+\.\d+$/.test(base)) {
    return 'release';
  }
  return null;
}
