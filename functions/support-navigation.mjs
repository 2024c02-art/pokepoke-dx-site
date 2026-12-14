const HEADER_HOME_BUTTON = `      <button onclick="app.switchScreen('home')" class="px-2.5 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-[11px] font-black text-slate-700 shrink-0">HOME</button>`;
const HOME_CPU_BUTTON = `              <button onclick="app.switchScreen('lobby'); onlineLobby.setTab('cpu');" class="px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-105 text-slate-950 font-black text-xs sm:text-sm shadow-lg transition active:scale-95">
                CPU対戦
              </button>`;
const HEADER_SUPPORT_LINK = `      <a id="support-nav-link" href="/support/" class="relative px-2.5 h-8 rounded-full bg-indigo-600 hover:bg-indigo-700 text-[11px] font-black text-white shrink-0 inline-flex items-center">お問い合わせ <span id="support-nav-unread" class="hidden absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] leading-4 text-center">0</span></a>`;
const HOME_SUPPORT_BUTTON = `              <a data-support-home-link href="/support/" class="px-5 py-3.5 rounded-2xl bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-800 font-black text-xs sm:text-sm shadow transition active:scale-95 inline-flex items-center justify-center">お問い合わせ</a>`;
const NOTIFICATION_SCRIPT_MARKER = "support-notification-counter";
const NOTIFICATION_SCRIPT = `
/* ${NOTIFICATION_SCRIPT_MARKER} */
(() => {
  const badge = document.getElementById('support-nav-unread');
  const auth = window.PDX_SUPPORT_AUTH;
  if (!badge || !auth || typeof auth.getAccessToken !== 'function') return;
  let loading = false;
  const refreshSupportUnread = async () => {
    if (loading || document.hidden) return;
    loading = true;
    try {
      const token = await auth.getAccessToken();
      if (typeof token !== 'string' || !token) return;
      const response = await fetch('/api/support/tickets', {
        headers: { Authorization: 'Bearer ' + token },
        credentials: 'same-origin',
        cache: 'no-store'
      });
      if (!response.ok) return;
      const data = await response.json();
      const unread = Array.isArray(data.tickets) ? data.tickets.filter(ticket => ticket && ticket.unread).length : 0;
      badge.textContent = String(unread);
      badge.classList.toggle('hidden', unread === 0);
      badge.setAttribute('aria-label', '未読の問い合わせ返信 ' + unread + '件');
    } catch (error) {
      // Notification polling must never interfere with the game.
    } finally {
      loading = false;
    }
  };
  refreshSupportUnread();
  document.addEventListener('visibilitychange', refreshSupportUnread);
})();
`;

export function patchSupportNavigation(html) {
  if (typeof html !== "string") throw new TypeError("Expected HTML source text.");
  if (html.includes('id="support-nav-link"') && html.includes("data-support-home-link") && html.includes(NOTIFICATION_SCRIPT_MARKER)) {
    return html;
  }
  const headerCount = html.split(HEADER_HOME_BUTTON).length - 1;
  const homeCount = html.split(HOME_CPU_BUTTON).length - 1;
  if (headerCount !== 1 || homeCount !== 1) {
    throw new Error(`Expected one header Home button and one CPU home action; found header=${headerCount}, home=${homeCount}.`);
  }
  let output = html.replace(HEADER_HOME_BUTTON, HEADER_SUPPORT_LINK + "\n" + HEADER_HOME_BUTTON);
  output = output.replace(HOME_CPU_BUTTON, HOME_CPU_BUTTON + "\n" + HOME_SUPPORT_BUTTON);
  const scriptEnd = output.lastIndexOf("</script>");
  const scriptStart = output.lastIndexOf("<script>", scriptEnd);
  if (scriptStart < 0 || scriptEnd <= scriptStart) {
    throw new Error("Could not find the main inline script for support notification code.");
  }
  // Inject into the existing game script so production checks that parse the
  // single application script continue to validate the entire application.
  output = output.slice(0, scriptEnd) + "\n" + NOTIFICATION_SCRIPT + "\n" + output.slice(scriptEnd);
  return output;
}
