import React, { useEffect, useRef, useState } from "react";

/**
 * Voice recorder + speech-to-text (browser Web Speech API if available)
 * - Tries rw-RW first, falls back to en-US
 * - onTranscript(text) called when final result is ready
 */
export default function Recorder({ onTranscript }) {
  const [recState, setRecState] = useState("idle"); // idle | recording | unsupported
  const recogRef = useRef(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setRecState("unsupported");
      return;
    }
    const r = new SR();
    r.lang = "rw-RW";
    r.continuous = false;
    r.interimResults = true;
    r.maxAlternatives = 1;
    r.onresult = (e) => {
      let final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const chunk = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += chunk;
      }
      if (final.trim() && typeof onTranscript === "function") {
        onTranscript(final.trim());
      }
    };
    r.onend = () => setRecState("idle");
    r.onerror = () => setRecState("idle");
    recogRef.current = r;
  }, [onTranscript]);

  const toggle = () => {
    if (recState === "unsupported") return;
    if (recState === "recording") {
      try { recogRef.current?.stop(); } catch {}
      setRecState("idle");
    } else {
      try {
        // If rw-RW is not recognized by browser, it will still start recording and try best effort.
        recogRef.current.lang = "rw-RW";
        recogRef.current?.start();
        setRecState("recording");
      } catch {
        // fallback
        try {
          recogRef.current.lang = "en-US";
          recogRef.current?.start();
          setRecState("recording");
        } catch {
          setRecState("unsupported");
        }
      }
    }
  };

  if (recState === "unsupported") {
    return (
      <button className="btn ghost small" title="Ijwi ntirishyigikiwe na uyu mushakisha" disabled>
        🎤
      </button>
    );
  }

  return (
    <button
      className={`btn mic ${recState === "recording" ? "rec" : ""}`}
      onClick={toggle}
      title={recState === "recording" ? "Hagarika gufata ijwi" : "Tangira gufata ijwi"}
    >
      🎤
    </button>
  );
}
