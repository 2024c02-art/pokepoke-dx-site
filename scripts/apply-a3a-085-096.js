'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.cwd(),htmlPath=path.join(root,'index.html'),coveragePath=path.join(root,'tests/card-japanese-detail-coverage-regression.js');
let html=fs.readFileSync(htmlPath,'utf8');
const start=html.indexOf('const JAPANESE_CARD_DETAILS = ');assert.ok(start>=0,'detail object exists');
const objectStart=html.indexOf('{',start);let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'detail object closes');
const details=JSON.parse(html.slice(objectStart,objectEnd+1));
const wiki='https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9';
const variants=[
['A3A-085','A3A-033','ルガルガンex'],
['A3A-086','A3A-043','アクジキングex'],
['A3A-087','A3A-047','アローラダグトリオex'],
['A3A-088','A3A-006','マッシブーンex']
];
for(const [id,baseId,name] of variants){
 assert.equal(details[id],undefined,id+' is currently missing');
 const base=details[baseId];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified base print '+baseId+' required');
 assert.equal(base.nameJa,name,baseId+' base name must match variant');
 const c=JSON.parse(JSON.stringify(base));
 Object.assign(c,{id,set:'A3A',number:Number(id.slice(-3)),nameJa:name,detailAvailable:true,identityVerified:true,sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'),secondarySourceUrl:wiki});
 details[id]=c;
}
const cards=[
{id:'A3A-089',name:'ガーディ',dex:58,hp:70,type:'炎',stage:'たね',weak:'水',retreat:1,attack:{name:'かみつく',damage:20,effect:'',cost:{無:2}}},
{id:'A3A-090',name:'ウインディ',dex:59,hp:130,type:'炎',stage:'1進化',weak:'水',retreat:2,attack:{name:'ヒートタックル',damage:100,effect:'このポケモンにも20ダメージ。',cost:{炎:2,無:1}}},
{id:'A3A-091',name:'ケロマツ',dex:656,hp:60,type:'水',stage:'たね',weak:'雷',retreat:1,attack:{name:'はねまわる',damage:10,effect:'',cost:{無:1}}},
{id:'A3A-092',name:'ゲコガシラ',dex:657,hp:80,type:'水',stage:'1進化',weak:'雷',retreat:1,attack:{name:'みずきり',damage:30,effect:'',cost:{無:1}}},
{id:'A3A-093',name:'ゲッコウガ',dex:658,hp:120,type:'水',stage:'2進化',weak:'雷',retreat:1,abilities:[{name:'みずしゅりけん',effect:'自分の番に1回使える。相手のポケモン1匹に20ダメージ。'}],attack:{name:'かすみぎり',damage:60,effect:'',cost:{水:1,無:1}}},
{id:'A3A-094',name:'ルージュラ',dex:124,hp:80,type:'超',stage:'たね',weak:'悪',retreat:1,attack:{name:'サイコキネシス',damage:'30+',effect:'相手のバトルポケモンのエネルギーの数×20ダメージ追加。',cost:{超:1,無:1}}},
{id:'A3A-095',name:'ポッポ',dex:16,hp:60,type:'無色',stage:'たね',weak:'雷',retreat:1,attack:{name:'かぜおこし',damage:10,effect:'',cost:{無:1}}},
{id:'A3A-096',name:'ピジョン',dex:17,hp:80,type:'無色',stage:'1進化',weak:'雷',retreat:1,attack:{name:'かぜおこし',damage:30,effect:'',cost:{無:1}}}
];
for(const item of cards){
 assert.equal(details[item.id],undefined,item.id+' is currently missing');
 const c=JSON.parse(JSON.stringify(details['A2b-001']));
 Object.assign(c,{
  id:item.id,set:'A3A',number:Number(item.id.slice(-3)),nameJa:item.name,nationalDexNumber:item.dex,
  hp:item.hp,typeJa:item.type,stageJa:item.stage,weaknessText:item.weak,weaknessValue:'+20',
  trainerTypeJa:null,cardEffectAvailable:false,cardEffectText:null,retreatCost:item.retreat,retreatEnergyIcons:[],
  abilities:item.abilities||[],attacks:[item.attack],detailAvailable:true,identityVerified:true,
  sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+item.id.replace('A3A-','A3a-'),
  source:'pokemontcgpocket.app (community database; not official)',secondarySourceUrl:wiki
 });
 delete c.isEx;
 details[item.id]=c;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3546','3558'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3542','3554'],
 ['summary.missingJapaneseDetails','340','328']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a3a-085-096-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst variants=[\n['A3A-085','A3A-033','ルガルガンex'],\n['A3A-086','A3A-043','アクジキングex'],\n['A3A-087','A3A-047','アローラダグトリオex'],\n['A3A-088','A3A-006','マッシブーンex']\n];\nconst fields=['nameJa','hp','typeJa','stageJa','nationalDexNumber','weaknessText','weaknessValue','trainerTypeJa','cardEffectAvailable','cardEffectText','retreatCost','detailAvailable','identityVerified','isEx'];\nfor(const [id,baseId,name] of variants){\n const c=d[id],base=d[baseId];assert.ok(c,id+' alternate print exists');assert.ok(base,baseId+' base print exists');\n assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(base.nameJa,name);\n for(const field of fields)assert.deepEqual(c[field],base[field],id+' '+field+' matches base');\n assert.deepEqual(c.abilities,base.abilities,id+' abilities match base');assert.deepEqual(c.attacks,base.attacks,id+' attacks match base');\n assert.deepEqual(c.retreatEnergyIcons,base.retreatEnergyIcons,id+' retreat symbols match base');\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,base.source,id+' source description matches base');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconst pokemon=[\n['A3A-089','ガーディ',58,70,'炎','たね','水',1,false,[],[{name:'かみつく',damage:20,effect:'',cost:{無:2}}]],\n['A3A-090','ウインディ',59,130,'炎','1進化','水',2,false,[],[{name:'ヒートタックル',damage:100,effect:'このポケモンにも20ダメージ。',cost:{炎:2,無:1}}]],\n['A3A-091','ケロマツ',656,60,'水','たね','雷',1,false,[],[{name:'はねまわる',damage:10,effect:'',cost:{無:1}}]],\n['A3A-092','ゲコガシラ',657,80,'水','1進化','雷',1,false,[],[{name:'みずきり',damage:30,effect:'',cost:{無:1}}]],\n['A3A-093','ゲッコウガ',658,120,'水','2進化','雷',1,false,[{name:'みずしゅりけん',effect:'自分の番に1回使える。相手のポケモン1匹に20ダメージ。'}],[{name:'かすみぎり',damage:60,effect:'',cost:{水:1,無:1}}]],\n['A3A-094','ルージュラ',124,80,'超','たね','悪',1,false,[],[{name:'サイコキネシス',damage:'30+',effect:'相手のバトルポケモンのエネルギーの数×20ダメージ追加。',cost:{超:1,無:1}}]],\n['A3A-095','ポッポ',16,60,'無色','たね','雷',1,false,[],[{name:'かぜおこし',damage:10,effect:'',cost:{無:1}}]],\n['A3A-096','ピジョン',17,80,'無色','1進化','雷',1,false,[],[{name:'かぜおこし',damage:30,effect:'',cost:{無:1}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,isEx,abilities,attacks] of pokemon){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(Boolean(c.isEx),isEx);\n assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconsole.log('A3a-085 through A3a-096 Japanese card-detail and alternate-art identity regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3558);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3554);
assert.equal(report.summary.missingJapaneseDetails,328);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(let n=85;n<=96;n++){const id='A3A-'+String(n).padStart(3,'0');assert.ok(!report.missingJapaneseDetails.some(x=>x.id===id),id+' now covered');}
console.log('Added A3a-085 through A3a-096; audit '+JSON.stringify(report.summary));
