'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html');let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0);const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const cards=[
{id:'A2-041',name:'トリトドン',dex:423,hp:120,stage:'1進化',weakness:'雷',retreat:3,template:'A2-036',attack:{name:'だくりゅう',damage:60,effect:'相手のベンチポケモン1匹にも20ダメージ。',cost:{水:2,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-041-gastrodon'},
{id:'A2-042',name:'ケイコウオ',dex:456,hp:50,stage:'たね',weakness:'雷',retreat:1,template:'A2-031',attack:{name:'ゆうがにおよぐ',damage:10,effect:'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',cost:{水:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-042-finneon'},
{id:'A2-043',name:'ネオラント',dex:457,hp:90,stage:'1進化',weakness:'雷',retreat:1,template:'A2-036',attack:{name:'たきのぼり',damage:50,effect:'',cost:{水:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-043-lumineon'},
{id:'A2-044',name:'ユキカブリ',dex:459,hp:70,stage:'たね',weakness:'鋼',retreat:2,template:'A2-031',attack:{name:'こおりのつぶて',damage:'10+',effect:'相手のバトルポケモンが闘ポケモンなら、30ダメージ追加。',cost:{水:1}},secondary:'https://www.pokemontcgpocket.app/ja/card/A2-044'},
{id:'A2-045',name:'ユキノオー',dex:460,hp:140,stage:'1進化',weakness:'鋼',retreat:4,template:'A2-036',attack:{name:'こおりのいぶき',damage:120,effect:'',cost:{水:3,無:1}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-045-abomasnow'},
{id:'A2-046',name:'グレイシア',dex:471,hp:90,stage:'1進化',weakness:'鋼',retreat:1,template:'A2-036',attack:{name:'れいとうビーム',damage:60,effect:'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',cost:{水:2}},secondary:'https://gamevika.com/ja/ptcgp/card/a2-046-glaceon'}
];
for(const c of cards){assert.equal(details[c.id],undefined,c.id+' missing');const base=details[c.template];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified template '+c.template);const r=JSON.parse(JSON.stringify(base));r.id=c.id;r.set='A2';r.number=Number(c.id.slice(-3));r.nameJa=c.name;r.hp=c.hp;r.typeJa='水';r.stageJa=c.stage;r.nationalDexNumber=c.dex;r.weaknessText=c.weakness;r.weaknessValue='+20';r.trainerTypeJa=null;r.cardEffectAvailable=false;r.cardEffectText=null;r.retreatCost=c.retreat;r.abilities=[];r.attacks=[c.attack];r.detailAvailable=true;r.identityVerified=true;r.sourceUrl='https://www.pokemontcgpocket.app/ja/card/'+c.id;r.source='pokemontcgpocket.app (community card database; not official)';r.secondarySourceUrl=c.secondary;details[c.id]=r;}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),'utf8');const counts=[['summary.embeddedJapaneseDetailRecords','3093','3099'],['summary.catalogPrintsWithEmbeddedJapaneseDetails','3088','3094'],['summary.missingJapaneseDetails','794','788']];
for(const [label,before,after] of counts){const old='assert.equal('+label+', '+before+')';assert.ok(coverage.includes(old),'missing count assertion '+old);coverage=coverage.replace(old,'assert.equal('+label+', '+after+')');}
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-coverage-regression.js'),coverage);
const test=`'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch==='\\\\')escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const expected=[
['A2-041','トリトドン',423,120,'1進化','雷',3,'だくりゅう',60,'相手のベンチポケモン1匹にも20ダメージ。',{水:2,無:1}],
['A2-042','ケイコウオ',456,50,'たね','雷',1,'ゆうがにおよぐ',10,'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',{水:1}],
['A2-043','ネオラント',457,90,'1進化','雷',1,'たきのぼり',50,'',{水:1}],
['A2-044','ユキカブリ',459,70,'たね','鋼',2,'こおりのつぶて','10+','相手のバトルポケモンが闘ポケモンなら、30ダメージ追加。',{水:1}],
['A2-045','ユキノオー',460,140,'1進化','鋼',4,'こおりのいぶき',120,'',{水:3,無:1}],
['A2-046','グレイシア',471,90,'1進化','鋼',1,'れいとうビーム',60,'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',{水:2}]
];
for(const [id,name,dex,hp,stage,weak,retreat,attackName,damage,effect,cost] of expected){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,'水');assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);const a=c.attacks[0];assert.equal(a.name,attackName);assert.equal(a.damage,damage);assert.equal(a.effect,effect);assert.deepEqual(a.cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.secondarySourceUrl.startsWith('https://'));}
console.log('A2-041 through A2-046 Japanese card-detail regressions passed.');
`;
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-041-046-regression.js'),test);
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));const report=audit(html);assert.equal(report.summary.embeddedJapaneseDetailRecords,3099);assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3094);assert.equal(report.summary.missingJapaneseDetails,788);for(const c of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===c.id),c.id+' covered');console.log('A2-041 through A2-046 applied: '+JSON.stringify(report.summary));
