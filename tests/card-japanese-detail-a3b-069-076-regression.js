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

const reprints = [
  ['A3B-070', 'A3B-002', 'リーフィア'],
  ['A3B-071', 'A3B-008', 'ブースター'],
  ['A3B-072', 'A3B-016', 'シャワーズ'],
  ['A3B-073', 'A3B-017', 'グレイシア'],
  ['A3B-074', 'A3B-025', 'サンダース'],
  ['A3B-075', 'A3B-028', 'エーフィ'],
  ['A3B-076', 'A3B-033', 'ニンフィア']
];
const fields = [
  'nameJa', 'hp', 'typeJa', 'stageJa', 'nationalDexNumber',
  'weaknessText', 'weaknessValue', 'trainerTypeJa',
  'cardEffectAvailable', 'cardEffectText', 'retreatCost',
  'retreatEnergyIcons', 'abilities', 'attacks',
  'detailAvailable', 'identityVerified', 'isEx', 'source'
];

for (const [id, baseId, name] of reprints) {
  const card = details[id];
  const base = details[baseId];
  assert.ok(card, id + ' alternate-art record exists');
  assert.ok(base && base.detailAvailable && base.identityVerified, baseId + ' verified base record exists');
  assert.equal(card.id, id);
  assert.equal(card.set, 'A3B');
  assert.equal(card.number, Number(id.slice(-3)));
  assert.equal(card.nameJa, name);
  assert.equal(base.nameJa, name);
  for (const field of fields) {
    assert.deepEqual(card[field], base[field], id + ' ' + field + ' must match verified base ' + baseId);
  }
  assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/' + id.replace('A3B-', 'A3b-'));
  assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');
}

const button = details['A3B-069'];
assert.ok(button, 'A3B-069 Button record exists');
assert.equal(button.id, 'A3B-069');
assert.equal(button.set, 'A3B');
assert.equal(button.number, 69);
assert.equal(button.nameJa, 'ボタン');
assert.equal(button.hp, null);
assert.equal(button.typeJa, null);
assert.equal(button.stageJa, null);
assert.equal(button.nationalDexNumber, null);
assert.equal(button.weaknessText, null);
assert.equal(button.weaknessValue, null);
assert.equal(button.retreatCost, null);
assert.deepEqual(button.retreatEnergyIcons, []);
assert.equal(button.trainerTypeJa, 'サポート');
assert.equal(button.cardEffectAvailable, true);
assert.equal(button.cardEffectText, '相手の山札からサポート(「ボタン」をのぞく)をランダムに1枚、オモテを見て、相手の山札にもどす。そのサポートの効果を、このカードの効果として使う。');
assert.deepEqual(button.abilities, []);
assert.deepEqual(button.attacks, []);
assert.equal(button.detailAvailable, true);
assert.equal(button.identityVerified, true);
assert.equal(button.isEx, false);
assert.equal(button.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/A3b-069');
assert.equal(button.source, 'pokemontcgpocket.app (community database; not official)');
assert.equal(button.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');

const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords, 3716);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails, 3712);
assert.equal(report.summary.missingJapaneseDetails, 170);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
for (const id of ['A3B-069', ...reprints.map(item => item[0])]) {
  assert.ok(!report.missingJapaneseDetails.some(record => record.id === id), id + ' is no longer missing');
}
console.log('A3b-069 through A3b-076 Button and alternate-art detail regressions passed.');
