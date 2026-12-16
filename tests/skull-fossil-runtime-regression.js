'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');
const { patchSkullFossilRuntime } = require('../functions/skull-fossil-runtime.mjs');

const sourceHtml = fs.readFileSync('index.html', 'utf8');
const html = patchSkullFossilRuntime(sourceHtml);
assert.equal(patchSkullFossilRuntime(html), html, 'the Skull Fossil runtime patch must be idempotent');

const markerCount = html.split('/* Skull Fossil / Cranidos gameplay runtime patch v1 */').length - 1;
assert.equal(markerCount, 1, 'the runtime marker must be inserted exactly once');

const fossilCard = {
  id: 'catalog_a2_144',
  catalogKey: 'A2-144',
  sourceSet: 'A2',
  collectorNumber: '144',
  category: 'Trainer',
  jpName: 'ずがいの化石',
  name: 'ずがいの化石',
  jpDetail: {
    identityVerified: true,
    nameJa: 'ずがいの化石',
    cardEffectText: 'このカードは、HP40の無色タイプのたねポケモンとして、場に出すことができる。自分の番の中でなら、場に出ているこのカードをトラッシュしてよい。このカードはにげるができない。'
  }
};
const cardMap = { [fossilCard.id]: fossilCard };
const helperStart = html.indexOf('    function isSkullFossilCard(cardOrId) {');
const helperEnd = html.indexOf('    function getDeckCardIdentity(cardOrId) {', helperStart);
assert.ok(helperStart >= 0 && helperEnd > helperStart, 'Fossil helper functions must be injected before the card identity helpers');
const helperSource = html.slice(helperStart, helperEnd);
const helpers = new Function('CARD_MAP', helperSource + '\nreturn { isSkullFossilCard, isBasicPokemonOrSkullFossil, configureSkullFossilCard, canUnlockSkullFossil };')(cardMap);

assert.equal(helpers.isSkullFossilCard(fossilCard), true, 'A2-144 must be recognized as the Skull Fossil card');
assert.equal(helpers.isSkullFossilCard('catalog_a2_144'), true, 'the Skull Fossil card ID must be recognized');
assert.equal(helpers.isSkullFossilCard({ catalogKey: 'A2-145', category: 'Trainer', sourceSet: 'A2', collectorNumber: '145' }), false,
  'other Fossils must not be treated as A2-144 Skull Fossil');
assert.equal(helpers.isBasicPokemonOrSkullFossil(fossilCard), true, 'Skull Fossil may be placed as a Basic Pokémon');
assert.equal(helpers.isBasicPokemonOrSkullFossil({ category: 'Pokemon', stage: 'Basic' }), true,
  'ordinary Basic Pokémon placement must remain unchanged');
assert.equal(helpers.isBasicPokemonOrSkullFossil({ category: 'Pokemon', stage: 'Stage1' }), false);

assert.equal(helpers.configureSkullFossilCard(fossilCard, { deckBuilderNr: 1000026 }), true);
assert.equal(fossilCard.category, 'Trainer', 'Skull Fossil remains a Trainer card in the collection');
assert.equal(fossilCard.subType, 'Fossil');
assert.equal(fossilCard.type, 'Colorless');
assert.equal(fossilCard.stage, 'Basic');
assert.equal(fossilCard.hp, 40);
assert.equal(fossilCard.weakness, 'None');
assert.equal(fossilCard.retreat, 0);
assert.equal(fossilCard.deckBuilderNr, 1000026);
assert.equal(fossilCard.collectionOnly, false, 'the implemented Skull Fossil must be usable in a battle deck');

const sourceText = 'Play this card as if it were a 40-HP Basic [ C ] Pokémon. At any time during your turn, you may discard this card from play. This card can\'t retreat.';
const remotePokemonStart = html.indexOf('      normalizeRemotePokemon(inst) {');
const remotePokemonEnd = html.indexOf('\n\n      normalizeRemoteBoard(board, includeCounts = false)', remotePokemonStart);
assert.ok(remotePokemonStart >= 0 && remotePokemonEnd > remotePokemonStart, 'the production P2P Pokémon validator must exist');
const normalizeRemotePokemon = new Function(
  'CARD_MAP', 'ENERGY_TYPES', 'isSkullFossilCard',
  'return ({' + html.slice(remotePokemonStart, remotePokemonEnd).replace(/,\s*$/, '') + '\\n}).normalizeRemotePokemon;'
)(
  { [fossilCard.id]: fossilCard, cranidos: { category: 'Pokemon', hp: 90 } },
  ['Grass','Fire','Water','Lightning','Psychic','Fighting','Darkness','Metal','Colorless','Dragon'],
  helpers.isSkullFossilCard
);
const normalizedFossil = normalizeRemotePokemon({
  cardId: fossilCard.id, hp: 40, maxHp: 40, energies: [], turnPlayed: 1, under: [],
  retreatBlockedUntilTurn: 100000
});
assert.ok(normalizedFossil, 'online board synchronization must accept a valid 40-HP Skull Fossil as a Pokémon');
assert.equal(normalizedFossil.maxHp, 40);
assert.equal(normalizeRemotePokemon({
  cardId: 'cranidos', hp: 90, maxHp: 90, energies: [], turnPlayed: 1, under: []
}).cardId, 'cranidos', 'normal Pokémon synchronization must remain unchanged');
assert.equal(normalizeRemotePokemon({
  cardId: 'not-a-card', hp: 40, maxHp: 40, energies: [], turnPlayed: 1, under: []
}), null, 'unknown card IDs must still be rejected');

