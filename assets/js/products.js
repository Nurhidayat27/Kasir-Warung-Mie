/* =========================================================
   Products — view manajemen produk & stok
   ========================================================= */
const Products = (() => {
  let search = '';
  let cat = 'Semua';
  let onlyLow = false;

  function render() {
    document.getElementById('view').innerHTML = `
      <div class="toolbar">
        <div class="search-wrap">
          <span class="search-icon"><svg class="ico" viewBox="0 0 24 24"><path d="M21 21l-5.197-5.197m0 0A8.004 8.004 0 0 0 16.793 11a8.004 8.004 0 0 1-2.647 5.658L21 21Z"/><path d="M16.793 11l-5.197 5.197m0 0L9 16.793"/></svg></span>
          <input class="input" id="prod-search" placeholder="Cari nama produk atau SKU…" value="${UI.esc(search)}">
        </div>
        <select class="select" id="prod-cat" style="width:auto">
          ${['Semua', ...Store.CATEGORIES].map((c) => `<option value="${c}" ${c === cat ? 'selected' : ''}>${c === 'Semua' ? 'Semua kategori' : c}</option>`).join('')}
        </select>
        <label class="btn btn-ghost" style="gap:6px;cursor:pointer">
          <input type="checkbox" id="prod-low" ${onlyLow ? 'checked' : ''}> Stok menipis
        </label>
        <button class="btn btn-primary" id="btn-add-product">+ Tambah Produk</button>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h2>Daftar Produk</h2>
            <p id="prod-count">—</p>
          </div>
          <div class="hint">Nilai stok: <strong id="prod-value">—</strong></div>
        </div>
        <div class="table-wrap">
          <table class="data">
            <thead>
              <tr>
                <th>Produk</th>
                <th>SKU</th>
                <th>Kategori</th>
                <th class="num">Harga Jual</th>
                <th class="num">Modal</th>
                <th class="num">Stok</th>
                <th class="num">Margin</th>
                <th style="text-align:right">Aksi</th>
              </tr>
            </thead>
            <tbody id="prod-body"></tbody>
          </table>
        </div>
      </div>
    `;

    bind();
    renderRows();
  }

  function bind() {
    document.getElementById('prod-search').addEventListener('input', (e) => {
      search = e.target.value;
      renderRows();
    });
    document.getElementById('prod-cat').addEventListener('change', (e) => {
      cat = e.target.value;
      renderRows();
    });
    document.getElementById('prod-low').addEventListener('change', (e) => {
      onlyLow = e.target.checked;
      renderRows();
    });
    document.getElementById('btn-add-product').addEventListener('click', () => openForm(null));
  }

  function filtered() {
    const q = search.trim().toLowerCase();
    const threshold = Number(Store.getSettings().lowStockThreshold) || 5;
    return Store.getProducts().filter((p) => {
      if (cat !== 'Semua' && p.category !== cat) return false;
      if (onlyLow && p.stock > threshold) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q);
    });
  }

  function photoThumb(src, cls = '') {
    if (!src) return '';
    return `<img class="cart-thumb ${cls}" src="${UI.esc(src)}" alt="" loading="lazy">`;
  }

  function fallbackFor(product) {
    return Store.fallbackImage(product);
  }

  function renderRows() {
    const body = document.getElementById('prod-body');
    if (!body) return;
    const list = filtered();
    const products = Store.getProducts();

    document.getElementById('prod-count').textContent =
      `${list.length} dari ${products.length} produk`;
    document.getElementById('prod-value').textContent =
      UI.rupiah(products.reduce((s, p) => s + p.stock * p.cost, 0));

    if (!list.length) {
      body.innerHTML = `<tr><td colspan="8"><div class="empty"><svg class="ico" viewBox="0 0 24 24"><path d="M2.25 15.75l5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909"/></svg><strong>Tidak ada produk</strong>Ubah filter atau tambahkan produk baru.</div></td></tr>`;
      return;
    }

    body.innerHTML = list.map((p) => {
      const margin = p.price > 0 ? Math.round(((p.price - p.cost) / p.price) * 100) : 0;
      const stockPill = p.stock <= 0
        ? '<span class="pill danger">Habis</span>'
        : p.stock <= (Number(Store.getSettings().lowStockThreshold) || 5)
          ? `<span class="pill warn">${p.stock} · menipis</span>`
          : `<span class="pill ok">${p.stock}</span>`;
      const thumb = photoThumb(p.image) || photoThumb(fallbackFor(p));
      return `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:9px">
              ${thumb}
              <div>
                <div class="cell-strong">${UI.esc(p.name)}</div>
                ${p.active ? '' : '<div class="cell-sub">nonaktif</div>'}
              </div>
            </div>
          </td>
          <td class="mono">${UI.esc(p.sku || '—')}</td>
          <td><span class="pill neutral">${UI.esc(p.category)}</span></td>
          <td class="num cell-strong">${UI.rupiah(p.price)}</td>
          <td class="num">${UI.rupiah(p.cost)}</td>
          <td class="num">${stockPill}</td>
          <td class="num ${margin < 0 ? '' : 'cell-strong'}" style="${margin < 0 ? 'color:var(--danger)' : ''}">${margin}%</td>
          <td>
            <div class="actions">
              <button class="btn btn-sm" data-edit="${p.id}">Edit</button>
              <button class="btn btn-sm btn-ghost" data-del="${p.id}" title="Hapus"><svg class="ico" viewBox="0 0 24 24"><path d="M14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/></svg></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    body.querySelectorAll('[data-edit]').forEach((b) => {
      b.addEventListener('click', () => openForm(b.dataset.edit));
    });
    body.querySelectorAll('[data-del]').forEach((b) => {
      b.addEventListener('click', () => removeProduct(b.dataset.del));
    });
  }

  async function removeProduct(id) {
    const p = Store.findProduct(id);
    if (!p) return;
    const ok = await UI.confirm({
      title: 'Hapus produk?',
      message: `<strong>${UI.esc(p.name)}</strong> akan dihapus dari daftar produk. Riwayat transaksi lama tidak terpengaruh.`,
      confirmLabel: 'Hapus',
      danger: true,
    });
    if (!ok) return;
    Store.deleteProduct(id);
    renderRows();
    UI.toast('Produk dihapus.', 'success');
  }

  function openForm(id) {
    const product = id ? Store.findProduct(id) : null;
    const data = product || {
      name: '', sku: '', category: 'Makanan', price: '', cost: '', stock: '', image: '', active: true,
    };

    const currentImage = data.image || Store.fallbackImage(data) || '';
    const photoGrid = Store.PHOTOS.map((src) => `
      <div class="option ${src === currentImage ? 'active' : ''}" data-photo="${UI.esc(src)}" title="${UI.esc(Store.photoLabel ? Store.photoLabel(src) : src)}">
        <img src="${UI.esc(src)}" alt="" loading="lazy">
      </div>
    `).join('');

    const photoFieldHTML = `
      <div class="field span-2">
        <label>Foto produk *</label>
        <div class="photo-stage">
          <img id="f-photo-preview" src="${UI.esc(currentImage)}" alt="">
          <div style="display:flex;flex-direction:column;gap:6px;min-width:0">
            <input class="photo-input" id="f-photo-upload" type="file" accept="image/*">
            <div class="picker-grid" id="f-photo-grid">${photoGrid}</div>
          </div>
        </div>
        <div class="hint" id="f-photo-hint">Pilih foto dari katalog atau upload foto produk. Foto wajib diisi saat tambah produk baru.</div>
      </div>
    `;

    const modal = UI.openModal({
      title: product ? 'Edit Produk' : 'Tambah Produk',
      subtitle: product ? 'Perbarui detail produk' : 'Lengkapi informasi produk baru',
      body: `
        <div class="form-grid">
          <div class="field span-2">
            <label for="f-name">Nama produk *</label>
            <input class="input" id="f-name" value="${UI.esc(data.name)}" placeholder="Contoh: Nasi Goreng Spesial">
          </div>
          <div class="field">
            <label for="f-sku">SKU / Barcode</label>
            <input class="input" id="f-sku" value="${UI.esc(data.sku)}" placeholder="FOD-001">
          </div>
          <div class="field">
            <label for="f-cat">Kategori</label>
            <select class="select" id="f-cat">
              ${Store.CATEGORIES.map((c) => `<option value="${c}" ${c === data.category ? 'selected' : ''}>${c}</option>`).join('')}
            </select>
          </div>
          <div class="field">
            <label for="f-price">Harga jual (Rp) *</label>
            <input class="input" id="f-price" type="number" min="0" value="${data.price}">
          </div>
          <div class="field">
            <label for="f-cost">Harga modal (Rp)</label>
            <input class="input" id="f-cost" type="number" min="0" value="${data.cost}">
          </div>
          <div class="field">
            <label for="f-stock">Stok</label>
            <input class="input" id="f-stock" type="number" min="0" value="${data.stock}">
          </div>
          ${photoFieldHTML}
          <div class="span-2">
            <div class="hint">Margin laba: <strong id="f-margin">—</strong></div>
          </div>
        </div>
      `,
      footer: `
        <button class="btn" data-close>Batal</button>
        <button class="btn btn-primary" id="btn-save-product">${product ? 'Simpan Perubahan' : 'Tambah Produk'}</button>
      `,
    });

    const priceEl = modal.querySelector('#f-price');
    const costEl = modal.querySelector('#f-cost');
    const marginEl = modal.querySelector('#f-margin');

    function updateMargin() {
      const price = Number(priceEl.value) || 0;
      const cost = Number(costEl.value) || 0;
      if (!price) { marginEl.textContent = '—'; return; }
      marginEl.textContent = `${Math.round(((price - cost) / price) * 100)}%  (${UI.rupiah(price - cost)} per item)`;
    }
    priceEl.addEventListener('input', updateMargin);
    costEl.addEventListener('input', updateMargin);
    updateMargin();

    const preview = modal.querySelector('#f-photo-preview');
    const uploadInput = modal.querySelector('#f-photo-upload');
    const gridOptions = modal.querySelectorAll('#f-photo-grid .option');
    const hint = modal.querySelector('#f-photo-hint');

    function setPhoto(src) {
      preview.src = src || '';
      gridOptions.forEach((opt) => {
        opt.classList.toggle('active', opt.dataset.photo === src);
      });
      const isDefault = Store.PHOTOS.some((s) => s === src);
      hint.textContent = isDefault
        ? 'Foto dipilih dari katalog.'
        : (src.startsWith('data:image') ? 'Foto diupload dari perangkat Anda.' : 'Foto produk.');
    }

    if (currentImage) {
      setPhoto(currentImage);
    } else {
      setPhoto('');
    }

    gridOptions.forEach((opt) => {
      opt.addEventListener('click', () => setPhoto(opt.dataset.photo));
    });

    uploadInput.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const resized = await resizeToDataURL(file, 560, 0.82);
        setPhoto(resized);
      } catch (err) {
        console.error('Gagal memproses foto upload:', err);
        UI.toast('Gagal memproses foto. Coba lagi.', 'error');
      }
    });

    modal.querySelector('#btn-save-product').addEventListener('click', () => {
      const payload = {
        name: modal.querySelector('#f-name').value.trim(),
        sku: modal.querySelector('#f-sku').value.trim(),
        category: modal.querySelector('#f-cat').value,
        price: priceEl.value,
        cost: costEl.value,
        stock: modal.querySelector('#f-stock').value,
        image: preview.src || '',
      };
      if (!payload.name) { UI.toast('Nama produk wajib diisi.', 'error'); return; }
      if (!(Number(payload.price) > 0)) { UI.toast('Harga jual harus lebih dari 0.', 'error'); return; }
      if (!product && !payload.image) {
        UI.toast('Foto produk wajib dipilih atau diupload.', 'error');
        return;
      }

      if (product) {
        Store.updateProduct(product.id, payload);
        UI.toast('Produk diperbarui.', 'success');
      } else {
        Store.addProduct(payload);
        UI.toast('Produk baru ditambahkan.', 'success');
      }
      UI.closeModal();
      renderRows();
    });
  }

  function resizeToDataURL(file, maxSize, quality) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.naturalWidth;
        let h = img.naturalHeight;
        if (w > maxSize || h > maxSize) {
          const ratio = Math.min(maxSize / w, maxSize / h, 1);
          w = Math.round(w * ratio);
          h = Math.round(h * ratio);
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const dataURL = canvas.toDataURL('image/jpeg', quality);
        resolve(dataURL);
      };
      img.onerror = () => reject(new Error('Gagal memuat gambar'));
      img.src = URL.createObjectURL(file);
    });
  }

  return { render };
})();
