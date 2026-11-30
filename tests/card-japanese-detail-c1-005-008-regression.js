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
    id: 'C1-005', nameJa: 'アローラナッシーex', hp: 180, typeJa: '草', stageJa: '1進化',
    nationalDexNumber: 103, weaknessText: '炎', retreatCost: 4,
    retreatEnergyIcons: ['無', '無', '無', '無'], isEx: true,
    abilities: [],
    attacks: [{
      name: 'くびながハンマー', damage: '100',
      effect: '相手のベンチポケモンがランダムに1回選ばれ、選ばれたポケモンにも、50ダメージ。',
      cost: { '草': 3 }
    }]
  },
  {
    id: 'C1-006', nameJa: 'カイロス', hp: 90, typeJa: '草', stageJa: 'たね',
    nationalDexNumber: 127, weaknessText: '炎', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'はさむ', damage: '30', effect: '', cost: { '草': 1 } }]
  },
  {
    id: 'C1-007', nameJa: 'ミツハニー', hp: 50, typeJa: '草', stageJa: 'たね',
    nationalDexNumber: 415, weaknessText: '雷', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'はばたく', damage: '20', effect: '', cost: { '草': 1 } }]
  },
  {
    id: 'C1-008', nameJa: 'ビークイン', hp: 80, typeJa: '草', stageJa: '1進化',
    nationalDexNumber: 416, weaknessText: '雷', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ハニーラッシュ', damage: '50x',
      effect: '自分の手札にある「あまいミツ」をすべて相手に見せ、見せた枚数×50ダメージ。',
      cost: { '草': 2 }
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
  assert.equal(card.cardEffectAvailable, false);
  assert.equal(card.cardEffectText, '');
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id);
  assert.equal(card.source, sourceLabel);
  assert.equal(card.secondarySourceUrl, secondarySourceUrl);
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3752);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3748);
assert.equal(report.summary.missingJapaneseDetails, 134);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-005 through C1-008 Japanese card-detail regressions passed.');
