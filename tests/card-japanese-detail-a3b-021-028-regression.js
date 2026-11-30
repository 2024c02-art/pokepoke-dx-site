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
    id: 'A3B-021', nameJa: 'ママンボウ', hp: 110, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 594, weaknessText: '雷', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'みずのはどう', damage: '50',
      effect: '相手のバトルポケモンをねむりにする。',
      cost: { '水': 1, '無': 2 }
    }]
  },
  {
    id: 'A3B-022', nameJa: 'アシマリ', hp: 70, typeJa: '水', stageJa: 'たね',
    nationalDexNumber: 728, weaknessText: '雷', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'みずまき', damage: '30', effect: '', cost: { '水': 1, '無': 1 } }]
  },
  {
    id: 'A3B-023', nameJa: 'オシャマリ', hp: 90, typeJa: '水', stageJa: '1進化',
    nationalDexNumber: 729, weaknessText: '雷', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: false,
    abilities: [],
    attacks: [{ name: 'みずでっぽう', damage: '40', effect: '', cost: { '水': 1, '無': 1 } }]
  },
  {
    id: 'A3B-024', nameJa: 'アシレーヌex', hp: 180, typeJa: '水', stageJa: '2進化',
    nationalDexNumber: 730, weaknessText: '雷', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'], isEx: true,
    abilities: [],
    attacks: [
      {
        name: 'ハイドロポンプ', damage: '40+',
        effect: '追加で水エネルギーが1個ついているなら、40ダメージ追加。',
        cost: { '水': 1 }
      },
      {
        name: 'うたかたのアリア', damage: '100',
        effect: 'このポケモンのHPを20回復。',
        cost: { '水': 3 }
      }
    ]
  },
  {
    id: 'A3B-025', nameJa: 'サンダース', hp: 90, typeJa: '雷', stageJa: '1進化',
    nationalDexNumber: 135, weaknessText: '闘', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'ビギニングボルト', damage: '40+',
      effect: 'この番、このポケモンに進化していたなら、20ダメージ追加。',
      cost: { '雷': 1 }
    }]
  },
  {
    id: 'A3B-026', nameJa: 'バチュル', hp: 40, typeJa: '雷', stageJa: 'たね',
    nationalDexNumber: 595, weaknessText: '闘', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'プチショック', damage: '10',
      effect: 'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',
      cost: { '雷': 1 }
    }]
  },
  {
    id: 'A3B-027', nameJa: 'デンチュラ', hp: 80, typeJa: '雷', stageJa: '1進化',
    nationalDexNumber: 596, weaknessText: '闘', retreatCost: 0,
    retreatEnergyIcons: [], isEx: false,
    abilities: [],
    attacks: [{
      name: 'サンダーショック', damage: '70',
      effect: 'このポケモンからエネルギーをすべてトラッシュ。相手のバトルポケモンをマヒにする。',
      cost: { '雷': 2 }
    }]
  },
  {
    id: 'A3B-028', nameJa: 'エーフィ', hp: 100, typeJa: '超', stageJa: '1進化',
    nationalDexNumber: 196, weaknessText: '悪', retreatCost: 1,
    retreatEnergyIcons: ['無'], isEx: false,
    abilities: [],
    attacks: [{
      name: 'エナジークラッシュ', damage: '20x',
      effect: '相手のポケモン全員のエネルギーの数×20ダメージ。',
      cost: { '超': 1 }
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
  assert.equal(card.weaknessValue, '+20');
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
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3780);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3776);
assert.equal(report.summary.missingJapaneseDetails, 106);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of cases) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('A3b-021 through A3b-028 Japanese card-detail regressions passed.');
