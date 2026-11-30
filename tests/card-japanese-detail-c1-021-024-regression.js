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
    id: 'C1-021', nameJa: 'エンニュート', hp: 90, typeJa: '炎', stageJa: '1進化',
    nationalDexNumber: 758, weaknessText: '水', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'ヒートブラスト', damage: '70', effect: '', cost: { '炎': 2 } }]
  },
  {
    id: 'C1-022', nameJa: 'ヒバニー', hp: 50, typeJa: '炎', stageJa: 'たね',
    nationalDexNumber: 813, weaknessText: '水', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ラビットジャンプ', damage: '20x',
      effect: 'コインを2回投げ、オモテの数×20ダメージ。',
      cost: { '無': 1 }
    }]
  },
  {
    id: 'C1-023', nameJa: 'ラビフット', hp: 70, typeJa: '炎', stageJa: '1進化',
    nationalDexNumber: 814, weaknessText: '水', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [{
      name: 'ジャンピングコーチ',
      effect: 'このポケモンがいるかぎり、自分のポケモンが使うワザ「ラビットジャンプ」で投げるコインの数を、3回多くする。'
    }],
    attacks: [{ name: 'ずつき', damage: '30', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'C1-024', nameJa: 'エースバーン', hp: 140, typeJa: '炎', stageJa: '2進化',
    nationalDexNumber: 815, weaknessText: '水', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'スピニングキック', damage: '100',
      effect: 'このポケモンにも20ダメージ。',
      cost: { '炎': 2 }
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3776);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3772);
assert.equal(report.summary.missingJapaneseDetails, 110);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-021 through C1-024 Japanese card-detail regressions passed.');
