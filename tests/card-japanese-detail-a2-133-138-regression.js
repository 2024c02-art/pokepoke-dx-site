'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-133','ムクバード',397,80,'1進化','無色','雷',1,'つばさでうつ',40,'',{無:2}],
['A2-134','ムクホーク',398,140,'2進化','無色','雷',1,'わしづかみ',80,'次の相手の番、このワザを受けたポケモンはにげるができない。',{無:3}],
['A2-135','ビッパ',399,60,'たね','無色','闘',2,'いかりのまえば',null,'相手のバトルポケモンの残りHPを、半分（切り捨て）にする。',{無:2}],
['A2-136','ビーダル',400,110,'1進化','無色','闘',2,'ころがりタックル',60,'',{無:2}],
['A2-137','ミミロル',427,60,'たね','無色','闘',1,'はねる',10,'',{無:1}],
['A2-138','ミミロップ',428,90,'1進化','無色','闘',1,'とびげり',20,'相手のベンチポケモン1匹にも20ダメージ。',{無:1}]
];
for(const [id,name,dex,hp,stage,type,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);assert.equal(c.attacks[0].name,attackName);assert.equal(c.attacks[0].damage,damage);assert.equal(c.attacks[0].effect,effect);assert.deepEqual(c.attacks[0].cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'),id+' source disclaimer');}
assert.equal(d['A2-136'].secondarySourceUrl,'https://wikiwiki.jp/poke-poke/カード一覧/無色タイプ');
console.log('A2-133 through A2-138 Japanese card-detail regressions passed.');
