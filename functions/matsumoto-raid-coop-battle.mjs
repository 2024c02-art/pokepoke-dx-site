const PATCH_MARKER = 'Matsumoto Raid coop battle patch v1';
const RAID_CARD_ID = 'custom_matsumoto_hitotoshii';
const VALID_ACTION_TIMES = [0, 30, 60, 90, 120, 180];

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function calculateRaidBossHp(baseHp, playerCount) {
  const hp = Number(baseHp);
  if (!Number.isInteger(hp) || hp <= 0) throw new TypeError('Boss HP must be a positive integer.');
  if (![2, 3, 4].includes(Number(playerCount))) throw new RangeError('Co-op raids require 2 to 4 players.');
  const scaled = hp * Number(playerCount);
  if (!Number.isInteger(scaled)) throw new RangeError('The configured boss HP does not produce an integer.');
  return scaled;
}

export function createRaidCoopState(players, bossHp, actionTime = 60, openingRoll = Math.random()) {
  if (!Array.isArray(players) || players.length < 2 || players.length > 4) {
    throw new RangeError('A co-op raid requires 2 to 4 players.');
  }
  if (!Number.isInteger(Number(bossHp)) || Number(bossHp) <= 0) {
    throw new TypeError('A positive integer shared boss HP is required.');
  }
  if (!VALID_ACTION_TIMES.includes(Number(actionTime))) {
    throw new RangeError('Unsupported per-player action time.');
  }
  if (!Number.isFinite(Number(openingRoll)) || Number(openingRoll) < 0 || Number(openingRoll) >= 1) {
    throw new RangeError('Opening turn random value must be in [0, 1).');
  }
  const ordered = players
    .map((player, index) => ({
      id: String(player.id || ''),
      name: String(player.name || 'プレイヤー').slice(0, 24),
      joinedAt: Number(player.joinedAt) || index,
      alive: true,
      withdrawn: false,
      connected: player.connected !== false,
      fieldReady: false,
      activeName: '',
      activeHp: null,
      activeMaxHp: null,
      benchCount: 0
    }))
    .sort((a, b) => a.joinedAt - b.joinedAt);
  if (ordered.some(player => !player.id) || new Set(ordered.map(player => player.id)).size !== ordered.length) {
    throw new TypeError('Raid player IDs must be non-empty and unique.');
  }
  return {
    version: 1,
    phase: 'field-setup',
    firstTurnSide: Number(openingRoll) < 0.5 ? 'players' : 'boss',
    round: 1,
    bossHp: Number(bossHp),
    bossMaxHp: Number(bossHp),
    bossState: null,
    actionTime: Number(actionTime),
    players: ordered,
    order: ordered.map(player => player.id),
    turnIndex: -1,
    currentPlayerId: null,
    bossTargetId: null
  };
}

export function advanceRaidCoopTurn(state) {
  if (!state || state.phase !== 'player' || !Array.isArray(state.order) || !Array.isArray(state.players)) {
    throw new TypeError('The raid is not in a player-turn phase.');
  }
  const aliveIds = new Set(state.players.filter(player => player.alive).map(player => player.id));
  const currentIndex = state.order.indexOf(state.currentPlayerId);
  const order = state.order.filter(id => aliveIds.has(id));
  const nextId = currentIndex < 0 ? null : state.order.slice(currentIndex + 1).find(id => aliveIds.has(id));
  if (nextId) {
    return { ...state, order, turnIndex: order.indexOf(nextId), phase: 'player', currentPlayerId: nextId, bossTargetId: null };
  }
  return { ...state, order, turnIndex: order.length, phase: 'boss', currentPlayerId: null, bossTargetId: null };
}

export function advanceRaidCoopRound(state) {
  if (!state || state.phase !== 'boss' || !Array.isArray(state.players)) {
    throw new TypeError('The raid is not in a boss-turn phase.');
  }
  const aliveIds = new Set(state.players.filter(player => player.alive).map(player => player.id));
  const order = state.order.filter(id => aliveIds.has(id));
  return {
    ...state,
    round: Number(state.round) + 1,
    phase: 'order',
    order,
    turnIndex: -1,
    currentPlayerId: null,
    bossTargetId: null
  };
}

export function activateRaidLocalBattleState(battleState, raidState) {
  if (!battleState || !raidState || !['order', 'player', 'boss'].includes(raidState.phase)) {
    return false;
  }
  if (battleState.phase !== 'setup' || battleState.setupStarted === true) return false;
  battleState.localSetupReady = true;
  battleState.setupStarted = true;
  battleState.phase = 'play';
  battleState.currentSide = 'raid-wait';
  return true;
}


export function transferRaidHostState(state, oldHostId, reason = 'voluntary', randomValue = 0) {
  if (!state || !Array.isArray(state.players) || !Array.isArray(state.order)) throw new TypeError('A valid raid state is required for host transfer.');
  if (!['voluntary', 'disconnect'].includes(reason)) throw new RangeError('Host transfer reason must be voluntary or disconnect.');
  const next = JSON.parse(JSON.stringify(state));
  const outgoing = next.players.find(player => player.id === oldHostId);
  if (!outgoing) throw new RangeError('The outgoing host is not in the raid roster.');
  outgoing.alive = false;
  outgoing.withdrawn = reason === 'voluntary';
  outgoing.connected = false;
  outgoing.ready = false;
  outgoing.fieldReady = false;
  const living = next.players.filter(player => player.alive);
  if (!living.length) {
    next.phase = 'finished'; next.result = 'lose'; next.currentPlayerId = null;
    next.bossTargetId = null; next.order = []; next.turnIndex = -1;
    return next;
  }
  if (next.phase === 'player' && next.currentPlayerId === oldHostId) return advanceRaidCoopTurn(next);
  next.order = next.order.filter(id => id !== oldHostId && next.players.some(player => player.id === id && player.alive));
  if (next.phase === 'player') next.turnIndex = Math.max(0, next.order.indexOf(next.currentPlayerId));
  else if (next.phase === 'order') next.turnIndex = -1;
  else if (next.phase === 'boss') {
    next.turnIndex = next.order.length;
    if (next.bossTargetId === oldHostId) {
      const normalized = Math.max(0, Math.min(0.999999999, Number(randomValue) || 0));
      next.bossTargetId = living[Math.floor(normalized * living.length)].id;
    }
  } else if (next.phase === 'field-setup' && living.every(player => player.fieldReady)) {
    next.round = Math.max(1, Number(next.round) || 1);
    next.order = living.map(player => player.id);
    next.currentPlayerId = null;
    if (next.firstTurnSide === 'boss') {
      const normalized = Math.max(0, Math.min(0.999999999, Number(randomValue) || 0));
      next.phase = 'boss'; next.turnIndex = next.order.length;
      next.bossTargetId = living[Math.floor(normalized * living.length)].id;
    } else {
      next.phase = 'order'; next.turnIndex = -1; next.bossTargetId = null;
    }
  }
  return next;
}

