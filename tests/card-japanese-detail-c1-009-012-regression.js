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
    id: 'C1-009', nameJa: 'シキジカ', hp: 60, typeJa: '草', stageJa: 'たね',
    nationalDexNumber: 585, weaknessText: '炎', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'はねまわる', damage: '40', effect: '', cost: { '草': 1, '無': 1 } }]
  },
  {
    id: 'C1-010', nameJa: 'メブキジカ', hp: 120, typeJa: '草', stageJa: '1進化',
    nationalDexNumber: 586, weaknessText: '炎', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'らくようタックル', damage: '100',
      effect: 'このポケモンから草エネルギーを1個トラッシュ。',
      cost: { '草': 1, '無': 2 }
    }]
  },
  {
    id: 'C1-011', nameJa: 'タマゲタケ', hp: 60, typeJa: '草', stageJa: 'たね',
    nationalDexNumber: 590, weaknessText: '炎', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'たたく', damage: '20', effect: '', cost: { '草': 1 } }]
  },
  {
    id: 'C1-012', nameJa: 'モロバレル', hp: 100, typeJa: '草', stageJa: '1進化',
    nationalDexNumber: 591, weaknessText: '炎', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'おどろかす', damage: '50',
      effect: '相手の手札からランダムに1枚、オモテを見て、山札にもどす。',
      cost: { '草': 1, '無': 1 }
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3772);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3768);
assert.equal(report.summary.missingJapaneseDetails, 114);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-009 through C1-012 Japanese card-detail regressions passed.');
