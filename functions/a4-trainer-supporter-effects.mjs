const MARKER = "/* A4 Trainer Supporter gameplay patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

function patchMethod(source, startMarker, endMarker, replacements, label) {
  const start = source.indexOf(startMarker);
  if (start < 0) throw new Error("Could not find " + label + " method.");
  const end = source.indexOf(endMarker, start);
  if (end < 0) throw new Error("Could not find end of " + label + " method.");
  let method = source.slice(start, end);
  for (const [needle, replacement, description] of replacements) {
    method = replaceExactlyOnce(method, needle, replacement, label + ": " + description);
  }
  return source.slice(0, start) + method + source.slice(end);
}

const SUPPORTER_HELPERS = [
  "      flipCoin(side) {",
  "        const board=side==='player'?this.p:this.o;",
  "        if(board?.nextCoinFlipGuaranteedHeads===true){",
  "          board.nextCoinFlipGuaranteedHeads=false;",
  "          return true;",
  "        }",
  "        return Math.random()<0.5;",
  "      },",
  "      async resolveFisherman(side, trainerId) {",
  "        const board=side==='player'?this.p:side==='opp'?this.o:null;",
  "        const handIndex=board?.hand?.indexOf(trainerId)??-1;",
  "        if(this.over||this.phase!=='play'||this.currentSide!==side||handIndex<0||!this.canUseSupporter(side))return false;",
  "        board.hand.splice(handIndex,1);board.discard.push(trainerId);board.supporterUsed=true;",
  "        const session=this.sessionId;",
  "        const results=[this.flipCoin(side),this.flipCoin(side),this.flipCoin(side)];",
  "        const heads=results.filter(Boolean).length;",
  "        if(side==='player'){",
  "          this.actionLocked=true;this.render();",
  "          try{await this.playCoinTossSequence('釣り人のコイントス！','コインを3回投げる！',results);}",
  "          finally{if(session===this.sessionId&&!this.over)this.actionLocked=false;}",
  "          if(this.over||session!==this.sessionId)return false;",
  "        }",
  "        let recovered=0;",
  "        for(let roll=0;roll<heads&&board.hand.length<10;roll++){",
  "          const candidates=board.discard.map((id,index)=>({id,index})).filter(item=>CARD_MAP[item.id]?.category==='Pokemon'&&CARD_MAP[item.id]?.type==='Water');",
  "          if(!candidates.length)break;",
  "          const selected=candidates[Math.floor(Math.random()*candidates.length)];",
  "          board.discard.splice(selected.index,1);board.hand.push(selected.id);recovered++;",
  "        }",
  "        this.log('釣り人！コイントスはオモテ'+heads+'回。トラッシュから水ポケモンを'+recovered+'枚手札にもどした！');",
  "        this.render();",
  "        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);",
  "        return true;",
  "      },",
  "      resolveMountainMan(side, trainerId) {",
  "        const board=side==='player'?this.p:side==='opp'?this.o:null;",
  "        const handIndex=board?.hand?.indexOf(trainerId)??-1;",
  "        if(this.over||this.phase!=='play'||this.currentSide!==side||handIndex<0||!this.canUseSupporter(side))return false;",
  "        const fightingCount=[board.active,...(board.bench||[])].filter(inst=>inst&&CARD_MAP[inst.cardId]?.type==='Fighting').length;",
  "        const count=Math.min(fightingCount,board.deck.length);",
  "        board.hand.splice(handIndex,1);board.discard.push(trainerId);board.supporterUsed=true;",
  "        if(count<=1||side!=='player'){",
  "          this.log(count?'やまおとこ！山札の上から'+count+'枚を確認した。':'やまおとこ！並べ替えるカードはありません。');",
  "          this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);",
  "          return true;",
  "        }",
  "        this.pendingMountainManOrder={session:this.sessionId,side,trainerId,count,top:board.deck.slice(0,count),remaining:board.deck.slice(0,count),ordered:[]};",
  "        this.actionLocked=true;this.render();this.openMountainManOrderPicker();",
  "        return true;",
  "      },",
  "      openMountainManOrderPicker() {",
  "        const pending=this.pendingMountainManOrder;",
  "        if(!pending||pending.session!==this.sessionId||!pending.remaining.length)return false;",
  "        const html=pending.remaining.map((id,index)=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex flex-col items-center\" onclick=\"ui.closeSelectModal();battle.chooseMountainManTop('+index+');\">'+ui.renderMiniCard(id)+'<span class=\"text-xs font-bold mt-1\">このカードを次の上に置く</span></button>').join('');",
  "        ui.openSelectModal('やまおとこ：山札の上に戻す順番を選択（残り'+pending.remaining.length+'枚）','<div class=\"grid grid-cols-2 gap-2 max-h-[60vh] overflow-auto\">'+html+'</div>',true);",
  "        return true;",
  "      },",
  "      chooseMountainManTop(index) {",
  "        const pending=this.pendingMountainManOrder;",
  "        if(!pending||pending.session!==this.sessionId||pending.side!=='player'||this.over)return false;",
  "        const selectedIndex=Number(index);",
  "        if(!Number.isInteger(selectedIndex)||selectedIndex<0||selectedIndex>=pending.remaining.length)return false;",
  "        pending.ordered.push(pending.remaining.splice(selectedIndex,1)[0]);",
  "        if(pending.remaining.length){this.openMountainManOrderPicker();return true;}",
  "        const board=this.p;",
  "        const unchanged=pending.top.every((id,i)=>board.deck[i]===id);",
  "        if(!unchanged){",
  "          this.pendingMountainManOrder=null;this.actionLocked=false;",
  "          this.log('やまおとこ：山札が変化したため、並べ替えを取り消しました。');this.render();return false;",
  "        }",
  "        board.deck.splice(0,pending.count,...pending.ordered);",
  "        this.pendingMountainManOrder=null;this.actionLocked=false;",
  "        this.log('やまおとこ！山札の上から'+pending.count+'枚を好きな順番に並べ替えて戻した！');",
  "        this.render();if(this.isOnlineP2P)this.syncToPeer(false);",
  "        return true;",
  "      },",
  "      resolveSilver(side, trainerId) {",
  "        const board=side==='player'?this.p:side==='opp'?this.o:null;",
  "        const handIndex=board?.hand?.indexOf(trainerId)??-1;",
  "        if(this.over||this.phase!=='play'||this.currentSide!==side||handIndex<0||!this.canUseSupporter(side))return false;",
  "        if(side==='player'&&this.isOnlineP2P&&(!onlineLobby.conn||onlineLobby.conn.open===false)){ui.toast('相手との通信が確立していません');return false;}",
  "        board.hand.splice(handIndex,1);board.discard.push(trainerId);board.supporterUsed=true;sound.draw();",
  "        if(side==='player'&&this.isOnlineP2P){",
  "          this.silverRequestSequence=Number(this.silverRequestSequence||0)+1;",
  "          const requestId=String(this.sessionId)+':'+String(this.turn)+':'+trainerId+':'+String(this.silverRequestSequence);",
  "          this.pendingSilverRequest={session:this.sessionId,requestId,stage:'waiting-hand',cards:[]};",
  "          this.render();this.syncToPeer(false);this.beginRemoteChoiceWait('silver');",
  "          try{onlineLobby.conn.send({type:'REMOTE_EFFECT',effect:'silver_request',requestId});}",
  "          catch(error){this.pendingSilverRequest=null;this.endRemoteChoiceWait();ui.toast('シルバーの手札公開を要求できませんでした');this.render();return false;}",
  "          return true;",
  "        }",
  "        if(side==='player'){",
  "          this.pendingSilverLocal={session:this.sessionId,actorSide:side,targetSide:'opp'};",
  "          this.actionLocked=true;this.render();this.openSilverLocalChoice();return true;",
  "        }",
  "        const target=this.p;",
  "        const candidates=target.hand.map((id,index)=>({id,index})).filter(item=>CARD_MAP[item.id]?.category==='Trainer'&&CARD_MAP[item.id]?.subType==='Supporter');",
  "        if(candidates.length){",
  "          const selected=candidates[Math.floor(Math.random()*candidates.length)];",
  "          target.hand.splice(selected.index,1);target.deck=this.shuffle([...target.deck,selected.id]);",
  "          this.log('相手のシルバー！手札からサポート「'+getCardDisplayName(CARD_MAP[selected.id])+'」を山札にもどされた！');",
  "        }else this.log('相手のシルバー！手札を公開したが、山札にもどせるサポートはなかった。');",
  "        this.render();return true;",
  "      },",
  "      openSilverLocalChoice() {",
  "        const pending=this.pendingSilverLocal;",
  "        if(!pending||pending.session!==this.sessionId)return false;",
  "        const board=pending.targetSide==='player'?this.p:this.o;",
  "        const cards=board.hand.map((id,index)=>({id,index}));",
  "        const hasSupporter=cards.some(item=>CARD_MAP[item.id]?.category==='Trainer'&&CARD_MAP[item.id]?.subType==='Supporter');",
  "        const html=cards.map(item=>{",
  "          const canSelect=CARD_MAP[item.id]?.category==='Trainer'&&CARD_MAP[item.id]?.subType==='Supporter';",
  "          const cardHtml=ui.renderMiniCard(item.id);",
  "          return canSelect",
  "            ?'<button class=\"p-2 rounded-xl border bg-white hover:bg-amber-50 flex flex-col items-center\" onclick=\"ui.closeSelectModal();battle.chooseSilverReturnLocal('+item.index+');\">'+cardHtml+'<span class=\"text-xs font-bold mt-1\">山札にもどす</span></button>'",
  "            :'<div class=\"p-2 rounded-xl border bg-slate-50 flex flex-col items-center\">'+cardHtml+'<span class=\"text-xs text-slate-400 mt-1\">選択対象外</span></div>';",
  "        }).join('')||'<p class=\"col-span-2 text-center text-sm text-slate-500\">相手の手札はありません。</p>';",
  "        if(!hasSupporter){",
  "          this.pendingSilverLocal=null;this.actionLocked=false;this.render();",
  "          ui.openSelectModal('シルバー：相手の手札を公開','<div class=\"grid grid-cols-2 gap-2 max-h-[60vh] overflow-auto\">'+html+'</div><p class=\"text-center text-sm mt-2\">山札にもどせるサポートはありません。</p>');",
  "          return true;",
  "        }",
  "        ui.openSelectModal('シルバー：相手の手札から山札にもどすサポートを選択','<div class=\"grid grid-cols-2 gap-2 max-h-[60vh] overflow-auto\">'+html+'</div>',true);",
  "        return true;",
  "      },",
  "      chooseSilverReturnLocal(index) {",
  "        const pending=this.pendingSilverLocal;",
  "        if(!pending||pending.session!==this.sessionId||this.over)return false;",
  "        const board=pending.targetSide==='player'?this.p:this.o;",
  "        const selectedIndex=Number(index),cardId=board.hand?.[selectedIndex];",
  "        if(!Number.isInteger(selectedIndex)||selectedIndex<0||!cardId||CARD_MAP[cardId]?.category!=='Trainer'||CARD_MAP[cardId]?.subType!=='Supporter'){",
  "          ui.toast('山札にもどすサポートを選び直してください');return false;",
  "        }",
  "        board.hand.splice(selectedIndex,1);board.deck=this.shuffle([...board.deck,cardId]);",
  "        this.pendingSilverLocal=null;this.actionLocked=false;",
  "        this.log('シルバー！相手の手札からサポート「'+getCardDisplayName(CARD_MAP[cardId])+'」を公開し、山札にもどした！');",
  "        this.render();return true;",
  "      },",
  "      openSilverRemoteChoice(msg) {",
  "        const pending=this.pendingSilverRequest;",
  "        if(!pending||pending.session!==this.sessionId||pending.requestId!==msg?.requestId||pending.stage!=='waiting-hand')return false;",
  "        this.endRemoteChoiceWait();",
  "        if(!Array.isArray(msg.cards)||msg.cards.length>10||msg.cards.some(id=>typeof id!=='string'||!CARD_MAP[id])){",
  "          this.pendingSilverRequest=null;ui.toast('公開された相手の手札データが不正です');this.render();return false;",
  "        }",
  "        pending.cards=[...msg.cards];pending.stage='choosing';this.actionLocked=true;this.render();",
  "        const html=pending.cards.map((id,index)=>{",
  "          const canSelect=CARD_MAP[id]?.category==='Trainer'&&CARD_MAP[id]?.subType==='Supporter';",
  "          const cardHtml=ui.renderMiniCard(id);",
  "          return canSelect",
  "            ?'<button class=\"p-2 rounded-xl border bg-white hover:bg-amber-50 flex flex-col items-center\" onclick=\"ui.closeSelectModal();battle.requestSilverReturn('+JSON.stringify(pending.requestId)+','+index+','+JSON.stringify(id)+');\">'+cardHtml+'<span class=\"text-xs font-bold mt-1\">山札にもどす</span></button>'",
  "            :'<div class=\"p-2 rounded-xl border bg-slate-50 flex flex-col items-center\">'+cardHtml+'<span class=\"text-xs text-slate-400 mt-1\">選択対象外</span></div>';",
  "        }).join('')||'<p class=\"col-span-2 text-center text-sm text-slate-500\">相手の手札はありません。</p>';",
  "        const hasSupporter=pending.cards.some(id=>CARD_MAP[id]?.category==='Trainer'&&CARD_MAP[id]?.subType==='Supporter');",
  "        if(!hasSupporter){",
  "          this.pendingSilverRequest=null;this.actionLocked=false;this.render();",
  "          ui.openSelectModal('シルバー：相手の手札を公開','<div class=\"grid grid-cols-2 gap-2 max-h-[60vh] overflow-auto\">'+html+'</div><p class=\"text-center text-sm mt-2\">山札にもどせるサポートはありません。</p>');",
  "          return true;",
  "        }",
  "        ui.openSelectModal('シルバー：相手の手札から山札にもどすサポートを選択','<div class=\"grid grid-cols-2 gap-2 max-h-[60vh] overflow-auto\">'+html+'</div>',true);",
  "        return true;",
  "      },",
  "      requestSilverReturn(requestId, index, cardId) {",
  "        const pending=this.pendingSilverRequest;",
  "        const selectedIndex=Number(index);",
  "        if(!pending||pending.session!==this.sessionId||pending.requestId!==requestId||pending.stage!=='choosing'||",
  "          !Number.isInteger(selectedIndex)||selectedIndex<0||pending.cards[selectedIndex]!==cardId||",
  "          CARD_MAP[cardId]?.category!=='Trainer'||CARD_MAP[cardId]?.subType!=='Supporter')return false;",
  "        pending.stage='waiting-return';this.beginRemoteChoiceWait('silver-return');",
  "        try{onlineLobby.conn.send({type:'REMOTE_EFFECT',effect:'silver_return_request',requestId,index:selectedIndex,cardId});}",
  "        catch(error){this.pendingSilverRequest=null;this.endRemoteChoiceWait();ui.toast('シルバーの選択を相手に送信できませんでした');this.render();return false;}",
  "        return true;",
  "      },",
  ""
].join("\n");

