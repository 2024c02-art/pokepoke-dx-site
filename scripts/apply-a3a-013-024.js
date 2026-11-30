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
{id:'A3A-013',name:'コリンク',dex:403,hp:60,type:'雷',stage:'たね',weak:'闘',retreat:1,attacks:[{name:'かみつく',damage:20,effect:'',cost:{雷:1}}]},
{id:'A3A-014',name:'ルクシオ',dex:404,hp:80,type:'雷',stage:'1進化',weak:'闘',retreat:1,attacks:[{name:'ヘッドボルト',damage:50,effect:'',cost:{雷:2}}]},
{id:'A3A-015',name:'レントラー',dex:405,hp:130,type:'雷',stage:'2進化',weak:'闘',retreat:1,abilities:[{name:'いかくのキバ',effect:'このポケモンがバトル場にいるかぎり、相手のバトルポケモンが使うワザのダメージを-20する。'}],attacks:[{name:'ライトニングボール',damage:90,effect:'',cost:{雷:2,無:1}}]},
{id:'A3A-016',name:'シママ',dex:522,hp:60,type:'雷',stage:'たね',weak:'闘',retreat:1,attacks:[{name:'うしろげり',damage:40,effect:'',cost:{雷:2}}]},
{id:'A3A-017',name:'ゼブライカ',dex:523,hp:90,type:'雷',stage:'1進化',weak:'闘',retreat:1,attacks:[{name:'ヘッドボルト',damage:70,effect:'',cost:{雷:2}}]},
{id:'A3A-018',name:'エモンガ',dex:587,hp:70,type:'雷',stage:'たね',weak:'雷',retreat:1,attacks:[{name:'バチバチ',damage:30,effect:'',cost:{雷:1}}]},
{id:'A3A-019',name:'カプ・コケコex',dex:785,hp:130,type:'雷',stage:'たね',weak:'闘',retreat:1,isEx:true,attacks:[
{name:'プラズマハリケーン',damage:20,effect:'自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。',cost:{雷:1}},
{name:'マッハボルト',damage:90,effect:'',cost:{雷:2,無:1}}
]},
{id:'A3A-020',name:'デンジュモク',dex:796,hp:100,type:'雷',stage:'たね',weak:'闘',retreat:2,attacks:[{name:'エレクトロニカ',damage:60,effect:'相手のバトルポケモンをこんらんにする。',cost:{雷:1,無:2}}]},
{id:'A3A-021',name:'ゼラオラ',dex:807,hp:90,type:'雷',stage:'たね',weak:'闘',retreat:1,abilities:[{name:'じんらいせんこう',effect:'最初の自分の番の終わりに、自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。'}],attacks:[{name:'かみなりのツメ',damage:50,effect:'',cost:{雷:2}}]},
{id:'A3A-022',name:'ピッピ',dex:35,hp:60,type:'超',stage:'たね',weak:'鋼',retreat:1,attacks:[{name:'はたく',damage:10,effect:'',cost:{無:1}}]},
{id:'A3A-023',name:'ピクシー',dex:36,hp:100,type:'超',stage:'1進化',weak:'鋼',retreat:1,attacks:[{name:'ムーンキック',damage:60,effect:'',cost:{超:1,無:1}}]},
{id:'A3A-024',name:'ボクレー',dex:708,hp:70,type:'超',stage:'たね',weak:'悪',retreat:2,attacks:[{name:'ホロウショット',damage:30,effect:'',cost:{超:1,無:1}}]}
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
 ['summary.embeddedJapaneseDetailRecords','3474','3486'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3470','3482'],
 ['summary.missingJapaneseDetails','412','400']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a3a-013-024-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst expected=[\n['A3A-013','コリンク',403,60,'雷','たね','闘',1,false,[],[{name:'かみつく',damage:20,effect:'',cost:{雷:1}}]],\n['A3A-014','ルクシオ',404,80,'雷','1進化','闘',1,false,[],[{name:'ヘッドボルト',damage:50,effect:'',cost:{雷:2}}]],\n['A3A-015','レントラー',405,130,'雷','2進化','闘',1,false,[{name:'いかくのキバ',effect:'このポケモンがバトル場にいるかぎり、相手のバトルポケモンが使うワザのダメージを-20する。'}],[{name:'ライトニングボール',damage:90,effect:'',cost:{雷:2,無:1}}]],\n['A3A-016','シママ',522,60,'雷','たね','闘',1,false,[],[{name:'うしろげり',damage:40,effect:'',cost:{雷:2}}]],\n['A3A-017','ゼブライカ',523,90,'雷','1進化','闘',1,false,[],[{name:'ヘッドボルト',damage:70,effect:'',cost:{雷:2}}]],\n['A3A-018','エモンガ',587,70,'雷','たね','雷',1,false,[],[{name:'バチバチ',damage:30,effect:'',cost:{雷:1}}]],\n['A3A-019','カプ・コケコex',785,130,'雷','たね','闘',1,true,[],[\n {name:'プラズマハリケーン',damage:20,effect:'自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。',cost:{雷:1}},\n {name:'マッハボルト',damage:90,effect:'',cost:{雷:2,無:1}}\n]],\n['A3A-020','デンジュモク',796,100,'雷','たね','闘',2,false,[],[{name:'エレクトロニカ',damage:60,effect:'相手のバトルポケモンをこんらんにする。',cost:{雷:1,無:2}}]],\n['A3A-021','ゼラオラ',807,90,'雷','たね','闘',1,false,[{name:'じんらいせんこう',effect:'最初の自分の番の終わりに、自分のエネルギーゾーンから雷エネルギーを1個出し、このポケモンにつける。'}],[{name:'かみなりのツメ',damage:50,effect:'',cost:{雷:2}}]],\n['A3A-022','ピッピ',35,60,'超','たね','鋼',1,false,[],[{name:'はたく',damage:10,effect:'',cost:{無:1}}]],\n['A3A-023','ピクシー',36,100,'超','1進化','鋼',1,false,[],[{name:'ムーンキック',damage:60,effect:'',cost:{超:1,無:1}}]],\n['A3A-024','ボクレー',708,70,'超','たね','悪',2,false,[],[{name:'ホロウショット',damage:30,effect:'',cost:{超:1,無:1}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconsole.log('A3a-013 through A3a-024 Japanese detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3486);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3482);
assert.equal(report.summary.missingJapaneseDetails,400);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const item of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
console.log('Added A3a-013 through A3a-024; audit '+JSON.stringify(report.summary));
