'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2a-021','ユキノオー',460,120,'水','1進化','鋼',3,[{name:'ハッスルリンク',effect:'自分の場に「アルセウス」または「アルセウスex」がいるなら、このポケモンがワザを使うためのエネルギーを、無色エネルギー1個ぶん少なくする。'}],[{name:'メガトンパンチ',damage:80,effect:'',cost:{水:2,無:1}}]],
['A2a-022','グレイシアex',471,140,'水','1進化','鋼',1,[{name:'スノーフィールド',effect:'このポケモンがバトル場にいるかぎり、ポケモンチェックのたび、相手のバトルポケモンに10ダメージ。'}],[{name:'フリーズウインド',damage:90,effect:'',cost:{水:2,無:1}}]],
['A2a-023','オリジンパルキア',484,120,'水','たね','雷',2,[],[{name:'ゾーンブレイク',damage:'60+',effect:'コインを1回投げオモテなら、60ダメージ追加。',cost:{水:3}}]],
['A2a-024','フィオネ',489,60,'水','たね','雷',1,[],[{name:'みずのはどう',damage:40,effect:'相手のバトルポケモンをねむりにする。',cost:{水:1,無:1}}]],
['A2a-025','ピカチュウ',25,60,'雷','たね','闘',1,[],[{name:'スパーク',damage:10,effect:'相手のベンチポケモン1匹にも10ダメージ。',cost:{雷:1}}]],
['A2a-026','ライチュウ',26,90,'雷','1進化','闘',1,[{name:'ガードリンク',effect:'自分の場に「アルセウス」または「アルセウスex」がいるなら、このポケモンが受けるワザのダメージを-30する。'}],[{name:'スパーク',damage:40,effect:'相手のベンチポケモン1匹にも20ダメージ。',cost:{雷:2}}]],
['A2a-027','ラクライ',309,60,'雷','たね','闘',1,[],[{name:'エレキック',damage:20,effect:'',cost:{雷:1}}]],
['A2a-028','ライボルト',310,90,'雷','1進化','闘',1,[],[{name:'フラッシュ',damage:40,effect:'次の相手の番、このワザを受けたポケモンがワザを使うとき、相手はコインを1回投げる。ウラならそのワザは失敗。',cost:{雷:1}}]],
['A2a-029','ピッピ',35,60,'超','たね','鋼',1,[],[{name:'ひらてうち',damage:30,effect:'',cost:{超:1,無:1}}]],
['A2a-030','ピクシー',36,100,'超','1進化','鋼',2,[],[{name:'ムーンフォース',damage:60,effect:'次の相手の番、このワザを受けたポケモンが使うワザのダメージを-30する。',cost:{超:1,無:2}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,abilities,attacks] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2a');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/超克の光');}
console.log('A2a-021 through A2a-030 Japanese detail regressions passed.');
