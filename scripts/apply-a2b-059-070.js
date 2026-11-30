'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html'),coveragePath=path.join(root,'tests/card-japanese-detail-coverage-regression.js');
let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0,'detail object exists');
const objectStart=html.indexOf('{',start);let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'detail object closes');
const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const pokemon=[
{id:'A2b-059',name:'ラッタ',dex:20,hp:90,type:'無色',stage:'1進化',weak:'闘',retreat:2,attack:{name:'たいあたり',damage:50,effect:'',cost:{無:2}}},
{id:'A2b-060',name:'プリン',dex:39,hp:60,type:'無色',stage:'たね',weak:'闘',retreat:1,attack:{name:'ころがる',damage:20,effect:'',cost:{無:1}}},
{id:'A2b-061',name:'プクリン',dex:40,hp:100,type:'無色',stage:'1進化',weak:'闘',retreat:2,abilities:[{name:'やすらぎのうた',effect:'自分の番に1回使える。自分のバトルポケモンのHPを20回復。'}],attack:{name:'ひっぱたく',damage:50,effect:'',cost:{無:2}}},
{id:'A2b-062',name:'ベロリンガ',dex:108,hp:80,type:'無色',stage:'たね',weak:'闘',retreat:2,attack:{name:'ころがる',damage:30,effect:'',cost:{無:2}}},
{id:'A2b-063',name:'ベロベルト',dex:463,hp:130,type:'無色',stage:'1進化',weak:'闘',retreat:3,attack:{name:'ころがる',damage:70,effect:'',cost:{無:3}}},
{id:'A2b-064',name:'ビッパ',dex:399,hp:70,type:'無色',stage:'たね',weak:'闘',retreat:2,attack:{name:'ずつき',damage:30,effect:'',cost:{無:2}}},
{id:'A2b-065',name:'ビーダルex',dex:400,hp:160,type:'無色',stage:'1進化',weak:'闘',retreat:3,isEx:true,attack:{name:'のびのびプレス',damage:100,effect:'このポケモンのHPを30回復。',cost:{無:4}}},
{id:'A2b-066',name:'ミミロル',dex:427,hp:50,type:'無色',stage:'たね',weak:'闘',retreat:1,attack:{name:'はたく',damage:20,effect:'',cost:{無:1}}},
{id:'A2b-067',name:'ミミロップ',dex:428,hp:100,type:'無色',stage:'1進化',weak:'闘',retreat:1,attack:{name:'ホッピングシュート',damage:30,effect:'',cost:{無:1}}},
{id:'A2b-068',name:'モトトカゲ',dex:967,hp:80,type:'無色',stage:'たね',weak:'闘',retreat:1,attack:{name:'オーバーアクセル',damage:20,effect:'次の自分の番、このポケモンの「オーバーアクセル」のダメージを+20する。',cost:{無:1}}}
];
const wiki='https://wikiwiki.jp/poke-poke/シャイニングハイ';
for(const item of pokemon){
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
const trainers=[
{id:'A2b-069',name:'ナンジャモ',effect:'おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれ戻した枚数ぶん、山札を引く。'},
{id:'A2b-070',name:'ポケモンセンターのお姉さん',effect:'自分のポケモン1匹のHPを30回復し、特殊状態もすべて回復。'}
];
const trainerTemplate=Object.values(details).find(c=>c.trainerTypeJa==='サポート'&&c.cardEffectAvailable===true&&Array.isArray(c.attacks)&&c.attacks.length===0);
assert.ok(trainerTemplate,'existing verified Supporter record template required');
for(const item of trainers){
 assert.equal(details[item.id],undefined,item.id+' is currently missing');
 const c=JSON.parse(JSON.stringify(trainerTemplate));
 Object.assign(c,{
  id:item.id,set:'A2b',number:Number(item.id.slice(-3)),nameJa:item.name,
  hp:null,typeJa:null,stageJa:null,nationalDexNumber:null,weaknessText:null,weaknessValue:null,
  trainerTypeJa:'サポート',cardEffectAvailable:true,cardEffectText:item.effect,retreatCost:null,retreatEnergyIcons:[],
  abilities:[],attacks:[],detailAvailable:true,identityVerified:true,
  sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+item.id,
  source:'pokemontcgpocket.app (community database; not official)',secondarySourceUrl:wiki
 });
 details[item.id]=c;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3409','3421'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3405','3417'],
 ['summary.missingJapaneseDetails','477','465']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2b-059-070-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst pokemon=[\n['A2b-059','ラッタ',20,90,'無色','1進化','闘',2,false,[],[{name:'たいあたり',damage:50,effect:'',cost:{無:2}}]],\n['A2b-060','プリン',39,60,'無色','たね','闘',1,false,[],[{name:'ころがる',damage:20,effect:'',cost:{無:1}}]],\n['A2b-061','プクリン',40,100,'無色','1進化','闘',2,false,[{name:'やすらぎのうた',effect:'自分の番に1回使える。自分のバトルポケモンのHPを20回復。'}],[{name:'ひっぱたく',damage:50,effect:'',cost:{無:2}}]],\n['A2b-062','ベロリンガ',108,80,'無色','たね','闘',2,false,[],[{name:'ころがる',damage:30,effect:'',cost:{無:2}}]],\n['A2b-063','ベロベルト',463,130,'無色','1進化','闘',3,false,[],[{name:'ころがる',damage:70,effect:'',cost:{無:3}}]],\n['A2b-064','ビッパ',399,70,'無色','たね','闘',2,false,[],[{name:'ずつき',damage:30,effect:'',cost:{無:2}}]],\n['A2b-065','ビーダルex',400,160,'無色','1進化','闘',3,true,[],[{name:'のびのびプレス',damage:100,effect:'このポケモンのHPを30回復。',cost:{無:4}}]],\n['A2b-066','ミミロル',427,50,'無色','たね','闘',1,false,[],[{name:'はたく',damage:20,effect:'',cost:{無:1}}]],\n['A2b-067','ミミロップ',428,100,'無色','1進化','闘',1,false,[],[{name:'ホッピングシュート',damage:30,effect:'',cost:{無:1}}]],\n['A2b-068','モトトカゲ',967,80,'無色','たね','闘',1,false,[],[{name:'オーバーアクセル',damage:20,effect:'次の自分の番、このポケモンの「オーバーアクセル」のダメージを+20する。',cost:{無:1}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of pokemon){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');\n}\nconst trainers=[\n ['A2b-069','ナンジャモ','おたがいのプレイヤーは、それぞれ手札をすべて山札にもどす。その後、それぞれ戻した枚数ぶん、山札を引く。'],\n ['A2b-070','ポケモンセンターのお姉さん','自分のポケモン1匹のHPを30回復し、特殊状態もすべて回復。']\n];\nfor(const [id,name,effect] of trainers){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.hp,null);assert.equal(c.typeJa,null);assert.equal(c.stageJa,null);assert.equal(c.nationalDexNumber,null);\n assert.equal(c.weaknessText,null);assert.equal(c.weaknessValue,null);assert.equal(c.retreatCost,null);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,'サポート');assert.equal(c.cardEffectAvailable,true);assert.equal(c.cardEffectText,effect);\n assert.deepEqual(c.abilities,[]);assert.deepEqual(c.attacks,[]);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');\n}\nconsole.log('A2b-059 through A2b-070 Japanese card detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3421);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3417);
assert.equal(report.summary.missingJapaneseDetails,465);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const item of pokemon)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
for(const item of trainers)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
console.log('Added A2b-059 through A2b-070; audit '+JSON.stringify(report.summary));
