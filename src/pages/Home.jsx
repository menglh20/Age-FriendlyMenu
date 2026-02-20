import React from "react";
import { useNavigate } from "react-router-dom";
import { loadPrefs, savePrefs, loadMenu } from "../lib/storage.js";

export default function Home() {
  const nav = useNavigate();
  const [prefs, setPrefs] = React.useState(loadPrefs());
  const menu = loadMenu();

  React.useEffect(() => {
    document.documentElement.style.setProperty("--fs", `${prefs.fontScale}rem`);
    savePrefs(prefs);
  }, [prefs]);

  return (
    <div className="app">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div style={{ fontWeight: 950, fontSize: "1.6em" }}>Age-Friendly Menu</div>
        <div className="row">
          <span style={{ opacity: 0.85, fontWeight: 700 }}>Text size</span>
          <button className="btn btn-ghost" onClick={() => setPrefs({ ...prefs, fontScale: Math.max(1.0, prefs.fontScale - 0.05) })}>A-</button>
          <button className="btn btn-ghost" onClick={() => setPrefs({ ...prefs, fontScale: Math.min(2.2, prefs.fontScale + 0.05) })}>A+</button>
        </div>
      </div>

      <div style={{ height: 12 }} />

      <div className="list">
        <button className="btn btn-primary big-choice" onClick={() => nav("/builder")}>
          ➕ Create Menu
          <div style={{ opacity: 0.85, fontWeight: 600, marginTop: 6 }}>
            Add items manually or import CSV/XLSX + images ZIP.
          </div>
        </button>

        <button className="btn btn-primary big-choice" onClick={() => (menu ? nav("/menu") : nav("/builder"))}>
          📖 Browse Menu
          <div style={{ opacity: 0.85, fontWeight: 600, marginTop: 6 }}>
            {menu ? `Last updated: ${new Date(menu.updatedAt).toLocaleString()}` : "No menu yet. Create one first."}
          </div>
        </button>
      </div>

      <div style={{ height: 14 }} />
      <div className="card" style={{ opacity: 0.9 }}>
        Designed for older adults: single-column layout, large text, and a focused detail view.
      </div>
    </div>
  );
}
