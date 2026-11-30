'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const indexPath = 'index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3716);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3712);
assert.equal(before.summary.missingJapaneseDetails, 170);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.id), ['C1-045', 'C1-046', 'C1-047', 'C1-048']);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.catalogNames[0]), ['マルマイン', 'マッギョ', 'ゼラオラ', 'パモ']);

const marker = 'const JAPANESE_CARD_DETAILS = ';
const assignmentStart = html.indexOf(marker);
const objectStart = html.indexOf('{', assignmentStart);
assert.ok(assignmentStart >= 0 && objectStart >= 0);
let depth = 0, quote = '', escaped = false, objectEnd = -1;
for (let i = objectStart; i < html.length; i++) {
  const ch = html[i];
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
assert.ok(objectEnd > objectStart);
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
const secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';
const cards = [
  { id: 'C1-045', set: 'C1', number: 45, nameJa: 'マルマイン', hp: 90, typeJa: '雷', stageJa: '1進化', nationalDexNumber: 101, weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null, cardEffectAvailable: false, cardEffectText: '', retreatCost: 1, retreatEnergyIcons: ['無'], abilities: [], attacks: [{ name: 'じばく', damage: '90', effect: 'このポケモンにも90ダメージ。', cost: { '無': 2 } }], detailAvailable: true, identityVerified: true, isEx: false, sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-045', source: sourceLabel, secondarySourceUrl },
  { id: 'C1-046', set: 'C1', number: 46, nameJa: 'マッギョ', hp: 100, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 618, weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null, cardEffectAvailable: false, cardEffectText: '', retreatCost: 2, retreatEnergyIcons: ['無', '無'], abilities: [], attacks: [{ name: 'ライトニングボール', damage: '80', effect: '', cost: { '雷': 2, '無': 1 } }], detailAvailable: true, identityVerified: true, isEx: false, sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-046', source: sourceLabel, secondarySourceUrl },
  { id: 'C1-047', set: 'C1', number: 47, nameJa: 'ゼラオラ', hp: 90, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 807, weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null, cardEffectAvailable: false, cardEffectText: '', retreatCost: 1, retreatEnergyIcons: ['無'], abilities: [], attacks: [{ name: '10まんボルト', damage: '90', effect: 'このポケモンからエネルギーをすべてトラッシュ。', cost: { '雷': 2 } }], detailAvailable: true, identityVerified: true, isEx: false, sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-047', source: sourceLabel, secondarySourceUrl },
  { id: 'C1-048', set: 'C1', number: 48, nameJa: 'パモ', hp: 40, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 921, weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null, cardEffectAvailable: false, cardEffectText: '', retreatCost: 0, retreatEnergyIcons: [], abilities: [], attacks: [{ name: 'エレキック', damage: '20', effect: '', cost: { '雷': 1 } }], detailAvailable: true, identityVerified: true, isEx: false, sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-048', source: sourceLabel, secondarySourceUrl }
];
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id), card.id + ' must not already exist');
  details[card.id] = card;
}
const lastKey = '"C1-044": {';
const lastKeyPosition = html.indexOf(lastKey, objectStart);
assert.ok(lastKeyPosition >= 0);
const lastObjectStart = html.indexOf('{', lastKeyPosition);
let entryDepth = 0, entryQuote = '', entryEscaped = false, lastEntryEnd = -1;
for (let i = lastObjectStart; i <= objectEnd; i++) {
  const ch = html[i];
  if (entryQuote) {
    if (entryEscaped) entryEscaped = false;
    else if (ch === String.fromCharCode(92)) entryEscaped = true;
    else if (ch === entryQuote) entryQuote = '';
    continue;
  }
  if (ch === '"' || ch === "'") { entryQuote = ch; continue; }
  if (ch === '{') entryDepth++;
  else if (ch === '}' && --entryDepth === 0) { lastEntryEnd = i; break; }
}
assert.ok(lastEntryEnd > lastObjectStart);
assert.equal(html.slice(lastEntryEnd + 1, objectEnd).trim(), '', 'C1-044 is currently the final detail record');
const serializedNewCards = cards.map(card => '    ' + JSON.stringify(card.id) + ': ' + JSON.stringify(card, null, 4).replace(/\n/g, '\n    ')).join(',\n');
html = html.slice(0, lastEntryEnd + 1) + ',\n' + serializedNewCards + html.slice(lastEntryEnd + 1);
const insertedObjectEnd = html.indexOf(';\n    const japaneseCardDetail', objectStart);
assert.ok(insertedObjectEnd > objectStart);
const verifiedDetails = JSON.parse(html.slice(objectStart, insertedObjectEnd));
assert.equal(Object.keys(verifiedDetails).length, Object.keys(details).length);
fs.writeFileSync(indexPath, html);

const focusedTest = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  { id: 'C1-045', nameJa: 'マルマイン', hp: 90, typeJa: '雷', stageJa: '1進化', nationalDexNumber: 101, weaknessText: '闘', retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [], attacks: [{ name: 'じばく', damage: '90', effect: 'このポケモンにも90ダメージ。', cost: { '無': 2 } }] },\n  { id: 'C1-046', nameJa: 'マッギョ', hp: 100, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 618, weaknessText: '闘', retreatCost: 2, retreatEnergyIcons: ['無', '無'], isEx: false, abilities: [], attacks: [{ name: 'ライトニングボール', damage: '80', effect: '', cost: { '雷': 2, '無': 1 } }] },\n  { id: 'C1-047', nameJa: 'ゼラオラ', hp: 90, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 807, weaknessText: '闘', retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [], attacks: [{ name: '10まんボルト', damage: '90', effect: 'このポケモンからエネルギーをすべてトラッシュ。', cost: { '雷': 2 } }] },\n  { id: 'C1-048', nameJa: 'パモ', hp: 40, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 921, weaknessText: '闘', retreatCost: 0, retreatEnergyIcons: [], isEx: false, abilities: [], attacks: [{ name: 'エレキック', damage: '20', effect: '', cost: { '雷': 1 } }] }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3720);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3716);\nassert.equal(report.summary.missingJapaneseDetails, 166);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 95.72);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nassert.deepEqual(report.duplicateNormalizedDetailIds, []);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-045 through C1-048 Japanese card-detail regressions passed.');\n";
fs.writeFileSync('tests/card-japanese-detail-c1-045-048-regression.js', focusedTest);

