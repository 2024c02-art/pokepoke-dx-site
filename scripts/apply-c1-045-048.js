'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const htmlPath = 'index.html';
let html = fs.readFileSync(htmlPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3716, 'fresh main baseline details');
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3712, 'fresh main baseline matched');
assert.equal(before.summary.missingJapaneseDetails, 170, 'fresh main baseline missing');
assert.equal(before.summary.duplicateNormalizedDetailIds, 0, 'baseline normalized IDs unique');
const next = before.missingJapaneseDetails.slice(0, 4);
assert.deepEqual(next.map(card => card.id), ['C1-045', 'C1-046', 'C1-047', 'C1-048']);
assert.deepEqual(next.map(card => card.catalogNames[0]), ['マルマイン', 'マッギョ', 'ゼラオラ', 'パモ']);

const detailStart = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const detailEnd = html.indexOf(';\n    const japaneseCardDetail', detailStart);
const jsonStart = html.indexOf('{', detailStart);
assert.ok(detailStart >= 0 && jsonStart >= 0 && detailEnd > jsonStart, 'detail JSON block exists');
const details = JSON.parse(html.slice(jsonStart, detailEnd));
for (const id of ['C1-045', 'C1-046', 'C1-047', 'C1-048']) {
  assert.ok(!Object.keys(details).some(existing => existing.toUpperCase() === id), id + ' must not already be registered');
}

const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
const secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';
const cards = [
  {
    id: 'C1-045', set: 'C1', number: 45, nameJa: 'マルマイン', hp: 90, typeJa: '雷',
    stageJa: '1進化', nationalDexNumber: 101, weaknessText: '闘', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'じばく', damage: '90', effect: 'このポケモンにも90ダメージ。', cost: { '無': 2 } }],
    trainerTypeJa: null, cardEffectAvailable: false, cardEffectText: '', detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-045', source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-046', set: 'C1', number: 46, nameJa: 'マッギョ', hp: 100, typeJa: '雷',
    stageJa: 'たね', nationalDexNumber: 618, weaknessText: '闘', weaknessValue: '+20',
    retreatCost: 2, retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'ライトニングボール', damage: '80', effect: '', cost: { '雷': 2, '無': 1 } }],
    trainerTypeJa: null, cardEffectAvailable: false, cardEffectText: '', detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-046', source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-047', set: 'C1', number: 47, nameJa: 'ゼラオラ', hp: 90, typeJa: '雷',
    stageJa: 'たね', nationalDexNumber: 807, weaknessText: '闘', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: '10まんボルト', damage: '90', effect: 'このポケモンからエネルギーをすべてトラッシュ。', cost: { '雷': 2 } }],
    trainerTypeJa: null, cardEffectAvailable: false, cardEffectText: '', detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-047', source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-048', set: 'C1', number: 48, nameJa: 'パモ', hp: 40, typeJa: '雷',
    stageJa: 'たね', nationalDexNumber: 921, weaknessText: '闘', weaknessValue: '+20',
    retreatCost: 0, retreatEnergyIcons: [], isEx: false,
    abilities: [],
    attacks: [{ name: 'エレキック', damage: '20', effect: '', cost: { '雷': 1 } }],
    trainerTypeJa: null, cardEffectAvailable: false, cardEffectText: '', detailAvailable: true, identityVerified: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-048', source: sourceLabel, secondarySourceUrl
  }
];
for (const card of cards) details[card.id] = card;
html = html.slice(0, jsonStart) + JSON.stringify(details, null, 2) + html.slice(detailEnd);
fs.writeFileSync(htmlPath, html);

function updateAuditExpectations(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3716, 3720],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3712, 3716],
    ['missingJapaneseDetails', 170, 166]
  ];
  for (const [field, oldValue, newValue] of fields) {
    const expression = new RegExp('assert\\.equal\\((?:report\\.)?summary\\.' + field + ',\\s*' + oldValue + '\\);');
    assert.ok(expression.test(content), path + ' must have previous baseline ' + field + '=' + oldValue);
    content = content.replace(expression, match => match.replace(String(oldValue), String(newValue)));
  }
  fs.writeFileSync(path, content);
}
const batchTestPattern = /^card-japanese-detail-(?:a3b-\d{3}-\d{3}|c1-\d{3}-\d{3})-regression\.js$/;
const batchTests = fs.readdirSync('tests').filter(file => batchTestPattern.test(file));
assert.equal(batchTests.length, 26, 'all 26 existing Japanese detail batch regressions should be present');
for (const file of batchTests) updateAuditExpectations('tests/' + file);
updateAuditExpectations('tests/card-japanese-detail-coverage-regression.js');

