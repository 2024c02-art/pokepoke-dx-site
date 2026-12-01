const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = "        if(/^Discard all Pokémon Tools from your opponent's Active Pokémon$/i.test(t))return {discardOpponentActiveToolsBeforeDamage:true};\n";

function replaceExactlyOnce(source,needle,replacement,label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchDiscardOpponentTools(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  return replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
}
