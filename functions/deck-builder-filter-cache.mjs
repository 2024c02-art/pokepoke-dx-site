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

  patched = replaceExactlyOnce(
    patched,
    '      saveCurrent() {\n        if (!this.data) return;',
    '      saveCurrent() {\n        if (!this.data) return;\n        this.collectionRevision = (this.collectionRevision || 0) + 1;',
    'account collection revision'
  );

  const renderAnchor = '      render() {\n        const collectionPanel = document.getElementById(\'collection-progress-panel\');';
  const filterMethod = `      // ${PATCH_MARKER}
      getFilteredCards(q) {
        const query = String(q || '').trim().toLowerCase();
        const catalogueRevision = Number(CARD_DATA_SUPPLEMENT.catalogRevision) || 0;
        const collectionRevision = Number(accountMgr.collectionRevision) || 0;
        const key = [this.viewMode, this.filter, query, catalogueRevision, collectionRevision].join('\\u0000');
        if (this._filteredCardsCacheKey === key && Array.isArray(this._filteredCardsCache)) {
          return this._filteredCardsCache;
        }
        const filtered = CARDS.filter(card => {
          const setCode = String(card.setCode || card.sourceSet || '').toLowerCase();
          const owned = Number(accountMgr.data?.collection?.[card.id] || 0) > 0;
          const gameplayPending = !!setCode && !CARD_DATA_SUPPLEMENT.gameplayLoaded.has(setCode);
          const availableInBuild = !card.collectionOnly || (owned && gameplayPending);
          return (this.viewMode === 'dex' || availableInBuild) &&
            (this.filter === 'ALL' || card.category === this.filter) &&
            (!query || (getCardDisplayName(card) + ' ' + (card.jpName || '')).toLowerCase().includes(query));
        });
        this._filteredCardsCacheKey = key;
        this._filteredCardsCache = filtered;
        return filtered;
      },

${renderAnchor}`;
  patched = replaceExactlyOnce(patched, renderAnchor, filterMethod, 'deck builder filtered-card cache method');

  const previousFilter = "        const filtered = CARDS.filter(c => { const setCode=String(c.setCode||c.sourceSet||'').toLowerCase(); const owned=Number(accountMgr.data?.collection?.[c.id]||0)>0; const gameplayPending=!!setCode&&!CARD_DATA_SUPPLEMENT.gameplayLoaded.has(setCode); const availableInBuild=!c.collectionOnly||(owned&&gameplayPending); return (this.viewMode === 'dex' || availableInBuild) && (this.filter === 'ALL' || c.category === this.filter) && (!q || \`\${getCardDisplayName(c)} \${c.jpName||''}\`.toLowerCase().includes(q)); });";
  patched = replaceExactlyOnce(
    patched,
    previousFilter,
    '        const filtered = this.getFilteredCards(q);',
    'deck builder filtered-card lookup'
  );

  return patched;
}

export { PATCH_MARKER };
