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
    id: 'A3B-070', nameJa: 'リーフィア', hp: 90, typeJa: '草', stageJa: '1進化',
    nationalDexNumber: 470, weaknessText: '炎', retreatCost: 2,
    attack: ['リーフブラスト', '10+', 'このポケモンの草エネルギーの数×20ダメージ追加。', { '無': 1 }]
  },
  {
    id: 'A3B-071', nameJa: 'ブースター', hp: 110, typeJa: '炎', stageJa: '1進化',
    nationalDexNumber: 136, weaknessText: '水', retreatCost: 2,
    attack: ['アシストヒーター', '40', '自分のエネルギーゾーンから炎エネルギーを1個出し、ベンチポケモンにつける。', { '炎': 1, '無': 1 }]
  },
  {
    id: 'A3B-072', nameJa: 'シャワーズ', hp: 120, typeJa: '水', stageJa: '1進化',
    nationalDexNumber: 134, weaknessText: '雷', retreatCost: 2,
    attack: ['はかいのうずしお', '70', 'ウラが出るまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。', { '水': 1, '無': 2 }]
  },
  {
    id: 'A3B-073', nameJa: 'グレイシア', hp: 100, typeJa: '水', stageJa: '1進化',
    nationalDexNumber: 471, weaknessText: '鋼', retreatCost: 2,
    attack: ['こおりのやいば', null, '相手のポケモン1匹に50ダメージ。', { '水': 2 }]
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
  assert.deepEqual(card.retreatEnergyIcons, ['無', '無']);
  assert.equal(card.trainerTypeJa, null);
  assert.equal(card.cardEffectAvailable, false);
  assert.deepEqual(card.abilities, []);
  assert.equal(card.attacks.length, 1);
  assert.deepEqual(
    [card.attacks[0].name, card.attacks[0].damage, card.attacks[0].effect, card.attacks[0].cost],
    item.attack,
    item.id + ' exact Japanese attack fields'
  );
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.isEx, false);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const report = audit(html);
assert.equal(report.summary.missingJapaneseDetails, 0);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of cases) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}

console.log('A3b-070 through A3b-073 Japanese card-detail regressions passed.');
