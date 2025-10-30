// client/src/services/api.js
const BASE = process.env.REACT_APP_API_BASE || 'http://localhost:8080';

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function fetchJson(url, opts = {}, timeoutMs = 12000) {
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    const text = await res.text();
    let data = {};
    try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(id);
  }
}

export async function health() {
  return fetchJson(`${BASE}/api/health`, { method: 'GET' }, 6000);
}

export async function chat(message, { retries = 1 } = {}) {
  let lastErr = null;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fetchJson(`${BASE}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message })
      }, 30000);
    } catch (e) {
      lastErr = e;
      // 404 usually means wrong base URL or server route; do not spam retries
      if (e.status === 404) break;
      // small backoff
      await sleep(600);
    }
  }
  // give frontend a consistent shape
  return {
    reply: "Habaye ikibazo mu buhuzanya na seriveri. Ongera ugerageze nyuma gato.",
    sources: [],
    error: lastErr?.message || 'network_error'
  };
}
