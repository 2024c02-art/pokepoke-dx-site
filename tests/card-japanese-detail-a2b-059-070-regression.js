'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const pokemon=[
['A2b-059','ラッタ',20,90,'無色','1進化','闘',2,false,[],[{name:'たいあたり',damage:50,effect:'',cost:{無:2}}]],
['A2b-060','プリン',39,60,'無色','たね','闘',1,false,[],[{name:'ころがる',damage:20,effect:'',cost:{無:1}}]],
['A2b-061','プクリン',40,100,'無色','1進化','闘',2,false,[{name:'やすらぎのうた',effect:'自分の番に1回使える。自分のバトルポケモンのHPを20回復。'}],[{name:'ひっぱたく',damage:50,effect:'',cost:{無:2}}]],
['A2b-062','ベロリンガ',108,80,'無色','たね','闘',2,false,[],[{name:'ころがる',damage:30,effect:'',cost:{無:2}}]],
['A2b-063','ベロベルト',463,130,'無色','1進化','闘',3,false,[],[{name:'ころがる',damage:70,effect:'',cost:{無:3}}]],
['A2b-064','ビッパ',399,70,'無色','たね','闘',2,false,[],[{name:'ずつき',damage:30,effect:'',cost:{無:2}}]],
['A2b-065','ビーダルex',400,160,'無色','1進化','闘',3,true,[],[{name:'のびのびプレス',damage:100,effect:'このポケモンのHPを30回復。',cost:{無:4}}]],
['A2b-066','ミミロル',427,50,'無色','たね','闘',1,false,[],[{name:'はたく',damage:20,effect:'',cost:{無:1}}]],
['A2b-067','ミミロップ',428,100,'無色','1進化','闘',1,false,[],[{name:'ホッピングシュート',damage:30,effect:'',cost:{無:1}}]],
['A2b-068','モトトカゲ',967,80,'無色','たね','闘',1,false,[],[{name:'オーバーアクセル',damage:20,effect:'次の自分の番、このポケモンの「オーバーアクセル」のダメージを+20する。',cost:{無:1}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of pokemon){
 const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));
 assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);
 assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);
 assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);
 assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);
 assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);
 assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');
}
const trainers=[
 ['A2b-069','ナンジャモ','おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれ戻した枚数ぶん、山札を引く。'],
 ['A2b-070','ポケモンセンターのお姉さん','自分のポケモン1匹のHPを30回復し、特殊状態もすべて回復。']
];
for(const [id,name,effect] of trainers){
 const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));
 assert.equal(c.nameJa,name);assert.equal(c.hp,null);assert.equal(c.typeJa,null);assert.equal(c.stageJa,null);assert.equal(c.nationalDexNumber,null);
 assert.equal(c.weaknessText,null);assert.equal(c.weaknessValue,null);assert.equal(c.retreatCost,null);assert.deepEqual(c.retreatEnergyIcons,[]);
 assert.equal(c.trainerTypeJa,'サポート');assert.equal(c.cardEffectAvailable,true);assert.equal(c.cardEffectText,effect);
 assert.deepEqual(c.abilities,[]);assert.deepEqual(c.attacks,[]);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);
 assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');
}
console.log('A2b-059 through A2b-070 Japanese card detail regressions passed.');
