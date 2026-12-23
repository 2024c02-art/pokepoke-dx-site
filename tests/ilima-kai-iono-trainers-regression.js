'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');
const {patchIlimaKaiIonoTrainers}=require('../functions/ilima-kai-iono-trainers.mjs');
const {patchCardVerificationPlayability}=require('../functions/card-verification-playability.mjs');
const source=fs.readFileSync('index.html','utf8');
const html=patchIlimaKaiIonoTrainers(source);
assert.notEqual(html,source,'the Ilima/Kai/Iono/Tool patch must apply');
assert.equal(patchIlimaKaiIonoTrainers(html),html,'the patch must be idempotent');
const playabilityHtml=patchCardVerificationPlayability(source);
for(const printId of ['A4b-340','A4b-341']){
  assert.ok(playabilityHtml.includes("'" + printId + "':'t_iono'"),
    printId+' must map to the production Iono effect handler');
}
for(const printId of ['A4b-344','A4b-345']){
  assert.ok(playabilityHtml.includes("'" + printId + "':'t_a4_mars'"),
    printId+' must map to the production Mars effect handler');
}
assert.match(html,/effectId==='t_ilima'/,'Ilima must have its own resolution path');
for(const printId of ['A4b-330','A4b-331']){
  assert.ok(playabilityHtml.includes("'" + printId + "':'t_kai'"),
    printId+' must map to the production Kai effect handler');
}
assert.match(html,/effectId === 't_kai'/,'Kai must have its own resolution path');
assert.match(html,/effectId==='t_iono'/,'Iono must have its own resolution path');
assert.match(html,/effectId==='t_a4_mars'/,'Mars must have its own resolution path');
assert.match(html,/msg.effect === 'mars'/,'Mars must resolve the remote player on their own client');
assert.match(html,/inst\.energies\.includes\('Water'\)/,'Kai must target Pokémon with attached Water Energy, regardless of Pokémon type');
assert.match(html,/opponentCount=opp\.hand\.length/,'Iono must count the opponent hand before shuffling');
assert.match(html,/playableEffectCardId==='t_giant_cape'\?20:0/,'Giant Cape must supply exactly 20 additional HP');
assert.match(html,/maxHp !== Number\(card\.hp\) \+ toolHpBonus/,'online validation must allow only the attached Giant Cape HP bonus');

const cards={
  ilima:{id:'ilima',name:'イリマ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_ilima'},
  kai:{id:'kai',name:'カイ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_kai'},
  iono:{id:'iono',name:'ナンジャモ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_iono'},
  'A4b-340':{id:'A4b-340',name:'ナンジャモ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_iono'},
  'A4b-341':{id:'A4b-341',name:'ナンジャモ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_iono'},
  'A4b-344':{id:'A4b-344',name:'マーズ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_mars'},
  'A4b-345':{id:'A4b-345',name:'マーズ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_a4_mars'},
  'A4b-330':{id:'A4b-330',name:'カイ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_kai'},
  'A4b-331':{id:'A4b-331',name:'カイ',category:'Trainer',subType:'Supporter',playableEffectCardId:'t_kai'},
  'A4b-320':{id:'A4b-320',name:'大きなマント',category:'Trainer',subType:'Tool',playableEffectCardId:'t_giant_cape'},
  'A4b-321':{id:'A4b-321',name:'大きなマント',category:'Trainer',subType:'Tool',playableEffectCardId:'t_giant_cape'},
  cape:{id:'cape',name:'大きなマント',category:'Trainer',subType:'Tool',playableEffectCardId:'t_giant_cape'},
  snorlax:{id:'snorlax',name:'カビゴン',category:'Pokemon',type:'Colorless',hp:150},
  dragonite:{id:'dragonite',name:'カイリュー',category:'Pokemon',type:'Dragon',hp:160},
  dratini:{id:'dratini',name:'ミニリュウ',category:'Pokemon',type:'Dragon',hp:70}
};
const getName=card=>card?.name||'カード';
const quietSound={draw(){},energy(){}};
const ui={toast(){},openSelectModal(){}};
const onlineLobby={conn:{send(){}}};

