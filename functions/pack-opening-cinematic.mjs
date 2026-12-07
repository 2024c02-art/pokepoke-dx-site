function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const duplicate = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : duplicate < 0 ? 1 : 2;
  if (count !== 1) {
    throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  }
  return source.slice(0, first) + replacement + source.slice(first + needle.length);
}

function patchMethod(html, startMarker, endMarker, replacements, label) {
  const start = html.indexOf(startMarker);
  if (start < 0) throw new Error('Could not find ' + label + ' method.');
  const end = html.indexOf(endMarker, start + startMarker.length);
  if (end < 0) throw new Error('Could not find end of ' + label + ' method.');
  let method = html.slice(start, end);
  for (const [needle, replacement, name] of replacements) {
    method = replaceExactlyOnce(method, needle, replacement, label + ' ' + name);
  }
  return html.slice(0, start) + method + html.slice(end);
}

const STYLE_MARKER = '<style id="pack-opening-cinematic-styles">';
const HTML_MARKER = '<!-- pack opening cinematic v1 -->';

const STYLE = [
  '  <style id="pack-opening-cinematic-styles">',
  '    #swipe-pack-box { transform-style: preserve-3d; }',
  '    #pack-top-tear { transform-origin: left top; backface-visibility: hidden; box-shadow: inset 0 -5px 8px rgba(15,23,42,.18); }',
  '    #swipe-pack-box.pack-ripping { animation: packRipShake .42s cubic-bezier(.2,.8,.2,1); }',
  '    @keyframes packIdleFloat { 0%,100% { translate: 0 0; rotate: 0deg; } 50% { translate: 0 -7px; rotate: -.6deg; } }',
  '    @keyframes packRipShake { 0% { transform: translateX(0) rotate(0); } 18% { transform: translateX(-7px) rotate(-2deg); } 38% { transform: translateX(8px) rotate(2deg); } 62% { transform: translateX(-4px) rotate(-1deg); } 100% { transform: translateX(0) rotate(0); } }',
  '    .pack-reveal-panel { position: relative; overflow: hidden; border: 1px solid rgba(255,255,255,.88); border-radius: 28px; padding: clamp(14px,3vw,28px); background: radial-gradient(ellipse at 50% 30%, rgba(255,255,255,.98), rgba(224,242,254,.96) 48%, rgba(191,219,254,.96)); box-shadow: 0 22px 60px rgba(30,64,175,.18), inset 0 0 36px rgba(255,255,255,.9); }',
  '    .pack-reveal-panel:before { content: ""; position: absolute; inset: 0; pointer-events: none; opacity: .34; background: repeating-linear-gradient(135deg, transparent 0 22px, rgba(255,255,255,.42) 23px 24px, transparent 25px 48px); }',
  '    .pack-reveal-heading, .pack-reveal-content { position: relative; z-index: 1; }',
  '    .pack-reveal-single-stage { min-height: 24rem; perspective: 1400px; padding: 1rem .25rem; }',
  '    .pack-reveal-single-stage:not(.hidden) { display: flex; align-items: center; justify-content: center; }',
  '    .pack-reveal-back { position: relative; width: 10.4rem; height: 15.2rem; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: .8rem; overflow: hidden; border-radius: 17px; color: #f8fafc; border: 5px solid #e0f2fe; background: radial-gradient(circle at 50% 45%, #38bdf8 0 13%, #1e40af 14% 34%, #0f172a 68%); box-shadow: 0 18px 38px rgba(15,23,42,.35), inset 0 0 0 2px rgba(255,255,255,.4); animation: packBackFloat 2.5s ease-in-out infinite; }',
  '    .pack-reveal-back:before, .pack-reveal-back:after { content: ""; position: absolute; width: 9rem; height: 9rem; border: 2px solid rgba(255,255,255,.55); border-radius: 50%; }',
  '    .pack-reveal-back:after { width: 5.5rem; height: 5.5rem; border-color: rgba(255,255,255,.78); }',
  '    .pack-reveal-back span { position: relative; z-index: 1; text-shadow: 0 2px 8px rgba(0,0,0,.65); }',
  '    @keyframes packBackFloat { 0%,100% { transform: translateY(0) rotateY(-7deg) rotateZ(-1deg); } 50% { transform: translateY(-8px) rotateY(7deg) rotateZ(1deg); } }',
  '    .pack-reveal-card-face { position: relative; z-index: 2; animation: packPocketCardFlip .62s cubic-bezier(.18,.78,.2,1) both; transform-origin: center; }',
  '    .pack-reveal-card-face .pk-card { transform: scale(1.58); transform-origin: center; }',
  '    @keyframes packPocketCardFlip { 0% { opacity: 0; transform: rotateY(88deg) scale(.78); filter: brightness(1.8); } 62% { opacity: 1; transform: rotateY(-8deg) scale(1.04); } 100% { opacity: 1; transform: rotateY(0) scale(1); filter: brightness(1); } }',
  '    .pack-reveal-card-face--rare:before { content: ""; position: absolute; z-index: -1; inset: -22px; border-radius: 30px; background: conic-gradient(from 30deg, #fde68a, #f0abfc, #7dd3fc, #fde68a); filter: blur(20px); opacity: .85; animation: packRareAura 1.8s ease-in-out infinite alternate; }',
  '    @keyframes packRareAura { from { transform: scale(.92) rotate(-8deg); opacity: .58; } to { transform: scale(1.12) rotate(8deg); opacity: 1; } }',
  '    .pack-reveal-rarity-stamp { position: absolute; z-index: 5; top: -1.1rem; left: 50%; transform: translateX(-50%) rotate(-5deg); padding: .3rem .8rem; border: 1px solid rgba(255,255,255,.9); border-radius: 999px; color: #422006; background: linear-gradient(100deg,#fde68a,#fef3c7,#fbbf24); box-shadow: 0 5px 18px rgba(146,64,14,.32); font-size: 10px; font-weight: 1000; letter-spacing: .14em; white-space: nowrap; }',
  '    .pack-reveal-bulk-grid:not(.hidden) { display: grid !important; grid-template-columns: repeat(5,minmax(0,1fr)); grid-auto-flow: row; grid-auto-rows: min-content; align-items: start; justify-items: stretch; gap: .65rem; width: 100%; max-width: 62rem; max-height: 62vh; overflow: auto; padding: .85rem; margin: .2rem auto; }',
  '    .pack-reveal-bulk-card { position: relative; display: block; width: 100%; min-width: 0; min-height: 0; opacity: 0; animation: packBulkCardFlip .62s cubic-bezier(.18,.78,.2,1) forwards; animation-delay: var(--reveal-delay,0ms); transform-origin: center; }',
  '    .pack-reveal-bulk-card .pk-card { position: relative; display: flex !important; box-sizing: border-box; width: 100% !important; max-width: 100% !important; min-width: 0 !important; height: auto !important; min-height: 0 !important; aspect-ratio: 2 / 3; flex: none !important; margin: 0 !important; padding: .28rem !important; }',
  '    #pack-opening-results-grid { display: grid !important; grid-template-columns: repeat(2,minmax(0,1fr)); grid-auto-flow: row; grid-auto-rows: min-content; justify-items: stretch; align-items: start; gap: .65rem; }',
  '    #pack-opening-results-grid > div { position: relative; display: flex; align-items: flex-start; justify-content: center; width: 100%; min-width: 0; min-height: 0; }',
  '    #pack-opening-results-grid .pk-card { position: relative; display: flex !important; box-sizing: border-box; width: min(100%,7rem) !important; max-width: 7rem !important; min-width: 0 !important; height: auto !important; min-height: 0 !important; aspect-ratio: 2 / 3; flex: none !important; margin: 0 !important; }',
  '    @media (min-width: 640px) { #pack-opening-results-grid { grid-template-columns: repeat(5,minmax(0,1fr)); } }',
  '    @media (min-width: 768px) { #pack-opening-results-grid { grid-template-columns: repeat(6,minmax(0,1fr)); } }',
  '    @media (min-width: 1024px) { #pack-opening-results-grid { grid-template-columns: repeat(8,minmax(0,1fr)); } }',
  '    .pack-reveal-bulk-card--rare .pk-card { box-shadow: 0 0 0 2px #fbbf24, 0 0 18px rgba(245,158,11,.8), 0 7px 18px rgba(15,23,42,.22) !important; }',
  '    @keyframes packBulkCardFlip { 0% { opacity: 0; transform: perspective(900px) rotateY(88deg) translateY(12px) scale(.86); filter: brightness(1.8); } 70% { opacity: 1; transform: perspective(900px) rotateY(-7deg) translateY(0) scale(1.02); } 100% { opacity: 1; transform: perspective(900px) rotateY(0) translateY(0) scale(1); filter: brightness(1); } }',
  '    #pack-ten-stage .anim-pack-pop { animation: packTenBurst .86s cubic-bezier(.2,.8,.2,1) both; }',
  '    @keyframes packTenBurst { 0% { opacity: 0; transform: translateY(24px) scale(.6) rotate(-8deg); } 42% { opacity: 1; transform: translateY(-8px) scale(1.12) rotate(5deg); filter: brightness(1.5); } 72% { transform: translateY(0) scale(.98) rotate(-2deg); } 100% { opacity: 1; transform: translateY(0) scale(1) rotate(0); filter: brightness(1); } }',
  '    @media (max-width: 640px) { .pack-reveal-single-stage { min-height: 21rem; } .pack-reveal-card-face .pk-card { transform: scale(1.38); } .pack-reveal-bulk-grid:not(.hidden) { grid-template-columns: repeat(3,minmax(0,1fr)); gap: .42rem; padding: .45rem; max-height: 58vh; } #pack-opening-results-grid { gap: .42rem; } }',
  '    @media (prefers-reduced-motion: reduce) { #swipe-pack-box, #swipe-pack-box.pack-ripping, .pack-reveal-back, .pack-reveal-card-face, .pack-reveal-bulk-card, #pack-ten-stage .anim-pack-pop { animation-duration: .01ms !important; animation-iteration-count: 1 !important; } }',
  '  </style>'
].join('\n') + '\n';

