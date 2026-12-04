const PATCH_MARKER = "/* Rare Candy cross-set preload patch v1 */";
const HELPER_ANCHOR = "    function normalizeEnergyTypes(types) {";
const OLD_BLOCK = `            const cardsOnField = [s.active, ...s.bench].filter(Boolean)
              .map(inst => CARD_MAP[inst.cardId]).filter(Boolean);
            const stage2InHand = s.hand.map(cardId => CARD_MAP[cardId])
              .filter(card => card?.category === 'Pokemon' && card.stage === 'Stage2');
            const setCodes = [...new Set([...cardsOnField, ...stage2InHand]
              .map(card => String(card.setCode || card.sourceSet || '').toLowerCase())
              .filter(code => code && CARD_DATA_SUPPLEMENT.sourceCodes.includes(code) &&
                !CARD_DATA_SUPPLEMENT.gameplayLoaded.has(code)))];`;
const NEW_BLOCK = `            const setCodes = getRareCandyPreloadSetCodes(s, CARD_MAP, CARD_DATA_SUPPLEMENT);`;

const OLD_RARE_CANDY_FUNCTION = `    function isRareCandyCard(cardOrId) {
      const card = typeof cardOrId === 'string' ? CARD_MAP[cardOrId] : cardOrId;
      if (!card) return false;
      if (card.id === 't_rare_candy') return true;
      const knownNames = new Set(['ふしぎなアメ', 'ふしぎなあめ', '不思議なアメ', 'rare candy'].map(normalizeEvolutionToken));
      return [card.name, card.jpName, card.sourceNameEN, card.enDetail?.name]
        .map(normalizeEvolutionToken).some(name => knownNames.has(name));
    }`;
const NEW_RARE_CANDY_FUNCTION = `    function isRareCandyCard(cardOrId) {
      const card = typeof cardOrId === 'string' ? CARD_MAP[cardOrId] : cardOrId;
      if (!card) return false;
      if (card.id === 't_rare_candy' || card.playableEffectCardId === 't_rare_candy') return true;

      // Rare Candy has multiple print IDs. Some catalogue placeholders expose the Japanese
      // name only through jpDetail until their gameplay shard has been loaded.
      const knownPrints = new Set(['A3-144', 'A4B-314', 'A4B-315', 'A4B-379']);
      const printKeys = [card.catalogKey, card.jpDetail?.id, card.id]
        .map(value => String(value || '').replace(/_/g, '-').toUpperCase());
      if (printKeys.some(value => [...knownPrints].some(key => value === key || value.endsWith('-' + key)))) {
        return true;
      }

      const knownNames = new Set(['ふしぎなアメ', 'ふしぎなあめ', '不思議なアメ', 'rare candy'].map(normalizeEvolutionToken));
      return [card.name, card.jpName, card.nameJa, card.sourceNameEN, card.enDetail?.name, card.jpDetail?.nameJa]
        .map(normalizeEvolutionToken).some(name => knownNames.has(name));
    }`;

const HELPER = `    ${PATCH_MARKER}
    function getRareCandyPreloadSetCodes(board, cardMap, supplement) {
      if (!board || !cardMap || !supplement) return [];
      const cardsOnField = [board.active, ...(Array.isArray(board.bench) ? board.bench : [])]
        .filter(Boolean)
        .map(inst => cardMap[inst.cardId])
        .filter(Boolean);
      // A hand card can still be a catalogue placeholder before its gameplay shard is loaded.
      // Do not require category or Stage 2 metadata until after loading its source set.
      const cardsInHand = (Array.isArray(board.hand) ? board.hand : [])
        .map(id => cardMap[id])
        .filter(card => card && card.category !== 'Trainer');
      const allowedCodes = Array.isArray(supplement.sourceCodes) ? supplement.sourceCodes : [];
      const loadedCodes = supplement.gameplayLoaded || new Set();
      return [...new Set([...cardsOnField, ...cardsInHand]
        .map(card => String(
          card.setCode || card.sourceSet || String(card.catalogKey || '').split('-')[0] || ''
        ).toLowerCase())
        .filter(code => code && allowedCodes.includes(code) && !loadedCodes.has(code)))];
    }

`;

export function patchRareCandyCrossSetPreload(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;

  const rareCandyAt = html.indexOf(OLD_RARE_CANDY_FUNCTION);
  if (rareCandyAt < 0 || html.indexOf(OLD_RARE_CANDY_FUNCTION, rareCandyAt + OLD_RARE_CANDY_FUNCTION.length) >= 0) {
    throw new Error("Expected exactly one Rare Candy card-identity helper.");
  }
  let source = html.slice(0, rareCandyAt) + NEW_RARE_CANDY_FUNCTION +
    html.slice(rareCandyAt + OLD_RARE_CANDY_FUNCTION.length);

  const helperAt = source.indexOf(HELPER_ANCHOR);
  if (helperAt < 0 || source.indexOf(HELPER_ANCHOR, helperAt + HELPER_ANCHOR.length) >= 0) {
    throw new Error("Expected exactly one evolution-helper insertion point.");
  }
  const blockAt = source.indexOf(OLD_BLOCK);
  if (blockAt < 0 || source.indexOf(OLD_BLOCK, blockAt + OLD_BLOCK.length) >= 0) {
    throw new Error("Expected exactly one Rare Candy preload block.");
  }

  const withHelper = source.slice(0, helperAt) + HELPER + source.slice(helperAt);
  const patchedAt = withHelper.indexOf(OLD_BLOCK);
  if (patchedAt < 0) throw new Error("Rare Candy preload block changed during patching.");
  return withHelper.slice(0, patchedAt) + NEW_BLOCK + withHelper.slice(patchedAt + OLD_BLOCK.length);
}
