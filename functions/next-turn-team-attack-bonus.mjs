const MARKER = "/* next-turn team attack bonus runtime patch v1 */";

function replaceExactlyOnce(source, anchor, replacement, label) {
  const count = source.split(anchor).length - 1;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(anchor, replacement);
}

export function patchNextTurnTeamAttackBonus(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  let patched = html;

  const parserAnchor = "if((m=t.match(/^During your next turn, this (?:Pokémon|Pokemon)'s (.+?) attack does \\+?(\\d+) damage$/i)))return {nextTurnAttackDamageBonus:Number(m[2]),nextTurnAttackName:m[1].trim()};";
  patched = replaceExactlyOnce(
    patched,
    parserAnchor,
    parserAnchor + "\n        if((m=t.match(/^During your next turn, attacks used by your Pokémon do \\+?(\\d+) damage to your opponent's Active Pokémon$/i)))return {nextTurnTeamAttackDamageBonus:Number(m[1])};",
    "generic next-turn team attack bonus parser"
  );

  const damageAnchor = "        dmg+=teamAttackBonus;\n";
  patched = replaceExactlyOnce(
    patched,
    damageAnchor,
    damageAnchor +
      "        if(defInst===opp.active&&Number(s.nextTurnTeamAttackDamageBonusUntilTurn||0)>=Number(this.turn)&&Number(s.nextTurnTeamAttackDamageBonus||0)>0)dmg+=Number(s.nextTurnTeamAttackDamageBonus);\n",
    "Active-only next-turn team damage calculation"
  );

  const resolveAnchor = "        if(ge.nextTurnAttackDamageBonus>0&&ge.nextTurnAttackName&&(s.active===attackingInst||s.bench.includes(attackingInst))){";
  patched = replaceExactlyOnce(
    patched,
    resolveAnchor,
    "        if(ge.nextTurnTeamAttackDamageBonus>0){\n" +
      "          s.nextTurnTeamAttackDamageBonus=Number(ge.nextTurnTeamAttackDamageBonus);\n" +
      "          s.nextTurnTeamAttackDamageBonusUntilTurn=this.turn+2;\n" +
      "          this.log('次の自分の番、自分のポケモン全員のワザのダメージが+'+s.nextTurnTeamAttackDamageBonus+'！');\n" +
      "        }\n" + resolveAnchor,
    "team attack bonus effect resolution"
  );

  const initAnchor = "          lastKOByOpponentAttack: {turn:-1,types:[]}, sweetsRelayUsedTurn: -1, sweetsRelayUses: 0,\n          retreated: false, retreatDiscount: 0, dmgBonus: 0";
  patched = replaceExactlyOnce(
    patched,
    initAnchor,
    "          lastKOByOpponentAttack: {turn:-1,types:[]}, sweetsRelayUsedTurn: -1, sweetsRelayUses: 0,\n" +\n      "          nextTurnTeamAttackDamageBonus: 0,\n" +\n      "          nextTurnTeamAttackDamageBonusUntilTurn: 0,\n" +\n      "          retreated: false, retreatDiscount: 0, dmgBonus: 0",
    "side initialization fields"
  );

  const localSnapshotAnchor = "          sweetsRelayUses: Number(this.p.sweetsRelayUses||0),\n          discard:";
  patched = replaceExactlyOnce(
    patched,
    localSnapshotAnchor,
    "          sweetsRelayUses: Number(this.p.sweetsRelayUses||0),\n" +
      "          nextTurnTeamAttackDamageBonus: Number(this.p.nextTurnTeamAttackDamageBonus||0),\n" +
      "          nextTurnTeamAttackDamageBonusUntilTurn: Number(this.p.nextTurnTeamAttackDamageBonusUntilTurn||0),\n" +
      "          discard:",
    "local online board snapshot"
  );

  const shadowSnapshotAnchor = "          sweetsRelayUses: Number(this.o.sweetsRelayUses||0),\n          discard:";
  patched = replaceExactlyOnce(
    patched,
    shadowSnapshotAnchor,
    "          sweetsRelayUses: Number(this.o.sweetsRelayUses||0),\n" +
      "          nextTurnTeamAttackDamageBonus: Number(this.o.nextTurnTeamAttackDamageBonus||0),\n" +
      "          nextTurnTeamAttackDamageBonusUntilTurn: Number(this.o.nextTurnTeamAttackDamageBonusUntilTurn||0),\n" +
      "          discard:",
    "remote shadow board snapshot"
  );

  const normalizeAnchor = "        const sweetsRelayUses=Number(board.sweetsRelayUses||0);\n";
  patched = replaceExactlyOnce(
    patched,
    normalizeAnchor,
    normalizeAnchor +
      "        const nextTurnTeamAttackDamageBonus=Number(board.nextTurnTeamAttackDamageBonus||0);\n" +
      "        const nextTurnTeamAttackDamageBonusUntilTurn=Number(board.nextTurnTeamAttackDamageBonusUntilTurn||0);\n" +
      "        if(!Number.isInteger(nextTurnTeamAttackDamageBonus)||nextTurnTeamAttackDamageBonus<0||nextTurnTeamAttackDamageBonus>200||!Number.isInteger(nextTurnTeamAttackDamageBonusUntilTurn)||nextTurnTeamAttackDamageBonusUntilTurn<0||nextTurnTeamAttackDamageBonusUntilTurn>100000)return null;\n",
    "remote board effect validation"
  );

  const cleanAnchor = "          lastKOByOpponentAttack:{turn:koTurn,types:[...new Set(koTypes)]}, sweetsRelayUsedTurn, sweetsRelayUses };";
  patched = replaceExactlyOnce(
    patched,
    cleanAnchor,
    "          lastKOByOpponentAttack:{turn:koTurn,types:[...new Set(koTypes)]}, sweetsRelayUsedTurn, sweetsRelayUses,\n" +
      "          nextTurnTeamAttackDamageBonus,nextTurnTeamAttackDamageBonusUntilTurn };",
    "normalized remote board effect fields"
  );

  const senderAnchor = "        this.o.sweetsRelayUses = clean.sweetsRelayUses;\n";
  patched = replaceExactlyOnce(
    patched,
    senderAnchor,
    senderAnchor +
      "        this.o.nextTurnTeamAttackDamageBonus = clean.nextTurnTeamAttackDamageBonus;\n" +
      "        this.o.nextTurnTeamAttackDamageBonusUntilTurn = clean.nextTurnTeamAttackDamageBonusUntilTurn;\n",
    "remote sender board state application"
  );

  const receiverAnchor = "        this.p.sweetsRelayUses = clean.sweetsRelayUses;\n";
  patched = replaceExactlyOnce(
    patched,
    receiverAnchor,
    receiverAnchor +
      "        this.p.nextTurnTeamAttackDamageBonus = clean.nextTurnTeamAttackDamageBonus;\n" +
      "        this.p.nextTurnTeamAttackDamageBonusUntilTurn = clean.nextTurnTeamAttackDamageBonusUntilTurn;\n",
    "remote receiver board state application"
  );

  const testHook = "        dmg+=teamAttackBonus;";
  patched = replaceExactlyOnce(patched, testHook, MARKER + "\n" + testHook, "runtime patch marker");
  return patched;
}
