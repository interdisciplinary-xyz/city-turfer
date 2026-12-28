/**
 * The version's QA record, `docs/sessions/vX.Y.Z-qa.md` (docs/process/release-manager.md, "The QA
 * record"). Pure text functions shared by `qa:release` (writes) and `qa:check` (reads).
 *
 * Tool-written parts sit between `<!-- <name>:start -->` and `<!-- <name>:end -->` and carry one
 * stamp line, `<!-- qa:meta {"commit":"<sha>","result":"PASS|FAIL|INCOMPLETE","ran":"<ISO>"} -->`.
 * Everything else is written by hand and never touched by a tool.
 */

export const SECTIONS = ['gate', 'e2e'];
export const RESULTS = ['PASS', 'FAIL', 'INCOMPLETE'];
export const MANUAL_HEADING = /^## 2\. Manual tests\b/m;
export const SIGN_OFF_HEADING = /^## 3\. Sign-off\b/m;

/** `docs/sessions/v0.18.0-qa.md` for `0.18.0`. */
export function qaDocPath(version) {
  return `docs/sessions/v${version}-qa.md`;
}

const fence = (name, edge) => `<!-- ${name}:${edge} -->`;

/** @returns {{ start: number, end: number, body: string } | null} the fenced section, markers excluded */
function locate(md, name) {
  const open = fence(name, 'start');
  const close = fence(name, 'end');
  const start = md.indexOf(open);
  if (start === -1) {
    return null;
  }
  const end = md.indexOf(close, start + open.length);
  if (end === -1) {
    return null;
  }
  return { start, end: end + close.length, body: md.slice(start + open.length, end) };
}

/** @returns {string} one stamp line */
export function formatStamp(meta) {
  return `<!-- qa:meta ${JSON.stringify(meta)} -->`;
}

/**
 * @returns {{ ok: true, meta: object } | { ok: false, reason: string }} the stamp of a section body
 */
export function parseStamp(body) {
  const lines = body.split('\n').filter((l) => l.includes('qa:meta'));
  if (lines.length !== 1) {
    return { ok: false, reason: lines.length ? 'more than one stamp' : 'no stamp' };
  }
  const m = lines[0].match(/^<!-- qa:meta (\{.*\}) -->$/);
  if (!m) {
    return { ok: false, reason: 'stamp line is malformed' };
  }
  let meta;
  try {
    meta = JSON.parse(m[1]);
  } catch {
    return { ok: false, reason: 'stamp is not valid JSON' };
  }
  if (typeof meta.commit !== 'string' || !/^[0-9a-f]{40}$/.test(meta.commit)) {
    return { ok: false, reason: 'stamp has no full commit SHA' };
  }
  if (!RESULTS.includes(meta.result)) {
    return { ok: false, reason: `stamp result is not one of ${RESULTS.join(', ')}` };
  }
  if (typeof meta.ran !== 'string' || Number.isNaN(Date.parse(meta.ran))) {
    return { ok: false, reason: 'stamp has no run time' };
  }
  return { ok: true, meta };
}

/** @returns {{ body: string, stamp: ReturnType<typeof parseStamp> } | null} */
export function readSection(md, name) {
  const at = locate(md, name);
  return at ? { body: at.body, stamp: parseStamp(at.body) } : null;
}

/** Replace (or append) a tool-written section; `content` starts with its stamp line. */
export function writeSection(md, name, content) {
  const block = `${fence(name, 'start')}\n${content.trim()}\n${fence(name, 'end')}`;
  const at = locate(md, name);
  if (at) {
    return md.slice(0, at.start) + block + md.slice(at.end);
  }
  return `${md.trimEnd()}\n\n${block}\n`;
}

/** The document with every tool-written section cut out: the hand-written part. */
export function handWritten(md) {
  let out = md;
  for (const name of SECTIONS) {
    const at = locate(out, name);
    if (at) {
      out = out.slice(0, at.start) + out.slice(at.end);
    }
  }
  return out;
}

/**
 * Waivers, hand-written outside the tool sections, one per line:
 * `<!-- qa:waive {"section":"e2e","reason":"…","by":"Michał"} -->`.
 * @returns {{ waivers: {section: string, reason: string, by: string}[], problems: string[] }}
 */
export function waivers(md) {
  const found = [];
  const problems = [];
  for (const line of handWritten(md).split('\n')) {
    // A waiver is a line of its own; a mention in running text (`<!-- qa:waive … -->`) is not one.
    if (!line.trim().startsWith('<!-- qa:waive')) {
      continue;
    }
    const m = line.trim().match(/^<!-- qa:waive (\{.*\}) -->$/);
    let w;
    try {
      w = m && JSON.parse(m[1]);
    } catch {
      w = null;
    }
    if (!w || !SECTIONS.includes(w.section) || !w.reason?.trim() || !w.by?.trim()) {
      problems.push(`malformed waiver (needs section, reason and by): ${line.trim()}`);
      continue;
    }
    found.push(w);
  }
  return { waivers: found, problems };
}

/** Text of the `## <heading>` section up to the next `## ` heading. */
function chapter(md, heading) {
  const m = heading.exec(md);
  if (!m) {
    return null;
  }
  const rest = md.slice(m.index + m[0].length);
  const next = rest.search(/^## /m);
  return next === -1 ? rest : rest.slice(0, next);
}

const cells = (row) =>
  row
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((c) => c.trim());

/**
 * Result of one manual row (its last column): `pass`, `known`, `n/a` or `fail #<PR>`.
 * @returns {string | null} what is wrong with it, or null
 */
export function resultProblem(result) {
  const r = result.replace(/\*\*/g, '').trim().toLowerCase();
  if (r === 'pass' || r === 'known' || r === 'n/a') {
    return null;
  }
  if (/^fail\b/.test(r)) {
    return /#\d+/.test(r) ? null : 'a fail names the PR that fixes it (fail #123)';
  }
  if (r === '' || r === '—' || r === '-' || r === '–') {
    return 'no result yet';
  }
  return `unknown result "${result}" (pass, fail #PR, known or n/a)`;
}

/**
 * Every row of every table under `## 2. Manual tests`.
 * @returns {{ rows: {test: string, result: string, problem: string | null}[], missing: boolean }}
 */
export function manualRows(md) {
  const text = chapter(md, MANUAL_HEADING);
  if (text === null) {
    return { rows: [], missing: true };
  }
  const lines = text.split('\n');
  const rows = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim().startsWith('|')) {
      continue;
    }
    // A header row is the one right above the |---| separator; skip both.
    if (/^\s*\|[\s:|-]+\|\s*$/.test(line) || /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? '')) {
      continue;
    }
    const c = cells(line);
    const result = c[c.length - 1] ?? '';
    rows.push({ test: c[0] ?? '', result, problem: resultProblem(result) });
  }
  return { rows, missing: false };
}

/** Unticked `- [ ]` boxes under `## 3. Sign-off` (null when the chapter is missing). */
export function openSignOff(md) {
  const text = chapter(md, SIGN_OFF_HEADING);
  if (text === null) {
    return null;
  }
  // An item may wrap onto indented lines; join them so the message names the whole item.
  const items = [];
  for (const line of text.split('\n')) {
    const box = line.match(/^\s*- \[( |x|X)\]\s*(.*)$/);
    if (box) {
      items.push({ open: box[1] === ' ', text: box[2].trim() });
    } else if (items.length && /^\s{2,}\S/.test(line)) {
      items[items.length - 1].text += ` ${line.trim()}`;
    }
  }
  return items.filter((i) => i.open).map((i) => i.text);
}
