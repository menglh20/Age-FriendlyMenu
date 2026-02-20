import React from "react";
import { useNavigate } from "react-router-dom";
import { loadMenu, loadPrefs, savePrefs } from "../lib/storage.js";
import Toolbar from "../components/Toolbar.jsx";
import Section from "../components/Section.jsx";
import ItemCard from "../components/ItemCard.jsx";
import { addToCart, cartCount } from "../lib/cart.js";
import Toast from "../components/Toast.jsx";


export default function Menu() {
  const nav = useNavigate();
  const menu = loadMenu();
  const [prefs, setPrefs] = React.useState(loadPrefs());
  const [count, setCount] = React.useState(cartCount());

  const [toast, setToast] = React.useState("");
  const toastTimerRef = React.useRef(null);

  function showToast(msg) {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 1500);
  }

  React.useEffect(() => {
    document.documentElement.style.setProperty("--fs", `${prefs.fontScale}rem`);
    savePrefs(prefs);
  }, [prefs]);

  if (!menu) {
    return (
      <div className="app">
        <button className="btn btn-ghost" onClick={() => nav("/")}>← Home</button>
        <div style={{ marginTop: 12, fontWeight: 900 }}>No menu found. Please create one.</div>
        <div style={{ height: 12 }} />
        <button className="btn btn-primary" onClick={() => nav("/builder")}>Create Menu</button>
      </div>
    );
  }

  const groups = new Map();
  for (const it of menu.items) {
    const key = it.category || "Other";
    groups.set(key, [...(groups.get(key) ?? []), it]);
  }
  const categories = Array.from(groups.keys());

function handleAdd(it) {
  addToCart({ id: it.id, name: it.name, price: it.price });
  setCount(cartCount());
  showToast("Successfully added");
}


  return (
    <div className="app">
      <Toolbar
        title="Age-Friendly Menu"
        prefs={prefs}
        setPrefs={setPrefs}
        left={<button className="btn btn-ghost" onClick={() => nav("/")}>← Home</button>}
        right={
          <div className="row">
            <button className="btn btn-ghost" onClick={() => nav("/builder")}>Edit</button>
            <button className="btn btn-primary" onClick={() => nav("/checkout")}>
              Checkout ({count})
            </button>
          </div>
        }
      />

      <div style={{ height: 12 }} />

      <div className="list">
        {categories.map((cat) => (
          <Section key={cat} title={cat} defaultOpen>
            {groups.get(cat).map((it) => (
              <div key={it.id} className="list">
                <ItemCard item={it} prefs={prefs} onClick={() => nav(`/menu/item/${it.id}`)} />
                <button className="btn btn-primary" onClick={() => handleAdd(it)}>
                  Add to Cart
                </button>
              </div>
            ))}
          </Section>
        ))}
      </div>
      <Toast message={toast} />
    </div>
  );
}
