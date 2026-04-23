const Cart = (() => {
  const KEY = "simplecl_cart_v1";

  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  }

  function write(obj) {
    localStorage.setItem(KEY, JSON.stringify(obj));
  }

  function add(productId, qty = 1, variant = {}) {
    const cart = read();
    const k = makeKey(productId, variant);
    cart[k] = cart[k] || { productId, qty: 0, variant };
    cart[k].qty += qty;
    if (cart[k].qty <= 0) delete cart[k];
    write(cart);
  }

  function setQty(key, qty) {
    const cart = read();
    if (!cart[key]) return;
    cart[key].qty = qty;
    if (cart[key].qty <= 0) delete cart[key];
    write(cart);
  }

  function remove(key) {
    const cart = read();
    delete cart[key];
    write(cart);
  }

  function clear() {
    write({});
  }

  function count() {
    const cart = read();
    return Object.values(cart).reduce((s, it) => s + (it.qty || 0), 0);
  }

  function makeKey(productId, variant) {
    const s = JSON.stringify(variant || {});
    return productId + "::" + s;
  }

  return { read, add, setQty, remove, clear, count };
})();