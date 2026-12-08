const PATCH_MARKER = 'Matsumoto Raid solo battle patch v1';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function patchMatsumotoRaidSoloBattle(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;
  let patched = html;

  patched = replaceExactlyOnce(
    patched,
    '<button id="raid-start-button" disabled class="w-full py-3 rounded-xl bg-slate-300 text-slate-500 font-black text-xs cursor-not-allowed">レイド戦闘（準備中）</button>',
    '<button id="raid-start-button" onclick="matsumotoRaid.startSoloBattle()" disabled class="w-full py-3 rounded-xl bg-slate-300 text-slate-500 font-black text-xs cursor-not-allowed">ソロレイドを開始</button>',
    'raid start button with solo start action'
  );

  patched = replaceExactlyOnce(
    patched,
    '    const readiness = document.getElementById("raid-battle-readiness"); const allReady = this.players.length >= (this.mode === "solo" ? 1 : 2) && this.players.length <= 4 && this.players.every(item => item.connected && item.ready); if (readiness) readiness.textContent = allReady ? "全員の準備が完了しました。現在は戦闘処理の接続待ちです。" : "全員が準備完了になると開始条件を満たします。共有ボスHPと複数の独立バトル場は次工程で実装します。"; this.renderChat();',
    [
      '    const readiness = document.getElementById("raid-battle-readiness");',
      '    const allReady = this.players.length >= (this.mode === "solo" ? 1 : 2) && this.players.length <= 4 && this.players.every(item => item.connected && item.ready);',
      '    const startButton = document.getElementById("raid-start-button");',
      '    if (this.mode === "solo") {',
      '      if (readiness) readiness.textContent = self?.ready ? "ソロ挑戦の準備が完了しました。松本等しいに挑戦できます。" : "デッキを選んで準備完了にすると、ソロレイドを開始できます。";',
      '      if (startButton) { startButton.disabled = self?.ready !== true; startButton.textContent = "ソロレイドを開始"; startButton.className = "w-full py-3 rounded-xl " + (self?.ready ? "bg-violet-700 hover:bg-violet-800 text-white" : "bg-slate-300 text-slate-500 cursor-not-allowed") + " font-black text-xs"; }',
      '    } else {',
      '      if (readiness) readiness.textContent = allReady ? "全員の準備が完了しました。協力レイドの戦闘エンジンは次工程で接続します。" : "全員が準備完了になると開始条件を満たします。協力レイド戦闘は次工程で実装します。";',
      '      if (startButton) { startButton.disabled = true; startButton.textContent = "協力レイド戦闘（準備中）"; startButton.className = "w-full py-3 rounded-xl bg-slate-300 text-slate-500 font-black text-xs cursor-not-allowed"; }',
      '    }',
      '    this.renderChat();'
    ].join('\n'),
    'solo-ready start-button state'
  );

  patched = replaceExactlyOnce(
    patched,
    '  leaveRoom() { if (this.isHost && this.players.some(item => item.id !== this.playerId && item.connected)) {',
    [
      '  startSoloBattle() {',
      '    if (this.mode !== "solo") { ui.toast("現在はソロレイドのみ開始できます。"); return; }',
      '    const self = this.players.find(item => item.id === this.playerId);',
      '    if (!self?.ready) { ui.toast("先に準備完了にしてください。"); return; }',
      '    const deck = this.validateLocalDeck();',
      '    if (!deck) return;',
      '    const bossCard = CARD_MAP["custom_matsumoto_hitotoshii"];',
      '    if (!bossCard || !Number.isFinite(Number(bossCard.hp)) || Number(bossCard.hp) <= 0) { ui.toast("松本等しいのカードデータを読み込めませんでした。"); return; }',
      '    const bossHp = Math.max(1, Math.floor(Number(bossCard.hp) * 0.5));',
      '    battle.startBattle({ mode: "raid", playerCustomDeck: deck.cards, playerEnergyTypes: deck.energies, playerDeckName: deck.name, raidBossHP: bossHp, raidPlayerCount: 1, oppCustomDeck: [], oppEnergies: ["Colorless"], oppName: "松本等しい", cpuDifficulty: "expert", isOnlineP2P: false });',
      '  },',
      '  leaveRoom() { if (this.isHost && this.players.some(item => item.id !== this.playerId && item.connected)) {'
    ].join('\n'),
    'solo battle launcher'
  );

  patched = replaceExactlyOnce(
    patched,
    "        this.mode = cfg.mode || 'cpu';",
    [
      "        this.mode = cfg.mode || 'cpu';",
      "        this.raidConfig = this.mode === 'raid' && Number.isInteger(Number(cfg.raidBossHP)) && Number(cfg.raidBossHP) > 0",
      "          ? { bossHp: Math.max(1, Math.floor(Number(cfg.raidBossHP))), playerCount: 1 }",
      "          : null;",
      "        this.raidRewardApplied = false;",
      "        this.raidRewardAmount = 0;"
    ].join('\n'),
    'raid battle session configuration'
  );

  patched = replaceExactlyOnce(
    patched,
    '        const pd = accountMgr.getActiveDeck();',
    [
      "        const pd = this.raidConfig",
      "          ? { name: String(cfg.playerDeckName || 'レイドデッキ').slice(0, 40), cards: [...cfg.playerCustomDeck], energies: normalizeEnergyTypes(cfg.playerEnergyTypes) }",
      "          : accountMgr.getActiveDeck();"
    ].join('\n'),
    'selected raid deck passed into battle engine'
  );

  patched = replaceExactlyOnce(
    patched,
    "        const oppCards = cfg.oppCustomDeck || presetOpp.cards;",
    "        const oppCards = this.raidConfig ? [] : (cfg.oppCustomDeck || presetOpp.cards);",
    'raid boss deck selection'
  );
  patched = replaceExactlyOnce(
    patched,
    "        const oppEnergies = cfg.oppEnergies || presetOpp.energies;",
    "        const oppEnergies = this.raidConfig ? ['Colorless'] : (cfg.oppEnergies || presetOpp.energies);",
    'raid boss energy selection'
  );
  patched = replaceExactlyOnce(
    patched,
    "        this.o = this.initSide(oppCards, oppEnergies, cfg.oppName || '対戦相手', !this.isOnlineP2P);",
    [
      "        this.o = this.initSide(oppCards, oppEnergies, cfg.oppName || '対戦相手', !this.isOnlineP2P);",
      "        if (this.raidConfig) {",
      "          this.o.name = '松本等しい';",
      "          this.o.active = this.createInst('custom_matsumoto_hitotoshii', 0);",
      "          this.o.active.hp = this.raidConfig.bossHp;",
      "          this.o.active.maxHp = this.raidConfig.bossHp;",
      "          this.o.bench = [];",
      "          this.o.hand = [];",
      "          this.o.deck = [];",
      "          this.o.discard = [];",
      "          this.o.points = 0;",
      "          this.o.energyTypes = ['Colorless'];",
      "          this.o.currentEnergy = null;",
      "          this.o.nextEnergy = 'Colorless';",
      "        }"
    ].join('\n'),
    'scaled single Matsumoto boss field'
  );

  patched = replaceExactlyOnce(
    patched,
    "        if (this.mode === 'ranked') { mb.textContent = 'オンラインレート戦'; mb.className = 'px-2.5 py-0.5 rounded-full bg-rose-600 text-white font-black shrink-0'; }",
    [
      "        if (this.mode === 'raid') { mb.textContent = '松本レイド戦（ソロ）'; mb.className = 'px-2.5 py-0.5 rounded-full bg-violet-700 text-white font-black shrink-0'; }",
      "        else if (this.mode === 'ranked') { mb.textContent = 'オンラインレート戦'; mb.className = 'px-2.5 py-0.5 rounded-full bg-rose-600 text-white font-black shrink-0'; }"
    ].join('\n'),
    'raid battle mode badge'
  );

  patched = replaceExactlyOnce(
    patched,
    "        if (RULES.DECK_OUT_LOSES && s.deck.length === 0) {",
    "        if (RULES.DECK_OUT_LOSES && s.deck.length === 0 && !(this.raidConfig && side === 'opp')) {",
    'boss deck-out exemption'
  );

  patched = replaceExactlyOnce(
    patched,
    "            if(card.ability?.genericEffect?.preventOpponentPointsOnKnockoutIfHeads){",
    "            if(!this.raidConfig && card.ability?.genericEffect?.preventOpponentPointsOnKnockoutIfHeads){",
    'disable point-protection coin roll in raid'
  );
  patched = replaceExactlyOnce(
    patched,
    "            recipient.points=Math.min(this.getVictoryTarget(recipientSide),Number(recipient.points||0)+points);",
    "            if(!this.raidConfig) recipient.points=Math.min(this.getVictoryTarget(recipientSide),Number(recipient.points||0)+points);",
    'disable points awards in raid'
  );
  const tick = String.fromCharCode(96);
  const oldKnockoutLog = "            this.log(" + tick + "$" + "{getCardDisplayName(card)}はきぜつ！（$" + "{recipient.name}に $" + "{points}ポイント！）" + tick + ");";
  patched = replaceExactlyOnce(
    patched,
    oldKnockoutLog,
    "            this.log(this.raidConfig ? getCardDisplayName(card) + 'はきぜつ！' : " + tick + "$" + "{getCardDisplayName(card)}はきぜつ！（$" + "{recipient.name}に $" + "{points}ポイント！）" + tick + ");",
    'raid knockout log without points'
  );

  patched = replaceExactlyOnce(
    patched,
    "        const playerWinConditions=this.raidConfig ? Number(opponentNoPokemon) : Number(this.p.points>=playerVictoryTarget)+Number(opponentNoPokemon);",
    "        const playerWinConditions=this.raidConfig ? Number(opponentNoPokemon) : Number(this.p.points>=3)+Number(opponentNoPokemon);",
    'raid player victory condition'
  );
  patched = replaceExactlyOnce(
    patched,
    "        const opponentWinConditions=this.raidConfig ? Number(playerNoPokemon) : Number(this.o.points>=opponentVictoryTarget)+Number(playerNoPokemon);",
    "        const opponentWinConditions=this.raidConfig ? Number(playerNoPokemon) : Number(this.o.points>=3)+Number(playerNoPokemon);",
    'raid opponent victory condition'
  );
  patched = replaceExactlyOnce(
    patched,
    "            this.endMatch('player',this.raidConfig ? '松本等しいを倒した！レイド成功！' : this.p.points>=playerVictoryTarget?playerVictoryTarget+'ポイント先取しました！':'相手の場にポケモンがいなくなりました！');",
    "            this.endMatch('player',this.raidConfig ? '松本等しいを倒した！レイド成功！' : this.p.points>=3?'3ポイント先取しました！':'相手の場にポケモンがいなくなりました！');",
    'raid boss knockout win reason'
  );
  patched = replaceExactlyOnce(
    patched,
    "            this.endMatch('opp',this.raidConfig ? '自分のポケモンが全滅したため、レイド失敗。' : this.o.points>=opponentVictoryTarget?opponentVictoryTarget+'ポイント先取しました！':'自分の場にポケモンがいなくなりました！');",
    "            this.endMatch('opp',this.raidConfig ? '自分のポケモンが全滅したため、レイド失敗。' : this.o.points>=3?'3ポイント先取しました！':'自分の場にポケモンがいなくなりました！');",
    'raid player elimination loss reason'
  );

  patched = replaceExactlyOnce(
    patched,
    "        let rpDelta = 0;\n\n        if (this.mode === 'ranked' && !draw) {",
    "        let rpDelta = 0;\n\n        if (!this.raidConfig && this.mode === 'ranked' && !draw) {",
    'disable rating changes in raid'
  );
  const standardStats = [
    "        if(draw){",
    "          accountMgr.data.draws=(accountMgr.data.draws||0)+1;",
    "          accountMgr.data.streak=0;",
    "        }else if (win) {",
    "          sound.win();",
    "          accountMgr.data.wins = (accountMgr.data.wins || 0) + 1;",
    "          accountMgr.data.streak = (accountMgr.data.streak || 0) + 1;",
    "          accountMgr.data.hourglass += this.mode === 'ranked' ? 36 : 24;",
    "        } else {",
    "          accountMgr.data.losses = (accountMgr.data.losses || 0) + 1;",
    "          accountMgr.data.streak = 0;",
    "          accountMgr.data.hourglass += 6;",
    "        }"
  ].join('\n');
  const raidStats = [
    "        if (this.raidConfig) {",
    "          if (win && !this.raidRewardApplied) {",
    "            const maxHourglass = 10000000;",
    "            const currentHourglass = accountMgr.sanitizeCount(accountMgr.data.hourglass, 240, maxHourglass);",
    "            this.raidRewardAmount = Math.min(10000, Math.max(0, maxHourglass - currentHourglass));",
    "            accountMgr.data.hourglass = currentHourglass + this.raidRewardAmount;",
    "            this.raidRewardApplied = true;",
    "            sound.win();",
    "          }",
    "        } else {",
    standardStats,
    "        }"
  ].join('\n');
  patched = replaceExactlyOnce(patched, standardStats, raidStats, 'standard versus raid result accounting');

  const originalRewardText = "        let rewardText = draw ? '引き分け：報酬・レート変動なし' : win ? " + tick + "勝利報酬: 砂時計+$" + "{winHourglass}" + tick + " : '参加賞: 砂時計+6';";
  const newRewardText = "        let rewardText = this.raidConfig ? (win ? '勝利報酬: パック砂時計+' + Number(this.raidRewardAmount || 0).toLocaleString() + '個' : 'レイド失敗：報酬なし') : (draw ? '引き分け：報酬・レート変動なし' : win ? " + tick + "勝利報酬: 砂時計+$" + "{winHourglass}" + tick + " : '参加賞: 砂時計+6');";
  patched = replaceExactlyOnce(patched, originalRewardText, newRewardText, 'raid result reward label');

  patched = replaceExactlyOnce(
    patched,
    "        this.renderPointDots('opp-points-dots', this.o.points, 'bg-rose-500 border-rose-700', this.getVictoryTarget('opp'));",
    [
      "        document.getElementById('opp-points-dots')?.classList.toggle('hidden', !!this.raidConfig);",
      "        document.getElementById('player-points-dots')?.classList.toggle('hidden', !!this.raidConfig);",
      "        this.renderPointDots('opp-points-dots', this.o.points, 'bg-rose-500 border-rose-700');"
    ].join('\n'),
    'hide normal point indicators in raid'
  );

  return patched.replace('</head>', '<meta name="matsumoto-raid-solo" content="Matsumoto Raid solo battle patch v1"></head>');
}

export { PATCH_MARKER };
