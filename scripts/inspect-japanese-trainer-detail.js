'use strict';
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
function show(label, startNeedle, endNeedle, limit=9000){
 const start=html.indexOf(startNeedle);
 const end=html.indexOf(endNeedle,start);
 console.log('\\n===== '+label+' start='+start+' end='+end+' =====');
 if(start>=0) console.log(html.slice(start,end>start?Math.min(end,start+limit):start+limit));
}
const ds=html.indexOf('const JAPANESE_CARD_DETAILS = ');
const de=html.indexOf(';\\n    const japaneseCardDetail',ds);
console.log('HTML length',html.length,'detail range',ds,de);
if(ds>=0&&de>ds){
 const details=JSON.parse(html.slice(html.indexOf('{',ds),de));
 console.log('TOTAL JP DETAIL KEYS',Object.keys(details).length);
 for(const id of ['A1-218','A1A-063','A1A-064','A1A-065','A1A-066','A1A-067','A1A-068']){
  console.log('DETAIL SAMPLE',id,JSON.stringify(details[id]||null));
 }
 const relevant=Object.entries(details).filter(([id,v])=>v && (v.trainerTypeJa||v.trainerKindJa||v.effectJa||v.trainerEffect||v.kindJa));
 console.log('TRAINER-SHAPE SAMPLES',JSON.stringify(relevant.slice(0,20)));
}
show('applySupplementalCardData','function applySupplementalCardData(','// Supplemental card data:',15000);
show('openCardModal','ui.openCardModal=function(card','ui.closeCardModal=function',7000);
for(const term of ['trainerTypeJa','effectJa','trainerEffect','detail.effect','detailAvailable','cardEffectAvailable']){
 let i=html.indexOf(term);
 console.log('TERM',term,'first',i, i>=0?html.slice(Math.max(0,i-300),i+700):'');
}
console.log('Temporary diagnostic complete.');
