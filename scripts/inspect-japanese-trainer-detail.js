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
const os=html.indexOf('{',ds);
let depth=0,quote='',escaped=false,oe=-1;
for(let i=os;i<html.length;i++){
 const ch=html[i];
 if(quote){
  if(escaped) escaped=false;
  else if(ch==='\\\\') escaped=true;
  else if(ch===quote) quote='';
  continue;
 }
 if(ch==='\\"'||ch==="'"){quote=ch;continue;}
 if(ch==='{')depth++;
 else if(ch==='}'){depth--;if(depth===0){oe=i;break;}}
}
console.log('HTML length',html.length,'detail range',ds,os,oe);
if(ds>=0&&os>=0&&oe>os){
 const details=JSON.parse(html.slice(os,oe+1));
 console.log('TOTAL JP DETAIL KEYS',Object.keys(details).length);
 for(const id of ['A1-218','A1A-063','A1A-064','A1A-065','A1A-066','A1A-067','A1A-068']){
  console.log('DETAIL SAMPLE',id,JSON.stringify(details[id]||null));
 }
 const trainers=Object.entries(details).filter(([id,v])=>v && (v.trainerTypeJa||v.cardEffectText));
 console.log('TRAINER DETAIL COUNT',trainers.length);
 console.log('TRAINER SHAPE SAMPLES',JSON.stringify(trainers.slice(0,20)));
 console.log('OBJECT AFTER',JSON.stringify(html.slice(oe+1,oe+140)));
}
show('applySupplementalCardData','function applySupplementalCardData(','// Supplemental card data:',15000);
show('openCardModal','ui.openCardModal=function(card','ui.closeCardModal=function',7000);
for(const term of ['trainerTypeJa','effectJa','trainerEffect','detail.effect','detailAvailable','cardEffectAvailable']){
 let i=html.indexOf(term);
 console.log('TERM',term,'first',i, i>=0?html.slice(Math.max(0,i-300),i+700):'');
}
console.log('Temporary diagnostic complete.');
