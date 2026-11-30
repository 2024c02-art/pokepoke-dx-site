'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html'),coveragePath=path.join(root,'tests/card-japanese-detail-coverage-regression.js');
let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0,'detail object exists');
const objectStart=html.indexOf('{',start);let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'detail object closes');
const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const wiki='https://wikiwiki.jp/poke-poke/シャイニングハイ';
const trainerTemplate=Object.values(details).find(c=>c.trainerTypeJa==='サポート'&&c.cardEffectAvailable===true&&Array.isArray(c.attacks)&&c.attacks.length===0);
assert.ok(trainerTemplate,'verified Supporter template exists');
const trainers=[
{id:'A2b-071',name:'レッド',effect:'この番、自分のポケモンが使うワザの、相手のバトル場の「ポケモンex」へのダメージを+20する。'},
{id:'A2b-072',name:'ロケット団のしたっぱ',effect:'ウラがでるまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。'}
];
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
const variants=[
['A2b-073','A2b-007','マスカーニャ'],
['A2b-074','A2b-016','ブイゼル'],
['A2b-075','A2b-021','シャリタツ'],
['A2b-076','A2b-051','タギングル'],
['A2b-077','A2b-057','サーフゴー'],
['A2b-078','A2b-061','プクリン'],
['A2b-079','A2b-003','スピアーex'],
['A2b-080','A2b-010','リザードンex'],
['A2b-081','A2b-019','ウミトリオex'],
['A2b-082','A2b-022','ピカチュウex'],
['A2b-083','A2b-035','ギラティナex'],
['A2b-084','A2b-043','ルカリオex'],
['A2b-085','A2b-048','パルデアドオーex'],
['A2b-086','A2b-054','デカヌチャンex'],
['A2b-087','A2b-065','ビーダルex'],
['A2b-088','A2b-069','ナンジャモ'],
['A2b-089','A2b-070','ポケモンセンターのお姉さん'],
['A2b-090','A2b-071','レッド'],
['A2b-091','A2b-072','ロケット団のしたっぱ'],
['A2b-092','A2b-022','ピカチュウex'],
['A2b-093','A2b-048','パルデアドオーex'],
['A2b-094','A2b-054','デカヌチャンex'],
['A2b-095','A2b-065','ビーダルex'],
['A2b-096','A2b-035','ギラティナex'],
['A2b-097','A2b-001','ビードル'],
['A2b-098','A2b-002','コクーン'],
['A2b-099','A2b-008','ヒトカゲ'],
['A2b-100','A2b-009','リザード'],
['A2b-101','A2b-018','ウミディグダ'],
['A2b-102','A2b-020','ヘイラッシャ'],
['A2b-103','A2b-025','パチリス'],
['A2b-104','A2b-042','リオル'],
['A2b-105','A2b-055','ブロロン'],
['A2b-106','A2b-056','ブロロローム'],
['A2b-107','A2b-003','スピアーex'],
['A2b-108','A2b-010','リザードンex'],
['A2b-109','A2b-019','ウミトリオex'],
['A2b-110','A2b-043','ルカリオex']
];
for(const [id,baseId,name] of variants){
 assert.equal(details[id],undefined,id+' is currently missing');
 const base=details[baseId];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified base print '+baseId+' required');
 assert.equal(base.nameJa,name,baseId+' name must match variant');
 const c=JSON.parse(JSON.stringify(base));
 Object.assign(c,{
  id,set:'A2b',number:Number(id.slice(-3)),nameJa:name,detailAvailable:true,identityVerified:true,
  sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+id,
  secondarySourceUrl:wiki
 });
 details[id]=c;
}
const monsterBallEffect='自分の山札からたねポケモンをランダムに1枚、手札に加える。';
const monsterBallTemplate=Object.values(details).find(c=>c.trainerTypeJa==='グッズ'&&c.hp===null&&c.typeJa===null&&c.cardEffectAvailable===true&&Array.isArray(c.attacks)&&c.attacks.length===0);
assert.ok(monsterBallTemplate,'verified generic Item record template required');
assert.equal(details['A2b-111'],undefined,'A2b-111 is currently missing');
const ball=JSON.parse(JSON.stringify(monsterBallTemplate));
Object.assign(ball,{
 id:'A2b-111',set:'A2b',number:111,nameJa:'モンスターボール',hp:null,typeJa:null,stageJa:null,nationalDexNumber:null,
 weaknessText:null,weaknessValue:null,trainerTypeJa:'グッズ',cardEffectAvailable:true,cardEffectText:monsterBallEffect,
 retreatCost:null,retreatEnergyIcons:[],abilities:[],attacks:[],
 sourceUrl:'https://www.pokemontcgpocket.app/ja/card/A2b-111',
 source:'pokemontcgpocket.app (community database; not official)',
 secondarySourceUrl:'https://wikiwiki.jp/poke-poke/モンスターボール',
 detailAvailable:true,identityVerified:true
});
delete ball.isEx;
details['A2b-111']=ball;
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3421','3462'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3417','3458'],
 ['summary.missingJapaneseDetails','465','424']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a2b-071-111-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst trainers=[\n['A2b-071','レッド','この番、自分のポケモンが使うワザの、相手のバトル場の「ポケモンex」へのダメージを+20する。'],\n['A2b-072','ロケット団のしたっぱ','ウラがでるまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。']\n];\nfor(const [id,name,effect] of trainers){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.hp,null);assert.equal(c.typeJa,null);assert.equal(c.stageJa,null);assert.equal(c.nationalDexNumber,null);\n assert.equal(c.weaknessText,null);assert.equal(c.weaknessValue,null);assert.equal(c.retreatCost,null);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,'サポート');assert.equal(c.cardEffectAvailable,true);assert.equal(c.cardEffectText,effect);\n assert.deepEqual(c.abilities,[]);assert.deepEqual(c.attacks,[]);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');\n}\nconst variants=[\n['A2b-073','A2b-007','マスカーニャ'],\n['A2b-074','A2b-016','ブイゼル'],\n['A2b-075','A2b-021','シャリタツ'],\n['A2b-076','A2b-051','タギングル'],\n['A2b-077','A2b-057','サーフゴー'],\n['A2b-078','A2b-061','プクリン'],\n['A2b-079','A2b-003','スピアーex'],\n['A2b-080','A2b-010','リザードンex'],\n['A2b-081','A2b-019','ウミトリオex'],\n['A2b-082','A2b-022','ピカチュウex'],\n['A2b-083','A2b-035','ギラティナex'],\n['A2b-084','A2b-043','ルカリオex'],\n['A2b-085','A2b-048','パルデアドオーex'],\n['A2b-086','A2b-054','デカヌチャンex'],\n['A2b-087','A2b-065','ビーダルex'],\n['A2b-088','A2b-069','ナンジャモ'],\n['A2b-089','A2b-070','ポケモンセンターのお姉さん'],\n['A2b-090','A2b-071','レッド'],\n['A2b-091','A2b-072','ロケット団のしたっぱ'],\n['A2b-092','A2b-022','ピカチュウex'],\n['A2b-093','A2b-048','パルデアドオーex'],\n['A2b-094','A2b-054','デカヌチャンex'],\n['A2b-095','A2b-065','ビーダルex'],\n['A2b-096','A2b-035','ギラティナex'],\n['A2b-097','A2b-001','ビードル'],\n['A2b-098','A2b-002','コクーン'],\n['A2b-099','A2b-008','ヒトカゲ'],\n['A2b-100','A2b-009','リザード'],\n['A2b-101','A2b-018','ウミディグダ'],\n['A2b-102','A2b-020','ヘイラッシャ'],\n['A2b-103','A2b-025','パチリス'],\n['A2b-104','A2b-042','リオル'],\n['A2b-105','A2b-055','ブロロン'],\n['A2b-106','A2b-056','ブロロローム'],\n['A2b-107','A2b-003','スピアーex'],\n['A2b-108','A2b-010','リザードンex'],\n['A2b-109','A2b-019','ウミトリオex'],\n['A2b-110','A2b-043','ルカリオex']\n];\nconst fields=['nameJa','hp','typeJa','stageJa','nationalDexNumber','weaknessText','weaknessValue','trainerTypeJa','cardEffectAvailable','cardEffectText','retreatCost','detailAvailable','identityVerified','isEx'];\nfor(const [id,baseId,name] of variants){\n const c=d[id],base=d[baseId];assert.ok(c,id+' alternate print exists');assert.ok(base,baseId+' base print exists');\n assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);\n assert.equal(base.nameJa,name,baseId+' base name match');\n for(const field of fields)assert.deepEqual(c[field],base[field],id+' '+field+' must match '+baseId);\n assert.deepEqual(c.abilities,base.abilities,id+' Abilities match base');assert.deepEqual(c.attacks,base.attacks,id+' attacks match base');\n assert.deepEqual(c.retreatEnergyIcons,base.retreatEnergyIcons,id+' retreat energy symbols match base');\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);\n assert.equal(c.source,base.source,id+' source label follows verified base print');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');\n}\nconst ball=d['A2b-111'];assert.ok(ball,'A2b-111 Monster Ball exists');assert.equal(ball.id,'A2b-111');assert.equal(ball.set,'A2b');assert.equal(ball.number,111);\nassert.equal(ball.nameJa,'モンスターボール');assert.equal(ball.trainerTypeJa,'グッズ');assert.equal(ball.cardEffectAvailable,true);\nassert.equal(ball.cardEffectText,'自分の山札からたねポケモンをランダムに1枚、手札に加える。');\nassert.equal(ball.hp,null);assert.equal(ball.typeJa,null);assert.equal(ball.stageJa,null);assert.equal(ball.retreatCost,null);\nassert.deepEqual(ball.attacks,[]);assert.deepEqual(ball.abilities,[]);assert.equal(ball.detailAvailable,true);assert.equal(ball.identityVerified,true);\nassert.equal(ball.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/A2b-111');assert.equal(ball.source,'pokemontcgpocket.app (community database; not official)');\nassert.equal(ball.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/モンスターボール');\nconsole.log('A2b-071 through A2b-111 Japanese detail and confirmed reprint identity regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3462);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3458);
assert.equal(report.summary.missingJapaneseDetails,424);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(let n=71;n<=111;n++){const id='A2b-'+String(n).padStart(3,'0');assert.ok(!report.missingJapaneseDetails.some(x=>x.id===id),id+' now covered');}
console.log('Added A2b-071 through A2b-111, including 38 confirmed reprints; audit '+JSON.stringify(report.summary));
