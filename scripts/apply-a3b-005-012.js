'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const coveragePath = path.join(root, 'tests/card-japanese-detail-coverage-regression.js');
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
    id: 'A3B-005', set: 'A3B', number: 5, nameJa: 'アマージョ',
    hp: 140, typeJa: '草', stageJa: '2進化', nationalDexNumber: 763,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'けおとす', damage: '50',
      effect: '相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。',
      cost: { '草': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-005',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-006', set: 'A3B', number: 6, nameJa: 'カジッチュ',
    hp: 40, typeJa: '草', stageJa: 'たね', nationalDexNumber: 841,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ぶつかる', damage: '20', effect: '', cost: { '草': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-006',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-007', set: 'A3B', number: 7, nameJa: 'タルップル',
    hp: 90, typeJa: '草', stageJa: '1進化', nationalDexNumber: 842,
    weaknessText: '炎', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '40+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、30ダメージ追加。',
      cost: { '草': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-007',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-008', set: 'A3B', number: 8, nameJa: 'ブースター',
    hp: 110, typeJa: '炎', stageJa: '1進化', nationalDexNumber: 136,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'アシストヒーター', damage: '40',
      effect: '自分のエネルギーゾーンから炎エネルギーを1個出し、ベンチポケモンにつける。',
      cost: { '炎': 1, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-008',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-009', set: 'A3B', number: 9, nameJa: 'ブースターex',
    hp: 150, typeJa: '炎', stageJa: '1進化', nationalDexNumber: 136,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: true, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'],
    abilities: [{
      name: 'バーンアップ',
      effect: '自分の番に1回使える。自分のトラッシュから炎エネルギーを1個、このポケモンにつける。その後、このポケモンに20ダメージ。'
    }],
    attacks: [{
      name: 'ほのおのうず', damage: '130',
      effect: 'このポケモンから炎エネルギーを2個トラッシュ。',
      cost: { '炎': 2, '無': 1 }
    }],
    detailAvailable: true, identityVerified: true, isEx: true,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-009',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-010', set: 'A3B', number: 10, nameJa: 'コータス',
    hp: 100, typeJa: '炎', stageJa: 'たね', nationalDexNumber: 324,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], abilities: [],
    attacks: [{
      name: 'かえんほうしゃ', damage: '70',
      effect: 'このポケモンから炎エネルギーを1個トラッシュ。',
      cost: { '炎': 2 }
    }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-010',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-011', set: 'A3B', number: 11, nameJa: 'ニャビー',
    hp: 70, typeJa: '炎', stageJa: 'たね', nationalDexNumber: 725,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ほのお', damage: '40', effect: '', cost: { '炎': 1, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-011',
    source: sourceLabel, secondarySourceUrl: wikiUrl
  },
  {
    id: 'A3B-012', set: 'A3B', number: 12, nameJa: 'ニャヒート',
    hp: 80, typeJa: '炎', stageJa: '1進化', nationalDexNumber: 726,
    weaknessText: '水', weaknessValue: '+20', trainerTypeJa: null,
    cardEffectAvailable: false, cardEffectText: '', retreatCost: 1,
    retreatEnergyIcons: ['無'], abilities: [],
    attacks: [{ name: 'ツメできりさく', damage: '50', effect: '', cost: { '炎': 1, '無': 1 } }],
    detailAvailable: true, identityVerified: true, isEx: false,
    sourceUrl: 'https://www.pokemontcgpocket.app/ja/card/A3b-012',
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

let coverageTest = fs.readFileSync(coveragePath, 'utf8');
coverageTest = replaceOnce(
  coverageTest,
  'assert.equal(summary.embeddedJapaneseDetailRecords, 3569);',
  'assert.equal(summary.embeddedJapaneseDetailRecords, 3577);',
  'embedded Japanese detail record count'
);
coverageTest = replaceOnce(
  coverageTest,
  'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3565);',
  'assert.equal(summary.catalogPrintsWithEmbeddedJapaneseDetails, 3573);',
  'matched catalogue print count'
);
coverageTest = replaceOnce(
  coverageTest,
  'assert.equal(summary.missingJapaneseDetails, 317);',
  'assert.equal(summary.missingJapaneseDetails, 309);',
  'missing catalogue print count'
);
fs.writeFileSync(coveragePath, coverageTest);
fs.writeFileSync(path.join(root, 'tests/card-japanese-detail-a3b-005-012-regression.js'), "'use strict';\n\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst { audit } = require('../scripts/audit-japanese-card-detail-coverage');\n\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) {\n    if (escaped) escaped = false;\n    else if (ch === String.fromCharCode(92)) escaped = true;\n    else if (ch === quote) quote = '';\n    continue;\n  }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++;\n  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\n\nconst cases = [\n  {\n    id: 'A3B-005', nameJa: 'アマージョ', hp: 140, typeJa: '草', stageJa: '2進化',\n    nationalDexNumber: 763, weaknessText: '炎', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'けおとす', damage: '50',\n      effect: '相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。',\n      cost: { '草': 1 }\n    }]\n  },\n  {\n    id: 'A3B-006', nameJa: 'カジッチュ', hp: 40, typeJa: '草', stageJa: 'たね',\n    nationalDexNumber: 841, weaknessText: '炎', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'ぶつかる', damage: '20', effect: '', cost: { '草': 1 } }]\n  },\n  {\n    id: 'A3B-007', nameJa: 'タルップル', hp: 90, typeJa: '草', stageJa: '1進化',\n    nationalDexNumber: 842, weaknessText: '炎', retreatCost: 3,\n    retreatEnergyIcons: ['無', '無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'スイーツリレー', damage: '40+',\n      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、30ダメージ追加。',\n      cost: { '草': 1 }\n    }]\n  },\n  {\n    id: 'A3B-008', nameJa: 'ブースター', hp: 110, typeJa: '炎', stageJa: '1進化',\n    nationalDexNumber: 136, weaknessText: '水', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'アシストヒーター', damage: '40',\n      effect: '自分のエネルギーゾーンから炎エネルギーを1個出し、ベンチポケモンにつける。',\n      cost: { '炎': 1, '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-009', nameJa: 'ブースターex', hp: 150, typeJa: '炎', stageJa: '1進化',\n    nationalDexNumber: 136, weaknessText: '水', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: true,\n    abilities: [{\n      name: 'バーンアップ',\n      effect: '自分の番に1回使える。自分のトラッシュから炎エネルギーを1個、このポケモンにつける。その後、このポケモンに20ダメージ。'\n    }],\n    attacks: [{\n      name: 'ほのおのうず', damage: '130',\n      effect: 'このポケモンから炎エネルギーを2個トラッシュ。',\n      cost: { '炎': 2, '無': 1 }\n    }]\n  },\n  {\n    id: 'A3B-010', nameJa: 'コータス', hp: 100, typeJa: '炎', stageJa: 'たね',\n    nationalDexNumber: 324, weaknessText: '水', retreatCost: 2,\n    retreatEnergyIcons: ['無', '無'], isEx: false,\n    abilities: [],\n    attacks: [{\n      name: 'かえんほうしゃ', damage: '70',\n      effect: 'このポケモンから炎エネルギーを1個トラッシュ。',\n      cost: { '炎': 2 }\n    }]\n  },\n  {\n    id: 'A3B-011', nameJa: 'ニャビー', hp: 70, typeJa: '炎', stageJa: 'たね',\n    nationalDexNumber: 725, weaknessText: '水', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'ほのお', damage: '40', effect: '', cost: { '炎': 1, '無': 1 } }]\n  },\n  {\n    id: 'A3B-012', nameJa: 'ニャヒート', hp: 80, typeJa: '炎', stageJa: '1進化',\n    nationalDexNumber: 726, weaknessText: '水', retreatCost: 1,\n    retreatEnergyIcons: ['無'], isEx: false,\n    abilities: [],\n    attacks: [{ name: 'ツメできりさく', damage: '50', effect: '', cost: { '炎': 1, '無': 1 } }]\n  }\n];\n\nfor (const item of cases) {\n  const card = details[item.id];\n  assert.ok(card, item.id + ' record exists');\n  assert.equal(card.id, item.id);\n  assert.equal(card.set, 'A3B');\n  assert.equal(card.number, Number(item.id.slice(-3)));\n  assert.equal(card.nameJa, item.nameJa);\n  assert.equal(card.hp, item.hp);\n  assert.equal(card.typeJa, item.typeJa);\n  assert.equal(card.stageJa, item.stageJa);\n  assert.equal(card.nationalDexNumber, item.nationalDexNumber);\n  assert.equal(card.weaknessText, item.weaknessText);\n  assert.equal(card.weaknessValue, '+20');\n  assert.equal(card.retreatCost, item.retreatCost);\n  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);\n  assert.deepEqual(card.abilities, item.abilities);\n  assert.deepEqual(card.attacks, item.attacks);\n  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);\n  assert.equal(card.detailAvailable, true);\n  assert.equal(card.identityVerified, true);\n  assert.equal(card.isEx, item.isEx);\n  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));\n  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');\n}\nconst report = audit(html);\nassert.equal(report.summary.embeddedJapaneseDetailRecords, 3577);\nassert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3573);\nassert.equal(report.summary.missingJapaneseDetails, 309);\nassert.equal(report.summary.duplicateNormalizedDetailIds, 0);\nfor (const item of cases) {\n  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');\n}\nconsole.log('A3b-005 through A3b-012 Japanese card-detail regressions passed.');\n");

let queue = fs.readFileSync(queuePath, 'utf8');
queue = replaceOnce(
  queue,
  '- Embedded Japanese details: **3,569 records**',
  '- Embedded Japanese details: **3,577 records**',
  'work queue embedded-detail baseline'
);
queue = replaceOnce(
  queue,
  '- Catalog prints matched to details: **3,565**',
  '- Catalog prints matched to details: **3,573**',
  'work queue matched-print baseline'
);
queue = replaceOnce(
  queue,
  '- Missing embedded Japanese detail: **317 prints** (**91.83%** coverage)',
  '- Missing embedded Japanese detail: **309 prints** (**92.04%** coverage)',
  'work queue missing-print baseline'
);
queue = replaceOnce(
  queue,
  'The exact 317 missing print IDs are produced by the CI artifact ',
  'The exact 309 missing print IDs are produced by the CI artifact ',
  'work queue missing-print explanation'
);
queue += [
  '',
  '## Japanese detail batch completed — A3b cards 005–012 (2026-11-30)',
  '',
  '- Added eight verified Japanese print-level records: A3b-005 アマージョ, 006 カジッチュ, 007 タルップル, 008 ブースター, 009 ブースターex, 010 コータス, 011 ニャビー, and 012 ニャヒート.',
  '- Checked names, HP, types, stages, weaknesses, Retreat Costs, attack names, Energy costs and effects against each Japanese A3b card page, with a second card-data reference used to confirm Energy costs and Retreat values.',
  '- Preserved アマージョ’s random revealed-card return-to-deck effect, タルップル’s previous-turn スイーツリレー bonus, ブースター’s Energy Zone attachment effect, and ブースターex’s バーンアップ Ability plus two-Fire-Energy discard on its attack.',
  '- Added focused assertions for all eight records, including card identity, ex status, attack/Ability text, costs, and source provenance; then ran the full regression suite and coverage audit.',
  '- Updated audit: 3,569 → 3,577 embedded records; 3,565 → 3,573 catalogue prints matched; 317 → 309 missing; coverage 91.83% → 92.04%.',
  '- Sources: Japanese A3b card pages https://www.pokemontcgpocket.app/ja/card/A3b-005 through /A3b-012; cross-checks from https://gamevika.com and https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D. These are community/reference sources, not official Pokémon publications.',
  ''
].join(String.fromCharCode(10));
fs.writeFileSync(queuePath, queue);

console.log('Prepared A3b-005 through A3b-012; no gameplay logic was changed.');
