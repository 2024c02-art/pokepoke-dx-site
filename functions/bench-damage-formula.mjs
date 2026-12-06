const MARKER = "/* per-Bench damage formula patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

const TYPED_BENCH_FORMULA =
  "if((m=t.match(/^This attack does (\\d+) damage for each of your Benched \\[([A-Za-z]+)\\] (?:Pokémon|Pokemon)$/i))) return {bonusPerBenchPokemon:Number(m[1]),benchPokemonType:this.energyEffectType(m[2])};";
const TYPED_BENCH_FORMULA_REPLACEMENT =
  "if((m=t.match(/^This attack does (\\d+) damage for each of your Benched \\[([A-Za-z]+)\\] (?:Pokémon|Pokemon)$/i))) return {damagePerBenchPokemon:Number(m[1]),benchPokemonType:this.energyEffectType(m[2])};";

const BASE_DAMAGE =
  "        let dmg = atk.genericEffect?.damageEqualsRemainingHp ? Math.max(0,Number(attInst.hp)||0) + bonus : atk.damage + bonus;";
const BASE_DAMAGE_REPLACEMENT =
  "        const isPerBenchDamageFormula = Number(atk.genericEffect?.damagePerBenchPokemon || 0) > 0;\n" +
  "        let dmg = atk.genericEffect?.damageEqualsRemainingHp ? Math.max(0,Number(attInst.hp)||0) + bonus : (isPerBenchDamageFormula ? 0 : atk.damage) + bonus; " + MARKER;

const BENCH_DAMAGE =
  "        if(atk.genericEffect?.damagePerBenchPokemon) dmg += Number(atk.genericEffect.damagePerBenchPokemon||0)*s.bench.length;";
const BENCH_DAMAGE_REPLACEMENT =
  "        if(atk.genericEffect?.damagePerBenchPokemon){\n" +
  "          const benchType=this.energyEffectType(atk.genericEffect.benchPokemonType);\n" +
  "          const benchCount=s.bench.filter(p=>!benchType||CARD_MAP[p.cardId]?.type===benchType).length;\n" +
  "          dmg += Number(atk.genericEffect.damagePerBenchPokemon||0)*benchCount;\n" +
  "        }";

export function patchBenchDamageFormula(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  let patched = replaceExactlyOnce(
    html, TYPED_BENCH_FORMULA, TYPED_BENCH_FORMULA_REPLACEMENT,
    "typed Bench damage formula parser"
  );
  patched = replaceExactlyOnce(
    patched, BASE_DAMAGE, BASE_DAMAGE_REPLACEMENT,
    "formula attack base damage"
  );
  patched = replaceExactlyOnce(
    patched, BENCH_DAMAGE, BENCH_DAMAGE_REPLACEMENT,
    "Bench damage formula calculation"
  );
  return patched;
}
export { MARKER };
