const MARKER = "/* A4 Trainer Tool and Item battle effects patch v2 */";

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

export function patchA4TrainerToolBattleEffects(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  let patched = html;

  patched = patchMethod(patched,
    "      normalizeRemotePokemon(inst) {",
    "\n      normalizeRemoteBoard(",
    [[
      "        if (tool === undefined) return null;\n",
      "        if (tool === undefined) return null;\n" +
      "        const toolEffectId=tool?CARD_MAP[tool]?.playableEffectCardId:null;\n" +
      "        if(toolEffectId==='t_steel_apron'&&card.type!=='Metal')return null;\n" +
      "        if(toolEffectId==='t_dark_pendant'&&card.type!=='Darkness')return null;\n",
      "validate Steel Apron and Dark Pendant eligibility in synchronized Pokémon state"
    ]],
    "remote Pokémon normalization");

  patched = patchMethod(patched,
    "      playPokemonTool(side,hIdx,z,i) {",
    "\n      async execTrainer(side, hIdx) {",
    [[
      "        if(this.over||this.actionLocked||this.phase!=='play'||this.currentSide!==side||\n" +
      "          !tool||tool.category!=='Trainer'||tool.subType!=='Tool'||!inst||inst.tool)return false;\n" +
      "        board.hand.splice(hIdx,1);\n" +
      "        inst.tool=id;",
      "        if(this.over||this.actionLocked||this.phase!=='play'||this.currentSide!==side||\n" +
      "          !tool||tool.category!=='Trainer'||tool.subType!=='Tool'||!inst||inst.tool)return false;\n" +
      "        const targetType=CARD_MAP[inst.cardId]?.type;\n" +
      "        if(tool.playableEffectCardId==='t_steel_apron'&&targetType!=='Metal')return false;\n" +
      "        if(tool.playableEffectCardId==='t_dark_pendant'&&targetType!=='Darkness')return false;\n" +
      "        board.hand.splice(hIdx,1);\n" +
      "        inst.tool=id;\n" +
      "        if(tool.playableEffectCardId==='t_steel_apron')this.clearSpecialConditions(inst);",
      "enforce Tool type restrictions and clear existing conditions when Steel Apron attaches"
    ]],
    "Pokémon Tool attachment");

  patched = patchMethod(patched,
    "      async execTrainer(side, hIdx) {",
    "\n      resolveIlima(",
    [[
      "          const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>t.inst&&!t.inst.tool);",
      "          const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>t.inst&&!t.inst.tool&&\n" +
      "            (effectId!=='t_steel_apron'||CARD_MAP[t.inst.cardId]?.type==='Metal')&&\n" +
      "            (effectId!=='t_dark_pendant'||CARD_MAP[t.inst.cardId]?.type==='Darkness'));",
      "show only eligible Metal or Darkness Pokémon when selecting a Tool target"
    ]],
    "Trainer execution");

  patched = patchMethod(patched,
    "      async execTrainer(side, hIdx) {",
    "\n      resolveIlima(",
    [[
      "        if(c.subType==='Tool'){",
      "        if(effectId==='t_mikan'){\n          const targets=this.getMikanProtectedTargets(side);\n          if(!targets.length){\n            if(side==='player')ui.toast('自分の場にハガネールまたはエアームドexがいません');\n            return;\n          }\n          this.resolveMikan(side,id);\n          return;\n        }\n"+"        if(effectId==='t_kotone'){\n          if(!s.active||Number(s.active.hp)>=Number(s.active.maxHp)||!s.bench.length){\n            if(side==='player')ui.toast('ダメージを受けているバトルポケモンとベンチポケモンが必要です');\n            return;\n          }\n          if(side==='player'){\n            const html=s.bench.map((inst,index)=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex flex-col items-center\" onclick=\"battle.resolveKotone('+JSON.stringify('player')+','+JSON.stringify(id)+','+index+');ui.closeSelectModal();\">'+ui.renderMiniCard(inst.cardId)+'<span class=\"text-xs font-bold mt-1\">'+escapeHtml(getCardDisplayName(CARD_MAP[inst.cardId]))+'をバトル場に出す</span></button>').join('');\n            ui.openSelectModal('コトネ：バトル場と入れ替えるポケモンを選択','<div class=\"grid grid-cols-2 gap-2 max-h-[60vh] overflow-auto\">'+html+'</div>',false);\n          }else{\n            const index=this.chooseOwnActiveIndex(side);\n            this.resolveKotone(side,id,index);\n          }\n          return;\n        }\n"+"        if(effectId==='t_elemental_switch'){\n          const choices=[];\n          if(s.active){\n            s.bench.forEach((inst,benchIndex)=>{\n              (inst?.energies||[]).forEach((energy,energyIndex)=>{\n                if(['Fire','Water','Lightning'].includes(energy))choices.push({benchIndex,energyIndex,energy,inst});\n              });\n            });\n          }\n          if(!choices.length){\n            if(side==='player')ui.toast('ベンチに移動できる炎・水・雷エネルギーがありません');\n            return;\n          }\n          if(side==='player'){\n            const html=choices.map(choice=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex flex-col items-center\" onclick=\"battle.resolveElementalSwitch('+JSON.stringify('player')+','+JSON.stringify(id)+','+choice.benchIndex+','+choice.energyIndex+');ui.closeSelectModal();\">'+ui.renderMiniCard(choice.inst.cardId)+'<span class=\"text-xs font-bold mt-1\">'+escapeHtml(getCardDisplayName(CARD_MAP[choice.inst.cardId]))+'から'+escapeHtml(TYPE_META[choice.energy]?.code||choice.energy)+'エネルギーを移動</span></button>').join('');\n            ui.openSelectModal('エレメンタルつけかえ：ベンチから移動するエネルギーを選択','<div class=\"grid grid-cols-2 gap-2 max-h-[60vh] overflow-auto\">'+html+'</div>',false);\n          }else{\n            const choice=choices[0];\n            this.resolveElementalSwitch(side,id,choice.benchIndex,choice.energyIndex);\n          }\n          return;\n        }\n        if(effectId==='t_squirtle_watering_can'){\n          if(!opp.active||!(opp.active.energies||[]).includes('Fire')){\n            if(side==='player')ui.toast('相手のバトルポケモンに炎エネルギーがありません');\n            return;\n          }\n          this.resolveSquirtleWateringCan(side,id);\n          return;\n        }\n"+"        if(c.subType==='Tool'){",
      "route Elemental Switch and Squirtle Watering Can items to their battle resolvers"
    ]],
    "Trainer item execution");
  patched = patchMethod(patched,
    "      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {",
    "\n      preventFirstAttackDamage(",
    [[
      "        damage=Math.max(0,damage);",
      "        if(inst?.tool&&CARD_MAP[inst.tool]?.playableEffectCardId==='t_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')damage-=10;\n" +
      "        damage=Math.max(0,damage);",
      "apply Steel Apron's -10 to attack damage after other modifiers"
    ]],
    "attack damage defense");

  patched = patchMethod(patched,
    "      applySpecialCondition(inst, condition) {",
    "\n      clearSpecialConditions(",
    [[
      "        if(!inst||!allowed.includes(condition)) return false;",
      "        if(!inst||!allowed.includes(condition)) return false;\n" +
      "        if(inst.tool&&CARD_MAP[inst.tool]?.playableEffectCardId==='t_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')return false;",
      "prevent every special condition on a Metal Pokémon wearing Steel Apron"
    ]],
    "special condition application");

  const darkPendantAttackAnchor =
    "        if(!opponentActiveProtected&&opp.active===defendingInst&&defendingInst.hp>0&&ge.halveOpponentActiveRemainingHp){";
  patched = replaceExactlyOnce(patched, darkPendantAttackAnchor,
    "        if(damageToApply>0&&!opponentActiveProtected&&opp.active===defendingInst&&typeof this.resolveDarkPendant==='function')this.resolveDarkPendant(side,defendingInst);\n" +
    darkPendantAttackAnchor,
    "Dark Pendant attack-damage trigger");

  const itemResolvers = [
    "      getMikanProtectedTargets(side) {",
    "        const board=side==='player'?this.p:side==='opp'?this.o:null;",
    "        const pokemon=[board?.active,...(board?.bench||[])].filter(Boolean);",
    "        return pokemon.filter(inst=>{",
    "          const card=CARD_MAP[inst.cardId]||{};",
    "          const names=[getCardDisplayName(card),card.name,card.jpName,card.sourceNameEN,card.enDetail?.name].filter(Boolean)",
    "            .map(value=>String(value).trim().toLowerCase().replace(/\\\\s+/g,' '));",
    "          return names.some(name=>['ハガネール','steelix','エアームドex','skarmory ex'].includes(name));",
    "        });",
    "      },",
    "      resolveMikan(side, trainerId) {",
    "        const board=side==='player'?this.p:side==='opp'?this.o:null;",
    "        const handIndex=board?.hand?.indexOf(trainerId)??-1;",
    "        const targets=this.getMikanProtectedTargets(side);",
    "        if(this.over||this.phase!=='play'||this.currentSide!==side||handIndex<0||!targets.length)return false;",
    "        for(const inst of targets){inst.attackDamageReduction=50;inst.attackDamageReductionUntilTurn=this.turn+1;}",
    "        board.hand.splice(handIndex,1);board.discard.push(trainerId);board.supporterUsed=true;",
    "        sound.draw();",
    "        this.log('ミカン！次の相手の番、ハガネールとエアームドex全員が受けるワザのダメージを-50！');",
    "        this.render();",
    "        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);",
    "        return true;",
    "      },",
    "      resolveKotone(side, trainerId, benchIndex) {",
    "        const board=side==='player'?this.p:side==='opp'?this.o:null;",
    "        const handIndex=board?.hand?.indexOf(trainerId)??-1;",
    "        const target=board?.bench?.[Number(benchIndex)];",
    "        const active=board?.active;",
    "        if(this.over||this.phase!=='play'||this.currentSide!==side||handIndex<0||!active||!target||Number(active.hp)>=Number(active.maxHp))return false;",
    "        this.clearSpecialConditions(active);",
    "        board.active=target;board.active.movedToActiveTurn=this.turn;board.bench[Number(benchIndex)]=active;",
    "        board.hand.splice(handIndex,1);board.discard.push(trainerId);board.supporterUsed=true;",
    "        sound.draw();",
    "        this.log('コトネ！'+getCardDisplayName(CARD_MAP[active.cardId])+'をベンチに戻し、'+getCardDisplayName(CARD_MAP[target.cardId])+'をバトル場に出した！');",
    "        this.render();",
    "        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);",
    "        return true;",
    "      },",
    "      resolveElementalSwitch(side, trainerId, benchIndex, energyIndex) {",
    "        const board=side==='player'?this.p:side==='opp'?this.o:null;",
    "        const handIndex=board?.hand?.indexOf(trainerId)??-1;",
    "        const source=board?.bench?.[Number(benchIndex)];",
    "        const energy=source?.energies?.[Number(energyIndex)];",
    "        if(this.over||this.phase!=='play'||this.currentSide!==side||!board?.active||handIndex<0||!source||!['Fire','Water','Lightning'].includes(energy))return false;",
    "        const [movedEnergy]=source.energies.splice(Number(energyIndex),1);",
    "        board.active.energies.push(movedEnergy);",
    "        board.hand.splice(handIndex,1);board.discard.push(trainerId);",
    "        sound.draw();sound.energy();",
    "        this.log('エレメンタルつけかえ！ベンチの'+getCardDisplayName(CARD_MAP[source.cardId])+'から'+(TYPE_META[movedEnergy]?.code||movedEnergy)+'エネルギーをバトルポケモンにつけ替えた！');",
    "        this.render();",
    "        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);",
    "        return true;",
    "      },",
    "      resolveSquirtleWateringCan(side, trainerId) {",
    "        const board=side==='player'?this.p:side==='opp'?this.o:null;",
    "        const opponent=side==='player'?this.o:this.p;",
    "        const handIndex=board?.hand?.indexOf(trainerId)??-1;",
    "        const energyIndex=opponent?.active?.energies?.indexOf('Fire')??-1;",
    "        if(this.over||this.phase!=='play'||this.currentSide!==side||handIndex<0||energyIndex<0)return false;",
    "        opponent.active.energies.splice(energyIndex,1);",
    "        board.hand.splice(handIndex,1);board.discard.push(trainerId);",
    "        sound.draw();sound.energy();",
    "        this.log('ゼニガメじょうろ！相手のバトルポケモンから炎エネルギーを1個トラッシュ！');",
    "        this.render();",
    "        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);",
    "        return true;",
    "      },",
    ""
  ].join("\n");
  const darkPendantResolver = [
    "      resolveDarkPendant(attackingSide, defendingInst) {",
    "        const attackingBoard=attackingSide==='player'?this.p:attackingSide==='opp'?this.o:null;",
    "        const isActive=!!defendingInst&&(this.p?.active===defendingInst||this.o?.active===defendingInst);",
    "        const defendingCard=CARD_MAP[defendingInst?.cardId];",
    "        const tool=CARD_MAP[defendingInst?.tool];",
    "        if(this.over||!attackingBoard||!isActive||defendingCard?.type!=='Darkness'||tool?.playableEffectCardId!=='t_dark_pendant')return false;",
    "        if(!Array.isArray(attackingBoard.hand)||attackingBoard.hand.length===0)return false;",
    "        const index=Math.min(attackingBoard.hand.length-1,Math.floor(Math.random()*attackingBoard.hand.length));",
    "        const [returnedCardId]=attackingBoard.hand.splice(index,1);",
    "        if(typeof returnedCardId!=='string'||!CARD_MAP[returnedCardId])return false;",
    "        attackingBoard.deck=this.shuffle([...(Array.isArray(attackingBoard.deck)?attackingBoard.deck:[]),returnedCardId]);",
    "        this.log('ダークペンダント！相手の手札から'+getCardDisplayName(CARD_MAP[returnedCardId])+'を公開し、山札にもどした！');",
    "        return true;",
    "      },",
    ""
  ].join("\n");
  patched = replaceExactlyOnce(patched, "\n      resolveIlima(",
    "\n" + itemResolvers + "\n" + darkPendantResolver + "      resolveIlima(",
    "A4 Trainer Item and Tool resolver insertion");

  patched += "\n" + MARKER + "\n";
  return patched;
}

export { MARKER };
