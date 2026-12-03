const MARKER = "/* Klefki Dismantling Keys patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

export function patchKlefkiDismantlingKeys(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  let patched = html;

  const parserAnchor = "        return null;\n      },\n      attacksFrom(game) {";
  const parserRule =
    "        if(/^Once during your turn, if this (?:Pokémon|Pokemon) is on your Bench, you may discard all Pokémon Tools from your opponent's Active (?:Pokémon|Pokemon)\\. If you do, discard this (?:Pokémon|Pokemon)$/i.test(t))return {action:'discardOpponentActiveToolsThenSelfDiscard',requiresBench:true};\n" +
    "        " + MARKER + "\n";
  patched = replaceExactlyOnce(patched, parserAnchor, parserRule + parserAnchor,
    "Klefki Ability parser");

  const benchGate =
    "        if(ge.requiresBench&&z!=='bench'){if(side==='player')ui.toast('この特性はベンチにいるときだけ使えます');return false;}";
  const toolGate =
    "        if(ge.action==='discardOpponentActiveToolsThenSelfDiscard'&&!opp.active?.tool){\n" +
    "          if(side==='player')ui.toast('相手のバトルポケモンにポケモンのどうぐがついていません');\n" +
    "          return false;\n" +
    "        }";
  patched = replaceExactlyOnce(patched, benchGate, benchGate + "\n" + toolGate,
    "Klefki required opposing Active Tool check");

  const actionAnchor =
    "        else if(ge.action==='searchRandomCardInDeck'){if(!this.resolveRandomDeckSearch(side,ge,ability.name))return false;}";
  const actionResolver = [
    "        else if(ge.action==='discardOpponentActiveToolsThenSelfDiscard'){",
    "          const benchPosition=board.bench.indexOf(inst);",
    "          const attachedTool=opp.active?.tool;",
    "          if(z!=='bench'||benchPosition<0||!attachedTool)return false;",
    "          opp.active.tool=null;",
    "          opp.discard.push(attachedTool);",
    "          this.log(getCardDisplayName(CARD_MAP[attachedTool])+'を相手のバトルポケモンからトラッシュ！');",
    "          if(inst.tool)board.discard.push(inst.tool);",
    "          inst.tool=null;",
    "          inst.energies=[];",
    "          board.bench.splice(benchPosition,1);",
    "          board.discard.push(inst.cardId);",
    "          this.log(getCardDisplayName(CARD_MAP[inst.cardId])+'をベンチからトラッシュ！');",
    "        }"
  ].join("\n");
  patched = replaceExactlyOnce(patched, actionAnchor, actionResolver + "\n" + actionAnchor,
    "Klefki Dismantling Keys resolver");

  return patched;
}

export { MARKER };
