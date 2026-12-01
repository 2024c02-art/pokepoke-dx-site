const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = "        if(/^Put a random card from your deck that evolves from this (?:Pokémon|Pokemon) onto this (?:Pokémon|Pokemon) to evolve it$/i.test(t))return {evolveRandomFromDeck:true};\n";
const ATTACK_ANCHOR = "\n      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {";
const EVOLVE_HELPER = [
  "      evolveActiveFromRandomDeck(side, attackingInst) {",
  "        const board=side==='player'?this.p:this.o;",
  "        const opponentBoard=side==='player'?this.o:this.p;",
  "        if(!board||board.active!==attackingInst||!this.canEvolveInstanceNow(side,attackingInst))return false;",
  "        if(CARD_MAP[opponentBoard?.active?.cardId]?.ability?.genericEffect?.preventOpponentActiveEvolution)return false;",
  "        const baseCard=CARD_MAP[attackingInst.cardId];",
  "        if(!baseCard||!Array.isArray(board.deck)||!Array.isArray(board.hand))return false;",
  "        const candidates=board.deck.map((id,index)=>({id,index,card:CARD_MAP[id]})).filter(({card})=>",
  "          card&&card.category==='Pokemon'&&card.stage!=='Basic'&&isEvolutionFrom(card,baseCard)",
  "        );",
  "        if(!candidates.length)return false;",
  "        const chosen=candidates[Math.floor(Math.random()*candidates.length)];",
  "        const handIndex=board.hand.length;",
  "        board.deck.splice(chosen.index,1);",
  "        board.hand.push(chosen.id);",
  "        const evolved=this.evolveCard(side,handIndex,'active',0,false,true);",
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
const EVOLVE_EXECUTION = "        if(ge.evolveRandomFromDeck)this.evolveActiveFromRandomDeck(side,attackingInst);\n";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchRandomActiveEvolution(html) {
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
  patched=replaceExactlyOnce(patched,ATTACK_ANCHOR,'\n'+EVOLVE_HELPER+ATTACK_ANCHOR,'battle evolution helper');
  patched=replaceExactlyOnce(patched,"        if(ge.searchDeckTarget)this.resolveRandomDeckSearch(side,ge,'ワザの効果');",EVOLVE_EXECUTION+"        if(ge.searchDeckTarget)this.resolveRandomDeckSearch(side,ge,'ワザの効果');",'attack effect execution');
  return patched;
}
