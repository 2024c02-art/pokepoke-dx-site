const PARSER_ANCHOR = "        if(/^When this (?:Pokémon|Pokemon) is Knocked Out, flip a coin\\. If heads, your opponent can't get any points for it$/i.test(t))";
const PARSER_INSERT = "        if((m=t.match(/^If this (?:Pokémon|Pokemon) is in the Active Spot and is Knocked Out by damage from an attack from your opponent's (?:Pokémon|Pokemon), move all \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon) to 1 of your Benched (?:Pokémon|Pokemon)$/i)))return {passive:true,moveEnergyToBenchOnActiveKnockout:true,energyType:typeOf(m[1]),requiresActive:true};\n";
const RESOLVE_SIGNATURE = "      resolveKnockoutBatch({attackingSide=null,attackingInst=null,defendingInst=null,nextSide=null,afterAttack=false,afterCheckup=false}={}) {";
const UPDATED_RESOLVE_SIGNATURE = "      resolveKnockoutBatch({attackingSide=null,attackingInst=null,defendingInst=null,nextSide=null,afterAttack=false,afterCheckup=false,attackDamageApplied=false,resumeAfterOffroadPass=false}={}) {";
const KO_PREVENTION_ANCHOR = "        if(attackingSide&&defenderSide){\n          const defenderBoard=boards[defenderSide];";
const KO_PREVENTION_REPLACEMENT = "        if(!resumeAfterOffroadPass&&attackingSide&&defenderSide){\n          const defenderBoard=boards[defenderSide];";
const COUNTER_ANCHOR = "        if(attackingSide&&defenderSide&&attackingInst&&defendingInst&&boards[defenderSide]?.active===defendingInst&&defendingInst.hp<=0){";
const PRE_KO_TRIGGER_ANCHOR = "        if(attackingSide&&defenderSide&&attackingInst&&defendingInst&&boards[defenderSide]?.active===defendingInst&&defendingInst.hp<=0){";
const PRE_KO_TRIGGER_REPLACEMENT = "        if(!resumeAfterOffroadPass&&attackingSide&&defenderSide&&attackingInst&&defendingInst&&boards[defenderSide]?.active===defendingInst&&defendingInst.hp<=0){";
const OFFROAD_INSERTION_ANCHOR = "        const knockedOut=[];";

const OFFROAD_METHODS = [
  "      /* Passimian ex Off-Road Pass: Active attack-KO Energy transfer v1 */",
  "      openOffroadPassChoice() {",
  "        const pending=this.pendingOffroadPassChoice;",
  "        if(!pending||pending.session!==this.sessionId||this.over)return false;",
  "        const targets=(this.p?.bench||[]).map((inst,index)=>({inst,index})).filter(item=>item.inst&&item.inst.hp>0);",
  "        if(!targets.length)return false;",
  "        const html=targets.map(({inst,index})=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex flex-col items-center\" onclick=\"battle.chooseOffroadPassTarget('+index+')\">'+ui.renderMiniCard(inst.cardId)+'<span class=\"mt-1 text-xs font-bold\">'+escapeHtml(getCardDisplayName(CARD_MAP[inst.cardId]))+'</span><span class=\"text-[10px] text-slate-500\">ベンチへ闘エネルギーを移動</span></button>').join('');",
  "        ui.openSelectModal('オフロードパス：闘エネルギーをつけ替えるベンチポケモンを選択（必須）','<div class=\"grid grid-cols-2 gap-2 max-h-[60vh] overflow-auto\">'+html+'</div>',false);",
  "        return true;",
  "      },",
  "      chooseOffroadPassTarget(benchIndex) {",
  "        const pending=this.pendingOffroadPassChoice;",
  "        if(!pending||pending.session!==this.sessionId||this.over)return false;",
  "        const target=this.p.bench[Number(benchIndex)];",
  "        if(!target||target.hp<=0){this.openOffroadPassChoice();return false;}",
  "        const source=pending.defendingInst;",
  "        const energyType=pending.energyType;",
  "        const moved=(source?.energies||[]).filter(type=>type===energyType);",
  "        if(!moved.length){this.pendingOffroadPassChoice=null;this.pendingSelfKO=false;this.actionLocked=false;ui.closeSelectModal();if(pending.remote){this.localBoardRevision++;this.sendBoardAck({effectDone:'offroad_pass',offroadPassAccepted:false,effectToken:pending.effectToken});return false;}return this.resolveKnockoutBatch({...pending,resumeAfterOffroadPass:true});}",
  "        source.energies=source.energies.filter(type=>type!==energyType);",
  "        target.energies.push(...moved);",
  "        this.log('オフロードパス！'+getCardDisplayName(CARD_MAP[source.cardId])+'から'+getCardDisplayName(CARD_MAP[target.cardId])+'へ闘エネルギーを'+moved.length+'個つけ替えた！');",
  "        this.pendingOffroadPassChoice=null;",
  "        this.pendingSelfKO=false;",
  "        this.actionLocked=false;",
  "        ui.closeSelectModal();",
  "        if(pending.remote){this.localBoardRevision++;this.render();this.sendBoardAck({effectDone:'offroad_pass',offroadPassAccepted:true,effectToken:pending.effectToken});return true;}",
  "        return this.resolveKnockoutBatch({...pending,resumeAfterOffroadPass:true});",
  "      },"
].join("\n");

