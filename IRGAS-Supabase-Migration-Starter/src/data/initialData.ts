import { 
  ClubSettings, 
  ManagementMember, 
  PlayerProfile, 
  MatchEvent, 
  PlayerPoll, 
  Legend, 
  NewsArticle, 
  FinanceRecord,
  AttendanceSession,
  ChatMessage,
  AppUser,
  RolePermissionsMap
} from '../types';

export const INITIAL_ROLE_PERMISSIONS: RolePermissionsMap = {
  admin: {
    matches: { canView: true, canEdit: true, canDelete: true },
    players: { canView: true, canEdit: true, canDelete: true },
    attendance: { canView: true, canEdit: true, canDelete: true },
    finances: { canView: true, canEdit: true, canDelete: true },
    news: { canView: true, canEdit: true, canDelete: true },
    legends: { canView: true, canEdit: true, canDelete: true },
    polls: { canView: true, canEdit: true, canDelete: true },
    bannerSettings: { canEdit: true },
    chatUmum: { canView: true, canSend: true },
    chatIrgasA: { canView: true, canSend: true },
    chatIrgasB: { canView: true, canSend: true },
    chatTrofeo: { canView: true, canSend: true },
    chatManagement: { canView: true, canSend: true },
    chatModeration: { canDelete: true }
  },
  management: {
    matches: { canView: true, canEdit: true, canDelete: true },
    players: { canView: true, canEdit: true, canDelete: false },
    attendance: { canView: true, canEdit: true, canDelete: true },
    finances: { canView: true, canEdit: true, canDelete: false },
    news: { canView: true, canEdit: true, canDelete: false },
    legends: { canView: true, canEdit: true, canDelete: false },
    polls: { canView: true, canEdit: true, canDelete: false },
    bannerSettings: { canEdit: true },
    chatUmum: { canView: true, canSend: true },
    chatIrgasA: { canView: true, canSend: true },
    chatIrgasB: { canView: true, canSend: true },
    chatTrofeo: { canView: true, canSend: true },
    chatManagement: { canView: true, canSend: true },
    chatModeration: { canDelete: false }
  },
  player: {
    matches: { canView: true, canEdit: false, canDelete: false },
    players: { canView: true, canEdit: false, canDelete: false },
    attendance: { canView: true, canEdit: true, canDelete: false },
    finances: { canView: false, canEdit: false, canDelete: false },
    news: { canView: true, canEdit: false, canDelete: false },
    legends: { canView: true, canEdit: false, canDelete: false },
    polls: { canView: true, canEdit: false, canDelete: false },
    bannerSettings: { canEdit: false },
    chatUmum: { canView: true, canSend: true },
    chatIrgasA: { canView: true, canSend: true },
    chatIrgasB: { canView: true, canSend: true },
    chatTrofeo: { canView: true, canSend: true },
    chatManagement: { canView: false, canSend: false },
    chatModeration: { canDelete: false }
  },
  member: {
    matches: { canView: true, canEdit: false, canDelete: false },
    players: { canView: true, canEdit: false, canDelete: false },
    attendance: { canView: true, canEdit: false, canDelete: false },
    finances: { canView: false, canEdit: false, canDelete: false },
    news: { canView: true, canEdit: false, canDelete: false },
    legends: { canView: true, canEdit: false, canDelete: false },
    polls: { canView: true, canEdit: false, canDelete: false },
    bannerSettings: { canEdit: false },
    chatUmum: { canView: true, canSend: true },
    chatIrgasA: { canView: false, canSend: false },
    chatIrgasB: { canView: false, canSend: false },
    chatTrofeo: { canView: false, canSend: false },
    chatManagement: { canView: false, canSend: false },
    chatModeration: { canDelete: false }
  }
};

