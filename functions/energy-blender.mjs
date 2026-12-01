const PARSER_ANCHOR = '        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);';
const PARSER_INSERT = "        if(/^You may move any amount of Energy from your (?:Pokémon|Pokemon) in play to your other (?:Pokémon|Pokemon) in any way you like\\.?$/i.test(t))return {moveEnergyAnyAmount:true};\\n";
const ATTACK_ANCHOR = '\\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {';
const ENERGY_METHODS = [
  "      beginEnergyBlenderChoice(side,atkIdx,copiedAttackIdx,choice){",
  "        const board=side==='player'?this.p:this.o;",
  "        if(!board?.active)return false;",
  "        this.pendingEnergyBlender={session:this.sessionId,side,atkIdx,copiedAttackIdx,choice:{...(choice||{})},moves:[],selected:null};",
  "        if(side==='player'){this.actionLocked=true;this.showEnergyBlenderSources();return true;}",
  "        this.pendingEnergyBlender=null;",
  "        return false;",
  "      },",
  "      showEnergyBlenderSources(){",
  "        const pending=this.pendingEnergyBlender;",
  "        if(!pending||pending.session!==this.sessionId)return;",
  "        const board=pending.side==='player'?this.p:this.o;",
  "        const sources=[...(board.active?[{zone:'active',index:0,inst:board.active}]:[]),...(board.bench||[]).map((inst,index)=>({zone:'bench',index,inst}))];",
  "        const used=new Set(pending.moves.map(move=>move.sourceZone+':'+move.sourceIndex+':'+move.energyIndex));",
  "        const options=[];",
  "        for(const source of sources){",
  "          (source.inst.energies||[]).forEach((type,energyIndex)=>{",
  "            if(used.has(source.zone+':'+source.index+':'+energyIndex))return;",
  "            const code=TYPE_META[type]?.code||type;",
  "            options.push('<button class=\"p-2 rounded-xl border bg-white hover:bg-sky-50 text-sm font-bold\" onclick=\"ui.closeSelectModal();battle.selectEnergyBlenderSource(\\''+source.zone+'\\','+source.index+','+energyIndex+');\">'+escapeHtml(getCardDisplayName(CARD_MAP[source.inst.cardId]))+'：'+escapeHtml(code)+'</button>');",
  "          });",
  "        }",
  "        const finish='<button class=\"w-full p-3 rounded-xl bg-sky-600 text-white font-black\" onclick=\"ui.closeSelectModal();battle.finishEnergyBlenderChoice();\">移動を終了してワザを解決</button>';",
  "        const empty=options.length?options.join(''):'<p class=\"text-center text-sm text-slate-500\">移動できるエネルギーがありません。</p>';",
  "        ui.openSelectModal('エナジーブレンダー：移動するエネルギーを選択','<div class=\"grid grid-cols-2 gap-2 max-h-[60vh] overflow-auto\">'+empty+'</div>'+finish,true);",
  "      },",
  "      selectEnergyBlenderSource(zone,index,energyIndex){",
  "        const pending=this.pendingEnergyBlender;",
  "        if(!pending||pending.session!==this.sessionId)return;",
  "        const board=pending.side==='player'?this.p:this.o;",
  "        const source=zone==='active'?board.active:board.bench[Number(index)];",
  "        const energy=source?.energies?.[Number(energyIndex)];",
  "        if(!source||!energy){this.showEnergyBlenderSources();return;}",
  "        const key=zone+':'+Number(index)+':'+Number(energyIndex);",
  "        if(pending.moves.some(move=>move.sourceZone+':'+move.sourceIndex+':'+move.energyIndex===key)){this.showEnergyBlenderSources();return;}",
  "        pending.selected={sourceZone:zone,sourceIndex:Number(index),energyIndex:Number(energyIndex),energyType:energy};",
  "        const targets=[...(board.active?[{zone:'active',index:0,inst:board.active}]:[]),...(board.bench||[]).map((inst,targetIndex)=>({zone:'bench',index:targetIndex,inst}))]",
  "          .filter(target=>target.inst!==source);",
  "        if(!targets.length){pending.selected=null;ui.toast('移動先にできる別のポケモンがいません');this.showEnergyBlenderSources();return;}",
  "        const html=targets.map(target=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-sky-50 flex flex-col items-center\" onclick=\"ui.closeSelectModal();battle.selectEnergyBlenderDestination(\\''+target.zone+'\\','+target.index+');\">'+ui.renderMiniCard(target.inst.cardId)+'<span class=\"text-xs font-bold mt-1\">'+escapeHtml(getCardDisplayName(CARD_MAP[target.inst.cardId]))+'</span><span class=\"text-[10px] text-slate-500\">'+(target.zone==='active'?'バトル場':'ベンチ')+'</span></button>').join('');",
  "        ui.openSelectModal('エナジーブレンダー：エネルギーの移動先を選択','<div class=\"grid grid-cols-2 gap-2 max-h-[60vh] overflow-auto\">'+html+'</div>',true);",
  "      },",
  "      selectEnergyBlenderDestination(zone,index){",
  "        const pending=this.pendingEnergyBlender;",
  "        if(!pending||pending.session!==this.sessionId||!pending.selected)return;",
  "        const board=pending.side==='player'?this.p:this.o;",
  "        const destination=zone==='active'?board.active:board.bench[Number(index)];",
  "        const source=pending.selected.sourceZone==='active'?board.active:board.bench[pending.selected.sourceIndex];",
  "        if(!source||!destination||source===destination||!source.energies?.includes(pending.selected.energyType)){",
  "          pending.selected=null;ui.toast('エネルギーの移動対象が変更されました');this.showEnergyBlenderSources();return;",
  "        }",
  "        pending.moves.push({...pending.selected,destinationZone:zone,destinationIndex:Number(index)});",
  "        pending.selected=null;",
  "        this.showEnergyBlenderSources();",
  "      },",
  "      finishEnergyBlenderChoice(){",
  "        const pending=this.pendingEnergyBlender;",
  "        if(!pending||pending.session!==this.sessionId)return;",
  "        this.pendingEnergyBlender=null;",
  "        this.actionLocked=false;",
  "        this.render();",
  "        this.attack(pending.side,pending.atkIdx,pending.copiedAttackIdx,{...(pending.choice||{}),energyBlenderResolved:true,energyBlenderMoves:pending.moves});",
  "      },",
  "      applyEnergyBlenderMoves(side,moves){",
  "        const board=side==='player'?this.p:this.o;",
  "        if(!Array.isArray(moves))return 0;",
  "        let moved=0;",
  "        for(const move of moves){",
  "          const source=move.sourceZone==='active'?board.active:board.bench?.[Number(move.sourceIndex)];",
  "          const destination=move.destinationZone==='active'?board.active:board.bench?.[Number(move.destinationIndex)];",
  "          if(!source||!destination||source===destination||!Array.isArray(source.energies)||!Array.isArray(destination.energies))continue;",
  "          const energyIndex=source.energies.indexOf(move.energyType);",
  "          if(energyIndex<0)continue;",
  "          const [energy]=source.energies.splice(energyIndex,1);",
  "          destination.energies.push(energy);",
  "          moved++;",
  "          this.log('エナジーブレンダー：'+getCardDisplayName(CARD_MAP[source.cardId])+'から'+getCardDisplayName(CARD_MAP[destination.cardId])+'へ'+(TYPE_META[energy]?.code||energy)+'エネルギーを移動！');",
  "        }",
  "        return moved;",
  "      },",
  ""
].join('\\n');
const CHOICE_ANCHOR = "        if(atk.genericEffect?.discardHandCardOrFail){";
const CHOICE_INSERT = [
  "        if(ge.moveEnergyAnyAmount&&!choice?.energyBlenderResolved){",
  "          if(side==='player'){this.beginEnergyBlenderChoice(side,atkIdx,copiedAttackIdx,choice);return;}",
  "          choice={...(choice||{}),energyBlenderResolved:true,energyBlenderMoves:[]};",
  "        }",
  ""
].join('\\n');
const RESOLVE_ANCHOR = "        if(ge.moveEnergyToBench&&choice&&choice.bench>=0&&s.bench[choice.bench]){";
const RESOLVE_INSERT = [
  "        if(ge.moveEnergyAnyAmount&&choice?.energyBlenderResolved){",
  "          this.applyEnergyBlenderMoves(side,choice.energyBlenderMoves||[]);",
  "        }",
  ""
].join('\\n');

