/* =========================================================
   Reports — ringkasan penjualan, grafik, produk terlaris
   ========================================================= */
const Reports = (() => {
  function render() {
    const s = Store.stats();
    const maxRevenue = Math.max(...s.series.map((d) => d.revenue), 1);
    const totalMethods = Object.values(s.methodTotals).reduce((a, m) => a + m.total, 0);

    document.getElementById('view').innerHTML = `
      <div class="toolbar">
        <div class="grow hint">Ringkasan penjualan berdasarkan transaksi berhasil.</div>
        <button class="btn" id="btn-export-csv">⬇️ Export CSV</button>
        <button class="btn" id="btn-print-report">🖨️ Cetak Laporan</button>
      </div>

      <div class="stat-grid">
        <div class="stat">
          <span class="stat-label">💵 Omzet hari ini</span>
          <span class="stat-value">${UI.rupiah(s.todayRevenue)}</span>
          <span class="stat-sub">${s.todayCount} transaksi · ${s.todayItems} item</span>
        </div>
        <div class="stat">
          <span class="stat-label">📈 Laba kotor hari ini</span>
          <span class="stat-value">${UI.rupiah(s.todayProfit)}</span>
          <span class="stat-sub">Estimasi dari harga modal</span>
        </div>
        <div class="stat">
          <span class="stat-label">🗓️ Omzet bulan ini</span>
          <span class="stat-value">${UI.rupiah(s.monthRevenue)}</span>
          <span class="stat-sub">${s.monthCount} transaksi · laba ${UI.rupiah(s.monthProfit)}</span>
        </div>
        <div class="stat">
          <span class="stat-label">🧮 Rata-rata / transaksi</span>
          <span class="stat-value">${UI.rupiah(s.avgTransaction)}</span>
          <span class="stat-sub">Hari ini</span>
        </div>
      </div>

      <div class="grid-2">
        <div class="card">
          <div class="card-head">
            <div><h2>Penjualan 7 Hari Terakhir</h2><p>Total omzet harian</p></div>
            <div class="hint">Total: <strong>${UI.rupiah(s.series.reduce((a, d) => a + d.revenue, 0))}</strong></div>
          </div>
          <div class="card-body">
            <div class="chart">
              ${s.series.map((d) => `
                <div class="chart-col">
                  <div class="chart-bar-wrap">
                    <div class="chart-bar ${d.revenue ? '' : 'zero'}"
                      style="height:${d.revenue ? Math.max(6, (d.revenue / maxRevenue) * 100) : 3}%"
                      data-tip="${UI.rupiah(d.revenue)} · ${d.count} trx"></div>
                  </div>
                  <div class="chart-label"><strong>${UI.compact(d.revenue)}</strong>${d.label}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h2>Metode Pembayaran</h2><p>Distribusi omzet</p></div>
          </div>
          <div class="card-body">
            ${Object.values(s.methodTotals).filter((m) => m.count > 0).length
              ? Object.values(s.methodTotals).filter((m) => m.count > 0).map((m) => `
                <div class="method-row">
                  <div class="method-top">
                    <span>${m.icon} ${m.label}</span>
                    <strong>${UI.rupiah(m.total)}</strong>
                  </div>
                  <div class="bar-track">
                    <div class="bar-fill" style="width:${totalMethods ? (m.total / totalMethods) * 100 : 0}%"></div>
                  </div>
                  <div class="hint" style="margin-top:4px">${m.count} transaksi · ${totalMethods ? Math.round((m.total / totalMethods) * 100) : 0}%</div>
                </div>
              `).join('')
              : '<div class="empty" style="padding:24px"><span class="emoji">💳</span><strong>Belum ada data</strong>Belum ada transaksi berhasil.</div>'}
          </div>
        </div>
      </div>

      <div class="grid-2" style="margin-top:16px">
        <div class="card">
          <div class="card-head">
            <div><h2>Produk Terlaris</h2><p>Berdasarkan jumlah terjual</p></div>
          </div>
          <div class="card-body" style="padding-top:6px">
            ${s.topProducts.length ? `
              <div class="rank-list">
                ${s.topProducts.slice(0, 8).map((p, i) => `
                  <div class="rank-item">
                    <div class="rank-num">${i + 1}</div>
                    <div class="rank-main">
                      <div class="rank-name">${UI.esc(p.name)}</div>
                      <div class="rank-sub">${UI.number(p.qty)} terjual</div>
                    </div>
                    <div class="rank-val">${UI.rupiah(p.revenue)}</div>
                  </div>
                `).join('')}
              </div>` : '<div class="empty" style="padding:24px"><span class="emoji">🏆</span><strong>Belum ada data</strong>Penjualan akan muncul setelah transaksi pertama.</div>'}
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h2>Stok Menipis</h2><p>Stok ≤ ${s.lowStockThreshold}</p></div>
            <button class="btn btn-sm" id="btn-goto-products">Kelola</button>
          </div>
          <div class="card-body" style="padding-top:6px">
            ${s.lowStock.length ? `
              <div class="rank-list">
                ${s.lowStock.slice(0, 8).map((p) => `
                  <div class="rank-item">
                    <div class="rank-num">${UI.esc(p.emoji || '📦')}</div>
                    <div class="rank-main">
                      <div class="rank-name">${UI.esc(p.name)}</div>
                      <div class="rank-sub">${UI.esc(p.category)}</div>
                    </div>
                    <span class="pill ${p.stock <= 0 ? 'danger' : 'warn'}">${p.stock <= 0 ? 'Habis' : p.stock + ' tersisa'}</span>
                  </div>
                `).join('')}
              </div>` : '<div class="empty" style="padding:24px"><span class="emoji">✅</span><strong>Stok aman</strong>Semua produk di atas batas minimum.</div>'}
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:16px">
        <div class="card-head">
          <div><h2>Ringkasan Keseluruhan</h2><p>Sejak data pertama kali dibuat</p></div>
        </div>
        <div class="card-body">
          <div class="stat-grid" style="margin:0">
            <div class="stat" style="box-shadow:none">
              <span class="stat-label">Total omzet</span>
              <span class="stat-value small">${UI.rupiah(s.totalRevenue)}</span>
            </div>
            <div class="stat" style="box-shadow:none">
              <span class="stat-label">Transaksi berhasil</span>
              <span class="stat-value small">${UI.number(s.totalCount)}</span>
            </div>
            <div class="stat" style="box-shadow:none">
              <span class="stat-label">Nilai stok (modal)</span>
              <span class="stat-value small">${UI.rupiah(s.inventoryValue)}</span>
            </div>
            <div class="stat" style="box-shadow:none">
              <span class="stat-label">Jumlah produk</span>
              <span class="stat-value small">${UI.number(Store.getProducts().length)}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
    document.getElementById('btn-goto-products').addEventListener('click', () => App.navigate('products'));
    document.getElementById('btn-print-report').addEventListener('click', printReport);
  }

  function exportCSV() {
    const rows = Store.getTransactions();
    if (!rows.length) {
      UI.toast('Belum ada transaksi untuk diexport.', 'error');
      return;
    }
    const header = ['Invoice', 'Tanggal', 'Pelanggan', 'Kasir', 'Item', 'Subtotal', 'Diskon', 'Pajak', 'Layanan', 'Total', 'Metode', 'Tunai', 'Kembalian', 'Status'];
    const csvCell = (v) => {
      const s = String(v === undefined || v === null ? '' : v);
      return /[",;\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [header.join(';')];
    rows.forEach((t) => {
      lines.push([
        t.invoice,
        new Date(t.date).toLocaleString('id-ID'),
        t.customer || 'Umum',
        t.cashier || '',
        t.itemCount || 0,
        t.subtotal, t.discount || 0, t.tax || 0, t.service || 0, t.total,
        t.methodLabel || t.method,
        t.cash || 0, t.change || 0,
        t.status === 'void' ? 'dibatalkan' : 'berhasil',
      ].map(csvCell).join(';'));
    });
    const stamp = new Date().toISOString().slice(0, 10);
    UI.download(`laporan-transaksi-${stamp}.csv`, '\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8');
    UI.toast('Laporan CSV diunduh.', 'success');
  }

  function printReport() {
    const s = Store.stats();
    const settings = Store.getSettings();
    const rows = s.topProducts.slice(0, 10).map((p, i) =>
      `<tr><td>${i + 1}</td><td>${UI.esc(p.name)}</td><td style="text-align:right">${p.qty}</td><td style="text-align:right">${UI.rupiah(p.revenue)}</td></tr>`
    ).join('');

    const html = `
      <div style="font-family:Arial,sans-serif;color:#111;padding:10px">
        <h2 style="margin:0 0 2px">${UI.esc(settings.storeName)}</h2>
        <div style="font-size:12px;color:#555">${UI.esc(settings.address)} · ${UI.esc(settings.phone)}</div>
        <hr style="margin:10px 0">
        <h3 style="margin:0 0 8px">Laporan Penjualan</h3>
        <div style="font-size:12px">Dicetak: ${new Date().toLocaleString('id-ID')}</div>
        <table style="width:100%;font-size:13px;margin-top:10px;border-collapse:collapse">
          <tr><td>Omzet hari ini</td><td style="text-align:right"><b>${UI.rupiah(s.todayRevenue)}</b></td></tr>
          <tr><td>Transaksi hari ini</td><td style="text-align:right">${s.todayCount}</td></tr>
          <tr><td>Laba kotor hari ini</td><td style="text-align:right">${UI.rupiah(s.todayProfit)}</td></tr>
          <tr><td>Omzet bulan ini</td><td style="text-align:right"><b>${UI.rupiah(s.monthRevenue)}</b></td></tr>
          <tr><td>Total omzet</td><td style="text-align:right">${UI.rupiah(s.totalRevenue)}</td></tr>
        </table>
        <h4 style="margin:16px 0 6px">Produk Terlaris</h4>
        <table style="width:100%;font-size:12px;border-collapse:collapse" border="1" cellpadding="5">
          <tr style="background:#eee"><th style="text-align:left">#</th><th style="text-align:left">Produk</th><th>Terjual</th><th>Omzet</th></tr>
          ${rows || '<tr><td colspan="4">Belum ada data</td></tr>'}
        </table>
      </div>
    `;
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) { UI.toast('Popup diblokir browser.', 'error'); return; }
    win.document.write(`<html><head><title>Laporan Penjualan</title></head><body>${html}</body></html>`);
    win.document.close();
    win.focus();
    win.print();
  }

  return { render };
})();
