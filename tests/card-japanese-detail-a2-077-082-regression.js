'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-077','アグノム',482,70,'たね','悪',1,'サイコアロー',noDamageTemplate.damage,'相手のポケモン1匹に20ダメージ。',{超:1},'超',[]],
['A2-078','ギラティナ',487,120,'たね','悪',2,'ホロウショット',70,'',{超:2,無:1},'超',[{name:'ふゆう',[effectKey]:'このポケモンにエネルギーがついているなら、このポケモンのにげるためのエネルギーを、すべてなくす。'}]],
['A2-079','クレセリア',488,110,'たね','悪',2,'ムーンライトゲイン',50,'このポケモンのHPを20回復。',{超:2},'超',[]],
['A2-080','サイホーン',111,80,'たね','草',3,'つのでつく',40,'',{闘:1,無:1},'闘',[]],
['A2-081','サイドン',112,110,'1進化','草',3,'たたきつぶす',70,'',{闘:2,無:1},'闘',[]],
['A2-082','ドサイドン',464,160,'2進化','草',4,'マウンテンスイング',150,'自分の山札を上から3枚トラッシュ。',{闘:3,無:1},'闘',[]]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,type,abilities] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-077 through A2-082 Japanese card-detail regressions passed.');
