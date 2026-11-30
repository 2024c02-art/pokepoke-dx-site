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

const expected = [
  {
    id: 'A3B-101', nameJa: 'アーボック', hp: 100, typeJa: '悪', stageJa: '1進化',
    nationalDexNumber: 24, weaknessText: '闘', retreatCost: 2, isEx: false,
    abilities: [],
    attacks: [{
      name: 'おいつめる', damage: '60',
      effect: '次の相手の番、このワザを受けたポケモンはにげるができない。',
      cost: { '悪': 1, '無': 1 }
    }]
  },
  {
    id: 'A3B-102', nameJa: 'カモネギ', hp: 60, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 83, weaknessText: '雷', retreatCost: 1, isEx: false,
    abilities: [],
    attacks: [{ name: 'ネギでたたく', damage: '40', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'A3B-103', nameJa: 'ファイヤーex', hp: 140, typeJa: '炎', stageJa: 'たね',
    nationalDexNumber: 146, weaknessText: '雷', retreatCost: 2, isEx: true,
    abilities: [{
      name: 'れっかのまい',
      effect: 'コインを3回投げ、オモテの数ぶんの炎エネルギーを自分のエネルギーゾーンから出し、ベンチの炎ポケモンに好きなようにつける。'
    }],
    attacks: [{ name: 'ヒートブラスト', damage: '70', effect: '', cost: { '炎': 1, '無': 2 } }]
  },
  {
    id: 'A3B-104', nameJa: 'フリーザーex', hp: 140, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 144, weaknessText: '雷', retreatCost: 2, isEx: true,
    abilities: [],
    attacks: [
      { name: 'アイスウイング', damage: '40', effect: '', cost: { '水': 1, '無': 1 } },
      {
        name: 'ふぶき', damage: '80',
        effect: '相手のベンチポケモン全員にも10ダメージ。',
        cost: { '水': 3 }
      }
    ]
  }
];

for (const item of expected) {
  const card = details[item.id];
  assert.ok(card, item.id + ' card detail exists');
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
  assert.deepEqual(card.retreatEnergyIcons, Array(item.retreatCost).fill('無'));
  assert.deepEqual(card.abilities, item.abilities);
  assert.deepEqual(card.attacks, item.attacks);
  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);
  assert.equal(card.cardEffectText, '');
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.isEx, item.isEx);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3692);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3688);
assert.equal(report.summary.missingJapaneseDetails, 194);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('A3b-101 through A3b-104 Japanese card-detail regressions passed.');
