const PATCH_MARKER = "/* Ilima Kai Iono and Giant Cape runtime v1 */";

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

function patchIlimaKaiIonoTrainers(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  let patched = html;

  patched = patchMethod(patched,
    "      normalizeRemotePokemon(inst) {",
    "\n      normalizeRemoteBoard(",
    [
      [
        "        const maxHp = Number(inst.maxHp);\n        const hp = Number(inst.hp);\n        const turnPlayed = Number(inst.turnPlayed);\n        if (!Number.isFinite(maxHp) || maxHp !== Number(card.hp) || !Number.isFinite(hp) || hp < 0 || hp > maxHp || !Number.isInteger(turnPlayed) || turnPlayed < 0 || turnPlayed > 100000) return null;",
        "        const tool = inst.tool == null ? null : (typeof inst.tool === 'string' && CARD_MAP[inst.tool]?.category === 'Trainer' && CARD_MAP[inst.tool]?.subType === 'Tool' ? inst.tool : undefined);\n        if (tool === undefined) return null;\n        const toolHpBonus = tool && CARD_MAP[tool]?.playableEffectCardId === 't_giant_cape' ? 20 : 0;\n        const maxHp = Number(inst.maxHp);\n        const hp = Number(inst.hp);\n        const turnPlayed = Number(inst.turnPlayed);\n        if (!Number.isFinite(maxHp) || maxHp !== Number(card.hp) + toolHpBonus || !Number.isFinite(hp) || hp < 0 || hp > maxHp || !Number.isInteger(turnPlayed) || turnPlayed < 0 || turnPlayed > 100000) return null;",
        "validate the exact HP bonus from an attached Giant Cape"
      ],
      [
        "        const tool = inst.tool == null ? null : (typeof inst.tool === 'string' && CARD_MAP[inst.tool]?.category === 'Trainer' && CARD_MAP[inst.tool]?.subType === 'Tool' ? inst.tool : undefined);\n        if (tool === undefined) return null;\n        const allowedStatus=",
        "        const allowedStatus=",
        "avoid redeclaring the Tool after its HP bonus has been validated"
      ]
    ],
    "remote Pokémon normalization");

  patched = patchMethod(patched,
    "      playPokemonTool(side,hIdx,z,i) {",
    "\n      async execTrainer(side, hIdx) {",
    [[
      "        inst.tool=id;\n        sound.draw();",
      "        inst.tool=id;\n        const toolHpBonus=tool.playableEffectCardId==='t_giant_cape'?20:0;\n        if(toolHpBonus){inst.maxHp=Number(inst.maxHp||CARD_MAP[inst.cardId]?.hp||0)+toolHpBonus;inst.hp=Number(inst.hp||0)+toolHpBonus;}\n        sound.draw();",
      "apply Giant Cape's +20 maximum HP when attached"
    ]],
    "Pokémon Tool attachment");

  patched = patchMethod(patched,
    "      async execTrainer(side, hIdx) {",
    "\n      resolveOpponentActiveSwitch(",
    [
      [
        "        s.hand.splice(hIdx, 1); s.discard.push(id);\n        if (c.subType === 'Supporter') s.supporterUsed = true;\n        sound.draw();\n\n        if (effectId === 't_prof_research')",
        "        if(effectId==='t_ilima'){\n          const targets=[{z:'active',i:0,inst:s.active},...s.bench.map((inst,i)=>({z:'bench',i,inst}))]\n            .filter(t=>t.inst&&CARD_MAP[t.inst.cardId]?.type==='Colorless'&&t.inst.hp<t.inst.maxHp&&\n              s.hand.length-1+1+(t.inst.under||[]).length<=10&&(t.z!=='active'||s.bench.length>0));\n          if(!targets.length){if(side==='player')ui.toast('イリマを使える、ダメージを受けた無色ポケモンがいません');return;}\n          if(side==='player'){\n            const html=targets.map(t=>'<div onclick=\"ui.closeSelectModal();battle.resolveIlima(\\'player\\',\\''+t.z+'\\','+t.i+','+hIdx+');\" class=\"p-3 rounded-2xl bg-slate-50 hover:bg-emerald-50 border cursor-pointer flex flex-col items-center\">'+ui.renderMiniCard(t.inst.cardId)+'<span class=\"text-xs font-black text-emerald-700 mt-1\">HP '+t.inst.hp+'/'+t.inst.maxHp+'・手札にもどす</span></div>').join('');\n            ui.openSelectModal('イリマ：回収する無色ポケモンを選択',html,false);\n          }else{\n            const target=targets.sort((a,b)=>(b.inst.maxHp-b.inst.hp)-(a.inst.maxHp-a.inst.hp))[0];\n            this.resolveIlima(side,target.z,target.i,hIdx);\n          }\n          return;\n        }\n        s.hand.splice(hIdx, 1); s.discard.push(id);\n        if (c.subType === 'Supporter') s.supporterUsed = true;\n        sound.draw();\n\n        if (effectId === 't_kai') {\n          const targets=[s.active,...s.bench].filter(inst=>inst&&Array.isArray(inst.energies)&&inst.energies.includes('Water'));\n          for(const inst of targets)inst.hp=Math.min(inst.maxHp,inst.hp+40);\n          this.log('カイの効果で、水エネルギーがついている自分のポケモン全員のHPを40回復した！');\n        }\n        else if(effectId==='t_iono'){\n          const ownCount=s.hand.length;\n          s.deck=this.shuffle([...s.deck,...s.hand]);s.hand=[];\n          this.drawCards(side,ownCount);\n          if(this.isOnlineP2P&&side==='player'){\n            try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'iono'});}\n            catch(error){ui.toast('ナンジャモの効果送信に失敗しました');}\n          }else{\n            const opponentCount=opp.hand.length;\n            opp.deck=this.shuffle([...opp.deck,...opp.hand]);opp.hand=[];\n            this.drawCards(side==='player'?'opp':'player',opponentCount);\n          }\n          this.log('ナンジャモの効果で、おたがいの手札を山札にもどして同じ枚数引いた！');\n        }\n        else if (effectId === 't_prof_research')",
        "support Ilima, Kai and Iono using their exact printed effects"
      ]
    ],
    "Trainer card execution");

  patched = patchMethod(patched,
    "      async execTrainer(side, hIdx) {",
    "\n      resolveOpponentActiveSwitch(",
    [[
      "        s.hand.splice(hIdx, 1); s.discard.push(id);\n        if (c.subType === 'Supporter') s.supporterUsed = true;\n        sound.draw();\n\n        if (effectId === 't_kai') {",
      "        if(effectId==='t_kotone'){\n          const active=s.active;\n          if(!active||Number(active.hp)>=Number(active.maxHp)||!s.bench.length){if(side==='player')ui.toast('コトネを使える、ダメージを受けたバトルポケモンがいないか、ベンチが空です');return;}\n          if(side==='player'){\n            const html=s.bench.map((inst,bi)=>'<div onclick=\\\"ui.closeSelectModal();battle.resolveKotone(\\\\'player\\\\','+bi+','+hIdx+');\\\" class=\\\"p-3 rounded-2xl bg-slate-50 hover:bg-sky-50 border cursor-pointer flex flex-col items-center\\\">'+ui.renderMiniCard(inst.cardId)+'<span class=\\\"text-xs font-black text-sky-700 mt-1\\\">バトル場に出す</span></div>').join('');\n            ui.openSelectModal('コトネ：バトル場に出すポケモンを選択',html,false);\n          }else{\n            this.resolveKotone(side,this.chooseOwnActiveIndex(side),hIdx);\n          }\n          return;\n        }\n        s.hand.splice(hIdx, 1); s.discard.push(id);\n        if (c.subType === 'Supporter') s.supporterUsed = true;\n        sound.draw();\n\n        if (effectId === 't_kai') {",
      "dispatch Kotone only when the Active Pokémon is damaged and a Bench replacement exists"
    ]],
    "Kotone Trainer execution");
  patched = patchMethod(patched,
    "      receiveRemoteEffect(msg) {",
    "\n      receiveRemoteState(",
    [[
      "        } else if (msg.effect === 'sabrina') {",
      "        } else if (msg.effect === 'iono') {\n          const count=this.p.hand.length;\n          this.p.deck=this.shuffle([...this.p.deck,...this.p.hand]);this.p.hand=[];\n          this.drawCards('player',count);\n          this.localBoardRevision++;\n          this.log('相手のナンジャモ！手札を山札にもどして同じ枚数引きました。');\n          this.render();\n          this.sendBoardAck();\n        } else if (msg.effect === 'sabrina') {",
      "resolve the remote player's own hand shuffle and equal-count redraw"
    ]],
    "remote Iono effect");

  patched = patchMethod(patched,
    "      resolveOpponentActiveSwitch(",
    "\n      resolveSabrina(",
    [[
      "      resolveOpponentActiveSwitch(",
      "      resolveIlima(side,z,i,hIdx,promotionIndex=null) {\n        const board=side==='player'?this.p:this.o;\n        const id=board?.hand?.[hIdx],trainer=id&&CARD_MAP[id];\n        if(this.over||!trainer||trainer.playableEffectCardId!=='t_ilima'||trainer.subType!=='Supporter'||!this.canUseSupporter(side))return false;\n        const target=z==='active'?board.active:board.bench?.[i];\n        const targetCard=target&&CARD_MAP[target.cardId];\n        if(!target||targetCard?.type!=='Colorless'||target.hp>=target.maxHp||board.hand.length-1+1+(target.under||[]).length>10)return false;\n        if(z==='active'){\n          if(!board.bench.length)return false;\n          if(promotionIndex==null){\n            if(board.bench.length===1)promotionIndex=0;\n            else if(side==='player'){\n              const html=board.bench.map((inst,bi)=>'<div onclick=\"ui.closeSelectModal();battle.resolveIlima(\\'player\\',\\'active\\',0,'+hIdx+','+bi+');\" class=\"p-3 rounded-2xl bg-slate-50 hover:bg-sky-50 border cursor-pointer flex flex-col items-center\">'+ui.renderMiniCard(inst.cardId)+'<span class=\"text-xs font-black text-sky-700 mt-1\">バトル場に出す</span></div>').join('');\n              ui.openSelectModal('イリマ：次のバトルポケモンを選択',html,true);\n              return false;\n            }else promotionIndex=0;\n          }\n          if(!board.bench[promotionIndex])return false;\n        }\n        board.hand.splice(hIdx,1);board.discard.push(id);board.supporterUsed=true;\n        const returned=[target.cardId,...(Array.isArray(target.under)?target.under:[])].filter(cardId=>CARD_MAP[cardId]);\n        board.hand.push(...returned);\n        if(target.tool)board.discard.push(target.tool);\n        if(z==='active'){board.active=board.bench.splice(promotionIndex,1)[0];board.active.movedToActiveTurn=this.turn;}\n        else board.bench.splice(i,1);\n        this.log('イリマの効果でダメージを受けた無色ポケモンを手札にもどした！（エネルギーとどうぐはトラッシュ）');\n        sound.draw();\n        this.render();\n        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);\n        return true;\n      },\n\n      resolveOpponentActiveSwitch(",
      "add Ilima's target validation, hand return, attached-card discard and Active replacement"
    ]],
    "Ilima resolution helper");

  patched = patchMethod(patched,
    "      resolveOpponentActiveSwitch(",
    "\n      resolveSabrina(",
    [[
      "      resolveOpponentActiveSwitch(",
      "      resolveKotone(side,benchIndex,hIdx) {\n        const board=side==='player'?this.p:this.o;\n        const id=board?.hand?.[hIdx],trainer=id&&CARD_MAP[id];\n        if(this.over||!trainer||trainer.playableEffectCardId!=='t_kotone'||trainer.subType!=='Supporter'||!this.canUseSupporter(side)||\n          !board.active||Number(board.active.hp)>=Number(board.active.maxHp)||!Number.isInteger(benchIndex)||!board.bench?.[benchIndex])return false;\n        if(!this.resolveSabrina(side,benchIndex))return false;\n        board.hand.splice(hIdx,1);board.discard.push(id);board.supporterUsed=true;\n        this.log('コトネの効果で、ダメージを受けていたバトルポケモンをベンチと入れ替えた！');\n        this.render();\n        if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);\n        return true;\n      },\n\n      resolveOpponentActiveSwitch(",
      "validate the damaged Active, swap in the chosen Bench Pokémon, and consume Kotone only on success"
    ]],
    "Kotone resolution helper");
  patched += "\n" + PATCH_MARKER + "\n";
  return patched;
}

export { PATCH_MARKER, patchIlimaKaiIonoTrainers };
