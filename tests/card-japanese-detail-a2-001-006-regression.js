'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const objectStart = html.indexOf('{', start);
let depth = 0, quote = '', escaped = false, objectEnd = -1;
for (let i = objectStart; i < html.length; i++) {
  const ch = html[i];
  if (quote) { if (escaped) escaped = false; else if (ch === '\\') escaped = true; else if (ch === quote) quote = ''; continue; }
  if (ch === '"' || ch === "'") { quote = ch; continue; }
  if (ch === '{') depth++; else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
}
assert.ok(objectEnd > objectStart);
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));
const expected = [
  ['A2-001','ナゾノクサ',43,60,'たね','炎',1,'ちょっとすいとる',10,'このポケモンのHPを10回復。',{草:1}],
  ['A2-002','クサイハナ',44,80,'1進化','炎',2,'はっぱカッター',30,'',{草:1}],
  ['A2-003','キレイハナ',182,130,'2進化','炎',1,'リーフステップ',80,'',{草:2}],
  ['A2-004','モンジャラ',114,70,'たね','炎',1,'つるのムチ',30,'',{草:1,無:1}],
  ['A2-005','モジャンボ',465,130,'1進化','炎',3,'メガドレイン',90,'このポケモンのHPを30回復。',{草:3,無:1}],
  ['A2-006','ヤンヤンマ',193,50,'たね','雷',1,'はばたく',20,'',{無:1}]
];
for (const [id,name,dex,hp,stage,weakness,retreat,attackName,damage,effect,cost] of expected) {
  const card = details[id];
  assert.ok(card, id + ' embedded record exists');
  assert.equal(card.id,id); assert.equal(card.set,'A2'); assert.equal(card.number,Number(id.slice(-3)));
  assert.equal(card.nameJa,name); assert.equal(card.nationalDexNumber,dex);
  assert.equal(card.hp,hp); assert.equal(card.typeJa,'草'); assert.equal(card.stageJa,stage);
  assert.equal(card.weaknessText,weakness); assert.equal(card.weaknessValue,'+20');
  assert.equal(card.retreatCost,retreat); assert.equal(card.trainerTypeJa,null);
  assert.equal(card.cardEffectAvailable,false); assert.equal(card.cardEffectText,null);
  assert.deepEqual(card.abilities,[]); assert.equal(card.attacks.length,1);
  const attack=card.attacks[0];
  assert.equal(attack.name,attackName); assert.equal(attack.damage,damage);
  assert.equal(attack.effect,effect); assert.deepEqual(attack.cost,cost);
  assert.equal(card.detailAvailable,true); assert.equal(card.identityVerified,true);
  assert.equal(card.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);
  assert.ok(card.secondarySourceUrl.startsWith('https://'));
}
console.log('A2-001 through A2-006 Japanese card-detail regressions passed.');
