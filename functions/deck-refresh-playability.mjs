const PATCH_MARKER = "deck refresh gameplay preload patch v1";

export function getDeckGameplaySourceCodes(cards, cardMap, sourceCodes, gameplayLoaded = new Set()) {
  const allowed = new Set((Array.isArray(sourceCodes) ? sourceCodes : [])
    .filter(code => typeof code === "string" && code.trim())
    .map(code => code.trim().toLowerCase()));
  const needed = new Set();

  for (const cardId of Array.isArray(cards) ? cards : []) {
    if (typeof cardId !== "string") continue;
    const card = cardMap && typeof cardMap === "object" ? cardMap[cardId] : null;
    // Already-playable built-in cards do not depend on supplemental set data.
    if (card && card.collectionOnly !== true) continue;

    const candidates = [card?.catalogKey, card?.setCode, card?.sourceSet];
    let code = "";
    for (const candidate of candidates) {
      const value = String(candidate || "").trim();
      const match = value.match(/^([a-z][a-z0-9]*)-\d{1,4}$/i) || value.match(/^([a-z][a-z0-9]*)$/i);
      if (match) {
        code = match[1].toLowerCase();
        if (allowed.has(code)) break;
        code = "";
      }
    }

    if (!code) {
      const catalogId = cardId.match(/^catalog_([a-z][a-z0-9]*)_\d{1,4}$/i);
      const printId = cardId.match(/^([a-z][a-z0-9]*)-\d{1,4}$/i);
      code = (catalogId?.[1] || printId?.[1] || "").toLowerCase();
    }

    if (code && allowed.has(code) && !gameplayLoaded?.has?.(code)) needed.add(code);
  }

  // Keep the canonical source-code order, making tests and loading deterministic.
  return (Array.isArray(sourceCodes) ? sourceCodes : [])
    .map(code => String(code || "").toLowerCase())
    .filter((code, index, all) => needed.has(code) && all.indexOf(code) === index);
}

export async function ensureDeckGameplayLoaded(cards, cardMap, supplement, onLoading = () => {}) {
  if (!supplement || typeof supplement.loadSet !== "function") {
    throw new TypeError("Supplemental card-data loader is unavailable.");
  }
  const codes = getDeckGameplaySourceCodes(
    cards,
    cardMap,
    supplement.sourceCodes,
    supplement.gameplayLoaded
  );
  if (codes.length) {
    if (typeof onLoading === "function") onLoading(codes);
    await Promise.all(codes.map(code => supplement.loadSet(code, false)));
  }
  return codes;
}

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error("Expected one " + label + " anchor; found " + count + ".");
  return source.replace(needle, replacement);
}

const ORIGINAL_GATE = [
  "      ensure20Deck() {",
  "        const deck = accountMgr.getActiveDeck();",
  "        if (!accountMgr.isValidDeck(deck?.cards, accountMgr.data?.collection)) {",
  "          ui.toast('使用中のデッキを確認してください（20枚・たねポケモン入り・所持枚数以内）。');",
  "          return false;",
  "        }",
  "        return true;",
  "      },"
].join("\n");

const UPDATED_GATE = [
  "      async ensure20Deck() {",
  "        const deck = accountMgr.getActiveDeck();",
  "        try {",
  "          await ensureDeckGameplayLoaded(deck.cards, CARD_MAP, CARD_DATA_SUPPLEMENT, codes => {",
  "            if (codes.length) ui.toast('対戦デッキのカードデータを読み込み中…');",
  "          });",
  "        } catch (error) {",
  "          console.warn('[Pokepoke DX] active deck gameplay preload failed:', error);",
  "          ui.toast('デッキの対戦データを読み込めませんでした。通信状態を確認して再度お試しください。');",
  "          return false;",
  "        }",
  "        // Re-read the same active slot after the lazy card data has upgraded its print records.",
  "        const readyDeck = accountMgr.getActiveDeck();",
  "        if (!accountMgr.isValidDeck(readyDeck?.cards, accountMgr.data?.collection)) {",
  "          ui.toast('使用中のデッキを確認してください（20枚・たねポケモン入り・所持枚数以内）。');",
  "          return false;",
  "        }",
  "        return true;",
  "      },"
].join("\n");

