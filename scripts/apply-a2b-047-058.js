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
{id:'A2b-047',name:'パルデアウパー',dex:194,hp:50,type:'悪',stage:'たね',weak:'闘',retreat:1,attack:{name:'どくづき',damage:10,effect:'相手のバトルポケモンをどくにする。',cost:{悪:1}}},
{id:'A2b-048',name:'パルデアドオーex',dex:980,hp:160,type:'悪',stage:'1進化',weak:'闘',retreat:3,isEx:true,attack:{name:'ベノムショック',damage:'60+',effect:'相手のバトルポケモンがどくなら、60ダメージ追加。',cost:{悪:2}}},
{id:'A2b-049',name:'ミカルゲ',dex:442,hp:80,type:'悪',stage:'たね',weak:'草',retreat:1,attack:{name:'あやしいひかり',damage:20,effect:'コインを1回投げオモテなら、相手のバトルポケモンをこんらんにする。',cost:{悪:1}}},
{id:'A2b-050',name:'シルシュルー',dex:944,hp:60,type:'悪',stage:'たね',weak:'闘',retreat:1,attack:{name:'かじる',damage:20,effect:'',cost:{悪:1}}},
{id:'A2b-051',name:'タギングル',dex:945,hp:90,type:'悪',stage:'1進化',weak:'闘',retreat:1,abilities:[{name:'どくぬり',effect:'自分の番に1回使える。コインを1回投げオモテなら、相手のバトルポケモンをどくにする。'}],attack:{name:'かみつく',damage:40,effect:'',cost:{悪:2}}},
{id:'A2b-052',name:'カヌチャン',dex:957,hp:60,type:'鋼',stage:'たね',weak:'炎',retreat:1,attack:{name:'どつく',damage:20,effect:'',cost:{鋼:1}}},
{id:'A2b-053',name:'ナカヌチャン',dex:958,hp:90,type:'鋼',stage:'1進化',weak:'炎',retreat:2,attack:{name:'がんばりハンマー',damage:'30+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{鋼:2}}},
{id:'A2b-054',name:'デカヌチャンex',dex:959,hp:170,type:'鋼',stage:'2進化',weak:'炎',retreat:2,isEx:true,attack:{name:'ごうかいスタンプ',damage:'80+',effect:'コインを1回投げオモテなら、80ダメージ追加。',cost:{鋼:2,無:1}}},
{id:'A2b-055',name:'ブロロン',dex:965,hp:70,type:'鋼',stage:'たね',weak:'炎',retreat:1,attack:{name:'ずつき',damage:10,effect:'',cost:{鋼:1}}},
{id:'A2b-056',name:'ブロロローム',dex:966,hp:110,type:'鋼',stage:'1進化',weak:'炎',retreat:2,attack:{name:'スピンドリフト',damage:70,effect:'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',cost:{鋼:2,無:1}}},
{id:'A2b-057',name:'サーフゴー',dex:1000,hp:120,type:'鋼',stage:'1進化',weak:'炎',retreat:2,attack:{name:'ゴージャスサーフ',damage:'50x',effect:'このポケモンの鋼エネルギーの数ぶんコインを投げ、オモテの数×50ダメージ。',cost:{鋼:1,無:2}}},
{id:'A2b-058',name:'コラッタ',dex:19,hp:50,type:'無色',stage:'たね',weak:'闘',retreat:1,attack:{name:'たいあたり',damage:10,effect:'',cost:{無:1}}}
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
 ['summary.embeddedJapaneseDetailRecords','3397','3409'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3393','3405'],
 ['summary.missingJapaneseDetails','489','477']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2b-047-058-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst expected=[\n['A2b-047','パルデアウパー',194,50,'悪','たね','闘',1,false,[],[{name:'どくづき',damage:10,effect:'相手のバトルポケモンをどくにする。',cost:{悪:1}}]],\n['A2b-048','パルデアドオーex',980,160,'悪','1進化','闘',3,true,[],[{name:'ベノムショック',damage:'60+',effect:'相手のバトルポケモンがどくなら、60ダメージ追加。',cost:{悪:2}}]],\n['A2b-049','ミカルゲ',442,80,'悪','たね','草',1,false,[],[{name:'あやしいひかり',damage:20,effect:'コインを1回投げオモテなら、相手のバトルポケモンをこんらんにする。',cost:{悪:1}}]],\n['A2b-050','シルシュルー',944,60,'悪','たね','闘',1,false,[],[{name:'かじる',damage:20,effect:'',cost:{悪:1}}]],\n['A2b-051','タギングル',945,90,'悪','1進化','闘',1,false,[{name:'どくぬり',effect:'自分の番に1回使える。コインを1回投げオモテなら、相手のバトルポケモンをどくにする。'}],[{name:'かみつく',damage:40,effect:'',cost:{悪:2}}]],\n['A2b-052','カヌチャン',957,60,'鋼','たね','炎',1,false,[],[{name:'どつく',damage:20,effect:'',cost:{鋼:1}}]],\n['A2b-053','ナカヌチャン',958,90,'鋼','1進化','炎',2,false,[],[{name:'がんばりハンマー',damage:'30+',effect:'コインを1回投げオモテなら、30ダメージ追加。',cost:{鋼:2}}]],\n['A2b-054','デカヌチャンex',959,170,'鋼','2進化','炎',2,true,[],[{name:'ごうかいスタンプ',damage:'80+',effect:'コインを1回投げオモテなら、80ダメージ追加。',cost:{鋼:2,無:1}}]],\n['A2b-055','ブロロン',965,70,'鋼','たね','炎',1,false,[],[{name:'ずつき',damage:10,effect:'',cost:{鋼:1}}]],\n['A2b-056','ブロロローム',966,110,'鋼','1進化','炎',2,false,[],[{name:'スピンドリフト',damage:70,effect:'コインを1回投げオモテなら、次の相手の番、このポケモンはワザのダメージや効果を受けない。',cost:{鋼:2,無:1}}]],\n['A2b-057','サーフゴー',1000,120,'鋼','1進化','炎',2,false,[],[{name:'ゴージャスサーフ',damage:'50x',effect:'このポケモンの鋼エネルギーの数ぶんコインを投げ、オモテの数×50ダメージ。',cost:{鋼:1,無:2}}]],\n['A2b-058','コラッタ',19,50,'無色','たね','闘',1,false,[],[{name:'たいあたり',damage:10,effect:'',cost:{無:1}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');\n}\nconsole.log('A2b-047 through A2b-058 Japanese detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3409);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3405);
assert.equal(report.summary.missingJapaneseDetails,477);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const item of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
console.log('Added A2b-047 through A2b-058; audit '+JSON.stringify(report.summary));
