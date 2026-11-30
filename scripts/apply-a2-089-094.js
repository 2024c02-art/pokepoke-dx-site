'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const cards=[
{id:'A2-089',name:'ラムパルド',dex:409,hp:150,stage:'2進化',weakness:'草',retreat:2,template:'A2-003',attack:{name:'もろはのずつき',damage:130,effect:'このワザのダメージで、相手のポケモンがきぜつしたなら、このポケモンにも50ダメージ。',cost:{闘:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-089'},
{id:'A2-090',name:'ミノマダム',dex:413,hp:120,stage:'1進化',weakness:'草',retreat:2,template:'A2-002',attack:{name:'ランドクラッシュ',damage:70,effect:'',cost:{闘:1,無:2}},secondary:'https://wikiwiki.jp/poke-poke/%E3%82%AB%E3%83%BC%E3%83%89%E4%B8%80%E8%A6%A7'},
{id:'A2-091',name:'リオル',dex:448,hp:60,stage:'たね',weakness:'超',retreat:1,template:'A2-001',attack:{name:'ジャブ',damage:20,effect:'',cost:{闘:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-091'},
{id:'A2-092',name:'ルカリオ',dex:449,hp:110,stage:'1進化',weakness:'超',retreat:1,template:'A2-002',attack:{name:'オーラスフィア',damage:60,effect:'相手のベンチポケモン1匹にも20ダメージ。',cost:{闘:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-092'},
{id:'A2-093',name:'ヒポポタス',dex:450,hp:80,stage:'たね',weakness:'草',retreat:2,template:'A2-001',attack:{name:'ころがりタックル',damage:60,effect:'',cost:{闘:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-093'},
{id:'A2-094',name:'カバルドン',dex:450,hp:140,stage:'1進化',weakness:'草',retreat:4,template:'A2-002',attack:{name:'グラウンドプレス',damage:120,effect:'',cost:{闘:3}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-094'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='闘';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=[];r.attacks=[c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3141','3147'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3136','3142'],['summary.missingJapaneseDetails','746','740']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-089','ラムパルド',409,150,'2進化','草',2,'もろはのずつき',130,'このワザのダメージで、相手のポケモンがきぜつしたなら、このポケモンにも50ダメージ。',{闘:1}],
['A2-090','ミノマダム',413,120,'1進化','草',2,'ランドクラッシュ',70,'',{闘:1,無:2}],
['A2-091','リオル',448,60,'たね','超',1,'ジャブ',20,'',{闘:1}],
['A2-092','ルカリオ',449,110,'1進化','超',1,'オーラスフィア',60,'相手のベンチポケモン1匹にも20ダメージ。',{闘:2}],
['A2-093','ヒポポタス',450,80,'たね','草',2,'ころがりタックル',60,'',{闘:2}],
['A2-094','カバルドン',450,140,'1進化','草',4,'グラウンドプレス',120,'',{闘:3}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'闘');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-089 through A2-094 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-089-094-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3147);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3142);assert.equal(report.summary.missingJapaneseDetails,740);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-089 through A2-094 applied: '+JSON.stringify(report.summary));
