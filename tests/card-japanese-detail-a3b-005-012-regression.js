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
    id: 'A3B-005', nameJa: 'アマージョ', hp: 140, typeJa: '草', stageJa: '2進化',
    nationalDexNumber: 763, weaknessText: '炎', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'けおとす', damage: '50',
      effect: '相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。',
      cost: { '草': 1 }
    }]
  },
  {
    id: 'A3B-006', nameJa: 'カジッチュ', hp: 40, typeJa: '草', stageJa: 'たね',
    nationalDexNumber: 841, weaknessText: '炎', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'ぶつかる', damage: '20', effect: '', cost: { '草': 1 } }]
  },
  {
    id: 'A3B-007', nameJa: 'タルップル', hp: 90, typeJa: '草', stageJa: '1進化',
    nationalDexNumber: 842, weaknessText: '炎', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'スイーツリレー', damage: '40+',
      effect: '前の自分の番、自分のポケモンが「スイーツリレー」を使っていたなら、30ダメージ追加。',
      cost: { '草': 1 }
    }]
  },
  {
    id: 'A3B-008', nameJa: 'ブースター', hp: 110, typeJa: '炎', stageJa: '1進化',
    nationalDexNumber: 136, weaknessText: '水', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'アシストヒーター', damage: '40',
      effect: '自分のエネルギーゾーンから炎エネルギーを1個出し、ベンチポケモンにつける。',
      cost: { '炎': 1, '無': 1 }
    }]
  },
  {
    id: 'A3B-009', nameJa: 'ブースターex', hp: 150, typeJa: '炎', stageJa: '1進化',
    nationalDexNumber: 136, weaknessText: '水', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: true,
    abilities: [{
      name: 'バーンアップ',
      effect: '自分の番に1回使える。自分のトラッシュから炎エネルギーを1個、このポケモンにつける。その後、このポケモンに20ダメージ。'
    }],
    attacks: [{
      name: 'ほのおのうず', damage: '130',
      effect: 'このポケモンから炎エネルギーを2個トラッシュ。',
      cost: { '炎': 2, '無': 1 }
    }]
  },
  {
    id: 'A3B-010', nameJa: 'コータス', hp: 100, typeJa: '炎', stageJa: 'たね',
    nationalDexNumber: 324, weaknessText: '水', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'かえんほうしゃ', damage: '70',
      effect: 'このポケモンから炎エネルギーを1個トラッシュ。',
      cost: { '炎': 2 }
    }]
  },
  {
    id: 'A3B-011', nameJa: 'ニャビー', hp: 70, typeJa: '炎', stageJa: 'たね',
    nationalDexNumber: 725, weaknessText: '水', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'ほのお', damage: '40', effect: '', cost: { '炎': 1, '無': 1 } }]
  },
  {
    id: 'A3B-012', nameJa: 'ニャヒート', hp: 80, typeJa: '炎', stageJa: '1進化',
    nationalDexNumber: 726, weaknessText: '水', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'ツメできりさく', damage: '50', effect: '', cost: { '炎': 1, '無': 1 } }]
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
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}
const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3704);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3700);
assert.equal(report.summary.missingJapaneseDetails, 182);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of cases) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('A3b-005 through A3b-012 Japanese card-detail regressions passed.');
