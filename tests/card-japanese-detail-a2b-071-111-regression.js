'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const trainers=[
['A2b-071','レッド','この番、自分のポケモンが使うワザの、相手のバトル場の「ポケモンex」へのダメージを+20する。'],
['A2b-072','ロケット団のしたっぱ','ウラがでるまでコインを投げ、オモテの数ぶん、相手のバトルポケモンからエネルギーをランダムにトラッシュ。']
];
for(const [id,name,effect] of trainers){
 const c=d[id];assert.ok(c,id+' exists');assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));
 assert.equal(c.nameJa,name);assert.equal(c.hp,null);assert.equal(c.typeJa,null);assert.equal(c.stageJa,null);assert.equal(c.nationalDexNumber,null);
 assert.equal(c.weaknessText,null);assert.equal(c.weaknessValue,null);assert.equal(c.retreatCost,null);assert.deepEqual(c.retreatEnergyIcons,[]);
 assert.equal(c.trainerTypeJa,'サポート');assert.equal(c.cardEffectAvailable,true);assert.equal(c.cardEffectText,effect);
 assert.deepEqual(c.abilities,[]);assert.deepEqual(c.attacks,[]);assert.equal(c.detailAvailable,true);assert.equal(c.identityVerified,true);
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);
 assert.equal(c.source,'pokemontcgpocket.app (community database; not official)');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');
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
const fields=['nameJa','hp','typeJa','stageJa','nationalDexNumber','weaknessText','weaknessValue','trainerTypeJa','cardEffectAvailable','cardEffectText','retreatCost','detailAvailable','identityVerified','isEx'];
for(const [id,baseId,name] of variants){
 const c=d[id],base=d[baseId];assert.ok(c,id+' alternate print exists');assert.ok(base,baseId+' base print exists');
 assert.equal(c.id,id);assert.equal(c.set,'A2b');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);
 assert.equal(base.nameJa,name,baseId+' base name match');
 for(const field of fields)assert.deepEqual(c[field],base[field],id+' '+field+' must match '+baseId);
 assert.deepEqual(c.abilities,base.abilities,id+' Abilities match base');assert.deepEqual(c.attacks,base.attacks,id+' attacks match base');
 assert.deepEqual(c.retreatEnergyIcons,base.retreatEnergyIcons,id+' retreat energy symbols match base');
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id);
 assert.equal(c.source,base.source,id+' source label follows verified base print');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/シャイニングハイ');
}
const ball=d['A2b-111'];assert.ok(ball,'A2b-111 Monster Ball exists');assert.equal(ball.id,'A2b-111');assert.equal(ball.set,'A2b');assert.equal(ball.number,111);
assert.equal(ball.nameJa,'モンスターボール');assert.equal(ball.trainerTypeJa,'グッズ');assert.equal(ball.cardEffectAvailable,true);
assert.equal(ball.cardEffectText,'自分の山札からたねポケモンをランダムに1枚、手札に加える。');
assert.equal(ball.hp,null);assert.equal(ball.typeJa,null);assert.equal(ball.stageJa,null);assert.equal(ball.retreatCost,null);
assert.deepEqual(ball.attacks,[]);assert.deepEqual(ball.abilities,[]);assert.equal(ball.detailAvailable,true);assert.equal(ball.identityVerified,true);
assert.equal(ball.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/A2b-111');assert.equal(ball.source,'pokemontcgpocket.app (community database; not official)');
assert.equal(ball.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/モンスターボール');
console.log('A2b-071 through A2b-111 Japanese detail and confirmed reprint identity regressions passed.');
