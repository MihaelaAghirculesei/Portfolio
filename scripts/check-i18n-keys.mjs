#!/usr/bin/env node
// Lint step: every translation key written literally in src/app must exist in
// both en.json and de.json. A missing key does not break the build: the
// translate pipe falls back to the key itself, so "landingPage.heroSection"
// ended up as a screen reader label. Both files must also hold the same keys.
// Keys built at runtime (e.g. `seo.${key}.title`) are out of reach here and
// are covered by their own unit tests.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const APP_DIR = join('src', 'app');
const I18N_DIR = join('src', 'assets', 'i18n');
const LANGS = ['en', 'de'];
const KEY = String.raw`[a-zA-Z]+(?:\.[a-zA-Z0-9_]+)+`;
const PATTERNS = [
  new RegExp(String.raw`['"](${KEY})['"]\s*\|\s*translate\b`, 'g'),
  new RegExp(String.raw`\b(?:instant|get)\(\s*'(${KEY})'`, 'g'),
  new RegExp(String.raw`\b(?:[a-zA-Z]*Key|key|title|label)\s*:\s*'(${KEY})'`, 'g'),
];

function leafKeys(node, prefix = '', out = new Set()) {
  for (const [name, value] of Object.entries(node)) {
    const key = `${prefix}${name}`;
    if (value !== null && typeof value === 'object') {
      leafKeys(value, `${key}.`, out);
    } else {
      out.add(key);
    }
  }
  return out;
}

function sourceFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name))
    .filter((file) => file.endsWith('.html') || (file.endsWith('.ts') && !file.endsWith('.spec.ts')));
}

const dictionaries = Object.fromEntries(
  LANGS.map((lang) => [lang, leafKeys(JSON.parse(readFileSync(join(I18N_DIR, `${lang}.json`), 'utf8')))]),
);

const used = new Map();
for (const file of sourceFiles(APP_DIR)) {
  const source = readFileSync(file, 'utf8');
  for (const pattern of PATTERNS) {
    for (const [, key] of source.matchAll(pattern)) {
      used.set(key, [...(used.get(key) ?? []), file]);
    }
  }
}

const problems = [];
for (const [key, files] of [...used].sort(([a], [b]) => a.localeCompare(b))) {
  const missingIn = LANGS.filter((lang) => !dictionaries[lang].has(key));
  if (missingIn.length > 0) {
    problems.push(`"${key}" missing in ${missingIn.map((lang) => `${lang}.json`).join(', ')} (used in ${[...new Set(files)].join(', ')})`);
  }
}
for (const lang of LANGS) {
  for (const other of LANGS.filter((l) => l !== lang)) {
    for (const key of dictionaries[lang]) {
      if (!dictionaries[other].has(key)) {
        problems.push(`"${key}" is in ${lang}.json but not in ${other}.json`);
      }
    }
  }
}

if (problems.length > 0) {
  console.error(`[check-i18n-keys] ${problems.length} problem(s):`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(1);
}
console.log(`[check-i18n-keys] ${used.size} keys used in src/app, all present in ${LANGS.join(' and ')}`);
