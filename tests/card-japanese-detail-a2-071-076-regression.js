'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-071','サマヨール',355,90,'1進化','悪',1,'サイコパンチ',50,'',{超:1,無:2},[]],
['A2-072','ヨノワール',477,130,'2進化','悪',1,'ソウルイート',70,'',{超:1,無:2},[{name:'シャドーホール',[effectKey]:'自分の番に何回でも使える。ダメージを受けている自分のポケモンを1匹選び、選んだポケモンが受けているダメージをすべて、このポケモンに移し替える。'}]],
['A2-073','フワンテ',425,50,'たね','雷',1,'ふくらむ',10,'次の相手の番、このポケモンが受けるワザのダメージを-20する。',{超:1},[]],
['A2-074','フワライド',426,100,'1進化','雷',1,'バルーンアタック',60,'',{超:2},[]],
['A2-075','ユクシー',480,70,'たね','悪',1,'マインドブースト',20,'自分のエネルギーゾーンから超エネルギーを1個出し、「エムリット」または「アグノム」につける。',{超:1},[]],
['A2-076','エムリット',481,70,'たね','悪',1,'ゴッドブラスト',160,'このワザは、自分のベンチに「ユクシー」「アグノム」がいるときにしか使えない。このポケモンからエネルギーをすべてトラッシュ。',{超:3},[]]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,abilities] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'超');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-071 through A2-076 Japanese card-detail regressions passed.');
