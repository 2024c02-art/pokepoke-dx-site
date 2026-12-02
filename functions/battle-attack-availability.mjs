const MARKER = "/* battle attack availability lazy gameplay patch v1 */";

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

const BATTLE_METHODS = `      loadBattleDeckGameplay(cardIds, session = this.sessionId) {
        const promoAliases = { PA:'pa', PROMOA:'pa', PB:'pb', PROMOB:'pb', PC:'pc', PROMOC:'pc' };
        const codes = [...new Set((Array.isArray(cardIds) ? cardIds : []).map(id => {
          const card = CARD_MAP[id];
          const raw = String(card?.setCode || card?.sourceSet || String(card?.catalogKey || '').split('-')[0] || '')
            .toUpperCase().replace(/[^A-Z0-9]/g, '');
          return promoAliases[raw] || raw.toLowerCase();
        }).filter(code => code && CARD_DATA_SUPPLEMENT.sourceCodes.includes(code) &&
          !CARD_DATA_SUPPLEMENT.gameplayLoaded.has(code)))];
        if (!codes.length) return Promise.resolve(false);
        return Promise.all(codes.map(code => CARD_DATA_SUPPLEMENT.loadSet(code, false))).then(() => {
          if (session !== this.sessionId || this.over) return false;
          this.render();
          return true;
        }).catch(error => {
          if (session === this.sessionId && !this.over) {
            console.warn('[Pokepoke DX] battle deck gameplay preload failed:', error);
            ui.toast('対戦カードのワザデータを取得できませんでした。カードを開いて再試行してください');
          }
          return false;
        });
      },

      ensureBattleCardGameplayLoaded(side, z, i) {
        if (side !== 'player' || this.over || this.actionLocked ||
            this.phase !== 'play' || this.currentSide !== 'player') return false;
        const board = this.p;
        const inst = z === 'active' ? board?.active : z === 'bench' ? board?.bench?.[i] : null;
        const card = inst && CARD_MAP[inst.cardId];
        if (!card) return false;
        const promoAliases = { PA:'pa', PROMOA:'pa', PB:'pb', PROMOB:'pb', PC:'pc', PROMOC:'pc' };
        const raw = String(card.setCode || card.sourceSet ||
          String(card.catalogKey || '').split('-')[0] || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
        const code = promoAliases[raw] || raw.toLowerCase();
        if (!code || !CARD_DATA_SUPPLEMENT.sourceCodes.includes(code) ||
            CARD_DATA_SUPPLEMENT.gameplayLoaded.has(code)) return false;
        const pending = this.pendingBattleCardLoads.get(code);
        if (pending) return true;
        const session = this.sessionId;
        this.pendingBattleCardLoads.set(code, { session, inst });
        openCardModalWithoutLoad(card, '', null,
          '<div class="rounded-xl border border-sky-200 bg-sky-50 p-3 text-center text-xs font-bold text-sky-900">ワザ・エネルギー情報を読み込み中…</div>');
        CARD_DATA_SUPPLEMENT.loadSet(code, false).then(() => {
          const activeRequest = this.pendingBattleCardLoads.get(code);
          if (!activeRequest || activeRequest.session !== session || activeRequest.inst !== inst) return;
          this.pendingBattleCardLoads.delete(code);
          if (session !== this.sessionId || this.over) return;
          this.render();
          const stillSelected = z === 'active' ? this.p?.active === inst : this.p?.bench?.[i] === inst;
          if (stillSelected) this.inspectFieldPokemon(side, z, i);
        }).catch(error => {
          const activeRequest = this.pendingBattleCardLoads.get(code);
          if (!activeRequest || activeRequest.session !== session || activeRequest.inst !== inst) return;
          this.pendingBattleCardLoads.delete(code);
          if (session !== this.sessionId || this.over) return;
          console.warn('[Pokepoke DX] selected battle card gameplay lookup failed:', code, error);
          openCardModalWithoutLoad(CARD_MAP[inst.cardId] || card, '', null,
            '<div class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-center text-xs font-bold text-amber-900">ワザ情報を取得できませんでした。通信を確認して、もう一度カードを開いてください。</div>');
          ui.toast('ワザのデータ取得に失敗しました');
        });
        return true;
      },

`;

export function patchBattleAttackAvailability(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(MARKER)) return html;
  let patched = html;
  patched = replaceExactlyOnce(
    patched,
    "      pendingGustChoice: null, pendingRemoteChoice: null, remoteChoiceTimer: null,",
    "      pendingGustChoice: null, pendingRemoteChoice: null, remoteChoiceTimer: null,\\n      pendingBattleCardLoads: new Map(),",
    'battle gameplay loading state'
  );
  patched = replaceExactlyOnce(
    patched,
    "        this.sessionId++;\\n        this.localBoardRevision = 0;",
    "        this.sessionId++;\\n        this.pendingBattleCardLoads.clear();\\n        this.localBoardRevision = 0;",
    'battle session loading reset'
  );
  patched = replaceExactlyOnce(
    patched,
    "        this.isFirstTurnPlayer = (this.isOnlineP2P && cfg.isFirstPlayer === false) ? false : true;",
    "        this.isFirstTurnPlayer = (this.isOnlineP2P && cfg.isFirstPlayer === false) ? false : true;\\n        this.loadBattleDeckGameplay(pd.cards, this.sessionId);",
    'active deck gameplay preload'
  );
  patched = replaceExactlyOnce(
    patched,
    "\\n      startBattle(cfg) {",
    "\\n" + BATTLE_METHODS + "      startBattle(cfg) {",
    'battle gameplay loading methods'
  );
  patched = replaceExactlyOnce(
    patched,
    "        const s = side === 'player' ? this.p : this.o;\\n        const inst = z === 'active' ? s.active : s.bench[i];",
    "        if (this.ensureBattleCardGameplayLoaded(side, z, i)) return;\\n        const s = side === 'player' ? this.p : this.o;\\n        const inst = z === 'active' ? s.active : s.bench[i];",
    'card inspection gameplay loading gate'
  );
  return patched.replace("const battle = {", "const battle = {\\n      " + MARKER);
}
