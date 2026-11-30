'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const indexPath = 'index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3756);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3752);
assert.equal(before.summary.missingJapaneseDetails, 130);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.id), ['C1-085', 'C1-086', 'C1-087', 'C1-088']);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.catalogNames[0]), ['メガバンギラスex', 'ハブネーク', 'ゾロア', 'ゾロアーク']);

const marker = 'const JAPANESE_CARD_DETAILS = ';
const assignmentStart = html.indexOf(marker);
const objectStart = html.indexOf('{', assignmentStart);
assert.ok(assignmentStart >= 0 && objectStart >= 0);
function findObjectEnd(source, start) {
  let depth = 0, quote = '', escaped = false;
  for (let i = start; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === String.fromCharCode(92)) escaped = true;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '{') depth++;
    else if (ch === '}' && --depth === 0) return i;
  }
  return -1;
}
const objectEnd = findObjectEnd(html, objectStart);
assert.ok(objectEnd > objectStart);
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
const secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';
const cards = [
  {
    id: 'C1-085', set: 'C1', number: 85, nameJa: 'メガバンギラスex', hp: 240,
    typeJa: '悪', stageJa: '2進化', nationalDexNumber: 248,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 4,
    retreatEnergyIcons: ['無', '無', '無', '無'], abilities: [],
    attacks: [{
      name: 'ランページクラッシュ', damage: '180',
      effect: '自分の山札を上から2枚トラッシュ。',
      cost: { '悪': 2, '無': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-085',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-086', set: 'C1', number: 86, nameJa: 'ハブネーク', hp: 80,
    typeJa: '悪', stageJa: 'たね', nationalDexNumber: 336,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'どくのキバ', damage: '40',
      effect: '相手のバトルポケモンをどくにする。',
      cost: { '悪': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-086',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-087', set: 'C1', number: 87, nameJa: 'ゾロア', hp: 60,
    typeJa: '悪', stageJa: 'たね', nationalDexNumber: 570,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ひっかく', damage: '10', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-087',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-088', set: 'C1', number: 88, nameJa: 'ゾロアーク', hp: 100,
    typeJa: '悪', stageJa: '1進化', nationalDexNumber: 571,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'イカサマ', damage: null,
      effect: '相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。',
      cost: { '無': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-088',
    source: sourceLabel, secondarySourceUrl
  }
];
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id), card.id + ' must not already exist');
  details[card.id] = card;
}
const lastKey = '"C1-084": {';
const lastKeyPosition = html.indexOf(lastKey, objectStart);
assert.ok(lastKeyPosition >= 0);
const lastObjectStart = html.indexOf('{', lastKeyPosition);
const lastEntryEnd = findObjectEnd(html, lastObjectStart);
assert.ok(lastEntryEnd > lastObjectStart);
assert.equal(html.slice(lastEntryEnd + 1, objectEnd).trim(), '', 'C1-084 is currently the final detail record');
const serializedNewCards = cards.map(card =>
  '    ' + JSON.stringify(card.id) + ': ' +
  JSON.stringify(card, null, 4).replace(/\n/g, '\n    ')
).join(',\n');
html = html.slice(0, lastEntryEnd + 1) + ',\n' + serializedNewCards + html.slice(lastEntryEnd + 1);
const insertedObjectEnd = html.indexOf(';\n    const japaneseCardDetail', objectStart);
assert.ok(insertedObjectEnd > objectStart);
const verifiedDetails = JSON.parse(html.slice(objectStart, insertedObjectEnd));
assert.equal(Object.keys(verifiedDetails).length, Object.keys(details).length);
fs.writeFileSync(indexPath, html);

const focusedTest = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-085', nameJa: 'メガバンギラスex', hp: 240, typeJa: '悪', stageJa: '2進化',\n    nationalDexNumber: 248, weaknessText: '草', retreatCost: 4,\n    retreatEnergyIcons: ['無', '無', '無', '無'], isEx: true, abilities: [],\n    attacks: [{\n      name: 'ランページクラッシュ', damage: '180',\n      effect: '自分の山札を上から2枚トラッシュ。',\n      cost: { '悪': 2, '無': 2 }\n    }]\n  },\n  {\n    id: 'C1-086', nameJa: 'ハブネーク', hp: 80, typeJa: '悪', stageJa: 'たね',\n    nationalDexNumber: 336, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'どくのキバ', damage: '40',\n      effect: '相手のバトルポケモンをどくにする。',\n      cost: { '悪': 2 }\n    }]\n  },\n  {\n    id: 'C1-087', nameJa: 'ゾロア', hp: 60, typeJa: '悪', stageJa: 'たね',\n    nationalDexNumber: 570, weaknessText: '草', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ひっかく', damage: '10', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'C1-088', nameJa: 'ゾロアーク', hp: 100, typeJa: '悪', stageJa: '1進化',\n    nationalDexNumber: 571, weaknessText: '草', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'イカサマ', damage: null,\n      effect: '相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。',\n      cost: { '無': 2 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3760);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3756);\nassert.equal(report.summary.missingJapaneseDetails, 126);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 96.75);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nassert.deepEqual(report.duplicateNormalizedDetailIds, []);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-085 through C1-088 Japanese card-detail regressions passed.');";
fs.writeFileSync('tests/card-japanese-detail-c1-085-088-regression.js', focusedTest);

