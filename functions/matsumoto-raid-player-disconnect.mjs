const PATCH_MARKER = 'Matsumoto Raid participant 60-second reconnect patch v1';

export function expireRaidParticipantState(state, playerId, randomValue = 0) {
  if (!state || !Array.isArray(state.players) || !Array.isArray(state.order)) {
    throw new TypeError('A raid state with players and an action order is required.');
  }
  const next = JSON.parse(JSON.stringify(state));
  const id = String(playerId || '');
  const disconnected = next.players.find(player => player && player.id === id);
  if (!disconnected || disconnected.alive !== true) return next;

  disconnected.alive = false;
  disconnected.connected = false;
  disconnected.ready = false;
  disconnected.fieldReady = false;
  disconnected.withdrawn = false;

  const living = next.players.filter(player => player && player.alive === true);
  const livingIds = new Set(living.map(player => player.id));
  const previousOrder = [...next.order];
  next.order = previousOrder.filter(playerId => livingIds.has(playerId));

  if (!living.length) {
    next.phase = 'finished';
    next.result = 'lose';
    next.currentPlayerId = null;
    next.bossTargetId = null;
    next.turnIndex = -1;
    next.order = [];
    return next;
  }

  if (next.phase === 'player' && next.currentPlayerId === id) {
    const currentIndex = previousOrder.indexOf(id);
    const following = currentIndex < 0
      ? null
      : previousOrder.slice(currentIndex + 1).find(playerId => livingIds.has(playerId));
    if (following) {
      next.currentPlayerId = following;
      next.turnIndex = next.order.indexOf(following);
      next.bossTargetId = null;
      next.phase = 'player';
    } else {
      next.phase = 'boss';
      next.currentPlayerId = null;
      next.bossTargetId = null;
      next.turnIndex = next.order.length;
    }
    return next;
  }

  if (next.phase === 'player') {
    next.turnIndex = Math.max(0, next.order.indexOf(next.currentPlayerId));
  } else if (next.phase === 'boss' && next.bossTargetId === id) {
    const normalized = Math.max(0, Math.min(0.999999999, Number(randomValue) || 0));
    next.bossTargetId = living[Math.floor(normalized * living.length)].id;
    next.turnIndex = next.order.length;
  } else if (next.phase === 'field-setup' && living.every(player => player.fieldReady === true)) {
    next.phase = 'order';
    next.order = living.map(player => player.id);
    next.turnIndex = -1;
    next.currentPlayerId = null;
    next.bossTargetId = null;
  } else if (next.phase === 'order') {
    next.turnIndex = -1;
    next.currentPlayerId = null;
    next.bossTargetId = null;
  }

  return next;
}

