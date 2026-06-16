/**
 * Sardam Bazar — Shared Database (localStorage)
 * Single source of truth for products, customers, sales, sellers, cart, orders, profile.
 */
(function (global) {
  const KEY = 'sardam_bazar_v1';

  const seed = {
    currentUser: null, // { id, role: 'admin' | 'seller' | 'customer', name }
    theme: 'dark',
    lang: 'en',
    cart: [],
    products: [
      {
        id: 'p1', name: 'Sony WH-1000XM5 Wireless Headphones', price: 348, oldPrice: 399,
        category: 'electronics', rating: 4.9, seller: 'Sony Official',
        badge: 'featured', freeShip: true,
        images: [
          'https://picsum.photos/seed/headphoneA/600/600',
          'https://picsum.photos/seed/headphoneB/600/600',
          'https://picsum.photos/seed/headphoneC/600/600',
          'https://picsum.photos/seed/headphoneD/600/600',
        ],
        description: 'Industry-leading noise canceling with two processors and eight microphones for outstanding call quality.',
        adminLink: '', date: '2026-06-01'
      },
      {
        id: 'p2', name: 'Herman Miller Aeron Chair', price: 1200, oldPrice: 1450,
        category: 'home', rating: 4.8, seller: 'Office Pro',
        badge: 'new', freeShip: true,
        images: [
          'https://picsum.photos/seed/chairA/600/600',
          'https://picsum.photos/seed/chairB/600/600',
          'https://picsum.photos/seed/chairC/600/600',
          'https://picsum.photos/seed/chairD/600/600',
        ],
        description: 'Iconic ergonomic office chair with breathable mesh and PostureFit lumbar support.',
        adminLink: '', date: '2026-06-02'
      },
      {
        id: 'p3', name: 'MacBook Pro M3 Max', price: 3499, oldPrice: 3599,
        category: 'electronics', rating: 5.0, seller: 'Apple Store',
        badge: 'featured', freeShip: true,
        images: [
          'https://picsum.photos/seed/macA/600/600',
          'https://picsum.photos/seed/macB/600/600',
          'https://picsum.photos/seed/macC/600/600',
          'https://picsum.photos/seed/macD/600/600',
        ],
        description: 'Supercharged for pros with the most advanced MacBook Pro ever, featuring the M3 Max chip.',
        adminLink: '', date: '2026-06-03'
      },
      {
        id: 'p4', name: 'Levi\'s Vintage Jacket', price: 180, oldPrice: 220,
        category: 'fashion', rating: 4.6, seller: 'Urban Wear',
        badge: null, freeShip: false,
        images: [
          'https://picsum.photos/seed/jacketA/600/600',
          'https://picsum.photos/seed/jacketB/600/600',
          'https://picsum.photos/seed/jacketC/600/600',
          'https://picsum.photos/seed/jacketD/600/600',
        ],
        description: 'Classic trucker jacket built with heritage-inspired denim and timeless style.',
        adminLink: '', date: '2026-06-04'
      },
      {
        id: 'p5', name: 'Dyson V15 Detect Vacuum', price: 749, oldPrice: 799,
        category: 'home', rating: 4.7, seller: 'Dyson',
        badge: 'featured', freeShip: true,
        images: [
          'https://picsum.photos/seed/vacA/600/600',
          'https://picsum.photos/seed/vacB/600/600',
          'https://picsum.photos/seed/vacC/600/600',
          'https://picsum.photos/seed/vacD/600/600',
        ],
        description: 'Reveals microscopic dust with a laser and powerful cordless cleaning across surfaces.',
        adminLink: '', date: '2026-06-05'
      },
      {
        id: 'p6', name: 'Fujifilm X-T5 Camera', price: 1699, oldPrice: 1799,
        category: 'electronics', rating: 4.9, seller: 'PhotoZone',
        badge: 'new', freeShip: true,
        images: [
          'https://picsum.photos/seed/camA/600/600',
          'https://picsum.photos/seed/camB/600/600',
          'https://picsum.photos/seed/camC/600/600',
          'https://picsum.photos/seed/camD/600/600',
        ],
        description: '40MP X-Trans CMOS 5 HR sensor in a compact, tactile body for stills and 6.2K video.',
        adminLink: '', date: '2026-06-06'
      },
    ],
    customers: [
      { id: 'c1', name: 'Sara K.',  email: 'sara@example.com',  phone: '+964 750 111 0001', location: 'Erbil' },
      { id: 'c2', name: 'Aram T.',  email: 'aram@example.com',  phone: '+964 750 111 0002', location: 'Sulaymaniyah' },
      { id: 'c3', name: 'Lana H.',  email: 'lana@example.com',  phone: '+964 750 111 0003', location: 'Duhok' },
    ],
    sellers: [
      { id: 's1', name: 'Sony Official', email: 'sony@sardam.shop', phone: '+964 750 222 0001', location: 'Erbil', pin: '1111' },
      { id: 's2', name: 'Apple Store',   email: 'apple@sardam.shop', phone: '+964 750 222 0002', location: 'Erbil', pin: '2222' },
      { id: 's3', name: 'PhotoZone',     email: 'photo@sardam.shop', phone: '+964 750 222 0003', location: 'Sulaymaniyah', pin: '3333' },
    ],
    sales: [
      { id: 'o-1', productId: 'p3', productName: 'MacBook Pro M3 Max', seller: 'Apple Store', customerId: 'c1', customerName: 'Sara K.', amount: 3499, qty: 1, date: '2026-06-15', status: 'completed' },
      { id: 'o-2', productId: 'p1', productName: 'Sony WH-1000XM5',    seller: 'Sony Official', customerId: 'c2', customerName: 'Aram T.', amount: 696, qty: 2, date: '2026-06-16', status: 'completed' },
    ],
    profile: {
      name: 'Rezhin Sardam', email: 'rezhin@sardam.shop',
      phone: '+964 750 000 0000', location: 'Erbil, Kurdistan',
      photo: '' // dataURL after upload
    },
    admin: { email: 'admin@sardam.shop', password: 'admin123' }
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) { localStorage.setItem(KEY, JSON.stringify(seed)); return JSON.parse(JSON.stringify(seed)); }
      const data = JSON.parse(raw);
      // light migration
      seed.products.forEach((p, i) => { if (!data.products[i]) data.products[i] = p; });
      return data;
    } catch (err) {
      console.warn('DB load failed, reseeding', err);
      localStorage.setItem(KEY, JSON.stringify(seed));
      return JSON.parse(JSON.stringify(seed));
    }
  }

  function save(data) { localStorage.setItem(KEY, JSON.stringify(data)); }

  const DB = {
    data: load(),
    reset() { this.data = JSON.parse(JSON.stringify(seed)); save(this.data); },
    commit() { save(this.data); },
    get(k) { return this.data[k]; },
    set(k, v) { this.data[k] = v; save(this.data); },
    addToCart(productId, qty = 1) {
      const product = this.data.products.find(p => p.id === productId);
      if (!product) return;
      const existing = this.data.cart.find(c => c.productId === productId);
      if (existing) existing.qty += qty;
      else this.data.cart.push({ productId, qty });
      save(this.data);
    },
    updateCartQty(productId, qty) {
      const item = this.data.cart.find(c => c.productId === productId);
      if (item) { item.qty = Math.max(1, qty); save(this.data); }
    },
    removeFromCart(productId) {
      this.data.cart = this.data.cart.filter(c => c.productId !== productId);
      save(this.data);
    },
    clearCart() { this.data.cart = []; save(this.data); },
    addProduct(p) { p.id = 'p' + Date.now(); p.date = new Date().toISOString().slice(0,10); this.data.products.unshift(p); save(this.data); return p; },
    removeProduct(id) { this.data.products = this.data.products.filter(p => p.id !== id); save(this.data); },
    addCustomer(c) { c.id = 'c' + Date.now(); this.data.customers.push(c); save(this.data); return c; },
    removeCustomer(id) { this.data.customers = this.data.customers.filter(c => c.id !== id); save(this.data); },
    addSeller(s) { s.id = 's' + Date.now(); s.pin = s.pin || String(1000 + Math.floor(Math.random()*9000)); this.data.sellers.push(s); save(this.data); return s; },
    removeSeller(id) { this.data.sellers = this.data.sellers.filter(s => s.id !== id); save(this.data); },
    recordSale(sale) { sale.id = 'o-' + Date.now(); sale.date = new Date().toISOString().slice(0,10); sale.status = 'completed'; this.data.sales.unshift(sale); save(this.data); return sale; }
  };

  global.SB = global.SB || {};
  global.SB.DB = DB;
})(window);