assert.equal(helpers.canUnlockSkullFossil(fossilCard, 'Trainer', {
  name: 'Skull Fossil',
  hp: 40,
  deckBuilderNr: 1000026
}, sourceText), true, 'the supported source text and exact Japanese A2-144 identity must unlock the Fossil');

assert.ok(html.includes("if (record.key === 'A2-144'"), 'A2-144 must be configured at initial catalogue creation');
assert.ok(html.includes("const fossilPrint=isSkullFossilCard(card)||/fossil/i.test(String(g.name||''))"),
  'the supplemental loader must retain Fossil subtype instead of flattening Skull Fossil into a normal Item');
assert.ok(html.includes('const playableFossil=canUnlockSkullFossil(card,category,enDetail,text);'),
  'the exact Skull Fossil gameplay record must be validated during lazy data loading');
assert.ok(html.includes('if (hand.some(id => isBasicPokemonOrSkullFossil(id))) break;'),
  'the initial hand must be allowed to contain a playable Fossil as its starting Basic');
assert.ok(html.includes('retreatBlockedUntilTurn: fossil ? 100000 : 0'),
  'a Fossil instance must retain its cannot-retreat rule on both clients');
assert.ok(html.includes("if (isSkullFossilCard(c)) {\n          if (this.p.bench.length >= 3)"),
  'playing Skull Fossil from hand must place it on the Bench as a Pokémon');
assert.ok(html.includes('battle.discardFossil(\'player\''),
  'the Fossil field card must expose its own discard action');
assert.ok(html.includes('const cpuFossilIdx = o.hand.findIndex(id => isSkullFossilCard(id));'),
  'CPU turns must be able to play a Skull Fossil from hand');

const discardStart = html.indexOf('      discardFossil(side, z, i, benchIndex = null) {');
const discardEnd = html.indexOf('\n\n      inspectDiscard(side) {', discardStart);
assert.ok(discardStart >= 0 && discardEnd > discardStart, 'the Fossil discard method must be present');
const discardMethodSource = html.slice(discardStart, discardEnd);
const discardFossil = new Function(
  'isSkullFossilCard',
  'ui',
  'getCardDisplayName',
  'return ({' + discardMethodSource + '\n}).discardFossil;'
)(helpers.isSkullFossilCard, { toast() {}, openSelectModal() {} }, card => card.name);

{
  const pokemon = { cardId: 'cranidos', hp: 90, maxHp: 90, energies: [] };
  const fossilInst = { cardId: fossilCard.id, hp: 40, maxHp: 40, energies: [], retreatBlockedUntilTurn: 100000 };
  const state = {
    over: false, actionLocked: false, phase: 'play', currentSide: 'player', turn: 3,
    isOnlineP2P: false, p: { active: pokemon, bench: [fossilInst], discard: [] },
    log() {}, render() {}, syncToPeer() {}
  };
  assert.equal(discardFossil.call(state, 'player', 'bench', 0), true);
  assert.deepEqual(state.p.bench, []);
  assert.deepEqual(state.p.discard, [fossilCard.id]);
}

{
  const replacement = { cardId: 'cranidos', hp: 90, maxHp: 90, energies: [] };
  const fossilInst = { cardId: fossilCard.id, hp: 40, maxHp: 40, energies: [], retreatBlockedUntilTurn: 100000 };
  const state = {
    over: false, actionLocked: false, phase: 'play', currentSide: 'player', turn: 3,
    isOnlineP2P: false, p: { active: fossilInst, bench: [replacement], discard: [] },
    log() {}, render() {}, syncToPeer() {}
  };
  assert.equal(discardFossil.call(state, 'player', 'active', 0), true);
  assert.equal(state.p.active.cardId, 'cranidos', 'discarding an Active Fossil must promote the selected Bench Pokémon');
  assert.deepEqual(state.p.bench, []);
  assert.deepEqual(state.p.discard, [fossilCard.id]);
}

const cranidosStart = html.indexOf('"A2-088": {');
const cranidosEnd = html.indexOf('"A2-089": {', cranidosStart);
assert.ok(cranidosStart >= 0 && cranidosEnd > cranidosStart, 'the exact A2-088 Cranidos Japanese detail must exist');
const cranidosDetail = html.slice(cranidosStart, cranidosEnd);
assert.ok(cranidosDetail.includes('"nameJa": "ズガイドス"'));
assert.ok(cranidosDetail.includes('"hp": 90'));
assert.ok(cranidosDetail.includes('"typeJa": "闘"'));
assert.ok(cranidosDetail.includes('"stageJa": "1進化"'));

assert.ok(html.includes("if (this.phase === 'setup') return isBasicPokemonOrSkullFossil(c)"),
  'Fossils must also be selectable during initial setup');
assert.ok(html.includes("isSkullFossilCard(c) ? 'ベンチに出す'"),
  'the hand detail action must describe Fossil placement, not ordinary Trainer use');
assert.ok(html.includes("evolvesFrom:String(g.evolves_from||'')"),
  'Cranidos evolution lineage from Skull Fossil must be retained from the gameplay dataset');

console.log('Skull Fossil placement, HP, retreat lock, discard, and Cranidos data regressions passed.');
