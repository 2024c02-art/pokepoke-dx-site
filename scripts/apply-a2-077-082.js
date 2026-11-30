'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const noDamageTemplate=Object.values(details).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const abilityTemplate=details['A1A-006']?.abilities?.[0];assert.ok(abilityTemplate);const abilityEffectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(abilityEffectKey);
const cards=[
{id:'A2-077',name:'アグノム',dex:482,hp:70,stage:'たね',weakness:'悪',retreat:1,template:'A2-001',noDamage:true,effect:'相手のポケモン1匹に20ダメージ。',cost:{超:1},secondary:'https://gamevika.com/ja/ptcgp/card/a2-077-azelf'},
{id:'A2-078',name:'ギラティナ',dex:487,hp:120,stage:'たね',weakness:'悪',retreat:2,template:'A2-001',abilityName:'ふゆう',abilityEffect:'このポケモンにエネルギーがついているなら、このポケモンのにげるためのエネルギーを、すべてなくす。',attack:{name:'ホロウショット',damage:70,effect:'',cost:{超:2,無:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-078'},
{id:'A2-079',name:'クレセリア',dex:488,hp:110,stage:'たね',weakness:'悪',retreat:2,template:'A2-001',attack:{name:'ムーンライトゲイン',damage:50,effect:'このポケモンのHPを20回復。',cost:{超:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-079'},
{id:'A2-080',name:'サイホーン',dex:111,hp:80,stage:'たね',weakness:'草',retreat:3,template:'A2-001',attack:{name:'つのでつく',damage:40,effect:'',cost:{闘:1,無:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-080'},
{id:'A2-081',name:'サイドン',dex:112,hp:110,stage:'1進化',weakness:'草',retreat:3,template:'A2-002',attack:{name:'たたきつぶす',damage:70,effect:'',cost:{闘:2,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-081-rhydon'},
{id:'A2-082',name:'ドサイドン',dex:464,hp:160,stage:'2進化',weakness:'草',retreat:4,template:'A2-003',attack:{name:'マウンテンスイング',damage:150,effect:'自分の山札を上から3枚トラッシュ。',cost:{闘:3,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-082-rhyperior'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa=c.id==='A2-080'||c.id==='A2-081'||c.id==='A2-082'?'闘':'超';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=c.abilityName?[{...abilityTemplate,name:c.abilityName,[abilityEffectKey]:c.abilityEffect}]:[];r.attacks=[c.noDamage?{...noDamageTemplate,name:'サイコアロー',effect:c.effect,cost:c.cost}:c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3129','3135'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3124','3130'],['summary.missingJapaneseDetails','758','752']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-077','アグノム',482,70,'たね','悪',1,'サイコアロー',noDamageTemplate.damage,'相手のポケモン1匹に20ダメージ。',{超:1},'超',[]],
['A2-078','ギラティナ',487,120,'たね','悪',2,'ホロウショット',70,'',{超:2,無:1},'超',[{name:'ふゆう',[effectKey]:'このポケモンにエネルギーがついているなら、このポケモンのにげるためのエネルギーを、すべてなくす。'}]],
['A2-079','クレセリア',488,110,'たね','悪',2,'ムーンライトゲイン',50,'このポケモンのHPを20回復。',{超:2},'超',[]],
['A2-080','サイホーン',111,80,'たね','草',3,'つのでつく',40,'',{闘:1,無:1},'闘',[]],
['A2-081','サイドン',112,110,'1進化','草',3,'たたきつぶす',70,'',{闘:2,無:1},'闘',[]],
['A2-082','ドサイドン',464,160,'2進化','草',4,'マウンテンスイング',150,'自分の山札を上から3枚トラッシュ。',{闘:3,無:1},'闘',[]]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,type,abilities] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-077 through A2-082 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-077-082-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3135);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3130);assert.equal(report.summary.missingJapaneseDetails,752);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-077 through A2-082 applied: '+JSON.stringify(report.summary));
