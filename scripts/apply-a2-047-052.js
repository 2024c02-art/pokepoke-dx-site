'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const noDamageTemplate=Object.values(details).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const cards=[
{id:'A2-047',name:'ウォッシュロトム',dex:479,hp:80,stage:'たね',weakness:'雷',retreat:2,template:'A2-031',attacks:[{name:'スプラッシュ',damage:30,effect:'',cost:{水:1}}],secondary:'https://gamevika.com/ja/ptcgp/card/a2-047-wash-rotom'},
{id:'A2-048',name:'フロストロトム',dex:479,hp:80,stage:'たね',weakness:'鋼',retreat:1,template:'A2-031',attacks:[{name:'ふぶき',damage:30,effect:'相手のベンチポケモン全員にも10ダメージ。',cost:{水:2}}],secondary:'https://www.pokemontcgpocket.app/ja/card/A2-048'},
{id:'A2-049',name:'パルキアex',dex:484,hp:150,stage:'たね',weakness:'雷',retreat:2,template:'A2-031',attacks:[{name:'きりさく',damage:30,effect:'',cost:{水:1}},{name:'ディメンションストーム',damage:150,effect:'このポケモンから水エネルギーを3個トラッシュし、相手のベンチポケモン全員にも20ダメージ。',cost:{水:3,無:1}}],secondary:'https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98'},
{id:'A2-050',name:'マナフィ',dex:490,hp:50,stage:'たね',weakness:'雷',retreat:1,template:'A2-031',noDamage:true,effect:'自分のベンチポケモンを2匹選び、エネルギーゾーンから水エネルギーを出し、1個ずつつける。',cost:{水:1},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-050'},
{id:'A2-051',name:'コイル',dex:81,hp:60,stage:'たね',weakness:'闘',retreat:1,template:'A2-031',attacks:[{name:'ぶつかる',damage:10,effect:'',cost:{無:1}}],secondary:'https://tcgpocket.centropkmn.com/ja_JP/a2/051-magnemite'},
{id:'A2-052',name:'レアコイル',dex:82,hp:80,stage:'1進化',weakness:'闘',retreat:1,template:'A2-032',attacks:[{name:'ピッカリだま',damage:50,effect:'',cost:{雷:2}}],secondary:'https://wikiwiki.jp/poke-poke/%E3%83%AC%E3%82%A2%E3%82%B3%E3%82%A4%E3%83%AB'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa=c.id==='A2-051'||c.id==='A2-052'?'雷':'水';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=[];r.attacks=c.noDamage?[{...noDamageTemplate,name:'うみのおくりもの',effect:c.effect,cost:c.cost}]:c.attacks;r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3099','3105'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3094','3100'],['summary.missingJapaneseDetails','788','782']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));const noDamageTemplate=Object.values(d).flatMap(c=>c.attacks||[]).find(a=>a.damage===null||a.damage===0||a.damage===''||a.damage===undefined);assert.ok(noDamageTemplate);
const expected=[
['A2-047','ウォッシュロトム',479,80,'たね','雷',2,'スプラッシュ',30,'',{水:1},'水',1],
['A2-048','フロストロトム',479,80,'たね','鋼',1,'ふぶき',30,'相手のベンチポケモン全員にも10ダメージ。',{水:2},'水',1],
['A2-050','マナフィ',490,50,'たね','雷',1,'うみのおくりもの',noDamageTemplate.damage,'自分のベンチポケモンを2匹選び、エネルギーゾーンから水エネルギーを出し、1個ずつつける。',{水:1},'水',1],
['A2-051','コイル',81,60,'たね','闘',1,'ぶつかる',10,'',{無:1},'雷',1],
['A2-052','レアコイル',82,80,'1進化','闘',1,'ピッカリだま',50,'',{雷:2},'雷',1]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost,type,attackCount] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,attackCount);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
const p=d['A2-049'];assert.ok(p);assert.equal(p.nameJa,'パルキアex');assert.equal(p.nationalDexNumber,484);assert.equal(p.hp,150);assert.equal(p.typeJa,'水');assert.equal(p.stageJa,'たね');assert.equal(p.weaknessText,'雷');assert.equal(p.weaknessValue,'+20');assert.equal(p.retreatCost,2);assert.deepEqual(p.abilities,[]);assert.equal(p.attacks.length,2);
assert.deepEqual(p.attacks[0],{name:'きりさく',damage:30,effect:'',cost:{水:1}});
assert.deepEqual(p.attacks[1],{name:'ディメンションストーム',damage:150,effect:'このポケモンから水エネルギーを3個トラッシュし、相手のベンチポケモン全員にも20ダメージ。',cost:{水:3,無:1}});
assert.equal(p.detailAvailable,true);assert.equal(p.identityVerified,true);assert.equal(p.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/A2-049');
console.log('A2-047 through A2-052 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-047-052-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3105);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3100);assert.equal(report.summary.missingJapaneseDetails,782);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-047 through A2-052 applied: '+JSON.stringify(report.summary));
