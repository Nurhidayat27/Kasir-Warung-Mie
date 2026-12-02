/* =========================================================
   Settings — profil toko, pajak, backup & reset data
   ========================================================= */
const Settings = (() => {
  function render() {
    const s = Store.getSettings();
    const products = Store.getProducts();
    const txCount = Store.getTransactions().length;

    document.getElementById('view').innerHTML = `
      <div class="settings-grid">
        <div class="card">
          <div class="card-head">
            <div><h2>Identitas Toko</h2><p>Informasi ini tercetak pada struk</p></div>
          </div>
          <div class="card-body">
            <div class="form-stack">
              <div class="form-grid">
                <div class="field span-2">
                  <label for="s-store">Nama toko</label>
                  <input class="input" id="s-store" value="${UI.esc(s.storeName)}">
                </div>
                <div class="field span-2">
                  <label for="s-address">Alamat</label>
                  <input class="input" id="s-address" value="${UI.esc(s.address)}">
                </div>
                <div class="field">
                  <label for="s-phone">No. telepon</label>
                  <input class="input" id="s-phone" value="${UI.esc(s.phone)}">
                </div>
                <div class="field">
                  <label for="s-cashier">Nama kasir</label>
                  <input class="input" id="s-cashier" value="${UI.esc(s.cashier)}">
                </div>
              </div>

              <div class="form-grid">
                <div class="field">
                  <label for="s-tax">Pajak (%)</label>
                  <input class="input" id="s-tax" type="number" min="0" max="100" step="0.5" value="${s.taxPercent}">
                  <span class="hint">Dihitung setelah diskon.</span>
                </div>
                <div class="field">
                  <label for="s-service">Biaya layanan (%)</label>
                  <input class="input" id="s-service" type="number" min="0" max="100" step="0.5" value="${s.serviceCharge}">
                  <span class="hint">Opsional, mis. 5% untuk dine-in.</span>
                </div>
                <div class="field">
                  <label for="s-lowstock">Batas stok menipis</label>
                  <input class="input" id="s-lowstock" type="number" min="0" step="1" value="${s.lowStockThreshold}">
                </div>
              </div>

              <div class="field">
                <label for="s-footer">Footer struk</label>
                <textarea class="textarea" id="s-footer">${UI.esc(s.receiptFooter)}</textarea>
                <span class="hint">Baris baru akan dipertahankan pada struk.</span>
              </div>

              <div style="display:flex;justify-content:flex-end">
                <button class="btn btn-primary" id="btn-save-settings">Simpan Pengaturan</button>
              </div>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="card">
            <div class="card-head"><div><h2>Data Aplikasi</h2><p>Semua data tersimpan di browser ini</p></div></div>
            <div class="card-body">
              <div class="rank-list">
                <div class="rank-item">
                  <div class="rank-num">📦</div>
                  <div class="rank-main"><div class="rank-name">Produk</div><div class="rank-sub">item terdaftar</div></div>
                  <div class="rank-val">${UI.number(products.length)}</div>
                </div>
                <div class="rank-item">
                  <div class="rank-num">🧾</div>
                  <div class="rank-main"><div class="rank-name">Transaksi</div><div class="rank-sub">tersimpan</div></div>
                  <div class="rank-val">${UI.number(txCount)}</div>
                </div>
                <div class="rank-item">
                  <div class="rank-num">💾</div>
                  <div class="rank-main"><div class="rank-name">Penyimpanan</div><div class="rank-sub">localStorage</div></div>
                  <div class="rank-val">${storageSize()}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="card">
            <div class="card-head"><div><h2>Backup &amp; Restore</h2><p>Amankan data ke file</p></div></div>
            <div class="card-body">
              <div class="stack-btns">
                <button class="btn" id="btn-backup">⬇️ Unduh Backup (JSON)</button>
                <button class="btn" id="btn-restore">⬆️ Restore dari File</button>
                <input type="file" id="file-restore" accept="application/json,.json" hidden>
                <button class="btn" id="btn-reseed">🌱 Muat Ulang Produk Contoh</button>
              </div>
            </div>
          </div>

          <div class="card danger-zone">
            <div class="card-head"><div><h2>Zona Berbahaya</h2><p>Tindakan tidak dapat dibatalkan</p></div></div>
            <div class="card-body">
              <div class="stack-btns">
                <button class="btn btn-danger" id="btn-reset-all">🗑️ Hapus Semua Data</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    bind();
  }

  function storageSize() {
    try {
      const raw = localStorage.getItem('kasirku:state:v1') || '';
      const kb = new Blob([raw]).size / 1024;
      return kb < 1024 ? kb.toFixed(1) + ' KB' : (kb / 1024).toFixed(2) + ' MB';
    } catch (_) {
      return '—';
    }
  }

  function bind() {
    document.getElementById('btn-save-settings').addEventListener('click', () => {
      const tax = Number(document.getElementById('s-tax').value) || 0;
      const service = Number(document.getElementById('s-service').value) || 0;
      Store.updateSettings({
        storeName: document.getElementById('s-store').value.trim() || 'Toko Saya',
        address: document.getElementById('s-address').value.trim(),
        phone: document.getElementById('s-phone').value.trim(),
        cashier: document.getElementById('s-cashier').value.trim() || 'Kasir',
        taxPercent: Math.min(100, Math.max(0, tax)),
        serviceCharge: Math.min(100, Math.max(0, service)),
        lowStockThreshold: Math.max(0, Math.floor(Number(document.getElementById('s-lowstock').value) || 0)),
        receiptFooter: document.getElementById('s-footer').value,
      });
      App.syncChrome();
      UI.toast('Pengaturan disimpan.', 'success');
    });

    document.getElementById('btn-backup').addEventListener('click', () => {
      const stamp = new Date().toISOString().slice(0, 10);
      UI.download(`kasirku-backup-${stamp}.json`, Store.exportJSON(), 'application/json');
      UI.toast('Backup diunduh.', 'success');
    });

    const fileInput = document.getElementById('file-restore');
    document.getElementById('btn-restore').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const ok = await UI.confirm({
            title: 'Restore data?',
            message: 'Seluruh data saat ini akan diganti dengan isi file backup.',
            confirmLabel: 'Restore',
            danger: true,
          });
          if (!ok) { fileInput.value = ''; return; }
          Store.importJSON(String(reader.result));
          App.syncChrome();
          render();
          UI.toast('Data berhasil direstore.', 'success');
        } catch (err) {
          UI.toast('File backup tidak valid.', 'error');
        }
        fileInput.value = '';
      };
      reader.readAsText(file);
    });

    document.getElementById('btn-reseed').addEventListener('click', async () => {
      const ok = await UI.confirm({
        title: 'Muat ulang produk contoh?',
        message: 'Daftar produk akan diganti dengan produk contoh bawaan. Riwayat transaksi tetap aman.',
        confirmLabel: 'Muat ulang',
      });
      if (!ok) return;
      Store.reseedProducts();
      App.syncChrome();
      render();
      UI.toast('Produk contoh dimuat.', 'success');
    });

    document.getElementById('btn-reset-all').addEventListener('click', async () => {
      const ok = await UI.confirm({
        title: 'Hapus semua data?',
        message: 'Semua produk, transaksi, dan pengaturan akan dihapus permanen. Pastikan Anda sudah membuat backup.',
        confirmLabel: 'Hapus permanen',
        danger: true,
      });
      if (!ok) return;
      Store.resetAll();
      App.syncChrome();
      render();
      UI.toast('Semua data dikembalikan ke awal.', 'success');
    });
  }

  return { render };
})();
