'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const indexPath = 'index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3768);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3764);
assert.equal(before.summary.missingJapaneseDetails, 118);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.id), ['C1-097', 'C1-098', 'C1-099', 'C1-100']);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.catalogNames[0]), ['メルメタル', 'ミニリュウ', 'ハクリュー', 'メガカイリューex']);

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
    id: 'C1-097', set: 'C1', number: 97, nameJa: 'メルメタル', hp: 120,
    typeJa: '鋼', stageJa: '1進化', nationalDexNumber: 809,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'],
    abilities: [{
      name: 'メタルスクラム',
      effect: 'このポケモンがいるかぎり、自分の鋼ポケモン全員が、相手のポケモンから受けるワザのダメージを-20する。この特性は重ならない。'
    }],
    attacks: [{ name: 'がちんこ', damage: '70', effect: '', cost: { '鋼': 2, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-097',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-098', set: 'C1', number: 98, nameJa: 'ミニリュウ', hp: 70,
    typeJa: 'ドラゴン', stageJa: 'たね', nationalDexNumber: 147,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ひっかける', damage: '30', effect: '', cost: { '無': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-098',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-099', set: 'C1', number: 99, nameJa: 'ハクリュー', hp: 100,
    typeJa: 'ドラゴン', stageJa: '1進化', nationalDexNumber: 148,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ビーム', damage: '60', effect: '', cost: { '無': 3 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-099',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-100', set: 'C1', number: 100, nameJa: 'メガカイリューex', hp: 240,
    typeJa: 'ドラゴン', stageJa: '2進化', nationalDexNumber: 149,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 4,
    retreatEnergyIcons: ['無', '無', '無', '無'], abilities: [],
    attacks: [{
      name: 'ドラゴニックメテオ', damage: null,
      effect: '相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、250ダメージ。',
      cost: { '水': 1, '雷': 1, '無': 3 }
    }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-100',
    source: sourceLabel, secondarySourceUrl
  }
];
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id), card.id + ' must not already exist');
  details[card.id] = card;
}
const lastKey = '"C1-096": {';
const lastKeyPosition = html.indexOf(lastKey, objectStart);
assert.ok(lastKeyPosition >= 0);
const lastObjectStart = html.indexOf('{', lastKeyPosition);
const lastEntryEnd = findObjectEnd(html, lastObjectStart);
assert.ok(lastEntryEnd > lastObjectStart);
assert.equal(html.slice(lastEntryEnd + 1, objectEnd).trim(), '', 'C1-096 is currently the final detail record');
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

const focusedTest = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-097', nameJa: 'メルメタル', hp: 120, typeJa: '鋼', stageJa: '1進化',\n    nationalDexNumber: 809, weaknessText: '炎', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false,\n    abilities: [{\n      name: 'メタルスクラム',\n      effect: 'このポケモンがいるかぎり、自分の鋼ポケモン全員が、相手のポケモンから受けるワザのダメージを-20する。この特性は重ならない。'\n    }],\n    attacks: [{ name: 'がちんこ', damage: '70', effect: '', cost: { '鋼': 2, '無': 1 } }]\n  },\n  {\n    id: 'C1-098', nameJa: 'ミニリュウ', hp: 70, typeJa: 'ドラゴン', stageJa: 'たね',\n    nationalDexNumber: 147, weaknessText: null, weaknessValue: null,\n    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ひっかける', damage: '30', effect: '', cost: { '無': 2 } }]\n  },\n  {\n    id: 'C1-099', nameJa: 'ハクリュー', hp: 100, typeJa: 'ドラゴン', stageJa: '1進化',\n    nationalDexNumber: 148, weaknessText: null, weaknessValue: null,\n    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ビーム', damage: '60', effect: '', cost: { '無': 3 } }]\n  },\n  {\n    id: 'C1-100', nameJa: 'メガカイリューex', hp: 240, typeJa: 'ドラゴン', stageJa: '2進化',\n    nationalDexNumber: 149, weaknessText: null, weaknessValue: null,\n    retreatCost: 4, retreatEnergyIcons: ['無', '無', '無', '無'], isEx: true,\n    abilities: [],\n    attacks: [{\n      name: 'ドラゴニックメテオ', damage: null,\n      effect: '相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、250ダメージ。',\n      cost: { '水': 1, '雷': 1, '無': 3 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3772);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3768);\nassert.equal(report.summary.missingJapaneseDetails, 114);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 97.06);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nassert.deepEqual(report.duplicateNormalizedDetailIds, []);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-097 through C1-100 Japanese card-detail regressions passed.');";
fs.writeFileSync('tests/card-japanese-detail-c1-097-100-regression.js', focusedTest);

