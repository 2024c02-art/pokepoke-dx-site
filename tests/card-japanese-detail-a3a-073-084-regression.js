'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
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
const fields=['nameJa','hp','typeJa','stageJa','nationalDexNumber','weaknessText','weaknessValue','trainerTypeJa','cardEffectAvailable','cardEffectText','retreatCost','detailAvailable','identityVerified','isEx'];
for(const [id,baseId,name] of variants){
 const c=d[id],base=d[baseId];assert.ok(c,id+' alternate print exists');assert.ok(base,baseId+' base print exists');
 assert.equal(c.id,id);assert.equal(c.set,'A3A');assert.equal(c.number,Number(id.slice(-3)));assert.equal(c.nameJa,name);assert.equal(base.nameJa,name);
 for(const field of fields)assert.deepEqual(c[field],base[field],id+' '+field+' matches base '+baseId);
 assert.deepEqual(c.abilities,base.abilities,id+' Abilities match base');assert.deepEqual(c.attacks,base.attacks,id+' attacks match base');
 assert.deepEqual(c.retreatEnergyIcons,base.retreatEnergyIcons,id+' retreat icons match base');
 assert.equal(c.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));
 assert.equal(c.source,base.source,id+' source description matches base provenance');
 assert.equal(c.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');
}
console.log('A3a-073 through A3a-084 confirmed reprint and alternate-art identity regressions passed.');
