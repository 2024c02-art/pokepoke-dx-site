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
    id: 'C1-013', nameJa: 'ゲノセクト', hp: 110, typeJa: '草', stageJa: 'たね',
    nationalDexNumber: 649, weaknessText: '炎', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'シグナルビーム', damage: '60',
      effect: '相手のバトルポケモンをこんらんにする。',
      cost: { '草': 1, '無': 2 }
    }]
  },
  {
    id: 'C1-014', nameJa: 'アブリー', hp: 30, typeJa: '草', stageJa: 'たね',
    nationalDexNumber: 742, weaknessText: '炎', retreatCost: 0,
    retreatEnergyIcons: [], isEx: false,
    abilities: [],
    attacks: [{ name: 'むしくい', damage: '20', effect: '', cost: { '草': 1 } }]
  },
  {
    id: 'C1-015', nameJa: 'アブリボン', hp: 70, typeJa: '草', stageJa: '1進化',
    nationalDexNumber: 743, weaknessText: '炎', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [{
      name: 'みつあつめ',
      effect: '自分の番に1回使える。レンタルカードの「あまいミツ」を1枚、手札に加える。'
    }],
    attacks: [{ name: 'むしのさざめき', damage: '40', effect: '', cost: { '草': 1 } }]
  },
  {
    id: 'C1-016', nameJa: 'ヒトカゲ', hp: 60, typeJa: '炎', stageJa: 'たね',
    nationalDexNumber: 4, weaknessText: '水', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ひのこ', damage: '50',
      effect: 'このポケモンから炎エネルギーを1個トラッシュ。',
      cost: { '炎': 1, '無': 1 }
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3708);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3704);
assert.equal(report.summary.missingJapaneseDetails, 178);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('C1-013 through C1-016 Japanese card-detail regressions passed.');
