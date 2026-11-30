'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-107','グレッグル',453,60,'たね','悪','闘',1,'みんなでしばく','20×','自分の場のポケモンの数ぶんコインを投げ、オモテの数×20ダメージ。',{悪:2},'https://game8.jp/pokemon-tcg-pocket/666851'],
['A2-108','ドクロッグ',454,90,'1進化','悪','闘',2,'みんなでしばく','40×','自分の場のポケモンの数ぶんコインを投げ、オモテの数×40ダメージ。',{悪:2},'https://game8.jp/pokemon-tcg-pocket/666953'],
['A2-111','エアームド',227,80,'たね','鋼','雷',1,'メタルアームズ','20+','このポケモンに「ポケモンのどうぐ」がついているなら、30ダメージ追加。',{鋼:1},'https://game8.jp/pokemon-tcg-pocket/666956'],
['A2-112','レジスチル',379,110,'たね','鋼','炎',2,'メタルクロー',90,'',{鋼:3},'https://game8.jp/pokemon-tcg-pocket/666957']
];
for(const [id,name,dex,hp,stage,type,weak,retreat,attackName,damage,effect,cost,secondary] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.equal(c.secondarySourceUrl,secondary);assert.ok(c.source.includes('not official'),id+' source disclaimer');}
console.log('A2-107, A2-108, A2-111 and A2-112 Japanese card-detail regressions passed.');
