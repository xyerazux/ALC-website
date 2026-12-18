import type {
  ContactInfo,
  EducationUnit,
  GalleryItem,
  SiteProfile,
} from '../types/content';

export interface NavItem {
  label: string;
  to: string;
}

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: 'Beranda', to: '/' },
  { label: 'Tentang ALC', to: '/tentang' },
  { label: 'Unit Pendidikan', to: '/unit-pendidikan' },
  { label: 'Pengajar', to: '/pengajar' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'Artikel', to: '/artikel' },
  { label: 'Kontak', to: '/kontak' },
];

/**
 * Data fallback resmi yang bersumber langsung dari docs/ALC_CONTENT.md.
 * Tidak memuat klaim, jadwal, biaya, atau profil fiktif.
 */
export const DEFAULT_SITE_PROFILE: SiteProfile = {
  id: 'default-profile',
  institutionName: 'Al-Muhzam Learning Center',
  abbreviation: 'ALC',
  field: 'Pendidikan dan Dakwah Islam',
  foundedYear: '2015',
  heroTitle: 'Mendidik dengan Nilai Islam, Menebar Manfaat bagi Masyarakat',
  heroSubtitle:
    'Al-Muhzam Learning Center (ALC) adalah lembaga pendidikan nonformal dan dakwah Islam di Cileungsi, Bogor yang menaungi PAUD Al-Muhzam – Islamic Bilingual School serta Rumah Qur\'an Al-Muhzam dalam satu lingkungan belajar yang hangat dan kondusif.',
  shortIntro:
    'Berawal dari kegiatan Rumah Qur\'an Al-Muhzam pada tahun 2015, Al-Muhzam Learning Center (ALC) hadir sebagai pusat pembelajaran Al-Qur\'an, pendidikan anak usia dini berbasis nilai Islam, serta wadah kegiatan keagamaan dan majelis taklim bagi masyarakat.',
  fullProfile: [
    'Al-Muhzam Learning Center (ALC) merupakan lembaga pendidikan nonformal yang bergerak di bidang pendidikan dan dakwah Islam. Lembaga ini didirikan dengan semangat untuk memberikan kontribusi positif kepada masyarakat melalui pendidikan, pengajaran Al-Qur\'an, serta berbagai kegiatan keagamaan.',
    'ALC menaungi dua unit pendidikan dalam satu bangunan dan lokasi yang sama, yaitu PAUD Al-Muhzam – Islamic Bilingual School dan Rumah Qur\'an Al-Muhzam.',
    'PAUD Al-Muhzam berfokus pada pendidikan anak usia dini dengan pendekatan Islami dan pengenalan bahasa Inggris. Sementara itu, Rumah Qur\'an Al-Muhzam berfokus pada pembelajaran Al-Qur\'an bagi anak-anak, ibu-ibu, maupun bapak-bapak, serta kegiatan keagamaan untuk masyarakat.',
    'Selain kegiatan pendidikan tersebut, ALC juga menjadi wadah penyelenggaraan majelis taklim dan kegiatan dakwah yang terbuka bagi masyarakat umum.',
  ],
  historySummary: [
    'Al-Muhzam Learning Center memiliki perjalanan yang berawal dari kegiatan Rumah Qur\'an Al-Muhzam yang berdiri sejak tahun 2015.',
    'Sejak awal berdirinya, lembaga ini bergerak di bidang pendidikan dan dakwah Islam dengan tujuan memberikan kesempatan kepada masyarakat untuk mempelajari Al-Qur\'an — tidak hanya bagi anak-anak, tetapi juga ibu-ibu dan bapak-bapak.',
    'Seiring perkembangannya, kegiatan lembaga turut mencakup penyelenggaraan majelis taklim dan berbagai aktivitas keagamaan yang terbuka bagi masyarakat umum, serta menghadirkan PAUD Al-Muhzam – Islamic Bilingual School di bawah naungan ALC.',
    // TODO: Konfirmasi sejarah lengkap dan perjalanan perkembangan lembaga bersama pengelola ALC
    'Saat ini, PAUD Al-Muhzam dan Rumah Qur\'an Al-Muhzam terus berjalan beriringan dalam satu lokasi sebagai ikhtiar bersama menghadirkan pendidikan dan pembinaan masyarakat yang berlandaskan nilai-nilai Islam.',
  ],
  vision:
    'Menjadikan ALC sebagai Rumah Qur\'an dan pusat pembelajaran Al-Qur\'an terpercaya bagi anak-anak, ibu-ibu, dan bapak-bapak, serta menjadi pusat kegiatan keagamaan bagi seluruh lapisan masyarakat.',
  missions: [
    'Menyelenggarakan pengajaran Al-Qur\'an yang berkualitas bagi semua usia.',
    'Menerapkan metode pembelajaran yang interaktif dan menyenangkan.',
    'Membangun lingkungan belajar yang nyaman dan suportif.',
    'Mengadakan kegiatan dakwah dan keagamaan untuk memperkuat nilai-nilai Islam.',
    'Bekerja sama dengan tokoh agama dan masyarakat untuk memperluas jangkauan dakwah.',
  ],
  valuesAndStrengths: [
    'Pendidikan yang berlandaskan nilai-nilai Islam.',
    'Pembelajaran yang disesuaikan dengan usia dan kebutuhan peserta didik.',
    'Lingkungan belajar yang nyaman, inklusif, dan kondusif.',
    'Pengajaran Al-Qur\'an menggunakan metode UMMI sebagaimana tercantum dalam dokumentasi lembaga.',
    'Pengenalan dan pembiasaan bahasa Inggris pada PAUD Al-Muhzam.',
    'Penanaman nilai akhlak dan adab dalam keseharian.',
    'Kegiatan pendidikan dan dakwah terbuka untuk berbagai kalangan masyarakat.',
  ],
  locationRelationshipNote:
    'PAUD Al-Muhzam dan Rumah Qur\'an Al-Muhzam merupakan dua unit pendidikan di bawah Al-Muhzam Learning Center yang beroperasi di dalam satu bangunan dan alamat yang sama di Perumahan Permata Puri Harmoni 1, Cileungsi, Bogor.',
};

