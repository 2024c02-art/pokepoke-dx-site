'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-083','グライガー',207,60,'たね','草',1,'つきさす',20,'',{闘:1},[]],
['A2-084','グライオン',472,100,'1進化','草',2,'アクロバット','20+','コインを2回投げ、オモテの数×20ダメージ追加。',{闘:1},[]],
['A2-085','カポエラー',237,80,'たね','超',1,'かいてんアタック',50,'',{闘:2},[]],
['A2-086','ノズパス',299,70,'たね','草',2,'ぶつかる',30,'',{無:2},[]],
['A2-087','レジロック',377,120,'たね','草',3,'ロックスマッシュ',100,'',{闘:3},[{name:'かたいからだ',[effectKey]:'このポケモンが受けるワザのダメージを-20する。'}]],
['A2-088','ズガイドス',408,90,'1進化','草',2,'ずつき',50,'',{闘:1},[]]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,abilities] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'闘');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-083 through A2-088 Japanese card-detail regressions passed.');