export const INITIAL_SETTINGS: ClubSettings = {
  logoUrl: '/assets/logo.png',
  clubName: 'IRGAS FC',
  subTitle: 'Dadap Gg Assoy 2011',
  foundedYear: 2011,
  homeBase: 'Stadion Mini Dadap & Lapangan Assoy Arena',
  banners: [
    {
      id: 'banner-1',
      title: 'JUARA TROFEO DADAP CHAMPIONSHIP 2026',
      subtitle: 'Semangat Pantang Menyerah Keluarga Besar IRGAS FC Dadap Gg Assoy',
      imageUrl: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
      tag: 'KEMENANGAN SPESIAL'
    },
    {
      id: 'banner-2',
      title: 'MATCHDAY AKBAR: IRGAS A & IRGAS B',
      subtitle: 'Derby Bergengsi Tangerang Utara - Satu Tekad, Satu Jiwa, Satu Kebanggaan',
      imageUrl: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=1200&q=80',
      tag: 'JADWAL PEKAN INI'
    },
    {
      id: 'banner-3',
      title: 'REGENERASI EMAS PEMAIN MUDA 2026',
      subtitle: 'Pembinaan Talenta Sepakbola Kampung Assoy Menuju Prestasi Gemilang',
      imageUrl: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=1200&q=80',
      tag: 'AKADEMI IRGAS'
    }
  ],
  totalPlayed: 48,
  won: 34,
  drawn: 8,
  lost: 6,
  goalsFor: 112,
  goalsAgainst: 42,
  legendSectionBadge: 'In Memoriam • Abadi di Hati',
  legendSectionTitle: 'Legend In Memory (In Memoriam)',
  legendSectionSubtitle: 'Mengenang para pendiri, sesepuh, dan pemain IRGAS FC Dadap Gg Assoy yang telah berpulang ke Rahmatullah. Jasa-jasa, perjuangan, dan dedikasi mereka begitu berarti dan abadi selamanya.',
  rolePermissions: INITIAL_ROLE_PERMISSIONS,
  trofeoChatPlayerIds: ['p-1', 'p-2', 'p-3', 'p-4', 'p-7', 'p-8']
};

export const INITIAL_MANAGEMENT: ManagementMember[] = [
  {
    id: 'mgt-1',
    order: 1,
    position: 'Ketua Umum',
    name: 'Ucox Sanusi',
    phone: '0812-9876-5432',
    photoUrl: '',
    notes: 'Ketua Umum IRGAS FC Dadap Gg Assoy 2011 - Pemimpin & Penanggung Jawab Penuh'
  },
  {
    id: 'mgt-2',
    order: 2,
    position: 'Bendahara',
    name: 'Ahmad Fauzi, S.E.',
    phone: '0813-8899-7711',
    photoUrl: '',
    notes: 'Pengelola Anggaran Kas, Iuran Bulanan, dan Laporan Keuangan'
  },
  {
    id: 'mgt-3',
    order: 3,
    position: 'Manager Tim',
    name: 'Bambang Irawan',
    phone: '0857-1122-3344',
    photoUrl: '',
    notes: 'Pengatur Operasional Pertandingan, Undangan Lawan & Legalitas Tim'
  },
  {
    id: 'mgt-4',
    order: 4,
    position: 'Head Coach',
    name: 'Coach Rian Subagja',
    phone: '0819-0505-8899',
    photoUrl: '',
    notes: 'Pelatih Kepala IRGAS FC (Lisensi C PSSI) - Taktik & Formasi'
  },
  {
    id: 'mgt-5',
    order: 5,
    position: 'Assistant Coach',
    name: 'Coach Dedi Kurniawan',
    phone: '0878-3344-5566',
    photoUrl: '',
    notes: 'Asisten Pelatih - Fisik Pemain, Drill Latihan & Analisis Lawan'
  },
  {
    id: 'mgt-6',
    order: 6,
    position: 'Transportasi 1',
    name: 'Maman Suherman',
    phone: '0812-4455-6677',
    photoUrl: '',
    notes: 'Koordinator Bus & Kendaraan Rombongan Tim Utama'
  },
  {
    id: 'mgt-7',
    order: 7,
    position: 'Transportasi 2',
    name: 'Rahmat Hidayat',
    phone: '0813-7766-5544',
    photoUrl: '',
    notes: 'Koordinator Rute, Penjemputan Pemain & Parkir Lapangan'
  },
  {
    id: 'mgt-8',
    order: 8,
    position: 'Humas 1',
    name: 'Rizky Fadillah',
    phone: '0856-9900-1122',
    photoUrl: '',
    notes: 'Hubungan Masyarakat, Komunikasi Suporter & Hubungan Antar Klub'
  },
  {
    id: 'mgt-9',
    order: 9,
    position: 'Humas 2',
    name: 'Fajar Pratama',
    phone: '0812-3322-1100',
    photoUrl: '',
    notes: 'Media Sosial, Promosi Jadwal Pertandingan & Publikasi'
  },
  {
    id: 'mgt-10',
    order: 10,
    position: 'Logistik 1',
    name: 'Agus Salim',
    phone: '0818-0909-1234',
    photoUrl: '',
    notes: 'Perlengkapan Jersey, Rompi, Bola Resmi & P3K Medis'
  },
  {
    id: 'mgt-11',
    order: 11,
    position: 'Logistik 2',
    name: 'Ilham Ramadhan',
    phone: '0821-4433-2211',
    photoUrl: '',
    notes: 'Konsumsi, Air Mineral, Suplemen & Banner Lapangan'
  },
  {
    id: 'mgt-12',
    order: 12,
    position: 'Photographer & Media',
    name: 'Reza Mahardika',
    phone: '0896-7788-9900',
    photoUrl: '',
    notes: 'Dokumentasi Foto Aksi, Video Highlights & Reel Pertandingan'
  }
];