function extractMethod(source,startMarker,endMarker,name,bindings={}){
  const start=source.indexOf(startMarker);
  const end=source.indexOf(endMarker,start);
  assert.ok(start>=0&&end>start,name+' method must exist');
  const method=source.slice(start,end).trim();
  const args=['CARD_MAP','getCardDisplayName','sound','ui','onlineLobby','isRareCandyCard','escapeHtml','TYPE_META'];
  const defaults=[cards,getName,quietSound,ui,onlineLobby,()=>false,value=>String(value||''),{}];
  const values=args.map((key,index)=>Object.prototype.hasOwnProperty.call(bindings,key)?bindings[key]:defaults[index]);
  return new Function(...args,'return ({'+method+'}).'+name+';')(...values);
}

const ilima=extractMethod(html,'      resolveIlima(','\n      resolveOpponentActiveSwitch(','resolveIlima');
const board={
  hand:['ilima','spare'],
  discard:[],
  active:{cardId:'snorlax',hp:110,maxHp:150,energies:['Water','Lightning'],tool:'cape',under:['dratini']},
  bench:[{cardId:'dragonite',hp:120,maxHp:160,energies:[],tool:null,under:[]}],
  supporterUsed:false
};
const logs=[];
const battle={
  p:board,o:{},over:false,isOnlineP2P:false,
  canUseSupporter:()=>true,
  log:value=>logs.push(value),
  render(){},
  syncToPeer(){},
};
assert.equal(ilima.call(battle,'player','active',0,0),true,'Ilima should return a damaged Colorless Active Pokémon when a replacement is available');
assert.deepEqual(board.hand,['spare','snorlax','dratini'],'the Pokémon and its evolution stack should return to hand');
assert.deepEqual(board.discard,['ilima','cape'],'Ilima and the attached Tool should be discarded; attached Energy leaves play');
assert.equal(board.active.cardId,'dragonite','the selected Benched Pokémon must replace the returned Active');
assert.equal(board.active.movedToActiveTurn,battle.turn,'the promoted Pokémon must be marked as newly Active');
assert.equal(board.bench.length,0);
assert.equal(board.supporterUsed,true);
assert.ok(logs.some(line=>line.includes('イリマ')));

const undamagedBoard={
  hand:['ilima'],discard:[],
  active:{cardId:'snorlax',hp:150,maxHp:150,energies:[],tool:null,under:[]},
  bench:[{cardId:'dragonite',hp:120,maxHp:160,energies:[],tool:null,under:[]}],
  supporterUsed:false
};
assert.equal(ilima.call({...battle,p:undamagedBoard},'player','active',0,0),false,
  'Ilima must not return an undamaged Pokémon');
assert.deepEqual(undamagedBoard.hand,['ilima'],'an invalid Ilima target must not consume the Supporter');

const activeWithoutReplacement={
  hand:['ilima'],discard:[],
  active:{cardId:'snorlax',hp:100,maxHp:150,energies:[],tool:null,under:[]},
  bench:[],supporterUsed:false
};
assert.equal(ilima.call({...battle,p:activeWithoutReplacement},'player','active',0,0),false,
  'Ilima must not remove the only Active Pokémon');

const execTrainer=extractMethod(html,'      async execTrainer(side, hIdx) {','\n      resolveIlima(','execTrainer');
function makeBoard(hand,active,bench,deck){
  return {hand:[...hand],discard:[],active,bench:[...bench],deck:[...deck],supporterUsed:false,energyTypes:['Water']};
}
const kaiBoard=makeBoard(['kai','spare'],
  {cardId:'snorlax',hp:40,maxHp:150,energies:['Water']},
  [{cardId:'dragonite',hp:70,maxHp:160,energies:['Water']},{cardId:'dragonite',hp:50,maxHp:160,energies:['Lightning']}],
  ['draw-a']);
