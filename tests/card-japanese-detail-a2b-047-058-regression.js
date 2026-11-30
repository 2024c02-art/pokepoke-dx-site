'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2b-047','パルデアウパー',194,50,'悪','たね','闘',1,false,[],[{name:'どくづき',damage:10,effect:'相手のバトルポケモンをどくにする。',cost:{悪:1}}]],
['A2b-048','パルデアドオーex',980,160,'悪','1進化','闘',3,true,[],[{name:'ベノムショック',damage:'60+',effect:'相手のバトルポケモンがどくなら、60ダメージ追加。',cost:{悪:2}}]],
['A2b-049','ミカルゲ',442,80,'悪','たね','草',1,false,[],[{name:'あやしいひかり',damage:20,effect:'コインを1回投げオモテなら、相手のバトルポケモンをこんらんにする。',cost:{悪:1}}]],
['A2b-050','シルシュルー',944,60,'悪','たね','闘',1,false,[],[{name:'かじる',damage:20,effect:'',cost:{悪:1}}]],
['A2b-051','タギングル',945,90,'悪','1進化','闘',1,false,[{name:'どくぬり',effect:'自分の番に1回使える。コインを1回投げオモテなら、相手のバトルポケモンをどくにする。'}],[{name:'かみつく',damage:40,effect:'',cost:{悪:2}}]],
['A2b-052','カヌチャン',957,60,'鋼','たね','炎',1,false,[],[{name:'どつく',damage:20,effect:'',cost:{鋼:1}}]],
['A2b-053','ナカヌチャン',958,90,'鋼','1進化','炎',2,false,[],[{name:'がんばりハンマー',damage:'30+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{鋼:2}}]],
['A2b-054','デカヌチャンex',959,170,'鋼','2進化','炎',2,true,[],[{name:'ごうかいスタンプ',damage:'80+',effect:'コインを1回投げオモテなら、80ダメージ追加。',cost:{鋼:2,無:1}}]],
['A2b-055','ブロロン',965,70,'鋼','たね','炎',1,false,[],[{name:'ずつき',damage:10,effect:'',cost:{鋼:1}}]],
['A2b-056','ブロロローム',966,110,'鋼','1進化','炎',2,false,[],[{name:'スピンドリフト',damage:70,effect:'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',cost:{鋼:2,無:1}}]],
['A2b-057','サーフゴー',1000,120,'鋼','1進化','炎',2,false,[],[{name:'ゴージャスサーフ',damage:'50x',effect:'このポケモンの鋼エネルギーの数ぶんコインを投げ、オモテの数×50ダメージ。',cost:{鋼:1,無:2}}]],
['A2b-058','コラッタ',19,50,'無色','たね','闘',1,false,[],[{name:'たいあたり',damage:10,effect:'',cost:{無:1}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){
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
console.log('A2b-047 through A2b-058 Japanese detail regressions passed.');
