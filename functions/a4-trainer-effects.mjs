const PATCH_MARKER = "/* A4 Trainer effects runtime v1 */";
function replaceExactlyOnce(source, needle, replacement, label) {
  const first=source.indexOf(needle),duplicate=first<0?-1:source.indexOf(needle,first+needle.length);
  const count=first<0?0:duplicate<0?1:2;
  if(count!==1)throw new Error("Expected one "+label+" anchor; found "+count+".");
  return source.replace(needle,replacement);
}
function replaceCount(source,needle,replacement,expected,label){
  let count=0,cursor=0;
  while((cursor=source.indexOf(needle,cursor))>=0){count++;cursor+=needle.length;}
  if(count!==expected)throw new Error("Expected "+expected+" "+label+" anchors; found "+count+".");
  return source.split(needle).join(replacement);
}
function patchMethod(source,startMarker,endMarker,replacements,label){
  const start=source.indexOf(startMarker);
  if(start<0)throw new Error("Could not find "+label+" method.");
  const end=source.indexOf(endMarker,start+startMarker.length);
  if(end<0)throw new Error("Could not find end of "+label+" method.");
  let method=source.slice(start,end);
  for(const [needle,replacement,description,expected=1] of replacements)
    method=replaceCount(method,needle,replacement,expected,label+": "+description);
  return source.slice(0,start)+method+source.slice(end);
}
const A4_HELPERS=[
"      beginA4ElementalSwitch(side,hIdx){",
"        const board=side==='player'?this.p:this.o,id=board?.hand?.[hIdx],card=id&&CARD_MAP[id];",
"        if(!board?.active||card?.playableEffectCardId!=='t_a4_elemental_switch')return false;",
"        const allowed=['Fire','Water','Lightning'],sources=[];",
"        (board.bench||[]).forEach((inst,index)=>(inst?.energies||[]).forEach((type,energyIndex)=>{if(allowed.includes(type))sources.push({index,energyIndex,type,inst});}));",
"        if(!sources.length){if(side==='player')ui.toast('ベンチに移動できる炎・水・雷エネルギーがありません');return false;}",
"        if(side==='player'){const html=sources.map(source=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex items-center gap-2\" onclick=\"ui.closeSelectModal();battle.resolveA4ElementalSwitch(\\'player\\','+hIdx+','+source.index+','+source.energyIndex+');\"><span>'+escapeHtml(getCardDisplayName(CARD_MAP[source.inst.cardId]))+'</span><b>'+escapeHtml(source.type)+'</b></button>').join('');ui.openSelectModal('エレメンタルつけかえ：ベンチから移動するエネルギーを選択',html,true);}",
"        else{const source=sources[0];this.resolveA4ElementalSwitch(side,hIdx,source.index,source.energyIndex);}",
"        return true;",
"      },",
"      resolveA4ElementalSwitch(side,hIdx,sourceIndex,energyIndex){",
"        const board=side==='player'?this.p:this.o,id=board?.hand?.[hIdx],card=id&&CARD_MAP[id],source=board?.bench?.[Number(sourceIndex)],index=Number(energyIndex),type=source?.energies?.[index];",
"        if(this.over||this.phase!=='play'||this.currentSide!==side||!board?.active||card?.playableEffectCardId!=='t_a4_elemental_switch'||!source||!['Fire','Water','Lightning'].includes(type))return false;",
"        source.energies.splice(index,1);board.active.energies.push(type);board.hand.splice(hIdx,1);board.discard.push(id);",
"        this.log('エレメンタルつけかえ！ベンチの'+getCardDisplayName(CARD_MAP[source.cardId])+'から'+type+'エネルギーをバトルポケモンにつけ替えた！');sound.energy();this.render();",
"        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"      },",
"      resolveA4SquirtleSprinkler(side,hIdx){",
"        const board=side==='player'?this.p:this.o,opponent=side==='player'?this.o:this.p,id=board?.hand?.[hIdx],card=id&&CARD_MAP[id],energyIndex=opponent?.active?.energies?.indexOf('Fire')??-1;",
"        if(this.over||this.phase!=='play'||this.currentSide!==side||card?.playableEffectCardId!=='t_a4_squirtle_sprinkler'||energyIndex<0){if(side==='player')ui.toast('相手のバトルポケモンにトラッシュできる炎エネルギーがありません');return false;}",
"        opponent.active.energies.splice(energyIndex,1);board.hand.splice(hIdx,1);board.discard.push(id);this.log('ゼニガメじょうろ！相手のバトルポケモンから炎エネルギーを1個トラッシュした！');",
"        sound.draw();this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"      },",
"      resolveA4TrainerSupporter(side,effectId){",
"        const board=side==='player'?this.p:this.o,opponent=side==='player'?this.o:this.p;if(!board)return false;",
"        if(effectId==='t_a4_itsuki'){board.itsukiNextCoinHeads=true;board.itsukiNextCoinHeadsTurn=this.turn;this.showCutin('SUPPORTER','イツキ：この番、次のコイントスは必ずオモテ！');this.log('イツキの効果！この番、自分が次に投げるコインは必ずオモテになる！');return true;}",
"        if(effectId==='t_a4_kotone'){",
"          if(!board.active||Number(board.active.hp)>=Number(board.active.maxHp)||!board.bench.length){this.log('コトネを使ったが、ダメージを受けたバトルポケモンまたは交代先がいなかった');return false;}",
"          if(side==='player'&&board.bench.length>1){const html=board.bench.map((inst,index)=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex flex-col items-center\" onclick=\"ui.closeSelectModal();battle.resolveA4Kotone(\\'player\\','+index+');\">'+ui.renderMiniCard(inst.cardId)+'<span class=\"text-xs font-bold\">バトル場に出す</span></button>').join('');ui.openSelectModal('コトネ：バトル場に出すポケモンを選択',html,true);return true;}",
"          return this.resolveA4Kotone(side,side==='opp'?this.chooseOwnActiveIndex('opp'):0);",
"        }",
"        if(effectId==='t_a4_silver'){",
"          const candidates=(opponent.hand||[]).map((id,index)=>({id,index})).filter(item=>CARD_MAP[item.id]?.category==='Trainer'&&CARD_MAP[item.id]?.subType==='Supporter');",
"          if(!candidates.length){this.log('シルバーを使ったが、相手の手札にサポートがなかった');return true;}",
"          if(side==='player'){const html=candidates.map(item=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex items-center gap-2\" onclick=\"ui.closeSelectModal();battle.resolveA4SilverChoice(\\'player\\','+item.index+');\">'+ui.renderMiniCard(item.id)+'<span class=\"text-xs font-bold\">山札にもどす</span></button>').join('');ui.openSelectModal('シルバー：相手の手札から山札にもどすサポートを選択',html,true);return true;}",
"          return this.resolveA4SilverChoice('opp',candidates[0].index);",
"        }",
"        if(effectId==='t_a4_fisherman')return this.resolveA4Fisherman(side);",
"        if(effectId==='t_a4_mikan')return this.resolveA4Mikan(side);",
"        if(effectId==='t_a4_mountain_man')return this.beginA4MountainMan(side);",
"        return false;",
"      },",
"      resolveA4Kotone(side,benchIndex){",
"        const board=side==='player'?this.p:this.o,index=Number(benchIndex);if(!board?.active||Number(board.active.hp)>=Number(board.active.maxHp)||!Number.isInteger(index)||!board.bench?.[index])return false;",
"        const outgoing=board.active,incoming=board.bench[index];this.clearSpecialConditions(outgoing);board.active=incoming;board.active.movedToActiveTurn=this.turn;board.bench[index]=outgoing;",
"        this.log('コトネの効果！ダメージを受けていたバトルポケモンをベンチポケモンと入れ替えた！');this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"      },",
"      resolveA4SilverChoice(side,handIndex){",
"        const target=side==='player'?this.o:this.p,index=Number(handIndex),id=target?.hand?.[index];if(!id||CARD_MAP[id]?.category!=='Trainer'||CARD_MAP[id]?.subType!=='Supporter')return false;",
"        target.hand.splice(index,1);target.deck=this.shuffle([...(target.deck||[]),id]);this.log('シルバーの効果！相手の手札から'+getCardDisplayName(CARD_MAP[id])+'を選び、山札にもどした！');this.render();",
"        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"      },",
"      openA4SilverRemoteChoice(cardIds){",
"        const revealed=Array.isArray(cardIds)?cardIds.filter(id=>CARD_MAP[id]):[],candidates=revealed.filter(id=>CARD_MAP[id]?.category==='Trainer'&&CARD_MAP[id]?.subType==='Supporter');",
"        if(!candidates.length){this.log('シルバーの効果！相手の手札にサポートがありませんでした');this.endRemoteChoiceWait();this.render();return false;}",
"        this.pendingA4SilverRemoteCards=revealed;",
"        const html=revealed.map((id,index)=>{const supported=CARD_MAP[id]?.category==='Trainer'&&CARD_MAP[id]?.subType==='Supporter';return supported?'<button class=\\\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex items-center gap-2\\\" onclick=\\\"ui.closeSelectModal();battle.resolveA4SilverRemoteChoice('+index+');\\\">'+ui.renderMiniCard(id)+'<span class=\\\"text-xs font-bold\\\">サポートを山札にもどす</span></button>':'<div class=\\\"p-2 rounded-xl border bg-slate-50 flex items-center gap-2 opacity-60\\\">'+ui.renderMiniCard(id)+'<span class=\\\"text-xs\\\">対象外</span></div>';}).join('');ui.openSelectModal('シルバー：公開された手札からサポートを選択',html,true);return true;",
"      },",
"      resolveA4SilverRemoteChoice(cardIndex){",
"        const index=Number(cardIndex),id=this.pendingA4SilverRemoteCards?.[index];if(!Number.isInteger(index)||!id||CARD_MAP[id]?.category!=='Trainer'||CARD_MAP[id]?.subType!=='Supporter')return false;this.pendingA4SilverRemoteCards=null;",
"        try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'a4_silver_discard',cardId:id});return true;}catch(error){ui.toast('シルバーの選択結果を送信できませんでした');this.endRemoteChoiceWait();return false;}",
"      },",
"      resolveA4Fisherman(side){",
"        const board=side==='player'?this.p:this.o,session=this.sessionId,wasLocked=this.actionLocked,results=[this.rollCoin?this.rollCoin(side):Math.random()<0.5,this.rollCoin?this.rollCoin(side):Math.random()<0.5,this.rollCoin?this.rollCoin(side):Math.random()<0.5];",
"        const messages=results.map((heads,index)=>(index+1)+'回目：'+(heads?'オモテ！水ポケモン回収の対象！':'ウラ。'));this.actionLocked=true;this.render();",
"        const toss=Promise.resolve(this.a4FishermanCoinTossQueue).catch(()=>{}).then(()=>this.playCoinTossSequence('釣り人のコイントス！','オモテの数だけ水ポケモンを回収する！',results,messages));",
"        this.a4FishermanCoinTossQueue=toss.catch(error=>{console.warn('[Pokepoke DX] Fisherman coin animation failed:',error);});",
"        return toss.then(()=>{if(session!==this.sessionId||this.over)return false;const available=(board.discard||[]).filter(id=>CARD_MAP[id]?.category==='Pokemon'&&CARD_MAP[id]?.type==='Water');let recovered=0;",
"          for(let n=0;n<results.filter(Boolean).length&&available.length&&board.hand.length<10;n++){const pick=Math.floor(Math.random()*available.length),id=available.splice(pick,1)[0],discardIndex=board.discard.indexOf(id);if(discardIndex>=0){board.discard.splice(discardIndex,1);board.hand.push(id);recovered++;}}",
"          this.actionLocked=wasLocked;this.log('釣り人の効果！オモテ'+results.filter(Boolean).length+'回。水ポケモンを'+recovered+'枚手札にもどした！');this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"        }).catch(error=>{if(session===this.sessionId&&!this.over){this.actionLocked=wasLocked;this.render();}throw error;});",
"      },",
"      resolveA4Mikan(side){",
"        const board=side==='player'?this.p:this.o;",
"        const isTarget=card=>{const names=[card?.jpName,card?.name,card?.sourceNameEN,card?.enDetail?.name,getCardDisplayName(card)].filter(Boolean).map(value=>String(value).trim().toLowerCase());return names.includes('ハガネール')||names.includes('エアームドex')||names.includes('steelix')||names.includes('skarmory ex');};",
"        let count=0;for(const inst of [board?.active,...(board?.bench||[])]){if(!inst||!isTarget(CARD_MAP[inst.cardId]))continue;inst.mikanAttackDamageReduction=50;inst.mikanAttackDamageReductionUntilTurn=Math.max(Number(inst.mikanAttackDamageReductionUntilTurn||0),this.turn+1);count++;}",
"        this.log('ミカンの効果！次の相手の番、ハガネールとエアームドexが受けるワザのダメージを50軽減する！対象'+count+'匹。');this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return count;",
"      },",
"      beginA4MountainMan(side){",
"        const board=side==='player'?this.p:this.o,fightingCount=[board?.active,...(board?.bench||[])].filter(inst=>inst&&CARD_MAP[inst.cardId]?.type==='Fighting').length;",
"        const cards=board?.deck?.splice(0,Math.min(fightingCount,board.deck.length))||[];if(!cards.length){this.log('やまおとこの効果！場に闘ポケモンがいないか、山札がありません。');return true;}",
"        if(side!=='player'){board.deck.unshift(...cards);this.log('やまおとこの効果！山札の上'+cards.length+'枚を確認し、順番を決めて山札にもどした！');return true;}",
"        this.pendingA4MountainMan={side,cards,session:this.sessionId};this.actionLocked=true;this.openA4MountainMan();return true;",
"      },",
"      openA4MountainMan(){const pending=this.pendingA4MountainMan;if(!pending||pending.session!==this.sessionId)return;",
"        const rows=pending.cards.map((id,index)=>'<div class=\"flex items-center gap-2 p-2 rounded-xl border bg-white\">'+ui.renderMiniCard(id)+'<span class=\"flex-1 text-xs font-bold\">'+escapeHtml(getCardDisplayName(CARD_MAP[id]))+'</span><button class=\"px-3 py-2 rounded-lg border\" onclick=\"battle.moveA4MountainManCard('+index+',-1)\">↑</button><button class=\"px-3 py-2 rounded-lg border\" onclick=\"battle.moveA4MountainManCard('+index+',1)\">↓</button></div>').join('');",
"        ui.openSelectModal('やまおとこ：山札の上を好きな順番に並べ替える','<div class=\"grid gap-2\">'+rows+'</div><button class=\"w-full mt-3 p-3 rounded-xl bg-sky-600 text-white font-black\" onclick=\"battle.finishA4MountainMan()\">この順番で山札にもどす</button>',true);",
"      },",
"      moveA4MountainManCard(index,delta){const pending=this.pendingA4MountainMan;if(!pending||pending.session!==this.sessionId)return;const from=Number(index),to=from+Number(delta);if(!Number.isInteger(from)||to<0||to>=pending.cards.length)return;const moved=pending.cards.splice(from,1)[0];pending.cards.splice(to,0,moved);this.openA4MountainMan();},",
"      finishA4MountainMan(){const pending=this.pendingA4MountainMan;if(!pending||pending.session!==this.sessionId)return false;const board=pending.side==='player'?this.p:this.o;board.deck.unshift(...pending.cards);this.pendingA4MountainMan=null;this.actionLocked=false;this.log('やまおとこの効果！山札の上'+pending.cards.length+'枚を並べ替えて、山札にもどした！');this.render();if(pending.side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;},",
"      resolveA4DarkPendant(attackingSide,defendingInst){",
"        const card=CARD_MAP[defendingInst?.tool],attackerBoard=attackingSide==='player'?this.p:this.o;",
"        if(card?.playableEffectCardId!=='t_a4_dark_pendant'||CARD_MAP[defendingInst.cardId]?.type!=='Darkness'||!attackerBoard?.hand?.length)return false;",
"        const index=Math.floor(Math.random()*attackerBoard.hand.length),id=attackerBoard.hand.splice(index,1)[0];if(!id)return false;",
"        attackerBoard.deck=this.shuffle([...(attackerBoard.deck||[]),id]);this.log('ダークペンダントの効果！相手の手札からランダムに'+getCardDisplayName(CARD_MAP[id])+'を1枚公開し、山札にもどした！');return true;",
"      },"
].join("\n");

