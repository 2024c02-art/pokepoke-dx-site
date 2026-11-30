'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const noDamageTemplate=Object.values(details).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const cards=[
{id:'A2-095',name:'エルレイドex',dex:475,hp:170,stage:'2進化',weakness:'超',retreat:2,template:'A2-003',attack:{name:'エナジーブレード',damage:'70+',effect:'相手のバトルポケモンについているエネルギーの数×20ダメージ追加。',cost:{闘:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-095'},
{id:'A2-096',name:'ヤミカラス',dex:198,hp:60,stage:'たね',weakness:'雷',retreat:1,template:'A2-001',attack:{name:'つつく',damage:20,effect:'',cost:{悪:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-096'},
{id:'A2-097',name:'ドンカラス',dex:430,hp:100,stage:'1進化',weakness:'雷',retreat:1,template:'A2-002',noDamage:true,effect:'相手のポケモン1匹に50ダメージ。',cost:{悪:2},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-097'},
{id:'A2-098',name:'ニューラ',dex:215,hp:60,stage:'たね',weakness:'草',retreat:1,template:'A2-001',attack:{name:'ダブルひっかき',damage:'20×',effect:'コインを2回投げ、オモテの数×20ダメージ。',cost:{悪:1}},secondary:'https://game8.jp/pokemon-tcg-pocket/666847'},
{id:'A2-099',name:'マニューラex',dex:461,hp:140,stage:'1進化',weakness:'草',retreat:1,template:'A2-002',attack:{name:'スクラッチネイル',damage:'30+',effect:'相手のバトルポケモンがダメージを受けているなら、40ダメージ追加。',cost:{悪:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-099'},
{id:'A2-100',name:'ポチエナ',dex:261,hp:60,stage:'たね',weakness:'草',retreat:1,template:'A2-001',attack:{name:'かみつく',damage:20,effect:'',cost:{悪:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-100'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='悪';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=[];r.attacks=[c.noDamage?{...noDamageTemplate,name:'ちょくげきひこう',effect:c.effect,cost:c.cost}:c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3147','3153'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3142','3148'],['summary.missingJapaneseDetails','740','734']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const expected=[
['A2-095','エルレイドex',475,170,'2進化','超',2,'エナジーブレード','70+','相手のバトルポケモンについているエネルギーの数×20ダメージ追加。',{闘:2}],
['A2-096','ヤミカラス',198,60,'たね','雷',1,'つつく',20,'',{悪:1}],
['A2-097','ドンカラス',430,100,'1進化','雷',1,'ちょくげきひこう',noDamageTemplate.damage,'相手のポケモン1匹に50ダメージ。',{悪:2}],
['A2-098','ニューラ',215,60,'たね','草',1,'ダブルひっかき','20×','コインを2回投げ、オモテの数×20ダメージ。',{悪:1}],
['A2-099','マニューラex',461,140,'1進化','草',1,'スクラッチネイル','30+','相手のバトルポケモンがダメージを受けているなら、40ダメージ追加。',{悪:1}],
['A2-100','ポチエナ',261,60,'たね','草',1,'かみつく',20,'',{悪:1}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'悪');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-095 through A2-100 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-095-100-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3153);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3148);assert.equal(report.summary.missingJapaneseDetails,734);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-095 through A2-100 applied: '+JSON.stringify(report.summary));
