const PATCH_MARKER = '/* card point exchange price parity v1 */';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) {
    throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  }
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

export function patchCardPointExchangePricing(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;

  const helperAnchor = '    /* ==================== 4. カードデータベース ==================== */\\n    const CARDS = [';
  const helperSource = `    // One canonical price function is used by both the exchange label and the actual deduction.
    const CARD_POINT_EXCHANGE_COSTS = Object.freeze({
      C: 35, U: 70, R: 150, RR: 500, AR: 400,
      SR: 1250, SAR: 1250, IM: 1500, S: 1000, SSR: 1350, UR: 2500
    });
    function getCardPointExchangeCost(card) {
      if (!card || typeof card !== 'object') return 100;
      if (card.rarityEstimated) return 100;
      const rarity = String(card.catalogRarity || card.rarity || 'C').trim().toUpperCase();
      const cost = CARD_POINT_EXCHANGE_COSTS[rarity];
      return Number.isSafeInteger(cost) && cost > 0 ? cost : 100;
    }
    ${PATCH_MARKER}

${helperAnchor}`;
  let patched = replaceExactlyOnce(html, helperAnchor, helperSource, 'shared card point exchange pricing helper');

  const oldDisplayMap = '        const costMap = { C: 35, U: 70, R: 150, RR: 250, SR: 400, SAR: 600, UR: 800, AR: 100, S: 100, SSR: 100, IM: 100 };\\n\\n';
  patched = replaceExactlyOnce(patched, oldDisplayMap, '', 'legacy display price table');

  patched = replaceExactlyOnce(
    patched,
    '交換 ${c.rarityEstimated ? 100 : (costMap[c.rarity] || 100)}P',
    '交換 ${getCardPointExchangeCost(c)}P',
    'displayed exchange price'
  );

  const oldChargeFormula = "        const rarity=c.catalogRarity||c.rarity||'C';\\n" +
    "        const cost = c.rarityEstimated ? 100 : ({ C: 35, U: 70, R: 150, RR: 500, AR: 400, SR: 1250, SAR: 1250, IM: 1500, S: 1000, SSR: 1350, UR: 2500 }[rarity] || 100);";
  patched = replaceExactlyOnce(
    patched,
    oldChargeFormula,
    '        const cost = getCardPointExchangeCost(c);',
    'actual exchange deduction'
  );

  return patched;
}

export { PATCH_MARKER };
