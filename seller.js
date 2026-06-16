/**
 * Sardam Bazar — Index page
 * Renders 4-image product cards, filter + search, add-to-cart.
 */
(function () {
  function fmtPrice(n) { return '$' + n.toFixed(2); }
  function stars(r) {
    const full = Math.floor(r); const half = (r - full) >= 0.5;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - (half ? 1 : 0));
  }

  function cardHTML(p) {
    const imgs = (p.images || []).slice(0, 4);
    const thumbs = imgs.map((src, i) => `<img src="${src}" alt="" class="thumb ${i===0?'active':''}" data-idx="${i}">`).join('');
    const main = imgs[0] || '';
    const badge = p.badge ? `<div class="card-badge ${p.badge}">${p.badge === 'featured' ? 'Featured' : 'New Arrival'}</div>` : '';
    return `
      <article class="product-card" data-id="${p.id}">
        <div class="image-wrapper">
          ${badge}
          <div class="zoom-img-container"><img class="main-img" src="${main}" alt="${p.name}"></div>
          <div class="software-tag">${p.seller || 'Sardam Seller'}</div>
        </div>
        <div class="thumbs-row">${thumbs}</div>
        <div class="product-info">
          <div class="info-header">
            <h3>${p.name}</h3>
            <button class="action-icon-btn" aria-label="Add to Cart" data-add="${p.id}">
              <i class="fa-solid fa-plus"></i>
            </button>
          </div>
          <div class="info-meta">
            <span class="rating">${stars(p.rating || 0)} <small>${(p.rating||0).toFixed(1)}</small></span>
            ${p.freeShip ? '<span class="free-badge">Free Ship</span>' : ''}
          </div>
          <div class="info-footer">
            <div class="value-text">${fmtPrice(p.price)} <span>${fmtPrice(p.oldPrice)}</span></div>
            <button class="copy-mini" data-copy="${p.id}"><i class="fa-regular fa-copy"></i> Copy info</button>
          </div>
        </div>
      </article>`;
  }

  function render(list) {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = list.map(cardHTML).join('') || '<p style="text-align:center;color:var(--text-secondary);padding:2rem;">No products match your filter.</p>';

    grid.querySelectorAll('[data-add]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-add');
        SB.DB.addToCart(id, 1);
        SB.shell.updateCartBadge();
        SB.toast('Added to cart', 'success');
      });
    });
    grid.querySelectorAll('[data-copy]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const p = SB.DB.data.products.find(x => x.id === btn.getAttribute('data-copy'));
        SB.copyText(SB.buildInfoBlock(p));
      });
    });
    grid.querySelectorAll('.thumb').forEach(img => {
      img.addEventListener('click', (e) => {
        e.stopPropagation();
        const card = img.closest('.product-card');
        const main = card.querySelector('.main-img');
        main.src = img.src;
        card.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
        img.classList.add('active');
      });
    });
    grid.querySelectorAll('.product-card').forEach(card => {
      card.addEventListener('click', () => {
        const id = card.getAttribute('data-id');
        location.href = `products/products.html?id=${id}`;
      });
    });
  }

  function applyFilters() {
    const q = (document.getElementById('searchInput').value || '').toLowerCase();
    const cat = document.getElementById('categoryFilter').value;
    const price = parseFloat(document.getElementById('priceFilter').value);
    const list = SB.DB.data.products.filter(p =>
      (!q || p.name.toLowerCase().includes(q) || (p.description||'').toLowerCase().includes(q)) &&
      (cat === 'all' || p.category === cat) &&
      (isNaN(price) || p.price <= price)
    );
    render(list);
  }

  document.addEventListener('DOMContentLoaded', () => {
    SB.shell.setTheme(SB.DB.data.theme || 'dark');
    SB.shell.renderShell();
    render(SB.DB.data.products);
    document.getElementById('searchInput').addEventListener('input', applyFilters);
    document.getElementById('categoryFilter').addEventListener('change', applyFilters);
    document.getElementById('priceFilter').addEventListener('change', applyFilters);
    window.addEventListener('langchange', () => SB.shell.rerender());
  });
})();