export function patchDeckRefreshPlayability(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes(PATCH_MARKER)) return html;

  let patched = replaceExactlyOnce(
    html,
    "    const onlineLobby = {",
    [
      "    /* " + PATCH_MARKER + " */",
      "    " + getDeckGameplaySourceCodes.toString().replace(/\n/g, "\n    "),
      "    " + ensureDeckGameplayLoaded.toString().replace(/\n/g, "\n    "),
      "    const onlineLobby = {"
    ].join("\n"),
    "deck gameplay preload helper insertion"
  );

  patched = replaceExactlyOnce(patched, ORIGINAL_GATE, UPDATED_GATE, "async active-deck validation");
  for (const method of ["startRankedMatch", "createFriendRoom", "joinFriendRoom", "launchCpu"]) {
    patched = replaceExactlyOnce(
      patched,
      "      " + method + "() {",
      "      async " + method + "() {",
      method + " async declaration"
    );
  }

  const syncGate = "if (!this.ensure20Deck()) return;";
  const syncGateCount = (patched.match(/if \(!this\.ensure20Deck\(\)\) return;/g) || []).length;
  if (syncGateCount !== 4) {
    throw new Error("Expected four battle entry points to await deck validation; found " + syncGateCount + ".");
  }
  patched = patched.replace(/if \(!this\.ensure20Deck\(\)\) return;/g, "if (!await this.ensure20Deck()) return;");

  const raidValidation = "  validateLocalDeck() { const deck = this.selectedDeck(); if (!deck) { ui.toast(\"選択したデッキを使用できません。20枚・たねポケモン・所持枚数を確認してください。\"); return null; } return deck; },";
  patched = replaceExactlyOnce(
    patched,
    raidValidation,
    raidValidation + "\\n" + "  async ensureLocalDeckReady() {\n    const index = Number(document.getElementById(\"raid-deck-select\")?.value ?? accountMgr.data?.activeDeckSlot ?? 0);\n    const savedDeck = accountMgr.data?.decks?.[index];\n    if (!savedDeck || !Array.isArray(savedDeck.cards)) { ui.toast(\"選択したデッキを確認してください。\"); return null; }\n    try { await ensureDeckGameplayLoaded(savedDeck.cards, CARD_MAP, CARD_DATA_SUPPLEMENT, codes => { if (codes.length) ui.toast(\"レイドデッキのカードデータを読み込み中…\"); }); }\n    catch (error) { console.warn(\"[Pokepoke DX] raid deck gameplay preload failed:\", error); ui.toast(\"レイドデッキの対戦データを読み込めませんでした。通信状態を確認してください。\"); return null; }\n    return this.validateLocalDeck();\n  },",
    "raid deck gameplay readiness helper"
  );
  const raidValidation = "  validateLocalDeck() { const deck = this.selectedDeck(); if (!deck) { ui.toast(\"選択したデッキを使用できません。20枚・たねポケモン・所持枚数を確認してください。\"); return null; } return deck; },";
  patched = replaceExactlyOnce(
    patched,
    raidValidation,
    raidValidation + "\\n" + "  async ensureLocalDeckReady() {\n    const index = Number(document.getElementById(\"raid-deck-select\")?.value ?? accountMgr.data?.activeDeckSlot ?? 0);\n    const savedDeck = accountMgr.data?.decks?.[index];\n    if (!savedDeck || !Array.isArray(savedDeck.cards)) { ui.toast(\"選択したデッキを確認してください。\"); return null; }\n    try { await ensureDeckGameplayLoaded(savedDeck.cards, CARD_MAP, CARD_DATA_SUPPLEMENT, codes => { if (codes.length) ui.toast(\"レイドデッキのカードデータを読み込み中…\"); }); }\n    catch (error) { console.warn(\"[Pokepoke DX] raid deck gameplay preload failed:\", error); ui.toast(\"レイドデッキの対戦データを読み込めませんでした。通信状態を確認してください。\"); return null; }\n    return this.validateLocalDeck();\n  },",
    "raid deck gameplay readiness helper"
  );
  patched = replaceExactlyOnce(patched, "  createSoloRoom() { if (!this.validateLocalDeck()) return; this.prepareRoom(\"solo\");", "  async createSoloRoom() { const deck = await this.ensureLocalDeckReady(); if (!deck) return; this.prepareRoom(\"solo\");", "async raid deck gate");
  patched = replaceExactlyOnce(patched, "  createRoom() { if (!this.validateLocalDeck()) return; if (typeof Peer === \"undefined\")", "  async createRoom() { const deck = await this.ensureLocalDeckReady(); if (!deck) return; if (typeof Peer === \"undefined\")", "async raid deck gate");
  patched = replaceExactlyOnce(patched, "  joinRoom() { if (!this.validateLocalDeck()) return; if (typeof Peer === \"undefined\")", "  async joinRoom() { const deck = await this.ensureLocalDeckReady(); if (!deck) return; if (typeof Peer === \"undefined\")", "async raid deck gate");
  patched = replaceExactlyOnce(patched, "  updateDeck() { const deck = this.validateLocalDeck(); if (!deck) return;", "  async updateDeck() { const deck = await this.ensureLocalDeckReady(); if (!deck) return;", "async raid deck gate");
  patched = replaceExactlyOnce(patched, "  startSoloBattle() {", "  async startSoloBattle() {", "async raid deck gate");
  patched = replaceExactlyOnce(patched, "    if (!self?.ready) { ui.toast(\"先に準備完了にしてください。\"); return; }\n    const deck = this.validateLocalDeck();", "    if (!self?.ready) { ui.toast(\"先に準備完了にしてください。\"); return; }\n    const deck = await this.ensureLocalDeckReady();", "async raid deck gate");
  patched = replaceExactlyOnce(patched, "  startHostBattle() {", "  async startHostBattle() {", "async raid deck gate");
  patched = replaceExactlyOnce(patched, "    const deck = matsumotoRaid.validateLocalDeck(); const bossCard = CARD_MAP[RAID_CARD_ID];", "    const deck = await matsumotoRaid.ensureLocalDeckReady(); const bossCard = CARD_MAP[RAID_CARD_ID];", "async raid deck gate");
  return patched;
}

export { PATCH_MARKER };
