'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-127','ポリゴン',137,60,'たね','無色','闘',1,'ビーム',20,'',{無:1}],
['A2-128','ポリゴン2',233,80,'1進化','無色','闘',1,'かくばる',30,'',{無:1}],
['A2-129','ポリゴンZ',474,140,'2進化','無色','闘',2,'バグビーム',80,'相手の次に発生するエネルギーのタイプを草、炎、水、雷、超、闘、悪、鋼の中からランダムな1つに変える。',{無:3}],
['A2-130','エイパム',190,60,'たね','無色','闘',1,'しっぽパンチ',20,'',{無:1}],
['A2-131','エテボース',424,90,'1進化','無色','闘',1,'ダブルアタック','40×','コインを2回投げ、オモテの数×40ダメージ。',{無:1}],
['A2-132','ムックル',396,50,'たね','無色','雷',1,'ついばむ',20,'ダメージを与える前に、相手のバトルポケモンから「ポケモンのどうぐ」をトラッシュ。',{無:1}]
];
for(const [id,name,dex,hp,stage,type,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);assert.equal(c.attacks[0].name,attackName);assert.equal(c.attacks[0].damage,damage);assert.equal(c.attacks[0].effect,effect);assert.deepEqual(c.attacks[0].cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'),id+' source disclaimer');}
assert.equal(d['A2-130'].secondarySourceUrl,'https://gamevika.com/ja/ptcgp/card/a2-130-aipom');
assert.equal(d['A2-132'].secondarySourceUrl,'https://game8.jp/pokemon-tcg-pocket/666860');
console.log('A2-127 through A2-132 Japanese card-detail regressions passed.');
