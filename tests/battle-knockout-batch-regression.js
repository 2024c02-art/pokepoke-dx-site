// Regression checks for batched knockouts, simultaneous points, and promotion order.
'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');

function method(name, signature){
  const start=html.indexOf(signature||('\n      '+name+'('));
  assert.ok(start>=0,'missing method: '+name);
  const end=html.indexOf('\n      },',start);
  assert.ok(end>start,'could not find method end: '+name);
  return html.slice(start,end+8);
}

const cardMap={
  attacker:{name:'Attacker',type:'Fire',pointValue:1},
  reactor:{name:'Reactive Pokémon',type:'Water',pointValue:1,ability:{genericEffect:{counterDamageOnKnockout:30}}},
  defender:{name:'Defender',type:'Grass',pointValue:1},
  playerBackup:{name:'Player Backup',type:'Fire',pointValue:1},
  cpuBackup:{name:'CPU Backup',type:'Water',pointValue:1},
  attackerWithPointGuard:{name:'Attacker with Point Guard',type:'Fire',pointValue:1,ability:{genericEffect:{preventOpponentPointsOnKnockoutIfHeads:true}}}
};
const batch=new Function('CARD_MAP','getCardDisplayName',
  'return ({'+method('resolveKnockoutBatch','\n      resolveKnockoutBatch({attackingSide=null')+'}).resolveKnockoutBatch;'
)(cardMap,card=>card?.name||'Pokémon');
const promote=new Function('CARD_MAP','getCardDisplayName',
  'return ({'+method('promote','\n      promote(side, bi) {')+'}).promote;'
)(cardMap,card=>card?.name||'Pokémon');
const checkKO=new Function('CARD_MAP','getCardDisplayName',
  'return ({'+method('checkKO','\n      checkKO(defSide, z, i, isBench = false) {')+'}).checkKO;'
)(cardMap,card=>card?.name||'Pokémon');

function inst(cardId,hp=100){return {cardId,hp,maxHp:100,under:[],energies:[]};}
function context(pActive,pBench,oActive,oBench){
  return {
    over:false,turn:4,mode:'cpu',isOnlineP2P:false,
    resolvingAttackSide:null,resolvingKnockoutBatch:true,
    pendingSelfKO:false,pendingPromotionNext:null,pendingCpuPromotionAfterPlayer:false,
    promotionModalOpen:false,actionLocked:false,pendingRemotePassTurn:false,
    p:{active:pActive,bench:pBench,discard:[],points:0,name:'Player'},
    o:{active:oActive,bench:oBench,discard:[],points:0,name:'CPU'},
    getPokemonAbility(inst){return inst?cardMap[inst.cardId]?.ability||null:null;},
    getPokemonAbilityEffect(inst){return inst?cardMap[inst.cardId]?.ability?.genericEffect||null:null;},
    log(){},render(){this.renderCount=(this.renderCount||0)+1;},
    showDmg(){},openPromotionSelector(){this.promotionOpened=true;},
    endMatch(winner,reason){this.over=true;this.winner=winner;this.reason=reason;},
    startTurn(side){this.startedSide=side;},
    syncToPeer(){this.synced=true;}
  };
}

// A KO-triggered counter must hit the original attacker, not a newly promoted Pokémon.
// Both Active Pokémon are removed together and both players receive their point.
let attacker=inst('attacker',20);
let reactor=inst('reactor',0);
const playerBackupAfterCounter=inst('playerBackup');
const cpuBackupAfterCounter=inst('cpuBackup');
let ctx=context(attacker,[playerBackupAfterCounter],reactor,[cpuBackupAfterCounter]);
batch.call(ctx,{attackingSide:'player',attackingInst:attacker,defendingInst:reactor,afterAttack:true});
assert.equal(attacker.hp,-10,'counterDamageOnKnockout must damage the original attacker');
assert.equal(ctx.p.active,null,'the counter should KO the original player Active');
assert.equal(ctx.o.active.cardId,'cpuBackup','the CPU should promote when its side is next');
assert.equal(ctx.p.points,1,'the defender KO awards its point');
assert.equal(ctx.o.points,1,'the reactive counter KO awards its point');
assert.ok(ctx.p.discard.includes('attacker'));
assert.ok(ctx.o.discard.includes('reactor'));
assert.deepEqual(ctx.o.lastKOByOpponentAttack,{turn:4,types:['Water']},
  'attack KO type must remain available to next-turn attack conditions');
assert.equal(ctx.pendingSelfKO,true);
assert.equal(ctx.promotionOpened,true);
assert.equal(ctx.over,false,
  'a side with a surviving Bench must not lose just because its Active was Knocked Out by retaliation');