const kaiBattle={
  p:kaiBoard,o:{hand:[],deck:[]},over:false,actionLocked:false,turn:2,
  isOnlineP2P:false,canUseSupporter:()=>true,log(){},render(){},shuffle:cards=>cards,
  drawCards(side,count){const b=side==='player'?this.p:this.o;for(let i=0;i<count&&b.deck.length&&b.hand.length<10;i++)b.hand.push(b.deck.shift());}
};
execTrainer.call(kaiBattle,'player',0);
assert.equal(kaiBoard.active.hp,80,'Kai should heal a Water-Energy-bearing Active Pokémon by 40');
assert.equal(kaiBoard.bench[0].hp,110,'Kai should heal Water-Energy-bearing Pokémon on the Bench by 40');
assert.equal(kaiBoard.bench[1].hp,50,'Kai must not heal Pokémon without Water Energy');
assert.equal(kaiBoard.supporterUsed,true);
assert.deepEqual(kaiBoard.discard,['kai']);

for (const printId of ['A4b-330','A4b-331']) {
  const exactBoard=makeBoard([printId],
    {cardId:'snorlax',hp:10,maxHp:150,energies:['Water']},
    [
      {cardId:'dragonite',hp:130,maxHp:160,energies:['Water']},
      {cardId:'firemon',hp:70,maxHp:100,energies:['Fire']}
    ],[]);
  const exactBattle={
    p:exactBoard,o:{hand:[],deck:[]},over:false,actionLocked:false,turn:2,
    isOnlineP2P:false,canUseSupporter:()=>true,log(){},render(){},shuffle:cards=>cards,
    drawCards(){}
  };
  execTrainer.call(exactBattle,'player',0);
  assert.equal(exactBoard.active.hp,50,printId+' must heal its Water-Energy-bearing Active Pokémon by 40');
  assert.equal(exactBoard.bench[0].hp,160,printId+' must heal its Water-Energy-bearing Benched Pokémon, capped at maximum HP');
  assert.equal(exactBoard.bench[1].hp,70,printId+' must not heal Pokémon without Water Energy');
  assert.equal(exactBoard.supporterUsed,true,printId+' must use the Supporter allowance');
  assert.deepEqual(exactBoard.discard,[printId],printId+' must discard the exact physical print ID');
}

const ionoBoard=makeBoard(['iono','own-a','own-b'],null,[],['own-deck-a','own-deck-b']);
const opponentBoard={hand:['opp-a','opp-b'],deck:['opp-deck-a'],discard:[],active:null,bench:[]};
const ionoBattle={
  p:ionoBoard,o:opponentBoard,over:false,actionLocked:false,turn:2,
  isOnlineP2P:false,canUseSupporter:()=>true,log(){},render(){},shuffle:cards=>cards,
  drawCards(side,count){const b=side==='player'?this.p:this.o;for(let i=0;i<count&&b.deck.length&&b.hand.length<10;i++)b.hand.push(b.deck.shift());}
};
execTrainer.call(ionoBattle,'player',0);
assert.deepEqual(ionoBoard.hand,['own-deck-a','own-deck-b'],'Iono should redraw the same number of cards for the player');
assert.deepEqual(opponentBoard.hand,['opp-deck-a','opp-a'],'Iono should redraw the opponent’s original hand count');
assert.deepEqual(ionoBoard.deck,['own-a','own-b'],'Iono should leave the remaining shuffled cards in the player deck');
assert.deepEqual(opponentBoard.deck,['opp-b'],'Iono should leave the remaining shuffled cards in the opponent deck');
assert.equal(ionoBoard.supporterUsed,true);
assert.deepEqual(ionoBoard.discard,['iono']);

// Online sender: the player's hand is redrawn locally and the opponent is instructed to redraw privately.
let sentIonoMessage=null;
const onlineExecTrainer=extractMethod(html,'      async execTrainer(side, hIdx) {','\n      resolveIlima(','execTrainer',{
  onlineLobby:{conn:{send(message){sentIonoMessage=message;}}}
});
const onlineSenderBoard=makeBoard(['iono','sender-a','sender-b'],null,[],['sender-deck-a','sender-deck-b']);
const onlineSenderBattle={
  p:onlineSenderBoard,o:{hand:['hidden-1','hidden-2'],deck:[]},over:false,actionLocked:false,turn:2,
  isOnlineP2P:true,canUseSupporter:()=>true,log(){},render(){},shuffle:cards=>cards,
  drawCards(side,count){const b=side==='player'?this.p:this.o;for(let i=0;i<count&&b.deck.length&&b.hand.length<10;i++)b.hand.push(b.deck.shift());},
  syncToPeer(){}
};
onlineExecTrainer.call(onlineSenderBattle,'player',0);
assert.deepEqual(sentIonoMessage,{type:'REMOTE_EFFECT',effect:'iono'},
  "the Iono sender must instruct the remote player's client to shuffle and redraw their own hand");
