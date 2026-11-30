'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-017','ミツハニー',415,50,'たね','炎',1,'なかまをよぶ',null,'自分の山札からたねポケモンをランダムに1枚、ベンチに出す。',{無:1},[]],
['A2-018','ビークイン',416,100,'1進化','炎',2,'つきさす',70,'',{草:2},[]],
['A2-019','マスキッパ',455,90,'たね','炎',1,'ウィップダウン','40+','コインを1回投げオモテなら、50ダメージ追加。',{草:2,無:1},[]],
['A2-020','リーフィア',470,90,'1進化','炎',1,'はっぱサイクロン',90,'次の自分の番、このポケモンはワザが使えない。',{草:1,無:1},[]],
['A2-021','カットロトム',479,80,'たね','炎',1,'エナジーカット',30,'コインを1回投げオモテなら、相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。',{草:1,無:1},[]],
['A2-022','シェイミ',492,60,'たね','炎',1,'はねまわる',30,'',{草:1,無:1},[{name:'かおるはなぞの',[effectKey]:'自分の番に1回使える。自分のポケモン全員のHPを10回復。'}]]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,abilities] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'草');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);if(id==='A2-017')assert.equal(a.damage,noDamageTemplate.damage);else assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-017 through A2-022 Japanese card-detail regressions passed.');
