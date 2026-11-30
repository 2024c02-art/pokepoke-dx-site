'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2a-031','ゴース',92,50,'超','たね','悪',1,[],[{name:'おどろかす',damage:null,effect:'コインを1回投げオモテなら、相手の手札をランダムに1枚、オモテを見て、相手の山札にもどす。',cost:{無:1}}]],
['A2a-032','ゴースト',93,80,'超','1進化','悪',1,[],[{name:'つぶやく',damage:40,effect:'',cost:{超:2}}]],
['A2a-033','ゲンガー',94,140,'超','2進化','悪',1,[],[{name:'さいみんはどう',damage:70,effect:'相手のバトルポケモンをねむりにする。',cost:{超:2}}]],
['A2a-034','アンノーン',201,60,'超','たね','悪',1,[{name:'CHECK [チェック]',effect:'自分の番に1回使える。自分または相手のどちらかを選び、選ばれたプレイヤーの山札の上から1枚見て、もとにもどす。'}],[{name:'めざめるパワー',damage:20,effect:'',cost:{無:1}}]],
['A2a-035','ロトム',479,70,'超','たね','悪',1,[{name:'スピードリンク',effect:'自分の場に「アルセウス」または「アルセウスex」がいるなら、このポケモンのにげるためのエネルギーを、すべてなくす。'}],[{name:'とびだしアタック',damage:null,effect:'相手のベンチポケモン1匹に20ダメージ。',cost:{無:1}}]],
['A2a-036','ウソッキー',185,80,'闘','たね','草',2,[],[{name:'とうしのずつき',damage:'20+',effect:'相手のバトルポケモンが「ポケモンex」なら、30ダメージ追加。',cost:{闘:1}}]],
['A2a-037','ゴマゾウ',231,60,'闘','たね','草',2,[],[{name:'ころがる',damage:20,effect:'',cost:{闘:1}}]],
['A2a-038','ドンファン',232,120,'闘','1進化','草',3,[],[{name:'ローリングスピン',damage:60,effect:'次の自分の番、このポケモンの「ローリングスピン」のダメージを+60する。',cost:{闘:3}}]],
['A2a-039','ヨーギラス',246,60,'闘','たね','草',1,[],[{name:'どつく',damage:30,effect:'',cost:{闘:1,無:1}}]],
['A2a-040','サナギラス',247,80,'闘','1進化','草',1,[],[{name:'スピードアタック',damage:50,effect:'',cost:{闘:1,無:2}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,abilities,attacks] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2a');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/超克の光');}
console.log('A2a-031 through A2a-040 Japanese detail regressions passed.');
