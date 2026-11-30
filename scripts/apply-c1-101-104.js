'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const indexPath = 'index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3772);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3768);
assert.equal(before.summary.missingJapaneseDetails, 114);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.id), ['C1-101', 'C1-102', 'C1-103', 'C1-104']);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.catalogNames[0]), ['ギラティナex', 'ポッポ', 'ピジョン', 'ピジョット']);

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
    id: 'C1-101', set: 'C1', number: 101, nameJa: 'ギラティナex', hp: 150,
    typeJa: 'ドラゴン', stageJa: 'たね', nationalDexNumber: 487,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [
      { name: 'きりさく', damage: '50', effect: '', cost: { '無': 2 } },
      {
        name: 'ドラゴンインパクト', damage: '140',
        effect: 'このポケモンからエネルギーをランダムに2個トラッシュ。',
        cost: { '草': 1, '超': 1, '無': 1 }
      }
    ],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-101',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-102', set: 'C1', number: 102, nameJa: 'ポッポ', hp: 60,
    typeJa: '無色', stageJa: 'たね', nationalDexNumber: 16,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ともだちをさがす', damage: null,
      effect: '自分の山札から無色ポケモンをランダムに1枚、手札に加える。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-102',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-103', set: 'C1', number: 103, nameJa: 'ピジョン', hp: 70,
    typeJa: '無色', stageJa: '1進化', nationalDexNumber: 17,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'カッターウインド', damage: '40', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-103',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-104', set: 'C1', number: 104, nameJa: 'ピジョット', hp: 130,
    typeJa: '無色', stageJa: '2進化', nationalDexNumber: 18,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'クリーンヒット', damage: '40+',
      effect: '相手のバトルポケモンが進化ポケモンなら、80ダメージ追加。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-104',
    source: sourceLabel, secondarySourceUrl
  }
];
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id), card.id + ' must not already exist');
  details[card.id] = card;
}
const lastKey = '"C1-100": {';
const lastKeyPosition = html.indexOf(lastKey, objectStart);
assert.ok(lastKeyPosition >= 0);
const lastObjectStart = html.indexOf('{', lastKeyPosition);
const lastEntryEnd = findObjectEnd(html, lastObjectStart);
assert.ok(lastEntryEnd > lastObjectStart);
assert.equal(html.slice(lastEntryEnd + 1, objectEnd).trim(), '', 'C1-100 is currently the final detail record');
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

const focusedTest = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-101', nameJa: 'ギラティナex', hp: 150, typeJa: 'ドラゴン', stageJa: 'たね',\n    nationalDexNumber: 487, weaknessText: null, weaknessValue: null,\n    retreatCost: 2, retreatEnergyIcons: ['無', '無'], isEx: true, abilities: [],\n    attacks: [\n      { name: 'きりさく', damage: '50', effect: '', cost: { '無': 2 } },\n      {\n        name: 'ドラゴンインパクト', damage: '140',\n        effect: 'このポケモンからエネルギーをランダムに2個トラッシュ。',\n        cost: { '草': 1, '超': 1, '無': 1 }\n      }\n    ]\n  },\n  {\n    id: 'C1-102', nameJa: 'ポッポ', hp: 60, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 16, weaknessText: '雷', weaknessValue: '+20',\n    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'ともだちをさがす', damage: null,\n      effect: '自分の山札から無色ポケモンをランダムに1枚、手札に加える。',\n      cost: { '無': 1 }\n    }]\n  },\n  {\n    id: 'C1-103', nameJa: 'ピジョン', hp: 70, typeJa: '無色', stageJa: '1進化',\n    nationalDexNumber: 17, weaknessText: '雷', weaknessValue: '+20',\n    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'カッターウインド', damage: '40', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'C1-104', nameJa: 'ピジョット', hp: 130, typeJa: '無色', stageJa: '2進化',\n    nationalDexNumber: 18, weaknessText: '雷', weaknessValue: '+20',\n    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'クリーンヒット', damage: '40+',\n      effect: '相手のバトルポケモンが進化ポケモンなら、80ダメージ追加。',\n      cost: { '無': 1 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3776);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3772);\nassert.equal(report.summary.missingJapaneseDetails, 110);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 97.17);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nassert.deepEqual(report.duplicateNormalizedDetailIds, []);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-101 through C1-104 Japanese card-detail regressions passed.');";
fs.writeFileSync('tests/card-japanese-detail-c1-101-104-regression.js', focusedTest);

