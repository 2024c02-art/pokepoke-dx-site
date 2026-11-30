'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { audit } = require('../scripts/audit-japanese-card-detail-coverage');

const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const objectStart = html.indexOf('{', start);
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
assert.ok(objectEnd > objectStart, 'Japanese detail JSON closes');
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));

const cases = [
  {
    id: 'A3B-013', nameJa: 'ガオガエン', hp: 150, typeJa: '炎', stageJa: '2進化',
    nationalDexNumber: 727, weaknessText: '水', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'DDラリアット', damage: '100x',
      effect: 'コインを2回投げ、オモテの数×100ダメージ。',
      cost: { '炎': 2, '無': 1 }
    }]
  },
  {
    id: 'A3B-014', nameJa: 'ヤトウモリ', hp: 60, typeJa: '炎', stageJa: 'たね',
    nationalDexNumber: 757, weaknessText: '水', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ひのこ', damage: '30',
      effect: 'このポケモンから炎エネルギーを1個トラッシュ。',
      cost: { '炎': 1 }
    }]
  },
  {
    id: 'A3B-015', nameJa: 'エンニュート', hp: 90, typeJa: '炎', stageJa: '1進化',
    nationalDexNumber: 758, weaknessText: '水', retreatCost: 0,
    retreatEnergyIcons: [], isEx: false,
    abilities: [],
    attacks: [{ name: 'かえん', damage: '40', effect: '', cost: { '炎': 1 } }]
  },
  {
    id: 'A3B-016', nameJa: 'シャワーズ', hp: 120, typeJa: '水', stageJa: '1進化',
    nationalDexNumber: 134, weaknessText: '雷', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'はかいのうずしお', damage: '70',
      effect: 'ウラが出るまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。',
      cost: { '水': 1, '無': 2 }
    }]
  },
  {
    id: 'A3B-017', nameJa: 'グレイシア', hp: 100, typeJa: '水', stageJa: '1進化',
    nationalDexNumber: 471, weaknessText: '鋼', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'こおりのやいば', damage: null,
      effect: '相手のポケモン1匹に50ダメージ。',
      cost: { '水': 2 }
    }]
  },
  {
    id: 'A3B-018', nameJa: 'バニプッチ', hp: 60, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 582, weaknessText: '鋼', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '10+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',
      cost: { '水': 1 }
    }]
  },
  {
    id: 'A3B-019', nameJa: 'バニリッチ', hp: 80, typeJa: '水', stageJa: '1進化',
    nationalDexNumber: 583, weaknessText: '鋼', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '30+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',
      cost: { '水': 1 }
    }]
  },
  {
    id: 'A3B-020', nameJa: 'バイバニラ', hp: 140, typeJa: '水', stageJa: '2進化',
    nationalDexNumber: 584, weaknessText: '鋼', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ダブルスピン', damage: '80x',
      effect: 'コインを2回投げ、オモテの数×80ダメージ。',
      cost: { '水': 1, '無': 1 }
    }]
  }
];

for (const item of cases) {
  const card = details[item.id];
  assert.ok(card, item.id + ' record exists');
  assert.equal(card.id, item.id);
  assert.equal(card.set, 'A3B');
  assert.equal(card.number, Number(item.id.slice(-3)));
  assert.equal(card.nameJa, item.nameJa);
  assert.equal(card.hp, item.hp);
  assert.equal(card.typeJa, item.typeJa);
  assert.equal(card.stageJa, item.stageJa);
  assert.equal(card.nationalDexNumber, item.nationalDexNumber);
  assert.equal(card.weaknessText, item.weaknessText);
  assert.equal(card.weaknessValue, '+20');
  assert.equal(card.retreatCost, item.retreatCost);
  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);
  assert.deepEqual(card.abilities, item.abilities);
  assert.deepEqual(card.attacks, item.attacks);
  assert.equal(card.cardEffectAvailable, false);
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.isEx, item.isEx);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3700);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3696);
assert.equal(report.summary.missingJapaneseDetails, 186);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of cases) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('A3b-013 through A3b-020 Japanese card-detail regressions passed.');
