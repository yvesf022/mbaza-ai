// client/src/App.js
import React, { useEffect, useMemo, useRef, useState } from "react";
import "./index.css";

const API_URL =
  (process.env.REACT_APP_API_URL && process.env.REACT_APP_API_URL.trim()) ||
  "http://localhost:8080/api/chat";

export default function App() {
  const [messages, setMessages] = useState([
    { role: "system", text: "Murakaza neza! Andika ikibazo cyawe hasi, igisubizo kizagaragara hano hejuru." }
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  const [optWeb, setOptWeb] = useState(true);
  const [optKB, setOptKB] = useState(true);
  const [optPolish, setOptPolish] = useState(true);

  const [query, setQuery] = useState("");

  const listRef = useRef(null);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, isSending]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter(m => (m.text || "").toLowerCase().includes(q));
  }, [query, messages]);

  function addAssistantPlaceholder() {
    const id = makeId();
    setMessages(prev => [...prev, { role: "assistant", text: "", _id: id }]);
    return id;
  }

  function revealText(id, finalText) {
    const chunks = chunk(finalText, 14);
    let i = 0;
    (function tick() {
      if (i >= chunks.length) return;
      setMessages(prev => {
        const copy = prev.slice();
        const idx = copy.findIndex(m => m._id === id);
        if (idx >= 0) {
          copy[idx] = { ...copy[idx], text: (copy[idx].text || "") + chunks[i] };
        }
        return copy;
      });
      i++;
      setTimeout(tick, 28);
    })();
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || isSending) return;
    setMessages(prev => [...prev, { role: "user", text }]);
    setInput("");
    setIsSending(true);

    const id = addAssistantPlaceholder();

    try {
      const r = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          options: { webSearch: optWeb, useKB: optKB, polishKinyarwanda: optPolish }
        })
      });
      if (!r.ok) {
        const errText = await r.text();
        throw new Error(`HTTP ${r.status}: ${errText.slice(0, 200)}`);
      }
      const data = await r.json();
      const reply = data?.reply || "Ndimo kugerageza kuguha igisubizo cyiza… ongera ugerageze nyuma gato.";
      const sources = Array.isArray(data?.sources) ? data.sources : [];

      revealText(id, reply);

      // attach sources at the end (like ChatGPT cites section)
      if (sources.length) {
        setMessages(prev => {
          const copy = prev.slice();
          const idx = copy.findIndex(m => m._id === id);
          if (idx >= 0) copy[idx] = { ...copy[idx], sources };
          return copy;
        });
      }
    } catch (e) {
      setMessages(prev => {
        const copy = prev.slice();
        const idx = copy.findIndex(m => m._id === id);
        if (idx >= 0) {
          copy[idx] = {
            role: "assistant",
            text:
              "Habaye ikibazo mu guhuza na seriveri. Reba ko backend iri kuri 8080 kandi ko TAVILY_API_KEY na GROQ_API_KEY biri muri server/.env (byuzuye kandi neza), hanyuma ongera ugerageze.",
          };
        }
        return copy;
      });
    } finally {
      setIsSending(false);
    }
  }

  function onKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  async function copyText(txt) {
    try { await navigator.clipboard.writeText(txt || ""); } catch {}
  }

  return (
    <div className="gpt-shell">
      <aside className="gpt-side">
        <div className="brand">
          <div className="logo-dot" />
          <div className="brand-meta">
            <div className="brand-title">Mbaza AI</div>
            <div className="brand-sub">Powered by Umuvuduko 2.5</div>
          </div>
        </div>

        <div className="creators">
          <div className="creator">
            <img src="/creators/yves.jpg" alt="Yves N MD" onError={e => e.currentTarget.style.display="none"} />
            <div className="creator-name">Yves N, MD</div>
          </div>
          <div className="creator">
            <img src="/creators/alphonse.jpg" alt="Pharm. Alphonse M" onError={e => e.currentTarget.style.display="none"} />
            <div className="creator-name">Pharm. Alphonse M</div>
          </div>
        </div>

        <div className="side-tools">
          <input
            className="side-search"
            placeholder="Shakisha mu biganiro"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <label className="toggle">
            <input type="checkbox" checked={optWeb} onChange={e => setOptWeb(e.target.checked)} />
            <span>Shakisha kuri interineti</span>
          </label>
          <label className="toggle">
            <input type="checkbox" checked={optKB} onChange={e => setOptKB(e.target.checked)} />
            <span>Imyanzuro ya KB</span>
          </label>
          <label className="toggle">
            <input type="checkbox" checked={optPolish} onChange={e => setOptPolish(e.target.checked)} />
            <span>Hinoza Ikinyarwanda</span>
          </label>
          <button className="new-chat" onClick={() => setMessages([{ role: "system", text: "Ikiganiro gishya cyatangiye." }])}>
            Ikiganiro gishya
          </button>
        </div>
      </aside>

      <main className="gpt-main">
        <section className="chat-list" ref={listRef} aria-live="polite">
          {filtered.map((m, i) => (
            <div key={i} className={`row ${m.role}`}>
              <div className="bubble">
                <div className="text">{m.text}</div>
                {m.role === "assistant" && Array.isArray(m.sources) && m.sources.length > 0 && (
                  <div className="sources-inline">
                    <div className="src-title">Aho byaturutse</div>
                    <ul>
                      {m.sources.map((s, idx) => (
                        <li key={idx}>
                          <a href={s.url} target="_blank" rel="noreferrer">{s.title || s.url}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="bubble-actions">
                  <button className="icon-btn" title="Kopiya" onClick={() => copyText(m.text)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                      <rect x="9" y="9" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
                      <rect x="2" y="2" width="13" height="13" rx="2" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>

        <div className={`composer ${isSending ? "busy" : ""}`}>
          <div className="composer-pill">
            <textarea
              className="ask"
              placeholder="Andika ikibazo cyawe"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
            />
            <button
              className={`send ${input.trim() ? "visible" : ""}`}
              onClick={handleSend}
              disabled={isSending || !input.trim()}
              title="Koherereza"
              type="button"
            >
              ✈️
            </button>
          </div>
          <div className="composer-hint">Mbaza AI ishobora gukora amakosa. Ongera usuzume ibisubizo niba ari iby'ingenzi.</div>
        </div>
      </main>
    </div>
  );
}

function chunk(s, n) {
  const out = [];
  for (let i = 0; i < s.length; i += n) out.push(s.slice(i, i + n));
  return out;
}

function makeId() {
  try {
    return [...crypto.getRandomValues(new Uint8Array(16))]
      .map(b => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return String(Date.now()) + Math.random().toString(16).slice(2);
  }
}
