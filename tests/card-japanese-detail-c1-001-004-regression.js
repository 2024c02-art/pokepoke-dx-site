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
    id: 'C1-001', nameJa: 'フシギダネ', hp: 70, typeJa: '草', stageJa: 'たね',
    nationalDexNumber: 1, weaknessText: '炎', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'やどりぎのタネ', damage: '30',
      effect: 'このポケモンのHPを10回復。',
      cost: { '草': 1, '無': 1 }
    }]
  },
  {
    id: 'C1-002', nameJa: 'フシギソウ', hp: 100, typeJa: '草', stageJa: '1進化',
    nationalDexNumber: 2, weaknessText: '炎', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'リーフドレイン', damage: '50',
      effect: 'このポケモンのHPを20回復。',
      cost: { '草': 1, '無': 2 }
    }]
  },
  {
    id: 'C1-003', nameJa: 'フシギバナ', hp: 150, typeJa: '草', stageJa: '2進化',
    nationalDexNumber: 3, weaknessText: '炎', retreatCost: 3,
    retreatEnergyIcons: ['無', '無', '無'], isEx: false,
    abilities: [{
      name: 'サニーヒール',
      effect: '自分の番に1回使える。自分のバトルポケモンのHPを30回復。'
    }],
    attacks: [{
      name: 'ソーラービーム', damage: '90',
      effect: '', cost: { '草': 1, '無': 3 }
    }]
  },
  {
    id: 'C1-004', nameJa: 'タマタマ', hp: 60, typeJa: '草', stageJa: 'たね',
    nationalDexNumber: 102, weaknessText: '炎', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ひとやすみ', damage: null,
      effect: 'このポケモンのHPを20回復。',
      cost: { '無': 1 }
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
console.log('C1-001 through C1-004 Japanese card-detail regressions passed.');
