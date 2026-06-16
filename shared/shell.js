/**
 * Sardam Bazar — Shared Navbar + Footer + Theme + Language rendering
 * Looks at SB.DB for cart count, current user, admin status, and active route.
 */
(function (global) {
  function activeRoute() {
    const path = location.pathname.toLowerCase();
    if (path.includes('product')) return 'home';
    if (path.includes('cart')) return 'cart';
    if (path.includes('info')) return 'info';
    if (path.includes('profile')) return 'profile';
    if (path.includes('admin')) return 'admin';
    if (path.includes('login')) return 'login';
    return 'home';
  }

  function resolve(prefix) {
    return prefix; // pages sit at root or one level deep — we use absolute relative paths
  }

  function buildNavbar() {
    const data = global.SB.DB.data;
    const lang = data.lang || 'en';
    const isRTL = lang === 'ckb';
    const isAdmin = data.currentUser && data.currentUser.role === 'admin';
    const cartCount = (data.cart || []).reduce((n, c) => n + c.qty, 0);

    return `
    <nav class="sb-navbar">
      <div class="container nav-inner">
        <a href="${resolve('index.html')}" class="sb-logo">
          <span class="mark"><i class="fa-solid fa-shapes"></i></span>
          <span>Sardam<span class="text-gradient">Bazar</span></span>
        </a>
        <div class="sb-actions">
          <button class="sb-lang" id="sb-lang-btn" aria-label="Toggle language">
            <i class="fa-solid fa-language"></i> <span>${lang === 'ckb' ? 'KU' : 'EN'}</span>
          </button>
          <button class="sb-icon-btn" id="sb-theme-btn" aria-label="Toggle theme">
            <i class="fa-regular ${data.theme === 'light' ? 'fa-moon' : 'fa-sun'}"></i>
          </button>
          <a href="${resolve('cart/cart.html')}" class="sb-icon-btn sb-cart" aria-label="Cart" id="sb-cart-link">
            <i class="fa-solid fa-bag-shopping"></i>
            <span class="badge" id="sb-cart-badge">${cartCount}</span>
          </a>
          ${data.currentUser
            ? `<a href="${resolve('profile/profile.html')}" class="sb-btn sb-btn-ghost" data-i18n="nav.profile">Profile</a>
               <button class="sb-btn sb-btn-ghost" id="sb-logout-btn" data-i18n="nav.logout">Logout</button>`
            : `<a href="${resolve('login page/login.html')}" class="sb-btn sb-btn-primary" data-i18n="nav.signin">Sign in</a>`
          }
          <button class="sb-hamburger" id="sb-hamburger-btn" aria-label="Toggle menu" aria-expanded="false" aria-controls="sb-nav-links">
            <i class="fa-solid fa-bars"></i>
          </button>
        </div>
        <div class="sb-nav-links" id="sb-nav-links">
          <a href="${resolve('index.html')}" class="${activeRoute()==='home'?'active':''}" data-i18n="nav.home">Home</a>
          <a href="${resolve('products/products.html')}" data-i18n="nav.home">Products</a>
          <a href="${resolve('profile/profile.html')}" class="${activeRoute()==='profile'?'active':''}" data-i18n="nav.profile">Profile</a>
          ${isAdmin ? `<a href="${resolve('admin-dashboard/admin-dashboard.html')}" class="sb-admin-pill"><i class="fa-solid fa-shield-halved"></i><span data-i18n="nav.admin">Admin</span></a>` : ''}
        </div>
      </div>
    </nav>`;
  }

  function buildFooter() {
    return `
    <footer class="sb-footer">
      <div class="container sb-footer-inner">
        <div class="sb-footer-grid">
          <div class="sb-footer-brand">
            <span class="mark"><i class="fa-solid fa-shapes"></i></span>
            <strong data-i18n="footer.brand">Sardam Bazar</strong>
            <p data-i18n="footer.tagline">The premier digital marketplace for premium Kurdish sellers and global buyers.</p>
            <div class="sb-socials">
              <a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
              <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook-f"></i></a>
              <a href="#" aria-label="X"><i class="fa-brands fa-x-twitter"></i></a>
              <a href="#" aria-label="YouTube"><i class="fa-brands fa-youtube"></i></a>
            </div>
          </div>
          <div>
            <h5 data-i18n="footer.explore">Explore</h5>
            <ul>
              <li><a href="index.html" data-i18n="nav.home">Home</a></li>
              <li><a href="products/products.html" data-i18n="nav.home">Products</a></li>
              <li><a href="cart/cart.html" data-i18n="nav.cart">Cart</a></li>
              <li><a href="profile/profile.html" data-i18n="nav.profile">Profile</a></li>
            </ul>
          </div>
          <div>
            <h5 data-i18n="footer.support">Support</h5>
            <ul>
              <li><a href="#" data-i18n="footer.help">Help center</a></li>
              <li><a href="#" data-i18n="footer.shipping">Shipping</a></li>
              <li><a href="#" data-i18n="footer.returns">Returns</a></li>
              <li><a href="#" data-i18n="footer.contact">Contact</a></li>
            </ul>
          </div>
          <div>
            <h5 data-i18n="footer.newsletter">Newsletter</h5>
            <p data-i18n="footer.newsletter.desc">Get the latest drops and seller stories in your inbox.</p>
            <form class="sb-newsletter" onsubmit="event.preventDefault(); SB.toast(SB.i18n.t('common.copied'),'success');">
              <input type="email" placeholder="you@email.com" required>
              <button type="submit" data-i18n="footer.newsletter.cta">Subscribe</button>
            </form>
            <div class="sb-socials" style="margin-top: 1.5rem;">
              <span class="sb-pill" data-i18n="footer.pill.curated">Curated sellers</span>
              <span class="sb-pill" data-i18n="footer.pill.krd">Kurdish-first</span>
            </div>
          </div>
        </div>
        <div class="sb-footer-bottom">
          <div data-i18n="footer.copyright">© 2026 Sardam Bazar. Enterprise E-Commerce Solution. All rights reserved.</div>
          <div class="pills">
            <span data-i18n="footer.pill.fast">Fast shipping</span>
            <span data-i18n="footer.pill.secure">Secure checkout</span>
            <span data-i18n="footer.pill.krd">Kurdish-first</span>
          </div>
        </div>
      </div>
    </footer>`;
  }

  function setTheme(theme) {
    if (!theme) theme = (global.SB.DB.data.theme === 'light') ? 'dark' : 'light';
    global.SB.DB.data.theme = theme;
    global.SB.DB.commit();
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('sb-theme-btn');
    if (btn) btn.innerHTML = `<i class="fa-regular ${theme === 'light' ? 'fa-moon' : 'fa-sun'}"></i>`;
  }

  function renderShell() {
    const navHost = document.getElementById('navbar');
    const footHost = document.getElementById('footer');
    if (navHost) navHost.outerHTML = buildNavbar();
    if (footHost) footHost.outerHTML = buildFooter();

    const themeBtn = document.getElementById('sb-theme-btn');
    if (themeBtn) themeBtn.addEventListener('click', () => setTheme());

    const langBtn = document.getElementById('sb-lang-btn');
    if (langBtn) langBtn.addEventListener('click', () => { global.SB.i18n.toggle(); rerender(); });

    const logoutBtn = document.getElementById('sb-logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', () => {
      global.SB.DB.data.currentUser = null; global.SB.DB.commit();
      rerender();
      global.SB.toast('Signed out', 'success');
    });

    // Mobile hamburger — toggles the .sb-nav-links panel below the bar
    const burger = document.getElementById('sb-hamburger-btn');
    const navLinks = document.getElementById('sb-nav-links');
    if (burger && navLinks) {
      burger.addEventListener('click', () => {
        const open = navLinks.classList.toggle('is-open');
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
        const icon = burger.querySelector('i');
        if (icon) icon.className = open ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
      });
    }

    global.SB.i18n.apply();
  }

  function rerender() { renderShell(); }

  function updateCartBadge() {
    const el = document.getElementById('sb-cart-badge');
    if (!el) return;
    const c = global.SB.DB.data.cart || [];
    el.textContent = c.reduce((n, i) => n + i.qty, 0);
  }

  global.SB = global.SB || {};
  global.SB.shell = { renderShell, setTheme, rerender, updateCartBadge };
})(window);
