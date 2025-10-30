import React, { useState } from "react";

export default function LoginModal({ onClose, onSubmit }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");

  function submit(e) {
    e.preventDefault();
    if (!email || !pass) return;
    onSubmit({ name: name || "Umukoresha", email, mode });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" style={styles.back}>
      <div className="modal-card" style={styles.card}>
        <h3 style={{marginBottom:10}}>{mode === "login" ? "Injira" : "Iyandikishe"}</h3>
        <p style={{opacity:.7, marginBottom:12}}>Koresha imeyili n'ijambo ry'ibanga. (Local only)</p>
        <form onSubmit={submit} style={{display:"flex", flexDirection:"column", gap:10}}>
          {mode === "signup" && (
            <input value={name} onChange={e=>setName(e.target.value)} placeholder="Amazina yawe" className="search" />
          )}
          <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Ime y'umutumanaho" className="search" />
          <input type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="Ijambo ry'ibanga" className="search" />
          <button className="btn-primary" type="submit">{mode === "login" ? "Injira" : "Iyandikishe"}</button>
        </form>

        <div style={{display:"flex", justifyContent:"space-between", marginTop:10}}>
          <button className="btn-ghost" onClick={()=>setMode(mode==="login"?"signup":"login")}>
            {mode === "login" ? "Nta konti? Iyandikishe" : "Ufite konti? Injira"}
          </button>
          <button className="btn-ghost" onClick={onClose}>Funga</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  back: {
    position:"fixed", inset:0, background:"rgba(0,0,0,.6)",
    display:"flex", alignItems:"center", justifyContent:"center", zIndex:50
  },
  card: {
    width:"min(92vw, 420px)", background:"#0b0b0b", border:"1px solid #222",
    borderRadius:12, padding:16
  }
};
