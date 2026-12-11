const PATCH_MARKER = "/* A4 Trainer Item and Tool runtime v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

function patchMethod(source, startMarker, endMarker, replacements, label) {
  const start = source.indexOf(startMarker);
  if (start < 0) throw new Error("Could not find " + label + " method.");
  const end = source.indexOf(endMarker, start + startMarker.length);
  if (end < 0) throw new Error("Could not find end of " + label + " method.");
  let method = source.slice(start, end);
  for (const [needle, replacement, description] of replacements) {
    method = replaceExactlyOnce(method, needle, replacement, label + ": " + description);
  }
  return source.slice(0, start) + method + source.slice(end);
}

const A4_TRAINER_HELPERS = [
  "      finishA4TrainerPlay(side, handIndex, message) {",
  "        const board=side==='player'?this.p:this.o;",
  "        const id=board?.hand?.[handIndex];",
  "        if(!id||!CARD_MAP[id])return false;",
  "        board.hand.splice(handIndex,1);",
  "        board.discard.push(id);",
  "        sound.draw();",
  "        if(message)this.log(message);",
  "        this.render();",
  "        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);",
  "        return true;",
  "      },",
  "",
  "      resolveA4ElementalSwitch(side, handIndex, benchIndex=null, energyIndex=null) {",
  "        const board=side==='player'?this.p:this.o;",
  "        const trainerId=board?.hand?.[handIndex];",
  "        const trainer=trainerId&&CARD_MAP[trainerId];",
  "        if(this.over||this.actionLocked||this.phase!=='play'||this.currentSide!==side||",
  "          trainer?.playableEffectCardId!=='t_a4_elemental_switch'||!board.active)return false;",
  "        const allowed=['Fire','Water','Lightning'];",
  "        const options=board.bench.flatMap((inst,index)=>(inst.energies||[]).map((type,ei)=>({inst,index,type,energyIndex:ei})))",
  "          .filter(option=>allowed.includes(option.type));",
  "        if(!options.length){if(side==='player')ui.toast('ベンチに移動できる炎・水・雷エネルギーがありません');return false;}",
  "        let chosen=options.find(option=>option.index===Number(benchIndex)&&option.energyIndex===Number(energyIndex));",
  "        if(benchIndex!==null&&!chosen)return false;",
  "        if(!chosen&&side==='player'&&options.length>1){",
  "          const html=options.map(option=>'<div onclick=\"battle.resolveA4ElementalSwitch(\\'player\\','+handIndex+','+option.index+','+option.energyIndex+');ui.closeSelectModal();\" class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex items-center justify-between gap-3\">'+ui.renderMiniCard(option.inst.cardId)+'<span class=\"text-sm font-bold\">'+option.type+'エネルギーを移動</span></div>').join('');",
  "          ui.openSelectModal('エネルギーを移動するベンチポケモンを選択',html,false);",
  "          return false;",
  "        }",
  "        if(!chosen)chosen=options[0];",
  "        const current=board.bench[chosen.index];",
  "        if(!current||current!==chosen.inst||!board.active)return false;",
  "        const moved=current.energies.splice(chosen.energyIndex,1)[0];",
  "        if(!allowed.includes(moved))return false;",
  "        board.active.energies.push(moved);",
  "        return this.finishA4TrainerPlay(side,handIndex,'エレメンタルつけかえ！ベンチからバトルポケモンに'+moved+'エネルギーをつけ替えた！');",
  "      },",
  "",
  "      resolveA4SquirtBottle(side, handIndex, energyIndex=null) {",
  "        const board=side==='player'?this.p:this.o,opponent=side==='player'?this.o:this.p;",
  "        const trainerId=board?.hand?.[handIndex],trainer=trainerId&&CARD_MAP[trainerId];",
  "        if(this.over||this.actionLocked||this.phase!=='play'||this.currentSide!==side||trainer?.playableEffectCardId!=='t_a4_squirt_bottle')return false;",
  "        const options=(opponent.active?.energies||[]).map((type,index)=>({type,index})).filter(option=>option.type==='Fire');",
  "        if(energyIndex===null&&side==='player'&&options.length>1){",
  "          const html=options.map(option=>'<div onclick=\"battle.resolveA4SquirtBottle(\\'player\\','+handIndex+','+option.index+');ui.closeSelectModal();\" class=\"p-3 rounded-xl border bg-white hover:bg-sky-50\">炎エネルギー '+(option.index+1)+' をトラッシュ</div>').join('');",
  "          ui.openSelectModal('トラッシュする炎エネルギーを選択',html,false);",
  "          return false;",
  "        }",
  "        const chosen=energyIndex===null?options[0]:options.find(option=>option.index===Number(energyIndex));",
  "        if(chosen){",
  "          if(opponent.active?.energies?.[chosen.index]!=='Fire')return false;",
  "          opponent.active.energies.splice(chosen.index,1);",
  "        }",
  "        const message=chosen?'ゼニガメじょうろ！相手のバトルポケモンから炎エネルギーを1個トラッシュした！':'ゼニガメじょうろを使ったが、相手のバトルポケモンにトラッシュできる炎エネルギーがなかった。';",
  "        return this.finishA4TrainerPlay(side,handIndex,message);",
  "      },",
  "",
  "      resolveA4DarkPendant(attackingSide, defendingInst) {",
  "        const attacker=attackingSide==='player'?this.p:this.o;",
  "        const defender=attackingSide==='player'?this.o:this.p;",
  "        if(!defendingInst||defender.active!==defendingInst||!attacker?.hand?.length)return false;",
  "        const tool=CARD_MAP[defendingInst.tool],pokemon=CARD_MAP[defendingInst.cardId];",
  "        if(tool?.playableEffectCardId!=='t_a4_dark_pendant'||pokemon?.type!=='Darkness')return false;",
  "        const index=Math.floor(Math.random()*attacker.hand.length);",
  "        const revealed=attacker.hand.splice(index,1)[0];",
  "        if(!revealed)return false;",
  "        attacker.deck=this.shuffle([...attacker.deck,revealed]);",
  "        this.log('ダークペンダントの効果！相手の手札から「'+getCardDisplayName(CARD_MAP[revealed])+'」をランダムに1枚、山札にもどした！');",
  "        return true;",
  "      },",
  ""
].join("\n");

