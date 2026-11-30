'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-c1-017-020-regression.js');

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
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
const setUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';

const cards = [
  {
    id: 'C1-017', set: 'C1', number: 17, nameJa: 'リザード',
    hp: 80, typeJa: '炎', stageJa: '1進化', nationalDexNumber: 5,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ほのおのしっぽ', damage: '50', effect: '', cost: { '炎': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-017',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-018', set: 'C1', number: 18, nameJa: 'リザードン',
    hp: 150, typeJa: '炎', stageJa: '2進化', nationalDexNumber: 6,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'],
    abilities: [{
      name: 'フレイムオーラ',
      effect: '自分のエネルギーゾーンからこのポケモンに炎エネルギーをつけるたび、相手のバトルポケモンに30ダメージ。'
    }],
    attacks: [{ name: 'ほのおのつばさ', damage: '90', effect: '', cost: { '炎': 2, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-018',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-019', set: 'C1', number: 19, nameJa: 'ボルケニオン',
    hp: 120, typeJa: '炎', stageJa: 'たね', nationalDexNumber: 721,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'ダイナマイトスチーム', damage: '110x',
      effect: 'コインを2回投げ、オモテの数×110ダメージ。',
      cost: { '炎': 3, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-019',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-020', set: 'C1', number: 20, nameJa: 'ヤトウモリ',
    hp: 50, typeJa: '炎', stageJa: 'たね', nationalDexNumber: 757,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ほのお', damage: '30', effect: '', cost: { '炎': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-020',
    source: sourceLabel, secondarySourceUrl: setUrl
  }
];

for (const card of cards) {
  assert.equal(details[card.id], undefined, card.id + ' is currently missing');
  details[card.id] = card;
}
html = html.slice(0, detailRange.objectStart) +
  JSON.stringify(details, null, 4) +
  html.slice(detailRange.objectEnd + 1);
fs.writeFileSync(htmlPath, html);

const testsDir = path.join(root, 'tests');
const priorBatchTests = fs.readdirSync(testsDir)
  .filter(name =>
    /^card-japanese-detail-a3b-\d{3}-\d{3}-regression\.js$/.test(name) ||
    /^card-japanese-detail-c1-\d{3}-\d{3}-regression\.js$/.test(name)
  )
  .sort();
assert.ok(priorBatchTests.length >= 20, 'all previous A3b and C1 batch regression files are present');

const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3688, 3692],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3684, 3688],
  ['missingJapaneseDetails', 198, 194]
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
fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-017', nameJa: 'リザード', hp: 80, typeJa: '炎', stageJa: '1進化',\n    nationalDexNumber: 5, weaknessText: '水', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'ほのおのしっぽ', damage: '50', effect: '', cost: { '炎': 2 } }]\n  },\n  {\n    id: 'C1-018', nameJa: 'リザードン', hp: 150, typeJa: '炎', stageJa: '2進化',\n    nationalDexNumber: 6, weaknessText: '水', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false,\n    abilities: [{\n      name: 'フレイムオーラ',\n      effect: '自分のエネルギーゾーンからこのポケモンに炎エネルギーをつけるたび、相手のバトルポケモンに30ダメージ。'\n    }],\n    attacks: [{ name: 'ほのおのつばさ', damage: '90', effect: '', cost: { '炎': 2, '無': 1 } }]\n  },\n  {\n    id: 'C1-019', nameJa: 'ボルケニオン', hp: 120, typeJa: '炎', stageJa: 'たね',\n    nationalDexNumber: 721, weaknessText: '水', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ダイナマイトスチーム', damage: '110x',\n      effect: 'コインを2回投げ、オモテの数×110ダメージ。',\n      cost: { '炎': 3, '無': 1 }\n    }]\n  },\n  {\n    id: 'C1-020', nameJa: 'ヤトウモリ', hp: 50, typeJa: '炎', stageJa: 'たね',\n    nationalDexNumber: 757, weaknessText: '水', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'ほのお', damage: '30', effect: '', cost: { '炎': 1 } }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3692);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3688);\nassert.equal(report.summary.missingJapaneseDetails, 194);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-017 through C1-020 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,688 records**',
  '- Embedded Japanese details: **3,692 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,684**',
  '- Catalog prints matched to details: **3,688**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **198 prints** (**94.90%** coverage)',
  '- Missing embedded Japanese detail: **194 prints** (**95.00%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 198 missing print IDs are produced by the CI artifact ',
  'The exact 194 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — C1 cards 017–020 (2026-11-30)',
  '',
  '- Added four individually verified Japanese card records from Dual Fusion: C1-017 リザード, C1-018 リザードン, C1-019 ボルケニオン, and C1-020 ヤトウモリ.',
  '- Cross-checked Japanese names, HP, Fire type, evolution stages, National Pokédex numbers, Water Weakness (+20), Retreat Costs, attack names, Energy symbols, printed damage and effects against each individual Japanese card page.',
  '- Preserved リザードン’s フレイムオーラ Ability separately from ほのおのつばさ, including its 30 damage trigger whenever Fire Energy is attached from the Energy Zone; retained ボルケニオン’s two-coin ×110 damage scaling.',
  '- Added focused field-level regressions for all four cards, advanced every prior A3b/C1 batch test and the global coverage test, and ran the complete regression suite and coverage audit.',
  '- Updated audit: 3,688 → 3,692 embedded records; 3,684 → 3,688 catalogue prints matched; 198 → 194 missing; coverage 94.90% → 95.00%.',
  '- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-017 through /C1-020 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared C1-017 through C1-020 with individually verified Japanese card data.');
console.log('Updated previous A3b/C1 batch regression files: ' + priorBatchTests.length);
