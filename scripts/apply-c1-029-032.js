'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-c1-029-032-regression.js');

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
    id: 'C1-029', set: 'C1', number: 29, nameJa: 'ゼニガメ',
    hp: 60, typeJa: '水', stageJa: 'たね', nationalDexNumber: 7,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'あわ', damage: '10',
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '水': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-029',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-030', set: 'C1', number: 30, nameJa: 'カメール',
    hp: 90, typeJa: '水', stageJa: '1進化', nationalDexNumber: 8,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'かいてんアタック', damage: '50', effect: '',
      cost: { '水': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-030',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-031', set: 'C1', number: 31, nameJa: 'カメックス',
    hp: 150, typeJa: '水', stageJa: '2進化', nationalDexNumber: 9,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 4,
    retreatEnergyIcons: ['無', '無', '無', '無'],
    abilities: [{
      name: 'アクアチャージ',
      effect: '自分の番に1回使える。自分のエネルギーゾーンから水エネルギーを1個出し、このポケモンにつける。'
    }],
    attacks: [{
      name: 'なみのり', damage: '100', effect: '',
      cost: { '水': 3 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-031',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-032', set: 'C1', number: 32, nameJa: 'パウワウ',
    hp: 70, typeJa: '水', stageJa: 'たね', nationalDexNumber: 86,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'たきのぼり', damage: '40', effect: '',
      cost: { '水': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-032',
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
assert.ok(priorBatchTests.length >= 22, 'all previous A3b and C1 batch regression files are present');

const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3700, 3704],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3696, 3700],
  ['missingJapaneseDetails', 186, 182]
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
fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-029', nameJa: 'ゼニガメ', hp: 60, typeJa: '水', stageJa: 'たね',\n    nationalDexNumber: 7, weaknessText: '雷', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'あわ', damage: '10',\n      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',\n      cost: { '水': 1 }\n    }]\n  },\n  {\n    id: 'C1-030', nameJa: 'カメール', hp: 90, typeJa: '水', stageJa: '1進化',\n    nationalDexNumber: 8, weaknessText: '雷', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'かいてんアタック', damage: '50', effect: '',\n      cost: { '水': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'C1-031', nameJa: 'カメックス', hp: 150, typeJa: '水', stageJa: '2進化',\n    nationalDexNumber: 9, weaknessText: '雷', retreatCost: 4,\n    retreatEnergyIcons: ['無', '無', '無', '無'], isEx: false,\n    abilities: [{\n      name: 'アクアチャージ',\n      effect: '自分の番に1回使える。自分のエネルギーゾーンから水エネルギーを1個出し、このポケモンにつける。'\n    }],\n    attacks: [{\n      name: 'なみのり', damage: '100', effect: '',\n      cost: { '水': 3 }\n    }]\n  },\n  {\n    id: 'C1-032', nameJa: 'パウワウ', hp: 70, typeJa: '水', stageJa: 'たね',\n    nationalDexNumber: 86, weaknessText: '雷', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'たきのぼり', damage: '40', effect: '',\n      cost: { '水': 2 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3704);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3700);\nassert.equal(report.summary.missingJapaneseDetails, 182);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-029 through C1-032 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,700 records**',
  '- Embedded Japanese details: **3,704 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,696**',
  '- Catalog prints matched to details: **3,700**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **186 prints** (**95.21%** coverage)',
  '- Missing embedded Japanese detail: **182 prints** (**95.31%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 186 missing print IDs are produced by the CI artifact ',
  'The exact 182 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — C1 cards 029–032 (2026-11-30)',
  '',
  '- Added four individually verified Japanese card records from Dual Fusion: C1-029 ゼニガメ, C1-030 カメール, C1-031 カメックス, and C1-032 パウワウ.',
  '- Checked Japanese names, HP, Water type, evolution stages, National Pokédex numbers, Lightning Weakness (+20), Retreat Costs, attack names, damage, Energy costs, and card text against individual Japanese card pages and their Energy icon links.',
  '- Preserved ゼニガメ’s coin-flip Paralysis effect; recorded カメール’s Water + Colorless attack cost and two-Colorless retreat cost; registered カメックス’s once-per-turn アクアチャージ Ability separately from its 100-damage なみのり; and kept パウワウ’s two-Water-Energy attack cost.',
  '- Added focused field-level regressions for all four records, advanced all prior A3b/C1 batch tests and the global coverage regression, and ran the complete regression suite and coverage audit.',
  '- Updated audit: 3,700 → 3,704 embedded records; 3,696 → 3,700 catalogue prints matched; 186 → 182 missing; coverage 95.21% → 95.31%.',
  '- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-029 through /C1-032 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; National Pokédex references https://www.serebii.net/pokemon/nationalpokedex.shtml. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared C1-029 through C1-032 with individually verified Japanese card data.');
console.log('Updated previous A3b/C1 batch regression files: ' + priorBatchTests.length);
