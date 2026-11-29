// Regression checks for the next-turn Active Energy Zone attachment lock.
'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');

function method(name,signature){
  const start=html.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=html.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return html.slice(start,end+8);
}

const parserContext={energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'}};
const parse=new Function('return ({'+method('parseGenericEffect')+'}).parseGenericEffect;')();
const effect=parse.call(parserContext,"During your opponent's next turn, they can't take any Energy from their Energy Zone to attach to their Active Pokémon.");
assert.deepEqual(effect,{defendingCannotAttachEnergyFromZoneToActiveNextTurn:true});

const CARD_MAP={banette:{name:'Banette'},target:{name:'Target'}};
const blocked=new Function('CARD_MAP','return ({'+method('isEnergyZoneAttachmentBlocked','\n      isEnergyZoneAttachmentBlocked(side,inst)')+'}).isEnergyZoneAttachmentBlocked;')(CARD_MAP);
const active={cardId:'target',energyZoneAttachBlockedUntilTurn:5};
const bench={cardId:'target',energyZoneAttachBlockedUntilTurn:5};
function context(turn){
  return {
    p:{active,bench:[bench]},
    o:{active:null,bench:[]},
    turn
  };
}
assert.equal(blocked.call(context(5),'player',active),true,
  'the restriction should apply during the stored opponent turn');
assert.equal(blocked.call(context(5),'player',bench),false,
  'the restriction should only affect the designated Active Pokémon');
assert.equal(blocked.call(context(6),'player',active),false,
  'the restriction should expire after the opponent turn');

const attack=method('attack','\n      attack(side, atkIdx');
assert.match(attack,/defendingCannotAttachEnergyFromZoneToActiveNextTurn/);
assert.match(attack,/energyZoneAttachBlockedUntilTurn=this\.turn\+1/);

const assign=method('assignZoneEnergy');
assert.match(assign,/isEnergyZoneAttachmentBlocked\('player',t\)/,
  'manual Energy Zone attachment should reject a blocked Active Pokémon');

const cpu=method('runOpponentTurn','\n      runOpponentTurn(');
assert.match(cpu,/isEnergyZoneAttachmentBlocked\('opp',energyTarget\)/,
  'CPU Energy Zone attachment should also respect the restriction');

const normalize=method('normalizeRemotePokemon');
assert.match(normalize,/energyZoneAttachBlockedUntilTurn/,
  'the temporary restriction must survive online board normalization');

console.log('All next-turn Active Energy attachment lock regressions passed.');
