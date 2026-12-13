# KarsaGrafis — Aplikasi Manajemen Event & Tiket Workshop Desain Grafis

Aplikasi web front-end interaktif untuk mengelola informasi kegiatan workshop desain grafis, jadwal kelas, pendaftaran peserta, pemesanan tiket, dan manajemen e-tiket berbasis browser.

## Cara Menjalankan
1. Ekstrak seluruh isi file ZIP ke dalam satu folder.
2. Buka file `index.html` langsung di browser (Chrome, Edge, Firefox, atau Safari).
3. Tidak memerlukan database atau server backend (data disimpan di `localStorage` browser).

## Struktur Folder
- `index.html` — Halaman Beranda, informasi kegiatan, daftar workshop unggulan, dan FAQ (jQuery).
- `jadwal.html` — Halaman Jadwal Workshop dengan filter kategori/tingkat, pencarian real-time, dan modal silabus (jQuery).
- `pendaftaran.html` — Halaman Pendaftaran Peserta & Pemesanan Tiket dengan validasi form, kalkulasi harga otomatis, kode promo (`DESAIN10`, `EARLYBIRD`), dan penyimpanan ke `localStorage`.
- `tiket.html` — Halaman Tiket Saya untuk melihat daftar e-tiket, cetak tiket, dan pembatalan tiket.
- `css/style.css` — Stylesheet CSS3 responsif (Flexbox, Grid, Media Queries, dan Print CSS).
- `js/data.js` — Data master workshop, kategori tiket, dan kode promo.
- `js/app.js` — Logika JavaScript (Function, Selection, Looping, Object, DOM, EventListener, LocalStorage) dan jQuery.
