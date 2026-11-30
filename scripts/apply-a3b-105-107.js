'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-a3b-105-107-regression.js');

function findJsonObject(source, marker) {
  const markerStart = source.indexOf(marker);
  assert.ok(markerStart >= 0, marker + ' exists');
  const objectStart = source.indexOf('{', markerStart);
  assert.ok(objectStart >= 0, marker + ' JSON starts');
  let depth = 0, quote = '', escaped = false, objectEnd = -1;
  for (let i = objectStart; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === String.fromCharCode(92)) escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
  }
  assert.ok(objectEnd > objectStart, marker + ' JSON closes');
  return { objectStart, objectEnd };
}

function replaceOnce(source, before, after, label) {
  assert.ok(source.includes(before), label + ' baseline text exists');
  assert.equal(source.indexOf(before), source.lastIndexOf(before), label + ' baseline text is unique');
  return source.replace(before, after);
}

let html = fs.readFileSync(htmlPath, 'utf8');
const detailRange = findJsonObject(html, 'const JAPANESE_CARD_DETAILS = ');
const details = JSON.parse(html.slice(detailRange.objectStart, detailRange.objectEnd + 1));
const wikiUrl = 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D';
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';

const variants = [
  ['A3B-105', 'A1-104', 'サンダーex'],
  ['A3B-106', 'A2-095', 'エルレイドex'],
  ['A3B-107', 'A3B-066', 'イーブイのバッグ']
];

for (const [id, baseId, name] of variants) {
  assert.equal(details[id], undefined, id + ' is currently missing');
  const base = details[baseId];
  assert.ok(base && base.detailAvailable === true && base.identityVerified === true,
    'verified base print ' + baseId + ' is required');
  assert.equal(base.nameJa, name, baseId + ' base name must match confirmed illustration variant');

  const card = JSON.parse(JSON.stringify(base));
  Object.assign(card, {
    id,
    set: 'A3B',
    number: Number(id.slice(-3)),
    nameJa: name,
    detailAvailable: true,
    identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/' + id.replace('A3B-', 'A3b-'),
    source: sourceLabel,
    secondarySourceUrl: wikiUrl
  });
  details[id] = card;
}

html = html.slice(0, detailRange.objectStart) +
  JSON.stringify(details, null, 4) +
  html.slice(detailRange.objectEnd + 1);
fs.writeFileSync(htmlPath, html);

const testsDir = path.join(root, 'tests');
const priorBatchTests = fs.readdirSync(testsDir)
  .filter(name => /^card-japanese-detail-a3b-\d{3}-\d{3}-regression\.js$/.test(name))
  .sort();
assert.ok(priorBatchTests.length >= 14, 'all previous A3b batch regression files are present');

const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3669, 3672],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3665, 3668],
  ['missingJapaneseDetails', 217, 214]
];
for (const filename of regressionTargets) {
  const fullPath = path.join(testsDir, filename);
  let testContent = fs.readFileSync(fullPath, 'utf8');
  for (const [field, before, after] of assertionSpecs) {
    const summaryAssertion = 'assert.equal(summary.' + field + ', ' + before + ');';
    const reportAssertion = 'assert.equal(report.summary.' + field + ', ' + before + ');';
    const oldAssertion = testContent.includes(summaryAssertion) ? summaryAssertion : reportAssertion;
    assert.ok(testContent.includes(oldAssertion), filename + ' ' + field + ' baseline assertion exists');
    testContent = replaceOnce(
      testContent,
      oldAssertion,
      oldAssertion.replace(', ' + before + ');', ', ' + after + ');'),
      filename + ' ' + field
    );
  }
  fs.writeFileSync(fullPath, testContent);
}

fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst variants = [\n  ['A3B-105', 'A1-104', 'サンダーex'],\n  ['A3B-106', 'A2-095', 'エルレイドex'],\n  ['A3B-107', 'A3B-066', 'イーブイのバッグ']\n];\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D';\n\nfor (const [id, baseId, name] of variants) {\n  const card = details[id];\n  const base = details[baseId];\n  assert.ok(card, id + ' Japanese print record exists');\n  assert.ok(base && base.detailAvailable === true && base.identityVerified === true,\n    baseId + ' verified base record exists');\n  assert.equal(card.id, id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(id.slice(-3)));\n  assert.equal(card.nameJa, name);\n  assert.equal(base.nameJa, name);\n\n  const cardContent = { ...card };\n  const baseContent = { ...base };\n  for (const field of ['id', 'set', 'number', 'sourceUrl', 'source', 'secondarySourceUrl']) {\n    delete cardContent[field];\n    delete baseContent[field];\n  }\n  assert.deepEqual(cardContent, baseContent,\n    id + ' complete card data must match the verified same-card illustration variant ' + baseId);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3672);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3668);\nassert.equal(report.summary.missingJapaneseDetails, 214);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const [id] of variants) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === id), id + ' is no longer missing');\n}\nconsole.log('A3b-105 through A3b-107 verified alternate-print Japanese detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,669 records**',
  '- Embedded Japanese details: **3,672 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,665**',
  '- Catalog prints matched to details: **3,668**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **217 prints** (**94.41%** coverage)',
  '- Missing embedded Japanese detail: **214 prints** (**94.49%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 217 missing print IDs are produced by the CI artifact ',
  'The exact 214 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 105–107 (2026-11-30)',
  '',
  '- Added three verified Japanese print-level records: A3b-105 サンダーex, A3b-106 エルレイドex, and A3b-107 イーブイのバッグ.',
  '- Confirmed the exact illustration-variant mappings on each Japanese card page: A3b-105 → A1-104, A3b-106 → A2-095, and A3b-107 → A3b-066.',
  '- Reused every Japanese stat, weakness, Retreat Cost, Ability/Trainer effect, attack, Energy requirement, ex flag, and effect from the matching verified base print; assigned each A3b print its own collector ID and Japanese source URL.',
  '- Added full-field equality regressions for all three variants, updated every earlier A3b batch test and the global coverage test, and ran the complete regression suite and detail coverage audit.',
  '- Updated audit: 3,669 → 3,672 embedded records; 3,665 → 3,668 catalogue prints matched; 217 → 214 missing; coverage 94.41% → 94.49%.',
  '- Sources: https://www.pokemontcgpocket.app/ja/card/A3b-105 through /A3b-107; individual illustration-variant lists confirm the base mappings; A3b set index https://www.pokemontcgpocket.app/ja/set/eevee-grove. These are community/reference sources, not official Pokémon publications.',
  '- A3b contains 107 catalogue prints in total; there is no A3b-108. The next missing print in the audit queue is C1-001.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-105 through A3b-107; all three are confirmed illustration variants of verified existing records.');
console.log('Updated previous A3b batch regression files: ' + priorBatchTests.length);
