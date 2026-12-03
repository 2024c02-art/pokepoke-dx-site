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

  const anchor="        const typedEnergyDiscardMatch=t.match(/^Discard a \\[([A-Za-z]+)\\], \\[([A-Za-z]+)\\], and \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon)$/i);";
  const rule=[
    "        const typedPairEnergyDiscardMatch=t.match(/^Discard a \\[([A-Za-z]+)\\] and a \\[([A-Za-z]+)\\] Energy from this (?:Pokémon|Pokemon)$/i);",
    "        if(typedPairEnergyDiscardMatch){",
    "          const discardEnergyTypes=typedPairEnergyDiscardMatch.slice(1).map(type=>this.energyEffectType(type));",
    "          if(discardEnergyTypes.every(Boolean))return {discardEnergyTypes};",
    "        }",
    "        "+MARKER
  ].join("\n")+"\n";

  return replaceExactlyOnce(html,anchor,rule+anchor,"two-type Energy discard parser");
}

export { MARKER };
