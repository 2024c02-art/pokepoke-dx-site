'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A3A-037','アローラニャース',52,60,'悪','たね','草',1,false,[],[{name:'ちょっかいをだす',damage:null,effect:'相手の手札から「ポケモンのどうぐ」をランダムに1枚トラッシュ。',cost:{悪:1}}]],
['A3A-038','アローラペルシアン',53,100,'悪','1進化','草',1,false,[],[{name:'ねこだまし',damage:50,effect:'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',cost:{悪:1,無:1}}]],
['A3A-039','メグロコ',551,70,'悪','たね','草',2,false,[],[{name:'かみつく',damage:20,effect:'',cost:{悪:1}}]],
['A3A-040','ワルビル',552,90,'悪','1進化','草',2,false,[],[{name:'なぐる',damage:40,effect:'',cost:{悪:1,無:1}}]],
['A3A-041','ワルビアル',553,140,'悪','2進化','草',3,false,[],[{name:'ひっこぬきファング',damage:90,effect:'コインを3回投げ、オモテの数ぶん、相手の手札をランダムに選ばれ、そのカードのオモテを見て、相手の山札にもどす。',cost:{悪:2,無:1}}]],
['A3A-042','ウツロイド',793,70,'悪','たね','闘',1,false,[{name:'ポイズンアップ',effect:'このポケモンがいるかぎり、相手のバトルポケモンが受けるどくのダメージを+10する。'}],[{name:'ニューウェーブ',damage:30,effect:'相手のバトルポケモンをどくにする。',cost:{悪:1,無:1}}]],
['A3A-043','アクジキングex',799,170,'悪','たね','草',4,true,[],[
 {name:'グラインドコア',damage:30,effect:'ウラが出るまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。',cost:{無:2}},
 {name:'タイラントホール',damage:120,effect:'',cost:{悪:3,無:1}}
]],
['A3A-044','ベベノム',803,60,'悪','たね','闘',1,false,[],[{name:'ツーステップ',damage:'20x',effect:'コインを2回投げ、オモテの数×20ダメージ。',cost:{悪:1}}]],
['A3A-045','アーゴヨン',804,100,'悪','1進化','闘',2,false,[],[{name:'アシッドハウス',damage:40,effect:'相手のバトルポケモンをどくにする。',cost:{悪:1,無:1}}]],
['A3A-046','アローラディグダ',50,60,'鋼','たね','炎',1,false,[],[{name:'ひょっこりヘッド',damage:40,effect:'コインを1回投げウラなら、このワザは失敗。',cost:{鋼:1}}]],
['A3A-047','アローラダグトリオex',51,130,'鋼','1進化','炎',1,true,[],[{name:'トリプレットヘッド',damage:'60x',effect:'コインを3回投げ、オモテの数×60ダメージ。',cost:{鋼:1,無:1}}]],
['A3A-048','ココドラ',304,70,'鋼','たね','炎',2,false,[],[{name:'ずつき',damage:40,effect:'',cost:{鋼:1,無:1}}]]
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
console.log('A3a-037 through A3a-048 Japanese detail regressions passed.');
