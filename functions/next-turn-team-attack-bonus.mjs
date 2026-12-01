const MARKER = "/* next-turn team attack bonus runtime patch v1 */";

function replaceManyExactlyOnce(source, operations, label) {
  const counts = new Map(operations.map(operation => [operation.needle, 0]));
  const escape = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(operations.map(operation => escape(operation.needle)).join('|'), 'g');
  const result = source.replace(pattern, match => {
    const operation = operations.find(item => item.needle === match);
    if (!operation) return match;
    counts.set(match, counts.get(match) + 1);
    return operation.replacement;
  });
  for (const operation of operations) {
    const count = counts.get(operation.needle);
    if (count !== 1) {
      throw new Error('Expected one ' + operation.label + ' anchor; found ' + count + '.');
    }
  }
  return result;
}
export function patchNextTurnTeamAttackBonus(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;
  const parserAnchor = "if((m=t.match(/^During your next turn, this (?:Pokémon|Pokemon)'s (.+?) attack does \\+?(\\d+) damage$/i)))return {nextTurnAttackDamageBonus:Number(m[2]),nextTurnAttackName:m[1].trim()};";
  const damageAnchor = "        dmg+=teamAttackBonus;\n";
  const resolveAnchor = "        if(ge.nextTurnAttackDamageBonus>0&&ge.nextTurnAttackName&&(s.active===attackingInst||s.bench.includes(attackingInst))){";
  const initAnchor = "          lastKOByOpponentAttack: {turn:-1,types:[]}, sweetsRelayUsedTurn: -1, sweetsRelayUses: 0,";
  const localSnapshotAnchor = "          sweetsRelayUses: Number(this.p.sweetsRelayUses||0),";
  const shadowSnapshotAnchor = "          sweetsRelayUses: Number(this.o.sweetsRelayUses||0),";
  const normalizeAnchor = "        const sweetsRelayUses=Number(board.sweetsRelayUses||0);\n";
  const senderAnchor = "        this.o.sweetsRelayUses = clean.sweetsRelayUses;\n";
  const receiverAnchor = "        this.p.sweetsRelayUses = clean.sweetsRelayUses;\n";

  let patched = replaceManyExactlyOnce(html, [
    {
      needle: parserAnchor,
      replacement: parserAnchor + "\n        if((m=t.match(/^During your next turn, attacks used by your Pokémon do \\+?(\\d+) damage to your opponent's Active Pokémon$/i)))return {nextTurnTeamAttackDamageBonus:Number(m[1])};",
      label: "generic next-turn team attack bonus parser"
    },
    {
      needle: damageAnchor,
      replacement: MARKER + "\n" + damageAnchor +
        "        if(defInst===opp.active&&Number(s.nextTurnTeamAttackDamageBonusUntilTurn||0)>=Number(this.turn)&&Number(s.nextTurnTeamAttackDamageBonus||0)>0)dmg+=Number(s.nextTurnTeamAttackDamageBonus);\n",
      label: "Active-only next-turn team damage calculation and runtime marker"
    },
    {
      needle: resolveAnchor,
      replacement: "        if(ge.nextTurnTeamAttackDamageBonus>0){\n" +
        "          s.nextTurnTeamAttackDamageBonus=Number(ge.nextTurnTeamAttackDamageBonus);\n" +
        "          s.nextTurnTeamAttackDamageBonusUntilTurn=this.turn+2;\n" +
        "          this.log('次の自分の番、自分のポケモン全員のワザのダメージが+'+s.nextTurnTeamAttackDamageBonus+'！');\n" +
        "        }\n" + resolveAnchor,
      label: "team attack bonus effect resolution"
    },
    {
      needle: initAnchor,
      replacement: initAnchor + "\n" +
        "          nextTurnTeamAttackDamageBonus: 0,\n" +
        "          nextTurnTeamAttackDamageBonusUntilTurn: 0,",
      label: "side initialization fields"
    },
    {
      needle: localSnapshotAnchor,
      replacement: localSnapshotAnchor + "\n" +
        "          nextTurnTeamAttackDamageBonus: Number(this.p.nextTurnTeamAttackDamageBonus||0),\n" +
        "          nextTurnTeamAttackDamageBonusUntilTurn: Number(this.p.nextTurnTeamAttackDamageBonusUntilTurn||0),",
      label: "local online board snapshot"
    },
    {
      needle: shadowSnapshotAnchor,
      replacement: shadowSnapshotAnchor + "\n" +
        "          nextTurnTeamAttackDamageBonus: Number(this.o.nextTurnTeamAttackDamageBonus||0),\n" +
        "          nextTurnTeamAttackDamageBonusUntilTurn: Number(this.o.nextTurnTeamAttackDamageBonusUntilTurn||0),",
      label: "remote shadow board snapshot"
    },
    {
      needle: normalizeAnchor,
      replacement: normalizeAnchor +
        "        const nextTurnTeamAttackDamageBonus=Number(board.nextTurnTeamAttackDamageBonus||0);\n" +
        "        const nextTurnTeamAttackDamageBonusUntilTurn=Number(board.nextTurnTeamAttackDamageBonusUntilTurn||0);\n" +
        "        if(!Number.isInteger(nextTurnTeamAttackDamageBonus)||nextTurnTeamAttackDamageBonus<0||nextTurnTeamAttackDamageBonus>200||!Number.isInteger(nextTurnTeamAttackDamageBonusUntilTurn)||nextTurnTeamAttackDamageBonusUntilTurn<0||nextTurnTeamAttackDamageBonusUntilTurn>100000)return null;\n",
      label: "remote board effect validation"
    },
    {
      needle: senderAnchor,
      replacement: senderAnchor +
        "        this.o.nextTurnTeamAttackDamageBonus = clean.nextTurnTeamAttackDamageBonus;\n" +
        "        this.o.nextTurnTeamAttackDamageBonusUntilTurn = clean.nextTurnTeamAttackDamageBonusUntilTurn;\n",
      label: "remote sender board state application"
    },
    {
      needle: receiverAnchor,
      replacement: receiverAnchor +
        "        this.p.nextTurnTeamAttackDamageBonus = clean.nextTurnTeamAttackDamageBonus;\n" +
        "        this.p.nextTurnTeamAttackDamageBonusUntilTurn = clean.nextTurnTeamAttackDamageBonusUntilTurn;\n",
      label: "remote receiver board state application"
    }
  ], "next-turn team attack bonus");

  const cleanPattern = /(          lastKOByOpponentAttack:\{turn:koTurn,types:\[\.\.\.new Set\(koTypes\)\]\}, sweetsRelayUsedTurn, sweetsRelayUses(?:, fireAttackDamageBonus)?)(\s*};)/g;
  const cleanMatches = patched.match(cleanPattern) || [];
  if (cleanMatches.length !== 1) throw new Error("Expected one normalized remote board effect fields anchor; found " + cleanMatches.length + ".");
  patched = patched.replace(cleanPattern, "$1, nextTurnTeamAttackDamageBonus,nextTurnTeamAttackDamageBonusUntilTurn$2");
  return patched;
}
