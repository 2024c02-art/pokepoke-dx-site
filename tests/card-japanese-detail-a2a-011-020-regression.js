'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2a-011','デルビル',228,60,'炎','たね','水',1,[],[{name:'ほのお',damage:20,effect:'',cost:{炎:1}}]],
['A2a-012','ヘルガー',229,100,'炎','1進化','水',2,[],[{name:'おいつめる',damage:60,effect:'次の相手の番、このワザを受けたポケモンはにげるができない。',cost:{炎:1,無:1}}]],
['A2a-013','ヒードラン',485,110,'炎','たね','水',3,[{name:'スピードリンク',effect:'自分の場に「アルセウス」または「アルセウスex」がいるなら、このポケモンのにげるためのエネルギーを、すべてなくす。'}],[{name:'ぶちぎれボンバー',damage:'40+',effect:'このポケモンがダメージを受けているなら、40ダメージ追加。',cost:{炎:2}}]],
['A2a-014','マリル',183,60,'水','たね','雷',1,[],[{name:'みずてっぽう',damage:20,effect:'',cost:{水:1}}]],
['A2a-015','マリルリ',184,100,'水','1進化','雷',2,[],[{name:'たきのぼり',damage:60,effect:'',cost:{水:1,無:1}}]],
['A2a-016','ドジョッチ',339,60,'水','たね','雷',1,[],[{name:'どろかけ',damage:30,effect:'',cost:{水:1,無:1}}]],
['A2a-017','ナマズン',340,120,'水','1進化','雷',3,[],[{name:'あばれる',damage:'80+',effect:'コインを1回投げオモテなら、60ダメージ追加。ウラなら、このポケモンにも20ダメージ。',cost:{水:2,無:2}}]],
['A2a-018','ユキワラシ',361,60,'水','たね','鋼',1,[],[{name:'つらら',damage:20,effect:'',cost:{水:1}}]],
['A2a-019','ユキメノコ',478,90,'水','1進化','鋼',1,[],[{name:'ふぶき',damage:40,effect:'相手のベンチポケモン全員にも10ダメージ。',cost:{水:1,無:1}}]],
['A2a-020','ユキカブリ',459,70,'水','たね','鋼',2,[],[{name:'どつく',damage:30,effect:'',cost:{水:1,無:1}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,abilities,attacks] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2a');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/超克の光');}
console.log('A2a-011 through A2a-020 Japanese detail regressions passed.');
