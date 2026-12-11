export const nextCompTabs = [
  { id: 'semua', label: 'SEMUA JADWAL' },
  { id: 'neko', label: 'TIM NEKO' },
  { id: 'leko', label: 'TIM LEKO' }
]

// TODO: Fill targetDate (ISO string, e.g. '2027-02-15T08:00:00+07:00') and venue once officially announced.
export const nextEvent = {
  title: 'Next Comp : Jadwal Resmi Menyusul',
  status: 'JADWAL MENYUSUL',
  targetDate: null,
  venue: '[LOKASI KOMPETISI MENYUSUL]',
  division: 'Tim Neko & Tim Leko (SMK Brantas Karangkates)',
  note: 'Detail nama ajang, tanggal tanding, dan peraturan resmi akan diperbarui di halaman ini setelah diumumkan oleh panitia lomba.'
}

// TODO: Replace [CONTOH] rows with confirmed competition schedule and pit-lane checklist.
export const scheduleItems = [
  {
    id: 'comp-1',
    squad: 'neko',
    date: 'CONTOH',
    tag: 'TIM NEKO',
    title: 'Uji Lintasan & Kalibrasi Sensor Tim Neko',
    meta: 'Fokus: meningkatkan perolehan poin dari baseline 30/210 pada sesi latihan bengkel.'
  },
  {
    id: 'comp-2',
    squad: 'leko',
    date: 'CONTOH',
    tag: 'TIM LEKO',
    title: 'Inspeksi Rangka, Baterai & Kontrol Motor Tim Leko',
    meta: 'Fokus: keandalan mekanik dan kesiapan suku cadang sebelum hari tanding.'
  },
  {
    id: 'comp-3',
    squad: 'semua',
    date: 'MENYUSUL',
    tag: 'TIM NEKO & LEKO',
    title: 'Simulasi Pertandingan Gabungan & Evaluasi Aturan Next Comp',
    meta: 'Sesi uji coba bersama di ruang praktik SMK Brantas Karangkates.'
  }
]
