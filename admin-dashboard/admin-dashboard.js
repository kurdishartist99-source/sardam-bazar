/**
 * Sardam Bazar — Admin dashboard
 *  - KPIs, sales chart, top sellers
 *  - Tabs: sales, products, customers, sellers
 *  - Add/edit/delete handlers
 *  - CSV downloads
 *  - Post new product (admin-only)
 *  - Secret admin-only product link
 */
(function () {
  function fmt(n) { return '$' + Number(n).toFixed(2); }
  function uid() { return 'p' + Date.now() + Math.floor(Math.random() * 999); }

  function requireAdmin() {
    const u = SB.DB.data.currentUser;
    if (!u || u.role !== 'admin') {
      SB.toast('Admin sign-in required', 'error');
      setTimeout(() => location.href = '../login page/login.html', 700);
      return false;
    }
    return true;
  }

  function csvFromRows(rows) {
    return rows.map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  }
  function downloadCSV(name, rows) {
    const blob = new Blob([csvFromRows(rows)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(a.href);
  }

  function renderKpis() {
    const sales = SB.DB.data.sales;
    const total = sales.reduce((s, x) => s + x.amount, 0);
    document.getElementById('kpiRevenue').textContent = fmt(total);
    document.getElementById('kpiOrders').textContent = sales.length;
    document.getElementById('kpiCustomers').textContent = SB.DB.data.customers.length;
    document.getElementById('kpiSellers').textContent = SB.DB.data.sellers.length;
    document.getElementById('kpiProducts').textContent = SB.DB.data.products.length;
  }

  function renderSalesChart() {
    const sales = SB.DB.data.sales;
    const days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      return d.toISOString().slice(0, 10);
    });
    const series = days.map(d => sales.filter(s => s.date === d).reduce((sum, s) => sum + s.amount, 0));
    const ctx = document.getElementById('salesChart');
    if (window.__salesChart) window.__salesChart.destroy();
    window.__salesChart = new Chart(ctx, {
      type: 'line',
      data: { labels: days, datasets: [{
        label: 'Revenue',
        data: series,
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99,102,241,0.15)',
        fill: true, tension: 0.4, pointRadius: 4, pointBackgroundColor: '#6366f1'
      }] },
      options: {
        responsive: true, plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true, ticks: { color: '#94a3b8' } }, x: { ticks: { color: '#94a3b8' } } }
      }
    });
  }

  function renderTopSellers() {
    const totals = {};
    SB.DB.data.sales.forEach(s => { totals[s.seller] = (totals[s.seller] || 0) + s.amount; });
    const arr = Object.entries(totals).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const max = arr.length ? arr[0][1] : 1;
    const wrap = document.getElementById('topSellers');
    if (!arr.length) { wrap.innerHTML = '<p style="color:var(--text-secondary);">No sales yet.</p>'; return; }
    wrap.innerHTML = arr.map(([name, amount]) => `
      <div class="top-seller">
        <div class="label"><strong>${name}</strong><span>${fmt(amount)}</span></div>
        <div class="bar"><div style="width:${(amount / max) * 100}%"></div></div>
      </div>`).join('');
  }

  function renderSalesTable() {
    const rows = SB.DB.data.sales.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const tbody = document.querySelector('#salesTable tbody');
    if (!rows.length) { tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;color:var(--text-secondary);padding:1rem;">No sales yet.</td></tr>`; return; }
    tbody.innerHTML = rows.map(s => `
      <tr>
        <td>${s.id}</td><td>${s.productName}</td><td>${s.seller}</td>
        <td>${s.customerName}</td><td>${s.qty || 1}</td>
        <td>${fmt(s.amount)}</td><td>${s.date}</td>
        <td><span class="badge ${s.status || 'completed'}">${s.status || 'completed'}</span></td>
        <td><button class="btn-row" data-del-sale="${s.id}">Delete</button></td>
      </tr>`).join('');
    tbody.querySelectorAll('[data-del-sale]').forEach(b => b.addEventListener('click', () => {
      SB.DB.data.sales = SB.DB.data.sales.filter(x => x.id !== b.dataset.delSale);
      SB.DB.commit(); renderAll();
    }));
  }

  function renderProductsTable(filter = '') {
    const list = SB.DB.data.products.filter(p =>
      !filter || p.name.toLowerCase().includes(filter) || (p.seller || '').toLowerCase().includes(filter)
    );
    const tbody = document.querySelector('#productsTable tbody');
    if (!list.length) { tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-secondary);padding:1rem;">No products.</td></tr>`; return; }
    tbody.innerHTML = list.map(p => `
      <tr>
        <td><img class="thumb" src="${(p.images && p.images[0]) || ''}" alt=""></td>
        <td>${p.name}</td>
        <td>${p.seller || '—'}</td>
        <td>${p.category}</td>
        <td>${fmt(p.price)}</td>
        <td>${p.adminLink ? `<a class="sb-pill" href="${p.adminLink}" target="_blank" rel="noopener">Open</a>` : '<span style="color:var(--text-secondary)">—</span>'}</td>
        <td>
          <button class="btn-row" data-edit-prod="${p.id}">Edit</button>
          <button class="btn-row danger" data-del-prod="${p.id}">Delete</button>
        </td>
      </tr>`).join('');
    tbody.querySelectorAll('[data-del-prod]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Delete this product?')) return;
      SB.DB.removeProduct(b.dataset.delProd);
      renderAll();
    }));
    tbody.querySelectorAll('[data-edit-prod]').forEach(b => b.addEventListener('click', () => {
      openProductModal(b.dataset.editProd);
    }));
  }

  function renderCustomersTable(filter = '') {
    const list = SB.DB.data.customers.filter(c =>
      !filter || c.name.toLowerCase().includes(filter) || (c.email || '').toLowerCase().includes(filter)
    );
    const tbody = document.querySelector('#customersTable tbody');
    if (!list.length) { tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-secondary);padding:1rem;">No customers yet.</td></tr>`; return; }
    tbody.innerHTML = list.map(c => `
      <tr>
        <td>${c.name}</td><td>${c.email || '—'}</td><td>${c.phone || '—'}</td><td>${c.location || '—'}</td>
        <td>
          <button class="btn-row" data-edit-cust="${c.id}">Edit</button>
          <button class="btn-row danger" data-del-cust="${c.id}">Delete</button>
        </td>
      </tr>`).join('');
    tbody.querySelectorAll('[data-del-cust]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Remove this customer?')) return;
      SB.DB.removeCustomer(b.dataset.delCust);
      renderAll();
    }));
    tbody.querySelectorAll('[data-edit-cust]').forEach(b => b.addEventListener('click', () => openCustomerModal(b.dataset.editCust)));
  }

  function renderSellersTable(filter = '') {
    const list = SB.DB.data.sellers.filter(s =>
      !filter || s.name.toLowerCase().includes(filter) || (s.email || '').toLowerCase().includes(filter)
    );
    const tbody = document.querySelector('#sellersTable tbody');
    if (!list.length) { tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--text-secondary);padding:1rem;">No sellers yet.</td></tr>`; return; }
    tbody.innerHTML = list.map(s => `
      <tr>
        <td>${s.name}</td><td>${s.email || '—'}</td><td>${s.phone || '—'}</td><td>${s.location || '—'}</td>
        <td><code style="background:var(--bg-secondary); padding:0.2rem 0.5rem; border-radius:6px;">${s.pin}</code></td>
        <td>
          <button class="btn-row" data-edit-sel="${s.id}">Edit</button>
          <button class="btn-row" data-reset-pin="${s.id}">Reset PIN</button>
          <button class="btn-row danger" data-del-sel="${s.id}">Delete</button>
        </td>
      </tr>`).join('');
    tbody.querySelectorAll('[data-del-sel]').forEach(b => b.addEventListener('click', () => {
      if (!confirm('Delete this seller?')) return;
      SB.DB.removeSeller(b.dataset.delSel);
      renderAll();
    }));
    tbody.querySelectorAll('[data-reset-pin]').forEach(b => b.addEventListener('click', () => {
      const seller = SB.DB.data.sellers.find(x => x.id === b.dataset.resetPin);
      seller.pin = String(1000 + Math.floor(Math.random() * 9000));
      SB.DB.commit();
      SB.toast(`New PIN: ${seller.pin}`, 'success');
      renderSellersTable(document.getElementById('sellerSearch').value);
    }));
    tbody.querySelectorAll('[data-edit-sel]').forEach(b => b.addEventListener('click', () => openSellerModal(b.dataset.editSel)));
  }

  function openProductModal(id) {
    const p = id ? SB.DB.data.products.find(x => x.id === id) : { id: '', name: '', price: 0, oldPrice: 0, category: 'electronics', seller: '', description: '', images: ['', '', '', ''], adminLink: '' };
    const body = `
      <div class="form-pane">
        <div class="form-group"><label>Name</label><input class="sb-input" id="m-name" value="${p.name || ''}"></div>
        <div class="form-group"><label>Seller</label>
          <select class="sb-input" id="m-seller">
            ${SB.DB.data.sellers.map(s => `<option ${p.seller === s.name ? 'selected' : ''}>${s.name}</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label>Category</label>
          <select class="sb-input" id="m-cat">
            <option ${p.category==='electronics'?'selected':''}>electronics</option>
            <option ${p.category==='fashion'?'selected':''}>fashion</option>
            <option ${p.category==='home'?'selected':''}>home</option>
            <option ${p.category==='photography'?'selected':''}>photography</option>
          </select>
        </div>
        <div class="form-group"><label>Price</label><input class="sb-input" type="number" step="0.01" id="m-price" value="${p.price || 0}"></div>
        <div class="form-group"><label>Old price</label><input class="sb-input" type="number" step="0.01" id="m-old" value="${p.oldPrice || 0}"></div>
        <div class="form-group"><label>Description</label><textarea class="sb-input" id="m-desc" rows="3">${p.description || ''}</textarea></div>
        <div class="form-group"><label>Image URLs (4)</label>
          <input class="sb-input" id="m-img0" placeholder="Image 1" value="${(p.images && p.images[0]) || ''}">
          <input class="sb-input" id="m-img1" placeholder="Image 2" value="${(p.images && p.images[1]) || ''}" style="margin-top:0.4rem;">
          <input class="sb-input" id="m-img2" placeholder="Image 3" value="${(p.images && p.images[2]) || ''}" style="margin-top:0.4rem;">
          <input class="sb-input" id="m-img3" placeholder="Image 4" value="${(p.images && p.images[3]) || ''}" style="margin-top:0.4rem;">
        </div>
        <div class="form-group"><label>Admin-only link (visible only to admin on the product page)</label><input class="sb-input" id="m-adminlink" value="${p.adminLink || ''}"></div>
      </div>`;
    const actions = [
      { label: 'Cancel', kind: 'ghost' },
      { label: id ? 'Save' : 'Post product', kind: 'primary', onClick: (modal) => {
          const data = {
            name: document.getElementById('m-name').value.trim(),
            seller: document.getElementById('m-seller').value,
            category: document.getElementById('m-cat').value,
            price: parseFloat(document.getElementById('m-price').value) || 0,
            oldPrice: parseFloat(document.getElementById('m-old').value) || 0,
            description: document.getElementById('m-desc').value,
            images: [document.getElementById('m-img0').value, document.getElementById('m-img1').value, document.getElementById('m-img2').value, document.getElementById('m-img3').value].filter(Boolean),
            adminLink: document.getElementById('m-adminlink').value.trim(),
            rating: p.rating || 4.5, freeShip: p.freeShip !== false, badge: p.badge || null,
            date: p.date || new Date().toISOString().slice(0, 10)
          };
          if (!data.images.length) data.images = ['https://picsum.photos/seed/' + Date.now() + '/600/600'];
          if (id) { const idx = SB.DB.data.products.findIndex(x => x.id === id); SB.DB.data.products[idx] = { ...p, ...data }; }
          else { SB.DB.data.products.unshift({ id: uid(), ...data }); }
          SB.DB.commit();
          modal.remove();
          renderAll();
          SB.toast(id ? 'Product updated' : 'Product posted', 'success');
        } }
    ];
    SB.openModal({ title: id ? 'Edit product' : 'Post a new product', body, actions });
  }

  function openCustomerModal(id) {
    const c = id ? SB.DB.data.customers.find(x => x.id === id) : { name: '', email: '', phone: '', location: '' };
    const body = `
      <div class="form-pane">
        <div class="form-group"><label>Name</label><input class="sb-input" id="c-name" value="${c.name}"></div>
        <div class="form-group"><label>Email</label><input class="sb-input" id="c-email" value="${c.email}"></div>
        <div class="form-group"><label>Phone</label><input class="sb-input" id="c-phone" value="${c.phone}"></div>
        <div class="form-group"><label>Location</label><input class="sb-input" id="c-loc" value="${c.location}"></div>
      </div>`;
    const actions = [
      { label: 'Cancel', kind: 'ghost' },
      { label: id ? 'Save' : 'Add customer', kind: 'primary', onClick: (modal) => {
          const data = {
            name: document.getElementById('c-name').value.trim(),
            email: document.getElementById('c-email').value.trim(),
            phone: document.getElementById('c-phone').value.trim(),
            location: document.getElementById('c-loc').value.trim()
          };
          if (id) { const idx = SB.DB.data.customers.findIndex(x => x.id === id); SB.DB.data.customers[idx] = { ...c, ...data }; }
          else { SB.DB.data.customers.push({ id: 'c' + Date.now(), ...data }); }
          SB.DB.commit(); modal.remove(); renderAll();
        } }
    ];
    SB.openModal({ title: id ? 'Edit customer' : 'Add customer', body, actions });
  }

  function openSellerModal(id) {
    const s = id ? SB.DB.data.sellers.find(x => x.id === id) : { name: '', email: '', phone: '', location: '', pin: '' };
    const body = `
      <div class="form-pane">
        <div class="form-group"><label>Name</label><input class="sb-input" id="s-name" value="${s.name}"></div>
        <div class="form-group"><label>Email</label><input class="sb-input" id="s-email" value="${s.email}"></div>
        <div class="form-group"><label>Phone</label><input class="sb-input" id="s-phone" value="${s.phone}"></div>
        <div class="form-group"><label>Location</label><input class="sb-input" id="s-loc" value="${s.location}"></div>
        <div class="form-group"><label>Unique dashboard PIN (numbers only)</label><input class="sb-input" id="s-pin" value="${s.pin}" maxlength="8"></div>
      </div>`;
    const actions = [
      { label: 'Cancel', kind: 'ghost' },
      { label: id ? 'Save' : 'Create seller', kind: 'primary', onClick: (modal) => {
          const data = {
            name: document.getElementById('s-name').value.trim(),
            email: document.getElementById('s-email').value.trim(),
            phone: document.getElementById('s-phone').value.trim(),
            location: document.getElementById('s-loc').value.trim(),
            pin: document.getElementById('s-pin').value || String(1000 + Math.floor(Math.random()*9000))
          };
          if (id) { const idx = SB.DB.data.sellers.findIndex(x => x.id === id); SB.DB.data.sellers[idx] = { ...s, ...data }; }
          else { SB.DB.data.sellers.push({ id: 's' + Date.now(), ...data }); }
          SB.DB.commit(); modal.remove(); renderAll();
        } }
    ];
    SB.openModal({ title: id ? 'Edit seller' : 'Create a new seller account', body, actions });
  }

  function bindTabs() {
    document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      document.getElementById('tab-' + t.dataset.tab).classList.remove('hidden');
    }));
  }

  function renderAll() {
    renderKpis();
    renderSalesChart();
    renderTopSellers();
    renderSalesTable();
    renderProductsTable(document.getElementById('prodSearch').value);
    renderCustomersTable(document.getElementById('custSearch').value);
    renderSellersTable(document.getElementById('sellerSearch').value);
  }

  function bindExports() {
    document.getElementById('downloadSalesBtn').addEventListener('click', () => {
      const rows = [['Order', 'Product', 'Seller', 'Customer', 'Qty', 'Amount', 'Date', 'Status']];
      SB.DB.data.sales.forEach(s => rows.push([s.id, s.productName, s.seller, s.customerName, s.qty, s.amount, s.date, s.status]));
      downloadCSV('sardam-sales.csv', rows);
    });
    document.getElementById('downloadProductsBtn').addEventListener('click', () => {
      const rows = [['ID', 'Name', 'Seller', 'Category', 'Price', 'Old Price']];
      SB.DB.data.products.forEach(p => rows.push([p.id, p.name, p.seller, p.category, p.price, p.oldPrice]));
      downloadCSV('sardam-products.csv', rows);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (!requireAdmin()) return;
    SB.shell.setTheme(SB.DB.data.theme || 'dark');
    SB.shell.renderShell();
    bindTabs();
    renderAll();
    bindExports();

    document.getElementById('newProductBtn').addEventListener('click', () => openProductModal(null));
    document.getElementById('addProductBtn').addEventListener('click', () => openProductModal(null));
    document.getElementById('addCustomerBtn').addEventListener('click', () => openCustomerModal(null));
    document.getElementById('addSellerBtn').addEventListener('click', () => openSellerModal(null));

    document.getElementById('prodSearch').addEventListener('input', e => renderProductsTable(e.target.value));
    document.getElementById('custSearch').addEventListener('input', e => renderCustomersTable(e.target.value));
    document.getElementById('sellerSearch').addEventListener('input', e => renderSellersTable(e.target.value));
  });
})();
