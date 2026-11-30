'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-121','フカマル',443,60,'たね','ドラゴン',null,1,'かじる',20,'',{無:1}],
['A2-122','ガバイト',444,90,'1進化','ドラゴン',null,1,'きりさく',60,'',{水:1,闘:1}],
['A2-123','ガブリアス',445,140,'2進化','ドラゴン',null,1,'ドラゴンクロー',100,'',{水:1,闘:1}],
['A2-124','ベロリンガ',108,80,'たね','無色','闘',2,'ベロではたく',50,'',{無:3}],
['A2-125','ベロベルトex',463,160,'1進化','無色','闘',4,'ベロベロラッシュ','100+','ウラが出るまでコインを投げ、オモテの数×40ダメージ追加。',{無:4}],
['A2-126','イーブイ',133,60,'たね','無色','闘',1,'でんこうせっか','10+','コインを1回投げオモテなら、20ダメージ追加。',{無:1}]
];
for(const [id,name,dex,hp,stage,type,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,weak===null?null:'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.attacks.length,1);assert.equal(c.attacks[0].name,attackName);assert.equal(c.attacks[0].damage,damage);assert.equal(c.attacks[0].effect,effect);assert.deepEqual(c.attacks[0].cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://game8.jp/'),id+' secondary source');assert.ok(c.source.includes('not official'),id+' source disclaimer');}
const g=d['A2-123'];assert.equal(g.cardEffectAvailable,true);assert.equal(g.cardEffectText,null);assert.deepEqual(g.abilities,[{name:'あらけずり',effect:'自分の番に、自分の手札を1枚トラッシュするなら、1回使える。自分の山札を1枚引く。'}]);
console.log('A2-121 through A2-126 Japanese card-detail regressions passed.');
