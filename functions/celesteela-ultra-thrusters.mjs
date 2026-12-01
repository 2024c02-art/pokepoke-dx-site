const EN_DETAIL_ANCHOR = "mega:!!g.mega,gameplayFieldsComplete,source:'PocketDecks Pokémon TCG Pocket Cards v5'};";
const EN_DETAIL_REPLACEMENT = "mega:!!g.mega,specialTags:Array.isArray(g.special_tags)?g.special_tags.map(tag=>String(tag)):[],gameplayFieldsComplete,source:'PocketDecks Pokémon TCG Pocket Cards v5'};";
const SUPPLEMENTAL_ASSIGN_ANCHOR = "card.enDetail={...(card.enDetail||{}),...enDetail};";
const SUPPLEMENTAL_ASSIGN_REPLACEMENT = "card.enDetail={...(card.enDetail||{}),...enDetail};card.specialTags=Array.isArray(enDetail.specialTags)?[...new Set(enDetail.specialTags.map(String))]:(Array.isArray(card.specialTags)?card.specialTags.slice():[]);";
const PEER_ASSIGN_ANCHOR = "card.isEx=!!playablePeer.isEx; card.pointValue=playablePeer.pointValue||1;";
const PEER_ASSIGN_REPLACEMENT = "card.isEx=!!playablePeer.isEx; card.pointValue=playablePeer.pointValue||1; card.specialTags=[...new Set([...(card.specialTags||[]),...(playablePeer.specialTags||playablePeer.enDetail?.specialTags||[])])];";
const ABILITY_PARSER_ANCHOR = "        if(/^Once during your turn, if this (?:Pokémon|Pokemon) is on your Bench, you may switch it with your Active (?:Pokémon|Pokemon)$/i.test(t))return {action:'switchSelfFromBench',requiresBench:true};";
const ABILITY_PARSER_INSERT = "        if(/^Once during your turn, you may switch your Active Ultra Beast with 1 of your Benched Ultra Beasts$/i.test(t))return {action:'switchOwnActiveWithBench',requiresActiveUltraBeast:true,requiresBenchUltraBeast:true};\n";
const CANDIDATE_ANCHOR = "        let candidates=[];";
const CANDIDATE_INSERT = [
  "        /* Celesteela Ultra Thrusters shared handling v1 */",
  "        const hasSpecialTag=(pokemon,tag)=>{",
  "          const data=CARD_MAP[pokemon?.cardId]||{};",
  "          const tags=Array.isArray(data.specialTags)?data.specialTags:Array.isArray(data.enDetail?.specialTags)?data.enDetail.specialTags:[];",
  "          return tags.some(value=>String(value||'').trim().toLowerCase()===String(tag||'').trim().toLowerCase());",
  "        };",
  "        if(ge.requiresActiveUltraBeast&&!hasSpecialTag(board.active,'ultra_beasts')){",
  "          if(side==='player')ui.toast('バトル場にウルトラビーストがいません');",
  "          return false;",
  "        }",
  CANDIDATE_ANCHOR
].join('\n');
const SWITCH_CANDIDATE_ANCHOR = "if(ge.action==='switchOwnActiveWithBench')candidates=board.bench.map((p,index)=>({z:'bench',i:index,inst:p})).filter(x=>!ge.targetPokemonType||CARD_MAP[x.inst.cardId]?.type===ge.targetPokemonType);";
const SWITCH_CANDIDATE_REPLACEMENT = "if(ge.action==='switchOwnActiveWithBench'){candidates=board.bench.map((p,index)=>({z:'bench',i:index,inst:p})).filter(x=>!ge.targetPokemonType||CARD_MAP[x.inst.cardId]?.type===ge.targetPokemonType);if(ge.requiresBenchUltraBeast)candidates=candidates.filter(x=>hasSpecialTag(x.inst,'ultra_beasts'));}";
const ACTIVE_TYPE_ANCHOR = "if(ge.action==='switchOwnActiveWithBench'&&(!board.active||CARD_MAP[board.active.cardId]?.type!==ge.activePokemonType))candidates=[];";
const ACTIVE_TYPE_REPLACEMENT = "if(ge.action==='switchOwnActiveWithBench'&&ge.activePokemonType&&(!board.active||CARD_MAP[board.active.cardId]?.type!==ge.activePokemonType))candidates=[];";
const NO_TARGET_ANCHOR = "ge.action==='switchOwnActiveWithBench'?'入れ替えられるベンチポケモンがいません'";
const NO_TARGET_REPLACEMENT = "ge.action==='switchOwnActiveWithBench'?(ge.requiresBenchUltraBeast?'入れ替えられるウルトラビーストのベンチポケモンがいません':'入れ替えられるベンチポケモンがいません')";
const MARKER = '/* Celesteela Ultra Thrusters shared handling v1 */';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchCelesteelaUltraThrusters(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(MARKER)) return html;
  let patched = replaceExactlyOnce(html, EN_DETAIL_ANCHOR, EN_DETAIL_REPLACEMENT, 'gameplay special-tag field');
  patched = replaceExactlyOnce(patched, SUPPLEMENTAL_ASSIGN_ANCHOR, SUPPLEMENTAL_ASSIGN_REPLACEMENT, 'supplemental special-tag assignment');
  patched = replaceExactlyOnce(patched, PEER_ASSIGN_ANCHOR, PEER_ASSIGN_REPLACEMENT, 'reprint special-tag inheritance');
  patched = replaceExactlyOnce(patched, ABILITY_PARSER_ANCHOR, ABILITY_PARSER_INSERT + ABILITY_PARSER_ANCHOR, 'Ultra Thrusters Ability parser');
  patched = replaceExactlyOnce(patched, CANDIDATE_ANCHOR, CANDIDATE_INSERT, 'generic Ability target resolver');
  patched = replaceExactlyOnce(patched, SWITCH_CANDIDATE_ANCHOR, SWITCH_CANDIDATE_REPLACEMENT, 'Ultra Beast Bench target filter');
  patched = replaceExactlyOnce(patched, ACTIVE_TYPE_ANCHOR, ACTIVE_TYPE_REPLACEMENT, 'optional Active type filter');
  patched = replaceExactlyOnce(patched, NO_TARGET_ANCHOR, NO_TARGET_REPLACEMENT, 'Ultra Beast no-target message');
  return patched;
}

export { EN_DETAIL_ANCHOR, SUPPLEMENTAL_ASSIGN_ANCHOR, PEER_ASSIGN_ANCHOR, ABILITY_PARSER_ANCHOR, CANDIDATE_ANCHOR };