assert.deepEqual(onlineSenderBoard.hand,['sender-deck-a','sender-deck-b'],
  'the Iono sender should redraw the same number of cards they returned');
assert.deepEqual(onlineSenderBattle.o.hand,['hidden-1','hidden-2'],
  'the sender must not inspect or modify the opponent private hand directly');

// Both A4B parallel prints must use the same production online privacy handoff.
for(const printId of ['A4b-340','A4b-341']){
  let exactMessage=null;
  const exactExec=extractMethod(html,'      async execTrainer(side, hIdx) {','\n      resolveIlima(','execTrainer',{
    onlineLobby:{conn:{send(message){exactMessage=message;}}}
  });
  const exactBoard=makeBoard([printId,'exact-own-a','exact-own-b'],null,[],['exact-deck-a','exact-deck-b']);
  const exactBattle={
    p:exactBoard,o:{hand:['not-visible-a','not-visible-b'],deck:[]},over:false,actionLocked:false,turn:2,
    isOnlineP2P:true,canUseSupporter:()=>true,log(){},render(){},shuffle:cards=>cards,
    drawCards(side,count){const b=side==='player'?this.p:this.o;for(let i=0;i<count&&b.deck.length&&b.hand.length<10;i++)b.hand.push(b.deck.shift());},
    syncToPeer(){}
  };
  exactExec.call(exactBattle,'player',0);
  assert.deepEqual(exactMessage,{type:'REMOTE_EFFECT',effect:'iono'},
    printId+' must trigger the production Iono online handoff');
  assert.deepEqual(exactBoard.hand,['exact-deck-a','exact-deck-b'],
    printId+' must redraw the original local hand count online');
  assert.deepEqual(exactBoard.discard,[printId],
    printId+' must consume its exact print ID online');
  assert.deepEqual(exactBattle.o.hand,['not-visible-a','not-visible-b'],
    printId+' must not inspect or mutate the opponent private hand');
}

// Online: the sender asks the other client to shuffle its own private hand and redraw the same count.
const receiveRemoteEffect=extractMethod(html,'      receiveRemoteEffect(msg) {','\n      receiveRemoteState(','receiveRemoteEffect');
const remoteOwnBoard={hand:['remote-a','remote-b'],deck:['remote-deck-a'],discard:[],active:null,bench:[]};
let remoteAck=false,remoteRevision=0;
const remoteEffectBattle={
  isOnlineP2P:true,over:false,p:remoteOwnBoard,shuffle:cards=>cards,localBoardRevision:0,
  drawCards(side,count){const b=this.p;for(let i=0;i<count&&b.deck.length&&b.hand.length<10;i++)b.hand.push(b.deck.shift());},
  log(){},render(){},sendBoardAck(){remoteAck=true;}
};
receiveRemoteEffect.call(remoteEffectBattle,{effect:'iono'});
assert.deepEqual(remoteOwnBoard.hand,['remote-deck-a','remote-a'],
  'the receiving player must redraw the number of cards they returned');
assert.deepEqual(remoteOwnBoard.deck,['remote-b'],'the receiver must keep the unused cards in their shuffled deck');
assert.equal(remoteEffectBattle.localBoardRevision,1);
assert.equal(remoteAck,true,'the Iono hand redraw must be acknowledged to the sender');

