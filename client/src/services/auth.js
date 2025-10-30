const KEY = "mbaza_user";

export function getUser() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export function saveUser(u) {
  try { localStorage.setItem(KEY, JSON.stringify(u || null)); } catch {}
}

export function signOut() {
  try { localStorage.removeItem(KEY); } catch {}
}

export function signInSilently() {
  return getUser();
}
