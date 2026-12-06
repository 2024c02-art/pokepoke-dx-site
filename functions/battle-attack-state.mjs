const MARKER = "/* battle attack state unification patch v2 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

const ATTACK_AVAILABILITY_METHOD = String.raw`      getAttackAvailability(side, inst, attack, options = {}) {
        if (this.over) return { ok:false, reason:'' };
        if (this.actionLocked) return { ok:false, reason:'選択処理中のため、今はワザを使えません' };
        if (this.phase !== 'play') return { ok:false, reason:'バトル開始後にワザを使えます' };
        if (side !== 'player' && side !== 'opp') return { ok:false, reason:'攻撃側を確認できません' };
        if (this.currentSide !== side) return { ok:false, reason:side === 'player' ? '相手の番です' : '自分の番ではありません' };
        if (this.pendingSelfKO) return { ok:false, reason:'きぜつ処理中のため、ワザを使えません' };
        const board = side === 'player' ? this.p : this.o;
        const opposingBoard = side === 'player' ? this.o : this.p;
        if (!board || !inst || board.active !== inst) return { ok:false, reason:'バトル場のポケモンからワザを選んでください' };
        if (!opposingBoard?.active) return { ok:false, reason:'相手のバトル場にポケモンがいません' };
        if (this.isFirstTurnFor(side)) return { ok:false, reason:'先攻1ターン目はワザを使えません！' };
        if (Number(inst.attackBlockedUntilTurn || 0) >= this.turn)
          return { ok:false, reason:'ワザの効果で、このポケモンは今の番ワザを使えません' };
        const card = CARD_MAP[inst.cardId];
        if (!card || !Array.isArray(card.attacks) || !attack)
          return { ok:false, reason:'このカードのワザデータを確認できません。カードを開き直してください' };
        if (Number(inst.attackNameBlockUntilTurn || 0) >= this.turn &&
            Array.isArray(inst.blockedAttackNames) &&
            inst.blockedAttackNames.includes(String(attack.name || '')))
          return { ok:false, reason:'ワザの効果で、このワザは次の自分の番に使えません' };
        if (!this.canPay(inst, attack.cost))
          return { ok:false, reason:'エネルギーが足りません！' };
        if (!options.attackStatusResolved && ['Asleep','Paralyzed'].includes(inst.status))
          return { ok:false, reason:inst.status === 'Asleep' ? 'ねむり状態のためワザを使えません' : 'マヒ状態のためワザを使えません' };
        return { ok:true, reason:'' };
      },

`;

