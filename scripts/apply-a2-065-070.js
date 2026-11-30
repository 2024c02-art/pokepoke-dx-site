'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const noDamageTemplate=Object.values(details).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const cards=[
{id:'A2-065',name:'トゲキッス',dex:468,hp:140,stage:'2進化',weakness:'鋼',retreat:2,template:'A2-003',attack:{name:'オーバースマッシュ',damage:60,effect:'次の自分の番、このポケモンの「オーバースマッシュ」のダメージを+60する。',cost:{超:2}},secondary:'https://wikiwiki.jp/poke-poke/%E3%82%AB%E3%83%BC%E3%83%89%E4%B8%80%E8%A6%A7'},
{id:'A2-066',name:'ムウマ',dex:200,hp:60,stage:'たね',weakness:'悪',retreat:1,template:'A2-001',attack:{name:'つぶやく',damage:20,effect:'',cost:{超:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-066-misdreavus'},
{id:'A2-067',name:'ムウマージex',dex:429,hp:140,stage:'1進化',weakness:'悪',retreat:1,template:'A2-002',attack:{name:'マジカルトリップ',damage:70,effect:'相手のバトルポケモンをこんらんにする。',cost:{超:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-067'},
{id:'A2-068',name:'ラルトス',dex:280,hp:60,stage:'たね',weakness:'鋼',retreat:1,template:'A2-001',noDamage:true,effect:'このポケモンをベンチポケモンと入れ替える。',cost:{超:1},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-068'},
{id:'A2-069',name:'キルリア',dex:281,hp:80,stage:'1進化',weakness:'鋼',retreat:1,template:'A2-002',attack:{name:'サイコショック',damage:30,effect:'',cost:{超:1}},secondary:'https://wikiwiki.jp/poke-poke/%E3%82%AB%E3%83%BC%E3%83%89%E4%B8%80%E8%A6%A7'},
{id:'A2-070',name:'ヨマワル',dex:355,hp:60,stage:'たね',weakness:'鋼',retreat:1,template:'A2-001',attack:{name:'おにび',damage:20,effect:'',cost:{超:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-070-duskull'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='超';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=[];r.attacks=[c.noDamage?{...noDamageTemplate,name:'テレポート',effect:c.effect,cost:c.cost}:c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3117','3123'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3112','3118'],['summary.missingJapaneseDetails','770','764']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const expected=[
['A2-065','トゲキッス',468,140,'2進化','鋼',2,'オーバースマッシュ',60,'次の自分の番、このポケモンの「オーバースマッシュ」のダメージを+60する。',{超:2}],
['A2-066','ムウマ',200,60,'たね','悪',1,'つぶやく',20,'',{超:1}],
['A2-067','ムウマージex',429,140,'1進化','悪',1,'マジカルトリップ',70,'相手のバトルポケモンをこんらんにする。',{超:2}],
['A2-068','ラルトス',280,60,'たね','鋼',1,'テレポート',noDamageTemplate.damage,'このポケモンをベンチポケモンと入れ替える。',{超:1}],
['A2-069','キルリア',281,80,'1進化','鋼',1,'サイコショック',30,'',{超:1}],
['A2-070','ヨマワル',355,60,'たね','鋼',1,'おにび',20,'',{超:1}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'超');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-065 through A2-070 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-065-070-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3123);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3118);assert.equal(report.summary.missingJapaneseDetails,764);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-065 through A2-070 applied: '+JSON.stringify(report.summary));
