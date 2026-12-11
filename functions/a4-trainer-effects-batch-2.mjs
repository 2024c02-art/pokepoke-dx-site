const PATCH_MARKER = "/* A4 Trainer effects batch 2 runtime v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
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

export function patchA4TrainerEffectsBatch2(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  let patched = html;

  patched = patchMethod(
    patched,
    "      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false, attackingSide=null) {",
    "\n      preventFirstAttackDamage(",
    [[
      "        if(inst && Number(inst.attackDamageReductionUntilTurn||0)>=this.turn) damage-=Math.max(0,Number(inst.attackDamageReduction)||0);",
      "        const reductionDefendingSide=this.p?.active===inst||this.p?.bench?.includes(inst)?'player':'opp';\n        const reductionFromOpponent=attackingSide?attackingSide!==reductionDefendingSide:!!this.resolvingAttackSide&&this.resolvingAttackSide!==reductionDefendingSide;\n        if(inst && Number(inst.attackDamageReductionUntilTurn||0)>=this.turn && reductionFromOpponent) damage-=Math.max(0,Number(inst.attackDamageReduction)||0);",
      "apply turn-limited damage reduction only against the opponent's Pokémon attacks"
    ]],
    "attack damage defenses"
  );

  patched = patchMethod(
    patched,
    "      async execTrainer(side, hIdx) {",
    "\n      resolveIlima(",
    [[
      "        else if (effectId === 't_kai') {",
      `        else if(effectId==='t_fisherman'){
          const coinResults=[0,1,2].map(()=>Math.random()<0.5);
          const resultMessages=coinResults.map((heads,index)=>(index+1)+'回目：'+(heads?'オモテ！':'ウラ！'));
          await this.playCoinTossSequence('釣り人','コインを3回投げ、オモテの数ぶん水ポケモンを手札に加える！',coinResults,resultMessages);
          const headsCount=coinResults.filter(Boolean).length;
          const eligibleWater=s.discard.filter(cardId=>CARD_MAP[cardId]?.category==='Pokemon'&&CARD_MAP[cardId]?.type==='Water');
          const recovered=[];
          const remaining=[...eligibleWater];
          for(let n=0;n<headsCount&&remaining.length>0&&s.hand.length<10;n++){
            const pick=Math.min(remaining.length-1,Math.floor(Math.random()*remaining.length));
            const chosen=remaining.splice(pick,1)[0];
            const discardIndex=s.discard.indexOf(chosen);
            if(discardIndex>=0){
              s.discard.splice(discardIndex,1);
              s.hand.push(chosen);
              recovered.push(chosen);
            }
          }
          this.log('釣り人！コインはオモテ'+headsCount+'回！');
          if(recovered.length){
            this.log('トラッシュから水ポケモンを'+recovered.length+'枚、ランダムに手札に加えた：'+recovered.map(cardId=>getCardDisplayName(CARD_MAP[cardId])).join('、'));
          }else{
            this.log('釣り人を使ったが、手札に加えられる水ポケモンがいなかった。');
          }
        }
        else if(effectId==='t_mikan'){
          const inPlay=[s.active,...s.bench].filter(Boolean);
          const targets=inPlay.filter(inst=>{
            const card=CARD_MAP[inst.cardId]||{};
            const names=[card.sourceNameEN,card.nameEN,card.name,card.jpName,card.enDetail?.name]
              .filter(value=>typeof value==='string').map(value=>value.trim().toLowerCase());
            const isSteelix=names.includes('steelix')||names.includes('ハガネール');
            const isSkarmoryEx=names.includes('skarmory ex')||names.includes('エアームドex')||
              ((card.isEx===true||card.ex===true)&&names.some(name=>name==='skarmory'||name==='エアームド'));
            return isSteelix||isSkarmoryEx;
          });
          for(const inst of targets){
            const stillActive=Number(inst.attackDamageReductionUntilTurn||0)>=this.turn;
            const existing=stillActive?Math.max(0,Number(inst.attackDamageReduction||0)):0;
            inst.attackDamageReduction=Math.min(200,existing+50);
            inst.attackDamageReductionUntilTurn=this.turn+1;
          }
          if(targets.length){
            this.log('ミカン！次の相手の番まで、ハガネール・エアームドexが相手のポケモンから受けるワザのダメージを50軽減！');
          }else{
            this.log('ミカンを使ったが、場にハガネールもエアームドexもいなかった。');
          }
        }
        else if(effectId==='t_hiker'){
          const fightingCount=[s.active,...s.bench].filter(Boolean)
            .filter(inst=>CARD_MAP[inst.cardId]?.type==='Fighting').length;
          const peekCount=Math.min(fightingCount,s.deck.length);
          if(peekCount<=0){
            this.log('やまおとこを使ったが、山札から確認できるカードがなかった。');
          }else if(side==='player'){
            this.pendingHikerOrder={
              side,sessionId:this.sessionId,turn:this.turn,
              remainingCards:s.deck.splice(0,peekCount),ordered:[]
            };
            this.actionLocked=true;
            this.render();
            this.openHikerOrderSelection();
            return;
          }else{
            // The CPU keeps the current order, which is a valid ordering of the inspected cards.
            this.log('相手はやまおとこで、山札の上から'+peekCount+'枚を確認して元の順番で戻した。');
          }
        }
        else if (effectId === 't_kai') {`,
      "implement Fisherman, Jasmine's opponent-turn protection, and Hiker deck ordering"
    ]],
    "Trainer execution"
  );

  patched = replaceExactlyOnce(
    patched,
    "      resolveElementalSwitch(side, benchIndex, energyType, handIndex) {",
    `      openHikerOrderSelection() {
        const state=this.pendingHikerOrder;
        if(!state||state.sessionId!==this.sessionId||!Array.isArray(state.remainingCards)||state.remainingCards.length===0)return false;
        const position=state.ordered.length+1;
        const html=state.remainingCards.map((cardId,index)=>
          '<div onclick="ui.closeSelectModal();battle.resolveHikerOrder('+index+');" class="p-3 rounded-2xl bg-slate-50 hover:bg-amber-50 border cursor-pointer flex flex-col items-center">'+
          ui.renderMiniCard(cardId)+
          '<span class="text-xs font-black text-amber-700 mt-1">'+position+'枚目に置く</span>'+
          '<span class="text-xs text-slate-600">'+escapeHtml(getCardDisplayName(CARD_MAP[cardId]))+'</span></div>'
        ).join('');
        ui.openSelectModal('やまおとこ：山札の上から'+state.remainingCards.length+'枚目を選択',html,true);
        return true;
      },

      resolveHikerOrder(selectionIndex) {
        const state=this.pendingHikerOrder;
        if(this.over||!state||state.sessionId!==this.sessionId||state.turn!==this.turn||
          state.side!==this.currentSide||!Number.isInteger(selectionIndex)||
          selectionIndex<0||selectionIndex>=state.remainingCards.length)return false;
        const [chosen]=state.remainingCards.splice(selectionIndex,1);
        if(!chosen)return false;
        state.ordered.push(chosen);
        if(state.remainingCards.length>0)return this.openHikerOrderSelection();
        const board=state.side==='player'?this.p:this.o;
        if(!board||!Array.isArray(board.deck))return false;
        board.deck.unshift(...state.ordered);
        const orderedCount=state.ordered.length;
        this.pendingHikerOrder=null;
        this.actionLocked=false;
        this.log('やまおとこ！山札の上から'+orderedCount+'枚を好きな順番に並べ替えて戻した！');
        this.render();
        if(state.side==='player'&&this.isOnlineP2P)this.syncToPeer(false);
        return true;
      },

      resolveElementalSwitch(side, benchIndex, energyType, handIndex) {`,
    "add ordered Hiker reveal and selection methods"
  );

  patched += "\n" + PATCH_MARKER + "\n";
  return patched;
}
