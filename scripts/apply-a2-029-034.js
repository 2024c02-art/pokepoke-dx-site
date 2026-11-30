'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const abilityTemplate=details['A1A-006']?.abilities?.[0];assert.ok(abilityTemplate,'verified Ability schema template required');const abilityEffectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(abilityEffectKey);
const cards=[
{id:'A2-029',name:'ゴウカザルex',dex:392,hp:170,stage:'2進化',weakness:'水',retreat:0,template:'A1A-006',attack:{name:'フレアドライブ',damage:140,effect:'このポケモンから炎エネルギーをすべてトラッシュ。',cost:{炎:2}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-029-infernape-ex'},
{id:'A2-030',name:'ヒートロトム',dex:479,hp:80,stage:'たね',weakness:'水',retreat:1,template:'A2-027',attack:{name:'ヒートブレス',damage:'30+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{炎:1,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-030-heat-rotom'},
{id:'A2-031',name:'ウリムー',dex:220,hp:60,stage:'たね',weakness:'鋼',retreat:2,template:'A1A-020',attack:{name:'ずつき',damage:40,effect:'',cost:{水:1,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-031-swinub'},
{id:'A2-032',name:'イノムー',dex:221,hp:110,stage:'1進化',weakness:'鋼',retreat:3,template:'A1A-021',abilityName:'あついしぼう',abilityEffect:'このポケモンが、炎または水ポケモンから受けるワザのダメージを-20する。',attack:{name:'ぶちかます',damage:60,effect:'',cost:{水:2,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-032-piloswine'},
{id:'A2-033',name:'マンムー',dex:473,hp:160,stage:'2進化',weakness:'鋼',retreat:4,template:'A2-003',abilityName:'あついしぼう',abilityEffect:'このポケモンが、炎または水ポケモンから受けるワザのダメージを-30する。',attack:{name:'フロストダンプ',damage:120,effect:'',cost:{水:3,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-033-mamoswine'},
{id:'A2-034',name:'レジアイス',dex:378,hp:110,stage:'たね',weakness:'鋼',retreat:2,template:'A1A-020',abilityName:'クリスタルボディ',abilityEffect:'このポケモンは、相手のポケモンが使うワザの効果を受けない。',attack:{name:'フロストスマッシュ',damage:50,effect:'',cost:{水:2}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-034-regice'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa=c.id==='A2-029'||c.id==='A2-030'?'炎':'水';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=c.abilityName?[{...abilityTemplate,name:c.abilityName,[abilityEffectKey]:c.abilityEffect}]:[];r.attacks=[c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3081','3087'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3076','3082'],['summary.missingJapaneseDetails','806','800']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-029','ゴウカザルex',392,170,'2進化','水',0,'フレアドライブ',140,'このポケモンから炎エネルギーをすべてトラッシュ。',{炎:2},[],'炎'],
['A2-030','ヒートロトム',479,80,'たね','水',1,'ヒートブレス','30+','コインを1回投げオモテなら、30ダメージ追加。',{炎:1,無:1},[],'炎'],
['A2-031','ウリムー',220,60,'たね','鋼',2,'ずつき',40,'',{水:1,無:1},[],'水'],
['A2-032','イノムー',221,110,'1進化','鋼',3,'ぶちかます',60,'',{水:2,無:1},[{name:'あついしぼう',[effectKey]:'このポケモンが、炎または水ポケモンから受けるワザのダメージを-20する。'}],'水'],
['A2-033','マンムー',473,160,'2進化','鋼',4,'フロストダンプ',120,'',{水:3,無:1},[{name:'あついしぼう',[effectKey]:'このポケモンが、炎または水ポケモンから受けるワザのダメージを-30する。'}],'水'],
['A2-034','レジアイス',378,110,'たね','鋼',2,'フロストスマッシュ',50,'',{水:2},[{name:'クリスタルボディ',[effectKey]:'このポケモンは、相手のポケモンが使うワザの効果を受けない。'}],'水']
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,abilities,type] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-029 through A2-034 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-029-034-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3087);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3082);assert.equal(report.summary.missingJapaneseDetails,800);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-029 through A2-034 applied: '+JSON.stringify(report.summary));
