import { patchTimeRecallAttacks } from './time-recall.mjs';
import { patchA4TrainerEffects } from './a4-trainer-effects.mjs';

const MARKER = "/* A4A Trainer effects runtime v1 */";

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
    const first = method.indexOf(needle);
    const second = first < 0 ? -1 : method.indexOf(needle, first + needle.length);
    const count = first < 0 ? 0 : second < 0 ? 1 : 2;
    if (count !== 1) throw new Error("Expected one " + label + ": " + description + " anchor; found " + count + ".");
    method = method.replace(needle, replacement);
  }
  return source.slice(0, start) + method + source.slice(end);
}

const HELPERS = [
"      isA4aMiltank(inst){",
"        const card=CARD_MAP[inst?.cardId]||{};",
"        const values=[card.name,card.jpName,card.sourceNameEN,card.enDetail?.name,getCardDisplayName(card)].filter(Boolean);",
"        return values.some(value=>{const name=String(value).trim().toLowerCase();return name==='ミルタンク'||name==='miltank';});",
"      },",
"      resolveA4aAkane(side,z,index){",
"        const board=side==='player'?this.p:this.o,inst=z==='active'?board?.active:board?.bench?.[Number(index)];",
"        if(!inst||!this.isA4aMiltank(inst))return false;",
"        const healed=Math.min(60,Math.max(0,Number(inst.maxHp)-Number(inst.hp)));",
"        inst.hp=Math.min(Number(inst.maxHp),Number(inst.hp)+60);",
"        const cured=['Asleep','Paralyzed','Confused'].includes(inst.status);",
"        if(cured){inst.status=null;inst.statusUntilTurn=0;}",
"        this.log('アカネの効果！ミルタンクのHPを'+healed+'回復し、ねむり・マヒ・こんらんを回復した！');",
"        if(healed>0||cured){sound.energy();battleVfx.triggerBurst(side,'#22c55e','#fde047');}",
"        this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return true;",
"      },",
"      resolveA4aTravelingMerchant(side){",
"        const board=side==='player'?this.p:this.o;if(!board||!Array.isArray(board.deck)||!board.deck.length){this.log('旅の行商人を使ったが、山札にカードがなかった');return true;}",
"        const viewed=board.deck.splice(0,Math.min(4,board.deck.length));",
"        const tools=viewed.filter(id=>CARD_MAP[id]?.category==='Trainer'&&CARD_MAP[id]?.subType==='Tool');",
"        const capacity=Math.max(0,10-(board.hand||[]).length);",
"        const taken=tools.slice(0,capacity);",
"        const returned=viewed.filter(id=>!taken.includes(id));",
"        board.hand.push(...taken);",
"        board.deck=this.shuffle([...(board.deck||[]),...returned]);",
"        this.log('旅の行商人の効果！山札の上'+viewed.length+'枚からポケモンのどうぐ'+taken.length+'枚を手札に加え、残りを山札に戻してシャッフルした！');",
"        if(taken.length)sound.draw();",
"        return true;",
"      },",
"      resolveA4aTrainerSupporter(side,effectId){",
"        const board=side==='player'?this.p:this.o;if(!board)return false;",
"        if(effectId==='t_a4a_akane'){",
"          const targets=[...(board.active?[{z:'active',i:0,inst:board.active}]:[]),...(board.bench||[]).map((inst,i)=>({z:'bench',i,inst}))].filter(t=>this.isA4aMiltank(t.inst));",
"          if(!targets.length){this.log('アカネを使ったが、自分の場にミルタンクがいなかった');return true;}",
"          if(side==='player'&&targets.length>1){",
"            const html=targets.map(t=>'<button class=\"p-3 rounded-xl border bg-white hover:bg-emerald-50 flex flex-col items-center\" onclick=\"ui.closeSelectModal();battle.resolveA4aAkane(\\'player\\',\\''+t.z+'\\','+t.i+');\">'+ui.renderMiniCard(t.inst.cardId)+'<span class=\"text-xs font-bold\">HP '+t.inst.hp+'/'+t.inst.maxHp+'・回復する</span></button>').join('');",
"            ui.openSelectModal('アカネ：HPを60回復し、特殊状態を回復するミルタンクを選択',html,false);return true;",
"          }",
"          const target=side==='player'?targets[0]:targets.sort((a,b)=>(b.inst.maxHp-b.inst.hp)-(a.inst.maxHp-a.inst.hp))[0];",
"          return this.resolveA4aAkane(side,target.z,target.i);",
"        }",
"        if(effectId==='t_a4a_traveling_merchant')return this.resolveA4aTravelingMerchant(side);",
"        if(effectId==='t_a4a_morty')return this.beginA4aMorty(side);",
"        return false;",
"      },",
"      beginA4aMorty(side){",
"        const board=side==='player'?this.p:this.o,target=side==='player'?this.o:this.p;",
"        const count=[...(board?.active?[board.active]:[]),...(board?.bench||[])].filter(inst=>CARD_MAP[inst.cardId]?.type==='Psychic').length;",
"        if(!count){this.log('マツバを使ったが、自分の場に超ポケモンがいなかった');return true;}",
"        const lookCount=Math.min(count,Array.isArray(target?.deck)?target.deck.length:0);",
"        if(!lookCount){this.log('マツバを使ったが、相手の山札にカードがなかった');return true;}",
"        if(side==='player'&&this.isOnlineP2P){",
"          this.pendingA4aMortyCount=lookCount;this.render();this.syncToPeer(false);this.beginRemoteChoiceWait('a4a_morty');",
"          try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'a4a_morty_request',count:lookCount});}",
"          catch(error){this.endRemoteChoiceWait();this.pendingA4aMortyCount=0;ui.toast('マツバの山札確認を送信できませんでした');}",
"          return true;",
"        }",
"        const cards=target.deck.slice(0,lookCount);",
"        if(side==='player')return this.openA4aMortyOrder(cards,false);",
"        target.deck.splice(0,lookCount,...this.shuffle(cards));",
"        this.log('相手はマツバの効果で、あなたの山札の上'+lookCount+'枚の順番を入れ替えた！');",
"        return true;",
"      },",
"      openA4aMortyOrder(cardIds,remote){",
"        const cards=Array.isArray(cardIds)?cardIds.filter(id=>typeof id==='string'&&CARD_MAP[id]):[];",
"        if(!cards.length){this.pendingA4aMortyOrder=null;this.endRemoteChoiceWait?.();this.render();return false;}",
"        this.pendingA4aMortyOrder={cardIds:[...cards],remote:!!remote};",
"        this.renderA4aMortyOrder();return true;",
"      },",
"      renderA4aMortyOrder(){",
"        const pending=this.pendingA4aMortyOrder;if(!pending)return;",
"        const rows=pending.cardIds.map((id,index)=>'<div class=\"p-2 rounded-xl border bg-white flex items-center gap-2\">'+ui.renderMiniCard(id)+'<span class=\"text-xs font-bold flex-1\">'+(index+1)+'番目</span><button class=\"px-2 py-1 rounded bg-slate-100\" '+(index===0?'disabled':'')+' onclick=\"battle.moveA4aMortyOrder('+index+',-1)\">↑</button><button class=\"px-2 py-1 rounded bg-slate-100\" '+(index===pending.cardIds.length-1?'disabled':'')+' onclick=\"battle.moveA4aMortyOrder('+index+',1)\">↓</button></div>').join('');",
"        const html='<div class=\"col-span-full space-y-2\">'+rows+'</div><button class=\"col-span-full p-3 rounded-xl bg-indigo-600 text-white font-black\" onclick=\"battle.finishA4aMortyOrder()\">この順番で山札の上にもどす</button>';",
"        ui.openSelectModal('マツバ：相手の山札の上のカードを好きな順番に並べる',html,false);",
"      },",
"      moveA4aMortyOrder(index,direction){",
"        const pending=this.pendingA4aMortyOrder;if(!pending)return false;",
"        const from=Number(index),to=from+Number(direction);if(!Number.isInteger(from)||to<0||to>=pending.cardIds.length)return false;",
"        const [card]=pending.cardIds.splice(from,1);pending.cardIds.splice(to,0,card);this.renderA4aMortyOrder();return true;",
"      },",
"      finishA4aMortyOrder(){",
"        const pending=this.pendingA4aMortyOrder;if(!pending)return false;",
"        const ordered=[...pending.cardIds],remote=pending.remote;this.pendingA4aMortyOrder=null;ui.closeSelectModal();",
"        if(remote){try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'a4a_morty_order',cardIds:ordered});return true;}catch(error){ui.toast('マツバの並び順を送信できませんでした');this.endRemoteChoiceWait();return false;}}",
"        const target=this.o,topCount=ordered.length;if(!Array.isArray(target?.deck)||target.deck.length<topCount)return false;",
"        target.deck.splice(0,topCount,...ordered);this.log('マツバの効果！相手の山札の上'+topCount+'枚を好きな順番に入れ替えた！');this.render();return true;",
"      },",
"      sameA4aCardMultiset(left,right){",
"        if(!Array.isArray(left)||!Array.isArray(right)||left.length!==right.length)return false;",
"        const a=[...left].map(String).sort(),b=[...right].map(String).sort();return a.every((id,index)=>id===b[index]);",
"      },",
""
];

