'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const pokemon=[
['A2a-061','ギラティナ',487,120,'ドラゴン','たね',null,4,[],[{name:'クライシスダイブ',damage:120,effect:'このポケモンからエネルギーをランダムに2個トラッシュ。',cost:{草:1,超:1,無:1}}]],
['A2a-062','イーブイ',133,60,'無色','たね','闘',1,[],[{name:'しっぽではたく',damage:30,effect:'',cost:{無:2}}]],
['A2a-063','カビゴン',143,140,'無色','たね','闘',4,[],[{name:'たおれこむ',damage:100,effect:'このポケモンをねむりにする。',cost:{無:4}}]],
['A2a-064','ホーホー',163,60,'無色','たね','雷',1,[],[{name:'つつく',damage:20,effect:'',cost:{無:1}}]],
['A2a-065','ヨルノズク',164,100,'無色','1進化','雷',1,[],[{name:'サイレントウイング',damage:50,effect:'相手の手札のオモテをすべて見る。',cost:{無:2}}]],
['A2a-066','ムックル',396,60,'無色','たね','雷',1,[],[{name:'かっくう',damage:20,effect:'',cost:{無:1}}]],
['A2a-067','ムクバード',397,80,'無色','1進化','雷',1,[],[{name:'つばさでうつ',damage:30,effect:'',cost:{無:1}}]],
['A2a-068','ムクホーク',398,150,'無色','2進化','雷',2,[],[{name:'ブレイブバード',damage:130,effect:'このポケモンにも20ダメージ。',cost:{無:3}}]],
['A2a-069','シェイミ',492,70,'無色','たね','雷',1,[{name:'スカイサポート',effect:'このポケモンがベンチにいるかぎり、自分のバトル場のたねポケモンのにげるためのエネルギーを、1個少なくする。'}],[{name:'はばたく',damage:30,effect:'',cost:{無:2}}]],
['A2a-070','アルセウス',493,120,'無色','たね','闘',2,[],[{name:'パワーブラスト',damage:100,effect:'このポケモンからエネルギーをランダムに1個トラッシュ。',cost:{無:4}}]],
['A2a-071','アルセウスex',493,140,'無色','たね','闘',2,[{name:'しんわのかがやき',effect:'このポケモンは特殊状態にならない。'}],[{name:'アルティメットフォース',damage:'70+',effect:'自分のベンチポケモンの数×20ダメージ。',cost:{無:3}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,abilities,attacks] of pokemon){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2a');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,weak?'+20':null);assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/超克の光');}
const trainers=[
['A2a-072','カイ','水エネルギーがついている自分のポケモン全員のHPを40回復する。'],
['A2a-073','カンナギタウンの長老','自分のトラッシュからたねポケモンをランダムに1枚、手札に加える。'],
['A2a-074','ジュン','この番、自分の「カビゴン」「ヘラクロス」「ムクホーク」がワザを使うためのエネルギーを、無色エネルギー2個ぶん少なくする。'],
['A2a-075','セキ','次の相手の番、自分の鋼ポケモン全員が、相手のポケモンから受けるワザのダメージを-20する。']
];
for(const [id,name,effect] of trainers){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2a');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.hp,null);assert.equal(c.typeJa,null);assert.equal(c.stageJa,null);assert.equal(c.nationalDexNumber,null);assert.equal(c.weaknessText,null);assert.equal(c.weaknessValue,null);assert.equal(c.trainerTypeJa,'サポート');assert.equal(c.cardEffectAvailable,true);assert.equal(c.cardEffectText,effect);assert.equal(c.retreatCost,null);assert.deepEqual(c.retreatEnergyIcons,[]);assert.deepEqual(c.abilities,[]);assert.deepEqual(c.attacks,[]);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/超克の光');}
console.log('A2a-061 through A2a-075 Japanese detail regressions passed.');
