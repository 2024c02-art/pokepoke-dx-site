'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=process.cwd();
const htmlPath=path.join(root,'index.html');
const coveragePath=path.join(root,'tests/card-japanese-detail-coverage-regression.js');
let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');
assert.ok(start>=0,'Japanese detail map exists');
const objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){
 const ch=html[i];
 if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote='';continue;}
 if(ch==='"'||ch==="'"){quote=ch;continue;}
 if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}
}
assert.ok(objectEnd>objectStart,'Japanese detail map closes');
const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const cards=[{"id":"A2-007","nameJa":"メガヤンマex","number":7,"hp":140,"typeJa":"草","stageJa":"1進化","nationalDexNumber":469,"weaknessText":"雷","retreatCost":1,"isEx":true,"attack":{"name":"エアスラッシュ","damage":"120","effect":"このポケモンからエネルギーをランダムに1個トラッシュ。","cost":{"無":3}}},{"id":"A2-008","nameJa":"ロゼリア","number":8,"hp":70,"typeJa":"草","stageJa":"たね","nationalDexNumber":315,"weaknessText":"炎","retreatCost":1,"attack":{"name":"チクチクさす","damage":"20","effect":"","cost":{"草":1}}},{"id":"A2-009","nameJa":"ロズレイド","number":9,"hp":100,"typeJa":"草","stageJa":"1進化","nationalDexNumber":407,"weaknessText":"炎","retreatCost":2,"attack":{"name":"どくのムチ","damage":"50","effect":"相手のバトルポケモンをどくにする。","cost":{"草":1,"無":1}}},{"id":"A2-010","nameJa":"ナエトル","number":10,"hp":80,"typeJa":"草","stageJa":"たね","nationalDexNumber":387,"weaknessText":"炎","retreatCost":2,"attack":{"name":"かみつく","damage":"30","effect":"","cost":{"草":1,"無":1}}},{"id":"A2-011","nameJa":"ハヤシガメ","number":11,"hp":100,"typeJa":"草","stageJa":"1進化","nationalDexNumber":388,"weaknessText":"炎","retreatCost":3,"attack":{"name":"はっぱカッター","damage":"60","effect":"","cost":{"草":2,"無":1}}},{"id":"A2-012","nameJa":"ドダイトス","number":12,"hp":160,"typeJa":"草","stageJa":"2進化","nationalDexNumber":389,"weaknessText":"炎","retreatCost":4,"attack":{"name":"ハードプラント","damage":"150","effect":"次の自分の番、このポケモンは「ハードプラント」が使えない。","cost":{"草":2,"無":2}}}];
const wiki='https://wikiwiki.jp/poke-poke/%E6%99%82%E7%A9%BA%E3%81%AE%E6%BF%80%E9%97%98';
for(const item of cards){
 assert.equal(details[item.id],undefined,item.id+' must be missing before this batch');
 const template=details['A2-001'];
 assert.ok(template&&template.detailAvailable&&template.identityVerified,'verified schema template exists');
 const record=JSON.parse(JSON.stringify(template));
 Object.assign(record,{
  id:item.id,set:'A2',number:item.number,nameJa:item.nameJa,hp:item.hp,typeJa:item.typeJa,
  stageJa:item.stageJa,nationalDexNumber:item.nationalDexNumber,
  weaknessText:item.weaknessText,weaknessValue:'+20',
  trainerTypeJa:null,cardEffectAvailable:false,cardEffectText:null,
  retreatCost:item.retreatCost,retreatEnergyIcons:[],
  abilities:[],attacks:[item.attack],
  detailAvailable:true,identityVerified:true,
  sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+item.id,
  source:'pokemontcgpocket.app (community card database; not official)',
  secondarySourceUrl:wiki
 });
 if(item.isEx) record.isEx=true;
 else delete record.isEx;
 details[item.id]=record;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);

let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3059','3065'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3054','3060'],
 ['summary.missingJapaneseDetails','828','822']
]){
 const old='assert.equal('+key+', '+before+')';
 assert.ok(coverage.includes(old),'expected count assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2-007-012-regression.js'),"'use strict';\nconst fs = require('node:fs');\nconst assert = require('node:assert/strict');\nconst html = fs.readFileSync('index.html', 'utf8');\nconst start = html.indexOf('const JAPANESE_CARD_DETAILS = ');\nconst objectStart = html.indexOf('{', start);\nlet depth = 0, quote = '', escaped = false, objectEnd = -1;\nfor (let i = objectStart; i < html.length; i++) {\n  const ch = html[i];\n  if (quote) { if (escaped) escaped = false; else if (ch === '\\\\') escaped = true; else if (ch === quote) quote = ''; continue; }\n  if (ch === '\"' || ch === \"'\") { quote = ch; continue; }\n  if (ch === '{') depth++; else if (ch === '}' && --depth === 0) { objectEnd = i; break; }\n}\nassert.ok(objectEnd > objectStart);\nconst details = JSON.parse(html.slice(objectStart, objectEnd + 1));\nconst expected = [\n  ['A2-007','メガヤンマex',469,140,'1進化','雷',1,'エアスラッシュ','120','このポケモンからエネルギーをランダムに1個トラッシュ。',{無:3},true],\n  ['A2-008','ロゼリア',315,70,'たね','炎',1,'チクチクさす','20','',{草:1},false],\n  ['A2-009','ロズレイド',407,100,'1進化','炎',2,'どくのムチ','50','相手のバトルポケモンをどくにする。',{草:1,無:1},false],\n  ['A2-010','ナエトル',387,80,'たね','炎',2,'かみつく','30','',{草:1,無:1},false],\n  ['A2-011','ハヤシガメ',388,100,'1進化','炎',3,'はっぱカッター','60','',{草:2,無:1},false],\n  ['A2-012','ドダイトス',389,160,'2進化','炎',4,'ハードプラント','150','次の自分の番、このポケモンは「ハードプラント」が使えない。',{草:2,無:2},false]\n];\nfor (const [id,name,dex,hp,stage,weakness,retreat,attackName,damage,effect,cost,isEx] of expected) {\n  const card = details[id];\n  assert.ok(card, id + ' record exists');\n  assert.equal(card.id,id); assert.equal(card.set,'A2'); assert.equal(card.number,Number(id.slice(-3)));\n  assert.equal(card.nameJa,name); assert.equal(card.nationalDexNumber,dex);\n  assert.equal(card.hp,hp); assert.equal(card.typeJa,'草'); assert.equal(card.stageJa,stage);\n  assert.equal(card.weaknessText,weakness); assert.equal(card.weaknessValue,'+20');\n  assert.equal(card.retreatCost,retreat); assert.equal(card.trainerTypeJa,null);\n  assert.equal(card.cardEffectAvailable,false); assert.deepEqual(card.abilities,[]);\n  assert.equal(card.attacks.length,1);\n  const attack=card.attacks[0];\n  assert.equal(attack.name,attackName); assert.equal(attack.damage,damage);\n  assert.equal(attack.effect,effect); assert.deepEqual(attack.cost,cost);\n  assert.equal(Boolean(card.isEx),isEx);\n  assert.equal(card.detailAvailable,true); assert.equal(card.identityVerified,true);\n  assert.equal(card.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);\n  assert.ok(card.secondarySourceUrl.startsWith('https://wikiwiki.jp/poke-poke/'));\n}\nconsole.log('A2-007 through A2-012 Japanese card-detail regressions passed.');\n");

const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3065);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3060);
assert.equal(report.summary.missingJapaneseDetails,822);
for(const item of cards) assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' must be covered');
console.log('Applied A2-007 through A2-012; audit '+JSON.stringify(report.summary));
