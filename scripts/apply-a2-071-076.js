'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const abilityTemplate=details['A1A-006']?.abilities?.[0];assert.ok(abilityTemplate);const abilityEffectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(abilityEffectKey);
const cards=[
{id:'A2-071',name:'サマヨール',dex:355,hp:90,stage:'1進化',weakness:'悪',retreat:1,template:'A2-002',attack:{name:'サイコパンチ',damage:50,effect:'',cost:{超:1,無:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-071'},
{id:'A2-072',name:'ヨノワール',dex:477,hp:130,stage:'2進化',weakness:'悪',retreat:1,template:'A2-003',abilityName:'シャドーホール',abilityEffect:'自分の番に何回でも使える。ダメージを受けている自分のポケモンを1匹選び、選んだポケモンが受けているダメージをすべて、このポケモンに移し替える。',attack:{name:'ソウルイート',damage:70,effect:'',cost:{超:1,無:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-072'},
{id:'A2-073',name:'フワンテ',dex:425,hp:50,stage:'たね',weakness:'雷',retreat:1,template:'A2-001',attack:{name:'ふくらむ',damage:10,effect:'次の相手の番、このポケモンが受けるワザのダメージを-20する。',cost:{超:1}},secondary:'https://wikiwiki.jp/poke-poke/%E3%82%AB%E3%83%BC%E3%83%89%E4%B8%80%E8%A6%A7'},
{id:'A2-074',name:'フワライド',dex:426,hp:100,stage:'1進化',weakness:'雷',retreat:1,template:'A2-002',attack:{name:'バルーンアタック',damage:60,effect:'',cost:{超:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-074'},
{id:'A2-075',name:'ユクシー',dex:480,hp:70,stage:'たね',weakness:'悪',retreat:1,template:'A2-001',attack:{name:'マインドブースト',damage:20,effect:'自分のエネルギーゾーンから超エネルギーを1個出し、「エムリット」または「アグノム」につける。',cost:{超:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-075'},
{id:'A2-076',name:'エムリット',dex:481,hp:70,stage:'たね',weakness:'悪',retreat:1,template:'A2-001',attack:{name:'ゴッドブラスト',damage:160,effect:'このワザは、自分のベンチに「ユクシー」「アグノム」がいるときにしか使えない。このポケモンからエネルギーをすべてトラッシュ。',cost:{超:3}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-076'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='超';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=c.abilityName?[{...abilityTemplate,name:c.abilityName,[abilityEffectKey]:c.abilityEffect}]:[];r.attacks=[c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3123','3129'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3118','3124'],['summary.missingJapaneseDetails','764','758']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-071','サマヨール',355,90,'1進化','悪',1,'サイコパンチ',50,'',{超:1,無:2},[]],
['A2-072','ヨノワール',477,130,'2進化','悪',1,'ソウルイート',70,'',{超:1,無:2},[{name:'シャドーホール',[effectKey]:'自分の番に何回でも使える。ダメージを受けている自分のポケモンを1匹選び、選んだポケモンが受けているダメージをすべて、このポケモンに移し替える。'}]],
['A2-073','フワンテ',425,50,'たね','雷',1,'ふくらむ',10,'次の相手の番、このポケモンが受けるワザのダメージを-20する。',{超:1},[]],
['A2-074','フワライド',426,100,'1進化','雷',1,'バルーンアタック',60,'',{超:2},[]],
['A2-075','ユクシー',480,70,'たね','悪',1,'マインドブースト',20,'自分のエネルギーゾーンから超エネルギーを1個出し、「エムリット」または「アグノム」につける。',{超:1},[]],
['A2-076','エムリット',481,70,'たね','悪',1,'ゴッドブラスト',160,'このワザは、自分のベンチに「ユクシー」「アグノム」がいるときにしか使えない。このポケモンからエネルギーをすべてトラッシュ。',{超:3},[]]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,abilities] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'超');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-071 through A2-076 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-071-076-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3129);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3124);assert.equal(report.summary.missingJapaneseDetails,758);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-071 through A2-076 applied: '+JSON.stringify(report.summary));