export const DEFAULT_EDUCATION_UNITS: EducationUnit[] = [
  {
    id: 'unit-paud',
    slug: 'paud-al-muhzam',
    name: 'PAUD Al-Muhzam',
    subtitle: 'Islamic Bilingual School',
    badgeText: 'Unit Pendidikan Anak Usia Dini',
    ageOrAudience: 'Usia 2–6 Tahun',
    shortDescription:
      'Pendidikan anak usia dini yang memadukan penanaman akhlak dan adab Islami, pengenalan bahasa Inggris sehari-hari, serta pembelajaran Al-Qur\'an dengan kegiatan bermain sambil belajar.',
    fullDescription: [
      'PAUD Al-Muhzam – Islamic Bilingual School merupakan unit pendidikan anak usia dini di bawah naungan Al-Muhzam Learning Center (ALC).',
      'Berdasarkan spanduk resmi lembaga, PAUD Al-Muhzam ditujukan bagi anak usia 2–6 tahun dengan pendekatan yang memadukan nilai-nilai Islam, pembiasaan bahasa Inggris yang komunikatif, dan pembelajaran Al-Qur\'an.',
      'Suasana belajar dirancang agar anak merasa aman, gembira, dan termotivasi melalui kegiatan kreatif, aktif, dan penuh makna.',
    ],
    highlights: [
      {
        title: 'Guru S1 Pendidikan Bahasa Inggris',
        description:
          'Guru dengan latar belakang pendidikan S1 Pendidikan Bahasa Inggris serta kompeten di bidangnya.',
      },
      {
        title: 'Guru Qur\'an Tersertifikasi Metode UMMI',
        description:
          'Pembelajaran Al-Qur\'an yang teruji, terstruktur, dan menyentuh hati dengan metode UMMI.',
      },
      {
        title: 'Pembiasaan Bahasa Inggris',
        description:
          'Belajar bahasa Inggris setiap hari melalui aktivitas yang seru dan komunikatif.',
      },
      {
        title: 'Belajar Akhlak dan Adab',
        description:
          'Menanamkan nilai-nilai Islam dalam pembiasaan sikap dan perilaku sehari-hari.',
      },
      {
        title: 'Kegiatan Belajar Menyenangkan',
        description:
          'Bermain sambil belajar melalui kegiatan kreatif, aktif, dan penuh makna.',
      },
    ],
    activities: [
      'Pembiasaan adab dan akhlak Islami dalam kegiatan harian.',
      'Pengenalan dan pembiasaan bahasa Inggris secara komunikatif.',
      'Pengenalan huruf hijaiyah dan pembelajaran Al-Qur\'an.',
      'Aktivitas motorik, seni, dan belajar kreatif sesuai usia 2–6 tahun.',
    ],
    methodologyNote:
      'Untuk informasi terbaru mengenai kegiatan PAUD Al-Muhzam, masyarakat dapat menghubungi pengelola ALC secara langsung melalui WhatsApp resmi.',
    primaryColor: 'brick',
    featuredImageUrl: '/galeri/bangunan/fasilitas/ruangkelas.jpeg',
    featuredImageAlt:
      'Ruang kelas PAUD Al-Muhzam dengan meja belajar warna-warni, poster edukatif, dan papan huruf hijaiyah',
    sortOrder: 1,
  },
  {
    id: 'unit-rumah-quran',
    slug: 'rumah-quran-al-muhzam',
    name: 'Rumah Qur\'an Al-Muhzam',
    subtitle: 'Pembelajaran Al-Qur\'an & Dakwah Masyarakat',
    badgeText: 'Berdiri Sejak 2015',
    ageOrAudience: 'Anak-anak, Ibu-ibu, Bapak-bapak & Masyarakat Umum',
    shortDescription:
      'Cikal bakal Al-Muhzam Learning Center sejak 2015 yang berfokus pada pembelajaran membaca dan menghafal Al-Qur\'an lintas usia serta penyelenggaraan majelis taklim.',
    fullDescription: [
      'Rumah Qur\'an Al-Muhzam merupakan unit pendidikan Al-Qur\'an di bawah Al-Muhzam Learning Center yang berdiri sejak tahun 2015 dan menjadi fondasi lahirnya ALC.',
      'Kegiatan Rumah Qur\'an berfokus pada pembelajaran membaca dan menghafal Al-Qur\'an bagi anak-anak, ibu-ibu, dan bapak-bapak, serta penyelenggaraan majelis taklim dan kegiatan keagamaan bagi masyarakat.',
      'Dalam dokumentasi lembaga, pengajaran Al-Qur\'an tercatat menggunakan metode UMMI yang terstruktur dan ramah bagi berbagai kalangan usia.',
    ],
    highlights: [
      {
        title: 'Berdiri Sejak Tahun 2015',
        description:
          'Menjadi langkah awal berdirinya Al-Muhzam Learning Center dalam melayani pendidikan Al-Qur\'an di lingkungan masyarakat.',
      },
      {
        title: 'Pembelajaran Al-Qur\'an Lintas Usia',
        description:
          'Terbuka untuk anak-anak, ibu-ibu, hingga bapak-bapak dengan pendekatan sesuai usia dan kebutuhan.',
      },
      {
        title: 'Metode UMMI',
        description:
          'Pembelajaran membaca dan menghafal Al-Qur\'an dengan pendekatan metode UMMI sebagaimana tercatat pada dokumentasi lembaga.',
      },
      {
        title: 'Majelis Taklim & Kegiatan Keagamaan',
        description:
          'Menjadi wadah kajian keagamaan, pembinaan rohani, dan dakwah yang terbuka bagi masyarakat umum.',
      },
    ],
    activities: [
      'Pembelajaran membaca dan menghafal Al-Qur\'an untuk anak-anak.',
      'Pembelajaran Al-Qur\'an untuk ibu-ibu dan bapak-bapak.',
      'Majelis taklim dan kajian keagamaan bagi masyarakat umum.',
      'Kegiatan dakwah dan pembinaan masyarakat sekitar.',
    ],
    // TODO: Konfirmasi kegiatan aktif dan penerapan metode terkini kepada pengelola ALC
    methodologyNote:
      'Informasi kegiatan terkini Rumah Qur\'an Al-Muhzam dan majelis taklim dapat ditanyakan langsung kepada pengelola melalui WhatsApp.',
    primaryColor: 'teal',
    featuredImageUrl: '/galeri/bangunan/fasilitas/ruangutama.jpeg',
    featuredImageAlt:
      'Ruang utama aula Rumah Qur\'an Al-Muhzam dengan karpet hijau, papan tulis, meja belajar, dan spanduk ALC',
    sortOrder: 2,
  },
];

