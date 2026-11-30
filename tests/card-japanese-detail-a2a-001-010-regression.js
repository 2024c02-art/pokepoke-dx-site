'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2a-001','ヘラクロス',214,100,'たね','草','炎',2,[],[{name:'いっぽんなげ',damage:'50+',effect:'コインを2回投げ、すべてオモテなら、70ダメージ追加。',cost:{草:1,無:2}}]],
['A2a-002','ミノムッチ',412,50,'たね','草','炎',1,[],[{name:'ぶつかる',damage:20,effect:'',cost:{草:1}}]],
['A2a-003','ガーメイル',414,90,'1進化','草','雷',0,[],[{name:'かぜおこし',damage:50,effect:'',cost:{無:2}}]],
['A2a-004','ミツハニー',415,50,'たね','草','炎',1,[],[{name:'むしくい',damage:20,effect:'',cost:{草:1}}]],
['A2a-005','ビークイン',416,100,'1進化','草','炎',2,[],[{name:'とつげき',damage:120,effect:'このポケモンにも30ダメージ。',cost:{草:3}}]],
['A2a-006','チェリンボ',420,50,'たね','草','炎',1,[],[{name:'このは',damage:20,effect:'',cost:{草:1}}]],
['A2a-007','チェリム',421,80,'1進化','草','炎',1,[],[{name:'なやみのタネ',damage:40,effect:'相手のバトルポケモンをこんらんにする。',cost:{草:1}}]],
['A2a-008','チェリム',421,80,'1進化','草','炎',1,[],[{name:'やどりぎのタネ',damage:60,effect:'このポケモンのHPを20回復。',cost:{草:2}}]],
['A2a-009','マスキッパ',455,80,'たね','草','炎',1,[{name:'パワーリンク',effect:'自分の場に「アルセウス」または「アルセウスex」がいるなら、このポケモンが使うワザの、相手のバトルポケモンへのダメージを+30する。'}],[{name:'つるのムチ',damage:20,effect:'',cost:{草:1}}]],
['A2a-010','リーフィアex',470,140,'1進化','草','炎',1,[{name:'もりのいぶき',effect:'このポケモンがバトル場にいるなら、自分の番に1回使える。自分のエネルギーゾーンから草エネルギーを1個出し、草ポケモンにつける。'}],[{name:'ソーラービーム',damage:70,effect:'',cost:{草:1,無:2}}]]
];
for(const [id,name,dex,hp,stage,type,weak,retreat,abilities,attacks] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2a');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/超克の光');}
console.log('A2a-001 through A2a-010 Japanese detail regressions passed.');
