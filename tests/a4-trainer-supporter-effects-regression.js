'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {HTML_RUNTIME_PATCHES}=require('../scripts/pages-runtime-patches.mjs');
const {patchA4TrainerSupporterEffects}=require('../functions/a4-trainer-supporter-effects.mjs');

const source=fs.readFileSync('index.html','utf8');
let html=source;
for(const [name,patch] of HTML_RUNTIME_PATCHES){
  html=patch(html);
}
assert.match(html,/A4 Trainer Supporter gameplay patch v1/);
assert.equal(patchA4TrainerSupporterEffects(html),html,'the Supporter effects patch must be idempotent');

const playability=fs.readFileSync('functions/card-verification-playability.mjs','utf8');
const printEffects={
  'A4-151':'t_elemental_switch',
  'A4-152':'t_squirtle_watering_can',
  'A4-153':'t_steel_apron',
  'A4-154':'t_dark_pendant',
  'A4-155':'t_rescue_scarf',
  'A4-156':'t_itsuki',
  'A4-157':'t_kotone',
  'A4-158':'t_silver',
  'A4-159':'t_fisherman',
  'A4-160':'t_mikan',
  'A4-161':'t_mountain_man',
  'A4-196':'t_itsuki',
  'A4-197':'t_kotone',
  'A4-198':'t_silver',
  'A4-199':'t_fisherman',
  'A4-200':'t_mikan',
  'A4-201':'t_mountain_man'
};
for(const [id,effect] of Object.entries(printEffects)){
  assert.ok(playability.includes("'" + id + "':'" + effect + "'"),id+' must map to its production battle effect');
}
assert.equal(Object.keys(printEffects).length,17);
for(const effect of ['t_itsuki','t_fisherman','t_mountain_man','t_silver']){
  assert.ok(html.includes("effectId==='" + effect + "'"),effect+' must be routed from execTrainer');
}
assert.match(html,/effectId==='t_mikan'/,'Mikan must use its pre-existing effect resolver');
assert.match(html,/t_rescue_scarf/,'Rescue Scarf must be processed in Knock Out resolution');

function extractMethod(source,startMarker,endMarker,name,dependencies=[]){
  const start=source.indexOf(startMarker);
  const end=source.indexOf(endMarker,start);
  assert.ok(start>=0&&end>start,name+' method must exist in the patched runtime');
  const method=source.slice(start,end).trim();
  const names=dependencies.map(item=>item[0]);
  const values=dependencies.map(item=>item[1]);
  return new Function(...names,'return ({'+method+'}).'+name+';')(...values);
}