const MARKUP = [
  '      <!-- pack opening cinematic v1 -->',
  '      <div id="pack-reveal-stage" class="hidden w-full flex flex-col items-center gap-4 py-4">',
  '        <div class="pack-reveal-panel w-full max-w-5xl">',
  '          <div class="pack-reveal-heading text-center space-y-2">',
  '            <span class="inline-flex rounded-full bg-sky-900 text-white px-3 py-1 text-[9px] font-black tracking-[.2em]">POCKET PACK OPENING</span>',
  '            <h3 id="pack-reveal-title" class="text-xl sm:text-2xl font-black text-slate-900">カードを1枚ずつめくろう</h3>',
  '            <p id="pack-reveal-subtitle" class="text-xs sm:text-sm font-bold text-slate-600">パックから出てきたカードを確認しよう</p>',
  '            <div id="pack-reveal-counter" class="text-[11px] font-black text-sky-800 tabular-nums">0 / 5</div>',
  '          </div>',
  '          <div class="pack-reveal-content mt-3">',
  '            <div id="pack-reveal-visual" class="pack-reveal-single-stage">',
  '              <div class="pack-reveal-back"><span class="text-[9px] font-black tracking-[.25em]">POKÉ POKÉ DX</span><span class="text-lg font-black tracking-[.18em]">CARD</span></div>',
  '            </div>',
  '            <div id="pack-reveal-grid" class="pack-reveal-bulk-grid hidden"></div>',
  '            <p id="pack-reveal-prompt" class="text-center text-xs font-bold text-slate-600 mt-2">タップして最初のカードをめくろう</p>',
  '            <div class="flex flex-wrap items-center justify-center gap-2 mt-4">',
  '              <button id="pack-reveal-action" type="button" onclick="packSystem.revealNext()" class="px-7 py-3 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-700 text-white text-sm font-black shadow-lg active:scale-95 transition">1枚目をめくる</button>',
  '              <button type="button" onclick="packSystem.finishReveal()" class="px-4 py-3 rounded-2xl bg-white/80 border border-slate-300 text-slate-600 text-xs font-black">演出をスキップ</button>',
  '            </div>',
  '          </div>',
  '        </div>',
  '      </div>'
].join('\n') + '\n';

