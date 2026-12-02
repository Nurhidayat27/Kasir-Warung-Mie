/* =========================================================
   Transactions — riwayat transaksi, detail, cetak ulang, void
   ========================================================= */
const Transactions = (() => {
  let search = '';
  let method = 'all';
  let status = 'all';
  let from = '';
  let to = '';

  function render() {
    document.getElementById('view').innerHTML = `
      <div class="stat-grid" id="tx-stats"></div>

      <div class="card">
        <div class="card-head" style="flex-wrap:wrap;gap:10px">
          <div>
            <h2>Riwayat Transaksi</h2>
            <p id="tx-count">—</p>
          </div>
          <div class="toolbar" style="margin:0">
            <div class="search-wrap" style="min-width:180px">
              <span class="search-icon">🔍</span>
              <input class="input" id="tx-search" placeholder="Cari invoice / pelanggan…" value="${UI.esc(search)}">
            </div>
            <select class="select" id="tx-method" style="width:auto">
              <option value="all">Semua metode</option>
              ${Store.PAYMENT_METHODS.map((m) => `<option value="${m.id}" ${m.id === method ? 'selected' : ''}>${m.label}</option>`).join('')}
            </select>
            <select class="select" id="tx-status" style="width:auto">
              <option value="all" ${status === 'all' ? 'selected' : ''}>Semua status</option>
              <option value="paid" ${status === 'paid' ? 'selected' : ''}>Berhasil</option>
              <option value="void" ${status === 'void' ? 'selected' : ''}>Dibatalkan</option>
            </select>
            <input class="input" type="date" id="tx-from" style="width:auto" value="${from}" title="Dari tanggal">
            <input class="input" type="date" id="tx-to" style="width:auto" value="${to}" title="Sampai tanggal">
            <button class="btn" id="tx-reset">Reset</button>
          </div>
        </div>
        <div class="table-wrap">
          <table class="data">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Waktu</th>
                <th>Pelanggan</th>
                <th class="num">Item</th>
                <th>Metode</th>
                <th class="num">Total</th>
                <th>Status</th>
                <th style="text-align:right">Aksi</th>
              </tr>
            </thead>
            <tbody id="tx-body"></tbody>
          </table>
        </div>
      </div>
    `;

    bind();
    renderRows();
  }

  function bind() {
    document.getElementById('tx-search').addEventListener('input', (e) => {
      search = e.target.value;
      renderRows();
    });
    document.getElementById('tx-method').addEventListener('change', (e) => {
      method = e.target.value;
      renderRows();
    });
    document.getElementById('tx-status').addEventListener('change', (e) => {
      status = e.target.value;
      renderRows();
    });
    document.getElementById('tx-from').addEventListener('change', (e) => {
      from = e.target.value;
      renderRows();
    });
    document.getElementById('tx-to').addEventListener('change', (e) => {
      to = e.target.value;
      renderRows();
    });
    document.getElementById('tx-reset').addEventListener('click', () => {
      search = ''; method = 'all'; status = 'all'; from = ''; to = '';
      render();
    });
  }

  function filtered() {
    const q = search.trim().toLowerCase();
    return Store.getTransactions().filter((t) => {
      if (method !== 'all' && t.method !== method) return false;
      if (status !== 'all' && t.status !== status) return false;
      if (from && new Date(t.date) < new Date(from + 'T00:00:00')) return false;
      if (to && new Date(t.date) > new Date(to + 'T23:59:59')) return false;
      if (!q) return true;
      return t.invoice.toLowerCase().includes(q) || (t.customer || '').toLowerCase().includes(q);
    });
  }

  function renderRows() {
    const body = document.getElementById('tx-body');
    if (!body) return;
    const list = filtered();
    const paid = list.filter((t) => t.status === 'paid');
    const revenue = paid.reduce((s, t) => s + t.total, 0);
    const items = paid.reduce((s, t) => s + (t.itemCount || 0), 0);

    document.getElementById('tx-count').textContent = `${list.length} transaksi ditampilkan`;
    document.getElementById('tx-stats').innerHTML = `
      <div class="stat">
        <span class="stat-label">💵 Omzet (terfilter)</span>
        <span class="stat-value">${UI.rupiah(revenue)}</span>
        <span class="stat-sub">Hanya transaksi berhasil</span>
      </div>
      <div class="stat">
        <span class="stat-label">🧾 Jumlah transaksi</span>
        <span class="stat-value">${UI.number(list.length)}</span>
        <span class="stat-sub">${paid.length} berhasil · ${list.length - paid.length} dibatalkan</span>
      </div>
      <div class="stat">
        <span class="stat-label">📦 Item terjual</span>
        <span class="stat-value">${UI.number(items)}</span>
        <span class="stat-sub">Total unit produk</span>
      </div>
      <div class="stat">
        <span class="stat-label">📈 Rata-rata</span>
        <span class="stat-value">${UI.rupiah(paid.length ? revenue / paid.length : 0)}</span>
        <span class="stat-sub">Per transaksi</span>
      </div>
    `;

    if (!list.length) {
      body.innerHTML = `<tr><td colspan="8"><div class="empty"><span class="emoji">🧾</span><strong>Belum ada transaksi</strong>Transaksi yang Anda proses di halaman Kasir akan muncul di sini.</div></td></tr>`;
      return;
    }

    body.innerHTML = list.map((t) => `
      <tr>
        <td class="mono cell-strong">${UI.esc(t.invoice)}</td>
        <td>${UI.esc(UI.dateTime(t.date))}</td>
        <td>${UI.esc(t.customer || 'Umum')}</td>
        <td class="num">${t.itemCount || 0}</td>
        <td><span class="pill info">${UI.esc(t.methodLabel || t.method)}</span></td>
        <td class="num cell-strong">${UI.rupiah(t.total)}</td>
        <td>${t.status === 'void' ? '<span class="pill danger">Dibatalkan</span>' : '<span class="pill ok">Berhasil</span>'}</td>
        <td>
          <div class="actions">
            <button class="btn btn-sm" data-view="${t.id}">Detail</button>
            <button class="btn btn-sm btn-ghost" data-print="${t.id}" title="Cetak struk">🖨️</button>
          </div>
        </td>
      </tr>
    `).join('');

    body.querySelectorAll('[data-view]').forEach((b) => {
      b.addEventListener('click', () => openDetail(b.dataset.view));
    });
    body.querySelectorAll('[data-print]').forEach((b) => {
      b.addEventListener('click', () => {
        const tx = Store.findTransaction(b.dataset.print);
        if (tx) UI.printReceipt(tx);
      });
    });
  }

  function openDetail(id) {
    const tx = Store.findTransaction(id);
    if (!tx) return;

    const itemsHTML = tx.items.map((it) => `
      <tr>
        <td>${UI.esc(it.name)}<div class="cell-sub">${it.qty} × ${UI.rupiah(it.price)}</div></td>
        <td class="num">${UI.rupiah(it.subtotal)}</td>
      </tr>
    `).join('');

    const modal = UI.openModal({
      title: `Transaksi ${tx.invoice}`,
      subtitle: `${UI.dateTime(tx.date)} · ${tx.methodLabel}`,
      className: 'wide',
      body: `
        <div class="form-grid">
          <div class="field"><label>Pelanggan</label><div class="cell-strong">${UI.esc(tx.customer || 'Umum')}</div></div>
          <div class="field"><label>Kasir</label><div class="cell-strong">${UI.esc(tx.cashier || '—')}</div></div>
          <div class="field"><label>Status</label>
            <div>${tx.status === 'void' ? '<span class="pill danger">Dibatalkan</span>' : '<span class="pill ok">Berhasil</span>'}</div>
          </div>
          <div class="field"><label>Metode</label><div class="cell-strong">${UI.esc(tx.methodLabel)}</div></div>
        </div>
        <div class="table-wrap" style="border:1px solid var(--line);border-radius:10px">
          <table class="data">
            <thead><tr><th>Item</th><th class="num">Subtotal</th></tr></thead>
            <tbody>${itemsHTML}</tbody>
          </table>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;font-size:13px">
          <div class="sum-row"><span>Subtotal</span><span class="val">${UI.rupiah(tx.subtotal)}</span></div>
          ${tx.discount ? `<div class="sum-row"><span>Diskon</span><span class="val">-${UI.rupiah(tx.discount)}</span></div>` : ''}
          ${tx.tax ? `<div class="sum-row"><span>Pajak (${tx.taxPercent}%)</span><span class="val">${UI.rupiah(tx.tax)}</span></div>` : ''}
          ${tx.service ? `<div class="sum-row"><span>Biaya Layanan (${tx.servicePercent}%)</span><span class="val">${UI.rupiah(tx.service)}</span></div>` : ''}
          <div class="sum-row total"><span>Total</span><span class="val">${UI.rupiah(tx.total)}</span></div>
          ${tx.method === 'cash' ? `
            <div class="sum-row"><span>Uang diterima</span><span class="val">${UI.rupiah(tx.cash)}</span></div>
            <div class="sum-row"><span>Kembalian</span><span class="val">${UI.rupiah(tx.change)}</span></div>` : ''}
        </div>
      `,
      footer: `
        ${tx.status === 'paid' ? '<button class="btn btn-danger" id="btn-void">Batalkan Transaksi</button>' : ''}
        <button class="btn" id="btn-print">🖨️ Cetak Struk</button>
        <button class="btn btn-primary" data-close>Tutup</button>
      `,
    });

    modal.querySelector('#btn-print').addEventListener('click', () => UI.printReceipt(tx));
    const voidBtn = modal.querySelector('#btn-void');
    if (voidBtn) {
      voidBtn.addEventListener('click', async () => {
        const ok = await UI.confirm({
          title: 'Batalkan transaksi?',
          message: `Transaksi <strong>${UI.esc(tx.invoice)}</strong> akan ditandai batal dan stok produk dikembalikan.`,
          confirmLabel: 'Ya, batalkan',
          danger: true,
        });
        if (!ok) return;
        Store.voidTransaction(tx.id);
        UI.closeModal();
        render();
        UI.toast('Transaksi dibatalkan & stok dikembalikan.', 'success');
      });
    }
  }

  return { render };
})();
