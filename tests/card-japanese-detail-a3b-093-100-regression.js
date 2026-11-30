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
    id: 'A3B-093', nameJa: 'カイロス', hp: 90, typeJa: '草', stageJa: 'たね',
    nationalDexNumber: 127, weaknessText: '炎', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ギロチンラッシュ', damage: '50+',
      effect: 'ウラが出るまでコインを投げ、オモテの数×40ダメージ追加。',
      cost: { '草': 1, '無': 2 }
    }]
  },
  {
    id: 'A3B-094', nameJa: 'ラプラス', hp: 100, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 131, weaknessText: '雷', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ハイドロポンプ', damage: '20+',
      effect: '追加で水エネルギーが3個ついているなら、70ダメージ追加。',
      cost: { '水': 1 }
    }]
  },
  {
    id: 'A3B-095', nameJa: 'ビリリダマ', hp: 60, typeJa: '雷', stageJa: 'たね',
    nationalDexNumber: 100, weaknessText: '闘', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ばくはつ', damage: '30',
      effect: 'このポケモンにも10ダメージ。',
      cost: { '雷': 1 }
    }]
  },
  {
    id: 'A3B-096', nameJa: 'マルマイン', hp: 80, typeJa: '雷', stageJa: '1進化',
    nationalDexNumber: 101, weaknessText: '闘', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'ボールアタック', damage: '50', effect: '', cost: { '雷': 1 } }]
  },
  {
    id: 'A3B-097', nameJa: 'ラルトス', hp: 60, typeJa: '超', stageJa: 'たね',
    nationalDexNumber: 280, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'テレポート', damage: null,
      effect: 'このポケモンをベンチポケモンと入れ替える。',
      cost: { '無': 1 }
    }]
  },
  {
    id: 'A3B-098', nameJa: 'キルリア', hp: 80, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 281, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'ビンタ', damage: '20', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'A3B-099', nameJa: 'サーナイト', hp: 110, typeJa: '超', stageJa: '2進化',
    nationalDexNumber: 282, weaknessText: '悪', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [{
      name: 'トランスシェイド',
      effect: '自分の番に1回使える。自分のエネルギーゾーンから超エネルギーを1個出し、バトル場の超ポケモンにつける。'
    }],
    attacks: [{ name: 'サイコショット', damage: '60', effect: '', cost: { '超': 2, '無': 1 } }]
  },
  {
    id: 'A3B-100', nameJa: 'アーボ', hp: 60, typeJa: '悪', stageJa: 'たね',
    nationalDexNumber: 23, weaknessText: '闘', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'かみつく', damage: '20', effect: '', cost: { '悪': 1 } }]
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
  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.isEx, item.isEx);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3708);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3704);
assert.equal(report.summary.missingJapaneseDetails, 178);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of cases) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('A3b-093 through A3b-100 Japanese card-detail regressions passed.');
