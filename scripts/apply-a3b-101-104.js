'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');
const testPath = path.join(root, 'tests/card-japanese-detail-a3b-101-104-regression.js');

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
const wikiUrl = 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D';
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';

const cards = [
  {
    id: 'A3B-101', set: 'A3B', number: 101, nameJa: 'アーボック',
    hp: 100, typeJa: '悪', stageJa: '1進化', nationalDexNumber: 24,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'おいつめる', damage: '60',
      effect: '次の相手の番、このワザを受けたポケモンはにげるができない。',
      cost: { '悪': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-101',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-102', set: 'A3B', number: 102, nameJa: 'カモネギ',
    hp: 60, typeJa: '無色', stageJa: 'たね', nationalDexNumber: 83,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ネギでたたく', damage: '40', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-102',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-103', set: 'A3B', number: 103, nameJa: 'ファイヤーex',
    hp: 140, typeJa: '炎', stageJa: 'たね', nationalDexNumber: 146,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'],
    abilities: [{
      name: 'れっかのまい',
      effect: 'コインを3回投げ、オモテの数ぶんの炎エネルギーを自分のエネルギーゾーンから出し、ベンチの炎ポケモンに好きなようにつける。'
    }],
    attacks: [{ name: 'ヒートブラスト', damage: '70', effect: '', cost: { '炎': 1, '無': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-103',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-104', set: 'A3B', number: 104, nameJa: 'フリーザーex',
    hp: 140, typeJa: '水', stageJa: 'たね', nationalDexNumber: 144,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [
      { name: 'アイスウイング', damage: '40', effect: '', cost: { '水': 1, '無': 1 } },
      { name: 'ふぶき', damage: '80', effect: '相手のベンチポケモン全員にも10ダメージ。', cost: { '水': 3 } }
    ],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-104',
    source: sourceLabel, secondarySourceUrl: wikiUrl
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
  .filter(name => /^card-japanese-detail-a3b-\d{3}-\d{3}-regression\.js$/.test(name))
  .sort();
assert.ok(priorBatchTests.length >= 13, 'all previous A3b batch regression files are present');

const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3665, 3669],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3661, 3665],
  ['missingJapaneseDetails', 221, 217]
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

fs.writeFileSync(testPath, "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'A3B-101', nameJa: 'アーボック', hp: 100, typeJa: '悪', stageJa: '1進化',\n    nationalDexNumber: 24, weaknessText: '闘', retreatCost: 2, isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'おいつめる', damage: '60',\n      effect: '次の相手の番、このワザを受けたポケモンはにげるができない。',\n      cost: { '悪': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-102', nameJa: 'カモネギ', hp: 60, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 83, weaknessText: '雷', retreatCost: 1, isEx: false,\n    abilities: [],\n    attacks: [{ name: 'ネギでたたく', damage: '40', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'A3B-103', nameJa: 'ファイヤーex', hp: 140, typeJa: '炎', stageJa: 'たね',\n    nationalDexNumber: 146, weaknessText: '雷', retreatCost: 2, isEx: true,\n    abilities: [{\n      name: 'れっかのまい',\n      effect: 'コインを3回投げ、オモテの数ぶんの炎エネルギーを自分のエネルギーゾーンから出し、ベンチの炎ポケモンに好きなようにつける。'\n    }],\n    attacks: [{ name: 'ヒートブラスト', damage: '70', effect: '', cost: { '炎': 1, '無': 2 } }]\n  },\n  {\n    id: 'A3B-104', nameJa: 'フリーザーex', hp: 140, typeJa: '水', stageJa: 'たね',\n    nationalDexNumber: 144, weaknessText: '雷', retreatCost: 2, isEx: true,\n    abilities: [],\n    attacks: [\n      { name: 'アイスウイング', damage: '40', effect: '', cost: { '水': 1, '無': 1 } },\n      {\n        name: 'ふぶき', damage: '80',\n        effect: '相手のベンチポケモン全員にも10ダメージ。',\n        cost: { '水': 3 }\n      }\n    ]\n  }\n];\n\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, item.typeJa);\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, Array(item.retreatCost).fill('無'));\n  assert.deepEqual(card.abilities, item.abilities);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, item.isEx);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3669);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3665);\nassert.equal(report.summary.missingJapaneseDetails, 217);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('A3b-101 through A3b-104 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,665 records**',
  '- Embedded Japanese details: **3,669 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,661**',
  '- Catalog prints matched to details: **3,665**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **221 prints** (**94.31%** coverage)',
  '- Missing embedded Japanese detail: **217 prints** (**94.41%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 221 missing print IDs are produced by the CI artifact ',
  'The exact 217 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 101–104 (2026-11-30)',
  '',
  '- Added four individually verified Japanese print records: A3b-101 アーボック, 102 カモネギ, 103 ファイヤーex, and 104 フリーザーex.',
  '- Checked Japanese names, HP, types, evolution stages, National Pokédex numbers, weaknesses, Retreat Costs, attacks, Energy costs, and printed text against each individual Japanese A3b card page and its displayed card data.',
  '- Preserved アーボック’s next-turn Retreat restriction, ファイヤーex’s coin-based れっかのまい Energy-zone Ability as an Ability (not an attack), and フリーザーex’s 10 damage to every opposing Benched Pokémon from ふぶき.',
  '- Added focused field-level regression assertions for all four cards, updated all prior A3b batch tests plus the global coverage regression, and ran the complete regression suite and Japanese detail coverage audit.',
  '- Updated audit: 3,665 → 3,669 embedded records; 3,661 → 3,665 catalogue prints matched; 221 → 217 missing; coverage 94.31% → 94.41%.',
  '- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-101 through /A3b-104; card-set index https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-101 through A3b-104 with verified Japanese Pokémon details.');
console.log('Updated previous A3b batch regression files: ' + priorBatchTests.length);
