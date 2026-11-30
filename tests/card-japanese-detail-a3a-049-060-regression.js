'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A3A-049','コドラ',305,100,'鋼','1進化','炎',3,false,[],[{name:'つきたおし',damage:60,effect:'',cost:{鋼:2,無:1}}]],
['A3A-050','ボスゴドラ',306,160,'鋼','2進化','炎',4,false,[],[{name:'ギガインパクト',damage:150,effect:'次の自分の番、このポケモンはワザが使えない。',cost:{鋼:2,無:2}}]],
['A3A-051','テッシード',597,60,'鋼','たね','炎',2,false,[],[{name:'トゲでさす',damage:40,effect:'',cost:{鋼:1,無:1}}]],
['A3A-052','ナットレイ',598,110,'鋼','1進化','炎',3,false,[{name:'はがねのトゲ',effect:'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに20ダメージ。'}],[{name:'かいてんアタック',damage:70,effect:'',cost:{鋼:2,無:1}}]],
['A3A-053','ツンデツンデ',805,110,'鋼','たね','炎',3,false,[],[{name:'ブラスロック',damage:40,effect:'次の相手の番、このポケモンが受けるワザのダメージを-20する。',cost:{鋼:1,無:1}}]],
['A3A-054','ヨーテリー',506,60,'無色','たね','闘',1,false,[],[{name:'たいあたり',damage:20,effect:'',cost:{無:1}}]],
['A3A-055','ハーデリア',507,80,'無色','1進化','闘',1,false,[],[{name:'かみつく',damage:30,effect:'',cost:{無:1}}]],
['A3A-056','ムーランド',508,140,'無色','2進化','闘',2,false,[{name:'ばんけんがお',effect:'このポケモンがバトル場にいるかぎり、相手のバトルポケモンの、ワザを使うためのエネルギーを、無色エネルギー1個ぶん多くする。'}],[{name:'するどいキバ',damage:70,effect:'',cost:{無:2}}]],
['A3A-057','ヌイコグマ',759,70,'無色','たね','闘',2,false,[],[{name:'ぶつかる',damage:40,effect:'',cost:{無:2}}]],
['A3A-058','キテルグマ',760,120,'無色','1進化','闘',3,false,[],[{name:'かいりきハッグ',damage:null,effect:'コインを2回投げ、すべてオモテなら、相手のバトルポケモンをきぜつさせる。',cost:{無:3}}]],
['A3A-059','ヤレユータン',765,100,'無色','たね','闘',2,false,[],[{name:'ぶちかます',damage:70,effect:'',cost:{無:3}}]],
['A3A-060','タイプ：ヌル',772,80,'無色','たね','闘',2,false,[],[{name:'クイックアタック',damage:'20+',effect:'コインを1回投げオモテなら、20ダメージ追加。',cost:{無:1}}]]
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
console.log('A3a-049 through A3a-060 Japanese detail regressions passed.');
