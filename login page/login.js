/**
 * Sardam Bazar — Sign-in page
 * - Demo admin / seller accounts
 * - Eye toggle to show/hide password
 * - Forgot password modal
 */
(function () {
  function setUser(user) {
    SB.DB.data.currentUser = user;
    SB.DB.commit();
  }

  function attemptLogin(email, password) {
    const errEl = document.getElementById('loginError');
    errEl.style.display = 'none';

    if (!email || !password) {
      errEl.textContent = 'Email and password are required.';
      errEl.style.display = 'block';
      return;
    }

    if (email === SB.DB.data.admin.email && password === SB.DB.data.admin.password) {
      setUser({ id: 'admin', role: 'admin', name: 'Sardam Admin' });
      SB.toast('Welcome back, Admin', 'success');
      setTimeout(() => location.href = '../admin-dashboard/admin-dashboard.html', 600);
      return;
    }

    const seller = SB.DB.data.sellers.find(s => s.email === email && s.pin === password);
    if (seller) {
      setUser({ id: seller.id, role: 'seller', name: seller.name });
      SB.toast(`Welcome, ${seller.name}`, 'success');
      setTimeout(() => location.href = '../profile/profile.html', 600);
      return;
    }

    // Treat anyone else as a customer
    let customer = SB.DB.data.customers.find(c => c.email === email);
    if (!customer) {
      customer = SB.DB.addCustomer({ name: email.split('@')[0], email, phone: '', location: '' });
    }
    setUser({ id: customer.id, role: 'customer', name: customer.name });
    SB.toast('Signed in', 'success');
    setTimeout(() => location.href = '../index.html', 500);
  }

  function openForgotModal() {
    const modal = document.createElement('div');
    modal.className = 'sb-modal-backdrop';
    modal.innerHTML = `
      <div class="sb-modal" role="dialog" aria-modal="true">
        <h3>Reset password</h3>
        <p>Enter your account email. We will send a recovery link or help you choose a new password.</p>
        <form id="forgotForm" class="form-pane">
          <div class="form-group">
            <label class="form-label" for="forgotEmail">Account email</label>
            <input class="sb-input" type="email" id="forgotEmail" required placeholder="you@example.com">
          </div>
          <div class="form-group">
            <label class="form-label" for="forgotNew">New password (optional)</label>
            <div class="sb-input-wrap">
              <input class="sb-input" type="password" id="forgotNew" placeholder="••••••••" minlength="6" style="padding-inline-end: 3rem;">
              <button type="button" class="trail" id="forgotEye" aria-label="Show password"><i class="fa-regular fa-eye"></i></button>
            </div>
          </div>
          <div class="sb-modal-actions">
            <button type="button" class="sb-btn sb-btn-ghost" id="forgotCancel">Cancel</button>
            <button type="submit" class="sb-btn sb-btn-primary">Send recovery</button>
          </div>
        </form>
      </div>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
    document.getElementById('forgotCancel').addEventListener('click', () => modal.remove());

    // Eye toggle inside the modal
    const eye = document.getElementById('forgotEye');
    const pass = document.getElementById('forgotNew');
    eye.addEventListener('click', () => {
      const isPw = pass.type === 'password';
      pass.type = isPw ? 'text' : 'password';
      eye.innerHTML = `<i class="fa-regular ${isPw ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
    });

    document.getElementById('forgotForm').addEventListener('submit', e => {
      e.preventDefault();
      const email = document.getElementById('forgotEmail').value.trim();
      const newPw = document.getElementById('forgotNew').value;
      const seller = SB.DB.data.sellers.find(s => s.email === email);
      const admin = SB.DB.data.admin;
      let changed = false;
      if (seller && newPw) { seller.pin = newPw; changed = true; }
      else if (email === admin.email && newPw) { admin.password = newPw; changed = true; }
      SB.DB.commit();
      modal.remove();
      SB.toast(changed ? 'Password updated successfully.' : 'Recovery email sent. Check your inbox.', 'success');
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    SB.shell.setTheme(SB.DB.data.theme || 'dark');
    SB.shell.renderShell();

    // Eye toggle
    const eye = document.getElementById('togglePassword');
    const pass = document.getElementById('password');
    eye.addEventListener('click', () => {
      const isPw = pass.type === 'password';
      pass.type = isPw ? 'text' : 'password';
      eye.innerHTML = `<i class="fa-regular ${isPw ? 'fa-eye-slash' : 'fa-eye'}"></i>`;
      eye.title = isPw ? 'Hide password' : 'Show password';
    });

    document.getElementById('forgotLink').addEventListener('click', e => { e.preventDefault(); openForgotModal(); });

    document.getElementById('loginForm').addEventListener('submit', e => {
      e.preventDefault();
      attemptLogin(document.getElementById('email').value.trim(), document.getElementById('password').value);
    });
  });
})();