function patchAttackCoinCounterFlips(source){
  const startMarker="      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {";
  const endMarker="\n      showDmg(";
  const start=source.indexOf(startMarker),end=source.indexOf(endMarker,start+startMarker.length);
  if(start<0||end<0)throw new Error("Could not locate the production attack resolver.");
  const method=source.slice(start,end);
  const pattern=/if\s*\(\s*Math\.random\(\)\s*<\s*0\.5\s*\)\s*coinHeads\+\+\s*;/g;
  const matches=[...method.matchAll(pattern)];
  if(!matches.length){
    if(method.includes("this.rollCoin(side)")){
      const compatible=method.replaceAll("this.rollCoin(side)","(this.rollCoin?this.rollCoin(side):Math.random()<0.5)");
      return source.slice(0,start)+compatible+source.slice(end);
    }
    throw new Error("Could not locate coin-head counter roll expressions in the attack resolver.");
  }
  const patchedMethod=method.replace(pattern,"if(this.rollCoin?this.rollCoin(side):Math.random()<0.5)coinHeads++;");
  return source.slice(0,start)+patchedMethod+source.slice(end);
}

function patchCheckupCoinFlips(source){
  const startMarker="      resolvePokemonCheckup(nextSide) {";
  const endMarker="\n      startTurn(side) {";
  const start=source.indexOf(startMarker),end=source.indexOf(endMarker,start+startMarker.length);
  if(start<0||end<0)throw new Error("Could not locate the Pokémon Checkup method.");
  let method=source.slice(start,end);
  function patchBlock(blockStart,blockEnd,label){
    const a=method.indexOf(blockStart),b=method.indexOf(blockEnd,a+blockStart.length);
    if(a<0||b<0)throw new Error("Could not locate "+label+" coin-flip block.");
    const body=method.slice(a,b);
    if(body.includes("this.rollCoin(owner)")){
      method=method.slice(0,a)+body.replaceAll("this.rollCoin(owner)","(this.rollCoin?this.rollCoin(owner):Math.random()<0.5)")+method.slice(b);
      return;
    }
    const declaration=label==="Burned recovery"?"const burnHeads=Math.random()<0.5;":"const sleepHeads=Math.random()<0.5;";
    const forcedDeclaration=label==="Burned recovery"?"const burnHeads=this.rollCoin?this.rollCoin(owner):Math.random()<0.5;":"const sleepHeads=this.rollCoin?this.rollCoin(owner):Math.random()<0.5;";
    if(body.includes(declaration)){
      method=method.slice(0,a)+body.replace(declaration,forcedDeclaration)+method.slice(b);
      return;
    }
    const pattern=/if\s*\(\s*Math\.random\(\)\s*<\s*0\.5\s*\)\s*\{/;
    if(!pattern.test(body))throw new Error("Could not locate "+label+" coin-flip expression.");
    method=method.slice(0,a)+body.replace(pattern,"if(this.rollCoin?this.rollCoin(owner):Math.random()<0.5){")+method.slice(b);
  }
  patchBlock("if(effects.includes('Burned')){","if(inst.status==='Asleep')","Burned recovery");
  patchBlock("if(inst.status==='Asleep'){","const abilityEffect=","Asleep recovery");
  return source.slice(0,start)+method+source.slice(end);
}

function patchKnockoutPointsCoin(source){
  const startMarker="      resolveKnockoutBatch({";
  const endMarker="\n      checkKO(";
  const start=source.indexOf(startMarker),end=source.indexOf(endMarker,start+startMarker.length);
  if(start<0||end<0)throw new Error("Could not locate the Knock Out batch resolver.");
  let method=source.slice(start,end);
  const blockStart="if(card.ability?.genericEffect?.preventOpponentPointsOnKnockoutIfHeads){";
  const blockEnd="            if(attackingSide&&owner===defenderSide){";
  const a=method.indexOf(blockStart),b=method.indexOf(blockEnd,a+blockStart.length);
  if(a<0||b<0)return source;
  const block=method.slice(a,b);
  if(block.includes("this.rollCoin(owner)")){
    method=method.slice(0,a)+block.replaceAll("this.rollCoin(owner)","(this.rollCoin?this.rollCoin(owner):Math.random()<0.5)")+method.slice(b);
    return source.slice(0,start)+method+source.slice(end);
  }
  const pattern=/const heads=Math\.random\(\)<0\.5;/;
  if(!pattern.test(block))throw new Error("Knock Out points-prevention effect has no recognized coin resolver.");
  method=method.slice(0,a)+block.replace(pattern,"const heads=this.rollCoin?this.rollCoin(owner):Math.random()<0.5;")+method.slice(b);
  return source.slice(0,start)+method+source.slice(end);
}

function addSnapshotCoinState(source){
  let patched=source;
  patched=replaceExactlyOnce(patched,"          handCount: this.p.hand.length,","          handCount: this.p.hand.length,\n          itsukiNextCoinHeads: !!this.p.itsukiNextCoinHeads,\n          itsukiNextCoinHeadsTurn: Number(this.p.itsukiNextCoinHeadsTurn ?? -1),","local Itsuki coin snapshot");
  patched=replaceExactlyOnce(patched,"          points: this.o.points,","          points: this.o.points,\n          itsukiNextCoinHeads: !!this.o.itsukiNextCoinHeads,\n          itsukiNextCoinHeadsTurn: Number(this.o.itsukiNextCoinHeadsTurn ?? -1),","remote Itsuki coin snapshot");
  patched=patchMethod(patched,"      normalizeRemoteBoard(board, includeCounts = false) {","\n      applyRemoteSenderBoard(",[
    ["        const trainerBlockedUntilTurn=Number(board.trainerBlockedUntilTurn||0);","        const trainerBlockedUntilTurn=Number(board.trainerBlockedUntilTurn||0);\n        const itsukiNextCoinHeads=board.itsukiNextCoinHeads===true;\n        const itsukiNextCoinHeadsTurn=Number(board.itsukiNextCoinHeadsTurn??-1);","read Itsuki state"],
    ["           !Number.isInteger(trainerBlockedUntilTurn)||trainerBlockedUntilTurn<0||trainerBlockedUntilTurn>100000)return null;","           !Number.isInteger(trainerBlockedUntilTurn)||trainerBlockedUntilTurn<0||trainerBlockedUntilTurn>100000||\n           (board.itsukiNextCoinHeads!==undefined&&typeof board.itsukiNextCoinHeads!=='boolean')||\n           !Number.isInteger(itsukiNextCoinHeadsTurn)||itsukiNextCoinHeadsTurn< -1||itsukiNextCoinHeadsTurn>100000)return null;","validate Itsuki state"],
    ["        const clean = {","        const clean = { itsukiNextCoinHeads, itsukiNextCoinHeadsTurn,","retain Itsuki state"]
  ],"remote board normalization");
  patched=patchMethod(patched,"      applyRemoteSenderBoard(board) {","\n      applyRemoteReceiverBoard(",[
    ["        this.o.sweetsRelayUses = clean.sweetsRelayUses;","        this.o.sweetsRelayUses = clean.sweetsRelayUses;\n        this.o.itsukiNextCoinHeads=clean.itsukiNextCoinHeads;this.o.itsukiNextCoinHeadsTurn=clean.itsukiNextCoinHeadsTurn;","restore remote Itsuki state"]
  ],"remote sender application");
  patched=patchMethod(patched,"      applyRemoteReceiverBoard(board) {","\n      confirmSetup() {",[
    ["        this.p.sweetsRelayUses = clean.sweetsRelayUses;","        this.p.sweetsRelayUses = clean.sweetsRelayUses;\n        this.p.itsukiNextCoinHeads=clean.itsukiNextCoinHeads;this.p.itsukiNextCoinHeadsTurn=clean.itsukiNextCoinHeadsTurn;","restore local Itsuki state"]
  ],"remote receiver application");
  return patched;
}

export function patchA4TrainerEffects(html){
  if(typeof html!=="string")throw new TypeError("Expected HTML source text.");
  if(html.includes(PATCH_MARKER))return html;
  let patched=html;
  patched=replaceExactlyOnce(patched,"      pickRandomEnergy(types) {",[
    "      rollCoin(side){","        const board=side==='player'?this.p:this.o;",
    "        if(board?.itsukiNextCoinHeads&&Number(board.itsukiNextCoinHeadsTurn)===this.turn){board.itsukiNextCoinHeads=false;board.itsukiNextCoinHeadsTurn=-1;this.log('イツキの効果！このコイントスは必ずオモテ！');return true;}",
    "        if(board?.itsukiNextCoinHeads&&Number(board.itsukiNextCoinHeadsTurn)!==this.turn){board.itsukiNextCoinHeads=false;board.itsukiNextCoinHeadsTurn=-1;}",
    "        return Math.random()<0.5;","      },","","      pickRandomEnergy(types) {"
  ].join("\n"),"shared coin resolver");

  // Will does not affect Pokémon Checkup recovery coin flips.
  patched=replaceExactlyOnce(patched,"else if(action==='paralyzeOpponentActiveOnEvolve'){\n          const heads=Math.random()<0.5;","else if(action==='paralyzeOpponentActiveOnEvolve'){\n          const heads=this.rollCoin?this.rollCoin(side):Math.random()<0.5;","Evolved Ability coin");
  patched=patchMethod(patched,"      async resolveMisty(side, z, i) {","\n      resolveErika(",[
    ["const heads = Math.random() < 0.5;","const heads = this.rollCoin?this.rollCoin(side):Math.random()<0.5;","Misty coin"]
  ],"Misty coin resolver");
  patched=replaceExactlyOnce(patched,"if(effect?.flipCoinToPreventAttackDamage&&damage>0&&Math.random()<0.5)return 0;","if(effect?.flipCoinToPreventAttackDamage&&damage>0&&(this.rollCoin?this.rollCoin(defendingSide):Math.random()<0.5))return 0;","defensive coin");
  patched=replaceExactlyOnce(patched,"const heads=ge.action!=='applyOpponentStatusIfHeads'||Math.random()<0.5;","const heads=ge.action!=='applyOpponentStatusIfHeads'||(this.rollCoin?this.rollCoin(side):Math.random()<0.5);","generic Ability coin");
  patched=patchMethod(patched,"      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {","showDmg(",[
    ["const heads=Math.random()<0.5;","const heads=this.rollCoin?this.rollCoin(side):Math.random()<0.5;","attack state coin",4],
  ],"attack resolver");
  patched=patchAttackCoinCounterFlips(patched);
  patched=patchMethod(patched,"      resolveKnockoutBatch({","\n      checkKO(",[
    ["const remainingHp=Number(effect?.preventKnockoutIfHeadsSetHp||0);\n            if(remainingHp>0){\n              const heads=Math.random()<0.5;","const remainingHp=Number(effect?.preventKnockoutIfHeadsSetHp||0);\n            if(remainingHp>0){\n              const heads=this.rollCoin?this.rollCoin(defenderSide):Math.random()<0.5;","Knock Out prevention coin"],
    ["if(effect?.knockoutAttackerIfHeadsOnActiveKnockout&&attackingInst.hp>0){\n            const heads=Math.random()<0.5;","if(effect?.knockoutAttackerIfHeadsOnActiveKnockout&&attackingInst.hp>0){\n            const heads=this.rollCoin?this.rollCoin(defenderSide):Math.random()<0.5;","Knock Out counter coin"]
  ],"Knock Out batch");
  patched=patchKnockoutPointsCoin(patched);
  patched=patchMethod(patched,"      checkKO(defSide, z, i, isBench = false) {","\n      promote(side, bi) {",[
    ["const heads=Math.random()<0.5;","const heads=this.rollCoin?this.rollCoin(defSide):Math.random()<0.5;","single KO coin"]
  ],"single Knock Out resolver");
  patched=addSnapshotCoinState(patched);
  patched=patchMethod(patched,"      normalizeRemotePokemon(inst) {","\n      normalizeRemoteBoard(",[
    ["const effectTurnFields=['preventAttackDamageUntilTurn','attackDamageReductionUntilTurn','attackDamagePenaltyUntilTurn','attackFailureOnTailsUntilTurn','retreatBlockedUntilTurn','attackBlockedUntilTurn','attackNameBlockUntilTurn','attackCostIncreaseUntilTurn','retreatCostIncreaseUntilTurn','energyZoneAttachBlockedUntilTurn'];","const effectTurnFields=['preventAttackDamageUntilTurn','attackDamageReductionUntilTurn','attackDamagePenaltyUntilTurn','attackFailureOnTailsUntilTurn','retreatBlockedUntilTurn','attackBlockedUntilTurn','attackNameBlockUntilTurn','attackCostIncreaseUntilTurn','retreatCostIncreaseUntilTurn','energyZoneAttachBlockedUntilTurn','mikanAttackDamageReductionUntilTurn'];","validate Mikan expiry"],
    ["const attackDamageReduction=Number(inst.attackDamageReduction||0);","const mikanAttackDamageReduction=Number(inst.mikanAttackDamageReduction||0);\n        if(!Number.isInteger(mikanAttackDamageReduction)||mikanAttackDamageReduction<0||mikanAttackDamageReduction>100)return null;\n        const attackDamageReduction=Number(inst.attackDamageReduction||0);","validate Mikan amount"],
    ["abilityUsed: !!inst.abilityUsed, status, statusEffects, statusUntilTurn, ...effectTurns, attackDamageReduction, attackDamagePenalty","abilityUsed: !!inst.abilityUsed, status, statusEffects, statusUntilTurn, ...effectTurns, attackDamageReduction, mikanAttackDamageReduction, attackDamagePenalty","preserve Mikan amount"]
  ],"remote Pokémon normalization");

  patched=patchMethod(patched,"      async execTrainer(side, hIdx) {","\n      resolveIlima(",[
    ["        if(c.subType==='Tool'){","        if(effectId==='t_a4_elemental_switch'){this.beginA4ElementalSwitch(side,hIdx);return;}\n        if(effectId==='t_a4_squirtle_sprinkler'){this.resolveA4SquirtleSprinkler(side,hIdx);return;}\n        if(c.subType==='Tool'){","A4 Item pre-resolution"],
    ["const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>t.inst&&!t.inst.tool);","const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>t.inst&&!t.inst.tool);","type restricted A4 Tools"],
    ["        sound.draw();","        sound.draw();\n        if(effectId==='t_a4_silver'&&this.isOnlineP2P&&side==='player'){\n          this.render();this.syncToPeer(false);\n          try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'a4_silver'});this.beginRemoteChoiceWait('a4_silver');}\n          catch(error){ui.toast('シルバーの効果送信に失敗しました');this.endRemoteChoiceWait();}\n          return;\n        }\n        if(c.subType==='Supporter'&&effectId.startsWith('t_a4_')){await this.resolveA4TrainerSupporter(side,effectId);this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return;}","A4 Supporter pre-dispatch"]
  ],"Trainer execution");

  patched=replaceExactlyOnce(patched,"        inst.tool=id;\n        const toolHpBonus=tool.playableEffectCardId==='t_giant_cape'?20:0;","        inst.tool=id;\n        if(tool.playableEffectCardId==='t_a4_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')this.clearSpecialConditions(inst);\n        const toolHpBonus=tool.playableEffectCardId==='t_giant_cape'?20:0;","Tool attachment");
  patched=patchMethod(patched,"      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {","\n      preventFirstAttackDamage(",[
    ["        if(inst && Number(inst.attackDamageReductionUntilTurn||0)>=this.turn) damage-=Math.max(0,Number(inst.attackDamageReduction)||0);","        if(inst && Number(inst.attackDamageReductionUntilTurn||0)>=this.turn) damage-=Math.max(0,Number(inst.attackDamageReduction)||0);\n        if(CARD_MAP[inst?.tool]?.playableEffectCardId==='t_a4_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')damage-=10;","Steel Apron reduction"]
  ],"damage defenses");
patched=patchMethod(patched,"      attackDamageWithActiveWeakness(inst, amount, attackerType=null, attackerIsEx=false, ignoreWeakness=false) {","\n      calcDamagePreview(",[
    ["      attackDamageWithActiveWeakness(inst, amount, attackerType=null, attackerIsEx=false, ignoreWeakness=false) {","      attackDamageWithActiveWeakness(inst, amount, attackerType=null, attackerIsEx=false, ignoreWeakness=false, attackerSide=null) {","accept attacker side"],
    ["const final=this.attackDamageAfterDefenses(inst,rawDamage,attackerType,attackerIsEx);","const final=this.attackDamageAfterDefenses(inst,rawDamage,attackerType,attackerIsEx,attackerSide);","pass attacker side"]
  ],"attack damage with weakness side");
  patched=patchMethod(patched,"      calcDamagePreview(attInst, atk, defInst, side) {","resolveMoltresAbility(",[
    ["const final=this.attackDamageAfterDefenses(defInst,dmg,attC.type,attC.isEx);","const final=this.attackDamageAfterDefenses(defInst,dmg,attC.type,attC.isEx,side);","pass side to Active attack mitigation"]
  ],"attack damage preview side");
  patched=patchMethod(patched,"      applyOpponentBenchDamage(side, benchIndices, amount, attackerType=null, attackerIsEx=false, sourceLabel='ワザの効果') {","resolveKnockoutBatch(",[
    ["const baseDamage=this.attackDamageAfterDefenses(target,Number(amount)||0,attackerType,attackerIsEx);","const baseDamage=this.attackDamageAfterDefenses(target,Number(amount)||0,attackerType,attackerIsEx,side);","pass side to Bench attack mitigation"]
  ],"opponent Bench damage side");
  const PATCH_MARKER = "/* A4 Trainer effects runtime v1 */";
function replaceExactlyOnce(source, needle, replacement, label) {
  const first=source.indexOf(needle),duplicate=first<0?-1:source.indexOf(needle,first+needle.length);
  const count=first<0?0:duplicate<0?1:2;
  if(count!==1)throw new Error("Expected one "+label+" anchor; found "+count+".");
  return source.replace(needle,replacement);
}
function replaceCount(source,needle,replacement,expected,label){
  let count=0,cursor=0;
  while((cursor=source.indexOf(needle,cursor))>=0){count++;cursor+=needle.length;}
  if(count!==expected)throw new Error("Expected "+expected+" "+label+" anchors; found "+count+".");
  return source.split(needle).join(replacement);
}
function patchMethod(source,startMarker,endMarker,replacements,label){
  const start=source.indexOf(startMarker);
  if(start<0)throw new Error("Could not find "+label+" method.");
  const end=source.indexOf(endMarker,start+startMarker.length);
  if(end<0)throw new Error("Could not find end of "+label+" method.");
  let method=source.slice(start,end);
  for(const [needle,replacement,description,expected=1] of replacements)
    method=replaceCount(method,needle,replacement,expected,label+": "+description);
  return source.slice(0,start)+method+source.slice(end);
}
const A4_HELPERS=[
"      beginA4ElementalSwitch(side,hIdx){",
"        const board=side==='player'?this.p:this.o,id=board?.hand?.[hIdx],card=id&&CARD_MAP[id];",
"        if(!board?.active||card?.playableEffectCardId!=='t_a4_elemental_switch')return false;",
"        const allowed=['Fire','Water','Lightning'],sources=[];",
"        (board.bench||[]).forEach((inst,index)=>(inst?.energies||[]).forEach((type,energyIndex)=>{if(allowed.includes(type))sources.push({index,energyIndex,type,inst});}));",
"        if(!sources.length){if(side==='player')ui.toast('ベンチに移動できる炎・水・雷エネルギーがありません');return false;}",
"        if(side==='player'){const html=sources.map(source=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex items-center gap-2\" onclick=\"ui.closeSelectModal();battle.resolveA4ElementalSwitch(\\'player\\','+hIdx+','+source.index+','+source.energyIndex+');\"><span>'+escapeHtml(getCardDisplayName(CARD_MAP[source.inst.cardId]))+'</span><b>'+escapeHtml(source.type)+'</b></button>').join('');ui.openSelectModal('エレメンタルつけかえ：ベンチから移動するエネルギーを選択',html,true);}",
"        else{const source=sources[0];this.resolveA4ElementalSwitch(side,hIdx,source.index,source.energyIndex);}",
"        return true;",
"      },",
"      resolveA4ElementalSwitch(side,hIdx,sourceIndex,energyIndex){",
"        const board=side==='player'?this.p:this.o,id=board?.hand?.[hIdx],card=id&&CARD_MAP[id],source=board?.bench?.[Number(sourceIndex)],index=Number(energyIndex),type=source?.energies?.[index];",
"        if(this.over||this.phase!=='play'||this.currentSide!==side||!board?.active||card?.playableEffectCardId!=='t_a4_elemental_switch'||!source||!['Fire','Water','Lightning'].includes(type))return false;",
"        source.energies.splice(index,1);board.active.energies.push(type);board.hand.splice(hIdx,1);board.discard.push(id);",
"        this.log('エレメンタルつけかえ！ベンチの'+getCardDisplayName(CARD_MAP[source.cardId])+'から'+type+'エネルギーをバトルポケモンにつけ替えた！');sound.energy();this.render();",
"        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"      },",
"      resolveA4SquirtleSprinkler(side,hIdx){",
"        const board=side==='player'?this.p:this.o,opponent=side==='player'?this.o:this.p,id=board?.hand?.[hIdx],card=id&&CARD_MAP[id],energyIndex=opponent?.active?.energies?.indexOf('Fire')??-1;",
"        if(this.over||this.phase!=='play'||this.currentSide!==side||card?.playableEffectCardId!=='t_a4_squirtle_sprinkler'||energyIndex<0){if(side==='player')ui.toast('相手のバトルポケモンにトラッシュできる炎エネルギーがありません');return false;}",
"        opponent.active.energies.splice(energyIndex,1);board.hand.splice(hIdx,1);board.discard.push(id);this.log('ゼニガメじょうろ！相手のバトルポケモンから炎エネルギーを1個トラッシュした！');",
"        sound.draw();this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"      },",
"      resolveA4TrainerSupporter(side,effectId){",
"        const board=side==='player'?this.p:this.o,opponent=side==='player'?this.o:this.p;if(!board)return false;",
"        if(effectId==='t_a4_itsuki'){board.itsukiNextCoinHeads=true;board.itsukiNextCoinHeadsTurn=this.turn;this.showCutin('SUPPORTER','イツキ：この番、次のコイントスは必ずオモテ！');this.log('イツキの効果！この番、自分が次に投げるコインは必ずオモテになる！');return true;}",
"        if(effectId==='t_a4_kotone'){",
"          if(!board.active||Number(board.active.hp)>=Number(board.active.maxHp)||!board.bench.length){this.log('コトネを使ったが、ダメージを受けたバトルポケモンまたは交代先がいなかった');return false;}",
"          if(side==='player'&&board.bench.length>1){const html=board.bench.map((inst,index)=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex flex-col items-center\" onclick=\"ui.closeSelectModal();battle.resolveA4Kotone(\\'player\\','+index+');\">'+ui.renderMiniCard(inst.cardId)+'<span class=\"text-xs font-bold\">バトル場に出す</span></button>').join('');ui.openSelectModal('コトネ：バトル場に出すポケモンを選択',html,true);return true;}",
"          return this.resolveA4Kotone(side,side==='opp'?this.chooseOwnActiveIndex('opp'):0);",
"        }",
"        if(effectId==='t_a4_silver'){",
"          const candidates=(opponent.hand||[]).map((id,index)=>({id,index})).filter(item=>CARD_MAP[item.id]?.category==='Trainer'&&CARD_MAP[item.id]?.subType==='Supporter');",
"          if(!candidates.length){this.log('シルバーを使ったが、相手の手札にサポートがなかった');return true;}",
"          if(side==='player'){const html=candidates.map(item=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex items-center gap-2\" onclick=\"ui.closeSelectModal();battle.resolveA4SilverChoice(\\'player\\','+item.index+');\">'+ui.renderMiniCard(item.id)+'<span class=\"text-xs font-bold\">山札にもどす</span></button>').join('');ui.openSelectModal('シルバー：相手の手札から山札にもどすサポートを選択',html,true);return true;}",
"          return this.resolveA4SilverChoice('opp',candidates[0].index);",
"        }",
"        if(effectId==='t_a4_fisherman')return this.resolveA4Fisherman(side);",
"        if(effectId==='t_a4_mikan')return this.resolveA4Mikan(side);",
"        if(effectId==='t_a4_mountain_man')return this.beginA4MountainMan(side);",
"        return false;",
"      },",
"      resolveA4Kotone(side,benchIndex){",
"        const board=side==='player'?this.p:this.o,index=Number(benchIndex);if(!board?.active||Number(board.active.hp)>=Number(board.active.maxHp)||!Number.isInteger(index)||!board.bench?.[index])return false;",
"        const outgoing=board.active,incoming=board.bench[index];this.clearSpecialConditions(outgoing);board.active=incoming;board.active.movedToActiveTurn=this.turn;board.bench[index]=outgoing;",
"        this.log('コトネの効果！ダメージを受けていたバトルポケモンをベンチポケモンと入れ替えた！');this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"      },",
"      resolveA4SilverChoice(side,handIndex){",
"        const target=side==='player'?this.o:this.p,index=Number(handIndex),id=target?.hand?.[index];if(!id||CARD_MAP[id]?.category!=='Trainer'||CARD_MAP[id]?.subType!=='Supporter')return false;",
"        target.hand.splice(index,1);target.deck=this.shuffle([...(target.deck||[]),id]);this.log('シルバーの効果！相手の手札から'+getCardDisplayName(CARD_MAP[id])+'を選び、山札にもどした！');this.render();",
"        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"      },",
"      openA4SilverRemoteChoice(cardIds){",
"        const revealed=Array.isArray(cardIds)?cardIds.filter(id=>CARD_MAP[id]):[],candidates=revealed.filter(id=>CARD_MAP[id]?.category==='Trainer'&&CARD_MAP[id]?.subType==='Supporter');",
"        if(!candidates.length){this.log('シルバーの効果！相手の手札にサポートがありませんでした');this.endRemoteChoiceWait();this.render();return false;}",
"        this.pendingA4SilverRemoteCards=revealed;",
"        const html=revealed.map((id,index)=>{const supported=CARD_MAP[id]?.category==='Trainer'&&CARD_MAP[id]?.subType==='Supporter';return supported?'<button class=\\\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex items-center gap-2\\\" onclick=\\\"ui.closeSelectModal();battle.resolveA4SilverRemoteChoice('+index+');\\\">'+ui.renderMiniCard(id)+'<span class=\\\"text-xs font-bold\\\">サポートを山札にもどす</span></button>':'<div class=\\\"p-2 rounded-xl border bg-slate-50 flex items-center gap-2 opacity-60\\\">'+ui.renderMiniCard(id)+'<span class=\\\"text-xs\\\">対象外</span></div>';}).join('');ui.openSelectModal('シルバー：公開された手札からサポートを選択',html,true);return true;",
"      },",
"      resolveA4SilverRemoteChoice(cardIndex){",
"        const index=Number(cardIndex),id=this.pendingA4SilverRemoteCards?.[index];if(!Number.isInteger(index)||!id||CARD_MAP[id]?.category!=='Trainer'||CARD_MAP[id]?.subType!=='Supporter')return false;this.pendingA4SilverRemoteCards=null;",
"        try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'a4_silver_discard',cardId:id});return true;}catch(error){ui.toast('シルバーの選択結果を送信できませんでした');this.endRemoteChoiceWait();return false;}",
"      },",
"      resolveA4Fisherman(side){",
"        const board=side==='player'?this.p:this.o,session=this.sessionId,wasLocked=this.actionLocked,results=[this.rollCoin?this.rollCoin(side):Math.random()<0.5,this.rollCoin?this.rollCoin(side):Math.random()<0.5,this.rollCoin?this.rollCoin(side):Math.random()<0.5];",
"        const messages=results.map((heads,index)=>(index+1)+'回目：'+(heads?'オモテ！水ポケモン回収の対象！':'ウラ。'));this.actionLocked=true;this.render();",
"        const toss=Promise.resolve(this.a4FishermanCoinTossQueue).catch(()=>{}).then(()=>this.playCoinTossSequence('釣り人のコイントス！','オモテの数だけ水ポケモンを回収する！',results,messages));",
"        this.a4FishermanCoinTossQueue=toss.catch(error=>{console.warn('[Pokepoke DX] Fisherman coin animation failed:',error);});",
"        return toss.then(()=>{if(session!==this.sessionId||this.over)return false;const available=(board.discard||[]).filter(id=>CARD_MAP[id]?.category==='Pokemon'&&CARD_MAP[id]?.type==='Water');let recovered=0;",
"          for(let n=0;n<results.filter(Boolean).length&&available.length&&board.hand.length<10;n++){const pick=Math.floor(Math.random()*available.length),id=available.splice(pick,1)[0],discardIndex=board.discard.indexOf(id);if(discardIndex>=0){board.discard.splice(discardIndex,1);board.hand.push(id);recovered++;}}",
"          this.actionLocked=wasLocked;this.log('釣り人の効果！オモテ'+results.filter(Boolean).length+'回。水ポケモンを'+recovered+'枚手札にもどした！');this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"        }).catch(error=>{if(session===this.sessionId&&!this.over){this.actionLocked=wasLocked;this.render();}throw error;});",
"      },",
"      resolveA4Mikan(side){",
"        const board=side==='player'?this.p:this.o;",
"        const isTarget=card=>{const names=[card?.jpName,card?.name,card?.sourceNameEN,card?.enDetail?.name,getCardDisplayName(card)].filter(Boolean).map(value=>String(value).trim().toLowerCase());return names.includes('ハガネール')||names.includes('エアームドex')||names.includes('steelix')||names.includes('skarmory ex');};",
"        let count=0;for(const inst of [board?.active,...(board?.bench||[])]){if(!inst||!isTarget(CARD_MAP[inst.cardId]))continue;inst.mikanAttackDamageReduction=50;inst.mikanAttackDamageReductionUntilTurn=Math.max(Number(inst.mikanAttackDamageReductionUntilTurn||0),this.turn+1);count++;}",
"        this.log('ミカンの効果！次の相手の番、ハガネールとエアームドexが受けるワザのダメージを50軽減する！対象'+count+'匹。');this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return count;",
"      },",
"      beginA4MountainMan(side){",
"        const board=side==='player'?this.p:this.o,fightingCount=[board?.active,...(board?.bench||[])].filter(inst=>inst&&CARD_MAP[inst.cardId]?.type==='Fighting').length;",
"        const cards=board?.deck?.splice(0,Math.min(fightingCount,board.deck.length))||[];if(!cards.length){this.log('やまおとこの効果！場に闘ポケモンがいないか、山札がありません。');return true;}",
"        if(side!=='player'){board.deck.unshift(...cards);this.log('やまおとこの効果！山札の上'+cards.length+'枚を確認し、順番を決めて山札にもどした！');return true;}",
"        this.pendingA4MountainMan={side,cards,session:this.sessionId};this.actionLocked=true;this.openA4MountainMan();return true;",
"      },",
"      openA4MountainMan(){const pending=this.pendingA4MountainMan;if(!pending||pending.session!==this.sessionId)return;",
"        const rows=pending.cards.map((id,index)=>'<div class=\"flex items-center gap-2 p-2 rounded-xl border bg-white\">'+ui.renderMiniCard(id)+'<span class=\"flex-1 text-xs font-bold\">'+escapeHtml(getCardDisplayName(CARD_MAP[id]))+'</span><button class=\"px-3 py-2 rounded-lg border\" onclick=\"battle.moveA4MountainManCard('+index+',-1)\">↑</button><button class=\"px-3 py-2 rounded-lg border\" onclick=\"battle.moveA4MountainManCard('+index+',1)\">↓</button></div>').join('');",
"        ui.openSelectModal('やまおとこ：山札の上を好きな順番に並べ替える','<div class=\"grid gap-2\">'+rows+'</div><button class=\"w-full mt-3 p-3 rounded-xl bg-sky-600 text-white font-black\" onclick=\"battle.finishA4MountainMan()\">この順番で山札にもどす</button>',true);",
"      },",
"      moveA4MountainManCard(index,delta){const pending=this.pendingA4MountainMan;if(!pending||pending.session!==this.sessionId)return;const from=Number(index),to=from+Number(delta);if(!Number.isInteger(from)||to<0||to>=pending.cards.length)return;const moved=pending.cards.splice(from,1)[0];pending.cards.splice(to,0,moved);this.openA4MountainMan();},",
"      finishA4MountainMan(){const pending=this.pendingA4MountainMan;if(!pending||pending.session!==this.sessionId)return false;const board=pending.side==='player'?this.p:this.o;board.deck.unshift(...pending.cards);this.pendingA4MountainMan=null;this.actionLocked=false;this.log('やまおとこの効果！山札の上'+pending.cards.length+'枚を並べ替えて、山札にもどした！');this.render();if(pending.side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;},",
"      resolveA4DarkPendant(attackingSide,defendingInst){",
"        const card=CARD_MAP[defendingInst?.tool],attackerBoard=attackingSide==='player'?this.p:this.o;",
"        if(card?.playableEffectCardId!=='t_a4_dark_pendant'||CARD_MAP[defendingInst.cardId]?.type!=='Darkness'||!attackerBoard?.hand?.length)return false;",
"        const index=Math.floor(Math.random()*attackerBoard.hand.length),id=attackerBoard.hand.splice(index,1)[0];if(!id)return false;",
"        attackerBoard.deck=this.shuffle([...(attackerBoard.deck||[]),id]);this.log('ダークペンダントの効果！相手の手札からランダムに'+getCardDisplayName(CARD_MAP[id])+'を1枚公開し、山札にもどした！');return true;",
"      },"
].join("\n");

