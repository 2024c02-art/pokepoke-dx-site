'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-041','トリトドン',423,120,'1進化','雷',3,'だくりゅう',60,'相手のベンチポケモン1匹にも20ダメージ。',{水:2,無:1}],
['A2-042','ケイコウオ',456,50,'たね','雷',1,'ゆうがにおよぐ',10,'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',{水:1}],
['A2-043','ネオラント',457,90,'1進化','雷',1,'たきのぼり',50,'',{水:1}],
['A2-044','ユキカブリ',459,70,'たね','鋼',2,'こおりのつぶて','10+','相手のバトルポケモンが闘ポケモンなら、30ダメージ追加。',{水:1}],
['A2-045','ユキノオー',460,140,'1進化','鋼',4,'こおりのいぶき',120,'',{水:3,無:1}],
['A2-046','グレイシア',471,90,'1進化','鋼',1,'れいとうビーム',60,'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',{水:2}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'水');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-041 through A2-046 Japanese card-detail regressions passed.');
