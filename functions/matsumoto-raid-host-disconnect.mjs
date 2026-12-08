const PATCH_MARKER = 'Matsumoto Raid 60-second host recovery patch v1';

export function selectRaidHostSuccessor(state, oldHostId, roomPlayers = []) {
  if (!state || !Array.isArray(state.players)) throw new TypeError('A raid state with players is required.');
  const roster = new Map((Array.isArray(roomPlayers) ? roomPlayers : []).map(player => [String(player.id), player]));
  const candidates = state.players
    .filter(player => player && player.id !== oldHostId && player.alive === true && player.withdrawn !== true)
    .sort((a, b) => (Number(a.joinedAt) || 0) - (Number(b.joinedAt) || 0));
  return candidates[0] || null;
}

const HOST_DISCONNECT_RUNTIME = String.raw`
function selectRaidHostSuccessor(state, oldHostId, roomPlayers = []) {
  if (!state || !Array.isArray(state.players)) return null;
  const roster = new Map((Array.isArray(roomPlayers) ? roomPlayers : []).map(player => [String(player.id), player]));
  return state.players
    .filter(player => player && player.id !== oldHostId && player.alive === true && player.withdrawn !== true)
    .sort((a, b) => (Number(a.joinedAt) || 0) - (Number(b.joinedAt) || 0))[0] || null;
}

matsumotoRaidCoop.hostLossPaused = false;
matsumotoRaidCoop.hostLossRole = null;
matsumotoRaidCoop.hostLossTimer = null;
matsumotoRaidCoop.hostLossUiTimer = null;
matsumotoRaidCoop.hostLossDeadline = 0;
matsumotoRaidCoop.hostLossOriginalHostId = null;
matsumotoRaidCoop.hostLossRemainingMs = null;
matsumotoRaidCoop.hostReconnectStarted = false;
matsumotoRaidCoop.hostLossMigrating = false;
matsumotoRaidCoop.bossCpuStarted = false;
matsumotoRaidCoop.actionDeadline = null;

matsumotoRaidCoop.clearHostLossTimers = function() {
  if (this.hostLossTimer) clearTimeout(this.hostLossTimer);
  if (this.hostLossUiTimer) clearInterval(this.hostLossUiTimer);
  this.hostLossTimer = null;
  this.hostLossUiTimer = null;
  this.hostLossDeadline = 0;
};

matsumotoRaidCoop.updateHostLossUi = function() {
  if (!this.hostLossPaused) return;
  const remain = Math.max(0, Math.ceil((this.hostLossDeadline - Date.now()) / 1000));
  const status = document.getElementById("raid-coop-status");
  const timer = document.getElementById("raid-coop-timer");
  if (status) status.textContent = "作成者の通信復帰を待っています";
  if (timer) timer.textContent = "復帰期限まで " + remain + " 秒";
};

matsumotoRaidCoop.pauseForHostLoss = function(role, deadline) {
  if (!this.active || !this.state || this.finalized || this.hostLossPaused) return false;
  this.hostLossPaused = true;
  this.hostLossRole = role === "host" ? "host" : "guest";
  this.hostLossOriginalHostId = this.state.hostId || matsumotoRaid.hostPlayerId ||
    matsumotoRaid.players.find(player => player.isHost)?.id || this.state.players[0]?.id || null;
  this.hostLossDeadline = Number(deadline) > Date.now() ? Number(deadline) : Date.now() + 60000;
  if (this.localTurnActive && Number.isFinite(Number(this.actionDeadline))) {
    this.hostLossRemainingMs = Math.max(0, Number(this.actionDeadline) - Date.now());
  } else {
    this.hostLossRemainingMs = null;
  }
  this.stopActionTimer();
  battle.actionLocked = true;
  battle.currentSide = "raid-wait";
  battle.render();
  this.updateHostLossUi();
  this.hostLossUiTimer = setInterval(() => this.updateHostLossUi(), 250);
  this.hostLossTimer = setTimeout(() => this.handleHostLossExpired(), Math.max(0, this.hostLossDeadline - Date.now()));
  return true;
};

matsumotoRaidCoop.onHostTransportLost = function() {
  if (!this.active || this.finalized || matsumotoRaid.isHost) return false;
  this.pauseForHostLoss("guest");
  if (!this.hostReconnectStarted && matsumotoRaid.mode === "guest" && matsumotoRaid.peer && !matsumotoRaid.conn?.open) {
    this.hostReconnectStarted = true;
    this.reconnectTransferredGuest(0);
  }
  const status = document.getElementById("raid-room-status");
  if (status) status.textContent = "作成者の通信切断を検知しました。60秒間、戦闘を一時停止します。";
  return true;
};

matsumotoRaidCoop.pauseHostForSignallingLoss = function(peer) {
  if (!matsumotoRaid.isHost || !this.active || this.finalized || this.hostLossPaused) return;
  const deadline = Date.now() + 60000;
  const boss = this.serializeBoss();
  if (boss) {
    this.state.bossState = boss;
    this.state.bossHp = Number(boss.active.hp);
  }
  this.pauseForHostLoss("host", deadline);
  this.sendToAll({ type: "RAID_COOP_HOST_PAUSE", deadline, state: this.clone(this.state) });
  try { peer?.reconnect?.(); } catch (error) {}
};

matsumotoRaidCoop.resumeRaidActionTimer = function(remainingMs) {
  this.stopActionTimer();
  if (!this.actionTime()) return;
  const ms = Math.max(0, Number(remainingMs));
  if (ms <= 0) {
    this.expirePlayerTurn();
    return;
  }
  const deadline = Date.now() + ms;
  this.actionDeadline = deadline;
  this.actionTimer = setInterval(() => {
    const remain = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    const node = document.getElementById("raid-coop-timer");
    if (node) node.textContent = "残り " + remain + " 秒";
    if (remain <= 0) {
      this.stopActionTimer();
      if (this.localTurnActive) this.expirePlayerTurn();
    }
  }, 250);
};

matsumotoRaidCoop.resumeAfterHostRestored = function(state, hostChanged = false) {
  if (!this.active || !this.hostLossPaused) return false;
  const remaining = this.hostLossRemainingMs;
  this.clearHostLossTimers();
  this.hostLossPaused = false;
  this.hostLossRole = null;
  this.hostReconnectStarted = false;
  this.hostLossOriginalHostId = null;
  this.hostLossRemainingMs = null;
  battle.actionLocked = false;
  battle.over = false;
  if (state && this._hostLossOriginalApplyState) {
    if (hostChanged && state.hostId) matsumotoRaid.hostPlayerId = String(state.hostId);
    this._hostLossOriginalApplyState.call(this, state);
  }
  if (this.state?.phase === "player" && this.state.currentPlayerId === this.localPlayerId &&
      this.isAlive(this.localPlayerId) && this.localTurnActive) {
    battle.currentSide = "player";
    battle.actionLocked = false;
    if (Number.isFinite(Number(remaining))) this.resumeRaidActionTimer(remaining);
  } else if (this.state?.phase === "boss" && this.state.bossTargetId === this.localPlayerId &&
      this.isAlive(this.localPlayerId) && this.bossActionInProgress) {
    battle.currentSide = "opp";
    battle.actionLocked = false;
    setTimeout(() => {
      if (this.active && !this.hostLossPaused && this.bossActionInProgress &&
          battle.currentSide === "opp" && !this.bossCpuStarted) battle.runCpuTurn();
    }, 800);
  } else {
    if (this.localTurnActive && this.state?.currentPlayerId !== this.localPlayerId) this.localTurnActive = false;
    if (this.bossActionInProgress && this.state?.bossTargetId !== this.localPlayerId) this.bossActionInProgress = false;
    battle.currentSide = "raid-wait";
    battle.actionLocked = true;
  }
  battle.render();
  this.renderToolbar();
  return true;
};

matsumotoRaidCoop.resumeHostAfterReconnect = function() {
  if (!matsumotoRaid.isHost || !this.active || !this.hostLossPaused) return;
  const boss = this.serializeBoss();
  if (boss) {
    this.state.bossState = boss;
    this.state.bossHp = Number(boss.active.hp);
  }
  const state = this.clone(this.state);
  this.resumeAfterHostRestored(state, false);
  this.sendToAll({ type: "RAID_COOP_HOST_RESUME", state });
  this.publishState();
  ui.toast("作成者の通信が復帰しました。レイドを再開します。");
};

matsumotoRaidCoop.transferHostAfterUnexpectedDisconnect = function() {
  if (!matsumotoRaid.isHost || !this.active || !this.state || this.hostLossMigrating) return;
  const oldHostId = this.localPlayerId || matsumotoRaid.playerId;
  const successor = selectRaidHostSuccessor(this.state, oldHostId, matsumotoRaid.players);
  if (!successor) {
    this.clearHostLossTimers();
    this.finishRaid("lose");
    return;
  }
  const copy = this.clone(this.state);
  const boss = this.serializeBoss();
  if (boss) {
    copy.bossState = boss;
    copy.bossHp = Number(boss.active.hp);
  }
  const nextState = transferRaidHostState(copy, oldHostId, "disconnect", Math.random());
  nextState.hostId = successor.id;
  const players = matsumotoRaid.players.map(player => ({
    ...player,
    connected: false,
    ready: false,
    isHost: player.id === successor.id
  }));
  const packet = {
    type: "RAID_COOP_HOST_MIGRATE",
    reason: "disconnect",
    newHostId: successor.id,
    roomCode: matsumotoRaid.roomCode,
    state: nextState,
    players,
    settings: this.clone(matsumotoRaid.settings),
    chatMessages: this.clone(matsumotoRaid.chatMessages)
  };
  this.hostLossMigrating = true;
  this.clearHostLossTimers();
  this.sendToAll(packet);
  this.state = nextState;
  this.localTurnActive = false;
  this.bossActionInProgress = false;
  this.stopActionTimer();
  battle.actionLocked = true;
  battle.currentSide = "raid-spectator";
  battle.render();
  this.hostLossPaused = false;
  this.hostLossRole = null;
  matsumotoRaid.isHost = false;
  matsumotoRaid.mode = "former-host";
  const peer = matsumotoRaid.peer;
  matsumotoRaid.peer = null;
  try { peer?.destroy?.(); } catch (error) {}
  ui.toast("60秒以内に通信が復帰しなかったため、作成者権限を次のプレイヤーに引き継ぎました。観戦状態に移行します。");
};

matsumotoRaidCoop.promoteToSuccessorAfterHostLoss = function() {
  if (!this.active || !this.state || matsumotoRaid.isHost) return false;
  const oldHostId = this.state.hostId || matsumotoRaid.hostPlayerId ||
    matsumotoRaid.players.find(player => player.isHost)?.id || this.hostLossOriginalHostId ||
    this.state.players[0]?.id;
  const successor = selectRaidHostSuccessor(this.state, oldHostId, matsumotoRaid.players);
  if (!successor) {
    this.clearHostLossTimers();
    this.finishLocalResult("lose", []);
    return false;
  }
  if (successor.id !== this.localPlayerId) {
    const status = document.getElementById("raid-coop-status");
    if (status) status.textContent = "参加順で次のプレイヤーが作成者を引き継ぐのを待っています。";
    return false;
  }
  const copy = this.clone(this.state);
  const boss = this.serializeBoss();
  if (boss) {
    copy.bossState = boss;
    copy.bossHp = Number(boss.active.hp);
  }
  const nextState = transferRaidHostState(copy, oldHostId, "disconnect", Math.random());
  nextState.hostId = successor.id;
  const players = matsumotoRaid.players.map(player => ({
    ...player,
    connected: player.id === this.localPlayerId,
    ready: false,
    isHost: player.id === successor.id
  }));
  const message = {
    type: "RAID_COOP_HOST_MIGRATE",
    reason: "disconnect",
    newHostId: successor.id,
    roomCode: matsumotoRaid.roomCode,
    state: nextState,
    players,
    settings: this.clone(matsumotoRaid.settings),
    chatMessages: this.clone(matsumotoRaid.chatMessages)
  };
  this.clearHostLossTimers();
  this.hostLossPaused = false;
  this.hostLossRole = null;
  this.hostReconnectStarted = false;
  this.receiveHostMigration(message);
  ui.toast("作成者の通信が60秒間復帰しなかったため、あなたが新しい作成者になりました。");
  return true;
};

matsumotoRaidCoop.handleHostLossExpired = function() {
  if (!this.hostLossPaused || !this.active || this.finalized) return;
  this.clearHostLossTimers();
  if (this.hostLossRole === "host" && matsumotoRaid.isHost) {
    this.transferHostAfterUnexpectedDisconnect();
    return;
  }
  this.promoteToSuccessorAfterHostLoss();
  if (!matsumotoRaid.isHost && this.hostLossPaused && !matsumotoRaid.conn?.open) {
    const status = document.getElementById("raid-coop-status");
    if (status) status.textContent = "新しい作成者の通信を待っています。";
    if (!this.hostReconnectStarted && matsumotoRaid.mode === "guest") {
      this.hostReconnectStarted = true;
      this.reconnectTransferredGuest(0);
    }
  }
};

matsumotoRaidCoop.pauseGuestForHostPacket = function(message) {
  if (message.state?.hostId) matsumotoRaid.hostPlayerId = String(message.state.hostId);
  if (message.state) {
    this.state = this.clone(message.state);
    if (message.state.bossState) this.applyBossState(message.state.bossState);
  }
  this.pauseForHostLoss("guest", message.deadline);
  const oldConnection = matsumotoRaid.conn;
  matsumotoRaid.conn = null;
  if (oldConnection?.open) {
    try { oldConnection.close(); } catch (error) {}
  }
  this.onHostTransportLost("host-pause");
};

matsumotoRaidCoop.watchRaidHostPeer = function(peer) {
  if (!peer || peer.__matsumotoRaidHostWatch) return;
  peer.__matsumotoRaidHostWatch = true;
  peer.on("disconnected", () => {
    if (matsumotoRaid.isHost && this.active && !this.hostLossMigrating) this.pauseHostForSignallingLoss(peer);
  });
  peer.on("open", () => {
    if (!matsumotoRaid.isHost) return;
    matsumotoRaid.hostPlayerId = this.localPlayerId || matsumotoRaid.playerId;
    if (this.active && this.hostLossPaused && this.hostLossRole === "host") this.resumeHostAfterReconnect();
  });
  peer.on("close", () => {
    if (matsumotoRaid.isHost && this.active && !this.hostLossMigrating) this.pauseHostForSignallingLoss(peer);
  });
  peer.on("error", error => {
    if (!matsumotoRaid.isHost || !this.active || this.hostLossMigrating) return;
    if (["network", "server-error", "socket-error", "webrtc"].includes(error?.type)) this.pauseHostForSignallingLoss(peer);
  });
};

const originalStartRaidActionTimerForHostLoss = matsumotoRaidCoop.startActionTimer.bind(matsumotoRaidCoop);
matsumotoRaidCoop.startActionTimer = function() {
  const seconds = this.actionTime();
  this.actionDeadline = seconds ? Date.now() + seconds * 1000 : null;
  return originalStartRaidActionTimerForHostLoss();
};
const originalBeginRaidBossActionForHostLoss = matsumotoRaidCoop.beginBossAction.bind(matsumotoRaidCoop);
matsumotoRaidCoop.beginBossAction = function() {
  this.bossCpuStarted = false;
  return originalBeginRaidBossActionForHostLoss();
};
const originalRunRaidBossCpuForHostLoss = battle.runCpuTurn.bind(battle);
battle.runCpuTurn = function(...args) {
  if (matsumotoRaidCoop.active && matsumotoRaidCoop.bossActionInProgress) matsumotoRaidCoop.bossCpuStarted = true;
  return originalRunRaidBossCpuForHostLoss(...args);
};

const originalCoopApplyStateForHostLoss = matsumotoRaidCoop.applyState.bind(matsumotoRaidCoop);
matsumotoRaidCoop._hostLossOriginalApplyState = originalCoopApplyStateForHostLoss;
matsumotoRaidCoop.applyState = function(state) {
  const oldHostId = this.hostLossOriginalHostId || this.state?.hostId || matsumotoRaid.hostPlayerId;
  const hostChanged = this.hostLossPaused && state?.hostId && oldHostId && state.hostId !== oldHostId;
  if (!hostChanged) return originalCoopApplyStateForHostLoss(state);

  const remaining = this.hostLossRemainingMs;
  this.clearHostLossTimers();
  this.hostLossPaused = false;
  this.hostLossRole = null;
  this.hostReconnectStarted = false;
  this.hostLossOriginalHostId = null;
  this.hostLossRemainingMs = null;
  matsumotoRaid.hostPlayerId = String(state.hostId);
  battle.actionLocked = false;
  if (this.localTurnActive && (state.phase !== "player" || state.currentPlayerId !== this.localPlayerId)) this.localTurnActive = false;
  if (this.bossActionInProgress && (state.phase !== "boss" || state.bossTargetId !== this.localPlayerId)) this.bossActionInProgress = false;
  const result = originalCoopApplyStateForHostLoss(state);
  if (this.localTurnActive && state.phase === "player" && state.currentPlayerId === this.localPlayerId) {
    battle.currentSide = "player";
    battle.actionLocked = false;
    if (Number.isFinite(Number(remaining))) this.resumeRaidActionTimer(remaining);
  } else if (this.bossActionInProgress && state.phase === "boss" && state.bossTargetId === this.localPlayerId) {
    battle.currentSide = "opp";
    battle.actionLocked = false;
    setTimeout(() => {
      if (this.active && !this.hostLossPaused && this.bossActionInProgress &&
          battle.currentSide === "opp" && !this.bossCpuStarted) battle.runCpuTurn();
    }, 800);
  }
  return result;
};

const originalCoopGuestPacketForHostLoss = matsumotoRaidCoop.handleGuestPacket.bind(matsumotoRaidCoop);
matsumotoRaidCoop.handleGuestPacket = function(message) {
  if (message?.type === "RAID_COOP_HOST_PAUSE") {
    this.pauseGuestForHostPacket(message);
    return;
  }
  if (message?.type === "RAID_COOP_HOST_RESUME") {
    this.resumeAfterHostRestored(message.state, false);
    return;
  }
  if (message?.type === "RAID_COOP_HOST_MIGRATE") {
    this.clearHostLossTimers();
    this.hostLossPaused = false;
    this.hostLossRole = null;
    this.hostReconnectStarted = false;
  }
  return originalCoopGuestPacketForHostLoss(message);
};

const originalReceiveHostMigrationForHostLoss = matsumotoRaidCoop.receiveHostMigration.bind(matsumotoRaidCoop);
matsumotoRaidCoop.receiveHostMigration = function(message) {
  this.clearHostLossTimers();
  this.hostLossPaused = false;
  this.hostLossRole = null;
  this.hostReconnectStarted = false;
  matsumotoRaid.hostPlayerId = String(message?.newHostId || "");
  if (message?.state && message.newHostId) message.state.hostId = String(message.newHostId);
  return originalReceiveHostMigrationForHostLoss(message);
};

const originalLobbyGuestMessageForHostLoss = matsumotoRaid.handleGuestMessage.bind(matsumotoRaid);
matsumotoRaid.handleGuestMessage = message => {
  originalLobbyGuestMessageForHostLoss(message);
  if (message?.type === "RAID_STATE") {
    const host = matsumotoRaid.players.find(player => player.isHost);
    if (host) matsumotoRaid.hostPlayerId = host.id;
  }
};

const originalLobbyHostMessageForHostLoss = matsumotoRaid.handleHostMessage.bind(matsumotoRaid);
matsumotoRaid.handleHostMessage = (connection, message) => {
  originalLobbyHostMessageForHostLoss(connection, message);
  if (message?.type === "RAID_HELLO" && matsumotoRaidCoop.active && matsumotoRaid.isHost) {
    const player = matsumotoRaidCoop.findPlayer(connection?.peer);
    if (player) player.connected = true;
    if (matsumotoRaidCoop.hostLossPaused && matsumotoRaidCoop.hostLossRole === "host") {
      matsumotoRaidCoop.resumeHostAfterReconnect();
    } else {
      try {
        connection.send({ type: "RAID_COOP_HOST_RESUME", state: matsumotoRaidCoop.clone(matsumotoRaidCoop.state) });
      } catch (error) {}
      matsumotoRaidCoop.publishState();
    }
  }
};

const originalReceiveHostMigrationForHostPeerWatch = matsumotoRaid.openHostPeer.bind(matsumotoRaid);
matsumotoRaid.openHostPeer = function() {
  originalReceiveHostMigrationForHostPeerWatch();
  matsumotoRaidCoop.watchRaidHostPeer(this.peer);
};
const originalOpenTransferredHostPeerForHostWatch = matsumotoRaidCoop.openTransferredHostPeer.bind(matsumotoRaidCoop);
matsumotoRaidCoop.openTransferredHostPeer = function(attempt) {
  originalOpenTransferredHostPeerForHostWatch(attempt);
  matsumotoRaidCoop.watchRaidHostPeer(matsumotoRaid.migrationPeer);
};

const originalStartHostRaidForHostIdentity = matsumotoRaidCoop.startHostBattle.bind(matsumotoRaidCoop);
matsumotoRaidCoop.startHostBattle = function() {
  const result = originalStartHostRaidForHostIdentity();
  if (this.active && this.state && matsumotoRaid.isHost) {
    this.state.hostId = this.localPlayerId || matsumotoRaid.playerId;
    matsumotoRaid.hostPlayerId = this.state.hostId;
    this.publishState();
  }
  return result;
};
`;

export function patchMatsumotoRaidHostDisconnect(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;
  const anchor = "    window.addEventListener('DOMContentLoaded', () => {";
  const first = html.indexOf(anchor);
  const second = first < 0 ? -1 : html.indexOf(anchor, first + anchor.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one host disconnect runtime anchor; found ' + count + '.');
  const patched = html.replace(anchor, HOST_DISCONNECT_RUNTIME + '\\n\\n' + anchor);
  return patched.replace('</head>', '<meta name="matsumoto-raid-host-disconnect" content="' + PATCH_MARKER + '"></head>');
}

export { PATCH_MARKER };
