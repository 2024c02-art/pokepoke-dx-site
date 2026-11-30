'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-c1-041-044-regression.js');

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
    id: 'C1-041', set: 'C1', number: 41, nameJa: 'ゲコガシラ',
    hp: 70, typeJa: '水', stageJa: '1進化', nationalDexNumber: 657,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'],
    abilities: [{
      name: 'でたとこぶんしん',
      effect: '自分の番に、このカードを手札から出して進化させたとき、1回使える。自分の山札から「ゲコガシラ」をランダムに1枚、ベンチに出す。'
    }],
    attacks: [{
      name: 'スプラッシュ', damage: '30', effect: '',
      cost: { '水': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-041',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-042', set: 'C1', number: 42, nameJa: 'メガゲッコウガex',
    hp: 200, typeJa: '水・悪', stageJa: '2進化', nationalDexNumber: 658,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 0,
    retreatEnergyIcons: [], abilities: [],
    attacks: [{
      name: 'スプラッシュダーク', damage: '100',
      effect: '次の相手の番、このワザを受けたポケモンはにげるができない。',
      cost: { '水': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-042',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-043', set: 'C1', number: 43, nameJa: 'ピカチュウex',
    hp: 120, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 25,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [
      { name: 'ピカパンチ', damage: '30', effect: '', cost: { '雷': 1 } },
      {
        name: 'いなずまテール', damage: '130',
        effect: 'このポケモンから雷エネルギーを2個トラッシュ。',
        cost: { '雷': 2, '無': 1 }
      }
    ],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-043',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-044', set: 'C1', number: 44, nameJa: 'ビリリダマ',
    hp: 60, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 100,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ころがる', damage: '10', effect: '',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-044',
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
assert.ok(priorBatchTests.length >= 25, 'all previous A3b and C1 batch regression files are present');

const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3712, 3716],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3708, 3712],
  ['missingJapaneseDetails', 174, 170]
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
fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-041', nameJa: 'ゲコガシラ', hp: 70, typeJa: '水', stageJa: '1進化',\n    nationalDexNumber: 657, weaknessText: '雷', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [{\n      name: 'でたとこぶんしん',\n      effect: '自分の番に、このカードを手札から出して進化させたとき、1回使える。自分の山札から「ゲコガシラ」をランダムに1枚、ベンチに出す。'\n    }],\n    attacks: [{\n      name: 'スプラッシュ', damage: '30', effect: '',\n      cost: { '水': 2 }\n    }]\n  },\n  {\n    id: 'C1-042', nameJa: 'メガゲッコウガex', hp: 200, typeJa: '水・悪', stageJa: '2進化',\n    nationalDexNumber: 658, weaknessText: '雷', retreatCost: 0,\n    retreatEnergyIcons: [], isEx: true,\n    abilities: [],\n    attacks: [{\n      name: 'スプラッシュダーク', damage: '100',\n      effect: '次の相手の番、このワザを受けたポケモンはにげるができない。',\n      cost: { '水': 2 }\n    }]\n  },\n  {\n    id: 'C1-043', nameJa: 'ピカチュウex', hp: 120, typeJa: '雷', stageJa: 'たね',\n    nationalDexNumber: 25, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: true,\n    abilities: [],\n    attacks: [\n      { name: 'ピカパンチ', damage: '30', effect: '', cost: { '雷': 1 } },\n      {\n        name: 'いなずまテール', damage: '130',\n        effect: 'このポケモンから雷エネルギーを2個トラッシュ。',\n        cost: { '雷': 2, '無': 1 }\n      }\n    ]\n  },\n  {\n    id: 'C1-044', nameJa: 'ビリリダマ', hp: 60, typeJa: '雷', stageJa: 'たね',\n    nationalDexNumber: 100, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ころがる', damage: '10', effect: '',\n      cost: { '無': 1 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3716);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3712);\nassert.equal(report.summary.missingJapaneseDetails, 170);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-041 through C1-044 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,712 records**',
  '- Embedded Japanese details: **3,716 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,708**',
  '- Catalog prints matched to details: **3,712**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **174 prints** (**95.52%** coverage)',
  '- Missing embedded Japanese detail: **170 prints** (**95.62%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 174 missing print IDs are produced by the CI artifact ',
  'The exact 170 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — C1 cards 041–044 (2026-11-30)',
  '',
  '- Added four individually verified Japanese card records from Dual Fusion: C1-041 ゲコガシラ, C1-042 メガゲッコウガex, C1-043 ピカチュウex, and C1-044 ビリリダマ.',
  '- Checked individual Japanese card pages and card-image/energy symbols for names, HP, types (including メガゲッコウガex’s 水・悪 dual type), evolution stage, National Pokédex number, Weakness, Retreat Cost, attacks, printed damage/effects, and Energy costs.',
  '- Registered ゲコガシラ’s でたとこぶんしん as an Ability, separate from スプラッシュ. Preserved メガゲッコウガex’s no-Retreat rule for the next opponent turn; ピカチュウex’s いなずまテール discards two Lightning Energy; and ビリリダマ’s Colorless-cost ころがる.',
  '- Added field-level regressions for all four records, advanced the 25 prior A3b/C1 batch tests plus the global coverage regression, and ran the full regression suite and coverage audit.',
  '- Updated audit: 3,712 → 3,716 embedded records; 3,708 → 3,712 catalogue prints matched; 174 → 170 missing; coverage 95.52% → 95.62%.',
  '- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-041 through /C1-044 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; card images on the same individual card pages; National Pokédex cross-check https://www.serebii.net/pokemon/nationalpokedex.shtml. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared C1-041 through C1-044 with individually verified Japanese card data.');
console.log('Updated previous A3b/C1 batch regression files: ' + priorBatchTests.length);
