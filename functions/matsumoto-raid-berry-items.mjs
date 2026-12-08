const PATCH_MARKER = 'Matsumoto Raid dual berry equipment patch v1';
const RAM_BERRY_ID = 'A2-149';
const SITRUS_BERRY_ID = 'B1-218';
const RAID_BERRY_IDS = [RAM_BERRY_ID, SITRUS_BERRY_ID];

function replaceExactlyOnce(source, needle, replacement, label) {
  const first = source.indexOf(needle);
  const second = first < 0 ? -1 : source.indexOf(needle, first + needle.length);
  const count = first < 0 ? 0 : second < 0 ? 1 : 2;
  if (count !== 1) throw new Error('Expected one ' + label + ' anchor; found ' + count + '.');
  return source.replace(needle, replacement);
}

export function resolveRaidBossBerryItems(inst) {
  if (!inst || typeof inst !== 'object') throw new TypeError('A raid boss Pokémon instance is required.');
  const items = Array.isArray(inst.raidItems) ? [...new Set(inst.raidItems.filter(id => RAID_BERRY_IDS.includes(id)))] : [];
  const triggered = [];
  const logs = [];
  if (items.includes(RAM_BERRY_ID) && (inst.status || (Array.isArray(inst.statusEffects) && inst.statusEffects.length))) {
    inst.status = null;
    inst.statusEffects = [];
    inst.statusUntilTurn = 0;
    items.splice(items.indexOf(RAM_BERRY_ID), 1);
    triggered.push(RAM_BERRY_ID);
    logs.push('ラムのみの効果！松本等しいの特殊状態をすべて回復！');
    logs.push('ラムのみをトラッシュ！');
  }
  const hp = Number(inst.hp);
  const maxHp = Number(inst.maxHp);
  if (items.includes(SITRUS_BERRY_ID) && Number.isFinite(hp) && Number.isFinite(maxHp) && maxHp > 0 && hp <= maxHp / 2) {
    const healed = Math.max(0, Math.min(maxHp, hp + 30) - hp);
    inst.hp = Math.min(maxHp, hp + 30);
    items.splice(items.indexOf(SITRUS_BERRY_ID), 1);
    triggered.push(SITRUS_BERRY_ID);
    logs.push('オボンのみの効果！松本等しいのHPを' + healed + '回復！');
    logs.push('オボンのみをトラッシュ！');
  }
  inst.raidItems = items;
  return { triggered, logs, remaining: [...items] };
}

