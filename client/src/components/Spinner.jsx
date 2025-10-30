import React from "react";

export default function Spinner({ small }) {
  return (
    <span className={`spinner ${small ? 'small' : ''}`} aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 50 50">
        <circle cx="25" cy="25" r="20" stroke="rgba(255,255,255,0.15)" strokeWidth="4" fill="none"/>
        <path d="M45 25a20 20 0 0 1-20 20" stroke="#7c3aed" strokeWidth="4" fill="none" strokeLinecap="round"/>
      </svg>
    </span>
  );
}