export const INITIAL_PLAYERS: PlayerProfile[] = [
  // IRGAS FC A
  {
    id: 'p-1',
    name: 'Bayu Saputra',
    jerseyNumber: 1,
    position: 'GK',
    team: 'irgas_a',
    phone: '0812-1111-2222',
    photoUrl: '',
    appearances: 32,
    goals: 0,
    assists: 1,
    cleanSheets: 14
  },
  {
    id: 'p-2',
    name: 'Rian Firdaus (C)',
    jerseyNumber: 4,
    position: 'DF',
    team: 'irgas_a',
    phone: '0812-2222-3333',
    photoUrl: '',
    appearances: 44,
    goals: 6,
    assists: 4,
    isCaptain: true
  },
  {
    id: 'p-3',
    name: 'Doni Prasetyo',
    jerseyNumber: 5,
    position: 'DF',
    team: 'irgas_a',
    phone: '0812-3333-4444',
    photoUrl: '',
    appearances: 39,
    goals: 3,
    assists: 2
  },
  {
    id: 'p-4',
    name: 'Hendrik Pratama',
    jerseyNumber: 8,
    position: 'MF',
    team: 'irgas_a',
    phone: '0812-4444-5555',
    photoUrl: '',
    appearances: 40,
    goals: 12,
    assists: 18
  },
  {
    id: 'p-5',
    name: 'Teguh Assoy',
    jerseyNumber: 10,
    position: 'MF',
    team: 'irgas_a',
    phone: '0812-5555-6666',
    photoUrl: '',
    appearances: 46,
    goals: 24,
    assists: 22
  },
  {
    id: 'p-6',
    name: 'Rangga Sukma',
    jerseyNumber: 9,
    position: 'FW',
    team: 'irgas_a',
    phone: '0812-6666-7777',
    photoUrl: '',
    appearances: 42,
    goals: 38,
    assists: 9
  },
  {
    id: 'p-7',
    name: 'Eko Wahyudi',
    jerseyNumber: 11,
    position: 'FW',
    team: 'irgas_a',
    phone: '0812-7777-8888',
    photoUrl: '',
    appearances: 35,
    goals: 17,
    assists: 14
  },

  // IRGAS FC B
  {
    id: 'p-8',
    name: 'Arif Hidayat',
    jerseyNumber: 20,
    position: 'GK',
    team: 'irgas_b',
    phone: '0813-1111-9999',
    photoUrl: '',
    appearances: 28,
    goals: 0,
    assists: 0,
    cleanSheets: 8
  },
  {
    id: 'p-9',
    name: 'Fikri Haikal (C)',
    jerseyNumber: 23,
    position: 'DF',
    team: 'irgas_b',
    phone: '0813-2222-8888',
    photoUrl: '',
    appearances: 30,
    goals: 2,
    assists: 3,
    isCaptain: true
  },
  {
    id: 'p-10',
    name: 'Yoga Pratama',
    jerseyNumber: 27,
    position: 'DF',
    team: 'irgas_b',
    phone: '0813-3333-7777',
    photoUrl: '',
    appearances: 26,
    goals: 1,
    assists: 2
  },
  {
    id: 'p-11',
    name: 'Gani Nurcahyo',
    jerseyNumber: 17,
    position: 'MF',
    team: 'irgas_b',
    phone: '0813-4444-6666',
    photoUrl: '',
    appearances: 33,
    goals: 8,
    assists: 11
  },
  {
    id: 'p-12',
    name: 'Aldi Taherudin',
    jerseyNumber: 14,
    position: 'MF',
    team: 'irgas_b',
    phone: '0813-5555-5555',
    photoUrl: '',
    appearances: 29,
    goals: 7,
    assists: 8
  },
  {
    id: 'p-13',
    name: 'Dani Kurnia',
    jerseyNumber: 19,
    position: 'FW',
    team: 'irgas_b',
    phone: '0813-6666-4444',
    photoUrl: '',
    appearances: 31,
    goals: 19,
    assists: 7
  },

  // IRGAS FC LEGEND
  {
    id: 'p-leg-1',
    name: 'H. Rusli Saputra (C)',
    jerseyNumber: 7,
    position: 'FW',
    team: 'irgas_legend',
    phone: '0812-9988-7766',
    photoUrl: '',
    appearances: 128,
    goals: 74,
    assists: 45,
    isCaptain: true
  },
  {
    id: 'p-leg-2',
    name: 'Mamat Maestro',
    jerseyNumber: 10,
    position: 'MF',
    team: 'irgas_legend',
    phone: '0812-8877-6655',
    photoUrl: '',
    appearances: 115,
    goals: 52,
    assists: 68
  },
  {
    id: 'p-leg-3',
    name: 'Bahrudin Tembok Dadap',
    jerseyNumber: 3,
    position: 'DF',
    team: 'irgas_legend',
    phone: '0812-7766-5544',
    photoUrl: '',
    appearances: 140,
    goals: 14,
    assists: 9
  },
  {
    id: 'p-leg-4',
    name: 'Kiper Legenda Sarman',
    jerseyNumber: 1,
    position: 'GK',
    team: 'irgas_legend',
    phone: '0812-6655-4433',
    photoUrl: '',
    appearances: 96,
    goals: 0,
    assists: 2,
    cleanSheets: 42
  }
];

