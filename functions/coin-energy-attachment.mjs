const MARKER = "/* Coin-gated Energy Zone attachment patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first=source.indexOf(needle);
  const second=first<0?-1:source.indexOf(needle,first+needle.length);
  const count=first<0?0:second<0?1:2;
  if(count!==1)throw new Error("Expected one "+label+" anchor; found "+count+".");
  return source.replace(needle,replacement);
}

export function patchCoinEnergyAttachment(html) {
  if(typeof html!=="string")throw new TypeError("Expected HTML source text.");
  if(html.includes(MARKER))return html;
  let patched=html;

  const benchEnergyAnchor="        if((m=t.match(/^Take (?:a|(\\d+)) \\[([A-Za-z]+)\\] Energy from your Energy Zone and attach it to 1 of your Benched(?: (Basic))?(?: \\[([A-Za-z]+)\\])? (?:Pokémon|Pokemon)$/i)))return {attachEnergyFromZone:Number(m[1]||1),attachEnergyType:energyTypeFromText(m[2]),attachEnergyTarget:'bench',attachEnergyPokemonStage:m[3]||null,attachEnergyPokemonType:energyTypeFromText(m[4])};";
  const parserRule=[
    "        const coinBenchEnergyMatch=t.match(/^Flip a coin\\. If heads, take (?:a|(\\d+)) \\[([A-Za-z]+)\\] Energy from your Energy Zone and attach it to 1 of your Benched(?: (Basic))?(?: \\[([A-Za-z]+)\\])? (?:Pokémon|Pokemon)$/i);",
    "        if(coinBenchEnergyMatch){",
    "          const attachEnergyType=energyTypeFromText(coinBenchEnergyMatch[2]);",
    "          if(attachEnergyType)return {coinCount:1,coinAttachEnergyFromZoneOnHeads:true,attachEnergyFromZone:Number(coinBenchEnergyMatch[1]||1),attachEnergyType,attachEnergyTarget:'bench',attachEnergyPokemonStage:coinBenchEnergyMatch[3]||null,attachEnergyPokemonType:energyTypeFromText(coinBenchEnergyMatch[4])};",
    "        }",
    "        "+MARKER
  ].join("\n")+"\n";
  patched=replaceExactlyOnce(patched,benchEnergyAnchor,parserRule+benchEnergyAnchor,
    "coin-gated Bench Energy parser");

  const coinGateAnchor="||coinEffect.preventOnlyAttackDamageNextTurnIfHeads){";
  patched=replaceExactlyOnce(patched,coinGateAnchor,
    "||coinEffect.preventOnlyAttackDamageNextTurnIfHeads||coinEffect.preventAttackDamageNextTurnIfHeads||coinEffect.coinAttachEnergyFromZoneOnHeads){",
    "coin resolution trigger");

  const helper=[
    "      shouldApplyCoinEnergyAttachment(effect,heads) {",
    "        return effect?.coinAttachEnergyFromZoneOnHeads!==true||Number(heads)>0;",
    "      },",
    ""
  ].join("\n");
  patched=replaceExactlyOnce(patched,"      resolveGenomeHack(side, atkIdx, copiedAttackIdx) {",
    helper+"      resolveGenomeHack(side, atkIdx, copiedAttackIdx) {",
    "coin-gated Energy attachment helper");

  patched=replaceExactlyOnce(patched,"if(ge.attachEnergyFromZone>0){",
    "if(ge.attachEnergyFromZone>0&&this.shouldApplyCoinEnergyAttachment(ge,coinHeads)){",
    "apply Energy attachment only on heads");
  return patched;
}

export { MARKER };
