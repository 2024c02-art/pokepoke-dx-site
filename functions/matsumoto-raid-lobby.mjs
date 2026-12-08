const PATCH_MARKER = 'Matsumoto Raid lobby runtime patch v1';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

const HOME_BUTTON = [
  '              <button onclick="app.switchScreen(\'lobby\'); matsumotoRaid.open();" class="px-5 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 hover:brightness-110 text-white font-black text-xs sm:text-sm shadow-lg transition active:scale-95">',
  '                松本レイド戦',
  '              </button>'
].join('\n');

const TAB_BUTTON = '        <button onclick="matsumotoRaid.open()" class="lobby-tab px-5 py-2.5 rounded-2xl bg-white text-slate-700 border border-slate-200 text-xs sm:text-sm font-black" data-tab="raid">松本レイド戦</button>';

const RAID_PANEL = [
  '      <!-- 松本レイド戦：ルームロビー -->',
  '      <div id="lobby-panel-raid" class="hidden w-full pocket-glass rounded-3xl p-5 sm:p-6 space-y-5">',
  '        <div class="rounded-2xl bg-gradient-to-r from-violet-950 via-purple-900 to-fuchsia-900 text-white p-5 space-y-2">',
  '          <span class="text-[10px] font-black tracking-widest text-fuchsia-200">CO-OP RAID BATTLE</span>',
  '          <h3 class="text-2xl font-black">松本レイド戦</h3>',
  '          <p class="text-xs text-purple-100">最強カード「松本等しい」に挑むモード。ソロ、または2〜4人で参加できます。</p>',
  '        </div>',
  '        <div id="raid-entry-view" class="grid grid-cols-1 md:grid-cols-2 gap-4">',
  '          <div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">',
  '            <span class="inline-flex px-2.5 py-1 rounded-full bg-violet-100 text-violet-800 text-[10px] font-black">ソロ挑戦</span>',
  '            <h4 class="font-black text-slate-900">一人で松本等しいに挑む</h4>',
  '            <p class="text-xs text-slate-500">保存済みデッキを選んでソロルームを準備します。</p>',
  '            <button onclick="matsumotoRaid.createSoloRoom()" class="w-full py-3 rounded-xl bg-violet-700 text-white font-black text-xs">ソロルームを作成</button>',
  '          </div>',
  '          <div class="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">',
  '            <span class="inline-flex px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">協力プレイ • 2〜4人</span>',
  '            <h4 class="font-black text-slate-900">友達と協力して挑む</h4>',
  '            <button onclick="matsumotoRaid.createRoom()" class="w-full py-3 rounded-xl bg-emerald-600 text-white font-black text-xs">ルームを作成して招待コードを発行</button>',
  '            <div class="border-t border-slate-100 pt-3 space-y-2">',
  '              <label for="raid-join-code" class="text-[11px] font-bold text-slate-600">友達の招待コード</label>',
  '              <input id="raid-join-code" type="text" maxlength="8" autocomplete="off" autocapitalize="characters" placeholder="8文字のコード" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-center text-lg font-black tracking-widest uppercase">',
  '              <button onclick="matsumotoRaid.joinRoom()" class="w-full py-2.5 rounded-xl bg-sky-600 text-white font-black text-xs">コードでルームに参加</button>',
  '            </div>',
  '          </div>',
  '        </div>',
  '        <div id="raid-room-view" class="hidden space-y-4">',
  '          <div class="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4">',
  '            <div><div class="text-[10px] font-black text-slate-500">RAID ROOM</div><div class="flex items-center gap-2"><span id="raid-room-code" class="text-2xl font-black tracking-widest text-slate-900">--------</span><button onclick="matsumotoRaid.copyRoomCode()" class="px-2 py-1 rounded-lg bg-slate-100 text-[10px] font-black">コピー</button></div><div id="raid-room-status" class="text-[11px] font-bold text-violet-700">準備中...</div></div>',
  '            <div class="text-right"><div id="raid-player-count" class="text-xl font-black text-slate-900">1 / 4人</div><div class="text-[10px] text-slate-500">参加プレイヤー</div></div>',
  '          </div>',
  '          <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">',
  '            <div class="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">',
  '              <h4 class="font-black text-slate-900">参加設定</h4>',
  '              <div class="space-y-1"><label for="raid-deck-select" class="text-[11px] font-bold text-slate-600">使用する保存済みデッキ</label><select id="raid-deck-select" onchange="matsumotoRaid.updateDeck()" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-black"></select></div>',
  '              <div class="space-y-1"><label for="raid-action-time" class="text-[11px] font-bold text-slate-600">1人あたりの行動時間（ホスト設定）</label><select id="raid-action-time" onchange="matsumotoRaid.updateActionTime()" class="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-black"><option value="30">30秒</option><option value="60" selected>60秒</option><option value="90">90秒</option><option value="120">120秒</option><option value="180">180秒</option><option value="0">制限時間なし</option></select></div>',
  '              <button id="raid-ready-button" onclick="matsumotoRaid.toggleReady()" class="w-full py-3 rounded-xl bg-emerald-600 text-white font-black text-xs">準備完了にする</button>',
  '              <p class="text-[10px] text-slate-500">各プレイヤーが自分の保存済みデッキを持ち込みます。チーム内のデッキ重複制限はありません。</p>',
  '            </div>',
  '            <div class="bg-white border border-slate-200 rounded-2xl p-4 space-y-3"><h4 class="font-black text-slate-900">参加メンバー</h4><div id="raid-player-list" class="space-y-2"></div></div>',
  '          </div>',
  '          <div class="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">',
  '            <h4 class="font-black text-slate-900">ルームチャット</h4>',
  '            <div id="raid-chat-messages" aria-live="polite" class="h-40 overflow-y-auto rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-2 text-xs"><div class="text-slate-400">まだメッセージはありません。</div></div>',
  '            <div class="flex gap-2"><input id="raid-chat-input" type="text" maxlength="200" placeholder="メッセージを入力（最大200文字）" class="min-w-0 flex-1 bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs"><button onclick="matsumotoRaid.sendChat()" class="px-4 py-2 rounded-xl bg-slate-900 text-white font-black text-xs">送信</button></div>',
  '          </div>',
  '          <div class="rounded-2xl border border-amber-200 bg-amber-50 p-4 space-y-2"><div class="font-black text-amber-900 text-sm">レイド戦闘は次の実装工程で接続</div><p id="raid-battle-readiness" class="text-[11px] text-amber-800">ルーム・デッキ・チャットを準備できます。共有ボスHPと複数プレイヤーの独立バトル場は未接続のため、まだ戦闘は開始できません。</p><button id="raid-start-button" disabled class="w-full py-3 rounded-xl bg-slate-300 text-slate-500 font-black text-xs cursor-not-allowed">レイド戦闘（準備中）</button></div>',
  '          <div class="flex justify-end"><button onclick="matsumotoRaid.leaveRoom()" class="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-black">ルームを離れる</button></div>',
  '        </div>',
  '      </div>'
].join('\n');