/**
 * Inventaris aset dokumentasi resmi ALC yang telah diperiksa isi visualnya.
 * Seluruh file asli di public/ tetap dipertahankan tanpa penghapusan.
 */
export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-tampak-depan',
    title: 'Tampak Depan Gedung Al-Muhzam Learning Center',
    caption:
      'Fasad depan bangunan Al-Muhzam Learning Center (ALC) di Perumahan Permata Puri Harmoni 1, Blok B10 No. 1, Cileungsi, Bogor.',
    category: 'Bangunan',
    imageUrl: '/galeri/bangunan/tampakdepan.jpeg',
    width: 1186,
    height: 1599,
    isFeaturedHome: true,
    isPublished: true,
    sortOrder: 1,
  },
  {
    id: 'gal-ruang-utama',
    title: 'Ruang Utama / Aula Pembelajaran & Majelis Taklim',
    caption:
      'Ruang utama serbaguna yang digunakan untuk pembelajaran Al-Qur\'an, majelis taklim, serta kegiatan keagamaan bersama masyarakat.',
    category: 'Fasilitas',
    imageUrl: '/galeri/bangunan/fasilitas/ruangutama.jpeg',
    width: 1200,
    height: 1600,
    isFeaturedHome: true,
    isPublished: true,
    sortOrder: 2,
  },
  {
    id: 'gal-ruang-kelas-paud',
    title: 'Ruang Kelas PAUD Al-Muhzam',
    caption:
      'Ruang belajar anak usia dini yang dilengkapi meja dan kursi belajar, poster edukasi tematik, papan tulis, serta papan huruf hijaiyah.',
    category: 'Fasilitas',
    imageUrl: '/galeri/bangunan/fasilitas/ruangkelas.jpeg',
    width: 1200,
    height: 1600,
    isFeaturedHome: true,
    isPublished: true,
    sortOrder: 3,
  },
  {
    id: 'gal-teras-depan',
    title: 'Teras dan Area Depan Kelas',
    caption:
      'Area beranda berkeramik yang bersih dan teduh sebagai akses menuju ruang kelas PAUD maupun ruang utama ALC.',
    category: 'Bangunan',
    imageUrl: '/galeri/bangunan/ruangkelas.jpeg',
    width: 1599,
    height: 1186,
    isFeaturedHome: true,
    isPublished: true,
    sortOrder: 4,
  },
  {
    id: 'gal-isi-kelas',
    title: 'Sudut Belajar Kreatif PAUD Al-Muhzam',
    caption:
      'Suasana sudut kelas PAUD Al-Muhzam dengan kursi warna-warni, media ajar huruf hijaiyah, dan poster pengenalan angka serta kosakata.',
    category: 'PAUD Al-Muhzam',
    imageUrl: '/galeri/bangunan/fasilitas/isikelas.jpeg',
    width: 1200,
    height: 1600,
    isFeaturedHome: false,
    isPublished: true,
    sortOrder: 5,
  },
  {
    id: 'gal-halaman-parkir',
    title: 'Halaman Depan & Area Parkir Lembaga',
    caption:
      'Tampak samping depan bangunan Al-Muhzam Learning Center sekaligus area halaman dan parkir yang mudah diakses pengunjung.',
    category: 'Bangunan',
    imageUrl: '/galeri/bangunan/halamandepansekaligusparkiran.jpeg',
    width: 1599,
    height: 1186,
    isFeaturedHome: false,
    isPublished: true,
    sortOrder: 6,
  },
  {
    id: 'gal-spanduk-lembaga',
    title: 'Dokumentasi Spanduk Unit Pendidikan ALC',
    caption:
      'Spanduk informasi identitas PAUD Al-Muhzam – Islamic Bilingual School dan dokumentasi publikasi terdahulu di pagar depan gedung ALC.',
    category: 'Rumah Qur\'an Al-Muhzam',
    imageUrl: '/galeri/bangunan/WhatsApp Image 2026-11-22 at 11.25.19.jpeg',
    width: 1200,
    height: 1600,
    isFeaturedHome: false,
    isPublished: true,
    sortOrder: 7,
  },
];

export const DEFAULT_CONTACT_INFO: ContactInfo = {
  id: 'default-contact',
  address: 'Perumahan Permata Puri Harmoni 1, Blok B10 No. 1, Desa Situsari, Cileungsi, Bogor',
  whatsappDisplay: '0838 0814 0733',
  whatsappNumber: '6283808140733',
  email: 'almuhzamlearningcenter@gmail.com',
  instagramHandle: '@rumahalmuhzam',
  instagramUrl: 'https://www.instagram.com/rumahalmuhzam/',
  // TODO: Konfirmasi titik koordinat / link embed Google Maps resmi ALC dari pengelola
  googleMapsEmbedUrl: null,
  googleMapsDirectUrl:
    'https://www.google.com/maps/search/?api=1&query=Perumahan+Permata+Puri+Harmoni+1+Blok+B10+No+1+Desa+Situsari+Cileungsi+Bogor',
  footerNotice:
    'Al-Muhzam Learning Center (ALC) menaungi PAUD Al-Muhzam – Islamic Bilingual School dan Rumah Qur\'an Al-Muhzam.',
};