const PLAYER_DISCONNECT_RUNTIME = [
  '/* Matsumoto Raid participant 60-second reconnect patch v1 */',
  'matsumotoRaidCoop.participantDisconnectTimers = new Map();',
  'matsumotoRaidCoop.clearParticipantDisconnectTimer = function(playerId) {',
  '  const id = String(playerId || \"\"); const timer = this.participantDisconnectTimers.get(id);',
  '  if (timer) clearTimeout(timer); this.participantDisconnectTimers.delete(id);',
  '};',
  'matsumotoRaidCoop.clearParticipantDisconnectTimers = function() {',
  '  for (const timer of this.participantDisconnectTimers.values()) clearTimeout(timer);',
  '  this.participantDisconnectTimers.clear();',
  '};',
  'matsumotoRaidCoop.handleParticipantTransportLost = function(playerId) {',
  '  const id = String(playerId || \"\");',
  '  if (!matsumotoRaid.isHost || !this.active || !this.state || this.finalized) return false;',
  '  const player = this.findPlayer(id); if (!player || !player.alive) return false;',
  '  player.connected = false;',
  '  const lobbyPlayer = matsumotoRaid.players.find(item => item.id === id || item.peerId === id);',
  '  if (lobbyPlayer) { lobbyPlayer.connected = false; lobbyPlayer.ready = false; }',
  '  if (this.participantDisconnectTimers.has(id)) return true;',
  '  const deadline = Date.now() + 60000;',
  '  const timer = setTimeout(() => this.expireParticipantTransportLoss(id, deadline), 60000);',
  '  this.participantDisconnectTimers.set(id, timer);',
  '  this.publishState(); matsumotoRaid.render();',
  '  return true;',
  '};',
  'matsumotoRaidCoop.expireParticipantTransportLoss = function(playerId, deadline) {',
  '  const id = String(playerId || \"\");',
  '  this.clearParticipantDisconnectTimer(id);',
  '  if (!matsumotoRaid.isHost || !this.active || !this.state || this.finalized) return false;',
  '  const player = this.findPlayer(id);',
  '  if (!player || !player.alive || player.connected === true) return false;',
  '  const previousPhase = this.state.phase;',
  '  this.state = expireRaidParticipantState(this.state, id, Math.random());',
  '  const lobbyPlayer = matsumotoRaid.players.find(item => item.id === id || item.peerId === id);',
  '  if (lobbyPlayer) { lobbyPlayer.connected = false; lobbyPlayer.ready = false; }',
  '  if (this.state.phase === \"finished\" && this.state.result === \"lose\") { this.finishRaid(\"lose\"); return true; }',
  '  if (previousPhase === \"player\" && this.state.phase === \"boss\" && !this.state.bossTargetId) { this.startBossTurn(); return true; }',
  '  this.publishState(); matsumotoRaid.render();',
  '  return true;',
  '};',
  'matsumotoRaidCoop.restoreParticipantTransport = function(playerId) {',
  '  const id = String(playerId || \"\"); this.clearParticipantDisconnectTimer(id);',
  '  const player = this.findPlayer(id);',
  '  if (player && player.alive) player.connected = true;',
  '};',
  '',
  'const originalBindRaidHostConnectionForParticipantRecovery = matsumotoRaid.bindHostConnection.bind(matsumotoRaid);',
  'matsumotoRaid.bindHostConnection = function(connection) {',
  '  if (connection && typeof connection.on === \"function\") {',
  '    connection.on(\"close\", () => {',
  '      if (this.connections.get(connection.peer) === connection) matsumotoRaidCoop.handleParticipantTransportLost(connection.peer);',
  '    });',
  '    connection.on(\"error\", () => {',
  '      if (this.connections.get(connection.peer) === connection) matsumotoRaidCoop.handleParticipantTransportLost(connection.peer);',
  '    });',
  '  }',
  '  return originalBindRaidHostConnectionForParticipantRecovery(connection);',
  '};',
  '',
  'const originalRaidHostMessageForParticipantRecovery = matsumotoRaid.handleHostMessage.bind(matsumotoRaid);',
  'matsumotoRaid.handleHostMessage = (connection, message) => {',
  '  const playerId = String(connection?.peer || message?.playerId || \"\");',
  '  if (message?.type === \"RAID_HELLO\" && matsumotoRaid.isHost && matsumotoRaidCoop.active) {',
  '    matsumotoRaidCoop.restoreParticipantTransport(playerId);',
  '  }',
  '  const result = originalRaidHostMessageForParticipantRecovery(connection, message);',
  '  if (message?.type === \"RAID_HELLO\" && matsumotoRaid.isHost && matsumotoRaidCoop.active) {',
  '    const player = matsumotoRaidCoop.findPlayer(playerId);',
  '    if (player && !player.alive) player.connected = false;',
  '    matsumotoRaidCoop.publishState();',
  '  }',
  '  return result;',
  '};',
  '',
  'const originalRaidApplyStateForParticipantRecovery = matsumotoRaidCoop.applyState.bind(matsumotoRaidCoop);',
  'matsumotoRaidCoop.applyState = function(state) {',
  '  const result = originalRaidApplyStateForParticipantRecovery(state);',
  '  const local = this.findPlayer(this.localPlayerId);',
  '  if (this.active && local && !local.alive) {',
  '    this.localTurnActive = false; this.bossActionInProgress = false; this.stopActionTimer();',
  '    battle.over = false; battle.actionLocked = true; battle.currentSide = \"raid-spectator\"; battle.render();',
  '  }',
  '  return result;',
  '};',
  '',
  'const originalRaidFinishForParticipantRecovery = matsumotoRaidCoop.finishRaid.bind(matsumotoRaidCoop);',
  'matsumotoRaidCoop.finishRaid = function(result) { this.clearParticipantDisconnectTimers(); return originalRaidFinishForParticipantRecovery(result); };',
  'const originalRaidLocalResultForParticipantRecovery = matsumotoRaidCoop.finishLocalResult.bind(matsumotoRaidCoop);',
  'matsumotoRaidCoop.finishLocalResult = function(result, eligibleIds) { this.clearParticipantDisconnectTimers(); return originalRaidLocalResultForParticipantRecovery(result, eligibleIds); };',
  'const originalRaidResetRoomForParticipantRecovery = matsumotoRaid.resetRoom.bind(matsumotoRaid);',
  'matsumotoRaid.resetRoom = function() { matsumotoRaidCoop.clearParticipantDisconnectTimers(); return originalRaidResetRoomForParticipantRecovery(); };'
].join('\n');

export function patchMatsumotoRaidParticipantDisconnect(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;
  let patched = html.replace(
    '  if (attempt >= 20) {',
    '  if (attempt >= 120) {'
  );
  if (patched === html) throw new Error('Expected one guest reconnection retry limit of 20.');
  const anchor = "    window.addEventListener('DOMContentLoaded', () => {";
  const first = patched.indexOf(anchor);
  const second = first < 0 ? -1 : patched.indexOf(anchor, first + anchor.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one participant reconnect runtime anchor; found ' + count + '.');
  patched = patched.replace(anchor, PLAYER_DISCONNECT_RUNTIME + '\n\n' + anchor);
  return patched.replace('</head>', '<meta name="matsumoto-raid-participant-disconnect" content="' + PATCH_MARKER + '"></head>');
}

export { PATCH_MARKER };