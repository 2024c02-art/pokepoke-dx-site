'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const end = html.indexOf(';\n    const japaneseCardDetail', start);
assert.ok(start >= 0 && end > start, 'Japanese detail block must exist');
const details = JSON.parse(html.slice(html.indexOf('{', start), end));
const card = details['A1A-032'];

assert.ok(card, 'A1A-032 ミュウex must have a print-level Japanese detail record');
assert.equal(card.nameJa, 'ミュウex');
assert.equal(card.hp, 130);
assert.equal(card.typeJa, '超');
assert.equal(card.stageJa, 'たね');
assert.equal(card.weaknessJa, '悪');
assert.equal(card.retreatCost, 1);
assert.equal(card.detailAvailable, true);
assert.equal(card.identityVerified, true);
assert.equal(card.abilities.length, 0);
assert.equal(card.attacks.length, 2);
assert.deepEqual(card.attacks.map(attack => attack.name), ['サイコショット', 'ゲノムハック']);
assert.equal(card.attacks[0].damage, '20');
assert.deepEqual(card.attacks[0].cost, { '超': 1 });
assert.equal(card.attacks[0].effect, '');
assert.equal(card.attacks[1].damage, '');
assert.deepEqual(card.attacks[1].cost, { '無色': 3 });
assert.equal(card.attacks[1].effect, '相手のバトルポケモンが持っているワザを1つ選び、このワザとして使う。');
assert.equal(card.sourceUrl, 'https://gamevika.com/ja/ptcgp/card/a1a-032-mew-ex');

console.log('A1A-032 Japanese card detail regression passed.');
