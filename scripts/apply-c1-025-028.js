'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-c1-025-028-regression.js');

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
    id: 'C1-025', set: 'C1', number: 25, nameJa: 'ホゲータex',
    hp: 130, typeJa: '炎', stageJa: 'たね', nationalDexNumber: 909,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [
      { name: 'かみつく', damage: '30', effect: '', cost: { '炎': 1 } },
      {
        name: 'げきおこファイヤー', damage: '50+',
        effect: 'このポケモンがダメージを受けているなら、70ダメージ追加。',
        cost: { '無': 1, '炎': 1 }
      }
    ],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-025',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-026', set: 'C1', number: 26, nameJa: 'カルボウ',
    hp: 60, typeJa: '炎', stageJa: 'たね', nationalDexNumber: 935,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'おにび', damage: '40', effect: '', cost: { '炎': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-026',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-027', set: 'C1', number: 27, nameJa: 'グレンアルマ',
    hp: 120, typeJa: '炎', stageJa: '1進化', nationalDexNumber: 936,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'そこぢから', damage: '130',
      effect: '次の自分の番、このポケモンはワザが使えない。',
      cost: { '炎': 3 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-027',
    source: sourceLabel, secondarySourceUrl: setUrl
  },
  {
    id: 'C1-028', set: 'C1', number: 28, nameJa: 'ソウブレイズ',
    hp: 120, typeJa: '炎', stageJa: '1進化', nationalDexNumber: 937,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'まきかえす', damage: '70+',
      effect: '前の相手の番、ワザのダメージで、自分のポケモンがきぜつしていたなら、70ダメージ追加。',
      cost: { '無': 1, '炎': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-028',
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
assert.ok(priorBatchTests.length >= 21, 'all previous A3b and C1 batch regression files are present');

const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3696, 3700],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3692, 3696],
  ['missingJapaneseDetails', 190, 186]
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
fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-025', nameJa: 'ホゲータex', hp: 130, typeJa: '炎', stageJa: 'たね',\n    nationalDexNumber: 909, weaknessText: '水', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: true,\n    abilities: [],\n    attacks: [\n      { name: 'かみつく', damage: '30', effect: '', cost: { '炎': 1 } },\n      {\n        name: 'げきおこファイヤー', damage: '50+',\n        effect: 'このポケモンがダメージを受けているなら、70ダメージ追加。',\n        cost: { '無': 1, '炎': 1 }\n      }\n    ]\n  },\n  {\n    id: 'C1-026', nameJa: 'カルボウ', hp: 60, typeJa: '炎', stageJa: 'たね',\n    nationalDexNumber: 935, weaknessText: '水', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'おにび', damage: '40', effect: '', cost: { '炎': 2 } }]\n  },\n  {\n    id: 'C1-027', nameJa: 'グレンアルマ', hp: 120, typeJa: '炎', stageJa: '1進化',\n    nationalDexNumber: 936, weaknessText: '水', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'そこぢから', damage: '130',\n      effect: '次の自分の番、このポケモンはワザが使えない。',\n      cost: { '炎': 3 }\n    }]\n  },\n  {\n    id: 'C1-028', nameJa: 'ソウブレイズ', hp: 120, typeJa: '炎', stageJa: '1進化',\n    nationalDexNumber: 937, weaknessText: '水', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'まきかえす', damage: '70+',\n      effect: '前の相手の番、ワザのダメージで、自分のポケモンがきぜつしていたなら、70ダメージ追加。',\n      cost: { '無': 1, '炎': 2 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3700);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3696);\nassert.equal(report.summary.missingJapaneseDetails, 186);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-025 through C1-028 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,696 records**',
  '- Embedded Japanese details: **3,700 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,692**',
  '- Catalog prints matched to details: **3,696**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **190 prints** (**95.11%** coverage)',
  '- Missing embedded Japanese detail: **186 prints** (**95.21%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 190 missing print IDs are produced by the CI artifact ',
  'The exact 186 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — C1 cards 025–028 (2026-11-30)',
  '',
  '- Added four individually verified Japanese card records from Dual Fusion: C1-025 ホゲータex, C1-026 カルボウ, C1-027 グレンアルマ, and C1-028 ソウブレイズ.',
  '- Checked Japanese names, HP, Fire type, evolution stages, National Pokédex numbers, Water Weakness (+20), Retreat Costs, attack names, Energy symbols, and effect wording against the individual Japanese card pages and Energy-icon assets.',
  '- Registered ホゲータex’s two attacks separately: かみつく (30) and げきおこファイヤー (50+, +70 if damaged). Preserved the next-turn attack lock on グレンアルマ’s そこぢから and the previous-turn Knock Out condition on ソウブレイズ’s まきかえす.',
  '- Added focused field-level regressions for all four cards, updated all prior A3b/C1 batch tests plus the global coverage regression, and ran the full regression suite and coverage audit.',
  '- Updated audit: 3,696 → 3,700 embedded records; 3,692 → 3,696 catalogue prints matched; 190 → 186 missing; coverage 95.11% → 95.21%.',
  '- Sources: Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-025 through /C1-028 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. National Pokédex numbers were cross-checked against https://www.serebii.net/pokemon/fuecoco/, https://www.serebii.net/pokemon/charcadet/, https://www.serebii.net/pokemon/armarouge/, and https://www.serebii.net/pokemon/ceruledge/. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared C1-025 through C1-028 with individually verified Japanese card data.');
console.log('Updated previous A3b/C1 batch regression files: ' + priorBatchTests.length);
