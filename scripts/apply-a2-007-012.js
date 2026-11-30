'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=process.cwd(), htmlPath=path.join(root,'index.html');
let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');
assert.ok(start>=0);
const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){
 const ch=html[i];
 if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}
 if(ch==='"'||ch==="'"){quote=ch;continue;}
 if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}
}
assert.ok(objectEnd>objectStart);
const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const cards=[
 {id:'A2-007',name:'メガヤンマex',dex:469,hp:140,stage:'1進化',weakness:'雷',retreat:1,template:'A2-005',attack:{name:'エアスラッシュ',damage:120,effect:'このポケモンからエネルギーをランダムに1個トラッシュ。',cost:{無:3}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-007-yanmega-ex'},
 {id:'A2-008',name:'ロゼリア',dex:315,hp:70,stage:'たね',weakness:'炎',retreat:1,template:'A2-001',attack:{name:'チクチクさす',damage:20,effect:'',cost:{草:1}},secondary:'https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98'},
 {id:'A2-009',name:'ロズレイド',dex:407,hp:100,stage:'1進化',weakness:'炎',retreat:2,template:'A2-002',attack:{name:'どくのムチ',damage:50,effect:'相手のバトルポケモンをどくにする。',cost:{草:1,無:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-009'},
 {id:'A2-010',name:'ナエトル',dex:387,hp:80,stage:'たね',weakness:'炎',retreat:2,template:'A2-001',attack:{name:'かみつく',damage:30,effect:'',cost:{草:1,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-010-turtwig'},
 {id:'A2-011',name:'ハヤシガメ',dex:388,hp:100,stage:'1進化',weakness:'炎',retreat:3,template:'A2-002',attack:{name:'はっぱカッター',damage:60,effect:'',cost:{草:2,無:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-011'},
 {id:'A2-012',name:'ドダイトス',dex:389,hp:160,stage:'2進化',weakness:'炎',retreat:4,template:'A2-003',attack:{name:'ハードプラント',damage:150,effect:'次の自分の番、このポケモンは「ハードプラント」が使えない。',cost:{草:2,無:2}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-012-torterra'}
];
for(const c of cards){
 assert.equal(details[c.id],undefined,c.id+' missing before apply');
 const base=details[c.template];
 assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);
 const r=JSON.parse(JSON.stringify(base));
 r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='草';r.stageJa=c.stage;r.nationalDexNumber=c.dex;
 r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;
 r.retreatCost=c.retreat;r.abilities=[];r.attacks=[c.attack];r.detailAvailable=true;r.identityVerified=true;
 r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;
 details[c.id]=r;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');
const counts=[['summary.embeddedJapaneseDetailRecords','3059','3065'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3054','3060'],['summary.missingJapaneseDetails','828','822']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-007','メガヤンマex',469,140,'1進化','雷',1,'エアスラッシュ',120,'このポケモンからエネルギーをランダムに1個トラッシュ。',{無:3}],
['A2-008','ロゼリア',315,70,'たね','炎',1,'チクチクさす',20,'',{草:1}],
['A2-009','ロズレイド',407,100,'1進化','炎',2,'どくのムチ',50,'相手のバトルポケモンをどくにする。',{草:1,無:1}],
['A2-010','ナエトル',387,80,'たね','炎',2,'かみつく',30,'',{草:1,無:1}],
['A2-011','ハヤシガメ',388,100,'1進化','炎',3,'はっぱカッター',60,'',{草:2,無:1}],
['A2-012','ドダイトス',389,160,'2進化','炎',4,'ハードプラント',150,'次の自分の番、このポケモンは「ハードプラント」が使えない。',{草:2,無:2}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){
 const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);
 assert.equal(c.hp,hp);assert.equal(c.typeJa,'草');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);
 assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);
 const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));
}
console.log('A2-007 through A2-012 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-007-012-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3065);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3060);assert.equal(report.summary.missingJapaneseDetails,822);
for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');
console.log('A2-007 through A2-012 applied: '+JSON.stringify(report.summary));
