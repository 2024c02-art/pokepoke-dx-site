const MARKER = "/* Victory Star coin reroll patch v1 */";
const TICK = String.fromCharCode(96);
const INTERP = "$" + "{";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

export function patchVictoryStarReroll(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  let patched = html;

  const abilityAnchor = "        if(/^As long as this (?:Pokémon|Pokemon) is in the Active Spot, it can evolve during your first turn or the turn you play it$/i.test(t))return {passive:true,allowEvolutionOnOwnFirstTurn:true,allowEvolutionOnTurnPlayed:true};";
  patched = replaceExactlyOnce(
    patched,
    abilityAnchor,
    "        if(/^Once during your turn, after you flip any coins for an attack of 1 of your \\[R\\] (?:Pokémon|Pokemon), you may ignore all results of those coin flips and begin flipping those coins again\\. You can't use more than 1 Victory Star Ability each turn$/i.test(t))return {passive:true,victoryStarReroll:true};\n" +
      "        " + MARKER + "\n" + abilityAnchor,
    "Victory Star Ability parser"
  );

  const helpers = [
    "      hasAvailableVictoryStar(side) {",
    "        const board=side==='player'?this.p:this.o;",
    "        if(!board)return false;",
    "        return [board.active,...(board.bench||[])].filter(Boolean).some(inst=>",
    "          CARD_MAP[inst.cardId]?.ability?.genericEffect?.victoryStarReroll===true&&!inst.abilityUsed);",
    "      },",
    "      consumeVictoryStar(side) {",
    "        const board=side==='player'?this.p:this.o;",
    "        if(!board)return false;",
    "        const sources=[board.active,...(board.bench||[])].filter(inst=>",
    "          inst&&CARD_MAP[inst.cardId]?.ability?.genericEffect?.victoryStarReroll===true);",
    "        if(!sources.length||!sources.some(inst=>!inst.abilityUsed))return false;",
    "        // The printed rule limits all copies together to one use each turn.",
    "        sources.forEach(inst=>{inst.abilityUsed=true;});",
    "        return true;",
    "      },",
    "      shouldCpuUseVictoryStar(effect,heads,rolls) {",
    "        if(!effect||Number(rolls)<=0||Number(heads)>=Number(rolls))return false;",
    "        if(effect.coinFailDamageZero&&Number(heads)===0)return true;",
    "        if(effect.coinAllHeadsBonus||effect.knockOutOpponentActiveIfAllHeads)return true;",
    "        if(effect.selfDamageOnTails>0)return true;",
    "        if(effect.setOpponentActiveRemainingHpTo10IfHeads&&Number(heads)===0)return true;",
    "        if(effect.opponentStatusesIfHeads&&Number(heads)===0)return true;",
    "        if(effect.opponentStatusesIfAtLeastHeads&&Number(heads)<Number(effect.opponentStatusesIfAtLeastHeads.count||1))return true;",
    "        if(effect.defendingCannotAttackNextTurnIfHeads&&Number(heads)===0)return true;",
    "        if(effect.preventOnlyAttackDamageNextTurnIfHeads&&Number(heads)===0)return true;",
    "        if((effect.coinBonusDamage||effect.coinDamagePerHeads)&&Number(heads)===0)return true;",
    "        if(effect.coinDiscardOpponentRandomEnergyPerHeads||effect.coinDiscardOpponentRandomHandPerHeads||effect.coinShuffleOpponentRandomHandPerHeads)return true;",
    "        return false;",
    "      },",
    ""
  ].join("\n");
  patched = replaceExactlyOnce(patched,"      inspectFieldPokemon(side, z, i) {",
    helpers + "      inspectFieldPokemon(side, z, i) {","Victory Star shared-use helpers");

  patched = replaceExactlyOnce(patched,
    "      pendingRareCandy: false, pendingGenomeAttack: null,",
    "      pendingRareCandy: false, pendingGenomeAttack: null, pendingVictoryStarAttack: null,",
    "Victory Star pending attack state");
  patched = replaceExactlyOnce(patched,
    "        this.resolvingAttackSide = null; this.pendingRareCandy = false; this.pendingGenomeAttack = null;",
    "        this.resolvingAttackSide = null; this.pendingRareCandy = false; this.pendingGenomeAttack = null; this.pendingVictoryStarAttack=null;",
    "clear stale pending Victory Star choice on new battle");
  patched = replaceExactlyOnce(patched,
    "        const attackFailureUntil=Number(s.active.attackFailureOnTailsUntilTurn||0);\n        if(attackFailureUntil>=this.turn){",
    "        const attackFailureUntil=Number(s.active.attackFailureOnTailsUntilTurn||0);\n        if(!choice?.attackFailureResolved&&attackFailureUntil>=this.turn){",
    "avoid repeating attack-failure coin when resuming an attack");
  patched = replaceExactlyOnce(patched,
    "        }\n        const attC = CARD_MAP[s.active.cardId];",
    "        }\n        choice={...(choice||{}),attackFailureResolved:true};\n        const attC = CARD_MAP[s.active.cardId];",
    "remember attack-failure resolution before optional reroll");

  patched = replaceExactlyOnce(patched,
    "        if(atk.genericEffect?.discardHandCardOrFail){",
    "        if(atk.genericEffect?.discardHandCardOrFail&&!choice?.discardHandCardCostResolved){",
    "do not pay hand-discard attack cost twice");
  patched = replaceExactlyOnce(patched,
    "          this.log(getCardDisplayName(CARD_MAP[discardedCard])+'を手札からトラッシュ！');\n        }\n        const coinEffect=atk.genericEffect||{};",
    "          this.log(getCardDisplayName(CARD_MAP[discardedCard])+'を手札からトラッシュ！');\n        }\n        choice={...(choice||{}),discardHandCardCostResolved:true};\n        const coinEffect=atk.genericEffect||{};",
    "remember paid attack cost before optional reroll");

  patched = replaceExactlyOnce(patched,
    "        let coinHeads=0, coinRolls=0;\n        if(coinEffect.coinBonusDamage",
    "        let coinHeads=0, coinRolls=0;\n        if(choice?.victoryStarCoinResult){\n          coinHeads=Math.max(0,Number(choice.victoryStarCoinResult.heads)||0);\n          coinRolls=Math.max(0,Number(choice.victoryStarCoinResult.rolls)||0);\n        }else if(coinEffect.coinBonusDamage",
    "reuse stored coin result after Victory Star choice");

  const oldCoinLog = "          if(coinRolls>0)this.log(" + TICK +
    "コイントス！オモテ" + INTERP + "coinHeads}回／" + INTERP + "coinRolls}回。" + TICK + ");";
  patched = replaceExactlyOnce(patched, oldCoinLog, "",
    "defer coin-result log until all Victory Star decisions finish");

  const coinDecision = [
    "        if(coinRolls>0&&attC.type==='Fire'&&!choice?.victoryStarResolved&&this.hasAvailableVictoryStar(side)){",
    "          if(side==='player'){",
    "            this.pendingVictoryStarAttack={session:this.sessionId,side,atkIdx,copiedAttackIdx,choice:{...(choice||{})},coinHeads,coinRolls};",
    "            this.actionLocked=true;",
    "            const html='<div class=\"grid grid-cols-2 gap-2\"><button class=\"p-3 rounded-xl bg-amber-500 text-white font-black\" onclick=\"battle.resolveVictoryStarChoice(true);ui.closeSelectModal();\">振り直す</button><button class=\"p-3 rounded-xl bg-slate-100 text-slate-800 font-black\" onclick=\"battle.resolveVictoryStarChoice(false);ui.closeSelectModal();\">振り直さない</button></div>';",
    "            this.render();",
    "            ui.openSelectModal('ビクトリースター：コイントスをやり直しますか？',html,false);",
    "            return;",
    "          }",
    "          if(this.shouldCpuUseVictoryStar(coinEffect,coinHeads,coinRolls)&&this.consumeVictoryStar(side)){",
    "            let rerolledHeads=0;",
    "            for(let coin=0;coin<coinRolls;coin++)if(Math.random()<0.5)rerolledHeads++;",
    "            this.log('相手はビクトリースターを使い、コイントスをやり直した！');",
    "            choice={...(choice||{}),attackFailureResolved:true,attackStatusResolved:true,discardHandCardCostResolved:true,victoryStarResolved:true,victoryStarCoinResult:{heads:rerolledHeads,rolls:coinRolls}};",
    "            return this.attack(side,atkIdx,copiedAttackIdx,choice);",
    "          }",
    "        }",
    "        if(coinRolls>0)this.log(" + TICK +
    "コイントス！オモテ" + INTERP + "coinHeads}回／" + INTERP + "coinRolls}回。" + TICK + ");"
  ].join("\n");
  patched = replaceExactlyOnce(patched,
    "        if(!isGenomeHack && String(atk.name||'').toLowerCase()==='sweets relay'){",
    coinDecision + "\n        if(!isGenomeHack && String(atk.name||'').toLowerCase()==='sweets relay'){",
    "apply optional Victory Star decision after coin flip");

  const resolutionMethod = [
    "      resolveVictoryStarChoice(useReroll) {",
    "        const pending=this.pendingVictoryStarAttack;",
    "        if(!pending||pending.session!==this.sessionId||this.over)return;",
    "        this.pendingVictoryStarAttack=null;",
    "        const use=!!useReroll&&this.hasAvailableVictoryStar(pending.side)&&this.consumeVictoryStar(pending.side);",
    "        let heads=Math.max(0,Number(pending.coinHeads)||0);",
    "        if(use){",
    "          heads=0;",
    "          for(let coin=0;coin<Number(pending.coinRolls||0);coin++)if(Math.random()<0.5)heads++;",
    "          this.log('ビクトリースターを使用！コイントスの結果をすべてやり直した！');",
    "        }",
    "        const choice={...(pending.choice||{}),attackFailureResolved:true,attackStatusResolved:true,discardHandCardCostResolved:true,",
    "          victoryStarResolved:true,victoryStarCoinResult:{heads,rolls:Number(pending.coinRolls||0)}};",
    "        this.actionLocked=false;",
    "        this.render();",
    "        const session=this.sessionId;",
    "        setTimeout(()=>{",
    "          if(session!==this.sessionId||this.over)return;",
    "          this.attack(pending.side,pending.atkIdx,pending.copiedAttackIdx,choice);",
    "        },0);",
    "      },",
    ""
  ].join("\n");
  patched = replaceExactlyOnce(patched,
    "      resolveGenomeHack(side, atkIdx, copiedAttackIdx) {",
    resolutionMethod + "      resolveGenomeHack(side, atkIdx, copiedAttackIdx) {",
    "Victory Star player choice resolver");

  patched = replaceExactlyOnce(patched,
    "        this.actionLocked = false; this.pendingRareCandy = false; this.pendingGenomeAttack = null;",
    "        this.actionLocked = false; this.pendingRareCandy = false; this.pendingGenomeAttack = null; this.pendingVictoryStarAttack=null;",
    "clear pending Victory Star choice when battle ends");
  return patched;
}

export { MARKER };