function bumpBaseline(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3716, 3720],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3712, 3716],
    ['missingJapaneseDetails', 170, 166]
  ];
  for (const [field, oldValue, newValue] of fields) {
    const expression = new RegExp('assert\\.equal\\((?:report\\.)?summary\\.' + field + ',\\s*' + oldValue + '\\);');
    const matches = content.match(new RegExp(expression.source, 'g')) || [];
    assert.equal(matches.length, 1, path + ' has one old ' + field + ' baseline');
    content = content.replace(expression, match => match.replace(String(oldValue), String(newValue)));
  }
  fs.writeFileSync(path, content);
}
const batchTests = fs.readdirSync('tests').filter(file => /^card-japanese-detail-(?:a3b-\d{3}-\d{3}|c1-\d{3}-\d{3})-regression\.js$/.test(file) && file !== 'card-japanese-detail-c1-045-048-regression.js');
assert.equal(batchTests.length, 26);
for (const file of batchTests) bumpBaseline('tests/' + file);
bumpBaseline('tests/card-japanese-detail-coverage-regression.js');

const queuePath = 'docs/card-data-gameplay-work-queue.md';
let queue = fs.readFileSync(queuePath, 'utf8');
function replaceOnce(beforeText, afterText) {
  const index = queue.indexOf(beforeText);
  assert.ok(index >= 0, 'work queue baseline text exists: ' + beforeText);
  assert.equal(queue.indexOf(beforeText, index + beforeText.length), -1, 'work queue baseline occurs once');
  queue = queue.slice(0, index) + afterText + queue.slice(index + beforeText.length);
}
replaceOnce('- Embedded Japanese details: **3,716 records**', '- Embedded Japanese details: **3,720 records**');
replaceOnce('- Catalog prints matched to details: **3,712**', '- Catalog prints matched to details: **3,716**');
replaceOnce('- Missing embedded Japanese detail: **170 prints** (**95.62%** coverage)', '- Missing embedded Japanese detail: **166 prints** (**95.72%** coverage)');
replaceOnce('The exact 170 missing print IDs', 'The exact 166 missing print IDs');
queue += '\n\n## Japanese detail batch completed — C1 cards 045–048 (2026-11-30)\n\n' +
  '- Added four individually verified Japanese card records from Dual Fusion: C1-045 マルマイン, C1-046 マッギョ, C1-047 ゼラオラ, and C1-048 パモ.\n' +
  '- Checked individual Japanese card pages and card images for names, HP, Lightning type, evolution stage, National Pokédex numbers, Fighting Weakness (+20), Retreat Costs, attack names, damage, printed effects, and exact Energy symbols.\n' +
  '- Preserved マルマイン’s じばく self-damage of 90 with two Colorless Energy; マッギョ’s 80-damage ライトニングボール with Lightning ×2 plus Colorless ×1 and Retreat Cost 2; ゼラオラ’s 90-damage 10まんボルト and discard-all-Energy effect; and パモ’s 20-damage single-Lightning エレキック with no Retreat cost.\n' +
  '- Added a focused field-level regression for all four records, advanced all 26 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.\n' +
  '- Updated audit: 3,716 → 3,720 embedded records; 3,712 → 3,716 catalogue prints matched; 170 → 166 missing; coverage 95.62% → 95.72%.\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-045 through /C1-048 and Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; card images and icons on those pages; National Pokédex cross-checks https://www.serebii.net/pokemon/electrode/, https://www.serebii.net/pokemon/stunfisk/, https://www.serebii.net/pokemon/zeraora/, and https://www.serebii.net/pokemon/pawmi/. These are community/reference sources, not official Pokémon publications.\n';
fs.writeFileSync(queuePath, queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3720);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3716);
assert.equal(after.summary.missingJapaneseDetails, 166);
assert.equal(after.summary.embeddedDetailCoveragePercent, 95.72);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-045–048: ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
