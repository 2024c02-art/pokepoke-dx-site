'use strict';

const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');

function show(label, needle, radius = 500, limit = 6) {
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

show('battle energy pool UI', 'id="battle-energy-type-pool"', 1100, 2);
show('normalizeEnergyTypes helper', 'function normalizeEnergyTypes', 650, 2);
show('normalizeEnergyTypes call', 'normalizeEnergyTypes(', 550, 8);
show('energyTypes config', 'energyTypes', 350, 12);
console.log('[energy diagnostic] index.html chars=' + html.length);
