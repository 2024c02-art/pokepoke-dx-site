'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A3A-001','チュリネ',548,60,'草','たね','炎',1,false,[],[{name:'タネばくだん',damage:20,effect:'',cost:{草:1}}]],
['A3A-002','ドレディア',549,110,'草','1進化','炎',2,false,[],[{name:'いあいぎり',damage:60,effect:'',cost:{草:1,無:1}}]],
['A3A-003','モクロー',722,60,'草','たね','炎',1,false,[],[{name:'みだれづき',damage:'10x',effect:'コインを3回投げ、オモテの数×10ダメージ。',cost:{草:1}}]],
['A3A-004','フクスロー',723,80,'草','1進化','炎',2,false,[],[{name:'ちょくげきひこう',damage:null,effect:'相手のポケモン1匹に20ダメージ。',cost:{草:1}}]],
['A3A-005','ジュナイパー',724,130,'草','2進化','炎',2,false,[],[{name:'スナイピングアロー',damage:null,effect:'相手のポケモン1匹に70ダメージ。',cost:{草:2}}]],
['A3A-006','マッシブーンex',794,140,'草','たね','炎',2,true,[],[
 {name:'パンチ',damage:30,effect:'',cost:{無:2}},
 {name:'ビッグビート',damage:120,effect:'次の自分の番、このポケモンは「ビッグビート」が使えない。',cost:{草:2,無:1}}
]],
['A3A-007','フェローチェ',795,70,'草','たね','炎',1,false,[],[{name:'ジャンプブルース',damage:20,effect:'相手のベンチポケモン1匹にも20ダメージ。',cost:{草:1}}]],
['A3A-008','カミツルギ',798,60,'草','たね','炎',1,false,[],[{name:'デスラッシュ',damage:40,effect:'',cost:{草:1}}]],
['A3A-009','ズガドーン',806,100,'炎','たね','水',2,false,[],[{name:'ビートパンク',damage:130,effect:'このポケモンにも70ダメージ。',cost:{炎:2,無:1}}]],
['A3A-010','マンタイン',226,90,'水','たね','雷',2,false,[],[{name:'なみのり',damage:50,effect:'',cost:{水:1,無:1}}]],
['A3A-011','キバニア',318,60,'水','たね','雷',1,false,[],[{name:'かみつく',damage:20,effect:'',cost:{水:1}}]],
['A3A-012','サメハダー',319,90,'水','1進化','雷',1,false,[],[{name:'かみくだく',damage:50,effect:'コインを1回投げオモテなら、相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。',cost:{水:1,無:1}}]]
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
console.log('A3a-001 through A3a-012 Japanese detail regressions passed.');
