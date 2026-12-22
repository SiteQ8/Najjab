import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, extname, relative, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const bundle = JSON.parse(readFileSync(join(root, 'docs/data/bundle.json'), 'utf8'));
export const ARABIC = /[\u0600-\u06FF]/;
const stripPlaceholders = (s) => s.replace(/\{[^}]*\}/g, '');
// Decimal version numbers such as 2.1 or 8.2.2 are numbers, not sentence punctuation.
const stripVersions = (s) => s.replace(/\d+(?:\.\d+)+/g, '');
export const sentencePeriods = (s) => (stripVersions(stripPlaceholders(s)).match(/\./g) || []).length;
export const digits = (s) => (stripPlaceholders(s).match(/\d+/g) || []).sort();
const latinTokens = (s) => stripVersions(stripPlaceholders(s)).match(/[A-Za-z][A-Za-z0-9/&+-]*/g) || [];

// Arabic commas sit against the word before them and take one space after; the semicolon is not used.
export const badComma = (s) => /؛|\s،|،(?!\s)|،\s\s/.test(s);

// An Arabic sentence: ends with a single period, Arabic commas only, Latin tokens start uppercase or digit.
export function arabicSentence(ar, where) {
  assert.ok(ARABIC.test(ar), `${where}: Arabic text expected`);
  assert.ok(ar.trim().endsWith('.'), `${where}: must end with a period`);
  assert.equal(sentencePeriods(ar), 1, `${where}: a period may only close the sentence`);
  assert.ok(!badComma(ar), `${where}: spacing of a comma, or a semicolon`);
  assert.ok(!/[,;:]/.test(stripPlaceholders(ar)), `${where}: Latin punctuation in an Arabic sentence`);
  for (const tok of latinTokens(ar)) assert.match(tok, /^[A-Z0-9]/, `${where}: stray lowercase Latin word "${tok}"`);
}

// An Arabic label or question: no periods at all, the same rules for commas and Latin words.
export function arabicLabel(ar, where) {
  assert.ok(ARABIC.test(ar), `${where}: Arabic text expected`);
  assert.equal(sentencePeriods(ar), 0, `${where}: a label carries no period`);
  assert.ok(!badComma(ar), `${where}: spacing of a comma, or a semicolon`);
  assert.ok(!/[,;:]/.test(stripPlaceholders(ar)), `${where}: no Latin punctuation in a label`);
  for (const tok of latinTokens(ar)) assert.match(tok, /^[A-Z0-9]/, `${where}: stray lowercase Latin word "${tok}"`);
}

export function pair(en, ar, where) {
  assert.ok(en && ar, `${where}: both languages required`);
  assert.ok(!ARABIC.test(en), `${where}: English text contains Arabic`);
  assert.deepEqual(digits(ar), digits(en), `${where}: every number must survive translation`);
}

// Every {en, ar} pair anywhere in a value, with its path.
export function pairs(value, path = '$', out = []) {
  if (Array.isArray(value)) value.forEach((v, i) => pairs(v, `${path}[${i}]`, out));
  else if (value && typeof value === 'object') {
    if (typeof value.en === 'string' && typeof value.ar === 'string') out.push({ en: value.en, ar: value.ar, path });
    for (const [k, v] of Object.entries(value)) if (k !== 'en' && k !== 'ar') pairs(v, `${path}.${k}`, out);
  }
  return out;
}

const TEXT = new Set(['.js', '.mjs', '.json', '.md', '.html', '.css', '.txt', '.xml', '.svg', '.yml', '']);
const isText = (name) => TEXT.has(extname(name)) || ['LICENSE', 'CNAME', '.gitignore', '.nojekyll'].includes(basename(name));
// Every text file that is or would be committed, as git sees it, so working folders the repository ignores stay out.
// Outside a git checkout (an unpacked package, say) every file under the root is read instead.
export function textFiles(dir = root) {
  const git = spawnSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z'], { cwd: dir, encoding: 'utf8' });
  if (git.status === 0 && git.stdout) {
    return git.stdout.split('\0').filter((f) => f && isText(f) && existsSync(join(dir, f)) && statSync(join(dir, f)).isFile());
  }
  return walk(dir);
}
function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    if (['.git', 'node_modules'].includes(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) out.push(...walk(p));
    else if (isText(name)) out.push(relative(root, p));
  }
  return out;
}