function bumpBaseline(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3768, 3772],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3764, 3768],
    ['missingJapaneseDetails', 118, 114]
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
  file !== 'card-japanese-detail-c1-097-100-regression.js'
);
assert.equal(batchTests.length, 39);
for (const file of batchTests) bumpBaseline('tests/' + file);
bumpBaseline('tests/card-japanese-detail-coverage-regression.js');

const previousC1Tests = fs.readdirSync('tests').filter(file =>
  /^card-japanese-detail-c1-\d{3}-\d{3}-regression\.js$/.test(file)
);
for (const file of previousC1Tests) {
  const path = 'tests/' + file;
  let content = fs.readFileSync(path, 'utf8');
  const oldAssertion = 'assert.equal(report.summary.embeddedDetailCoveragePercent, 96.96);';
  if (content.includes(oldAssertion)) {
    assert.equal(content.split(oldAssertion).length - 1, 1, path + ' previous coverage baseline occurs once');
    content = content.replace(oldAssertion, 'assert.equal(report.summary.embeddedDetailCoveragePercent, 97.06);');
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
replaceOnce('- Embedded Japanese details: **3,768 records**', '- Embedded Japanese details: **3,772 records**');
replaceOnce('- Catalog prints matched to details: **3,764**', '- Catalog prints matched to details: **3,768**');
replaceOnce('- Missing embedded Japanese detail: **118 prints** (**96.96%** coverage)', '- Missing embedded Japanese detail: **114 prints** (**97.06%** coverage)');
replaceOnce('The exact 118 missing print IDs', 'The exact 114 missing print IDs');
queue += '\n\n## Japanese detail batch completed — C1 cards 097–100 (2026-11-30)\n\n' +
  '- Added four individually verified Japanese print-level records from Dual Fusion: C1-097 メルメタル, C1-098 ミニリュウ, C1-099 ハクリュー, and C1-100 メガカイリューex.\n' +
  '- Checked each Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness (including Dragon’s no-Weakness display), Retreat Cost, attack names, damage, Energy costs, and printed effects; cross-checked with Pocket-DB, PokémonLore, and TCG Pocket Meta.\n' +
  '- Preserved メルメタル’s メタルスクラム Ability (-20 attack damage to all of your Steel Pokémon, non-stacking), both Dragon cards’ no-Weakness state, and メガカイリューex’s 250-damage random opposing-Pokémon target with Water ×1, Lightning ×1, and Colorless ×3 cost.\n' +
  '- Added field-level regressions for all four records, advanced all 39 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.\n' +
  '- Updated audit: 3,768 → 3,772 embedded records; 3,764 → 3,768 catalogue prints matched; 118 → 114 missing; coverage 96.96% → 97.06%.\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-097 through /C1-100; Pocket-DB entries https://pocketdb.net/en/cards/10/PK_10_022740_00, /PK_10_022750_00, /PK_10_022760_00, /PK_10_022770_00; TCG Pocket Meta pages for C1-097/C1-098; PokémonLore C1-100. These are community-maintained references, not official Pokémon publications.\n';
fs.writeFileSync(queuePath, queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3772);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3768);
assert.equal(after.summary.missingJapaneseDetails, 114);
assert.equal(after.summary.embeddedDetailCoveragePercent, 97.06);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-097–100: ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