const TOOLBAR = [
  '      <section id="raid-coop-toolbar" class="hidden mx-2 sm:mx-3 my-1 rounded-2xl bg-violet-950 text-white border border-violet-700 shadow-lg p-3 space-y-2">',
  '        <div class="flex flex-wrap items-center justify-between gap-2">',
  '          <div class="flex items-center gap-2 text-xs"><span class="font-black text-violet-200">レイド協力戦</span><span id="raid-coop-round" class="rounded-full bg-violet-800 px-2 py-1 font-bold">第1ターン</span><span id="raid-coop-boss-hp" class="rounded-full bg-rose-700 px-2 py-1 font-black">共有HP --</span></div>',
  '          <div id="raid-coop-status" class="text-xs font-bold text-violet-100">準備中</div>',
  '          <div id="raid-coop-timer" class="text-sm font-black tabular-nums text-amber-200"></div>',
  '        </div>',
  '        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">',
  '          <div class="rounded-xl bg-white/10 p-2"><div class="text-[10px] font-black text-violet-200 mb-1">参加メンバー・生存状況</div><div id="raid-coop-player-status" class="space-y-1 text-[11px]"></div></div>',
  '          <div class="rounded-xl bg-white/10 p-2"><div class="flex items-center justify-between gap-2"><div class="text-[10px] font-black text-violet-200">このターンの行動順</div><button id="raid-coop-order-confirm" onclick="matsumotoRaidCoop.confirmTurnOrder()" class="hidden rounded-lg bg-emerald-500 px-3 py-1.5 text-[10px] font-black text-white">この順番で確定</button></div><div id="raid-coop-order-list" class="mt-1 space-y-1 text-[11px]"></div></div>',
  '        </div>',
  '        <div class="rounded-xl bg-white/10 p-2 space-y-1"><div class="text-[10px] font-black text-violet-200">協力チャット（生存プレイヤーのみ）</div><div id="raid-coop-chat-log" aria-live="polite" class="max-h-20 overflow-y-auto space-y-1 text-[11px]"></div><div class="flex gap-2"><input id="raid-coop-chat-input" maxlength="200" class="min-w-0 flex-1 rounded-lg bg-white px-3 py-1.5 text-xs text-slate-900" placeholder="作戦を相談（最大200文字）"><button onclick="matsumotoRaidCoop.sendChat()" class="rounded-lg bg-slate-700 px-3 py-1.5 text-[10px] font-black">送信</button></div></div>',
  '      </section>'
].join('\n');