function bumpBaseline(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3756, 3760],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3752, 3756],
    ['missingJapaneseDetails', 130, 126]
  ];
  for (const [field, oldValue, newValue] of fields) {
    const expression = new RegExp('assert\\.equal\\((?:report\\.)?summary\\.' + field + ',\\s*' + oldValue + '\\);');
    const matches = content.match(new RegExp(expression.source, 'g')) || [];
    assert.equal(matches.length, 1, path + ' has one old ' + field + ' baseline');
    content = content.replace(expression, match => match.replace(String(oldValue), String(newValue)));
  }
  fs.writeFileSync(path, content);
}
const batchTests = fs.readdirSync('tests').filter(file =>
  /^card-japanese-detail-(?:a3b-\d{3}-\d{3}|c1-\d{3}-\d{3})-regression\.js$/.test(file) &&
  file !== 'card-japanese-detail-c1-085-088-regression.js'
);
assert.equal(batchTests.length, 36);
for (const file of batchTests) bumpBaseline('tests/' + file);
bumpBaseline('tests/card-japanese-detail-coverage-regression.js');

const previousC1Tests = fs.readdirSync('tests').filter(file =>
  /^card-japanese-detail-c1-\d{3}-\d{3}-regression\.js$/.test(file)
);
for (const file of previousC1Tests) {
  const path = 'tests/' + file;
  let content = fs.readFileSync(path, 'utf8');
  const oldAssertion = 'assert.equal(report.summary.embeddedDetailCoveragePercent, 96.65);';
  if (content.includes(oldAssertion)) {
    assert.equal(content.split(oldAssertion).length - 1, 1, path + ' previous coverage baseline occurs once');
    content = content.replace(oldAssertion, 'assert.equal(report.summary.embeddedDetailCoveragePercent, 96.75);');
    fs.writeFileSync(path, content);
  }
}

const queuePath = 'docs/card-data-gameplay-work-queue.md';
let queue = fs.readFileSync(queuePath, 'utf8');
function replaceOnce(beforeText, afterText) {
  const index = queue.indexOf(beforeText);
  assert.ok(index >= 0, 'work queue baseline text exists: ' + beforeText);
  assert.equal(queue.indexOf(beforeText, index + beforeText.length), -1, 'work queue baseline occurs once');
  queue = queue.slice(0, index) + afterText + queue.slice(index + beforeText.length);
}
replaceOnce('- Embedded Japanese details: **3,756 records**', '- Embedded Japanese details: **3,760 records**');
replaceOnce('- Catalog prints matched to details: **3,752**', '- Catalog prints matched to details: **3,756**');
replaceOnce('- Missing embedded Japanese detail: **130 prints** (**96.65%** coverage)', '- Missing embedded Japanese detail: **126 prints** (**96.75%** coverage)');
replaceOnce('The exact 130 missing print IDs', 'The exact 126 missing print IDs');
queue += '\n\n## Japanese detail batch completed — C1 cards 085–088 (2026-11-30)\n\n' +
  '- Added four individually verified Japanese print-level records from Dual Fusion: C1-085 メガバンギラスex, C1-086 ハブネーク, C1-087 ゾロア, and C1-088 ゾロアーク.\n' +
  '- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text; cross-checked with Pocket-DB and Limitless card data.\n' +
  '- Preserved メガバンギラスex’s ランページクラッシュ (180 damage, then discard the top 2 cards of your deck), ハブネーク’s どくのキバ (40 and Poison), and ゾロアーク’s イカサマ which copies one attack of the opponent’s Active Pokémon. Verified the different weaknesses for メガバンギラスex (Grass), ハブネーク (Fighting), and the Zorua line (Grass).\n' +
  '- Added field-level regressions for all four records, advanced all 36 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.\n' +
  '- Updated audit: 3,756 → 3,760 embedded records; 3,752 → 3,756 catalogue prints matched; 130 → 126 missing; coverage 96.65% → 96.75%.\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-085 through /C1-088; Pocket-DB card entries https://pocketdb.net/ja/cards/10/PK_10_022620_00 and https://pocketdb.net/en/cards/10/PK_10_022640_00, /PK_10_022650_00; Limitless C1-088 https://pocket.limitlesstcg.com/cards/C1/88; Game8 and PokéWaypoint Dual Fusion list https://tcgpockettrades.com/ja/previews/dual-fusion-card-list/. These are community-maintained references, not official Pokémon publications.\n';
fs.writeFileSync(queuePath, queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3760);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3756);
assert.equal(after.summary.missingJapaneseDetails, 126);
assert.equal(after.summary.embeddedDetailCoveragePercent, 96.75);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-085–088: ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
