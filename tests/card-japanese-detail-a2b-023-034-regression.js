'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2b-023','ビリリダマ',100,70,'雷','たね','闘',1,false,[],[{name:'ピッカリだま',damage:10,effect:'',cost:{雷:1}}]],
['A2b-024','マルマイン',101,90,'雷','1進化','闘',1,false,[],[{name:'ローリングアタック',damage:'50+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{雷:2}}]],
['A2b-025','パチリス',417,70,'雷','たね','闘',1,false,[],[{name:'プラズマ',damage:10,effect:'自分のエネルギーゾーンから雷エネルギーを1個出し、ベンチの雷ポケモンにつける。',cost:{雷:1}}]],
['A2b-026','パモ',921,60,'雷','たね','闘',1,false,[],[{name:'パンチ',damage:20,effect:'',cost:{雷:1}}]],
['A2b-027','パモット',922,90,'雷','1進化','闘',1,false,[],[{name:'パンチ',damage:40,effect:'',cost:{雷:2}}]],
['A2b-028','パーモット',923,140,'雷','2進化','闘',0,false,[{name:'はんげき',effect:'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに20ダメージ。'}],[{name:'ビリリパンチ',damage:70,effect:'',cost:{雷:2}}]],
['A2b-029','ケーシィ',63,60,'超','たね','悪',1,false,[],[{name:'サイコショット',damage:20,effect:'',cost:{超:1}}]],
['A2b-030','ユンゲラー',64,80,'超','1進化','悪',1,false,[],[{name:'サイコショット',damage:30,effect:'',cost:{超:1}}]],
['A2b-031','フーディン',65,130,'超','2進化','悪',1,false,[],[{name:'サイコサプレッション',damage:80,effect:'エネルギーがついている相手のベンチポケモン全員にも20ダメージ。',cost:{超:2}}]],
['A2b-032','バリヤード',122,90,'超','たね','悪',1,false,[],[{name:'ジャグリング',damage:'20x',effect:'コインを4回投げ、オモテの数×20ダメージ。',cost:{超:1,無:1}}]],
['A2b-033','フワンテ',425,60,'超','たね','悪',1,false,[],[{name:'ぶつかる',damage:20,effect:'',cost:{超:1}}]],
['A2b-034','フワライド',426,90,'超','1進化','悪',0,false,[],[{name:'かぜおこし',damage:40,effect:'',cost:{超:1}}]]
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
console.log('A2b-023 through A2b-034 Japanese detail regressions passed.');
