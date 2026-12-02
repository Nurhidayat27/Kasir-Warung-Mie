/* =========================================================
   Pos — view kasir dengan 3 keadaan:
   1. Toko belum dibuka  → daftar stok barang
   2. Toko dibuka        → katalog + keranjang + pembayaran
   3. Toko ditutup       → rekap barang keluar + stok yang perlu diisi
   ========================================================= */
const Pos = (() => {
  let category = 'Semua';
  let query = '';
  let stockQuery = '';

  const photo = (src, cls, name) => `<img class="${cls}" src="${UI.esc(src)}" alt="${UI.esc(name || '')}" loading="lazy">`;
  const thresholdNow = () => Number(Store.getSettings().lowStockThreshold) || 5;

  /* ---------- router tampilan ---------- */
  function render() {
    if (Store.isOpen()) {
      renderOpen();
      return;
    }
    const session = Store.getSession();
    if (session.lastReport && session.closedAt) renderClosed();
    else renderPreOpen();
  }

  /* =========================================================
     1. SEBELUM DIBUKA — stok barang
     ========================================================= */
  function renderPreOpen() {
    const threshold = thresholdNow();
    const products = Store.getProducts().filter((p) => p.active);
    const low = products.filter((p) => p.stock <= threshold);
    const totalUnits = products.reduce((s, p) => s + p.stock, 0);

    document.getElementById('view').innerHTML = `
      <div class="shift-screen">
        <section class="shift-hero">
          <div class="hero-mark">${UI.icon('lock', 'ico-lg')}</div>
          <div class="hero-body">
            <span class="eyebrow">Status toko · Tutup</span>
            <h2>Toko belum dibuka</h2>
            <p>Periksa dulu stok barang sebelum mulai berjualan. Begitu toko dibuka, halaman ini berubah menjadi kasir.</p>
            <div class="hero-actions">
              <button class="btn btn-primary" id="btn-open-store">${UI.icon('unlock')} Buka Toko</button>
              <a class="btn btn-ghost" href="#products">Kelola Produk</a>
            </div>
          </div>
          <dl class="hero-stats">
            <div><dt>Jenis barang</dt><dd>${products.length}</dd></div>
            <div><dt>Total stok</dt><dd>${UI.number(totalUnits)}<small>unit</small></dd></div>
            <div class="${low.length ? 'is-alert' : ''}"><dt>Perlu diisi</dt><dd>${low.length}<small>item</small></dd></div>
          </dl>
        </section>

        <section class="card">
          <div class="card-head">
            <div>
              <h2>Stok barang</h2>
              <p id="stock-count">${products.length} produk aktif · minimum ${threshold} unit per barang</p>
            </div>
            <div class="search-wrap stock-search">
              <span class="search-icon">${UI.icon('search')}</span>
              <input class="input" id="stock-search" autocomplete="off" placeholder="Cari barang atau SKU…" value="${UI.esc(stockQuery)}">
            </div>
          </div>
          <div class="stock-grid" id="stock-grid"></div>
        </section>
      </div>
    `;

    renderStockGrid();
    document.getElementById('btn-open-store').addEventListener('click', promptOpen);
    const search = document.getElementById('stock-search');
    search.addEventListener('input', () => {
      stockQuery = search.value;
      renderStockGrid();
    });
  }

  function renderStockGrid() {
    const grid = document.getElementById('stock-grid');
    if (!grid) return;
    const threshold = thresholdNow();
    const q = stockQuery.trim().toLowerCase();
    const list = Store.getProducts()
      .filter((p) => p.active)
      .filter((p) => !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q));

    const countEl = document.getElementById('stock-count');
    if (countEl) countEl.textContent = `${list.length} produk aktif · minimum ${threshold} unit per barang`;

    if (!list.length) {
      grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><strong>Tidak ada barang</strong>Coba kata kunci lain atau tambahkan produk baru.</div>`;
      return;
    }

    const target = Math.max(threshold * 3, 10);
    grid.innerHTML = list.map((p) => {
      const ratio = Math.min(100, Math.round((p.stock / target) * 100));
      const state = p.stock <= 0
        ? { cls: 'danger', label: 'Habis' }
        : p.stock <= threshold
          ? { cls: 'warn', label: 'Menipis' }
          : { cls: 'ok', label: 'Aman' };
      return `
        <article class="stock-card">
          <div class="stock-photo">${photo(p.image, '', p.name)}</div>
          <div class="stock-body">
            <h3>${UI.esc(p.name)}</h3>
            <p class="stock-sku">${UI.esc(p.sku || '—')} · ${UI.esc(p.category)}</p>
            <div class="stock-line">
              <strong>${UI.number(p.stock)}</strong><span>unit</span>
              <span class="pill ${state.cls}">${state.label}</span>
            </div>
            <div class="meter"><span class="${state.cls}" style="width:${ratio}%"></span></div>
            <p class="stock-min">Minimum ${threshold} unit</p>
          </div>
        </article>
      `;
    }).join('');
  }

  function promptOpen() {
    const modal = UI.openModal({
      title: 'Buka Toko',
      subtitle: 'Mulai shift penjualan baru',
      className: 'slim',
      body: `
        <div class="open-panel">
          <div class="field">
            <label for="opening-cash">Modal awal di kas (opsional)</label>
            <input class="input" id="opening-cash" type="number" min="0" step="1000"
              inputmode="numeric" placeholder="0" value="">
          </div>
          <p class="hint">Modal awal dipakai untuk menghitung uang yang seharusnya ada di kas saat toko ditutup nanti.</p>
        </div>
      `,
      footer: `
        <button class="btn" data-close>Batal</button>
        <button class="btn btn-primary" id="btn-do-open">Mulai Jualan</button>
      `,
    });

    const input = modal.querySelector('#opening-cash');
    const submit = () => {
      Store.openStore(input.value);
      UI.closeModal();
      App.syncChrome();
      stockQuery = '';
      render();
      UI.toast('Toko dibuka. Selamat berjualan.', 'success');
    };
    modal.querySelector('#btn-do-open').addEventListener('click', submit);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
    });
    setTimeout(() => input.focus(), 60);
  }

  /* =========================================================
     3. SETELAH DITUTUP — rekap shift
     ========================================================= */
  function renderClosed() {
    const session = Store.getSession();
    const snapshot = session.lastReport;
    const live = Store.buildShiftReport(new Date()); // daftar restock mengikuti stok terkini
    const kind = (c) => (c === 'cash' ? 'Tunai' : c === 'qris' ? 'QRIS' : c === 'debit' ? 'Kartu' : 'Transfer');

    document.getElementById('view').innerHTML = `
      <div class="shift-screen">
        <section class="shift-hero closed">
          <div class="hero-mark ok">${UI.icon('check', 'ico-lg')}</div>
          <div class="hero-body">
            <span class="eyebrow">Shift #${snapshot.number} · ditutup ${UI.timeOnly(snapshot.closedAt)}</span>
            <h2>Toko sudah ditutup</h2>
            <p>Shift berjalan ${UI.duration(snapshot.openedAt, snapshot.closedAt)}. Rekap di bawah dihitung dari transaksi yang berhasil pada shift ini.</p>
            <div class="hero-actions">
              <button class="btn btn-primary" id="btn-open-store">${UI.icon('unlock')} Buka Toko Lagi</button>
              <button class="btn btn-ghost" id="btn-export-shift">${UI.icon('download')} Unduh Rekap</button>
              <a class="btn btn-ghost" href="#products">Kelola Stok</a>
            </div>
          </div>
          <dl class="hero-stats">
            <div><dt>Omzet shift</dt><dd>${UI.rupiah(snapshot.revenue)}</dd></div>
            <div><dt>Transaksi</dt><dd>${snapshot.txCount}<small>nota</small></dd></div>
            <div><dt>Barang keluar</dt><dd>${snapshot.itemsSold}<small>unit</small></dd></div>
          </dl>
        </section>

        <div class="shift-grid">
          <section class="card">
            <div class="card-head">
              <div>
                <h2>Barang keluar</h2>
                <p>${snapshot.sold.length} jenis barang terjual pada shift ini</p>
              </div>
            </div>
            ${snapshot.sold.length ? `
              <ul class="shift-list">
                ${snapshot.sold.map((row) => `
                  <li class="shift-row">
                    ${photo(row.image, 'row-thumb', row.name)}
                    <div class="row-main">
                      <strong>${UI.esc(row.name)}</strong>
                      <span>${UI.esc(row.sku || '—')} · sisa ${UI.number(row.stock)} unit</span>
                    </div>
                    <span class="row-qty">${UI.number(row.qty)}×</span>
                    <span class="row-total">${UI.rupiah(row.revenue)}</span>
                  </li>
                `).join('')}
              </ul>
            ` : `<div class="empty"><strong>Belum ada barang terjual</strong>Shift ini ditutup tanpa transaksi.</div>`}
          </section>

          <section class="card">
            <div class="card-head">
              <div>
                <h2>Stok yang harus diisi</h2>
                <p>Barang dengan stok di bawah minimum</p>
              </div>
              <span class="pill ${live.restock.length ? 'warn' : 'ok'}">${live.restock.length} item</span>
            </div>
            ${live.restock.length ? `
              <ul class="shift-list">
                ${live.restock.map((row) => `
                  <li class="shift-row">
                    ${photo(row.image, 'row-thumb', row.name)}
                    <div class="row-main">
                      <strong>${UI.esc(row.name)}</strong>
                      <span>sisa ${UI.number(row.stock)} · minimum ${row.min}</span>
                    </div>
                    <button class="btn btn-sm btn-primary" data-restock="${row.productId}" data-qty="${row.suggest}">
                      ${UI.icon('plus')} ${row.suggest}
                    </button>
                  </li>
                `).join('')}
              </ul>
            ` : `<div class="empty"><strong>Semua stok aman</strong>Tidak ada barang yang perlu diisi ulang.</div>`}
          </section>
        </div>

        <section class="cash-strip">
          <div class="cash-cell"><span>Modal awal</span><strong>${UI.rupiah(snapshot.openingCash)}</strong></div>
          <div class="cash-cell"><span>Penjualan tunai</span><strong>${UI.rupiah(snapshot.cashSales)}</strong></div>
          <div class="cash-cell"><span>Non-tunai</span><strong>${UI.rupiah(snapshot.nonCash)}</strong></div>
          <div class="cash-cell is-total"><span>Uang seharusnya di kas</span><strong>${UI.rupiah(snapshot.expectedCash)}</strong></div>
        </section>
      </div>
    `;

    document.getElementById('btn-open-store').addEventListener('click', promptOpen);
    document.getElementById('btn-export-shift').addEventListener('click', () => exportShift(snapshot));
    document.querySelectorAll('[data-restock]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = Store.restock(btn.dataset.restock, btn.dataset.qty);
        if (!p) return;
        App.syncChrome();
        render();
        UI.toast(`Stok ${p.name} ditambah ${btn.dataset.qty} unit.`, 'success');
      });
    });
  }

  function exportShift(report) {
    const lines = [
      ['Laporan Shift', '#' + report.number],
      ['Dibuka', UI.dateTime(report.openedAt)],
      ['Ditutup', UI.dateTime(report.closedAt)],
      ['Omzet', report.revenue],
      ['Transaksi', report.txCount],
      ['Barang keluar', report.itemsSold],
      ['Modal awal', report.openingCash],
      ['Penjualan tunai', report.cashSales],
      ['Non-tunai', report.nonCash],
    ];
    const rows = [['Barang', 'SKU', 'Terjual', 'Omzet']];
    report.sold.forEach((r) => rows.push([r.name, r.sku, r.qty, r.revenue]));
    const csv = [...lines.map((r) => r.join(';')), '', ...rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';'))].join('\r\n');
    const stamp = new Date(report.closedAt).toISOString().slice(0, 10);
    UI.download(`rekap-shift-${stamp}.csv`, '\uFEFF' + csv, 'text/csv;charset=utf-8');
    UI.toast('Rekap shift diunduh.', 'success');
  }

  /* =========================================================
     2. TOKO DIBUKA — kasir
     ========================================================= */
  function shellHTML() {
    return `
      <div class="pos">
        <section class="pos-catalog">
          <div class="search-wrap" style="margin-bottom:12px">
            <span class="search-icon">${UI.icon('search')}</span>
            <input class="input" id="pos-search" autocomplete="off"
              placeholder="Cari nama produk atau scan barcode / SKU… (F2)"
              value="${UI.esc(query)}">
          </div>
          <div class="chips" id="cat-chips"></div>
          <div class="product-grid" id="product-grid"></div>
        </section>

        <aside class="pos-cart">
          <div class="cart-head">
            <h2>${UI.icon('cart')} Pesanan <span class="cart-badge" id="cart-badge">0</span></h2>
            <button class="btn btn-sm btn-ghost" id="btn-clear-cart" title="Kosongkan keranjang">Kosongkan</button>
          </div>
          <div class="cart-customer">
            <input class="input" id="cart-customer" autocomplete="off"
              placeholder="Nama pelanggan (opsional)"
              value="${UI.esc(Store.state.customer || '')}">
          </div>
          <div class="cart-items" id="cart-items"></div>
          <div class="cart-summary" id="cart-summary"></div>
          <div class="cart-actions">
            <button class="btn btn-primary btn-pay btn-block" id="btn-pay">
              Bayar <span id="pay-total">Rp 0</span>
            </button>
          </div>
        </aside>
      </div>
    `;
  }

  function renderOpen() {
    document.getElementById('view').innerHTML = shellHTML();
    bindStatic();
    renderChips();
    renderCatalog();
    renderCart();
  }

  function bindStatic() {
    const search = document.getElementById('pos-search');
    search.addEventListener('input', () => {
      query = search.value;
      renderCatalog();
    });
    search.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const results = filteredProducts();
      if (!results.length) {
        UI.toast('Produk tidak ditemukan.', 'error');
        return;
      }
      addProduct(results[0].id);
      search.value = '';
      query = '';
      renderCatalog();
      search.focus();
    });

    document.getElementById('cart-customer').addEventListener('input', (e) => {
      Store.setCustomer(e.target.value);
    });

    document.getElementById('btn-clear-cart').addEventListener('click', async () => {
      if (!Store.state.cart.length) return;
      const ok = await UI.confirm({
        title: 'Kosongkan keranjang?',
        message: 'Semua item pada pesanan ini akan dihapus.',
        confirmLabel: 'Ya, kosongkan',
        danger: true,
      });
      if (!ok) return;
      Store.clearCart();
      document.getElementById('cart-customer').value = '';
      renderCart();
      renderCatalog();
      UI.toast('Keranjang dikosongkan.');
    });

    document.getElementById('btn-pay').addEventListener('click', openPayment);
  }

  /* ---------- katalog ---------- */
  function renderChips() {
    const cats = ['Semua', ...Store.CATEGORIES];
    const wrap = document.getElementById('cat-chips');
    if (!wrap) return;
    wrap.innerHTML = cats.map((cat) => {
      const count = cat === 'Semua'
        ? Store.getProducts().filter((p) => p.active).length
        : Store.getProducts().filter((p) => p.active && p.category === cat).length;
      return `<button class="chip ${category === cat ? 'active' : ''}" data-cat="${UI.esc(cat)}">${UI.esc(cat)} <span class="chip-count">${count}</span></button>`;
    }).join('');

    wrap.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        category = btn.dataset.cat;
        renderChips();
        renderCatalog();
      });
    });
  }

  function filteredProducts() {
    const q = query.trim().toLowerCase();
    return Store.getProducts().filter((p) => {
      if (!p.active) return false;
      if (category !== 'Semua' && p.category !== category) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
    });
  }

  function renderCatalog() {
    const grid = document.getElementById('product-grid');
    if (!grid) return;
    const products = filteredProducts();

    if (!products.length) {
      grid.innerHTML = `
        <div class="empty" style="grid-column:1/-1">
          <strong>Tidak ada produk</strong>
          Coba kata kunci atau kategori lain.
        </div>`;
      return;
    }

    const threshold = thresholdNow();

    grid.innerHTML = products.map((p) => {
      const inCart = Store.cartQty(p.id);
      const out = p.stock <= 0;
      const stockClass = out ? 'zero' : p.stock <= threshold ? 'low' : '';
      return `
        <button class="product-card ${out ? 'out' : ''}" data-id="${p.id}" ${out ? 'disabled' : ''}>
          ${inCart ? `<span class="badge-float">${inCart}</span>` : ''}
          <div class="product-photo">${photo(p.image, '', p.name)}</div>
          <div class="product-name">${UI.esc(p.name)}</div>
          <div class="product-meta">
            <span class="product-price">${UI.rupiah(p.price)}</span>
            <span class="product-stock ${stockClass}">${out ? 'Habis' : `Stok ${p.stock}`}</span>
          </div>
        </button>
      `;
    }).join('');

    grid.querySelectorAll('[data-id]').forEach((btn) => {
      btn.addEventListener('click', () => addProduct(btn.dataset.id));
    });
  }

  function addProduct(id) {
    const res = Store.addToCart(id, 1);
    if (!res.ok) {
      UI.toast(res.message, 'error');
      return;
    }
    renderCart();
    renderCatalog();
  }

  /* ---------- keranjang ---------- */
  function renderCart() {
    const itemsEl = document.getElementById('cart-items');
    const summaryEl = document.getElementById('cart-summary');
    if (!itemsEl || !summaryEl) return;

    const totals = Store.totals();
    document.getElementById('cart-badge').textContent = totals.itemCount;

    if (!totals.lines.length) {
      itemsEl.innerHTML = `
        <div class="cart-empty">
          ${UI.icon('cart', 'ico-lg')}
          Keranjang masih kosong.<br>Pilih produk untuk mulai transaksi.
        </div>`;
    } else {
      itemsEl.innerHTML = totals.lines.map((line) => `
        <div class="cart-item" data-line="${line.productId}">
          <div class="cart-line-main">
            ${photo(line.image, 'cart-thumb', line.name)}
            <div>
              <div class="cart-item-name">${UI.esc(line.name)}</div>
              <div class="cart-item-price">${UI.rupiah(line.price)} × ${line.qty}</div>
            </div>
          </div>
          <div class="cart-item-total">${UI.rupiah(line.subtotal)}</div>
          <div class="qty-ctrl">
            <button class="qty-btn" data-act="dec" data-id="${line.productId}" aria-label="Kurangi">−</button>
            <span class="qty-val">${line.qty}</span>
            <button class="qty-btn" data-act="inc" data-id="${line.productId}" aria-label="Tambah">+</button>
            <button class="qty-remove" data-act="del" data-id="${line.productId}">Hapus</button>
          </div>
        </div>
      `).join('');

      itemsEl.querySelectorAll('[data-act]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          const line = Store.cartLines().find((l) => l.productId === id);
          if (btn.dataset.act === 'inc') {
            const res = Store.setQty(id, (line ? line.qty : 0) + 1);
            if (!res.ok) { UI.toast(res.message, 'error'); return; }
          } else if (btn.dataset.act === 'dec') {
            Store.setQty(id, (line ? line.qty : 0) - 1);
          } else {
            Store.removeFromCart(id);
          }
          renderCart();
          renderCatalog();
        });
      });
    }

    renderSummary();
  }

  function renderSummary() {
    const el = document.getElementById('cart-summary');
    const totals = Store.totals();
    el.innerHTML = `
      <div class="sum-row"><span>Subtotal (${totals.itemCount} item)</span><span class="val" id="sum-subtotal">${UI.rupiah(totals.subtotal)}</span></div>
      <div class="discount-row">
        <select class="select" id="disc-type" title="Jenis diskon">
          <option value="percent" ${totals.discountType === 'percent' ? 'selected' : ''}>%</option>
          <option value="amount" ${totals.discountType === 'amount' ? 'selected' : ''}>Rp</option>
        </select>
        <input class="input" id="disc-value" type="number" min="0" step="1" placeholder="Diskon"
          value="${totals.discountValue || ''}" ${totals.subtotal ? '' : 'disabled'}>
      </div>
      <div class="sum-row" id="sum-discount-row" ${totals.discount ? '' : 'hidden'}>
        <span>Diskon</span><span class="val" style="color:var(--danger)">-${UI.rupiah(totals.discount)}</span>
      </div>
      ${totals.taxPercent ? `<div class="sum-row" data-tax-row><span>Pajak (${totals.taxPercent}%)</span><span class="val">${UI.rupiah(totals.tax)}</span></div>` : ''}
      ${totals.servicePercent ? `<div class="sum-row" data-tax-row><span>Biaya Layanan (${totals.servicePercent}%)</span><span class="val">${UI.rupiah(totals.service)}</span></div>` : ''}
      <div class="sum-row total"><span>Total</span><span class="val">${UI.rupiah(totals.total)}</span></div>
    `;

    const payBtn = document.getElementById('btn-pay');
    document.getElementById('pay-total').textContent = UI.rupiah(totals.total);
    payBtn.disabled = !totals.lines.length;

    const typeEl = document.getElementById('disc-type');
    const valueEl = document.getElementById('disc-value');
    const refresh = () => {
      const t = Store.totals();
      document.getElementById('sum-discount-row').hidden = !t.discount;
      document.getElementById('sum-discount-row').querySelector('.val').textContent = '-' + UI.rupiah(t.discount);
      document.querySelector('#cart-summary .sum-row.total .val').textContent = UI.rupiah(t.total);
      document.getElementById('pay-total').textContent = UI.rupiah(t.total);
      updateTaxes(t);
    };
    typeEl.addEventListener('change', () => { Store.setDiscount(typeEl.value, valueEl.value); refresh(); });
    valueEl.addEventListener('input', () => { Store.setDiscount(typeEl.value, valueEl.value); refresh(); });
  }

  // perbarui baris pajak/layanan tanpa merusak fokus input diskon
  function updateTaxes(totals) {
    const summary = document.getElementById('cart-summary');
    summary.querySelectorAll('[data-tax-row]').forEach((n) => n.remove());
    const totalRow = summary.querySelector('.sum-row.total');
    let html = '';
    if (totals.taxPercent) {
      html += `<div class="sum-row" data-tax-row><span>Pajak (${totals.taxPercent}%)</span><span class="val">${UI.rupiah(totals.tax)}</span></div>`;
    }
    if (totals.servicePercent) {
      html += `<div class="sum-row" data-tax-row><span>Biaya Layanan (${totals.servicePercent}%)</span><span class="val">${UI.rupiah(totals.service)}</span></div>`;
    }
    if (html) totalRow.insertAdjacentHTML('beforebegin', html);
  }

  /* ---------- pembayaran ---------- */
  function openPayment() {
    if (!Store.isOpen()) {
      UI.toast('Toko sedang tutup.', 'error');
      return;
    }
    const totals = Store.totals();
    if (!totals.lines.length) {
      UI.toast('Keranjang masih kosong.', 'error');
      return;
    }

    let method = 'cash';

    const methodsHTML = Store.PAYMENT_METHODS.map((m) => `
      <button class="pay-method ${m.id === method ? 'active' : ''}" data-method="${m.id}">
        <span>${m.icon}</span><span>${m.label}</span>
      </button>
    `).join('');

    const modal = UI.openModal({
      title: 'Pembayaran',
      subtitle: `${totals.itemCount} item · ${totals.lines.length} produk`,
      className: 'slim',
      body: `
        <div class="pay-total">
          <small>Total Tagihan</small>
          <strong>${UI.rupiah(totals.total)}</strong>
        </div>

        <div class="pay-methods" id="pay-methods">${methodsHTML}</div>

        <div id="cash-panel">
          <div class="field">
            <label>Uang diterima</label>
            <input class="input" id="cash-input" type="number" min="0" step="500"
              inputmode="numeric" placeholder="0" value="${totals.total}">
          </div>
          <div class="quick-cash" style="margin-top:9px">
            <button data-cash="exact">Uang pas</button>
            <button data-cash="50000">50.000</button>
            <button data-cash="100000">100.000</button>
            <button data-cash="200000">200.000</button>
          </div>
          <div class="change-box" id="change-box" style="margin-top:11px">
            <span>Kembalian</span><strong id="change-value">Rp 0</strong>
          </div>
        </div>
      `,
      footer: `
        <button class="btn" data-close>Batal</button>
        <button class="btn btn-primary" id="btn-confirm-pay">Konfirmasi Pembayaran</button>
      `,
    });

    const cashPanel = modal.querySelector('#cash-panel');
    const cashInput = modal.querySelector('#cash-input');
    const changeBox = modal.querySelector('#change-box');
    const changeEl = modal.querySelector('#change-value');
    const confirmBtn = modal.querySelector('#btn-confirm-pay');

    function refresh() {
      const meta = Store.PAYMENT_METHODS.find((m) => m.id === method);
      const needCash = meta && meta.needsCash;
      cashPanel.hidden = !needCash;
      if (!needCash) {
        changeBox.classList.remove('minus');
        confirmBtn.disabled = false;
        return;
      }
      const cash = Number(cashInput.value) || 0;
      const diff = cash - totals.total;
      changeEl.textContent = UI.rupiah(Math.abs(diff));
      changeBox.classList.toggle('minus', diff < 0);
      changeBox.querySelector('span').textContent = diff < 0 ? 'Kurang' : 'Kembalian';
      confirmBtn.disabled = diff < 0;
    }

    modal.querySelectorAll('[data-method]').forEach((btn) => {
      btn.addEventListener('click', () => {
        method = btn.dataset.method;
        modal.querySelectorAll('[data-method]').forEach((b) => b.classList.toggle('active', b === btn));
        refresh();
      });
    });

    cashInput.addEventListener('input', refresh);
    modal.querySelectorAll('[data-cash]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const v = btn.dataset.cash;
        cashInput.value = v === 'exact' ? totals.total : Number(v);
        refresh();
      });
    });

    confirmBtn.addEventListener('click', () => {
      const result = Store.checkout({
        method,
        cash: method === 'cash' ? Number(cashInput.value) || 0 : 0,
      });
      if (!result.ok) {
        UI.toast(result.message, 'error');
        return;
      }
      UI.closeModal();
      render();
      showReceipt(result.transaction);
      UI.toast('Transaksi berhasil disimpan.', 'success');
    });

    refresh();
    setTimeout(() => {
      cashInput.focus();
      cashInput.select();
    }, 60);
  }

  function showReceipt(tx) {
    const modal = UI.openModal({
      title: 'Pembayaran Berhasil',
      subtitle: `${tx.invoice} · ${tx.methodLabel}`,
      className: 'slim',
      body: `<div style="display:flex;justify-content:center">${UI.receiptHTML(tx)}</div>`,
      footer: `
        <button class="btn" id="btn-print-receipt">${UI.icon('print')} Cetak Struk</button>
        <button class="btn btn-primary" data-close>Selesai</button>
      `,
    });
    modal.querySelector('#btn-print-receipt').addEventListener('click', () => UI.printReceipt(tx));
    modal.querySelector('[data-close]').addEventListener('click', () => UI.closeModal());
  }

  return {
    render,
    openStoreDialog: promptOpen,
    focusSearch: () => document.getElementById('pos-search') && document.getElementById('pos-search').focus(),
  };
})();
