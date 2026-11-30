'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-089','ラムパルド',409,150,'2進化','草',2,'もろはのずつき',130,'このワザのダメージで、相手のポケモンがきぜつしたなら、このポケモンにも50ダメージ。',{闘:1}],
['A2-090','ミノマダム',413,120,'1進化','草',2,'ランドクラッシュ',70,'',{闘:1,無:2}],
['A2-091','リオル',448,60,'たね','超',1,'ジャブ',20,'',{闘:1}],
['A2-092','ルカリオ',449,110,'1進化','超',1,'オーラスフィア',60,'相手のベンチポケモン1匹にも20ダメージ。',{闘:2}],
['A2-093','ヒポポタス',450,80,'たね','草',2,'ころがりタックル',60,'',{闘:2}],
['A2-094','カバルドン',450,140,'1進化','草',4,'グラウンドプレス',120,'',{闘:3}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'闘');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-089 through A2-094 Japanese card-detail regressions passed.');
