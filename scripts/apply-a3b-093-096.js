'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-a3b-093-096-regression.js');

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
const reprints = [
  ['A3B-093', 'A2B-004', 'カイロス'],
  ['A3B-094', 'A1-079', 'ラプラス'],
  ['A3B-095', 'A2-054', 'ビリリダマ'],
  ['A3B-096', 'A2-055', 'マルマイン']
];
const wikiUrl = 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D';
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';

for (const [id, baseId, name] of reprints) {
  assert.equal(details[id], undefined, id + ' is currently missing');
  const base = details[baseId];
  assert.ok(base && base.detailAvailable && base.identityVerified, 'verified base print ' + baseId + ' required');
  assert.equal(base.nameJa, name, baseId + ' base name must match the confirmed illustration variant');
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
assert.ok(priorBatchTests.length >= 12, 'all previous A3b batch regression files are present');

const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3657, 3661],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3653, 3657],
  ['missingJapaneseDetails', 229, 225]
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

fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst reprints = [\n  ['A3B-093', 'A2B-004', 'カイロス'],\n  ['A3B-094', 'A1-079', 'ラプラス'],\n  ['A3B-095', 'A2-054', 'ビリリダマ'],\n  ['A3B-096', 'A2-055', 'マルマイン']\n];\nconst fields = [\n  'nameJa', 'hp', 'typeJa', 'stageJa', 'nationalDexNumber',\n  'weaknessText', 'weaknessValue', 'trainerTypeJa',\n  'cardEffectAvailable', 'cardEffectText', 'retreatCost',\n  'retreatEnergyIcons', 'abilities', 'attacks',\n  'detailAvailable', 'identityVerified', 'isEx'\n];\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nfor (const [id, baseId, name] of reprints) {\n  const card = details[id];\n  const base = details[baseId];\n  assert.ok(card, id + ' variant record exists');\n  assert.ok(base && base.detailAvailable && base.identityVerified, baseId + ' verified base record exists');\n  assert.equal(card.id, id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(id.slice(-3)));\n  assert.equal(card.nameJa, name);\n  assert.equal(base.nameJa, name);\n  for (const field of fields) {\n    assert.deepEqual(card[field], base[field], id + ' ' + field + ' must match verified base ' + baseId);\n  }\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3661);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3657);\nassert.equal(report.summary.missingJapaneseDetails, 225);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const [id] of reprints) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === id), id + ' is no longer missing');\n}\nconsole.log('A3b-093 through A3b-096 verified Japanese print-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,657 records**',
  '- Embedded Japanese details: **3,661 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,653**',
  '- Catalog prints matched to details: **3,657**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **229 prints** (**94.10%** coverage)',
  '- Missing embedded Japanese detail: **225 prints** (**94.20%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 229 missing print IDs are produced by the CI artifact ',
  'The exact 225 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 093–096 (2026-11-30)',
  '',
  '- Added four verified Japanese print records: A3b-093 カイロス, A3b-094 ラプラス, A3b-095 ビリリダマ, and A3b-096 マルマイン.',
  '- Confirmed the illustration-variant mappings on each individual Japanese print page: A3b-093 → A2b-004, A3b-094 → A1-079, A3b-095 → A2-054, and A3b-096 → A2-055.',
  '- Reused complete Japanese names, stats, weaknesses, Retreat Costs, attacks, Energy requirements and effects only from the matching existing verified card records; assigned each A3b print its own ID and source URL.',
  '- Added field-by-field equality regressions for all four variants, updated all previous A3b batch tests and the global coverage test, and ran the complete regression suite and coverage audit.',
  '- Updated audit: 3,657 → 3,661 embedded records; 3,653 → 3,657 catalogue prints matched; 229 → 225 missing; coverage 94.10% → 94.20%.',
  '- Sources: Japanese A3b print pages https://www.pokemontcgpocket.app/ja/card/A3b-093 through /A3b-096 and the A3b card index https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-093 through A3b-096; all four are confirmed illustration variants of verified existing records.');
console.log('Updated previous A3b batch regression files: ' + priorBatchTests.length);
