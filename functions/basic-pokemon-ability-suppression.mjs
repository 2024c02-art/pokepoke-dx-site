const MARKER = "/* Basic Pokémon Ability suppression patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first=source.indexOf(needle);
  const second=first<0?-1:source.indexOf(needle,first+needle.length);
  const count=first<0?0:second<0?1:2;
  if(count!==1)throw new Error("Expected one "+label+" anchor; found "+count+".");
  return source.replace(needle,replacement);
}

export function patchBasicPokemonAbilitySuppression(html) {
  if(typeof html!=="string")throw new TypeError("Expected HTML source text.");
  if(html.includes(MARKER))return html;
  let patched=html;

  const abilityAnchor="        if(/^As long as this (?:Pokémon|Pokemon) is in the Active Spot, it can evolve during your first turn or the turn you play it$/i.test(t))return {passive:true,allowEvolutionOnOwnFirstTurn:true,allowEvolutionOnTurnPlayed:true};";
  const abilityRule=
    "        if(/^Basic (?:Pokémon|Pokemon) in play \\(both yours and your opponent's\\) have no Abilities$/i.test(t))return {passive:true,suppressBasicPokemonAbilities:true};\n"+
    "        "+MARKER+"\n";
  patched=replaceExactlyOnce(patched,abilityAnchor,abilityRule+abilityAnchor,
    "Alolan Muk Ability parser");

  const battleStart=patched.indexOf("    const battle = {");
  const battleEnd=patched.indexOf("    /* ==================== 13. メインアプリコントローラ",battleStart);
  if(battleStart<0||battleEnd<=battleStart)throw new Error("Could not isolate the battle runtime object.");
  let battle=patched.slice(battleStart,battleEnd);

  // A Basic Pokémon played to the Bench must not trigger its suppressed on-Bench Ability.
  battle=replaceExactlyOnce(battle,
    "if(c.ability?.genericEffect?.trigger==='onBench')",
    "if(this.getPokemonAbility(placed)?.genericEffect?.trigger==='onBench')",
    "Basic Pokémon on-Bench Ability trigger gate");

  // Route all CARD_MAP-based Ability reads through the live, both-board lookup.
  battle=battle.replace(/CARD_MAP\[([^\]]+)\]\??\.ability/g,(whole,key)=>{
    const instance=key.replace(/\??\.cardId$/,"");
    if(instance===key)throw new Error("Unrecognized Ability lookup target: "+whole);
    return "this.getPokemonAbility("+instance+")";
  });
  battle=battle.replace(/attC\.ability/g,"this.getPokemonAbility(attInst)");
  battle=battle.replace(/card\?\.ability/g,"this.getPokemonAbility(inst)");
  battle=battle.replace(/evoC\.ability/g,"this.getPokemonAbility(t)");
  battle=battle.replace(/c\.ability/g,"this.getPokemonAbility(inst)");
  battle=battle.replace(/this\.getPokemonAbility\(([^)]+)\)\?\.genericEffect/g,"this.getPokemonAbilityEffect($1)");

  const helper=[
    "      getPokemonAbility(inst) {",
    "        if(!inst)return null;",
    "        const card=CARD_MAP[inst.cardId];",
    "        if(!card||card.category!=='Pokemon'||!card.ability)return null;",
    "        if(card.stage!=='Basic')return card.ability;",
    "        const suppressionActive=[this.p,this.o].filter(Boolean).some(board=>",
    "          [board.active,...(board.bench||[])].filter(Boolean).some(source=>{",
    "            const sourceCard=CARD_MAP[source.cardId];",
    "            return !!sourceCard&&sourceCard.stage!=='Basic'&&",
    "              sourceCard.ability?.genericEffect?.suppressBasicPokemonAbilities===true;",
    "          })",
    "        );",
    "        return suppressionActive?null:card.ability;",
    "      },",
    "      getPokemonAbilityEffect(inst) {",
    "        return this.getPokemonAbility(inst)?.genericEffect||{};",
    "      },",
    ""
  ].join("\n");
  battle=replaceExactlyOnce(battle,
    "      inspectFieldPokemon(side, z, i) {",
    helper+"      inspectFieldPokemon(side, z, i) {",
    "central live Ability suppression helper");

  patched=patched.slice(0,battleStart)+battle+patched.slice(battleEnd);
  return patched;
}

export { MARKER };