export function patchA4aTrainerEffects(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  let patched = html;
  // Keep this patch safe when invoked directly by isolated regression tests as well as
  // from the complete Pages registry. The normal pipeline already contains both markers.
  if (!patched.includes("Time Recall previous-evolution attack patch v1")) patched = patchTimeRecallAttacks(patched);
  if (!patched.includes("A4 Trainer effects runtime v1")) patched = patchA4TrainerEffects(patched);

  patched = replaceExactlyOnce(
    patched,
    "      pickRandomEnergy(types) {",
    HELPERS.join("\n") + "      pickRandomEnergy(types) {",
    "A4A Trainer helper insertion"
  );

  patched = patchMethod(patched, "      playPokemonTool(side,hIdx,z,i) {", "\n      async execTrainer(", [
    [
      "          !tool||tool.category!=='Trainer'||tool.subType!=='Tool'||!inst||inst.tool)return false;",
      "          !tool||tool.category!=='Trainer'||tool.subType!=='Tool'||!inst||inst.tool||\n          (tool.playableEffectCardId==='t_a4a_water_boat'&&CARD_MAP[inst.cardId]?.type!=='Water'))return false;",
      "Water Boat must attach only to Water Pokémon"
    ]
  ], "A4A Tool attachment");

  patched = patchMethod(patched, "      async execTrainer(side, hIdx) {", "\n      resolveIlima(", [
    [
      "filter(t=>t.inst&&!t.inst.tool&&(effectId!=='t_a4_steel_apron'||CARD_MAP[t.inst.cardId]?.type==='Metal')&&(effectId!=='t_a4_dark_pendant'||CARD_MAP[t.inst.cardId]?.type==='Darkness'));",
      "filter(t=>t.inst&&!t.inst.tool&&(effectId!=='t_a4_steel_apron'||CARD_MAP[t.inst.cardId]?.type==='Metal')&&(effectId!=='t_a4_dark_pendant'||CARD_MAP[t.inst.cardId]?.type==='Darkness')&&(effectId!=='t_a4a_water_boat'||CARD_MAP[t.inst.cardId]?.type==='Water'));",
      "Water Boat target menu must exclude non-Water Pokémon"
    ],
    [
      "if(c.subType==='Supporter'&&effectId.startsWith('t_a4_')){await this.resolveA4TrainerSupporter(side,effectId);this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return;}",
      "if(c.subType==='Supporter'&&effectId.startsWith('t_a4_')){await this.resolveA4TrainerSupporter(side,effectId);this.render();if(side==='player'&&this.isOnlineP2P)this.syncToPeer(false);return;}\n        if(c.subType==='Supporter'&&effectId.startsWith('t_a4a_')){this.resolveA4aTrainerSupporter(side,effectId);this.render();if(side==='player'&&this.isOnlineP2P&&!this.pendingRemoteChoice)this.syncToPeer(false);return;}",
      "A4A Supporter effects must dispatch after the Trainer is consumed"
    ]
  ], "A4A Trainer execution");

  patched = patchMethod(patched, "      getEffectiveRetreatCost(side,inst) {", "\n      initiateRetreat()", [
    [
      "        let cost=Math.max(0,Number(card?.retreat)||0);",
      "        let cost=Math.max(0,Number(card?.retreat)||0);\n        if(CARD_MAP[inst.tool]?.playableEffectCardId==='t_a4a_water_boat'&&card?.type==='Water')cost-=1;",
      "Water Boat must reduce only its attached Water Pokémon retreat cost"
    ]
  ], "Water Boat retreat calculation");

  patched = patchMethod(patched, "      receiveRemoteEffect(msg) {", "\n      receiveRemoteState(", [
    [
      "        if(msg.effect==='a4_rescue_scarf'){",
      "        if(msg.effect==='a4a_morty_request'){\n          const count=Math.max(0,Math.min(3,Number(msg.count)||0)),top=(this.p.deck||[]).slice(0,count);\n          this.pendingA4aMortyRequest={cardIds:[...top]};\n          try{onlineLobby.conn?.send({type:'REMOTE_EFFECT',effect:'a4a_morty_reveal',cardIds:top});}\n          catch(error){this.pendingA4aMortyRequest=null;this.localBoardRevision++;this.render();this.sendBoardAck({effectDone:'a4a_morty'});}\n        }\n        if(msg.effect==='a4a_morty_reveal')this.openA4aMortyOrder(msg.cardIds,true);\n        if(msg.effect==='a4a_morty_order'){\n          const expected=this.pendingA4aMortyRequest?.cardIds||[],ordered=Array.isArray(msg.cardIds)?msg.cardIds:[];\n          const current=(this.p.deck||[]).slice(0,expected.length);\n          if(expected.length&&this.sameA4aCardMultiset(expected,ordered)&&this.sameA4aCardMultiset(expected,current))this.p.deck.splice(0,expected.length,...ordered);\n          this.pendingA4aMortyRequest=null;this.localBoardRevision++;this.render();this.sendBoardAck({effectDone:'a4a_morty'});\n        }\n        if(msg.effect==='a4_rescue_scarf'){",
      "Morty online private-deck reveal and validated reorder protocol"
    ]
  ], "A4A remote effects");

  patched = replaceExactlyOnce(
    patched,
    "        if (msg.effectDone === 'a4_silver' && this.pendingRemoteChoice === 'a4_silver') this.endRemoteChoiceWait();",
    "        if (msg.effectDone === 'a4_silver' && this.pendingRemoteChoice === 'a4_silver') this.endRemoteChoiceWait();\n        if (msg.effectDone === 'a4_morty' && this.pendingRemoteChoice === 'a4a_morty') { this.pendingA4aMortyCount=0; this.endRemoteChoiceWait(); this.render(); }",
    "Morty online reorder acknowledgement"
  );

  // Reuse the existing Time Recall attack UI/validation, but only enable previous attacks
  // for the Pokémon carrying Memory Light (unless the pre-existing Celebi Ability applies).
  patched = replaceExactlyOnce(
    patched,
    "        const hasTimeRecall=[board?.active,...(board?.bench||[])].filter(Boolean)\n          .some(pokemon=>CARD_MAP[pokemon.cardId]?.ability?.genericEffect?.timeRecall===true);",
    "        const hasTimeRecall=[board?.active,...(board?.bench||[])].filter(Boolean)\n          .some(pokemon=>CARD_MAP[pokemon.cardId]?.ability?.genericEffect?.timeRecall===true)||\n          CARD_MAP[inst?.tool]?.playableEffectCardId==='t_a4a_memory_light';",
    "Memory Light previous-attack availability"
  );
  patched = replaceExactlyOnce(
    patched,
    "        const timeRecallActive=[s.active,...s.bench].filter(Boolean).some(pokemon=>CARD_MAP[pokemon.cardId]?.ability?.genericEffect?.timeRecall===true);",
    "        const timeRecallActive=[s.active,...s.bench].filter(Boolean).some(pokemon=>CARD_MAP[pokemon.cardId]?.ability?.genericEffect?.timeRecall===true)||CARD_MAP[s.active?.tool]?.playableEffectCardId==='t_a4a_memory_light';",
    "Memory Light previous-attack execution validation"
  );

  patched = replaceExactlyOnce(
    patched,
    "      isA4aMiltank(inst){",
    "      " + MARKER + "\\n      isA4aMiltank(inst){",
    "A4A runtime idempotence marker"
  );
  return patched;
}

export { MARKER };