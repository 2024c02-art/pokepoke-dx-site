'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const pokemon=[
['A3A-061','シルヴァディ',773,110,'無色','1進化','闘',1,[],[{name:'バディブレイブ',damage:'50+',effect:'この番、手札からサポートを出して使っていたなら、50ダメージ追加。',cost:{無:2}}]],
['A3A-062','テッカグヤ',797,120,'無色','たね','雷',4,[{name:'ウルトラスラスター',effect:'自分の番に1回使える。自分のバトル場の「ウルトラビースト」を、ベンチの「ウルトラビースト」と入れ替える。'}],[{name:'ムーンバートン',damage:100,effect:'コインを1回投げウラなら、このワザは失敗。',cost:{無:3}}]]
];
for(const [id,name,dex,hp,type,stage,weak,retreat,abilities,attacks] of pokemon){
 const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));
 assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);
 assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);
 assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);
 assert.deepEqual(c.abilities,abilities);assert.deepEqual(c.attacks,attacks);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));
 assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');
}
const trainers=[
['A3A-063','ビーストウォール','グッズ','このカードは、相手がポイントをとっていないときにしか使えない。次の相手の番、自分の「ウルトラビースト」全員が、相手のポケモンから受けるワザのダメージを-20する。'],
['A3A-064','むしよけスプレー','グッズ','相手のバトル場のたねポケモンをベンチポケモンと入れ替える。［バトル場に出すポケモンは相手が選ぶ。］'],
['A3A-065','エレキコード','ポケモンのどうぐ','このカードをつけている雷ポケモンが、バトル場で相手のポケモンからワザのダメージを受けてきぜつしたとき、そのポケモンから雷エネルギーを2個、ベンチポケモン2匹に1個ずつつけ替える。'],
['A3A-066','ビーストナイト','ポケモンのどうぐ','このカードをつけている「ウルトラビースト」が使うワザの、相手のバトルポケモンへのダメージを、自分のすでにとったポイント数につき+10する。'],
['A3A-067','グラジオ','サポート','自分の山札から「タイプ：ヌル」または「シルヴァディ」をランダムに1枚、手札に加える。'],
['A3A-068','ハンサム','サポート','相手の山札にあるサポートをすべて見る。'],
['A3A-069','ルザミーネ','サポート','このカードは、相手がポイントをとっているときにしか使えない。自分の「ウルトラビースト」を1匹選ぶ。自分のトラッシュからエネルギーをランダムに2個、そのポケモンにつける。']
];
for(const [id,name,kind,effect] of trainers){
 const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));
 assert.equal(c.nameJa,name);assert.equal(c.hp,null);assert.equal(c.typeJa,null);assert.equal(c.stageJa,null);assert.equal(c.nationalDexNumber,null);
 assert.equal(c.weaknessText,null);assert.equal(c.weaknessValue,null);assert.equal(c.retreatCost,null);assert.deepEqual(c.retreatEnergyIcons,[]);
 assert.equal(c.trainerTypeJa,kind);assert.equal(c.cardEffectAvailable,true);assert.equal(c.cardEffectText,effect);
 assert.deepEqual(c.abilities,[]);assert.deepEqual(c.attacks,[]);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));
 assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');
}
const variants=[
['A3A-070','A3A-003','モクロー'],
['A3A-071','A3A-007','フェローチェ'],
['A3A-072','A3A-009','ズガドーン']
];
const fields=['nameJa','hp','typeJa','stageJa','nationalDexNumber','weaknessText','weaknessValue','trainerTypeJa','cardEffectAvailable','cardEffectText','retreatCost','detailAvailable','identityVerified','isEx'];
for(const [id,baseId,name] of variants){
 const c=d[id],base=d[baseId];assert.ok(c,id+' alternate print exists');assert.ok(base,baseId+' base print exists');
 assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(base.nameJa,name);
 for(const field of fields)assert.deepEqual(c[field],base[field],id+' '+field+' matches base');
 assert.deepEqual(c.abilities,base.abilities,id+' abilities match base');assert.deepEqual(c.attacks,base.attacks,id+' attacks match base');
 assert.deepEqual(c.retreatEnergyIcons,base.retreatEnergyIcons,id+' retreat icons match base');
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));
 assert.equal(c.source,base.source,id+' source description matches base provenance');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');
}
console.log('A3a-061 through A3a-072 Japanese details and confirmed alternate-art identity regressions passed.');
