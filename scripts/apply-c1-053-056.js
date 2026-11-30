'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const indexPath = 'index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3724);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3720);
assert.equal(before.summary.missingJapaneseDetails, 162);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.id), ['C1-053', 'C1-054', 'C1-055', 'C1-056']);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.catalogNames[0]), ['ケーシィ', 'ユンゲラー', 'フーディン', 'メガミュウツーXex']);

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
    id: 'C1-053', set: 'C1', number: 53, nameJa: 'ケーシィ', hp: 50,
    typeJa: '超', stageJa: 'たね', nationalDexNumber: 63,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ビーム', damage: '30', effect: '', cost: { '超': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-053',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-054', set: 'C1', number: 54, nameJa: 'ユンゲラー', hp: 80,
    typeJa: '超', stageJa: '1進化', nationalDexNumber: 64,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ねんどうだん', damage: '50', effect: '', cost: { '超': 1, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-054',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-055', set: 'C1', number: 55, nameJa: 'フーディン', hp: 130,
    typeJa: '超', stageJa: '2進化', nationalDexNumber: 65,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'マインドジャック', damage: '50+',
      effect: '相手のベンチポケモンの数×30ダメージ追加。',
      cost: { '超': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-055',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-056', set: 'C1', number: 56, nameJa: 'メガミュウツーXex', hp: 180,
    typeJa: '超・闘', stageJa: 'たね', nationalDexNumber: 150,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'デュアルインパクト', damage: '100+',
      effect: '場にスタジアムが出ているなら、40ダメージ追加。',
      cost: { '超': 2, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-056',
    source: sourceLabel, secondarySourceUrl
  }
];
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id), card.id + ' must not already exist');
  details[card.id] = card;
}
const lastKey = '"C1-052": {';
const lastKeyPosition = html.indexOf(lastKey, objectStart);
assert.ok(lastKeyPosition >= 0);
const lastObjectStart = html.indexOf('{', lastKeyPosition);
const lastEntryEnd = findObjectEnd(html, lastObjectStart);
assert.ok(lastEntryEnd > lastObjectStart);
assert.equal(html.slice(lastEntryEnd + 1, objectEnd).trim(), '', 'C1-052 is currently the final detail record');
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

const focusedTest = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-053', nameJa: 'ケーシィ', hp: 50, typeJa: '超', stageJa: 'たね',\n    nationalDexNumber: 63, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ビーム', damage: '30', effect: '', cost: { '超': 1 } }]\n  },\n  {\n    id: 'C1-054', nameJa: 'ユンゲラー', hp: 80, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 64, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ねんどうだん', damage: '50', effect: '', cost: { '超': 1, '無': 1 } }]\n  },\n  {\n    id: 'C1-055', nameJa: 'フーディン', hp: 130, typeJa: '超', stageJa: '2進化',\n    nationalDexNumber: 65, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'マインドジャック', damage: '50+',\n      effect: '相手のベンチポケモンの数×30ダメージ追加。',\n      cost: { '超': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'C1-056', nameJa: 'メガミュウツーXex', hp: 180, typeJa: '超・闘', stageJa: 'たね',\n    nationalDexNumber: 150, weaknessText: '悪', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: true, abilities: [],\n    attacks: [{\n      name: 'デュアルインパクト', damage: '100+',\n      effect: '場にスタジアムが出ているなら、40ダメージ追加。',\n      cost: { '超': 2, '無': 1 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3728);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3724);\nassert.equal(report.summary.missingJapaneseDetails, 158);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 95.93);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nassert.deepEqual(report.duplicateNormalizedDetailIds, []);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-053 through C1-056 Japanese card-detail regressions passed.');";
fs.writeFileSync('tests/card-japanese-detail-c1-053-056-regression.js', focusedTest);

function bumpBaseline(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3724, 3728],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3720, 3724],
    ['missingJapaneseDetails', 162, 158]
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
  file !== 'card-japanese-detail-c1-053-056-regression.js'
);
assert.equal(batchTests.length, 28);
for (const file of batchTests) bumpBaseline('tests/' + file);
bumpBaseline('tests/card-japanese-detail-coverage-regression.js');

for (const [path, oldPercent] of [
  ['tests/card-japanese-detail-c1-045-048-regression.js', '95.83'],
  ['tests/card-japanese-detail-c1-049-052-regression.js', '95.83']
]) {
  let content = fs.readFileSync(path, 'utf8');
  const oldAssertion = 'assert.equal(report.summary.embeddedDetailCoveragePercent, ' + oldPercent + ');';
  assert.equal(content.split(oldAssertion).length - 1, 1, path + ' prior coverage baseline occurs once');
  content = content.replace(oldAssertion, 'assert.equal(report.summary.embeddedDetailCoveragePercent, 95.93);');
  fs.writeFileSync(path, content);
}

const queuePath = 'docs/card-data-gameplay-work-queue.md';
let queue = fs.readFileSync(queuePath, 'utf8');
function replaceOnce(beforeText, afterText) {
  const index = queue.indexOf(beforeText);
  assert.ok(index >= 0, 'work queue baseline text exists: ' + beforeText);
  assert.equal(queue.indexOf(beforeText, index + beforeText.length), -1, 'work queue baseline occurs once');
  queue = queue.slice(0, index) + afterText + queue.slice(index + beforeText.length);
}
replaceOnce('- Embedded Japanese details: **3,724 records**', '- Embedded Japanese details: **3,728 records**');
replaceOnce('- Catalog prints matched to details: **3,720**', '- Catalog prints matched to details: **3,724**');
replaceOnce('- Missing embedded Japanese detail: **162 prints** (**95.83%** coverage)', '- Missing embedded Japanese detail: **158 prints** (**95.93%** coverage)');
replaceOnce('The exact 162 missing print IDs', 'The exact 158 missing print IDs');
queue += '\n\n## Japanese detail batch completed — C1 cards 053–056 (2026-11-30)\n\n' +
  '- Added four individually verified Japanese print-level records from Dual Fusion: C1-053 ケーシィ, C1-054 ユンゲラー, C1-055 フーディン, and C1-056 メガミュウツーXex.\n' +
  '- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text.\n' +
  '- Preserved フーディン’s Mind Jack scaling (opponent Bench count ×30 additional damage), and メガミュウツーXex’s dual Psychic/Fighting type plus 40 additional damage when a Stadium is in play. Retained Darkness Weakness (+20) and exact Retreat/Energy costs.\n' +
  '- Added field-level regressions for all four records, advanced all 28 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.\n' +
  '- Updated audit: 3,724 → 3,728 embedded records; 3,720 → 3,724 catalogue prints matched; 162 → 158 missing; coverage 95.83% → 95.93%.\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-053 through /C1-056 and the Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. The site is a community-maintained reference, not an official Pokémon publication.\n';
fs.writeFileSync(queuePath, queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3728);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3724);
assert.equal(after.summary.missingJapaneseDetails, 158);
assert.equal(after.summary.embeddedDetailCoveragePercent, 95.93);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-053–056: ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
