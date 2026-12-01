'use strict';

const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');

function show(label, needle, radius = 500, limit = 8) {
  let from = 0;
  let found = 0;
  while (found < limit) {
    const at = html.indexOf(needle, from);
    if (at < 0) break;
    console.log('\\n[energy diagnostic] ' + label + ' #' + (found + 1) +
      ' @' + at + '\\n' +
      html.slice(Math.max(0, at - radius), Math.min(html.length, at + needle.length + radius))
        .replace(/[\\r\\n\\t]+/g, ' '));
    from = at + needle.length;
    found++;
  }
  console.log('[energy diagnostic] ' + label + ': ' + found + ' occurrence(s) shown');
}

function showPattern(label, pattern, limit = 40) {
  let match;
  let found = 0;
  pattern.lastIndex = 0;
  while ((match = pattern.exec(html)) && found < limit) {
    console.log('[energy diagnostic] ' + label + ' @' + match.index + ': ' + match[0]);
    found++;
  }
  console.log('[energy diagnostic] ' + label + ': ' + found + ' match(es) shown');
}

show('battle energy pool UI', 'id="battle-energy-type-pool"', 900, 1);
show('normalizeEnergyTypes helper', 'function normalizeEnergyTypes', 450, 1);
show('normalizeEnergyTypes call', 'normalizeEnergyTypes(', 250, 8);
show('energy type picker names', 'energyType', 180, 30);
showPattern('energy-related element IDs', /id="[^"]*energy[^"]*"/gi, 35);
showPattern('energy-related click/change handlers', /on(?:click|change)="[^"]*energy[^"]*"/gi, 50);
showPattern('energy config function signatures', /(?:function\\s+)?[A-Za-z_$][A-Za-z0-9_$]*[Ee]nergy[A-Za-z0-9_$]*\\s*\\(/g, 80);
console.log('[energy diagnostic] index.html chars=' + html.length);
