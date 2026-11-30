'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const coverageTestPath = path.join(root, 'tests/card-japanese-detail-coverage-regression.js');
let html = fs.readFileSync(htmlPath, 'utf8');
const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
assert.ok(start >= 0);
const objectStart = html.indexOf('{', start);
let depth = 0, quote = '', escaped = false, objectEnd = -1;
for (let i = objectStart; i < html.length; i++) {
  const ch = html[i];
  if (quote) {
    if (escaped) escaped = false;
    else if (ch === '\\') escaped = true;
    else if (ch === quote) quote = '';
    continue;
  }
  if (ch === '"' || ch === "'") { quote = ch; continue; }
  if (ch === '{') depth++;
  else if (ch === '}' && --depth === 0) { objectEnd = i; break; }
}
assert.ok(objectEnd > objectStart);
const details = JSON.parse(html.slice(objectStart, objectEnd + 1));

const cards = [
  {
    id:'A2-001', name:'ナゾノクサ', dex:43, hp:60, stage:'たね', weakness:'炎', retreat:1,
    template:'A1A-004', attacks:[{name:'ちょっとすいとる',damage:10,effect:'このポケモンのHPを10回復。',cost:{草:1}}],
    secondary:'https://gamevika.com/ja/ptcgp/card/a2-001-oddish'
  },
  {
    id:'A2-002', name:'クサイハナ', dex:44, hp:80, stage:'1進化', weakness:'炎', retreat:2,
    template:'A1A-005', attacks:[{name:'はっぱカッター',damage:30,effect:'',cost:{草:1}}],
    secondary:'https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98'
  },
  {
    id:'A2-003', name:'キレイハナ', dex:182, hp:130, stage:'2進化', weakness:'炎', retreat:1,
    template:'A1A-006', attacks:[{name:'リーフステップ',damage:80,effect:'',cost:{草:2}}],
    secondary:'https://wikiwiki.jp/poke-poke/%E3%82%AD%E3%83%AC%E3%82%A4%E3%83%8F%E3%83%8A'
  },
  {
    id:'A2-004', name:'モンジャラ', dex:114, hp:70, stage:'たね', weakness:'炎', retreat:1,
    template:'A1A-004', attacks:[{name:'つるのムチ',damage:30,effect:'',cost:{草:1,無:1}}],
    secondary:'https://gamevika.com/ja/ptcgp/card/a2-004-tangela'
  },
  {
    id:'A2-005', name:'モジャンボ', dex:465, hp:130, stage:'1進化', weakness:'炎', retreat:3,
    template:'A1A-005', attacks:[{name:'メガドレイン',damage:90,effect:'このポケモンのHPを30回復。',cost:{草:3,無:1}}],
    secondary:'https://gamevika.com/ja/ptcgp/card/a2-005-tangrowth'
  },
  {
    id:'A2-006', name:'ヤンヤンマ', dex:193, hp:50, stage:'たね', weakness:'雷', retreat:1,
    template:'A1A-004', attacks:[{name:'はばたく',damage:20,effect:'',cost:{無:1}}],
    secondary:'https://gamevika.com/ja/ptcgp/card/a2-006-yanma'
  }
];

for (const card of cards) {
  assert.equal(details[card.id], undefined, card.id + ' must not already be present');
  const base = details[card.template];
  assert.ok(base && base.detailAvailable && base.identityVerified, 'verified template record required');
  const record = JSON.parse(JSON.stringify(base));
  record.id = card.id;
  record.set = 'A2';
  record.number = Number(card.id.split('-')[1]);
  record.nameJa = card.name;
  record.hp = card.hp;
  record.typeJa = '草';
  record.stageJa = card.stage;
  record.nationalDexNumber = card.dex;
  record.weaknessText = card.weakness;
  record.weaknessValue = '+20';
  record.trainerTypeJa = null;
  record.cardEffectAvailable = false;
  record.cardEffectText = null;
  record.retreatCost = card.retreat;
  record.abilities = [];
  record.attacks = card.attacks;
  record.detailAvailable = true;
  record.identityVerified = true;
  record.sourceUrl = 'https://www.pokemontcgpocket.app/ja/card/' + card.id;
  record.source = 'pokemontcgpocket.app (community card database; not official)';
  record.secondarySourceUrl = card.secondary;
  details[card.id] = record;
}
html = html.slice(0, objectStart) + JSON.stringify(details, null, 4) + html.slice(objectEnd + 1);
fs.writeFileSync(htmlPath, html);

let coverage = fs.readFileSync(coverageTestPath, 'utf8');
const counts = [
  ['summary.embeddedJapaneseDetailRecords','3053','3059'],
  ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3048','3054'],
  ['summary.missingJapaneseDetails','834','828']
];
for (const [label,before,after] of counts) {
  const old = 'assert.equal(' + label + ', ' + before + ')';
  assert.ok(coverage.includes(old), 'baseline count assertion not found: ' + old);
  coverage = coverage.replace(old, 'assert.equal(' + label + ', ' + after + ')');
}
fs.writeFileSync(coverageTestPath, coverage);

const regression = `'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const html = fs.readFileSync('index.html', 'utf8');
const start = html.indexOf('const JAPANESE_CARD_DETAILS = ');
const objectStart = html.indexOf('{', start);
let depth = 0, quote = '', escaped = false, objectEnd = -1;
for (let i = objectStart; i < html.length; i++) {
  const ch = html[i];
  if (quote) { if (escaped) escaped = false; else if (ch === '\\\\') escaped = true; else if (ch === quote) quote = ''; continue; }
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
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-001-006-regression.js'),regression);

const { audit } = require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report = audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3059);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3054);
assert.equal(report.summary.missingJapaneseDetails,828);
for (const card of cards) assert.ok(!report.missingJapaneseDetails.some(x=>x.id===card.id),card.id+' audit covered');
console.log('A2-001 through A2-006 applied; audit summary: '+JSON.stringify(report.summary));
