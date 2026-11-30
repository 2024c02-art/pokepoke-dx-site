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
{id:'A2-053',name:'ジバコイル',dex:462,hp:140,stage:'2進化',weakness:'闘',retreat:2,template:'A2-003',attack:{name:'サンダーブラスト',damage:110,effect:'このポケモンから雷エネルギーを1個トラッシュ。',cost:{雷:1,無:2}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-053'},
{id:'A2-054',name:'ビリリダマ',dex:100,hp:60,stage:'たね',weakness:'闘',retreat:1,template:'A2-051',attack:{name:'ばくはつ',damage:30,effect:'このポケモンにも10ダメージ。',cost:{雷:1}},secondary:'https://game8.jp/pokemon-tcg-pocket/666809'},
{id:'A2-055',name:'マルマイン',dex:101,hp:80,stage:'1進化',weakness:'闘',retreat:1,template:'A2-052',attack:{name:'ボールアタック',damage:50,effect:'',cost:{雷:1}},secondary:'https://wikiwiki.jp/poke-poke/%E3%82%AB%E3%83%BC%E3%83%89%E4%B8%80%E8%A6%A7'},
{id:'A2-056',name:'エレブー',dex:125,hp:80,stage:'たね',weakness:'闘',retreat:2,template:'A2-051',noDamage:true,effect:'自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。',cost:{雷:1},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-056'},
{id:'A2-057',name:'エレキブル',dex:466,hp:120,stage:'1進化',weakness:'闘',retreat:3,template:'A2-052',attack:{name:'エキサイトボルト',damage:'40+',effect:'追加で雷エネルギーが2個ついているなら、80ダメージ追加。',cost:{雷:2}},secondary:'https://wikiwiki.jp/poke-poke/%E3%82%AB%E3%83%BC%E3%83%89%E4%B8%80%E8%A6%A7'},
{id:'A2-058',name:'コリンク',dex:403,hp:60,stage:'たね',weakness:'闘',retreat:1,template:'A2-051',abilityName:'かくれる',abilityEffect:'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',attack:{name:'かみつく',damage:20,effect:'',cost:{雷:1}},secondary:'https://game8.jp/pokemon-tcg-pocket/666811'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='雷';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=c.abilityName?[{...abilityTemplate,name:c.abilityName,[abilityEffectKey]:c.abilityEffect}]:[];r.attacks=[c.noDamage?{...noDamageTemplate,name:'じゅうでん',effect:c.effect,cost:c.cost}:c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3105','3111'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3100','3106'],['summary.missingJapaneseDetails','782','776']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);const abilityTemplate=d['A1A-006'].abilities[0],effectKey=['effect','text','description'].find(k=>Object.hasOwn(abilityTemplate,k));assert.ok(effectKey);
const expected=[
['A2-053','ジバコイル',462,140,'2進化','闘',2,'サンダーブラスト',110,'このポケモンから雷エネルギーを1個トラッシュ。',{雷:1,無:2},[]],
['A2-054','ビリリダマ',100,60,'たね','闘',1,'ばくはつ',30,'このポケモンにも10ダメージ。',{雷:1},[]],
['A2-055','マルマイン',101,80,'1進化','闘',1,'ボールアタック',50,'',{雷:1},[]],
['A2-056','エレブー',125,80,'たね','闘',2,'じゅうでん',noDamageTemplate.damage,'自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。',{雷:1},[]],
['A2-057','エレキブル',466,120,'1進化','闘',3,'エキサイトボルト','40+','追加で雷エネルギーが2個ついているなら、80ダメージ追加。',{雷:2},[]],
['A2-058','コリンク',403,60,'たね','闘',1,'かみつく',20,'',{雷:1},[{name:'かくれる',[effectKey]:'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。'}]]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,abilities] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'雷');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,abilities);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-053 through A2-058 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-053-058-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3111);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3106);assert.equal(report.summary.missingJapaneseDetails,776);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-053 through A2-058 applied: '+JSON.stringify(report.summary));
