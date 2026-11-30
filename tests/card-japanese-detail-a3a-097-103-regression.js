'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8'),start=html.indexOf('const JAPANESE_CARD_DETAILS = '),objectStart=html.indexOf('{',start);
let depth=0,quote='',escaped=false,objectEnd=-1;
for(let i=objectStart;i<html.length;i++){const ch=html[i];if(quote){if(escaped)escaped=false;else if(ch===String.fromCharCode(92))escaped=true;else if(ch===quote)quote='';continue;}if(ch==='"'||ch==="'"){quote=ch;continue;}if(ch==='{')depth++;else if(ch==='}'&&--depth===0){objectEnd=i;break;}}
assert.ok(objectEnd>objectStart,'Japanese detail object closes');
const d=JSON.parse(html.slice(objectStart,objectEnd+1));
const pairs=[
 ['A3A-097','A1-188','ピジョット'],
 ['A3A-098','A1-210','プテラ'],
 ['A3A-099','A1A-003','セレビィex'],
 ['A3A-100','A1-041','ウインディex'],
 ['A3A-101','A1A-046','プテラex'],
 ['A3A-102','A1A-059','ピジョットex'],
 ['A3A-103','A3A-042','ウツロイド']
];
const fields=['nameJa','hp','typeJa','stageJa','nationalDexNumber','weaknessText','weaknessValue','trainerTypeJa','cardEffectAvailable','cardEffectText','retreatCost','detailAvailable','identityVerified','isEx'];
for(const [id,baseId,name] of pairs){
 const card=d[id],base=d[baseId];assert.ok(card,id+' print record exists');assert.ok(base,baseId+' base print exists');
 assert.equal(card.id,id);assert.equal(card.set,'A3A');assert.equal(card.number,Number(id.slice(-3)));
 assert.equal(card.nameJa,name);assert.equal(base.nameJa,name);
 for(const field of fields)assert.deepEqual(card[field],base[field],id+' '+field+' must match verified base '+baseId);
 assert.deepEqual(card.abilities,base.abilities,id+' Abilities match base');
 assert.deepEqual(card.attacks,base.attacks,id+' attacks match base');
 assert.deepEqual(card.retreatEnergyIcons,base.retreatEnergyIcons,id+' retreat symbols match base');
 assert.equal(card.sourceUrl,'https://www.pokemontcgpocket.app/ja/card/'+id.replace('A3A-','A3a-'));
 assert.equal(card.source,base.source,id+' source provenance matches base');
 assert.equal(card.secondarySourceUrl,'https://wikiwiki.jp/poke-poke/%E7%95%B0%E6%AC%A1%E5%85%83%E3%82%AF%E3%83%A9%E3%82%A4%E3%82%B7%E3%82%B9');
}
console.log('A3a-097 through A3a-103 confirmed reprint / rarity variant detail regressions passed.');
