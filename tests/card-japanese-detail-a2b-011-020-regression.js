'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2b-011','ブーバー',126,70,'炎','たね','水',1,[],[{name:'ほのお',damage:20,effect:'',cost:{炎:1}}]],
['A2b-012','ブーバーン',467,120,'炎','1進化','水',3,[],[{name:'えんばく',damage:70,effect:'次の相手の番、このワザを受けたポケモンがワザを使うとき、相手はコインを1回投げる。ウラならそのワザは失敗。',cost:{炎:2,無:1}}]],
['A2b-013','パルデアケンタロス',128,110,'炎','たね','水',2,[],[{name:'ブレイズタックル',damage:80,effect:'このポケモンにも10ダメージ。',cost:{炎:1,無:2}}]],
['A2b-014','メノクラゲ',72,70,'水','たね','雷',1,[],[{name:'みずかけ',damage:10,effect:'',cost:{水:1}}]],
['A2b-015','ドククラゲ',73,100,'水','1進化','雷',1,[],[{name:'スプラッシュ',damage:40,effect:'',cost:{水:1}}]],
['A2b-016','ブイゼル',418,70,'水','たね','雷',1,[],[{name:'みずてっぽう',damage:10,effect:'',cost:{水:1}}]],
['A2b-017','フローゼル',419,90,'水','1進化','雷',1,[],[{name:'ウォーターアロー',damage:null,effect:'相手のポケモン1匹に30ダメージ。',cost:{水:1}}]],
['A2b-018','ウミディグダ',960,60,'水','たね','雷',1,[],[{name:'とびだす',damage:null,effect:'相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、30ダメージ。',cost:{水:1}}]],
['A2b-019','ウミトリオex',961,140,'水','1進化','雷',1,[],[{name:'あちこちとびだす',damage:null,effect:'相手のポケモンがランダムに3回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。',cost:{水:3}}]],
['A2b-020','ヘイラッシャ',977,120,'水','たね','雷',3,[],[{name:'オーシャンサイクロン',damage:80,effect:'相手のベンチポケモン全員にも10ダメージ。',cost:{水:2,無:2}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,abilities,attacks] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');}
console.log('A2b-011 through A2b-020 Japanese detail regressions passed.');
