/**
 * Sardam Bazar — Cart page
 */
(function () {
  const validCoupons = { 'WELCOME10': 0.10, 'SARDAM20': 0.20, 'KURDISTAN15': 0.15 };
  let appliedCoupon = null;

  function fmt(n) { return '$' + Number(n).toFixed(2); }

  function getProducts() { return SB.DB.data.products; }
  function getCart() { return SB.DB.data.cart; }
  function getProduct(id) { return getProducts().find(p => p.id === id); }

  function renderItems() {
    const wrap = document.getElementById('cartItems');
    const summary = document.getElementById('cartSummary');
    const cart = getCart();
    if (!cart.length) {
      wrap.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-bag-shopping"></i>
          <h3>Your cart is empty</h3>
          <p>Browse the marketplace and add a few favourites.</p>
          <a class="btn-primary-wide" style="max-width: 260px;" href="../index.html">Start shopping</a>
        </div>`;
      summary.style.display = 'none';
      return;
    }
    summary.style.display = 'block';
    wrap.innerHTML = cart.map(item => {
      const p = getProduct(item.productId);
      if (!p) return '';
      const img = (p.images && p.images[0]) || p.image || 'https://picsum.photos/seed/empty/200/200';
      return `
      <div class="cart-item" data-id="${p.id}">
        <img src="${img}" alt="${p.name}">
        <div class="info">
          <h4>${p.name}</h4>
          <div class="meta">Seller: ${p.seller || 'Sardam'}</div>
          <div class="price">${fmt(p.price)} each</div>
          <div class="item-utilities">
            <button class="util-btn" data-copy="${p.id}"><i class="fa-regular fa-copy"></i> Copy info</button>
            <button class="util-btn" data-dl="${p.id}"><i class="fa-solid fa-download"></i> Image</button>
          </div>
        </div>
        <div class="actions">
          <div class="qty-stepper">
            <button data-dec="${p.id}">−</button>
            <input type="number" min="1" value="${item.qty}" data-qty="${p.id}">
            <button data-inc="${p.id}">+</button>
          </div>
          <div class="total">${fmt(p.price * item.qty)}</div>
          <button class="remove" data-remove="${p.id}"><i class="fa-solid fa-trash"></i> Remove</button>
        </div>
      </div>`;
    }).join('');

    wrap.querySelectorAll('[data-inc]').forEach(b => b.addEventListener('click', () => updateQty(b.dataset.inc, +1)));
    wrap.querySelectorAll('[data-dec]').forEach(b => b.addEventListener('click', () => updateQty(b.dataset.dec, -1)));
    wrap.querySelectorAll('[data-qty]').forEach(i => i.addEventListener('change', e => {
      SB.DB.updateCartQty(e.target.dataset.qty, parseInt(e.target.value, 10) || 1);
      render(); SB.shell.updateCartBadge();
    }));
    wrap.querySelectorAll('[data-remove]').forEach(b => b.addEventListener('click', () => {
      SB.DB.removeFromCart(b.dataset.remove);
      SB.toast('Removed from cart', 'success');
      render(); SB.shell.updateCartBadge();
    }));
    wrap.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => {
      const p = getProduct(b.dataset.copy);
      SB.copyText(SB.buildInfoBlock(p));
    }));
    wrap.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => {
      const p = getProduct(b.dataset.dl);
      SB.downloadImage((p.images && p.images[0]) || p.image, p.name);
    }));
  }

  function renderSummary() {
    const cart = getCart();
    const subtotal = cart.reduce((sum, c) => {
      const p = getProduct(c.productId); return p ? sum + p.price * c.qty : sum;
    }, 0);
    const shipping = subtotal > 99 || subtotal === 0 ? 0 : 9.99;
    const discount = appliedCoupon ? subtotal * appliedCoupon : 0;
    const tax = (subtotal - discount) * 0.05;
    const total = subtotal - discount + shipping + tax;

    const trackerText = document.getElementById('trackerText');
    const trackerBar = document.getElementById('trackerBar');
    if (subtotal === 0) { trackerText.innerHTML = '<span>Cart is empty</span>'; trackerBar.style.width = '0%'; }
    else if (subtotal >= 99) { trackerText.innerHTML = '<span><i class="fa-solid fa-circle-check" style="color:#10b981"></i> Free shipping unlocked!</span>'; trackerBar.style.width = '100%'; }
    else {
      const left = (99 - subtotal).toFixed(2);
      const pct = Math.min((subtotal / 99) * 100, 100);
      trackerText.innerHTML = `<span>Add <strong>$${left}</strong> for free shipping</span><span>${Math.round(pct)}%</span>`;
      trackerBar.style.width = `${pct}%`;
    }

    document.getElementById('summaryRows').innerHTML = `
      <div class="summary-row"><span>Subtotal</span><strong>${fmt(subtotal)}</strong></div>
      <div class="summary-row"><span>Shipping</span><strong>${shipping === 0 ? '<span class="free-badge">FREE</span>' : fmt(shipping)}</strong></div>
      ${appliedCoupon ? `<div class="summary-row" style="color:var(--success)"><span>Coupon (${(appliedCoupon*100).toFixed(0)}%)</span><strong>−${fmt(discount)}</strong></div>` : ''}
      <div class="summary-row"><span>Tax (5%)</span><strong>${fmt(tax)}</strong></div>
      <div class="summary-row total"><span>Total</span><strong>${fmt(total)}</strong></div>
      <div class="coupon-row">
        <input class="sb-input" type="text" id="couponInput" placeholder="Coupon code (try WELCOME10)" value="${appliedCoupon ? Object.keys(validCoupons).find(k => validCoupons[k] === appliedCoupon) : ''}">
        <button class="sb-btn sb-btn-ghost" id="applyCoupon" type="button">Apply</button>
      </div>
    `;
    document.getElementById('applyCoupon').addEventListener('click', () => {
      const code = (document.getElementById('couponInput').value || '').trim().toUpperCase();
      if (validCoupons[code]) { appliedCoupon = validCoupons[code]; SB.toast('Coupon applied', 'success'); render(); }
      else { appliedCoupon = null; SB.toast('Invalid coupon', 'error'); render(); }
    });
  }

  function updateQty(id, delta) {
    const item = getCart().find(c => c.productId === id);
    if (!item) return;
    SB.DB.updateCartQty(id, item.qty + delta);
    render(); SB.shell.updateCartBadge();
  }

  function render() {
    renderItems();
    renderSummary();
  }

  function checkout() {
    const cart = getCart();
    if (!cart.length) { SB.toast('Your cart is empty', 'error'); return; }
    if (!SB.DB.data.currentUser) {
      SB.DB.data.currentUser = { id: 'guest', role: 'customer', name: 'Guest Customer' };
      SB.DB.commit();
    }
    location.href = '../info-costmer/info-costmer.html';
  }

  document.addEventListener('DOMContentLoaded', () => {
    SB.shell.setTheme(SB.DB.data.theme || 'dark');
    SB.shell.renderShell();
    render();
    document.getElementById('checkoutBtn').addEventListener('click', e => { e.preventDefault(); checkout(); });
    window.addEventListener('langchange', () => SB.shell.rerender());
  });
})();
