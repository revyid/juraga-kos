// Juragan Kos v1.1 — Per-Room Upgrades, 1800+ Unique Residents, Layout Synergy Engine, 4 Districts & 4-Act Storyline
(function (global) {
  'use strict';

  const DISTRICTS = {
    kampus: {
      id: 'kampus', name: 'Kawasan Kampus', subtitle: 'Depok · Jatinangor · Pogung',
      desc: 'Ramai mahasiswa & asisten lab. Sewa terjangkau, warkop & laundry sangat dicari.',
      groundColor: '#D9E8CE', roadColor: '#475569', sidewalkColor: '#E2E8F0',
      kosWall: '#FFFDF7', kosWallSide: '#CBD5E1', kosRoof: '#D9532F', kosAccent: '#2563EB',
      rentMult: 1.0, utilMult: 0.9, baseRentRange: 'Rp 650 rb - 1,5 jt',
      landmarkName: 'Universitas Nusantara',
      archetypes: ['Mahasiswa Teknik', 'Mahasiswa Desain', 'Asisten Lab', 'Mahasiswa Kedokteran', 'Mahasiswa Ekonomi', 'Freelancer Kampus']
    },
    cbd: {
      id: 'cbd', name: 'Pusat Bisnis (CBD)', subtitle: 'Sudirman · SCBD · Surabaya Pusat',
      desc: 'Coliving modern kaca-beton untuk pekerja kantoran. Sewa tinggi, butuh AC, Wi-Fi cepat & parkir rapi.',
      groundColor: '#D6E0EC', roadColor: '#334155', sidewalkColor: '#F1F5F9',
      kosWall: '#E2E8F0', kosWallSide: '#94A3B8', kosRoof: '#1E293B', kosAccent: '#0284C7',
      rentMult: 1.85, utilMult: 1.45, baseRentRange: 'Rp 1,8 jt - 4,5 jt',
      landmarkName: 'Menara Finansial Nusantara',
      archetypes: ['Analis Finansial', 'Product Designer', 'Software Engineer', 'Konsultan Bisnis', 'HR Specialist', 'Akuntan Publik']
    },
    industri: {
      id: 'industri', name: 'Kawasan Industri', subtitle: 'Cikarang · Karawang · Gresik',
      desc: 'Kos bata ekspos tahan banting untuk karyawan shift pabrik. Butuh parkir motor luas & pos satpam.',
      groundColor: '#E0DBD0', roadColor: '#3F3F46', sidewalkColor: '#D4D4D8',
      kosWall: '#D97706', kosWallSide: '#9A3412', kosRoof: '#3F3F46', kosAccent: '#B45309',
      rentMult: 1.15, utilMult: 1.0, baseRentRange: 'Rp 750 rb - 1,6 jt',
      landmarkName: 'Kawasan Manufaktur Timur',
      archetypes: ['Teknisi Shift Pagi', 'Supervisor Produksi', 'Operator CNC', 'Staf Logistik', 'Quality Control', 'Teknisi Listrik']
    },
    heritage: {
      id: 'heritage', name: 'Heritage & Wisata', subtitle: 'Jogja Kota · Bandung Utara · Ubud',
      desc: 'Kos tropis-kolonial atap limasan & taman rimbun. Diminati pekerja remote & tamu mingguan.',
      groundColor: '#D2E4CE', roadColor: '#57534E', sidewalkColor: '#E7E5E4',
      kosWall: '#FEF3C7', kosWallSide: '#D6C3A5', kosRoof: '#9A3412', kosAccent: '#0F766E',
      rentMult: 1.55, utilMult: 1.15, baseRentRange: 'Rp 1,5 jt - 3,8 jt',
      landmarkName: 'Alun-Alun Heritage',
      archetypes: ['Remote Developer', 'Fotografer Travel', 'Penulis Buku', 'Arsitek Lepas', 'Kurator Galeri', 'Desainer Grafis']
    }
  };

  // Per-room tier & individual furniture upgrades
  const ROOM_TIERS = [
    { id: 'standar', name: 'Standar', baseRent: 700000, elecCost: 60000, waterCost: 30000, upgradeCost: 0, wallTint: '#FEF9EF', floorTint: '#E7DCCB', desc: 'Kamar fungsional dasar' },
    { id: 'nyaman', name: 'Nyaman', baseRent: 1150000, elecCost: 120000, waterCost: 35000, upgradeCost: 850000, wallTint: '#EFF6FF', floorTint: '#DCE7F3', desc: 'Cat modern, jendela lebar, sirkulasi sejuk' },
    { id: 'vip', name: 'Eksklusif VIP', baseRent: 1750000, elecCost: 165000, waterCost: 50000, upgradeCost: 1650000, wallTint: '#F0FDF4', floorTint: '#D8EFE0', desc: 'Interior premium, kedap suara, pencahayaan hangat' }
  ];

  const ROOM_UPGRADES = {
    bed:     { id: 'bed', name: 'Springbed Nyaman', baseLabel: 'Kasur Busa', cost: 420000, rentBonus: 140000, moodBonus: 6 },
    cooling: { id: 'cooling', name: 'AC Inverter', baseLabel: 'Kipas Angin', cost: 750000, rentBonus: 260000, moodBonus: 9 },
    bath:    { id: 'bath', name: 'Kamar Mandi Dalam', baseLabel: 'KM Luar', cost: 1100000, rentBonus: 350000, moodBonus: 10 },
    desk:    { id: 'desk', name: 'Meja Kerja & Wi-Fi Pro', baseLabel: 'Meja Lipat', cost: 380000, rentBonus: 130000, moodBonus: 5 }
  };

  const ACTION_DURATIONS = {
    clean: 6,
    unlock_room: 15,
    up_bed: 10,
    up_desk: 10,
    up_cooling: 14,
    up_bath: 22,
    tier_nyaman: 18,
    tier_vip: 25,
    floor: 30,
    kav_taman_gazebo: 14,
    kav_parkir_motor: 16,
    kav_pos_satpam: 18,
    kav_laundry: 20,
    kav_warkop: 22,
    kav_minimarket: 28
  };

  const STAFF_ROLES = [
    { id: 'staff_asep', name: 'Kang Asep', role: 'Tukang & Kebersihan', salary: 180000, hireCost: 450000, perk: 'Percepat semua timer renovasi 35% & jaga kebersihan kamar.', avatar: { skin: '#9C623B', hair: 'pendek', hairColor: '#1E1B18', outfit: 'kaus_santai', outfitColor: '#B45309', glasses: 'none', facialHair: 'janggut_tipis', accessory: 'none' } },
    { id: 'staff_rini', name: 'Mbak Rini', role: 'Barista & Kasir Usaha', salary: 220000, hireCost: 600000, perk: 'Naikkan pemasukan Warkop, Laundry & Minimarket +25%.', avatar: { skin: '#E8BA94', hair: 'hijab_modern', hairColor: '#0F766E', outfit: 'kardigan', outfitColor: '#1E3A8A', glasses: 'bulat', facialHair: 'none', accessory: 'tas_selempang' } },
    { id: 'staff_jaka', name: 'Pak Jaka', role: 'Satpam Shift Malam', salary: 200000, hireCost: 520000, perk: 'Tambah +8 Mood penghuni & keamanan malam ekstra.', avatar: { skin: '#C08253', hair: 'rapi_klimis', hairColor: '#1E1B18', outfit: 'kemeja_juragan', outfitColor: '#334155', glasses: 'none', facialHair: 'kumis', accessory: 'jam_tangan' } }
  ];

  function createFloorRooms(floorNum) {
    const rooms = [];
    for (let i = 1; i <= 4; i++) {
      rooms.push({
        id: `r_${floorNum}0${i}`,
        roomNo: `${floorNum}0${i}`,
        floor: floorNum,
        unlocked: floorNum === 1 && i <= 2, // Kamar 101 & 102 siap huni; 103, 104 & lantai atas harus dibuka dulu!
        unlockCost: 450000 + (floorNum - 1) * 250000,
        tier: 'standar',
        upgrades: { bed: false, cooling: false, bath: false, desk: false },
        cleanliness: 88,
        condition: 90,
        residentId: null
      });
    }
    return rooms;
  }

  function calcRoomRent(room, districtId) {
    const d = DISTRICTS[districtId] || DISTRICTS.kampus;
    const t = ROOM_TIERS.find(x => x.id === room.tier) || ROOM_TIERS[0];
    let sum = t.baseRent;
    Object.keys(ROOM_UPGRADES).forEach(k => {
      if (room.upgrades && room.upgrades[k]) sum += ROOM_UPGRADES[k].rentBonus;
    });
    return Math.round((sum * d.rentMult) / 10000) * 10000;
  }

  const PLACEABLES = {
    kos_utama:    { id: 'kos_utama', name: 'Gedung Kos Utama', cost: 0, w: 2, h: 2, needsRoad: true, dtk: 10, moodBonus: 0, radius: 0, monthlyNet: 0, color: '#D9532F', desc: 'Gedung kos utama yang bisa ditambah lantai dan diinspeksi per kamar.' },
    parkir_motor: { id: 'parkir_motor', name: 'Parkir Motor Berkanopi', cost: 650000, w: 1, h: 1, needsRoad: true, dtk: 6, moodBonus: 6, radius: 3, monthlyNet: 120000, color: '#475569', desc: 'Lindungi motor penghuni dari hujan (cegah -12 Mood saat hujan).' },
    taman_gazebo: { id: 'taman_gazebo', name: 'Taman & Gazebo', cost: 850000, w: 1, h: 1, needsRoad: false, dtk: 12, moodBonus: 10, radius: 3, monthlyNet: -40000, color: '#15803D', desc: 'Taruh <= 3 petak dari kos: +10 Mood & penghuni suka nongkrong.' },
    warkop:       { id: 'warkop', name: 'Warkop & Kafe Santai', cost: 1400000, w: 1, h: 1, needsRoad: true, dtk: 10, moodBonus: 8, radius: 3, monthlyNet: 520000, color: '#B45309', desc: 'Taruh <= 3 petak dari kos: +8 Mood & menarik NPC pulau tetangga.' },
    laundry:      { id: 'laundry', name: 'Laundry Kiloan', cost: 1200000, w: 1, h: 1, needsRoad: true, dtk: 8, moodBonus: 6, radius: 3, monthlyNet: 440000, color: '#0284C7', desc: 'Taruh <= 3 petak dari kos: kebersihan kamar lebih awet +6 Mood.' },
    minimarket:   { id: 'minimarket', name: 'Minimarket 24 Jam', cost: 2200000, w: 1, h: 1, needsRoad: true, dtk: 14, moodBonus: 8, radius: 4, monthlyNet: 780000, color: '#DC2626', desc: 'Kebutuhan harian lengkap di radius 4 petak dari kos.' },
    pos_satpam:   { id: 'pos_satpam', name: 'Pos Satpam 24 Jam', cost: 950000, w: 1, h: 1, needsRoad: true, dtk: 9, moodBonus: 8, radius: 4, monthlyNet: -90000, color: '#0F766E', desc: 'Jaga keamanan malam di radius 4 petak.' },
    tps_genset:   { id: 'tps_genset', name: 'Genset & TPS Tertutup', cost: 700000, w: 1, h: 1, needsRoad: true, dtk: 3, moodBonus: -14, radius: 2, monthlyNet: -50000, color: '#52525B', desc: 'Taruh JAUH (> 2 petak) dari kos agar listrik aman tanpa bising!' }
  };

  // Explicit layout synergy evaluation so building placement directly affects residents!
  function evaluateLayoutEffects(buildings, weather) {
    const kos = (buildings || []).find(b => b.type === 'kos_utama') || { x: 4, y: 4 };
    const kosCx = kos.x + 0.5;
    const kosCy = kos.y + 0.5;
    let totalMood = 0;
    let totalDtk = 40;
    let hasCanopyNear = false;
    let hasLaundryNear = false;
    let noisyGenset = false;
    const details = [];

    (buildings || []).forEach(b => {
      if (b.type === 'kos_utama') return;
      const def = PLACEABLES[b.type];
      if (!def) return;
      const dist = Math.hypot(b.x - kosCx, b.y - kosCy);
      totalDtk += def.dtk || 0;

      if (b.type === 'tps_genset') {
        if (dist <= 2.4) {
          noisyGenset = true;
          totalMood -= 14;
          details.push({ label: `${def.name} terlalu dekat kos`, effect: '-14 Mood (bising/bau)', good: false });
        } else {
          totalMood += 4;
          details.push({ label: `${def.name} di posisi aman`, effect: '+4 Mood (listrik stabil)', good: true });
        }
      } else if (dist <= (def.radius || 3) + 0.8) {
        totalMood += def.moodBonus || 0;
        if (b.type === 'parkir_motor') hasCanopyNear = true;
        if (b.type === 'laundry') hasLaundryNear = true;
        details.push({ label: `${def.name} dekat kos`, effect: `+${def.moodBonus} Mood`, good: true });
      } else {
        details.push({ label: `${def.name} agak jauh`, effect: '+0 Mood (hanya DTK)', good: true });
      }
    });

    if ((weather === 'hujan' || weather === 'badai') && !hasCanopyNear) {
      totalMood -= 10;
      details.push({ label: 'Hujan tanpa parkir berkanopi dekat kos', effect: '-10 Mood', good: false });
    }

    return { totalMood, totalDtk: Math.min(100, totalDtk), hasCanopyNear, hasLaundryNear, noisyGenset, details };
  }

  const STORY_NPCS = {
    pak_rt: {
      id: 'pak_rt', name: 'Pak RT Hendra', role: 'Ketua RT 04',
      avatar: { skin: '#C08253', hair: 'peci_nasional', hairColor: '#111827', outfit: 'batik_parang', outfitColor: '#92400E', glasses: 'kotak', facialHair: 'kumis', accessory: 'jam_tangan' }
    },
    kang_asep: {
      id: 'kang_asep', name: 'Kang Asep', role: 'Mandor Renovasi',
      avatar: { skin: '#9C623B', hair: 'pendek', hairColor: '#1E1B18', outfit: 'kaus_santai', outfitColor: '#B45309', glasses: 'none', facialHair: 'janggut_tipis', accessory: 'none' }
    },
    bu_sari: {
      id: 'bu_sari', name: 'Bu Sari', role: 'Pemilik Warung Pojok',
      avatar: { skin: '#D69F72', hair: 'hijab_pashmina', hairColor: '#0F766E', outfit: 'kardigan', outfitColor: '#9F1239', glasses: 'none', facialHair: 'none', accessory: 'tas_selempang' }
    },
    pak_darmawan: {
      id: 'pak_darmawan', name: 'Pak Darmawan', role: 'Rival Pengembang Properti',
      avatar: { skin: '#E8BA94', hair: 'rapi_klimis', hairColor: '#334155', outfit: 'kemeja_juragan', outfitColor: '#1E3A8A', glasses: 'kotak', facialHair: 'none', accessory: 'jam_tangan' }
    }
  };

  const STORY_ACTS = [
    {
      act: 1, title: 'Babak 1: Rumah Tua 4 Kamar', npc: 'kang_asep',
      intro: 'Selamat datang di rumah peninggalan kakek, Juragan! Ada 4 kamar (101 sampai 104) siap ditempati. Terima minimal 2 penghuni dan upgrade minimal 1 fasilitas kamar agar penyewa betah.',
      goalText: 'Terima minimal 2 penghuni & upgrade 1 kamar (AC/Springbed/Tier).',
      check: (G) => G.residents.length >= 2 && (G.rooms || []).some(r => r.tier !== 'standar' || Object.values(r.upgrades || {}).some(Boolean)),
      rewardCash: 850000, rewardRep: 35,
      completeText: 'Mantap! Kamar-kamarnya sekarang jauh lebih layak. Pak RT Hendra juga sudah menerbitkan izin lingkungan kosmu.'
    },
    {
      act: 2, title: 'Babak 2: Menata Lingkungan Hidup', npc: 'bu_sari',
      intro: 'Penghuni kosmu mulai ramai jajan di warung saya! Coba buka Mode Tata Kota dan bangun Taman atau Warkop dekat kos supaya Mood penghuni naik drastis.',
      goalText: 'Miliki 4 penghuni & bangun 1 Taman/Warkop/Laundry dekat kos.',
      check: (G) => G.residents.length >= 4 && G.buildings.some(b => ['taman_gazebo', 'warkop', 'laundry', 'minimarket'].includes(b.type)),
      rewardCash: 1500000, rewardRep: 55,
      completeText: 'Tata kota kosmu keren banget! Warga sekitar dan penghuni jadi jauh lebih akrab dan betah.'
    },
    {
      act: 3, title: 'Babak 3: Tawaran Rival & Ekspansi', npc: 'pak_darmawan',
      intro: 'Selamat sore. Saya Darmawan dari Graha Properti. Kalau kamu hanya punya 1 lantai, lebih baik jual lahan ini ke kami—kecuali kamu bisa naik ke Lantai 2 dengan Reputasi 180.',
      goalText: 'Bangun Lantai 2 (8 kamar) & capai Reputasi 180.',
      check: (G) => G.floors >= 2 && G.rep >= 180,
      rewardCash: 2500000, rewardRep: 80,
      completeText: 'Saya akui manajemen kosmu rapi. Pak Darmawan mundur teratur dan kamu bebas membuka gaya daerah mana pun.'
    },
    {
      act: 4, title: 'Babak 4: Kepulauan Juragan Co-op', npc: 'pak_rt',
      intro: 'Jembatan kanal ke 6 pulau tetangga sudah dibuka! Kunjungi pulau teman, bantu rawat kos mereka, dan saksikan warga menyeberang antar pulau.',
      goalText: 'Lakukan minimal 1 aksi Bantu Rawat / Kotak Pos di pulau tetangga.',
      check: (G) => (G.stats?.neighborHelps || 0) >= 1,
      rewardCash: 3500000, rewardRep: 120,
      completeText: 'Selamat! Kamu resmi menjadi Juragan Kepulauan panutan. Semua fitur Mode Bebas terbuka penuh.'
    }
  ];

  // 45 x 40 = 1,800 unique non-repeating Indonesian resident names!
  const FIRST_NAMES = [
    'Aldi', 'Nadia', 'Bima', 'Siti', 'Raka', 'Putri', 'Bagas', 'Dewi', 'Fikri', 'Ayu',
    'Taufik', 'Laras', 'Gilang', 'Mega', 'Reza', 'Intan', 'Dimas', 'Salsa', 'Ilham', 'Tiara',
    'Bayu', 'Citra', 'Fajar', 'Wulan', 'Hendra', 'Ratna', 'Yoga', 'Nisa', 'Farhan', 'Dinda',
    'Arif', 'Rani', 'Rizky', 'Maya', 'Galih', 'Indah', 'Wahyu', 'Shinta', 'Satria', 'Vina',
    'Bagus', 'Bella', 'Eko', 'Novi', 'Pandu'
  ];
  const LAST_NAMES = [
    'Pratama', 'Kusuma', 'Santoso', 'Rahma', 'Wijaya', 'Lestari', 'Saputra', 'Anggraini', 'Hakim', 'Wulandari',
    'Hidayat', 'Ningrum', 'Ramadhan', 'Puspita', 'Mahendra', 'Permata', 'Nugroho', 'Sari', 'Setiawan', 'Utami',
    'Kurniawan', 'Handayani', 'Putra', 'Cahyani', 'Wibowo', 'Kartika', 'Fauzi', 'Safitri', 'Gunawan', 'Amelia',
    'Suryadi', 'Pertiwi', 'Susanto', 'Yuliana', 'Firmansyah', 'Oktavia', 'Prasetyo', 'Maharani', 'Irawan', 'Azzahra'
  ];
  const HOMETOWNS = ['Bandung', 'Semarang', 'Palembang', 'Surabaya', 'Malang', 'Solo', 'Padang', 'Medan', 'Makassar', 'Lampung', 'Bogor', 'Cirebon', 'Jogja', 'Bekasi'];
  const TRAITS = ['Rapi & Tenang', 'Suka Nongkrong', 'Rajin Lembur', 'Pecinta Kucing', 'Hemat Listrik', 'Suka Masak', 'Ramah Tetangga', 'Tepat Waktu'];

  const RESIDENT_DIALOGUES = [
    'Kamarnya bersih, tidur semalam nyenyak banget.',
    'Taman dekat kos bikin sore hari jadi adem.',
    'Barusan mampir warkop, kopi susunya mantap.',
    'Enak banget ada laundry dekat sini, cucian cepat beres.',
    'Tadi sempat jalan menyeberang jembatan ke pulau tetangga!',
    'Wi-Fi lancar jaya, meeting online tidak putus sama sekali.',
    'Hujan-hujan gini untung parkiran ada kanopinya.',
    'Pak RT tadi nyapa waktu saya berangkat pagi.',
    'Kalau kamar ini dipasang AC pasti makin betah.',
    'Tetangga kamar sebelah asyik diajak diskusi.',
    'Bulan ini saya bayar sewa lebih awal ya Juragan.',
    'Lampu koridor terang, pulang lembur jadi terasa aman.',
    'Kucing oren tadi tidur di depan gerbang kos.',
    'Suasana daerah ini pas banget buat fokus kerja.',
    'Pagi ini udara segar, semangat mulai aktivitas!',
    'Warung Bu Sari lauknya selalu habis sebelum jam 1 siang.',
    'Senang banget lihat halaman kos makin rapi ditata.',
    'Sore nanti mau nongkrong di gazebo bareng anak kos lain.',
    'Baru pulang dari kampus, capek tapi senang lihat kos rapi.',
    'Tadi lihat bus TransKota berhenti pas di halte depan.',
    'Kamar mandi bersih banget hari ini, salut sama perawatannya.',
    'Angin pantai Tepi Damai kerasa sejuk sampai teras kos.',
    'Semoga bulan depan bisa upgrade ke kamar AC nih.',
    'Tadi sempat ketemu Kang Asep lagi cek genteng.',
    'Lampu merah perempatan depan makin tertib sekarang.',
    'Kopi susu di warkop bikin fokus ngerjain deadline.',
    'Baju cucian dari laundry wanginya awet banget.',
    'Enaknya tinggal di daerah sini, minimarket dekat tinggal jalan.',
    'Malam minggu enaknya jalan ke City Plaza bareng anak kos.',
    'Pak Satpam ramah banget, tiap malam selalu keliling cek gerbang.',
    'Tadi lihat burung-burung terbang di atas jembatan gantung.',
    'Kucing oren makin gemuk karena sering dikasih makan warga.',
    'Pemandangan dari lantai atas kos makin keren tiap sore.',
    'Terima kasih Juragan, fasilitas di sini bikin betah lama-lama.',
    'Hari ini cuaca pas banget buat jemur selimut di rooftop.'
  ];

  function generateUniqueName(usedSet) {
    const used = usedSet || new Set();
    for (let attempt = 0; attempt < 60; attempt++) {
      const fn = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const ln = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const full = `${fn} ${ln}`;
      if (!used.has(full)) {
        used.add(full);
        return full;
      }
    }
    const fallback = `${FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]} ${LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)]} ${Math.floor(10 + Math.random() * 89)}`;
    used.add(fallback);
    return fallback;
  }

  function createApplicant(districtId, usedNamesSet) {
    const d = DISTRICTS[districtId] || DISTRICTS.kampus;
    const name = generateUniqueName(usedNamesSet);
    const role = d.archetypes[Math.floor(Math.random() * d.archetypes.length)];
    const skins = global.JKAvatar.OPTIONS.skins;
    const hairs = global.JKAvatar.OPTIONS.hairs;
    const hCols = global.JKAvatar.OPTIONS.hairColors;
    const outfits = global.JKAvatar.OPTIONS.outfits;
    const oCols = global.JKAvatar.OPTIONS.outfitColors;
    const preferredTier = districtId === 'cbd' ? (Math.random() > 0.35 ? 'vip' : 'nyaman') : (Math.random() > 0.5 ? 'nyaman' : 'standar');
    const baseT = ROOM_TIERS.find(t => t.id === preferredTier) || ROOM_TIERS[0];
    return {
      id: 'res_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7),
      name,
      role,
      hometown: HOMETOWNS[Math.floor(Math.random() * HOMETOWNS.length)],
      preferredTier,
      willingness: Math.round((baseT.baseRent * d.rentMult) / 10000) * 10000,
      mood: 78 + Math.floor(Math.random() * 12),
      trait: TRAITS[Math.floor(Math.random() * TRAITS.length)],
      roomId: null,
      avatar: {
        skin: skins[Math.floor(Math.random() * skins.length)].id,
        hair: hairs[Math.floor(Math.random() * hairs.length)].id,
        hairColor: hCols[Math.floor(Math.random() * hCols.length)].id,
        outfit: outfits[Math.floor(Math.random() * outfits.length)].id,
        outfitColor: oCols[Math.floor(Math.random() * oCols.length)].id,
        glasses: Math.random() > 0.72 ? 'bulat' : 'none',
        facialHair: 'none',
        accessory: 'none'
      }
    };
  }

  // Interactive 4-Step Onboarding Guide
  const TUTORIAL_STEPS = [
    {
      step: 1,
      title: '1. Cek Denah Kamar & Terima Penghuni',
      desc: 'Buka tombol Kos & Kamar di bawah untuk melihat denah setiap kamar (101-104) beserta interiornya, lalu terima pelamar masuk ke kamar kosong.',
      example: 'Contoh: Klik "Kos & Kamar" -> pilih pelamar -> klik "Masuk Kamar 101".',
      actionLabel: 'Buka Kos & Kamar Sekarang',
      actionPanel: 'kos'
    },
    {
      step: 2,
      title: '2. Upgrade Per Kamar & Lihat Interiornya',
      desc: 'Klik kartu kamar mana saja (misal Kamar 101) untuk melihat isi ruangannya secara visual. Kamu bisa pasang Springbed, AC Inverter, Kamar Mandi Dalam, atau naikkan kelas kamar!',
      example: 'Contoh: Pasang AC Inverter di Kamar 101 (+Rp 260rb sewa/siklus & +9 Mood).',
      actionLabel: 'Lihat Interior Kamar 101',
      actionPanel: 'kos'
    },
    {
      step: 3,
      title: '3. Tata Kota Berpengaruh ke Penghuni',
      desc: 'Aktifkan Mode Tata Kota untuk menempatkan Taman, Warkop, Laundry, atau Parkir. Penempatan dekat kos menaikkan Mood penghuni dan membuat mereka benar-benar berjalan ke sana. Jangan taruh Genset/TPS terlalu dekat kos agar tidak bising!',
      example: 'Contoh: Pasang Taman & Gazebo <= 3 petak dari kos untuk +10 Mood.',
      actionLabel: 'Coba Mode Tata Kota',
      actionPanel: 'layout'
    },
    {
      step: 4,
      title: '4. Mini-Game Kejadian & 6 Pulau Tetangga',
      desc: 'Tangani kejadian kota lewat 6 mini-game interaktif (seperti Cari Kucing Oren & Reset MCB), dan kunjungi pulau tetangga di seberang jembatan untuk bantu rawat atau kirim paket Kotak Pos.',
      example: 'Contoh: Klik "Kepulauan" untuk ganti pulau tetangga dan kirim bantuan.',
      actionLabel: 'Selesai & Mulai Main!',
      actionPanel: 'done'
    }
  ];

  global.JKData = {
    DISTRICTS, ROOM_TIERS, ROOM_UPGRADES, PLACEABLES, STORY_NPCS, STORY_ACTS,
    RESIDENT_DIALOGUES, TUTORIAL_STEPS, ACTION_DURATIONS, STAFF_ROLES,
    createFloorRooms, calcRoomRent, evaluateLayoutEffects, createApplicant
  };
})(window);
