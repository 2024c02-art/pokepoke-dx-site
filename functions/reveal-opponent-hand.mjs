const PARSER_ANCHOR = "        const clauses=t.split(/(?<=\\.)\\s+(?=[A-Z])/);";
const PARSER_INSERT = "        if(/^Your opponent reveals their hand$/i.test(t))return {revealOpponentHand:true};\n";

const ABILITY_ANCHOR = "\n      resolveOnBenchAbility(side,benchIndex,useEffect=null) {";
const HANDLER_ANCHOR = "        if(action==='revealOpponentHandOnBench'){\n          if(side==='player'){\n            const html=opp.hand.length";
const HANDLER_END = "            this.log('相手の手札を確認した！');\n          }\n        }else if(action==='switchSelfToActiveMoveAllEnergy'){";
const HANDLER_REPLACEMENT = "        if(action==='revealOpponentHandOnBench'){\n          this.revealOpponentHandForSide(side,opp);\n        }else if(action==='switchSelfToActiveMoveAllEnergy'){";

const ATTACK_KO_ANCHOR = "        this.resolveKnockoutBatch({attackingSide:side,attackingInst,defendingInst,afterAttack:true});";
const ATTACK_HANDLER = "        if(ge.revealOpponentHand)this.revealOpponentHandForSide(side,opp);\n";

const REVEAL_HELPER = [
  "      revealOpponentHandForSide(side,opponentBoard) {",
  "        const hand=Array.isArray(opponentBoard?.hand)?opponentBoard.hand:[];",
  "        if(side!=='player'){",
  "          this.log('相手の手札を確認した！');",
  "          return hand.length;",
  "        }",
  "        const html=hand.length",
  "          ?hand.map(id=>'<div class=\"p-2 rounded-xl border bg-slate-50 flex justify-center\">'+ui.renderMiniCard(id)+'</div>').join('')",
  "          :'<p class=\"text-center text-sm text-slate-500\">相手の手札はありません。</p>';",
  "        ui.openSelectModal('相手の手札を公開','<div class=\"grid grid-cols-2 gap-2 max-h-[65vh] overflow-auto\">'+html+'</div>');",
  "        return hand.length;",
  "      },",
  ""
].join('\n');

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchRevealOpponentHand(html) {
  if(typeof html!=='string')throw new TypeError('Expected HTML source text.');
  let patched=html;
  patched=replaceExactlyOnce(patched,PARSER_ANCHOR,PARSER_INSERT+PARSER_ANCHOR,'generic-effect parser');
  patched=replaceExactlyOnce(patched,ABILITY_ANCHOR,'\n'+REVEAL_HELPER+ABILITY_ANCHOR,'Battle reveal helper');
  const handlerStart=patched.indexOf(HANDLER_ANCHOR);
  if(handlerStart<0)throw new Error('Could not find on-Bench hand-reveal handler start.');
  const handlerEnd=patched.indexOf(HANDLER_END,handlerStart);
  if(handlerEnd<0)throw new Error('Could not find on-Bench hand-reveal handler end.');
  const originalBlock=patched.slice(handlerStart,handlerEnd+HANDLER_END.length);
  patched=replaceExactlyOnce(patched,originalBlock,HANDLER_REPLACEMENT,'on-Bench hand-reveal handler');
  patched=replaceExactlyOnce(patched,ATTACK_KO_ANCHOR,ATTACK_KO_ANCHOR+'\n'+ATTACK_HANDLER.trimEnd(),'attack hand-reveal execution');
  return patched;
}
