const PATCH_MARKER = "/* Supplemental card data parser binding patch v1 */";
const OLD_CALL = "const genericEffect=sourceAbility.genericEffect||this.parseGenericAbility(sourceAbility.text||'');";
const NEW_CALL = "const genericEffect=sourceAbility.genericEffect||CARD_DATA_SUPPLEMENT.parseGenericAbility(sourceAbility.text||'');";

export function patchSupplementalCardDataParserBinding(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  const first = html.indexOf(OLD_CALL);
  const second = first < 0 ? -1 : html.indexOf(OLD_CALL, first + OLD_CALL.length);
  if (first < 0 || second >= 0) {
    throw new Error("Expected exactly one standalone supplemental-card parser binding; found " +
      (first < 0 ? 0 : 2) + ".");
  }
  const patched = html.slice(0, first) + NEW_CALL + html.slice(first + OLD_CALL.length);
  const marker = "\n    " + PATCH_MARKER + "\n";
  const insertAt = patched.indexOf("    const CARD_DATA_SUPPLEMENT = {");
  if (insertAt < 0) throw new Error("Could not locate CARD_DATA_SUPPLEMENT declaration.");
  return patched.slice(0, insertAt) + marker + patched.slice(insertAt);
}
