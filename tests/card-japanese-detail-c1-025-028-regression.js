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
    id: 'C1-025', nameJa: 'ホゲータex', hp: 130, typeJa: '炎', stageJa: 'たね',
    nationalDexNumber: 909, weaknessText: '水', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: true,
    abilities: [],
    attacks: [
      { name: 'かみつく', damage: '30', effect: '', cost: { '炎': 1 } },
      {
        name: 'げきおこファイヤー', damage: '50+',
        effect: 'このポケモンがダメージを受けているなら、70ダメージ追加。',
        cost: { '無': 1, '炎': 1 }
      }
    ]
  },
  {
    id: 'C1-026', nameJa: 'カルボウ', hp: 60, typeJa: '炎', stageJa: 'たね',
    nationalDexNumber: 935, weaknessText: '水', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'おにび', damage: '40', effect: '', cost: { '炎': 2 } }]
  },
  {
    id: 'C1-027', nameJa: 'グレンアルマ', hp: 120, typeJa: '炎', stageJa: '1進化',
    nationalDexNumber: 936, weaknessText: '水', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'そこぢから', damage: '130',
      effect: '次の自分の番、このポケモンはワザが使えない。',
      cost: { '炎': 3 }
    }]
  },
  {
    id: 'C1-028', nameJa: 'ソウブレイズ', hp: 120, typeJa: '炎', stageJa: '1進化',
    nationalDexNumber: 937, weaknessText: '水', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'まきかえす', damage: '70+',
      effect: '前の相手の番、ワザのダメージで、自分のポケモンがきぜつしていたなら、70ダメージ追加。',
      cost: { '無': 1, '炎': 2 }
    }]
  }
];

const sourceLabel = 'pokemontcgpocket.app (community database; not official)';
const secondarySourceUrl = 'https://www.pokemontcgpocket.app/ja/set/dual-fusion';
for (const item of expected) {
  const card = details[item.id];
  assert.ok(card, item.id + ' Japanese card detail exists');
  assert.equal(card.id, item.id);
  assert.equal(card.set, 'C1');
  assert.equal(card.number, Number(item.id.slice(-3)));
  for (const [field, value] of Object.entries(item)) {
    if (field !== 'id') assert.deepEqual(card[field], value, item.id + ' ' + field);
  }
  assert.equal(card.weaknessValue, '+20');
  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);
  assert.equal(card.trainerTypeJa, null);
  assert.equal(card.cardEffectAvailable, item.abilities.length > 0);
  assert.equal(card.cardEffectText, '');
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);
  assert.equal(card.source, sourceLabel);
  assert.equal(card.secondarySourceUrl, secondarySourceUrl);
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3704);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3700);
assert.equal(report.summary.missingJapaneseDetails, 182);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-025 through C1-028 Japanese card-detail regressions passed.');
