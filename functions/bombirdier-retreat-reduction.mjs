const ABILITY_TYPE_ANCHOR = "        const typeOf=code=>this.energyMap[String(code||'').toUpperCase()]||({grass:'Grass',fire:'Fire',water:'Water',lightning:'Lightning',psychic:'Psychic',fighting:'Fighting',darkness:'Darkness',metal:'Metal',colorless:'Colorless'})[String(code||'').toLowerCase()]||null;";
const ABILITY_TYPE_INSERT = "        if((m=t.match(/^As long as this (?:Pokémon|Pokemon) is on your Bench, your Active \\[([A-Za-z]+)\\] (?:Pokémon|Pokemon)'s Retreat Cost is (\\d+) less$/i)))return {passive:true,activeRetreatCostReduction:Number(m[2]),activeRetreatPokemonType:typeOf(m[1])};\n";
const RETREAT_REDUCTION_ANCHOR = "            return sum+(effect?.activeBasicRetreatCostReduction&&CARD_MAP[inst.cardId]?.stage==='Basic'?Number(effect.activeBasicRetreatCostReduction):0);";
const RETREAT_REDUCTION_REPLACEMENT = "            return sum+(effect?.activeBasicRetreatCostReduction&&CARD_MAP[inst.cardId]?.stage==='Basic'?Number(effect.activeBasicRetreatCostReduction):0)+(effect?.activeRetreatCostReduction&&effect.activeRetreatPokemonType===CARD_MAP[inst.cardId]?.type?Number(effect.activeRetreatCostReduction):0);";
const ARIADOS_ABILITY_INSERT = "        if((m=t.match(/^Your opponent's Active (?:Pokémon|Pokemon)'s Retreat Cost is (\\d+) more\\.?$/i)))return {passive:true,opponentActiveRetreatCostIncrease:Number(m[1])};\n";
const OPPONENT_ACTIVE_RETREAT_COST_ANCHOR = "        cost-=Math.max(0,Number(board?.retreatDiscount)||0);";
const OPPONENT_ACTIVE_RETREAT_COST_REPLACEMENT = "        if(inst===board?.active){\n          const opponentBoard=side==='player'?this.o:this.p;\n          const opponentPokemon=[opponentBoard?.active,...(opponentBoard?.bench||[])].filter(Boolean);\n          const opponentIncrease=opponentPokemon.reduce((sum,p)=>{\n            const amount=Number(CARD_MAP[p.cardId]?.ability?.genericEffect?.opponentActiveRetreatCostIncrease)||0;\n            return sum+Math.max(0,amount);\n          },0);\n          cost+=opponentIncrease;\n        }\n        cost-=Math.max(0,Number(board?.retreatDiscount)||0);";
const MARKER = "/* Bombirdier active Darkness Retreat reduction v1 */";

function replaceExactlyOnce(source,needle,replacement,label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}
export function patchActiveDarknessRetreatReduction(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  if(html.includes(MARKER))return html;
  let patched=replaceExactlyOnce(html,ABILITY_TYPE_ANCHOR,ABILITY_TYPE_ANCHOR+'\n'+ABILITY_TYPE_INSERT+ARIADOS_ABILITY_INSERT,'Ability type helper');
  patched=replaceExactlyOnce(patched,RETREAT_REDUCTION_ANCHOR,RETREAT_REDUCTION_REPLACEMENT,'Active retreat reduction calculation');
  patched=replaceExactlyOnce(patched,OPPONENT_ACTIVE_RETREAT_COST_ANCHOR,OPPONENT_ACTIVE_RETREAT_COST_REPLACEMENT,'opponent Active retreat-cost increase');
  return patched.replace("      getEffectiveRetreatCost(side,inst) {","      "+MARKER+"\n      getEffectiveRetreatCost(side,inst) {");
}
export {ABILITY_TYPE_ANCHOR,RETREAT_REDUCTION_ANCHOR};