const testContent = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-045', nameJa: 'マルマイン', hp: 90, typeJa: '雷', stageJa: '1進化',\n    nationalDexNumber: 101, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'じばく', damage: '90', effect: 'このポケモンにも90ダメージ。', cost: { '無': 2 } }]\n  },\n  {\n    id: 'C1-046', nameJa: 'マッギョ', hp: 100, typeJa: '雷', stageJa: 'たね',\n    nationalDexNumber: 618, weaknessText: '闘', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'ライトニングボール', damage: '80', effect: '', cost: { '雷': 2, '無': 1 } }]\n  },\n  {\n    id: 'C1-047', nameJa: 'ゼラオラ', hp: 90, typeJa: '雷', stageJa: 'たね',\n    nationalDexNumber: 807, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: '10まんボルト', damage: '90', effect: 'このポケモンからエネルギーをすべてトラッシュ。', cost: { '雷': 2 } }]\n  },\n  {\n    id: 'C1-048', nameJa: 'パモ', hp: 40, typeJa: '雷', stageJa: 'たね',\n    nationalDexNumber: 921, weaknessText: '闘', retreatCost: 0,\n    retreatEnergyIcons: [], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'エレキック', damage: '20', effect: '', cost: { '雷': 1 } }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3720);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3716);\nassert.equal(report.summary.missingJapaneseDetails, 166);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 95.72);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-045 through C1-048 Japanese card-detail regressions passed.');\n";
fs.writeFileSync('tests/card-japanese-detail-c1-045-048-regression.js', testContent);

let queue = fs.readFileSync('docs/card-data-gameplay-work-queue.md', 'utf8');
queue = queue.replace('- Embedded Japanese details: **3,716 records**', '- Embedded Japanese details: **3,720 records**');
queue = queue.replace('- Catalog prints matched to details: **3,712**', '- Catalog prints matched to details: **3,716**');
queue = queue.replace('- Missing embedded Japanese detail: **170 prints** (**95.62%** coverage)', '- Missing embedded Japanese detail: **166 prints** (**95.72%** coverage)');
queue = queue.replace('The exact 170 missing print IDs are produced', 'The exact 166 missing print IDs are produced');
assert.ok(queue.includes('**3,720 records**') && queue.includes('**3,716**') && queue.includes('**166 prints**'), 'queue baseline updated');
queue += "\n\n## Japanese detail batch completed — C1 cards 045–048 (2026-11-30)\n\n- Added four individually verified Japanese card records from Dual Fusion: C1-045 マルマイン, C1-046 マッギョ, C1-047 ゼラオラ, and C1-048 パモ.\n- Checked each individual Japanese card page and card image / Energy / Weakness / Retreat symbols for names, HP, Lightning type, evolution stage, National Pokédex numbers, Fighting Weakness (+20), Retreat Costs, attacks, damage, effects, and Energy costs. All four are Basic or Stage 1, non-ex cards, and have no Abilities.\n- Preserved マルマイン’s self-damage (90) with its two-Colorless cost; マッギョ’s 80 damage with Lightning ×2 plus Colorless ×1; ゼラオラ’s 90 damage and discard-all-Energy effect with Lightning ×2; and パモ’s 20-damage single-Lightning attack and free Retreat.\n- Added field-level regressions for all four records, advanced all 26 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and coverage audit.\n- Updated audit: 3,716 → 3,720 embedded records; 3,712 → 3,716 catalogue prints matched; 170 → 166 missing; coverage 95.62% → 95.72%.\n- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-045 through /C1-048 and the Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion; card images and icons on the individual pages; National Pokédex cross-checks https://www.serebii.net/pokemon/electrode/, https://www.serebii.net/pokemon/stunfisk/, https://www.serebii.net/pokemon/zeraora/, and https://www.serebii.net/pokemon/pawmi/. These are community/reference sources, not official Pokémon publications.\n";
fs.writeFileSync('docs/card-data-gameplay-work-queue.md', queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3720);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3716);
assert.equal(after.summary.missingJapaneseDetails, 166);
assert.equal(after.summary.embeddedDetailCoveragePercent, 95.72);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-045–048; audit ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
