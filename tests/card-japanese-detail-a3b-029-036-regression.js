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
    id: 'A3B-029', nameJa: 'コロモリ', hp: 60, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 527, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{ name: 'かぜおこし', damage: '20', effect: '', cost: { '超': 1 } }]
  },
  {
    id: 'A3B-030', nameJa: 'ココロモリ', hp: 100, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 528, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{ name: 'サイコショット', damage: '40', effect: '', cost: { '超': 1 } }]
  },
  {
    id: 'A3B-031', nameJa: 'ペロッパフ', hp: 60, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 684, weaknessText: '鋼', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '10+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',
      cost: { '無': 1 }
    }]
  },
  {
    id: 'A3B-032', nameJa: 'ペロリーム', hp: 120, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 685, weaknessText: '鋼', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '30+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、60ダメージ追加。',
      cost: { '無': 2 }
    }]
  },
  {
    id: 'A3B-033', nameJa: 'ニンフィア', hp: 90, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 700, weaknessText: '鋼', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'エボルハーモニー', damage: '40+',
      effect: '自分のベンチの進化ポケモンの数×30ダメージ追加。',
      cost: { '超': 1, '無': 1 }
    }]
  },
  {
    id: 'A3B-034', nameJa: 'ニンフィアex', hp: 140, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 700, weaknessText: '鋼', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: true, cardEffectAvailable: true,
    abilities: [{
      name: 'ハッピーリボン',
      effect: '自分の番に、このカードを手札から出して進化させたとき、1回使える。自分の山札を2枚引く。'
    }],
    attacks: [{ name: 'ようせいのかぜ', damage: '70', effect: '', cost: { '超': 1, '無': 1 } }]
  },
  {
    id: 'A3B-035', nameJa: 'ミミッキュ', hp: 70, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 778, weaknessText: '鋼', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'まねてみる', damage: null,
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。',
      cost: { '超': 2 }
    }]
  },
  {
    id: 'A3B-036', nameJa: 'マホミル', hp: 50, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 868, weaknessText: '鋼', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '10+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、20ダメージ追加。',
      cost: { '無': 1 }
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
  assert.equal(card.cardEffectAvailable, item.cardEffectAvailable);
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.isEx, item.isEx);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3736);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3732);
assert.equal(report.summary.missingJapaneseDetails, 150);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of cases) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('A3b-029 through A3b-036 Japanese card-detail regressions passed.');