export const INITIAL_MATCHES: MatchEvent[] = [
  {
    id: 'event-1',
    title: 'SUPER TROFEO DADAP DERBY 2026',
    date: '2026-09-28',
    time: '15:30 WIB',
    location: 'Stadion Mini Dadap - Dadap Gg Assoy',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Stadion+Mini+Dadap+Tangerang',
    status: 'upcoming',
    matches: [
      {
        id: 'sub-1',
        title: 'Match 1: IRGAS FC A vs GEMPOL ALL-STAR A',
        homeTeam: 'IRGAS FC A',
        awayTeam: 'Gempol All-Star A',
        scoreHome: null,
        scoreAway: null,
        status: 'upcoming',
        time: '15:30 WIB',
        lineup: [
          { number: 1, name: 'Bayu Saputra', position: 'GK' },
          { number: 4, name: 'Rian Firdaus', position: 'DF' },
          { number: 5, name: 'Doni Prasetyo', position: 'DF' },
          { number: 8, name: 'Hendrik Pratama', position: 'MF' },
          { number: 10, name: 'Teguh Assoy', position: 'MF' },
          { number: 9, name: 'Rangga Sukma', position: 'FW' }
        ]
      },
      {
        id: 'sub-2',
        title: 'Match 2: IRGAS FC B vs GEMPOL ALL-STAR B',
        homeTeam: 'IRGAS FC B',
        awayTeam: 'Gempol All-Star B',
        scoreHome: null,
        scoreAway: null,
        status: 'upcoming',
        time: '16:45 WIB',
        lineup: [
          { number: 20, name: 'Arif Hidayat', position: 'GK' },
          { number: 23, name: 'Fikri Haikal', position: 'DF' },
          { number: 27, name: 'Yoga Pratama', position: 'DF' },
          { number: 17, name: 'Gani Nurcahyo', position: 'MF' },
          { number: 14, name: 'Aldi Taherudin', position: 'MF' },
          { number: 19, name: 'Dani Kurnia', position: 'FW' }
        ]
      }
    ],
    highlightSummary: 'Pertandingan 2 babak akbar di Lapangan Assoy Dadap mempertemukan squad utama IRGAS FC A & IRGAS FC B menghadapi musuh bebuyutan wilayah Tangerang.',
    createdAt: '2026-09-20'
  },
  {
    id: 'event-2',
    title: 'FRIENDLY CUP DADAP CHAMPIONSHIP',
    date: '2026-09-15',
    time: '15:30 WIB',
    location: 'Assoy Arena Ground, Dadap',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Assoy+Arena+Ground+Dadap',
    status: 'finished',
    matches: [
      {
        id: 'sub-21',
        title: 'Match 1: IRGAS FC A vs TELUK NAGA UTARA',
        homeTeam: 'IRGAS FC A',
        awayTeam: 'Teluk Naga Utara',
        scoreHome: 4,
        scoreAway: 1,
        status: 'finished',
        time: '15:30 WIB',
        scorers: ['Rangga Sukma 12\'', 'Teguh Assoy 34\'', 'Rangga Sukma 58\'', 'Hendrik Pratama 77\''],
        lineup: [
          { number: 1, name: 'Bayu Saputra', position: 'GK' },
          { number: 4, name: 'Rian Firdaus', position: 'DF' },
          { number: 10, name: 'Teguh Assoy', position: 'MF' },
          { number: 9, name: 'Rangga Sukma', position: 'FW' }
        ]
      },
      {
        id: 'sub-22',
        title: 'Match 2: IRGAS FC B vs TELUK NAGA JUNIOR',
        homeTeam: 'IRGAS FC B',
        awayTeam: 'Teluk Naga Junior',
        scoreHome: 2,
        scoreAway: 0,
        status: 'finished',
        time: '16:45 WIB',
        scorers: ['Dani Kurnia 21\'', 'Gani Nurcahyo 65\''],
        lineup: [
          { number: 20, name: 'Arif Hidayat', position: 'GK' },
          { number: 23, name: 'Fikri Haikal', position: 'DF' },
          { number: 19, name: 'Dani Kurnia', position: 'FW' }
        ]
      }
    ],
    highlightSummary: 'Dominasi total IRGAS FC di Assoy Arena! Squad A menggilas Teluk Naga 4-1 lewat brace gemilang Rangga Sukma dan assist berkelas Teguh Assoy. Squad B mengunci clean sheet 2-0 lewat performa gemilang kiper Arif Hidayat.',
    highlightMedia: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=1200&q=80',
    manOfTheMatch: 'Rangga Sukma (Striker IRGAS FC A - 2 Gol, 1 Assist)',
    createdAt: '2026-09-15'
  }
];

