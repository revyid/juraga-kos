// Juragan Kos v1.0 — 4 Regional Districts, Free-Form City Buildings, Real Utility Economy & 4-Act Storyline
(function (global) {
  'use strict';

  const DISTRICTS = {
    kampus: {
      id: 'kampus',
      name: 'Kawasan Kampus',
      subtitle: 'Depok · Jatinangor · Pogung',
      desc: 'Ramai mahasiswa & asisten lab. Sewa terjangkau, perputaran cepat, warkop & laundry laku keras.',
      groundColor: '#DDE7D5',
      roadColor: '#475569',
      sidewalkColor: '#E2E8F0',
      kosWall: '#F8FAFC',
      kosWallSide: '#CBD5E1',
      kosRoof: '#C2410C',
      kosAccent: '#1D4ED8',
      rentMult: 1.0,
      utilMult: 0.9,
      baseRentRange: 'Rp 650 rb – 1,5 jt',
      landmarkName: 'Universitas Nusantara',
      archetypes: ['Mahasiswa Teknik', 'Mahasiswa Desain', 'Asisten Lab', 'Mahasiswa Kedokteran', 'Freelancer Kampus']
    },
    cbd: {
      id: 'cbd',
      name: 'Pusat Bisnis (CBD)',
      subtitle: 'Sudirman · SCBD · Surabaya Pusat',
      desc: 'Coliving kaca-beton modern untuk pekerja kantoran. Sewa tinggi, wajib AC, Wi-Fi cepat & parkir mobil.',
      groundColor: '#D6DEE8',
      roadColor: '#334155',
      sidewalkColor: '#F1F5F9',
      kosWall: '#E2E8F0',
      kosWallSide: '#94A3B8',
      kosRoof: '#1E293B',
      kosAccent: '#0284C7',
      rentMult: 1.85,
      utilMult: 1.45,
      baseRentRange: 'Rp 1,8 jt – 4,5 jt',
      landmarkName: 'Menara Finansial Nusantara',
      archetypes: ['Analis Finansial', 'Product Designer', 'Software Engineer', 'Konsultan Bisnis', 'HR Specialist']
    },
    industri: {
      id: 'industri',
      name: 'Kawasan Industri',
      subtitle: 'Cikarang · Karawang · Gresik',
      desc: 'Kos bata ekspos tahan banting untuk karyawan shift pabrik. Butuh parkir motor luas & keamanan 24 jam.',
      groundColor: '#DDD9CF',
      roadColor: '#3F3F46',
      sidewalkColor: '#D4D4D8',
      kosWall: '#D97706',
      kosWallSide: '#9A3412',
      kosRoof: '#3F3F46',
      kosAccent: '#B45309',
      rentMult: 1.15,
      utilMult: 1.0,
      baseRentRange: 'Rp 750 rb – 1,6 jt',
      landmarkName: 'Kawasan Manufaktur Timur',
      archetypes: ['Teknisi Shift Pagi', 'Supervisor Produksi', 'Operator CNC', 'Staf Logistik', 'Quality Control']
    },
    heritage: {
      id: 'heritage',
      name: 'Heritage & Wisata',
      subtitle: 'Jogja Kota · Bandung Utara · Ubud',
      desc: 'Kos tropis-kolonial atap limasan terakota & taman rimbun. Diminati pekerja remote & tamu mingguan.',
      groundColor: '#D4E4D1',
      roadColor: '#57534E',
      sidewalkColor: '#E7E5E4',
      kosWall: '#FEF3C7',
      kosWallSide: '#D6C3A5',
      kosRoof: '#9A3412',
      kosAccent: '#0F766E',
      rentMult: 1.55,
      utilMult: 1.15,
      baseRentRange: 'Rp 1,5 jt – 3,8 jt',
      landmarkName: 'Alun-Alun Heritage',
      archetypes: ['Remote Developer', 'Fotografer Travel', 'Penulis Buku', 'Arsitek Lepas', 'Kurator Galeri']
    }
  };

  const ROOM_TIERS = [
    { id: 'standar', name: 'Kamar Standar', baseRent: 700000, elecCost: 65000, waterCost: 30000, buildCost: 900000, desc: 'Kipas angin, kasur, meja belajar' },
    { id: 'ac', name: 'Kamar AC + Wi-Fi', baseRent: 1150000, elecCost: 135000, waterCost: 35000, buildCost: 1800000, desc: 'AC hemat daya, Wi-Fi cepat, lemari' },
    { id: 'vip', name: 'Suite KM Dalam', baseRent: 1750000, elecCost: 175000, waterCost: 50000, buildCost: 3200000, desc: 'AC, kamar mandi dalam, water heater' }
  ];

  const PLACEABLES = {
    kos_utama:    { id: 'kos_utama', name: 'Gedung Kos Utama', cost: 0, w: 2, h: 2, needsRoad: true, dtk: 10, moodRadius: 0, monthlyNet: 0, color: '#1E3A8A', movable: true, desc: 'Gedung kos utama yang bisa ditambah lantai & dikustomisasi.' },
    parkir_motor: { id: 'parkir_motor', name: 'Parkir Motor Berkanopi', cost: 650000, w: 1, h: 1, needsRoad: true, dtk: 6, moodBonus: 5, radius: 3, monthlyNet: 120000, color: '#475569', movable: true, desc: 'Melindungi motor penghuni dari hujan & cegah macet gerbang.' },
    taman_gazebo: { id: 'taman_gazebo', name: 'Taman & Gazebo', cost: 850000, w: 1, h: 1, needsRoad: false, dtk: 12, moodBonus: 9, radius: 3, monthlyNet: -40000, color: '#15803D', movable: true, desc: 'Tempat penghuni ngobrol & bersantai. Menaikkan Mood di radius 3 petak.' },
    warkop:       { id: 'warkop', name: 'Warkop & Kafe Santai', cost: 1400000, w: 1, h: 1, needsRoad: true, dtk: 10, moodBonus: 6, radius: 3, monthlyNet: 520000, color: '#B45309', movable: true, desc: 'Ramai saat sore & hujan. Menarik NPC dari pulau tetangga.' },
    laundry:      { id: 'laundry', name: 'Laundry Kiloan', cost: 1200000, w: 1, h: 1, needsRoad: true, dtk: 8, moodBonus: 5, radius: 3, monthlyNet: 440000, color: '#0284C7', movable: true, desc: 'Sangat dicari mahasiswa & karyawan, laku keras saat musim hujan.' },
    minimarket:   { id: 'minimarket', name: 'Minimarket 24 Jam', cost: 2200000, w: 1, h: 1, needsRoad: true, dtk: 14, moodBonus: 7, radius: 4, monthlyNet: 780000, color: '#DC2626', movable: true, desc: 'Kebutuhan harian lengkap, menaikkan daya tarik kawasan secara signifikan.' },
    pos_satpam:   { id: 'pos_satpam', name: 'Pos Satpam 24 Jam', cost: 950000, w: 1, h: 1, needsRoad: true, dtk: 9, moodBonus: 8, radius: 4, monthlyNet: -90000, color: '#0F766E', movable: true, desc: 'Menjaga keamanan malam & menurunkan risiko gangguan di kawasan.' },
    tps_genset:   { id: 'tps_genset', name: 'Genset & TPS Tertutup', cost: 700000, w: 1, h: 1, needsRoad: true, dtk: 2, moodBonus: -8, radius: 1, monthlyNet: -50000, color: '#52525B', movable: true, desc: 'Jaga listrik tetap nyala saat badai, tapi jangan ditempel ke kamar tidur!' }
  };

  const STORY_NPCS = {
    pak_rt: {
      id: 'pak_rt',
      name: 'Pak RT Hendra',
      role: 'Ketua RT 04',
      avatar: { skin: '#C08253', hair: 'peci_nasional', hairColor: '#111827', outfit: 'batik_parang', outfitColor: '#92400E', glasses: 'kotak', facialHair: 'kumis', accessory: 'jam_tangan' }
    },
    kang_asep: {
      id: 'kang_asep',
      name: 'Kang Asep',
      role: 'Mandor Renovasi',
      avatar: { skin: '#9C623B', hair: 'pendek', hairColor: '#1E1B18', outfit: 'kaus_santai', outfitColor: '#B45309', glasses: 'none', facialHair: 'janggut_tipis', accessory: 'none' }
    },
    bu_sari: {
      id: 'bu_sari',
      name: 'Bu Sari',
      role: 'Pemilik Warung Pojok',
      avatar: { skin: '#D69F72', hair: 'hijab_pashmina', hairColor: '#0F766E', outfit: 'kardigan', outfitColor: '#9F1239', glasses: 'none', facialHair: 'none', accessory: 'tas_selempang' }
    },
    pak_darmawan: {
      id: 'pak_darmawan',
      name: 'Pak Darmawan',
      role: 'Rival Pengembang Properti',
      avatar: { skin: '#E8BA94', hair: 'rapi_klimis', hairColor: '#334155', outfit: 'kemeja_juragan', outfitColor: '#1E3A8A', glasses: 'kotak', facialHair: 'none', accessory: 'jam_tangan' }
    }
  };

  const STORY_ACTS = [
    {
      act: 1,
      title: 'Babak 1: Rumah Tua 4 Kamar',
      npc: 'kang_asep',
      intro: 'Selamat datang di rumah peninggalan kakek, Juragan! Atapnya baru saya tambal sementara, dan ada 4 kamar siap pakai. Pak RT Hendra juga titip salam biar kita terima minimal 2 penghuni pertama dan jaga kerapian gang.',
      goalText: 'Terima minimal 2 penghuni & bangun 1 fasilitas (Parkir/Taman).',
      check: (G) => G.residents.length >= 2 && G.buildings.length >= 3,
      rewardCash: 750000,
      rewardRep: 35,
      completeText: 'Mantap! Rumah tua ini sudah mulai hidup lagi. Kang Asep kasih diskon renovasi dan izin lingkungan dari Pak RT resmi terbit.'
    },
    {
      act: 2,
      title: 'Babak 2: Menata Lingkungan Hidup',
      npc: 'bu_sari',
      intro: 'Penghuni kosmu mulai sering mampir ke warung saya, Juragan! Kalau kamu tata ulang lingkungan—tambah Warkop atau Laundry dan jaga Mood warga tetap tinggi—kawasan ini bakal makin dicari penyewa.',
      goalText: 'Miliki minimal 4 penghuni & bangun 1 usaha (Warkop/Laundry/Minimarket).',
      check: (G) => G.residents.length >= 4 && G.buildings.some(b => ['warkop', 'laundry', 'minimarket'].includes(b.type)),
      rewardCash: 1500000,
      rewardRep: 55,
      completeText: 'Luar biasa! Jalanan sekitar kos sekarang ramai dan tertata. Nama kosmu mulai dikenal sampai distrik sebelah.'
    },
    {
      act: 3,
      title: 'Babak 3: Tawaran Rival & Ekspansi',
      npc: 'pak_darmawan',
      intro: 'Selamat sore. Saya Darmawan dari Graha Properti. Lahanmu di sini strategis—lebih baik jual ke kami daripada bersaing. Kecuali kamu bisa buktikan kosmu mampu naik ke Lantai 2 dengan reputasi tinggi.',
      goalText: 'Upgrade gedung kos ke minimal Lantai 2 & capai Reputasi 180.',
      check: (G) => G.floors >= 2 && G.rep >= 180,
      rewardCash: 2500000,
      rewardRep: 80,
      completeText: 'Hm, saya akui kamu bukan juragan biasa. Pak Darmawan mundur teratur, dan kamu kini bebas membuka cabang atau beralih tema daerah kapan saja!'
    },
    {
      act: 4,
      title: 'Babak 4: Kepulauan Juragan Co-op',
      npc: 'pak_rt',
      intro: 'Jembatan kanal ke pulau-pulau tetangga sudah diresmikan! Sekarang warga bisa menyeberang untuk jajan dan saling bantu. Mari pimpin Festival Kepulauan bersama tetangga di Dermaga!',
      goalText: 'Kunjungi pulau tetangga & lakukan minimal 1 aksi Bantu Rawat / Kotak Pos.',
      check: (G) => (G.stats?.neighborHelps || 0) >= 1,
      rewardCash: 3500000,
      rewardRep: 120,
      completeText: 'Selamat! Kamu resmi menjadi Juragan Kepulauan panutan. Mode Bebas Tanpa Batas kini sepenuhnya di tanganmu.'
    }
  ];

  const RESIDENT_NAMES = [
    'Aldi Pratama', 'Nadia Kusuma', 'Bima Santoso', 'Siti Rahma', 'Raka Wijaya',
    'Putri Lestari', 'Bagas Saputra', 'Dewi Anggraini', 'Fikri Hakim', 'Ayu Wulandari',
    'Taufik Hidayat', 'Larasati Ningrum', 'Gilang Ramadhan', 'Mega Puspita', 'Reza Mahendra'
  ];

  function createApplicant(districtId, seedOffset = 0) {
    const d = DISTRICTS[districtId] || DISTRICTS.kampus;
    const idx = Math.floor(Math.random() * RESIDENT_NAMES.length);
    const name = RESIDENT_NAMES[(idx + seedOffset) % RESIDENT_NAMES.length];
    const role = d.archetypes[Math.floor(Math.random() * d.archetypes.length)];
    const skins = global.JKAvatar.OPTIONS.skins;
    const hairs = global.JKAvatar.OPTIONS.hairs;
    const hCols = global.JKAvatar.OPTIONS.hairColors;
    const outfits = global.JKAvatar.OPTIONS.outfits;
    const oCols = global.JKAvatar.OPTIONS.outfitColors;
    const preferredTier = districtId === 'cbd' ? (Math.random() > 0.3 ? 'vip' : 'ac') : (Math.random() > 0.5 ? 'ac' : 'standar');
    return {
      id: 'res_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
      name,
      role,
      preferredTier,
      willingness: Math.round((ROOM_TIERS.find(t => t.id === preferredTier).baseRent * d.rentMult) / 10000) * 10000,
      mood: 76 + Math.floor(Math.random() * 14),
      punctuality: 0.78 + Math.random() * 0.2,
      trait: ['Rapi & Tenang', 'Suka Nongkrong', 'Rajin Lembur', 'Pecinta Kucing', 'Hemat Listrik'][Math.floor(Math.random() * 5)],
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

  global.JKData = { DISTRICTS, ROOM_TIERS, PLACEABLES, STORY_NPCS, STORY_ACTS, createApplicant };
})(window);
