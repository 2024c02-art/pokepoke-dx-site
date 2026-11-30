'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-053','ジバコイル',462,140,'2進化','闘',2,'サンダーブラスト',110,'このポケモンから雷エネルギーを1個トラッシュ。',{雷:1,無:2},[]],
['A2-054','ビリリダマ',100,60,'たね','闘',1,'ばくはつ',30,'このポケモンにも10ダメージ。',{雷:1},[]],
['A2-055','マルマイン',101,80,'1進化','闘',1,'ボールアタック',50,'',{雷:1},[]],
['A2-056','エレブー',125,80,'たね','闘',2,'じゅうでん',noDamageTemplate.damage,'自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。',{雷:1},[]],
['A2-057','エレキブル',466,120,'1進化','闘',3,'エキサイトボルト','40+','追加で雷エネルギーが2個ついているなら、80ダメージ追加。',{雷:2},[]],
['A2-058','コリンク',403,60,'たね','闘',1,'かみつく',20,'',{雷:1},[{name:'かくれる',[effectKey]:'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。'}]]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,abilities] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'雷');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-053 through A2-058 Japanese card-detail regressions passed.');