const ORIGINAL_RESULT_FLOW = [
  "        document.getElementById('pack-stage').classList.add('hidden');",
  "        document.getElementById('pack-swipe-stage').classList.add('hidden');",
  "        document.getElementById('pack-ten-stage').classList.add('hidden');",
  "        document.getElementById('pack-results').classList.remove('hidden');",
  '        this.renderPulled(pulled);'
].join('\n');

const REPLACEMENT_RESULT_FLOW = '        this.showReveal(pulled, { count, pointsEarned, srCnt });';

const CINEMATIC_METHODS = [
  '      showReveal(list, meta = {}) {',
  '        const cards = Array.isArray(list) ? list : [];',
  '        this.revealCards = cards;',
  '        this.revealIndex = -1;',
  "        this.revealMode = Number(meta.count) >= 10 ? 'bulk' : 'single';",
  "        this.revealSummary = (Number(meta.count) || 1) + 'パック(' + cards.length + '枚)開封！ SR以上: ' + (Number(meta.srCnt) || 0) + '枚 / パックポイント +' + (Number(meta.pointsEarned) || 0);",
  "        ['pack-stage', 'pack-swipe-stage', 'pack-ten-stage', 'pack-results'].forEach(id => document.getElementById(id).classList.add('hidden'));",
  "        document.getElementById('pack-reveal-stage').classList.remove('hidden');",
  "        const visual = document.getElementById('pack-reveal-visual');",
  "        const grid = document.getElementById('pack-reveal-grid');",
  "        const action = document.getElementById('pack-reveal-action');",
  "        document.getElementById('pack-reveal-title').textContent = this.revealMode === 'bulk' ? '10パックが一斉に開封！' : 'カードを1枚ずつめくろう';",
  "        document.getElementById('pack-reveal-subtitle').textContent = this.revealMode === 'bulk' ? 'パックから飛び出したカードが次々に現れる！' : 'カードの裏面をタップして、表を確認しよう';",
  "        document.getElementById('pack-reveal-counter').textContent = this.revealMode === 'bulk' ? cards.length + '枚' : '0 / ' + cards.length;",
  "        action.textContent = this.revealMode === 'bulk' ? '獲得カード一覧を見る' : '1枚目をめくる';",
  "        if (this.revealMode === 'bulk') {",
  "          visual.classList.add('hidden');",
  "          grid.classList.remove('hidden');",
  "          grid.innerHTML = cards.map((item, index) => {",
  "            const rarity = String(item.card.catalogRarity || item.card.rarity || '').toUpperCase();",
  "            const isRare = ['RR', 'SR', 'SAR', 'UR', 'SSR', 'IM', 'AR', 'S', 'PR', 'CHR', 'CSR'].includes(rarity);",
  "            const delay = Math.min(index * 48, 2600);",
  "            return '<div class=\"pack-reveal-bulk-card ' + (isRare ? 'pack-reveal-bulk-card--rare' : '') + '\" style=\"--reveal-delay:' + delay + 'ms\">' + ui.renderMiniCard(item.card.id, { isNew: item.isNew }) + '</div>';",
  "          }).join('');",
  "          sound.draw();",
  "          if ((Number(meta.srCnt) || 0) > 0) sound.rarePull();",
  "          document.getElementById('pack-reveal-prompt').textContent = 'レアカードは光の演出で強調されるよ';",
  "        } else {",
  "          grid.classList.add('hidden');",
  "          visual.classList.remove('hidden');",
  "          visual.innerHTML = '<div class=\"pack-reveal-back\"><span class=\"text-[9px] font-black tracking-[.25em]\">POKÉ POKÉ DX</span><span class=\"text-lg font-black tracking-[.18em]\">CARD</span></div>';",
  "          document.getElementById('pack-reveal-prompt').textContent = 'タップして最初のカードをめくろう';",
  "        }",
  "        action.onclick = () => this.revealNext();",
  '      },',
  '      revealNext() {',
  "        if (this.revealMode === 'bulk') return this.finishReveal();",
  "        const cards = Array.isArray(this.revealCards) ? this.revealCards : [];",
  "        if (!cards.length || this.revealIndex >= cards.length - 1) return this.finishReveal();",
  '        this.revealIndex += 1;',
  '        const item = cards[this.revealIndex];',
  '        sound.draw();',
  "        const rarity = String(item.card.catalogRarity || item.card.rarity || '').toUpperCase();",
  "        const isRare = ['RR', 'SR', 'SAR', 'UR', 'SSR', 'IM', 'AR', 'S', 'PR', 'CHR', 'CSR'].includes(rarity);",
  "        if (isRare) sound.rarePull();",
  "        const visual = document.getElementById('pack-reveal-visual');",
  "        visual.innerHTML = '<div class=\"pack-reveal-card-face ' + (isRare ? 'pack-reveal-card-face--rare' : '') + '\">' + ui.renderMiniCard(item.card.id, { isNew: item.isNew }) + '</div>' + (isRare ? '<div class=\"pack-reveal-rarity-stamp\">SPECIAL PULL</div>' : '');",
  "        document.getElementById('pack-reveal-title').textContent = isRare ? 'レアカードが現れた！' : 'カードをめくった！';",
  "        document.getElementById('pack-reveal-subtitle').textContent = item.card.name || item.card.id || '獲得カード';",
  "        document.getElementById('pack-reveal-counter').textContent = (this.revealIndex + 1) + ' / ' + cards.length;",
  "        document.getElementById('pack-reveal-prompt').textContent = isRare ? '特別な輝きをチェック！' : '次のカードもめくってみよう';",
  "        document.getElementById('pack-reveal-action').textContent = this.revealIndex >= cards.length - 1 ? '獲得カード一覧を見る' : '次のカードをめくる';",
  '      },',
  '      finishReveal() {',
  "        const cards = Array.isArray(this.revealCards) ? this.revealCards : this.lastPulled;",
  "        document.getElementById('pack-reveal-stage').classList.add('hidden');",
  "        document.getElementById('pack-results').classList.remove('hidden');",
  "        document.getElementById('pack-result-summary').textContent = this.revealSummary || '獲得カード一覧';",
  '        this.renderPulled(this.lastPulled || cards || []);',
  '        this.revealCards = null;',
  '        this.revealIndex = -1;',
  '        this.revealMode = null;',
  '      },'
].join('\n') + '\n';

