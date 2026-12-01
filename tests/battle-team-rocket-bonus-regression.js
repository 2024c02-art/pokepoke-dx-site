'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchWeaknessPreview}=require('../functions/weakness-preview.mjs');
const {patchTeamRocketBonus}=require('../functions/team-rocket-bonus.mjs');

const source=fs.readFileSync('index.html','utf8');
const html=patchTeamRocketBonus(patchWeaknessPreview(source));

function method(source,name,signature){
  const start=source.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=source.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return source.slice(start,end+8);
}

const supplementStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
const supplementEnd=html.indexOf('\n    };',supplementStart);
assert.ok(supplementStart>=0&&supplementEnd>supplementStart,'CARD_DATA_SUPPLEMENT exists');
const supplement=html.slice(supplementStart,supplementEnd);
const parserMethod=method(supplement,'parseGenericEffect');
const parse=new Function('return ({'+parserMethod+'}).parseGenericEffect;')();
const parserContext={
  energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
  energyEffectType(code){
    const key=String(code||'').trim().toUpperCase();
    return this.energyMap[key]||null;
  }
};
const printedText="If your opponent's Active Pokémon has “Team Rocket” in its name, this attack does 70 more damage.";
const parsed=parse.call(parserContext,printedText);
assert.deepEqual(parsed,{bonusVsTeamRocketOpponentActive:70},
  'Punish must parse the Team Rocket name check and its +70 damage');

const calcStart=html.indexOf('calcDamagePreview(attInst, atk, defInst, side) {');
const calcEnd=html.indexOf('\n      resolveMoltresAbility',calcStart);
assert.ok(calcStart>=0&&calcEnd>calcStart,'damage calculator exists');
const calcSource=html.slice(calcStart,calcEnd);
const cardMap={
  'b4a-036':{name:'Marowak',type:'Fighting',isEx:false,weakness:'None'},
  'pb-092':{name:'Marowak',type:'Fighting',isEx:false,weakness:'None'},
  teamRocketTarget:{name:'ロケット団のニャース',type:'Darkness',isEx:false,weakness:'None'},
  teamRocketEnglishTarget:{name:"Team Rocket's Meowth",type:'Darkness',isEx:false,weakness:'None'},
  ordinaryTarget:{name:'Meowth',type:'Darkness',isEx:false,weakness:'None'}
};
const calc=new Function('CARD_MAP','return ({'+calcSource+'}).calcDamagePreview;')(cardMap);
const attackerCards=['b4a-036','pb-092'];
const target={cardId:'teamRocketTarget',hp:100,maxHp:100,energies:[]};
const ordinary={cardId:'ordinaryTarget',hp:100,maxHp:100,energies:[]};
const benchTarget={cardId:'teamRocketTarget',hp:100,maxHp:100,energies:[]};

function makeContext(attacker,opponentActive){
  return {
    turn:4,
    p:{active:attacker,bench:[],discard:[],dmgBonus:0,supporterUsed:false,points:0},
    o:{active:opponentActive,bench:[],discard:[],dmgBonus:0,points:0},
    hasPokemonNamed(){return false;},
    energyEffectType(value){return value;},
    isAttackProtected(){return false;},
    attackDamageAfterDefenses(_inst,amount){return amount;},
    attackDamageWithActiveWeakness(_inst,amount){return {final:amount,isWeak:false};}
  };
}

for(const cardId of attackerCards){
  const attacker={cardId,hp:100,maxHp:100,energies:[]};
  const attack={name:'Punish',damage:40,cost:[],genericEffect:parsed};
  const context=makeContext(attacker,target);
  const boosted=calc.call(context,attacker,attack,target,'player');
  assert.equal(boosted.final,110,cardId+' must deal 40+70 to a Team Rocket Active Pokémon');

  const noBonus=calc.call(makeContext(attacker,ordinary),attacker,attack,ordinary,'player');
  assert.equal(noBonus.final,40,cardId+' must not gain the bonus against an ordinary Active Pokémon');

  const otherActive={cardId:'ordinaryTarget',hp:100,maxHp:100,energies:[]};
  const benchOnly=calc.call(makeContext(attacker,otherActive),attacker,attack,benchTarget,'player');
  assert.equal(benchOnly.final,40,cardId+' must not gain the Active-only bonus against a Benched Pokémon');

  const cpuAttacker={cardId,hp:100,maxHp:100,energies:[]};
  const playerRocket={cardId:'teamRocketTarget',hp:100,maxHp:100,energies:[]};
  const cpuContext={
    turn:4,
    p:{active:playerRocket,bench:[],discard:[],dmgBonus:0,supporterUsed:false,points:0},
    o:{active:cpuAttacker,bench:[],discard:[],dmgBonus:0,points:0},
    hasPokemonNamed(){return false;},
    energyEffectType(value){return value;},
    isAttackProtected(){return false;},
    attackDamageAfterDefenses(_inst,amount){return amount;},
    attackDamageWithActiveWeakness(_inst,amount){return {final:amount,isWeak:false};}
  };
  assert.equal(calc.call(cpuContext,cpuAttacker,attack,playerRocket,'opp').final,110,
    cardId+' must also apply when the CPU uses Punish');
}

assert.match(html,/bonusVsTeamRocketOpponentActive/,'the patched runtime must retain the parsed effect flag');
console.log('All Team Rocket conditional-damage regressions passed.');
