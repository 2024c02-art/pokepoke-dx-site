const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = "        if(/^If this (?:Pokémon|Pokemon) evolved from Dunsparce during this turn, discard 2 random Energy from your opponent's Active (?:Pokémon|Pokemon)$/i.test(t))return {discardOpponentRandomEnergyIfEvolvedFromThisTurn:['Dunsparce','ノコッチ'],discardOpponentRandomEnergyIfEvolvedFromThisTurnCount:2};\n";
const DISCARD_COUNT_ANCHOR = "        const opponentEnergyDiscards=opponentActiveProtected?0:(ge.coinDiscardOpponentRandomEnergyPerHeads?coinHeads:((ge.discardOpponentRandomEnergy||(ge.coinThenDiscardOpponentRandomEnergy&&coinHeads>0))?1:0));";
const DISCARD_COUNT_REPLACEMENT = [
"        const normalizeEvolutionSource=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[\\\\s　]+/g,'');",
"        const requiredEvolutionSources=Array.isArray(ge.discardOpponentRandomEnergyIfEvolvedFromThisTurn)?ge.discardOpponentRandomEnergyIfEvolvedFromThisTurn:[ge.discardOpponentRandomEnergyIfEvolvedFromThisTurn].filter(Boolean);",
"        const actualEvolutionSources=[attC.evolvesFrom,attC.enDetail?.evolvesFrom,attC.jpDetail?.evolvesFrom,attC.jpDetail?.evolvesFromName,attC.evolvesFromName].map(normalizeEvolutionSource).filter(Boolean);",
"        const hasRequiredRecentEvolution=requiredEvolutionSources.some(source=>actualEvolutionSources.includes(normalizeEvolutionSource(source)))&&Number(attackingInst.turnPlayed)===this.turn;",
"        const evolvedOpponentEnergyDiscards=hasRequiredRecentEvolution?Math.max(0,Math.floor(Number(ge.discardOpponentRandomEnergyIfEvolvedFromThisTurnCount)||1)):0;",
"        const baseOpponentEnergyDiscards=ge.coinDiscardOpponentRandomEnergyPerHeads?coinHeads:((ge.discardOpponentRandomEnergy||(ge.coinThenDiscardOpponentRandomEnergy&&coinHeads>0))?1:0);",
"        const opponentEnergyDiscards=opponentActiveProtected?0:baseOpponentEnergyDiscards+evolvedOpponentEnergyDiscards;"
].join('\n');

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchDunsparceEvolutionEnergyDiscard(html) {
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
  patched=replaceExactlyOnce(patched,DISCARD_COUNT_ANCHOR,DISCARD_COUNT_REPLACEMENT,'opponent Active Energy discard count');
  return patched;
}