export const INITIAL_POLL: PlayerPoll = {
  id: 'poll-active',
  title: 'Pemain Terbaik Pekan Ini (Man of the Match)',
  matchId: 'event-2',
  status: 'active',
  createdAt: '2026-09-16',
  options: [
    {
      id: 'opt-1',
      name: 'Rangga Sukma',
      jerseyNumber: 9,
      team: 'irgas_a',
      photoUrl: '',
      votesCount: 8,
      votedUserIds: ['mgt-1', 'mgt-2', 'mgt-4', 'mgt-6']
    },
    {
      id: 'opt-2',
      name: 'Teguh Assoy',
      jerseyNumber: 10,
      team: 'irgas_a',
      photoUrl: '',
      votesCount: 5,
      votedUserIds: ['mgt-3', 'mgt-5']
    },
    {
      id: 'opt-3',
      name: 'Dani Kurnia',
      jerseyNumber: 19,
      team: 'irgas_b',
      photoUrl: '',
      votesCount: 3,
      votedUserIds: ['mgt-7']
    },
    {
      id: 'opt-4',
      name: 'Bayu Saputra',
      jerseyNumber: 1,
      team: 'irgas_a',
      photoUrl: '',
      votesCount: 2,
      votedUserIds: ['mgt-8']
    }
  ]
};