export function patchMatsumotoRaidBerryItems(html) {
  if (typeof html !== 'string') throw new TypeError('Expected HTML source text.');
  if (html.includes(PATCH_MARKER)) return html;
  let patched = replaceExactlyOnce(
    html,
    '          this.o.active.maxHp = this.raidConfig.bossHp;',
    [
      '          this.o.active.maxHp = this.raidConfig.bossHp;',
      "          // Raid-only stacked berries: normal one-Tool-per-Pokémon rules remain unchanged.",
      "          this.o.active.raidItems = ['A2-149', 'B1-218'];"
    ].join('\n'),
    'initial dual berry equipment'
  );
  patched = replaceExactlyOnce(
    patched,
    '          if(!inst)continue;\n          const effects=Array.isArray(inst.statusEffects)?inst.statusEffects:[];',
    [
      '          if(!inst)continue;',
      '          if(this.raidConfig && inst.cardId === "custom_matsumoto_hitotoshii" && Array.isArray(inst.raidItems)){',
      '            const berries=inst.raidItems;',
      '            if(berries.includes("A2-149")&&(inst.status||(Array.isArray(inst.statusEffects)&&inst.statusEffects.length))){',
      '              this.clearSpecialConditions(inst);',
      '              inst.raidItems=berries.filter(id=>id!=="A2-149");',
      '              this.log("ラムのみの効果！松本等しいの特殊状態をすべて回復！");',
      '              this.log("ラムのみをトラッシュ！");',
      '            }',
      '            const maxHp=Number(inst.maxHp),currentHp=Number(inst.hp);',
      '            if(Array.isArray(inst.raidItems)&&inst.raidItems.includes("B1-218")&&Number.isFinite(maxHp)&&maxHp>0&&Number.isFinite(currentHp)&&currentHp<=maxHp/2){',
      '              const healed=Math.max(0,Math.min(maxHp,currentHp+30)-currentHp);',
      '              inst.hp=Math.min(maxHp,currentHp+30);',
      '              inst.raidItems=inst.raidItems.filter(id=>id!=="B1-218");',
      '              this.log("オボンのみの効果！松本等しいのHPを"+healed+"回復！");',
      '              this.log("オボンのみをトラッシュ！");',
      '            }',
      '          }',
      '          const effects=Array.isArray(inst.statusEffects)?inst.statusEffects:[];'
    ].join('\n'),
    'turn-end raid berry triggers'
  );
  patched = replaceExactlyOnce(
    patched,
    "        const toolHtml=inst.tool?\x60<div class=\"mt-0.5 px-1 rounded bg-amber-100 border border-amber-300 text-amber-900 text-[7px] font-black truncate max-w-full\">どうぐ：\x24{escapeHtml(getCardDisplayName(CARD_MAP[inst.tool]))}</div>\x60:'';",
    [
      "        const toolHtml=inst.tool?\x60<div class=\"mt-0.5 px-1 rounded bg-amber-100 border border-amber-300 text-amber-900 text-[7px] font-black truncate max-w-full\">どうぐ：\x24{escapeHtml(getCardDisplayName(CARD_MAP[inst.tool]))}</div>\x60:'';",
      "        const raidItemsHtml=Array.isArray(inst.raidItems)?inst.raidItems.map(id=>({ 'A2-149':'ラムのみ', 'B1-218':'オボンのみ' }[id])).filter(Boolean).map(name=>\x60<div class=\"mt-0.5 px-1 rounded bg-emerald-100 border border-emerald-300 text-emerald-900 text-[7px] font-black truncate max-w-full\">レイドどうぐ：\x24{escapeHtml(name)}</div>\x60).join(''):'';"
    ].join('\n'),
    'raid berry display renderer'
  );
  patched = replaceExactlyOnce(
    patched,
    '            \x24{toolHtml}',
    '            \x24{toolHtml}\n            \x24{raidItemsHtml}',
    'render both raid berries on Matsumoto'
  );
  patched = replaceExactlyOnce(
    patched,
    "    clean.cardId = RAID_CARD_ID; clean.hp = Number(source.hp); clean.maxHp = Number(source.maxHp);",
    [
      "    clean.cardId = RAID_CARD_ID; clean.hp = Number(source.hp); clean.maxHp = Number(source.maxHp);",
      "    clean.raidItems = Array.isArray(source.raidItems) && source.raidItems.length <= 2 && source.raidItems.every(id => ['A2-149','B1-218'].includes(id)) ? [...new Set(source.raidItems)] : [];"
    ].join('\n'),
    'shared boss berry state validation'
  );
  patched = replaceExactlyOnce(
    patched,
    '<span class="text-xs font-black text-rose-600" id="opp-name">対戦相手</span>',
    '<span class="text-xs font-black text-rose-600" id="opp-name">対戦相手</span>\\n              <span id="raid-boss-berries" class="hidden text-[9px] font-black text-emerald-800 bg-emerald-100 border border-emerald-300 rounded-full px-2 py-0.5"></span>',
    'raid boss equipped berry display label'
  );
  patched = replaceExactlyOnce(
    patched,
    '        if (!this.p || !this.o) return;',
    [
      '        if (!this.p || !this.o) return;',
      "        if (this.raidConfig && this.o.active?.cardId === 'custom_matsumoto_hitotoshii' && !Array.isArray(this.o.active.raidItems)) {",
      "          this.o.active.raidItems = ['A2-149', 'B1-218'];",
      "        }",
      "        const raidBerryLabel = document.getElementById('raid-boss-berries');",
      "        if (raidBerryLabel) {",
      "          const berryNames = this.raidConfig && this.o.active?.cardId === 'custom_matsumoto_hitotoshii' && Array.isArray(this.o.active.raidItems)",
      "            ? this.o.active.raidItems.map(id => ({ 'A2-149': 'ラムのみ', 'B1-218': 'オボンのみ' }[id])).filter(Boolean)",
      "            : [];",
      "          raidBerryLabel.textContent = berryNames.length ? '装備中：' + berryNames.join('・') : '';",
      "          raidBerryLabel.classList.toggle('hidden', berryNames.length === 0);",
      "        }"
    ].join('\\n'),
    'synchronize visible raid berry status with boss instance'
  );
  return patched.replace('</head>', '<meta name="matsumoto-raid-berries" content="' + PATCH_MARKER + '"></head>');
}

export { PATCH_MARKER, RAID_BERRY_IDS, RAM_BERRY_ID, SITRUS_BERRY_ID };