'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-c1-033-036-regression.js');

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
    id: 'C1-033', set: 'C1', number: 33, nameJa: 'ジュゴン',
    hp: 120, typeJa: '水', stageJa: '1進化', nationalDexNumber: 87,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{
      name: 'デュアルブリザード', damage: null,
      effect: 'このポケモンから水エネルギーを2個トラッシュし、相手のポケモン2匹に60ダメージ。',
      cost: { '水': 3 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-033',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-034', set: 'C1', number: 34, nameJa: 'シェルダー',
    hp: 60, typeJa: '水', stageJa: 'たね', nationalDexNumber: 90,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'みずでっぽう', damage: '40', effect: '',
      cost: { '水': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-034',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-035', set: 'C1', number: 35, nameJa: 'パルシェン',
    hp: 120, typeJa: '水', stageJa: '1進化', nationalDexNumber: 91,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{
      name: 'ふぶき', damage: '60',
      effect: '相手のベンチポケモン全員にも20ダメージ。',
      cost: { '水': 2, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-035',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-036', set: 'C1', number: 36, nameJa: 'ルージュラ',
    hp: 80, typeJa: '水', stageJa: 'たね', nationalDexNumber: 124,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ビンタ', damage: '30', effect: '',
      cost: { '水': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-036',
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
assert.ok(priorBatchTests.length >= 23, 'all previous A3b and C1 batch regression files are present');

const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3704, 3708],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3700, 3704],
  ['missingJapaneseDetails', 182, 178]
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
fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-033', nameJa: 'ジュゴン', hp: 120, typeJa: '水', stageJa: '1進化',\n    nationalDexNumber: 87, weaknessText: '鋼', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'デュアルブリザード', damage: null,\n      effect: 'このポケモンから水エネルギーを2個トラッシュし、相手のポケモン2匹に60ダメージ。',\n      cost: { '水': 3 }\n    }]\n  },\n  {\n    id: 'C1-034', nameJa: 'シェルダー', hp: 60, typeJa: '水', stageJa: 'たね',\n    nationalDexNumber: 90, weaknessText: '雷', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'みずでっぽう', damage: '40', effect: '',\n      cost: { '水': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'C1-035', nameJa: 'パルシェン', hp: 120, typeJa: '水', stageJa: '1進化',\n    nationalDexNumber: 91, weaknessText: '鋼', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ふぶき', damage: '60',\n      effect: '相手のベンチポケモン全員にも20ダメージ。',\n      cost: { '水': 2, '無': 1 }\n    }]\n  },\n  {\n    id: 'C1-036', nameJa: 'ルージュラ', hp: 80, typeJa: '水', stageJa: 'たね',\n    nationalDexNumber: 124, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ビンタ', damage: '30', effect: '',\n      cost: { '水': 1 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3708);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3704);\nassert.equal(report.summary.missingJapaneseDetails, 178);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-033 through C1-036 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,704 records**',
  '- Embedded Japanese details: **3,708 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,700**',
  '- Catalog prints matched to details: **3,704**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **182 prints** (**95.31%** coverage)',
  '- Missing embedded Japanese detail: **178 prints** (**95.41%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 182 missing print IDs are produced by the CI artifact ',
  'The exact 178 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — C1 cards 033–036 (2026-11-30)',
  '',
  '- Added four individually verified Japanese card records from Dual Fusion: C1-033 ジュゴン, C1-034 シェルダー, C1-035 パルシェン, and C1-036 ルージュラ.',
  '- Checked Japanese names, HP, Water type, evolution stages, National Pokédex numbers, weaknesses, Retreat Costs, attack names, damage, Energy symbols and effects against each individual Japanese card page and its Energy icon links.',
  '- Preserved ジュゴン’s 2-target 60-damage effect and discard of two Water Energy; パルシェン’s 20 damage to every opposing Benched Pokémon; and the card-specific Weaknesses: Steel for ジュゴン / パルシェン / ルージュラ, Lightning for シェルダー.',
  '- Added focused field-level regressions for all four cards, advanced every previous A3b/C1 batch test plus the global coverage regression, and ran the complete regression suite and coverage audit.',
  '- Updated audit: 3,704 → 3,708 embedded records; 3,700 → 3,704 catalogue prints matched; 182 → 178 missing; coverage 95.31% → 95.41%.',
  '- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-033 through /C1-036 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; National Pokédex references https://www.serebii.net/pokemon/nationalpokedex.shtml. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared C1-033 through C1-036 with individually verified Japanese card data.');
console.log('Updated previous A3b/C1 batch regression files: ' + priorBatchTests.length);
