'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const expected=[
['A2-095','エルレイドex',475,170,'2進化','超',2,'エナジーブレード','70+','相手のバトルポケモンについているエネルギーの数×20ダメージ追加。',{闘:2}],
['A2-096','ヤミカラス',198,60,'たね','雷',1,'つつく',20,'',{悪:1}],
['A2-097','ドンカラス',430,100,'1進化','雷',1,'ちょくげきひこう',noDamageTemplate.damage,'相手のポケモン1匹に50ダメージ。',{悪:2}],
['A2-098','ニューラ',215,60,'たね','草',1,'ダブルひっかき','20×','コインを2回投げ、オモテの数×20ダメージ。',{悪:1}],
['A2-099','マニューラex',461,140,'1進化','草',1,'スクラッチネイル','30+','相手のバトルポケモンがダメージを受けているなら、40ダメージ追加。',{悪:1}],
['A2-100','ポチエナ',261,60,'たね','草',1,'かみつく',20,'',{悪:1}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'悪');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-095 through A2-100 Japanese card-detail regressions passed.');
