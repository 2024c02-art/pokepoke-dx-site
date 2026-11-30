'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const expected=[
['A2-059','ルクシオ',404,90,'1進化','闘',1,'でんきのツメ',40,'',{雷:1,無:1},'雷'],
['A2-060','レントラー',405,130,'2進化','闘',0,'ボルテージアロー',noDamageTemplate.damage,'このポケモンから雷エネルギーをすべてトラッシュし、相手のポケモン1匹に120ダメージ。',{雷:3},'雷'],
['A2-061','パチリスex',417,120,'たね','闘',1,'ガジェットスパーク','40+','このポケモンに「ポケモンのどうぐ」がついているなら、40ダメージ追加。',{雷:2},'雷'],
['A2-062','ロトム',479,70,'たね','闘',1,'アサルトレーザー','20+','相手のバトルポケモンに「ポケモンのどうぐ」がついているなら、30ダメージ追加。',{無:1},'雷'],
['A2-063','トゲピー',175,50,'たね','鋼',1,'はたく',20,'',{超:1},'超'],
['A2-064','トゲチック',176,80,'1進化','鋼',1,'ようせいのかぜ',40,'',{超:1},'超']
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,type] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-059 through A2-064 Japanese card-detail regressions passed.');