const cards={
  'A4-151':{id:'A4-151',name:'エレメンタルつけかえ',category:'Trainer',subType:'Item',playableEffectCardId:'t_elemental_switch'},
  'A4-152':{id:'A4-152',name:'ゼニガメじょうろ',category:'Trainer',subType:'Item',playableEffectCardId:'t_squirtle_watering_can'},
  'A4-153':{id:'A4-153',name:'鋼鉄のまえかけ',category:'Trainer',subType:'Tool',playableEffectCardId:'t_steel_apron'},
  'A4-154':{id:'A4-154',name:'ダークペンダント',category:'Trainer',subType:'Tool',playableEffectCardId:'t_dark_pendant'},
  'A4-155':{id:'A4-155',name:'レスキュースカーフ',category:'Trainer',subType:'Tool',playableEffectCardId:'t_rescue_scarf'},
  'A4-156':{id:'A4-156',name:'イツキ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_itsuki'},
  'A4-157':{id:'A4-157',name:'コトネ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_kotone'},
  'A4-158':{id:'A4-158',name:'シルバー',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_silver'},
  'A4-159':{id:'A4-159',name:'釣り人',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_fisherman'},
  'A4-160':{id:'A4-160',name:'ミカン',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_mikan'},
  'A4-161':{id:'A4-161',name:'やまおとこ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_mountain_man'},
  'A4-196':{id:'A4-196',name:'イツキ（別イラスト）',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_itsuki'},
  'A4-197':{id:'A4-197',name:'コトネ（別イラスト）',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_kotone'},
  'A4-198':{id:'A4-198',name:'シルバー（別イラスト）',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_silver'},
  'A4-199':{id:'A4-199',name:'釣り人（別イラスト）',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_fisherman'},
  'A4-200':{id:'A4-200',name:'ミカン（別イラスト）',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_mikan'},
  'A4-201':{id:'A4-201',name:'やまおとこ（別イラスト）',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_mountain_man'},
  waterA:{id:'waterA',name:'水ポケモンA',category:'Pokemon',type:'Water',hp:70,pointValue:1},
  waterB:{id:'waterB',name:'水ポケモンB',category:'Pokemon',type:'Water',hp:80,pointValue:1},
  fire:{id:'fire',name:'炎ポケモン',category:'Pokemon',type:'Fire',hp:70,pointValue:1},
  fighterA:{id:'fighterA',name:'闘ポケモンA',category:'Pokemon',type:'Fighting',hp:80,pointValue:1},
  fighterB:{id:'fighterB',name:'闘ポケモンB',category:'Pokemon',type:'Fighting',hp:90,pointValue:1},
  rescueMon:{id:'rescueMon',name:'回収されるポケモン',category:'Pokemon',type:'Fire',hp:80,pointValue:1},
  replacement:{id:'replacement',name:'交代先',category:'Pokemon',type:'Water',hp:90,pointValue:1},
  steelix:{id:'steelix',name:'ハガネール',category:'Pokemon',type:'Metal',hp:160,pointValue:1},
  skarmory:{id:'skarmory',name:'エアームドex',category:'Pokemon',type:'Metal',hp:140,pointValue:2},
  supporterA:{id:'supporterA',name:'サポートA',category:'Trainer',subType:'Supporter'},
  itemA:{id:'itemA',name:'グッズA',category:'Trainer',subType:'Item'}
};
const displayName=card=>card?.name||'カード';
const sound={draw(){},energy(){}};
const ui={
  lastModal:null,
  toast(){},
  closeSelectModal(){},
  renderMiniCard(id){return '<span data-test-card="'+id+'">'+id+'</span>';},
  openSelectModal(title,body,required){this.lastModal={title,body,required};}
};
const onlineLobby={conn:{open:true,sent:[],send(message){this.sent.push(message);}}};

// Itsuki is a one-time, side-specific coin override; later flips return to normal.
const flipCoin=extractMethod(html,'      flipCoin(side) {','\n      async resolveFisherman(','flipCoin',[['CARD_MAP',cards]]);
const coinBoard={nextCoinFlipGuaranteedHeads:true};
const oldRandom=Math.random;
try{
  Math.random=()=>0.99;
  const coinContext={p:coinBoard,o:{}};
  assert.equal(flipCoin.call(coinContext,'player'),true,'Itsuki must force the next qualifying coin to heads');
  assert.equal(coinBoard.nextCoinFlipGuaranteedHeads,false,'Itsuki must be consumed by one coin only');
  assert.equal(flipCoin.call(coinContext,'player'),false,'the following coin must use the random result');
}finally{Math.random=oldRandom;}
assert.match(html,/nextCoinFlipGuaranteedHeads:this\.p\.nextCoinFlipGuaranteedHeads===true/,
  'the Itsuki guarantee must be serialized in online board state');
assert.match(html,/this\.p\.nextCoinFlipGuaranteedHeads = clean\.nextCoinFlipGuaranteedHeads/,
  'the Itsuki guarantee must be restored from the remote board snapshot');

// Fisherman: exactly three flips; a pre-existing Itsuki guarantee applies to the first.
const resolveFisherman=extractMethod(html,'      async resolveFisherman(side, trainerId) {','\n      resolveMountainMan(','resolveFisherman',[
  ['CARD_MAP',cards],['sound',sound],['ui',ui]
]);
const fisherBoard={hand:['A4-159'],discard:['waterA','waterB','fire'],deck:[],active:null,bench:[],supporterUsed:false,nextCoinFlipGuaranteedHeads:true};
let tossResults=null;
const fisherContext={
  p:fisherBoard,o:{},over:false,phase:'play',currentSide:'player',sessionId:11,isOnlineP2P:false,
  canUseSupporter:()=>true,flipCoin:flipCoin,
  playCoinTossSequence:async(title,subtitle,results)=>{tossResults={title,subtitle,results:[...results]};},
  actionLocked:false,render(){},log(){},syncToPeer(){},shuffle:items=>[...items]
};
try{
  Math.random=()=>0.99;
  assert.equal(await resolveFisherman.call(fisherContext,'player','A4-159'),true);
}finally{Math.random=oldRandom;}
assert.deepEqual(tossResults.results,[true,false,false],'Fisherman must flip three coins and use the Itsuki heads on the first');
assert.equal(fisherBoard.hand.length,1,'one heads must recover one Water Pokémon from the discard');
assert.equal(cards[fisherBoard.hand[0]]?.type,'Water','Fisherman must recover only a Water Pokémon');
assert.equal(fisherBoard.discard.length,3,'the Supporter and unrecovered cards must remain in discard');
assert.equal(fisherBoard.supporterUsed,true);
assert.equal(fisherContext.actionLocked,false);

// Mountain Man: two Fighting Pokémon inspect two cards, with the selected order becoming the deck top.
const resolveMountainMan=extractMethod(html,'      resolveMountainMan(side, trainerId) {','\n      openMountainManOrderPicker(','resolveMountainMan',[
  ['CARD_MAP',cards],['ui',ui]
]);
const openMountain=extractMethod(html,'      openMountainManOrderPicker() {','\n      chooseMountainManTop(','openMountainManOrderPicker',[['ui',ui]]);
const chooseMountain=extractMethod(html,'      chooseMountainManTop(index) {','\n      resolveSilver(','chooseMountainManTop');
const mountainBoard={hand:['A4-161'],discard:[],active:{cardId:'fighterA'},bench:[{cardId:'fighterB'}],deck:['topA','topB','bottom'],supporterUsed:false};
const mountainContext={
  p:mountainBoard,o:{},over:false,phase:'play',currentSide:'player',sessionId:12,isOnlineP2P:false,
  canUseSupporter:()=>true,actionLocked:false,render(){},log(){},
  openMountainManOrderPicker(){return openMountain.call(this);}
};
assert.equal(resolveMountainMan.call(mountainContext,'player','A4-161'),true);
assert.equal(mountainContext.actionLocked,true,'the player must complete the ordering choice');
assert.deepEqual(mountainContext.pendingMountainManOrder.top,['topA','topB']);
assert.equal(chooseMountain.call(mountainContext,1),true,'the second card can be chosen first');
assert.equal(chooseMountain.call(mountainContext,0),true,'the final card completes the order');
assert.deepEqual(mountainBoard.deck,['topB','topA','bottom'],'Mountain Man must apply the chosen top-card order');
assert.equal(mountainContext.pendingMountainManOrder,null);
assert.equal(mountainContext.actionLocked,false);
assert.equal(mountainBoard.supporterUsed,true);

// Silver vs CPU: reveal the whole hand but allow only a Supporter to be returned to the deck.
const resolveSilver=extractMethod(html,'      resolveSilver(side, trainerId) {','\n      openSilverLocalChoice(','resolveSilver',[
  ['CARD_MAP',cards],['sound',sound],['ui',ui],['onlineLobby',onlineLobby],['getCardDisplayName',displayName]
]);
const openSilverLocal=extractMethod(html,'      openSilverLocalChoice() {','\n      chooseSilverReturnLocal(','openSilverLocalChoice',[['CARD_MAP',cards],['ui',ui]]);
const chooseSilverLocal=extractMethod(html,'      chooseSilverReturnLocal(index) {','\n      openSilverRemoteChoice(','chooseSilverReturnLocal',[
  ['CARD_MAP',cards],['getCardDisplayName',displayName]
]);
const silverOpponent={hand:['itemA','supporterA'],deck:['cpuDeck'],discard:[]};
const silverBoard={hand:['A4-158'],deck:[],discard:[],supporterUsed:false};
const silverContext={
  p:silverBoard,o:silverOpponent,over:false,phase:'play',currentSide:'player',isOnlineP2P:false,
  canUseSupporter:()=>true,shuffle:items=>[...items].reverse(),render(){},log(){},
  openSilverLocalChoice(){return openSilverLocal.call(this);}
};
assert.equal(resolveSilver.call(silverContext,'player','A4-158'),true);
assert.ok(ui.lastModal.body.includes('supporterA'),'Silver must reveal the opponent hand');
assert.ok(ui.lastModal.body.includes('itemA'),'Silver must reveal non-Supporter cards too');
assert.equal(chooseSilverLocal.call(silverContext,1),true);
assert.deepEqual(silverOpponent.hand,['itemA'],'only the selected Supporter should leave the opponent hand');
assert.deepEqual(silverOpponent.deck,['supporterA','cpuDeck'],'the selected Supporter must be shuffled into the opponent deck');
assert.equal(silverContext.actionLocked,false);

// Silver P2P: only the exposed card identities are returned, and the receiver validates the selected slot.
const receiveRemoteEffect=extractMethod(html,'      receiveRemoteEffect(msg) {','\n      receiveRemoteState(','receiveRemoteEffect',[
  ['CARD_MAP',cards],['onlineLobby',onlineLobby],['ui',ui],['getCardDisplayName',displayName]
]);
const remoteBoard={hand:['supporterA','itemA'],deck:['remoteDeck'],discard:[],active:null,bench:[],points:0};
const remoteReceiver={
  isOnlineP2P:true,over:false,p:remoteBoard,localBoardRevision:4,
  shuffle:items=>[...items].reverse(),render(){},log(){},sendBoardAck(extra){this.ack=extra;}
};
onlineLobby.conn.sent.length=0;
receiveRemoteEffect.call(remoteReceiver,{effect:'silver_request',requestId:'silver-test-1'});
assert.deepEqual(onlineLobby.conn.sent[0],{
  type:'REMOTE_EFFECT',effect:'silver_hand',requestId:'silver-test-1',cards:['supporterA','itemA']
},'Silver must reveal the actual remote hand only after the effect requests it');

receiveRemoteEffect.call(remoteReceiver,{
  effect:'silver_return_request',requestId:'silver-test-1',index:0,cardId:'supporterA'
});
assert.deepEqual(remoteBoard.hand,['itemA'],'the receiver must remove only the verified Supporter slot');
assert.deepEqual(remoteBoard.deck,['supporterA','remoteDeck'],'the receiver must return it to its own shuffled deck');
assert.deepEqual(remoteReceiver.ack,{effectDone:'silver'});
assert.equal(remoteReceiver.localBoardRevision,5);
assert.equal(onlineLobby.conn.sent[1].effect,'silver_returned');
assert.equal(onlineLobby.conn.sent[1].success,true);

const invalidRemoteBoard={hand:['itemA'],deck:[],discard:[]};
const invalidReceiver={...remoteReceiver,p:invalidRemoteBoard,localBoardRevision:0};
receiveRemoteEffect.call(invalidReceiver,{
  effect:'silver_return_request',requestId:'silver-test-2',index:0,cardId:'itemA'
});
assert.deepEqual(invalidRemoteBoard.hand,['itemA'],'Silver must not remove a non-Supporter');
assert.deepEqual(invalidRemoteBoard.deck,[]);

// Rescue Scarf returns the Pokémon itself, while its Evolution stack and Tool go to discard.
const checkKO=extractMethod(html,'      checkKO(defSide, z, i, isBench = false) {','\n      promote(','checkKO',[
  ['CARD_MAP',cards],['getCardDisplayName',displayName]
]);
function makeKOContext(attackSide){
  const inst={cardId:'rescueMon',hp:0,maxHp:80,tool:'A4-155',under:['evolution'],energies:['Fire']};
  const own={hand:[],deck:[],discard:[],active:inst,bench:[{cardId:'replacement',hp:90,maxHp:90}],points:0,lastKOByOpponentAttack:{turn:-1,types:[]}};
  const opponent={hand:[],deck:[],discard:[],active:{cardId:'fighterA',hp:80,maxHp:80},bench:[],points:0,name:'相手'};
  const context={
    over:false,p:own,o:opponent,resolvingKnockoutBatch:false,resolvingAttackSide:attackSide,turn:4,
    currentSide:'player',isOnlineP2P:false,pendingSelfKO:false,pendingPromotionNext:null,
    log(){},render(){},openPromotionSelector(){},endMatch(){this.over=true;}
  };
  return {context,own,inst};
}
const attackKO=makeKOContext('opp');
assert.equal(checkKO.call(attackKO.context,'player','active',0),true);
assert.deepEqual(attackKO.own.hand,['rescueMon'],'Rescue Scarf must return the Knocked Out Pokémon to hand');
assert.deepEqual(attackKO.own.discard,['evolution','A4-155'],'the Evolution stack and Rescue Scarf itself must be discarded');
assert.equal(attackKO.own.active,null);
assert.equal(attackKO.context.o.points,1,'Rescue Scarf must not cancel the Knock Out point');

const nonAttackKO=makeKOContext(null);
checkKO.call(nonAttackKO.context,'player','active',0);
assert.deepEqual(nonAttackKO.own.hand,[],'Rescue Scarf must not activate for a non-attack Knock Out');
assert.deepEqual(nonAttackKO.own.discard,['evolution','rescueMon','A4-155']);

// Mikan's base and alternate prints both protect every Steelix / Skarmory ex in play.
const getMikanTargets=extractMethod(html,'      getMikanProtectedTargets(side) {','\n      resolveMikan(','getMikanProtectedTargets',[
  ['CARD_MAP',cards],['getCardDisplayName',displayName]
]);
const resolveMikan=extractMethod(html,'      resolveMikan(side, trainerId) {','\n      resolveKotone(','resolveMikan',[
  ['CARD_MAP',cards],['sound',sound]
]);
for(const trainerId of ['A4-160','A4-200']){
  const board={hand:[trainerId],discard:[],active:{cardId:'steelix'},bench:[{cardId:'skarmory'}],supporterUsed:false};
  const context={
    p:board,o:{},over:false,phase:'play',currentSide:'player',turn:7,isOnlineP2P:false,
    canUseSupporter:()=>true,getMikanProtectedTargets(side){return getMikanTargets.call(this,side);},
    log(){},render(){}
  };
  assert.equal(resolveMikan.call(context,'player',trainerId),true,trainerId+' must resolve');
  assert.equal(board.active.attackDamageReduction,50);
  assert.equal(board.bench[0].attackDamageReduction,50);
  assert.equal(board.active.attackDamageReductionUntilTurn,8);
  assert.equal(board.bench[0].attackDamageReductionUntilTurn,8);
  assert.equal(board.supporterUsed,true);
}

console.log('A4 Trainer Supporter / Rescue Scarf regressions passed across 17 exact print IDs.');