export const INITIAL_LEGENDS: Legend[] = [
  {
    id: 'leg-1',
    name: 'Alm. H. Syahrul "Babeh" Assoy',
    era: '1970 - 2019 (Wafat 2019)',
    position: 'Tokoh Pendiri & Penasehat Utama IRGAS FC',
    achievements: 'Pelopor berdirinya IRGAS FC (2011), mewakafkan sarana lapangan latihan, dan menyatukan seluruh generasi muda Dadap Gg Assoy.',
    bio: 'Almarhum adalah figur ayah dan panutan agung bagi seluruh pengurus, pemain, dan pemuda Dadap Gang Assoy. Kedermawanan, ketulusan doa, dan semangat beliau menjadi tonggak kokoh berdirinya IRGAS FC. Jasa-jasa dan pengorbanan beliau abadi terpatri dalam setiap tetes keringat perjuangan klub.',
    photoUrl: ''
  },
  {
    id: 'leg-2',
    name: 'Alm. Bang Joko "Tembok" Wahono',
    era: '1985 - 2021 (Wafat 2021)',
    position: 'Kapten Pertama & Bek Tengah Kharismatik',
    achievements: 'Kapten legendaris pemegang ban kapten pertama IRGAS FC, memimpin juara Dadap Cup perdana, teladan loyalitas tanpa pamrih.',
    bio: 'Almarhum dikenal sebagai kapten berjiwa kesatria yang selalu mengayomi adik-adik juniornya di lapangan dan di lingkungan kampung. Ketangguhan serta keikhlasan beliau berkorban waktu dan tenaga untuk klub menjadi panutan sejati keluarga besar IRGAS FC.',
    photoUrl: ''
  },
  {
    id: 'leg-3',
    name: 'Alm. Hendro Maulana (Bang Hendro)',
    era: '1988 - 2023 (Wafat 2023)',
    position: 'Penyerang Legendaris & Pembina SSB Irgas',
    achievements: 'Pencetak gol legendaris klub, pelatih pembina sukarela puluhan anak-anak Dadap agar mencintai sepak bola dan berakhlak mulia.',
    bio: 'Almarhum mendedikasikan hidupnya melatih talenta muda Dadap Gg Assoy tanpa meminta bayaran sepeser pun. Kepedulian sosial yang tinggi, senyum ramah, dan kecintaannya pada sepak bola rakyat meninggalkan warisan berharga yang tak ternilai harganya bagi kita semua.',
    photoUrl: ''
  }
];

