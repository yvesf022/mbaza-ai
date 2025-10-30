import React from "react";

export default function SourcesPanel({ sources = [] }) {
  if (!sources.length) return (
    <div className="sources-panel card">
      <div className="card-title">Inkomoko</div>
      <div className="muted">Nta nkomoko zigaragara kuri ubu.</div>
    </div>
  );
  return (
    <div className="sources-panel card" role="region" aria-label="Sources">
      <div className="card-title">Inkomoko</div>
      <ul>
        {sources.map((s, i) => (
          <li key={i} className="source-item">
            <div className="source-title">{s.title}</div>
            <div className="source-snippet">{s.snippet}</div>
            {s.url && <a href={s.url} target="_blank" rel="noreferrer" className="small link">Soma byinshi</a>}
          </li>
        ))}
      </ul>
    </div>
  );
}
