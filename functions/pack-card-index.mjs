const PATCH_MARKER = '/* pack-card lookup index v1 */';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) {
    throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  }
  return source.replace(needle, replacement);
}

export function patchPackCardIndex(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;

  let patched = replaceExactlyOnce(
    html,
    "        const theme = CARDS.filter(c => (c.packIds || []).includes(packId));",
    "        const theme = deckBuilder.getCardsForPack(packId);",
    'pack-opening card lookup'
  );

  patched = replaceExactlyOnce(
    patched,
    '      claimPackReward(packId) {',
    `      ${PATCH_MARKER}
      getCardsForPack(packId) {
        if (!this._cardsByPackId) {
          const byPack = new Map();
          for (const card of CARDS) {
            for (const id of (card.packIds || [])) {
              let cards = byPack.get(id);
              if (!cards) {
                cards = [];
                byPack.set(id, cards);
              }
              cards.push(card);
            }
          }
          this._cardsByPackId = byPack;
        }
        return this._cardsByPackId.get(packId) || [];
      },

      claimPackReward(packId) {`,
    'deckBuilder pack-card index method'
  );

  patched = replaceExactlyOnce(
    patched,
    '        const targets = CARDS.filter(c => (c.packIds || []).includes(packId));',
    '        const targets = this.getCardsForPack(packId);',
    'pack completion reward lookup'
  );

  patched = replaceExactlyOnce(
    patched,
    '          const cards = CARDS.filter(c => (c.packIds || []).includes(pack.id));',
    '          const cards = this.getCardsForPack(pack.id);',
    'collection progress pack lookup'
  );

  return patched;
}

export { PATCH_MARKER };