const OFFROAD_TRIGGER = [
  "        if(!resumeAfterOffroadPass&&afterAttack&&attackDamageApplied&&attackingSide&&defenderSide&&attackingInst&&defendingInst&&boards[defenderSide]?.active===defendingInst&&defendingInst.hp<=0){",
  "          const abilityEffect=CARD_MAP[defendingInst.cardId]?.ability?.genericEffect;",
  "          const transferType=abilityEffect?.moveEnergyToBenchOnActiveKnockout?abilityEffect.energyType:null;",
  "          const defenderBoardForEnergy=boards[defenderSide];",
  "          const transferable=(defendingInst.energies||[]).filter(type=>type===transferType);",
  "          const eligibleBench=(defenderBoardForEnergy.bench||[]).map((inst,index)=>({inst,index})).filter(item=>item.inst&&item.inst.hp>0);",
  "          if(transferType&&transferable.length&&eligibleBench.length){",
  "            if(defenderSide==='player'){",
  "              this.pendingOffroadPassChoice={session:this.sessionId,side:'player',energyType:transferType,attackingSide,attackingInst,defendingInst,nextSide,afterAttack,afterCheckup,attackDamageApplied};",
  "              this.pendingSelfKO=true;",
  "              this.actionLocked=true;",
  "              this.openOffroadPassChoice();",
  "              return false;",
  "            }",
  "            if(defenderSide==='opp'&&!this.isOnlineP2P){",
  "              let targetIndex=typeof this.chooseOwnActiveIndex==='function'?Number(this.chooseOwnActiveIndex('opp')):eligibleBench[0].index;",
  "              if(!Number.isInteger(targetIndex)||!eligibleBench.some(item=>item.index===targetIndex))targetIndex=eligibleBench[0].index;",
  "              const target=defenderBoardForEnergy.bench[targetIndex];",
  "              target.energies.push(...transferable);",
  "              defendingInst.energies=defendingInst.energies.filter(type=>type!==transferType);",
  "              this.log('オフロードパス！'+getCardDisplayName(CARD_MAP[defendingInst.cardId])+'から'+getCardDisplayName(CARD_MAP[target.cardId])+'へ闘エネルギーを'+transferable.length+'個つけ替えた！');",
  "            }",
  "            if(defenderSide==='opp'&&this.isOnlineP2P&&onlineLobby.conn){",
  "              const effectToken=String(this.sessionId)+':'+String(this.localBoardRevision+1);",
  "              const pending={session:this.sessionId,side:'opp',energyType:transferType,attackingSide,attackingInst,defendingInst,nextSide,afterAttack,afterCheckup,attackDamageApplied,effectToken};",
  "              this.pendingOffroadPassChoice=pending;",
  "              this.pendingSelfKO=true;",
  "              this.actionLocked=true;",
  "              this.render();",
  "              try{",
  "                this.syncToPeer(false);",
  "                onlineLobby.conn.send({type:'REMOTE_EFFECT',effect:'offroad_pass',energyType:transferType,effectToken});",
  "                this.beginRemoteChoiceWait('offroad_pass');",
  "                return false;",
  "              }catch(error){",
  "                this.pendingOffroadPassChoice=null;",
  "                this.pendingSelfKO=false;",
  "                this.actionLocked=false;",
  "                ui.toast('オフロードパスの選択要求を送信できませんでした');",
  "              }",
  "            }",
  "          }",
  "        }"
].join("\n") + "\n";

