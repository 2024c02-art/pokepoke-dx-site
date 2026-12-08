const PATCH_MARKER = "/* A4-150 exact continuous coin-until-tails runtime patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

export function patchA4_150UnboundedCoinUntilTails(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;
  const bounded = "while(coinRolls<10&&!tails){coinRolls++;if(Math.random()<0.5)coinHeads++;else tails=true;}";
  const unbounded = "while(!tails){coinRolls++;if(Math.random()<0.5)coinHeads++;else tails=true;}";
  const patched = replaceExactlyOnce(html, bounded, unbounded, "coin-until-tails roll loop");
  return patched + "\n" + PATCH_MARKER + "\n";
}

export { PATCH_MARKER };
