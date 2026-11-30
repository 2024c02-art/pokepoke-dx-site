'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart);const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const pokemon=[
['A2-139','ニャルマー',431,60,'たね','無色','闘',1,'きどる',40,'コインを1回投げウラなら、このワザは失敗。',{無:1}],
['A2-140','ブニャット',432,110,'1進化','無色','闘',3,'じゃまする',60,'相手の手札のオモテをすべて見て、その中からカードを1枚選び、山札にもどす。',{無:3}],
['A2-141','ペラップ',441,70,'たね','無色','雷',1,'みだれづき','20×','コインを3回投げ、オモテの数×20ダメージ。',{無:1}],
['A2-142','スピンロトム',479,80,'たね','無色','雷',1,'せんぷう',null,'コインを1回投げオモテなら、相手のバトルポケモンを手札にもどす。',{無:2}],
['A2-143','レジギガス',486,140,'たね','無色','闘',4,'レイジングハンマー','50+','このポケモンが受けているダメージぶん、ダメージ追加。',{無:4}]
];
for(const [id,name,dex,hp,stage,type,weak,retreat,attackName,damage,effect,cost] of pokemon){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.nationalDexNumber,dex);assert.equal(c.hp,hp);assert.equal(c.typeJa,type);assert.equal(c.stageJa,stage);assert.equal(c.weaknessText,weak);assert.equal(c.weaknessValue,'+20');assert.equal(c.retreatCost,retreat);assert.deepEqual(c.retreatEnergyIcons,[]);assert.equal(c.trainerTypeJa,null);assert.equal(c.cardEffectAvailable,false);assert.equal(c.cardEffectText,null);assert.deepEqual(c.abilities,[]);assert.equal(c.attacks.length,1);assert.equal(c.attacks[0].name,attackName);assert.equal(c.attacks[0].damage,damage);assert.equal(c.attacks[0].effect,effect);assert.deepEqual(c.attacks[0].cost,cost);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'),id+' source disclaimer');assert.equal(c.secondarySourceUrl,id==='A2-143'?'https://tcgpocket.centropkmn.com/ja_JP/a2/143-regigigas':'https://wikiwiki.jp/poke-poke/時空の激闘');}
assert.equal(d['A2-143'].secondarySourceUrl,'https://tcgpocket.centropkmn.com/ja_JP/a2/143-regigigas');
const trainers=[
['A2-144','ずがいの化石','グッズ','このカードは、HP40の無色タイプのたねポケモンとして、場に出すことができる。自分の番の中でなら、場に出ているこのカードをトラッシュしてよい。このカードはにげるができない。'],
['A2-145','たての化石','グッズ','このカードは、HP40の無色タイプのたねポケモンとして、場に出すことができる。自分の番の中でなら、場に出ているこのカードをトラッシュしてよい。このカードはにげるができない。'],
['A2-146','ポケモン通信','グッズ','自分の手札からポケモンを1枚選び、山札にあるランダムなポケモン1枚と入れ替える。'],
['A2-147','大きなマント','ポケモンのどうぐ','このカードをつけているポケモンの最大HPを+20する。'],
['A2-148','ゴツゴツメット','ポケモンのどうぐ','このカードをつけているポケモンが、バトル場で相手のポケモンからワザのダメージを受けたとき、ワザを使ったポケモンに20ダメージ。'],
['A2-149','ラムのみ','ポケモンのどうぐ','おたがいの番の終わりに、このカードをつけているポケモンが特殊状態なら、そのポケモンの特殊状態をすべて回復。その後、このカードをトラッシュ。'],
['A2-150','アカギ','サポート','相手のベンチのダメージを受けているポケモンを1匹選び、バトルポケモンと入れ替える。'],
['A2-151','ギンガ団のしたっぱ','サポート','自分の山札から「ニャルマー」「スカンプー」「グレッグル」をランダムに1枚、手札に加える。'],
['A2-152','シロナ','サポート','この番、自分の「ガブリアス」「トゲキッス」が使うワザの、相手のバトルポケモンへのダメージを+50する。'],
['A2-153','デンジ','サポート','自分の「エレキブル」または「レントラー」を1匹選ぶ。自分のトラッシュから雷エネルギーを2個、そのポケモンにつける。'],
['A2-154','ヒカリ','サポート','自分のベンチポケモンからエネルギーを1個選び、バトルポケモンにつけ替える。'],
['A2-155','マーズ','サポート','相手の手札をすべて山札にもどす。相手は相手自身の勝つために必要な残りポイントの数ぶん、山札を引く。']
];
for(const [id,name,type,effect] of trainers){const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(c.hp,null);assert.equal(c.typeJa,null);assert.equal(c.stageJa,null);assert.equal(c.nationalDexNumber,null);assert.equal(c.weaknessText,null);assert.equal(c.trainerTypeJa,type);assert.equal(c.cardEffectAvailable,true);assert.equal(c.cardEffectText,effect);assert.equal(c.retreatCost,null);assert.deepEqual(c.retreatEnergyIcons,[]);assert.deepEqual(c.abilities,[]);assert.deepEqual(c.attacks,[]);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);assert.ok(c.source.includes('not official'));assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/時空の激闘');}
assert.equal(new Set([...pokemon.map(x=>x[0]),...trainers.map(x=>x[0])]).size,17);
console.log('A2-139 through A2-155 Japanese card-detail regressions passed.');
