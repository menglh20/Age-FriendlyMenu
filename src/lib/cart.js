const CART_KEY = "cart_v1";

export function loadCart() {
  const raw = localStorage.getItem(CART_KEY);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

export function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

export function addToCart(item) {
  const cart = loadCart();
  // item: {id, name, price, qty?}
  const idx = cart.findIndex((x) => x.id === item.id);
  if (idx >= 0) cart[idx].qty += 1;
  else cart.push({ id: item.id, name: item.name, price: item.price, qty: 1 });
  saveCart(cart);
  return cart;
}

export function removeFromCart(id) {
  const cart = loadCart().filter((x) => x.id !== id);
  saveCart(cart);
  return cart;
}

export function setQty(id, qty) {
  const cart = loadCart().map((x) => (x.id === id ? { ...x, qty } : x)).filter((x) => x.qty > 0);
  saveCart(cart);
  return cart;
}

export function clearCart() {
  localStorage.removeItem(CART_KEY);
}

export function cartCount() {
  return loadCart().reduce((sum, x) => sum + (x.qty || 0), 0);
}

export function cartTotal() {
  return loadCart().reduce((sum, x) => sum + (Number(x.price) * (x.qty || 0)), 0);
}
