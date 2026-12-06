const PATCH_MARKER = '/* deck-builder filtered-card cache v1 */';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) {
    throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  }
  return source.replace(needle, replacement);
}

export function patchDeckBuilderFilterCache(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;

  let patched = replaceExactlyOnce(
    html,
    '      gameplayLoaded: new Set(), collectionLoaded: new Set(), pending: new Map(),',
    '      gameplayLoaded: new Set(), collectionLoaded: new Set(), pending: new Map(), catalogRevision: 0,',
    'supplemental catalogue revision'
  );

  patched = replaceExactlyOnce(
    patched,
    'if(gameplay) this.gameplayLoaded.add(code); if(collection) this.collectionLoaded.add(code);',
    'if(gameplay) this.gameplayLoaded.add(code); if(collection) this.collectionLoaded.add(code); if(gameplay||collection) this.catalogRevision++;',
    'supplemental catalogue revision update'
  );

  const renderAnchor = '      render() {\n        const collectionPanel = document.getElementById(\'collection-progress-panel\');';
  const filterMethod = `      // ${PATCH_MARKER}
      getFilteredCards(q) {
        const query = String(q || '').trim().toLowerCase();
        const revision = Number(CARD_DATA_SUPPLEMENT.catalogRevision) || 0;
        const key = [this.viewMode, this.filter, query, revision].join('\\u0000');
        if (this._filteredCardsCacheKey === key && Array.isArray(this._filteredCardsCache)) {
          return this._filteredCardsCache;
        }
        const filtered = CARDS.filter(card =>
          (this.viewMode === 'dex' || !card.collectionOnly) &&
          (this.filter === 'ALL' || card.category === this.filter) &&
          (!query || (getCardDisplayName(card) + ' ' + (card.jpName || '')).toLowerCase().includes(query))
        );
        this._filteredCardsCacheKey = key;
        this._filteredCardsCache = filtered;
        return filtered;
      },

${renderAnchor}`;
  patched = replaceExactlyOnce(patched, renderAnchor, filterMethod, 'deck builder filtered-card cache method');

  patched = replaceExactlyOnce(
    patched,
    "        const filtered = CARDS.filter(c => (this.viewMode === 'dex' || !c.collectionOnly) && (this.filter === 'ALL' || c.category === this.filter) && (!q || \`${getCardDisplayName(c)} ${c.jpName||''}\`.toLowerCase().includes(q)));",
    '        const filtered = this.getFilteredCards(q);',
    'deck builder filtered-card lookup'
  );

  return patched;
}

export { PATCH_MARKER };