const RUNTIME = [
  '/* Matsumoto Raid coop battle patch v1 */',
  'const matsumotoRaidCoop = {',
  '  active: false, state: null, localPlayerId: "", localTurnActive: false, bossActionInProgress: false, finalized: false, openingCoinTossDone: false, openingCoinTossPromise: null,',
  '  actionTimer: null, chat: [], originalStartTurn: battle.startTurn.bind(battle), originalConfirmSetup: battle.confirmSetup.bind(battle), originalEndTurn: battle.endTurn.bind(battle), originalEndMatch: battle.endMatch.bind(battle), originalRender: battle.render.bind(battle),',
  '  clone(value) { return value == null ? value : JSON.parse(JSON.stringify(value)); },',
  '  findPlayer(id) { return this.state?.players?.find(player => player.id === id) || null; },',
  '  alivePlayers() { return (this.state?.players || []).filter(player => player.alive); },',
  '  isAlive(id) { return this.findPlayer(id)?.alive === true; },',
  '  actionTime() { return Number(this.state?.actionTime || 0); },',
  '  sendToHost(packet) { if (!this.active) return; if (matsumotoRaid.isHost) this.handleHostPacket(this.localPlayerId, packet); else if (matsumotoRaid.conn?.open) { try { matsumotoRaid.conn.send(packet); } catch (error) { ui.toast("レイド情報を送信できませんでした。"); } } },',
  '  sendToAll(packet) { if (!matsumotoRaid.isHost) return; for (const connection of matsumotoRaid.connections.values()) { if (connection?.open) { try { connection.send(packet); } catch (error) {} } } },',
  '  publishState() { if (!matsumotoRaid.isHost || !this.state) return; this.state.bossState = this.serializeBoss(); this.state.bossHp = Number(this.state.bossState?.active?.hp ?? this.state.bossHp); const packet = { type: "RAID_COOP_STATE", state: this.clone(this.state) }; this.applyState(packet.state); this.sendToAll(packet); },',
  '  startHostBattle() {',
  '    if (!matsumotoRaid.isHost || !["host"].includes(matsumotoRaid.mode)) { ui.toast("ルーム作成者のみ協力戦を開始できます。"); return; }',
  '    const players = matsumotoRaid.players.filter(player => player.connected).sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));',
  '    if (players.length < 2 || players.length > 4 || !players.every(player => player.ready)) { ui.toast("2〜4人全員の準備完了が必要です。"); return; }',
  '    const deck = matsumotoRaid.validateLocalDeck(); const bossCard = CARD_MAP[RAID_CARD_ID];',
  '    if (!deck || !bossCard || !Number.isInteger(Number(bossCard.hp))) { ui.toast("デッキまたは松本等しいのカードデータを確認できません。"); return; }',
  '    let bossHp; try { bossHp = calculateRaidBossHp(Number(bossCard.hp), players.length); } catch (error) { ui.toast(error.message); return; }',
  '    const state = createRaidCoopState(players, bossHp, matsumotoRaid.settings.actionTime);\n    state.hostId = matsumotoRaid.playerId;',
  '    const payload = { type: "RAID_COOP_START", state, hostId: matsumotoRaid.playerId };',
  '    this.startLocalBattle(payload); this.sendToAll(payload);',
  '    ui.toast("協力レイドを開始しました。全員の初期配置を待っています。");',
  '  },',
  '  startLocalBattle(payload) {',
  '    if (this.active) return;',
  '    const deck = matsumotoRaid.validateLocalDeck(); if (!deck) { ui.toast("選択中のデッキを確認してください。"); return; }',
  '    this.state = this.clone(payload.state); this.localPlayerId = matsumotoRaid.playerId; this.active = true; this.finalized = false; this.localTurnActive = false; this.bossActionInProgress = false; this.chat = [];',
  '    battle.startBattle({ mode: "raid", playerCustomDeck: deck.cards, playerEnergyTypes: deck.energies, playerDeckName: deck.name, raidBossHP: this.state.bossMaxHp, raidPlayerCount: this.state.players.length, oppCustomDeck: [], oppEnergies: ["Colorless"], oppName: "松本等しい", cpuDifficulty: "expert", isOnlineP2P: false });',
  '    this.openingCoinTossDone = false; this.openingCoinTossPromise = playOpeningTurnCoinToss(this.state.firstTurnSide === "players", "松本等しい").catch(error => { console.warn("[Raid opening coin toss] animation failed:", error); }).then(() => { this.openingCoinTossDone = true; if (this.active && this.state && (this.state.phase === "player" || this.state.phase === "boss")) this.applyState(this.state); });',
  '    if (battle.raidConfig) { battle.raidConfig.cooperative = true; battle.raidConfig.playerCount = this.state.players.length; battle.raidConfig.bossHp = this.state.bossMaxHp; }',
  '    const modeBadge = document.getElementById("battle-mode-badge"); if (modeBadge) { modeBadge.textContent = "レイド戦（協力）"; modeBadge.className = "px-2.5 py-0.5 rounded-full bg-violet-700 text-white font-black shrink-0"; }',
  '    battle.isFirstTurnPlayer = this.state.firstTurnSide === "players"; battle.currentSide = "raid-wait"; battle.render(); this.renderToolbar();',
  '  },',
  '  bindNetworkHandlers() {',
  '    const previousHostHandler = matsumotoRaid.handleHostMessage.bind(matsumotoRaid);',
  '    matsumotoRaid.handleHostMessage = (connection, message) => { if (typeof message?.type === "string" && message.type.startsWith("RAID_COOP_")) { this.handleHostPacket(connection?.peer, message); return; } return previousHostHandler(connection, message); };',
  '    const previousGuestHandler = matsumotoRaid.handleGuestMessage.bind(matsumotoRaid);',
  '    matsumotoRaid.handleGuestMessage = message => { if (typeof message?.type === "string" && message.type.startsWith("RAID_COOP_")) { this.handleGuestPacket(message); return; } return previousGuestHandler(message); };',
  '    const previousLobbyRender = matsumotoRaid.render.bind(matsumotoRaid);',
  '    matsumotoRaid.render = () => {',
  '      previousLobbyRender();',
  '      const button = document.getElementById("raid-start-button");',
  '      if (!button) return;',
  '      const readiness = document.getElementById("raid-battle-readiness");',
  '      if (matsumotoRaid.mode === "solo") {',
  '        const self = matsumotoRaid.players.find(player => player.id === matsumotoRaid.playerId);',
  '        const ready = self?.connected === true && self?.ready === true;',
  '        if (readiness) readiness.textContent = ready ? "ソロ挑戦の準備が完了しました。選択したレイドボスに挑戦できます。" : "デッキを選んで準備完了にすると、ソロレイドを開始できます。";',
  '        button.disabled = !ready;',
  '        button.textContent = "ソロレイドを開始";',
  '        button.onclick = () => matsumotoRaid.startSoloBattle();',
  '        button.className = "w-full py-3 rounded-xl " + (ready ? "bg-violet-700 hover:bg-violet-800 text-white" : "bg-slate-300 text-slate-500 cursor-not-allowed") + " font-black text-xs";',
  '        return;',
  '      }',
  '      if (matsumotoRaid.mode === "host") {',
  '        const ready = matsumotoRaid.isHost && matsumotoRaid.players.length >= 2 && matsumotoRaid.players.length <= 4 && matsumotoRaid.players.every(player => player.connected && player.ready);',
  '        if (readiness) readiness.textContent = ready ? "協力レイドの準備が完了しました。開始できます。" : matsumotoRaid.players.length < 2 ? "協力レイドは2〜4人が参加し、全員が準備完了になると開始できます。" : "参加者全員が準備完了になると、ルーム作成者が協力レイドを開始できます。";',
  '        button.disabled = !ready;',
  '        button.textContent = ready ? "協力レイドを開始" : "協力レイド（参加・準備待ち）";',
  '        button.onclick = () => this.startHostBattle();',
  '        button.className = "w-full py-3 rounded-xl " + (ready ? "bg-emerald-600 hover:bg-emerald-700 text-white" : "bg-slate-300 text-slate-500 cursor-not-allowed") + " font-black text-xs";',
  '        return;',
  '      }',
  '      button.disabled = true;',
  '      button.textContent = "ホストの開始を待っています";',
  '      button.onclick = null;',
  '      button.className = "w-full py-3 rounded-xl bg-slate-300 text-slate-500 font-black text-xs cursor-not-allowed";',
  '      if (readiness) readiness.textContent = "ホストが参加者全員の準備完了を確認すると、協力レイドを開始します。";',
  '    };',
  '  },',
  '  handleHostPacket(senderId, message) {',
  '    if (!matsumotoRaid.isHost || !this.active || !this.state || !message || typeof message !== "object") return;',
  '    const player = this.findPlayer(senderId); if (!player || (!player.alive && message.type !== "RAID_COOP_ELIMINATED")) return;',
  '    if (message.type === "RAID_COOP_FIELD_READY") {',
  '      player.fieldReady = true;',
  '      if (this.alivePlayers().every(item => item.fieldReady)) { this.state.round = 1; this.state.order = this.alivePlayers().map(item => item.id); this.state.turnIndex = -1; this.state.currentPlayerId = null; if (this.state.firstTurnSide === "boss") { this.startBossTurn(); return; } this.state.phase = "order"; }',
  '      this.publishState(); return;',
  '    }',
  '    if (message.type === "RAID_COOP_PLAYER_DONE") {',
  '      if (this.state.phase !== "player" || this.state.currentPlayerId !== senderId || Number(message.round) !== this.state.round) return;',
  '      if (!this.acceptBossState(message.bossState)) return;',
  '      player.activeName = String(message.field?.activeName || "").slice(0, 32); player.activeHp = Number.isFinite(Number(message.field?.activeHp)) ? Number(message.field.activeHp) : null; player.activeMaxHp = Number.isFinite(Number(message.field?.activeMaxHp)) ? Number(message.field.activeMaxHp) : null; player.benchCount = Math.max(0, Math.min(3, Number(message.field?.benchCount) || 0));',
  '      if (this.state.bossHp <= 0) { this.finishRaid("win"); return; }',
  '      const next = advanceRaidCoopTurn(this.state); this.state = next;',
  '      if (next.phase === "boss") this.startBossTurn(); else this.publishState();',
  '      return;',
  '    }',
  '    if (message.type === "RAID_COOP_ELIMINATED") {',
  '      if (message.bossState) this.acceptBossState(message.bossState);',
  '      player.alive = false; player.withdrawn = message.voluntary === true; player.fieldReady = false;',
  '      if (!this.alivePlayers().length) { this.finishRaid("lose"); return; }',
  '      if (this.state.phase === "player" && this.state.currentPlayerId === senderId) { const next = advanceRaidCoopTurn(this.state); this.state = next; if (next.phase === "boss") this.startBossTurn(); else this.publishState(); return; }',
  '      if (this.state.phase === "boss" && this.state.bossTargetId === senderId) { this.startNextRound(); return; }',
  '      this.publishState(); return;',
  '    }',
  '    if (message.type === "RAID_COOP_BOSS_DONE") {',
  '      if (this.state.phase !== "boss" || this.state.bossTargetId !== senderId || Number(message.round) !== this.state.round) return;',
  '      if (!this.acceptBossState(message.bossState)) return;',
  '      if (this.state.bossHp <= 0) { this.finishRaid("win"); return; }',
  '      this.startNextRound(); return;',
  '    }',
  '    if (message.type === "RAID_COOP_BOSS_DEFEATED") { if (message.bossState) this.acceptBossState(message.bossState); this.state.bossHp = 0; this.finishRaid("win"); return; }',
  '    if (message.type === "RAID_COOP_CHAT") { if (!this.isAlive(senderId)) return; this.broadcastChat(player.name, message.text); }',
  '  },',
  '  handleGuestPacket(message) {',
  '    if (!message || typeof message !== "object") return;',
  '    if (message.type === "RAID_COOP_START") { this.startLocalBattle(message); return; }',
  '    if (message.type === "RAID_COOP_STATE") { this.applyState(message.state); return; }',
  '    if (message.type === "RAID_COOP_CHAT") { this.appendChat(message.message); return; }',
  '    if (message.type === "RAID_COOP_RESULT") { this.finishLocalResult(message.result, message.eligibleIds || []); return; }',
  '  },',
  '  applyState(state) {',
  '    if (!this.active || !state || state.version !== 1 || !Array.isArray(state.players) || !Array.isArray(state.order)) return;',
  '    this.state = this.clone(state); if (state.bossState) this.applyBossState(state.bossState);',
  '    if (activateRaidLocalBattleState(battle, this.state)) { sound.rarePull(); battle.showCutin("BATTLE START!", "ポケモンオープン！バトル開始！"); battle.render(); }',
  '    if (this.state.phase !== "player" && this.state.phase !== "boss") { this.localTurnActive = false; this.bossActionInProgress = false; this.stopActionTimer(); }',
  '    this.renderToolbar(); this.updateWaitBanner();',
  '    if ((this.state.phase === "player" || this.state.phase === "boss") && this.openingCoinTossDone !== true) return;',
  '    if (this.state.phase === "player" && this.state.currentPlayerId === this.localPlayerId && !this.localTurnActive && this.isAlive(this.localPlayerId)) this.beginPlayerTurn();',
  '    if (this.state.phase === "boss" && this.state.bossTargetId === this.localPlayerId && !this.bossActionInProgress && this.isAlive(this.localPlayerId)) this.beginBossAction();',
  '  },',
  '  updateWaitBanner() { const banner = document.getElementById("battle-banner"); if (!banner) return; if (battle.currentSide === "raid-spectator") { banner.textContent = "脱落しました。仲間のレイドを観戦中です。"; return; } if (battle.currentSide !== "raid-wait") return; const local = this.findPlayer(this.localPlayerId); const phase = this.state?.phase; banner.textContent = phase === "field-setup" ? (local?.fieldReady ? "他の参加者の初期配置を待っています。" : "ポケモンを配置して「準備完了」を押してください。") : phase === "order" ? (matsumotoRaid.isHost ? "行動順を決めて「この順番で確定」を押してください。" : "ホストが行動順を確定するのを待っています。") : "他のプレイヤーの行動を待っています。"; },',
  '  acceptBossState(snapshot) { if (!this.applyBossState(snapshot)) return false; this.state.bossState = this.clone(snapshot); this.state.bossHp = Number(snapshot.active.hp); return true; },',
  '  serializeBoss() {',
  '    if (!battle.o?.active || battle.o.active.cardId !== RAID_CARD_ID) return null;',
  '    return { active: this.clone(battle.o.active), currentEnergy: battle.o.currentEnergy || null, nextEnergy: battle.o.nextEnergy || "Colorless", energyTypes: ["Colorless"] };',
  '  },',
  '  applyBossState(snapshot) {',
  '    if (!snapshot || !snapshot.active || snapshot.active.cardId !== RAID_CARD_ID || !Number.isInteger(Number(snapshot.active.hp)) || !Number.isInteger(Number(snapshot.active.maxHp)) || Number(snapshot.active.maxHp) !== Number(this.state?.bossMaxHp) || Number(snapshot.active.hp) < 0 || Number(snapshot.active.hp) > Number(snapshot.active.maxHp)) return false;',
  '    const source = snapshot.active; const current = battle.o?.active || {}; const clean = { ...current };',
  '    for (const [key, value] of Object.entries(source)) { if (value === null || ["string", "number", "boolean"].includes(typeof value) || (Array.isArray(value) && value.every(item => ["string", "number", "boolean"].includes(typeof item)))) clean[key] = this.clone(value); }',
  '    clean.cardId = RAID_CARD_ID; clean.hp = Number(source.hp); clean.maxHp = Number(source.maxHp);',
  '    clean.energies = Array.isArray(source.energies) && source.energies.length <= 50 && source.energies.every(type => ["Grass","Fire","Water","Lightning","Psychic","Fighting","Darkness","Metal","Colorless","Dragon"].includes(type)) ? [...source.energies] : [];',
  '    if (source.status && ["Asleep","Burned","Confused","Paralyzed","Poisoned"].includes(source.status)) clean.status = source.status; else clean.status = null;',
  '    clean.statusEffects = Array.isArray(source.statusEffects) ? source.statusEffects.filter(item => ["Asleep","Burned","Confused","Paralyzed","Poisoned"].includes(item)) : [];',
  '    battle.o.active = clean; battle.o.name = "松本等しい"; battle.o.bench = []; battle.o.hand = []; battle.o.deck = []; battle.o.points = 0;',
  '    battle.o.currentEnergy = VALID_ACTION_TIMES.includes(0) && ["Grass","Fire","Water","Lightning","Psychic","Fighting","Darkness","Metal","Colorless","Dragon"].includes(snapshot.currentEnergy) ? snapshot.currentEnergy : null;',
  '    battle.o.nextEnergy = ["Grass","Fire","Water","Lightning","Psychic","Fighting","Darkness","Metal","Colorless","Dragon"].includes(snapshot.nextEnergy) ? snapshot.nextEnergy : "Colorless";',
  '    battle.o.energyTypes = ["Colorless"]; return true;',
  '  },',
  '  beginPlayerTurn() {',
  '    if (!this.active || this.localTurnActive || this.bossActionInProgress || !this.isAlive(this.localPlayerId)) return;',
  '    this.localTurnActive = true; this.stopActionTimer(); battle.over = false; battle.turn = this.state.round; battle.currentSide = "player"; battle.actionLocked = false;',
  '    this.originalStartTurn.call(battle, "player"); if (!battle.over && this.localTurnActive) this.startActionTimer(); this.renderToolbar();',
  '  },',
  '  completePlayerTurn() {',
  '    if (!this.active || !this.localTurnActive || battle.over || battle.actionLocked || battle.pendingSelfKO) return;',
  '    this.localTurnActive = false; this.stopActionTimer(); battle.currentSide = "raid-wait"; battle.turn = this.state.round; battle.render();',
  '    const active = battle.p?.active; const field = { activeName: active ? getCardDisplayName(CARD_MAP[active.cardId]) : "", activeHp: active ? Number(active.hp) : null, activeMaxHp: active ? Number(active.maxHp) : null, benchCount: battle.p?.bench?.length || 0 };',
  '    this.sendToHost({ type: "RAID_COOP_PLAYER_DONE", round: this.state.round, bossState: this.serializeBoss(), field });',
  '    this.renderToolbar();',
  '  },',
  '  beginBossTurn() {',
  '    if (!this.active || !this.bossActionInProgress || battle.over) return;',
  '    this.bossActionInProgress = false; battle.turn = this.state.round; battle.currentSide = "raid-wait";',
  '    this.sendToHost({ type: "RAID_COOP_BOSS_DONE", round: this.state.round, bossState: this.serializeBoss() });',
  '  },',
  '  startBossTurn() {',
  '    const alive = this.alivePlayers(); if (!alive.length) { this.finishRaid("lose"); return; }',
  '    const target = alive[Math.floor(Math.random() * alive.length)]; this.state.phase = "boss"; this.state.currentPlayerId = null; this.state.bossTargetId = target.id; this.state.turnIndex = this.state.order.length;',
  '    this.publishState();',
  '  },',
  '  beginBossAction() {',
  '    if (!this.active || this.bossActionInProgress || !this.isAlive(this.localPlayerId) || this.state.bossTargetId !== this.localPlayerId) return;',
  '    this.localTurnActive = false; this.stopActionTimer(); if (this.state.bossState) this.applyBossState(this.state.bossState);',
  '    this.bossActionInProgress = true; battle.over = false; battle.actionLocked = false; battle.turn = this.state.round; battle.currentSide = "opp";',
  '    this.originalStartTurn.call(battle, "opp"); this.renderToolbar();',
  '  },',
  '  startNextRound() {',
  '    if (!this.alivePlayers().length) { this.finishRaid("lose"); return; }',
  '    this.state = advanceRaidCoopRound(this.state); this.publishState();',
  '  },',
  '  grantNextPlayer() {',
  '    const aliveOrder = this.state.order.filter(id => this.isAlive(id)); const nextIndex = this.state.turnIndex + 1;',
  '    if (nextIndex < aliveOrder.length) { this.state.order = aliveOrder; this.state.turnIndex = nextIndex; this.state.phase = "player"; this.state.currentPlayerId = aliveOrder[nextIndex]; this.state.bossTargetId = null; this.publishState(); }',
  '    else this.startBossTurn();',
  '  },',
  '  confirmTurnOrder() {',
  '    if (!this.active || !matsumotoRaid.isHost || this.state.phase !== "order") return;',
  '    const alive = new Set(this.alivePlayers().map(player => player.id)); this.state.order = this.state.order.filter(id => alive.has(id));',
  '    if (this.state.order.length !== alive.size || !this.state.order.length) { ui.toast("生存プレイヤーの行動順を確認してください。"); return; }',
  '    this.state.turnIndex = -1; this.grantNextPlayer();',
  '  },',
  '  moveOrder(index, direction) {',
  '    if (!this.active || !matsumotoRaid.isHost || this.state.phase !== "order") return;',
  '    const next = Number(index) + Number(direction); if (!Number.isInteger(next) || next < 0 || next >= this.state.order.length) return;',
  '    const [picked] = this.state.order.splice(Number(index), 1); this.state.order.splice(next, 0, picked); this.renderToolbar();',
  '  },',
  '  updatePlayerStatus(id, patch) { const player = this.findPlayer(id); if (!player) return; Object.assign(player, patch); },',
  '  handleEliminated(senderId, message) {',
  '    const player = this.findPlayer(senderId); if (!player || !player.alive) return;',
  '    if (message.bossState) this.acceptBossState(message.bossState); player.alive = false; player.withdrawn = message.voluntary === true; player.fieldReady = false;',
  '    if (!this.alivePlayers().length) { this.finishRaid("lose"); return; }',
  '    if (this.state.phase === "player" && this.state.currentPlayerId === senderId) { const next = advanceRaidCoopTurn(this.state); this.state = next; if (next.phase === "boss") this.startBossTurn(); else this.publishState(); return; }',
  '    if (this.state.phase === "boss" && this.state.bossTargetId === senderId) { this.startNextRound(); return; }',
  '    this.publishState();',
  '  },',
  '  finishRaid(result) {',
  '    if (!matsumotoRaid.isHost || this.finalized) return; this.finalized = true;',
  '    const eligibleIds = result === "win" ? this.state.players.filter(player => !player.withdrawn).map(player => player.id) : [];',
  '    this.state.phase = "finished"; this.state.result = result; this.stopActionTimer(); this.localTurnActive = false; this.bossActionInProgress = false;',
  '    const packet = { type: "RAID_COOP_RESULT", result, eligibleIds }; this.finishLocalResult(result, eligibleIds); this.sendToAll(packet);',
  '  },',
  '  finishLocalResult(result, eligibleIds) {',
  '    if (this.finalized && battle.over && document.getElementById("modal-result")?.classList.contains("hidden") === false) return;',
  '    this.finalized = true; this.active = false; this.localTurnActive = false; this.bossActionInProgress = false; this.stopActionTimer();',
  '    battle.over = true; battle.sessionId++; battle.actionLocked = false; battle.pendingSelfKO = false; battle.pendingPromotionNext = null; battle.pendingAttackChoice = null; battle.pendingGenomeAttack = null;',
  '    document.getElementById("modal-select")?.classList.add("hidden"); battleVfx.stop();',
  '    const won = result === "win"; if (won) sound.win(); const rewardEligible = eligibleIds.includes(this.localPlayerId); let reward = 0;',
  '    if (won && rewardEligible) { const max = 10000000; const current = accountMgr.sanitizeCount(accountMgr.data.hourglass, 240, max); reward = Math.min(10000, Math.max(0, max - current)); accountMgr.data.hourglass = current + reward; accountMgr.saveCurrent(); }',
  '    document.getElementById("result-badge").textContent = won ? "WIN" : "LOSE"; document.getElementById("result-title").textContent = won ? "VICTORY!" : "DEFEAT...";',
  '    document.getElementById("result-title").className = "text-3xl font-black " + (won ? "text-amber-500" : "text-rose-600");',
  '    document.getElementById("result-reason").textContent = won ? "レイドボスを倒した！協力レイド成功！" : "全プレイヤーが脱落しました。レイド失敗。";',
  '    document.getElementById("result-reward-box").textContent = won ? (rewardEligible ? "勝利報酬：パック砂時計+" + reward.toLocaleString() + "個" : "自主退出のため報酬対象外") : "レイド失敗：報酬なし";',
  '    document.getElementById("modal-result").classList.remove("hidden");',
  '  },',
  '  markLocalEliminated(reason, voluntary = false) {',
  '    if (!this.active || battle.over) return; this.localTurnActive = false; this.bossActionInProgress = false; this.stopActionTimer();',
  '    battle.over = true; battle.sessionId++; battle.actionLocked = false; battle.pendingSelfKO = false; battle.currentSide = "raid-spectator";',
  '    const player = this.findPlayer(this.localPlayerId); if (player && !matsumotoRaid.isHost) { player.alive = false; player.withdrawn = voluntary; }',
  '    this.sendToHost({ type: "RAID_COOP_ELIMINATED", reason: String(reason || "脱落").slice(0, 120), voluntary, bossState: this.serializeBoss() });',
  '    battle.render(); this.renderToolbar(); ui.toast(voluntary ? "レイドから退出しました。報酬対象外です。" : "脱落しました。観戦モードに移行します。");',
  '  },',
  '  startActionTimer() {',
  '    this.stopActionTimer(); const seconds = this.actionTime(); if (!seconds) { document.getElementById("raid-coop-timer").textContent = "時間制限なし"; return; }',
  '    const deadline = Date.now() + seconds * 1000;',
  '    this.actionTimer = setInterval(() => { const remain = Math.max(0, Math.ceil((deadline - Date.now()) / 1000)); const node = document.getElementById("raid-coop-timer"); if (node) node.textContent = "残り " + remain + " 秒"; if (remain <= 0) { this.stopActionTimer(); if (this.localTurnActive) { ui.toast("制限時間終了。自動的に行動を終了します。"); this.expirePlayerTurn(); } } }, 250);',
  '  },',
  '  expirePlayerTurn() {',
  '    if (!this.active || !this.localTurnActive || battle.over) return;',
  '    if (battle.pendingSelfKO && !battle.p?.active && battle.p?.bench?.length) {',
  '      battle.actionLocked = false; battle.promotionModalOpen = false; document.getElementById("modal-select")?.classList.add("hidden");',
  '      battle.promote("player", 0); return;',
  '    }',
  '    battle.actionLocked = false; battle.pendingAttackChoice = null; battle.pendingGenomeAttack = null; battle.pendingRareCandy = false;',
  '    battle.pendingRetreat = null; battle.pendingGustChoice = null; battle.pendingRemoteChoice = null; battle.pendingSelfKO = false; battle.pendingPromotionNext = null;',
  '    document.getElementById("modal-select")?.classList.add("hidden"); this.completePlayerTurn();',
  '  },',
  '  stopActionTimer() { if (this.actionTimer) clearInterval(this.actionTimer); this.actionTimer = null; const node = document.getElementById("raid-coop-timer"); if (node) node.textContent = ""; },',
  '  playerFieldLabel(player) { if (!player.alive) return player.withdrawn ? "自主退出" : "脱落・観戦中"; if (!player.fieldReady) return "初期配置中"; if (this.state.currentPlayerId === player.id && this.state.phase === "player") return "行動中"; if (this.state.bossTargetId === player.id && this.state.phase === "boss") return "ボス攻撃対象"; return player.activeHp == null ? "待機中" : "HP " + player.activeHp + "/" + player.activeMaxHp + "・ベンチ" + player.benchCount; },',
  '  renderToolbar() {',
  '    const toolbar = document.getElementById("raid-coop-toolbar"); if (!toolbar) return; toolbar.classList.toggle("hidden", !this.active); if (!this.active || !this.state) return;',
  '    const visibleBossHp = this.localTurnActive && battle.o?.active ? Number(battle.o.active.hp) : Number(this.state.bossHp);',
  '    document.getElementById("raid-coop-round").textContent = "第" + this.state.round + "ターン"; document.getElementById("raid-coop-boss-hp").textContent = "共有HP " + visibleBossHp + "/" + this.state.bossMaxHp;',
  '    let status = "初期配置を待っています"; if (this.state.phase === "order") status = matsumotoRaid.isHost ? "行動順を相談して確定してください" : "作成者が行動順を確定しています";',
  '    else if (this.state.phase === "player") status = this.state.currentPlayerId === this.localPlayerId ? "あなたの行動です" : (this.findPlayer(this.state.currentPlayerId)?.name || "他のプレイヤー") + "の行動中";',
  '    else if (this.state.phase === "boss") status = (this.findPlayer(this.state.bossTargetId)?.name || "プレイヤー") + "に松本等しいが攻撃中";',
  '    else if (this.state.phase === "finished") status = "レイド終了";',
  '    if (battle.over && this.findPlayer(this.localPlayerId)?.alive === false) status = "脱落・観戦中";',
  '    document.getElementById("raid-coop-status").textContent = status;',
  '    document.getElementById("raid-coop-player-status").innerHTML = this.state.players.map(player => "<div class=\\"flex items-center justify-between gap-2\\"><span class=\\"truncate\\">" + escapeHtml(player.name) + (player.id === this.localPlayerId ? "（あなた）" : "") + "</span><b class=\\"shrink-0 " + (player.alive ? "text-emerald-300" : "text-rose-300") + "\\">" + escapeHtml(this.playerFieldLabel(player)) + "</b></div>").join("");',
  '    const order = this.state.order || []; const orderNode = document.getElementById("raid-coop-order-list");',
  '    orderNode.innerHTML = order.map((id, index) => { const player = this.findPlayer(id); return "<div class=\\"flex items-center justify-between gap-2\\"><span>" + (index + 1) + ". " + escapeHtml(player?.name || "プレイヤー") + "</span>" + (matsumotoRaid.isHost && this.state.phase === "order" ? "<span><button onclick=\\"matsumotoRaidCoop.moveOrder(" + index + ",-1)\\" class=\\"px-2\\">↑</button><button onclick=\\"matsumotoRaidCoop.moveOrder(" + index + ",1)\\" class=\\"px-2\\">↓</button></span>" : "") + "</div>"; }).join("");',
  '    const confirm = document.getElementById("raid-coop-order-confirm"); confirm.classList.toggle("hidden", !(matsumotoRaid.isHost && this.state.phase === "order"));',
  '    const input = document.getElementById("raid-coop-chat-input"); const canChat = this.isAlive(this.localPlayerId); if (input) input.disabled = !canChat;',
  '    const sendButton = toolbar.querySelector("button[onclick=\\"matsumotoRaidCoop.sendChat()\\"]"); if (sendButton) sendButton.disabled = !canChat;',
  '  },',
  '  appendChat(message) { if (!message || typeof message !== "object") return; this.chat.push({ name: String(message.name || "プレイヤー").slice(0, 24), text: String(message.text || "").slice(0, 200), time: Number(message.time) || Date.now() }); if (this.chat.length > 60) this.chat.splice(0, this.chat.length - 60); const log = document.getElementById("raid-coop-chat-log"); if (log) log.innerHTML = this.chat.map(item => "<div><b>" + escapeHtml(item.name) + "</b>：" + escapeHtml(item.text) + "</div>").join(""); if (log) log.scrollTop = log.scrollHeight; },',
  '  broadcastChat(name, rawText) { const text = typeof rawText === "string" ? rawText.trim().slice(0, 200) : ""; if (!text) return; const message = { name: String(name || "プレイヤー").slice(0, 24), text, time: Date.now() }; this.appendChat(message); this.sendToAll({ type: "RAID_COOP_CHAT", message }); },',
  '  sendChat() { if (!this.active || !this.isAlive(this.localPlayerId)) return; const input = document.getElementById("raid-coop-chat-input"); const text = String(input?.value || "").trim().slice(0, 200); if (!text) return; if (input) input.value = ""; if (matsumotoRaid.isHost) this.broadcastChat(matsumotoRaid.players.find(player => player.id === this.localPlayerId)?.name || "ホスト", text); else this.sendToHost({ type: "RAID_COOP_CHAT", text }); },',
  '};',
  '',
  'matsumotoRaidCoop.bindNetworkHandlers();',
  'battle.startTurn = function(side) {',
  '  if (!matsumotoRaidCoop.active) return matsumotoRaidCoop.originalStartTurn.call(this, side);',
  '  if (side === "opp" && matsumotoRaidCoop.localTurnActive && !matsumotoRaidCoop.bossActionInProgress) { matsumotoRaidCoop.completePlayerTurn(); return; }',
  '  if (side === "player" && matsumotoRaidCoop.bossActionInProgress) { matsumotoRaidCoop.beginBossTurn(); return; }',
  '  if (side === "player" && !matsumotoRaidCoop.localTurnActive) { this.currentSide = "raid-wait"; this.render(); return; }',
  '  if (side === "opp" && !matsumotoRaidCoop.bossActionInProgress) { this.currentSide = "raid-wait"; this.render(); return; }',
  '  return matsumotoRaidCoop.originalStartTurn.call(this, side);',
  '};',
  'battle.confirmSetup = function() {',
  '  if (!matsumotoRaidCoop.active) return matsumotoRaidCoop.originalConfirmSetup.call(this);',
  '  if (this.phase !== "setup" || this.localSetupReady || this.actionLocked) return;',
  '  if (!this.p.active) { ui.toast("バトル場に「たねポケモン」を1匹配置してください！"); return; }',
  '  this.localSetupReady = true; const button = document.getElementById("btn-setup-ready"); button.disabled = true; button.textContent = "全員の初期配置を待っています...";',
  '  const player = matsumotoRaidCoop.findPlayer(matsumotoRaidCoop.localPlayerId); if (player) player.fieldReady = true;',
  '  matsumotoRaidCoop.sendToHost({ type: "RAID_COOP_FIELD_READY" }); matsumotoRaidCoop.renderToolbar();',
  '};',
  'battle.endTurn = function() { if (!matsumotoRaidCoop.active) return matsumotoRaidCoop.originalEndTurn.call(this); if (matsumotoRaidCoop.localTurnActive && !this.over && !this.actionLocked && !this.pendingSelfKO) return matsumotoRaidCoop.completePlayerTurn(); };',
  'battle.endMatch = function(winner, reason, notifyPeer = true) {',
  '  if (!matsumotoRaidCoop.active || matsumotoRaidCoop.finalized) return matsumotoRaidCoop.originalEndMatch.call(this, winner, reason, notifyPeer);',
  '  const currentBoss = matsumotoRaidCoop.serializeBoss();',
  '  if (Number(currentBoss?.active?.hp) <= 0) {',
  '    this.over = true; this.sessionId++; this.actionLocked = false; matsumotoRaidCoop.localTurnActive = false; matsumotoRaidCoop.stopActionTimer();',
  '    matsumotoRaidCoop.sendToHost({ type: "RAID_COOP_BOSS_DEFEATED", bossState: currentBoss, bossHp: 0 }); return;',
  '  }',
  '  if (winner === "player") {',
  '    this.over = true; this.sessionId++; this.actionLocked = false; matsumotoRaidCoop.localTurnActive = false; matsumotoRaidCoop.stopActionTimer();',
  '    matsumotoRaidCoop.sendToHost({ type: "RAID_COOP_BOSS_DEFEATED", bossState: matsumotoRaidCoop.serializeBoss() }); return;',
  '  }',
  '  if (winner === "opp" || winner === "draw") { matsumotoRaidCoop.markLocalEliminated(reason, String(reason || "").includes("降参")); return; }',
  '  return matsumotoRaidCoop.originalEndMatch.call(this, winner, reason, notifyPeer);',
  '};',
  'battle.render = function() { const result = matsumotoRaidCoop.originalRender.call(this); if (matsumotoRaidCoop.active) { const setup = document.getElementById("btn-setup-ready"); if (setup && this.phase === "setup" && this.localSetupReady) { setup.disabled = true; setup.textContent = "全員の初期配置を待っています..."; } matsumotoRaidCoop.updateWaitBanner(); matsumotoRaidCoop.renderToolbar(); } return result; };',
  '',
  'const previousRaidGuestChat = matsumotoRaidCoop.handleGuestPacket.bind(matsumotoRaidCoop);',
  'matsumotoRaidCoop.handleGuestPacket = function(message) { if (message?.type === "RAID_COOP_CHAT") { this.appendChat(message.message); return; } return previousRaidGuestChat(message); };'
].join('\n');

