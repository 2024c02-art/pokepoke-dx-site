'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-029','ゴウカザルex',392,170,'2進化','水',0,'フレアドライブ',140,'このポケモンから炎エネルギーをすべてトラッシュ。',{炎:2},[],'炎'],
['A2-030','ヒートロトム',479,80,'たね','水',1,'ヒートブレス','30+','コインを1回投げオモテなら、30ダメージ追加。',{炎:1,無:1},[],'炎'],
['A2-031','ウリムー',220,60,'たね','鋼',2,'ずつき',40,'',{水:1,無:1},[],'水'],
['A2-032','イノムー',221,110,'1進化','鋼',3,'ぶちかます',60,'',{水:2,無:1},[{name:'あついしぼう',[effectKey]:'このポケモンが、炎または水ポケモンから受けるワザのダメージを-20する。'}],'水'],
['A2-033','マンムー',473,160,'2進化','鋼',4,'フロストダンプ',120,'',{水:3,無:1},[{name:'あついしぼう',[effectKey]:'このポケモンが、炎または水ポケモンから受けるワザのダメージを-30する。'}],'水'],
['A2-034','レジアイス',378,110,'たね','鋼',2,'フロストスマッシュ',50,'',{水:2},[{name:'クリスタルボディ',[effectKey]:'このポケモンは、相手のポケモンが使うワザの効果を受けない。'}],'水']
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,abilities,type] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-029 through A2-034 Japanese card-detail regressions passed.');
