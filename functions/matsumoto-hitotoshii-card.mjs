const PATCH_MARKER = '/* Matsumoto Hitoshii special-card patch v1 */';
const CARD_ID = 'custom_matsumoto_hitotoshii';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

function replaceExpectedCount(source, needle, replacement, expected, label) {
  const count = source.split(needle).length - 1;
  if (count !== expected) throw new Error('Expected ' + expected + ' ' + label + ' anchors; found ' + count + '.');
  return source.split(needle).join(replacement);
}

function replaceBetween(source, startNeedle, endNeedle, replacement, label) {
  const start = source.indexOf(startNeedle);
  const duplicate = start < 0 ? -1 : source.indexOf(startNeedle, start + startNeedle.length);
  if (start < 0 || duplicate >= 0) throw new Error('Expected one start for ' + label + '.');
  const end = source.indexOf(endNeedle, start + startNeedle.length);
  if (end < 0) throw new Error('Could not find end anchor for ' + label + '.');
  return source.slice(0, start) + replacement + source.slice(end);
}

const CARD_DEFINITION = [
  '    // Private code-reward card. It is deliberately not assigned to any booster pack.',
  '    CARDS.push({',
  "      id: '" + CARD_ID + "', name: '松本等しい', jpName: '松本等しい', category: 'Pokemon', stage: 'Basic',",
  "      type: 'Colorless', hp: 500, rarity: 'UR', pack: null, customOnly: true, customImageUrl: '/images/matsumoto-hitotoshii.jpg', pointValue: 1,",
  "      retreat: 0, weakness: 'None',",
  '      ability: {',
  "        name: '古田敦也じゃねえよ／そこはあかん言うてるやろ', jpName: '古田敦也じゃねえよ／そこはあかん言うてるやろ',",
  "        text: 'このポケモンが相手のポケモンからダメージを受けたとき、コインを1回投げ、オモテなら受けたダメージの2倍を与えたポケモンに返す（発動確率30%）。ウラなら何も起こらない。',",
  "        jpText: '古田敦也じゃねえよ：このポケモンが相手のポケモンからダメージを受けたとき、コインを1回投げ、オモテなら受けたダメージの2倍を与えたポケモンに返す（発動確率30%）。ウラなら何も起こらない。\\nそこはあかん言うてるやろ：このポケモンをバトル場に出したとき、必ず発動する。このポケモンはにげられず、自分が勝利するために必要なポイント数が3増える。',",
  '        passive: true,',
  '        additionalAbilities: [{',
  "          name: 'そこはあかん言うてるやろ',",
  "          text: 'このポケモンをバトル場に出したとき、必ず発動する。このポケモンはにげられず、自分が勝利するために必要なポイント数が3増える。'",
  '        }]',
  '      },',
  '      attacks: [',
  '        {',
  "          name: '良かったこの距離で', cost: ['Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless'], damage: 0,",
  "          text: '相手のポケモンがランダムに合計8回選ばれる。選ばれたポケモンは、選ばれた回数×40ダメージ。同じポケモンが複数回選ばれることもある。',",
  '          genericEffect: { randomOpponentPokemonDamage: 40, randomOpponentPokemonDamageCount: 8 }',
  '        },',
  '        {',
  "          name: 'お祭り男', cost: ['Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless', 'Colorless'], damage: 999,",
  "          text: '70%の確率でワザが発動する。発動した場合、相手のバトルポケモンに999ダメージ。さらに、相手のベンチポケモンそれぞれについて25%の確率で100ダメージ。',",
  '          genericEffect: { attackActivationChance: 0.7, randomOpponentBenchDamage: 100, randomOpponentBenchDamageChance: 0.25 }',
  '        }',
  '      ]',
  '    });',
  ''
].join('\n');

