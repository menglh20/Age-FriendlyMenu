import React from "react";

export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div
      aria-live="polite"
      style={{
        position: "fixed",
        left: "50%",
        bottom: 22,
        transform: "translateX(-50%)",
        background: "#111",
        color: "#fff",
        padding: "12px 16px",
        borderRadius: 999,
        fontWeight: 800,
        boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
        zIndex: 9999,
        maxWidth: "min(90vw, 520px)",
        textAlign: "center",
      }}
    >
      {message}
    </div>
  );
}
