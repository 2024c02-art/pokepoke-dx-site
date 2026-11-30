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
    id: 'A3B-045', nameJa: 'チョロネコ', hp: 60, typeJa: '悪', stageJa: 'たね',
    nationalDexNumber: 509, weaknessText: '草', weaknessValue: '+20', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'じゃれおとす', damage: null,
      effect: '相手のバトルポケモンから「ポケモンのどうぐ」をトラッシュ。',
      cost: { '悪': 1 }
    }]
  },
  {
    id: 'A3B-046', nameJa: 'レパルダス', hp: 90, typeJa: '悪', stageJa: '1進化',
    nationalDexNumber: 510, weaknessText: '草', weaknessValue: '+20', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'スラッシュクロー', damage: '70', effect: '', cost: { '悪': 2 } }]
  },
  {
    id: 'A3B-047', nameJa: 'クチート', hp: 70, typeJa: '鋼', stageJa: 'たね',
    nationalDexNumber: 303, weaknessText: '炎', weaknessValue: '+20', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'まんりきばさみ', damage: '30',
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '鋼': 1, '無': 1 }
    }]
  },
  {
    id: 'A3B-048', nameJa: 'トゲデマル', hp: 80, typeJa: '鋼', stageJa: 'たね',
    nationalDexNumber: 777, weaknessText: '炎', weaknessValue: '+20', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{
      name: 'さかだつトゲ', damage: '30',
      effect: '次の相手の番、このポケモンがワザのダメージを受けたとき、ワザを使ったポケモンに30ダメージ。',
      cost: { '鋼': 2 }
    }]
  },
  {
    id: 'A3B-049', nameJa: 'メルタン', hp: 60, typeJa: '鋼', stageJa: 'たね',
    nationalDexNumber: 808, weaknessText: '炎', weaknessValue: '+20', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'ずつき', damage: '20', effect: '', cost: { '鋼': 1 } }]
  },
  {
    id: 'A3B-050', nameJa: 'メルメタル', hp: 140, typeJa: '鋼', stageJa: '1進化',
    nationalDexNumber: 809, weaknessText: '闘', weaknessValue: '+20', retreatCost: 4,
    retreatEnergyIcons: ['無', '無', '無', '無'], isEx: false, abilities: [],
    attacks: [{ name: 'メガトンパンチ', damage: '90', effect: '', cost: { '鋼': 3 } }]
  },
  {
    id: 'A3B-051', nameJa: 'ミニリュウ', hp: 60, typeJa: 'ドラゴン', stageJa: 'たね',
    nationalDexNumber: 147, weaknessText: null, weaknessValue: null, retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'たたく', damage: '20', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'A3B-052', nameJa: 'ハクリュー', hp: 90, typeJa: 'ドラゴン', stageJa: '1進化',
    nationalDexNumber: 148, weaknessText: null, weaknessValue: null, retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, abilities: [],
    attacks: [{ name: 'たきのぼり', damage: '60', effect: '', cost: { '水': 1, '雷': 1 } }]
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
  assert.equal(card.weaknessValue, item.weaknessValue);
  assert.equal(card.retreatCost, item.retreatCost);
  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);
  assert.deepEqual(card.abilities, item.abilities);
  assert.deepEqual(card.attacks, item.attacks);
  assert.equal(card.cardEffectAvailable, false);
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.isEx, item.isEx);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3756);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3752);
assert.equal(report.summary.missingJapaneseDetails, 130);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of cases) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('A3b-045 through A3b-052 Japanese card-detail regressions passed.');
