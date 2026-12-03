// Runtime regression for Checkup Ability damage causing a Knock Out.
'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

function method(source,name,signature){
  const start=source.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=source.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return source.slice(start,end+8);
}

(async()=>{
  const {patchCheckupAbilityKnockout,REPLACEMENT_CHECKUP_KO_REFERENCE}=
    await import('../functions/checkup-ability-ko.mjs');
  const original=fs.readFileSync('index.html','utf8');
  const html=patchCheckupAbilityKnockout(original);
  assert.equal(patchCheckupAbilityKnockout(html),html,'the Checkup KO patch must be idempotent');
  assert.match(html,/resolveKnockoutBatch scans both boards after Checkup damage resolves/);
  assert.doesNotMatch(method(html,'resolvePokemonCheckup'),/knockedOut\.push/,
    'Checkup must not write to an undeclared local Knock Out list');

  const CARD_MAP={
    checkupAttacker:{
      name:'Checkup Ability Pokémon',
      pointValue:1,
      ability:{genericEffect:{checkupDamageOpponentActive:20}}
    },
    victim:{name:'Victim',pointValue:1},
    backup:{name:'Backup',pointValue:1}
  };
  const nameOf=card=>card?.name||'Pokémon';
  const resolveBatch=new Function('CARD_MAP','getCardDisplayName',
    'return ({'+method(html,'resolveKnockoutBatch')+'}).resolveKnockoutBatch;'
  )(CARD_MAP,nameOf);
  const resolveCheckup=new Function('CARD_MAP','getCardDisplayName',
    'return ({'+method(html,'resolvePokemonCheckup')+'}).resolvePokemonCheckup;'
  )(CARD_MAP,nameOf);

  const victim={cardId:'victim',hp:10,maxHp:100,under:[],energies:[],tool:null};
  const backup={cardId:'backup',hp:100,maxHp:100,under:[],energies:[],tool:null};
  const source={cardId:'checkupAttacker',hp:100,maxHp:100,under:[],energies:[],tool:null};
  const battle={
    p:{active:victim,bench:[backup],discard:[],points:0,name:'Player'},
    o:{active:source,bench:[],discard:[],points:0,name:'Opponent'},
    turn:4,over:false,isOnlineP2P:false,resolvingKnockoutBatch:false,
    getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;},
    log(){},showDmg(){},clearSpecialConditions(){},drawCards(){},nightmareAura(){},
    render(){this.rendered=true;},
    openPromotionSelector(){this.promotionOpened=true;},
    endMatch(winner,reason){this.over=true;this.winner=winner;this.endReason=reason;},
    resolveKnockoutBatch(options){return resolveBatch.call(this,options);}
  };

  const result=resolveCheckup.call(battle,'player');
  assert.equal(result,false,'Checkup must pause while the player chooses a replacement');
  assert.equal(victim.hp,-10,'the Checkup Ability must apply its damage');
  assert.equal(battle.p.active,null,'the Knocked Out Active must be removed');
  assert.deepEqual(battle.p.bench,[backup],'a surviving Bench Pokémon must remain available');
  assert.deepEqual(battle.p.discard,['victim'],'the Knocked Out Pokémon must enter the discard pile');
  assert.equal(battle.o.points,1,'the Ability source side must receive the Knock Out point');
  assert.equal(battle.pendingSelfKO,true,'the normal promotion flow must be entered');
  assert.equal(battle.pendingPromotionNext.side,'player');
  assert.equal(battle.promotionOpened,true,'the promotion selector must open');
  assert.equal(battle.over,false,'a surviving Bench means the match continues');

  console.log('Checkup Ability Knock Out regression passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
