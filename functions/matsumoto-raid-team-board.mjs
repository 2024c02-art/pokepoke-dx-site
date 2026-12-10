const PATCH_MARKER = 'Matsumoto Raid teammate board visibility patch v1';
const CHAT_PANEL_ANCHOR = '      <div class="rounded-xl bg-white/10 p-2 space-y-1"><div class="text-[10px] font-black text-violet-200">協力チャット（生存プレイヤーのみ）</div>';
const RUNTIME_ANCHOR = 'const previousRaidGuestChat = matsumotoRaidCoop.handleGuestPacket.bind(matsumotoRaidCoop);';
const BATTLE_RENDER_ANCHOR = 'battle.render = function() { const result = matsumotoRaidCoop.originalRender.call(this); if (matsumotoRaidCoop.active) { const setup = document.getElementById("btn-setup-ready"); if (setup && this.phase === "setup" && this.localSetupReady) { setup.disabled = true; setup.textContent = "全員の初期配置を待っています..."; } matsumotoRaidCoop.updateWaitBanner(); matsumotoRaidCoop.renderToolbar(); } return result; };';

export function normalizeRaidPlayerBoardSnapshot(field, cardMap) {
  if (!field || typeof field !== 'object' || Array.isArray(field) ||
      !cardMap || typeof cardMap !== 'object' || Array.isArray(cardMap)) return null;
  const validEnergyTypes = new Set(['Grass', 'Fire', 'Water', 'Lightning', 'Psychic', 'Fighting', 'Darkness', 'Metal', 'Colorless', 'Dragon']);
  const normalizePokemon = raw => {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw) ||
        typeof raw.cardId !== 'string' || raw.cardId.length > 100) return null;
    const card = cardMap[raw.cardId];
    if (!card || card.category !== 'Pokemon') return null;
    const hp = Number(raw.hp);
    const maxHp = Number(raw.maxHp);
    if (!Number.isInteger(hp) || !Number.isInteger(maxHp) || maxHp < 1 || maxHp > 2000 || hp < 0 || hp > maxHp) return null;
    if (!Array.isArray(raw.energies) || raw.energies.length > 30 ||
        raw.energies.some(type => !validEnergyTypes.has(type))) return null;
    const tool = raw.tool == null ? null :
      (typeof raw.tool === 'string' && raw.tool.length <= 100 &&
       cardMap[raw.tool]?.category === 'Trainer' && cardMap[raw.tool]?.subType === 'Tool' ? raw.tool : undefined);
    if (tool === undefined) return null;
    const validStatus = ['Asleep', 'Paralyzed', 'Confused'];
    const validStatusEffects = ['Poisoned', 'Burned'];
    const status = validStatus.includes(raw.status) ? raw.status : null;
    const statusEffects = Array.isArray(raw.statusEffects)
      ? [...new Set(raw.statusEffects.filter(value => validStatusEffects.includes(value)))].slice(0, 2)
      : [];
    const under = Array.isArray(raw.under)
      ? raw.under.filter(id => typeof id === 'string' && cardMap[id]?.category === 'Pokemon').slice(0, 2)
      : [];
    return {
      cardId: raw.cardId,
      hp,
      maxHp,
      energies: [...raw.energies],
      tool,
      status,
      statusEffects,
      under
    };
  };
  const active = field.active == null ? null : normalizePokemon(field.active);
  const bench = Array.isArray(field.bench)
    ? field.bench.slice(0, 3).map(normalizePokemon).filter(Boolean)
    : [];
  return { active, bench };
}

const TEAM_BOARD_MARKUP = [
  '      <div id="raid-coop-team-board-panel" class="rounded-xl bg-white/10 p-2 space-y-2">',
  '        <div class="flex items-center justify-between gap-2">',
  '          <div class="text-[10px] font-black text-violet-200">味方の盤面</div>',
  '          <button id="raid-coop-board-toggle" type="button" onclick="matsumotoRaidCoop.toggleTeamBoard()" aria-expanded="false" class="rounded-lg bg-violet-700 hover:bg-violet-600 px-3 py-1.5 text-[10px] font-black text-white">味方の盤面を表示</button>',
  '        </div>',
  '        <div id="raid-coop-team-board" class="hidden grid grid-cols-1 sm:grid-cols-2 gap-2"></div>',
  '      </div>'
].join('\n');

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

