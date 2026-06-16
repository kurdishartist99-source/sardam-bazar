/**
 * Sardam Bazar — Checkout form
 * Records sales into the admin/seller dashboard.
 */
(function () {
  function fmt(n) { return '$' + Number(n).toFixed(2); }

  function renderSummary() {
    const cart = SB.DB.data.cart;
    const wrap = document.getElementById('order-summary');
    if (!cart.length) {
      wrap.innerHTML = '<p style="color:var(--text-secondary); text-align:center;">Your cart is empty. <a href="../index.html" style="color:var(--accent-primary);">Continue shopping</a></p>';
      document.getElementById('placeOrderBtn').disabled = true;
      return;
    }
    const lines = cart.map(c => {
      const p = SB.DB.data.products.find(x => x.id === c.productId);
      return p ? `<div class="line"><span>${p.name} × ${c.qty}</span><strong>${fmt(p.price * c.qty)}</strong></div>` : '';
    }).join('');
    const subtotal = cart.reduce((s, c) => {
      const p = SB.DB.data.products.find(x => x.id === c.productId);
      return p ? s + p.price * c.qty : s;
    }, 0);
    const shipping = subtotal > 99 ? 0 : 9.99;
    const tax = subtotal * 0.05;
    wrap.innerHTML = lines +
      `<div class="line"><span>Subtotal</span><strong>${fmt(subtotal)}</strong></div>
       <div class="line"><span>Shipping</span><strong>${shipping === 0 ? 'FREE' : fmt(shipping)}</strong></div>
       <div class="line"><span>Tax (5%)</span><strong>${fmt(tax)}</strong></div>
       <div class="line total-line"><span>Total</span><strong>${fmt(subtotal + shipping + tax)}</strong></div>`;
  }

  function placeOrder(e) {
    e.preventDefault();
    const cart = SB.DB.data.cart;
    if (!cart.length) return;

    const customer = {
      name: document.getElementById('custName').value.trim(),
      email: document.getElementById('custEmail').value.trim(),
      phone: document.getElementById('custPhone').value.trim(),
      address: document.getElementById('custAddress').value.trim(),
      notes: document.getElementById('custNotes').value.trim()
    };

    // Save/update customer record
    let existing = SB.DB.data.customers.find(c => c.email === customer.email);
    if (!existing) {
      existing = SB.DB.addCustomer({
        name: customer.name, email: customer.email, phone: customer.phone, location: customer.address
      });
    }

    // Record a sale per cart line, attributed to that product's seller
    const sales = SB.DB.data.sales;
    cart.forEach(c => {
      const p = SB.DB.data.products.find(x => x.id === c.productId);
      if (!p) return;
      SB.DB.recordSale({
        productId: p.id,
        productName: p.name,
        seller: p.seller,
        customerId: existing.id,
        customerName: customer.name,
        amount: p.price * c.qty,
        qty: c.qty,
        status: 'completed'
      });
    });

    SB.DB.clearCart();
    SB.shell.updateCartBadge();

    document.getElementById('formContainer').style.display = 'none';
    const successBox = document.getElementById('successBox');
    successBox.style.display = 'block';
    document.getElementById('successMsg').textContent =
      `${sales.length} new sale${sales.length === 1 ? '' : 's'} recorded in the dashboard.`;
  }

  document.addEventListener('DOMContentLoaded', () => {
    SB.shell.setTheme(SB.DB.data.theme || 'dark');
    SB.shell.renderShell();
    renderSummary();
    document.getElementById('checkoutForm').addEventListener('submit', placeOrder);
  });
})();
