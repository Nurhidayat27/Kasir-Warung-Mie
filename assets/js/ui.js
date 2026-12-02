/* =========================================================
   UI — helper format, modal, toast, struk
   ========================================================= */
const UI = (() => {
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');
  const receiptPrint = document.getElementById('receipt-print');

  /* ---------- format ---------- */
  const numberFmt = new Intl.NumberFormat('id-ID');

  function number(n) {
    return numberFmt.format(Math.round(Number(n) || 0));
  }

  function rupiah(n) {
    return 'Rp ' + number(n);
  }

  function compact(n) {
    const v = Number(n) || 0;
    if (v >= 1_000_000) return 'Rp ' + (v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1).replace('.', ',') + ' jt';
    if (v >= 1_000) return 'Rp ' + Math.round(v / 1_000) + ' rb';
    return 'Rp ' + number(v);
  }

  function esc(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function dateTime(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
      ' · ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }

  function timeOnly(iso) {
    return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  }

  function todayLabel() {
    return new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  function icon(name, cls) {
    return `<svg class="ico ${cls || ''}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
  }

  function duration(fromISO, toISO) {
    if (!fromISO) return '—';
    const from = new Date(fromISO).getTime();
    const to = toISO ? new Date(toISO).getTime() : Date.now();
    const mins = Math.max(0, Math.round((to - from) / 60000));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h ? `${h} jam ${m} mnt` : `${m} mnt`;
  }

  /* ---------- toast ---------- */
  let toastTimer = null;
  function toast(message, type) {
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.innerHTML = (type === 'success' ? '✅ ' : type === 'error' ? '⚠️ ' : 'ℹ️ ') + esc(message);
    toastRoot.appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.style.transition = 'opacity .25s, transform .25s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  /* ---------- modal ---------- */
  let escHandler = null;

  function closeModal() {
    modalRoot.hidden = true;
    modalRoot.innerHTML = '';
    if (escHandler) {
      document.removeEventListener('keydown', escHandler);
      escHandler = null;
    }
  }

  function openModal(opts) {
    const options = opts || {};
    closeModal();

    const wrap = document.createElement('div');
    wrap.className = 'modal ' + (options.className || '');
    wrap.innerHTML = `
      <div class="modal-head">
        <div>
          <h3>${esc(options.title || '')}</h3>
          ${options.subtitle ? `<p>${esc(options.subtitle)}</p>` : ''}
        </div>
        <button class="modal-close" data-close aria-label="Tutup">✕</button>
      </div>
      <div class="modal-body">${options.body || ''}</div>
      ${options.footer ? `<div class="modal-foot">${options.footer}</div>` : ''}
    `;
    modalRoot.innerHTML = '';
    modalRoot.appendChild(wrap);
    modalRoot.hidden = false;

    wrap.querySelectorAll('[data-close]').forEach((btn) => {
      btn.addEventListener('click', closeModal);
    });

    modalRoot.onclick = (e) => {
      if (e.target === modalRoot) closeModal();
    };

    escHandler = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      }
    };
    document.addEventListener('keydown', escHandler);

    if (options.onMount) options.onMount(wrap);

    const firstInput = wrap.querySelector('input:not([type=hidden]), select, textarea');
    if (firstInput) setTimeout(() => firstInput.focus(), 40);

    return wrap;
  }

  function confirm(opts) {
    return new Promise((resolve) => {
      const modal = openModal({
        title: opts.title || 'Konfirmasi',
        subtitle: opts.subtitle || '',
        className: 'slim',
        body: `<p style="font-size:13.5px;line-height:1.6;color:var(--ink-2)">${opts.message || ''}</p>`,
        footer: `
          <button class="btn" data-cancel>Batal</button>
          <button class="btn ${opts.danger ? 'btn-danger' : 'btn-primary'}" data-ok>${esc(opts.confirmLabel || 'Ya, lanjutkan')}</button>
        `,
      });
      modal.querySelector('[data-cancel]').addEventListener('click', () => { closeModal(); resolve(false); });
      modal.querySelector('[data-ok]').addEventListener('click', () => { closeModal(); resolve(true); });
    });
  }

  /* ---------- struk ---------- */
  function receiptHTML(tx, opts) {
    const settings = Store.getSettings();
    const options = opts || {};
    const line = '<div class="rc-sep"></div>';
    const items = tx.items.map((it) => `
      <div style="margin-bottom:4px">
        <div class="rc-item-name">${esc(it.name)}</div>
        <div class="rc-row">
          <span>${it.qty} x ${rupiah(it.price)}</span>
          <span>${rupiah(it.subtotal)}</span>
        </div>
      </div>
    `).join('');

    return `
      <div class="receipt">
        <div class="rc-center">
          <div class="rc-store">${esc(settings.storeName)}</div>
          <div class="rc-muted">${esc(settings.address)}</div>
          <div class="rc-muted">Telp. ${esc(settings.phone)}</div>
        </div>
        ${line}
        <div class="rc-row"><span>No. Invoice</span><span>${esc(tx.invoice)}</span></div>
        <div class="rc-row"><span>Tanggal</span><span>${esc(dateTime(tx.date))}</span></div>
        <div class="rc-row"><span>Kasir</span><span>${esc(tx.cashier)}</span></div>
        <div class="rc-row"><span>Pelanggan</span><span>${esc(tx.customer)}</span></div>
        ${line}
        ${items}
        ${line}
        <div class="rc-row"><span>Subtotal</span><span>${rupiah(tx.subtotal)}</span></div>
        ${tx.discount > 0 ? `<div class="rc-row"><span>Diskon${tx.discountType === 'percent' ? ` (${tx.discountValue}%)` : ''}</span><span>-${rupiah(tx.discount)}</span></div>` : ''}
        ${tx.tax > 0 ? `<div class="rc-row"><span>Pajak (${tx.taxPercent}%)</span><span>${rupiah(tx.tax)}</span></div>` : ''}
        ${tx.service > 0 ? `<div class="rc-row"><span>Biaya Layanan (${tx.servicePercent}%)</span><span>${rupiah(tx.service)}</span></div>` : ''}
        <div class="rc-row rc-total"><span>TOTAL</span><span>${rupiah(tx.total)}</span></div>
        ${line}
        <div class="rc-row"><span>${esc(tx.methodLabel || tx.method)}</span><span>${rupiah(tx.method === 'cash' ? tx.cash : tx.total)}</span></div>
        ${tx.method === 'cash' ? `<div class="rc-row"><span>Kembalian</span><span>${rupiah(tx.change)}</span></div>` : ''}
        ${line}
        <div class="rc-center rc-foot">${esc(settings.receiptFooter)}</div>
        ${tx.status === 'void' ? '<div class="rc-center" style="margin-top:8px;font-weight:700">*** TRANSAKSI DIBATALKAN ***</div>' : ''}
        ${options.copy ? '<div class="rc-center rc-muted" style="margin-top:6px">— salinan struk —</div>' : ''}
      </div>
    `;
  }

  function printReceipt(tx) {
    receiptPrint.innerHTML = receiptHTML(tx, { copy: true });
    window.print();
  }

  function download(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return {
    number,
    rupiah,
    compact,
    esc,
    dateTime,
    timeOnly,
    todayLabel,
    icon,
    duration,
    toast,
    openModal,
    closeModal,
    confirm,
    receiptHTML,
    printReceipt,
    download,
  };
})();
