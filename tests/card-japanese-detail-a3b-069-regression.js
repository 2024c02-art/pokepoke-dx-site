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

const card = details['A3B-069'];
assert.ok(card, 'A3B-069 record exists');
assert.deepEqual(
  [card.id, card.set, card.number, card.nameJa, card.trainerTypeJa],
  ['A3B-069', 'A3B', 69, 'ボタン', 'サポート'],
  'Penny print identity and Supporter classification'
);
assert.equal(card.cardEffectAvailable, true, 'Penny effect is present');
assert.equal(
  card.cardEffectText,
  '相手の山札からサポート(「ボタン」をのぞく)をランダムに1枚、オモテを見て、相手の山札にもどす。そのサポートの効果を、このカードの効果として使う。',
  'Penny exact Japanese effect'
);
assert.equal(card.hp, null, 'Trainer has no HP');
assert.equal(card.typeJa, null, 'Trainer has no Pokémon type');
assert.equal(card.stageJa, null, 'Trainer has no evolution stage');
assert.equal(card.nationalDexNumber, null, 'Trainer has no National Pokédex number');
assert.equal(card.weaknessText, null, 'Trainer has no Weakness');
assert.equal(card.weaknessValue, null, 'Trainer has no Weakness modifier');
assert.equal(card.retreatCost, null, 'Trainer has no Retreat Cost');
assert.deepEqual(card.abilities, [], 'Trainer has no Ability list');
assert.deepEqual(card.attacks, [], 'Trainer has no attack list');
assert.equal(card.detailAvailable, true, 'Penny detail record is complete');
assert.equal(card.identityVerified, true, 'Penny print identity is verified');
assert.equal(card.sourceUrl, 'https://www.pokemontcgpocket.app/ja/card/A3b-069');
assert.equal(card.secondarySourceUrl, 'https://wikiwiki.jp/poke-poke/%E7%A9%BA%E3%81%A8%E6%B5%B7%E3%81%AE%E5%B0%8E%E3%81%8D');

const report = audit(html);
assert.equal(report.summary.missingJapaneseDetails, 0);
assert.equal(report.summary.duplicateNormalizedDetailIds, 0);
assert.ok(!report.missingJapaneseDetails.some(record => record.id === 'A3B-069'));

console.log('A3b-069 Penny Japanese Trainer detail regression passed.');
