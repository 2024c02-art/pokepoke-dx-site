(() => {
  'use strict';

  const base = '/api/support/auth';
  let cachedSession = null;
  let cachedAt = 0;

  async function request(path, payload) {
    const options = {
      method: payload ? 'POST' : 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: payload ? { 'Content-Type': 'application/json' } : {}
    };
    if (payload) options.body = JSON.stringify(payload);
    const response = await fetch(base + path, options);
    let data = {};
    try { data = await response.json(); } catch (_) {}
    if (!response.ok) throw new Error(data?.error?.message || '認証処理に失敗しました（' + response.status + '）。');
    return data;
  }

  async function getSession(force = false) {
    if (!force && cachedSession && cachedSession.authenticated &&
        Number(cachedSession.expiresAt) > Date.now() + 30000 && Date.now() - cachedAt < 120000) {
      return cachedSession;
    }
    cachedSession = await request('/session');
    cachedAt = Date.now();
    if (!cachedSession.authenticated) cachedSession.token = '';
    return cachedSession;
  }

  async function getAccessToken() {
    const session = await getSession();
    return session.authenticated && typeof session.token === 'string' ? session.token : '';
  }

  async function login(username, password) {
    const session = await request('/login', { username, password });
    cachedSession = session;
    cachedAt = Date.now();
    return session;
  }

  async function register(username, password) {
    const session = await request('/register', { username, password });
    cachedSession = session;
    cachedAt = Date.now();
    return session;
  }

  async function bootstrapAdmin(username, password, bootstrapSecret) {
    const session = await request('/bootstrap-admin', { username, password, bootstrapSecret });
    cachedSession = session;
    cachedAt = Date.now();
    return session;
  }

  async function logout() {
    try { await request('/logout', {}); }
    finally {
      cachedSession = null;
      cachedAt = 0;
    }
  }

  window.PDX_SUPPORT_AUTH = Object.freeze({
    getSession,
    getAccessToken,
    login,
    register,
    bootstrapAdmin,
    logout
  });
})();
