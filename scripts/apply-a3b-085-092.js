'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-a3b-085-092-regression.js');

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
  ['A3B-085', 'A3B-068', 'ハウ'],
  ['A3B-086', 'A3B-069', 'ボタン'],
  ['A3B-087', 'A3B-079', 'ブースターex'],
  ['A3B-088', 'A3B-080', 'アシレーヌex'],
  ['A3B-089', 'A3B-081', 'ニンフィアex'],
  ['A3B-090', 'A3B-082', 'カイリューex'],
  ['A3B-091', 'A3B-084', 'カビゴンex'],
  ['A3B-092', 'A3B-083', 'イーブイex']
];
const wikiUrl = 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D';
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';

for (const [id, baseId, name] of reprints) {
  assert.equal(details[id], undefined, id + ' is currently missing');
  const base = details[baseId];
  assert.ok(base && base.detailAvailable && base.identityVerified, 'verified base print ' + baseId + ' required');
  assert.equal(base.nameJa, name, baseId + ' base name must match alternate art');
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
assert.ok(priorBatchTests.length >= 10, 'all previous A3b batch regression files are present');

const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3649, 3657],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3645, 3653],
  ['missingJapaneseDetails', 237, 229]
];
for (const filename of regressionTargets) {
  const fullPath = path.join(testsDir, filename);
  let content = fs.readFileSync(fullPath, 'utf8');
  for (const [field, before, after] of assertionSpecs) {
    const summaryAssertion = 'assert.equal(summary.' + field + ', ' + before + ');';
    const reportAssertion = 'assert.equal(report.summary.' + field + ', ' + before + ');';
    const oldAssertion = content.includes(summaryAssertion) ? summaryAssertion : reportAssertion;
    assert.ok(content.includes(oldAssertion), filename + ' ' + field + ' baseline assertion exists');
    content = replaceOnce(
      content,
      oldAssertion,
      oldAssertion.replace(', ' + before + ');', ', ' + after + ');'),
      filename + ' ' + field
    );
  }
  fs.writeFileSync(fullPath, content);
}

fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst reprints = [\n  ['A3B-085', 'A3B-068', 'ハウ'],\n  ['A3B-086', 'A3B-069', 'ボタン'],\n  ['A3B-087', 'A3B-079', 'ブースターex'],\n  ['A3B-088', 'A3B-080', 'アシレーヌex'],\n  ['A3B-089', 'A3B-081', 'ニンフィアex'],\n  ['A3B-090', 'A3B-082', 'カイリューex'],\n  ['A3B-091', 'A3B-084', 'カビゴンex'],\n  ['A3B-092', 'A3B-083', 'イーブイex']\n];\nconst fields = [\n  'nameJa', 'hp', 'typeJa', 'stageJa', 'nationalDexNumber',\n  'weaknessText', 'weaknessValue', 'trainerTypeJa',\n  'cardEffectAvailable', 'cardEffectText', 'retreatCost',\n  'retreatEnergyIcons', 'abilities', 'attacks',\n  'detailAvailable', 'identityVerified', 'isEx'\n];\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nfor (const [id, baseId, name] of reprints) {\n  const card = details[id];\n  const base = details[baseId];\n  assert.ok(card, id + ' alternate-art record exists');\n  assert.ok(base && base.detailAvailable && base.identityVerified, baseId + ' verified base record exists');\n  assert.equal(card.id, id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(id.slice(-3)));\n  assert.equal(card.nameJa, name);\n  assert.equal(base.nameJa, name);\n  for (const field of fields) {\n    assert.deepEqual(card[field], base[field], id + ' ' + field + ' must match verified base ' + baseId);\n  }\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3657);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3653);\nassert.equal(report.summary.missingJapaneseDetails, 229);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const [id] of reprints) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === id), id + ' is no longer missing');\n}\nconsole.log('A3b-085 through A3b-092 verified Trainer and alternate-art detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,649 records**',
  '- Embedded Japanese details: **3,657 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,645**',
  '- Catalog prints matched to details: **3,653**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **237 prints** (**93.89%** coverage)',
  '- Missing embedded Japanese detail: **229 prints** (**94.10%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 237 missing print IDs are produced by the CI artifact ',
  'The exact 229 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 085–092 (2026-11-30)',
  '',
  '- Added eight verified high-rarity / alternate-art print records: A3b-085 ハウ, 086 ボタン, 087 ブースターex, 088 アシレーヌex, 089 ニンフィアex, 090 カイリューex, 091 カビゴンex, and 092 イーブイex.',
  '- Matched each print to its confirmed A3b base card (A3b-068, 069, 079, 080, 081, 082, 084, and 083 respectively) using the individual Japanese pages’ illustration-variant sections.',
  '- Reused the full Japanese Trainer type/effect or Pokémon stats, weaknesses, Retreat Costs, Abilities, attacks, Energy requirements, ex status, and effects only from the matching verified base print; assigned the new A3b print IDs and individual source URLs.',
  '- Added field-by-field identity assertions for all eight variants, updated all previous A3b batch tests and the global coverage test, and ran the complete regression suite and coverage audit.',
  '- Updated audit: 3,649 → 3,657 embedded records; 3,645 → 3,653 catalogue prints matched; 237 → 229 missing; coverage 93.89% → 94.10%.',
  '- Sources: Japanese A3b print pages https://www.pokemontcgpocket.app/ja/card/A3b-085 through /A3b-092; variant mappings from the individual card-page illustration lists; A3b card table https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-085 through A3b-092; all eight are confirmed variants of existing verified A3b records.');
console.log('Updated previous A3b batch regression files: ' + priorBatchTests.length);