// Finish the mandatory promotion after the counter-KO batch has completed.
// The CPU has already promoted; selecting the player's Bench must restore two
// valid Active Pokémon without scoring an elimination loss or dropping either card.
promote.call(ctx,'player',0);
assert.equal(ctx.p.active,playerBackupAfterCounter,
  'the player must be able to promote the surviving Bench after retaliation');
assert.equal(ctx.o.active,cpuBackupAfterCounter,
  'the opponent promotion must remain intact while the player chooses');
assert.equal(ctx.p.bench.length,0);
assert.equal(ctx.o.bench.length,0);
assert.equal(ctx.pendingSelfKO,false,
  'the player promotion must clear the mandatory-KO promotion pause');
assert.equal(ctx.over,false,
  'promotion with a surviving Pokémon on each side must leave the match running');

// When the next side is the human player, the CPU promotion waits until after
// the player makes their mandatory Active choice.
attacker=inst('attacker',20);
reactor=inst('reactor',0);
ctx=context(inst('reactor',0),[inst('playerBackup')],attacker,[inst('cpuBackup')]);
batch.call(ctx,{attackingSide:'opp',attackingInst:attacker,defendingInst:ctx.p.active,afterAttack:true});
assert.equal(ctx.pendingCpuPromotionAfterPlayer,true);
assert.equal(ctx.o.active,null,'the CPU must not promote before the next player chooses');
assert.equal(ctx.pendingPromotionNext.side,'player');
promote.call(ctx,'player',0);
assert.equal(ctx.p.active.cardId,'playerBackup');
assert.equal(ctx.o.active.cardId,'cpuBackup','CPU promotes after the human choice');
assert.equal(ctx.pendingCpuPromotionAfterPlayer,false);

// Pokémon Checkup also resolves both boards before checking either player's win condition.
ctx=context(inst('defender',0),[inst('playerBackup')],inst('attacker',0),[inst('cpuBackup')]);
batch.call(ctx,{nextSide:'player',afterCheckup:true});
assert.equal(ctx.pendingCpuPromotionAfterPlayer,true,'next player promotes first after Checkup');
assert.equal(ctx.o.active,null);
assert.equal(ctx.pendingPromotionNext.side,'player');

// Simultaneous third points with both sides still able to promote is a draw.
ctx=context(inst('defender',0),[inst('playerBackup')],inst('attacker',0),[inst('cpuBackup')]);
ctx.p.points=2;
ctx.o.points=2;
batch.call(ctx,{});
assert.equal(ctx.p.points,3);
assert.equal(ctx.o.points,3);
assert.equal(ctx.winner,'draw','both players reaching three points together must draw');

// If both players lose their last Pokémon simultaneously, neither side wins.
ctx=context(inst('defender',0),[],inst('attacker',0),[]);
batch.call(ctx,{});
assert.equal(ctx.winner,'draw','simultaneous field elimination must draw');

// The side that leaves the opponent with no Pokémon wins when only one side
// is eliminated and neither side has already reached three points.
ctx=context(inst('defender',0),[],inst('attacker',100),[]);
batch.call(ctx,{});
assert.equal(ctx.winner,'opp','the player with no Pokémon in play loses');

// Existing checkKO callers must not remove or score a Pokémon while the batch is open.
ctx=context(inst('defender',0),[],inst('attacker',100),[]);
assert.equal(checkKO.call(ctx,'player','active',0,false),true);
assert.equal(ctx.p.active.cardId,'defender');
assert.equal(ctx.p.discard.length,0);
assert.equal(ctx.o.points,0);


// A KO counter is Ability damage, but an unconditional "When Knocked Out"
// point-prevention Ability on the original attacker must still resolve in the
// same batch when that counter removes the attacker.
const originalRandom=Math.random;
try{
  Math.random=()=>0.1;
  const guardedAttacker=inst('attackerWithPointGuard',20);
  const counterDefender=inst('reactor',0);
  ctx=context(guardedAttacker,[inst('playerBackup')],counterDefender,[inst('cpuBackup')]);
  batch.call(ctx,{attackingSide:'player',attackingInst:guardedAttacker,defendingInst:counterDefender,afterAttack:true});
  assert.equal(ctx.p.points,1,'the original attack Knockout still awards its normal point');
  assert.equal(ctx.o.points,0,'the attacker Knocked Out by the counter must resolve its own point-prevention Ability');
  assert.equal(ctx.p.active,null,'the original attacker must be removed after the counter Knockout');
  assert.equal(ctx.p.discard.includes('attackerWithPointGuard'),true);
  assert.equal(ctx.o.active.cardId,'cpuBackup','the counter defender side must still promote normally');
}finally{
  Math.random=originalRandom;
}

console.log('All simultaneous knockout and promotion regression checks passed.');
