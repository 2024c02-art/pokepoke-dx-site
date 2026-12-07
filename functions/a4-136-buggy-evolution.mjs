const ABILITY_PARSER_ANCHOR = "        if(/^As long as this (?:Pokémon|Pokemon) is in the Active Spot, whenever you attach an Energy from your Energy Zone to it, it is now Asleep$/i.test(t))return {passive:true,statusOnEnergyAttach:'Asleep',statusOnEnergyAttachRequiresActive:true};";
const ABILITY_PARSER_INSERT = [
  "        if(/^Whenever you attach an Energy from your Energy Zone to this (?:Pokémon|Pokemon), put a random card from your deck that evolves from this (?:Pokémon|Pokemon) onto this (?:Pokémon|Pokemon) to evolve it$/i.test(t))return {passive:true,evolveRandomFromDeckOnEnergyAttach:true};"
].join('\n');

const NIGHTMARE_ANCHOR = "        const amount=card?.id==='c_darkrai_vstar'&&eType==='Darkness'?20:(effect.damageOpponentOnEnergyAttach>0&&effect.energyType===eType?Number(effect.damageOpponentOnEnergyAttach):0);";
const NIGHTMARE_INSERT = "        if(effect.evolveRandomFromDeckOnEnergyAttach)this.evolveInstanceFromRandomDeck(side,inst);\n";
const HELPER_ANCHOR = "\n      isFirstTurnFor(side) {";
const HELPER = [
  "      /* A4-136 Buggy Evolution runtime v1 */",
  "      evolveInstanceFromRandomDeck(side,inst) {",
  "        const board=side==='player'?this.p:this.o;",
  "        if(!board||!inst||!Array.isArray(board.deck)||!Array.isArray(board.hand))return false;",
  "        const zone=board.active===inst?'active':(board.bench||[]).includes(inst)?'bench':null;",
  "        if(!zone)return false;",
  "        const baseCard=CARD_MAP[inst.cardId];",
  "        if(!baseCard)return false;",
  "        const opposingBoard=side==='player'?this.o:this.p;",
  "        if(zone==='active'&&CARD_MAP[opposingBoard?.active?.cardId]?.ability?.genericEffect?.preventOpponentActiveEvolution)return false;",
  "        const candidates=board.deck.map((id,index)=>({id,index,card:CARD_MAP[id]})).filter(({card})=>",
  "          card&&card.category==='Pokemon'&&card.stage!=='Basic'&&isEvolutionFrom(card,baseCard)",
  "        );",
  "        if(!candidates.length)return false;",
  "        const chosen=candidates[Math.floor(Math.random()*candidates.length)];",
  "        const handIndex=board.hand.length;",
  "        const targetIndex=zone==='active'?0:board.bench.indexOf(inst);",
  "        board.deck.splice(chosen.index,1);",
  "        board.hand.push(chosen.id);",
  "        const evolved=this.evolveCard(side,handIndex,zone,targetIndex,false,true,true);",
  "        if(!evolved){",
  "          if(board.hand[handIndex]===chosen.id)board.hand.splice(handIndex,1);",
  "          board.deck.splice(chosen.index,0,chosen.id);",
  "          return false;",
  "        }",
  "        board.deck=this.shuffle(board.deck);",
  "        return true;",
  "      },",
  ""
].join('\n');
const EVOLVE_SIGNATURE = "      evolveCard(side, hIdx, z, i, allowRareCandy = false, deferRenderAndSync = false) {";
const EVOLVE_SIGNATURE_REPLACEMENT = "      evolveCard(side, hIdx, z, i, allowRareCandy = false, deferRenderAndSync = false, allowEffectEvolution = false) {";
const EVOLVE_TIMING_ANCHOR = "        if (!baseC || !this.canEvolveInstanceNow(side,t)) return false;";
const EVOLVE_TIMING_REPLACEMENT = "        if (!baseC || (!allowEffectEvolution && !this.canEvolveInstanceNow(side,t))) return false;";
const PATCH_MARKER = "/* A4-136 Buggy Evolution runtime v1 */";

function replaceExactlyOnce(source,needle,replacement,label){
  const first=source.indexOf(needle);
  const second=first<0?-1:source.indexOf(needle,first+needle.length);
  const count=first<0?0:second<0?1:2;
  if(count!==1)throw new Error("Expected one "+label+" anchor; found "+count+".");
  return source.replace(needle,replacement);
}
export function patchA4_136BuggyEvolution(html){
  if(typeof html!=="string")throw new TypeError("Expected HTML source text.");
  if(html.includes(PATCH_MARKER))return html;
  let patched=replaceExactlyOnce(html,ABILITY_PARSER_ANCHOR,ABILITY_PARSER_INSERT+"\n"+ABILITY_PARSER_ANCHOR,"Ability parser");
  patched=replaceExactlyOnce(patched,NIGHTMARE_ANCHOR,NIGHTMARE_INSERT+NIGHTMARE_ANCHOR,"Energy attachment Ability trigger");
  patched=replaceExactlyOnce(patched,HELPER_ANCHOR,"\n"+HELPER+HELPER_ANCHOR,"random deck evolution helper");
  patched=replaceExactlyOnce(patched,EVOLVE_SIGNATURE,EVOLVE_SIGNATURE_REPLACEMENT,"effect-driven evolution signature");
  patched=replaceExactlyOnce(patched,EVOLVE_TIMING_ANCHOR,EVOLVE_TIMING_REPLACEMENT,"effect-driven evolution timing gate");
  return patched;
}

export { ABILITY_PARSER_ANCHOR, NIGHTMARE_ANCHOR, HELPER_ANCHOR, EVOLVE_SIGNATURE, EVOLVE_TIMING_ANCHOR };
