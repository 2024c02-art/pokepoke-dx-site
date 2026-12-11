'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { patchIlimaKaiIonoTrainers } = require('../functions/ilima-kai-iono-trainers.mjs');
const { patchA4TrainerEffectsBatch1 } = require('../functions/a4-trainer-effects-batch-1.mjs');

const source = fs.readFileSync('index.html', 'utf8');
const withExistingTrainerRuntime = patchIlimaKaiIonoTrainers(source);
const html = patchA4TrainerEffectsBatch1(withExistingTrainerRuntime);
assert.notEqual(html, withExistingTrainerRuntime, 'the A4 Trainer batch patch must apply');
assert.equal(patchA4TrainerEffectsBatch1(html), html, 'the A4 Trainer batch patch must be idempotent');
assert.match(html, /effectId==='t_elemental_switch'/, 'Elemental Switch must have its own target-selection path');
assert.match(html, /effectId==='t_kotone'/, 'Kotone must require a damaged Active and a Bench target');
assert.match(html, /effectId === 't_squirt_bottle'/, 'Squirt Bottle must have its own Energy-discard path');
assert.match(html, /steelApronProtection/, 'Steel Apron must prevent Special Conditions');
assert.match(html, /incomingOpponentAttack/, 'Steel Apron damage reduction must be restricted to opponent attacks');
assert.match(html, /attackDamageAfterDefenses\\(defInst,dmg,attC\\.type,attC\\.isEx,side\\)/, 'damage previews must pass the attacking side into Tool damage reduction');

const cards = {
  elementalSwitch: { id: 'elementalSwitch', name: 'エレメンタルつけかえ', category: 'Trainer', subType: 'Item', playableEffectCardId: 't_elemental_switch' },
  squirtBottle: { id: 'squirtBottle', name: 'ゼニガメじょうろ', category: 'Trainer', subType: 'Item', playableEffectCardId: 't_squirt_bottle' },
  steelApron: { id: 'steelApron', name: '鋼鉄のまえかけ', category: 'Trainer', subType: 'Tool', playableEffectCardId: 't_steel_apron' },
  kotone: { id: 'kotone', name: 'コトネ', category: 'Trainer', subType: 'Supporter', playableEffectCardId: 't_kotone' },
  steelix: { id: 'steelix', name: 'ハガネール', category: 'Pokemon', type: 'Metal', hp: 100 },
  waterPokemon: { id: 'waterPokemon', name: 'ゼニガメ', category: 'Pokemon', type: 'Water', hp: 60 },
  firePokemon: { id: 'firePokemon', name: 'ヒトカゲ', category: 'Pokemon', type: 'Fire', hp: 60 }
};
const getName = card => card?.name || 'カード';
const quietSound = { draw() {}, energy() {} };
const ui = { toast() {}, openSelectModal() {}, renderMiniCard() { return '<div></div>'; } };

function extractMethod(sourceText, startMarker, endMarker, name, bindings = {}) {
  const start = sourceText.indexOf(startMarker);
  const end = sourceText.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, name + ' method must exist');
  const method = sourceText.slice(start, end).trim();
  const args = ['CARD_MAP', 'getCardDisplayName', 'sound', 'ui', 'onlineLobby', 'isRareCandyCard', 'escapeHtml', 'TYPE_META'];
  const defaults = [cards, getName, quietSound, ui, { conn: { send() {} } }, () => false, value => String(value || ''), {}];
  const values = args.map((key, index) => Object.prototype.hasOwnProperty.call(bindings, key) ? bindings[key] : defaults[index]);
  return new Function(...args, 'return ({' + method + '}).' + name + ';')(...values);
}

