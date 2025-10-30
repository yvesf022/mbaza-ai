const K = "mbaza_conversations_v1";

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function loadAllConversations() {
  try {
    const raw = localStorage.getItem(K);
    const arr = raw ? JSON.parse(raw) : [];
    // newest first
    return arr.sort((a,b) => (b.updatedAt||0)-(a.updatedAt||0));
  } catch {
    return [];
  }
}

export function persist(arr) {
  try { localStorage.setItem(K, JSON.stringify(arr || [])); } catch {}
}

export function createNewConversation() {
  const conv = {
    id: uid(),
    title: "Ikiganiro gishya",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: []
  };
  const all = loadAllConversations();
  const next = [conv, ...all];
  persist(next);
  return conv;
}

export function saveConversation(conv) {
  const all = loadAllConversations();
  const idx = all.findIndex(c => c.id === conv.id);
  if (idx >= 0) {
    all[idx] = { ...conv, updatedAt: Date.now() };
  } else {
    all.unshift({ ...conv, updatedAt: Date.now() });
  }
  persist(all);
}

export function updateConversationTitle(id, title) {
  const all = loadAllConversations();
  const idx = all.findIndex(c => c.id === id);
  if (idx < 0) return null;
  all[idx] = { ...all[idx], title: (title || "Ikiganiro") };
  persist(all);
  return all[idx];
}
