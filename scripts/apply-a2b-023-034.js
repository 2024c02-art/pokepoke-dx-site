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
{id:'A2b-023',name:'ビリリダマ',dex:100,hp:70,type:'雷',stage:'たね',weak:'闘',retreat:1,attack:{name:'ピッカリだま',damage:10,effect:'',cost:{雷:1}}},
{id:'A2b-024',name:'マルマイン',dex:101,hp:90,type:'雷',stage:'1進化',weak:'闘',retreat:1,attack:{name:'ローリングアタック',damage:'50+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{雷:2}}},
{id:'A2b-025',name:'パチリス',dex:417,hp:70,type:'雷',stage:'たね',weak:'闘',retreat:1,attack:{name:'プラズマ',damage:10,effect:'自分のエネルギーゾーンから雷エネルギーを1個出し、ベンチの雷ポケモンにつける。',cost:{雷:1}}},
{id:'A2b-026',name:'パモ',dex:921,hp:60,type:'雷',stage:'たね',weak:'闘',retreat:1,attack:{name:'パンチ',damage:20,effect:'',cost:{雷:1}}},
{id:'A2b-027',name:'パモット',dex:922,hp:90,type:'雷',stage:'1進化',weak:'闘',retreat:1,attack:{name:'パンチ',damage:40,effect:'',cost:{雷:2}}},
{id:'A2b-028',name:'パーモット',dex:923,hp:140,type:'雷',stage:'2進化',weak:'闘',retreat:0,abilities:[{name:'はんげき',effect:'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに20ダメージ。'}],attack:{name:'ビリリパンチ',damage:70,effect:'',cost:{雷:2}}},
{id:'A2b-029',name:'ケーシィ',dex:63,hp:60,type:'超',stage:'たね',weak:'悪',retreat:1,attack:{name:'サイコショット',damage:20,effect:'',cost:{超:1}}},
{id:'A2b-030',name:'ユンゲラー',dex:64,hp:80,type:'超',stage:'1進化',weak:'悪',retreat:1,attack:{name:'サイコショット',damage:30,effect:'',cost:{超:1}}},
{id:'A2b-031',name:'フーディン',dex:65,hp:130,type:'超',stage:'2進化',weak:'悪',retreat:1,attack:{name:'サイコサプレッション',damage:80,effect:'エネルギーがついている相手のベンチポケモン全員にも20ダメージ。',cost:{超:2}}},
{id:'A2b-032',name:'バリヤード',dex:122,hp:90,type:'超',stage:'たね',weak:'悪',retreat:1,attack:{name:'ジャグリング',damage:'20x',effect:'コインを4回投げ、オモテの数×20ダメージ。',cost:{超:1,無:1}}},
{id:'A2b-033',name:'フワンテ',dex:425,hp:60,type:'超',stage:'たね',weak:'悪',retreat:1,attack:{name:'ぶつかる',damage:20,effect:'',cost:{超:1}}},
{id:'A2b-034',name:'フワライド',dex:426,hp:90,type:'超',stage:'1進化',weak:'悪',retreat:0,attack:{name:'かぜおこし',damage:40,effect:'',cost:{超:1}}}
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
 delete c.isEx;
 details[item.id]=c;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3373','3385'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3369','3381'],
 ['summary.missingJapaneseDetails','513','501']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2b-023-034-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst expected=[\n['A2b-023','ビリリダマ',100,70,'雷','たね','闘',1,false,[],[{name:'ピッカリだま',damage:10,effect:'',cost:{雷:1}}]],\n['A2b-024','マルマイン',101,90,'雷','1進化','闘',1,false,[],[{name:'ローリングアタック',damage:'50+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{雷:2}}]],\n['A2b-025','パチリス',417,70,'雷','たね','闘',1,false,[],[{name:'プラズマ',damage:10,effect:'自分のエネルギーゾーンから雷エネルギーを1個出し、ベンチの雷ポケモンにつける。',cost:{雷:1}}]],\n['A2b-026','パモ',921,60,'雷','たね','闘',1,false,[],[{name:'パンチ',damage:20,effect:'',cost:{雷:1}}]],\n['A2b-027','パモット',922,90,'雷','1進化','闘',1,false,[],[{name:'パンチ',damage:40,effect:'',cost:{雷:2}}]],\n['A2b-028','パーモット',923,140,'雷','2進化','闘',0,false,[{name:'はんげき',effect:'このポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに20ダメージ。'}],[{name:'ビリリパンチ',damage:70,effect:'',cost:{雷:2}}]],\n['A2b-029','ケーシィ',63,60,'超','たね','悪',1,false,[],[{name:'サイコショット',damage:20,effect:'',cost:{超:1}}]],\n['A2b-030','ユンゲラー',64,80,'超','1進化','悪',1,false,[],[{name:'サイコショット',damage:30,effect:'',cost:{超:1}}]],\n['A2b-031','フーディン',65,130,'超','2進化','悪',1,false,[],[{name:'サイコサプレッション',damage:80,effect:'エネルギーがついている相手のベンチポケモン全員にも20ダメージ。',cost:{超:2}}]],\n['A2b-032','バリヤード',122,90,'超','たね','悪',1,false,[],[{name:'ジャグリング',damage:'20x',effect:'コインを4回投げ、オモテの数×20ダメージ。',cost:{超:1,無:1}}]],\n['A2b-033','フワンテ',425,60,'超','たね','悪',1,false,[],[{name:'ぶつかる',damage:20,effect:'',cost:{超:1}}]],\n['A2b-034','フワライド',426,90,'超','1進化','悪',0,false,[],[{name:'かぜおこし',damage:40,effect:'',cost:{超:1}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');\n}\nconsole.log('A2b-023 through A2b-034 Japanese detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3385);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3381);
assert.equal(report.summary.missingJapaneseDetails,501);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const item of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
console.log('Added A2b-023 through A2b-034; audit '+JSON.stringify(report.summary));
