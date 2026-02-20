import React from "react";

export default function ItemCard({ item, prefs, onClick }) {
  return (
    <button
      className="card"
      onClick={onClick}
      style={{
        textAlign: "left",
        background: "transparent",
        color: "inherit",
        cursor: "pointer",
      }}
    >
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div style={{ fontWeight: 900 }}>{item.name}</div>
        <div style={{ fontWeight: 900 }}>${Number(item.price).toFixed(2)}</div>
      </div>

      {!prefs.hideImages && item.imageDataUrl && (
        <img
          src={item.imageDataUrl}
          alt={item.name}
          style={{
            width: "100%",
            maxHeight: 220,
            objectFit: "cover",
            borderRadius: 14,
            marginTop: 10,
          }}
        />
      )}
    </button>
  );
}
