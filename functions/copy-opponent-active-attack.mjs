const MARKER = "/* Opponent Active attack-copy patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

export function patchCopyOpponentActiveAttack(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  let patched = html;

  const parserAnchor = "        return null;\n      },\n      parseGenericAbility(text) {";
  const parserRule =
    "        if(/^Choose 1 of your opponent's Active (?:Pokémon|Pokemon)'s attacks and use it as this attack$/i.test(t))return {copyOpponentActiveAttack:true};\n" +
    "        if(/^Flip a coin\\. If heads, choose 1 of your opponent's Active (?:Pokémon|Pokemon)'s attacks and use it as this attack$/i.test(t))return {copyOpponentActiveAttack:true,copyOpponentActiveAttackIfHeads:true};\n" +
    "        " + MARKER + "\n";
  patched = replaceExactlyOnce(patched, parserAnchor, parserRule + parserAnchor,
    "copy opponent Active attack effect parser");

  const attackFlagAnchor = "        const isGenomeHack = declaredAtk.fx === 'genome';";
  const attackFlagReplacement = attackFlagAnchor + "\n" +
    "        const copiesOpponentActiveAttack = isGenomeHack || declaredAtk.genericEffect?.copyOpponentActiveAttack === true;";
  patched = replaceExactlyOnce(patched, attackFlagAnchor, attackFlagReplacement,
    "shared attack-copy activation flag");

  const helper = [
    "      getCopyableOpponentActiveAttacks(inst) {",
    "        const card=inst&&CARD_MAP[inst.cardId];",
    "        return (card?.attacks||[]).map((copy,i)=>({copy,i})).filter(entry=>",
    "          entry.copy&&String(entry.copy.name||'').trim()&&entry.copy.fx!=='genome'&&",
    "          !entry.copy.genericEffect?.copyOpponentActiveAttack);",
    "      },",
    "      flipCopyAttackCoin(attackerCard) {",
    "        const heads=Math.random()<0.5;",
    "        this.log(`${getCardDisplayName(attackerCard)}のワザ効果：コイントスは${heads?'オモテ':'ウラ'}。`);",
    "        return heads;",
    "      },",
    ""
  ].join("\n");
  patched = replaceExactlyOnce(patched, "      resolveGenomeHack(side, atkIdx, copiedAttackIdx) {",
    helper + "      resolveGenomeHack(side, atkIdx, copiedAttackIdx) {",
    "shared copyable opponent attack list helper");

  patched = replaceExactlyOnce(patched,
    "if (isGenomeHack && copiedAttackIdx === null) {",
    "if (copiesOpponentActiveAttack && declaredAtk.genericEffect?.copyOpponentActiveAttackIfHeads === true && copiedAttackIdx === null && !this.flipCopyAttackCoin(attC)) copiedAttackIdx = -2;\n" +
    "if (copiesOpponentActiveAttack && copiedAttackIdx === null) {",
    "generic attack-copy selection entry");
  patched = replaceExactlyOnce(patched,
    "          const targetCard = CARD_MAP[opp.active.cardId];\n" +
    "          const copies = (targetCard.attacks || []).map((copy, i) => ({ copy, i })).filter(x => x.copy.fx !== 'genome');",
    "          const copies = this.getCopyableOpponentActiveAttacks(opp.active);",
    "exclude nested copy effects from the target list");
  patched = replaceExactlyOnce(patched,
    "            ui.openSelectModal('ゲノムハック：相手のワザを選択', html, true);",
    "            const prompt=getCardDisplayAttackName(attC,declaredAtk,atkIdx)+'：相手のワザを選択';\n" +
    "            ui.openSelectModal(isGenomeHack?'ゲノムハック：相手のワザを選択':prompt, html, true);",
    "show the correct copied-attack name for Zoroark");
  patched = replaceExactlyOnce(patched,
    "        if (copiesOpponentActiveAttack && copiedAttackIdx !== -2) {\n" +
    "          atk = (CARD_MAP[opp.active.cardId].attacks || [])[copiedAttackIdx];\n" +
    "          if (!atk || atk.fx === 'genome') return;",
    "        if (copiesOpponentActiveAttack) {\n" +
    "          atk = (CARD_MAP[opp.active.cardId].attacks || [])[copiedAttackIdx];\n" +
    "          if (!atk || atk.fx === 'genome' || atk.genericEffect?.copyOpponentActiveAttack) return;",
    "execute the chosen copied attack for both Genome Hacking and Foul Play");

  return patched;
}

export { MARKER };
