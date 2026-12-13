'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchIlimaKaiIonoTrainers}=require('../functions/ilima-kai-iono-trainers.mjs');
const {patchA4TrainerToolBattleEffects}=require('../functions/a4-trainer-tool-battle-effects.mjs');

const source=fs.readFileSync('index.html','utf8');
const withExistingTools=patchIlimaKaiIonoTrainers(source);
const html=patchA4TrainerToolBattleEffects(withExistingTools);
assert.notEqual(html,withExistingTools,'the A4 Tool runtime patch must apply');
assert.equal(patchA4TrainerToolBattleEffects(html),html,'the A4 Tool patch must be idempotent');
assert.match(html,/A4 Trainer Tool and Item battle effects patch v2/);
assert.match(html,/t_steel_apron/);
assert.match(html,/t_dark_pendant/);
const playabilitySource=fs.readFileSync('functions/card-verification-playability.mjs','utf8');
assert.match(playabilitySource,/'A4-153':'t_steel_apron'/,'A4-153 must resolve to Steel Apron gameplay');
assert.match(playabilitySource,/'A4-151':'t_elemental_switch'/,'A4-151 must resolve to Elemental Switch gameplay');
assert.match(playabilitySource,/'A4-152':'t_squirtle_watering_can'/,'A4-152 must resolve to Squirtle Watering Can gameplay');
assert.match(playabilitySource,/'A4-157':'t_kotone'/,'A4-157 must resolve to Kotone gameplay');
assert.match(playabilitySource,/'A4-197':'t_kotone'/,'A4-197 alternate print must resolve to Kotone gameplay');
assert.match(html,/effectId==='t_kotone'/,'execTrainer must route Kotone to the damaged-Active switch');

assert.match(playabilitySource,/'A4-154':'t_dark_pendant'/,'A4-154 must resolve to Dark Pendant gameplay');
assert.match(html,/typeof this\.resolveDarkPendant==='function'\)this\.resolveDarkPendant\(side,defendingInst\)/,
  'Dark Pendant must trigger only after actual attack damage to the defending Active');
assert.match(html,/damageToApply>0&&!opponentActiveProtected&&opp\.active===defendingInst/,
  'Dark Pendant must not trigger on zero or prevented damage');