const HOST_MIGRATION_RUNTIME = String.raw`
matsumotoRaidCoop.transferHostOnVoluntaryExit = function() {
  if (!matsumotoRaid.isHost || !matsumotoRaid.roomCode || matsumotoRaid.mode !== "host") return false;
  const oldId = this.localPlayerId || matsumotoRaid.playerId;
  const nextHost = matsumotoRaid.players
    .filter(player => player.id !== oldId && player.connected)
    .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0))[0];
  if (!nextHost) {
    if (this.active) this.markLocalEliminated("自主退出", true);
    matsumotoRaid.resetRoom();
    return true;
  }
  let state = null;
  if (this.active && this.state) {
    const copy = this.clone(this.state);
    const boss = this.serializeBoss();
    if (boss) { copy.bossState = boss; copy.bossHp = Number(boss.active.hp); }
    state = transferRaidHostState(copy, oldId, "voluntary", 0);
    state.hostId = nextHost.id;
  }
  const players = matsumotoRaid.players
    .filter(player => player.id !== oldId)
    .map(player => ({ ...player, connected: false, peerId: player.peerId || player.id }));
  const packet = {
    type: "RAID_COOP_HOST_MIGRATE",
    reason: "voluntary",
    newHostId: nextHost.id,
    roomCode: matsumotoRaid.roomCode,
    state,
    players,
    settings: this.clone(matsumotoRaid.settings),
    chatMessages: this.clone(matsumotoRaid.chatMessages)
  };
  for (const connection of matsumotoRaid.connections.values()) {
    if (connection?.open) { try { connection.send(packet); } catch (error) {} }
  }
  this.stopActionTimer();
  this.localTurnActive = false; this.bossActionInProgress = false;
  this.active = false; this.finalized = true;
  battle.over = true; battle.sessionId++; battle.actionLocked = false;
  battle.currentSide = "raid-spectator";
  matsumotoRaid.isHost = false; matsumotoRaid.mode = "leaving";
  ui.toast("作成者権限を次のプレイヤーに引き継いで退出します。");
  setTimeout(() => { if (matsumotoRaid.mode === "leaving") matsumotoRaid.resetRoom(); }, 1600);
  return true;
};

matsumotoRaidCoop.receiveHostMigration = function(message) {
  if (!message || message.type !== "RAID_COOP_HOST_MIGRATE" || !message.newHostId || !message.roomCode) return;
  const oldConnection = matsumotoRaid.conn; matsumotoRaid.conn = null;
  if (oldConnection) { try { oldConnection.close(); } catch (error) {} }
  matsumotoRaid.roomCode = String(message.roomCode);
  matsumotoRaid.hostPlayerId = String(message.newHostId);
  matsumotoRaid.settings = {
    actionTime: [0, 30, 60, 90, 120, 180].includes(Number(message.settings?.actionTime))
      ? Number(message.settings.actionTime) : 60
  };
  matsumotoRaid.chatMessages = Array.isArray(message.chatMessages) ? message.chatMessages.slice(-100) : matsumotoRaid.chatMessages;
  matsumotoRaid.players = Array.isArray(message.players)
    ? message.players.slice(0, 4).map(player => ({
        ...player, id: String(player.id || ""),
        peerId: String(player.peerId || player.id || ""),
        connected: player.id === this.localPlayerId,
        ready: player.ready === true,
        isHost: player.id === message.newHostId
      }))
    : matsumotoRaid.players;
  matsumotoRaid.connections = new Map();
  if (message.state) {
    this.state = this.clone(message.state);
    this.state.hostId = String(message.newHostId);
    this.active = true; this.finalized = false;
    this.localTurnActive = false; this.bossActionInProgress = false;
    this.hostMigrationPending = true;
    for (const player of this.state.players) player.connected = player.id === this.localPlayerId;
  } else { this.active = false; this.state = null; this.hostMigrationPending = false; }
  if (this.localPlayerId === message.newHostId) {
    matsumotoRaid.isHost = true; matsumotoRaid.mode = "host";
    this.openTransferredHostPeer(0);
  } else {
    matsumotoRaid.isHost = false; matsumotoRaid.mode = "guest";
    this.reconnectTransferredGuest(0);
  }
  this.stopActionTimer(); battle.actionLocked = true; battle.currentSide = "raid-wait";
  matsumotoRaid.render(); this.renderToolbar();
};

matsumotoRaidCoop.openTransferredHostPeer = function(attempt) {
  if (!matsumotoRaid.isHost || matsumotoRaid.mode !== "host") return;
  if (attempt >= 120) { ui.toast("新しいホストの通信を開始できませんでした。"); return; }
  const peerId = "pokepokedx-p20-raid-" + matsumotoRaid.roomCode;
  let peer;
  try { peer = new Peer(peerId); }
  catch (error) { setTimeout(() => this.openTransferredHostPeer(attempt + 1), 500); return; }
  matsumotoRaid.migrationPeer = peer;
  peer.on("open", () => {
    if (matsumotoRaid.migrationPeer !== peer || !matsumotoRaid.isHost) {
      try { peer.destroy(); } catch (error) {}
      return;
    }
    peer.on("connection", connection => {
      if (matsumotoRaid.isHost) matsumotoRaid.bindHostConnection(connection);
      else { try { connection.close(); } catch (error) {} }
    });
    if (this.active && this.state) {
      this.hostMigrationPending = false; battle.actionLocked = false;
      if (this.state.bossState) this.applyBossState(this.state.bossState);
      if (this.state.phase === "boss" && !this.state.bossTargetId) this.startBossTurn();
      else { this.applyState(this.state); this.publishState(); }
    } else matsumotoRaid.broadcastState();
    matsumotoRaid.render(); this.renderToolbar();
    ui.toast("作成者権限を引き継ぎました。");
  });
  peer.on("error", error => {
    if (matsumotoRaid.migrationPeer !== peer) return;
    if (error?.type === "unavailable-id") {
      try { peer.destroy(); } catch (closeError) {}
      matsumotoRaid.migrationPeer = null;
      setTimeout(() => this.openTransferredHostPeer(attempt + 1), 500);
    } else ui.toast("新しいホストの通信に失敗しました。");
  });
};

matsumotoRaidCoop.reconnectTransferredGuest = function(attempt) {
  if (matsumotoRaid.isHost || matsumotoRaid.mode !== "guest" || !matsumotoRaid.peer) return;
  if (attempt >= 180) {
    const status = document.getElementById("raid-room-status");
    if (status) status.textContent = "新しいホストへの再接続に失敗しました。招待コードを確認してください。";
    return;
  }
  const targetId = "pokepokedx-p20-raid-" + matsumotoRaid.roomCode;
  let connection;
  try { connection = matsumotoRaid.peer.connect(targetId, { reliable: true }); }
  catch (error) { setTimeout(() => this.reconnectTransferredGuest(attempt + 1), 500); return; }
  let retried = false;
  const retry = () => {
    if (retried || matsumotoRaid.isHost || matsumotoRaid.conn === connection) return;
    retried = true;
    try { connection.close(); } catch (error) {}
    setTimeout(() => this.reconnectTransferredGuest(attempt + 1), 500);
  };
  connection.on("open", () => {
    if (matsumotoRaid.isHost || matsumotoRaid.mode !== "guest") { try { connection.close(); } catch (error) {} return; }
    matsumotoRaid.conn = connection;
    const deck = matsumotoRaid.validateLocalDeck();
    if (!deck) return;
    connection.send({
      type: "RAID_HELLO", playerId: matsumotoRaid.playerId,
      name: accountMgr.data?.name || "トレーナー",
      deckName: deck.name, cards: deck.cards, energies: deck.energies
    });
  });
  connection.on("data", packet => matsumotoRaid.handleGuestMessage(packet));
  connection.on("close", () => {
    if (matsumotoRaid.conn === connection) matsumotoRaid.conn = null;
    retry();
  });
  connection.on("error", () => retry());
};

const previousCoopGuestPacketForMigration = matsumotoRaidCoop.handleGuestPacket.bind(matsumotoRaidCoop);
matsumotoRaidCoop.handleGuestPacket = function(message) {
  if (message?.type === "RAID_COOP_HOST_MIGRATE") { this.receiveHostMigration(message); return; }
  return previousCoopGuestPacketForMigration(message);
};
const previousCoopApplyStateForMigration = matsumotoRaidCoop.applyState.bind(matsumotoRaidCoop);
matsumotoRaidCoop.applyState = function(state) {
  if (this.hostMigrationPending) {
    this.hostMigrationPending = false; battle.actionLocked = false;
    if (state?.phase !== "player" || state?.currentPlayerId !== this.localPlayerId) battle.currentSide = "raid-wait";
  }
  return previousCoopApplyStateForMigration(state);
};
const previousHostMessageForMigration = matsumotoRaid.handleHostMessage.bind(matsumotoRaid);
matsumotoRaid.handleHostMessage = (connection, message) => {
  previousHostMessageForMigration(connection, message);
  if (message?.type === "RAID_HELLO" && matsumotoRaidCoop.active && matsumotoRaid.isHost) {
    const player = matsumotoRaidCoop.findPlayer(connection?.peer);
    if (player) player.connected = true;
    matsumotoRaidCoop.publishState();
  }
};
const previousLeaveRoomForMigration = matsumotoRaid.leaveRoom.bind(matsumotoRaid);
matsumotoRaid.leaveRoom = () => {
  if (matsumotoRaid.isHost && matsumotoRaid.mode === "host" &&
      matsumotoRaid.players.some(player => player.id !== matsumotoRaid.playerId && player.connected)) {
    matsumotoRaidCoop.transferHostOnVoluntaryExit();
    return;
  }
  if (matsumotoRaidCoop.active && matsumotoRaid.isHost && matsumotoRaid.mode === "host") {
    matsumotoRaidCoop.markLocalEliminated("自主退出", true);
  }
  previousLeaveRoomForMigration();
};
const previousCloseNetworkForMigration = matsumotoRaid.closeNetwork.bind(matsumotoRaid);
matsumotoRaid.closeNetwork = () => {
  const migrationPeer = matsumotoRaid.migrationPeer;
  matsumotoRaid.migrationPeer = null;
  if (migrationPeer) { try { migrationPeer.destroy(); } catch (error) {} }
  previousCloseNetworkForMigration();
};
`;

