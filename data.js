/* =========================================================
   KarsaGrafis - Data Master Workshop & Konfigurasi (Object)
   ========================================================= */

const WORKSHOPS_DATA = [
  {
    id: 'WS-01',
    title: 'Fundamental Tipografi & Layout Editorial',
    category: 'Branding',
    level: 'Pemula',
    date: '2026-12-19',
    dateLabel: 'Sabtu, 19 Desember 2026',
    time: '09:00 - 12:30 WIB',
    location: 'Studio KarsaGrafis, Jakarta Selatan',
    mentor: 'Nadia Kusuma (Senior Brand Designer)',
    price: 175000,
    quota: 25,
    booked: 18,
    featured: true,
    description: 'Pelajari aturan hierarki visual, pemilihan pasangan font, dan grid editorial untuk poster serta majalah modern.',
    syllabus: [
      'Anatomi huruf & klasifikasi typeface',
      'Grid system 12 kolom untuk layout cetak & digital',
      'Praktik merancang poster promosi bisnis'
    ]
  },
  {
    id: 'WS-02',
    title: 'Identitas Visual & Logo untuk UMKM',
    category: 'Branding',
    level: 'Menengah',
    date: '2026-12-20',
    dateLabel: 'Minggu, 20 Desember 2026',
    time: '13:00 - 17:00 WIB',
    location: 'Online (Zoom Interaktif)',
    mentor: 'Rama Pradipta (Creative Director)',
    price: 225000,
    quota: 30,
    booked: 22,
    featured: true,
    description: 'Membangun sistem identitas merek yang konsisten mulai dari riset brief klien hingga penyusunan brand guideline.',
    syllabus: [
      'Bedah brief klien & positioning visual',
      'Sketsa konsep logo & vektorisasi di Illustrator',
      'Menyusun mini brand guideline siap serah terima'
    ]
  },
  {
    id: 'WS-03',
    title: 'UI Design & Prototyping Cepat di Figma',
    category: 'UI/UX',
    level: 'Menengah',
    date: '2026-12-26',
    dateLabel: 'Sabtu, 26 Desember 2026',
    time: '09:30 - 14:30 WIB',
    location: 'Co-Working Space Bandung',
    mentor: 'Sinta Maharani (Lead Product Designer)',
    price: 275000,
    quota: 20,
    booked: 19,
    featured: true,
    description: 'Merancang antarmuka aplikasi bisnis yang rapi dengan Auto Layout, Design System, dan prototipe interaktif.',
    syllabus: [
      'Component variants & Auto Layout Figma',
      'Color tokens & aksesibilitas kontras',
      'Interactive prototype & handoff ke developer'
    ]
  },
  {
    id: 'WS-04',
    title: 'Ilustrasi Vektor untuk Konten Media Sosial',
    category: 'Ilustrasi',
    level: 'Pemula',
    date: '2026-12-27',
    dateLabel: 'Minggu, 27 Desember 2026',
    time: '10:00 - 13:30 WIB',
    location: 'Online (Zoom Interaktif)',
    mentor: 'Dimas Aditya (Commercial Illustrator)',
    price: 150000,
    quota: 35,
    booked: 14,
    featured: false,
    description: 'Teknik membuat karakter dan ikon flat/semi-3D yang menarik perhatian untuk kebutuhan kampanye pemasaran digital.',
    syllabus: [
      'Dasar pen tool & shape builder',
      'Palet warna harmonis & shading sederhana',
      'Ekspor aset siap pakai untuk Instagram & web'
    ]
  },
  {
    id: 'WS-05',
    title: 'Desain Kemasan Produk Siap Cetak',
    category: 'Packaging',
    level: 'Lanjutan',
    date: '2027-01-09',
    dateLabel: 'Sabtu, 9 Januari 2027',
    time: '09:00 - 15:00 WIB',
    location: 'Studio KarsaGrafis, Jakarta Selatan',
    mentor: 'Bagas Prakoso (Packaging Specialist)',
    price: 320000,
    quota: 15,
    booked: 15,
    featured: false,
    description: 'Menyusun dieline kemasan, profil warna CMYK, bleed, dan mockup 3D profesional sebelum masuk percetakan.',
    syllabus: [
      'Membuat pola dieline kotak & pouch',
      'Persiapan file pracetak (CMYK, bleed, overprint)',
      'Rendering mockup kemasan untuk presentasi klien'
    ]
  }
];

const TICKET_TIERS = {
  reguler: { label: 'Reguler', multiplier: 1, benefit: 'Akses kelas + e-sertifikat + materi PDF' },
  vip: { label: 'VIP', multiplier: 1.4, benefit: 'Semua fasilitas Reguler + rekaman video + sesi review portofolio' },
  pelajar: { label: 'Pelajar/Mahasiswa', multiplier: 0.8, benefit: 'Diskon 20% khusus pelajar/mahasiswa (tunjukkan kartu saat hadir)' }
};

const PROMO_CODES = {
  DESAIN10: 0.10,
  EARLYBIRD: 0.15
};

const STORAGE_KEYS = {
  BOOKINGS: 'karsagrafis_bookings_v1',
  WORKSHOPS: 'karsagrafis_workshops_v1'
};
