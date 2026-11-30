'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const end = html.indexOf(';\n    const japaneseCardDetail', start);
assert.ok(start >= 0 && end > start, 'Japanese detail block must exist');
const details = JSON.parse(html.slice(html.indexOf('{', start), end));

const eevee = details['A1A-061'];
assert.ok(eevee, 'A1A-061 イーブイ must have a Japanese print record');
assert.equal(eevee.nameJa, 'イーブイ');
assert.equal(eevee.hp, 60);
assert.equal(eevee.typeJa, '無色');
assert.equal(eevee.stageJa, 'たね');
assert.equal(eevee.weaknessJa, '闘');
assert.equal(eevee.retreatCost, 1);
assert.equal(eevee.detailAvailable, true);
assert.equal(eevee.identityVerified, true);
assert.deepEqual(eevee.abilities, []);
assert.equal(eevee.attacks.length, 1);
assert.equal(eevee.attacks[0].name, 'れんぞくステップ');
assert.equal(eevee.attacks[0].damage, '20×');
assert.deepEqual(eevee.attacks[0].cost, { '無色': 1 });
assert.equal(eevee.attacks[0].effect, 'ウラが出るまでコインを投げ、オモテの数×20ダメージ。');
assert.equal(eevee.sourceUrl, 'https://gamevika.com/ja/ptcgp/card/a1a-061-eevee');

const chatot = details['A1A-062'];
assert.ok(chatot, 'A1A-062 ペラップ must have a Japanese print record');
assert.equal(chatot.nameJa, 'ペラップ');
assert.equal(chatot.hp, 60);
assert.equal(chatot.typeJa, '無色');
assert.equal(chatot.stageJa, 'たね');
assert.equal(chatot.weaknessJa, '雷');
assert.equal(chatot.retreatCost, 1);
assert.equal(chatot.detailAvailable, true);
assert.equal(chatot.identityVerified, true);
assert.deepEqual(chatot.abilities, []);
assert.equal(chatot.attacks.length, 1);
assert.equal(chatot.attacks[0].name, 'ものまね');
assert.equal(chatot.attacks[0].damage, '');
assert.deepEqual(chatot.attacks[0].cost, { '無色': 1 });
assert.equal(chatot.attacks[0].effect, '自分の手札をすべて山札にもどす。相手の手札の枚数ぶん、自分の山札を引く。');
assert.equal(chatot.sourceUrl, 'https://gamevika.com/ja/ptcgp/card/a1a-062-chatot');

console.log('A1A-061 and A1A-062 Japanese card detail regressions passed.');
