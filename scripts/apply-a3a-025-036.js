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
{id:'A3A-025',name:'オーロット',dex:709,hp:120,type:'超',stage:'1進化',weak:'悪',retreat:2,attacks:[{name:'たたきつぶす',damage:70,effect:'',cost:{超:1,無:2}}]},
{id:'A3A-026',name:'ネマシュ',dex:755,hp:50,type:'超',stage:'たね',weak:'鋼',retreat:1,attacks:[{name:'ひっかける',damage:20,effect:'',cost:{超:1}}]},
{id:'A3A-027',name:'マシェード',dex:756,hp:90,type:'超',stage:'1進化',weak:'鋼',retreat:2,abilities:[{name:'はっこう',effect:'自分の番に1回使える。自分の山札からポケモンをランダムに1枚、手札に加える。'}],attacks:[{name:'ひっぱたく',damage:40,effect:'',cost:{無:2}}]},
{id:'A3A-028',name:'アサナン',dex:307,hp:60,type:'闘',stage:'たね',weak:'超',retreat:1,attacks:[{name:'ころがる',damage:'10+',effect:'コインを1回投げオモテなら、20ダメージ追加。',cost:{闘:1}}]},
{id:'A3A-029',name:'チャーレム',dex:308,hp:90,type:'闘',stage:'1進化',weak:'超',retreat:2,attacks:[{name:'とびひざげり',damage:50,effect:'',cost:{闘:1}}]},
{id:'A3A-030',name:'ヤジロン',dex:343,hp:60,type:'闘',stage:'たね',weak:'草',retreat:1,attacks:[{name:'かいてんアタック',damage:30,effect:'',cost:{無:2}}]},
{id:'A3A-031',name:'ネンドール',dex:344,hp:100,type:'闘',stage:'1進化',weak:'草',retreat:2,abilities:[{name:'かいふくふうじ',effect:'このポケモンがいるかぎり、おたがいのポケモン全員のHPは回復しない。'}],attacks:[{name:'パワービーム',damage:50,effect:'',cost:{無:3}}]},
{id:'A3A-032',name:'イワンコ',dex:744,hp:60,type:'闘',stage:'たね',weak:'草',retreat:1,attacks:[{name:'いわおとし',damage:40,effect:'',cost:{闘:1,無:1}}]},
{id:'A3A-033',name:'ルガルガンex',dex:745,hp:150,type:'闘',stage:'1進化',weak:'草',retreat:2,isEx:true,attacks:[{name:'ガルファング',damage:130,effect:'このポケモンから闘エネルギーを1個トラッシュ。',cost:{闘:2,無:1}}]},
{id:'A3A-034',name:'ナゲツケサル',dex:766,hp:100,type:'闘',stage:'たね',weak:'超',retreat:1,attacks:[{name:'いっしょになげる',damage:'40+',effect:'自分のベンチに「ナゲツケサル」がいるなら、40ダメージ追加。',cost:{闘:2}}]},
{id:'A3A-035',name:'スナバァ',dex:769,hp:80,type:'闘',stage:'たね',weak:'草',retreat:2,attacks:[{name:'サンドショット',damage:30,effect:'',cost:{闘:1,無:1}}]},
{id:'A3A-036',name:'シロデスナ',dex:770,hp:130,type:'闘',stage:'1進化',weak:'草',retreat:3,attacks:[{name:'すなじごく',damage:90,effect:'次の相手の番、このワザを受けたポケモンはにげるができない。',cost:{闘:1,無:3}}]}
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
 if(item.isEx)c.isEx=true;else delete c.isEx;
 details[item.id]=c;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3486','3498'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3482','3494'],
 ['summary.missingJapaneseDetails','400','388']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a3a-025-036-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst expected=[\n['A3A-025','オーロット',709,120,'超','1進化','悪',2,false,[],[{name:'たたきつぶす',damage:70,effect:'',cost:{超:1,無:2}}]],\n['A3A-026','ネマシュ',755,50,'超','たね','鋼',1,false,[],[{name:'ひっかける',damage:20,effect:'',cost:{超:1}}]],\n['A3A-027','マシェード',756,90,'超','1進化','鋼',2,false,[{name:'はっこう',effect:'自分の番に1回使える。自分の山札からポケモンをランダムに1枚、手札に加える。'}],[{name:'ひっぱたく',damage:40,effect:'',cost:{無:2}}]],\n['A3A-028','アサナン',307,60,'闘','たね','超',1,false,[],[{name:'ころがる',damage:'10+',effect:'コインを1回投げオモテなら、20ダメージ追加。',cost:{闘:1}}]],\n['A3A-029','チャーレム',308,90,'闘','1進化','超',2,false,[],[{name:'とびひざげり',damage:50,effect:'',cost:{闘:1}}]],\n['A3A-030','ヤジロン',343,60,'闘','たね','草',1,false,[],[{name:'かいてんアタック',damage:30,effect:'',cost:{無:2}}]],\n['A3A-031','ネンドール',344,100,'闘','1進化','草',2,false,[{name:'かいふくふうじ',effect:'このポケモンがいるかぎり、おたがいのポケモン全員のHPは回復しない。'}],[{name:'パワービーム',damage:50,effect:'',cost:{無:3}}]],\n['A3A-032','イワンコ',744,60,'闘','たね','草',1,false,[],[{name:'いわおとし',damage:40,effect:'',cost:{闘:1,無:1}}]],\n['A3A-033','ルガルガンex',745,150,'闘','1進化','草',2,true,[],[{name:'ガルファング',damage:130,effect:'このポケモンから闘エネルギーを1個トラッシュ。',cost:{闘:2,無:1}}]],\n['A3A-034','ナゲツケサル',766,100,'闘','たね','超',1,false,[],[{name:'いっしょになげる',damage:'40+',effect:'自分のベンチに「ナゲツケサル」がいるなら、40ダメージ追加。',cost:{闘:2}}]],\n['A3A-035','スナバァ',769,80,'闘','たね','草',2,false,[],[{name:'サンドショット',damage:30,effect:'',cost:{闘:1,無:1}}]],\n['A3A-036','シロデスナ',770,130,'闘','1進化','草',3,false,[],[{name:'すなじごく',damage:90,effect:'次の相手の番、このワザを受けたポケモンはにげるができない。',cost:{闘:1,無:3}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconsole.log('A3a-025 through A3a-036 Japanese detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3498);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3494);
assert.equal(report.summary.missingJapaneseDetails,388);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const item of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
console.log('Added A3a-025 through A3a-036; audit '+JSON.stringify(report.summary));
