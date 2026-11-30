'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const indexPath = 'index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3764);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3760);
assert.equal(before.summary.missingJapaneseDetails, 122);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.id), ['C1-093', 'C1-094', 'C1-095', 'C1-096']);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.catalogNames[0]), ['テッシード', 'ナットレイ', 'ソルガレオ', 'メルタン']);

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
    id: 'C1-093', set: 'C1', number: 93, nameJa: 'テッシード', hp: 70,
    typeJa: '鋼', stageJa: 'たね', nationalDexNumber: 597,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{ name: 'つきさす', damage: '40', effect: '', cost: { '鋼': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-093',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-094', set: 'C1', number: 94, nameJa: 'ナットレイ', hp: 120,
    typeJa: '鋼', stageJa: '1進化', nationalDexNumber: 598,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{ name: 'ぶちかます', damage: '90', effect: '', cost: { '鋼': 3 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-094',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-095', set: 'C1', number: 95, nameJa: 'ソルガレオ', hp: 160,
    typeJa: '鋼', stageJa: '2進化', nationalDexNumber: 791,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{
      name: 'にちりんのツメ', damage: '90+',
      effect: '自分がすでにとったポイントの数×30ダメージ追加。',
      cost: { '鋼': 3 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-095',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-096', set: 'C1', number: 96, nameJa: 'メルタン', hp: 60,
    typeJa: '鋼', stageJa: 'たね', nationalDexNumber: 808,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ぶつかる', damage: '40', effect: '', cost: { '鋼': 1, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-096',
    source: sourceLabel, secondarySourceUrl
  }
];
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id), card.id + ' must not already exist');
  details[card.id] = card;
}
const lastKey = '"C1-092": {';
const lastKeyPosition = html.indexOf(lastKey, objectStart);
assert.ok(lastKeyPosition >= 0);
const lastObjectStart = html.indexOf('{', lastKeyPosition);
const lastEntryEnd = findObjectEnd(html, lastObjectStart);
assert.ok(lastEntryEnd > lastObjectStart);
assert.equal(html.slice(lastEntryEnd + 1, objectEnd).trim(), '', 'C1-092 is currently the final detail record');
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

const focusedTest = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-093', nameJa: 'テッシード', hp: 70, typeJa: '鋼', stageJa: 'たね',\n    nationalDexNumber: 597, weaknessText: '炎', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],\n    attacks: [{ name: 'つきさす', damage: '40', effect: '', cost: { '鋼': 2 } }]\n  },\n  {\n    id: 'C1-094', nameJa: 'ナットレイ', hp: 120, typeJa: '鋼', stageJa: '1進化',\n    nationalDexNumber: 598, weaknessText: '炎', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ぶちかます', damage: '90', effect: '', cost: { '鋼': 3 } }]\n  },\n  {\n    id: 'C1-095', nameJa: 'ソルガレオ', hp: 160, typeJa: '鋼', stageJa: '2進化',\n    nationalDexNumber: 791, weaknessText: '炎', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'にちりんのツメ', damage: '90+',\n      effect: '自分がすでにとったポイントの数×30ダメージ追加。',\n      cost: { '鋼': 3 }\n    }]\n  },\n  {\n    id: 'C1-096', nameJa: 'メルタン', hp: 60, typeJa: '鋼', stageJa: 'たね',\n    nationalDexNumber: 808, weaknessText: '炎', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ぶつかる', damage: '40', effect: '', cost: { '鋼': 1, '無': 1 } }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\nassert.deepEqual(details['C1-094'].abilities, [], 'C1-094 has no Ability; do not import effects from other Ferrothorn prints');\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3768);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3764);\nassert.equal(report.summary.missingJapaneseDetails, 118);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 96.96);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nassert.deepEqual(report.duplicateNormalizedDetailIds, []);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-093 through C1-096 Japanese card-detail regressions passed.');";
fs.writeFileSync('tests/card-japanese-detail-c1-093-096-regression.js', focusedTest);

function bumpBaseline(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3764, 3768],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3760, 3764],
    ['missingJapaneseDetails', 122, 118]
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
  file !== 'card-japanese-detail-c1-093-096-regression.js'
);
assert.equal(batchTests.length, 38);
for (const file of batchTests) bumpBaseline('tests/' + file);
bumpBaseline('tests/card-japanese-detail-coverage-regression.js');

const previousC1Tests = fs.readdirSync('tests').filter(file =>
  /^card-japanese-detail-c1-\d{3}-\d{3}-regression\.js$/.test(file)
);
for (const file of previousC1Tests) {
  const path = 'tests/' + file;
  let content = fs.readFileSync(path, 'utf8');
  const oldAssertion = 'assert.equal(report.summary.embeddedDetailCoveragePercent, 96.86);';
  if (content.includes(oldAssertion)) {
    assert.equal(content.split(oldAssertion).length - 1, 1, path + ' previous coverage baseline occurs once');
    content = content.replace(oldAssertion, 'assert.equal(report.summary.embeddedDetailCoveragePercent, 96.96);');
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
replaceOnce('- Embedded Japanese details: **3,764 records**', '- Embedded Japanese details: **3,768 records**');
replaceOnce('- Catalog prints matched to details: **3,760**', '- Catalog prints matched to details: **3,764**');
replaceOnce('- Missing embedded Japanese detail: **122 prints** (**96.86%** coverage)', '- Missing embedded Japanese detail: **118 prints** (**96.96%** coverage)');
replaceOnce('The exact 122 missing print IDs', 'The exact 118 missing print IDs');
queue += '\n\n## Japanese detail batch completed — C1 cards 093–096 (2026-11-30)\n\n' +
  '- Added four individually verified Japanese print-level records from Dual Fusion: C1-093 テッシード, C1-094 ナットレイ, C1-095 ソルガレオ, and C1-096 メルタン.\n' +
  '- Checked each Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text; cross-checked with Pocket-DB, PokemonLore, and Limitless.\n' +
  '- Preserved ナットレイ’s C1-094 print with no Ability (not importing effects from other Ferrothorn prints), ソルガレオ’s にちりんのツメ (90+ and +30 damage per point already taken), and メルタン’s ぶつかる (40, Metal + Colorless). Recorded the shared Fire Weakness for the four Metal Pokémon and exact Retreat/Energy costs.\n' +
  '- Added field-level regressions for all four records, advanced all 38 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.\n' +
  '- Updated audit: 3,764 → 3,768 embedded records; 3,760 → 3,764 catalogue prints matched; 122 → 118 missing; coverage 96.86% → 96.96%.\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-093 through /C1-096; Pocket-DB entries https://pocketdb.net/en/cards/10/PK_10_022700_00, /PK_10_022710_00, /PK_10_022720_00, /PK_10_022730_00; PokemonLore and Limitless C1-094/C1-095; PokéWaypoint Dual Fusion index. These are community-maintained references, not official Pokémon publications.\n';
fs.writeFileSync(queuePath, queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3768);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3764);
assert.equal(after.summary.missingJapaneseDetails, 118);
assert.equal(after.summary.embeddedDetailCoveragePercent, 96.96);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-093–096: ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
