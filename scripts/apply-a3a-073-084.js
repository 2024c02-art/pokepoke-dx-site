'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html'),coveragePath=path.join(root,'tests/card-japanese-detail-coverage-regression.js');
let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0,'detail object exists');
const objectStart=html.indexOf('{',start);let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'detail object closes');
const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const variants=[
['A3A-073','A3A-037','アローラニャース'],
['A3A-074','A3A-061','シルヴァディ'],
['A3A-075','A3A-062','テッカグヤ'],
['A3A-076','A3A-006','マッシブーンex'],
['A3A-077','A3A-019','カプ・コケコex'],
['A3A-078','A3A-033','ルガルガンex'],
['A3A-079','A3A-043','アクジキングex'],
['A3A-080','A3A-047','アローラダグトリオex'],
['A3A-081','A3A-067','グラジオ'],
['A3A-082','A3A-068','ハンサム'],
['A3A-083','A3A-069','ルザミーネ'],
['A3A-084','A3A-019','カプ・コケコex']
];
const wiki='https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9';
for(const [id,baseId,name] of variants){
 assert.equal(details[id],undefined,id+' is currently missing');
 const base=details[baseId];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified base print '+baseId+' required');
 assert.equal(base.nameJa,name,baseId+' name must match variant');
 const c=JSON.parse(JSON.stringify(base));
 Object.assign(c,{id,set:'A3A',number:Number(id.slice(-3)),nameJa:name,detailAvailable:true,identityVerified:true,sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'),secondarySourceUrl:wiki});
 details[id]=c;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3534','3546'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3530','3542'],
 ['summary.missingJapaneseDetails','352','340']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a3a-073-084-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst variants=[\n['A3A-073','A3A-037','アローラニャース'],\n['A3A-074','A3A-061','シルヴァディ'],\n['A3A-075','A3A-062','テッカグヤ'],\n['A3A-076','A3A-006','マッシブーンex'],\n['A3A-077','A3A-019','カプ・コケコex'],\n['A3A-078','A3A-033','ルガルガンex'],\n['A3A-079','A3A-043','アクジキングex'],\n['A3A-080','A3A-047','アローラダグトリオex'],\n['A3A-081','A3A-067','グラジオ'],\n['A3A-082','A3A-068','ハンサム'],\n['A3A-083','A3A-069','ルザミーネ'],\n['A3A-084','A3A-019','カプ・コケコex']\n];\nconst fields=['nameJa','hp','typeJa','stageJa','nationalDexNumber','weaknessText','weaknessValue','trainerTypeJa','cardEffectAvailable','cardEffectText','retreatCost','detailAvailable','identityVerified','isEx'];\nfor(const [id,baseId,name] of variants){\n const c=d[id],base=d[baseId];assert.ok(c,id+' alternate print exists');assert.ok(base,baseId+' base print exists');\n assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(base.nameJa,name);\n for(const field of fields)assert.deepEqual(c[field],base[field],id+' '+field+' matches base '+baseId);\n assert.deepEqual(c.abilities,base.abilities,id+' Abilities match base');assert.deepEqual(c.attacks,base.attacks,id+' attacks match base');\n assert.deepEqual(c.retreatEnergyIcons,base.retreatEnergyIcons,id+' retreat icons match base');\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,base.source,id+' source description matches base provenance');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconsole.log('A3a-073 through A3a-084 confirmed reprint and alternate-art identity regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3546);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3542);
assert.equal(report.summary.missingJapaneseDetails,340);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const [id] of variants)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===id),id+' now covered');
console.log('Added 12 confirmed A3a-073 to A3a-084 reprints; audit '+JSON.stringify(report.summary));
