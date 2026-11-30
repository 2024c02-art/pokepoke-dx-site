'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const queuePath = path.join(root, 'docs/card-data-gameplay-work-queue.md');

function findJsonObject(source, marker) {
  const markerStart = source.indexOf(marker);
  assert.ok(markerStart >= 0, marker + ' exists');
  const objectStart = source.indexOf('{', markerStart);
  assert.ok(objectStart >= 0, marker + ' JSON starts');
  let depth = 0, quote = '', escaped = false, objectEnd = -1;
  for (let i = objectStart; i < source.length; i++) {
    const ch = source[i];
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
  assert.ok(objectEnd > objectStart, marker + ' JSON closes');
  return { objectStart, objectEnd };
}

function replaceOnce(source, before, after, label) {
  assert.ok(source.includes(before), label + ' baseline text exists');
  assert.equal(source.indexOf(before), source.lastIndexOf(before), label + ' baseline text is unique');
  return source.replace(before, after);
}

let html = fs.readFileSync(htmlPath, 'utf8');
const detailRange = findJsonObject(html, 'const JAPANESE_CARD_DETAILS = ');
const details = JSON.parse(html.slice(detailRange.objectStart, detailRange.objectEnd + 1));
const wikiUrl = 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D';
const sourceLabel = 'pokemontcgpocket.app (community database; not official)';

const cards = [
  {
    id: 'A3B-093', set: 'A3B', number: 93, nameJa: 'カイロス',
    hp: 90, typeJa: '草', stageJa: 'たね', nationalDexNumber: 127,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'ギロチンラッシュ', damage: '50+',
      effect: 'ウラが出るまでコインを投げ、オモテの数×40ダメージ追加。',
      cost: { '草': 1, '無': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-093',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-094', set: 'A3B', number: 94, nameJa: 'ラプラス',
    hp: 100, typeJa: '水', stageJa: 'たね', nationalDexNumber: 131,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'ハイドロポンプ', damage: '20+',
      effect: '追加で水エネルギーが3個ついているなら、70ダメージ追加。',
      cost: { '水': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-094',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-095', set: 'A3B', number: 95, nameJa: 'ビリリダマ',
    hp: 60, typeJa: '雷', stageJa: 'たね', nationalDexNumber: 100,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ばくはつ', damage: '30',
      effect: 'このポケモンにも10ダメージ。',
      cost: { '雷': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-095',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-096', set: 'A3B', number: 96, nameJa: 'マルマイン',
    hp: 80, typeJa: '雷', stageJa: '1進化', nationalDexNumber: 101,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ボールアタック', damage: '50', effect: '', cost: { '雷': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-096',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-097', set: 'A3B', number: 97, nameJa: 'ラルトス',
    hp: 60, typeJa: '超', stageJa: 'たね', nationalDexNumber: 280,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'テレポート', damage: null,
      effect: 'このポケモンをベンチポケモンと入れ替える。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-097',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-098', set: 'A3B', number: 98, nameJa: 'キルリア',
    hp: 80, typeJa: '超', stageJa: '1進化', nationalDexNumber: 281,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ビンタ', damage: '20', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-098',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-099', set: 'A3B', number: 99, nameJa: 'サーナイト',
    hp: 110, typeJa: '超', stageJa: '2進化', nationalDexNumber: 282,
    weaknessText: '悪', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'],
    abilities: [{
      name: 'トランスシェイド',
      effect: '自分の番に1回使える。自分のエネルギーゾーンから超エネルギーを1個出し、バトル場の超ポケモンにつける。'
    }],
    attacks: [{ name: 'サイコショット', damage: '60', effect: '', cost: { '超': 2, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-099',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-100', set: 'A3B', number: 100, nameJa: 'アーボ',
    hp: 60, typeJa: '悪', stageJa: 'たね', nationalDexNumber: 23,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'かみつく', damage: '20', effect: '', cost: { '悪': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-100',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  }
];

for (const card of cards) {
  assert.equal(details[card.id], undefined, card.id + ' is currently missing');
  details[card.id] = card;
}
html = html.slice(0, detailRange.objectStart) +
  JSON.stringify(details, null, 4) +
  html.slice(detailRange.objectEnd + 1);
fs.writeFileSync(htmlPath, html);

const testsDir = path.join(root, 'tests');
const priorBatchTests = fs.readdirSync(testsDir)
  .filter(name => /^card-japanese-detail-a3b-\d{3}-\d{3}-regression\.js$/.test(name))
  .sort();
assert.ok(priorBatchTests.length >= 11, 'all previous A3b batch regression files are present');
const regressionTargets = [...priorBatchTests, 'card-japanese-detail-coverage-regression.js'];
const assertionSpecs = [
  ['embeddedJapaneseDetailRecords', 3657, 3665],
  ['catalogPrintsWithEmbeddedJapaneseDetails', 3653, 3661],
  ['missingJapaneseDetails', 229, 221]
];
for (const filename of regressionTargets) {
  const fullPath = path.join(testsDir, filename);
  let content = fs.readFileSync(fullPath, 'utf8');
  for (const [field, before, after] of assertionSpecs) {
    const summaryAssertion = 'assert.equal(summary.' + field + ', ' + before + ');';
    const reportAssertion = 'assert.equal(report.summary.' + field + ', ' + before + ');';
    const oldAssertion = content.includes(summaryAssertion) ? summaryAssertion : reportAssertion;
    assert.ok(content.includes(oldAssertion), filename + ' ' + field + ' baseline assertion exists');
    content = replaceOnce(
      content,
      oldAssertion,
      oldAssertion.replace(', ' + before + ');', ', ' + after + ');'),
      filename + ' ' + field
    );
  }
  fs.writeFileSync(fullPath, content);
}

fs.writeFileSync(path.join(testsDir, 'card-japanese-detail-a3b-093-100-regression.js'), "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst cases = [\n  {\n    id: 'A3B-093', nameJa: 'カイロス', hp: 90, typeJa: '草', stageJa: 'たね',\n    nationalDexNumber: 127, weaknessText: '炎', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ギロチンラッシュ', damage: '50+',\n      effect: 'ウラが出るまでコインを投げ、オモテの数×40ダメージ追加。',\n      cost: { '草': 1, '無': 2 }\n    }]\n  },\n  {\n    id: 'A3B-094', nameJa: 'ラプラス', hp: 100, typeJa: '水', stageJa: 'たね',\n    nationalDexNumber: 131, weaknessText: '雷', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ハイドロポンプ', damage: '20+',\n      effect: '追加で水エネルギーが3個ついているなら、70ダメージ追加。',\n      cost: { '水': 1 }\n    }]\n  },\n  {\n    id: 'A3B-095', nameJa: 'ビリリダマ', hp: 60, typeJa: '雷', stageJa: 'たね',\n    nationalDexNumber: 100, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'ばくはつ', damage: '30',\n      effect: 'このポケモンにも10ダメージ。',\n      cost: { '雷': 1 }\n    }]\n  },\n  {\n    id: 'A3B-096', nameJa: 'マルマイン', hp: 80, typeJa: '雷', stageJa: '1進化',\n    nationalDexNumber: 101, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'ボールアタック', damage: '50', effect: '', cost: { '雷': 1 } }]\n  },\n  {\n    id: 'A3B-097', nameJa: 'ラルトス', hp: 60, typeJa: '超', stageJa: 'たね',\n    nationalDexNumber: 280, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'テレポート', damage: null,\n      effect: 'このポケモンをベンチポケモンと入れ替える。',\n      cost: { '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-098', nameJa: 'キルリア', hp: 80, typeJa: '超', stageJa: '1進化',\n    nationalDexNumber: 281, weaknessText: '悪', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'ビンタ', damage: '20', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'A3B-099', nameJa: 'サーナイト', hp: 110, typeJa: '超', stageJa: '2進化',\n    nationalDexNumber: 282, weaknessText: '悪', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [{\n      name: 'トランスシェイド',\n      effect: '自分の番に1回使える。自分のエネルギーゾーンから超エネルギーを1個出し、バトル場の超ポケモンにつける。'\n    }],\n    attacks: [{ name: 'サイコショット', damage: '60', effect: '', cost: { '超': 2, '無': 1 } }]\n  },\n  {\n    id: 'A3B-100', nameJa: 'アーボ', hp: 60, typeJa: '悪', stageJa: 'たね',\n    nationalDexNumber: 23, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'かみつく', damage: '20', effect: '', cost: { '悪': 1 } }]\n  }\n];\n\nfor (const item of cases) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, item.typeJa);\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.deepEqual(card.abilities, item.abilities);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, item.isEx);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3665);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3661);\nassert.equal(report.summary.missingJapaneseDetails, 221);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of cases) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('A3b-093 through A3b-100 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,657 records**',
  '- Embedded Japanese details: **3,665 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,653**',
  '- Catalog prints matched to details: **3,661**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **229 prints** (**94.10%** coverage)',
  '- Missing embedded Japanese detail: **221 prints** (**94.31%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 229 missing print IDs are produced by the CI artifact ',
  'The exact 221 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 093–100 (2026-11-30)',
  '',
  '- Added eight individually verified Pokémon print-level records: A3b-093 カイロス, 094 ラプラス, 095 ビリリダマ, 096 マルマイン, 097 ラルトス, 098 キルリア, 099 サーナイト, and 100 アーボ.',
  '- Cross-checked Japanese names, HP, types, evolution stages, National Pokédex numbers, weaknesses, Retreat Costs, attacks, Energy costs, and card text against each individual Japanese card page and the A3b expansion table.',
  '- Preserved カイロス’s coin-until-tails damage scaling, ラプラス’s additional three-Water-Energy condition, ビリリダマ’s self-damage, ラルトス’s Bench switch, and サーナイト’s once-per-turn トランスシェイド Energy-zone attachment Ability.',
  '- Added focused field-level regressions for all eight records and advanced all previous A3b batch tests plus the global coverage regression to the updated audit baseline.',
  '- Updated audit: 3,657 → 3,665 embedded records; 3,653 → 3,661 catalogue prints matched; 229 → 221 missing; coverage 94.10% → 94.31%.',
  '- Sources: Japanese A3b pages https://www.pokemontcgpocket.app/ja/card/A3b-093 through /A3b-100 and the A3b card table https://wikiwiki.jp/poke-poke/%E6%9C%AA%E7%9F%A5%E3%81%AA%E3%82%8B%E6%B0%B4%E5%9F%9F. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-093 through A3b-100; added eight individually checked Japanese card records.');
