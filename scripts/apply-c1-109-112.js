'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const indexPath = 'index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3780);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3776);
assert.equal(before.summary.missingJapaneseDetails, 106);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.id), ['C1-109', 'C1-110', 'C1-111', 'C1-112']);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.catalogNames[0]), ['ポリゴン2', 'ポリゴンZ', 'カビゴン', 'ザングース']);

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
    id: 'C1-109', set: 'C1', number: 109, nameJa: 'ポリゴン2', hp: 90,
    typeJa: '無色', stageJa: '1進化', nationalDexNumber: 233,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{ name: 'たいあたり', damage: '30', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-109',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-110', set: 'C1', number: 110, nameJa: 'ポリゴンZ', hp: 130,
    typeJa: '無色', stageJa: '2進化', nationalDexNumber: 474,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'オーバースマッシュ', damage: '50',
      effect: '次の自分の番、このポケモンの「オーバースマッシュ」のダメージを+50する。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-110',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-111', set: 'C1', number: 111, nameJa: 'カビゴン', hp: 130,
    typeJa: '無色', stageJa: 'たね', nationalDexNumber: 143,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{
      name: 'のしかかり', damage: '80',
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '無': 4 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-111',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-112', set: 'C1', number: 112, nameJa: 'ザングース', hp: 80,
    typeJa: '無色', stageJa: 'たね', nationalDexNumber: 335,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'],
    abilities: [{
      name: 'めんえき',
      effect: 'このポケモンは特殊状態にならない。'
    }],
    attacks: [{ name: 'ツメできりさく', damage: '30', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-112',
    source: sourceLabel, secondarySourceUrl
  }
];
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id), card.id + ' must not already exist');
  details[card.id] = card;
}
const lastKey = '"C1-108": {';
const lastKeyPosition = html.indexOf(lastKey, objectStart);
assert.ok(lastKeyPosition >= 0);
const lastObjectStart = html.indexOf('{', lastKeyPosition);
const lastEntryEnd = findObjectEnd(html, lastObjectStart);
assert.ok(lastEntryEnd > lastObjectStart);
assert.equal(html.slice(lastEntryEnd + 1, objectEnd).trim(), '', 'C1-108 is currently the final detail record');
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

const focusedTest = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-109', nameJa: 'ポリゴン2', hp: 90, typeJa: '無色', stageJa: '1進化',\n    nationalDexNumber: 233, weaknessText: '闘', weaknessValue: '+20',\n    retreatCost: 2, retreatEnergyIcons: ['無', '無'], isEx: false, abilities: [],\n    attacks: [{ name: 'たいあたり', damage: '30', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'C1-110', nameJa: 'ポリゴンZ', hp: 130, typeJa: '無色', stageJa: '2進化',\n    nationalDexNumber: 474, weaknessText: '闘', weaknessValue: '+20',\n    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'オーバースマッシュ', damage: '50',\n      effect: '次の自分の番、このポケモンの「オーバースマッシュ」のダメージを+50する。',\n      cost: { '無': 1 }\n    }]\n  },\n  {\n    id: 'C1-111', nameJa: 'カビゴン', hp: 130, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 143, weaknessText: '闘', weaknessValue: '+20',\n    retreatCost: 3, retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'のしかかり', damage: '80',\n      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',\n      cost: { '無': 4 }\n    }]\n  },\n  {\n    id: 'C1-112', nameJa: 'ザングース', hp: 80, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 335, weaknessText: '闘', weaknessValue: '+20',\n    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [{\n      name: 'めんえき',\n      effect: 'このポケモンは特殊状態にならない。'\n    }],\n    attacks: [{ name: 'ツメできりさく', damage: '30', effect: '', cost: { '無': 1 } }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3784);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3780);\nassert.equal(report.summary.missingJapaneseDetails, 102);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 97.37);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nassert.deepEqual(report.duplicateNormalizedDetailIds, []);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-109 through C1-112 Japanese card-detail regressions passed.');";
fs.writeFileSync('tests/card-japanese-detail-c1-109-112-regression.js', focusedTest);

function bumpBaseline(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3780, 3784],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3776, 3780],
    ['missingJapaneseDetails', 106, 102]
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
  file !== 'card-japanese-detail-c1-109-112-regression.js'
);
assert.equal(batchTests.length, 42);
for (const file of batchTests) bumpBaseline('tests/' + file);
bumpBaseline('tests/card-japanese-detail-coverage-regression.js');

const previousC1Tests = fs.readdirSync('tests').filter(file =>
  /^card-japanese-detail-c1-\d{3}-\d{3}-regression\.js$/.test(file)
);
for (const file of previousC1Tests) {
  const path = 'tests/' + file;
  let content = fs.readFileSync(path, 'utf8');
  const oldAssertion = 'assert.equal(report.summary.embeddedDetailCoveragePercent, 97.27);';
  if (content.includes(oldAssertion)) {
    assert.equal(content.split(oldAssertion).length - 1, 1, path + ' previous coverage baseline occurs once');
    content = content.replace(oldAssertion, 'assert.equal(report.summary.embeddedDetailCoveragePercent, 97.37);');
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
replaceOnce('- Embedded Japanese details: **3,780 records**', '- Embedded Japanese details: **3,784 records**');
replaceOnce('- Catalog prints matched to details: **3,776**', '- Catalog prints matched to details: **3,780**');
replaceOnce('- Missing embedded Japanese detail: **106 prints** (**97.27%** coverage)', '- Missing embedded Japanese detail: **102 prints** (**97.37%** coverage)');
replaceOnce('The exact 106 missing print IDs', 'The exact 102 missing print IDs');
queue += '\n\n## Japanese detail batch completed — C1 cards 109–112 (2026-11-30)\n\n' +
  '- Added four individually verified Japanese print-level records from Dual Fusion: C1-109 ポリゴン2, C1-110 ポリゴンZ, C1-111 カビゴン, and C1-112 ザングース.\n' +
  '- Checked each Japanese card page and independent card references for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, Ability, attack name, damage, Energy cost, and printed effect text.\n' +
  '- Preserved ポリゴンZ’s next-turn +50 damage condition, カビゴン’s 80-damage coin-flip Paralysis effect, and ザングース’s めんえき Ability preventing Special Conditions. Recorded ポリゴン2’s two-Colorless Retreat Cost and the four cards’ Fighting Weakness.\n' +
  '- Added field-level regressions for all four records, advanced all 42 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.\n' +
  '- Updated audit: 3,780 → 3,784 embedded records; 3,776 → 3,780 catalogue prints matched; 106 → 102 missing; coverage 97.27% → 97.37%.\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-109 through /C1-112; PokemonLore https://pokemonlore.com/ja/tcg-pocket/c1-109 through /c1-112; Poké DB, Game8, and other independent card references. Sources are community-maintained references, not official Pokémon publications.\n';
fs.writeFileSync(queuePath, queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3784);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3780);
assert.equal(after.summary.missingJapaneseDetails, 102);
assert.equal(after.summary.embeddedDetailCoveragePercent, 97.37);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-109–112: ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
