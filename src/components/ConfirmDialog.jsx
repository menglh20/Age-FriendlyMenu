import React from "react";

export default function ConfirmDialog({
  open,
  title = "Confirm",
  message = "Are you sure?",
  confirmText = "Yes",
  cancelText = "No",
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onCancel}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.45)",
        display: "grid",
        placeItems: "center",
        padding: 16,
        zIndex: 10000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "min(560px, 95vw)",
          background: "#fff",
          color: "#111",
          borderRadius: 18,
          border: "1px solid rgba(0,0,0,0.18)",
          padding: 16,
          boxShadow: "0 12px 30px rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ fontWeight: 950, fontSize: "1.25em" }}>{title}</div>
        <div style={{ marginTop: 10, opacity: 0.9 }}>{message}</div>

        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 16 }}>
          <button
            className="btn btn-ghost"
            onClick={onCancel}
            style={{ minWidth: 110 }}
          >
            {cancelText}
          </button>
          <button
            className="btn btn-primary"
            onClick={onConfirm}
            style={{ minWidth: 110 }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
