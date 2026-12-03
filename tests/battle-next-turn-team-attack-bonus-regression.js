'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

function extractMethod(source,signature,nextSignature){
  const start=source.indexOf(signature);
  assert.ok(start>=0,'method not found: '+signature);
  const next=source.indexOf(nextSignature,start+signature.length);
  assert.ok(next>start,'next method not found after '+signature);
  const close=source.lastIndexOf('},',next);
  assert.ok(close>start,'method closing delimiter not found: '+signature);
  return source.slice(start,close+1);
}

(async()=>{
  const {patchNextTurnTeamAttackBonus}=await import('../functions/next-turn-team-attack-bonus.mjs');
  const source=fs.readFileSync('index.html','utf8');
  const html=patchNextTurnTeamAttackBonus(source);
  assert.match(html,/next-turn team attack bonus runtime patch v1/);

  const objectStart=html.indexOf('const CARD_DATA_SUPPLEMENT = {');
  const objectEnd=html.indexOf('\n    };',objectStart);
  assert.ok(objectStart>=0&&objectEnd>objectStart,'CARD_DATA_SUPPLEMENT exists');
  const parserSource=html.slice(objectStart,objectEnd);
  const parseStart=parserSource.indexOf('parseGenericEffect(text) {');
  const parseEnd=parserSource.indexOf('\n      },',parseStart);
  assert.ok(parseStart>=0&&parseEnd>parseStart,'generic effect parser found');
  const parseMethod=parserSource.slice(parseStart,parseEnd+8);
  const parseGenericEffect=new Function('return ({'+parseMethod+'}).parseGenericEffect;')();
  const parserContext={
    energyMap:{G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},
    energyEffectType(value){return this.energyMap[String(value||'').toUpperCase()]||null;}
  };
  const effect=parseGenericEffect.call(parserContext,
    "During your next turn, attacks used by your Pokémon do +20 damage to your opponent's Active Pokémon.");
  assert.deepEqual(effect,{nextTurnTeamAttackDamageBonus:20},
    'Oricorio/Happiny effect text parses into a whole-team temporary bonus');

  const resolutionStart=html.indexOf('if(ge.nextTurnTeamAttackDamageBonus>0){');
  const resolutionEnd=html.indexOf('\n        }',resolutionStart);
  assert.ok(resolutionStart>=0&&resolutionEnd>resolutionStart,'team bonus resolution block exists');
  const resolution=html.slice(resolutionStart,resolutionEnd+10);
  const board={nextTurnTeamAttackDamageBonus:0,nextTurnTeamAttackDamageBonusUntilTurn:0};
  const messages=[];
  const battle={turn:1,log(message){messages.push(message);}};
  new Function('ge','s',resolution).call(battle,effect,board);
  assert.equal(board.nextTurnTeamAttackDamageBonus,20);
  assert.equal(board.nextTurnTeamAttackDamageBonusUntilTurn,3,
    'the bonus expires after the next full turn, not after the opponent turn');
  assert.match(messages[0],/全員/);

  const calcStart=html.indexOf('calcDamagePreview(attInst, atk, defInst, side) {');
  const calcMethod=extractMethod(html,'calcDamagePreview(attInst, atk, defInst, side) {','resolveMoltresAbility(');
  const CARD_MAP={
    attacker:{type:'Fire',weakness:'None',attacks:[],ability:null,isEx:false},
    defender:{type:'Water',weakness:'None',attacks:[],ability:null,isEx:false}
  };
  const calcDamagePreview=new Function('CARD_MAP','return ({'+calcMethod+'}).calcDamagePreview;')(CARD_MAP);
  const attacker={cardId:'attacker',hp:70,maxHp:70,energies:[],tool:null,turnPlayed:0};
  const activeDefender={cardId:'defender',hp:70,maxHp:70,energies:[]};
  const benchDefender={cardId:'defender',hp:70,maxHp:70,energies:[]};
  const ownBench={cardId:'attacker',hp:70,maxHp:70,energies:[]};
  const ownSide={
    active:attacker,bench:[ownBench],hand:[],dmgBonus:0,points:0,
    nextTurnTeamAttackDamageBonus:20,nextTurnTeamAttackDamageBonusUntilTurn:3
  };
  const opponentSide={active:activeDefender,bench:[benchDefender],points:0};
  const context={
    p:ownSide,o:opponentSide,turn:3,
    energyEffectType(){return null;},
    hasPokemonNamed(){return false;},
    getPokemonAbility(){return null;},
    getPokemonAbilityEffect(){return null;},
    attackDamageAfterDefenses(inst,damage){return Math.max(0,damage);},
    attackDamageWithActiveWeakness(inst,damage,type,isEx){return {final:this.attackDamageAfterDefenses(inst,damage,type,isEx),isWeak:false};},
    isAttackProtected(){return false;}
  };
  const attack={name:'Tackle',damage:10,cost:[],genericEffect:null};
  assert.equal(calcDamagePreview.call(context,attacker,attack,activeDefender,'player').final,30,
    'all friendly attackers gain +20 against the opponent Active during the next own turn');
  assert.equal(calcDamagePreview.call(context,attacker,attack,benchDefender,'player').final,10,
    'the bonus does not apply to opposing Bench Pokémon');
  assert.equal(calcDamagePreview.call(context,ownBench,attack,activeDefender,'player').final,30,
    'the bonus also applies when another friendly Pokémon attacks');
  context.turn=4;
  assert.equal(calcDamagePreview.call(context,attacker,attack,activeDefender,'player').final,10,
    'the bonus expires after the next own turn');

  const normalizeMethod=extractMethod(html,'normalizeRemoteBoard(board, includeCounts = false) {','applyRemoteSenderBoard(');
  const normalizeRemoteBoard=new Function('CARD_MAP','ENERGY_TYPES',
    'return ({'+normalizeMethod+'}).normalizeRemoteBoard;')(
      CARD_MAP,['Grass','Fire','Water','Lightning','Psychic','Fighting','Darkness','Metal','Colorless','Dragon']
    );
  const remote={active:null,bench:[],discard:[],points:0,
    nextTurnTeamAttackDamageBonus:20,nextTurnTeamAttackDamageBonusUntilTurn:12};
  const normalized=normalizeRemoteBoard.call({normalizeRemotePokemon(x){return x;}},remote,false);
  assert.ok(normalized,'valid online board effect data is accepted');
  assert.equal(normalized.nextTurnTeamAttackDamageBonus,20);
  assert.equal(normalized.nextTurnTeamAttackDamageBonusUntilTurn,12);
  const invalid=normalizeRemoteBoard.call({normalizeRemotePokemon(x){return x;}},
    {...remote,nextTurnTeamAttackDamageBonus:999},false);
  assert.equal(invalid,null,'out-of-range remote bonus data is rejected');

  assert.match(html,/nextTurnTeamAttackDamageBonus: Number\(this\.p\.nextTurnTeamAttackDamageBonus\|\|0\)/,
    'local board snapshots send the next-turn bonus');
  assert.match(html,/nextTurnTeamAttackDamageBonus: Number\(this\.o\.nextTurnTeamAttackDamageBonus\|\|0\)/,
    'remote shadow snapshots send the next-turn bonus');
  assert.match(html,/this\.o\.nextTurnTeamAttackDamageBonus = clean\.nextTurnTeamAttackDamageBonus/,
    'remote sender state receives the bonus');
  assert.match(html,/this\.p\.nextTurnTeamAttackDamageBonus = clean\.nextTurnTeamAttackDamageBonus/,
    'remote receiver state receives the bonus');

  console.log('All Oricorio and Happiny next-turn team attack bonus regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
