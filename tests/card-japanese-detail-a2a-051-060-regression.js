'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2a-051','グレッグル',453,60,'悪','たね','闘',1,[],[{name:'たたく',damage:20,effect:'',cost:{悪:1}}]],
['A2a-052','ドクロッグ',454,100,'悪','1進化','闘',1,[],[{name:'どくどく',damage:null,effect:'相手のバトルポケモンをどくにする。このどくのダメージは20になる。',cost:{悪:1}}]],
['A2a-053','コイル',81,60,'鋼','たね','炎',1,[],[{name:'たいあたり',damage:20,effect:'',cost:{鋼:1}}]],
['A2a-054','レアコイル',82,90,'鋼','1進化','炎',2,[],[{name:'ボールアタック',damage:30,effect:'',cost:{鋼:1,無:1}}]],
['A2a-055','ジバコイル',462,140,'鋼','2進化','炎',2,[{name:'ガードリンク',effect:'自分の場に「アルセウス」または「アルセウスex」がいるなら、このポケモンが受けるワザのダメージを-30する。'}],[{name:'パワービーム',damage:80,effect:'',cost:{鋼:2,無:1}}]],
['A2a-056','クチート',303,70,'鋼','たね','炎',1,[],[{name:'てっこつくだき',damage:'20+',effect:'相手のバトルポケモンが鋼ポケモンなら、30ダメージ追加。',cost:{無:1}}]],
['A2a-057','ダイノーズex',476,160,'鋼','1進化','炎',3,[],[{name:'プロテクトユニット',damage:90,effect:'次の相手の番、このポケモンが受けるワザのダメージを-20する。',cost:{鋼:2,無:1}}]],
['A2a-058','ドーミラー',436,60,'鋼','たね','炎',1,[],[{name:'ぶつかる',damage:10,effect:'',cost:{無:1}}]],
['A2a-059','ドータクン',437,120,'鋼','1進化','炎',3,[],[{name:'サイコキネシス',damage:'50+',effect:'相手のバトルポケモンのエネルギーの数×20ダメージ追加。',cost:{無:3}}]],
['A2a-060','オリジンディアルガ',483,120,'鋼','たね','炎',2,[],[{name:'タイムクラッシュ',damage:100,effect:'コインを1回投げウラなら、次の自分の番、このポケモンはワザが使えない。',cost:{鋼:2,無:1}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,abilities,attacks] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2a');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/超克の光');}
console.log('A2a-051 through A2a-060 Japanese detail regressions passed.');
