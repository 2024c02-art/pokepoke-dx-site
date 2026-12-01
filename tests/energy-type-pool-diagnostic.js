'use strict';

const fs = require('node:fs');
const html = fs.readFileSync('index.html', 'utf8');

function show(label, needle, radius = 700, limit = 8) {
  let from = 0;
  let found = 0;
  while (found < limit) {
    const at = html.indexOf(needle, from);
    if (at < 0) break;
    console.log('\n[energy diagnostic] ' + label + ' #' + (found + 1) +
      ' @' + at + '\n' +
      html.slice(Math.max(0, at - radius), Math.min(html.length, at + needle.length + radius))
        .replace(/[\r\n\t]+/g, ' '));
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

function showEnergyFunctions() {
  const names = /[A-Za-z_$][A-Za-z0-9_$]*[Ee]nergy[A-Za-z0-9_$]*/g;
  const seen = new Set();
  let match;
  let shown = 0;
  while ((match = names.exec(html)) && shown < 60) {
    const name = match[0];
    const after = html.slice(match.index + name.length, match.index + name.length + 40);
    if (!after.trimStart().startsWith('(') || seen.has(name)) continue;
    seen.add(name);
    console.log('[energy diagnostic] energy function @' + match.index + ': ' +
      html.slice(Math.max(0, match.index - 80), Math.min(html.length, match.index + name.length + 180))
        .replace(/[\r\n\t]+/g, ' '));
    shown++;
  }
  console.log('[energy diagnostic] energy functions: ' + shown + ' shown');
}

show('energy selection UI', 'id="energy-type-toggles"', 1200, 1);
show('energy type toggler', 'toggleEnergyType(t)', 1500, 1);
show('temporary energy state', 'this.tempEnergies', 450, 12);
show('battle initSide method', 'initSide(deckIds, energyTypes, name, autoPlace = false)', 1600, 1);
show('initSide calls', 'initSide(', 650, 12);
show('current selected deck read', 'selected.energies', 700, 6);
show('getActiveDeck implementation/calls', 'getActiveDeck()', 1000, 6);
show('saveDeck methods/calls', 'saveDeck(', 1100, 8);
show('accountMgr saveCurrent methods/calls', 'saveCurrent(', 1100, 8);
show('deck selected energy render', 'deck-selected-energies', 1000, 6);
show('energy toggle panel render', 'energy-type-toggles', 1000, 4);
show('active deck selector', 'selectActiveDeck(', 850, 6);
show('battle energy pool UI', 'id="battle-energy-type-pool"', 500, 1);
show('assignZoneEnergy method', 'assignZoneEnergy(zone, idx)', 1900, 1);
show('clickEnergyOrb method', 'clickEnergyOrb()', 1100, 1);
show('validatePeerDeck method', 'validatePeerDeck(cards, energies)', 1500, 1);
show('online setup send fields', 'energies: accountMgr.getActiveDeck()', 900, 2);
show('startBattle method', 'startBattle(cfg)', 1250, 1);
showPattern('energy-related element IDs', /id="[^"]*energy[^"]*"/gi, 35);
showPattern('energy-related click/change handlers', /on(?:click|change)="[^"]*energy[^"]*"/gi, 50);
showEnergyFunctions();
console.log('[energy diagnostic] index.html chars=' + html.length);
