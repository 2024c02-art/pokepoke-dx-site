'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-139','ニャルマー',431,60,'たね','無色','闘',1,'きどる',40,'コインを1回投げウラなら、このワザは失敗。',{無:1}],
['A2-140','ブニャット',432,110,'1進化','無色','闘',3,'じゃまする',60,'相手の手札のオモテをすべて見て、その中からカードを1枚選び、山札にもどす。',{無:3}],
['A2-141','ペラップ',441,70,'たね','無色','雷',1,'みだれづき','20×','コインを3回投げ、オモテの数×20ダメージ。',{無:1}],
['A2-142','スピンロトム',479,80,'たね','無色','雷',1,'せんぷう',null,'コインを1回投げオモテなら、相手のバトルポケモンを手札にもどす。',{無:2}],
['A2-143','レジギガス',486,140,'たね','無色','闘',4,'レイジングハンマー','50+','このポケモンが受けているダメージぶん、ダメージ追加。',{無:4}]
];
for(const [id,name,dex,hp,stage,type,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);assert.equal(c.attacks[0].name,attackName);assert.equal(c.attacks[0].damage,damage);assert.equal(c.attacks[0].effect,effect);assert.deepEqual(c.attacks[0].cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'),id+' source disclaimer');}
const fossilText='このカードは、HP40の無色タイプのたねポケモンとして、場に出すことができる。自分の番の中でなら、場に出ているこのカードをトラッシュしてよい。このカードはにげるができない。';
for(const id of ['A2-144','A2-145']){const c=d[id];assert.equal(c.hp,40);assert.equal(c.typeJa,'無色');assert.equal(c.stageJa,'たね');assert.equal(c.nationalDexNumber,null);assert.equal(c.trainerTypeJa,'グッズ');assert.equal(c.cardEffectAvailable,true);assert.equal(c.cardEffectText,fossilText);assert.equal(c.weaknessText,null);assert.equal(c.weaknessValue,null);assert.equal(c.retreatCost,null);assert.deepEqual(c.retreatEnergyIcons,[]);assert.deepEqual(c.abilities,[]);assert.deepEqual(c.attacks,[]);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);}
console.log('A2-139 through A2-145 Japanese card-detail regressions passed.');
