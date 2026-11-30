'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-a3b-077-084-regression.js');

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
  ['A3B-077', 'A3B-043', 'ブラッキー'],
  ['A3B-078', 'A3B-055', 'イーブイ'],
  ['A3B-079', 'A3B-009', 'ブースターex'],
  ['A3B-080', 'A3B-024', 'アシレーヌex'],
  ['A3B-081', 'A3B-034', 'ニンフィアex'],
  ['A3B-082', 'A3B-053', 'カイリューex'],
  ['A3B-083', 'A3B-056', 'イーブイex'],
  ['A3B-084', 'A3B-057', 'カビゴンex']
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
assert.ok(priorBatchTests.length >= 9, 'all previous A3b batch regression files are present');
const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3641, 3649],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3637, 3645],
  ['missingJapaneseDetails', 245, 237]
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

fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst reprints = [\n  ['A3B-077', 'A3B-043', 'ブラッキー'],\n  ['A3B-078', 'A3B-055', 'イーブイ'],\n  ['A3B-079', 'A3B-009', 'ブースターex'],\n  ['A3B-080', 'A3B-024', 'アシレーヌex'],\n  ['A3B-081', 'A3B-034', 'ニンフィアex'],\n  ['A3B-082', 'A3B-053', 'カイリューex'],\n  ['A3B-083', 'A3B-056', 'イーブイex'],\n  ['A3B-084', 'A3B-057', 'カビゴンex']\n];\nconst fields = [\n  'nameJa', 'hp', 'typeJa', 'stageJa', 'nationalDexNumber',\n  'weaknessText', 'weaknessValue', 'trainerTypeJa',\n  'cardEffectAvailable', 'cardEffectText', 'retreatCost',\n  'retreatEnergyIcons', 'abilities', 'attacks',\n  'detailAvailable', 'identityVerified', 'isEx'\n];\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nfor (const [id, baseId, name] of reprints) {\n  const card = details[id];\n  const base = details[baseId];\n  assert.ok(card, id + ' alternate-art record exists');\n  assert.ok(base && base.detailAvailable && base.identityVerified, baseId + ' verified base record exists');\n  assert.equal(card.id, id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(id.slice(-3)));\n  assert.equal(card.nameJa, name);\n  assert.equal(base.nameJa, name);\n  for (const field of fields) {\n    assert.deepEqual(card[field], base[field], id + ' ' + field + ' must match verified base ' + baseId);\n  }\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3649);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3645);\nassert.equal(report.summary.missingJapaneseDetails, 237);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const [id] of reprints) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === id), id + ' is no longer missing');\n}\nconsole.log('A3b-077 through A3b-084 verified alternate-art identity/detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,641 records**',
  '- Embedded Japanese details: **3,649 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,637**',
  '- Catalog prints matched to details: **3,645**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **245 prints** (**93.69%** coverage)',
  '- Missing embedded Japanese detail: **237 prints** (**93.90%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 245 missing print IDs are produced by the CI artifact ',
  'The exact 237 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 077–084 (2026-11-30)',
  '',
  '- Added eight verified high-rarity / alternate-art print records: A3b-077 ブラッキー, 078 イーブイ, 079 ブースターex, 080 アシレーヌex, 081 ニンフィアex, 082 カイリューex, 083 イーブイex, and 084 カビゴンex.',
  '- Matched each print to its confirmed A3b base card (A3b-043, 055, 009, 024, 034, 053, 056, and 057 respectively) after checking the individual Japanese pages for illustration-variant identity.',
  '- Reused the complete Japanese card stats, weaknesses, Retreat Costs, Abilities, attacks, Energy requirements, ex status, and effects only from the matching verified base records; retained each new print ID and card-page source.',
  '- Added field-by-field equality regressions for all eight variants, updated every earlier A3b batch test plus the global coverage test, and ran the complete regression suite and coverage audit.',
  '- Updated audit: 3,641 → 3,649 embedded records; 3,637 → 3,645 catalogue prints matched; 245 → 237 missing; coverage 93.69% → 93.90%.',
  '- Sources: Japanese A3b print pages https://www.pokemontcgpocket.app/ja/card/A3b-077 through /A3b-084 and their individual alternate-art/base-card links; expansion list https://www.deckgym.com/ja/cards/sets/a3b. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-077 through A3b-084; all eight are confirmed variants of existing verified A3b records.');
