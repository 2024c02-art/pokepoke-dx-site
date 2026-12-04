const MARKER = "/* generic attack effect initialization order patch v2 */";
const LATE_DECLARATION_ANCHOR =
  "        const ge=atk.genericEffect||{};\n        if(Array.isArray(ge.randomizeNextGeneratedEnergyForOpponent)";
const FIRST_EFFECT_USE_ANCHOR =
  "        if(ge.discardOpponentActiveToolsBeforeDamage&&opp.active?.tool){";
const EARLY_DECLARATION =
  "        const ge=atk.genericEffect||{};\n        " + MARKER + "\n";
const LATE_PROTECTION_DECLARATION =
  "        const opponentActiveProtected=this.isAttackProtected(opp.active);\n";
const PRE_DAMAGE_ANCHOR =
  "        const prev = this.calcDamagePreview(s.active, atk, opp.active, side);\n";
const EARLY_PROTECTION_DECLARATION =
  LATE_PROTECTION_DECLARATION +
  "        // Snapshot the defending Active's protection state before resolving damage.\n";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) {
    throw new Error("Expected one " + label + " anchor; found " + count + ".");
  }
  return source.replace(needle, replacement);
}

export function patchAttackEffectInitializationOrder(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;

  let patched = replaceExactlyOnce(
    html,
    LATE_DECLARATION_ANCHOR,
    LATE_DECLARATION_ANCHOR.replace(
      "        const ge=atk.genericEffect||{};\n        ",
      "        "
    ),
    "late generic attack effect declaration"
  );
  patched = replaceExactlyOnce(
    patched,
    FIRST_EFFECT_USE_ANCHOR,
    EARLY_DECLARATION + FIRST_EFFECT_USE_ANCHOR,
    "first generic attack effect reference"
  );
  patched = replaceExactlyOnce(
    patched,
    LATE_PROTECTION_DECLARATION,
    "",
    "late defending Active protection declaration"
  );
  patched = replaceExactlyOnce(
    patched,
    PRE_DAMAGE_ANCHOR,
    EARLY_PROTECTION_DECLARATION + PRE_DAMAGE_ANCHOR,
    "pre-damage calculation"
  );

  return patched;
}

export { MARKER };
