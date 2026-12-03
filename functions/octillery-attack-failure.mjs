const MARKER = "/* Octillery persistent Active attack-failure patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

export function patchOctilleryAttackFailure(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(MARKER)) return html;

  let patched = html;

  patched = replaceExactlyOnce(
    patched,
    "        if(/^During your opponent's next turn, the Defending (?:Pokémon|Pokemon) can't retreat$/i.test(t)) return {defendingCannotRetreatNextTurn:true};",
    "        " + MARKER + "\n" +
      "        if(/^If the Defending (?:Pokémon|Pokemon) tries to use an attack, your opponent flips a coin\\. If tails, that attack doesn't happen\\. This effect lasts until the Defending (?:Pokémon|Pokemon) leaves the Active Spot, and it doesn't stack$/i.test(t)) return {defendingAttackFailureWhileActive:true};\n" +
      "        if(/^During your opponent's next turn, the Defending (?:Pokémon|Pokemon) can't retreat$/i.test(t)) return {defendingCannotRetreatNextTurn:true};",
    "Octillery attack-effect parser"
  );

  patched = replaceExactlyOnce(
    patched,
    "        if(Number(s.active.attackFailureOnTailsUntilTurn||0)>=this.turn){\n" +
      "          s.active.attackFailureOnTailsUntilTurn=0;\n" +
      "          const heads=Math.random()<0.5;",
    "        const attackFailureUntil=Number(s.active.attackFailureOnTailsUntilTurn||0);\n" +
      "        if(attackFailureUntil>=this.turn){\n" +
      "          // 100000 is the persistent-until-Active-leave sentinel used by Octillery.\n" +
      "          if(attackFailureUntil<100000)s.active.attackFailureOnTailsUntilTurn=0;\n" +
      "          const heads=Math.random()<0.5;",
    "persistent attack-failure coin resolution"
  );

  patched = replaceExactlyOnce(
    patched,
    "        if(!opponentActiveProtected&&ge.defendingAttackFailureOnTailsNextTurn){\n" +
      "          opp.active.attackFailureOnTailsUntilTurn=this.turn+1;\n" +
      "          this.log('相手のバトルポケモンは次の番、ワザを使うときにコイントス！');\n" +
      "        }",
    "        if(!opponentActiveProtected&&ge.defendingAttackFailureOnTailsNextTurn){\n" +
      "          opp.active.attackFailureOnTailsUntilTurn=this.turn+1;\n" +
      "          this.log('相手のバトルポケモンは次の番、ワザを使うときにコイントス！');\n" +
      "        }\n" +
      "        if(!opponentActiveProtected&&opp.active===defendingInst&&defendingInst.hp>0&&ge.defendingAttackFailureWhileActive){\n" +
      "          // Reusing the same sentinel makes the effect non-stacking and online-serializable.\n" +
      "          opp.active.attackFailureOnTailsUntilTurn=100000;\n" +
      "          this.log('相手のバトルポケモンは、バトル場を離れるまでワザを使うときにコイントス！');\n" +
      "        }",
    "Octillery effect application"
  );

  patched = replaceExactlyOnce(
    patched,
    "const old = this.p.active; this.clearSpecialConditions(old); this.p.active = this.p.bench.splice(bi, 1)[0];",
    "const old = this.p.active; this.clearSpecialConditions(old); old.attackFailureOnTailsUntilTurn=0; this.p.active = this.p.bench.splice(bi, 1)[0];",
    "Retreat clears Active-only attack-failure effect"
  );

  patched = replaceExactlyOnce(
    patched,
    "        const old = victim.active;\n" +
      "        this.clearSpecialConditions(old);\n" +
      "        victim.active = target;",
    "        const old = victim.active;\n" +
      "        this.clearSpecialConditions(old);\n" +
      "        old.attackFailureOnTailsUntilTurn=0;\n" +
      "        victim.active = target;",
    "forced Active switch clears Active-only attack-failure effect"
  );

  patched = replaceExactlyOnce(
    patched,
    "          const oldActive=board.active;\n" +
      "          this.clearSpecialConditions(oldActive);\n" +
      "          board.active=inst;",
    "          const oldActive=board.active;\n" +
      "          this.clearSpecialConditions(oldActive);\n" +
      "          oldActive.attackFailureOnTailsUntilTurn=0;\n" +
      "          board.active=inst;",
    "Ability self-switch clears Active-only attack-failure effect"
  );

  patched = replaceExactlyOnce(
    patched,
    "const old=opp.active;this.clearSpecialConditions(old);opp.active=chosen.inst;",
    "const old=opp.active;this.clearSpecialConditions(old);old.attackFailureOnTailsUntilTurn=0;opp.active=chosen.inst;",
    "Gust ability clears Active-only attack-failure effect"
  );

  patched = replaceExactlyOnce(
    patched,
    "const old=board.active;this.clearSpecialConditions(old);board.active=chosen.inst;",
    "const old=board.active;this.clearSpecialConditions(old);old.attackFailureOnTailsUntilTurn=0;board.active=chosen.inst;",
    "Own Active switch Ability clears Active-only attack-failure effect"
  );

  patched = replaceExactlyOnce(
    patched,
    "const old=board.active;this.clearSpecialConditions(old);board.active=inst;",
    "const old=board.active;this.clearSpecialConditions(old);old.attackFailureOnTailsUntilTurn=0;board.active=inst;",
    "Bench Ability switch clears Active-only attack-failure effect"
  );

  patched = replaceExactlyOnce(
    patched,
    "          const outgoing=s.active;\n" +
      "          this.clearSpecialConditions(outgoing);\n" +
      "          s.active=s.bench[choice.bench];",
    "          const outgoing=s.active;\n" +
      "          this.clearSpecialConditions(outgoing);\n" +
      "          outgoing.attackFailureOnTailsUntilTurn=0;\n" +
      "          s.active=s.bench[choice.bench];",
    "Attack self-switch clears Active-only attack-failure effect"
  );

  return patched;
}

export { MARKER };
