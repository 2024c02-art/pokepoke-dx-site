'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const expected=[
['A2-047','ウォッシュロトム',479,80,'たね','雷',2,'スプラッシュ',30,'',{水:1},'水',1],
['A2-048','フロストロトム',479,80,'たね','鋼',1,'ふぶき',30,'相手のベンチポケモン全員にも10ダメージ。',{水:2},'水',1],
['A2-050','マナフィ',490,50,'たね','雷',1,'うみのおくりもの',noDamageTemplate.damage,'自分のベンチポケモンを2匹選び、エネルギーゾーンから水エネルギーを出し、1個ずつつける。',{水:1},'水',1],
['A2-051','コイル',81,60,'たね','闘',1,'ぶつかる',10,'',{無:1},'雷',1],
['A2-052','レアコイル',82,80,'1進化','闘',1,'ピッカリだま',50,'',{雷:2},'雷',1]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,type,attackCount] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,attackCount);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
const p=d['A2-049'];assert.ok(p);assert.equal(p.nameJa,'パルキアex');assert.equal(p.nationalDexNumber,484);assert.equal(p.hp,150);assert.equal(p.typeJa,'水');assert.equal(p.stageJa,'たね');assert.equal(p.weaknessText,'雷');assert.equal(p.weaknessValue,'+20');assert.equal(p.retreatCost,2);assert.deepEqual(p.abilities,[]);assert.equal(p.attacks.length,2);
assert.deepEqual(p.attacks[0],{name:'きりさく',damage:30,effect:'',cost:{水:1}});
assert.deepEqual(p.attacks[1],{name:'ディメンションストーム',damage:150,effect:'このポケモンから水エネルギーを3個トラッシュし、相手のベンチポケモン全員にも20ダメージ。',cost:{水:3,無:1}});
assert.equal(p.detailAvailable,true);assert.equal(p.identityVerified,true);assert.equal(p.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/A2-049');
console.log('A2-047 through A2-052 Japanese card-detail regressions passed.');
