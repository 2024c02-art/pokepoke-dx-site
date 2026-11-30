'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-101','グラエナ',262,90,'1進化','草',1,'やみのキバ',60,'',{悪:1,無:1},'https://game8.jp/pokemon-tcg-pocket/666948'],
['A2-102','スカンプー',434,70,'たね','闘',1,'ひっかく',10,'',{悪:1},'https://game8.jp/pokemon-tcg-pocket/666849'],
['A2-103','スカタンク',435,100,'1進化','闘',2,'どくガス',50,'相手のバトルポケモンをどくにする。',{悪:1,無:1},'https://game8.jp/pokemon-tcg-pocket/666949'],
['A2-104','ミカルゲ',442,80,'たね','草',1,'うずまくわざわい',null,'相手のポケモン全員に10ダメージ。',{無:1},'https://game8.jp/pokemon-tcg-pocket/666950'],
['A2-105','スコルピ',451,70,'たね','闘',2,'つきさす',30,'',{悪:1,無:1},'https://game8.jp/pokemon-tcg-pocket/666850'],
['A2-106','ドラピオン',452,120,'1進化','闘',3,'クロスポイズン','40×','コインを4回投げ、オモテの数×40ダメージ。オモテが2回以上なら、相手のバトルポケモンをどくにする。',{悪:3},'https://game8.jp/pokemon-tcg-pocket/666952']
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,secondary] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'悪');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.equal(c.secondarySourceUrl,secondary);assert.ok(c.source.includes('not official'),id+' source disclaimer');}
assert.equal(d['A2-104'].weaknessText,'草','Spiritomb weakness uses Grass, corroborated by PocketDecks data and Pokepoke Wiki; Game8 lists Fighting');
assert.equal(d['A2-104'].source.includes('conflicts'),true);
console.log('A2-101 through A2-106 Japanese card-detail regressions passed.');
