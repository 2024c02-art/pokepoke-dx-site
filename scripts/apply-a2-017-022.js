'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const noDamageTemplate=Object.values(details).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);
assert.ok(noDamageTemplate,'existing no-damage attack template is required');
const abilityTemplate=details['A1A-006']?.abilities?.[0];assert.ok(abilityTemplate,'verified Ability schema template required');
const abilityEffectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(abilityEffectKey,'Ability effect field must be recognized');
const cards=[
{id:'A2-017',name:'ミツハニー',dex:415,hp:50,stage:'たね',weakness:'炎',retreat:1,template:'A2-001',noDamage:true,effect:'自分の山札からたねポケモンをランダムに1枚、ベンチに出す。',cost:{無:1},secondary:'https://gamevika.com/ja/ptcgp/card/a2-017-combee'},
{id:'A2-018',name:'ビークイン',dex:416,hp:100,stage:'1進化',weakness:'炎',retreat:2,template:'A2-002',attack:{name:'つきさす',damage:70,effect:'',cost:{草:2}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-018-vespiquen'},
{id:'A2-019',name:'マスキッパ',dex:455,hp:90,stage:'たね',weakness:'炎',retreat:1,template:'A2-001',attack:{name:'ウィップダウン',damage:'40+',effect:'コインを1回投げオモテなら、50ダメージ追加。',cost:{草:2,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-019-carnivine'},
{id:'A2-020',name:'リーフィア',dex:470,hp:90,stage:'1進化',weakness:'炎',retreat:1,template:'A2-002',attack:{name:'はっぱサイクロン',damage:90,effect:'次の自分の番、このポケモンはワザが使えない。',cost:{草:1,無:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-020'},
{id:'A2-021',name:'カットロトム',dex:479,hp:80,stage:'たね',weakness:'炎',retreat:1,template:'A2-001',attack:{name:'エナジーカット',damage:30,effect:'コインを1回投げオモテなら、相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。',cost:{草:1,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-021-mow-rotom'},
{id:'A2-022',name:'シェイミ',dex:492,hp:60,stage:'たね',weakness:'炎',retreat:1,template:'A2-001',abilityName:'かおるはなぞの',abilityEffect:'自分の番に1回使える。自分のポケモン全員のHPを10回復。',attack:{name:'はねまわる',damage:30,effect:'',cost:{草:1,無:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-022'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='草';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=c.abilityName?[{...abilityTemplate,name:c.abilityName,[abilityEffectKey]:c.abilityEffect}]:[];r.attacks=[c.noDamage?{...noDamageTemplate,name:c.name==='ミツハニー'?'なかまをよぶ':'',effect:c.effect,cost:c.cost}:c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3069','3075'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3064','3070'],['summary.missingJapaneseDetails','818','812']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-017','ミツハニー',415,50,'たね','炎',1,'なかまをよぶ',null,'自分の山札からたねポケモンをランダムに1枚、ベンチに出す。',{無:1},[]],
['A2-018','ビークイン',416,100,'1進化','炎',2,'つきさす',70,'',{草:2},[]],
['A2-019','マスキッパ',455,90,'たね','炎',1,'ウィップダウン','40+','コインを1回投げオモテなら、50ダメージ追加。',{草:2,無:1},[]],
['A2-020','リーフィア',470,90,'1進化','炎',1,'はっぱサイクロン',90,'次の自分の番、このポケモンはワザが使えない。',{草:1,無:1},[]],
['A2-021','カットロトム',479,80,'たね','炎',1,'エナジーカット',30,'コインを1回投げオモテなら、相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。',{草:1,無:1},[]],
['A2-022','シェイミ',492,60,'たね','炎',1,'はねまわる',30,'',{草:1,無:1},[{name:'かおるはなぞの',[effectKey]:'自分の番に1回使える。自分のポケモン全員のHPを10回復。'}]]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,abilities] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'草');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);if(id==='A2-017')assert.equal(a.damage,noDamageTemplate.damage);else assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-017 through A2-022 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-017-022-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3075);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3070);assert.equal(report.summary.missingJapaneseDetails,812);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-017 through A2-022 applied: '+JSON.stringify(report.summary));