const playPokemonTool = extractMethod(html, '      playPokemonTool(side,hIdx,z,i) {', '\n      async execTrainer(side, hIdx) {', 'playPokemonTool');
let clearedOnAttach = 0;
const metalTarget = { cardId: 'steelix', hp: 100, maxHp: 100, tool: null, energies: [], status: 'Asleep', statusEffects: ['Poisoned'] };
const metalBoard = { hand: ['steelApron'], discard: [], active: metalTarget, bench: [] };
const toolBattle = {
  p: metalBoard, o: {}, over: false, actionLocked: false, phase: 'play', currentSide: 'player', isOnlineP2P: false,
  clearSpecialConditions(inst) { clearedOnAttach++; inst.status = null; inst.statusEffects = []; },
  render() {}, log() {}, syncToPeer() {}
};
assert.equal(playPokemonTool.call(toolBattle, 'player', 0, 'active', 0), true, 'Steel Apron should attach to a Metal Pokémon');
assert.equal(metalTarget.tool, 'steelApron');
assert.equal(clearedOnAttach, 1, 'Steel Apron should remove existing Special Conditions on attachment');
assert.deepEqual(metalBoard.hand, []);
assert.deepEqual(metalBoard.discard, []);

const wrongTypeBoard = { hand: ['steelApron'], discard: [], active: { cardId: 'waterPokemon', hp: 60, maxHp: 60, tool: null }, bench: [] };
assert.equal(playPokemonTool.call({ ...toolBattle, p: wrongTypeBoard }, 'player', 0, 'active', 0), false,
  'Steel Apron must not attach to a non-Metal Pokémon');
assert.deepEqual(wrongTypeBoard.hand, ['steelApron'], 'an invalid Tool target must not consume the card');

const applySpecialCondition = extractMethod(html, '      applySpecialCondition(inst, condition) {', '\n      clearSpecialConditions(', 'applySpecialCondition');
const protectedPokemon = { cardId: 'steelix', tool: 'steelApron', energies: [], status: null, statusEffects: [] };
const statusBattle = { p: { active: protectedPokemon, bench: [] }, o: { active: null, bench: [] }, turn: 1, log() {} };
assert.equal(applySpecialCondition.call(statusBattle, protectedPokemon, 'Paralyzed'), false,
  'a Metal Pokémon with Steel Apron must be immune to new Special Conditions');
assert.equal(protectedPokemon.status, null);
protectedPokemon.tool = null;
assert.equal(applySpecialCondition.call(statusBattle, protectedPokemon, 'Paralyzed'), true,
  'the same Pokémon may receive a Special Condition after Steel Apron is removed');
assert.equal(protectedPokemon.status, 'Paralyzed');

const attackDamageAfterDefenses = extractMethod(
  html, '      attackDamageAfterDefenses(inst, amount, attackerType=null, attackerIsEx=false, attackingSide=null) {',
  '\n      preventFirstAttackDamage(', 'attackDamageAfterDefenses'
);
const steelDefender = { cardId: 'steelix', tool: 'steelApron', hp: 100, maxHp: 100, energies: [] };
const damageBattle = {
  p: { active: steelDefender, bench: [] }, o: { active: { cardId: 'firePokemon' }, bench: [] },
  turn: 1, isAttackProtected() { return false; }, hasPokemonNamed() { return false; }
};
assert.equal(attackDamageAfterDefenses.call(damageBattle, steelDefender, 30, 'Fire', false, 'opp'), 20,
  'Steel Apron must reduce an opponent Pokémon attack by exactly 10');
assert.equal(attackDamageAfterDefenses.call(damageBattle, steelDefender, 30, 'Fire', false, 'player'), 30,
  'Steel Apron must not reduce self-damage from its owner');

const resolveElementalSwitch = extractMethod(
  html, '      resolveElementalSwitch(side, benchIndex, energyType, handIndex) {',
  '\n      resolveKotone(', 'resolveElementalSwitch'
);
const energyBoard = {
  hand: ['elementalSwitch'], discard: [],
  active: { cardId: 'waterPokemon', energies: ['Colorless'] },
  bench: [{ cardId: 'firePokemon', energies: ['Fire', 'Water'] }]
};
const energyBattle = {
  p: energyBoard, o: {}, over: false, actionLocked: false, phase: 'play', currentSide: 'player', turn: 2,
  isOnlineP2P: false, render() {}, log() {}
};
assert.equal(resolveElementalSwitch.call(energyBattle, 'player', 0, 'Fire', 0), true,
  'Elemental Switch should move one qualifying Energy from the Bench to the Active Pokémon');
