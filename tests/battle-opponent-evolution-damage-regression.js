// Regression coverage for attacks that deal extra damage to Evolution Pokémon.
'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');

function method(name){
  const start=html.indexOf('\n      '+name+'(');
  assert.ok(start>=0,'missing method: '+name);
  const end=html.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return html.slice(start,end+8);
}

const energyMap={G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'};
const parse=new Function('return ({'+method('parseGenericEffect')+'}).parseGenericEffect;')();
const parsed=parse.call({energyMap,energyEffectType(code){return energyMap[String(code||'').toUpperCase()]||null;}},
  "If your opponent's Active Pokémon is an Evolution Pokémon, this attack does 40 more damage");
assert.deepEqual(parsed,{bonusIfOpponentIsEvolution:40});

const CARD_MAP={
  attacker:{name:'Attacker',category:'Pokemon',type:'Fire',stage:'Basic',weakness:'None',retreat:1,isEx:false},
  basic:{name:'Basic Target',category:'Pokemon',type:'Water',stage:'Basic',weakness:'None',retreat:1,isEx:false},
  stage1:{name:'Stage 1 Target',category:'Pokemon',type:'Water',stage:'Stage1',weakness:'None',retreat:1,isEx:false},
  stage2:{name:'Stage 2 Target',category:'Pokemon',type:'Water',stage:'Stage2',weakness:'None',retreat:1,isEx:false},
  incomplete:{name:'Unknown Stage Target',category:'Pokemon',type:'Water',weakness:'None',retreat:1,isEx:false}
};
const calculate=new Function('CARD_MAP','return ({'+method('calcDamagePreview')+'}).calcDamagePreview;')(CARD_MAP);
function pokemon(cardId){return {cardId,hp:100,maxHp:100,energies:[],statusEffects:[],status:null,tool:null};}
function preview(targetId){
  const active=pokemon('attacker'),defender=pokemon(targetId);
  const player={active,bench:[],hand:[],discard:[],points:0,dmgBonus:0};
  const opponent={active:defender,bench:[],hand:[],discard:[],points:0};
  const context={
    p:player,o:opponent,turn:3,
    getPokemonAbility(){return null;},
    getPokemonAbilityEffect(){return null;},
    attackDamageAfterDefenses(_target,damage){return Math.max(0,damage);},
    attackDamageWithActiveWeakness(inst,damage,type,isEx){return {final:this.attackDamageAfterDefenses(inst,damage,type,isEx),isWeak:false};},
    isAttackProtected(){return false;}
  };
  const attack={name:'Test',damage:30,cost:[],genericEffect:parsed};
  return calculate.call(context,active,attack,defender,'player');
}
assert.equal(preview('basic').final,30,'Basic Pokémon do not receive the Evolution bonus');
assert.equal(preview('stage1').final,70,'Stage 1 Pokémon receive the exact bonus');
assert.equal(preview('stage2').final,70,'Stage 2 Pokémon receive the exact bonus');
assert.equal(preview('incomplete').final,30,'missing stage data must not be assumed to mean Evolution');

const basic=parse.call({energyMap,energyEffectType(code){return energyMap[String(code||'').toUpperCase()]||null;}},
  "If your opponent's Active Pokémon is a Basic Pokémon, this attack does 20 more damage");
assert.deepEqual(basic,{bonusIfOpponentIsBasic:20});
assert.match(html,/bonusIfOpponentIsEvolution && defC\.stage && defC\.stage!=='Basic'/);
console.log('All Evolution-target attack bonus regressions passed.');
