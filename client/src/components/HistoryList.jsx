import React from "react";

export default function HistoryList({
  conversations,
  q, setQ,
  activeId,
  onSelect,
  onNewChat,
  onShare
}) {
  return (
    <div className="history">
      <div className="search-row">
        <input
          className="search"
          placeholder="Shakisha ibiganiro…"
          value={q}
          onChange={(e)=>setQ(e.target.value)}
        />
        <button className="new-btn" onClick={onNewChat}>Gishya</button>
      </div>
      <div className="hist-list">
        {conversations.map(c => (
          <div
            key={c.id}
            className={`hist-item ${c.id === activeId ? "active":""}`}
            onClick={()=>onSelect(c.id)}
            title={c.title || "Ikiganiro"}
          >
            <div>
              <div className="hist-title">{c.title || "Ikiganiro"}</div>
              <div className="hist-time">{new Date(c.updatedAt || c.createdAt || Date.now()).toLocaleString()}</div>
            </div>
            <div className="hist-actions">
              <button className="hist-chip" onClick={(e)=>{e.stopPropagation(); onShare(c.id);}}>Sangiza</button>
            </div>
          </div>
        ))}
        {conversations.length === 0 && (
          <div style={{opacity:.7, fontSize:".9rem"}}>Nta biganiro bibonetse.</div>
        )}
      </div>
    </div>
  );
}
