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
{id:'A3A-001',name:'チュリネ',dex:548,hp:60,type:'草',stage:'たね',weak:'炎',retreat:1,attacks:[{name:'タネばくだん',damage:20,effect:'',cost:{草:1}}]},
{id:'A3A-002',name:'ドレディア',dex:549,hp:110,type:'草',stage:'1進化',weak:'炎',retreat:2,attacks:[{name:'いあいぎり',damage:60,effect:'',cost:{草:1,無:1}}]},
{id:'A3A-003',name:'モクロー',dex:722,hp:60,type:'草',stage:'たね',weak:'炎',retreat:1,attacks:[{name:'みだれづき',damage:'10x',effect:'コインを3回投げ、オモテの数×10ダメージ。',cost:{草:1}}]},
{id:'A3A-004',name:'フクスロー',dex:723,hp:80,type:'草',stage:'1進化',weak:'炎',retreat:2,attacks:[{name:'ちょくげきひこう',damage:null,effect:'相手のポケモン1匹に20ダメージ。',cost:{草:1}}]},
{id:'A3A-005',name:'ジュナイパー',dex:724,hp:130,type:'草',stage:'2進化',weak:'炎',retreat:2,attacks:[{name:'スナイピングアロー',damage:null,effect:'相手のポケモン1匹に70ダメージ。',cost:{草:2}}]},
{id:'A3A-006',name:'マッシブーンex',dex:794,hp:140,type:'草',stage:'たね',weak:'炎',retreat:2,isEx:true,attacks:[
{name:'パンチ',damage:30,effect:'',cost:{無:2}},
{name:'ビッグビート',damage:120,effect:'次の自分の番、このポケモンは「ビッグビート」が使えない。',cost:{草:2,無:1}}
]},
{id:'A3A-007',name:'フェローチェ',dex:795,hp:70,type:'草',stage:'たね',weak:'炎',retreat:1,attacks:[{name:'ジャンプブルース',damage:20,effect:'相手のベンチポケモン1匹にも20ダメージ。',cost:{草:1}}]},
{id:'A3A-008',name:'カミツルギ',dex:798,hp:60,type:'草',stage:'たね',weak:'炎',retreat:1,attacks:[{name:'デスラッシュ',damage:40,effect:'',cost:{草:1}}]},
{id:'A3A-009',name:'ズガドーン',dex:806,hp:100,type:'炎',stage:'たね',weak:'水',retreat:2,attacks:[{name:'ビートパンク',damage:130,effect:'このポケモンにも70ダメージ。',cost:{炎:2,無:1}}]},
{id:'A3A-010',name:'マンタイン',dex:226,hp:90,type:'水',stage:'たね',weak:'雷',retreat:2,attacks:[{name:'なみのり',damage:50,effect:'',cost:{水:1,無:1}}]},
{id:'A3A-011',name:'キバニア',dex:318,hp:60,type:'水',stage:'たね',weak:'雷',retreat:1,attacks:[{name:'かみつく',damage:20,effect:'',cost:{水:1}}]},
{id:'A3A-012',name:'サメハダー',dex:319,hp:90,type:'水',stage:'1進化',weak:'雷',retreat:1,attacks:[{name:'かみくだく',damage:50,effect:'コインを1回投げオモテなら、相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。',cost:{水:1,無:1}}]}
];
const wiki='https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9';
for(const item of cards){
 assert.equal(details[item.id],undefined,item.id+' is currently missing');
 const c=JSON.parse(JSON.stringify(details['A2b-001']));
 Object.assign(c,{
  id:item.id,set:'A3A',number:Number(item.id.slice(-3)),nameJa:item.name,nationalDexNumber:item.dex,
  hp:item.hp,typeJa:item.type,stageJa:item.stage,weaknessText:item.weak,weaknessValue:'+20',
  trainerTypeJa:null,cardEffectAvailable:false,cardEffectText:null,retreatCost:item.retreat,retreatEnergyIcons:[],
  abilities:[],attacks:item.attacks,detailAvailable:true,identityVerified:true,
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
 ['summary.embeddedJapaneseDetailRecords','3462','3474'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3458','3470'],
 ['summary.missingJapaneseDetails','424','412']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a3a-001-012-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst expected=[\n['A3A-001','チュリネ',548,60,'草','たね','炎',1,false,[],[{name:'タネばくだん',damage:20,effect:'',cost:{草:1}}]],\n['A3A-002','ドレディア',549,110,'草','1進化','炎',2,false,[],[{name:'いあいぎり',damage:60,effect:'',cost:{草:1,無:1}}]],\n['A3A-003','モクロー',722,60,'草','たね','炎',1,false,[],[{name:'みだれづき',damage:'10x',effect:'コインを3回投げ、オモテの数×10ダメージ。',cost:{草:1}}]],\n['A3A-004','フクスロー',723,80,'草','1進化','炎',2,false,[],[{name:'ちょくげきひこう',damage:null,effect:'相手のポケモン1匹に20ダメージ。',cost:{草:1}}]],\n['A3A-005','ジュナイパー',724,130,'草','2進化','炎',2,false,[],[{name:'スナイピングアロー',damage:null,effect:'相手のポケモン1匹に70ダメージ。',cost:{草:2}}]],\n['A3A-006','マッシブーンex',794,140,'草','たね','炎',2,true,[],[\n {name:'パンチ',damage:30,effect:'',cost:{無:2}},\n {name:'ビッグビート',damage:120,effect:'次の自分の番、このポケモンは「ビッグビート」が使えない。',cost:{草:2,無:1}}\n]],\n['A3A-007','フェローチェ',795,70,'草','たね','炎',1,false,[],[{name:'ジャンプブルース',damage:20,effect:'相手のベンチポケモン1匹にも20ダメージ。',cost:{草:1}}]],\n['A3A-008','カミツルギ',798,60,'草','たね','炎',1,false,[],[{name:'デスラッシュ',damage:40,effect:'',cost:{草:1}}]],\n['A3A-009','ズガドーン',806,100,'炎','たね','水',2,false,[],[{name:'ビートパンク',damage:130,effect:'このポケモンにも70ダメージ。',cost:{炎:2,無:1}}]],\n['A3A-010','マンタイン',226,90,'水','たね','雷',2,false,[],[{name:'なみのり',damage:50,effect:'',cost:{水:1,無:1}}]],\n['A3A-011','キバニア',318,60,'水','たね','雷',1,false,[],[{name:'かみつく',damage:20,effect:'',cost:{水:1}}]],\n['A3A-012','サメハダー',319,90,'水','1進化','雷',1,false,[],[{name:'かみくだく',damage:50,effect:'コインを1回投げオモテなら、相手のバトルポケモンからエネルギーをランダムに1個トラッシュ。',cost:{水:1,無:1}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconsole.log('A3a-001 through A3a-012 Japanese detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3474);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3470);
assert.equal(report.summary.missingJapaneseDetails,412);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const item of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
console.log('Added A3a-001 through A3a-012; audit '+JSON.stringify(report.summary));
