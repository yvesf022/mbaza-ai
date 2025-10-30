import React from "react";

export default function OnboardingModal({ open, onClose }) {
  if (!open) return null;
  return (
    <div className="onboard-backdrop" role="dialog" aria-modal="true">
      <div className="onboard-card">
        <h3>
  Uko <span className="brand-text">Mbaza AI</span> ikora
</h3>

        <p>Mbaza AI itanga ibisubizo mu Kinyarwanda. Ku bibazo by'ubuzima, ibisubizo bishingira kuri Rwanda Clinical Guidelines. Ku by'amategeko, ibisubizo ni inama z'ibanze. Ibi si ibisimbura umwuga.</p>
        <ul>
          <li>Shyiramo amakuru y'ingenzi (imyaka, ibimenyetso, imiti ukoresha).</li>
          <li>Niba hari ibimenyetso bikomeye, saba ubufasha bwihuse.</li>
          <li>Ushobora gusaba ubusobanuzi mu Igifaransa, Icyongereza, cyangwa Igishinwa.</li>
        </ul>
        <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:12}}>
          <button className="btn outline" onClick={onClose}>Emeza</button>

        </div>
      </div>
    </div>
  );
}