assert.deepEqual(energyBoard.active.energies, ['Colorless', 'Fire']);
assert.deepEqual(energyBoard.bench[0].energies, ['Water']);
assert.deepEqual(energyBoard.hand, []);
assert.deepEqual(energyBoard.discard, ['elementalSwitch']);
const invalidEnergyBoard = {
  hand: ['elementalSwitch'], discard: [],
  active: { cardId: 'waterPokemon', energies: [] },
  bench: [{ cardId: 'firePokemon', energies: ['Colorless'] }]
};
assert.equal(resolveElementalSwitch.call({ ...energyBattle, p: invalidEnergyBoard }, 'player', 0, 'Colorless', 0), false,
  'Elemental Switch must reject Colorless Energy');
assert.deepEqual(invalidEnergyBoard.hand, ['elementalSwitch'], 'an invalid Energy selection must not consume the Item');

const resolveKotone = extractMethod(
  html, '      resolveKotone(side, benchIndex, handIndex) {',
  '\n      resolveOpponentActiveSwitch(', 'resolveKotone'
);
const resolveSabrina = function (victimSide, benchIndex) {
  const victim = victimSide === 'player' ? this.p : this.o;
  const target = victim.bench[benchIndex];
  if (!target || !victim.active) return false;
  const old = victim.active;
  this.clearSpecialConditions(old);
  victim.active = target;
  victim.bench[benchIndex] = old;
  this.log('Kotone test switch');
  this.render();
  return true;
};
const kotoneBoard = {
  hand: ['kotone'], discard: [], supporterUsed: false,
  active: { cardId: 'waterPokemon', hp: 30, maxHp: 60, status: 'Asleep', statusEffects: [] },
  bench: [{ cardId: 'steelix', hp: 80, maxHp: 100, status: null, statusEffects: [] }]
};
const kotoneBattle = {
  p: kotoneBoard, o: {}, over: false, actionLocked: false, phase: 'play', currentSide: 'player', turn: 2, isOnlineP2P: false,
  canUseSupporter() { return true; },
  resolveSabrina,
  clearSpecialConditions(inst) { inst.status = null; inst.statusEffects = []; },
  log() {}, render() {}, syncToPeer() {}
};
assert.equal(resolveKotone.call(kotoneBattle, 'player', 0, 0), true,
  'Kotone should switch a damaged Active Pokémon with the selected Benched Pokémon');
assert.equal(kotoneBoard.active.cardId, 'steelix');
assert.equal(kotoneBoard.bench[0].cardId, 'waterPokemon');
assert.equal(kotoneBoard.bench[0].status, null, 'the outgoing Active Pokémon should lose its Special Conditions');
assert.equal(kotoneBoard.supporterUsed, true);
assert.deepEqual(kotoneBoard.hand, []);
assert.deepEqual(kotoneBoard.discard, ['kotone']);

const execTrainer = extractMethod(html, '      async execTrainer(side, hIdx) {', '\n      resolveIlima(', 'execTrainer');
const squirtBoard = { hand: ['squirtBottle'], discard: [], bench: [], active: null, supporterUsed: false, deck: [] };
const opposingActive = { cardId: 'firePokemon', energies: ['Fire', 'Water', 'Fire'] };
const trainerLogs = [];
const squirtBattle = {
  p: squirtBoard, o: { hand: [], discard: [], bench: [], active: opposingActive, deck: [] },
  over: false, actionLocked: false, phase: 'play', currentSide: 'player', turn: 2, isOnlineP2P: false,
  canUseSupporter() { return true; }, shuffle(cardsInDeck) { return cardsInDeck; }, drawCards() {},
  log(message) { trainerLogs.push(message); }, render() {}
};
(async () => {
  await execTrainer.call(squirtBattle, 'player', 0);
  assert.deepEqual(opposingActive.energies, ['Water', 'Fire'],
    'Squirt Bottle should discard exactly one Fire Energy and preserve other Energy');
  assert.deepEqual(squirtBoard.hand, []);
  assert.deepEqual(squirtBoard.discard, ['squirtBottle']);
  assert.ok(trainerLogs.some(message => message.includes('炎エネルギーを1個トラッシュ')),
    'Squirt Bottle should record its actual effect');
  console.log('A4 Trainer batch 1 regression checks passed.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
