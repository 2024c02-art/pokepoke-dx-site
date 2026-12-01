const PARSER_ANCHOR = "        if(/^When this (?:Pokémon|Pokemon) is Knocked Out, flip a coin\\. If heads, your opponent can't get any points for it$/i.test(t))";
const PARSER_INSERT = "        if((m=t.match(/^If this (?:Pokémon|Pokemon) is in the Active Spot and is Knocked Out by damage from an attack from your opponent's (?:Pokémon|Pokemon), move all \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon) to 1 of your Benched (?:Pokémon|Pokemon)$/i)))return {passive:true,moveEnergyToBenchOnActiveKnockout:true,energyType:typeOf(m[1]),requiresActive:true};\\n";
const RESOLVE_SIGNATURE = "      resolveKnockoutBatch({attackingSide=null,attackingInst=null,defendingInst=null,nextSide=null,afterAttack=false,afterCheckup=false}={}) {";
const UPDATED_RESOLVE_SIGNATURE = "      resolveKnockoutBatch({attackingSide=null,attackingInst=null,defendingInst=null,nextSide=null,afterAttack=false,afterCheckup=false,attackDamageApplied=false,resumeAfterOffroadPass=false}={}) {";
const KO_PREVENTION_ANCHOR = "        if(attackingSide&&defenderSide){\\n          const defenderBoard=boards[defenderSide];";
const KO_PREVENTION_REPLACEMENT = "        if(!resumeAfterOffroadPass&&attackingSide&&defenderSide){\\n          const defenderBoard=boards[defenderSide];";
const COUNTER_ANCHOR = "        if(attackingSide&&defenderSide&&attackingInst&&defendingInst&&boards[defenderSide]?.active===defendingInst&&defendingInst.hp<=0){";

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
  "        if(!moved.length){this.pendingOffroadPassChoice=null;this.pendingSelfKO=false;this.actionLocked=false;ui.closeSelectModal();return this.resolveKnockoutBatch({...pending,resumeAfterOffroadPass:true});}",
  "        source.energies=source.energies.filter(type=>type!==energyType);",
  "        target.energies.push(...moved);",
  "        this.log('オフロードパス！'+getCardDisplayName(CARD_MAP[source.cardId])+'から'+getCardDisplayName(CARD_MAP[target.cardId])+'へ闘エネルギーを'+moved.length+'個つけ替えた！');",
  "        this.pendingOffroadPassChoice=null;",
  "        this.pendingSelfKO=false;",
  "        this.actionLocked=false;",
  "        ui.closeSelectModal();",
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
  "          }",
  "        }"
].join("\n") + "\n";

function replaceExactlyOnce(source,needle,replacement,label){
  const count=source.split(needle).length-1;
  if(count!==1)throw new Error('Expected one '+label+' anchor; found '+count+'.');
  return source.replace(needle,replacement);
}
function replaceFirst(source,needle,replacement,label){
  const index=source.indexOf(needle);
  if(index<0)throw new Error('Could not find '+label+' anchor.');
  return source.slice(0,index)+replacement+source.slice(index+needle.length);
}
export function patchPassimianOffroadPass(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  const marker='Passimian ex Off-Road Pass: Active attack-KO Energy transfer v1';
  if(html.includes(marker))return html;
  let patched=replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic Ability parser');
  patched=replaceExactlyOnce(patched,RESOLVE_SIGNATURE,UPDATED_RESOLVE_SIGNATURE,'Knockout batch signature');
  patched=replaceExactlyOnce(patched,KO_PREVENTION_ANCHOR,KO_PREVENTION_REPLACEMENT,'Knockout-prevention gate');
  patched=replaceFirst(patched,COUNTER_ANCHOR,OFFROAD_TRIGGER+COUNTER_ANCHOR,'Knockout trigger insertion');
  patched=replaceExactlyOnce(patched,'\n      resolveKnockoutBatch(','\n'+OFFROAD_METHODS+'\n      resolveKnockoutBatch(','Knockout batch method insertion');
  const attackCall='this.resolveKnockoutBatch({attackingSide:side,attackingInst,defendingInst,afterAttack:true});';
  const attackReplacement='this.resolveKnockoutBatch({attackingSide:side,attackingInst,defendingInst,afterAttack:true,attackDamageApplied:damageToApply>0&&defendingInst===opp.active});';
  patched=replaceExactlyOnce(patched,attackCall,attackReplacement,'attack Knockout call');
  return patched;
}
export {PARSER_ANCHOR,PARSER_INSERT,UPDATED_RESOLVE_SIGNATURE,OFFROAD_METHODS,OFFROAD_TRIGGER};
