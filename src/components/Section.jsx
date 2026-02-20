import React from "react";

export default function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = React.useState(defaultOpen);

  return (
    <div className="card">
      <button
        className="btn btn-ghost"
        onClick={() => setOpen(!open)}
        style={{ width: "100%", textAlign: "left", fontWeight: 950 }}
      >
        {open ? "▾ " : "▸ "} {title}
      </button>

      {open && <div className="list" style={{ marginTop: 10 }}>{children}</div>}
    </div>
  );
}
