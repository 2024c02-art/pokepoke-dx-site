'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const abilityTemplate=details['A1A-006']?.abilities?.[0];assert.ok(abilityTemplate);const abilityEffectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(abilityEffectKey);
const cards=[
{id:'A2-083',name:'グライガー',dex:207,hp:60,stage:'たね',weakness:'草',retreat:1,template:'A2-001',attack:{name:'つきさす',damage:20,effect:'',cost:{闘:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-083-gligar'},
{id:'A2-084',name:'グライオン',dex:472,hp:100,stage:'1進化',weakness:'草',retreat:2,template:'A2-002',attack:{name:'アクロバット',damage:'20+',effect:'コインを2回投げ、オモテの数×20ダメージ追加。',cost:{闘:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-084-gliscor'},
{id:'A2-085',name:'カポエラー',dex:237,hp:80,stage:'たね',weakness:'超',retreat:1,template:'A2-001',attack:{name:'かいてんアタック',damage:50,effect:'',cost:{闘:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-085'},
{id:'A2-086',name:'ノズパス',dex:299,hp:70,stage:'たね',weakness:'草',retreat:2,template:'A2-001',attack:{name:'ぶつかる',damage:30,effect:'',cost:{無:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-086'},
{id:'A2-087',name:'レジロック',dex:377,hp:120,stage:'たね',weakness:'草',retreat:3,template:'A2-001',abilityName:'かたいからだ',abilityEffect:'このポケモンが受けるワザのダメージを-20する。',attack:{name:'ロックスマッシュ',damage:100,effect:'',cost:{闘:3}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-087'},
{id:'A2-088',name:'ズガイドス',dex:408,hp:90,stage:'1進化',weakness:'草',retreat:2,template:'A2-002',attack:{name:'ずつき',damage:50,effect:'',cost:{闘:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-088'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='闘';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=c.abilityName?[{...abilityTemplate,name:c.abilityName,[abilityEffectKey]:c.abilityEffect}]:[];r.attacks=[c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3135','3141'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3130','3136'],['summary.missingJapaneseDetails','752','746']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-083','グライガー',207,60,'たね','草',1,'つきさす',20,'',{闘:1},[]],
['A2-084','グライオン',472,100,'1進化','草',2,'アクロバット','20+','コインを2回投げ、オモテの数×20ダメージ追加。',{闘:1},[]],
['A2-085','カポエラー',237,80,'たね','超',1,'かいてんアタック',50,'',{闘:2},[]],
['A2-086','ノズパス',299,70,'たね','草',2,'ぶつかる',30,'',{無:2},[]],
['A2-087','レジロック',377,120,'たね','草',3,'ロックスマッシュ',100,'',{闘:3},[{name:'かたいからだ',[effectKey]:'このポケモンが受けるワザのダメージを-20する。'}]],
['A2-088','ズガイドス',408,90,'1進化','草',2,'ずつき',50,'',{闘:1},[]]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,abilities] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'闘');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-083 through A2-088 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-083-088-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3141);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3136);assert.equal(report.summary.missingJapaneseDetails,746);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-083 through A2-088 applied: '+JSON.stringify(report.summary));