const RUNTIME = [
  '/* Matsumoto Raid lobby runtime patch v1 */',
  'const matsumotoRaid = {',
  '  peer: null, conn: null, isHost: false, mode: "idle", roomCode: "", playerId: "", players: [], connections: new Map(), settings: { actionTime: 60 }, chatMessages: [],',
  '  open() { app.switchScreen("lobby"); onlineLobby.setTab("raid"); this.populateDeckSelect(); this.render(); const input = document.getElementById("raid-chat-input"); if (input) input.onkeydown = event => { if (event.key === "Enter") this.sendChat(); }; },',
  '  selectedDeck() { const index = Number(document.getElementById("raid-deck-select")?.value ?? accountMgr.data?.activeDeckSlot ?? 0); const deck = accountMgr.data?.decks?.[index]; if (!deck || !accountMgr.isValidDeck(deck.cards, accountMgr.data?.collection)) return null; return { name: String(deck.name || "マイデッキ").slice(0, 40), cards: [...deck.cards], energies: normalizeEnergyTypes(deck.energies) }; },',
  '  populateDeckSelect() { const select = document.getElementById("raid-deck-select"); if (!select || !accountMgr.data) return; select.innerHTML = (accountMgr.data.decks || []).map((deck, index) => "<option value=\\"" + index + "\\" " + (index === Number(accountMgr.data.activeDeckSlot) ? "selected" : "") + ">" + escapeHtml(deck.name || ("デッキ" + (index + 1))) + " (" + (deck.cards || []).length + "枚)</option>").join(""); },',
  '  validateLocalDeck() { const deck = this.selectedDeck(); if (!deck) { ui.toast("選択したデッキを使用できません。20枚・たねポケモン・所持枚数を確認してください。"); return null; } return deck; },',
  '  prepareRoom(mode) { this.closeNetwork(); this.mode = mode; this.roomCode = ""; this.playerId = "raid-local-" + Math.random().toString(36).slice(2, 12); this.players = []; this.connections = new Map(); this.chatMessages = []; this.settings = { actionTime: 60 }; this.isHost = mode !== "guest"; document.getElementById("raid-entry-view")?.classList.add("hidden"); document.getElementById("raid-room-view")?.classList.remove("hidden"); },',
  '  makeLocalPlayer(peerId) { const deck = this.validateLocalDeck(); if (!deck) return null; return { id: this.playerId, peerId, name: String(accountMgr.data?.name || "トレーナー").slice(0, 24), deckName: deck.name, cards: deck.cards, energies: deck.energies, ready: false, connected: true, joinedAt: Date.now() }; },',
  '  createSoloRoom() { if (!this.validateLocalDeck()) return; this.prepareRoom("solo"); this.players = [this.makeLocalPlayer("local")]; this.appendChat({ name: "システム", text: "ソロルームを作成しました。", system: true }); this.render(); },',
  '  createRoom() { if (!this.validateLocalDeck()) return; if (typeof Peer === "undefined") { ui.toast("P2P通信ライブラリが読み込めませんでした。"); return; } this.prepareRoom("host"); this.isHost = true; this.hostAttempts = 0; this.openHostPeer(); },',
  '  openHostPeer() { if (this.hostAttempts >= 6) { ui.toast("ルームを作成できませんでした。"); this.resetRoom(); return; } this.hostAttempts += 1; const code = onlineLobby.generateRoomCode(); const peer = new Peer("pokepokedx-p20-raid-" + code); this.peer = peer; this.roomCode = code;',
  '    peer.on("open", () => { if (this.peer !== peer) return; this.playerId = peer.id; this.players = [this.makeLocalPlayer(peer.id)]; this.appendChat({ name: "システム", text: "ルームを作成しました。招待コードを共有してください。", system: true }); this.render(); });',
  '    peer.on("connection", connection => { if (this.peer !== peer || !this.isHost) { try { connection.close(); } catch (error) {} return; } this.bindHostConnection(connection); });',
  '    peer.on("error", error => { if (this.peer !== peer) return; if (error?.type === "unavailable-id") { try { peer.destroy(); } catch (closeError) {} this.peer = null; this.openHostPeer(); return; } document.getElementById("raid-room-status").textContent = "通信エラーが発生しました。"; ui.toast("ルームの通信を開始できませんでした。"); });',
  '  },',
  '  joinRoom() { if (!this.validateLocalDeck()) return; if (typeof Peer === "undefined") { ui.toast("P2P通信ライブラリが読み込めませんでした。"); return; } const code = String(document.getElementById("raid-join-code")?.value || "").trim().toUpperCase(); if (!/^[23456789ABCDEFGHJKLMNPQRSTUVWXYZ]{8}$/.test(code)) { ui.toast("8文字の招待コードを入力してください。"); return; }',
  '    this.prepareRoom("guest"); this.roomCode = code; this.isHost = false; document.getElementById("raid-room-status").textContent = "ルームに接続しています..."; const peer = new Peer(); this.peer = peer;',
  '    peer.on("open", () => { if (this.peer !== peer) return; this.playerId = peer.id; const connection = peer.connect("pokepokedx-p20-raid-" + code, { reliable: true }); this.conn = connection;',
  '      connection.on("open", () => { if (this.peer !== peer || this.conn !== connection) { try { connection.close(); } catch (error) {} return; } const deck = this.validateLocalDeck(); if (!deck) return; connection.send({ type: "RAID_HELLO", playerId: peer.id, name: accountMgr.data?.name || "トレーナー", deckName: deck.name, cards: deck.cards, energies: deck.energies }); document.getElementById("raid-room-status").textContent = "ルーム情報を受信しています..."; });',
  '      connection.on("data", message => this.handleGuestMessage(message)); connection.on("close", () => { if (this.conn !== connection) return; this.conn = null; document.getElementById("raid-room-status").textContent = "ホストとの通信が切断されました。"; ui.toast("ホストとの通信が切断されました。"); if (typeof matsumotoRaidCoop !== "undefined" && matsumotoRaidCoop.active) matsumotoRaidCoop.onHostTransportLost("guest-connection"); });',
  '      connection.on("error", () => { document.getElementById("raid-room-status").textContent = "接続できませんでした。招待コードを確認してください。"; });',
  '    }); peer.on("error", () => { document.getElementById("raid-room-status").textContent = "P2P接続に失敗しました。"; });',
  '  },',
  '  bindHostConnection(connection) { connection.on("data", message => this.handleHostMessage(connection, message)); connection.on("close", () => { const player = this.players.find(item => item.peerId === connection.peer); this.connections.delete(connection.peer); if (player) { player.connected = false; player.ready = false; this.broadcastState(); } }); connection.on("error", () => { const player = this.players.find(item => item.peerId === connection.peer); if (player) { player.connected = false; player.ready = false; this.broadcastState(); } }); },',
  '  handleHostMessage(connection, message) { if (!this.isHost || !message || typeof message !== "object" || Array.isArray(message)) return;',
  '    if (message.type === "RAID_HELLO") { if (message.playerId !== connection.peer) { try { connection.close(); } catch (error) {} return; } const deck = onlineLobby.validatePeerDeck(message.cards, message.energies); if (!deck) { connection.send({ type: "RAID_ERROR", message: "デッキデータが不正です。" }); try { connection.close(); } catch (error) {} return; }',
  '      let player = this.players.find(item => item.id === message.playerId); if (!player && this.players.length >= 4) { connection.send({ type: "RAID_ERROR", message: "このルームは満員です（最大4人）。" }); try { connection.close(); } catch (error) {} return; }',
  '      if (!player) { player = { id: message.playerId, peerId: connection.peer, joinedAt: Date.now(), ready: false }; this.players.push(player); } player.peerId = connection.peer; player.name = typeof message.name === "string" ? message.name.trim().slice(0, 24) : "ゲスト"; player.deckName = typeof message.deckName === "string" ? message.deckName.slice(0, 40) : "デッキ"; player.cards = deck.cards; player.energies = deck.energies; player.connected = true; this.connections.set(connection.peer, connection); this.broadcastState(); return;',
  '    }',
  '    const player = this.players.find(item => item.peerId === connection.peer); if (!player || !player.connected) return;',
  '    if (message.type === "RAID_READY") { player.ready = message.ready === true; this.broadcastState(); return; }',
  '    if (message.type === "RAID_UPDATE_DECK") { const deck = onlineLobby.validatePeerDeck(message.cards, message.energies); if (!deck) return; player.cards = deck.cards; player.energies = deck.energies; player.deckName = String(message.deckName || "デッキ").slice(0, 40); player.ready = false; this.broadcastState(); return; }',
  '    if (message.type === "RAID_CHAT") { this.acceptChat(player.name, message.text); return; }',
  '    if (message.type === "RAID_LEAVE") { this.players = this.players.filter(item => item.id !== player.id); this.connections.delete(connection.peer); this.broadcastState(); }',
  '  },',
  '  handleGuestMessage(message) { if (!message || typeof message !== "object" || Array.isArray(message)) return;',
  '    if (message.type === "RAID_ERROR") { const notice = String(message.message || "参加できませんでした。").slice(0, 100); document.getElementById("raid-room-status").textContent = notice; ui.toast(notice); return; }',
  '    if (message.type === "RAID_STATE") { this.settings = { actionTime: [0, 30, 60, 90, 120, 180].includes(Number(message.settings?.actionTime)) ? Number(message.settings.actionTime) : 60 }; this.players = Array.isArray(message.players) ? message.players.slice(0, 4).map(item => ({ id: String(item.id || ""), name: String(item.name || "プレイヤー").slice(0, 24), deckName: String(item.deckName || "デッキ").slice(0, 40), ready: item.ready === true, connected: item.connected === true, joinedAt: Number(item.joinedAt) || 0, isHost: item.isHost === true })) : this.players; this.render(); return; }',
  '    if (message.type === "RAID_CHAT") { this.appendChat(message.message); return; } if (message.type === "RAID_ROOM_CLOSED") { ui.toast("ホストがルームを終了しました。"); this.resetRoom(); }',
  '  },',
  '  snapshot() { return { type: "RAID_STATE", settings: { actionTime: this.settings.actionTime }, players: this.players.map(item => ({ id: item.id, name: item.name, deckName: item.deckName, ready: item.ready === true, connected: item.connected === true, joinedAt: item.joinedAt, isHost: item.id === this.playerId })) }; },',
  '  broadcastState() { if (!this.isHost) return; const state = this.snapshot(); for (const connection of this.connections.values()) { if (connection?.open) { try { connection.send(state); } catch (error) {} } } this.render(); },',
  '  acceptChat(name, rawText) { const text = typeof rawText === "string" ? rawText.trim().slice(0, 200) : ""; if (!text) return; const message = { name: String(name || "プレイヤー").slice(0, 24), text, time: Date.now() }; this.appendChat(message); if (this.isHost) { const packet = { type: "RAID_CHAT", message }; for (const connection of this.connections.values()) { if (connection?.open) { try { connection.send(packet); } catch (error) {} } } } },',
  '  appendChat(message) { if (!message || typeof message !== "object") return; this.chatMessages.push({ name: String(message.name || "プレイヤー").slice(0, 24), text: String(message.text || "").slice(0, 200), system: message.system === true, time: Number(message.time) || Date.now() }); if (this.chatMessages.length > 100) this.chatMessages.splice(0, this.chatMessages.length - 100); this.renderChat(); },',
  '  sendChat() { const input = document.getElementById("raid-chat-input"); const text = String(input?.value || "").trim().slice(0, 200); if (!text || !this.roomCode) return; if (this.isHost) { const self = this.players.find(item => item.id === this.playerId); this.acceptChat(self?.name || accountMgr.data?.name, text); } else if (this.conn?.open) this.conn.send({ type: "RAID_CHAT", text }); else { ui.toast("ルームに接続されていません。"); return; } if (input) input.value = ""; },',
  '  updateActionTime() { if (!this.isHost || !this.roomCode) { this.render(); return; } const value = Number(document.getElementById("raid-action-time")?.value); if (![0, 30, 60, 90, 120, 180].includes(value)) return; this.settings.actionTime = value; this.players.forEach(item => { item.ready = false; }); this.broadcastState(); },',
  '  updateDeck() { const deck = this.validateLocalDeck(); if (!deck) return; const self = this.players.find(item => item.id === this.playerId); if (self) { self.deckName = deck.name; self.cards = deck.cards; self.energies = deck.energies; self.ready = false; } if (this.isHost) this.broadcastState(); else if (this.conn?.open) this.conn.send({ type: "RAID_UPDATE_DECK", deckName: deck.name, cards: deck.cards, energies: deck.energies }); this.render(); },',
  '  toggleReady() { const self = this.players.find(item => item.id === this.playerId); if (!self) { ui.toast("ルームへの参加が完了していません。"); return; } const ready = !self.ready; if (this.isHost) { self.ready = ready; this.broadcastState(); } else if (this.conn?.open) this.conn.send({ type: "RAID_READY", ready }); else { ui.toast("ホストとの接続がありません。"); return; } if (!this.isHost) self.ready = ready; this.render(); },',
  '  renderChat() { const box = document.getElementById("raid-chat-messages"); if (!box) return; if (!this.chatMessages.length) { box.innerHTML = "<div class=\\"text-slate-400\\">まだメッセージはありません。</div>"; return; } box.innerHTML = this.chatMessages.map(item => "<div class=\\"break-words\\"><span class=\\"font-black " + (item.system ? "text-violet-700" : "text-slate-700") + "\\">" + escapeHtml(item.name) + "</span><span class=\\"ml-2 text-slate-500\\">" + escapeHtml(item.text) + "</span></div>").join(""); box.scrollTop = box.scrollHeight; },',
  '  render() { const view = document.getElementById("raid-room-view"); if (!view) return; const hasRoom = this.mode !== "idle" && this.players.length > 0; document.getElementById("raid-entry-view")?.classList.toggle("hidden", hasRoom); view.classList.toggle("hidden", !hasRoom); if (!hasRoom) return;',
  '    const code = document.getElementById("raid-room-code"); if (code) code.textContent = this.roomCode || "SOLO"; const count = document.getElementById("raid-player-count"); if (count) count.textContent = this.players.length + " / 4人";',
  '    const status = document.getElementById("raid-room-status"); if (status) status.textContent = this.mode === "solo" ? "ソロルーム • ローカル準備中" : this.isHost ? "ホスト • 招待コードを共有してください" : this.conn ? "ルームに参加中" : "接続を確認中";',
  '    const time = document.getElementById("raid-action-time"); if (time) { time.value = String(this.settings.actionTime); time.disabled = !this.isHost; } const self = this.players.find(item => item.id === this.playerId); const ready = document.getElementById("raid-ready-button"); if (ready) { ready.textContent = self?.ready ? "準備を取り消す" : "準備完了にする"; ready.disabled = !self || (this.mode === "guest" && !this.conn); }',
  '    const list = document.getElementById("raid-player-list"); if (list) list.innerHTML = this.players.slice().sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0)).map(item => "<div class=\\"flex items-center justify-between gap-2 rounded-xl border border-slate-100 p-3\\"><div class=\\"min-w-0\\"><div class=\\"font-black text-xs text-slate-800 truncate\\">" + escapeHtml(item.name || "プレイヤー") + (item.id === this.playerId ? "（あなた）" : "") + (item.isHost || (this.isHost && item.id === this.playerId) ? " <span class=\\"text-violet-700\\">HOST</span>" : "") + "</div><div class=\\"text-[10px] text-slate-500 truncate\\">" + escapeHtml(item.deckName || "デッキ未選択") + "</div></div><div class=\\"shrink-0 text-[10px] font-black " + (item.connected ? "text-emerald-700" : "text-rose-600") + "\\">" + (item.connected ? (item.ready ? "準備OK" : "準備中") : "未接続") + "</div></div>").join("");',
  '    const readiness = document.getElementById("raid-battle-readiness"); const allReady = this.players.length >= (this.mode === "solo" ? 1 : 2) && this.players.length <= 4 && this.players.every(item => item.connected && item.ready); if (readiness) readiness.textContent = allReady ? "全員の準備が完了しました。現在は戦闘処理の接続待ちです。" : "全員が準備完了になると開始条件を満たします。共有ボスHPと複数の独立バトル場は次工程で実装します。"; this.renderChat();',
  '  },',
  '  copyRoomCode() { if (!this.roomCode) return; if (navigator.clipboard?.writeText) navigator.clipboard.writeText(this.roomCode).then(() => ui.toast("招待コードをコピーしました。")).catch(() => ui.toast("コードを選択してコピーしてください。")); },',
  '  leaveRoom() { if (this.isHost && this.players.some(item => item.id !== this.playerId && item.connected)) { ui.toast("参加者がいる場合のホスト権限引き継ぎは、次のネットワーク実装工程で接続します。"); return; } if (!this.isHost && this.conn?.open) { try { this.conn.send({ type: "RAID_LEAVE" }); } catch (error) {} } if (this.isHost) for (const connection of this.connections.values()) { try { connection.send({ type: "RAID_ROOM_CLOSED" }); } catch (error) {} } this.resetRoom(); },',
  '  closeNetwork() { if (this.conn) { try { this.conn.close(); } catch (error) {} } this.conn = null; for (const connection of this.connections.values()) { try { connection.close(); } catch (error) {} } this.connections.clear(); if (this.peer) { try { this.peer.destroy(); } catch (error) {} } this.peer = null; },',
  '  resetRoom() { this.closeNetwork(); this.mode = "idle"; this.roomCode = ""; this.playerId = ""; this.players = []; this.chatMessages = []; this.isHost = false; document.getElementById("raid-room-view")?.classList.add("hidden"); document.getElementById("raid-entry-view")?.classList.remove("hidden"); this.populateDeckSelect(); this.renderChat(); }',
  '};'
].join('\n');

