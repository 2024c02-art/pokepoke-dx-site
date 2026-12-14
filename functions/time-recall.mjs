const MARKER = "/* Time Recall previous-evolution attack patch v1 */";
const TICK = String.fromCharCode(96);
const INTERP = "$" + "{";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

export function patchTimeRecallAttacks(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  let patched = html;

  const abilityAnchor = "        if(/^As long as this (?:Pokémon|Pokemon) is in the Active Spot, it can evolve during your first turn or the turn you play it$/i.test(t))return {passive:true,allowEvolutionOnOwnFirstTurn:true,allowEvolutionOnTurnPlayed:true};";
  patched = replaceExactlyOnce(
    patched,
    abilityAnchor,
    "        if(/^Each of your evolved (?:Pokémon|Pokemon) can use any attack from its previous Evolutions[.] [(]You still need the necessary Energy to use each attack[.][)]$/i.test(t))return {passive:true,timeRecall:true};\n" +
      "        " + MARKER + "\n" + abilityAnchor,
    "Time Recall Ability parser"
  );

  const helperLines = [
    "      getAvailableAttacks(inst,side) {",
    "        const card=inst&&CARD_MAP[inst.cardId];",
    "        if(!card)return [];",
    "        const current=(card.attacks||[]).map((attack,index)=>({attack,index,sourceCard:card,sourceCardId:null,isPrevious:false}));",
    "        const board=side==='player'?this.p:this.o;",
    "        const hasTimeRecall=[board?.active,...(board?.bench||[])].filter(Boolean)",
    "          .some(pokemon=>CARD_MAP[pokemon.cardId]?.ability?.genericEffect?.timeRecall===true)||CARD_MAP[inst?.tool]?.playableEffectCardId==='t_a4a_memory_light';",
    "        if(!hasTimeRecall||!Array.isArray(inst.under)||!inst.under.length)return current;",
    "        const previous=[];",
    "        for(const sourceId of [...new Set(inst.under.map(String))]){",
    "          const sourceCard=CARD_MAP[sourceId];",
    "          if(!sourceCard||sourceCard.category!=='Pokemon'||sourceCard.collectionOnly===true)continue;",
    "          (sourceCard.attacks||[]).forEach((attack,index)=>{",
    "            if(!attack||!String(attack.name||'').trim()||!Array.isArray(attack.cost)||",
    "              attack.costComplete===false||attack.unsupportedEffect===true)return;",
    "            previous.push({attack,index,sourceCard,sourceCardId:sourceId,isPrevious:true});",
    "          });",
    "        }",
    "        return current.concat(previous);",
    "      },",
    ""
  ];
  patched = replaceExactlyOnce(
    patched,
    "      inspectFieldPokemon(side, z, i) {",
    helperLines.join("\n") + "      inspectFieldPokemon(side, z, i) {",
    "previous-evolution attack list helper"
  );

  const newDeclaredAttack = [
    "        const selectedTimeRecallSourceId=String(choice?.timeRecallSourceCardId||'');",
    "        const selectedTimeRecallSourceCard=selectedTimeRecallSourceId?CARD_MAP[selectedTimeRecallSourceId]:null;",
    "        const timeRecallActive=[s.active,...s.bench].filter(Boolean).some(pokemon=>CARD_MAP[pokemon.cardId]?.ability?.genericEffect?.timeRecall===true)||CARD_MAP[s.active?.tool]?.playableEffectCardId==='t_a4a_memory_light';",
    "        const isStoredPreviousEvolution=!!selectedTimeRecallSourceCard&&selectedTimeRecallSourceCard.category==='Pokemon'&&",
    "          timeRecallActive&&Array.isArray(s.active.under)&&s.active.under.some(id=>String(id)===selectedTimeRecallSourceId);",
    "        if(selectedTimeRecallSourceId&&!isStoredPreviousEvolution)return;",
    "        const selectedAttackCard=isStoredPreviousEvolution?selectedTimeRecallSourceCard:attC;",
    "        const declaredAtk=(selectedAttackCard.attacks||[])[atkIdx];",
    "        if(isStoredPreviousEvolution&&(!declaredAtk||declaredAtk.costComplete===false||declaredAtk.unsupportedEffect===true))return;"
  ].join("\n");
  patched = replaceExactlyOnce(patched, "        const declaredAtk = attC.attacks[atkIdx];", newDeclaredAttack,
    "Time Recall attack source validation");

  const oldAttackLog = "          this.log(" + TICK +
    INTERP + "getCardDisplayName(attC)}の「" + INTERP +
    "isGenomeHack ? 'ゲノムハック' : getCardDisplayAttackName(attC,atk,atkIdx)}」！" + INTERP +
    "defendingCardName}に" + INTERP + "damageToApply}ダメージ！" + INTERP +
    "prev.isWeak ? '（弱点+20！）' : ''}" + TICK + ");";
  const newAttackLog = "          this.log(" + TICK +
    INTERP + "getCardDisplayName(attC)}の「" + INTERP +
    "isGenomeHack ? 'ゲノムハック' : getCardDisplayAttackName(selectedAttackCard,atk,atkIdx)}」！" + INTERP +
    "defendingCardName}に" + INTERP + "damageToApply}ダメージ！" + INTERP +
    "prev.isWeak ? '（弱点+20！）' : ''}" + TICK + ");";
  patched = replaceExactlyOnce(patched, oldAttackLog, newAttackLog, "previous-evolution attack display name");

  // The shared attack-state patch can adjust the original menu markup before Time Recall runs.
  // Replace the whole Active attack-menu block by its stable surrounding markers instead of
  // depending on the exact button template string.
  const attackUiStart = "          if (z === 'active' && this.o.active) {";
  const attackUiEnd = "\n          }\n        }\n        ui.openCardModal(c, act, prevList, fieldStatusHtml";
  const attackUiStartIndex = patched.indexOf(attackUiStart);
  const attackUiEndIndex = attackUiStartIndex < 0 ? -1 : patched.indexOf(attackUiEnd, attackUiStartIndex);
  const secondAttackUi = attackUiStartIndex < 0 ? -1 : patched.indexOf(attackUiStart, attackUiStartIndex + attackUiStart.length);
  if (attackUiStartIndex < 0 || attackUiEndIndex < 0 || secondAttackUi >= 0) {
    throw new Error("Expected one Active attack-menu block for Time Recall.");
  }
  const newAttackUi = [
    "          if (z === 'active' && this.o.active) {",
    "            const availableAttacks=this.getAvailableAttacks(inst,'player');",
    "            prevList=availableAttacks.map(entry=>this.calcDamagePreview(inst,entry.attack,this.o.active,'player'));",
    "            availableAttacks.forEach((entry,entryIndex)=>{",
    "              const a=entry.attack;",
    "              const preview=prevList[entryIndex];",
    "              const availability=this.getAttackAvailability('player',inst,a);",
    "              const ok=availability.ok;",
    "              const safeSourceId=String(entry.sourceCardId||'').replace(/[^A-Za-z0-9_-]/g,'');",
    "              const command=entry.isPrevious ? \"battle.attack('player',\"+entry.index+\",null,{timeRecallSourceCardId:'\"+safeSourceId+\"'})\" : \"battle.attack('player',\"+entry.index+\")\";",
    "              const origin=entry.isPrevious ? ' <span class=\"block text-[9px] text-amber-700\">進化前：'+escapeHtml(getCardDisplayName(entry.sourceCard))+'</span>' : '';",
    "              act += '<button '+(ok?'':'disabled')+' title=\"'+escapeHtml(availability.reason)+'\" onclick=\"'+command+';ui.closeCardModal();\" class=\"px-4 py-2 rounded-xl '+(ok?'bg-gradient-to-r from-rose-500 to-orange-500 text-white font-black shadow':'bg-slate-200 text-slate-400')+' text-xs\">'+escapeHtml(getCardDisplayAttackName(entry.sourceCard,a,entry.index))+origin+' ('+preview.final+')</button>';",
    "            });",
    "          }"
  ].join("\n");
  patched = patched.slice(0,attackUiStartIndex)+newAttackUi+patched.slice(attackUiEndIndex+"\n          }".length);



  patched = replaceExactlyOnce(
    patched,
    "        const atks = CARD_MAP[o.active.cardId].attacks || [];\n            const ready = atks.map((atk, ai) => ({ atk, ai, damage: this.calcDamagePreview(o.active, atk, this.p.active, 'opp').final }))\n              .filter(x => this.canPay(o.active, x.atk.cost));",
    "        const atks = this.getAvailableAttacks(o.active,'opp');\n            const ready = atks.map(entry => ({ atk:entry.attack, ai:entry.index, sourceCardId:entry.sourceCardId, damage: this.calcDamagePreview(o.active, entry.attack, this.p.active, 'opp').final }))\n              .filter(x => this.canPay(o.active, x.atk.cost));",
    "CPU Time Recall attack selection"
  );
  patched = replaceExactlyOnce(
    patched,
    "              this.attack('opp', choice.ai);",
    "              this.attack('opp',choice.ai,null,choice.sourceCardId?{timeRecallSourceCardId:choice.sourceCardId}:null);",
    "CPU previous-evolution attack execution"
  );

  const battleCanAtkLine = "        const canAtk = isActive && (c.attacks || []).some(a => this.getAttackAvailability('player', inst, a).ok);";
  const legacyCanAtkLine = "        const canAtk = isActive && side === 'player' && !this.actionLocked && this.phase === 'play' && this.currentSide === 'player' && !this.isFirstTurnFor('player') && !['Asleep','Paralyzed'].includes(inst.status) && c.attacks.some(a => this.canPay(inst, a.cost));";
  const canAtkLine = patched.includes(battleCanAtkLine) ? battleCanAtkLine : legacyCanAtkLine;
  const canAtkIndex = patched.indexOf(canAtkLine);
  if (canAtkIndex < 0 || patched.indexOf(canAtkLine,canAtkIndex+canAtkLine.length)>=0) {
    throw new Error("Expected one Active attack availability line for Time Recall.");
  }
  patched = patched.replace(canAtkLine,
    "        const canAtk = isActive && this.getAvailableAttacks(inst,side).some(entry=>this.getAttackAvailability(side,inst,entry.attack).ok);");
  const battleShowAtkLine = "        const showAtk = !!this.p.active && (CARD_MAP[this.p.active.cardId]?.attacks || []).some(a => this.getAttackAvailability('player', this.p.active, a).ok);";
  const legacyShowAtkLine = "        const showAtk = !this.actionLocked && this.phase === 'play' && this.currentSide === 'player' && !this.isFirstTurnFor('player') && this.p.active && !['Asleep','Paralyzed'].includes(this.p.active.status) && CARD_MAP[this.p.active.cardId].attacks.some(a => this.canPay(this.p.active, a.cost));";
  const showAtkLine = patched.includes(battleShowAtkLine) ? battleShowAtkLine : legacyShowAtkLine;
  const showAtkIndex = patched.indexOf(showAtkLine);
  if (showAtkIndex < 0 || patched.indexOf(showAtkLine,showAtkIndex+showAtkLine.length)>=0) {
    throw new Error("Expected one quick attack visibility line for Time Recall.");
  }
  patched = patched.replace(showAtkLine,
    "        const showAtk = !!this.p.active && this.getAvailableAttacks(this.p.active,'player').some(entry=>this.getAttackAvailability('player',this.p.active,entry.attack).ok);");

  return patched;
}

export { MARKER };
