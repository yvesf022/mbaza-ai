import React, { useEffect, useRef, useState } from "react";

export default function ShareMenu({ onCopyText, onCopyThread }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  return (
    <div className="share-wrap" ref={ref}>
      <button className="btn ghost small" onClick={() => setOpen(!open)} title="Sangira/Kopiya">
        ⋯
      </button>
      {open && (
        <div className="menu-pop">
          <button onClick={onCopyText}>Kopiya iyi nsobanuro</button>
          <button onClick={onCopyThread}>Sangira ikiganiro (kopiya byose)</button>
        </div>
      )}
    </div>
  );
}
