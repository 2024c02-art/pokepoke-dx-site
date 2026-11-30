'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2a-041','バンギラス',248,160,'闘','2進化','草',4,[{name:'パワーリンク',effect:'自分の場に「アルセウス」または「アルセウスex」がいるなら、このポケモンが使うワザの、相手のバトルポケモンへのダメージを+30する。'}],[{name:'ランドクラッシュ',damage:130,effect:'',cost:{闘:3,無:1}}]],
['A2a-042','ノズパス',299,80,'闘','たね','草',3,[],[{name:'たいあたり',damage:10,effect:'',cost:{無:1}}]],
['A2a-043','アサナン',307,60,'闘','たね','超',1,[],[{name:'キック',damage:20,effect:'',cost:{闘:1}}]],
['A2a-044','チャーレム',308,100,'闘','1進化','超',1,[],[{name:'いっぱつげり',damage:80,effect:'コインを1回投げウラなら、このワザは失敗。',cost:{闘:1}}]],
['A2a-045','フカマル',443,60,'闘','たね','草',1,[],[{name:'たいあたり',damage:20,effect:'',cost:{闘:1}}]],
['A2a-046','ガバイト',444,80,'闘','1進化','草',1,[],[{name:'するどいカマ',damage:30,effect:'',cost:{闘:1}}]],
['A2a-047','ガブリアスex',445,170,'闘','2進化','草',1,[{name:'ちょくげきだん',effect:'相手のポケモン1匹に50ダメージ。'}],[{name:'ドラゴンクロー',damage:100,effect:'',cost:{闘:2,無:1}}]],
['A2a-048','ズバット',41,50,'悪','たね','闘',1,[],[{name:'かみつく',damage:20,effect:'',cost:{悪:1}}]],
['A2a-049','ゴルバット',42,80,'悪','1進化','闘',1,[],[{name:'かみつく',damage:30,effect:'',cost:{悪:1}}]],
['A2a-050','クロバット',169,110,'悪','2進化','闘',0,[{name:'トリックリンク',effect:'自分の場に「アルセウス」または「アルセウスex」がいるなら、自分の番に1回使える。相手のバトルポケモンに30ダメージ。'}],[{name:'やみのキバ',damage:50,effect:'',cost:{悪:1}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,abilities,attacks] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2a');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/超克の光');}
console.log('A2a-041 through A2a-050 Japanese detail regressions passed.');