// Mars: opponent shuffles the entire hand into the deck, then draws 3 minus their points.
for(const printId of ['A4b-344','A4b-345']){
  for(const points of [0,1,2,3]){
    const ownBoard=makeBoard([printId,'own-spare'],null,[],[]);
    const opponentBoard=makeBoard(['hidden-a','hidden-b'],null,[],['opp-deck-a','opp-deck-b','opp-deck-c','opp-deck-d']);
    opponentBoard.points=points;
    const drawCalls=[];
    const marsBattle={
      p:ownBoard,o:opponentBoard,over:false,actionLocked:false,turn:3,isOnlineP2P:false,
      canUseSupporter:()=>true,log(){},render(){},shuffle:cards=>cards,
      drawCards(side,count){
        drawCalls.push({side,count});
        const b=side==='player'?this.p:this.o;
        for(let i=0;i<count&&b.deck.length&&b.hand.length<10;i++)b.hand.push(b.deck.shift());
      }
    };
    execTrainer.call(marsBattle,'player',0);
    const expectedDraws=3-points;
    const shuffled=['opp-deck-a','opp-deck-b','opp-deck-c','opp-deck-d','hidden-a','hidden-b'];
    assert.deepEqual(drawCalls,[{side:'opp',count:expectedDraws}],
      printId+' must draw exactly the opponent points remaining to win (3 - '+points+')');
    assert.deepEqual(opponentBoard.hand,shuffled.slice(0,expectedDraws),
      printId+' must shuffle the complete opponent hand into the deck before drawing');
    assert.deepEqual(opponentBoard.deck,shuffled.slice(expectedDraws),
      printId+' must preserve every non-drawn card in the shuffled deck');
    assert.deepEqual(ownBoard.hand,['own-spare'],printId+' must not alter the Supporter user’s remaining hand');
    assert.deepEqual(ownBoard.discard,[printId],printId+' must discard its exact physical print');
    assert.equal(ownBoard.supporterUsed,true,printId+' must consume the Supporter allowance');
  }
}

// CPU Mars uses the same remaining-points count for the player's private hand.
{
  const cpuBoard=makeBoard(['A4b-345','cpu-spare'],null,[],[]);
  const playerBoard=makeBoard(['player-secret-a','player-secret-b'],null,[],['player-deck-a','player-deck-b','player-deck-c']);
  playerBoard.points=2;
  const cpuBattle={
    p:playerBoard,o:cpuBoard,over:false,actionLocked:false,turn:3,currentSide:'opp',isOnlineP2P:false,
    canUseSupporter:()=>true,log(){},render(){},shuffle:cards=>cards,
    drawCards(side,count){const b=side==='player'?this.p:this.o;for(let i=0;i<count&&b.deck.length&&b.hand.length<10;i++)b.hand.push(b.deck.shift());}
  };
  execTrainer.call(cpuBattle,'opp',0);
  assert.deepEqual(playerBoard.hand,['player-deck-a'],
    'CPU Mars must draw one card when the player has taken two points');
  assert.deepEqual(playerBoard.deck,['player-deck-b','player-deck-c','player-secret-a','player-secret-b']);
  assert.deepEqual(cpuBoard.discard,['A4b-345']);
  assert.equal(cpuBoard.supporterUsed,true);
}

// Online sender leaves the other player's private hand untouched and requests a remote resolution.
const originalMarsSend=onlineLobby.conn.send;
try{
  for(const printId of ['A4b-344','A4b-345']){
    let sentMarsMessage=null;
    onlineLobby.conn.send=message=>{sentMarsMessage=message;};
    const senderBoard=makeBoard([printId,'sender-spare'],null,[],[]);
    const receiverMirror=makeBoard(['private-one','private-two'],null,[],['hidden-deck-card']);
    receiverMirror.points=1;
    const onlineBattle={
      p:senderBoard,o:receiverMirror,over:false,actionLocked:false,turn:3,isOnlineP2P:true,
      canUseSupporter:()=>true,log(){},render(){},shuffle:cards=>cards,
      drawCards(){throw new Error('Mars sender must not draw for the remote player');},
      syncToPeer(){}
    };
    execTrainer.call(onlineBattle,'player',0);
    assert.deepEqual(sentMarsMessage,{type:'REMOTE_EFFECT',effect:'mars'},
      printId+' must ask the remote player to resolve Mars privately');
    assert.deepEqual(senderBoard.hand,['sender-spare']);
    assert.deepEqual(senderBoard.discard,[printId]);
    assert.equal(senderBoard.supporterUsed,true);
    assert.deepEqual(receiverMirror.hand,['private-one','private-two'],
      printId+' sender must not inspect or mutate the opponent private hand');
  }
}finally{onlineLobby.conn.send=originalMarsSend;}

