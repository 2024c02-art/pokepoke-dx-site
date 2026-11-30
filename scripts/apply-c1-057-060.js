'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('./audit-japanese-card-detail-coverage');

const indexPath = 'index.html';
let html = fs.readFileSync(indexPath, 'utf8');
const before = audit(html);
assert.equal(before.summary.embeddedJapaneseDetailRecords, 3728);
assert.equal(before.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3724);
assert.equal(before.summary.missingJapaneseDetails, 158);
assert.equal(before.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.id), ['C1-057', 'C1-058', 'C1-059', 'C1-060']);
assert.deepEqual(before.missingJapaneseDetails.slice(0, 4).map(card => card.catalogNames[0]), ['ミュウex', 'マリル', 'マリルリ', 'エーフィ']);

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
    id: 'C1-057', set: 'C1', number: 57, nameJa: 'ミュウex', hp: 130,
    typeJa: '超', stageJa: 'たね', nationalDexNumber: 151,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [
      {
        name: 'ひみつのみちびき', damage: null,
        effect: 'コインを3回投げ、オモテの数ぶんの超エネルギーを自分のエネルギーゾーンから出し、ベンチの超ポケモンに好きなようにつける。',
        cost: { '超': 1 }
      },
      {
        name: 'サイコバーン', damage: '60', effect: '',
        cost: { '超': 1, '無': 1 }
      }
    ],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-057',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-058', set: 'C1', number: 58, nameJa: 'マリル', hp: 60,
    typeJa: '超', stageJa: 'たね', nationalDexNumber: 183,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ころがる', damage: '20', effect: '', cost: { '超': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-058',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-059', set: 'C1', number: 59, nameJa: 'マリルリ', hp: 120,
    typeJa: '超', stageJa: '1進化', nationalDexNumber: 184,
    weaknessText: '鋼', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{
      name: 'ラビットジャンプ', damage: '60x',
      effect: 'コインを2回投げ、オモテの数×60ダメージ。',
      cost: { '超': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-059',
    source: sourceLabel, secondarySourceUrl
  },
  {
    id: 'C1-060', set: 'C1', number: 60, nameJa: 'エーフィ', hp: 90,
    typeJa: '超', stageJa: '1進化', nationalDexNumber: 196,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ブレインウェーブ', damage: '10+',
      effect: 'このポケモンの超エネルギーの数×20ダメージ追加。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/C1-060',
    source: sourceLabel, secondarySourceUrl
  }
];
for (const card of cards) {
  assert.ok(!Object.prototype.hasOwnProperty.call(details, card.id), card.id + ' must not already exist');
  details[card.id] = card;
}
const lastKey = '"C1-056": {';
const lastKeyPosition = html.indexOf(lastKey, objectStart);
assert.ok(lastKeyPosition >= 0);
const lastObjectStart = html.indexOf('{', lastKeyPosition);
const lastEntryEnd = findObjectEnd(html, lastObjectStart);
assert.ok(lastEntryEnd > lastObjectStart);
assert.equal(html.slice(lastEntryEnd + 1, objectEnd).trim(), '', 'C1-056 is currently the final detail record');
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

const focusedTest = "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst expected = [\n  {\n    id: 'C1-057', nameJa: 'ミュウex', hp: 130, typeJa: '超', stageJa: 'たね',\n    nationalDexNumber: 151, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: true, abilities: [],\n    attacks: [\n      {\n        name: 'ひみつのみちびき', damage: null,\n        effect: 'コインを3回投げ、オモテの数ぶんの超エネルギーを自分のエネルギーゾーンから出し、ベンチの超ポケモンに好きなようにつける。',\n        cost: { '超': 1 }\n      },\n      {\n        name: 'サイコバーン', damage: '60', effect: '',\n        cost: { '超': 1, '無': 1 }\n      }\n    ]\n  },\n  {\n    id: 'C1-058', nameJa: 'マリル', hp: 60, typeJa: '超', stageJa: 'たね',\n    nationalDexNumber: 183, weaknessText: '鋼', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{ name: 'ころがる', damage: '20', effect: '', cost: { '超': 1 } }]\n  },\n  {\n    id: 'C1-059', nameJa: 'マリルリ', hp: 120, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 184, weaknessText: '鋼', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'ラビットジャンプ', damage: '60x',\n      effect: 'コインを2回投げ、オモテの数×60ダメージ。',\n      cost: { '超': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'C1-060', nameJa: 'エーフィ', hp: 90, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 196, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, abilities: [],\n    attacks: [{\n      name: 'ブレインウェーブ', damage: '10+',\n      effect: 'このポケモンの超エネルギーの数×20ダメージ追加。',\n      cost: { '無': 1 }\n    }]\n  }\n];\n\nconst sourceLabel = 'pokemontcgpocket.app (community database; not official)';\nconst secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';\nfor (const item of expected) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' Japanese card detail exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'C1');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  for (const [field, value] of Object.entries(item)) {\n    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);\n  }\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.cardEffectText, '');\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);\n  assert.equal(card.source, sourceLabel);\n  assert.equal(card.secondarySourceUrl, secondarySourceUrl);\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3732);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3728);\nassert.equal(report.summary.missingJapaneseDetails, 154);\nassert.equal(report.summary.embeddedDetailCoveragePercent, 96.03);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nassert.deepEqual(report.duplicateNormalizedDetailIds, []);\nfor (const item of expected) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('C1-057 through C1-060 Japanese card-detail regressions passed.');";
fs.writeFileSync('tests/card-japanese-detail-c1-057-060-regression.js', focusedTest);