const REWARD_ANCHOR =
  "        const expectedDigest = '9a31c0dec6edb78edb216ce81dd45daaeb28a5c232b38caccabfe51a084dc70e';\n" +
  "        if (digest !== expectedDigest) { ui.toast('コードが違います'); return false; }\n" +
  "        const rewardKey = 'DX_MIRACLE_2026';\n" +
  "        const reward = 100000;\n" +
  "        const redeemed = new Set(Array.isArray(this.data.secretCodesRedeemed) ? this.data.secretCodesRedeemed : []);\n" +
  "        if (redeemed.has(rewardKey)) { ui.toast('この特典コードは使用済みです'); return false; }\n" +
  "        const current = this.sanitizeCount(this.data.hourglass, 240, 10000000);\n" +
  "        if (current + reward > 10000000) { ui.toast('砂時計の所持上限に達しています'); return false; }\n" +
  "        redeemed.add(rewardKey);\n" +
  "        this.data.secretCodesRedeemed = [...redeemed].slice(0, 100);\n" +
  "        this.data.hourglass = current + reward;\n" +
  "        this.saveCurrent();\n" +
  "        if (input) input.value = '';\n" +
  "        ui.toast('特別報酬！砂時計を' + reward.toLocaleString() + '個受け取りました！');\n" +
  "        return true;";

const REWARD_REPLACEMENT = [
  "        const rewardDefinitions = {",
  "          '9a31c0dec6edb78edb216ce81dd45daaeb28a5c232b38caccabfe51a084dc70e': { key: 'DX_MIRACLE_2026', type: 'hourglass', amount: 100000 },",
  "          '5554dd98ba57c48ac9b8ee353a8e8644e84d45736b914119aaff975b1a387a79': { key: 'DX_MATSUMOTO_HITOTOSHII', type: 'card', cardId: '" + CARD_ID + "', amount: 1 }",
  "        };",
  "        const rewardDefinition = rewardDefinitions[digest];",
  "        if (!rewardDefinition) { ui.toast('コードが違います'); return false; }",
  "        const redeemed = new Set(Array.isArray(this.data.secretCodesRedeemed) ? this.data.secretCodesRedeemed : []);",
  "        if (redeemed.has(rewardDefinition.key)) { ui.toast('この特典コードは使用済みです'); return false; }",
  "        if (rewardDefinition.type === 'card') {",
  "          if (!this.data.collection || typeof this.data.collection !== 'object') this.data.collection = {};",
  "          const owned = this.sanitizeCount(this.data.collection[rewardDefinition.cardId], 0, 999);",
  "          if (owned >= 999) { ui.toast('カードの所持上限に達しています'); return false; }",
  "          this.data.collection[rewardDefinition.cardId] = owned + rewardDefinition.amount;",
  "        } else {",
  "          const current = this.sanitizeCount(this.data.hourglass, 240, 10000000);",
  "          if (current + rewardDefinition.amount > 10000000) { ui.toast('砂時計の所持上限に達しています'); return false; }",
  "          this.data.hourglass = current + rewardDefinition.amount;",
  "        }",
  "        redeemed.add(rewardDefinition.key);",
  "        this.data.secretCodesRedeemed = [...redeemed].slice(0, 100);",
  "        this.saveCurrent();",
  "        if (input) input.value = '';",
  "        if (rewardDefinition.type === 'card') ui.toast('特別カード「松本等しい」を獲得しました！');",
  "        else ui.toast('特別報酬！砂時計を' + rewardDefinition.amount.toLocaleString() + '個受け取りました！');",
  "        return true;"
].join('\n');

