const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = "        if(/^Discard all Pokémon Tools from your opponent's Active Pokémon$/i.test(t))return {discardOpponentActiveToolsBeforeDamage:true};\n";

function replaceExactlyOnce(source,needle,replacement,label){
  const count=source.split(needle).length-1;
  if(count!==1)throw new Error('Expected one '+label+' anchor; found '+count+'.');
  return source.replace(needle,replacement);
}

export function patchDiscardOpponentTools(html){
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  return replaceExactlyOnce(html,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
}
