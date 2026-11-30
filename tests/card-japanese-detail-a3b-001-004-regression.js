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
    id: 'A3B-001', nameJa: 'トロピウス', hp: 100, stageJa: 'たね', nationalDexNumber: 357,
    weaknessText: '炎', retreatCost: 2, retreatEnergyIcons: ['無', '無'],
    attacks: [{ name: 'カッターウインド', damage: '60', effect: '', cost: { '無': 3 } }]
  },
  {
    id: 'A3B-002', nameJa: 'リーフィア', hp: 90, stageJa: '1進化', nationalDexNumber: 470,
    weaknessText: '炎', retreatCost: 2, retreatEnergyIcons: ['無', '無'],
    attacks: [{
      name: 'リーフブラスト', damage: '10+',
      effect: 'このポケモンの草エネルギーの数×20ダメージ追加。',
      cost: { '無': 1 }
    }]
  },
  {
    id: 'A3B-003', nameJa: 'アマカジ', hp: 60, stageJa: 'たね', nationalDexNumber: 761,
    weaknessText: '炎', retreatCost: 1, retreatEnergyIcons: ['無'],
    attacks: [{ name: 'はねまわる', damage: '10', effect: '', cost: { '無': 1 } }]
  },
  {
    id: 'A3B-004', nameJa: 'アママイコ', hp: 80, stageJa: '1進化', nationalDexNumber: 762,
    weaknessText: '炎', retreatCost: 2, retreatEnergyIcons: ['無', '無'],
    attacks: [{ name: 'リーフステップ', damage: '40', effect: '', cost: { '草': 1 } }]
  }
];

for (const item of expected) {
  const card = details[item.id];
  assert.ok(card, item.id + ' record exists');
  assert.equal(card.id, item.id);
  assert.equal(card.set, 'A3B');
  assert.equal(card.number, Number(item.id.slice(-3)));
  assert.equal(card.nameJa, item.nameJa);
  assert.equal(card.hp, item.hp);
  assert.equal(card.typeJa, '草');
  assert.equal(card.stageJa, item.stageJa);
  assert.equal(card.nationalDexNumber, item.nationalDexNumber);
  assert.equal(card.weaknessText, item.weaknessText);
  assert.equal(card.weaknessValue, '+20');
  assert.equal(card.retreatCost, item.retreatCost);
  assert.deepEqual(card.retreatEnergyIcons, item.retreatEnergyIcons);
  assert.deepEqual(card.abilities, []);
  assert.deepEqual(card.attacks, item.attacks);
  assert.equal(card.cardEffectAvailable, false);
  assert.equal(card.detailAvailable, true);
  assert.equal(card.identityVerified, true);
  assert.equal(card.isEx, false);
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + item.id.replace('A3B-', 'A3b-'));
  assert.equal(card.source, 'pokemontcgpocket.app (community database; not official)');
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3601);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3597);
assert.equal(report.summary.missingJapaneseDetails, 285);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const item of expected) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === item.id), item.id + ' is no longer missing');
}

console.log('A3b-001 through A3b-004 Japanese card-detail regressions passed.');
