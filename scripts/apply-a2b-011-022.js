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
{id:'A2b-011',name:'ブーバー',dex:126,hp:70,type:'炎',stage:'たね',weak:'水',retreat:1,attack:{name:'ほのお',damage:20,effect:'',cost:{炎:1}}},
{id:'A2b-012',name:'ブーバーン',dex:467,hp:120,type:'炎',stage:'1進化',weak:'水',retreat:3,attack:{name:'えんばく',damage:70,effect:'次の相手の番、このワザを受けたポケモンがワザを使うとき、相手はコインを1回投げる。ウラならそのワザは失敗。',cost:{炎:2,無:1}}},
{id:'A2b-013',name:'パルデアケンタロス',dex:128,hp:110,type:'炎',stage:'たね',weak:'水',retreat:2,attack:{name:'ブレイズタックル',damage:80,effect:'このポケモンにも10ダメージ。',cost:{炎:1,無:2}}},
{id:'A2b-014',name:'メノクラゲ',dex:72,hp:70,type:'水',stage:'たね',weak:'雷',retreat:1,attack:{name:'みずかけ',damage:10,effect:'',cost:{水:1}}},
{id:'A2b-015',name:'ドククラゲ',dex:73,hp:100,type:'水',stage:'1進化',weak:'雷',retreat:1,attack:{name:'スプラッシュ',damage:40,effect:'',cost:{水:1}}},
{id:'A2b-016',name:'ブイゼル',dex:418,hp:70,type:'水',stage:'たね',weak:'雷',retreat:1,attack:{name:'みずでっぽう',damage:10,effect:'',cost:{水:1}}},
{id:'A2b-017',name:'フローゼル',dex:419,hp:90,type:'水',stage:'1進化',weak:'雷',retreat:1,attack:{name:'ウォーターアロー',damage:null,effect:'相手のポケモン1匹に30ダメージ。',cost:{水:1}}},
{id:'A2b-018',name:'ウミディグダ',dex:960,hp:60,type:'水',stage:'たね',weak:'雷',retreat:1,attack:{name:'とびだす',damage:null,effect:'相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、30ダメージ。',cost:{水:1}}},
{id:'A2b-019',name:'ウミトリオex',dex:961,hp:140,type:'水',stage:'1進化',weak:'雷',retreat:1,isEx:true,attack:{name:'あちこちとびだす',damage:null,effect:'相手のポケモンがランダムに3回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。',cost:{水:3}}},
{id:'A2b-020',name:'ヘイラッシャ',dex:977,hp:120,type:'水',stage:'たね',weak:'雷',retreat:3,attack:{name:'オーシャンサイクロン',damage:80,effect:'相手のベンチポケモン全員にも10ダメージ。',cost:{水:2,無:2}}},
{id:'A2b-021',name:'シャリタツ',dex:978,hp:70,type:'水',stage:'たね',weak:'雷',retreat:1,abilities:[{name:'てったいしじ',effect:'このポケモンがいるかぎり、自分のバトル場の「ヘイラッシャ」のにげるためのエネルギーを、すべてなくす。'}],attack:{name:'みずかけ',damage:20,effect:'',cost:{水:1}}},
{id:'A2b-022',name:'ピカチュウex',dex:25,hp:120,type:'雷',stage:'たね',weak:'闘',retreat:1,isEx:true,attack:{name:'10まんボルト',damage:150,effect:'このポケモンからエネルギーをすべてトラッシュ。',cost:{雷:3}}}
];
const wiki='https://wikiwiki.jp/poke-poke/シャイニングハイ';
for(const item of cards){
 assert.equal(details[item.id],undefined,item.id+' is currently missing');
 const c=JSON.parse(JSON.stringify(details['A2b-001']));
 Object.assign(c,{
  id:item.id,set:'A2b',number:Number(item.id.slice(-3)),nameJa:item.name,nationalDexNumber:item.dex,
  hp:item.hp,typeJa:item.type,stageJa:item.stage,weaknessText:item.weak,weaknessValue:'+20',
  trainerTypeJa:null,cardEffectAvailable:false,cardEffectText:null,retreatCost:item.retreat,retreatEnergyIcons:[],
  abilities:item.abilities||[],attacks:[item.attack],detailAvailable:true,identityVerified:true,
  sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+item.id,
  source:'pokemontcgpocket.app (community database; not official)',secondarySourceUrl:wiki
 });
 if(item.isEx)c.isEx=true;else delete c.isEx;
 details[item.id]=c;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3361','3373'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3357','3369'],
 ['summary.missingJapaneseDetails','525','513']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2b-011-022-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst expected=[\n['A2b-011','ブーバー',126,70,'炎','たね','水',1,false,[],[{name:'ほのお',damage:20,effect:'',cost:{炎:1}}]],\n['A2b-012','ブーバーン',467,120,'炎','1進化','水',3,false,[],[{name:'えんばく',damage:70,effect:'次の相手の番、このワザを受けたポケモンがワザを使うとき、相手はコインを1回投げる。ウラならそのワザは失敗。',cost:{炎:2,無:1}}]],\n['A2b-013','パルデアケンタロス',128,110,'炎','たね','水',2,false,[],[{name:'ブレイズタックル',damage:80,effect:'このポケモンにも10ダメージ。',cost:{炎:1,無:2}}]],\n['A2b-014','メノクラゲ',72,70,'水','たね','雷',1,false,[],[{name:'みずかけ',damage:10,effect:'',cost:{水:1}}]],\n['A2b-015','ドククラゲ',73,100,'水','1進化','雷',1,false,[],[{name:'スプラッシュ',damage:40,effect:'',cost:{水:1}}]],\n['A2b-016','ブイゼル',418,70,'水','たね','雷',1,false,[],[{name:'みずでっぽう',damage:10,effect:'',cost:{水:1}}]],\n['A2b-017','フローゼル',419,90,'水','1進化','雷',1,false,[],[{name:'ウォーターアロー',damage:null,effect:'相手のポケモン1匹に30ダメージ。',cost:{水:1}}]],\n['A2b-018','ウミディグダ',960,60,'水','たね','雷',1,false,[],[{name:'とびだす',damage:null,effect:'相手のポケモンがランダムに1回選ばれ、選ばれたポケモンに、30ダメージ。',cost:{水:1}}]],\n['A2b-019','ウミトリオex',961,140,'水','1進化','雷',1,true,[],[{name:'あちこちとびだす',damage:null,effect:'相手のポケモンがランダムに3回選ばれ、選ばれたポケモン全員に、選ばれた回数×50ダメージ。',cost:{水:3}}]],\n['A2b-020','ヘイラッシャ',977,120,'水','たね','雷',3,false,[],[{name:'オーシャンサイクロン',damage:80,effect:'相手のベンチポケモン全員にも10ダメージ。',cost:{水:2,無:2}}]],\n['A2b-021','シャリタツ',978,70,'水','たね','雷',1,false,[{name:'てったいしじ',effect:'このポケモンがいるかぎり、自分のバトル場の「ヘイラッシャ」のにげるためのエネルギーを、すべてなくす。'}],[{name:'みずかけ',damage:20,effect:'',cost:{水:1}}]],\n['A2b-022','ピカチュウex',25,120,'雷','たね','闘',1,true,[],[{name:'10まんボルト',damage:150,effect:'このポケモンからエネルギーをすべてトラッシュ。',cost:{雷:3}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');\n}\nconsole.log('A2b-011 through A2b-022 Japanese detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3373);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3369);
assert.equal(report.summary.missingJapaneseDetails,513);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const item of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
console.log('Added 12 A2b Japanese card details; audit '+JSON.stringify(report.summary));
