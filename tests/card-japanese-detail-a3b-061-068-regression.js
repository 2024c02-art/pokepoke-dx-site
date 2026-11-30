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

const pokemon = [
  {
    id: 'A3B-061', nameJa: 'タブンネ', hp: 90, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 531, weaknessText: '闘', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'],
    attacks: [{
      name: 'ともだちのわ', damage: '20x',
      effect: '自分のベンチポケモンの数×20ダメージ。',
      cost: { '無': 2 }
    }]
  },
  {
    id: 'A3B-062', nameJa: 'チラーミィ', hp: 70, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 572, weaknessText: '闘', retreatCost: 1,
    retreatEnergyIcons: ['無'],
    attacks: [{ name: 'はたく', damage: '10', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'A3B-063', nameJa: 'チラチーノ', hp: 90, typeJa: '無色', stageJa: '1進化',
    nationalDexNumber: 573, weaknessText: '闘', retreatCost: 1,
    retreatEnergyIcons: ['無'],
    attacks: [{ name: 'ビンタ', damage: '40', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'A3B-064', nameJa: 'ホシガリス', hp: 70, typeJa: '無色', stageJa: 'たね',
    nationalDexNumber: 819, weaknessText: '闘', retreatCost: 1,
    retreatEnergyIcons: ['無'],
    attacks: [{ name: 'かみつく', damage: '30', effect: '', cost: { '無': 2 } }]
  },
  {
    id: 'A3B-065', nameJa: 'ヨクバリス', hp: 120, typeJa: '無色', stageJa: '1進化',
    nationalDexNumber: 820, weaknessText: '闘', retreatCost: 2,
    retreatEnergyIcons: ['無', '無'],
    attacks: [{
      name: 'きょうかまえば', damage: '50+',
      effect: 'このポケモンに「ポケモンのどうぐ」がついているなら、50ダメージ追加。',
      cost: { '無': 3 }
    }]
  }
];

for (const item of pokemon) {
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
  assert.deepEqual(card.abilities, []);
  assert.deepEqual(card.attacks, item.attacks);
  assert.equal(card.trainerTypeJa, null);
  assert.equal(card.cardEffectAvailable, false);
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.isEx, false);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const trainers = [
  {
    id: 'A3B-066', nameJa: 'イーブイのバッグ', trainerTypeJa: 'グッズ',
    cardEffectText: 'このカードは、2つの効果から1つを選んで使う。①この番、自分の「イーブイ」から進化するポケモンが使うワザの、相手のバトルポケモンへのダメージを+10する。②自分の「イーブイ」から進化するポケモン全員のHPを20回復。'
  },
  {
    id: 'A3B-067', nameJa: 'たべのこし', trainerTypeJa: 'ポケモンのどうぐ',
    cardEffectText: '自分の番の終わりに、このカードをつけているポケモンがバトル場にいるなら、そのポケモンのHPを10回復。'
  },
  {
    id: 'A3B-068', nameJa: 'ハウ', trainerTypeJa: 'サポート',
    cardEffectText: 'この番、自分の「ジュナイパーex」「ガオガエンex」「アシレーヌex」が使うワザの、相手のバトルポケモンへのダメージを+30する。'
  }
];

for (const item of trainers) {
  const card = details[item.id];
  assert.ok(card, item.id + ' trainer record exists');
  assert.equal(card.id, item.id);
  assert.equal(card.set, 'A3B');
  assert.equal(card.number, Number(item.id.slice(-3)));
  assert.equal(card.nameJa, item.nameJa);
  assert.equal(card.hp, null);
  assert.equal(card.typeJa, null);
  assert.equal(card.stageJa, null);
  assert.equal(card.nationalDexNumber, null);
  assert.equal(card.weaknessText, null);
  assert.equal(card.weaknessValue, null);
  assert.equal(card.retreatCost, null);
  assert.deepEqual(card.retreatEnergyIcons, []);
  assert.equal(card.trainerTypeJa, item.trainerTypeJa);
  assert.equal(card.cardEffectAvailable, true);
  assert.equal(card.cardEffectText, item.cardEffectText);
  assert.deepEqual(card.abilities, []);
  assert.deepEqual(card.attacks, []);
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.isEx, false);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3665);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3661);
assert.equal(report.summary.missingJapaneseDetails, 221);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of [...pokemon, ...trainers]) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}
console.log('A3b-061 through A3b-068 Japanese Pokémon and Trainer detail regressions passed.');
