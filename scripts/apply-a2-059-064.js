'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const noDamageTemplate=Object.values(details).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const cards=[
{id:'A2-059',name:'ルクシオ',dex:404,hp:90,stage:'1進化',weakness:'闘',retreat:1,template:'A2-052',attack:{name:'でんきのツメ',damage:40,effect:'',cost:{雷:1,無:1}},secondary:'https://game8.jp/pokemon-tcg-pocket/666812'},
{id:'A2-060',name:'レントラー',dex:405,hp:130,stage:'2進化',weakness:'闘',retreat:0,template:'A2-003',noDamage:true,effect:'このポケモンから雷エネルギーをすべてトラッシュし、相手のポケモン1匹に120ダメージ。',cost:{雷:3},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-060'},
{id:'A2-061',name:'パチリスex',dex:417,hp:120,stage:'たね',weakness:'闘',retreat:1,template:'A2-051',attack:{name:'ガジェットスパーク',damage:'40+',effect:'このポケモンに「ポケモンのどうぐ」がついているなら、40ダメージ追加。',cost:{雷:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-061'},
{id:'A2-062',name:'ロトム',dex:479,hp:70,stage:'たね',weakness:'闘',retreat:1,template:'A2-051',attack:{name:'アサルトレーザー',damage:'20+',effect:'相手のバトルポケモンに「ポケモンのどうぐ」がついているなら、30ダメージ追加。',cost:{無:1}},secondary:'https://wikiwiki.jp/poke-poke/%E3%82%AB%E3%83%BC%E3%83%89%E4%B8%80%E8%A6%A7'},
{id:'A2-063',name:'トゲピー',dex:175,hp:50,stage:'たね',weakness:'鋼',retreat:1,template:'A2-001',attack:{name:'はたく',damage:20,effect:'',cost:{超:1}},secondary:'https://wikiwiki.jp/poke-poke/%E3%82%AB%E3%83%BC%E3%83%89%E4%B8%80%E8%A6%A7'},
{id:'A2-064',name:'トゲチック',dex:176,hp:80,stage:'1進化',weakness:'鋼',retreat:1,template:'A2-002',attack:{name:'ようせいのかぜ',damage:40,effect:'',cost:{超:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-064'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa=c.id==='A2-063'||c.id==='A2-064'?'超':'雷';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=[];r.attacks=[c.noDamage?{...noDamageTemplate,name:'ボルテージアロー',effect:c.effect,cost:c.cost}:c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3111','3117'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3106','3112'],['summary.missingJapaneseDetails','776','770']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const expected=[
['A2-059','ルクシオ',404,90,'1進化','闘',1,'でんきのツメ',40,'',{雷:1,無:1},'雷'],
['A2-060','レントラー',405,130,'2進化','闘',0,'ボルテージアロー',noDamageTemplate.damage,'このポケモンから雷エネルギーをすべてトラッシュし、相手のポケモン1匹に120ダメージ。',{雷:3},'雷'],
['A2-061','パチリスex',417,120,'たね','闘',1,'ガジェットスパーク','40+','このポケモンに「ポケモンのどうぐ」がついているなら、40ダメージ追加。',{雷:2},'雷'],
['A2-062','ロトム',479,70,'たね','闘',1,'アサルトレーザー','20+','相手のバトルポケモンに「ポケモンのどうぐ」がついているなら、30ダメージ追加。',{無:1},'雷'],
['A2-063','トゲピー',175,50,'たね','鋼',1,'はたく',20,'',{超:1},'超'],
['A2-064','トゲチック',176,80,'1進化','鋼',1,'ようせいのかぜ',40,'',{超:1},'超']
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,type] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-059 through A2-064 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-059-064-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3117);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3112);assert.equal(report.summary.missingJapaneseDetails,770);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-059 through A2-064 applied: '+JSON.stringify(report.summary));
