import React from "react";
import { useNavigate } from "react-router-dom";
import { loadPrefs, savePrefs } from "../lib/storage.js";
import { loadCart, setQty, removeFromCart, cartTotal, clearCart } from "../lib/cart.js";
import Toolbar from "../components/Toolbar.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Toast from "../components/Toast.jsx";


export default function Checkout() {
  const nav = useNavigate();
  const [prefs, setPrefs] = React.useState(loadPrefs());
  const [cart, setCart] = React.useState(loadCart());
  const [showClearDialog, setShowClearDialog] = React.useState(false);
  const [showPlaceDialog, setShowPlaceDialog] = React.useState(false);
  const [toast, setToast] = React.useState("");
	const toastTimerRef = React.useRef(null);

	function showToast(msg) {
	setToast(msg);
	if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
	toastTimerRef.current = setTimeout(() => setToast(""), 1800);
	}


  React.useEffect(() => {
    document.documentElement.style.setProperty("--fs", `${prefs.fontScale}rem`);
    savePrefs(prefs);
  }, [prefs]);

  function updateQty(id, qty) {
    setCart(setQty(id, qty));
  }

  function remove(id) {
    setCart(removeFromCart(id));
  }

  function doClear() {
    setShowClearDialog(true);
  }

  function confirmClear() {
  clearCart();
  setCart([]);
  setShowClearDialog(false);
	}

	function cancelClear() {
		setShowClearDialog(false);
	}

	function confirmPlaceOrder() {
	clearCart();
	setCart([]);
	setShowPlaceDialog(false);
	showToast("✅ Order placed successfully");
	}

	function cancelPlaceOrder() {
		setShowPlaceDialog(false);
	}


  const total = cartTotal();

  return (
    <div className="app">
      <Toolbar
        title="Checkout"
        prefs={prefs}
        setPrefs={setPrefs}
        left={<button className="btn btn-ghost" onClick={() => nav("/menu")}>← Back</button>}
        right={<button className="btn btn-ghost" onClick={doClear}>Clear Cart</button>}
      />

      <div style={{ height: 12 }} />

      {cart.length === 0 ? (
        <div className="card">
          <div style={{ fontWeight: 900 }}>Your cart is empty.</div>
          <div style={{ height: 10 }} />
          <button className="btn btn-primary" onClick={() => nav("/menu")}>Browse Menu</button>
        </div>
      ) : (
        <>
          <div className="card">
            <div style={{ fontWeight: 900, fontSize: "1.15em" }}>Items</div>
            <div style={{ height: 10 }} />

            <div className="list">
              {cart.map((it) => (
                <div key={it.id} className="card">
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <div style={{ fontWeight: 900 }}>{it.name}</div>
                    <div style={{ fontWeight: 900 }}>${Number(it.price).toFixed(2)}</div>
                  </div>

                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <div className="row">
                      <button className="btn btn-ghost" onClick={() => updateQty(it.id, Math.max(0, (it.qty || 1) - 1))}>-</button>
                      <div style={{ minWidth: 48, textAlign: "center", fontWeight: 900 }}>{it.qty || 1}</div>
                      <button className="btn btn-ghost" onClick={() => updateQty(it.id, (it.qty || 1) + 1)}>+</button>
                    </div>

                    <div className="row">
                      <div style={{ fontWeight: 900 }}>
                        Subtotal: ${(Number(it.price) * (it.qty || 1)).toFixed(2)}
                      </div>
                      <button className="btn btn-ghost" onClick={() => remove(it.id)}>Remove</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ height: 12 }} />

          <div className="card">
            <div className="row" style={{ justifyContent: "space-between" }}>
              <div style={{ fontWeight: 950, fontSize: "1.2em" }}>Total</div>
              <div style={{ fontWeight: 950, fontSize: "1.2em" }}>${total.toFixed(2)}</div>
            </div>

            <div style={{ height: 10 }} />
            <button
                className="btn btn-primary"
                onClick={() => setShowPlaceDialog(true)}
                style={{ width: "100%" }}
                >
                Place Order
            </button>
          </div>
        </>
      )}
    <ConfirmDialog
        open={showClearDialog}
        title="Clear cart?"
        message="This will remove all items from your cart."
        confirmText="Yes"
        cancelText="No"
        onConfirm={confirmClear}
        onCancel={cancelClear}/>

    <ConfirmDialog
        open={showPlaceDialog}
        title="Confirm your order"
        message={`Total: $${total.toFixed(2)}. Do you want to place the order now?`}
        confirmText="Place order"
        cancelText="Go back"
        onConfirm={confirmPlaceOrder}
        onCancel={cancelPlaceOrder}/>
		<Toast message={toast} />
    </div>
  );
}
