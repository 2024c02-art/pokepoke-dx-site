'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-c1-021-024-regression.js');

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
    id: 'C1-021', set: 'C1', number: 21, nameJa: 'エンニュート',
    hp: 90, typeJa: '炎', stageJa: '1進化', nationalDexNumber: 758,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ヒートブラスト', damage: '70', effect: '', cost: { '炎': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-021',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-022', set: 'C1', number: 22, nameJa: 'ヒバニー',
    hp: 50, typeJa: '炎', stageJa: 'たね', nationalDexNumber: 813,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ラビットジャンプ', damage: '20x',
      effect: 'コインを2回投げ、オモテの数×20ダメージ。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-022',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-023', set: 'C1', number: 23, nameJa: 'ラビフット',
    hp: 70, typeJa: '炎', stageJa: '1進化', nationalDexNumber: 814,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'],
    abilities: [{
      name: 'ジャンピングコーチ',
      effect: 'このポケモンがいるかぎり、自分のポケモンが使うワザ「ラビットジャンプ」で投げるコインの数を、3回多くする。'
    }],
    attacks: [{ name: 'ずつき', damage: '30', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-023',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-024', set: 'C1', number: 24, nameJa: 'エースバーン',
    hp: 140, typeJa: '炎', stageJa: '2進化', nationalDexNumber: 815,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'スピニングキック', damage: '100',
      effect: 'このポケモンにも20ダメージ。',
      cost: { '炎': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-024',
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
  ['embeddedJapaneseDetailRecords', 3692, 3696],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3688, 3692],
  ['missingJapaneseDetails', 194, 190]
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
fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-021', nameJa: 'エンニュート', hp: 90, typeJa: '炎', stageJa: '1進化',\n    nationalDexNumber: 758, weaknessText: '水', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'ヒートブラスト', damage: '70', effect: '', cost: { '炎': 2 } }]\n  },\n  {\n    id: 'C1-022', nameJa: 'ヒバニー', hp: 50, typeJa: '炎', stageJa: 'たね',\n    nationalDexNumber: 813, weaknessText: '水', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ラビットジャンプ', damage: '20x',\n      effect: 'コインを2回投げ、オモテの数×20ダメージ。',\n      cost: { '無': 1 }\n    }]\n  },\n  {\n    id: 'C1-023', nameJa: 'ラビフット', hp: 70, typeJa: '炎', stageJa: '1進化',\n    nationalDexNumber: 814, weaknessText: '水', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [{\n      name: 'ジャンピングコーチ',\n      effect: 'このポケモンがいるかぎり、自分のポケモンが使うワザ「ラビットジャンプ」で投げるコインの数を、3回多くする。'\n    }],\n    attacks: [{ name: 'ずつき', damage: '30', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'C1-024', nameJa: 'エースバーン', hp: 140, typeJa: '炎', stageJa: '2進化',\n    nationalDexNumber: 815, weaknessText: '水', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'スピニングキック', damage: '100',\n      effect: 'このポケモンにも20ダメージ。',\n      cost: { '炎': 2 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3696);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3692);\nassert.equal(report.summary.missingJapaneseDetails, 190);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-021 through C1-024 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,692 records**',
  '- Embedded Japanese details: **3,696 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,688**',
  '- Catalog prints matched to details: **3,692**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **194 prints** (**95.00%** coverage)',
  '- Missing embedded Japanese detail: **190 prints** (**95.11%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 194 missing print IDs are produced by the CI artifact ',
  'The exact 190 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — C1 cards 021–024 (2026-11-30)',
  '',
  '- Added four individually verified Japanese card records from Dual Fusion: C1-021 エンニュート, C1-022 ヒバニー, C1-023 ラビフット, and C1-024 エースバーン.',
  '- Cross-checked Japanese names, HP, Fire type, evolution stages, National Pokédex numbers, Water Weakness (+20), Retreat Costs, attack names, printed effects, and Energy symbols against individual Japanese card pages.',
  '- Preserved the distinct attack costs: エンニュート uses two Fire Energy; ヒバニー and ラビフット each use one Colorless Energy; エースバーン uses two Fire Energy. Kept ラビフット’s ジャンピングコーチ Ability separate from its ずつき attack.',
  '- Added focused field-level regressions for all four records, advanced every previous A3b/C1 batch test and the global coverage test, and ran the complete regression suite and coverage audit.',
  '- Updated audit: 3,692 → 3,696 embedded records; 3,688 → 3,692 catalogue prints matched; 194 → 190 missing; coverage 95.00% → 95.11%.',
  '- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-021 through /C1-024 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. National Pokédex numbers were cross-checked against https://www.serebii.net/pokemon/salazzle/, https://www.serebii.net/pokemon/scorbunny/, https://www.serebii.net/pokemon/raboot/, and https://www.serebii.net/pokedex-swsh/cinderace/. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared C1-021 through C1-024 with individually verified Japanese card data.');
console.log('Updated previous A3b/C1 batch regression files: ' + priorBatchTests.length);
