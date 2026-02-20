import React from "react";

export default function Toolbar({ title, prefs, setPrefs, left, right }) {
  return (
    <div className="row" style={{ justifyContent: "space-between" }}>
      <div className="row">
        {left}
        <div style={{ fontWeight: 900, fontSize: "1.25em" }}>{title}</div>
      </div>

      <div className="row">
        <button
          className="btn btn-ghost"
          onClick={() => setPrefs({ ...prefs, fontScale: Math.max(1.0, +(prefs.fontScale - 0.05).toFixed(2)) })}
        >
          A-
        </button>

        <input
          type="range"
          min={1.0}
          max={2.2}
          step={0.05}
          value={prefs.fontScale}
          onChange={(e) => setPrefs({ ...prefs, fontScale: parseFloat(e.target.value) })}
          style={{ width: 180 }}
          aria-label="Font size"
        />

        <button
          className="btn btn-ghost"
          onClick={() => setPrefs({ ...prefs, fontScale: Math.min(2.2, +(prefs.fontScale + 0.05).toFixed(2)) })}
        >
          A+
        </button>

        {right}
      </div>
    </div>
  );
}
