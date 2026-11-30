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
{id:'A2b-035',name:'ギラティナex',dex:487,hp:150,type:'超',stage:'たね',weak:'悪',retreat:2,isEx:true,abilities:[{name:'はくうのさけび',effect:'自分の番に1回使えて、使ったなら、番は終わる。自分のエネルギーゾーンから超エネルギーを1個出し、このポケモンにつける。'}],attack:{name:'カオスインパクト',damage:130,effect:'このポケモンにも20ダメージ。',cost:{超:3,無:1}}},
{id:'A2b-036',name:'コレクレー',dex:999,hp:60,type:'超',stage:'たね',weak:'悪',retreat:1,attack:{name:'はこにかくれる',damage:null,effect:'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',cost:{無:1}}},
{id:'A2b-037',name:'ワンリキー',dex:66,hp:60,type:'闘',stage:'たね',weak:'超',retreat:1,attack:{name:'けたぐり',damage:20,effect:'',cost:{闘:1}}},
{id:'A2b-038',name:'ゴーリキー',dex:67,hp:100,type:'闘',stage:'1進化',weak:'超',retreat:2,attack:{name:'ぶんなぐる',damage:'30+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{闘:2}}},
{id:'A2b-039',name:'カイリキー',dex:68,hp:150,type:'闘',stage:'2進化',weak:'超',retreat:2,attack:{name:'パワープレス',damage:'70+',effect:'追加で闘エネルギーが2個ついているなら、50ダメージ追加。',cost:{闘:2}}},
{id:'A2b-040',name:'サワムラー',dex:106,hp:80,type:'闘',stage:'たね',weak:'超',retreat:1,attack:{name:'キック',damage:30,effect:'',cost:{闘:1}}},
{id:'A2b-041',name:'エビワラー',dex:107,hp:90,type:'闘',stage:'たね',weak:'超',retreat:1,attack:{name:'マグナムパンチ',damage:90,effect:'',cost:{闘:3}}},
{id:'A2b-042',name:'リオル',dex:447,hp:70,type:'闘',stage:'たね',weak:'超',retreat:1,attack:{name:'パンチ',damage:40,effect:'',cost:{闘:2}}},
{id:'A2b-043',name:'ルカリオex',dex:448,hp:150,type:'闘',stage:'1進化',weak:'超',retreat:2,isEx:true,attack:{name:'はどうだん',damage:100,effect:'相手のベンチポケモン1匹にも30ダメージ。',cost:{闘:3}}},
{id:'A2b-044',name:'カラミンゴ',dex:973,hp:80,type:'闘',stage:'たね',weak:'超',retreat:1,attack:{name:'にどげり',damage:'50x',effect:'コインを2回投げ、オモテの数×50ダメージ。',cost:{闘:2}}},
{id:'A2b-045',name:'アーボ',dex:23,hp:70,type:'悪',stage:'たね',weak:'闘',retreat:1,attack:{name:'ぶつかる',damage:30,effect:'',cost:{悪:1,無:1}}},
{id:'A2b-046',name:'アーボック',dex:24,hp:110,type:'悪',stage:'1進化',weak:'闘',retreat:2,attack:{name:'どくのキバ',damage:70,effect:'相手のバトルポケモンをどくにする。',cost:{悪:2,無:1}}}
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
 ['summary.embeddedJapaneseDetailRecords','3385','3397'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3381','3393'],
 ['summary.missingJapaneseDetails','501','489']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2b-035-046-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst expected=[\n['A2b-035','ギラティナex',487,150,'超','たね','悪',2,true,[{name:'はくうのさけび',effect:'自分の番に1回使えて、使ったなら、番は終わる。自分のエネルギーゾーンから超エネルギーを1個出し、このポケモンにつける。'}],[{name:'カオスインパクト',damage:130,effect:'このポケモンにも20ダメージ。',cost:{超:3,無:1}}]],\n['A2b-036','コレクレー',999,60,'超','たね','悪',1,false,[],[{name:'はこにかくれる',damage:null,effect:'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',cost:{無:1}}]],\n['A2b-037','ワンリキー',66,60,'闘','たね','超',1,false,[],[{name:'けたぐり',damage:20,effect:'',cost:{闘:1}}]],\n['A2b-038','ゴーリキー',67,100,'闘','1進化','超',2,false,[],[{name:'ぶんなぐる',damage:'30+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{闘:2}}]],\n['A2b-039','カイリキー',68,150,'闘','2進化','超',2,false,[],[{name:'パワープレス',damage:'70+',effect:'追加で闘エネルギーが2個ついているなら、50ダメージ追加。',cost:{闘:2}}]],\n['A2b-040','サワムラー',106,80,'闘','たね','超',1,false,[],[{name:'キック',damage:30,effect:'',cost:{闘:1}}]],\n['A2b-041','エビワラー',107,90,'闘','たね','超',1,false,[],[{name:'マグナムパンチ',damage:90,effect:'',cost:{闘:3}}]],\n['A2b-042','リオル',447,70,'闘','たね','超',1,false,[],[{name:'パンチ',damage:40,effect:'',cost:{闘:2}}]],\n['A2b-043','ルカリオex',448,150,'闘','1進化','超',2,true,[],[{name:'はどうだん',damage:100,effect:'相手のベンチポケモン1匹にも30ダメージ。',cost:{闘:3}}]],\n['A2b-044','カラミンゴ',973,80,'闘','たね','超',1,false,[],[{name:'にどげり',damage:'50x',effect:'コインを2回投げ、オモテの数×50ダメージ。',cost:{闘:2}}]],\n['A2b-045','アーボ',23,70,'悪','たね','闘',1,false,[],[{name:'ぶつかる',damage:30,effect:'',cost:{悪:1,無:1}}]],\n['A2b-046','アーボック',24,110,'悪','1進化','闘',2,false,[],[{name:'どくのキバ',damage:70,effect:'相手のバトルポケモンをどくにする。',cost:{悪:2,無:1}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');\n}\nconsole.log('A2b-035 through A2b-046 Japanese detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3397);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3393);
assert.equal(report.summary.missingJapaneseDetails,489);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const item of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
console.log('Added A2b-035 through A2b-046; audit '+JSON.stringify(report.summary));