export const INITIAL_NEWS: NewsArticle[] = [
  {
    id: 'news-1',
    title: 'Peluncuran Jersey Resmi IRGAS FC Musim 2026: Corak Navy & Biru Emas',
    date: '22 September 2026',
    author: 'Humas IRGAS FC',
    category: 'Klub & Merchandise',
    content: 'Manajemen IRGAS FC Dadap Gg Assoy secara resmi meluncurkan seragam tempur anyar untuk musim kompetisi 2026. Dengan dominasi warna Blue Navy dipadu sentuhan gradasi cyan dan lencana emas lambang kebanggaan 2011, jersey ini melambangkan keteguhan maritim pesisir Dadap dan semangat persaudaraan yang tak lekang oleh waktu.',
    imageUrl: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'news-2',
    title: 'Evaluasi Coach Rian: Fisik & Kerjasama Antarlini Irgas A & B Meningkat Tajam',
    date: '18 September 2026',
    author: 'Coach Rian Subagja',
    category: 'Latihan & Taktik',
    content: 'Setelah melewati rangkaian uji coba intensif bulan ini, tim pelatih mencatat peningkatan signifikan dalam transisi bertahan ke menyerang. Seluruh pemain diimbau menjaga disiplin absensi kehadiran di Lapangan Assoy demi performa puncak pada Super Trofeo akhir pekan ini.',
    imageUrl: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 'news-3',
    title: 'Rapat Kerja Pengurus IRGAS FC: Transparansi Laporan Kas & Pengadaan Fasilitas',
    date: '10 September 2026',
    author: 'Bendahara Ahmad Fauzi',
    category: 'Manajemen',
    content: 'Bendahara klub bersama jajaran Ketua dan Manager memaparkan laporan keuangan kas klub bulan Agustus-September. Pengadaan bola standar FIFA dan rompi latihan baru telah rampung, didukung iuran aktif anggota dan donatur warga Dadap Gg Assoy.',
    imageUrl: 'https://images.unsplash.com/photo-1517466787929-bc90951d0974?auto=format&fit=crop&w=800&q=80'
  }
];

export const INITIAL_FINANCES: FinanceRecord[] = [
  {
    id: 'fin-1',
    type: 'income',
    amount: 3500000,
    category: 'Iuran Kas Bulanan Pemain & Member',
    title: 'Iuran Kas Bulanan Pemain & Member',
    description: 'Iuran rutin periode September 2026 (35 orang x Rp 100.000)',
    notes: 'Iuran rutin periode September 2026 (35 orang x Rp 100.000)',
    date: '2026-09-05',
    recordedBy: 'Ahmad Fauzi (Bendahara)',
    createdBy: 'Ahmad Fauzi (Bendahara)',
    createdAt: '2026-09-05'
  },
  {
    id: 'fin-2',
    type: 'income',
    amount: 2000000,
    category: 'Sponsor & Donasi Warga Dadap',
    title: 'Sponsor & Donasi Warga Dadap',
    description: 'Sumbangan sponsor pembinaan pemuda dari Toko Assoy Abadi',
    notes: 'Sumbangan sponsor pembinaan pemuda dari Toko Assoy Abadi',
    date: '2026-09-08',
    recordedBy: 'Ahmad Fauzi (Bendahara)',
    createdBy: 'Ahmad Fauzi (Bendahara)',
    createdAt: '2026-09-08'
  },
  {
    id: 'fin-3',
    type: 'expense',
    amount: 1200000,
    category: 'Sewa Lapangan & Lampu',
    title: 'Sewa Lapangan Stadion Mini Dadap',
    description: 'Sewa Stadion Mini Dadap untuk 4 sesi latihan & uji coba malam',
    notes: 'Sewa Stadion Mini Dadap untuk 4 sesi latihan & uji coba malam',
    date: '2026-09-12',
    recordedBy: 'Ahmad Fauzi (Bendahara)',
    createdBy: 'Ahmad Fauzi (Bendahara)',
    createdAt: '2026-09-12'
  },
  {
    id: 'fin-4',
    type: 'expense',
    amount: 850000,
    category: 'Konsumsi & Air Mineral Tim',
    title: 'Konsumsi & Air Mineral Tim',
    description: 'Pembelian 10 galon air mineral, suplemen isotonic & buah pisang untuk matchday',
    notes: 'Pembelian 10 galon air mineral, suplemen isotonic & buah pisang untuk matchday',
    date: '2026-09-15',
    recordedBy: 'Ahmad Fauzi (Bendahara)',
    createdBy: 'Ahmad Fauzi (Bendahara)',
    createdAt: '2026-09-15'
  },
  {
    id: 'fin-5',
    type: 'expense',
    amount: 600000,
    category: 'Honor Wasit & Medis P3K',
    title: 'Honor Wasit & Medis P3K',
    description: 'Wasit berlisensi Askab PSSI Tangerang + pengisian perban & salep medis',
    notes: 'Wasit berlisensi Askab PSSI Tangerang + pengisian perban & salep medis',
    date: '2026-09-15',
    recordedBy: 'Ahmad Fauzi (Bendahara)',
    createdBy: 'Ahmad Fauzi (Bendahara)',
    createdAt: '2026-09-15'
  },
  {
    id: 'fin-6',
    type: 'income',
    amount: 1500000,
    category: 'Uang Hadiah Juara Trofeo',
    title: 'Uang Hadiah Juara 1 Trofeo',
    description: 'Hadiah Juara 1 Turnamen Trofeo Persahabatan Dadap',
    notes: 'Hadiah Juara 1 Turnamen Trofeo Persahabatan Dadap',
    date: '2026-09-16',
    recordedBy: 'Ahmad Fauzi (Bendahara)',
    createdBy: 'Ahmad Fauzi (Bendahara)',
    createdAt: '2026-09-16'
  },
  {
    id: 'fin-7',
    type: 'expense',
    amount: 450000,
    category: 'Operasional Transportasi Bus',
    title: 'Operasional Transportasi Bus',
    description: 'Bensin & tol armada penjemputan pemain tandang ke Cisauk',
    notes: 'Bensin & tol armada penjemputan pemain tandang ke Cisauk',
    date: '2026-09-18',
    recordedBy: 'Maman Suherman (Transportasi)',
    createdBy: 'Maman Suherman (Transportasi)',
    createdAt: '2026-09-18'
  }
];

