'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const indexPath = 'index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3720);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3716);
assert.equal(before.summary.missingJapaneseDetails, 166);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.id), ['C1-049', 'C1-050', 'C1-051', 'C1-052']);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.catalogNames[0]), ['パモット', 'パーモット', 'プリン', 'プクリン']);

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
    id: 'C1-049', set: 'C1', number: 49, nameJa: 'パモット', hp: 80,
    typeJa: '雷', stageJa: '1進化', nationalDexNumber: 922,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ビリリパンチ', damage: '40', effect: '', cost: { '雷': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-049',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-050', set: 'C1', number: 50, nameJa: 'パーモット', hp: 120,
    typeJa: '雷', stageJa: '2進化', nationalDexNumber: 923,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'],
    abilities: [{
      name: 'でんきづくり',
      effect: '自分の番に1回使える。自分のエネルギーゾーンから雷エネルギーを1個出し、バトル場の雷ポケモンにつける。'
    }],
    attacks: [{ name: 'マッハボルト', damage: '50', effect: '', cost: { '雷': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-050',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-051', set: 'C1', number: 51, nameJa: 'プリン', hp: 50,
    typeJa: '超', stageJa: 'たね', nationalDexNumber: 39,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'じゅくすいソング', damage: '30',
      effect: '相手のバトルポケモンをねむりにする。このねむりで投げるコインは2回になり、すべてオモテが出ないと回復しない。',
      cost: { '超': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-051',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-052', set: 'C1', number: 52, nameJa: 'プクリン', hp: 100,
    typeJa: '超', stageJa: '1進化', nationalDexNumber: 40,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'ともだちのわ', damage: '30x',
      effect: '自分のベンチポケモンの数×30ダメージ。',
      cost: { '超': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-052',
    source: sourceLabel, secondarySourceUrl
  }
];
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id), card.id + ' must not already exist');
  details[card.id] = card;
}
const lastKey = '"C1-048": {';
const lastKeyPosition = html.indexOf(lastKey, objectStart);
assert.ok(lastKeyPosition >= 0);
const lastObjectStart = html.indexOf('{', lastKeyPosition);
const lastEntryEnd = findObjectEnd(html, lastObjectStart);
assert.ok(lastEntryEnd > lastObjectStart);
assert.equal(html.slice(lastEntryEnd + 1, objectEnd).trim(), '', 'C1-048 is currently the final detail record');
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

const focusedTest = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-049', nameJa: 'パモット', hp: 80, typeJa: '雷', stageJa: '1進化',\n    nationalDexNumber: 922, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ビリリパンチ', damage: '40', effect: '', cost: { '雷': 1 } }]\n  },\n  {\n    id: 'C1-050', nameJa: 'パーモット', hp: 120, typeJa: '雷', stageJa: '2進化',\n    nationalDexNumber: 923, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [{\n      name: 'でんきづくり',\n      effect: '自分の番に1回使える。自分のエネルギーゾーンから雷エネルギーを1個出し、バトル場の雷ポケモンにつける。'\n    }],\n    attacks: [{ name: 'マッハボルト', damage: '50', effect: '', cost: { '雷': 1 } }]\n  },\n  {\n    id: 'C1-051', nameJa: 'プリン', hp: 50, typeJa: '超', stageJa: 'たね',\n    nationalDexNumber: 39, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'じゅくすいソング', damage: '30',\n      effect: '相手のバトルポケモンをねむりにする。このねむりで投げるコインは2回になり、すべてオモテが出ないと回復しない。',\n      cost: { '超': 2 }\n    }]\n  },\n  {\n    id: 'C1-052', nameJa: 'プクリン', hp: 100, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 40, weaknessText: '鋼', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'ともだちのわ', damage: '30x',\n      effect: '自分のベンチポケモンの数×30ダメージ。',\n      cost: { '超': 2 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3724);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3720);\nassert.equal(report.summary.missingJapaneseDetails, 162);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 95.83);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nassert.deepEqual(report.duplicateNormalizedDetailIds, []);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-049 through C1-052 Japanese card-detail regressions passed.');";
fs.writeFileSync('tests/card-japanese-detail-c1-049-052-regression.js', focusedTest);

function bumpBaseline(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3720, 3724],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3716, 3720],
    ['missingJapaneseDetails', 166, 162]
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
  file !== 'card-japanese-detail-c1-049-052-regression.js'
);
assert.equal(batchTests.length, 27);
for (const file of batchTests) bumpBaseline('tests/' + file);
bumpBaseline('tests/card-japanese-detail-coverage-regression.js');

const priorCoverageTestPath = 'tests/card-japanese-detail-c1-045-048-regression.js';
let priorCoverageTest = fs.readFileSync(priorCoverageTestPath, 'utf8');
const priorCoverageAssertion = 'assert.equal(report.summary.embeddedDetailCoveragePercent, 95.72);';
assert.equal(priorCoverageTest.split(priorCoverageAssertion).length - 1, 1, 'prior C1-045–048 coverage baseline occurs once');
priorCoverageTest = priorCoverageTest.replace(priorCoverageAssertion, 'assert.equal(report.summary.embeddedDetailCoveragePercent, 95.83);');
fs.writeFileSync(priorCoverageTestPath, priorCoverageTest);

const queuePath = 'docs/card-data-gameplay-work-queue.md';
let queue = fs.readFileSync(queuePath, 'utf8');
function replaceOnce(beforeText, afterText) {
  const index = queue.indexOf(beforeText);
  assert.ok(index >= 0, 'work queue baseline text exists: ' + beforeText);
  assert.equal(queue.indexOf(beforeText, index + beforeText.length), -1, 'work queue baseline occurs once');
  queue = queue.slice(0, index) + afterText + queue.slice(index + beforeText.length);
}
replaceOnce('- Embedded Japanese details: **3,720 records**', '- Embedded Japanese details: **3,724 records**');
replaceOnce('- Catalog prints matched to details: **3,716**', '- Catalog prints matched to details: **3,720**');
replaceOnce('- Missing embedded Japanese detail: **166 prints** (**95.72%** coverage)', '- Missing embedded Japanese detail: **162 prints** (**95.83%** coverage)');
replaceOnce('The exact 166 missing print IDs', 'The exact 162 missing print IDs');
queue += '\n\n## Japanese detail batch completed — C1 cards 049–052 (2026-11-30)\n\n' +
  '- Added four individually verified Japanese print-level records from Dual Fusion: C1-049 パモット, C1-050 パーモット, C1-051 プリン, and C1-052 プクリン.\n' +
  '- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text.\n' +
  '- Preserved パーモット’s でんきづくり Ability: once during your turn, take one Lightning Energy from the Energy Zone and attach it to your Active Lightning Pokémon. Recorded プリン’s two-coin Sleep recovery condition and プクリン’s Bench-count ×30 damage exactly.\n' +
  '- Added field-level regressions for all four records, advanced all 27 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.\n' +
  '- Updated audit: 3,720 → 3,724 embedded records; 3,716 → 3,720 catalogue prints matched; 166 → 162 missing; coverage 95.72% → 95.83%.\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-049 through /C1-052 and the Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. The site is a community-maintained reference, not an official Pokémon publication.\n';
fs.writeFileSync(queuePath, queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3724);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3720);
assert.equal(after.summary.missingJapaneseDetails, 162);
assert.equal(after.summary.embeddedDetailCoveragePercent, 95.83);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-049–052: ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