function replaceExactlyOnce(source,needle,replacement,label){
  const count=source.split(needle).length-1;
  if(count!==1)throw new Error('Expected one '+label+' anchor; found '+count+'.');
  return source.replace(needle,replacement);
}

export function patchEnergyBlender(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  const marker='/* Energy Blender shared transfer v1 */';
  if(html.includes(marker))return html;
  let patched=replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic attack-effect parser');
  patched=replaceExactlyOnce(patched,ATTACK_ANCHOR,'\\n'+ENERGY_METHODS+ATTACK_ANCHOR,'Energy Blender battle methods');
  patched=replaceExactlyOnce(patched,CHOICE_ANCHOR,CHOICE_INSERT+CHOICE_ANCHOR,'Energy Blender player choice');
  patched=replaceExactlyOnce(patched,RESOLVE_ANCHOR,
    "        if(ge.moveEnergyAnyAmount&&choice?.energyBlenderResolved){\\n          this.applyEnergyBlenderMoves(side,choice.energyBlenderMoves||[]);\\n        }\\n"+RESOLVE_ANCHOR,
    'Energy Blender transfer resolver');
  return patched.replace('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {',
    '      /* Energy Blender shared transfer v1 */\\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
}

export {PARSER_ANCHOR,PARSER_INSERT,ENERGY_METHODS,CHOICE_ANCHOR,CHOICE_INSERT,RESOLVE_ANCHOR,RESOLVE_INSERT};
