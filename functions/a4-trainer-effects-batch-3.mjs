const PATCH_MARKER = "/* A4 Trainer effects batch 3 runtime v1 */";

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

export function patchA4TrainerEffectsBatch3(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  let patched = html;

  patched = patchMethod(
    patched,
    "      playPokemonTool(side,hIdx,z,i) {",
    "\n      async execTrainer(side, hIdx) {",
    [[
      "          (toolEffectId==='t_steel_apron'&&CARD_MAP[inst.cardId]?.type!=='Metal'))return false;",
      "          (toolEffectId==='t_steel_apron'&&CARD_MAP[inst.cardId]?.type!=='Metal')||\n          (toolEffectId==='t_dark_pendant'&&CARD_MAP[inst.cardId]?.type!=='Darkness'))return false;",
      "restrict Dark Pendant to Darkness Pokémon"
    ]],
    "Pokémon Tool attachment"
  );

  patched = patchMethod(
    patched,
    "      async execTrainer(side, hIdx) {",
    "\n      resolveIlima(",
    [
      [
        "          const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>t.inst&&!t.inst.tool);",
        "          const requiredType=effectId==='t_steel_apron'?'Metal':effectId==='t_dark_pendant'?'Darkness':null;\n          const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))].filter(t=>t.inst&&!t.inst.tool&&(!requiredType||CARD_MAP[t.inst.cardId]?.type===requiredType));",
        "show only legal Steel Apron and Dark Pendant attachment targets"
      ],
      [
        "          const coinResults=[0,1,2].map(()=>Math.random()<0.5);",
        "          const coinResults=[0,1,2].map(()=>this.rollA4EffectCoin(side));",
        "make Fisherman's coin flips respect Itsuki"
      ],
      [
        "        else if (effectId === 't_kai') {",
        [
          "        else if(effectId==='t_itsuki'){",
          "          s.itsukiGuaranteedHeadsTurn=this.turn;",
          "          this.log('イツキの効果！この番、次に投げるコインは必ずオモテ！');",
          "        }",
          "        else if(effectId==='t_silver'){",
          "          const supporters=opp.hand.map((cardId,index)=>({cardId,index,card:CARD_MAP[cardId]}))",
          "            .filter(item=>item.card?.category==='Trainer'&&item.card?.subType==='Supporter');",
          "          if(!supporters.length){",
          "            this.log('シルバーを使ったが、相手の手札にサポートがなかった。');",
          "          }else if(side==='player'){",
          "            this.pendingA4SilverChoice={side,sessionId:this.sessionId,turn:this.turn};",
          "            this.actionLocked=true;",
          "            const html=opp.hand.map((cardId,index)=>{",
          "              const card=CARD_MAP[cardId];",
          "              const eligible=card?.category==='Trainer'&&card?.subType==='Supporter';",
          "              const click=eligible?' onclick=\"battle.resolveA4Silver(\\'player\\','+index+');ui.closeSelectModal();\"':'';",
          "              return '<div'+click+' class=\"p-2 rounded-xl border '+(eligible?'cursor-pointer hover:bg-sky-50':'opacity-60')+'\">'+",
          "                ui.renderMiniCard(cardId)+'<div class=\"text-xs text-center font-bold\">'+escapeHtml(getCardDisplayName(card))+'</div>'+",
          "                '<div class=\"text-[10px] text-center\">'+(eligible?'サポート：山札にもどす':'対象外')+'</div></div>';",
          "            }).join('');",
          "            this.render();",
          "            ui.openSelectModal('シルバー：相手の手札を公開。山札にもどすサポートを選択',",
          "              '<div class=\"grid grid-cols-2 gap-2 max-h-[65vh] overflow-auto\">'+html+'</div>',true);",
          "            return;",
          "          }else{",
          "            const selected=supporters[Math.floor(Math.random()*supporters.length)];",
          "            this.resolveA4Silver(side,selected.index);",
          "          }",
          "        }",
          "        else if (effectId === 't_kai') {"
        ].join("\n"),
        "implement Itsuki and hand-revealing Silver Supporters"
      ]
    ],
    "Trainer execution"
  );

  patched = patchMethod(
    patched,
    "      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false, attackingSide=null) {",
    "\n      preventFirstAttackDamage(",
    [[
      "        if(effect?.flipCoinToPreventAttackDamage&&damage>0&&Math.random()<0.5)return 0;",
      "        if(effect?.flipCoinToPreventAttackDamage&&damage>0&&this.rollA4EffectCoin(defendingSide))return 0;",
      "apply Itsuki to defensive Ability coin flips"
    ]],
    "attack damage defenses"
  );

  patched = patchMethod(
    patched,
    "      resolveGenericAbility(side,z,i,targetZone=null,targetIndex=0,handCardIndex=null) {",
    "\n      useAbility(side, z, i) {",
    [
      [
        "const heads=Math.random()<0.5;",
        "const heads=this.rollA4EffectCoin(side);",
        "apply Itsuki to Ability coin flips"
      ],
      [
        "const heads=ge.action!=='applyOpponentStatusIfHeads'||Math.random()<0.5;",
        "const heads=ge.action!=='applyOpponentStatusIfHeads'||this.rollA4EffectCoin(side);",
        "apply Itsuki to conditional Ability coin flips"
      ]
    ],
    "generic Ability resolver"
  );

  patched = patchMethod(
    patched,
    "      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {",
    "\n      showDmg(",
    [
      [
        "          const heads=Math.random()<0.5;\n          this.log(`ワザの妨害効果：コイントスは${heads?'オモテ。ワザを使える！':'ウラ。ワザは失敗！'}`);",
        "          const heads=this.rollA4EffectCoin(side);\n          this.log(`ワザの妨害効果：コイントスは${heads?'オモテ。ワザを使える！':'ウラ。ワザは失敗！'}`);",
        "apply Itsuki to attack-failure coin flips"
      ],
      [
        "while(coinRolls<10&&!tails){coinRolls++;if(Math.random()<0.5)coinHeads++;else tails=true;}",
        "while(coinRolls<10&&!tails){coinRolls++;if(this.rollA4EffectCoin(side))coinHeads++;else tails=true;}",
        "apply Itsuki to repeated attack coin flips"
      ],
      [
        "for(let coin=0;coin<coinRolls;coin++) if(Math.random()<0.5) coinHeads++;",
        "for(let coin=0;coin<coinRolls;coin++) if(this.rollA4EffectCoin(side)) coinHeads++;",
        "apply Itsuki to multi-coin attacks"
      ],
      [
        "          opp.active.hp -= damageToApply;",
        "          opp.active.hp -= damageToApply;\n          if(opp.active===defendingInst){defendingInst.a4OpponentAttackDamageTurn=this.turn;this.resolveA4DarkPendant(side,defendingInst);}",
        "record real Active attack damage and trigger Dark Pendant"
      ],
      [
        "            target.hp-=extraDamage;",
        "            target.hp-=extraDamage;if(extraDamage>0)target.a4OpponentAttackDamageTurn=this.turn;",
        "record attack-effect damage for Rescue Scarf Knock Outs"
      ]
    ],
    "Pokémon attack resolver"
  );

  patched = patchMethod(
    patched,
    "      resolveKnockoutBatch({attackingSide=null,attackingInst=null,defendingInst=null,nextSide=null,afterAttack=false,afterCheckup=false}={}) {",
    "\n      checkKO(",
    [
      [
        "            if(remainingHp>0){\n              const heads=Math.random()<0.5;",
        "            if(remainingHp>0){\n              const heads=this.rollA4EffectCoin(defenderSide);",
        "apply Itsuki to Knock Out-prevention Ability"
      ],
      [
        "          if(effect?.knockoutAttackerIfHeadsOnActiveKnockout&&attackingInst.hp>0){\n            const heads=Math.random()<0.5;",
        "          if(effect?.knockoutAttackerIfHeadsOnActiveKnockout&&attackingInst.hp>0){\n            const heads=this.rollA4EffectCoin(defenderSide);",
        "apply Itsuki to Knock Out counter Ability"
      ],
      [
        "            if(card.ability?.genericEffect?.preventOpponentPointsOnKnockoutIfHeads){\n              const heads=Math.random()<0.5;",
        "            if(card.ability?.genericEffect?.preventOpponentPointsOnKnockoutIfHeads){\n              const heads=this.rollA4EffectCoin(owner);",
        "apply Itsuki to Knock Out point-prevention Ability"
      ],
      [
        "            boards[owner].discard.push(...(inst.under||[]),inst.cardId,...(inst.tool?[inst.tool]:[]));\n            inst.tool=null;",
        [
          "            const rescuedByScarf=afterAttack&&!!attackingSide&&owner===defenderSide&&",
          "              Number(inst.a4OpponentAttackDamageTurn||0)===this.turn&&",
          "              CARD_MAP[inst.tool]?.playableEffectCardId==='t_rescue_scarf';",
          "            if(rescuedByScarf){",
          "              boards[owner].hand.push(...(inst.under||[]),inst.cardId);",
          "              if(inst.tool)boards[owner].discard.push(inst.tool);",
          "              inst.under=[];",
          "              this.log('レスキュースカーフの効果！きぜつしたポケモンと進化カードを手札にもどした！');",
          "            }else{",
          "              boards[owner].discard.push(...(inst.under||[]),inst.cardId,...(inst.tool?[inst.tool]:[]));",
          "            }",
          "            inst.tool=null;",
          "            inst.a4OpponentAttackDamageTurn=0;"
        ].join("\n"),
        "return the KO'd Pokémon and evolution stack only when the opponent's attack caused the Knock Out"
      ]
    ],
    "Knock Out batch resolver"
  );

  patched = patchMethod(
    patched,
    "      checkKO(defSide, z, i, isBench = false) {",
    "\n      promote(side, bi) {",
    [[
      "        if(knockoutAbility?.preventOpponentPointsOnKnockoutIfHeads){\n          const heads=Math.random()<0.5;",
      "        if(knockoutAbility?.preventOpponentPointsOnKnockoutIfHeads){\n          const heads=this.rollA4EffectCoin(defSide);",
      "apply Itsuki to individual Knock Out Ability coin flips"
    ]],
    "individual Knock Out resolver"
  );

  const helpers = [
    "      rollA4EffectCoin(side) {",
    "        const board=side==='player'?this.p:this.o;",
    "        if(board&&Number(board.itsukiGuaranteedHeadsTurn||0)===Number(this.turn)){",
    "          board.itsukiGuaranteedHeadsTurn=0;",
    "          this.log('イツキの効果！次のコイントスは必ずオモテ！');",
    "          return true;",
    "        }",
    "        return Math.random()<0.5;",
    "      },",
    "",
    "      resolveA4DarkPendant(attackingSide,defendingInst) {",
    "        const defendingBoard=attackingSide==='player'?this.o:this.p;",
    "        const attackingBoard=attackingSide==='player'?this.p:this.o;",
    "        const card=CARD_MAP[defendingInst?.cardId]||{};",
    "        const tool=CARD_MAP[defendingInst?.tool]||{};",
    "        if(!defendingInst||!defendingBoard||!attackingBoard||",
    "          defendingBoard.active!==defendingInst||card.type!=='Darkness'||",
    "          tool.playableEffectCardId!=='t_dark_pendant'||!attackingBoard.hand?.length)return false;",
    "        const index=Math.floor(Math.random()*attackingBoard.hand.length);",
    "        const chosen=attackingBoard.hand.splice(index,1)[0];",
    "        if(!chosen)return false;",
    "        attackingBoard.deck.push(chosen);",
    "        attackingBoard.deck=this.shuffle(attackingBoard.deck);",
    "        this.log('ダークペンダントの効果！相手の手札から'+getCardDisplayName(CARD_MAP[chosen])+'を公開し、山札にもどしてシャッフル！');",
    "        return true;",
    "      },",
    "",
    "      resolveA4Silver(side,handIndex) {",
    "        const pending=this.pendingA4SilverChoice;",
    "        const ownBoard=side==='player'?this.p:this.o;",
    "        const opponentBoard=side==='player'?this.o:this.p;",
    "        if(this.over||this.currentSide!==side||!ownBoard||!opponentBoard||",
    "          !Number.isInteger(handIndex)||handIndex<0||handIndex>=opponentBoard.hand.length||",
    "          (side==='player'&&!this.actionLocked))return false;",
    "        if(side==='player'&&(!pending||pending.side!==side||pending.sessionId!==this.sessionId||pending.turn!==this.turn))return false;",
    "        const cardId=opponentBoard.hand[handIndex];",
    "        const card=CARD_MAP[cardId];",
    "        if(card?.category!=='Trainer'||card?.subType!=='Supporter')return false;",
    "        opponentBoard.hand.splice(handIndex,1);",
    "        opponentBoard.deck.push(cardId);",
    "        opponentBoard.deck=this.shuffle(opponentBoard.deck);",
    "        this.pendingA4SilverChoice=null;",
    "        this.actionLocked=false;",
    "        this.log('シルバーの効果！相手の手札から'+getCardDisplayName(card)+'を選び、山札にもどしてシャッフル！');",
    "        this.render();",
    "        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);",
    "        return true;",
    "      },",
    ""
  ].join("\n");

  patched = replaceExactlyOnce(
    patched,
    "      resolveElementalSwitch(side, benchIndex, energyType, handIndex) {",
    helpers + "      resolveElementalSwitch(side, benchIndex, energyType, handIndex) {",
    "A4 Trainer helper methods"
  );

  patched += "\n" + PATCH_MARKER + "\n";
  return patched;
}

export { PATCH_MARKER };