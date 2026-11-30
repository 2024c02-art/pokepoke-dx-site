'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2b-035','ギラティナex',487,150,'超','たね','悪',2,true,[{name:'はくうのさけび',effect:'自分の番に1回使えて、使ったなら、番は終わる。自分のエネルギーゾーンから超エネルギーを1個出し、このポケモンにつける。'}],[{name:'カオスインパクト',damage:130,effect:'このポケモンにも20ダメージ。',cost:{超:3,無:1}}]],
['A2b-036','コレクレー',999,60,'超','たね','悪',1,false,[],[{name:'はこにかくれる',damage:null,effect:'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',cost:{無:1}}]],
['A2b-037','ワンリキー',66,60,'闘','たね','超',1,false,[],[{name:'けたぐり',damage:20,effect:'',cost:{闘:1}}]],
['A2b-038','ゴーリキー',67,100,'闘','1進化','超',2,false,[],[{name:'ぶんなぐる',damage:'30+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{闘:2}}]],
['A2b-039','カイリキー',68,150,'闘','2進化','超',2,false,[],[{name:'パワープレス',damage:'70+',effect:'追加で闘エネルギーが2個ついているなら、50ダメージ追加。',cost:{闘:2}}]],
['A2b-040','サワムラー',106,80,'闘','たね','超',1,false,[],[{name:'キック',damage:30,effect:'',cost:{闘:1}}]],
['A2b-041','エビワラー',107,90,'闘','たね','超',1,false,[],[{name:'マグナムパンチ',damage:90,effect:'',cost:{闘:3}}]],
['A2b-042','リオル',447,70,'闘','たね','超',1,false,[],[{name:'パンチ',damage:40,effect:'',cost:{闘:2}}]],
['A2b-043','ルカリオex',448,150,'闘','1進化','超',2,true,[],[{name:'はどうだん',damage:100,effect:'相手のベンチポケモン1匹にも30ダメージ。',cost:{闘:3}}]],
['A2b-044','カラミンゴ',973,80,'闘','たね','超',1,false,[],[{name:'にどげり',damage:'50x',effect:'コインを2回投げ、オモテの数×50ダメージ。',cost:{闘:2}}]],
['A2b-045','アーボ',23,70,'悪','たね','闘',1,false,[],[{name:'ぶつかる',damage:30,effect:'',cost:{悪:1,無:1}}]],
['A2b-046','アーボック',24,110,'悪','1進化','闘',2,false,[],[{name:'どくのキバ',damage:70,effect:'相手のバトルポケモンをどくにする。',cost:{悪:2,無:1}}]]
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
console.log('A2b-035 through A2b-046 Japanese detail regressions passed.');
