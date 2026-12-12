/**
 * Seluruh teks antarmuka berbahasa Indonesia untuk Gestus dikumpulkan di sini
 * agar mudah disunting, konsisten, dan bebas emoji.
 */

export type SignSystem = 'bisindo' | 'sibi';

export const SYSTEM_META: Record<
  SignSystem,
  {
    id: SignSystem;
    name: string;
    fullName: string;
    badge: string;
    description: string;
    tagline: string;
    homeSubtitle: string;
    abjadSubtitle: string;
    quizTitle: string;
    practiceSubtitle: string;
    practiceCardTitle: string;
    welcomeItems: [string, string, string];
  }
> = {
  bisindo: {
    id: 'bisindo',
    name: 'BISINDO',
    fullName: '(Bahasa Isyarat Indonesia)',
    badge: 'REKOMENDASI UTAMA • Alami & Populer',
    description:
      'Bahasa Isyarat alami komunitas Tuli. Sangat ekspresif, berbasis budaya Tuli, dan paling banyak digunakan sehari-hari di Indonesia. Sangat disarankan untuk pemula.',
    tagline: 'Belajar BISINDO seru & interaktif',
    homeSubtitle: 'Belajar BISINDO lebih seru!',
    abjadSubtitle: 'Belajar huruf BISINDO',
    quizTitle: 'Latihan BISINDO',
    practiceSubtitle: 'Pilih latihan cepat untuk melancarkan gerakan BISINDO-mu bersama Gesta.',
    practiceCardTitle: 'Kuis BISINDO',
    welcomeItems: [
      '5 Kata Sapaan Dasar (Halo, Terima kasih, dll.)',
      'Abjad Tangan BISINDO (A–E)',
      'Uji Praktik AI Kamera Pertama',
    ],
  },
  sibi: {
    id: 'sibi',
    name: 'SIBI',
    fullName: '(Sistem Isyarat Bahasa Indonesia)',
    badge: 'Formal • Pendidikan',
    description:
      'Sistem isyarat formal berbasis tata bahasa Indonesia dengan imbuhan. Umumnya digunakan di sekolah SLB (Sekolah Luar Biasa) dan acara resmi kenegaraan.',
    tagline: 'Belajar SIBI seru & interaktif',
    homeSubtitle: 'Belajar SIBI lebih seru!',
    abjadSubtitle: 'Belajar huruf SIBI',
    quizTitle: 'Latihan SIBI',
    practiceSubtitle: 'Pilih latihan cepat untuk melancarkan gerakan SIBI-mu bersama Gesta.',
    practiceCardTitle: 'Kuis SIBI',
    welcomeItems: [
      '5 Kata Sapaan Dasar (Halo, Terima kasih, dll.)',
      'Abjad Tangan SIBI (A–E)',
      'Uji Praktik AI Kamera Pertama',
    ],
  },
};

