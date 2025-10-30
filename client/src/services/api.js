const BASE = process.env.REACT_APP_API_BASE || "http://localhost:8080";

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

async function fetchJson(url, opts = {}, timeoutMs = 30000) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...opts, signal: ctrl.signal });
    const text = await res.text();
    let data;
    try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
    if (!res.ok) {
      const err = new Error(`HTTP ${res.status}`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(t);
  }
}

export async function health() {
  return fetchJson(`${BASE}/api/health`, { method: "GET" }, 6000);
}

export async function chat(message, { retries = 1 } = {}) {
  let lastErr = null;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fetchJson(`${BASE}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message })
      });
    } catch (e) {
      lastErr = e;
      if (e.status === 404) break;
      await sleep(600);
    }
  }
  return {
    reply: "Habaye ikibazo mu buhuzanya na seriveri. Ongera ugerageze nyuma gato.",
    sources: [],
    error: lastErr?.message || "network_error"
  };
}
