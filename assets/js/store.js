/* =========================================================
   Store — state, persistensi, dan seluruh logika bisnis
   Data disimpan di localStorage browser.
   ========================================================= */
const Store = (() => {
  const KEY = 'kasirku:state:v1';
  const CATEGORIES = ['Makanan', 'Minuman', 'Snack', 'Sembako', 'Lainnya'];
  const PAYMENT_METHODS = [
    { id: 'cash', label: 'Tunai', icon: '💵', needsCash: true },
    { id: 'qris', label: 'QRIS', icon: '📱', needsCash: false },
    { id: 'debit', label: 'Kartu', icon: '💳', needsCash: false },
    { id: 'transfer', label: 'Transfer', icon: '🏦', needsCash: false },
  ];

  const PHOTOS = [
    'assets/img/products/nasi-goreng.jpg',
    'assets/img/products/mie-goreng.jpg',
    'assets/img/products/ayam-geprek.jpg',
    'assets/img/products/sate-ayam.jpg',
    'assets/img/products/bakso.jpg',
    'assets/img/products/nasi-uduk.jpg',
    'assets/img/products/roti-bakar.jpg',
    'assets/img/products/es-teh.jpg',
    'assets/img/products/es-jeruk.jpg',
    'assets/img/products/kopi-hitam.jpg',
    'assets/img/products/cappuccino.jpg',
    'assets/img/products/air-mineral.jpg',
    'assets/img/products/teh-botol.jpg',
    'assets/img/products/jus-alpukat.jpg',
    'assets/img/products/kentang-goreng.jpg',
    'assets/img/products/pisang-goreng.jpg',
    'assets/img/products/tahu-crispy.jpg',
    'assets/img/products/keripik-singkong.jpg',
    'assets/img/products/beras.jpg',
    'assets/img/products/minyak-goreng.jpg',
    'assets/img/products/gula-pasir.jpg',
    'assets/img/products/telur.jpg',
    'assets/img/products/tissue.jpg',
    'assets/img/products/kantong-plastik.jpg',
  ];

  const CATEGORY_PHOTOS = {
    Makanan: 'assets/img/products/nasi-goreng.jpg',
    Minuman: 'assets/img/products/es-teh.jpg',
    Snack: 'assets/img/products/kentang-goreng.jpg',
    Sembako: 'assets/img/products/beras.jpg',
    Lainnya: 'assets/img/products/tissue.jpg',
  };

  const SEED_PRODUCTS = [
    // Makanan
    { name: 'Nasi Goreng Spesial', sku: 'FOD-001', category: 'Makanan', price: 25000, cost: 14000, stock: 40, image: 'assets/img/products/nasi-goreng.jpg' },
    { name: 'Mie Goreng Jawa', sku: 'FOD-002', category: 'Makanan', price: 22000, cost: 12000, stock: 35, image: 'assets/img/products/mie-goreng.jpg' },
    { name: 'Ayam Geprek', sku: 'FOD-003', category: 'Makanan', price: 20000, cost: 11000, stock: 30, image: 'assets/img/products/ayam-geprek.jpg' },
    { name: 'Sate Ayam (10 tusuk)', sku: 'FOD-004', category: 'Makanan', price: 30000, cost: 18000, stock: 24, image: 'assets/img/products/sate-ayam.jpg' },
    { name: 'Bakso Sapi', sku: 'FOD-005', category: 'Makanan', price: 18000, cost: 9000, stock: 32, image: 'assets/img/products/bakso.jpg' },
    { name: 'Nasi Uduk', sku: 'FOD-006', category: 'Makanan', price: 15000, cost: 8000, stock: 26, image: 'assets/img/products/nasi-uduk.jpg' },
    { name: 'Roti Bakar Coklat', sku: 'FOD-007', category: 'Makanan', price: 12000, cost: 6000, stock: 18, image: 'assets/img/products/roti-bakar.jpg' },
    // Minuman
    { name: 'Es Teh Manis', sku: 'BEV-001', category: 'Minuman', price: 5000, cost: 1500, stock: 80, image: 'assets/img/products/es-teh.jpg' },
    { name: 'Es Jeruk', sku: 'BEV-002', category: 'Minuman', price: 8000, cost: 3000, stock: 60, image: 'assets/img/products/es-jeruk.jpg' },
    { name: 'Kopi Hitam', sku: 'BEV-003', category: 'Minuman', price: 10000, cost: 3500, stock: 50, image: 'assets/img/products/kopi-hitam.jpg' },
    { name: 'Cappuccino', sku: 'BEV-004', category: 'Minuman', price: 18000, cost: 7000, stock: 40, image: 'assets/img/products/cappuccino.jpg' },
    { name: 'Air Mineral 600ml', sku: 'BEV-005', category: 'Minuman', price: 4000, cost: 2000, stock: 96, image: 'assets/img/products/air-mineral.jpg' },
    { name: 'Teh Botol', sku: 'BEV-006', category: 'Minuman', price: 6000, cost: 3500, stock: 48, image: 'assets/img/products/teh-botol.jpg' },
    { name: 'Jus Alpukat', sku: 'BEV-007', category: 'Minuman', price: 15000, cost: 7000, stock: 20, image: 'assets/img/products/jus-alpukat.jpg' },
    // Snack
    { name: 'Kentang Goreng', sku: 'SNK-001', category: 'Snack', price: 15000, cost: 7000, stock: 28, image: 'assets/img/products/kentang-goreng.jpg' },
    { name: 'Pisang Goreng (5)', sku: 'SNK-002', category: 'Snack', price: 12000, cost: 5000, stock: 22, image: 'assets/img/products/pisang-goreng.jpg' },
    { name: 'Tahu Crispy', sku: 'SNK-003', category: 'Snack', price: 10000, cost: 4000, stock: 30, image: 'assets/img/products/tahu-crispy.jpg' },
    { name: 'Keripik Singkong', sku: 'SNK-004', category: 'Snack', price: 8000, cost: 3500, stock: 44, image: 'assets/img/products/keripik-singkong.jpg' },
    // Sembako
    { name: 'Beras Premium 1kg', sku: 'GRC-001', category: 'Sembako', price: 14000, cost: 12000, stock: 50, image: 'assets/img/products/beras.jpg' },
    { name: 'Minyak Goreng 1L', sku: 'GRC-002', category: 'Sembako', price: 18000, cost: 16000, stock: 36, image: 'assets/img/products/minyak-goreng.jpg' },
    { name: 'Gula Pasir 1kg', sku: 'GRC-003', category: 'Sembako', price: 16000, cost: 14000, stock: 40, image: 'assets/img/products/gula-pasir.jpg' },
    { name: 'Telur Ayam 1kg', sku: 'GRC-004', category: 'Sembako', price: 28000, cost: 25000, stock: 25, image: 'assets/img/products/telur.jpg' },
    // Lainnya
    { name: 'Tissue Travel', sku: 'OTH-001', category: 'Lainnya', price: 3000, cost: 1500, stock: 60, image: 'assets/img/products/tissue.jpg' },
    { name: 'Kantong Plastik', sku: 'OTH-002', category: 'Lainnya', price: 500, cost: 200, stock: 200, image: 'assets/img/products/kantong-plastik.jpg' },
  ];

  function fallbackImage(product) {
    const bySku = SEED_PRODUCTS.find((s) => s.sku === product.sku);
    if (bySku && bySku.image) return bySku.image;
    return CATEGORY_PHOTOS[product.category] || CATEGORY_PHOTOS.Makanan;
  }

  /* ---------- helpers ---------- */
  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
  }

  function defaultSettings() {
    return {
      storeName: 'Warung KasirKu',
      address: 'Jl. Merdeka No. 17, Jakarta',
      phone: '0812-3456-7890',
      cashier: 'Kasir 1',
      taxPercent: 0,
      serviceCharge: 0,
      lowStockThreshold: 5,
      receiptFooter: 'Terima kasih atas kunjungan Anda!\nBarang yang sudah dibeli tidak dapat ditukar.',
    };
  }

  function defaultSession() {
    return {
      isOpen: false,
      openedAt: null,
      closedAt: null,
      openingCash: 0,
      number: 0,
      lastReport: null,
    };
  }

  function defaultState() {
    return {
      version: 2,
      settings: defaultSettings(),
      products: SEED_PRODUCTS.map((p, i) => ({
        id: 'P' + String(i + 1).padStart(3, '0'),
        ...p,
        active: true,
        createdAt: new Date().toISOString(),
      })),
      transactions: [],
      cart: [],
      discount: { type: 'percent', value: 0 },
      customer: '',
      invoiceSeq: 1,
      session: defaultSession(),
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const products = (Array.isArray(parsed.products) ? parsed.products : base.products)
        .map((p) => ({ ...p, image: p.image || fallbackImage(p) }));
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        products,
        transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
        cart: Array.isArray(parsed.cart) ? parsed.cart : [],
        discount: parsed.discount || base.discount,
        session: { ...base.session, ...(parsed.session || {}) },
      };
    } catch (err) {
      console.warn('Gagal membaca data tersimpan, memakai data awal.', err);
      return defaultState();
    }
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (err) {
      console.error('Gagal menyimpan data', err);
    }
  }

  /* ---------- products ---------- */
  function getProducts() {
    return state.products.slice();
  }

  function findProduct(id) {
    return state.products.find((p) => p.id === id) || null;
  }

  function addProduct(data) {
    const product = {
      id: uid('P'),
      name: String(data.name || '').trim(),
      sku: String(data.sku || '').trim().toUpperCase(),
      category: data.category || 'Lainnya',
      price: Math.max(0, Number(data.price) || 0),
      cost: Math.max(0, Number(data.cost) || 0),
      stock: Math.max(0, Math.floor(Number(data.stock) || 0)),
      image: data.image || CATEGORY_PHOTOS[data.category] || CATEGORY_PHOTOS.Makanan,
      active: true,
      createdAt: new Date().toISOString(),
    };
    state.products.unshift(product);
    save();
    return product;
  }

  function updateProduct(id, data) {
    const p = findProduct(id);
    if (!p) return null;
    Object.assign(p, {
      name: String(data.name || p.name).trim(),
      sku: String(data.sku || p.sku).trim().toUpperCase(),
      category: data.category || p.category,
      price: Math.max(0, Number(data.price) || 0),
      cost: Math.max(0, Number(data.cost) || 0),
      stock: Math.max(0, Math.floor(Number(data.stock) || 0)),
      image: data.image || p.image || fallbackImage(p),
      active: data.active !== undefined ? !!data.active : p.active,
    });
    save();
    return p;
  }

  function deleteProduct(id) {
    const before = state.products.length;
    state.products = state.products.filter((p) => p.id !== id);
    state.cart = state.cart.filter((c) => c.productId !== id);
    save();
    return state.products.length < before;
  }

  function adjustStock(id, delta) {
    const p = findProduct(id);
    if (!p) return;
    p.stock = Math.max(0, p.stock + delta);
    save();
  }

  /* ---------- cart ---------- */
  function cartLines() {
    return state.cart
      .map((line) => {
        const product = findProduct(line.productId);
        if (!product) return null;
        return {
          productId: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          qty: line.qty,
          stock: product.stock,
          subtotal: product.price * line.qty,
        };
      })
      .filter(Boolean);
  }

  function cartCount() {
    return state.cart.reduce((sum, l) => sum + l.qty, 0);
  }

  function cartQty(productId) {
    const line = state.cart.find((l) => l.productId === productId);
    return line ? line.qty : 0;
  }

  function addToCart(productId, qty = 1) {
    const product = findProduct(productId);
    if (!product) return { ok: false, message: 'Produk tidak ditemukan.' };
    const line = state.cart.find((l) => l.productId === productId);
    const current = line ? line.qty : 0;
    if (current + qty > product.stock) {
      return { ok: false, message: `Stok "${product.name}" tersisa ${product.stock}.` };
    }
    if (line) line.qty += qty;
    else state.cart.push({ productId, qty });
    save();
    return { ok: true };
  }

  function setQty(productId, qty) {
    const product = findProduct(productId);
    if (!product) return { ok: false, message: 'Produk tidak ditemukan.' };
    const next = Math.floor(qty);
    if (next <= 0) {
      removeFromCart(productId);
      return { ok: true };
    }
    if (next > product.stock) {
      return { ok: false, message: `Stok "${product.name}" hanya ${product.stock}.` };
    }
    const line = state.cart.find((l) => l.productId === productId);
    if (line) line.qty = next;
    save();
    return { ok: true };
  }

  function removeFromCart(productId) {
    state.cart = state.cart.filter((l) => l.productId !== productId);
    save();
  }

  function clearCart() {
    state.cart = [];
    state.customer = '';
    state.discount = { type: 'percent', value: 0 };
    save();
  }

  function setCustomer(name) {
    state.customer = String(name || '');
    save();
  }

  function setDiscount(type, value) {
    state.discount = { type: type === 'amount' ? 'amount' : 'percent', value: Math.max(0, Number(value) || 0) };
    save();
  }

  function totals() {
    const lines = cartLines();
    const subtotal = lines.reduce((s, l) => s + l.subtotal, 0);
    const { type, value } = state.discount;
    let discount = type === 'percent' ? (subtotal * Math.min(value, 100)) / 100 : value;
    discount = Math.min(Math.round(discount), subtotal);
    const afterDiscount = subtotal - discount;
    const taxPercent = Number(state.settings.taxPercent) || 0;
    const servicePercent = Number(state.settings.serviceCharge) || 0;
    const tax = Math.round((afterDiscount * taxPercent) / 100);
    const service = Math.round((afterDiscount * servicePercent) / 100);
    const total = afterDiscount + tax + service;
    return {
      lines,
      subtotal,
      discount,
      discountType: type,
      discountValue: value,
      taxPercent,
      tax,
      servicePercent,
      service,
      total,
      itemCount: lines.reduce((s, l) => s + l.qty, 0),
    };
  }

  /* ---------- transactions ---------- */
  function nextInvoice(date) {
    const d = date || new Date();
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
    const seq = String(state.invoiceSeq).padStart(4, '0');
    return `INV-${stamp}-${seq}`;
  }

  function checkout(payment) {
    if (!state.session.isOpen) return { ok: false, message: 'Toko sedang tutup. Buka toko untuk bertransaksi.' };
    const t = totals();
    if (!t.lines.length) return { ok: false, message: 'Keranjang masih kosong.' };
    const method = PAYMENT_METHODS.find((m) => m.id === payment.method);
    if (!method) return { ok: false, message: 'Metode pembayaran tidak valid.' };

    let cash = 0;
    let change = 0;
    if (method.needsCash) {
      cash = Math.round(Number(payment.cash) || 0);
      if (cash < t.total) return { ok: false, message: 'Uang tunai kurang dari total belanja.' };
      change = cash - t.total;
    }

    // validasi stok terakhir
    for (const line of t.lines) {
      const product = findProduct(line.productId);
      if (!product || product.stock < line.qty) {
        return { ok: false, message: `Stok "${line.name}" tidak mencukupi.` };
      }
    }

    const now = new Date();
    const tx = {
      id: uid('TRX'),
      invoice: nextInvoice(now),
      date: now.toISOString(),
      customer: state.customer.trim() || 'Umum',
      cashier: state.settings.cashier || 'Kasir',
      items: t.lines.map((l) => ({
        productId: l.productId,
        name: l.name,
        price: l.price,
        qty: l.qty,
        subtotal: l.subtotal,
      })),
      itemCount: t.itemCount,
      subtotal: t.subtotal,
      discount: t.discount,
      discountType: t.discountType,
      discountValue: t.discountValue,
      taxPercent: t.taxPercent,
      tax: t.tax,
      servicePercent: t.servicePercent,
      service: t.service,
      total: t.total,
      method: method.id,
      methodLabel: method.label,
      cash,
      change,
      status: 'paid',
    };

    // kurangi stok
    tx.items.forEach((item) => {
      const product = findProduct(item.productId);
      if (product) product.stock = Math.max(0, product.stock - item.qty);
    });

    state.transactions.unshift(tx);
    state.invoiceSeq += 1;
    clearCart();
    save();
    return { ok: true, transaction: tx };
  }

  function voidTransaction(id) {
    const tx = state.transactions.find((t) => t.id === id);
    if (!tx || tx.status === 'void') return { ok: false, message: 'Transaksi tidak dapat dibatalkan.' };
    tx.items.forEach((item) => {
      const product = findProduct(item.productId);
      if (product) product.stock += item.qty;
    });
    tx.status = 'void';
    tx.voidedAt = new Date().toISOString();
    save();
    return { ok: true, transaction: tx };
  }

  function getTransactions() {
    return state.transactions.slice();
  }

  function findTransaction(id) {
    return state.transactions.find((t) => t.id === id) || null;
  }

  /* ---------- statistics ---------- */
  function paidTransactions() {
    return state.transactions.filter((t) => t.status === 'paid');
  }

  function isSameDay(a, b) {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  function startOfDay(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
  }

  function dailySeries(days = 7) {
    const out = [];
    const today = startOfDay(new Date());
    const paid = paidTransactions();
    for (let i = days - 1; i >= 0; i--) {
      const day = new Date(today);
      day.setDate(day.getDate() - i);
      const tx = paid.filter((t) => isSameDay(new Date(t.date), day));
      out.push({
        date: day,
        label: day.toLocaleDateString('id-ID', { weekday: 'short' }),
        fullLabel: day.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        revenue: tx.reduce((s, t) => s + t.total, 0),
        count: tx.length,
      });
    }
    return out;
  }

  function stats() {
    const paid = paidTransactions();
    const today = new Date();
    const todayTx = paid.filter((t) => isSameDay(new Date(t.date), today));
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthTx = paid.filter((t) => new Date(t.date) >= monthStart);

    const revenue = (list) => list.reduce((s, t) => s + t.total, 0);
    const itemsSold = (list) => list.reduce((s, t) => s + (t.itemCount || 0), 0);

    const productCount = {};
    paid.forEach((t) => {
      t.items.forEach((it) => {
        if (!productCount[it.productId]) {
          productCount[it.productId] = { name: it.name, qty: 0, revenue: 0 };
        }
        productCount[it.productId].qty += it.qty;
        productCount[it.productId].revenue += it.subtotal;
      });
    });
    const topProducts = Object.values(productCount).sort((a, b) => b.qty - a.qty);

    const methodTotals = {};
    PAYMENT_METHODS.forEach((m) => { methodTotals[m.id] = { label: m.label, icon: m.icon, total: 0, count: 0 }; });
    paid.forEach((t) => {
      if (!methodTotals[t.method]) methodTotals[t.method] = { label: t.methodLabel || t.method, icon: '💳', total: 0, count: 0 };
      methodTotals[t.method].total += t.total;
      methodTotals[t.method].count += 1;
    });

    const grossProfit = (list) => list.reduce((sum, t) => {
      return sum + t.items.reduce((s, it) => {
        const product = findProduct(it.productId);
        const cost = product ? product.cost : 0;
        return s + (it.price - cost) * it.qty;
      }, 0);
    }, 0);

    const lowStock = state.products
      .filter((p) => p.active && p.stock <= (Number(state.settings.lowStockThreshold) || 5))
      .sort((a, b) => a.stock - b.stock);

    return {
      todayRevenue: revenue(todayTx),
      todayCount: todayTx.length,
      todayItems: itemsSold(todayTx),
      avgTransaction: todayTx.length ? revenue(todayTx) / todayTx.length : 0,
      monthRevenue: revenue(monthTx),
      monthCount: monthTx.length,
      monthItems: itemsSold(monthTx),
      totalRevenue: revenue(paid),
      totalCount: paid.length,
      topProducts,
      methodTotals,
      lowStock,
      inventoryValue: state.products.reduce((s, p) => s + p.stock * p.cost, 0),
      todayProfit: grossProfit(todayTx),
      monthProfit: grossProfit(monthTx),
      series: dailySeries(7),
      lowStockThreshold: Number(state.settings.lowStockThreshold) || 5,
    };
  }

  /* ---------- sesi toko: buka / tutup ---------- */
  function getSession() {
    return state.session;
  }

  function isOpen() {
    return !!state.session.isOpen;
  }

  function openStore(openingCash) {
    const now = new Date();
    state.session = {
      isOpen: true,
      openedAt: now.toISOString(),
      closedAt: null,
      openingCash: Math.max(0, Math.round(Number(openingCash) || 0)),
      number: (state.session.number || 0) + 1,
      lastReport: state.session.lastReport || null,
    };
    save();
    return state.session;
  }

  function closeStore() {
    if (!state.session.isOpen) return { ok: false, message: 'Toko belum dibuka.' };
    const report = buildShiftReport(new Date());
    state.session.isOpen = false;
    state.session.closedAt = report.closedAt;
    state.session.lastReport = report;
    state.cart = [];
    state.customer = '';
    state.discount = { type: 'percent', value: 0 };
    save();
    return { ok: true, report };
  }

  /** Ringkasan satu shift: barang keluar, uang, dan stok yang perlu diisi. */
  function buildShiftReport(endDate) {
    const s = state.session;
    const start = s.openedAt ? new Date(s.openedAt) : new Date(0);
    const txs = paidTransactions().filter((t) => new Date(t.date) >= start);

    const map = new Map();
    txs.forEach((t) => t.items.forEach((it) => {
      const product = findProduct(it.productId);
      const entry = map.get(it.productId) || {
        productId: it.productId,
        name: it.name,
        sku: product ? product.sku : '',
        image: product ? product.image : '',
        qty: 0,
        revenue: 0,
        stock: product ? product.stock : 0,
      };
      entry.qty += it.qty;
      entry.revenue += it.subtotal;
      entry.stock = product ? product.stock : entry.stock;
      map.set(it.productId, entry);
    }));
    const sold = Array.from(map.values()).sort((a, b) => b.qty - a.qty);

    const threshold = Number(state.settings.lowStockThreshold) || 5;
    const target = Math.max(threshold * 3, 10);
    const restock = state.products
      .filter((p) => p.active && p.stock <= threshold)
      .sort((a, b) => a.stock - b.stock)
      .map((p) => ({
        productId: p.id,
        name: p.name,
        sku: p.sku,
        image: p.image,
        stock: p.stock,
        min: threshold,
        suggest: Math.max(target - p.stock, 1),
      }));

    const revenue = txs.reduce((a, t) => a + t.total, 0);
    const cashSales = txs.filter((t) => t.method === 'cash').reduce((a, t) => a + t.total, 0);
    const openingCash = Number(s.openingCash) || 0;

    return {
      number: s.number || 1,
      openedAt: s.openedAt,
      closedAt: (endDate || new Date()).toISOString(),
      revenue,
      cashSales,
      nonCash: revenue - cashSales,
      openingCash,
      expectedCash: openingCash + cashSales,
      txCount: txs.length,
      itemsSold: txs.reduce((a, t) => a + (t.itemCount || 0), 0),
      sold,
      restock,
      stockLeft: state.products.reduce((a, p) => a + p.stock, 0),
    };
  }

  /** Tambah stok dengan cepat (mis. dari daftar restock setelah tutup toko). */
  function restock(productId, qty) {
    const p = findProduct(productId);
    const add = Math.max(0, Math.floor(Number(qty) || 0));
    if (!p || !add) return null;
    p.stock += add;
    save();
    return p;
  }

  /* ---------- settings & data ---------- */
  function updateSettings(patch) {
    state.settings = { ...state.settings, ...patch };
    save();
  }

  function resetAll() {
    state = defaultState();
    save();
  }

  function reseedProducts() {
    state.products = defaultState().products;
    state.cart = [];
    save();
  }

  function exportJSON() {
    return JSON.stringify(state, null, 2);
  }

  function importJSON(text) {
    const parsed = JSON.parse(text);
    if (!parsed || !Array.isArray(parsed.products) || !Array.isArray(parsed.transactions)) {
      throw new Error('Format file tidak sesuai.');
    }
    const base = defaultState();
    state = {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      cart: [],
    };
    save();
  }

  return {
    CATEGORIES,
    PAYMENT_METHODS,
    PHOTOS,
    CATEGORY_PHOTOS,
    get state() { return state; },
    getSession,
    isOpen,
    openStore,
    closeStore,
    buildShiftReport,
    restock,
    getSettings: () => state.settings,
    updateSettings,
    getProducts,
    findProduct,
    addProduct,
    updateProduct,
    deleteProduct,
    adjustStock,
    cartLines,
    cartCount,
    cartQty,
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    setCustomer,
    setDiscount,
    totals,
    checkout,
    voidTransaction,
    getTransactions,
    findTransaction,
    stats,
    dailySeries,
    isSameDay,
    resetAll,
    reseedProducts,
    exportJSON,
    importJSON,
    save,
  };
})();