function bumpBaseline(path) {
  let content = fs.readFileSync(path, 'utf8');
  const fields = [
    ['embeddedJapaneseDetailRecords', 3728, 3732],
    ['catalogPrintsWithEmbeddedJapaneseDetails', 3724, 3728],
    ['missingJapaneseDetails', 158, 154]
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
  file !== 'card-japanese-detail-c1-057-060-regression.js'
);
assert.equal(batchTests.length, 29);
for (const file of batchTests) bumpBaseline('tests/' + file);
bumpBaseline('tests/card-japanese-detail-coverage-regression.js');

for (const path of [
  'tests/card-japanese-detail-c1-045-048-regression.js',
  'tests/card-japanese-detail-c1-049-052-regression.js',
  'tests/card-japanese-detail-c1-053-056-regression.js'
]) {
  let content = fs.readFileSync(path, 'utf8');
  const oldAssertion = 'assert.equal(report.summary.embeddedDetailCoveragePercent, 95.93);';
  assert.equal(content.split(oldAssertion).length - 1, 1, path + ' previous coverage baseline occurs once');
  content = content.replace(oldAssertion, 'assert.equal(report.summary.embeddedDetailCoveragePercent, 96.03);');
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
replaceOnce('- Embedded Japanese details: **3,728 records**', '- Embedded Japanese details: **3,732 records**');
replaceOnce('- Catalog prints matched to details: **3,724**', '- Catalog prints matched to details: **3,728**');
replaceOnce('- Missing embedded Japanese detail: **158 prints** (**95.93%** coverage)', '- Missing embedded Japanese detail: **154 prints** (**96.03%** coverage)');
replaceOnce('The exact 158 missing print IDs', 'The exact 154 missing print IDs');
queue += '\n\n## Japanese detail batch completed — C1 cards 057–060 (2026-11-30)\n\n' +
  '- Added four individually verified Japanese print-level records from Dual Fusion: C1-057 ミュウex, C1-058 マリル, C1-059 マリルリ, and C1-060 エーフィ.\n' +
  '- Checked each Japanese card page and its card image for print identity, HP, type, evolution stage, National Pokédex number, Weakness, Retreat Cost, attack names, damage, Energy costs, and printed effects.\n' +
  '- Preserved ミュウex’s two attacks, including ひみつのみちびき (three coin flips to distribute Psychic Energy from the Energy Zone to Benched Psychic Pokémon); マリルリ’s two-coin 60× damage; and エーフィ’s 10+ damage scaling by its Psychic Energy count.\n' +
  '- Added field-level regressions for all four records, advanced all 29 prior A3b/C1 batch tests plus the global coverage regression, and ran the complete regression suite and Japanese-detail coverage audit.\n' +
  '- Updated audit: 3,728 → 3,732 embedded records; 3,724 → 3,728 catalogue prints matched; 158 → 154 missing; coverage 95.93% → 96.03%.\n' +
  '- Sources: individual Japanese card pages https://www.pokemontcgpocket.app/ja/card/C1-057 through /C1-060 and the Dual Fusion set index https://www.pokemontcgpocket.app/ja/set/dual-fusion. The site is a community-maintained reference, not an official Pokémon publication.\n';
fs.writeFileSync(queuePath, queue);

const after = audit(html);
assert.equal(after.summary.embeddedJapaneseDetailRecords, 3732);
assert.equal(after.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3728);
assert.equal(after.summary.missingJapaneseDetails, 154);
assert.equal(after.summary.embeddedDetailCoveragePercent, 96.03);
assert.equal(after.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(after.duplicateNormalizedDetailIds, []);
assert.ok(cards.every(card => !after.missingJapaneseDetails.some(record => record.id === card.id)));
console.log('Prepared C1-057–060: ' + before.summary.embeddedJapaneseDetailRecords + '/' + before.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + before.summary.missingJapaneseDetails + ' -> ' + after.summary.embeddedJapaneseDetailRecords + '/' + after.summary.catalogPrintsWithEmbeddedJapaneseDetails + '/' + after.summary.missingJapaneseDetails);
