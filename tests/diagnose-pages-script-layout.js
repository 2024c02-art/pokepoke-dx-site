'use strict';

const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');
const scripts = [];
const pattern = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
let match;
while ((match = pattern.exec(html))) {
  const body = match[2];
  scripts.push({
    index: match.index,
    length: body.length,
    attrs: match[1].trim().slice(0, 160),
    hasBattle: body.includes('resolveKnockoutBatch'),
    hasCards: body.includes('const CARD_MAP'),
    hasRareCandy: body.includes('isKnownRareCandyLine'),
    hasPackOpen: body.includes('executeOpen(packId,count)'),
    hasAbility: body.includes('resolveGenericAbility')
  });
}
scripts.sort((a,b)=>b.length-a.length);
console.log('[script layout] html chars=' + html.length + '; inline scripts=' + scripts.length);
console.log('[script layout] largest=' + JSON.stringify(scripts.slice(0,12)));