// Online receiver uses their own points, shuffles their own hand, draws the right amount and acknowledges.
const receiveMarsRemoteEffect=extractMethod(html,'      receiveRemoteEffect(msg) {','\n      receiveRemoteState(','receiveRemoteEffect');
for(const points of [0,1,2,3]){
  const remoteOwnBoard={
    hand:['remote-a','remote-b'],deck:['remote-deck-a','remote-deck-b','remote-deck-c','remote-deck-d'],
    discard:[],active:null,bench:[],points
  };
  let remoteAck=false;
  const remoteBattle={
    isOnlineP2P:true,over:false,p:remoteOwnBoard,shuffle:cards=>cards,localBoardRevision:0,
    drawCards(side,count){for(let i=0;i<count&&this.p.deck.length&&this.p.hand.length<10;i++)this.p.hand.push(this.p.deck.shift());},
    log(){},render(){},sendBoardAck(){remoteAck=true;}
  };
  receiveMarsRemoteEffect.call(remoteBattle,{effect:'mars'});
  const expectedDraws=3-points;
  const shuffled=['remote-deck-a','remote-deck-b','remote-deck-c','remote-deck-d','remote-a','remote-b'];
  assert.deepEqual(remoteOwnBoard.hand,shuffled.slice(0,expectedDraws),
    'remote Mars must draw according to the receiving player’s own remaining points');
  assert.deepEqual(remoteOwnBoard.deck,shuffled.slice(expectedDraws));
  assert.equal(remoteBattle.localBoardRevision,1);
  assert.equal(remoteAck,true,'remote Mars resolution must be acknowledged to the sender');
}

const attachTool=extractMethod(html,'      playPokemonTool(side,hIdx,z,i) {','\n      async execTrainer(','playPokemonTool');
const capeBoard=makeBoard(['cape'],{cardId:'snorlax',hp:150,maxHp:150,energies:[],tool:null},[],[]);
const capeBattle={p:capeBoard,o:{},over:false,actionLocked:false,phase:'play',currentSide:'player',
  isOnlineP2P:false,render(){},log(){}};
assert.equal(attachTool.call(capeBattle,'player',0,'active',0),true);
assert.equal(capeBoard.active.maxHp,170,'Giant Cape must raise maximum HP by 20');
assert.equal(capeBoard.active.hp,170,'Giant Cape must also raise current HP by 20');
assert.equal(capeBoard.active.tool,'cape');

for (const printId of ['A4b-320','A4b-321']) {
  const exactBoard=makeBoard([printId],
    {cardId:'snorlax',hp:150,maxHp:150,energies:[],tool:null},[],[]);
  const exactBattle={p:exactBoard,o:{},over:false,actionLocked:false,phase:'play',currentSide:'player',
    isOnlineP2P:false,render(){},log(){}};
  assert.equal(attachTool.call(exactBattle,'player',0,'active',0),true,
    printId+' must attach through the production Pokémon Tool method');
  assert.equal(exactBoard.active.maxHp,170,printId+' must raise max HP by exactly 20');
  assert.equal(exactBoard.active.hp,170,printId+' must raise current HP by exactly 20');
  assert.equal(exactBoard.active.tool,printId,printId+' must preserve its own physical card ID');
}

const normalize=extractMethod(html,'      normalizeRemotePokemon(inst) {','\n      normalizeRemoteBoard(','normalizeRemotePokemon');
const clean=normalize({cardId:'snorlax',hp:165,maxHp:170,energies:[],tool:'cape',turnPlayed:0,under:[]});
assert.ok(clean,'a valid Giant Cape board snapshot must pass remote validation');
assert.equal(clean.maxHp,170);
for (const printId of ['A4b-320','A4b-321']) {
  const exact=normalize({cardId:'snorlax',hp:165,maxHp:170,energies:[],tool:printId,turnPlayed:0,under:[]});
  assert.ok(exact,printId+' remote board snapshots must accept the exact attached Giant Cape HP bonus');
}
assert.equal(normalize({cardId:'snorlax',hp:150,maxHp:170,energies:[],tool:null,turnPlayed:0,under:[]}),null,
  'the 20 HP bonus must not be accepted without Giant Cape');

console.log('Ilima, Kai, Iono, and Giant Cape regression checks passed.');