function buildRuntimeSource() {
  const helperSource = '(' + normalizeRaidPlayerBoardSnapshot.toString() + ')';
  return [
    'const normalizeRaidTeamBoardSnapshot = ' + helperSource + ';',
    'matsumotoRaidCoop.lastPublishedTeamFieldSignature = "";',
    'matsumotoRaidCoop.normalizeTeamField = function(field) { return normalizeRaidTeamBoardSnapshot(field, CARD_MAP); };',
    'matsumotoRaidCoop.serializeLocalTeamField = function() {',
    '  const snapshotPokemon = inst => inst ? ({ cardId: inst.cardId, hp: inst.hp, maxHp: inst.maxHp, energies: Array.isArray(inst.energies) ? [...inst.energies] : [], tool: inst.tool || null, status: inst.status || null, statusEffects: Array.isArray(inst.statusEffects) ? [...inst.statusEffects] : [], under: Array.isArray(inst.under) ? [...inst.under] : [] }) : null;',
    '  return this.normalizeTeamField({ active: snapshotPokemon(battle.p?.active), bench: (battle.p?.bench || []).slice(0, 3).map(snapshotPokemon) }) || { active: null, bench: [] };',
    '};',
    'matsumotoRaidCoop.publishLocalTeamField = function(force = false) {',
    '  if (!this.active || !this.state || !this.localPlayerId || !this.isAlive(this.localPlayerId)) return;',
    '  const field = this.serializeLocalTeamField();',
    '  const signature = JSON.stringify(field);',
    '  if (!force && signature === this.lastPublishedTeamFieldSignature) return;',
    '  this.lastPublishedTeamFieldSignature = signature;',
    '  this.sendToHost({ type: "RAID_COOP_FIELD_UPDATE", field });',
    '};',
    'matsumotoRaidCoop.toggleTeamBoard = function() {',
    '  const panel = document.getElementById("raid-coop-team-board");',
    '  const button = document.getElementById("raid-coop-board-toggle");',
    '  if (!panel || !button) return;',
    '  const opening = panel.classList.contains("hidden");',
    '  panel.classList.toggle("hidden", !opening);',
    '  button.setAttribute("aria-expanded", opening ? "true" : "false");',
    '  button.textContent = opening ? "味方の盤面を閉じる" : "味方の盤面を表示";',
    '};',
    'matsumotoRaidCoop.renderTeamPokemon = function(pokemon, positionLabel) {',
    '  const card = pokemon && CARD_MAP[pokemon.cardId];',
    '  if (!card) return "";',
    '  const cardId = pokemon.cardId;',
    '  const statusNames = { Asleep: "ねむり", Paralyzed: "マヒ", Confused: "こんらん", Poisoned: "どく", Burned: "やけど" };',
    '  const statuses = [pokemon.status, ...(pokemon.statusEffects || [])].filter(Boolean).map(status => statusNames[status] || status);',
    '  const energyHtml = (pokemon.energies || []).map(type => renderTypeBadgeSvg(type, 13)).join("");',
    '  const toolCard = pokemon.tool ? CARD_MAP[pokemon.tool] : null;',
    '  const toolName = toolCard ? getCardDisplayName(toolCard) : "";',
    '  const inspect = "ui.openCardModal(CARD_MAP[\\\"" + cardId + "\\\"] )";',
    '  return "<div class=\\\"rounded-xl bg-slate-950/35 border border-white/10 p-2 flex gap-2 min-w-0\\\">" +',
    '    "<div class=\\\"w-[62px] h-[88px] overflow-hidden shrink-0\\\"><div style=\\\"width:112px;height:160px;transform:scale(.55);transform-origin:top left\\\">" +',
    '  const inspect = ["ui.openCardModal(CARD_MAP[", String.fromCharCode(39), cardId, String.fromCharCode(39), "])"].join("");',
    '    ui.renderMiniCard(cardId, { onClick: inspect }) +',
    '    "</div></div>" +',
    '    "<div class=\\\"min-w-0 flex-1 text-[10px] text-violet-50 space-y-1\\\">" +',
    '    "<div class=\\\"font-black text-violet-200\\\">" + escapeHtml(positionLabel) + "</div>" +',
    '    "<div class=\\\"font-black text-white truncate\\\">" + escapeHtml(getCardDisplayName(card)) + "</div>" +',
    '    "<div class=\\\"font-black tabular-nums\\\">HP " + pokemon.hp + "/" + pokemon.maxHp + "</div>" +',
    '    "<div class=\\\"flex flex-wrap gap-0.5 items-center\\\">" + (energyHtml || "<span class=\\\"text-violet-300/70\\\">エネルギーなし</span>") + "</div>" +',
    '    (statuses.length ? "<div class=\\\"text-rose-200 font-bold\\\">" + escapeHtml(statuses.join("・")) + "</div>" : "") +',
    '    (toolName ? "<div class=\\\"truncate text-amber-200\\\">どうぐ：" + escapeHtml(toolName) + "</div>" : "") +',
    '    "</div></div>";',
    '};',
    'matsumotoRaidCoop.renderTeamBoard = function() {',
    '  const board = document.getElementById("raid-coop-team-board");',
    '  if (!board || !this.active || !this.state) return;',
    '  board.innerHTML = this.state.players.map(player => {',
    '    const field = this.normalizeTeamField(player.field) || { active: null, bench: [] };',
    '    const members = [];',
    '    if (field.active) members.push(this.renderTeamPokemon(field.active, "バトル場"));',
    '    field.bench.forEach((pokemon, index) => members.push(this.renderTeamPokemon(pokemon, "ベンチ " + (index + 1))));',
    '    if (!members.length && player.activeName) members.push("<div class=\\\"col-span-full rounded-lg bg-slate-950/25 p-2 text-[10px] font-bold text-violet-100\\\">" + escapeHtml(player.activeName) + "　HP " + escapeHtml(String(player.activeHp ?? "—")) + "/" + escapeHtml(String(player.activeMaxHp ?? "—")) + "　ベンチ " + Math.max(0, Math.min(3, Number(player.benchCount) || 0)) + "匹</div>");',
    '    if (!members.length) members.push("<div class=\\\"col-span-full text-[10px] text-violet-200/70 py-2\\\">盤面情報を待っています</div>");',
    '    const name = escapeHtml(player.name || "プレイヤー") + (player.id === this.localPlayerId ? "（あなた）" : "");',
    '    const stateLabel = !player.alive ? (player.withdrawn ? "自主退出" : "脱落") : (this.state.currentPlayerId === player.id && this.state.phase === "player" ? "行動中" : (this.state.bossTargetId === player.id && this.state.phase === "boss" ? "ボス攻撃対象" : "参加中"));',
    '    return "<section class=\\\"rounded-xl bg-white/5 border border-white/10 p-2 min-w-0\\\"><div class=\\\"flex items-center justify-between gap-2 mb-2\\\"><b class=\\\"text-[11px] text-white truncate\\\">" + name + "</b><span class=\\\"text-[9px] font-black " + (player.alive ? "text-emerald-300" : "text-rose-300") + "\\\">" + stateLabel + "</span></div><div class=\\\"grid grid-cols-2 gap-1.5\\\">" + members.join("") + "</div></section>";',
    '  }).join("");',
    '};',
    'const previousRaidTeamBoardStart = matsumotoRaidCoop.startLocalBattle.bind(matsumotoRaidCoop);',
    'matsumotoRaidCoop.startLocalBattle = function(payload) { this.lastPublishedTeamFieldSignature = ""; return previousRaidTeamBoardStart(payload); };',
    'const previousRaidTeamBoardHostPacket = matsumotoRaidCoop.handleHostPacket.bind(matsumotoRaidCoop);',
    'matsumotoRaidCoop.handleHostPacket = function(senderId, message) {',
    '  if (message?.type === "RAID_COOP_FIELD_UPDATE") {',
    '    if (!matsumotoRaid.isHost || !this.active || !this.state) return;',
    '    const player = this.findPlayer(senderId);',
    '    if (!player || !player.alive) return;',
    '    const field = this.normalizeTeamField(message.field);',
    '    if (!field) return;',
    '    if (JSON.stringify(field) === JSON.stringify(player.field || { active: null, bench: [] })) return;',
    '    player.field = field;',
    '    player.activeName = field.active ? getCardDisplayName(CARD_MAP[field.active.cardId]) : "";',
    '    player.activeHp = field.active ? field.active.hp : null;',
    '    player.activeMaxHp = field.active ? field.active.maxHp : null;',
    '    player.benchCount = field.bench.length;',
    '    this.publishState();',
    '    return;',
    '  }',
    '  return previousRaidTeamBoardHostPacket(senderId, message);',
    '};',
    'const previousRaidTeamBoardApplyState = matsumotoRaidCoop.applyState.bind(matsumotoRaidCoop);',
    'matsumotoRaidCoop.applyState = function(state) {',
    '  if (state && Array.isArray(state.players)) { state = this.clone(state); state.players = state.players.map(player => ({ ...player, field: this.normalizeTeamField(player.field) || { active: null, bench: [] } })); }',
    '  return previousRaidTeamBoardApplyState(state);',
    '};',
    'const previousRaidTeamBoardToolbar = matsumotoRaidCoop.renderToolbar.bind(matsumotoRaidCoop);',
    'matsumotoRaidCoop.renderToolbar = function() { const result = previousRaidTeamBoardToolbar(); this.renderTeamBoard(); return result; };',
    'const previousRaidTeamBoardRender = battle.render;',
    'battle.render = function() { const result = previousRaidTeamBoardRender.call(this); if (matsumotoRaidCoop.active) matsumotoRaidCoop.publishLocalTeamField(); return result; };'
  ].join('\n');
}

export function patchMatsumotoRaidTeamBoard(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;
  let patched = replaceExactlyOnce(html, CHAT_PANEL_ANCHOR, TEAM_BOARD_MARKUP + '\n' + CHAT_PANEL_ANCHOR, 'teammate board toolbar panel');
  patched = replaceExactlyOnce(patched, RUNTIME_ANCHOR, buildRuntimeSource() + '\n\n' + RUNTIME_ANCHOR, 'teammate board runtime');
  patched = replaceExactlyOnce(patched, BATTLE_RENDER_ANCHOR,
    BATTLE_RENDER_ANCHOR.replace('matsumotoRaidCoop.renderToolbar();', 'matsumotoRaidCoop.renderToolbar(); matsumotoRaidCoop.publishLocalTeamField();'),
    'battle field live-sync hook');
  return patched.replace('</head>', '<meta name="matsumoto-raid-team-board" content="' + PATCH_MARKER + '"></head>');
}

export { PATCH_MARKER };