'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchPassimianOffroadPass}=await import('../functions/passimian-offroad-pass.mjs');
  const original=fs.readFileSync('index.html','utf8');
  const patched=patchPassimianOffroadPass(original);
  assert.equal(patchPassimianOffroadPass(patched),patched,'the Passimian patch must be idempotent');

  function method(name,signature){
    const start=patched.indexOf(signature||('\n      '+name+'('));
    assert.ok(start>=0,'missing method '+name);
    const end=patched.indexOf('\n      },',start);
    assert.ok(end>start,'could not find end for '+name);
    return patched.slice(start,end+8);
  }
  const parserSource=method('parseGenericAbility');
  const parser=new Function('return ({'+parserSource+'}).parseGenericAbility;')();
  const parserContext={
    energyMap:{F:'Fighting'},
    energyEffectType(value){return ({F:'Fighting'})[String(value||'').toUpperCase()]||null;}
  };
  const english="If this Pokémon is in the Active Spot and is Knocked Out by damage from an attack from your opponent's Pokémon, move all [F] Energy from this Pokémon to 1 of your Benched Pokémon.";
  const parsed=parser.call(parserContext,english);
  assert.equal(parsed?.moveEnergyToBenchOnActiveKnockout,true);
  assert.equal(parsed?.energyType,'Fighting');
  assert.equal(parsed?.requiresActive,true);

  const attackStart=patched.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const attackEnd=patched.indexOf('\n      },',attackStart);
  assert.ok(attackStart>=0&&attackEnd>attackStart,'the attack method remains available');
  assert.match(patched.slice(attackStart,attackEnd),/attackDamageApplied:damageToApply>0&&defendingInst===opp\.active/,
    'only direct damage to the opposing Active is tagged as attack damage');

  const CARD_MAP={
    attacker:{name:'Attacker',type:'Fire',pointValue:1},
    passimian:{name:'ナゲツケサルex',type:'Fighting',pointValue:2,ability:{genericEffect:parsed}},
    benchA:{name:'ベンチA',type:'Grass',pointValue:1},
    benchB:{name:'ベンチB',type:'Water',pointValue:1}
  };
  const ui={
    opened:[],closed:0,
    openSelectModal(title,html,cancel){this.opened.push({title,html,cancel});},
    closeSelectModal(){this.closed++;},
    renderMiniCard(id){return '<card>'+id+'</card>';}
  };
  const escapeHtml=value=>String(value).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
  const methods=['openOffroadPassChoice','chooseOffroadPassTarget','resolveKnockoutBatch'].map(name=>method(name)).join(',\n');
  const battleMethods=new Function('CARD_MAP','getCardDisplayName','ui','escapeHtml','return ({'+methods+'});')(
    CARD_MAP,card=>card?.name||'Pokémon',ui,escapeHtml
  );
  function pokemon(cardId,hp=100,energies=[]){return {cardId,hp,maxHp:100,energies:[...energies],under:[],tool:null};}
  function board(active,bench=[]){return {active,bench,discard:[],points:0,name:'Side',lastKOByOpponentAttack:null};}
  function battleContext(p,o){
    return Object.assign({},battleMethods,{
      p,o,over:false,turn:3,sessionId:'test-session',isOnlineP2P:false,
      getPokemonAbility(inst){return inst?CARD_MAP[inst.cardId]?.ability||null:null;},
      getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;},
      pendingSelfKO:false,actionLocked:false,resolvingKnockoutBatch:false,
      log(message){(this.logs||(this.logs=[])).push(message);},
      render(){this.renderCount=(this.renderCount||0)+1;},
      showDmg(){},
      endMatch(winner,reason){this.over=true;this.winner=winner;this.reason=reason;},
      openPromotionSelector(){this.actionLocked=true;this.promotionOpened=true;},
      chooseOwnActiveIndex(){return 1;}
    });
  }

  // Human defender chooses the target. All Fighting Energy transfers; other Energy remains.
  {
    const source=pokemon('passimian',0,['Fighting','Fire','Fighting']);
    const first=pokemon('benchA',80,['Water']);
    const chosen=pokemon('benchB',70,['Grass']);
    const attacking=pokemon('attacker',100);
    const ctx=battleContext(board(source,[first,chosen]),board(attacking,[]));
    const paused=ctx.resolveKnockoutBatch({
      attackingSide:'opp',attackingInst:attacking,defendingInst:source,
      afterAttack:true,attackDamageApplied:true
    });
    assert.equal(paused,false,'the KO batch pauses for target selection');
    assert.equal(ctx.pendingSelfKO,true);
    assert.equal(ctx.actionLocked,true);
    assert.equal(ui.opened.at(-1).cancel,false,'the mandatory target picker cannot be cancelled');
    assert.match(ui.opened.at(-1).title,/オフロードパス/);
    assert.match(ui.opened.at(-1).html,/battle\.chooseOffroadPassTarget\(1\)/);
    assert.deepEqual(source.energies,['Fighting','Fire','Fighting'],'Energy is not moved before target selection');
    assert.equal(ctx.chooseOffroadPassTarget(1),false,'the resumed batch then opens the standard promotion flow');
    assert.deepEqual(source.energies,['Fire'],'only Fighting Energy transfers');
    assert.deepEqual(chosen.energies,['Grass','Fighting','Fighting']);
    assert.deepEqual(first.energies,['Water'],'the unselected Bench Pokémon is unchanged');
    assert.equal(ctx.pendingOffroadPassChoice,null);
    assert.equal(ctx.actionLocked,true,'the ordinary KO promotion now owns the action lock');
    assert.equal(ui.closed,1);
    assert.equal(ctx.p.active,null,'the original Active Pokémon is Knocked Out after the Ability resolves');
    assert.equal(ctx.o.points,2,'Passimian ex awards its normal two points');
    assert.equal(ctx.p.discard.includes('passimian'),true);
    assert.equal(ctx.promotionOpened,true,'the normal promotion flow follows the Energy transfer');
    assert.ok(ctx.logs.some(line=>line.includes('オフロードパス')));
  }

  // CPU defender uses its attack-readiness heuristic and then promotes normally.
  {
    const source=pokemon('passimian',0,['Fighting','Fighting','Fire']);
    const weak=pokemon('benchA',90,[]);
    const prepared=pokemon('benchB',70,['Fighting','Fighting']);
    const attacking=pokemon('attacker',100);
    const ctx=battleContext(board(attacking,[]),board(source,[weak,prepared]));
    const result=ctx.resolveKnockoutBatch({
      attackingSide:'player',attackingInst:attacking,defendingInst:source,
      afterAttack:true,attackDamageApplied:true
    });
    assert.equal(result,true,'CPU promotion completes without a player modal');
    assert.deepEqual(source.energies,['Fire'],'the CPU transfers only Fighting Energy');
    assert.deepEqual(weak.energies,[],'the CPU does not select the first Bench slot blindly');
    assert.deepEqual(prepared.energies,['Fighting','Fighting','Fighting','Fighting']);
    assert.equal(ctx.p.points,2);
    assert.equal(ctx.pendingOffroadPassChoice,undefined);
    assert.equal(ctx.o.active,weak,'the CPU still promotes through the regular path');
  }

  // Checkup damage is not attack damage.
  {
    const source=pokemon('passimian',0,['Fighting']);
    const receiver=pokemon('benchA',70,[]);
    const ctx=battleContext(board(source,[receiver]),board(pokemon('attacker'),[]));
    ctx.resolveKnockoutBatch({afterCheckup:true,nextSide:'player'});
    assert.deepEqual(receiver.energies,[]);
    assert.equal(ctx.pendingOffroadPassChoice,undefined);
  }

  // An Active KO from a non-attack effect does not trigger.
  {
    const source=pokemon('passimian',0,['Fighting']);
    const receiver=pokemon('benchA',70,[]);
    const ctx=battleContext(board(source,[receiver]),board(pokemon('attacker'),[]));
    ctx.resolveKnockoutBatch({
      attackingSide:'opp',attackingInst:ctx.o.active,defendingInst:source,
      afterAttack:true,attackDamageApplied:false
    });
    assert.deepEqual(receiver.energies,[]);
    assert.equal(ctx.pendingOffroadPassChoice,undefined);
  }

  // A Passimian ex Knocked Out on the Bench does not use its Active-Spot Ability.
  {
    const attacker=pokemon('attacker');
    const active=pokemon('benchA');
    const source=pokemon('passimian',0,['Fighting']);
    const receiver=pokemon('benchB');
    const ctx=battleContext(board(attacker,[]),board(active,[source,receiver]));
    ctx.resolveKnockoutBatch({
      attackingSide:'player',attackingInst:attacker,defendingInst:source,
      afterAttack:true,attackDamageApplied:true
    });
    assert.deepEqual(receiver.energies,[]);
    assert.equal(ctx.pendingOffroadPassChoice,undefined);
  }

  console.log('All Passimian ex Off-Road Pass regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