const BATTLE_HELPERS = [
  '      getVictoryTarget(side) {',
  "        const board = side === 'opp' ? this.o : this.p;",
  "        const increase = Math.max(0, Math.min(3, Number(board?.victoryTargetIncrease) || 0));",
  '        return 3 + increase;',
  '      },',
  '',
  '      matsumotoCheckActiveEntry(side) {',
  "        if (!this.p || !this.o || (side !== 'player' && side !== 'opp')) return false;",
  "        const board = side === 'opp' ? this.o : this.p;",
  '        const active = board?.active;',
  "        const instanceId = active?.instanceId || null;",
  '        if (!this.matsumotoActiveSeen) this.matsumotoActiveSeen = { player: null, opp: null };',
  '        if (this.matsumotoActiveSeen[side] === instanceId) return false;',
  '        this.matsumotoActiveSeen[side] = instanceId;',
  "        if (!active || active.cardId !== '" + CARD_ID + "' || active.matsumotoRetreatLocked) return false;",
  '        active.matsumotoRetreatLocked = true;',
  '        board.victoryTargetIncrease = 3;',
  "        this.log('松本等しいの特性「そこはあかん言うてるやろ」確定発動！このポケモンはにげられない。自分の勝利に必要なポイント数が6になった！');",
  "        if (side === 'player' && this.isOnlineP2P) this.syncToPeer(false);",
  '        return true;',
  '      },',
  '',
  '      resolveAttackActivationChance(side, attack, choice = null) {',
  "        const chance = Number(attack?.genericEffect?.attackActivationChance);",
  "        if (!Number.isFinite(chance) || chance <= 0 || chance >= 1 || choice?.attackActivationResolved) return { activated: true, choice };",
  "        const activated = Math.random() < chance;",
  "        this.log('ワザ「' + String(attack.name || 'ワザ') + '」の発動判定（' + Math.round(chance * 100) + '%）：' + (activated ? '成功！' : '失敗！'));",
  "        const resolvedChoice = { ...(choice || {}), attackActivationResolved: true };",
  '        if (!activated) {',
  "          if (side === 'player') this.endTurn();",
  "          else { this.turn++; this.startTurn('player'); }",
  '        }',
  '        return { activated, choice: resolvedChoice };',
  '      },',
  ''
  '      reflectMatsumotoDamage(side, target, attacker, amount) {',
  "        if (!target || target.cardId !== '" + CARD_ID + "' || !attacker || !Number.isFinite(Number(amount)) || Number(amount) <= 0) return 0;",
  '        const receivedDamage = Math.floor(Number(amount));',
  '        if (!receivedDamage) return 0;',
  '        const activated = Math.random() < 0.3;',
  '        const resultMessage = activated',
  "          ? 'オモテ！特性「古田敦也じゃねえよ」発動！受けたダメージの2倍を返す！'",
  "          : 'ウラ！特性「古田敦也じゃねえよ」不発！ダメージを返さない！';",
  '        const previousToss = Promise.resolve(this.matsumotoCoinTossQueue).catch(() => {});',
  '        this.matsumotoCoinTossQueue = previousToss.then(() => this.playCoinTossSequence(',
  "          '特性「古田敦也じゃねえよ」',",
  "          'オモテなら受けたダメージの2倍を返す！',",
  '          [activated],',
  '          [resultMessage]',
  '        )).catch(error => {',
  "          console.warn('[Pokepoke DX] Matsumoto coin animation failed:', error);",
  '        });',
  '        if (!activated) {',
  "          this.log('松本等しいの特性「古田敦也じゃねえよ」不発！コイントスはウラ！');",
  '          return 0;',
  '        }',
  '        const reflected = receivedDamage * 2;',
  '        attacker.hp -= reflected;',
  "        this.showDmg(side === 'player' ? 'player-active' : 'opp-active', reflected, false);",
  "        this.log('松本等しいの特性「古田敦也じゃねえよ」発動！受けた' + receivedDamage + 'ダメージを2倍にして、' + getCardDisplayName(CARD_MAP[attacker.cardId]) + 'に' + reflected + 'ダメージを返した！');",
  '        return reflected;',
  '      },',
  ''
].join('\n');

