/**
 * Sardam Bazar — Product detail page
 */
(function () {
  function fmtPrice(n) { return '$' + Number(n).toFixed(2); }
  function stars(r) { return '★'.repeat(Math.round(r)) + '☆'.repeat(5 - Math.round(r)); }

  function getProduct() {
    const id = new URLSearchParams(location.search).get('id') || 'p1';
    return SB.DB.data.products.find(p => p.id === id) || SB.DB.data.products[0];
  }

  function init() {
    SB.shell.setTheme(SB.DB.data.theme || 'dark');
    SB.shell.renderShell();
    const p = getProduct();
    if (!p) return;

    const imgs = (p.images && p.images.length ? p.images : [p.image || 'https://picsum.photos/seed/sardam/600/600']);
    document.getElementById('detail-img').src = imgs[0];
    document.getElementById('detail-img').alt = p.name;
    document.getElementById('detail-name').textContent = p.name;
    document.getElementById('detail-name-bread').textContent = p.name;
    document.getElementById('detail-category').textContent = p.category;
    document.getElementById('detail-price').textContent = fmtPrice(p.price);
    document.getElementById('detail-old-price').textContent = fmtPrice(p.oldPrice);
    document.getElementById('detail-desc').textContent = p.description || '—';
    document.getElementById('detail-seller').textContent = p.seller || 'Sardam Seller';
    document.getElementById('detail-rating').textContent = `${stars(p.rating || 0)}  (${(p.rating || 0).toFixed(1)})`;
    document.getElementById('detail-shipping').textContent = p.freeShip ? 'Yes' : 'Standard';
    document.getElementById('detail-date').textContent = p.date || '—';
    document.title = `${p.name} — Sardam Bazar`;

    const thumbs = document.getElementById('detail-thumbs');
    thumbs.innerHTML = imgs.map((src, i) => `<img class="thumb ${i === 0 ? 'active' : ''}" src="${src}" alt="" data-idx="${i}">`).join('');
    thumbs.querySelectorAll('.thumb').forEach(t => {
      t.addEventListener('click', () => {
        const main = document.getElementById('detail-img');
        main.src = t.src;
        thumbs.querySelectorAll('.thumb').forEach(x => x.classList.remove('active'));
        t.classList.add('active');
      });
    });

    // Admin-only secret link
    const isAdmin = SB.DB.data.currentUser && SB.DB.data.currentUser.role === 'admin';
    const block = document.getElementById('admin-secret-link');
    if (isAdmin && p.adminLink) {
      block.removeAttribute('hidden');
      const a = document.getElementById('admin-secret-link-a');
      a.href = p.adminLink;
      a.textContent = p.adminLink;
    }

    document.getElementById('copy-btn').addEventListener('click', () => SB.copyText(SB.buildInfoBlock(p)));
    document.getElementById('download-btn').addEventListener('click', () => SB.downloadImage(imgs[0], p.name));
    document.getElementById('add-to-cart-btn').addEventListener('click', () => {
      SB.DB.addToCart(p.id, 1);
      SB.shell.updateCartBadge();
      SB.toast('Added to cart', 'success');
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