function patchA4ExecTrainer(html) {
  return patchMethod(html,
    "      async execTrainer(side, hIdx) {",
    "\n      resolveIlima(",
    [
      [
        "        if(c.subType==='Tool'){\n          const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>t.inst&&!t.inst.tool);",
        "        if(c.subType==='Tool'){\n          const requiredType=effectId==='t_a4_steel_apron'?'Metal':effectId==='t_a4_dark_pendant'?'Darkness':null;\n          const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>t.inst&&!t.inst.tool&&(!requiredType||CARD_MAP[t.inst.cardId]?.type===requiredType));",
        "restrict Steel Apron to Metal Pokémon and Dark Pendant to Darkness Pokémon"
      ],
      [
        "        // A1 cards first show their Japanese names and stages and stages; evolvesFrom is supplied by",
        "        if(effectId==='t_a4_elemental_switch'){this.resolveA4ElementalSwitch(side,hIdx);return;}\n        if(effectId==='t_a4_squirt_bottle'){this.resolveA4SquirtBottle(side,hIdx);return;}\n\n        // A1 cards first show their Japanese names and stages and stages; evolvesFrom is supplied by",
        "route the two A4 Item cards to their dedicated target-aware resolvers"
      ]
    ],
    "A4 Trainer execution");
}

export function patchA4TrainerEffects(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  let patched=html;

  patched=replaceExactlyOnce(
    patched,
    "      async execTrainer(side, hIdx) {",
    A4_TRAINER_HELPERS+"      async execTrainer(side, hIdx) {",
    "A4 Trainer runtime helpers"
  );
  patched=patchA4ExecTrainer(patched);

  patched=patchMethod(patched,
    "      playPokemonTool(side,hIdx,z,i) {",
    "\n      async execTrainer(",
    [
      [
        "        const inst=z==='active'?board?.active:board?.bench?.[i];\n        if(this.over||this.actionLocked||this.phase!=='play'||this.currentSide!==side||\n          !tool||tool.category!=='Trainer'||tool.subType!=='Tool'||!inst||inst.tool)return false;",
        "        const inst=z==='active'?board?.active:board?.bench?.[i];\n        const targetType=CARD_MAP[inst?.cardId]?.type;\n        const requiredType=tool?.playableEffectCardId==='t_a4_steel_apron'?'Metal':tool?.playableEffectCardId==='t_a4_dark_pendant'?'Darkness':null;\n        if(this.over||this.actionLocked||this.phase!=='play'||this.currentSide!==side||\n          !tool||tool.category!=='Trainer'||tool.subType!=='Tool'||!inst||inst.tool||(requiredType&&targetType!==requiredType)){\n          if(side==='player'&&requiredType&&inst&&targetType!==requiredType)ui.toast(requiredType==='Metal'?'鋼鉄のまえかけは鋼ポケモンにしかつけられません':'ダークペンダントは悪ポケモンにしかつけられません');\n          return false;\n        }",
        "validate the exact eligible Pokémon type before attaching an A4 Tool"
      ],
      [
        "        inst.tool=id;\n        const toolHpBonus=",
        "        inst.tool=id;\n        if(tool.playableEffectCardId==='t_a4_steel_apron')this.clearSpecialConditions(inst);\n        const toolHpBonus=",
        "Steel Apron cures all Special Conditions when attached"
      ]
    ],
    "A4 Tool attachment");

  patched=patchMethod(patched,
    "      applySpecialCondition(inst, condition) {",
    "\n      clearSpecialConditions(",
    [[
      "        if(!inst||!allowed.includes(condition)) return false;",
      "        if(!inst||!allowed.includes(condition)) return false;\n        const attachedTool=CARD_MAP[inst.tool];\n        if(attachedTool?.playableEffectCardId==='t_a4_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')return false;",
      "Steel Apron prevents Special Conditions on its attached Metal Pokémon"
    ]],
    "A4 Special Condition protection");

  patched=patchMethod(patched,
    "      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {",
    "\n      preventFirstAttackDamage(",
    [[
      "        damage=Math.max(0,damage);\n        if(effect?.flipCoinToPreventAttackDamage&&damage>0&&Math.random()<0.5)return 0;",
      "        const targetCard=CARD_MAP[inst?.cardId]||{};\n        const attachedTool=CARD_MAP[inst?.tool];\n        if(attackerType&&attachedTool?.playableEffectCardId==='t_a4_steel_apron'&&targetCard.type==='Metal')damage-=10;\n        const targetNames=[targetCard.sourceNameEN,targetCard.name,targetCard.jpName,targetCard.nameJa,targetCard.enDetail?.name].filter(Boolean).map(value=>String(value).trim().toLowerCase());\n        const isSteelix=targetNames.some(name=>name==='steelix'||name==='ハガネール');\n        const isSkarmoryEx=!!targetCard.isEx&&targetNames.some(name=>name==='skarmory'||name==='エアームド'||name==='skarmory ex'||name==='エアームドex');\n        const defendingBoard=defendingSide==='player'?this.p:this.o;\n        if(attackerType&&Number(defendingBoard?.mikanDamageReductionUntilTurn||0)>=this.turn&&(isSteelix||isSkarmoryEx))damage-=50;\n        damage=Math.max(0,damage);\n        if(effect?.flipCoinToPreventAttackDamage&&damage>0&&Math.random()<0.5)return 0;",
      "apply Steel Apron -10 and the temporary Jasmine/Mikan reduction to attack damage"
    ]],
    "A4 attack damage reduction");

  patched=patchMethod(patched,
    "      resolveKnockoutBatch({",
    "\n      getEffectiveRetreatCost(",
    [[
      "            boards[owner].discard.push(...(inst.under||[]),inst.cardId,...(inst.tool?[inst.tool]:[]));\n            inst.tool=null;",
      "            const rescuedByScarf=afterAttack&&!!attackingSide&&owner===defenderSide&&CARD_MAP[inst.tool]?.playableEffectCardId==='t_a4_rescue_scarf';\n            if(rescuedByScarf){\n              boards[owner].hand.push(...(inst.under||[]),inst.cardId);\n              if(inst.tool)boards[owner].discard.push(inst.tool);\n              this.log('レスキュースカーフの効果！きぜつしたポケモンを手札にもどした！（エネルギーとどうぐはトラッシュ）');\n            }else{\n              boards[owner].discard.push(...(inst.under||[]),inst.cardId,...(inst.tool?[inst.tool]:[]));\n            }\n            inst.tool=null;",
      "return the Knocked Out Pokémon and evolution stack to hand only after opponent attack damage"
    ]],
    "A4 Rescue Scarf Knock Out handling");

  patched=replaceExactlyOnce(
    patched,
    "        const defendingInst = opp.active;",
    "        const defendingInst = opp.active;\n        const defendingHpBeforeAttack = Number(defendingInst?.hp||0);",
    "Dark Pendant pre-attack Active HP snapshot"
  );

  patched=replaceExactlyOnce(
    patched,
    "        this.resolveKnockoutBatch({attackingSide:side,attackingInst,defendingInst,afterAttack:true});\n        if(ge.revealOpponentHand)this.revealOpponentHandForSide(side,opp);",
    "        if(defendingInst && Number(defendingInst.hp)<defendingHpBeforeAttack) this.resolveA4DarkPendant(side,defendingInst);\n        this.resolveKnockoutBatch({attackingSide:side,attackingInst,defendingInst,afterAttack:true});\n        if(ge.revealOpponentHand)this.revealOpponentHandForSide(side,opp);",
    "Dark Pendant post-attack damage trigger"
  );

  return patched.replace("</body>", PATCH_MARKER+"\n</body>");
}
