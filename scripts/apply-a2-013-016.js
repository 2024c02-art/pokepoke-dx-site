'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const cards=[
{id:'A2-013',name:'コロボーシ',dex:401,hp:60,stage:'たね',weakness:'炎',retreat:1,template:'A2-001',attack:{name:'むしくい',damage:20,effect:'',cost:{草:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-013-kricketot'},
{id:'A2-014',name:'コロトック',dex:402,hp:90,stage:'1進化',weakness:'炎',retreat:1,template:'A2-002',attack:{name:'トランスメロディ',damage:50,effect:'相手のバトルポケモンをこんらんにする。',cost:{草:1,無:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-014'},
{id:'A2-015',name:'ミノムッチ',dex:412,hp:60,stage:'たね',weakness:'炎',retreat:1,template:'A2-001',attack:{name:'たいあたり',damage:10,effect:'',cost:{無:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-015'},
{id:'A2-016',name:'ミノマダム',dex:413,hp:120,stage:'1進化',weakness:'炎',retreat:2,template:'A2-002',attack:{name:'はっぱぎり',damage:'60+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{草:1,無:2}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-016-wormadam'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='草';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=[];r.attacks=[c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokepoketcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3065','3069'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3060','3064'],['summary.missingJapaneseDetails','822','818']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-013','コロボーシ',401,60,'たね','炎',1,'むしくい',20,'',{草:1}],
['A2-014','コロトック',402,90,'1進化','炎',1,'トランスメロディ',50,'相手のバトルポケモンをこんらんにする。',{草:1,無:1}],
['A2-015','ミノムッチ',412,60,'たね','炎',1,'たいあたり',10,'',{無:1}],
['A2-016','ミノマダム',413,120,'1進化','炎',2,'はっぱぎり','60+','コインを1回投げオモテなら、30ダメージ追加。',{草:1,無:2}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'草');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-013 through A2-016 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-013-016-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3069);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3064);assert.equal(report.summary.missingJapaneseDetails,818);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-013 through A2-016 applied: '+JSON.stringify(report.summary));