function bumpBaseline(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3772, 3776],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3768, 3772],
    ['missingJapaneseDetails', 114, 110]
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
  file !== 'card-japanese-detail-c1-101-104-regression.js'
);
assert.equal(batchTests.length, 40);
for (const file of batchTests) bumpBaseline('tests/' + file);
bumpBaseline('tests/card-japanese-detail-coverage-regression.js');

const previousC1Tests = fs.readdirSync('tests').filter(file =>
  /^card-japanese-detail-c1-\d{3}-\d{3}-regression\.js$/.test(file)
);
for (const file of previousC1Tests) {
  const path = 'tests/' + file;
  let content = fs.readFileSync(path, 'utf8');
  const oldAssertion = 'assert.equal(report.summary.embeddedDetailCoveragePercent, 97.06);';
  if (content.includes(oldAssertion)) {
    assert.equal(content.split(oldAssertion).length - 1, 1, path + ' previous coverage baseline occurs once');
    content = content.replace(oldAssertion, 'assert.equal(report.summary.embeddedDetailCoveragePercent, 97.17);');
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
replaceOnce('- Embedded Japanese details: **3,772 records**', '- Embedded Japanese details: **3,776 records**');
replaceOnce('- Catalog prints matched to details: **3,768**', '- Catalog prints matched to details: **3,772**');
replaceOnce('- Missing embedded Japanese detail: **114 prints** (**97.06%** coverage)', '- Missing embedded Japanese detail: **110 prints** (**97.17%** coverage)');
replaceOnce('The exact 114 missing print IDs', 'The exact 110 missing print IDs');
queue += '\n\n## Japanese detail batch completed — C1 cards 101–104 (2026-11-30)\n\n' +
  '- Added four individually verified Japanese print-level records from Dual Fusion: C1-101 ギラティナex, C1-102 ポッポ, C1-103 ピジョン, and C1-104 ピジョット.\n' +
  '- Checked each Japanese card page and card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness (including Giratina ex’s no-Weakness state), Retreat Cost, attack names, damage, Energy costs, and printed effects; cross-checked with Pocket-DB, Limitless, Bulbapedia, and PokéWaypoint.\n' +
  '- Preserved ギラティナex’s Dragon Impact (140 damage, discard 2 random Energy), ポッポ’s random Colorless Pokémon search, and ピジョット’s +80 damage condition against an Evolution Pokémon. Recorded Lightning Weakness for the three Colorless Pidgey-family prints and no Weakness for Giratina ex.\n' +
  '- Added field-level regressions for all four records, advanced all 40 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.\n' +
  '- Updated audit: 3,772 → 3,776 embedded records; 3,768 → 3,772 catalogue prints matched; 114 → 110 missing; coverage 97.06% → 97.17%.\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-101 through /C1-104; Pocket-DB card pages https://pocketdb.net/en/cards/10/PK_10_022780_00, /PK_10_022790_00, /PK_10_022800_00, /PK_10_022810_00; Limitless/PokéWaypoint and Bulbapedia. These are community-maintained references, not official Pokémon publications.\n';
fs.writeFileSync(queuePath, queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3776);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3772);
assert.equal(after.summary.missingJapaneseDetails, 110);
assert.equal(after.summary.embeddedDetailCoveragePercent, 97.17);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-101–104: ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
