'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-a3b-069-076-regression.js');

function findJsonObject(source, marker) {
  const markerStart = source.indexOf(marker);
  assert.ok(markerStart >= 0, marker + ' exists');
  const objectStart = source.indexOf('{', markerStart);
  assert.ok(objectStart >= 0, marker + ' JSON starts');
  let depth = 0;
  let quote = '';
  let escaped = false;
  let objectEnd = -1;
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
  ['A3B-070', 'A3B-002', 'リーフィア'],
  ['A3B-071', 'A3B-008', 'ブースター'],
  ['A3B-072', 'A3B-016', 'シャワーズ'],
  ['A3B-073', 'A3B-017', 'グレイシア'],
  ['A3B-074', 'A3B-025', 'サンダース'],
  ['A3B-075', 'A3B-028', 'エーフィ'],
  ['A3B-076', 'A3B-033', 'ニンフィア']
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

const buttonId = 'A3B-069';
assert.equal(details[buttonId], undefined, buttonId + ' is currently missing');
details[buttonId] = {
  id: buttonId,
  set: 'A3B',
  number: 69,
  nameJa: 'ボタン',
  hp: null,
  typeJa: null,
  stageJa: null,
  nationalDexNumber: null,
  weaknessText: null,
  weaknessValue: null,
  trainerTypeJa: 'サポート',
  cardEffectAvailable: true,
  cardEffectText: '相手の山札からサポート(「ボタン」をのぞく)をランダムに1枚、オモテを見て、相手の山札にもどす。そのサポートの効果を、このカードの効果として使う。',
  retreatCost: null,
  retreatEnergyIcons: [],
  abilities: [],
  attacks: [],
  detailAvailable: true,
  identityVerified: true,
  isEx: false,
  sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-069',
  source: sourceLabel,
  secondarySourceUrl: wikiUrl
};

html = html.slice(0, detailRange.objectStart) +
  JSON.stringify(details, null, 4) +
  html.slice(detailRange.objectEnd + 1);
fs.writeFileSync(htmlPath, html);

const testsDir = path.join(root, 'tests');
const priorBatchTests = fs.readdirSync(testsDir)
  .filter(name => /^card-japanese-detail-a3b-\d{3}-\d{3}-regression\.js$/.test(name))
  .sort();
assert.ok(priorBatchTests.length >= 8, 'all previous A3b batch regression files are present');

const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3633, 3641],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3629, 3637],
  ['missingJapaneseDetails', 253, 245]
];

const regressionTargets = [
  ...priorBatchTests,
  'card-japanese-detail-coverage-regression.js'
];
for (const filename of regressionTargets) {
  const fullPath = path.join(testsDir, filename);
  let content = fs.readFileSync(fullPath, 'utf8');
  for (const [field, before, after] of assertionSpecs) {
    const summaryAssertion = `assert.equal(summary.${field}, ${before});`;
    const reportAssertion = `assert.equal(report.summary.${field}, ${before});`;
    const oldAssertion = content.includes(summaryAssertion) ? summaryAssertion : reportAssertion;
    assert.ok(content.includes(oldAssertion), filename + ' ' + field + ' baseline assertion exists');
    content = replaceOnce(content, oldAssertion, oldAssertion.replace(`, ${before});`, `, ${after});`), filename + ' ' + field);
  }
  fs.writeFileSync(fullPath, content);
}

fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst reprints = [\n  ['A3B-070', 'A3B-002', 'リーフィア'],\n  ['A3B-071', 'A3B-008', 'ブースター'],\n  ['A3B-072', 'A3B-016', 'シャワーズ'],\n  ['A3B-073', 'A3B-017', 'グレイシア'],\n  ['A3B-074', 'A3B-025', 'サンダース'],\n  ['A3B-075', 'A3B-028', 'エーフィ'],\n  ['A3B-076', 'A3B-033', 'ニンフィア']\n];\nconst fields = [\n  'nameJa', 'hp', 'typeJa', 'stageJa', 'nationalDexNumber',\n  'weaknessText', 'weaknessValue', 'trainerTypeJa',\n  'cardEffectAvailable', 'cardEffectText', 'retreatCost',\n  'retreatEnergyIcons', 'abilities', 'attacks',\n  'detailAvailable', 'identityVerified', 'isEx', 'source'\n];\n\nfor (const [id, baseId, name] of reprints) {\n  const card = details[id];\n  const base = details[baseId];\n  assert.ok(card, id + ' alternate-art record exists');\n  assert.ok(base && base.detailAvailable && base.identityVerified, baseId + ' verified base record exists');\n  assert.equal(card.id, id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(id.slice(-3)));\n  assert.equal(card.nameJa, name);\n  assert.equal(base.nameJa, name);\n  for (const field of fields) {\n    assert.deepEqual(card[field], base[field], id + ' ' + field + ' must match verified base ' + baseId);\n  }\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + id.replace('A3B-', 'A3b-'));\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst button = details['A3B-069'];\nassert.ok(button, 'A3B-069 Button record exists');\nassert.equal(button.id, 'A3B-069');\nassert.equal(button.set, 'A3B');\nassert.equal(button.number, 69);\nassert.equal(button.nameJa, 'ボタン');\nassert.equal(button.hp, null);\nassert.equal(button.typeJa, null);\nassert.equal(button.stageJa, null);\nassert.equal(button.nationalDexNumber, null);\nassert.equal(button.weaknessText, null);\nassert.equal(button.weaknessValue, null);\nassert.equal(button.retreatCost, null);\nassert.deepEqual(button.retreatEnergyIcons, []);\nassert.equal(button.trainerTypeJa, 'サポート');\nassert.equal(button.cardEffectAvailable, true);\nassert.equal(button.cardEffectText, '相手の山札からサポート(「ボタン」をのぞく)をランダムに1枚、オモテを見て、相手の山札にもどす。そのサポートの効果を、このカードの効果として使う。');\nassert.deepEqual(button.abilities, []);\nassert.deepEqual(button.attacks, []);\nassert.equal(button.detailAvailable, true);\nassert.equal(button.identityVerified, true);\nassert.equal(button.isEx, false);\nassert.equal(button.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/A3b-069');\nassert.equal(button.source, 'pokemontcgpocket.app (community database; not official)');\nassert.equal(button.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3641);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3637);\nassert.equal(report.summary.missingJapaneseDetails, 245);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const id of ['A3B-069', ...reprints.map(item => item[0])]) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === id), id + ' is no longer missing');\n}\nconsole.log('A3b-069 through A3b-076 Button and alternate-art detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,633 records**',
  '- Embedded Japanese details: **3,641 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,629**',
  '- Catalog prints matched to details: **3,637**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **253 prints** (**93.48%** coverage)',
  '- Missing embedded Japanese detail: **245 prints** (**93.69%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 253 missing print IDs are produced by the CI artifact ',
  'The exact 245 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 069–076 (2026-11-30)',
  '',
  '- Added the individually verified Trainer record A3b-069 ボタン (Supporter), preserving its opponent-Supporter selection and effect-copy instruction.',
  '- Added seven confirmed alternate-art print records: A3b-070 リーフィア, 071 ブースター, 072 シャワーズ, 073 グレイシア, 074 サンダース, 075 エーフィ, and 076 ニンフィア.',
  '- Matched each alternate-art print to its existing verified A3b base print (A3b-002, 008, 016, 017, 025, 028, and 033 respectively); reused all Japanese stats, weaknesses, Retreat Costs, attacks, Energy costs and text only after the reference pages identified them as the same card illustration variants.',
  '- Added field-by-field equality assertions for all seven reprints and an independent Trainer-schema assertion for ボタン. Updated all earlier A3b batch coverage assertions to the current audit baseline.',
  '- Updated audit: 3,633 → 3,641 embedded records; 3,629 → 3,637 catalogue prints matched; 253 → 245 missing; coverage 93.48% → 93.69%.',
  '- Sources: Japanese print pages https://www.pokemontcgpocket.app/ja/card/A3b-069 through /A3b-076; variant identity cross-checks for A3b-070 through A3b-076 from the individual card pages; A3b card table https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-069 through A3b-076: one Supporter plus seven verified alternate-art records.');
console.log('Updated prior A3b regression files: ' + priorBatchTests.join(', '));
