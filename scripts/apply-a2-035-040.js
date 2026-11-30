'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const noDamageTemplate=Object.values(details).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const cards=[
{id:'A2-035',name:'ポッチャマ',dex:393,hp:60,stage:'たね',weakness:'雷',retreat:1,template:'A2-031',noDamage:true,effect:'このポケモンのHPを20回復。',cost:{無:1},secondary:'https://gamevika.com/ja/ptcgp/card/a2-035-piplup'},
{id:'A2-036',name:'ポッタイシ',dex:394,hp:90,stage:'1進化',weakness:'雷',retreat:1,template:'A2-032',attack:{name:'なみのり',damage:30,effect:'',cost:{水:1,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-036-prinplup'},
{id:'A2-037',name:'エンペルト',dex:395,hp:150,stage:'2進化',weakness:'雷',retreat:2,template:'A2-033',attack:{name:'アクアジェット',damage:80,effect:'相手のベンチポケモン1匹にも30ダメージ。',cost:{水:2,無:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-037'},
{id:'A2-038',name:'ブイゼル',dex:418,hp:60,stage:'たね',weakness:'雷',retreat:1,template:'A2-031',attack:{name:'みずでっぽう',damage:20,effect:'',cost:{水:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-038-buizel'},
{id:'A2-039',name:'フローゼル',dex:419,hp:90,stage:'1進化',weakness:'雷',retreat:1,template:'A2-032',attack:{name:'ジェットスクリュー',damage:'30+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{水:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-039-floatzel'},
{id:'A2-040',name:'カラナクシ',dex:422,hp:70,stage:'たね',weakness:'雷',retreat:2,template:'A2-031',attack:{name:'どろかけ',damage:30,effect:'',cost:{水:1,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-040-shellos'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='水';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=[];r.attacks=[c.noDamage?{...noDamageTemplate,name:'ひとやすみ',effect:c.effect,cost:c.cost}:c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3087','3093'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3082','3088'],['summary.missingJapaneseDetails','800','794']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const expected=[
['A2-035','ポッチャマ',393,60,'たね','雷',1,'ひとやすみ',noDamageTemplate.damage,'このポケモンのHPを20回復。',{無:1}],
['A2-036','ポッタイシ',394,90,'1進化','雷',1,'なみのり',30,'',{水:1,無:1}],
['A2-037','エンペルト',395,150,'2進化','雷',2,'アクアジェット',80,'相手のベンチポケモン1匹にも30ダメージ。',{水:2,無:1}],
['A2-038','ブイゼル',418,60,'たね','雷',1,'みずでっぽう',20,'',{水:1}],
['A2-039','フローゼル',419,90,'1進化','雷',1,'ジェットスクリュー','30+','コインを1回投げオモテなら、30ダメージ追加。',{水:1}],
['A2-040','カラナクシ',422,70,'たね','雷',2,'どろかけ',30,'',{水:1,無:1}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'水');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-035 through A2-040 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-035-040-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3093);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3088);assert.equal(report.summary.missingJapaneseDetails,794);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-035 through A2-040 applied: '+JSON.stringify(report.summary));
