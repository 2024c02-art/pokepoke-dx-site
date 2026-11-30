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
{id:'A3A-037',name:'アローラニャース',dex:52,hp:60,type:'悪',stage:'たね',weak:'草',retreat:1,attacks:[{name:'ちょっかいをだす',damage:null,effect:'相手の手札から「ポケモンのどうぐ」をランダムに1枚トラッシュ。',cost:{悪:1}}]},
{id:'A3A-038',name:'アローラペルシアン',dex:53,hp:100,type:'悪',stage:'1進化',weak:'草',retreat:1,attacks:[{name:'ねこだまし',damage:50,effect:'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',cost:{悪:1,無:1}}]},
{id:'A3A-039',name:'メグロコ',dex:551,hp:70,type:'悪',stage:'たね',weak:'草',retreat:2,attacks:[{name:'かみつく',damage:20,effect:'',cost:{悪:1}}]},
{id:'A3A-040',name:'ワルビル',dex:552,hp:90,type:'悪',stage:'1進化',weak:'草',retreat:2,attacks:[{name:'なぐる',damage:40,effect:'',cost:{悪:1,無:1}}]},
{id:'A3A-041',name:'ワルビアル',dex:553,hp:140,type:'悪',stage:'2進化',weak:'草',retreat:3,attacks:[{name:'ひっこぬきファング',damage:90,effect:'コインを3回投げ、オモテの数ぶん、相手の手札をランダムに選ばれ、そのカードのオモテを見て、相手の山札にもどす。',cost:{悪:2,無:1}}]},
{id:'A3A-042',name:'ウツロイド',dex:793,hp:70,type:'悪',stage:'たね',weak:'闘',retreat:1,abilities:[{name:'ポイズンアップ',effect:'このポケモンがいるかぎり、相手のバトルポケモンが受けるどくのダメージを+10する。'}],attacks:[{name:'ニューウェーブ',damage:30,effect:'相手のバトルポケモンをどくにする。',cost:{悪:1,無:1}}]},
{id:'A3A-043',name:'アクジキングex',dex:799,hp:170,type:'悪',stage:'たね',weak:'草',retreat:4,isEx:true,attacks:[
{name:'グラインドコア',damage:30,effect:'ウラが出るまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。',cost:{無:2}},
{name:'タイラントホール',damage:120,effect:'',cost:{悪:3,無:1}}
]},
{id:'A3A-044',name:'ベベノム',dex:803,hp:60,type:'悪',stage:'たね',weak:'闘',retreat:1,attacks:[{name:'ツーステップ',damage:'20x',effect:'コインを2回投げ、オモテの数×20ダメージ。',cost:{悪:1}}]},
{id:'A3A-045',name:'アーゴヨン',dex:804,hp:100,type:'悪',stage:'1進化',weak:'闘',retreat:2,attacks:[{name:'アシッドハウス',damage:40,effect:'相手のバトルポケモンをどくにする。',cost:{悪:1,無:1}}]},
{id:'A3A-046',name:'アローラディグダ',dex:50,hp:60,type:'鋼',stage:'たね',weak:'炎',retreat:1,attacks:[{name:'ひょっこりヘッド',damage:40,effect:'コインを1回投げウラなら、このワザは失敗。',cost:{鋼:1}}]},
{id:'A3A-047',name:'アローラダグトリオex',dex:51,hp:130,type:'鋼',stage:'1進化',weak:'炎',retreat:1,isEx:true,attacks:[{name:'トリプレットヘッド',damage:'60x',effect:'コインを3回投げ、オモテの数×60ダメージ。',cost:{鋼:1,無:1}}]},
{id:'A3A-048',name:'ココドラ',dex:304,hp:70,type:'鋼',stage:'たね',weak:'炎',retreat:2,attacks:[{name:'ずつき',damage:40,effect:'',cost:{鋼:1,無:1}}]}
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
 ['summary.embeddedJapaneseDetailRecords','3498','3510'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3494','3506'],
 ['summary.missingJapaneseDetails','388','376']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a3a-037-048-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst expected=[\n['A3A-037','アローラニャース',52,60,'悪','たね','草',1,false,[],[{name:'ちょっかいをだす',damage:null,effect:'相手の手札から「ポケモンのどうぐ」をランダムに1枚トラッシュ。',cost:{悪:1}}]],\n['A3A-038','アローラペルシアン',53,100,'悪','1進化','草',1,false,[],[{name:'ねこだまし',damage:50,effect:'コインを1回投げオモテなら、相手のバトルポケモンをマヒにする。',cost:{悪:1,無:1}}]],\n['A3A-039','メグロコ',551,70,'悪','たね','草',2,false,[],[{name:'かみつく',damage:20,effect:'',cost:{悪:1}}]],\n['A3A-040','ワルビル',552,90,'悪','1進化','草',2,false,[],[{name:'なぐる',damage:40,effect:'',cost:{悪:1,無:1}}]],\n['A3A-041','ワルビアル',553,140,'悪','2進化','草',3,false,[],[{name:'ひっこぬきファング',damage:90,effect:'コインを3回投げ、オモテの数ぶん、相手の手札をランダムに選ばれ、そのカードのオモテを見て、相手の山札にもどす。',cost:{悪:2,無:1}}]],\n['A3A-042','ウツロイド',793,70,'悪','たね','闘',1,false,[{name:'ポイズンアップ',effect:'このポケモンがいるかぎり、相手のバトルポケモンが受けるどくのダメージを+10する。'}],[{name:'ニューウェーブ',damage:30,effect:'相手のバトルポケモンをどくにする。',cost:{悪:1,無:1}}]],\n['A3A-043','アクジキングex',799,170,'悪','たね','草',4,true,[],[\n {name:'グラインドコア',damage:30,effect:'ウラが出るまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。',cost:{無:2}},\n {name:'タイラントホール',damage:120,effect:'',cost:{悪:3,無:1}}\n]],\n['A3A-044','ベベノム',803,60,'悪','たね','闘',1,false,[],[{name:'ツーステップ',damage:'20x',effect:'コインを2回投げ、オモテの数×20ダメージ。',cost:{悪:1}}]],\n['A3A-045','アーゴヨン',804,100,'悪','1進化','闘',2,false,[],[{name:'アシッドハウス',damage:40,effect:'相手のバトルポケモンをどくにする。',cost:{悪:1,無:1}}]],\n['A3A-046','アローラディグダ',50,60,'鋼','たね','炎',1,false,[],[{name:'ひょっこりヘッド',damage:40,effect:'コインを1回投げウラなら、このワザは失敗。',cost:{鋼:1}}]],\n['A3A-047','アローラダグトリオex',51,130,'鋼','1進化','炎',1,true,[],[{name:'トリプレットヘッド',damage:'60x',effect:'コインを3回投げ、オモテの数×60ダメージ。',cost:{鋼:1,無:1}}]],\n['A3A-048','ココドラ',304,70,'鋼','たね','炎',2,false,[],[{name:'ずつき',damage:40,effect:'',cost:{鋼:1,無:1}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of expected){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconsole.log('A3a-037 through A3a-048 Japanese detail regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3510);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3506);
assert.equal(report.summary.missingJapaneseDetails,376);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(const item of cards)assert.ok(!report.missingJapaneseDetails.some(x=>x.id===item.id),item.id+' now covered');
console.log('Added A3a-037 through A3a-048; audit '+JSON.stringify(report.summary));
