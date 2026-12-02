# KasirKu — Aplikasi Kasir (POS)

Website kasir lengkap yang berjalan sepenuhnya di browser (tanpa server, tanpa build step, tanpa dependensi). Semua data tersimpan di `localStorage` perangkat.

## Cara menjalankan

Buka `index.html` langsung di browser (Chrome/Edge/Firefox). Tidak perlu install apa pun.

> Opsional: jalankan lewat web server agar data tersimpan lebih konsisten, misalnya `npx serve .` lalu buka alamat yang diberikan.

## Fitur

**Kasir**
- Katalog produk dengan pencarian nama/barcode-SKU dan filter kategori.
- Keranjang: tambah/kurangi qty, hapus item, nama pelanggan, diskon nominal atau persen.
- Total otomatis: subtotal → diskon → pajak → biaya layanan.
- Pembayaran Tunai (hitung kembalian + tombol uang cepat), QRIS, Kartu, Transfer.
- Validasi stok real-time, struk siap cetak (ukuran thermal 78mm), ringkasan pembayaran.

**Produk**
- CRUD produk: nama, SKU, kategori, harga jual, harga modal, stok, ikon.
- Perhitungan margin laba otomatis, indikator stok menipis/habis, nilai persediaan.

**Transaksi**
- Riwayat dengan filter pencarian, metode, status, dan rentang tanggal.
- Detail transaksi, cetak ulang struk, pembatalan (void) yang mengembalikan stok.

**Laporan**
- Omzet & laba kotor hari ini, omzet bulan ini, rata-rata per transaksi.
- Grafik penjualan 7 hari terakhir, distribusi metode pembayaran, produk terlaris, stok menipis.
- Export CSV (kompatibel Excel) dan cetak laporan.

**Pengaturan**
- Identitas toko, alamat, telepon, nama kasir, pajak %, biaya layanan %, batas stok menipis, footer struk.
- Backup/restore JSON, muat ulang produk contoh, reset seluruh data.

## Pintasan keyboard

| Tombol | Fungsi |
| --- | --- |
| `1`–`5` | Pindah halaman |
| `F2` | Fokus pencarian produk |
| `Enter` | Tambah hasil pencarian pertama ke keranjang |
| `Esc` | Tutup dialog |

## Struktur

```
index.html
assets/css/style.css       — seluruh tampilan & gaya cetak
assets/js/store.js         — state, stok, transaksi, laporan, persistensi
assets/js/ui.js            — format rupiah, modal, toast, struk
assets/js/pos.js           — halaman kasir + pembayaran
assets/js/products.js      — manajemen produk
assets/js/transactions.js  — riwayat transaksi
assets/js/reports.js       — laporan & export
assets/js/settings.js      — pengaturan & data
assets/js/app.js           — router, jam, pintasan
```
