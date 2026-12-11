const PATCH_MARKER = "/* A4 Trainer effects batch 1 runtime v1 */";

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

function patchA4TrainerEffectsBatch1(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  let patched = html;

  patched = patchMethod(patched,
    "      playPokemonTool(side,hIdx,z,i) {",
    "\n      async execTrainer(side, hIdx) {",
    [
      [
        "        if(this.over||this.actionLocked||this.phase!=='play'||this.currentSide!==side||\n          !tool||tool.category!=='Trainer'||tool.subType!=='Tool'||!inst||inst.tool)return false;",
        "        const toolEffectId=tool?.playableEffectCardId||tool?.id;\n        if(this.over||this.actionLocked||this.phase!=='play'||this.currentSide!==side||\n          !tool||tool.category!=='Trainer'||tool.subType!=='Tool'||!inst||inst.tool||\n          (toolEffectId==='t_steel_apron'&&CARD_MAP[inst.cardId]?.type!=='Metal'))return false;",
        "restrict Steel Apron to Metal Pokémon"
      ],
      [
        "        sound.draw();\n        this.log(`${getCardDisplayName(tool)}を${getCardDisplayName(CARD_MAP[inst.cardId])}につけた！`);",
        "        if(toolEffectId==='t_steel_apron')this.clearSpecialConditions(inst);\n        sound.draw();\n        this.log(`${getCardDisplayName(tool)}を${getCardDisplayName(CARD_MAP[inst.cardId])}につけた！`);",
        "remove existing Special Conditions when Steel Apron is attached"
      ]
    ],
    "Pokémon Tool attachment");

  patched = patchMethod(patched,
    "      applySpecialCondition(inst, condition) {",
    "\n      clearSpecialConditions(",
    [[
      "        if(ownEffect.preventSpecialConditions||teamConditionGuard||(condition==='Asleep'&&ownEffect.cannotBeAsleep))return false;",
      "        const steelApronProtection=inst.tool&&CARD_MAP[inst.tool]?.playableEffectCardId==='t_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal';\n        if(ownEffect.preventSpecialConditions||teamConditionGuard||steelApronProtection||(condition==='Asleep'&&ownEffect.cannotBeAsleep))return false;",
      "prevent Special Conditions while a Metal Pokémon has Steel Apron"
    ]],
    "Special Condition resolver");

  patched = patchMethod(patched,
    "      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {",
    "\n      preventFirstAttackDamage(",
    [
      [
        "      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false) {",
        "      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false, attackingSide=null) {",
        "accept the side that declared the attack during damage previews"
      ],
      [
        "        damage=Math.max(0,damage);",
        "        const incomingOpponentAttack=attackingSide?attackingSide!==defendingSide:!!this.resolvingAttackSide&&this.resolvingAttackSide!==defendingSide;\n        if(incomingOpponentAttack&&inst?.tool&&CARD_MAP[inst.tool]?.playableEffectCardId==='t_steel_apron'&&CARD_MAP[inst.cardId]?.type==='Metal')damage-=10;\n        damage=Math.max(0,damage);",
        "reduce incoming opponent Pokémon attack damage by 10 for Steel Apron"
      ]
    ],
    "attack damage defenses");

  patched = patchMethod(patched,
    "      attackDamageWithActiveWeakness(inst, amount, attackerType=null, attackerIsEx=false, ignoreWeakness=false) {",
    "\n      calcDamagePreview(",
    [
      [
        "      attackDamageWithActiveWeakness(inst, amount, attackerType=null, attackerIsEx=false, ignoreWeakness=false) {",
        "      attackDamageWithActiveWeakness(inst, amount, attackerType=null, attackerIsEx=false, ignoreWeakness=false, attackingSide=null) {",
        "accept the attacking side in the unified Active Weakness calculation"
      ],
      [
        "        const final=this.attackDamageAfterDefenses(inst,rawDamage,attackerType,attackerIsEx);",
        "        const final=this.attackDamageAfterDefenses(inst,rawDamage,attackerType,attackerIsEx,attackingSide);",
        "pass the attacking side through to attached Tool damage reductions"
      ]
    ],
    "Active Weakness damage calculation");

  const unifiedPreviewCall="            defInst,dmg,attC.type,attC.isEx,!!atk.genericEffect?.ignoreWeakness\n          );";
  const directPreviewCall="        const final=this.attackDamageAfterDefenses(defInst,dmg,attC.type,attC.isEx);";
  if(patched.includes(unifiedPreviewCall)){
    patched=replaceExactlyOnce(
      patched,unifiedPreviewCall,
      "            defInst,dmg,attC.type,attC.isEx,!!atk.genericEffect?.ignoreWeakness,side\n          );",
      "Active damage preview attacking-side context"
    );
  }else if(patched.includes(directPreviewCall)){
    patched=replaceExactlyOnce(
      patched,directPreviewCall,
      "        const final=this.attackDamageAfterDefenses(defInst,dmg,attC.type,attC.isEx,side);",
      "direct damage preview attacking-side context"
    );
  }else{
    throw new Error("Could not find a supported damage preview call for Steel Apron.");
  }

  patched = patchMethod(patched,
    "      async execTrainer(side, hIdx) {",
    "\n      resolveIlima(",
    [
      [
        "        s.hand.splice(hIdx, 1); s.discard.push(id);\n        if (c.subType === 'Supporter') s.supporterUsed = true;\n        sound.draw();",
        `        if(effectId==='t_elemental_switch'){
          if(!s.active){if(side==='player')ui.toast('バトル場のポケモンがいません');return;}
          const choices=s.bench.flatMap((inst,benchIndex)=>[...new Set((inst?.energies||[]).filter(type=>['Fire','Water','Lightning'].includes(type)))].map(energyType=>({inst,benchIndex,energyType})));
          if(!choices.length){if(side==='player')ui.toast('ベンチに移動できる炎・水・雷エネルギーがありません');return;}
          if(side==='player'){
            const labels={Fire:'炎',Water:'水',Lightning:'雷'};
            const html=choices.map(choice=>'<div onclick="battle.resolveElementalSwitch(\\'player\\','+choice.benchIndex+',\\''+choice.energyType+'\\','+hIdx+');ui.closeSelectModal();" class="p-3 rounded-2xl bg-slate-50 hover:bg-sky-50 border cursor-pointer flex flex-col items-center">'+ui.renderMiniCard(choice.inst.cardId)+'<span class="text-xs font-black text-sky-700 mt-1">'+labels[choice.energyType]+'エネルギーをバトル場へ</span></div>').join('');
            ui.openSelectModal('エレメンタルつけかえ：移動するエネルギーを選択',html,false);
          }else{
            const choice=choices[0];
            this.resolveElementalSwitch(side,choice.benchIndex,choice.energyType,hIdx);
          }
          return;
        }
        if(effectId==='t_kotone'){
          if(!s.active||s.active.hp>=s.active.maxHp||!s.bench.length){if(side==='player')ui.toast('ダメージを受けたバトルポケモンとベンチポケモンが必要です');return;}
          if(side==='player'){
            const html=s.bench.map((inst,benchIndex)=>'<div onclick="battle.resolveKotone(\\'player\\','+benchIndex+','+hIdx+');ui.closeSelectModal();" class="p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 border cursor-pointer flex flex-col items-center">'+ui.renderMiniCard(inst.cardId)+'<span class="text-xs font-black text-emerald-700 mt-1">バトル場と入れ替える</span></div>').join('');
            ui.openSelectModal('コトネ：バトル場に出すポケモンを選択',html,false);
          }else{
            this.resolveKotone(side,this.chooseOwnActiveIndex(side),hIdx);
          }
          return;
        }
        s.hand.splice(hIdx, 1); s.discard.push(id);
        if (c.subType === 'Supporter') s.supporterUsed = true;
        sound.draw();`,
        "open validated target selection before consuming Elemental Switch or Kotone"
      ],
      [
        "        if (effectId === 't_kai') {",
        "        if (effectId === 't_squirt_bottle') {\n          const fireIndex=Array.isArray(opp.active?.energies)?opp.active.energies.indexOf('Fire'):-1;\n          if(fireIndex>=0){opp.active.energies.splice(fireIndex,1);this.log('ゼニガメじょうろの効果で、相手のバトルポケモンから炎エネルギーを1個トラッシュした！');}\n          else this.log('ゼニガメじょうろを使ったが、相手のバトルポケモンに炎エネルギーがなかった。');\n        }\n        else if (effectId === 't_kai') {",
        "discard one Fire Energy from the opponent's Active Pokémon"
      ]
    ],
    "Trainer execution");

  patched = replaceExactlyOnce(patched,
    "      resolveOpponentActiveSwitch(",
    `      resolveElementalSwitch(side, benchIndex, energyType, handIndex) {
        const board=side==='player'?this.p:this.o;
        const id=board?.hand?.[handIndex],card=id&&CARD_MAP[id];
        const source=board?.bench?.[benchIndex],active=board?.active;
        if(this.over||this.actionLocked||this.phase!=='play'||this.currentSide!==side||
          Number(board?.trainerBlockedUntilTurn||0)>=this.turn||Number(board?.itemBlockedUntilTurn||0)>=this.turn||
          !card||card.category!=='Trainer'||(card.playableEffectCardId||card.id)!=='t_elemental_switch'||
          !active||!source||!Array.isArray(source.energies)||!Array.isArray(active.energies)||
          !['Fire','Water','Lightning'].includes(energyType))return false;
        const energyIndex=source.energies.indexOf(energyType);
        if(energyIndex<0)return false;
        board.hand.splice(handIndex,1);
        board.discard.push(id);
        source.energies.splice(energyIndex,1);
        active.energies.push(energyType);
        const labels={Fire:'炎',Water:'水',Lightning:'雷'};
        this.log('エレメンタルつけかえの効果で、ベンチから'+labels[energyType]+'エネルギーをバトルポケモンにつけ替えた！');
        sound.energy();
        this.render();
        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);
        return true;
      },

      resolveKotone(side, benchIndex, handIndex) {
        const board=side==='player'?this.p:this.o;
        const id=board?.hand?.[handIndex],card=id&&CARD_MAP[id];
        if(this.over||this.actionLocked||this.phase!=='play'||this.currentSide!==side||
          !card||card.category!=='Trainer'||card.subType!=='Supporter'||
          (card.playableEffectCardId||card.id)!=='t_kotone'||!this.canUseSupporter(side)||
          !board.active||Number(board.active.hp)>=Number(board.active.maxHp)||!board.bench?.[benchIndex])return false;
        board.hand.splice(handIndex,1);
        board.discard.push(id);
        board.supporterUsed=true;
        const switched=this.resolveSabrina(side,benchIndex);
        if(!switched)return false;
        this.log('コトネの効果で、ダメージを受けたバトルポケモンをベンチに戻した！');
        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);
        return true;
      },

      resolveOpponentActiveSwitch(`,
    "add validated Elemental Switch and Kotone resolvers");

  patched += "\n" + PATCH_MARKER + "\n";
  return patched;
}

export { PATCH_MARKER, patchA4TrainerEffectsBatch1 };
