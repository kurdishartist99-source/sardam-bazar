/**
 * Sardam Bazar — Toast + utility helpers (copy, download, modal).
 */
(function (global) {
  function ensureRoot() {
    let root = document.getElementById('sb-toast-root');
    if (!root) {
      root = document.createElement('div');
      root.id = 'sb-toast-root';
      document.body.appendChild(root);
    }
    return root;
  }

  function toast(message, kind = 'info', duration = 3200) {
    const root = ensureRoot();
    const el = document.createElement('div');
    el.className = 'sb-toast ' + (kind || '');
    const icon = kind === 'success' ? 'fa-circle-check' : kind === 'error' ? 'fa-circle-xmark' : 'fa-circle-info';
    el.innerHTML = `<i class="fa-solid ${icon}"></i><span>${message}</span>`;
    root.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(20px)'; }, duration - 250);
    setTimeout(() => el.remove(), duration);
  }

  function openModal({ title, body, actions = [] }) {
    return new Promise((resolve) => {
      const backdrop = document.createElement('div');
      backdrop.className = 'sb-modal-backdrop';
      backdrop.innerHTML = `
        <div class="sb-modal" role="dialog" aria-modal="true">
          <h3>${title || ''}</h3>
          <div class="sb-modal-body">${body || ''}</div>
          <div class="sb-modal-actions"></div>
        </div>`;
      const modal = backdrop.querySelector('.sb-modal');
      const actRow = backdrop.querySelector('.sb-modal-actions');
      actions.forEach(a => {
        const b = document.createElement('button');
        b.className = 'sb-btn ' + (a.kind ? 'sb-btn-' + a.kind : 'sb-btn-ghost');
        b.textContent = a.label;
        b.addEventListener('click', () => { if (a.onClick) a.onClick(modal, backdrop); });
        actRow.appendChild(b);
      });
      backdrop.addEventListener('click', e => { if (e.target === backdrop) { backdrop.remove(); resolve(null); } });
      document.body.appendChild(backdrop);
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(() => toast(global.SB.i18n.t('common.copied'), 'success')).catch(() => fallback(text));
    }
    return Promise.resolve(fallback(text));
  }
  function fallback(text) {
    const ta = document.createElement('textarea'); ta.value = text;
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast(global.SB.i18n.t('common.copied'), 'success'); }
    catch (e) { toast('Copy failed', 'error'); }
    document.body.removeChild(ta);
  }

  async function downloadImage(url, name) {
    try {
      const r = await fetch(url, { mode: 'cors' });
      const blob = await r.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = (name || 'sardam') + '.jpg';
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(a.href);
    } catch (e) {
      window.open(url, '_blank');
    }
  }

  function buildInfoBlock(product) {
    return [
      `📦 ${product.name}`,
      `💵 Price: $${product.price} (was $${product.oldPrice})`,
      `🏪 Seller: ${product.seller}`,
      `⭐ Rating: ${product.rating}`,
      `📂 Category: ${product.category}`,
      `📝 ${product.description || ''}`,
      `— Sardam Bazar`
    ].join('\n');
  }

  global.SB = global.SB || {};
  global.SB.toast = toast;
  global.SB.openModal = openModal;
  global.SB.copyText = copyText;
  global.SB.downloadImage = downloadImage;
  global.SB.buildInfoBlock = buildInfoBlock;
})(window);
