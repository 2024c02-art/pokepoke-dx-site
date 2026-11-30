'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-007','メガヤンマex',469,140,'1進化','雷',1,'エアスラッシュ',120,'このポケモンからエネルギーをランダムに1個トラッシュ。',{無:3}],
['A2-008','ロゼリア',315,70,'たね','炎',1,'チクチクさす',20,'',{草:1}],
['A2-009','ロズレイド',407,100,'1進化','炎',2,'どくのムチ',50,'相手のバトルポケモンをどくにする。',{草:1,無:1}],
['A2-010','ナエトル',387,80,'たね','炎',2,'かみつく',30,'',{草:1,無:1}],
['A2-011','ハヤシガメ',388,100,'1進化','炎',3,'はっぱカッター',60,'',{草:2,無:1}],
['A2-012','ドダイトス',389,160,'2進化','炎',4,'ハードプラント',150,'次の自分の番、このポケモンは「ハードプラント」が使えない。',{草:2,無:2}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){
 const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);
 assert.equal(c.hp,hp);assert.equal(c.typeJa,'草');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);
 assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);
 const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));
}
console.log('A2-007 through A2-012 Japanese card-detail regressions passed.');
