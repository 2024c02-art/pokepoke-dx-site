'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html'),coveragePath=path.join(root,'tests/card-japanese-detail-coverage-regression.js');
let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0,'detail object exists');
const objectStart=html.indexOf('{',start);let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'detail object closes');
const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const cards=[
{id:'A3A-049',name:'コドラ',dex:305,hp:100,type:'鋼',stage:'1進化',weak:'炎',retreat:3,attacks:[{name:'つきたおし',damage:60,effect:'',cost:{鋼:2,無:1}}]},
{id:'A3A-050',name:'ボスゴドラ',dex:306,hp:160,type:'鋼',stage:'2進化',weak:'炎',retreat:4,attacks:[{name:'ギガインパクト',damage:150,effect:'次の自分の番、このポケモンはワザが使えない。',cost:{鋼:2,無:2}}]},
{id:'A3A-051',name:'テッシード',dex:597,hp:60,type:'鋼',stage:'たね',weak:'炎',retreat:2,attacks:[{name:'トゲでさす',damage:40,effect:'',cost:{鋼:1,無:1}}]},
{id:'A3A-052',name:'ナットレイ',dex:598,hp:110,type:'鋼',stage:'1進化',weak:'炎',retreat:3,abilities:[{name:'はがねのトゲ',effect:'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに20ダメージ。'}],attacks:[{name:'かいてんアタック',damage:70,effect:'',cost:{鋼:2,無:1}}]},
{id:'A3A-053',name:'ツンデツンデ',dex:805,hp:110,type:'鋼',stage:'たね',weak:'炎',retreat:3,attacks:[{name:'ブラスロック',damage:40,effect:'次の相手の番、このポケモンが受けるワザのダメージを-20する。',cost:{鋼:1,無:1}}]},
{id:'A3A-054',name:'ヨーテリー',dex:506,hp:60,type:'無色',stage:'たね',weak:'闘',retreat:1,attacks:[{name:'たいあたり',damage:20,effect:'',cost:{無:1}}]},
{id:'A3A-055',name:'ハーデリア',dex:507,hp:80,type:'無色',stage:'1進化',weak:'闘',retreat:1,attacks:[{name:'かみつく',damage:30,effect:'',cost:{無:1}}]},
{id:'A3A-056',name:'ムーランド',dex:508,hp:140,type:'無色',stage:'2進化',weak:'闘',retreat:2,abilities:[{name:'ばんけんがお',effect:'このポケモンがバトル場にいるかぎり、相手のバトルポケモンの、ワザを使うためのエネルギーを、無色エネルギー1個ぶん多くする。'}],attacks:[{name:'するどいキバ',damage:70,effect:'',cost:{無:2}}]},
{id:'A3A-057',name:'ヌイコグマ',dex:759,hp:70,type:'無色',stage:'たね',weak:'闘',retreat:2,attacks:[{name:'ぶつかる',damage:40,effect:'',cost:{無:2}}]},
{id:'A3A-058',name:'キテルグマ',dex:760,hp:120,type:'無色',stage:'1進化',weak:'闘',retreat:3,attacks:[{name:'かいりきハッグ',damage:null,effect:'コインを2回投げ、すべてオモテなら、相手のバトルポケモンをきぜつさせる。',cost:{無:3}}]},
{id:'A3A-059',name:'ヤレユータン',dex:765,hp:100,type:'無色',stage:'たね',weak:'闘',retreat:2,attacks:[{name:'ぶちかます',damage:70,effect:'',cost:{無:3}}]},
{id:'A3A-060',name:'タイプ：ヌル',dex:772,hp:80,type:'無色',stage:'たね',weak:'闘',retreat:2,attacks:[{name:'クイックアタック',damage:'20+',effect:'コインを1回投げオモテなら、20ダメージ追加。',cost:{無:1}}]}
];
const wiki='https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9';
for(const item of cards){
 assert.equal(details[item.id],undefined,item.id+' is currently missing');
 const c=JSON.parse(JSON.stringify(details['A2b-001']));
 Object.assign(c,{
  id:item.id,set:'A3A',number:Number(item.id.slice(-3)),nameJa:item.name,nationalDexNumber:item.dex,
  hp:item.hp,typeJa:item.type,stageJa:item.stage,weaknessText:item.weak,weaknessValue:'+20',
  trainerTypeJa:null,cardEffectAvailable:false,cardEffectText:null,retreatCost:item.retreat,retreatEnergyIcons:[],
  abilities:item.abilities||[],attacks:item.attacks,detailAvailable:true,identityVerified:true,
  sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+item.id.replace('A3A-','A3a-'),
  source:'pokemontcgpocket.app (community database; not official)',secondarySourceUrl:wiki
 });
 delete c.isEx;
 details[item.id]=c;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3510','3522'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3506','3518'],
 ['summary.missingJapaneseDetails','376','364']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a3a-049-060-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst expected=[\n['A3A-049','コドラ',305,100,'鋼','1進化','炎',3,false,[],[{name:'つきたおし',damage:60,effect:'',cost:{鋼:2,無:1}}]],\n['A3A-050','ボスゴドラ',306,160,'鋼','2進化','炎',4,false,[],[{name:'ギガインパクト',damage:150,effect:'次の自分の番、このポケモンはワザが使えない。',cost:{鋼:2,無:2}}]],\n['A3A-051','テッシード',597,60,'鋼','たね','炎',2,false,[],[{name:'トゲでさす',damage:40,effect:'',cost:{鋼:1,無:1}}]],\n['A3A-052','ナットレイ',598,110,'鋼','1進化','炎',3,false,[{name:'はがねのトゲ',effect:'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに20ダメージ。'}],[{name:'かいてんアタック',damage:70,effect:'',cost:{鋼:2,無:1}}]],\n['A3A-053','ツンデツンデ',805,110,'鋼','たね','炎',3,false,[],[{name:'ブラスロック',damage:40,effect:'次の相手の番、このポケモンが受けるワザのダメージを-20する。',cost:{鋼:1,無:1}}]],\n['A3A-054','ヨーテリー',506,60,'無色','たね','闘',1,false,[],[{name:'たいあたり',damage:20,effect:'',cost:{無:1}}]],\n['A3A-055','ハーデリア',507,80,'無色','1進化','闘',1,false,[],[{name:'かみつく',damage:30,effect:'',cost:{無:1}}]],\n['A3A-056','ムーランド',508,140,'無色','2進化','闘',2,false,[{name:'ばんけんがお',effect:'このポケモンがバトル場にいるかぎり、相手のバトルポケモンの、ワザを使うためのエネルギーを、無色エネルギー1個ぶん多くする。'}],[{name:'するどいキバ',damage:70,effect:'',cost:{無:2}}]],\n['A3A-057','ヌイコグマ',759,70,'無色','たね','闘',2,false,[],[{name:'ぶつかる',damage:40,effect:'',cost:{無:2}}]],\n['A3A-058','キテルグマ',760,120,'無色','1進化','闘',3,false,[],[{name:'かいりきハッグ',damage:null,effect:'コインを2回投げ、すべてオモテなら、相手のバトルポケモンをきぜつさせる。',cost:{無:3}}]],\n['A3A-059','ヤレユータン',765,100,'無色','たね','闘',2,false,[],[{name:'ぶちかます',damage:70,effect:'',cost:{無:3}}]],\n['A3A-060','タイプ：ヌル',772,80,'無色','たね','闘',2,false,[],[{name:'クイックアタック',damage:'20+',effect:'コインを1回投げオモテなら、20ダメージ追加。',cost:{無:1}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconsole.log('A3a-049 through A3a-060 Japanese detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3522);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3518);
assert.equal(report.summary.missingJapaneseDetails,364);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const item of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
console.log('Added A3a-049 through A3a-060; audit '+JSON.stringify(report.summary));
