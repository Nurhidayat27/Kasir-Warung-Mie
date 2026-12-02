/* =========================================================
   App — router, chrome, dan pintasan keyboard
   ========================================================= */
const App = (() => {
  const VIEWS = {
    pos: { title: 'Kasir', subtitle: 'Proses penjualan dengan cepat', render: () => Pos.render() },
    products: { title: 'Produk', subtitle: 'Kelola katalog, harga, dan stok barang', render: () => Products.render() },
    transactions: { title: 'Transaksi', subtitle: 'Riwayat, detail, dan cetak ulang struk', render: () => Transactions.render() },
    reports: { title: 'Laporan', subtitle: 'Analisis penjualan dan performa toko', render: () => Reports.render() },
    settings: { title: 'Pengaturan', subtitle: 'Identitas toko, pajak, dan data aplikasi', render: () => Settings.render() },
  };

  let current = 'pos';

  function navigate(view) {
    if (!VIEWS[view]) return;
    current = view;
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === view);
    });
    document.getElementById('page-title').textContent = VIEWS[view].title;
    document.getElementById('page-subtitle').textContent = VIEWS[view].subtitle;
    document.getElementById('view').scrollTop = 0;
    VIEWS[view].render();
    if (location.hash !== '#' + view) {
      history.replaceState(null, '', '#' + view);
    }
  }

  function syncChrome() {
    const settings = Store.getSettings();
    document.getElementById('shift-store').textContent = settings.storeName;
    document.getElementById('shift-date').textContent = UI.todayLabel();
    document.title = `${settings.storeName} — KasirKu`;
    syncShiftToggle();
    syncPageTitle();
  }

  function syncShiftToggle() {
    const btn = document.getElementById('shift-toggle');
    const dot = document.getElementById('shift-dot');
    if (!Store.isOpen()) {
      btn.textContent = 'Buka Toko';
      dot.classList.remove('on');
    } else {
      btn.textContent = 'Tutup Toko';
      dot.classList.add('on');
    }
  }

  function syncPageTitle() {
    const title = document.getElementById('page-title');
    const sub = document.getElementById('page-subtitle');
    const view = location.hash.replace('#', '');
    if (view === 'pos') {
      if (!Store.isOpen()) {
        title.textContent = 'Stok Barang';
        sub.textContent = 'Toko belum dibuka — cek stok dan kesiapan sebelum melayani pelanggan';
      } else {
        title.textContent = 'Kasir';
        sub.textContent = 'Siap menerima penjualan';
      }
    } else if (view === 'products') {
      title.textContent = 'Produk';
      sub.textContent = 'Kelola katalog, harga, dan stok barang';
    } else if (view === 'transactions') {
      title.textContent = 'Transaksi';
      sub.textContent = 'Riwayat, detail, dan cetak ulang struk';
    } else if (view === 'reports') {
      title.textContent = 'Laporan';
      sub.textContent = 'Analisis penjualan dan performa toko';
    } else if (view === 'settings') {
      title.textContent = 'Pengaturan';
      sub.textContent = 'Identitas toko, pajak, dan data aplikasi';
    } else {
      title.textContent = 'Kasir';
      sub.textContent = 'Proses penjualan dengan cepat';
    }
  }

  function startClock() {
    const el = document.getElementById('clock');
    const tick = () => {
      el.textContent = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };
    tick();
    setInterval(tick, 1000);
  }

  function showShortcuts() {
    UI.openModal({
      title: 'Pintasan Keyboard',
      subtitle: 'Bekerja lebih cepat tanpa mouse',
      className: 'slim',
      body: `
        <div class="rank-list">
          ${[
            ['1', 'Buka halaman Kasir'],
            ['2', 'Buka halaman Produk'],
            ['3', 'Buka halaman Transaksi'],
            ['4', 'Buka halaman Laporan'],
            ['5', 'Buka Pengaturan'],
            ['F2', 'Fokus ke kolom pencarian produk'],
            ['Enter', 'Tambah produk pertama dari hasil pencarian'],
            ['Esc', 'Tutup dialog / modal'],
          ].map(([key, desc]) => `
            <div class="rank-item">
              <div class="rank-num" style="width:auto;padding:0 7px">${key}</div>
              <div class="rank-main"><div class="rank-name">${desc}</div></div>
            </div>
          `).join('')}
        </div>
      `,
      footer: '<button class="btn btn-primary" data-close>Mengerti</button>',
    });
  }

  function bindShortcuts() {
    document.addEventListener('keydown', (e) => {
      const modalOpen = !document.getElementById('modal-root').hidden;
      const tag = (e.target.tagName || '').toLowerCase();
      const typing = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (e.key === 'F2') {
        e.preventDefault();
        if (modalOpen) return;
        navigate('pos');
        setTimeout(() => Pos.focusSearch(), 30);
        return;
      }

      if (modalOpen || typing || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        toggleStore();
        return;
      }

      const map = { '1': 'pos', '2': 'products', '3': 'transactions', '4': 'reports', '5': 'settings' };
      if (map[e.key]) {
        e.preventDefault();
        navigate(map[e.key]);
      }
    });
  }

  function init() {
    syncChrome();
    startClock();
    bindShortcuts();

    document.getElementById('nav').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-view]');
      if (btn) navigate(btn.dataset.view);
    });
    document.getElementById('btn-shortcuts').addEventListener('click', showShortcuts);

    window.addEventListener('hashchange', () => {
      const view = location.hash.replace('#', '');
      if (VIEWS[view] && view !== current) navigate(view);
    });

    window.addEventListener('storage', () => {
      if (location.hash.replace('#', '') === 'pos') {
        Pos.render();
      }
    });

    document.getElementById('shift-toggle').addEventListener('click', toggleStore);

    const initial = location.hash.replace('#', '');
    navigate(VIEWS[initial] ? initial : 'pos');
    syncShiftToggle();
  }

  function toggleStore() {
    if (Store.isOpen()) {
      Store.closeStore();
      App.syncChrome();
      Pos.render();
    } else {
      const session = Store.getSession();
      if (session.lastReport) {
        UI.openModal({
          title: 'Buka Toko (Lanjut)',
          body: `
            <div class="rank-list">
              <div class="rank-item">
                <div class="rank-num">${UI.formatTime(session.lastReport)}</div>
                <div class="rank-main">Laporan shift terakhir: <strong>${UI.rupiah(Store.buildShiftReport(session.lastReport).totalGiro)}</strong></div>
              </div>
            </div>
          `,
          footer: '<button class="btn btn-primary" data-action="open">Buka Toko</button>',
        });
      } else {
        UI.openModal({
          title: 'Buka Toko',
          body: 'Toko akan dibuka dan siap menerima penjualan. Lanjutkan?',
          footer: '<button class="btn btn-primary" data-action="open">Buka Toko</button>',
        });
      }
    }
  }

  return { navigate, syncChrome, init, toggleStore };
})();

document.addEventListener('DOMContentLoaded', App.init);