export const COPY = {
  brand: {
    name: 'GESTUS',
    mascotName: 'Gesta',
    defaultNickname: 'Teman Gestus',
  },
  onboarding: {
    slide1Title: 'GESTUS',
    slide1Subtitle: 'Belajar BISINDO seru & interaktif',
    slide1Cta: 'Mulai Sekarang',
    slide1Login: 'Masuk',
    slide2Badge: 'AI Hand Tracking',
    slide2Title: 'Tiru Lewat Kamera',
    slide2Subtitle: 'Deteksi gerakan jarimu secara langsung',
    slide2Cta: 'Lanjut',
    slide3Title: 'Menyiapkan Gestus',
    slide3Subtitle: 'Siap coba isyarat pertamamu?',
    slide3Privacy:
      'Kamera hanya diproses di perangkatmu. Tidak ada video yang direkam atau dikirim.',
    slide3Cta: 'Izinkan Kamera',
    slide3CtaLoading: 'Meminta izin…',
    slide3CtaSuccess: 'Kamera Siap!',
    slide3Later: 'Nanti saja',
    dotsLabel: 'Langkah onboarding',
  },
  selectSystem: {
    stepPill: 'Langkah 2 dari 3',
    title: 'Pilih Sistem Isyarat',
    subtitle:
      'Pilih bahasa isyarat yang ingin kamu pelajari. Kamu bisa mengubahnya nanti kapan saja.',
    cta: 'Pilih & Lanjutkan',
    footnote: 'Bisa diubah kapan saja di menu profil',
    backAria: 'Kembali ke pengenalan',
  },
  welcomeSystem: {
    titlePrefix: 'Selamat Datang di',
    subtitle: 'Pilihan tepat! Mari mulai langkah pertamamu bersama Gesta.',
    cardTitle: 'Materi Pertama Kamu:',
    durationLabel: '~5 Menit',
    xpLabel: '+50 XP Pertama',
    cta: 'Mulai Belajar Sekarang',
    footnote: 'Tantangan pertama menantimu',
    backAria: 'Kembali ke pilih sistem isyarat',
  },
  cameraPermission: {
    sheetRetry: 'Coba lagi',
    sheetContinueWithout: 'Lanjut tanpa kamera',
    closeAria: 'Tutup panduan kamera',
    errors: {
      NotAllowedError: {
        title: 'Izin kamera belum diberikan',
        message:
          'Aktifkan akses kamera di pengaturan browser agar Gesta bisa melihat gerakan jarimu.',
      },
      NotFoundError: {
        title: 'Kamera tidak ditemukan',
        message:
          'Perangkat ini tidak mendeteksi kamera aktif. Kamu tetap bisa berlatih tanpa kamera.',
      },
      NotReadableError: {
        title: 'Kamera sedang dipakai aplikasi lain',
        message:
          'Tutup aplikasi atau tab lain yang memakai kamera, lalu coba aktifkan kembali.',
      },
      SecurityError: {
        title: 'Akses kamera dibatasi browser',
        message:
          'Buka Gestus melalui koneksi HTTPS aman atau jendela utama untuk memakai kamera.',
      },
      UnsupportedError: {
        title: 'Browser belum mendukung kamera',
        message:
          'Browser ini belum mendukung kamera langsung. Kamu tetap bisa belajar lewat Mode Tanpa Kamera.',
      },
      UnknownError: {
        title: 'Kamera belum bisa dibuka',
        message:
          'Terjadi kendala sementara saat menyalakan kamera. Coba lagi atau lanjut tanpa kamera.',
      },
    },
  },
  loginSheet: {
    title: 'Halo lagi!',
    subtitle: 'Tulis nama panggilanmu untuk lanjut bersama Gesta',
    fieldLabel: 'Nama panggilan',
    placeholder: 'Contoh: Dita, Raka, Nadia',
    emptyError: 'Tulis nama panggilanmu dulu ya.',
    submitCta: 'Masuk',
    closeAria: 'Tutup panel masuk',
  },
  home: {
    activeBubble: 'Lanjut!',
    floatingContinue: 'Lanjutkan',
    lockedSublabel: 'Terkunci',
    lockedToast: 'Selesaikan pelajaran sebelumnya dulu',
    cameraInactiveBadge: 'Kamera belum aktif',
    unlockedToast: (title: string) => `"${title}" terbuka!`,
  },
  nav: {
    belajar: 'Belajar',
    latihan: 'Latihan',
    profil: 'Profil',
    ariaLabel: 'Navigasi utama',
  },
  practiceTab: {
    title: 'Latihan',
    quizTag: '5 Soal Video',
    quizDesc: 'Tebak arti gerakan isyarat dari video, atur kecepatan 0.5x, dan raih bonus XP.',
    quizAction: 'Mulai Kuis',
    aiBadge: 'AI Hand Tracking',
    aiTitle: 'Praktik AI',
    aiDesc: 'Tiru huruf & angka langsung di depan kamera dengan deteksi 21 titik jari.',
    aiAction: 'Buka Praktik AI',
    compareTag: 'BISINDO vs SIBI',
    compareTitle: 'Mode Bandingkan',
    compareDesc: 'Lihat perbedaan gerakan kata dan huruf yang sama dalam BISINDO dan SIBI berdampingan.',
    compareAction: 'Bandingkan Isyarat',
  },
  compare: {
    title: 'Mode Bandingkan',
    subtitle: 'Geser pembanding untuk melihat detail gerakan BISINDO dan SIBI.',
    sliderLabel: 'Geser perbandingan BISINDO dan SIBI',
    comingSoon: 'Segera hadir',
    sampleBadge: 'Materi contoh',
    backAria: 'Kembali ke Latihan',
  },
  quiz: {
    counter: (current: number, total: number) => `Soal ${current} dari ${total}`,
    checkCta: 'Periksa',
    nextCta: 'Lanjut',
    seeResultsCta: 'Lihat Hasil',
    correctPrefix: 'Benar! ',
    wrongPrefix: (answer: string) => `Jawaban tepat: ${answer}. `,
    resultPerfectTitle: 'Sempurna!',
    resultDoneTitle: 'Latihan Selesai!',
    resultSummaryPrefix: 'Kamu menjawab benar',
    resultScoreLabel: 'Skor',
    resultXpLabel: 'XP',
    resultStreakLabel: 'Streak',
    perfectBonus: 'Bonus tanpa salah +20 XP!',
    finishCta: 'Selesai',
    sampleBadge: 'Materi contoh',
    videoComingSoon: 'Video isyarat segera hadir',
    backAria: 'Kembali ke Beranda',
  },
  aiPractice: {
    title: 'Praktik AI',
    cameraActive: 'Kamera AI Aktif',
    cameraLoading: 'Memuat Kamera AI…',
    cameraInactiveTitle: 'Kamera belum aktif',
    cameraInactiveDesc:
      'Aktifkan kamera untuk deteksi 21 titik jari langsung, atau pakai Mode Tanpa Kamera.',
    activateBtn: 'Aktifkan',
    useNoCameraBtn: 'Pakai Mode Tanpa Kamera',
    modeNoCamera: 'Mode Tanpa Kamera',
    privacyBadge: 'Diproses di perangkatmu',
    holdHint: 'Tahan 1 detik',
    matchedTitle: 'Tepat!',
    confirmFallbackDone: 'Gerakan tercatat!',
    confirmFallbackBtn: 'Sudah kutiru',
    retryCameraBtn: 'Aktifkan kamera',
    nextCta: 'Lanjut',
    finishCta: 'Selesai',
    skipBtn: 'Lewati',
    resultTitle: 'Praktik AI Hebat!',
    resultSuccessLabel: 'Berhasil',
    backAria: 'Kembali ke Beranda',
    fingerLabels: {
      thumb: 'Jempol',
      index: 'Telunjuk',
      middle: 'Tengah',
      ring: 'Manis',
      pinky: 'Kelingking',
    },
  },
  profile: {
    title: 'Profil',
    lessonsDone: (done: number, total: number) => `${done} dari ${total} pelajaran selesai`,
    totalXp: 'Total XP',
    streakDays: 'Streak Hari',
    systemSectionTitle: 'Sistem Isyarat',
    systemSectionHint: 'Progres tiap sistem disimpan terpisah',
    switchSheetTitle: (targetName: string) => `Beralih ke ${targetName}?`,
    switchSheetBody:
      'Progres tiap sistem disimpan terpisah. XP dan streak harianmu tetap terjaga bersama Gesta.',
    switchConfirm: (targetName: string) => `Pakai ${targetName}`,
    switchCancel: 'Batal',
    systemSwitchedToast: (targetName: string) => `Sistem diganti ke ${targetName}`,
    a11ySectionTitle: 'Aksesibilitas & Tampilan',
    reduceMotionLabel: 'Kurangi gerakan',
    reduceMotionDesc: 'Ganti animasi geser dengan pudar lembut',
    installTitle: 'Pasang Aplikasi Gestus',
    installDesc: 'Akses lebih cepat langsung dari layar utama',
    installBtn: 'Pasang',
    iosInstallGuideTitle: 'Pasang di iPhone atau iPad',
    iosInstallStep1: '1. Ketuk tombol Bagikan di bilah Safari.',
    iosInstallStep2: '2. Pilih Tambahkan ke Layar Utama.',
    resetBtn: 'Atur ulang progres',
    resetConfirmText: 'Kembalikan XP, streak, dan jalur belajar ke awal?',
    resetCancel: 'Batal',
    resetConfirmBtn: 'Ya, atur ulang',
    nicknameSavedToast: 'Nama diperbarui',
    resetDoneToast: 'Progres diatur ulang',
    devNote: 'Materi masih tahap pengembangan.',
  },
} as const;
