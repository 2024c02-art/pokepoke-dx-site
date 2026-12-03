const MARKER = "/* Two-type Energy discard parser patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first=source.indexOf(needle);
  const second=first<0?-1:source.indexOf(needle,first+needle.length);
  const count=first<0?0:second<0?1:2;
  if(count!==1)throw new Error("Expected one "+label+" anchor; found "+count+".");
  return source.replace(needle,replacement);
}

export function patchTwoTypeEnergyDiscard(html) {
  if(typeof html!=="string")throw new TypeError("Expected HTML source text.");
  if(html.includes(MARKER))return html;

const ENERGY_MAP_ANCHOR = "      energyMap: {G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},\n      parseCost(code) { return String(code || '').split('').map(c => this.energyMap[c]).filter(Boolean); },";
const ENERGY_MAP_REPLACEMENT = "      energyMap: {G:'Grass',R:'Fire',W:'Water',L:'Lightning',P:'Psychic',F:'Fighting',D:'Darkness',M:'Metal',C:'Colorless'},\n      energyEffectType(code) { const key=String(code||'').trim().toUpperCase(); return this.energyMap[key]||({GRASS:'Grass',FIRE:'Fire',WATER:'Water',LIGHTNING:'Lightning',PSYCHIC:'Psychic',FIGHTING:'Fighting',DARKNESS:'Darkness',METAL:'Metal',COLORLESS:'Colorless',DRAGON:'Dragon'})[key]||null; },\n      parseCost(code) { return String(code || '').split('').map(c => this.energyMap[c]).filter(Boolean); },";

  const anchor="        const typedEnergyDiscardMatch=t.match(/^Discard a \\[([A-Za-z]+)\\], \\[([A-Za-z]+)\\], and \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon)$/i);";
  const rule=[
    "        const typedPairEnergyDiscardMatch=t.match(/^Discard a \\[([A-Za-z]+)\\] and a \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon)$/i);",
    "        if(typedPairEnergyDiscardMatch){",
    "          const discardEnergyTypes=typedPairEnergyDiscardMatch.slice(1).map(type=>this.energyEffectType(type));",
    "          if(discardEnergyTypes.every(Boolean))return {discardEnergyTypes};",
    "        }",
    "        "+MARKER
  ].join("\n")+"\n";

  let patched=html;
  const supplementStart=patched.indexOf("const CARD_DATA_SUPPLEMENT = {");
  const supplementEnd=supplementStart<0?-1:patched.indexOf("\n    };",supplementStart);
  if(supplementStart<0||supplementEnd<0)throw new Error("Could not find CARD_DATA_SUPPLEMENT object for Energy normalizer.");
  const supplementSource=patched.slice(supplementStart,supplementEnd);
  if(!supplementSource.includes("      energyEffectType(code) {")) {
    patched=replaceExactlyOnce(patched,ENERGY_MAP_ANCHOR,ENERGY_MAP_REPLACEMENT,"supplemental Energy type normalizer");
  }
  return replaceExactlyOnce(patched,anchor,rule+anchor,"two-type Energy discard parser");
}

export { MARKER };
