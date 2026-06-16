/**
 * Sardam Bazar — Profile + seller/admin dashboard
 */
(function () {
  function getProfile() { return SB.DB.data.profile; }
  function getUser() { return SB.DB.data.currentUser; }
  function isAdmin() { return getUser() && getUser().role === 'admin'; }

  function paintProfile() {
    const p = getProfile();
    const user = getUser();
    document.getElementById('inpName').value = p.name || '';
    document.getElementById('inpEmail').value = p.email || '';
    document.getElementById('inpPhone').value = p.phone || '';
    document.getElementById('inpLocation').value = p.location || '';
    document.getElementById('profileName').textContent = p.name || 'Your name';
    document.getElementById('profileRole').textContent = user ? `${user.role} · ${user.name}` : 'Customer';

    const letter = (p.name || 'S').trim().charAt(0).toUpperCase();
    const letterEl = document.getElementById('avatarLetter');
    const imgEl = document.getElementById('avatarImg');
    if (p.photo) { imgEl.src = p.photo; imgEl.hidden = false; letterEl.hidden = true; }
    else { imgEl.hidden = true; letterEl.hidden = false; letterEl.textContent = letter; }
  }

  function toggleEdit(edit) {
    document.getElementById('inpName').readOnly = !edit;
    document.getElementById('photoInput').disabled = !edit ? false : false;
    document.getElementById('formActions').hidden = !edit;
    document.getElementById('uploadLabel').textContent = edit ? 'Click to upload a photo' : 'Photo (use Edit button to change)';
    document.getElementById('inpName').focus();
  }

  function handlePhoto(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      const imgEl = document.getElementById('avatarImg');
      imgEl.src = e.target.result;
      imgEl.hidden = false;
      document.getElementById('avatarLetter').hidden = true;
      SB.DB.data.profile.photo = e.target.result;
      SB.DB.commit();
    };
    reader.readAsDataURL(file);
  }

  function gateAllowed(pin) {
    if (isAdmin() && pin === SB.DB.data.admin.password) return true;
    const user = getUser();
    if (user && user.role === 'seller') {
      const seller = SB.DB.data.sellers.find(s => s.id === user.id);
      if (seller && seller.pin === pin) return true;
    }
    return false;
  }

  function renderSales() {
    const user = getUser();
    let sales = SB.DB.data.sales.slice();
    if (!isAdmin() && user && user.role === 'seller') {
      sales = sales.filter(s => s.seller === user.name);
    }
    sales.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

    const today = new Date().toISOString().slice(0, 10);
    const total = sales.reduce((sum, s) => sum + s.amount, 0);
    const units = sales.reduce((sum, s) => sum + (s.qty || 1), 0);
    const todayTotal = sales.filter(s => s.date === today).reduce((sum, s) => sum + s.amount, 0);

    document.getElementById('metricRevenue').textContent = '$' + total.toFixed(2);
    document.getElementById('metricOrders').textContent = sales.length;
    document.getElementById('metricUnits').textContent = units;
    document.getElementById('metricToday').textContent = '$' + todayTotal.toFixed(2);
    document.getElementById('metricTodayDate').textContent = today;

    const tbody = document.querySelector('#salesTable tbody');
    if (!sales.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color: var(--text-secondary); padding: 1.25rem;">No sales recorded yet. Place a checkout to see entries here.</td></tr>`;
      return;
    }
    tbody.innerHTML = sales.map(s => {
      // Within 1 day = editable
      const editable = isWithin24h(s.date);
      return `<tr data-id="${s.id}">
        <td>${s.id}</td>
        <td>${s.productName}</td>
        <td>${s.customerName}</td>
        <td>${s.qty || 1}</td>
        <td>$${Number(s.amount).toFixed(2)}</td>
        <td>${s.date}</td>
        <td><span class="badge status-${s.status || 'completed'}">${s.status || 'completed'}</span></td>
        <td>${editable ? `<button class="btn-row" data-edit="${s.id}">Edit</button>` : '<span style="color: var(--text-secondary); font-size:0.75rem;">Locked</span>'}</td>
      </tr>`;
    }).join('');

    tbody.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => editSale(b.dataset.edit)));
  }

  function isWithin24h(dateStr) {
    if (!dateStr) return false;
    const t = new Date(dateStr).getTime();
    if (isNaN(t)) return false;
    return (Date.now() - t) <= 24 * 60 * 60 * 1000;
  }

  function editSale(id) {
    const sale = SB.DB.data.sales.find(s => s.id === id);
    if (!sale) return;
    SB.openModal({
      title: `Edit sale ${id}`,
      body: `
        <div class="form-pane">
          <div class="form-group"><label>Product</label><input class="sb-input" id="e-product" value="${sale.productName}"></div>
          <div class="form-group"><label>Amount (USD)</label><input class="sb-input" id="e-amount" type="number" step="0.01" value="${sale.amount}"></div>
          <div class="form-group"><label>Date</label><input class="sb-input" id="e-date" type="date" value="${sale.date}"></div>
          <div class="form-group"><label>Status</label>
            <select class="sb-input" id="e-status">
              <option ${sale.status==='completed'?'selected':''}>completed</option>
              <option ${sale.status==='pending'?'selected':''}>pending</option>
              <option ${sale.status==='canceled'?'selected':''}>canceled</option>
            </select>
          </div>
        </div>`,
      actions: [
        { label: 'Cancel', kind: 'ghost' },
        { label: 'Save', kind: 'primary', onClick: (modal) => {
            sale.productName = document.getElementById('e-product').value;
            sale.amount = parseFloat(document.getElementById('e-amount').value) || sale.amount;
            sale.date = document.getElementById('e-date').value || sale.date;
            sale.status = document.getElementById('e-status').value;
            SB.DB.commit();
            renderSales();
            modal.remove();
            SB.toast('Sale updated', 'success');
          } }
      ]
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    SB.shell.setTheme(SB.DB.data.theme || 'dark');
    SB.shell.renderShell();
    paintProfile();
    renderSales();

    document.getElementById('editBtn').addEventListener('click', () => toggleEdit(true));
    document.getElementById('cancelBtn').addEventListener('click', () => { paintProfile(); toggleEdit(false); });
    document.getElementById('photoInput').addEventListener('change', e => handlePhoto(e.target.files[0]));
    document.getElementById('profileForm').addEventListener('submit', e => {
      e.preventDefault();
      // Only name + photo are editable; ignore the rest
      const newName = document.getElementById('inpName').value.trim();
      if (newName) { SB.DB.data.profile.name = newName; SB.DB.commit(); }
      SB.toast('Profile updated', 'success');
      paintProfile();
      toggleEdit(false);
    });

    // Gate
    if (sessionStorage.getItem('sb_dash_unlocked') === 'true') {
      document.getElementById('securityGate').classList.add('hidden');
      document.getElementById('dashCard').classList.add('unlocked');
    }
    document.getElementById('gateForm').addEventListener('submit', e => {
      e.preventDefault();
      const pin = document.getElementById('secretPinInput').value;
      if (gateAllowed(pin)) {
        sessionStorage.setItem('sb_dash_unlocked', 'true');
        document.getElementById('securityGate').classList.add('hidden');
        document.getElementById('dashCard').classList.add('unlocked');
        renderSales();
        SB.toast('Dashboard unlocked', 'success');
      } else {
        SB.toast('Invalid key', 'error');
      }
    });
    document.getElementById('lockBtn').addEventListener('click', () => {
      sessionStorage.removeItem('sb_dash_unlocked');
      document.getElementById('securityGate').classList.remove('hidden');
      document.getElementById('dashCard').classList.remove('unlocked');
    });
  });
})();