export function patchMatsumotoHitotoshiiCard(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;

  let patched = html;
  patched = replaceExactlyOnce(
    patched,
    '    const CARD_MAP = Object.fromEntries(CARDS.map(c => [c.id, c]));',
    CARD_DEFINITION + '    const CARD_MAP = Object.fromEntries(CARDS.map(c => [c.id, c]));',
    'special card catalogue insertion'
  );

  patched = replaceExactlyOnce(
    patched,
    '    function getJapaneseCardImageUrl(card) {',
    "    function getJapaneseCardImageUrl(card) {\n      if (card && typeof card.customImageUrl === 'string' && card.customImageUrl) return card.customImageUrl;",
    'custom card image URL'
  );

  patched = replaceExactlyOnce(
    patched,
    'コード入力で砂時計を受け取れます。1アカウントにつき1回です。',
    'コード入力で特別報酬を受け取れます。1アカウントにつき1回です。',
    'secret-code reward description'
  );

  patched = replaceExactlyOnce(patched, REWARD_ANCHOR, REWARD_REPLACEMENT, 'secret-code reward redemption');

  patched = replaceExactlyOnce(
    patched,
    '      emoteTimer: null, cutinTimer: null,',
    '      emoteTimer: null, cutinTimer: null,\n      pokemonInstanceSequence: 0, matsumotoActiveSeen: { player: null, opp: null }, matsumotoCoinTossQueue: Promise.resolve(),',
    'battle special-card tracking state'
  );

  patched = replaceExactlyOnce(
    patched,
    '        return { cardId, hp: b.hp, maxHp: b.hp, energies: [],',
    "        return { cardId, instanceId: String(this.sessionId) + ':' + String(++this.pokemonInstanceSequence), hp: b.hp, maxHp: b.hp, energies: [],",
    'stable Pokémon instance ID'
  );

  patched = replaceExactlyOnce(
    patched,
    "      async playCoinTossSequence(title, sub, results) {",
    "      async playCoinTossSequence(title, sub, results, resultMessages = null) {",
    'optional coin-toss result messages'
  );

  patched = replaceExactlyOnce(
    patched,
    [
      "          document.getElementById('coin-sub').textContent = isHeads",
      "            ? `${i + 1}回目：オモテ！水エネルギー+1！`",
      "            : `${i + 1}回目：ウラ（コイントス終了）`;"
    ].join('\n'),
    [
      "          const resultMessage = Array.isArray(resultMessages) ? resultMessages[i] : null;",
      "          document.getElementById('coin-sub').textContent = resultMessage || (isHeads",
      "            ? (i + 1) + '回目：オモテ！水エネルギー+1！'",
      "            : (i + 1) + '回目：ウラ（コイントス終了）');"
    ].join('\n'),
    'generic coin-toss result display'
  );

  patched = replaceExactlyOnce(
    patched,
    '      pickRandomEnergy(types) {',
    BATTLE_HELPERS + '      pickRandomEnergy(types) {',
    'special-card battle helper methods'
  );

  patched = replaceExactlyOnce(
    patched,
    '          points: 0, energyTypes: [...selectedEnergyTypes],',
    '          points: 0, victoryTargetIncrease: 0, energyTypes: [...selectedEnergyTypes],',
    'per-side victory target state'
  );

  patched = replaceExactlyOnce(
    patched,
    '          points: this.p.points,',
    '          points: this.p.points,\n          victoryTargetIncrease: Number(this.p.victoryTargetIncrease || 0),',
    'local-board victory target synchronization'
  );
  patched = replaceExactlyOnce(
    patched,
    '          points: this.o.points,',
    '          points: this.o.points,\n          victoryTargetIncrease: Number(this.o.victoryTargetIncrease || 0),',
    'remote-shadow victory target synchronization'
  );

  patched = replaceExactlyOnce(
    patched,
    '        if (!Number.isInteger(points) || points < 0 || points > 3) return null;',
    "        const victoryTargetIncrease = Number(board.victoryTargetIncrease || 0);\n        if (!Number.isInteger(points) || points < 0 || points > 6 || ![0, 3].includes(victoryTargetIncrease)) return null;",
    'remote point and victory-target validation'
  );

  patched = replaceExactlyOnce(
    patched,
    '        const clean = { active, bench, discard: [...board.discard], points, supporterBlockedUntilTurn, itemBlockedUntilTurn, trainerBlockedUntilTurn,',
    '        const clean = { active, bench, discard: [...board.discard], points, victoryTargetIncrease, supporterBlockedUntilTurn, itemBlockedUntilTurn, trainerBlockedUntilTurn,',
    'clean remote board victory target'
  );
  patched = replaceExactlyOnce(
    patched,
    '        this.o.points = clean.points;',
    '        this.o.points = clean.points;\n        this.o.victoryTargetIncrease = clean.victoryTargetIncrease;',
    'apply opponent victory target'
  );
  patched = replaceExactlyOnce(
    patched,
    '        this.p.points = clean.points;',
    '        this.p.points = clean.points;\n        this.p.victoryTargetIncrease = clean.victoryTargetIncrease;',
    'apply player victory target'
  );

  patched = replaceExactlyOnce(
    patched,
    "        const effectTurnFields=['preventAttackDamageUntilTurn'",
    "        const instanceId = typeof inst.instanceId === 'string' && /^[A-Za-z0-9:_-]{1,80}$/.test(inst.instanceId) ? inst.instanceId : String(inst.cardId) + ':' + String(turnPlayed);\n        const matsumotoRetreatLocked = card.id === '" + CARD_ID + "' && inst.matsumotoRetreatLocked === true;\n        const effectTurnFields=['preventAttackDamageUntilTurn'",
    'remote Pokémon instance and special-card state'
  );
  patched = replaceExactlyOnce(
    patched,
    '          cardId: inst.cardId, hp: Math.floor(hp), maxHp: Math.floor(maxHp),',
    '          cardId: inst.cardId, instanceId, matsumotoRetreatLocked, hp: Math.floor(hp), maxHp: Math.floor(maxHp),',
    'normalized remote Pokémon identity'
  );

  patched = replaceExactlyOnce(
    patched,
    "            if (this.o.points >= 3) { this.endMatch('opp', '相手が3ポイント先取しました！'); return; }",
    "            if (this.o.points >= this.getVictoryTarget('opp')) { this.endMatch('opp', this.getVictoryTarget('opp') + 'ポイント先取しました！'); return; }",
    'online received-board victory threshold'
  );

  patched = replaceExactlyOnce(
    patched,
    '            recipient.points=Math.min(3,Number(recipient.points||0)+points);',
    "            const recipientSide = owner === 'player' ? 'opp' : 'player';\n            recipient.points=Math.min(this.getVictoryTarget(recipientSide),Number(recipient.points||0)+points);",
    'Knock Out point cap'
  );

  patched = replaceExactlyOnce(
    patched,
    "        const playerWinConditions=Number(this.p.points>=3)+Number(opponentNoPokemon);\n        const opponentWinConditions=Number(this.o.points>=3)+Number(playerNoPokemon);",
    "        const playerVictoryTarget=this.getVictoryTarget('player');\n        const opponentVictoryTarget=this.getVictoryTarget('opp');\n        const playerWinConditions=Number(this.p.points>=playerVictoryTarget)+Number(opponentNoPokemon);\n        const opponentWinConditions=Number(this.o.points>=opponentVictoryTarget)+Number(playerNoPokemon);",
    'simultaneous Knock Out victory thresholds'
  );
  patched = replaceExactlyOnce(
    patched,
    "            this.endMatch('player',this.p.points>=3?'3ポイント先取しました！':'相手の場にポケモンがいなくなりました！');",
    "            this.endMatch('player',this.p.points>=playerVictoryTarget?playerVictoryTarget+'ポイント先取しました！':'相手の場にポケモンがいなくなりました！');",
    'player victory threshold result reason'
  );
  patched = replaceExactlyOnce(
    patched,
    "            this.endMatch('opp',this.o.points>=3?'3ポイント先取しました！':'自分の場にポケモンがいなくなりました！');",
    "            this.endMatch('opp',this.o.points>=opponentVictoryTarget?opponentVictoryTarget+'ポイント先取しました！':'自分の場にポケモンがいなくなりました！');",
    'opponent victory threshold result reason'
  );

  patched = replaceExactlyOnce(
    patched,
    "        const knockedOutByOpponentAttack=!!this.resolvingAttackSide&&this.resolvingAttackSide!==defSide;",
    "        const knockedOutByOpponentAttack=!!this.resolvingAttackSide&&this.resolvingAttackSide!==defSide;\n        const attackerVictoryTarget=this.getVictoryTarget(attackerSide);",
    'single-KO victory threshold'
  );
  patched = replaceExactlyOnce(
    patched,
    '        att.points = Math.min(3, att.points + pts);',
    '        att.points = Math.min(attackerVictoryTarget, att.points + pts);',
    'single-KO point cap'
  );
  patched = replaceExactlyOnce(
    patched,
    "          if (att.points >= 3) this.endMatch(defSide === 'player' ? 'opp' : 'player', '3ポイント先取しました！');",
    "          if (att.points >= attackerVictoryTarget) this.endMatch(defSide === 'player' ? 'opp' : 'player', attackerVictoryTarget + 'ポイント先取しました！');",
    'single-KO Bench victory check'
  );
  patched = replaceExactlyOnce(
    patched,
    "        if (att.points >= 3) {\n          this.endMatch(defSide === 'player' ? 'opp' : 'player', '3ポイント先取しました！');",
    "        if (att.points >= attackerVictoryTarget) {\n          this.endMatch(defSide === 'player' ? 'opp' : 'player', attackerVictoryTarget + 'ポイント先取しました！');",
    'single-KO Active victory check'
  );

  patched = replaceBetween(
    patched,
    '      renderPointDots(elId, pts, activeColor) {',
    '      renderFieldSlot(inst, side, z, i, isActive = false) {',
    "      renderPointDots(elId, pts, activeColor, target = 3) {\n" +
      "        const el = document.getElementById(elId); if (!el) return;\n" +
      "        const count = Math.max(3, Math.min(8, Math.floor(Number(target) || 3)));\n" +
      "        el.innerHTML = Array.from({ length: count }, (_, index) => '<span class=\"w-4 h-4 rounded-full border-2 ' + (Number(pts) >= index + 1 ? activeColor : 'bg-slate-200 border-slate-300') + ' inline-block transition\"></span>').join('');\n" +
      "        el.title = '勝利に必要なポイント：' + count;\n" +
      "      },\n\n",
    'variable victory point display'
  );

  patched = replaceExactlyOnce(
    patched,
    "        if (!this.p || !this.o) return;\n        document.getElementById('battle-turn-badge').textContent",
    "        if (!this.p || !this.o) return;\n        if (this.phase === 'play') {\n          this.matsumotoCheckActiveEntry('player');\n          if (!this.isOnlineP2P) this.matsumotoCheckActiveEntry('opp');\n        }\n        document.getElementById('battle-turn-badge').textContent",
    '50-percent Active-entry Ability trigger'
  );
  patched = replaceExactlyOnce(
    patched,
    "        this.renderPointDots('opp-points-dots', this.o.points, 'bg-rose-500 border-rose-700');\n        this.renderPointDots('player-points-dots', this.p.points, 'bg-sky-500 border-sky-700');",
    "        this.renderPointDots('opp-points-dots', this.o.points, 'bg-rose-500 border-rose-700', this.getVictoryTarget('opp'));\n        this.renderPointDots('player-points-dots', this.p.points, 'bg-sky-500 border-sky-700', this.getVictoryTarget('player'));\n        const retreatButton = document.getElementById('btn-retreat');\n        if (retreatButton) {\n          retreatButton.disabled = !!this.p.active?.matsumotoRetreatLocked;\n          retreatButton.title = retreatButton.disabled ? '松本等しいの特性により、にげることができません' : '';\n        }",
    'dynamic victory point display and retreat button lock'
  );

  patched = replaceExactlyOnce(
    patched,
    "        if(['Asleep','Paralyzed'].includes(this.p.active.status)){ui.toast(this.p.active.status==='Asleep'?'ねむり状態のためにげられません':'マヒ状態のためにげられません');return;}",
    "        if(this.p.active.matsumotoRetreatLocked){ui.toast('松本等しいの特性により、にげることができません');return;}\n        if(['Asleep','Paralyzed'].includes(this.p.active.status)){ui.toast(this.p.active.status==='Asleep'?'ねむり状態のためにげられません':'マヒ状態のためにげられません');return;}",
    'retreat action lock'
  );
  patched = replaceExactlyOnce(
    patched,
    "      startRetreat(bi, cost) {\n        if (this.over || this.actionLocked || this.currentSide !== 'player' || !this.p.active || !this.p.bench[bi]) return;",
    "      startRetreat(bi, cost) {\n        if (this.over || this.actionLocked || this.currentSide !== 'player' || !this.p.active || !this.p.bench[bi]) return;\n        if (this.p.active.matsumotoRetreatLocked) { ui.toast('松本等しいの特性により、にげることができません'); return; }",
    'retreat selection action lock'
  );
  patched = replaceExactlyOnce(
    patched,
    "        if (!pr || pr.session !== this.sessionId || pr.picked.length !== pr.cost) return;\n        this.pendingRetreat = null;",
    "        if (!pr || pr.session !== this.sessionId || pr.picked.length !== pr.cost) return;\n        if (this.p.active?.matsumotoRetreatLocked) { this.pendingRetreat = null; this.actionLocked = false; ui.toast('松本等しいの特性により、にげることができません'); this.render(); return; }\n        this.pendingRetreat = null;",
    'retreat confirmation action lock'
  );
  patched = replaceExactlyOnce(
    patched,
    "      execRetreat(bi, cost, picked = null) {\n        if (this.over || this.actionLocked || this.currentSide !== 'player') return;",
    "      execRetreat(bi, cost, picked = null) {\n        if (this.over || this.actionLocked || this.currentSide !== 'player') return;\n        if (this.p.active?.matsumotoRetreatLocked) { ui.toast('松本等しいの特性により、にげることができません'); return; }",
    'retreat execution action lock'
  );

  patched = replaceExactlyOnce(
    patched,
    '          const hitCount=Math.max(1,Math.min(4,Number(ge.randomOpponentPokemonDamageCount)||1));',
    "          const maxHitCount = attackingInst.cardId === '" + CARD_ID + "' ? 8 : 4;\n          const hitCount=Math.max(1,Math.min(maxHitCount,Number(ge.randomOpponentPokemonDamageCount)||1));",
    'eight-hit random attack limit'
  );
  patched = replaceExactlyOnce(
    patched,
    '            target.inst.hp-=amount;\n            hitTotal++;',
    '            target.inst.hp-=amount;\n            this.reflectMatsumotoDamage(side,target.inst,attackingInst,amount);\n            hitTotal++;',
    'reflection from repeated random hits'
  );
  patched = replaceExactlyOnce(patched, 'りゅうせいぐん！相手の', 'ランダム攻撃！相手の', 'localized random-hit attack log');
  patched = replaceExactlyOnce(patched, 'りゅうせいぐん：ランダムに', 'ランダム攻撃：ランダムに', 'localized random-hit summary');

  patched = replaceExactlyOnce(
    patched,
    '        if(ge.selfPokemonDamageTarget>0&&choice?.targetZone){',
    "        if(ge.randomOpponentBenchDamage>0&&opp.bench.length){\n" +
      "          const chance=Math.max(0,Math.min(1,Number(ge.randomOpponentBenchDamageChance)||0));\n" +
      "          for(let bi=0;bi<opp.bench.length;bi++){\n" +
      "            const target=opp.bench[bi];\n" +
      "            if(!target||target.hp<=0||Math.random()>=chance)continue;\n" +
      "            const baseDamage=this.attackDamageAfterDefenses(target,Number(ge.randomOpponentBenchDamage),attC.type,attC.isEx);\n" +
      "            const amount=this.preventFirstAttackDamage(target,baseDamage,false);\n" +
      "            target.hp-=amount;\n" +
      "            this.reflectMatsumotoDamage(side,target,attackingInst,amount);\n" +
      "            this.log('お祭り男の効果！相手のベンチの'+getCardDisplayName(CARD_MAP[target.cardId])+'に'+amount+'ダメージ！');\n" +
      "          }\n" +
      "        }\n" +
      '        if(ge.selfPokemonDamageTarget>0&&choice?.targetZone){',
    'independent 25-percent Bench damage'
  );

  patched = replaceExactlyOnce(
    patched,
    "          opp.active.hp -= damageToApply;\n          this.showDmg(side === 'player' ? 'opp-active' : 'player-active', damageToApply, prev.isWeak);",
    "          opp.active.hp -= damageToApply;\n          this.reflectMatsumotoDamage(side,opp.active,attackingInst,damageToApply);\n          this.showDmg(side === 'player' ? 'opp-active' : 'player-active', damageToApply, prev.isWeak);",
    'reflection from direct Active damage'
  );

  patched = replaceExactlyOnce(
    patched,
    "            target.hp-=extraDamage;\n            if(choice.targetZone==='active'&&extraDamage>0)",
    "            target.hp-=extraDamage;\n            this.reflectMatsumotoDamage(side,target,attackingInst,extraDamage);\n            if(choice.targetZone==='active'&&extraDamage>0)",
    'reflection from selected extra damage'
  );

  patched = replaceExactlyOnce(
    patched,
    '          targets.forEach(b=>{const damage=this.attackDamageAfterDefenses(b,genericBenchAllDamage,attC.type,attC.isEx);b.hp-=this.preventFirstAttackDamage(b,damage,false);});',
    '          targets.forEach(b=>{const damage=this.attackDamageAfterDefenses(b,genericBenchAllDamage,attC.type,attC.isEx);const applied=this.preventFirstAttackDamage(b,damage,false);b.hp-=applied;this.reflectMatsumotoDamage(side,b,attackingInst,applied);});',
    'reflection from all-Bench damage'
  );

  patched = replaceExactlyOnce(
    patched,
    '          target.hp-=damage;\n          const name=getCardDisplayName(CARD_MAP[target.cardId]);',
    "          target.hp-=damage;\n          this.reflectMatsumotoDamage(side,target,(side==='player'?this.p:this.o)?.active,damage);\n          const name=getCardDisplayName(CARD_MAP[target.cardId]);",
    'reflection from generic Bench damage helper'
  );

  const battleAnchor = '    const battle = {';
  const battleAt = patched.indexOf(battleAnchor);
  if (battleAt < 0 || patched.indexOf(battleAnchor, battleAt + battleAnchor.length) >= 0) {
    throw new Error('Expected one battle object marker anchor.');
  }
  patched = patched.replace(battleAnchor, battleAnchor + '\n      ' + PATCH_MARKER);
  patched = replaceExactlyOnce(
    patched,
    "      craftCard(id) {\n        const c = CARD_MAP[id];",
    "      craftCard(id) {\n        const c = CARD_MAP[id];\n        if (!c) { ui.toast('カードデータを読み込めませんでした。図鑑を再読み込みしてください'); return; }\n        if (c.id === '" + CARD_ID + "') {\n          ui.toast('松本等しいは専用コード入力限定のため、パックポイントでは交換できません');\n          return;\n        }",
    'private card pack-point redemption guard'
  );

  patched = replaceExactlyOnce(
    patched,
    "<button onclick=\"deckBuilder.craftCard('${c.id}')\" class=\"px-2 py-0.5 rounded bg-fuchsia-600 text-white text-[10px] font-black\">交換 ${c.rarityEstimated ? 100 : (costMap[c.rarity] || 100)}P</button>",
    "<button ${c.id === '" + CARD_ID + "' ? 'disabled aria-disabled=\"true\"' : `onclick=\"deckBuilder.craftCard('${c.id}')\"`} class=\"px-2 py-0.5 rounded ${c.id === '" + CARD_ID + "' ? 'bg-slate-200 text-slate-500 cursor-not-allowed' : 'bg-fuchsia-600 text-white'} text-[10px] font-black\">${c.id === '" + CARD_ID + "' ? 'コード入力限定' : `交換 ${c.rarityEstimated ? 100 : (costMap[c.rarity] || 100)}P`}</button>",
    'private card pack-point redemption button'
  );
  patched = replaceExactlyOnce(
    patched,
    [
      '        if (isGenomeHack) {',
      '          atk = (CARD_MAP[opp.active.cardId].attacks || [])[copiedAttackIdx];',
      "          if (!atk || atk.fx === 'genome') return;",
      '        }',
      '',
      '        // Single-target and bench-target attacks: the player chooses the target; CPU prefers a likely KO.'
    ].join('\\n'),
    [
      '        if (isGenomeHack) {',
      '          atk = (CARD_MAP[opp.active.cardId].attacks || [])[copiedAttackIdx];',
      "          if (!atk || atk.fx === 'genome') return;",
      '        }',
      '',
      '        const activationResult = this.resolveAttackActivationChance(side, atk, choice);',
      '        if (!activationResult.activated) return;',
      '        choice = activationResult.choice;',
      '',
      '        // Single-target and bench-target attacks: the player chooses the target; CPU prefers a likely KO.'
    ].join('\\n'),
    'Matsumoto attack-level activation check'
  );
  return patched;
}

export { PATCH_MARKER, CARD_ID };
