const PATCH_MARKER = "/* Dragonite all-opponent-Pokémon random damage parser v1 */";

const PARSER_ANCHOR =
  "        if((m=t.match(/^1 of your opponent's (?:Pokémon|Pokemon) is chosen at random\\\\. Do (\\\\d+) damage to it$/i))) return {randomOpponentPokemonDamage:Number(m[1]),randomOpponentPokemonDamageCount:1};";
const PARSER_INSERT =
  "        " + PATCH_MARKER + "\\n" +
  "        if((m=t.match(/^1 of your opponent's (?:Pokémon|Pokemon) is chosen at random (\\\\d+) times?\\\\. For each time a (?:Pokémon|Pokemon) was chosen, do (\\\\d+) damage to it$/i))) return {randomOpponentPokemonDamage:Number(m[2]),randomOpponentPokemonDamageCount:Number(m[1])};\\n";

export function patchRandomOpponentPokemonDamage(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  const first = html.indexOf(PARSER_ANCHOR);
  const second = first < 0 ? -1 : html.indexOf(PARSER_ANCHOR, first + PARSER_ANCHOR.length);
  const matches = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (matches !== 1) {
    throw new Error("Expected one generic random-opponent attack parser anchor; found " + matches + ".");
  }
  return html.replace(PARSER_ANCHOR, PARSER_INSERT + PARSER_ANCHOR);
}

export { PATCH_MARKER };
