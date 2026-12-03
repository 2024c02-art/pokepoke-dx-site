'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

(async () => {
  const { patchWeaknessPreview } = await import('../functions/weakness-preview.mjs');
  const { patchTeamRocketBonus } = await import('../functions/team-rocket-bonus.mjs');
  const { patchRandomActiveEvolution } = await import('../functions/random-active-evolution.mjs');
  const { patchTargetedAttackHeal } = await import('../functions/targeted-attack-heal.mjs');
  const { patchIgnoreActiveDefendingEffects } = await import('../functions/ignore-active-defending-effects.mjs');
  const { patchEnergyBlender } = await import('../functions/energy-blender.mjs');
  const { patchBattleAttackAvailability } = await import('../functions/battle-attack-availability.mjs');
  const { patchBattleAttackState } = await import('../functions/battle-attack-state.mjs');
  const source = fs.readFileSync('index.source.html', 'utf8');
  const beforeDefending = patchTargetedAttackHeal(
    patchRandomActiveEvolution(
      patchTeamRocketBonus(patchWeaknessPreview(source))
    )
  );
  const patched = patchBattleAttackState(
    patchBattleAttackAvailability(
      patchEnergyBlender(
        patchIgnoreActiveDefendingEffects(beforeDefending)
      )
    )
  );

  assert.notEqual(patched, source, 'attack state patch must apply');
  assert.equal(patchBattleAttackState(patched), patched, 'attack state patch must be idempotent');
  assert.match(patched, /battle attack state unification patch v2/);
  assert.match(patched, /this\.getAttackAvailability\(side, availabilityInst, availabilityAttack/);
  assert.match(patched, /this\.getAttackAvailability\('player', inst, a\)\.ok/,
    'the active attack indicator must use the shared availability rule');
  assert.match(patched, /const availability = this\.getAttackAvailability\('player', inst, a\)/,
    'attack buttons must use the shared availability rule');
  assert.match(patched, /refreshAfterLoad\(\)/,
    'the card modal must rebuild attack actions after asynchronous card data loading');
  assert.match(patched, /benchIndex = this\.p\?\.bench\?\.indexOf\(inst\)/,
    'the selected field Pokemon must be inspected again after loading');


  const attackStart = patched.indexOf('      attack(side, atkIdx, copiedAttackIdx = null, choice = null) {');
  const firstGeUse = patched.indexOf('if(ge.moveEnergyAnyAmount&&!choice?.energyBlenderResolved){', attackStart);
  const geDeclaration = patched.indexOf('const ge=atk.genericEffect||{};', attackStart);
  assert.ok(attackStart >= 0 && firstGeUse > attackStart && geDeclaration > attackStart,
    'the attack method must contain the Energy Blender generic-effect guard and declaration');
  assert.ok(geDeclaration < firstGeUse,
    'generic attack effects must be initialized before the Energy Blender branch reads them');
  const attackMethodEnd = patched.indexOf('      runCpuTurn() {', attackStart);
  const attackMethodSource = patched.slice(attackStart, attackMethodEnd > attackStart ? attackMethodEnd : undefined);
  const geDeclarations = attackMethodSource.match(/const ge=atk\.genericEffect\|\|\{\};/g) || [];
  assert.equal(geDeclarations.length, 1,
    'the attack method must declare its generic-effect object exactly once');

  const opponentProtectionUse = patched.indexOf('this.preventFirstAttackDamage(opp.active,dmg,opponentActiveProtected||!!ge.ignoreOpponentActiveEffects);', attackStart);
  const opponentProtectionDeclaration = patched.indexOf('const opponentActiveProtected=this.isAttackProtected(opp.active);', attackStart);
  assert.ok(opponentProtectionDeclaration > attackStart && opponentProtectionUse > attackStart,
    'the opponent Active protection flag must be declared and used in the attack method');
  assert.ok(opponentProtectionDeclaration < opponentProtectionUse,
    'the opponent Active protection flag must be initialized before first-hit damage calculation');
  assert.equal((attackMethodSource.match(/const opponentActiveProtected=this\.isAttackProtected\(opp\.active\);/g)||[]).length, 1,
    'opponent Active protection must be declared exactly once in the attack method');

  const methodStart = patched.indexOf('      getAttackAvailability(side, inst, attack, options = {}) {');
  const methodEnd = patched.indexOf('      loadBattleDeckGameplay(cardIds, session = this.sessionId) {', methodStart);
  assert.ok(methodStart >= 0 && methodEnd > methodStart, 'the shared availability method exists');
  const methodSource = patched.slice(methodStart, methodEnd);
  const cardMap = { attacker: { attacks: [{ name: 'Hit', cost: ['Fire'] }] } };
  const methods = new Function('CARD_MAP', 'return ({' + methodSource + '});')(cardMap);
  const attack = cardMap.attacker.attacks[0];
  const inst = { cardId: 'attacker', energies: ['Fire'], status: null, attackBlockedUntilTurn: 0 };
  const battle = Object.assign(methods, {
    over: false,
    actionLocked: false,
    phase: 'play',
    currentSide: 'player',
    pendingSelfKO: false,
    turn: 2,
    p: { active: inst },
    o: { active: { cardId: 'defender' } },
    isFirstTurnFor: () => false,
    canPay: (pokemon, cost) => cost.every(type => pokemon.energies.includes(type))
  });

  assert.deepEqual(battle.getAttackAvailability('player', inst, attack), { ok: true, reason: '' },
    'a legal attack with its required Energy must be available');

  battle.canPay = () => false;
  assert.equal(battle.getAttackAvailability('player', inst, attack).reason, 'エネルギーが足りません！',
    'insufficient Energy must produce a specific reason');

  battle.canPay = () => true;
  battle.isFirstTurnFor = side => side === 'player';
  assert.equal(battle.getAttackAvailability('player', inst, attack).reason, '先攻1ターン目はワザを使えません！',
    'the first-turn restriction must remain in force');

  battle.isFirstTurnFor = () => false;
  battle.currentSide = 'opp';
  assert.equal(battle.getAttackAvailability('player', inst, attack).reason, '相手の番です',
    'the player must not attack during the opponent turn');

  battle.currentSide = 'player';
  battle.actionLocked = true;
  assert.match(battle.getAttackAvailability('player', inst, attack).reason, /選択処理中/,
    'a pending selection must block attacks with a visible reason');

  battle.actionLocked = false;
  inst.status = 'Paralyzed';
  assert.equal(battle.getAttackAvailability('player', inst, attack).reason, 'マヒ状態のためワザを使えません',
    'Paralysis must still block attacks');

  inst.status = null;
  inst.attackBlockedUntilTurn = 2;
  assert.match(battle.getAttackAvailability('player', inst, attack).reason, /今の番ワザを使えません/,
    'temporary attack locks must remain in force');

  // CPU attacks use the same availability gate, but are legal only on the CPU turn.
  inst.status = null;
  inst.attackBlockedUntilTurn = 0;
  const cpuActive = { cardId: 'attacker', energies: ['Fire'], status: null, attackBlockedUntilTurn: 0 };
  battle.p = { active: { cardId: 'defender' } };
  battle.o = { active: cpuActive };
  battle.currentSide = 'opp';
  assert.deepEqual(battle.getAttackAvailability('opp', cpuActive, attack), { ok: true, reason: '' },
    'a legal CPU attack must remain available during the CPU turn');
  battle.currentSide = 'player';
  assert.equal(battle.getAttackAvailability('opp', cpuActive, attack).reason, '自分の番ではありません',
    'the CPU must not attack during the player turn');

  console.log('Battle shared attack-state regressions passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
