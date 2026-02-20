import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { loadMenu, loadPrefs, savePrefs } from "../lib/storage.js";
import { addToCart, cartCount } from "../lib/cart.js";
import Toast from "../components/Toast.jsx";


export default function ItemDetail() {
  const nav = useNavigate();
  const { id } = useParams();
  const menu = loadMenu();
  const [prefs, _] = React.useState(loadPrefs());
  const [count, setCount] = React.useState(cartCount());

  React.useEffect(() => {
    document.documentElement.style.setProperty("--fs", `${prefs.fontScale}rem`);
    savePrefs(prefs);
  }, [prefs]);

  const [toast, setToast] = React.useState("");
  const toastTimerRef = React.useRef(null);

  function showToast(msg) {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 1500);
  }


  const item = menu?.items?.find((x) => x.id === id);

  if (!menu || !item) {
    return (
      <div className="app">
        <button className="btn btn-ghost" onClick={() => nav("/menu")}>← Back</button>
        <div style={{ marginTop: 12, fontWeight: 900 }}>Item not found.</div>
      </div>
    );
  }

  function handleAdd() {
    addToCart({ id: item.id, name: item.name, price: item.price });
    setCount(cartCount());
    showToast("Successfully added");
  }


  return (
    <div className="app">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <button className="btn btn-ghost" onClick={() => nav("/menu")}>← Back to Menu</button>
        <button className="btn btn-primary" onClick={() => nav("/checkout")}>Checkout ({count})</button>
      </div>

      <div style={{ height: 12 }} />

      <div className="card">
        <div style={{ fontWeight: 980, fontSize: "1.8em" }}>{item.name}</div>
        <div style={{ fontWeight: 950, fontSize: "1.4em", marginTop: 6 }}>${Number(item.price).toFixed(2)}</div>
        <div style={{ opacity: 0.85, marginTop: 6 }}>{item.category}</div>

        {!prefs.hideImages && item.imageDataUrl && (
          <img
            src={item.imageDataUrl}
            alt={item.name}
            style={{ width: "100%", maxHeight: 360, objectFit: "cover", borderRadius: 16, marginTop: 12 }}
          />
        )}

        <div style={{ height: 12 }} />
        <button className="btn btn-primary" onClick={handleAdd}>
          Add to Cart
        </button>
      </div>
      <Toast message={toast} />
    </div>
  );
}
