'use strict';
const fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8');
function report(label,pattern,limit=20){
  const values=[...html.matchAll(pattern)].slice(0,limit).map(m=>m[0].replace(/\s+/g,' ').slice(0,260));
  console.log('[pack-ui-diagnostic] '+label+': '+JSON.stringify(values));
}
for(const term of ['ミュウツー','パック開封','開封結果','1パック','10パック','カードを引く']){
  const at=html.indexOf(term);
  console.log('[pack-ui-diagnostic] term '+term+' index='+at+' snippet='+(at>=0?html.slice(Math.max(0,at-500),at+900).replace(/\s+/g,' '):'(not found)'));
}
report('pack IDs',/\bid=["'][^"']*(?:pack|stage|result)[^"']*["']/gi);
report('pack classes',/\bclass=["'][^"']*(?:pack|stage|result)[^"']*["']/gi);
report('buttons',/<button\b[^>]*>[\s\S]{0,180}?<\/button>/gi,40);
report('data attributes',/\bdata-[a-z0-9_-]*(?:pack|card)[a-z0-9_-]*=["'][^"']*["']/gi,50);
for(const signature of [
  'openPackCards(packId, showAll = false',
  'executeOpen(packId, count',
  'openPack(packId',
  'renderPack',
  'selectPack'
]){
  const at=html.indexOf(signature);
  if(at<0)continue;
  const end=html.indexOf('\n      },',at);
  console.log('[pack-ui-diagnostic] method '+signature+' snippet='+
    html.slice(at,end>at?Math.min(end+8,at+12000):at+12000).replace(/\s+/g,' '));
}


for(const signature of [
  'preparePackSwipe(packId)',
  'openTenPacks(packId)',
  'startSwipe(',
  'handleSwipe',
  'completeSwipe',
  'renderPulled(pulled)',
  'resetStage()'
]){
  const at=html.indexOf(signature);
  if(at<0){console.log('[pack-ui-diagnostic] method '+signature+' NOT FOUND');continue;}
  const end=html.indexOf('\n      },',at);
  console.log('[pack-ui-diagnostic] method '+signature+' snippet='+
    html.slice(at,end>at?Math.min(end+8,at+9000):at+9000).replace(/\s+/g,' '));
}
for(const id of ['pack-stage','pack-swipe-stage','pack-ten-stage','pack-results']){
  const at=html.indexOf('id="'+id+'"');
  console.log('[pack-ui-diagnostic] markup '+id+'='+
    (at<0?'NOT FOUND':html.slice(Math.max(0,at-500),at+4000).replace(/\s+/g,' ')));
}
