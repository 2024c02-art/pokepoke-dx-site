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
  let depth = 0;
  let quote = '';
  let escaped = false;
  let objectEnd = -1;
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
    id: 'A3B-053', set: 'A3B', number: 53, nameJa: 'カイリューex',
    hp: 180, typeJa: 'ドラゴン', stageJa: '2進化', nationalDexNumber: 149,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'ギガインパクト', damage: '180',
      effect: '次の自分の番、このポケモンはワザが使えない。',
      cost: { '水': 1, '雷': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-053',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-054', set: 'A3B', number: 54, nameJa: 'ジジーロン',
    hp: 100, typeJa: 'ドラゴン', stageJa: 'たね', nationalDexNumber: 780,
    weaknessText: null, weaknessValue: null, trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'りゅうのいぶき', damage: '70',
      effect: 'コインを1回投げウラなら、このワザは失敗。オモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '無': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-054',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-055', set: 'A3B', number: 55, nameJa: 'イーブイ',
    hp: 60, typeJa: '無色', stageJa: 'たね', nationalDexNumber: 133,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'もってくる', damage: null,
      effect: '自分の山札を1枚引く。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-055',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-056', set: 'A3B', number: 56, nameJa: 'イーブイex',
    hp: 90, typeJa: '無色', stageJa: 'たね', nationalDexNumber: 133,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'],
    abilities: [{
      name: 'ブイブイしんか',
      effect: 'このポケモンは、「イーブイ」から進化するカードを手札から出して、このポケモンにのせて進化できる。(最初の自分の番や、出したばかりの番には進化できない。)'
    }],
    attacks: [{ name: 'かみつく', damage: '30', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-056',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-057', set: 'A3B', number: 57, nameJa: 'カビゴンex',
    hp: 160, typeJa: '無色', stageJa: 'たね', nationalDexNumber: 143,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 4,
    retreatEnergyIcons: ['無', '無', '無', '無'],
    abilities: [{
      name: 'ほおばりぐせ',
      effect: '自分の番の終わりに、このポケモンがバトル場にいるなら、このポケモンのHPを20回復。'
    }],
    attacks: [{
      name: 'たおれこみパンチ', damage: '130',
      effect: 'このポケモンをねむりにする。',
      cost: { '無': 4 }
    }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-057',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-058', set: 'A3B', number: 58, nameJa: 'エイパム',
    hp: 60, typeJa: '無色', stageJa: 'たね', nationalDexNumber: 190,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'ダブルアタック', damage: '20x',
      effect: 'コインを2回投げ、オモテの数×20ダメージ。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-058',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-059', set: 'A3B', number: 59, nameJa: 'エテボース',
    hp: 90, typeJa: '無色', stageJa: '1進化', nationalDexNumber: 424,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'],
    abilities: [{
      name: 'テールキャッチ',
      effect: '自分の番に1回使える。自分の山札から「ポケモンのどうぐ」をランダムに1枚、手札に加える。'
    }],
    attacks: [{ name: 'どつく', damage: '50', effect: '', cost: { '無': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-059',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-060', set: 'A3B', number: 60, nameJa: 'ペラップ',
    hp: 70, typeJa: '無色', stageJa: 'たね', nationalDexNumber: 441,
    weaknessText: '雷', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{
      name: 'おんち', damage: '10',
      effect: '相手のバトルポケモンをこんらんにする。',
      cost: { '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-060',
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

const countUpdates = [
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3617);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3625);', 'overall embedded detail count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'overall matched print count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.missingJapaneseDetails, 269);', 'assert.equal(summary.missingJapaneseDetails, 261);', 'overall missing print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'A3b-001-004 embedded detail count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'A3b-001-004 matched print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'A3b-001-004 missing print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'A3b-005-012 embedded detail count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'A3b-005-012 matched print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'A3b-005-012 missing print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'A3b-013-020 embedded detail count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'A3b-013-020 matched print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'A3b-013-020 missing print count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'A3b-021-028 embedded detail count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'A3b-021-028 matched print count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'A3b-021-028 missing print count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'A3b-029-036 embedded detail count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'A3b-029-036 matched print count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'A3b-029-036 missing print count'],
  ['tests/card-japanese-detail-a3b-037-044-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'A3b-037-044 embedded detail count'],
  ['tests/card-japanese-detail-a3b-037-044-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'A3b-037-044 matched print count'],
  ['tests/card-japanese-detail-a3b-037-044-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'A3b-037-044 missing print count'],
  ['tests/card-japanese-detail-a3b-045-052-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3617);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'A3b-045-052 embedded detail count'],
  ['tests/card-japanese-detail-a3b-045-052-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3613);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'A3b-045-052 matched print count'],
  ['tests/card-japanese-detail-a3b-045-052-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 269);', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'A3b-045-052 missing print count']
];

const filesToUpdate = new Map();
for (const [relativePath, before, after, label] of countUpdates) {
  let content = filesToUpdate.get(relativePath);
  if (content === undefined) content = fs.readFileSync(path.join(root, relativePath), 'utf8');
  content = replaceOnce(content, before, after, label);
  filesToUpdate.set(relativePath, content);
}
for (const [relativePath, content] of filesToUpdate) {
  fs.writeFileSync(path.join(root, relativePath), content);
}
fs.writeFileSync(path.join(root, 'tests/card-japanese-detail-a3b-053-060-regression.js'), "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst cases = [\n  {\n    id: 'A3B-053', nameJa: 'カイリューex', hp: 180, typeJa: 'ドラゴン', stageJa: '2進化',\n    nationalDexNumber: 149, weaknessText: null, weaknessValue: null, retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: true, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'ギガインパクト', damage: '180',\n      effect: '次の自分の番、このポケモンはワザが使えない。',\n      cost: { '水': 1, '雷': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-054', nameJa: 'ジジーロン', hp: 100, typeJa: 'ドラゴン', stageJa: 'たね',\n    nationalDexNumber: 780, weaknessText: null, weaknessValue: null, retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'りゅうのいぶき', damage: '70',\n      effect: 'コインを1回投げウラなら、このワザは失敗。オモテなら、相手のバトルポケモンをマヒにする。',\n      cost: { '無': 2 }\n    }]\n  },\n  {\n    id: 'A3B-055', nameJa: 'イーブイ', hp: 60, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 133, weaknessText: '闘', weaknessValue: '+20', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'もってくる', damage: null,\n      effect: '自分の山札を1枚引く。',\n      cost: { '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-056', nameJa: 'イーブイex', hp: 90, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 133, weaknessText: '闘', weaknessValue: '+20', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: true, cardEffectAvailable: true,\n    abilities: [{\n      name: 'ブイブイしんか',\n      effect: 'このポケモンは、「イーブイ」から進化するカードを手札から出して、このポケモンにのせて進化できる。(最初の自分の番や、出したばかりの番には進化できない。)'\n    }],\n    attacks: [{ name: 'かみつく', damage: '30', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'A3B-057', nameJa: 'カビゴンex', hp: 160, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 143, weaknessText: '闘', weaknessValue: '+20', retreatCost: 4,\n    retreatEnergyIcons: ['無', '無', '無', '無'], isEx: true, cardEffectAvailable: true,\n    abilities: [{\n      name: 'ほおばりぐせ',\n      effect: '自分の番の終わりに、このポケモンがバトル場にいるなら、このポケモンのHPを20回復。'\n    }],\n    attacks: [{\n      name: 'たおれこみパンチ', damage: '130',\n      effect: 'このポケモンをねむりにする。',\n      cost: { '無': 4 }\n    }]\n  },\n  {\n    id: 'A3B-058', nameJa: 'エイパム', hp: 60, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 190, weaknessText: '闘', weaknessValue: '+20', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'ダブルアタック', damage: '20x',\n      effect: 'コインを2回投げ、オモテの数×20ダメージ。',\n      cost: { '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-059', nameJa: 'エテボース', hp: 90, typeJa: '無色', stageJa: '1進化',\n    nationalDexNumber: 424, weaknessText: '闘', weaknessValue: '+20', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: true,\n    abilities: [{\n      name: 'テールキャッチ',\n      effect: '自分の番に1回使える。自分の山札から「ポケモンのどうぐ」をランダムに1枚、手札に加える。'\n    }],\n    attacks: [{ name: 'どつく', damage: '50', effect: '', cost: { '無': 2 } }]\n  },\n  {\n    id: 'A3B-060', nameJa: 'ペラップ', hp: 70, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 441, weaknessText: '雷', weaknessValue: '+20', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,\n    abilities: [],\n    attacks: [{\n      name: 'おんち', damage: '10',\n      effect: '相手のバトルポケモンをこんらんにする。',\n      cost: { '無': 1 }\n    }]\n  }\n];\n\nfor (const item of cases) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, item.typeJa);\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, item.weaknessValue);\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.deepEqual(card.abilities, item.abilities);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.cardEffectAvailable, item.cardEffectAvailable);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, item.isEx);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);\nassert.equal(report.summary.missingJapaneseDetails, 261);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of cases) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('A3b-053 through A3b-060 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,617 records**',
  '- Embedded Japanese details: **3,625 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,613**',
  '- Catalog prints matched to details: **3,621**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **269 prints** (**93.07%** coverage)',
  '- Missing embedded Japanese detail: **261 prints** (**93.28%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 269 missing print IDs are produced by the CI artifact ',
  'The exact 261 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 053–060 (2026-11-30)',
  '',
  '- Added eight individually verified Japanese print-level records: A3b-053 カイリューex, 054 ジジーロン, 055 イーブイ, 056 イーブイex, 057 カビゴンex, 058 エイパム, 059 エテボース, and 060 ペラップ.',
  '- Cross-checked HP, type, evolution stage, National Pokédex numbers, weaknesses, Retreat Costs, attack names, Energy costs, Abilities and effects against individual Japanese card pages and the A3b expansion table.',
  '- Preserved カイリューex’s three-type Energy cost and next-turn attack lock; ジジーロン’s coin-fail attack and coin-head Paralysis; イーブイex’s special evolution rule; カビゴンex’s Active-only end-of-turn heal and self-Sleep attack; エテボース’s once-per-turn random Pokémon Tool search; and ペラップ’s Confusion.',
  '- Added focused card-field regressions and advanced all prior A3b batch tests and the overall coverage assertions to the latest audit baseline.',
  '- Updated audit: 3,617 → 3,625 embedded records; 3,613 → 3,621 catalogue prints matched; 269 → 261 missing; coverage 93.07% → 93.28%.',
  '- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-053 through /A3b-060 and the A3b card table https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-053 through A3b-060; no gameplay logic was changed.');
