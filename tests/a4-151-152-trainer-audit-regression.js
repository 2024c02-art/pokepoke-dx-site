'use strict';

const assert=require('node:assert/strict');
const {auditTrainerPlayability,normalizeTrainerEffectText}=require('../scripts/audit-card-effect-support.js');
const {HTML_RUNTIME_PATCHES}=require('../scripts/pages-runtime-patches.mjs');
const fs=require('node:fs');

let html=fs.readFileSync('index.html','utf8');
for(const [name,applyPatch] of HTML_RUNTIME_PATCHES){
  const next=applyPatch(html);
  assert.equal(typeof next,'string',name+' must return HTML text');
  html=next;
}

const cases=[
  {
    id:'a4-151',
    name:'Elemental Switch',
    type:'Trainer',
    subtype:'Item',
    card_text:'Move a [ R ] , [ W ] , or [ L ] Energy from 1 of your Benched Pokémon to your Active Pokémon.'
  },
  {
    id:'a4-152',
    name:'Squirt Bottle',
    type:'Trainer',
    subtype:'Item',
    card_text:"Discard a [ R ] Energy from your opponent's Active Pokémon."
  }
];

assert.equal(
  normalizeTrainerEffectText(cases[0].card_text),
  normalizeTrainerEffectText('Move a [R], [W], or [L] Energy from 1 of your Benched Pokémon to your Active Pokémon.'),
  'the audit normalizes spacing without changing the printed Energy types or targets'
);

for(const card of cases){
  const result=auditTrainerPlayability(card,html);
  assert.ok(result,card.id+' exact Trainer print must be audited');
  assert.equal(result.id,card.id);
  assert.equal(result.kind,'trainer');
  assert.equal(result.eligible,true,card.id+' must be supported by its exact registered runtime handler');
  assert.deepEqual(result.reasons,[]);
  assert.equal(result.firstBlock,'eligible');
}

const wrong151={...cases[0],card_text:'Move a [G] Energy from your Bench to your Active Pokémon.'};
const wrongEffect=auditTrainerPlayability(wrong151,html);
assert.equal(wrongEffect.eligible,false,'the Trainer audit must reject a changed source effect');
assert.ok(wrongEffect.reasons.includes('trainerEffectTextMismatch'));

const wrongName={...cases[1],name:'Watering Can'};
const wrongIdentity=auditTrainerPlayability(wrongName,html);
assert.equal(wrongIdentity.eligible,false,'the Trainer audit must reject a mismatched exact print name');
assert.ok(wrongIdentity.reasons.includes('trainerPrintNameMismatch'));

const missingHandler=html.replace("'A4-151':'t_elemental_switch'","'A4-151':'missing_handler'");
const wrongRuntime=auditTrainerPlayability(cases[0],missingHandler);
assert.equal(wrongRuntime.eligible,false,'a Trainer cannot pass without its exact deck-unlock mapping');
assert.ok(wrongRuntime.reasons.includes('trainerDeckUnlockHandlerMissing'));

assert.equal(auditTrainerPlayability({...cases[0],id:'a4-153'},html),null,
  'the allow-list must not mark other Trainer prints as audited');
assert.equal(auditTrainerPlayability({...cases[0],type:'Pokémon'},html),null,
  'Trainer audit must not be used for Pokémon cards');

console.log('A4-151 and A4-152 exact Trainer gameplay audit regressions passed.');
