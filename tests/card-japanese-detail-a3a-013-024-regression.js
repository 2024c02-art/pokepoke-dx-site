'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A3A-013','コリンク',403,60,'雷','たね','闘',1,false,[],[{name:'かみつく',damage:20,effect:'',cost:{雷:1}}]],
['A3A-014','ルクシオ',404,80,'雷','1進化','闘',1,false,[],[{name:'ヘッドボルト',damage:50,effect:'',cost:{雷:2}}]],
['A3A-015','レントラー',405,130,'雷','2進化','闘',1,false,[{name:'いかくのキバ',effect:'このポケモンがバトル場にいるかぎり、相手のバトルポケモンが使うワザのダメージを-20する。'}],[{name:'ライトニングボール',damage:90,effect:'',cost:{雷:2,無:1}}]],
['A3A-016','シママ',522,60,'雷','たね','闘',1,false,[],[{name:'うしろげり',damage:40,effect:'',cost:{雷:2}}]],
['A3A-017','ゼブライカ',523,90,'雷','1進化','闘',1,false,[],[{name:'ヘッドボルト',damage:70,effect:'',cost:{雷:2}}]],
['A3A-018','エモンガ',587,70,'雷','たね','雷',1,false,[],[{name:'バチバチ',damage:30,effect:'',cost:{雷:1}}]],
['A3A-019','カプ・コケコex',785,130,'雷','たね','闘',1,true,[],[
 {name:'プラズマハリケーン',damage:20,effect:'自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。',cost:{雷:1}},
 {name:'マッハボルト',damage:90,effect:'',cost:{雷:2,無:1}}
]],
['A3A-020','デンジュモク',796,100,'雷','たね','闘',2,false,[],[{name:'エレクトロニカ',damage:60,effect:'相手のバトルポケモンをこんらんにする。',cost:{雷:1,無:2}}]],
['A3A-021','ゼラオラ',807,90,'雷','たね','闘',1,false,[{name:'じんらいせんこう',effect:'最初の自分の番の終わりに、自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。'}],[{name:'かみなりのツメ',damage:50,effect:'',cost:{雷:2}}]],
['A3A-022','ピッピ',35,60,'超','たね','鋼',1,false,[],[{name:'はたく',damage:10,effect:'',cost:{無:1}}]],
['A3A-023','ピクシー',36,100,'超','1進化','鋼',1,false,[],[{name:'ムーンキック',damage:60,effect:'',cost:{超:1,無:1}}]],
['A3A-024','ボクレー',708,70,'超','たね','悪',2,false,[],[{name:'ホロウショット',damage:30,effect:'',cost:{超:1,無:1}}]]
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
console.log('A3a-013 through A3a-024 Japanese detail regressions passed.');
