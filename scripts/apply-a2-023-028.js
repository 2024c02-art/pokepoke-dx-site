'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const noDamageTemplate=Object.values(details).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const cards=[
{id:'A2-023',name:'ブーバー',dex:126,hp:80,stage:'たね',weakness:'水',retreat:2,template:'A1A-010',noDamage:true,effect:'自分のエネルギーゾーンから炎エネルギーを1個出し、このポケモンにつける。',cost:{炎:1},secondary:'https://game8.jp/pokemon-tcg-pocket/666771'},
{id:'A2-024',name:'ブーバーン',dex:467,hp:130,stage:'1進化',weakness:'水',retreat:3,template:'A1A-011',attack:{name:'バーストインフェルノ',damage:100,effect:'相手のバトルポケモンをやけどにする。',cost:{炎:4}},secondary:'https://game8.jp/pokemon-tcg-pocket/666892'},
{id:'A2-025',name:'マグマッグ',dex:218,hp:70,stage:'たね',weakness:'水',retreat:2,template:'A1A-010',attack:{name:'ほのお',damage:20,effect:'',cost:{炎:1}},secondary:'https://game8.jp/pokemon-tcg-pocket/666772'},
{id:'A2-026',name:'マグカルゴ',dex:219,hp:120,stage:'1進化',weakness:'水',retreat:3,template:'A1A-011',attack:{name:'やきこがす',damage:30,effect:'相手のバトルポケモンをやけどにする。',cost:{炎:1,無:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-026'},
{id:'A2-027',name:'ヒコザル',dex:390,hp:60,stage:'たね',weakness:'水',retreat:1,template:'A1A-010',attack:{name:'ひっかく',damage:20,effect:'',cost:{炎:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-027-chimchar'},
{id:'A2-028',name:'モウカザル',dex:391,hp:80,stage:'1進化',weakness:'水',retreat:1,template:'A1A-011',attack:{name:'ほのおパンチ',damage:30,effect:'',cost:{炎:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-028-monferno'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='炎';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=[];r.attacks=[c.noDamage?{...noDamageTemplate,name:'もえあがる',effect:c.effect,cost:c.cost}:c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3075','3081'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3070','3076'],['summary.missingJapaneseDetails','812','806']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');coverage=coverage.replace('assert.equal('+label+', '+after,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const expected=[
['A2-023','ブーバー',126,80,'たね','水',2,'もえあがる',noDamageTemplate.damage,'自分のエネルギーゾーンから炎エネルギーを1個出し、このポケモンにつける。',{炎:1}],
['A2-024','ブーバーン',467,130,'1進化','水',3,'バーストインフェルノ',100,'相手のバトルポケモンをやけどにする。',{炎:4}],
['A2-025','マグマッグ',218,70,'たね','水',2,'ほのお',20,'',{炎:1}],
['A2-026','マグカルゴ',219,120,'1進化','水',3,'やきこがす',30,'相手のバトルポケモンをやけどにする。',{炎:1,無:1}],
['A2-027','ヒコザル',390,60,'たね','水',1,'ひっかく',20,'',{炎:1}],
['A2-028','モウカザル',391,80,'1進化','水',1,'ほのおパンチ',30,'',{炎:1}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'炎');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-023 through A2-028 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-023-028-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3081);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3076);assert.equal(report.summary.missingJapaneseDetails,806);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-023 through A2-028 applied: '+JSON.stringify(report.summary));