const RUNTIME_HELPERS =
  "const RAID_CARD_ID = " + JSON.stringify(RAID_CARD_ID) + ";\n" +
  "const VALID_ACTION_TIMES = " + JSON.stringify(VALID_ACTION_TIMES) + ";\n\n" +
  calculateRaidBossHp.toString() + "\n\n" +
  createRaidCoopState.toString() + "\n\n" +
  advanceRaidCoopTurn.toString() + "\n\n" +
  advanceRaidCoopRound.toString() + "\n\n" +
  activateRaidLocalBattleState.toString() + "\n\n" +
  transferRaidHostState.toString();

export function patchMatsumotoRaidCoopBattle(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;
  let patched = replaceExactlyOnce(
    html,
    '      <div id="battle-arena-body"',
    TOOLBAR + '\n\n      <div id="battle-arena-body"',
    'co-op raid battle toolbar'
  );
  patched = replaceExactlyOnce(
    patched,
    "    window.addEventListener('DOMContentLoaded', () => {",
    RUNTIME_HELPERS + "\n\n" + RUNTIME + "\n\n" + HOST_MIGRATION_RUNTIME + "\n\n    window.addEventListener('DOMContentLoaded', () => {",
    'co-op raid battle runtime'
  );
  return patched.replace('</head>', '<meta name="matsumoto-raid-coop" content="' + PATCH_MARKER + '"></head>');
}

export { PATCH_MARKER };