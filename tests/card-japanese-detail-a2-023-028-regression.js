'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const expected=[
['A2-023','ブーバー',126,80,'たね','水',2,'もえあがる',noDamageTemplate.damage,'自分のエネルギーゾーンから炎エネルギーを1個出し、このポケモンにつける。',{炎:1}],
['A2-024','ブーバーン',467,130,'1進化','水',3,'バーストインフェルノ',100,'相手のバトルポケモンをやけどにする。',{炎:4}],
['A2-025','マグマッグ',218,70,'たね','水',2,'ほのお',20,'',{炎:1}],
['A2-026','マグカルゴ',219,120,'1進化','水',3,'やきこがす',30,'相手のバトルポケモンをやけどにする。',{炎:1,無:1}],
['A2-027','ヒコザル',390,60,'たね','水',1,'ひっかく',20,'',{炎:1}],
['A2-028','モウカザル',391,80,'1進化','水',1,'ほのおパンチ',30,'',{炎:1}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'炎');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-023 through A2-028 Japanese card-detail regressions passed.');
