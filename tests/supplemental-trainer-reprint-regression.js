// Regression checks for effect reuse across supported Trainer reprints.
'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');

const start=html.indexOf('function inheritTrainerReprintEffect(');
const end=html.indexOf('\n    }',start);
assert.ok(start>=0&&end>start,'Trainer reprint helper exists');
const inherit=new Function(html.slice(start,end+6)+';return inheritTrainerReprintEffect;')();

const reprint={id:'catalog_A4_001',category:'Trainer',subType:'Item',collectionOnly:true};
const playable={id:'t_potion',category:'Trainer',subType:'Item',collectionOnly:false,detailStatus:'available'};
assert.equal(inherit(reprint,playable),true,'a supported Trainer reprint inherits the existing handler');
assert.equal(reprint.id,'catalog_A4_001','the physical print ID must remain unchanged');
assert.equal(reprint.playableEffectCardId,'t_potion','the original Trainer handler ID is retained as an alias');
assert.equal(reprint.collectionOnly,false,'supported reprint becomes deck-playable');
assert.equal(reprint.subType,'Item','Trainer subtype is preserved');
assert.equal(reprint.detailStatus,'available');

const supporterReprint={id:'catalog_PROMO_001',category:'Trainer',subType:'Item',collectionOnly:true};
const supporterPeer={id:'t_sabrina',category:'Trainer',subType:'Supporter',collectionOnly:false};
assert.equal(inherit(supporterReprint,supporterPeer),true);
assert.equal(supporterReprint.playableEffectCardId,'t_sabrina');
assert.equal(supporterReprint.subType,'Supporter','Supporter usage rules follow the supported print');

assert.equal(inherit({id:'locked',category:'Trainer',collectionOnly:true},{id:'t_potion',category:'Trainer',collectionOnly:true}),false,
  'a collection-only peer cannot unlock another print');
assert.equal(inherit({id:'wrong-category',category:'Pokemon',collectionOnly:true},playable),false,
  'a Trainer handler cannot be copied to a Pokémon');
assert.equal(inherit({id:'no-peer',category:'Trainer',collectionOnly:true},{category:'Trainer',collectionOnly:false}),false,
  'a peer without a stable handler ID is rejected');

assert.match(html,/c\.category === category && String\(c\.deckBuilderNr/,'reprint matching is restricted to the same gameplay category');
assert.match(html,/inheritTrainerReprintEffect\(card,playablePeer\)/,'loadSet applies supported Trainer reprint inheritance');
const execStart=html.indexOf('async execTrainer(side, hIdx) {');
const execEnd=html.indexOf('\n      resolveOpponentActiveSwitch',execStart);
assert.ok(execStart>=0&&execEnd>execStart,'Trainer execution method exists');
const execTrainer=html.slice(execStart,execEnd);
assert.match(execTrainer,/const effectId=c\.playableEffectCardId\|\|c\.id;/,'Trainer handlers resolve the reprint alias');
assert.ok(!/c\.id\s*===/.test(execTrainer),'all built-in Trainer branches use the resolved handler ID');

console.log('All supported Trainer reprint regression checks passed.');
