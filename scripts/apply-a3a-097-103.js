'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html'),coveragePath=path.join(root,'tests/card-japanese-detail-coverage-regression.js');
let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0,'detail object exists');
const objectStart=html.indexOf('{',start);let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'detail object closes');
const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const pairs=[["A3A-097","A1-188","ピジョット"],["A3A-098","A1-210","プテラ"],["A3A-099","A1A-003","セレビィex"],["A3A-100","A1-041","ウインディex"],["A3A-101","A1A-046","プテラex"],["A3A-102","A1A-059","ピジョットex"],["A3A-103","A3A-042","ウツロイド"]];
const wiki='https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9';
for(const [id,baseId,name] of pairs){
 assert.equal(details[id],undefined,id+' is currently missing');
 const base=details[baseId];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified base print '+baseId+' required');
 assert.equal(base.nameJa,name,baseId+' base name must match');
 const card=JSON.parse(JSON.stringify(base));
 Object.assign(card,{id,set:'A3A',number:Number(id.slice(-3)),nameJa:name,detailAvailable:true,identityVerified:true,sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'),secondarySourceUrl:wiki});
 details[id]=card;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3558','3565'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3554','3561'],
 ['summary.missingJapaneseDetails','328','321']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a3a-097-103-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst pairs=[\n ['A3A-097','A1-188','ピジョット'],\n ['A3A-098','A1-210','プテラ'],\n ['A3A-099','A1A-003','セレビィex'],\n ['A3A-100','A1-041','ウインディex'],\n ['A3A-101','A1A-046','プテラex'],\n ['A3A-102','A1A-059','ピジョットex'],\n ['A3A-103','A3A-042','ウツロイド']\n];\nconst fields=['nameJa','hp','typeJa','stageJa','nationalDexNumber','weaknessText','weaknessValue','trainerTypeJa','cardEffectAvailable','cardEffectText','retreatCost','detailAvailable','identityVerified','isEx'];\nfor(const [id,baseId,name] of pairs){\n const card=d[id],base=d[baseId];assert.ok(card,id+' print record exists');assert.ok(base,baseId+' base print exists');\n assert.equal(card.id,id);assert.equal(card.set,'A3A');assert.equal(card.number,Number(id.slice(-3)));\n assert.equal(card.nameJa,name);assert.equal(base.nameJa,name);\n for(const field of fields)assert.deepEqual(card[field],base[field],id+' '+field+' must match verified base '+baseId);\n assert.deepEqual(card.abilities,base.abilities,id+' Abilities match base');\n assert.deepEqual(card.attacks,base.attacks,id+' attacks match base');\n assert.deepEqual(card.retreatEnergyIcons,base.retreatEnergyIcons,id+' retreat symbols match base');\n assert.equal(card.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(card.source,base.source,id+' source provenance matches base');\n assert.equal(card.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconsole.log('A3a-097 through A3a-103 confirmed reprint / rarity variant detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3565);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3561);
assert.equal(report.summary.missingJapaneseDetails,321);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const [id] of pairs)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===id),id+' now covered');
console.log('Added A3a-097 through A3a-103, all seven matching verified base records; audit '+JSON.stringify(report.summary));
