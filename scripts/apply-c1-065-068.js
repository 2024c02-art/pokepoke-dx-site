'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const indexPath = 'index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3736);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3732);
assert.equal(before.summary.missingJapaneseDetails, 150);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.id), ['C1-065', 'C1-066', 'C1-067', 'C1-068']);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.catalogNames[0]), ['コスモウム', 'ルナアーラ', 'ディグダ', 'ダグトリオ']);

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
    id: 'C1-065', set: 'C1', number: 65, nameJa: 'コスモウム', hp: 100,
    typeJa: '超', stageJa: '1進化', nationalDexNumber: 790,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{ name: 'ぶつかる', damage: '30', effect: '', cost: { '無': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-065',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-066', set: 'C1', number: 66, nameJa: 'ルナアーラ', hp: 150,
    typeJa: '超', stageJa: '2進化', nationalDexNumber: 792,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'がちりんのつばさ', damage: '110',
      effect: 'このポケモンからエネルギーをすべて、ベンチポケモンに好きなようにつけ替える。',
      cost: { '超': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-066',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-067', set: 'C1', number: 67, nameJa: 'ディグダ', hp: 50,
    typeJa: '闘', stageJa: 'たね', nationalDexNumber: 50,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'あなをほる', damage: '10',
      effect: 'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',
      cost: { '闘': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-067',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-068', set: 'C1', number: 68, nameJa: 'ダグトリオ', hp: 90,
    typeJa: '闘', stageJa: '1進化', nationalDexNumber: 51,
    weaknessText: '草', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'トリプルスマッシュ', damage: '30x',
      effect: 'コインを3回投げ、オモテの数×30ダメージ。',
      cost: { '闘': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-068',
    source: sourceLabel, secondarySourceUrl
  }
];
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id), card.id + ' must not already exist');
  details[card.id] = card;
}
const lastKey = '"C1-064": {';
const lastKeyPosition = html.indexOf(lastKey, objectStart);
assert.ok(lastKeyPosition >= 0);
const lastObjectStart = html.indexOf('{', lastKeyPosition);
const lastEntryEnd = findObjectEnd(html, lastObjectStart);
assert.ok(lastEntryEnd > lastObjectStart);
assert.equal(html.slice(lastEntryEnd + 1, objectEnd).trim(), '', 'C1-064 is currently the final detail record');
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

const focusedTest = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-065', nameJa: 'コスモウム', hp: 100, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 790, weaknessText: '悪', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ぶつかる', damage: '30', effect: '', cost: { '無': 2 } }]\n  },\n  {\n    id: 'C1-066', nameJa: 'ルナアーラ', hp: 150, typeJa: '超', stageJa: '2進化',\n    nationalDexNumber: 792, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'がちりんのつばさ', damage: '110',\n      effect: 'このポケモンからエネルギーをすべて、ベンチポケモンに好きなようにつけ替える。',\n      cost: { '超': 2 }\n    }]\n  },\n  {\n    id: 'C1-067', nameJa: 'ディグダ', hp: 50, typeJa: '闘', stageJa: 'たね',\n    nationalDexNumber: 50, weaknessText: '草', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'あなをほる', damage: '10',\n      effect: 'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',\n      cost: { '闘': 1 }\n    }]\n  },\n  {\n    id: 'C1-068', nameJa: 'ダグトリオ', hp: 90, typeJa: '闘', stageJa: '1進化',\n    nationalDexNumber: 51, weaknessText: '草', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'トリプルスマッシュ', damage: '30x',\n      effect: 'コインを3回投げ、オモテの数×30ダメージ。',\n      cost: { '闘': 1 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3740);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3736);\nassert.equal(report.summary.missingJapaneseDetails, 146);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 96.24);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nassert.deepEqual(report.duplicateNormalizedDetailIds, []);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-065 through C1-068 Japanese card-detail regressions passed.');";
fs.writeFileSync('tests/card-japanese-detail-c1-065-068-regression.js', focusedTest);

function bumpBaseline(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3736, 3740],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3732, 3736],
    ['missingJapaneseDetails', 150, 146]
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
  file !== 'card-japanese-detail-c1-065-068-regression.js'
);
assert.equal(batchTests.length, 31);
for (const file of batchTests) bumpBaseline('tests/' + file);
bumpBaseline('tests/card-japanese-detail-coverage-regression.js');

for (const path of [
  'tests/card-japanese-detail-c1-045-048-regression.js',
  'tests/card-japanese-detail-c1-049-052-regression.js',
  'tests/card-japanese-detail-c1-053-056-regression.js',
  'tests/card-japanese-detail-c1-057-060-regression.js',
  'tests/card-japanese-detail-c1-061-064-regression.js'
]) {
  let content = fs.readFileSync(path, 'utf8');
  const oldAssertion = 'assert.equal(report.summary.embeddedDetailCoveragePercent, 96.14);';
  assert.equal(content.split(oldAssertion).length - 1, 1, path + ' previous coverage baseline occurs once');
  content = content.replace(oldAssertion, 'assert.equal(report.summary.embeddedDetailCoveragePercent, 96.24);');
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
replaceOnce('- Embedded Japanese details: **3,736 records**', '- Embedded Japanese details: **3,740 records**');
replaceOnce('- Catalog prints matched to details: **3,732**', '- Catalog prints matched to details: **3,736**');
replaceOnce('- Missing embedded Japanese detail: **150 prints** (**96.14%** coverage)', '- Missing embedded Japanese detail: **146 prints** (**96.24%** coverage)');
replaceOnce('The exact 150 missing print IDs', 'The exact 146 missing print IDs');
queue += '\n\n## Japanese detail batch completed — C1 cards 065–068 (2026-11-30)\n\n' +
  '- Added four individually verified Japanese print-level records from Dual Fusion: C1-065 コスモウム, C1-066 ルナアーラ, C1-067 ディグダ, and C1-068 ダグトリオ.\n' +
  '- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack name, damage, Energy cost, and printed effect text; cross-checked card type, weakness, and costs against independent card references.\n' +
  '- Preserved ルナアーラ’s 110-damage energy redistribution attack, ディグダ’s coin-based next-turn protection, and ダグトリオ’s three-coin 30× attack. Recorded コスモウム’s two-Colorless attack cost and three-Colorless Retreat Cost.\n' +
  '- Added field-level regressions for all four records, advanced all 31 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.\n' +
  '- Updated audit: 3,736 → 3,740 embedded records; 3,732 → 3,736 catalogue prints matched; 150 → 146 missing; coverage 96.14% → 96.24%.\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-065 through /C1-068; PokéWaypoint Dual Fusion set index https://tcgpockettrades.com/ja/previews/dual-fusion-card-list/; independent card references for Cosmoem, Lunala, and Diglett. These are community-maintained references, not official Pokémon publications.\n';
fs.writeFileSync(queuePath, queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3740);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3736);
assert.equal(after.summary.missingJapaneseDetails, 146);
assert.equal(after.summary.embeddedDetailCoveragePercent, 96.24);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-065–068: ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
