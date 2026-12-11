const PATCH_MARKER = '/* CPU and raid opening coin toss patch v1 */';

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function decideOpeningPlayerFirst(randomValue) {
  const value = Number(randomValue);
  if (!Number.isFinite(value) || value < 0 || value >= 1) {
    throw new RangeError('Opening turn random value must be in [0, 1).');
  }
  return value < 0.5;
}

const OPENING_COIN_HELPER = [
  'function decideOpeningPlayerFirst(randomValue) { const value = Number(randomValue); if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError("Opening turn random value must be in [0, 1)."); return value < 0.5; }',
  'async function playOpeningTurnCoinToss(playerFirst, opponentName) {',
  '  const overlay = document.getElementById("battle-coin-overlay");',
  '  const disc = document.getElementById("coin-disc");',
  '  const title = document.getElementById("coin-title");',
  '  const sub = document.getElementById("coin-sub");',
  '  if (!overlay || !disc || !title || !sub) return;',
  '  title.textContent = "先攻・後攻決定";',
  '  sub.textContent = "コイントスで先攻を決めます";',
  '  overlay.classList.remove("hidden");',
  '  disc.classList.remove("anim-coin-spin");',
  '  void disc.offsetWidth;',
  '  disc.classList.add("anim-coin-spin");',
  '  disc.textContent = "?";',
  '  if (typeof sound !== "undefined" && typeof sound.tone === "function") sound.tone(560, "triangle", 0.16, 0.12);',
  '  await new Promise(resolve => setTimeout(resolve, 520));',
  '  disc.textContent = playerFirst ? "オモテ" : "ウラ";',
  '  disc.style.background = playerFirst',
  '    ? "linear-gradient(135deg, #fef08a, #f59e0b)"',
  '    : "linear-gradient(135deg, #cbd5e1, #475569)";',
  '  sub.textContent = playerFirst ? "オモテ！あなたが先攻！" : "ウラ！" + String(opponentName || "相手") + "が先攻！";',
  '  if (typeof sound !== "undefined" && typeof sound.tone === "function") sound.tone(playerFirst ? 660 : 280, "triangle", 0.18, 0.14);',
  '  await new Promise(resolve => setTimeout(resolve, 1050));',
  '  overlay.classList.add("hidden");',
  '  disc.classList.remove("anim-coin-spin");',
  '  disc.style.background = "";',
  '}',
  ''
].join('\n');

export function patchBattleOpeningTurnCoinToss(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;

  let patched = replaceExactlyOnce(
    html,
    '    const battle = {',
    OPENING_COIN_HELPER + '    const battle = {',
    'opening coin toss helper'
  );

  patched = replaceExactlyOnce(
    patched,
    "        this.mode = cfg.mode || 'cpu';",
    "        this.mode = cfg.mode || 'cpu';\n        this.openingFirstTurnDecided = false;\n        this.openingCoinTossPending = false;",
    'opening coin toss session reset'
  );

  patched = replaceExactlyOnce(
    patched,
    "      beginBattleAfterSetup() {\n        if (this.setupStarted || !this.localSetupReady || (this.isOnlineP2P && !this.remoteSetupReady)) return;\n        this.setupStarted = true;",
    [
      '      beginBattleAfterSetup() {',
      '        if (this.setupStarted || !this.localSetupReady || (this.isOnlineP2P && !this.remoteSetupReady)) return;',
      "        const shouldFlipOpeningTurn = !this.isOnlineP2P && (this.mode === 'cpu' || (this.mode === 'raid' && !this.raidConfig?.cooperative));",
      '        if (shouldFlipOpeningTurn && !this.openingFirstTurnDecided) {',
      '          if (this.openingCoinTossPending) return;',
      '          this.openingCoinTossPending = true;',
      '          this.openingFirstTurnDecided = true;',
      '          this.isFirstTurnPlayer = decideOpeningPlayerFirst(Math.random());',
      '          const openingSession = this.sessionId;',
      '          playOpeningTurnCoinToss(this.isFirstTurnPlayer, this.mode === "raid" ? (this.o?.name || "レイドボス") : (this.o?.name || "CPU")).catch(error => { console.warn("[Opening coin toss] animation failed:", error); }).then(() => {',
      '            if (openingSession !== this.sessionId || this.setupStarted || this.phase !== "setup") return;',
      '            this.openingCoinTossPending = false;',
      '            this.beginBattleAfterSetup();',
      '          });',
      '          return;',
      '        }',
      '        this.setupStarted = true;'
    ].join('\n'),
    'CPU and solo raid opening coin toss'
  );

  patched = replaceExactlyOnce(
    patched,
    "        } else {\n          // Guest waits for the host's first turn; do not create a phantom local turn.\n          this.currentSide = 'opp';\n          this.log('相手（先攻）のターンです...');\n          this.render();\n        }\n      },",
    [
      '        } else if (this.isOnlineP2P) {',
      '          // Online guest waits for the host-owned first turn.',
      "          this.currentSide = 'opp';",
      "          this.log('相手（先攻）のターンです...');",
      '          this.render();',
      '        } else {',
      '          // In a local CPU or solo raid match, actually start the opponent turn when the coin toss selects them.',
      "          this.startTurn('opp');",
      '        }',
      '      },'
    ].join('\n'),
    'start local opponent first turn'
  );

  return patched.replace('</head>', '<meta name="battle-opening-coin-toss" content="' + PATCH_MARKER + '"></head>');
}

export { PATCH_MARKER };
