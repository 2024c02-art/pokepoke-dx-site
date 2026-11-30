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
    id: 'A3B-061', set: 'A3B', number: 61, nameJa: 'タブンネ',
    hp: 90, typeJa: '無色', stageJa: 'たね', nationalDexNumber: 531,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'ともだちのわ', damage: '20x',
      effect: '自分のベンチポケモンの数×20ダメージ。',
      cost: { '無': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-061',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-062', set: 'A3B', number: 62, nameJa: 'チラーミィ',
    hp: 70, typeJa: '無色', stageJa: 'たね', nationalDexNumber: 572,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'はたく', damage: '10', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-062',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-063', set: 'A3B', number: 63, nameJa: 'チラチーノ',
    hp: 90, typeJa: '無色', stageJa: '1進化', nationalDexNumber: 573,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ビンタ', damage: '40', effect: '', cost: { '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-063',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-064', set: 'A3B', number: 64, nameJa: 'ホシガリス',
    hp: 70, typeJa: '無色', stageJa: 'たね', nationalDexNumber: 819,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'かみつく', damage: '30', effect: '', cost: { '無': 2 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-064',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-065', set: 'A3B', number: 65, nameJa: 'ヨクバリス',
    hp: 120, typeJa: '無色', stageJa: '1進化', nationalDexNumber: 820,
    weaknessText: '闘', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'きょうかまえば', damage: '50+',
      effect: 'このポケモンに「ポケモンのどうぐ」がついているなら、50ダメージ追加。',
      cost: { '無': 3 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-065',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-066', set: 'A3B', number: 66, nameJa: 'イーブイのバッグ',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, weaknessValue: null, trainerTypeJa: 'グッズ',
    cardEffectAvailable: true,
    cardEffectText: 'このカードは、2つの効果から1つを選んで使う。①この番、自分の「イーブイ」から進化するポケモンが使うワザの、相手のバトルポケモンへのダメージを+10する。②自分の「イーブイ」から進化するポケモン全員のHPを20回復。',
    retreatCost: null, retreatEnergyIcons: [], abilities: [], attacks: [],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-066',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-067', set: 'A3B', number: 67, nameJa: 'たべのこし',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, weaknessValue: null, trainerTypeJa: 'ポケモンのどうぐ',
    cardEffectAvailable: true,
    cardEffectText: '自分の番の終わりに、このカードをつけているポケモンがバトル場にいるなら、そのポケモンのHPを10回復。',
    retreatCost: null, retreatEnergyIcons: [], abilities: [], attacks: [],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-067',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-068', set: 'A3B', number: 68, nameJa: 'ハウ',
    hp: null, typeJa: null, stageJa: null, nationalDexNumber: null,
    weaknessText: null, weaknessValue: null, trainerTypeJa: 'サポート',
    cardEffectAvailable: true,
    cardEffectText: 'この番、自分の「ジュナイパーex」「ガオガエンex」「アシレーヌex」が使うワザの、相手のバトルポケモンへのダメージを+30する。',
    retreatCost: null, retreatEnergyIcons: [], abilities: [], attacks: [],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-068',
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
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3625);', 'assert.equal(summary.embeddedJapaneseDetailRecords, 3633);', 'overall embedded detail count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3629);', 'overall matched print count'],
  ['tests/card-japanese-detail-coverage-regression.js', 'assert.equal(summary.missingJapaneseDetails, 261);', 'assert.equal(summary.missingJapaneseDetails, 253);', 'overall missing print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3633);', 'A3b-001-004 embedded detail count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3629);', 'A3b-001-004 matched print count'],
  ['tests/card-japanese-detail-a3b-001-004-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'assert.equal(report.summary.missingJapaneseDetails, 253);', 'A3b-001-004 missing print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3633);', 'A3b-005-012 embedded detail count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3629);', 'A3b-005-012 matched print count'],
  ['tests/card-japanese-detail-a3b-005-012-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'assert.equal(report.summary.missingJapaneseDetails, 253);', 'A3b-005-012 missing print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3633);', 'A3b-013-020 embedded detail count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3629);', 'A3b-013-020 matched print count'],
  ['tests/card-japanese-detail-a3b-013-020-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'assert.equal(report.summary.missingJapaneseDetails, 253);', 'A3b-013-020 missing print count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3633);', 'A3b-021-028 embedded detail count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3629);', 'A3b-021-028 matched print count'],
  ['tests/card-japanese-detail-a3b-021-028-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'assert.equal(report.summary.missingJapaneseDetails, 253);', 'A3b-021-028 missing print count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3633);', 'A3b-029-036 embedded detail count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3629);', 'A3b-029-036 matched print count'],
  ['tests/card-japanese-detail-a3b-029-036-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'assert.equal(report.summary.missingJapaneseDetails, 253);', 'A3b-029-036 missing print count'],
  ['tests/card-japanese-detail-a3b-037-044-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3633);', 'A3b-037-044 embedded detail count'],
  ['tests/card-japanese-detail-a3b-037-044-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3629);', 'A3b-037-044 matched print count'],
  ['tests/card-japanese-detail-a3b-037-044-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'assert.equal(report.summary.missingJapaneseDetails, 253);', 'A3b-037-044 missing print count'],
  ['tests/card-japanese-detail-a3b-045-052-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3633);', 'A3b-045-052 embedded detail count'],
  ['tests/card-japanese-detail-a3b-045-052-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3629);', 'A3b-045-052 matched print count'],
  ['tests/card-japanese-detail-a3b-045-052-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'assert.equal(report.summary.missingJapaneseDetails, 253);', 'A3b-045-052 missing print count'],
  ['tests/card-japanese-detail-a3b-053-060-regression.js', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3625);', 'assert.equal(report.summary.embeddedJapaneseDetailRecords, 3633);', 'A3b-053-060 embedded detail count'],
  ['tests/card-japanese-detail-a3b-053-060-regression.js', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3621);', 'assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3629);', 'A3b-053-060 matched print count'],
  ['tests/card-japanese-detail-a3b-053-060-regression.js', 'assert.equal(report.summary.missingJapaneseDetails, 261);', 'assert.equal(report.summary.missingJapaneseDetails, 253);', 'A3b-053-060 missing print count']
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
fs.writeFileSync(path.join(root, 'tests/card-japanese-detail-a3b-061-068-regression.js'), "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst pokemon = [\n  {\n    id: 'A3B-061', nameJa: 'タブンネ', hp: 90, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 531, weaknessText: '闘', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'],\n    attacks: [{\n      name: 'ともだちのわ', damage: '20x',\n      effect: '自分のベンチポケモンの数×20ダメージ。',\n      cost: { '無': 2 }\n    }]\n  },\n  {\n    id: 'A3B-062', nameJa: 'チラーミィ', hp: 70, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 572, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'],\n    attacks: [{ name: 'はたく', damage: '10', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'A3B-063', nameJa: 'チラチーノ', hp: 90, typeJa: '無色', stageJa: '1進化',\n    nationalDexNumber: 573, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'],\n    attacks: [{ name: 'ビンタ', damage: '40', effect: '', cost: { '無': 1 } }]\n  },\n  {\n    id: 'A3B-064', nameJa: 'ホシガリス', hp: 70, typeJa: '無色', stageJa: 'たね',\n    nationalDexNumber: 819, weaknessText: '闘', retreatCost: 1,\n    retreatEnergyIcons: ['無'],\n    attacks: [{ name: 'かみつく', damage: '30', effect: '', cost: { '無': 2 } }]\n  },\n  {\n    id: 'A3B-065', nameJa: 'ヨクバリス', hp: 120, typeJa: '無色', stageJa: '1進化',\n    nationalDexNumber: 820, weaknessText: '闘', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'],\n    attacks: [{\n      name: 'きょうかまえば', damage: '50+',\n      effect: 'このポケモンに「ポケモンのどうぐ」がついているなら、50ダメージ追加。',\n      cost: { '無': 3 }\n    }]\n  }\n];\n\nfor (const item of pokemon) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, item.typeJa);\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.deepEqual(card.abilities, []);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.trainerTypeJa, null);\n  assert.equal(card.cardEffectAvailable, false);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, false);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst trainers = [\n  {\n    id: 'A3B-066', nameJa: 'イーブイのバッグ', trainerTypeJa: 'グッズ',\n    cardEffectText: 'このカードは、2つの効果から1つを選んで使う。①この番、自分の「イーブイ」から進化するポケモンが使うワザの、相手のバトルポケモンへのダメージを+10する。②自分の「イーブイ」から進化するポケモン全員のHPを20回復。'\n  },\n  {\n    id: 'A3B-067', nameJa: 'たべのこし', trainerTypeJa: 'ポケモンのどうぐ',\n    cardEffectText: '自分の番の終わりに、このカードをつけているポケモンがバトル場にいるなら、そのポケモンのHPを10回復。'\n  },\n  {\n    id: 'A3B-068', nameJa: 'ハウ', trainerTypeJa: 'サポート',\n    cardEffectText: 'この番、自分の「ジュナイパーex」「ガオガエンex」「アシレーヌex」が使うワザの、相手のバトルポケモンへのダメージを+30する。'\n  }\n];\n\nfor (const item of trainers) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' trainer record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, null);\n  assert.equal(card.typeJa, null);\n  assert.equal(card.stageJa, null);\n  assert.equal(card.nationalDexNumber, null);\n  assert.equal(card.weaknessText, null);\n  assert.equal(card.weaknessValue, null);\n  assert.equal(card.retreatCost, null);\n  assert.deepEqual(card.retreatEnergyIcons, []);\n  assert.equal(card.trainerTypeJa, item.trainerTypeJa);\n  assert.equal(card.cardEffectAvailable, true);\n  assert.equal(card.cardEffectText, item.cardEffectText);\n  assert.deepEqual(card.abilities, []);\n  assert.deepEqual(card.attacks, []);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, false);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\n\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3633);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3629);\nassert.equal(report.summary.missingJapaneseDetails, 253);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of [...pokemon, ...trainers]) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('A3b-061 through A3b-068 Japanese Pokémon and Trainer detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,625 records**',
  '- Embedded Japanese details: **3,633 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,621**',
  '- Catalog prints matched to details: **3,629**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **261 prints** (**93.28%** coverage)',
  '- Missing embedded Japanese detail: **253 prints** (**93.48%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 261 missing print IDs are produced by the CI artifact ',
  'The exact 253 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 061–068 (2026-11-30)',
  '',
  '- Added five individually verified Pokémon print-level records: A3b-061 タブンネ, 062 チラーミィ, 063 チラチーノ, 064 ホシガリス, and 065 ヨクバリス.',
  '- Added three Trainer records with distinct classifications: A3b-066 イーブイのバッグ (グッズ), A3b-067 たべのこし (ポケモンのどうぐ), and A3b-068 ハウ (サポート).',
  '- Preserved タブンネ’s Bench-count damage scaling and ヨクバリス’s Pokémon Tool attachment bonus; recorded the two-choice Eevee-specific damage/healing effect, Active-only end-of-turn Leftovers healing, and Hau’s +30 damage restriction to ジュナイパーex / ガオガエンex / アシレーヌex.',
  '- Added focused field-level assertions for the Pokémon and Trainer schema, and updated earlier A3b batch tests plus the overall coverage test to the latest count baseline.',
  '- Updated audit: 3,625 → 3,633 embedded records; 3,621 → 3,629 catalogue prints matched; 261 → 253 missing; coverage 93.28% → 93.48%.',
  '- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-061 through /A3b-068; A3b card list https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-061 through A3b-068; no gameplay logic was changed.');
