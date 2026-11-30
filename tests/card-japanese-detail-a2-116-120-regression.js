'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-116','ドーミラー',436,60,'たね','鋼','炎',1,'たいあたり',30,'',{鋼:1,無:1}],
['A2-117','ドータクン',437,120,'1進化','鋼','炎',3,'ガードプレス',60,'次の相手の番、このポケモンが受けるワザのダメージを−20する。',{鋼:2,無:1}],
['A2-118','ダイノーズ',476,130,'1進化','鋼','炎',4,'トリプルノーズ','30+','コインを3回投げ、オモテの数×50ダメージ追加。',{鋼:3,無:1}],
['A2-119','ディアルガex',483,150,'たね','鋼','炎',2,['メタルターボ','ヘビーインパクト'],[30,100],['自分のエネルギーゾーンから鋼エネルギーを2個出し、ベンチポケモン1匹につける。',''],[{鋼:2},{鋼:2,無:2}]],
['A2-120','ヒードラン',485,120,'たね','鋼','炎',3,'こうてつタックル',110,'このポケモンにも20ダメージ。',{鋼:3}]
];
for(const [id,name,dex,hp,stage,type,weak,retreat,attackNames,damage,effects,costs] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,id==='A2-119'?2:1);const names=Array.isArray(attackNames)?attackNames:[attackNames],dmg=Array.isArray(damage)?damage:[damage],eff=Array.isArray(effects)?effects:[effects],cost=Array.isArray(costs)?costs:[costs];for(let i=0;i<names.length;i++){assert.equal(c.attacks[i].name,names[i]);assert.equal(c.attacks[i].damage,dmg[i]);assert.equal(c.attacks[i].effect,eff[i]);assert.deepEqual(c.attacks[i].cost,cost[i]);}assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://game8.jp/'),id+' secondary source');assert.ok(c.source.includes('not official'),id+' source disclaimer');}
console.log('A2-116 through A2-120 Japanese card-detail regressions passed.');
