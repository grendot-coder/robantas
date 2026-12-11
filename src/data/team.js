export const teamInfo = {
  name: 'Brantas Robotics',
  school: 'Ekstrakurikuler Robotik SMK Brantas Karangkates',
  address: 'Jl. Lolaras No. 14, Karangkates, Kec. Sumberpucung, Kab. Malang, Jawa Timur 65165',
  email: 'smk.brantasmalang@gmail.com'
}

export const squads = [
  {
    id: 'neko',
    code: 'NEKO',
    name: 'Tim Neko',
    role: 'Skuad I : Ekskul Robotik SMK Brantas Karangkates',
    focus: '[CONTOH SPEK] Pengujian sensor, kalibrasi jalur, dan perakitan unit tanding Tim Neko.',
    status: 'AKTIF LATIHAN'
  },
  {
    id: 'leko',
    code: 'LEKO',
    name: 'Tim Leko',
    role: 'Skuad II : Ekskul Robotik SMK Brantas Karangkates',
    focus: '[CONTOH SPEK] Pemrograman kontrol motor, kestabilan rangka, dan strategi tanding Tim Leko.',
    status: 'AKTIF LATIHAN'
  }
]

// Honest placeholder roster entries for Tim Neko and Tim Leko.
// TODO: Replace [NAMA ANGGOTA], roles, class, and avatarVariant with real photos & member names.
export const rosterMembers = [
  {
    id: 'pembina-01',
    num: 'P1',
    squad: 'pembina',
    squadLabel: 'PEMBINA & PENDUKUNG',
    firstName: 'GURU PEMBINA',
    lastName: '[NAMA PEMBINA]',
    role: 'PEMBINA & DONATUR TIM',
    dept: '[MAPEL / KEAHLIAN GURU]',
    unit: 'Pembina Ekskul & Pendukung Pendanaan Tim',
    focus: 'Pembinaan Teknis & Dukungan Dana Tim Neko & Leko',
    avatarVariant: 'mentor'
  },
  {
    id: 'neko-01',
    num: 'N1',
    squad: 'neko',
    squadLabel: 'TIM NEKO',
    firstName: 'ANGGOTA NEKO 01',
    lastName: '[NAMA ANGGOTA]',
    role: 'KETUA / DRIVER',
    dept: '[KELAS & JURUSAN]',
    unit: 'Unit Robot Tim Neko',
    focus: '[PERAN / KEAHLIAN]',
    avatarVariant: 'visor'
  },
  {
    id: 'neko-02',
    num: 'N2',
    squad: 'neko',
    squadLabel: 'TIM NEKO',
    firstName: 'ANGGOTA NEKO 02',
    lastName: '[NAMA ANGGOTA]',
    role: 'MEKANIK',
    dept: '[KELAS & JURUSAN]',
    unit: 'Unit Robot Tim Neko',
    focus: '[PERAN / KEAHLIAN]',
    avatarVariant: 'goggles'
  },
  {
    id: 'neko-03',
    num: 'N3',
    squad: 'neko',
    squadLabel: 'TIM NEKO',
    firstName: 'ANGGOTA NEKO 03',
    lastName: '[NAMA ANGGOTA]',
    role: 'PROGRAMMING',
    dept: '[KELAS & JURUSAN]',
    unit: 'Unit Robot Tim Neko',
    focus: '[PERAN / KEAHLIAN]',
    avatarVariant: 'coder'
  },
  {
    id: 'leko-01',
    num: 'L1',
    squad: 'leko',
    squadLabel: 'TIM LEKO',
    firstName: 'ANGGOTA LEKO 01',
    lastName: '[NAMA ANGGOTA]',
    role: 'KETUA / DRIVER',
    dept: '[KELAS & JURUSAN]',
    unit: 'Unit Robot Tim Leko',
    focus: '[PERAN / KEAHLIAN]',
    avatarVariant: 'visor'
  },
  {
    id: 'leko-02',
    num: 'L2',
    squad: 'leko',
    squadLabel: 'TIM LEKO',
    firstName: 'ANGGOTA LEKO 02',
    lastName: '[NAMA ANGGOTA]',
    role: 'ELEKTRONIKA',
    dept: '[KELAS & JURUSAN]',
    unit: 'Unit Robot Tim Leko',
    focus: '[PERAN / KEAHLIAN]',
    avatarVariant: 'goggles'
  },
  {
    id: 'leko-03',
    num: 'L3',
    squad: 'leko',
    squadLabel: 'TIM LEKO',
    firstName: 'ANGGOTA LEKO 03',
    lastName: '[NAMA ANGGOTA]',
    role: 'PROGRAMMING',
    dept: '[KELAS & JURUSAN]',
    unit: 'Unit Robot Tim Leko',
    focus: '[PERAN / KEAHLIAN]',
    avatarVariant: 'coder'
  }
]

export const rosterTabs = [
  { id: 'semua', label: 'SEMUA TIM' },
  { id: 'pembina', label: 'STAFF' },
  { id: 'neko', label: 'TIM NEKO' },
  { id: 'leko', label: 'TIM LEKO' }
]

export const navLinks = [
  { label: 'Beranda', to: '/' },
  { label: 'News', to: '/news' },
  { label: 'Next Comp', to: '/next-comp', highlight: false },
  { label: 'Team Roster', to: '/roster', hasRosterSubmenu: true },
  { label: 'Achievements', to: '/achievements' }
]

export const rosterMenuOptions = [
  {
    id: 'staff',
    label: 'STAFF',
    subtitle: 'Guru Pembina & Pendukung Tim',
    to: '/roster/staff'
  },
  {
    id: 'member',
    label: 'MEMBER',
    subtitle: 'Anggota Tim Neko & Tim Leko',
    to: '/roster/member'
  }
]
