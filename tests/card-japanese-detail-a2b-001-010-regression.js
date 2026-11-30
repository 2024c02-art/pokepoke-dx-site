'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2b-001','ビードル',13,50,'草','たね','炎',1,[],[{name:'ふえる',damage:null,effect:'自分の山札から「ビードル」をランダムに1枚、ベンチに出す。',cost:{草:1}}]],
['A2b-002','コクーン',14,80,'草','1進化','炎',2,[],[{name:'いとをはく',damage:20,effect:'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',cost:{草:1}}]],
['A2b-003','スピアーex',15,170,'草','2進化','炎',1,[],[{name:'クラッシュスピア',damage:80,effect:'相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。',cost:{草:2}}]],
['A2b-004','カイロス',127,90,'草','たね','炎',2,[],[{name:'ギロチンラッシュ',damage:'50+',effect:'ウラが出るまでコインを投げ、オモテの数×40ダメージ追加。',cost:{草:1,無:2}}]],
['A2b-005','ニャオハ',906,60,'草','たね','炎',1,[],[{name:'ともだちをよぶ',damage:null,effect:'自分の山札からポケモンをランダムに1枚、手札に加える。',cost:{草:1}}]],
['A2b-006','ニャローテ',907,90,'草','1進化','炎',1,[],[{name:'きりさく',damage:40,effect:'',cost:{草:2}}]],
['A2b-007','マスカーニャ',908,140,'草','2進化','炎',1,[],[{name:'とうしのツメ',damage:'60+',effect:'相手のバトルポケモンが「ポケモンex」なら、70ダメージ追加。',cost:{草:2}}]],
['A2b-008','ヒトカゲ',4,60,'炎','たね','水',1,[],[{name:'かえん',damage:20,effect:'',cost:{炎:1}}]],
['A2b-009','リザード',5,90,'炎','1進化','水',2,[],[{name:'かえん',damage:40,effect:'',cost:{炎:2}}]],
['A2b-010','リザードンex',6,180,'炎','2進化','水',3,[{name:'もえあがる',effect:'自分のエネルギーゾーンから炎エネルギーを3個出し、このポケモンにつける。'}],[{name:'ばくねつほう',damage:150,effect:'',cost:{炎:3,無:2}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,abilities,attacks] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');}
console.log('A2b-001 through A2b-010 Japanese detail regressions passed.');