export function patchMatsumotoRaidLobby(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;
  let patched = replaceExactlyOnce(html, '                CPU対戦\n              </button>', '                CPU対戦\n              </button>\n' + HOME_BUTTON, 'home Matsumoto Raid entry button');
  patched = replaceExactlyOnce(
    patched,
    '        <button onclick="onlineLobby.setTab(\'cpu\')" class="lobby-tab px-5 py-2.5 rounded-2xl bg-white text-slate-700 border border-slate-200 text-xs sm:text-sm font-black" data-tab="cpu">CPU対戦 (練習)</button>',
    '        <button onclick="onlineLobby.setTab(\'cpu\')" class="lobby-tab px-5 py-2.5 rounded-2xl bg-white text-slate-700 border border-slate-200 text-xs sm:text-sm font-black" data-tab="cpu">CPU対戦 (練習)</button>\n' + TAB_BUTTON,
    'Matsumoto Raid lobby tab'
  );
  patched = replaceExactlyOnce(patched, "['ranked', 'friend', 'cpu']", "['ranked', 'friend', 'cpu', 'raid']", 'lobby tab list');
  patched = replaceExactlyOnce(patched, '    </section>\n\n    <!-- ==================== 3. 拡張パック開封画面', RAID_PANEL + '\n    </section>\n\n    <!-- ==================== 3. 拡張パック開封画面', 'Matsumoto Raid lobby panel');
  patched = replaceExactlyOnce(patched, '    const ui = {', RUNTIME + '\n\n    const ui = {', 'Matsumoto Raid lobby controller');
  return patched.replace('</head>', '<meta name="matsumoto-raid-lobby" content="v1"></head>');
}

export { PATCH_MARKER };