export function patchBattleAttackState(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  if (!html.includes("/* battle attack availability lazy gameplay patch v1 */"))
    throw new Error("Battle attack availability patch must run before attack-state unification.");

  let patched = html;
  patched = replaceExactlyOnce(
    patched,
    "        const ge=atk.genericEffect||{};",
    "",
    "remove the original late generic attack effect declaration"
  );
  patched = replaceExactlyOnce(
    patched,
    "        if(ge.moveEnergyAnyAmount&&!choice?.energyBlenderResolved){",
    "        const ge=atk.genericEffect||{};\n        if(ge.moveEnergyAnyAmount&&!choice?.energyBlenderResolved){",
    "initialize generic attack effects before their first use"
  );
  patched = replaceExactlyOnce(
    patched,
    "        const opponentActiveProtected=this.isAttackProtected(opp.active);",
    "",
    "remove the late opponent Active protection declaration"
  );
  patched = replaceExactlyOnce(
    patched,
    "        const damageToApply=this.preventFirstAttackDamage(opp.active,dmg,opponentActiveProtected||!!ge.ignoreOpponentActiveEffects);",
    "        const opponentActiveProtected=this.isAttackProtected(opp.active);\n        const damageToApply=this.preventFirstAttackDamage(opp.active,dmg,opponentActiveProtected||!!ge.ignoreOpponentActiveEffects);",
    "initialize opponent Active protection before its first use"
  );
  patched = replaceExactlyOnce(
    patched,
    "      loadBattleDeckGameplay(cardIds, session = this.sessionId) {",
    ATTACK_AVAILABILITY_METHOD + "      loadBattleDeckGameplay(cardIds, session = this.sessionId) {",
    "shared attack availability method"
  );

  patched = replaceExactlyOnce(
    patched,
    "        const canAtk = isActive && side === 'player' && !this.actionLocked && this.phase === 'play' && this.currentSide === 'player' && !this.isFirstTurnFor('player') && !['Asleep','Paralyzed'].includes(inst.status) && c.attacks.some(a => this.canPay(inst, a.cost));",
    "        const canAtk = isActive && (c.attacks || []).some(a => this.getAttackAvailability('player', inst, a).ok);",
    "active Pokémon attack indicator"
  );

  // attack() normalizes a missing choice to { attackStatusResolved:true } before target selection.
  // Check for the actual selected target, not the truthiness of the normalized object.
  patched = replaceExactlyOnce(
    patched,
    "        if(pickKind==='oppPokemon'&&!choice){",
    "        if(pickKind==='oppPokemon'&&!choice?.targetZone){",
    "opponent Pokémon target selection after attack choice initialization"
  );


  patched = replaceExactlyOnce(
    patched,
    "              const ok = this.canPay(inst, a.cost) && !this.isFirstTurnFor('player') && !['Asleep','Paralyzed'].includes(inst.status) && Number(inst.attackBlockedUntilTurn||0)<this.turn;\n              act += `<button \${ok ? '' : 'disabled'} onclick=\"battle.attack('player',\${ai});ui.closeCardModal();\" class=\"px-4 py-2 rounded-xl \${ok ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white font-black shadow' : 'bg-slate-200 text-slate-400'} text-xs\">\${a.name} (\${prevList[ai].final})</button>`;",
    "              const availability = this.getAttackAvailability('player', inst, a);\n              const ok = availability.ok;\n              act += `<button \${ok ? '' : 'disabled'} title=\"\${escapeHtml(availability.reason)}\" onclick=\"battle.attack('player',\${ai});ui.closeCardModal();\" class=\"px-4 py-2 rounded-xl \${ok ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white font-black shadow' : 'bg-slate-200 text-slate-400'} text-xs\">\${a.name} (\${prevList[ai].final})</button>`;",
    "attack action availability check"
  );

  patched = replaceExactlyOnce(
    patched,
    "          if (z === 'active' && this.o.active) {\n            prevList = c.attacks.map(a => this.calcDamagePreview(inst, a, this.o.active, 'player'));\n            c.attacks.forEach((a, ai) => {",
    "          if (z === 'active' && this.o.active) {\n            prevList = (c.attacks || []).map(a => this.calcDamagePreview(inst, a, this.o.active, 'player'));\n            (c.attacks || []).forEach((a, ai) => {",
    "safe attack menu rendering"
  );

  patched = replaceExactlyOnce(
    patched,
    "        const showAtk = !this.actionLocked && this.phase === 'play' && this.currentSide === 'player' && !this.isFirstTurnFor('player') && this.p.active && !['Asleep','Paralyzed'].includes(this.p.active.status) && CARD_MAP[this.p.active.cardId].attacks.some(a => this.canPay(this.p.active, a.cost));",
    "        const showAtk = !!this.p.active && (CARD_MAP[this.p.active.cardId]?.attacks || []).some(a => this.getAttackAvailability('player', this.p.active, a).ok);",
    "quick attack button availability"
  );

  patched = replaceExactlyOnce(
    patched,
    "      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {\n        if (this.over || this.actionLocked || this.phase !== 'play' || this.pendingSelfKO) return;",
    "      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {\n        const availabilityBoard = side === 'player' ? this.p : this.o;\n        const availabilityInst = availabilityBoard?.active;\n        const availabilityCard = availabilityInst && CARD_MAP[availabilityInst.cardId];\n        const availabilityAttack = availabilityCard?.attacks?.[atkIdx];\n        const availability = this.getAttackAvailability(side, availabilityInst, availabilityAttack, { attackStatusResolved: !!choice?.attackStatusResolved });\n        if (!availability.ok) {\n          if (side === 'player' && availability.reason) ui.toast(availability.reason);\n          return;\n        }\n        if (this.over || this.actionLocked || this.phase !== 'play' || this.pendingSelfKO) return;",
    "attack execution preflight"
  );

  patched = replaceExactlyOnce(
    patched,
    "    ui.openCardModal=function(card,actionsHtml='',dmgPreviewList=null,fieldStatusHtml=''){",
    "    ui.openCardModal=function(card,actionsHtml='',dmgPreviewList=null,fieldStatusHtml='',refreshAfterLoad=null){",
    "post-load card modal refresh callback"
  );

  patched = replaceExactlyOnce(
    patched,
    "      CARD_DATA_SUPPLEMENT.loadSet(code,false).then(()=>{\n        if(request!==cardDetailLoadRequest) return;\n        openCardModalWithoutLoad(CARD_MAP[card.id]||card,actionsHtml,dmgPreviewList,fieldStatusHtml);\n      }).catch(error=>{",
    "      CARD_DATA_SUPPLEMENT.loadSet(code,false).then(()=>{\n        if(request!==cardDetailLoadRequest) return;\n        if(typeof refreshAfterLoad==='function'){refreshAfterLoad();return;}\n        openCardModalWithoutLoad(CARD_MAP[card.id]||card,actionsHtml,dmgPreviewList,fieldStatusHtml);\n      }).catch(error=>{",
    "refresh stale attack HTML after card data load"
  );

  patched = replaceExactlyOnce(
    patched,
    "        ui.openCardModal(c, act, prevList, fieldStatusHtml);",
    "        ui.openCardModal(c, act, prevList, fieldStatusHtml, side === 'player' ? () => {\n          const benchIndex = this.p?.bench?.indexOf(inst) ?? -1;\n          if (this.p?.active === inst) this.inspectFieldPokemon('player', 'active', 0);\n          else if (benchIndex >= 0) this.inspectFieldPokemon('player', 'bench', benchIndex);\n        } : null);",
    "rebuild field actions after loading a card"
  );

  patched = patched.replace("const battle = {", "const battle = {\n      " + MARKER);
  return patched;
}

export { MARKER };