const cards={
  metal:{id:'metal',name:'Metal Pokémon',category:'Pokemon',type:'Metal',hp:100,ability:{genericEffect:{}}},
  darkness:{id:'darkness',name:'Darkness Pokémon',category:'Pokemon',type:'Darkness',hp:100,ability:{genericEffect:{}}},
  water:{id:'water',name:'Water Pokémon',category:'Pokemon',type:'Water',hp:100,ability:{genericEffect:{}}},
  'A4-151':{id:'A4-151',name:'エレメンタルつけかえ',category:'Trainer',subType:'Item',playableEffectCardId:'t_elemental_switch'},
  'A4-152':{id:'A4-152',name:'ゼニガメじょうろ',category:'Trainer',subType:'Item',playableEffectCardId:'t_squirtle_watering_can'},
  'A4-157':{id:'A4-157',name:'コトネ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_kotone'},
  'A4-197':{id:'A4-197',name:'コトネ（別イラスト）',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_kotone'},
  'A4-153':{id:'A4-153',name:'鋼鉄のまえかけ',category:'Trainer',subType:'Tool',playableEffectCardId:'t_steel_apron'},
  'A4-154':{id:'A4-154',name:'ダークペンダント',category:'Trainer',subType:'Tool',playableEffectCardId:'t_dark_pendant'},
  supporter:{id:'supporter',name:'サポート',category:'Trainer',subType:'Supporter'}
};
const getName=card=>card?.name||'カード';
const quietSound={draw(){},energy(){}};

function extractMethod(html,startMarker,endMarker,name,parameters=[],dependencies=[]){
  const start=html.indexOf(startMarker);
  const end=html.indexOf(endMarker,start);
  assert.ok(start>=0&&end>start,'method '+name+' must exist');
  const method=html.slice(start,end).trim();
  const names=dependencies.map(item=>item[0]);
  const values=dependencies.map(item=>item[1]);
  return new Function(...names,'return ({'+method+'}).'+name+';')(...values);
}

const playPokemonTool=extractMethod(html,
  '      playPokemonTool(side,hIdx,z,i) {','\n      async execTrainer(','playPokemonTool',[],
  [['CARD_MAP',cards],['sound',quietSound],['getCardDisplayName',getName]]);
const metalInst={cardId:'metal',hp:60,maxHp:100,energies:[],tool:null,status:'Paralyzed',statusEffects:['Poisoned','Burned'],statusUntilTurn:4};
const steelBoard={hand:['A4-153'],active:metalInst,bench:[],discard:[]};
const steelBattle={p:steelBoard,o:{},over:false,actionLocked:false,phase:'play',currentSide:'player',
  clearSpecialConditions(inst){inst.status=null;inst.statusEffects=[];inst.statusUntilTurn=0;},
  render(){},log(){}};
assert.equal(playPokemonTool.call(steelBattle,'player',0,'active',0),true,
  'Steel Apron should attach to a Metal Pokémon');
assert.equal(metalInst.tool,'A4-153');
assert.equal(metalInst.status,null,'Steel Apron must clear the Active special condition');
assert.deepEqual(metalInst.statusEffects,[],'Steel Apron must clear Poison and Burn too');
assert.equal(metalInst.statusUntilTurn,0);
assert.deepEqual(steelBoard.hand,[]);

const wrongSteel={hand:['A4-153'],active:{cardId:'water',hp:100,maxHp:100,energies:[],tool:null},bench:[],discard:[]};
assert.equal(playPokemonTool.call({...steelBattle,p:wrongSteel},'player',0,'active',0),false,
  'Steel Apron must not attach to a non-Metal Pokémon');
assert.deepEqual(wrongSteel.hand,['A4-153'],'an invalid target must not consume the Tool');

const validPendant={hand:['A4-154'],active:{cardId:'darkness',hp:100,maxHp:100,energies:[],tool:null},bench:[],discard:[]};
assert.equal(playPokemonTool.call({...steelBattle,p:validPendant},'player',0,'active',0),true,
  'Dark Pendant should attach to a Darkness Pokémon');
const wrongPendant={hand:['A4-154'],active:{cardId:'metal',hp:100,maxHp:100,energies:[],tool:null},bench:[],discard:[]};
assert.equal(playPokemonTool.call({...steelBattle,p:wrongPendant},'player',0,'active',0),false,
  'Dark Pendant must not attach to a non-Darkness Pokémon');

const normalizeRemotePokemon=extractMethod(html,
  '      normalizeRemotePokemon(inst) {','\n      normalizeRemoteBoard(','normalizeRemotePokemon',[],
  [['CARD_MAP',cards],['ENERGY_TYPES',['Grass','Fire','Water','Lightning','Psychic','Fighting','Darkness','Metal','Colorless']]]);
const remoteBase={cardId:'metal',hp:80,maxHp:100,energies:[],turnPlayed:1,under:[],status:null,statusEffects:[]};
assert.ok(normalizeRemotePokemon({...remoteBase,tool:'A4-153'}),
  'remote validation must accept Steel Apron on a Metal Pokémon');
assert.equal(normalizeRemotePokemon({...remoteBase,tool:'A4-154'}),null,
  'remote validation must reject Dark Pendant on a non-Darkness Pokémon');
assert.equal(normalizeRemotePokemon({...remoteBase,cardId:'water',tool:'A4-153'}),null,
  'remote validation must reject Steel Apron on Water');
assert.ok(normalizeRemotePokemon({...remoteBase,cardId:'darkness',tool:'A4-154'}),
  'remote validation must accept Dark Pendant on a Darkness Pokémon');

const damageAfterDefenses=extractMethod(html,
  '      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {',
  '\n      preventFirstAttackDamage(','attackDamageAfterDefenses',[],
  [['CARD_MAP',cards]]);
const damageContext={turn:3,p:{active:null,bench:[]},o:{active:null,bench:[]},isAttackProtected:()=>false};
assert.equal(damageAfterDefenses.call(damageContext,{cardId:'metal',tool:'A4-153'},50,'Fire',false),40,
  'Steel Apron must reduce incoming attack damage by 10');
assert.equal(damageAfterDefenses.call(damageContext,{cardId:'metal',tool:null},50,'Fire',false),50,
  'Metal Pokémon without Steel Apron must take full damage');
assert.equal(damageAfterDefenses.call(damageContext,{cardId:'water',tool:'A4-153'},50,'Fire',false),50,
  'Steel Apron must not reduce damage for a wrong-type Pokémon');

const applySpecialCondition=extractMethod(html,
  '      applySpecialCondition(inst, condition) {','\n      clearSpecialConditions(','applySpecialCondition',[],
  [['CARD_MAP',cards],['getCardDisplayName',getName]]);
const protectedInst={cardId:'metal',tool:'A4-153',energies:[],status:null,statusEffects:[]};
const statusContext={p:{active:protectedInst,bench:[]},o:{active:null,bench:[]},turn:4,log(){}};
assert.equal(applySpecialCondition.call(statusContext,protectedInst,'Poisoned'),false,
  'Steel Apron must block Poison');
assert.equal(applySpecialCondition.call(statusContext,protectedInst,'Paralyzed'),false,
  'Steel Apron must block Paralysis');
assert.deepEqual(protectedInst.statusEffects,[]);

const resolveDarkPendant=extractMethod(html,
  '      resolveDarkPendant(attackingSide, defendingInst) {','\n      resolveIlima(','resolveDarkPendant',[],
  [['CARD_MAP',cards],['getCardDisplayName',getName]]);
const attacker={hand:['supporter','water'],deck:['metal'],active:{cardId:'water',hp:100,maxHp:100,energies:[],tool:null},bench:[]};
const defender={cardId:'darkness',tool:'A4-154'};
const logs=[];
const pendantContext={p:attacker,o:{active:defender,bench:[]},
  over:false,shuffle(values){return [...values].reverse();},log(message){logs.push(message);}};
const oldRandom=Math.random;
Math.random=()=>0;
try{
  assert.equal(resolveDarkPendant.call(pendantContext,'player',defender),true,
    'Dark Pendant should resolve after actual attack damage');
}finally{Math.random=oldRandom;}
assert.deepEqual(attacker.hand,['water'],'one random attacking-side card should leave the hand');
assert.deepEqual(attacker.deck,['supporter','metal'],
  'the revealed card must be shuffled back into the attacking-side deck');
assert.ok(logs.some(message=>message.includes('サポート')&&message.includes('山札にもどした')),
  'the returned card should be revealed in the battle log');
assert.equal(resolveDarkPendant.call(pendantContext,'player',defender),true,
  'a later attack should trigger Dark Pendant again while the opponent still has a card');
assert.deepEqual(attacker.hand,[],'the second trigger should remove the last remaining card');
assert.equal(resolveDarkPendant.call(pendantContext,'player',defender),false,
  'Dark Pendant does nothing when the attacking player has no cards in hand');


assert.match(html,/effectId==='t_elemental_switch'/,'execTrainer must route A4-151 to the Elemental Switch choice');
assert.match(html,/effectId==='t_squirtle_watering_can'/,'execTrainer must route A4-152 to Watering Can resolution');

const resolveElementalSwitch=extractMethod(html,
  '      resolveElementalSwitch(side, trainerId, benchIndex, energyIndex) {','\n      resolveSquirtleWateringCan(','resolveElementalSwitch',[],
  [['CARD_MAP',cards],['TYPE_META',{Fire:{code:'炎'},Water:{code:'水'},Lightning:{code:'雷'}}],['sound',quietSound],['getCardDisplayName',getName]]);
const switchBoard={hand:['A4-151'],discard:[],active:{cardId:'metal',energies:['Metal']},bench:[
  {cardId:'water',energies:['Water','Colorless']},{cardId:'darkness',energies:['Fire','Lightning']}]};
const switchLogs=[];
const switchBattle={p:switchBoard,o:{},over:false,phase:'play',currentSide:'player',isOnlineP2P:false,
  log(message){switchLogs.push(message);},render(){this.rendered=true;}};
assert.equal(resolveElementalSwitch.call(switchBattle,'player','A4-151',0,0),true,
  'Elemental Switch should move a selected Water Energy from the Bench');
assert.deepEqual(switchBoard.active.energies,['Metal','Water']);
assert.deepEqual(switchBoard.bench[0].energies,['Colorless']);
assert.deepEqual(switchBoard.hand,[]);
assert.deepEqual(switchBoard.discard,['A4-151']);
assert.ok(switchLogs.some(message=>message.includes('水エネルギー')));

const invalidSwitchBoard={hand:['A4-151'],discard:[],active:{cardId:'metal',energies:[]},bench:[
  {cardId:'water',energies:['Colorless','Metal']}]};
assert.equal(resolveElementalSwitch.call({...switchBattle,p:invalidSwitchBoard},'player','A4-151',0,0),false,
  'Elemental Switch must reject Energy types outside Fire, Water, and Lightning');
assert.deepEqual(invalidSwitchBoard.hand,['A4-151'],'an invalid transfer must not consume Elemental Switch');

const resolveSquirtleWateringCan=extractMethod(html,
  '      resolveSquirtleWateringCan(side, trainerId) {','\n      resolveDarkPendant(','resolveSquirtleWateringCan',[],
  [['CARD_MAP',cards],['TYPE_META',{Fire:{code:'炎'}}],['sound',quietSound],['getCardDisplayName',getName]]);
const wateringPlayer={hand:['A4-152'],discard:[],active:{cardId:'metal',energies:['Fire','Water']}};
const wateringOpponent={hand:[],discard:[],active:{cardId:'water',energies:['Water','Fire','Lightning']}};
const wateringSync=[];
const wateringBattle={p:wateringPlayer,o:wateringOpponent,over:false,phase:'play',currentSide:'player',isOnlineP2P:true,
  log(message){(this.logs||(this.logs=[])).push(message);},render(){},syncToPeer(pass){wateringSync.push(pass);}};
assert.equal(resolveSquirtleWateringCan.call(wateringBattle,'player','A4-152'),true,
  'Squirtle Watering Can should discard one Fire Energy from the opponent Active');
assert.deepEqual(wateringOpponent.active.energies,['Water','Lightning'],
  'Squirtle Watering Can must preserve Water and Lightning Energy');
assert.deepEqual(wateringPlayer.discard,['A4-152']);
assert.deepEqual(wateringSync,[false],'the P2P board change must be synchronized without passing the turn');

const noFirePlayer={hand:['A4-152'],discard:[],active:{cardId:'metal',energies:[]}};
const noFireOpponent={hand:[],discard:[],active:{cardId:'water',energies:['Water','Lightning']}};
assert.equal(resolveSquirtleWateringCan.call({...wateringBattle,p:noFirePlayer,o:noFireOpponent,isOnlineP2P:false},
  'player','A4-152'),false,'Watering Can must not resolve when the opponent Active has no Fire Energy');
assert.deepEqual(noFirePlayer.hand,['A4-152'],'the unusable Item must remain in hand');
assert.deepEqual(noFireOpponent.active.energies,['Water','Lightning']);


const resolveKotone=extractMethod(html,
  '      resolveKotone(side, trainerId, benchIndex) {','\n      resolveElementalSwitch(','resolveKotone',[],
  [['CARD_MAP',cards],['sound',quietSound],['getCardDisplayName',getName]]);
for(const trainerId of ['A4-157','A4-197']){
  const oldActive={cardId:'metal',hp:40,maxHp:100,status:'Paralyzed',statusEffects:['Poisoned'],statusUntilTurn:8,energies:['Metal']};
  const replacement={cardId:'water',hp:90,maxHp:100,energies:['Water']};
  const kotoneBoard={hand:[trainerId],discard:[],active:oldActive,bench:[replacement],supporterUsed:false};
  const syncCalls=[];
  const kotoneContext={p:kotoneBoard,o:{},over:false,phase:'play',currentSide:'player',turn:6,isOnlineP2P:true,
    clearSpecialConditions(inst){inst.status=null;inst.statusEffects=[];inst.statusUntilTurn=0;},
    log(message){(this.logs||(this.logs=[])).push(message);},render(){},syncToPeer(pass){syncCalls.push(pass);}};
  assert.equal(resolveKotone.call(kotoneContext,'player',trainerId,0),true,
    trainerId+' should switch a damaged Active Pokémon with the selected Bench Pokémon');
  assert.equal(kotoneBoard.active,replacement);
  assert.equal(kotoneBoard.bench[0],oldActive);
  assert.equal(oldActive.status,null,'switching the old Active out must clear its main Special Condition');
  assert.deepEqual(oldActive.statusEffects,[],'switching the old Active out must clear stacked conditions');
  assert.equal(kotoneBoard.active.movedToActiveTurn,6);
  assert.deepEqual(kotoneBoard.hand,[]);
  assert.deepEqual(kotoneBoard.discard,[trainerId]);
  assert.equal(kotoneBoard.supporterUsed,true);
  assert.deepEqual(syncCalls,[false],'Kotone must synchronize the own-board switch online without ending the turn');
}

const undamagedActive={cardId:'metal',hp:100,maxHp:100,energies:[]};
const invalidKotoneBoard={hand:['A4-157'],discard:[],active:undamagedActive,bench:[{cardId:'water',hp:90,maxHp:100,energies:[]}],supporterUsed:false};
const invalidKotone=resolveKotone.call({p:invalidKotoneBoard,o:{},over:false,phase:'play',currentSide:'player'},'player','A4-157',0);
assert.equal(invalidKotone,false,'Kotone must require the Active Pokémon to have taken damage');
assert.deepEqual(invalidKotoneBoard.hand,['A4-157'],'an invalid Kotone use must not consume the Supporter');

console.log('A4 A151/A152/A153/A154/A157/A197 Trainer gameplay regressions passed.');
