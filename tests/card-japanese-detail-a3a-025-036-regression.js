'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A3A-025','オーロット',709,120,'超','1進化','悪',2,false,[],[{name:'たたきつぶす',damage:70,effect:'',cost:{超:1,無:2}}]],
['A3A-026','ネマシュ',755,50,'超','たね','鋼',1,false,[],[{name:'ひっかける',damage:20,effect:'',cost:{超:1}}]],
['A3A-027','マシェード',756,90,'超','1進化','鋼',2,false,[{name:'はっこう',effect:'自分の番に1回使える。自分の山札からポケモンをランダムに1枚、手札に加える。'}],[{name:'ひっぱたく',damage:40,effect:'',cost:{無:2}}]],
['A3A-028','アサナン',307,60,'闘','たね','超',1,false,[],[{name:'ころがる',damage:'10+',effect:'コインを1回投げオモテなら、20ダメージ追加。',cost:{闘:1}}]],
['A3A-029','チャーレム',308,90,'闘','1進化','超',2,false,[],[{name:'とびひざげり',damage:50,effect:'',cost:{闘:1}}]],
['A3A-030','ヤジロン',343,60,'闘','たね','草',1,false,[],[{name:'かいてんアタック',damage:30,effect:'',cost:{無:2}}]],
['A3A-031','ネンドール',344,100,'闘','1進化','草',2,false,[{name:'かいふくふうじ',effect:'このポケモンがいるかぎり、おたがいのポケモン全員のHPは回復しない。'}],[{name:'パワービーム',damage:50,effect:'',cost:{無:3}}]],
['A3A-032','イワンコ',744,60,'闘','たね','草',1,false,[],[{name:'いわおとし',damage:40,effect:'',cost:{闘:1,無:1}}]],
['A3A-033','ルガルガンex',745,150,'闘','1進化','草',2,true,[],[{name:'ガルファング',damage:130,effect:'このポケモンから闘エネルギーを1個トラッシュ。',cost:{闘:2,無:1}}]],
['A3A-034','ナゲツケサル',766,100,'闘','たね','超',1,false,[],[{name:'いっしょになげる',damage:'40+',effect:'自分のベンチに「ナゲツケサル」がいるなら、40ダメージ追加。',cost:{闘:2}}]],
['A3A-035','スナバァ',769,80,'闘','たね','草',2,false,[],[{name:'サンドショット',damage:30,effect:'',cost:{闘:1,無:1}}]],
['A3A-036','シロデスナ',770,130,'闘','1進化','草',3,false,[],[{name:'すなじごく',damage:90,effect:'次の相手の番、このワザを受けたポケモンはにげるができない。',cost:{闘:1,無:3}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){
 const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));
 assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);
 assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);
 assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);
 assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);
 assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));
 assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');
}
console.log('A3a-025 through A3a-036 Japanese detail regressions passed.');
