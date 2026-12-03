'use strict';

const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
  const {patchPassimianOffroadPass}=await import('../functions/passimian-offroad-pass.mjs');
  const original=fs.readFileSync('index.html','utf8');
  const patched=patchPassimianOffroadPass(original);
  assert.equal(patchPassimianOffroadPass(patched),patched,'the runtime patch remains idempotent');

  function method(name,signature){
    const start=patched.indexOf(signature||('\n      '+name+'('));
    assert.ok(start>=0,'missing method '+name);
    const end=patched.indexOf('\n      },',start);
    assert.ok(end>start,'could not find end for '+name);
    return patched.slice(start,end+8);
  }

  const names=[
    'openOffroadPassChoice',
    'chooseOffroadPassTarget',
    'resolveKnockoutBatch',
    'receiveRemoteBoardAck',
    'receiveRemoteEffect'
  ];
  const methods=names.map(name=>method(name)).join(',\n');
  const parserSource=method('parseGenericAbility');
  const parser=new Function('return ({'+parserSource+'}).parseGenericAbility;')();
  const parserContext={
    energyMap:{F:'Fighting'},
    energyEffectType(value){return ({F:'Fighting'})[String(value||'').toUpperCase()]||null;}
  };
  const text="If this Pokémon is in the Active Spot and is Knocked Out by damage from an attack from your opponent's Pokémon, move all [F] Energy from this Pokémon to 1 of your Benched Pokémon.";
  const effect=parser.call(parserContext,text);
  assert.equal(effect?.moveEnergyToBenchOnActiveKnockout,true);
  assert.equal(effect?.energyType,'Fighting');
  assert.equal(effect?.requiresActive,true);

  // Synthetic counter damage lets this test prove that KO triggers are not replayed after the remote choice.
  effect.counterDamageOnKnockout=10;
  const CARD_MAP={
    attacker:{name:'Attacker',type:'Fire',pointValue:1},
    passimian:{name:'ナゲツケサルex',type:'Fighting',pointValue:2,ability:{genericEffect:effect}},
    benchA:{name:'ベンチA',type:'Grass',pointValue:1},
    benchB:{name:'ベンチB',type:'Water',pointValue:1}
  };
  const ui={
    opened:[],closed:0,
    openSelectModal(title,html,cancel){this.opened.push({title,html,cancel});},
    closeSelectModal(){this.closed++;},
    renderMiniCard(id){return '<card>'+id+'</card>';}
  };
  const sent=[];
  const onlineLobby={conn:{send(message){sent.push(message);}}};
  const getCardDisplayName=card=>card?.name||'Pokémon';
  const escapeHtml=value=>String(value).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
  const battleMethods=new Function('CARD_MAP','getCardDisplayName','ui','escapeHtml','onlineLobby','return ({'+methods+'});')(
    CARD_MAP,getCardDisplayName,ui,escapeHtml,onlineLobby
  );

  function pokemon(cardId,hp=100,energies=[]){
    return {cardId,hp,maxHp:100,energies:[...energies],under:[],tool:null};
  }
  function board(active,bench=[]){
    return {active,bench,discard:[],points:0,name:'Side',lastKOByOpponentAttack:null};
  }
  function context(p,o,isOnlineP2P){
    return Object.assign({},battleMethods,{
      p,o,isOnlineP2P,over:false,turn:3,sessionId:'p2p-session',
      getPokemonAbility(inst){return inst?CARD_MAP[inst.cardId]?.ability||null:null;},
      getPokemonAbilityEffect(inst){return inst?CARD_MAP[inst.cardId]?.ability?.genericEffect||null:null;},
      localBoardRevision:0,remoteBoardRevision:0,
      pendingSelfKO:false,actionLocked:false,resolvingKnockoutBatch:false,
      pendingRemoteChoice:null,pendingOffroadPassChoice:null,pendingPromotionNext:null,
      syncCalls:[],sentAck:null,
      log(message){(this.logs||(this.logs=[])).push(message);},
      render(){this.renderCount=(this.renderCount||0)+1;},
      showDmg(){},
      endMatch(winner,reason){this.over=true;this.winner=winner;this.reason=reason;},
      openPromotionSelector(){this.actionLocked=true;this.promotionOpened=true;},
      chooseOwnActiveIndex(){return 0;},
      syncToPeer(passTurn){this.syncCalls.push(!!passTurn);this.localBoardRevision++;},
      beginRemoteChoiceWait(kind){this.pendingRemoteChoice=kind;},
      endRemoteChoiceWait(){this.pendingRemoteChoice=null;},
      sendBoardAck(extra={}){
        this.sentAck={
          ...extra,
          senderRevision:this.localBoardRevision,
          senderBoard:this.p
        };
      },
      applyRemoteSenderBoard(remoteBoard){this.o=remoteBoard;return true;}
    });
  }

  // Attacker-side client pauses the KO batch and asks the defender to choose the Energy destination.
  const attacking=pokemon('attacker',100);
  const defender=pokemon('passimian',0,['Fighting','Fire']);
  const defenderBench=pokemon('benchA',80,['Water']);
  const sender=context(board(attacking),board(defender,[defenderBench]),true);
  const paused=sender.resolveKnockoutBatch({
    attackingSide:'player',attackingInst:attacking,defendingInst:defender,
    afterAttack:true,attackDamageApplied:true
  });
  assert.equal(paused,false,'P2P KO processing pauses for the opponent selection');
  assert.equal(sender.pendingSelfKO,true);
  assert.equal(sender.actionLocked,true);
  assert.deepEqual(attacking.energies,[]);
  assert.equal(attacking.hp,90,'KO-trigger damage is applied before the remote selection');
  assert.equal(sender.syncCalls.length,1);
  assert.equal(sender.syncCalls[0],false,'the KO board is synchronized before the selection request');
  const request=sent.find(message=>message.type==='REMOTE_EFFECT'&&message.effect==='offroad_pass');
  assert.ok(request,'the attacker sends the remote Off-Road Pass selection request');
  assert.equal(request.energyType,'Fighting');
  assert.equal(request.effectToken,'p2p-session:1');
  sender.pendingPromotionNext={side:'opp',incrementTurn:false,onlinePassTurn:true};

  // Defender-side client validates the source Ability and lets its owner choose a living Bench target.
  const ownSource=pokemon('passimian',0,['Fighting','Fire']);
  const ownTarget=pokemon('benchB',70,['Grass']);
  const receiver=context(board(ownSource,[ownTarget]),board(pokemon('attacker'),[]),true);
  receiver.localBoardRevision=1; // The initial SYNC_STATE has already updated the defender's own board.
  receiver.receiveRemoteEffect(request);
  assert.equal(receiver.actionLocked,true);
  assert.equal(ui.opened.at(-1).cancel,false,'the mandatory selector cannot be cancelled');
  assert.match(ui.opened.at(-1).title,/オフロードパス/);
  const modalCount=ui.opened.length;
  receiver.receiveRemoteEffect(request);
  assert.equal(ui.opened.length,modalCount,'a retransmitted request does not duplicate the selection modal');
  assert.deepEqual(ownSource.energies,['Fighting','Fire'],'Energy does not move until the target is selected');
  assert.equal(receiver.chooseOffroadPassTarget(0),true);
  assert.deepEqual(ownSource.energies,['Fire'],'only the specified Fighting Energy is transferred');
  assert.deepEqual(ownTarget.energies,['Grass','Fighting']);
  assert.equal(receiver.sentAck.senderRevision,2,'the selection ACK advances the defender board revision');
  assert.equal(receiver.sentAck.effectDone,'offroad_pass');
  assert.equal(receiver.sentAck.offroadPassAccepted,true);
  assert.equal(receiver.sentAck.effectToken,request.effectToken);
  assert.equal(receiver.actionLocked,false);

  // The attacker applies the acknowledged defender board, completes the KO once, and hands over the turn.
  sender.pendingRemoteChoice='offroad_pass';
  sender.receiveRemoteBoardAck(receiver.sentAck);
  assert.equal(sender.pendingOffroadPassChoice,null);
  assert.equal(sender.pendingRemoteChoice,null);
  assert.equal(sender.pendingSelfKO,false);
  assert.equal(attacking.hp,90,'the counter-damage KO trigger is not applied twice on resume');
  assert.equal(sender.p.points,2,'Passimian ex awards the normal two points');
  assert.equal(sender.o.active,null,'the remote Active is Knocked Out on the attacking client');
  assert.ok(sender.o.discard.includes('passimian'));
  assert.deepEqual(sender.o.bench[0].energies,['Grass','Fighting']);
  assert.deepEqual(sender.syncCalls,[false,true],'the post-KO board and turn handoff are sent to the defender');
  assert.equal(sender.remoteBoardRevision,2);
  assert.equal(sender.currentSide,'opp');
  assert.equal(sender.pendingPromotionNext,null);

  console.log('All Passimian ex Off-Road Pass P2P regressions passed.');
})().catch(error=>{console.error(error);process.exitCode=1;});
