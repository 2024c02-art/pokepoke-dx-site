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
    id: 'A3B-037', nameJa: 'マホイップ', hp: 80, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 869, weaknessText: '鋼', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'ドカもりスイーツ', damage: '40x',
      effect: 'この対戦中、自分のポケモンが「スイーツリレー」を使った回数×40ダメージ。',
      cost: { '無': 1 }
    }]
  },
  {
    id: 'A3B-038', nameJa: 'ドジョッチ', hp: 70, typeJa: '闘', stageJa: 'たね',
    nationalDexNumber: 339, weaknessText: '草', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{ name: 'マッドショット', damage: '30', effect: '', cost: { '闘': 1, '無': 1 } }]
  },
  {
    id: 'A3B-039', nameJa: 'ナマズン', hp: 130, typeJa: '闘', stageJa: '1進化',
    nationalDexNumber: 340, weaknessText: '草', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'じしん', damage: '130',
      effect: '自分のベンチポケモン全員にも10ダメージ。',
      cost: { '闘': 1, '無': 3 }
    }]
  },
  {
    id: 'A3B-040', nameJa: 'コジョフー', hp: 60, typeJa: '闘', stageJa: 'たね',
    nationalDexNumber: 619, weaknessText: '超', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'いっぱつげり', damage: '40',
      effect: 'コインを1回投げウラなら、このワザは失敗。',
      cost: { '闘': 1 }
    }]
  },
  {
    id: 'A3B-041', nameJa: 'コジョンド', hp: 90, typeJa: '闘', stageJa: '1進化',
    nationalDexNumber: 620, weaknessText: '超', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{ name: 'けたぐり', damage: '70', effect: '', cost: { '闘': 2 } }]
  },
  {
    id: 'A3B-042', nameJa: 'メレシー', hp: 80, typeJa: '闘', stageJa: 'たね',
    nationalDexNumber: 703, weaknessText: '草', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'ハードロール', damage: '30',
      effect: 'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',
      cost: { '闘': 1, '無': 1 }
    }]
  },
  {
    id: 'A3B-043', nameJa: 'ブラッキー', hp: 100, typeJa: '悪', stageJa: '1進化',
    nationalDexNumber: 197, weaknessText: '草', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'ブラックバインド', damage: '40',
      effect: '次の相手の番、このワザを受けたたねポケモンはワザが使えない。',
      cost: { '悪': 1 }
    }]
  },
  {
    id: 'A3B-044', nameJa: 'ヤミラミ', hp: 70, typeJa: '悪', stageJa: 'たね',
    nationalDexNumber: 302, weaknessText: '草', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{ name: 'ひっかく', damage: '30', effect: '', cost: { '悪': 1 } }]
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3716);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3712);
assert.equal(report.summary.missingJapaneseDetails, 170);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of cases) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('A3b-037 through A3b-044 Japanese card-detail regressions passed.');
