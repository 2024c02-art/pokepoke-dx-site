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
    id: 'C1-109', nameJa: 'ポリゴン2', hp: 90, typeJa: '無色', stageJa: '1進化',
    nationalDexNumber: 233, weaknessText: '闘', weaknessValue: '+20',
    retreatCost: 2, retreatEnergyIcons: ['無', '無'], isEx: false, abilities: [],
    attacks: [{ name: 'たいあたり', damage: '30', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'C1-110', nameJa: 'ポリゴンZ', hp: 130, typeJa: '無色', stageJa: '2進化',
    nationalDexNumber: 474, weaknessText: '闘', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'オーバースマッシュ', damage: '50',
      effect: '次の自分の番、このポケモンの「オーバースマッシュ」のダメージを+50する。',
      cost: { '無': 1 }
    }]
  },
  {
    id: 'C1-111', nameJa: 'カビゴン', hp: 130, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 143, weaknessText: '闘', weaknessValue: '+20',
    retreatCost: 3, retreatEnergyIcons: ['無', '無', '無'], isEx: false, abilities: [],
    attacks: [{
      name: 'のしかかり', damage: '80',
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '無': 4 }
    }]
  },
  {
    id: 'C1-112', nameJa: 'ザングース', hp: 80, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 335, weaknessText: '闘', weaknessValue: '+20',
    retreatCost: 1, retreatEnergyIcons: ['無'], isEx: false,
    abilities: [{
      name: 'めんえき',
      effect: 'このポケモンは特殊状態にならない。'
    }],
    attacks: [{ name: 'ツメできりさく', damage: '30', effect: '', cost: { '無': 1 } }]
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3784);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3780);
assert.equal(report.summary.missingJapaneseDetails, 102);
assert.equal(report.summary.embeddedDetailCoveragePercent, 97.37);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.deepEqual(report.duplicateNormalizedDetailIds, []);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-109 through C1-112 Japanese card-detail regressions passed.');