export function patchA4TrainerSupporterEffects(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  let patched = html;

  patched = replaceExactlyOnce(
    patched,
    "\n      resolveIlima(",
    "\n" + SUPPORTER_HELPERS + "\n      resolveIlima(",
    "A4 Trainer Supporter helper insertion"
  );

  patched = patchMethod(patched,
    "      async execTrainer(side, hIdx) {",
    "\n      resolveIlima(",
    [[
      "        s.hand.splice(hIdx, 1); s.discard.push(id);\n        if (c.subType === 'Supporter') s.supporterUsed = true;\n        sound.draw();",
      "        if(effectId==='t_itsuki'){s.hand.splice(hIdx,1);s.discard.push(id);s.supporterUsed=true;s.nextCoinFlipGuaranteedHeads=true;sound.draw();this.log('イツキ！この番、自分が次に投げるコインは必ずオモテ！');this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return;}\n" +
      "        if(effectId==='t_fisherman'){await this.resolveFisherman(side,id);return;}\n" +
      "        if(effectId==='t_mountain_man'){this.resolveMountainMan(side,id);return;}\n" +
      "        if(effectId==='t_silver'){this.resolveSilver(side,id);return;}\n" +
      "        s.hand.splice(hIdx, 1); s.discard.push(id);\n        if (c.subType === 'Supporter') s.supporterUsed = true;\n        sound.draw();",
      "route Itsuki, Fisherman, Mountain Man and Silver through their dedicated battle resolvers"
    ]],
    "A4 Trainer execution");

  patched = patchMethod(patched,
    "      initSide(deckIds, energyTypes, name, autoPlace = false) {",
    "\n      startBattle(cfg) {",
    [[
      "          lastKOByOpponentAttack: {turn:-1,types:[]}, sweetsRelayUsedTurn: -1, sweetsRelayUses: 0,",
      "          lastKOByOpponentAttack: {turn:-1,types:[]}, sweetsRelayUsedTurn: -1, sweetsRelayUses: 0,\n          nextCoinFlipGuaranteedHeads: false,",
      "initialize the one-coin Itsuki effect on each side"
    ]],
    "side initialization");

  patched = patchMethod(patched,
    "      getLocalBoardSnapshot() {",
    "\n      getRemoteShadowSnapshot() {",
    [[
      "          sweetsRelayUses: Number(this.p.sweetsRelayUses||0),",
      "          sweetsRelayUses: Number(this.p.sweetsRelayUses||0),\n          nextCoinFlipGuaranteedHeads: this.p.nextCoinFlipGuaranteedHeads===true,",
      "include the local Itsuki flag in online board snapshots"
    ]],
    "local board snapshot");

  patched = patchMethod(patched,
    "      getRemoteShadowSnapshot() {",
    "\n      normalizeRemotePokemon(inst) {",
    [[
      "          sweetsRelayUses: Number(this.o.sweetsRelayUses||0),",
      "          sweetsRelayUses: Number(this.o.sweetsRelayUses||0),\n          nextCoinFlipGuaranteedHeads: this.o.nextCoinFlipGuaranteedHeads===true,",
      "include the remote shadow Itsuki flag in online board snapshots"
    ]],
    "remote shadow snapshot");

  patched = patchMethod(patched,
    "      normalizeRemoteBoard(board, includeCounts = false) {",
    "\n      applyRemoteSenderBoard(board) {",
    [
      [
        "        const rawKO=board.lastKOByOpponentAttack&&typeof board.lastKOByOpponentAttack==='object'?board.lastKOByOpponentAttack:{};",
        "        if(board.nextCoinFlipGuaranteedHeads!=null&&typeof board.nextCoinFlipGuaranteedHeads!=='boolean')return null;\n        const nextCoinFlipGuaranteedHeads=board.nextCoinFlipGuaranteedHeads===true;\n        const rawKO=board.lastKOByOpponentAttack&&typeof board.lastKOByOpponentAttack==='object'?board.lastKOByOpponentAttack:{};",
        "validate the remote one-coin flag"
      ],
      [
        "          lastKOByOpponentAttack:{turn:koTurn,types:[...new Set(koTypes)]}, sweetsRelayUsedTurn, sweetsRelayUses };",
        "          lastKOByOpponentAttack:{turn:koTurn,types:[...new Set(koTypes)]}, sweetsRelayUsedTurn, sweetsRelayUses, nextCoinFlipGuaranteedHeads };",
        "preserve the validated Itsuki flag in normalized boards"
      ]
    ],
    "remote board normalization");

  patched = patchMethod(patched,
    "      applyRemoteSenderBoard(board) {",
    "\n      applyRemoteReceiverBoard(board) {",
    [[
      "        this.o.sweetsRelayUses = clean.sweetsRelayUses;",
      "        this.o.sweetsRelayUses = clean.sweetsRelayUses;\n        this.o.nextCoinFlipGuaranteedHeads = clean.nextCoinFlipGuaranteedHeads;",
      "apply the remote side's pending Itsuki coin"
    ]],
    "remote sender board application");

  patched = patchMethod(patched,
    "      applyRemoteReceiverBoard(board) {",
    "\n      confirmSetup() {",
    [[
      "        this.p.sweetsRelayUses = clean.sweetsRelayUses;",
      "        this.p.sweetsRelayUses = clean.sweetsRelayUses;\n        this.p.nextCoinFlipGuaranteedHeads = clean.nextCoinFlipGuaranteedHeads;",
      "apply the local side's pending Itsuki coin"
    ]],
    "remote receiver board application");

  patched = patchMethod(patched,
    "      startTurn(side) {",
    "\n      endTurn() {",
    [[
      "        this.currentSide = side;",
      "        const previousBoard=side==='player'?this.o:this.p;\n        if(previousBoard)previousBoard.nextCoinFlipGuaranteedHeads=false;\n        this.currentSide = side;",
      "expire the previous side's unused Itsuki guarantee when the next turn begins"
    ]],
    "turn start");

  patched = patchMethod(patched,
    "      endTurn() {",
    "\n      clickEnergyOrb(",
    [[
      "        if (this.isOnlineP2P) {",
      "        this.p.nextCoinFlipGuaranteedHeads=false;\n        if (this.isOnlineP2P) {",
      "expire the player's unused Itsuki guarantee when their turn ends"
    ]],
    "turn end");

  patched = patchMethod(patched,
    "      resolveOnEvolveAbility(side,z,i,useEffect=null,targetZone=null,targetIndex=null) {",
    "\n      evolveCard(",
    [[
      "const heads=Math.random()<0.5;",
      "const heads=this.flipCoin(side);",
      "route on-evolve Ability coin flips through the Itsuki-aware helper"
    ]],
    "on-evolve Ability coin flip");

  patched = patchMethod(patched,
    "      resolveOnBenchAbility(side,benchIndex,useEffect=null) {",
    "\n      playHandCard(",
    [[
      "const heads=ge.action!=='applyOpponentStatusIfHeads'||Math.random()<0.5;",
      "const heads=ge.action!=='applyOpponentStatusIfHeads'||this.flipCoin(side);",
      "route on-Bench Ability coin flips through the Itsuki-aware helper"
    ]],
    "on-Bench Ability coin flip");

  patched = patchMethod(patched,
    "      async resolveMisty(side, z, i) {",
    "\n      resolveErika(",
    [[
      "const heads = Math.random() < 0.5;",
      "const heads = this.flipCoin(side);",
      "route Trainer coin flips through the Itsuki-aware helper"
    ]],
    "Misty coin flips");

  patched = patchMethod(patched,
    "      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {",
    "\n      preventFirstAttackDamage(",
    [[
      "if(effect?.flipCoinToPreventAttackDamage&&damage>0&&Math.random()<0.5)return 0;",
      "if(effect?.flipCoinToPreventAttackDamage&&damage>0&&this.flipCoin(defendingSide))return 0;",
      "route passive Ability coin flips through the defending side's Itsuki flag"
    ]],
    "passive Ability coin flip");

  patched = patchMethod(patched,
    "      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {",
    "\n      showDmg(",
    [
      [
        "if(Math.random()<0.5)coinHeads++;else tails=true;",
        "if(this.flipCoin(side))coinHeads++;else tails=true;",
        "route attack coin-until-tails flips through the attacker's Itsuki flag"
      ],
      [
        "if(Math.random()<0.5) coinHeads++;",
        "if(this.flipCoin(side)) coinHeads++;",
        "route fixed-count attack coin flips through the attacker's Itsuki flag"
      ]
    ],
    "attack coin flips");

  patched = patchMethod(patched,
    "      resolveKnockoutBatch({attackingSide=null,attackingInst=null,defendingInst=null,nextSide=null,afterAttack=false,afterCheckup=false}={}) {",
    "\n      checkKO(",
    [[
      "            boards[owner].discard.push(...(inst.under||[]),inst.cardId,...(inst.tool?[inst.tool]:[]));\n            inst.tool=null;",
      "            const rescueScarfReturn=!!(attackingSide&&owner===defenderSide&&CARD_MAP[inst.tool]?.playableEffectCardId==='t_rescue_scarf');\n" +
      "            if(rescueScarfReturn){boards[owner].hand.push(inst.cardId);boards[owner].discard.push(...(inst.under||[]),...(inst.tool?[inst.tool]:[]));this.log(getCardDisplayName(card)+'はレスキュースカーフの効果で手札にもどった！');}\n" +
      "            else boards[owner].discard.push(...(inst.under||[]),inst.cardId,...(inst.tool?[inst.tool]:[]));\n" +
      "            inst.tool=null;",
      "return only a Pokémon Knocked Out by the opponent's attack to its owner's hand with Rescue Scarf"
    ]],
    "batch Rescue Scarf Knock Out handling");

  patched = patchMethod(patched,
    "      checkKO(defSide, z, i, isBench = false) {",
    "\n      promote(",
    [[
      "        def.discard.push(...(inst.under || []), inst.cardId, ...(inst.tool ? [inst.tool] : []));\n        inst.tool=null;",
      "        const rescueScarfReturn=knockedOutByOpponentAttack&&CARD_MAP[inst.tool]?.playableEffectCardId==='t_rescue_scarf';\n" +
      "        if(rescueScarfReturn){def.hand.push(inst.cardId);def.discard.push(...(inst.under||[]),...(inst.tool?[inst.tool]:[]));this.log(getCardDisplayName(c)+'はレスキュースカーフの効果で手札にもどった！');}\n" +
      "        else def.discard.push(...(inst.under||[]),inst.cardId,...(inst.tool?[inst.tool]:[]));\n" +
      "        inst.tool=null;",
      "return the Knocked Out Pokémon in the legacy resolver while discarding its attachments"
    ]],
    "legacy Rescue Scarf Knock Out handling");

  patched = patchMethod(patched,
    "      receiveRemoteEffect(msg) {",
    "\n      receiveRemoteState(",
    [[
      "        } else if (msg.effect === 'sabrina') {",
      "        } else if(msg.effect==='silver_request'){\n" +
      "          if(typeof msg.requestId==='string'&&msg.requestId.length<=160){\n" +
      "            try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'silver_hand',requestId:msg.requestId,cards:[...(this.p?.hand||[])]});}\n" +
      "            catch(error){ui.toast('シルバーの手札公開を送信できませんでした');}\n" +
      "          }\n" +
      "        } else if(msg.effect==='silver_hand'){\n" +
      "          this.openSilverRemoteChoice(msg);\n" +
      "        } else if(msg.effect==='silver_return_request'){\n" +
      "          const requestId=typeof msg.requestId==='string'?msg.requestId:'';\n" +
      "          const index=Number(msg.index),cardId=msg.cardId;\n" +
      "          const valid=requestId.length>0&&requestId.length<=160&&Number.isInteger(index)&&index>=0&&\n" +
      "            this.p?.hand?.[index]===cardId&&CARD_MAP[cardId]?.category==='Trainer'&&CARD_MAP[cardId]?.subType==='Supporter';\n" +
      "          if(valid){this.p.hand.splice(index,1);this.p.deck=this.shuffle([...this.p.deck,cardId]);this.log('シルバーの効果で、サポート「'+getCardDisplayName(CARD_MAP[cardId])+'」を山札にもどした！');}\n" +
      "          this.localBoardRevision++;this.render();this.sendBoardAck({effectDone:'silver'});\n" +
      "          try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'silver_returned',requestId,success:valid});}\n" +
      "          catch(error){ui.toast('シルバーの解決結果を送信できませんでした');}\n" +
      "        } else if(msg.effect==='silver_returned'){\n" +
      "          const pending=this.pendingSilverRequest;\n" +
      "          if(pending&&pending.session===this.sessionId&&pending.requestId===msg.requestId&&pending.stage==='waiting-return'){\n" +
      "            this.endRemoteChoiceWait();this.pendingSilverRequest=null;\n" +
      "            this.log(msg.success===true?'シルバー！相手の手札からサポートを山札にもどした！':'シルバー：相手の手札が変化していたため、選択を取り消しました。');\n" +
      "            this.render();\n" +
      "          }\n" +
      "        } else if (msg.effect === 'sabrina') {",
      "add validated P2P reveal, choice and return messages for Silver"
    ]],
    "remote Silver effect protocol");

  patched = replaceExactlyOnce(
    patched,
    "        this.pendingGustChoice = null; this.pendingRemoteChoice = null; clearTimeout(this.remoteChoiceTimer);",
    "        this.pendingGustChoice = null; this.pendingRemoteChoice = null; this.pendingMountainManOrder=null; this.pendingSilverLocal=null; this.pendingSilverRequest=null; this.silverRequestSequence=0; clearTimeout(this.remoteChoiceTimer);",
    "reset temporary A4 Trainer choices at battle start"
  );

  patched += "\n" + MARKER + "\n";
  return patched;
}

export { MARKER };