function patchAttackCoinCounterFlips(source){
  const startMarker="      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {";
  const endMarker="showDmg(";
  const start=source.indexOf(startMarker),end=source.indexOf(endMarker,start+startMarker.length);
  if(start<0||end<0)throw new Error("Could not locate the production attack resolver.");
  const method=source.slice(start,end);
  const pattern=/if\s*\(\s*Math\.random\(\)\s*<\s*0\.5\s*\)\s*coinHeads\+\+\s*;/g;
  const matches=[...method.matchAll(pattern)];
  if(!matches.length){
    if(method.includes("this.rollCoin(side)")){
      const compatible=method.replaceAll("this.rollCoin(side)","(this.rollCoin?this.rollCoin(side):Math.random()<0.5)");
      return source.slice(0,start)+compatible+source.slice(end);
    }
    throw new Error("Could not locate coin-head counter roll expressions in the attack resolver.");
  }
  const patchedMethod=method.replace(pattern,"if(this.rollCoin?this.rollCoin(side):Math.random()<0.5)coinHeads++;");
  return source.slice(0,start)+patchedMethod+source.slice(end);
}

function patchCheckupCoinFlips(source){
  const startMarker="      resolvePokemonCheckup(nextSide) {";
  const endMarker="\n      startTurn(side) {";
  const start=source.indexOf(startMarker),end=source.indexOf(endMarker,start+startMarker.length);
  if(start<0||end<0)throw new Error("Could not locate the Pokémon Checkup method.");
  let method=source.slice(start,end);
  function patchBlock(blockStart,blockEnd,label){
    const a=method.indexOf(blockStart),b=method.indexOf(blockEnd,a+blockStart.length);
    if(a<0||b<0)throw new Error("Could not locate "+label+" coin-flip block.");
    const body=method.slice(a,b);
    if(body.includes("this.rollCoin(owner)")){
      method=method.slice(0,a)+body.replaceAll("this.rollCoin(owner)","(this.rollCoin?this.rollCoin(owner):Math.random()<0.5)")+method.slice(b);
      return;
    }
    const declaration=label==="Burned recovery"?"const burnHeads=Math.random()<0.5;":"const sleepHeads=Math.random()<0.5;";
    const forcedDeclaration=label==="Burned recovery"?"const burnHeads=this.rollCoin?this.rollCoin(owner):Math.random()<0.5;":"const sleepHeads=this.rollCoin?this.rollCoin(owner):Math.random()<0.5;";
    if(body.includes(declaration)){
      method=method.slice(0,a)+body.replace(declaration,forcedDeclaration)+method.slice(b);
      return;
    }
    const pattern=/if\s*\(\s*Math\.random\(\)\s*<\s*0\.5\s*\)\s*\{/;
    if(!pattern.test(body))throw new Error("Could not locate "+label+" coin-flip expression.");
    method=method.slice(0,a)+body.replace(pattern,"if(this.rollCoin?this.rollCoin(owner):Math.random()<0.5){")+method.slice(b);
  }
  patchBlock("if(effects.includes('Burned')){","if(inst.status==='Asleep')","Burned recovery");
  patchBlock("if(inst.status==='Asleep'){","const abilityEffect=","Asleep recovery");
  return source.slice(0,start)+method+source.slice(end);
}

function patchKnockoutPointsCoin(source){
  const startMarker="      resolveKnockoutBatch({";
  const endMarker="\n      checkKO(";
  const start=source.indexOf(startMarker),end=source.indexOf(endMarker,start+startMarker.length);
  if(start<0||end<0)throw new Error("Could not locate the Knock Out batch resolver.");
  let method=source.slice(start,end);
  const blockStart="if(card.ability?.genericEffect?.preventOpponentPointsOnKnockoutIfHeads){";
  const blockEnd="            if(attackingSide&&owner===defenderSide){";
  const a=method.indexOf(blockStart),b=method.indexOf(blockEnd,a+blockStart.length);
  if(a<0||b<0)return source;
  const block=method.slice(a,b);
  if(block.includes("this.rollCoin(owner)")){
    method=method.slice(0,a)+block.replaceAll("this.rollCoin(owner)","(this.rollCoin?this.rollCoin(owner):Math.random()<0.5)")+method.slice(b);
    return source.slice(0,start)+method+source.slice(end);
  }
  const pattern=/const heads=Math\.random\(\)<0\.5;/;
  if(!pattern.test(block))throw new Error("Knock Out points-prevention effect has no recognized coin resolver.");
  method=method.slice(0,a)+block.replace(pattern,"const heads=this.rollCoin?this.rollCoin(owner):Math.random()<0.5;")+method.slice(b);
  return source.slice(0,start)+method+source.slice(end);
}

function addSnapshotCoinState(source){
  let patched=source;
  patched=replaceExactlyOnce(patched,"          handCount: this.p.hand.length,","          handCount: this.p.hand.length,\n          itsukiNextCoinHeads: !!this.p.itsukiNextCoinHeads,\n          itsukiNextCoinHeadsTurn: Number(this.p.itsukiNextCoinHeadsTurn ?? -1),","local Itsuki coin snapshot");
  patched=replaceExactlyOnce(patched,"          points: this.o.points,","          points: this.o.points,\n          itsukiNextCoinHeads: !!this.o.itsukiNextCoinHeads,\n          itsukiNextCoinHeadsTurn: Number(this.o.itsukiNextCoinHeadsTurn ?? -1),","remote Itsuki coin snapshot");
  patched=patchMethod(patched,"      normalizeRemoteBoard(board, includeCounts = false) {","\n      applyRemoteSenderBoard(",[
    ["        const trainerBlockedUntilTurn=Number(board.trainerBlockedUntilTurn||0);","        const trainerBlockedUntilTurn=Number(board.trainerBlockedUntilTurn||0);\n        const itsukiNextCoinHeads=board.itsukiNextCoinHeads===true;\n        const itsukiNextCoinHeadsTurn=Number(board.itsukiNextCoinHeadsTurn??-1);","read Itsuki state"],
    ["           !Number.isInteger(trainerBlockedUntilTurn)||trainerBlockedUntilTurn<0||trainerBlockedUntilTurn>100000)return null;","           !Number.isInteger(trainerBlockedUntilTurn)||trainerBlockedUntilTurn<0||trainerBlockedUntilTurn>100000||\n           (board.itsukiNextCoinHeads!==undefined&&typeof board.itsukiNextCoinHeads!=='boolean')||\n           !Number.isInteger(itsukiNextCoinHeadsTurn)||itsukiNextCoinHeadsTurn< -1||itsukiNextCoinHeadsTurn>100000)return null;","validate Itsuki state"],
    ["        const clean = {","        const clean = { itsukiNextCoinHeads, itsukiNextCoinHeadsTurn,","retain Itsuki state"]
  ],"remote board normalization");
  patched=patchMethod(patched,"      applyRemoteSenderBoard(board) {","\n      applyRemoteReceiverBoard(",[
    ["        this.o.sweetsRelayUses = clean.sweetsRelayUses;","        this.o.sweetsRelayUses = clean.sweetsRelayUses;\n        this.o.itsukiNextCoinHeads=clean.itsukiNextCoinHeads;this.o.itsukiNextCoinHeadsTurn=clean.itsukiNextCoinHeadsTurn;","restore remote Itsuki state"]
  ],"remote sender application");
  patched=patchMethod(patched,"      applyRemoteReceiverBoard(board) {","\n      confirmSetup() {",[
    ["        this.p.sweetsRelayUses = clean.sweetsRelayUses;","        this.p.sweetsRelayUses = clean.sweetsRelayUses;\n        this.p.itsukiNextCoinHeads=clean.itsukiNextCoinHeads;this.p.itsukiNextCoinHeadsTurn=clean.itsukiNextCoinHeadsTurn;","restore local Itsuki state"]
  ],"remote receiver application");
  return patched;
}

export function patchA4TrainerEffects(html){
  if(typeof html!=="string")throw new TypeError("Expected HTML source text.");
  if(html.includes(PATCH_MARKER))return html;
  let patched=html;
  patched=replaceExactlyOnce(patched,"      pickRandomEnergy(types) {",[
    "      rollCoin(side){","        const board=side==='player'?this.p:this.o;",
    "        if(board?.itsukiNextCoinHeads&&Number(board.itsukiNextCoinHeadsTurn)===this.turn){board.itsukiNextCoinHeads=false;board.itsukiNextCoinHeadsTurn=-1;this.log('イツキの効果！このコイントスは必ずオモテ！');return true;}",
    "        if(board?.itsukiNextCoinHeads&&Number(board.itsukiNextCoinHeadsTurn)!==this.turn){board.itsukiNextCoinHeads=false;board.itsukiNextCoinHeadsTurn=-1;}",
    "        return Math.random()<0.5;","      },","","      pickRandomEnergy(types) {"
  ].join("\n"),"shared coin resolver");

  // Will does not affect Pokémon Checkup recovery coin flips.
  patched=replaceExactlyOnce(patched,"else if(action==='paralyzeOpponentActiveOnEvolve'){\n          const heads=Math.random()<0.5;","else if(action==='paralyzeOpponentActiveOnEvolve'){\n          const heads=this.rollCoin?this.rollCoin(side):Math.random()<0.5;","Evolved Ability coin");
  patched=patchMethod(patched,"      async resolveMisty(side, z, i) {","\n      resolveErika(",[
    ["const heads = Math.random() < 0.5;","const heads = this.rollCoin?this.rollCoin(side):Math.random()<0.5;","Misty coin"]
  ],"Misty coin resolver");
  patched=replaceExactlyOnce(patched,"if(effect?.flipCoinToPreventAttackDamage&&damage>0&&Math.random()<0.5)return 0;","if(effect?.flipCoinToPreventAttackDamage&&damage>0&&(this.rollCoin?this.rollCoin(defendingSide):Math.random()<0.5))return 0;","defensive coin");
  patched=replaceExactlyOnce(patched,"const heads=ge.action!=='applyOpponentStatusIfHeads'||Math.random()<0.5;","const heads=ge.action!=='applyOpponentStatusIfHeads'||(this.rollCoin?this.rollCoin(side):Math.random()<0.5);","generic Ability coin");
  patched=patchMethod(patched,"      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {","showDmg(",[
    ["const heads=Math.random()<0.5;","const heads=this.rollCoin?this.rollCoin(side):Math.random()<0.5;","attack state coin",4],
  ],"attack resolver");
  patched=patchAttackCoinCounterFlips(patched);
  patched=patchMethod(patched,"      resolveKnockoutBatch({","\n      checkKO(",[
    ["const remainingHp=Number(effect?.preventKnockoutIfHeadsSetHp||0);\n            if(remainingHp>0){\n              const heads=Math.random()<0.5;","const remainingHp=Number(effect?.preventKnockoutIfHeadsSetHp||0);\n            if(remainingHp>0){\n              const heads=this.rollCoin?this.rollCoin(defenderSide):Math.random()<0.5;","Knock Out prevention coin"],
    ["if(effect?.knockoutAttackerIfHeadsOnActiveKnockout&&attackingInst.hp>0){\n            const heads=Math.random()<0.5;","if(effect?.knockoutAttackerIfHeadsOnActiveKnockout&&attackingInst.hp>0){\n            const heads=this.rollCoin?this.rollCoin(defenderSide):Math.random()<0.5;","Knock Out counter coin"]
  ],"Knock Out batch");
  patched=patchKnockoutPointsCoin(patched);
  patched=patchMethod(patched,"      checkKO(defSide, z, i, isBench = false) {","\n      promote(side, bi) {",[
    ["const heads=Math.random()<0.5;","const heads=this.rollCoin?this.rollCoin(defSide):Math.random()<0.5;","single KO coin"]
  ],"single Knock Out resolver");
  patched=addSnapshotCoinState(patched);
  patched=patchMethod(patched,"      normalizeRemotePokemon(inst) {","\n      normalizeRemoteBoard(",[
    ["const effectTurnFields=['preventAttackDamageUntilTurn','attackDamageReductionUntilTurn','attackDamagePenaltyUntilTurn','attackFailureOnTailsUntilTurn','retreatBlockedUntilTurn','attackBlockedUntilTurn','attackNameBlockUntilTurn','attackCostIncreaseUntilTurn','retreatCostIncreaseUntilTurn','energyZoneAttachBlockedUntilTurn'];","const effectTurnFields=['preventAttackDamageUntilTurn','attackDamageReductionUntilTurn','attackDamagePenaltyUntilTurn','attackFailureOnTailsUntilTurn','retreatBlockedUntilTurn','attackBlockedUntilTurn','attackNameBlockUntilTurn','attackCostIncreaseUntilTurn','retreatCostIncreaseUntilTurn','energyZoneAttachBlockedUntilTurn','mikanAttackDamageReductionUntilTurn'];","validate Mikan expiry"],
    ["const attackDamageReduction=Number(inst.attackDamageReduction||0);","const mikanAttackDamageReduction=Number(inst.mikanAttackDamageReduction||0);\n        if(!Number.isInteger(mikanAttackDamageReduction)||mikanAttackDamageReduction<0||mikanAttackDamageReduction>100)return null;\n        const attackDamageReduction=Number(inst.attackDamageReduction||0);","validate Mikan amount"],
    ["abilityUsed: !!inst.abilityUsed, status, statusEffects, statusUntilTurn, ...effectTurns, attackDamageReduction, attackDamagePenalty","abilityUsed: !!inst.abilityUsed, status, statusEffects, statusUntilTurn, ...effectTurns, attackDamageReduction, mikanAttackDamageReduction, attackDamagePenalty","preserve Mikan amount"]
  ],"remote Pokémon normalization");

  patched=patchMethod(patched,"      async execTrainer(side, hIdx) {","\n      resolveIlima(",[
    ["        if(c.subType==='Tool'){","        if(effectId==='t_a4_elemental_switch'){this.beginA4ElementalSwitch(side,hIdx);return;}\n        if(effectId==='t_a4_squirtle_sprinkler'){this.resolveA4SquirtleSprinkler(side,hIdx);return;}\n        if(c.subType==='Tool'){","A4 Item pre-resolution"],
    ["const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>t.inst&&!t.inst.tool);","const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>t.inst&&!t.inst.tool);","type restricted A4 Tools"],
    ["        sound.draw();","        sound.draw();\n        if(effectId==='t_a4_silver'&&this.isOnlineP2P&&side==='player'){\n          this.render();this.syncToPeer(false);\n          try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'a4_silver'});this.beginRemoteChoiceWait('a4_silver');}\n          catch(error){ui.toast('シルバーの効果送信に失敗しました');this.endRemoteChoiceWait();}\n          return;\n        }\n        if(c.subType==='Supporter'&&effectId.startsWith('t_a4_')){await this.resolveA4TrainerSupporter(side,effectId);this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return;}","A4 Supporter pre-dispatch"]
  ],"Trainer execution");

  patched=replaceExactlyOnce(patched,"        inst.tool=id;\n        const toolHpBonus=tool.playableEffectCardId==='t_giant_cape'?20:0;","        inst.tool=id;\n        if(tool.playableEffectCardId==='t_a4_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')this.clearSpecialConditions(inst);\n        const toolHpBonus=tool.playableEffectCardId==='t_giant_cape'?20:0;","Tool attachment");
  patched=patchMethod(patched,"      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {","\n      preventFirstAttackDamage(",[
    ["        if(inst && Number(inst.attackDamageReductionUntilTurn||0)>=this.turn) damage-=Math.max(0,Number(inst.attackDamageReduction)||0);","        if(inst && Number(inst.attackDamageReductionUntilTurn||0)>=this.turn) damage-=Math.max(0,Number(inst.attackDamageReduction)||0);\n        if(CARD_MAP[inst?.tool]?.playableEffectCardId==='t_a4_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')damage-=10;","Steel Apron reduction"]
  ],"damage defenses");
patched=patchMethod(patched,"      attackDamageWithActiveWeakness(inst, amount, attackerType=null, attackerIsEx=false, ignoreWeakness=false) {","\n      calcDamagePreview(",[
    ["      attackDamageWithActiveWeakness(inst, amount, attackerType=null, attackerIsEx=false, ignoreWeakness=false) {","      attackDamageWithActiveWeakness(inst, amount, attackerType=null, attackerIsEx=false, ignoreWeakness=false, attackerSide=null) {","accept attacker side"],
    ["const final=this.attackDamageAfterDefenses(inst,rawDamage,attackerType,attackerIsEx);","const final=this.attackDamageAfterDefenses(inst,rawDamage,attackerType,attackerIsEx,attackerSide);","pass attacker side"]
  ],"attack damage with weakness side");
  patched=patchMethod(patched,"      calcDamagePreview(attInst, atk, defInst, side) {","resolveMoltresAbility(",[
    ["const final=this.attackDamageAfterDefenses(defInst,dmg,attC.type,attC.isEx);","const final=this.attackDamageAfterDefenses(defInst,dmg,attC.type,attC.isEx,side);","pass side to Active attack mitigation"]
  ],"attack damage preview side");
  patched=patchMethod(patched,"      applyOpponentBenchDamage(side, benchIndices, amount, attackerType=null, attackerIsEx=false, sourceLabel='ワザの効果') {","resolveKnockoutBatch(",[
    ["const baseDamage=this.attackDamageAfterDefenses(target,Number(amount)||0,attackerType,attackerIsEx);","const baseDamage=this.attackDamageAfterDefenses(target,Number(amount)||0,attackerType,attackerIsEx,side);","pass side to Bench attack mitigation"]
  ],"opponent Bench damage side");
  patched=patchMethod(patched,"      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {","\n      showDmg(",[
    ["this.attackDamageAfterDefenses(inst,genericBenchDamage,attC.type,attC.isEx)","this.attackDamageAfterDefenses(inst,genericBenchDamage,attC.type,attC.isEx,side)","Bench target scoring"],
    ["this.attackDamageAfterDefenses(b,20,attC.type,attC.isEx)","this.attackDamageAfterDefenses(b,20,attC.type,attC.isEx,side)","Bench flat attack damage"],
    ["this.attackDamageAfterDefenses(b,genericBenchAllDamage,attC.type,attC.isEx)","this.attackDamageAfterDefenses(b,genericBenchAllDamage,attC.type,attC.isEx,side)","Bench-wide attack damage"],
    ["this.attackDamageWithActiveWeakness(target,targetRawDamage,attC.type,attC.isEx,!!ge.ignoreWeakness)","this.attackDamageWithActiveWeakness(target,targetRawDamage,attC.type,attC.isEx,!!ge.ignoreWeakness,side)","targeted attack damage"],
    ["this.attackDamageWithActiveWeakness(target.inst,baseDamage,attC.type,attC.isEx,!!ge.ignoreWeakness)","this.attackDamageWithActiveWeakness(target.inst,baseDamage,attC.type,attC.isEx,!!ge.ignoreWeakness,side)","random attack damage"]
  ],"attack mitigation side");
  patched=patchMethod(patched,"      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {","\n      preventFirstAttackDamage(",[
    ["      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {","      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false, attackerSide=null) {","accept attacker side"],
    ["        if(CARD_MAP[inst?.tool]?.playableEffectCardId==='t_a4_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')damage-=10;","        const sourceSide=attackerSide||this.resolvingAttackSide||null,targetSide=this.p?.active===inst||this.p?.bench?.includes(inst)?'player':'opp';\n        const opponentAttack=!!sourceSide&&sourceSide!==targetSide;\n        if(opponentAttack&&CARD_MAP[inst?.tool]?.playableEffectCardId==='t_a4_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')damage-=10;\n        if(opponentAttack&&Number(inst?.mikanAttackDamageReductionUntilTurn||0)>=this.turn)damage-=Math.max(0,Number(inst.mikanAttackDamageReduction)||0);","limit both reductions to opponent attacks"]
  ],"A4 opponent-attack mitigation");
  patched=patchMethod(patched,"      applySpecialCondition(inst, condition) {","\n      clearSpecialConditions(",[
    ["        if(ownEffect.preventSpecialConditions||teamConditionGuard||(condition==='Asleep'&&ownEffect.cannotBeAsleep))return false;","        if(ownEffect.preventSpecialConditions||teamConditionGuard||(condition==='Asleep'&&ownEffect.cannotBeAsleep))return false;\n        if(CARD_MAP[inst.tool]?.playableEffectCardId==='t_a4_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')return false;","Steel Apron immunity"]
  ],"Special Condition application");
  patched=patchMethod(patched,"      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {","\n      showDmg(",[
    ["          opp.active.hp -= damageToApply;","          opp.active.hp -= damageToApply;\n          if(opp.active===defendingInst&&typeof this.resolveA4DarkPendant==='function')this.resolveA4DarkPendant(side,defendingInst);","Dark Pendant attack-damage trigger"]
  ],"attack damage application");

  patched=patchMethod(patched,"      resolveKnockoutBatch({","\n      checkKO(",[
    ["            boards[owner].discard.push(...(inst.under||[]),inst.cardId,...(inst.tool?[inst.tool]:[]));\n            inst.tool=null;",
     "            const returnedStack=[...(inst.under||[]),inst.cardId].filter(cardId=>CARD_MAP[cardId]?.category==='Pokemon');\n            const rescueTool=afterAttack&&attackingSide&&owner===defenderSide&&CARD_MAP[inst.tool]?.playableEffectCardId==='t_a4_rescue_scarf';\n            const canRescue=rescueTool&&boards[owner].hand.length+returnedStack.length<=10;\n            if(canRescue){\n              if(owner==='opp'&&this.isOnlineP2P&&attackingSide==='player'){\n                boards[owner].hand.push(...returnedStack.map(()=>null));\n                try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'a4_rescue_scarf',cardIds:returnedStack});}catch(error){console.warn('[Pokepoke DX] Rescue Scarf remote hand sync failed:',error);}\n              }else boards[owner].hand.push(...returnedStack);\n              if(inst.tool)boards[owner].discard.push(inst.tool);\n              this.log('レスキュースカーフの効果！きぜつしたポケモンをトラッシュせず、手札にもどした！');\n            }else boards[owner].discard.push(...(inst.under||[]),inst.cardId,...(inst.tool?[inst.tool]:[]));\n            inst.tool=null;",
     "Rescue Scarf Knock Out handling"]
  ],"Knock Out batch");

  patched=patchMethod(patched,"      receiveRemoteEffect(msg) {","\n      receiveRemoteState(",[
    ["        }\n      },","        }\n        if(msg.effect==='a4_silver'){\n          try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'a4_silver_reveal',cardIds:[...this.p.hand]});}\n          catch(error){this.localBoardRevision++;this.render();this.sendBoardAck({effectDone:'a4_silver'});}\n        }\n        if(msg.effect==='a4_silver_reveal')this.openA4SilverRemoteChoice(msg.cardIds);\n        if(msg.effect==='a4_silver_discard'){\n          const id=String(msg.cardId||''),index=this.p.hand.indexOf(id);\n          if(index>=0&&CARD_MAP[id]?.category==='Trainer'&&CARD_MAP[id]?.subType==='Supporter'){this.p.hand.splice(index,1);this.p.deck=this.shuffle([...(this.p.deck||[]),id]);this.log('シルバーの効果！'+getCardDisplayName(CARD_MAP[id])+'を山札にもどした！');}\n          this.localBoardRevision++;this.render();this.sendBoardAck({effectDone:'a4_silver'});\n        }\n        if(msg.effect==='a4_rescue_scarf'){\n          const returned=Array.isArray(msg.cardIds)?msg.cardIds.filter(id=>CARD_MAP[id]?.category==='Pokemon'):[];\n          if(returned.length&&this.p.hand.length+returned.length<=10)this.p.hand.push(...returned);\n          this.log('レスキュースカーフの効果！きぜつしたポケモンが手札にもどった！');this.localBoardRevision++;this.render();this.sendBoardAck();\n        }\n      },","remote A4 effects"]
  ],"remote effect receiver");
  patched=replaceExactlyOnce(patched,"        if (msg.effectDone === 'sabrina' && this.pendingRemoteChoice === 'sabrina') this.endRemoteChoiceWait();","        if (msg.effectDone === 'sabrina' && this.pendingRemoteChoice === 'sabrina') this.endRemoteChoiceWait();\n        if (msg.effectDone === 'a4_silver' && this.pendingRemoteChoice === 'a4_silver') this.endRemoteChoiceWait();","Silver acknowledgement");
  patched=replaceExactlyOnce(patched,"      resolveOpponentActiveSwitch(",A4_HELPERS+"\n      resolveOpponentActiveSwitch(","A4 Trainer helper methods");
  patched+="\n"+PATCH_MARKER+"\n";return patched;
}
export { PATCH_MARKER };