export const INITIAL_ATTENDANCE: AttendanceSession = {
  id: 'att-session-1',
  title: 'Latihan Taktikal Jelang Super Trofeo',
  type: 'latihan',
  date: '2026-09-24',
  location: 'Lapangan Assoy Arena Dadap (Pukul 16:00 WIB)',
  records: {
    'p-1': { status: 'hadir', timestamp: Date.now() - 3600000 },
    'p-2': { status: 'hadir', timestamp: Date.now() - 3500000 },
    'p-3': { status: 'hadir', timestamp: Date.now() - 3400000 },
    'p-4': { status: 'izin', timestamp: Date.now() - 3300000, note: 'Lembur kerja shift sore' },
    'p-5': { status: 'hadir', timestamp: Date.now() - 3200000 },
    'p-6': { status: 'hadir', timestamp: Date.now() - 3100000 },
    'p-7': { status: 'sakit', timestamp: Date.now() - 3000000, note: 'Cedera engkel ringan' },
    'p-8': { status: 'hadir', timestamp: Date.now() - 2900000 },
    'p-9': { status: 'hadir', timestamp: Date.now() - 2800000 },
    'p-10': { status: 'hadir', timestamp: Date.now() - 2700000 },
    'p-11': { status: 'hadir', timestamp: Date.now() - 2600000 },
    'p-12': { status: 'hadir', timestamp: Date.now() - 2500000 },
    'p-13': { status: 'alpa', timestamp: Date.now() - 2400000, note: 'Belum konfirmasi' }
  },
  closed: false,
  createdAt: '2026-09-24'
};

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [];

export const INITIAL_USERS: AppUser[] = [
  {
    uid: 'admin-chairul',
    email: 'chairul.tssi@gmail.com',
    password: 'adminirgas2011',
    displayName: 'Admin IRGAS (Pengurus & IT)',
    role: 'admin',
    status: 'approved',
    phone: '0812-9876-5432',
    managementPosition: 'Administrator Sistem',
    team: 'management',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    createdAt: '2026-01-15T08:00:00.000Z',
    approvedAt: '2026-01-15T08:00:00.000Z',
    approvedBy: 'System'
  }
];