const REMOTE_ACK_ANCHOR = "        this.remoteBoardRevision = rev;\n        this.render();\n      },\n\n      receiveRemoteEffect(msg) {";
const REMOTE_ACK_REPLACEMENT = "        this.remoteBoardRevision = rev;\n        if(msg.effectDone==='offroad_pass'){\n          const pending=this.pendingOffroadPassChoice;\n          if(this.pendingRemoteChoice!=='offroad_pass'||!pending||msg.effectToken!==pending.effectToken)return;\n          this.pendingOffroadPassChoice=null;\n          this.pendingSelfKO=false;\n          this.endRemoteChoiceWait();\n          this.render();\n          const resolved=this.resolveKnockoutBatch({...pending,resumeAfterOffroadPass:true});\n          if(resolved!==false&&!this.over&&this.pendingPromotionNext?.onlinePassTurn&&this.isOnlineP2P){this.pendingPromotionNext=null;this.currentSide='opp';this.log('相手のターンを待っています...');this.syncToPeer(true);}\n          return resolved;\n        }\n        this.render();\n      },\n\n      receiveRemoteEffect(msg) {";
const REMOTE_EFFECT_ANCHOR = "          this.pendingGustChoice = { session: this.sessionId, online: true };\n          this.actionLocked = true;\n          this.render();\n          this.openSabrinaChoice();\n        }\n      },\n\n      receiveRemoteState(msg) {";
const REMOTE_EFFECT_REPLACEMENT = "          this.pendingGustChoice = { session: this.sessionId, online: true };\n          this.actionLocked = true;\n          this.render();\n          this.openSabrinaChoice();\n        } else if(msg.effect==='offroad_pass'){\n          const existing=this.pendingOffroadPassChoice;\n          if(existing?.remote&&existing.effectToken===msg.effectToken)return;\n          const source=this.p?.active;\n          const energyType=String(msg.energyType||'');\n          const abilityEffect=source?CARD_MAP[source.cardId]?.ability?.genericEffect:null;\n          const hasBench=(this.p?.bench||[]).some(inst=>inst&&inst.hp>0);\n          const hasEnergy=(source?.energies||[]).includes(energyType);\n          if(!source||source.hp>0||!energyType||!abilityEffect?.moveEnergyToBenchOnActiveKnockout||abilityEffect.energyType!==energyType||!hasEnergy||!hasBench){\n            this.localBoardRevision++;\n            this.sendBoardAck({effectDone:'offroad_pass',offroadPassAccepted:false,effectToken:msg.effectToken});\n            return;\n          }\n          this.pendingOffroadPassChoice={session:this.sessionId,side:'player',energyType,defendingInst:source,remote:true,effectToken:msg.effectToken};\n          this.log('オフロードパス：闘エネルギーを移動するベンチポケモンを選択してください');\n          this.actionLocked=true;\n          this.render();\n          this.openOffroadPassChoice();\n        } else if(msg.effect==='offroad_pass_cancel'){\n          const pending=this.pendingOffroadPassChoice;\n          if(pending?.remote&&pending.effectToken===msg.effectToken){\n            this.pendingOffroadPassChoice=null;\n            this.actionLocked=false;\n            ui.closeSelectModal();\n            this.render();\n          }\n        }\n      },\n\n      receiveRemoteState(msg) {";
function replaceManyWithExpectedCounts(source, operations, label) {
  const counts = new Map(operations.map(operation => [operation.needle, 0]));
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const sorted = [...operations].sort((a,b) => b.needle.length - a.needle.length);
  const pattern = new RegExp(sorted.map(operation => escape(operation.needle)).join('|'), 'g');
  const result = source.replace(pattern, match => {
    const operation = operations.find(item => item.needle === match);
    if (!operation) return match;
    counts.set(match, counts.get(match) + 1);
    return operation.replacement;
  });
  for (const operation of operations) {
    const count = counts.get(operation.needle);
    const expected = operation.expectedCount ?? 1;
    if (count !== expected) {
      throw new Error('Expected ' + expected + ' ' + operation.label +
        ' anchor(s); found ' + count + '.');
    }
  }
  return result;
}
export function patchPassimianOffroadPass(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  const marker='Passimian ex Off-Road Pass: Active attack-KO Energy transfer v1';
  if(html.includes(marker))return html;
  const attackCall='this.resolveKnockoutBatch({attackingSide:side,attackingInst,defendingInst,afterAttack:true});';
  const attackReplacement='this.resolveKnockoutBatch({attackingSide:side,attackingInst,defendingInst,afterAttack:true,attackDamageApplied:damageToApply>0&&defendingInst===opp.active});';
  const remoteWaitAnchor = "        this.remoteChoiceTimer = setTimeout(() => {\n          if (sess !== this.sessionId || !this.pendingRemoteChoice) return;\n          this.endRemoteChoiceWait();\n          ui.toast('相手の応答がありません。操作を再開します');\n          this.render();\n        }, 60000);";
  const remoteWaitReplacement = "        this.remoteChoiceTimer = setTimeout(() => {\n          if (sess !== this.sessionId || !this.pendingRemoteChoice) return;\n          if(this.pendingRemoteChoice==='offroad_pass'&&this.pendingOffroadPassChoice){\n            const pending=this.pendingOffroadPassChoice;\n            try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'offroad_pass',energyType:pending.energyType,effectToken:pending.effectToken});}catch(e){}\n            ui.toast('オフロードパスの移動先選択を待っています。相手に選択要求を再送しました');\n            this.beginRemoteChoiceWait('offroad_pass');\n            return;\n          }\n          this.endRemoteChoiceWait();\n          ui.toast('相手の応答がありません。操作を再開します');\n          this.render();\n        }, 60000);";
  return replaceManyWithExpectedCounts(html,[
    {
      needle:PARSER_ANCHOR,
      replacement:PARSER_INSERT+PARSER_ANCHOR,
      label:'generic Ability parser'
    },
    {
      needle:KO_PREVENTION_ANCHOR,
      replacement:KO_PREVENTION_REPLACEMENT,
      label:'Knockout-prevention gate'
    },
    {
      needle:PRE_KO_TRIGGER_ANCHOR,
      replacement:PRE_KO_TRIGGER_REPLACEMENT,
      expectedCount:2,
      label:'pre-KO trigger resume guard'
    },
    {
      needle:OFFROAD_INSERTION_ANCHOR,
      replacement:OFFROAD_TRIGGER+OFFROAD_INSERTION_ANCHOR,
      label:'Off-Road Pass insertion after KO-trigger effects'
    },
    {
      needle:'\n      resolveKnockoutBatch(',
      replacement:'\n'+OFFROAD_METHODS+'\n      '+UPDATED_RESOLVE_SIGNATURE,
      label:'Knockout batch signature and method insertion'
    },
    {
      needle:attackCall,
      replacement:attackReplacement,
      label:'attack Knockout call'
    },
    {
      needle:REMOTE_ACK_ANCHOR,
      replacement:REMOTE_ACK_REPLACEMENT,
      label:'P2P Off-Road Pass acknowledgement handler'
    },
    {
      needle:REMOTE_EFFECT_ANCHOR,
      replacement:REMOTE_EFFECT_REPLACEMENT,
      label:'P2P Off-Road Pass remote selection handler'
    },
    {
      needle:remoteWaitAnchor,
      replacement:remoteWaitReplacement,
      label:'P2P Off-Road Pass wait retry'
    }
  ],'Passimian Off-Road Pass');
}
export {PARSER_ANCHOR,PARSER_INSERT,UPDATED_RESOLVE_SIGNATURE,OFFROAD_METHODS,OFFROAD_TRIGGER};
