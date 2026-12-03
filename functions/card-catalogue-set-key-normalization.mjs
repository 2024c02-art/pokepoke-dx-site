const PATCH_MARKER = "/* card catalogue set-key normalization v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first=source.indexOf(needle);
  const second=first<0?-1:source.indexOf(needle,first+needle.length);
  const count=first<0?0:second<0?1:2;
  if(count!==1)throw new Error("Expected one "+label+" anchor; found "+count+".");
  return source.replace(needle,replacement);
}

export function patchCardCatalogueSetKeyNormalization(html) {
  if(typeof html!=="string")throw new TypeError("Expected HTML source text.");
  if(html.includes(PATCH_MARKER))return html;

  const original=[
    "           const canonicalSet = raw => {",
    "             const v=String(raw||code).toLowerCase();",
    "             return /^[ab]\\d/.test(v) ? v.charAt(0).toUpperCase()+v.slice(1) : v.toUpperCase();",
    "           };"
  ].join("\n");
  const replacement=[
    "           const canonicalSet = raw => {",
    "             const v=String(raw||code).trim();",
    "             return v.toUpperCase();",
    "           };",
    "           "+PATCH_MARKER
  ].join("\n");

  return replaceExactlyOnce(html,original,replacement,"catalogue set-code normalization");
}

export { PATCH_MARKER };
