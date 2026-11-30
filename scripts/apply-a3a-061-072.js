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
const cards=[
{id:'A3A-061',name:'シルヴァディ',dex:773,hp:110,type:'無色',stage:'1進化',weak:'闘',retreat:1,attacks:[{name:'バディブレイブ',damage:'50+',effect:'この番、手札からサポートを出して使っていたなら、50ダメージ追加。',cost:{無:2}}]},
{id:'A3A-062',name:'テッカグヤ',dex:797,hp:120,type:'無色',stage:'たね',weak:'雷',retreat:4,abilities:[{name:'ウルトラスラスター',effect:'自分の番に1回使える。自分のバトル場の「ウルトラビースト」を、ベンチの「ウルトラビースト」と入れ替える。'}],attacks:[{name:'ムーンバートン',damage:100,effect:'コインを1回投げウラなら、このワザは失敗。',cost:{無:3}}]}
];
for(const item of cards){
 assert.equal(details[item.id],undefined,item.id+' is currently missing');
 const c=JSON.parse(JSON.stringify(details['A2b-001']));
 Object.assign(c,{id:item.id,set:'A3A',number:Number(item.id.slice(-3)),nameJa:item.name,nationalDexNumber:item.dex,hp:item.hp,typeJa:item.type,stageJa:item.stage,weaknessText:item.weak,weaknessValue:'+20',trainerTypeJa:null,cardEffectAvailable:false,cardEffectText:null,retreatCost:item.retreat,retreatEnergyIcons:[],abilities:item.abilities||[],attacks:item.attacks,detailAvailable:true,identityVerified:true,sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+item.id.replace('A3A-','A3a-'),source:'pokemontcgpocket.app (community database; not official)',secondarySourceUrl:wiki});
 delete c.isEx;details[item.id]=c;
}
const template=(kind)=>Object.values(details).find(c=>c.trainerTypeJa===kind&&c.cardEffectAvailable===true&&c.hp===null&&Array.isArray(c.attacks)&&c.attacks.length===0);
const trainerTemplates={
 'グッズ':template('グッズ'),
 'ポケモンのどうぐ':template('ポケモンのどうぐ'),
 'サポート':template('サポート')
};
for(const [kind,c] of Object.entries(trainerTemplates))assert.ok(c,'verified '+kind+' template required');
const trainers=[
{id:'A3A-063',name:'ビーストウォール',kind:'グッズ',effect:'このカードは、相手がポイントをとっていないときにしか使えない。次の相手の番、自分の「ウルトラビースト」全員が、相手のポケモンから受けるワザのダメージを-20する。'},
{id:'A3A-064',name:'むしよけスプレー',kind:'グッズ',effect:'相手のバトル場のたねポケモンをベンチポケモンと入れ替える。［バトル場に出すポケモンは相手が選ぶ。］'},
{id:'A3A-065',name:'エレキコード',kind:'ポケモンのどうぐ',effect:'このカードをつけている雷ポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、そのポケモンから雷エネルギーを2個、ベンチポケモン2匹に1個ずつつけ替える。'},
{id:'A3A-066',name:'ビーストナイト',kind:'ポケモンのどうぐ',effect:'このカードをつけている「ウルトラビースト」が使うワザの、相手のバトルポケモンへのダメージを、自分のすでにとったポイント数につき+10する。'},
{id:'A3A-067',name:'グラジオ',kind:'サポート',effect:'自分の山札から「タイプ：ヌル」または「シルヴァディ」をランダムに1枚、手札に加える。'},
{id:'A3A-068',name:'ハンサム',kind:'サポート',effect:'相手の山札にあるサポートをすべて見る。'},
{id:'A3A-069',name:'ルザミーネ',kind:'サポート',effect:'このカードは、相手がポイントをとっているときにしか使えない。自分の「ウルトラビースト」を1匹選ぶ。自分のトラッシュからエネルギーをランダムに2個、そのポケモンにつける。'}
];
for(const item of trainers){
 assert.equal(details[item.id],undefined,item.id+' is currently missing');
 const c=JSON.parse(JSON.stringify(trainerTemplates[item.kind]));
 Object.assign(c,{id:item.id,set:'A3A',number:Number(item.id.slice(-3)),nameJa:item.name,hp:null,typeJa:null,stageJa:null,nationalDexNumber:null,weaknessText:null,weaknessValue:null,trainerTypeJa:item.kind,cardEffectAvailable:true,cardEffectText:item.effect,retreatCost:null,retreatEnergyIcons:[],abilities:[],attacks:[],detailAvailable:true,identityVerified:true,sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+item.id.replace('A3A-','A3a-'),source:'pokemontcgpocket.app (community database; not official)',secondarySourceUrl:wiki});
 delete c.isEx;details[item.id]=c;
}
const variants=[
['A3A-070','A3A-003','モクロー'],
['A3A-071','A3A-007','フェローチェ'],
['A3A-072','A3A-009','ズガドーン']
];
for(const [id,baseId,name] of variants){
 assert.equal(details[id],undefined,id+' is currently missing');
 const base=details[baseId];assert.ok(base&&base.detailAvailable&&base.identityVerified,'verified base print '+baseId+' required');
 assert.equal(base.nameJa,name,baseId+' name must match alternate print');
 const c=JSON.parse(JSON.stringify(base));
 Object.assign(c,{id,set:'A3A',number:Number(id.slice(-3)),nameJa:name,detailAvailable:true,identityVerified:true,sourceUrl:'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'),secondarySourceUrl:wiki});
 details[id]=c;
}
html=html.slice(0,objectStart)+JSON.stringify(details,null,4)+html.slice(objectEnd+1);
fs.writeFileSync(htmlPath,html);
let coverage=fs.readFileSync(coveragePath,'utf8');
for(const [key,before,after] of [
 ['summary.embeddedJapaneseDetailRecords','3522','3534'],
 ['summary.catalogPrintsWithEmbeddedJapaneseDetails','3518','3530'],
 ['summary.missingJapaneseDetails','364','352']
]){
 const old='assert.equal('+key+', '+before+')';assert.ok(coverage.includes(old),'baseline assertion missing: '+old);
 coverage=coverage.replace(old,'assert.equal('+key+', '+after+')');
}
fs.writeFileSync(coveragePath,coverage);
fs.writeFileSync(path.join(root,'tests/card-japanese-detail-a3a-061-072-regression.js'),"'use strict';\nconst fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);\nlet depth=0,quote='',escaped=false,objectEnd=-1;\nfor(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='\"'||ch===\"'\"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}\nassert.ok(objectEnd>objectStart,'Japanese detail object closes');\nconst d=JSON.parse(html.slice(objectStart,objectEnd+1));\nconst pokemon=[\n['A3A-061','シルヴァディ',773,110,'無色','1進化','闘',1,[],[{name:'バディブレイブ',damage:'50+',effect:'この番、手札からサポートを出して使っていたなら、50ダメージ追加。',cost:{無:2}}]],\n['A3A-062','テッカグヤ',797,120,'無色','たね','雷',4,[{name:'ウルトラスラスター',effect:'自分の番に1回使える。自分のバトル場の「ウルトラビースト」を、ベンチの「ウルトラビースト」と入れ替える。'}],[{name:'ムーンバートン',damage:100,effect:'コインを1回投げウラなら、このワザは失敗。',cost:{無:3}}]]\n];\nfor(const [id,name,dex,hp,type,stage,weak,retreat,abilities,attacks] of pokemon){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);\n assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);\n assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconst trainers=[\n['A3A-063','ビーストウォール','グッズ','このカードは、相手がポイントをとっていないときにしか使えない。次の相手の番、自分の「ウルトラビースト」全員が、相手のポケモンから受けるワザのダメージを-20する。'],\n['A3A-064','むしよけスプレー','グッズ','相手のバトル場のたねポケモンをベンチポケモンと入れ替える。［バトル場に出すポケモンは相手が選ぶ。］'],\n['A3A-065','エレキコード','ポケモンのどうぐ','このカードをつけている雷ポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、そのポケモンから雷エネルギーを2個、ベンチポケモン2匹に1個ずつつけ替える。'],\n['A3A-066','ビーストナイト','ポケモンのどうぐ','このカードをつけている「ウルトラビースト」が使うワザの、相手のバトルポケモンへのダメージを、自分のすでにとったポイント数につき+10する。'],\n['A3A-067','グラジオ','サポート','自分の山札から「タイプ：ヌル」または「シルヴァディ」をランダムに1枚、手札に加える。'],\n['A3A-068','ハンサム','サポート','相手の山札にあるサポートをすべて見る。'],\n['A3A-069','ルザミーネ','サポート','このカードは、相手がポイントをとっているときにしか使えない。自分の「ウルトラビースト」を1匹選ぶ。自分のトラッシュからエネルギーをランダムに2個、そのポケモンにつける。']\n];\nfor(const [id,name,kind,effect] of trainers){\n const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));\n assert.equal(c.nameJa,name);assert.equal(c.hp,null);assert.equal(c.typeJa,null);assert.equal(c.stageJa,null);assert.equal(c.nationalDexNumber,null);\n assert.equal(c.weaknessText,null);assert.equal(c.weaknessValue,null);assert.equal(c.retreatCost,null);assert.deepEqual(c.retreatEnergyIcons,[]);\n assert.equal(c.trainerTypeJa,kind);assert.equal(c.cardEffectAvailable,true);assert.equal(c.cardEffectText,effect);\n assert.deepEqual(c.abilities,[]);assert.deepEqual(c.attacks,[]);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconst variants=[\n['A3A-070','A3A-003','モクロー'],\n['A3A-071','A3A-007','フェローチェ'],\n['A3A-072','A3A-009','ズガドーン']\n];\nconst fields=['nameJa','hp','typeJa','stageJa','nationalDexNumber','weaknessText','weaknessValue','trainerTypeJa','cardEffectAvailable','cardEffectText','retreatCost','detailAvailable','identityVerified','isEx'];\nfor(const [id,baseId,name] of variants){\n const c=d[id],base=d[baseId];assert.ok(c,id+' alternate print exists');assert.ok(base,baseId+' base print exists');\n assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(base.nameJa,name);\n for(const field of fields)assert.deepEqual(c[field],base[field],id+' '+field+' matches base');\n assert.deepEqual(c.abilities,base.abilities,id+' abilities match base');assert.deepEqual(c.attacks,base.attacks,id+' attacks match base');\n assert.deepEqual(c.retreatEnergyIcons,base.retreatEnergyIcons,id+' retreat icons match base');\n assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));\n assert.equal(c.source,base.source,id+' source description matches base provenance');\n assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');\n}\nconsole.log('A3a-061 through A3a-072 Japanese details and confirmed alternate-art identity regressions passed.');\n");
const {audit}=require(path.join(root,'scripts/audit-japanese-card-detail-coverage.js'));
const report=audit(html);
assert.equal(report.summary.embeddedJapaneseDetailRecords,3534);
assert.equal(report.summary.catalogPrintsWithEmbeddedJapaneseDetails,3530);
assert.equal(report.summary.missingJapaneseDetails,352);
assert.equal(report.summary.duplicateNormalizedDetailIds,0);
for(let n=61;n<=72;n++){const id='A3A-'+String(n).padStart(3,'0');assert.ok(!report.missingJapaneseDetails.some(x=>x.id===id),id+' now covered');}
console.log('Added A3a-061 through A3a-072; audit '+JSON.stringify(report.summary));
