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
    id: 'A3B-053', nameJa: 'カイリューex', hp: 180, typeJa: 'ドラゴン', stageJa: '2進化',
    nationalDexNumber: 149, weaknessText: null, weaknessValue: null, retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: true, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'ギガインパクト', damage: '180',
      effect: '次の自分の番、このポケモンはワザが使えない。',
      cost: { '水': 1, '雷': 1, '無': 1 }
    }]
  },
  {
    id: 'A3B-054', nameJa: 'ジジーロン', hp: 100, typeJa: 'ドラゴン', stageJa: 'たね',
    nationalDexNumber: 780, weaknessText: null, weaknessValue: null, retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'りゅうのいぶき', damage: '70',
      effect: 'コインを1回投げウラなら、このワザは失敗。オモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '無': 2 }
    }]
  },
  {
    id: 'A3B-055', nameJa: 'イーブイ', hp: 60, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 133, weaknessText: '闘', weaknessValue: '+20', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'もってくる', damage: null,
      effect: '自分の山札を1枚引く。',
      cost: { '無': 1 }
    }]
  },
  {
    id: 'A3B-056', nameJa: 'イーブイex', hp: 90, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 133, weaknessText: '闘', weaknessValue: '+20', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: true, cardEffectAvailable: true,
    abilities: [{
      name: 'ブイブイしんか',
      effect: 'このポケモンは、「イーブイ」から進化するカードを手札から出して、このポケモンにのせて進化できる。(最初の自分の番や、出したばかりの番には進化できない。)'
    }],
    attacks: [{ name: 'かみつく', damage: '30', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'A3B-057', nameJa: 'カビゴンex', hp: 160, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 143, weaknessText: '闘', weaknessValue: '+20', retreatCost: 4,
    retreatEnergyIcons: ['無', '無', '無', '無'], isEx: true, cardEffectAvailable: true,
    abilities: [{
      name: 'ほおばりぐせ',
      effect: '自分の番の終わりに、このポケモンがバトル場にいるなら、このポケモンのHPを20回復。'
    }],
    attacks: [{
      name: 'たおれこみパンチ', damage: '130',
      effect: 'このポケモンをねむりにする。',
      cost: { '無': 4 }
    }]
  },
  {
    id: 'A3B-058', nameJa: 'エイパム', hp: 60, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 190, weaknessText: '闘', weaknessValue: '+20', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'ダブルアタック', damage: '20x',
      effect: 'コインを2回投げ、オモテの数×20ダメージ。',
      cost: { '無': 1 }
    }]
  },
  {
    id: 'A3B-059', nameJa: 'エテボース', hp: 90, typeJa: '無色', stageJa: '1進化',
    nationalDexNumber: 424, weaknessText: '闘', weaknessValue: '+20', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: true,
    abilities: [{
      name: 'テールキャッチ',
      effect: '自分の番に1回使える。自分の山札から「ポケモンのどうぐ」をランダムに1枚、手札に加える。'
    }],
    attacks: [{ name: 'どつく', damage: '50', effect: '', cost: { '無': 2 } }]
  },
  {
    id: 'A3B-060', nameJa: 'ペラップ', hp: 70, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 441, weaknessText: '雷', weaknessValue: '+20', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false, cardEffectAvailable: false,
    abilities: [],
    attacks: [{
      name: 'おんち', damage: '10',
      effect: '相手のバトルポケモンをこんらんにする。',
      cost: { '無': 1 }
    }]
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
  assert.equal(card.cardEffectAvailable, item.cardEffectAvailable);
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.isEx, item.isEx);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3744);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3740);
assert.equal(report.summary.missingJapaneseDetails, 142);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of cases) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('A3b-053 through A3b-060 Japanese card-detail regressions passed.');