export function patchPackOpeningCinematic(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(HTML_MARKER) || html.includes(STYLE_MARKER)) return html;

  let patched = replaceExactlyOnce(html, '</head>', STYLE + '</head>', 'document head');
  patched = replaceExactlyOnce(
    patched,
    '      <div id="pack-ten-stage"',
    MARKUP + '      <div id="pack-ten-stage"',
    'pack reveal stage'
  );

  patched = replaceExactlyOnce(
    patched,
    ORIGINAL_RESULT_FLOW,
    REPLACEMENT_RESULT_FLOW,
    'pack result transition'
  );

  patched = replaceExactlyOnce(
    patched,
    '      sortResults(mode) {',
    CINEMATIC_METHODS + '      sortResults(mode) {',
    'pack reveal methods'
  );

  patched = replaceExactlyOnce(
    patched,
    "['pack-swipe-stage', 'pack-ten-stage', 'pack-results']",
    "['pack-swipe-stage', 'pack-ten-stage', 'pack-reveal-stage', 'pack-results']",
    'pack reset hidden-stage list'
  );

  patched = patchMethod(
    patched,
    '      preparePackSwipe(packId) {',
    '\n      openTenPacks(',
    [
      [
        '          this.opening = true;\n          sound.packRip();',
        '          this.opening = true;\n          box.classList.remove(\'pack-ripping\');\n          void box.offsetWidth;\n          box.classList.add(\'pack-ripping\');\n          sound.packRip();',
        'pack tear animation trigger'
      ]
    ],
    'single-pack swipe'
  );

  patched = patchMethod(
    patched,
    '      openTenPacks(packId) {',
    '\n      executeOpen(',
    [['}, 820);', '}, 1320);', 'ten-pack opening duration']],
    'ten-pack opening'
  );

  const executeSignature = patched.includes('      executeOpen(packId, count, requestToken = null) {')
    ? '      executeOpen(packId, count, requestToken = null) {'
    : '      executeOpen(packId, count) {';
  patched = patchMethod(
    patched,
    executeSignature,
    '\n      sortResults(',
    [['        sound.rarePull();', '        // Rare-pull audio is played at card reveal, not before the reveal sequence.', 'defer rare-pull fanfare']],
    'pack execution audio'
  );

  return patched;
}
