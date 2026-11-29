// Juragan Kos v1.0 — 6 Tactile Mini-Game Engines, 16 Contextual Events & Modal Controller
// Zero Emoji: Pure Vector SVG, Clean Canvas 2D Geometry & Adaptive WebAudio Feedback
(function (global) {
  'use strict';

  // ---------------------------------------------------------------------------
  // Utility Helpers
  // ---------------------------------------------------------------------------
  function sfx(name) {
    try {
      if (global.JKAudio && typeof global.JKAudio.sfx === 'function') {
        global.JKAudio.sfx(name);
      }
    } catch (_) {}
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function formatRp(n) {
    const abs = Math.abs(Math.round(n || 0));
    const sign = n < 0 ? '-' : (n > 0 ? '+' : '');
    return sign + 'Rp ' + abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getNpcInfo(npcId) {
    const npcs = global.JKData && global.JKData.STORY_NPCS ? global.JKData.STORY_NPCS : {};
    if (npcs[npcId]) return npcs[npcId];
    const fallbacks = {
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
      },
      penghuni_aldi: {
        id: 'penghuni_aldi', name: 'Aldi Pratama', role: 'Penghuni Kamar 102',
        avatar: { skin: '#E8BA94', hair: 'belah_tengah', hairColor: '#1E1B18', outfit: 'jaket_kasual', outfitColor: '#1E3A8A', glasses: 'bulat', facialHair: 'none', accessory: 'none' }
      },
      penghuni_nadia: {
        id: 'penghuni_nadia', name: 'Nadia Kusuma', role: 'Penghuni Kamar 104',
        avatar: { skin: '#F5D6BA', hair: 'hijab_modern', hairColor: '#0F766E', outfit: 'kardigan', outfitColor: '#92400E', glasses: 'none', facialHair: 'none', accessory: 'tas_selempang' }
      }
    };
    return fallbacks[npcId] || fallbacks.pak_rt;
  }

  function renderAvatar(cfg, expr, size) {
    if (global.JKAvatar && typeof global.JKAvatar.renderAvatarSVG === 'function') {
      return global.JKAvatar.renderAvatarSVG(cfg, expr || 'netral', size || 64);
    }
    const s = size || 64;
    return `<svg viewBox="0 0 100 100" width="${s}" height="${s}" xmlns="http://www.w3.org/2000/svg" style="display:block;border-radius:50%;background:#E2E8F0;flex-shrink:0">
      <rect width="100" height="100" fill="#EFF6FF"/>
      <circle cx="50" cy="40" r="20" fill="#D69F72"/>
      <path d="M20 100 Q24 72 50 72 Q76 72 80 100 Z" fill="#1E3A8A"/>
    </svg>`;
  }

  // Clean vector icon library (zero emoji)
  function iconSVG(name, color, size) {
    const c = color || 'currentColor';
    const s = size || 20;
    const map = {
      inspeksi: `<circle cx="11" cy="11" r="6.5" fill="none" stroke="${c}" stroke-width="2.2"/><line x1="16" y1="16" x2="21" y2="21" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`,
      perbaikan: `<path d="M14.5 5.5a4 4 0 0 0-5.4 5.4L4 16l4 4 5.1-5.1a4 4 0 0 0 5.4-5.4l-2.3 2.3-2-2 2.3-2.3z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`,
      mediasi: `<path d="M4 6h12a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3v-3H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M18 10h2a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1v2l-3-2h-4" fill="none" stroke="${c}" stroke-width="1.8" stroke-linejoin="round"/>`,
      antrean: `<rect x="4" y="4" width="16" height="4" rx="1.5" fill="none" stroke="${c}" stroke-width="2"/><rect x="4" y="10" width="16" height="4" rx="1.5" fill="none" stroke="${c}" stroke-width="2"/><rect x="4" y="16" width="11" height="4" rx="1.5" fill="none" stroke="${c}" stroke-width="2"/>`,
      tata_ruang: `<rect x="3" y="3" width="8" height="8" rx="1.5" fill="none" stroke="${c}" stroke-width="2"/><rect x="13" y="3" width="8" height="8" rx="1.5" fill="none" stroke="${c}" stroke-width="2"/><rect x="3" y="13" width="8" height="8" rx="1.5" fill="none" stroke="${c}" stroke-width="2"/><path d="M13 17h8M17 13v8" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
      ronda: `<circle cx="12" cy="12" r="8" fill="none" stroke="${c}" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="${c}"/><line x1="12" y1="2" x2="12" y2="5" stroke="${c}" stroke-width="2"/><line x1="12" y1="19" x2="12" y2="22" stroke="${c}" stroke-width="2"/>`,
      clock: `<circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
      check: `<polyline points="5 13 10 18 19 7" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`,
      close: `<line x1="6" y1="6" x2="18" y2="18" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/><line x1="18" y1="6" x2="6" y2="18" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`,
      bolt: `<polygon points="13 2 4 14 11 14 10 22 20 10 13 10 13 2" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`,
      kopi: `<path d="M5 8h10v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8z" fill="none" stroke="${c}" stroke-width="2"/><path d="M15 9h2a2 2 0 0 1 0 4h-2" fill="none" stroke="${c}" stroke-width="2"/>`,
      mie: `<path d="M4 12h16a7 7 0 0 1-16 0z" fill="none" stroke="${c}" stroke-width="2"/><line x1="7" y1="6" x2="17" y2="10" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
      gorengan: `<polygon points="12 4 20 18 4 18" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="14" r="1.5" fill="${c}"/>`,
      teh: `<rect x="7" y="5" width="10" height="14" rx="2" fill="none" stroke="${c}" stroke-width="2"/><line x1="7" y1="10" x2="17" y2="10" stroke="${c}" stroke-width="1.8"/><line x1="14" y1="2" x2="12" y2="9" stroke="${c}" stroke-width="1.8"/>`,
      box: `<path d="M4 8l8-4 8 4v8l-8 4-8-4V8z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M4 8l8 4 8-4M12 12v8" fill="none" stroke="${c}" stroke-width="1.8"/>`,
      key: `<circle cx="8" cy="12" r="4" fill="none" stroke="${c}" stroke-width="2"/><path d="M12 12h8M17 12v3M20 12v2" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`,
      bed: `<path d="M3 17v-6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v6M3 14h18" fill="none" stroke="${c}" stroke-width="2"/><rect x="5" y="9" width="5" height="3" rx="1" fill="${c}"/>`,
      ac: `<rect x="3" y="6" width="18" height="8" rx="2" fill="none" stroke="${c}" stroke-width="2"/><line x1="6" y1="11" x2="18" y2="11" stroke="${c}" stroke-width="1.8"/><path d="M8 17l-1 3M12 17v3M16 17l1 3" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`
    };
    return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" xmlns="http://www.w3.org/2000/svg" style="display:inline-block;vertical-align:middle;flex-shrink:0">${map[name] || map.check}</svg>`;
  }

  // ---------------------------------------------------------------------------
  // 16 Contextual Events across all 6 Mini-Game Engines
  // ---------------------------------------------------------------------------
  const EVENTS = [
    { id: 'ev_ojek_kampus', type: 'ojek', title: 'Ngojek Antar Penghuni ke Kampus!', subtitle: 'Hindari angkot & lubang jalan, kumpulkan koin bonus!', desc: 'Aldi telat kuliah! Antar pakai motor ojol melewati jalanan kota yang padat.', duration: 22 },
    { id: 'ev_ojek_paket', type: 'ojek', title: 'Ojek Express Antar Paket Kilat!', subtitle: 'Belok kiri-kanan hindari macet & raih koin tip!', desc: 'Ada paket mendadak untuk penghuni yang harus diantar melintasi kota.', duration: 22 },
    // --- 1. INSPEKSI ---
    {
      id: 'ev_kucing_oren',
      type: 'inspeksi',
      title: 'Cari Kucing Oren Penghuni',
      subtitle: 'Kucing peliharaan kamar 104 kabur ke halaman kos sebelum jam makan!',
      npcId: 'penghuni_nadia',
      duration: 18,
      targetType: 'cat',
      targetLabel: 'Kucing Oren',
      hintNear: 'Terdengar suara mengeong pelan di sisi ini!',
      hintFar: 'Masih sepi, coba intip di balik objek lain.',
      baseRewards: { cash: 180000, rep: 14, mood: 10 },
      weight: (G) => {
        let w = 2.0;
        if (G && G.hour >= 7 && G.hour <= 17) w += 2.0;
        if (G && G.weather === 'cerah') w += 1.5;
        if (G && (G.residents || []).length >= 1) w += 1.5;
        return w;
      }
    },
    {
      id: 'ev_pipa_rembes',
      type: 'inspeksi',
      title: 'Cek Sumber Pipa Rembes',
      subtitle: 'Lantai koridor tergenang air. Temukan titik pipa rembes di balik properti halaman!',
      npcId: 'kang_asep',
      duration: 18,
      targetType: 'leak',
      targetLabel: 'Titik Pipa Rembes',
      hintNear: 'Ubin di sekitar sini terasa basah dan dingin!',
      hintFar: 'Area ini kering, periksa sudut lainnya.',
      baseRewards: { cash: 220000, rep: 16, mood: 8 },
      weight: (G) => {
        let w = 1.5;
        if (G && (G.weather === 'hujan' || G.weather === 'badai')) w += 5.0;
        return w;
      }
    },
    {
      id: 'ev_kunci_gerbang',
      type: 'inspeksi',
      title: 'Cari Kunci Gerbang Cadangan',
      subtitle: 'Kunci gembok gerbang terjatuh di halaman. Temukan sebelum gerbang harus dikunci!',
      npcId: 'pak_rt',
      duration: 16,
      targetType: 'key',
      targetLabel: 'Kunci Gerbang',
      hintNear: 'Ada kilauan logam kuningan di sekitar sini!',
      hintFar: 'Bukan di sini, coba geser benda lain.',
      baseRewards: { cash: 160000, rep: 15, mood: 7 },
      weight: (G) => {
        let w = 1.5;
        if (G && (G.hour >= 16 || G.hour < 7)) w += 3.5;
        return w;
      }
    },

    // --- 2. PERBAIKAN ---
    {
      id: 'ev_mcb_trip',
      type: 'perbaikan',
      variant: 'mcb',
      title: 'Reset Panel Listrik MCB',
      subtitle: 'Listrik kos anjlok saat beban puncak! Nyalakan jalur penting sesuai target daya hijau.',
      npcId: 'kang_asep',
      duration: 20,
      baseRewards: { cash: 260000, rep: 18, mood: 11 },
      weight: (G) => {
        let w = 1.8;
        if (G && (G.weather === 'hujan' || G.weather === 'badai')) w += 4.5;
        if (G && (G.residents || []).length >= 3) w += 2.5;
        return w;
      }
    },
    {
      id: 'ev_pipa_bocor',
      type: 'perbaikan',
      variant: 'pipa',
      title: 'Sambung Pipa Air Bocor',
      subtitle: 'Putar sambungan pipa agar aliran air dari pompa mencapai tangki sebelum tekanan penuh!',
      npcId: 'kang_asep',
      duration: 22,
      baseRewards: { cash: 250000, rep: 17, mood: 10 },
      weight: (G) => {
        let w = 1.8;
        if (G && (G.weather === 'hujan' || G.weather === 'badai')) w += 3.5;
        if (G && G.hour >= 5 && G.hour <= 11) w += 2.0;
        return w;
      }
    },

    // --- 3. MEDIASI ---
    {
      id: 'ev_konflik_bising',
      type: 'mediasi',
      title: 'Konflik Kebisingan Malam',
      subtitle: 'Penghuni kamar sebelah mengeluhkan musik & obrolan terlalu keras menjelang tengah malam.',
      npcId: 'penghuni_aldi',
      duration: 25,
      baseRewards: { cash: 150000, rep: 18, mood: 14 },
      rounds: [
        {
          prompt: 'Juragan, teman-teman kamar sebelah main gitar sampai jam 11 malam. Besok saya ada presentasi pagi!',
          options: [
            { label: 'Dengarkan dulu, lalu ajak diskusi bareng soal jam tenang 22.00.', calm: 20, solve: 30, reply: 'Nah, itu adil. Kalau disepakati bareng saya pasti ikut tenang.' },
            { label: 'Tegur keras langsung di depan koridor agar jera.', calm: -15, solve: 15, reply: 'Waduh, saya takut malah jadi canggung sama tetangga kamar...' },
            { label: 'Tawarkan pindah ruang nongkrong ke gazebo depan sampai jam 22.30.', calm: 15, solve: 28, reply: 'Boleh juga, asal koridor kamar tidur tetap sunyi.' }
          ]
        },
        {
          prompt: 'Tapi mereka bilang baru selesai ngerjain tugas kelompok, jadi butuh sedikit kelonggaran.',
          options: [
            { label: 'Buat aturan: setelah jam 22.00 wajib pakai headset & suara pelan.', calm: 18, solve: 35, reply: 'Setuju banget! Simpel dan semua tetap bisa kerja.' },
            { label: 'Cabut Wi-Fi malam biar semua langsung tidur.', calm: -20, solve: 5, reply: 'Jangan dong Juragan, saya juga butuh Wi-Fi buat kirim tugas!' },
            { label: 'Pasang papan tata tertib jam tenang & sediakan teh hangat di dapur.', calm: 22, solve: 25, reply: 'Wah, perhatian banget. Suasana kos jadi makin adem.' }
          ]
        },
        {
          prompt: 'Oke Juragan, bagaimana memastikan kesepakatan ini dipatuhi minggu depan?',
          options: [
            { label: 'Umumkan di grup penghuni & beri apresiasi kamar paling tertib.', calm: 18, solve: 35, reply: 'Mantap! Terima kasih sudah menengahi dengan bijak, Juragan.' },
            { label: 'Terapkan denda langsung tanpa peringatan.', calm: -12, solve: 18, reply: 'Agak kaku sih, tapi ya sudahlah yang penting tenang.' },
            { label: 'Cek rutin saat keliling malam sambil menyapa penghuni.', calm: 20, solve: 32, reply: 'Siap Juragan, kami jadi merasa aman dan dihargai.' }
          ]
        }
      ],
      weight: (G) => {
        let w = 1.0;
        if (G && (G.residents || []).length >= 2) w += 3.0;
        if (G && (G.hour >= 19 || G.hour < 5)) w += 3.5;
        return w;
      }
    },
    {
      id: 'ev_telat_bayar',
      type: 'mediasi',
      title: 'Negosiasi Telat Bayar Sewa',
      subtitle: 'Penghuni setia mengalami keterlambatan kiriman bulanan dan meminta keringanan tempo.',
      npcId: 'penghuni_nadia',
      duration: 25,
      baseRewards: { cash: 280000, rep: 16, mood: 12 },
      rounds: [
        {
          prompt: 'Maaf banget Juragan, honor proyek desain saya baru cair 5 hari lagi. Boleh minta tempo bayar?',
          options: [
            { label: 'Boleh, asal buat jadwal cicil 50% hari ini dan lunas hari ke-5.', calm: 18, solve: 34, reply: 'Alhamdulillah, saya bisa transfer DP 50% sore ini juga!' },
            { label: 'Tidak ada toleransi, lewat tanggal langsung denda besar.', calm: -22, solve: 10, reply: 'Aduh, berat sekali Juragan... saya padahal selalu tepat waktu.' },
            { label: 'Tanyakan kendalanya dulu dan cek riwayat bayar sebelumnya.', calm: 20, solve: 26, reply: 'Terima kasih sudah mau dengar, ini baru pertama kali saya telat.' }
          ]
        },
        {
          prompt: 'Kalau saya bantu rapikan inventaris kamar kosong akhir pekan ini, boleh tanpa denda keterlambatan?',
          options: [
            { label: 'Setuju! Kerja sama saling bantu, denda dihapus asal lunas tepat janji.', calm: 22, solve: 34, reply: 'Siap Juragan! Saya catat tanggalnya dan bantu beres-beres.' },
            { label: 'Tetap bayar denda penuh, tidak perlu bantu-bantu.', calm: -15, solve: 14, reply: 'Baik Juragan, saya usahakan cari pinjaman dulu...' },
            { label: 'Boleh tanpa denda cukup buat surat komitmen tanggal pelunasan.', calm: 16, solve: 32, reply: 'Sangat adil, saya tulis komitmennya sekarang.' }
          ]
        },
        {
          prompt: 'Terima kasih ya Juragan. Ada pesan tambahan soal pembayaran bulan depan?',
          options: [
            { label: 'Aktifkan pengingat H-3 biar bisa koordinasi lebih awal kalau ada kendala.', calm: 18, solve: 32, reply: 'Ide bagus! Saya pasti kabari jauh-jauh hari ke depannya.' },
            { label: 'Bulan depan tidak boleh terulang dengan alasan apa pun.', calm: -8, solve: 20, reply: 'Iya Juragan, saya mengerti dan akan lebih disiplin.' },
            { label: 'Fokus selesaikan proyeknya, yang penting komunikasi selalu terbuka.', calm: 22, solve: 28, reply: 'Makasih banyak Juragan, betah banget ngekos di sini!' }
          ]
        }
      ],
      weight: (G) => {
        let w = 1.2;
        if (G && (G.residents || []).length >= 2) w += 3.2;
        if (G && G.hour >= 9 && G.hour <= 18) w += 2.0;
        return w;
      }
    },
    {
      id: 'ev_lobi_pak_rt',
      type: 'mediasi',
      title: 'Lobi Izin Lingkungan Pak RT',
      subtitle: 'Pak RT Hendra meninjau ketertiban gang, kebersihan drainase, dan iuran warga.',
      npcId: 'pak_rt',
      duration: 25,
      baseRewards: { cash: 200000, rep: 24, mood: 10 },
      rounds: [
        {
          prompt: 'Selamat siang Juragan. Warga sekitar menanyakan soal parkir motor tamu kos yang kadang memakan bahu gang.',
          options: [
            { label: 'Siap Pak RT, kami tata garis parkir internal & pasang rambu tamu.', calm: 20, solve: 34, reply: 'Bagus! Langkah cepat seperti ini yang bikin warga ikut mendukung.' },
            { label: 'Itu bukan motor penghuni saya kok, Pak.', calm: -18, solve: 8, reply: 'Lho, kemarin sore saya lihat sendiri tamunya masuk ke gerbang sini.' },
            { label: 'Mari kita cek bareng titik gangnya biar penataannya pas.', calm: 18, solve: 28, reply: 'Nah, ayo kita koordinasikan dengan baik.' }
          ]
        },
        {
          prompt: 'Satu lagi, minggu depan ada kerja bakti bersihkan selokan sebelum puncak musim hujan.',
          options: [
            { label: 'Kos kami siap kirim perwakilan & sumbang konsumsi dari Warung Bu Sari.', calm: 24, solve: 36, reply: 'Luar biasa! Warga pasti senang sekali dengar kabar ini.' },
            { label: 'Saya titip iuran uang saja, penghuni sibuk semua.', calm: 4, solve: 20, reply: 'Ya boleh, meski kehadiran perwakilan tetap lebih guyub.' },
            { label: 'Ajak penghuni ikut 1 jam pagi & sediakan alat kebersihan.', calm: 18, solve: 32, reply: 'Mantap Juragan, teladan buat pemilik kos lainnya!' }
          ]
        },
        {
          prompt: 'Kalau semua tertib, surat rekomendasi perluasan kos bisa saya tanda tangani minggu ini.',
          options: [
            { label: 'Terima kasih Pak RT, kami laporkan progresnya secara berkala.', calm: 20, solve: 32, reply: 'Sama-sama Juragan. Sukses terus usahanya!' },
            { label: 'Bisa langsung ditandatangani hari ini juga?', calm: -10, solve: 16, reply: 'Sabar dulu Juragan, prosedurnya tetap kita ikuti ya.' },
            { label: 'Siap Pak, pintu kos kami selalu terbuka untuk koordinasi RT.', calm: 22, solve: 30, reply: 'Alhamdulillah, rukun bertetangga itu modal paling berharga.' }
          ]
        }
      ],
      weight: (G) => {
        let w = 1.6;
        if (G && G.hour >= 8 && G.hour <= 16) w += 2.2;
        if (G && (G.buildings || []).length >= 2) w += 1.8;
        return w;
      }
    },
    {
      id: 'ev_tekanan_darmawan',
      type: 'mediasi',
      title: 'Tolak Tekanan Pak Darmawan',
      subtitle: 'Rival properti mencoba menekanmu menjual lahan kos dengan tawaran sepihak!',
      npcId: 'pak_darmawan',
      duration: 25,
      baseRewards: { cash: 320000, rep: 26, mood: 9 },
      rounds: [
        {
          prompt: 'Dengar baik-baik. Proyek apartemen saya butuh lahan ini. Jual sekarang sebelum penyewamu pindah ke tempat saya.',
          options: [
            { label: 'Tunjukkan data okupansi & kepuasan penghuni kami yang loyal.', calm: 16, solve: 34, reply: 'Hm... angka retensimu ternyata memang lebih tinggi dari perkiraan saya.' },
            { label: 'Marah dan usir Pak Darmawan di depan penghuni.', calm: -20, solve: 10, reply: 'Emosi tidak menyelesaikan bisnis, anak muda.' },
            { label: 'Tolak dengan sopan: kos ini warisan keluarga & bagian komunitas.', calm: 20, solve: 28, reply: 'Klasik. Tapi saya akui pendirianmu cukup kokoh.' }
          ]
        },
        {
          prompt: 'Kalau kamu keras kepala, saya akan pasang promo banting harga di blok sebelah!',
          options: [
            { label: 'Silakan bersaing sehat—kami unggul di kenyamanan & rasa kekeluargaan.', calm: 20, solve: 34, reply: 'Menarik. Kamu tahu persis nilai jual utamamu.' },
            { label: 'Tawarkan kolaborasi fasilitas lingkungan agar kawasan makin maju bersama.', calm: 22, solve: 32, reply: 'Tunggu dulu... kolaborasi akses jalan? Ide yang cukup cerdas.' },
            { label: 'Ancam balik akan lapor ke media sosial.', calm: -15, solve: 12, reply: 'Haha, gertakan begitu tidak mempan bagi pengembang besar.' }
          ]
        },
        {
          prompt: 'Baiklah, untuk kali ini saya tunda penawaran akuisisi. Tapi saya tetap mengawasi perkembanganmu.',
          options: [
            { label: 'Terima kasih atas kunjungannya, Pak Darmawan. Mari bersaing profesional.', calm: 20, solve: 34, reply: 'Elegan. Sampai jumpa di rapat asosiasi properti bulan depan.' },
            { label: 'Jangan pernah kembali lagi ke gang ini!', calm: -14, solve: 15, reply: 'Kita lihat saja siapa yang bertahan paling lama.' },
            { label: 'Pintu silaturahmi tetap terbuka, tapi lahan ini tidak untuk dijual.', calm: 22, solve: 30, reply: 'Cukup jelas. Hormat saya untuk prinsipmu, Juragan.' }
          ]
        }
      ],
      weight: (G) => {
        let w = 0.8;
        if (G && (G.buildings || []).length >= 3) w += 2.8;
        if (G && (G.residents || []).length >= 3) w += 2.0;
        return w;
      }
    },

    // --- 4. ANTREAN ---
    {
      id: 'ev_warung_bu_sari',
      type: 'antrean',
      title: 'Bantu Warung Bu Sari',
      subtitle: 'Jam makan ramai! Layani 5 pesanan penghuni & warga dengan cepat dan tepat.',
      npcId: 'bu_sari',
      duration: 20,
      baseRewards: { cash: 260000, rep: 18, mood: 12 },
      choices: [
        { id: 'kopi', label: 'Kopi Tubruk', icon: 'kopi', color: '#92400E' },
        { id: 'mie', label: 'Mie Goreng', icon: 'mie', color: '#D97706' },
        { id: 'gorengan', label: 'Gorengan', icon: 'gorengan', color: '#B45309' },
        { id: 'teh', label: 'Es Teh Manis', icon: 'teh', color: '#0F766E' }
      ],
      orders: [
        { who: 'Aldi (Kmr 102)', want: 'kopi', note: 'Buat begadang ngerjain tugas!' },
        { who: 'Nadia (Kmr 104)', want: 'teh', note: 'Es teh manis gula sedikit ya.' },
        { who: 'Kang Asep', want: 'gorengan', note: 'Bakwan & tempe hangat buat istirahat.' },
        { who: 'Bima (Kmr 101)', want: 'mie', note: 'Mie goreng pedas pakai telur!' },
        { who: 'Pak RT Hendra', want: 'kopi', note: 'Kopi hitam pahit satu cangkir.' }
      ],
      weight: (G) => {
        let w = 1.6;
        if (G && (G.buildings || []).some(b => b.type === 'warkop')) w += 3.2;
        if (G && G.hour >= 11 && G.hour <= 19) w += 2.0;
        return w;
      }
    },
    {
      id: 'ev_checkin_maba',
      type: 'antrean',
      title: 'Check-in Mahasiswa Baru',
      subtitle: 'Hari penerimaan penghuni! Serahkan kunci & fasilitas yang sesuai permintaan 5 tamu.',
      npcId: 'penghuni_aldi',
      duration: 20,
      baseRewards: { cash: 300000, rep: 20, mood: 11 },
      choices: [
        { id: 'standar', label: 'Kamar Standar', icon: 'bed', color: '#1E3A8A' },
        { id: 'ac', label: 'Kamar AC', icon: 'ac', color: '#0284C7' },
        { id: 'kunci', label: 'Kunci Gerbang', icon: 'key', color: '#B45309' },
        { id: 'paket', label: 'Kit Penghuni', icon: 'box', color: '#0F766E' }
      ],
      orders: [
        { who: 'Calon Penghuni 1', want: 'standar', note: 'Cari kamar hemat kipas angin.' },
        { who: 'Calon Penghuni 2', want: 'ac', note: 'Butuh kamar AC & Wi-Fi cepat.' },
        { who: 'Penghuni Lama', want: 'kunci', note: 'Minta duplikat kunci gerbang.' },
        { who: 'Calon Penghuni 3', want: 'paket', note: 'Ambil sprei & buku tata tertib.' },
        { who: 'Calon Penghuni 4', want: 'ac', note: 'Pesan kamar AC lantai atas.' }
      ],
      weight: (G) => {
        let w = 1.6;
        if (G && G.hour >= 8 && G.hour <= 16) w += 2.2;
        if (G && (G.residents || []).length >= 1) w += 1.8;
        return w;
      }
    },
    {
      id: 'ev_sortir_paket',
      type: 'antrean',
      title: 'Sortir Paket Kurir Kilat',
      subtitle: 'Kurir mengantar 5 paket sekaligus ke pos depan. Masukkan ke loker zona yang benar!',
      npcId: 'bu_sari',
      duration: 18,
      baseRewards: { cash: 210000, rep: 16, mood: 10 },
      choices: [
        { id: 'lt1', label: 'Loker Lantai 1', icon: 'box', color: '#1D4ED8' },
        { id: 'lt2', label: 'Loker Lantai 2', icon: 'box', color: '#0F766E' },
        { id: 'kulkas', label: 'Titip Dingin', icon: 'ac', color: '#0284C7' },
        { id: 'cod', label: 'Meja COD', icon: 'key', color: '#B45309' }
      ],
      orders: [
        { who: 'Paket Kmr 102', want: 'lt1', note: 'Buku kuliah - Lantai 1.' },
        { who: 'Paket Makanan', want: 'kulkas', note: 'Frozen food wajib masuk kulkas!' },
        { who: 'Paket Kmr 203', want: 'lt2', note: 'Lampu meja - Lantai 2.' },
        { who: 'Paket Bayar di Tempat', want: 'cod', note: 'Kurir tunggu konfirmasi COD.' },
        { who: 'Paket Kmr 104', want: 'lt1', note: 'Perlengkapan sketsa - Lantai 1.' }
      ],
      weight: (G) => {
        let w = 1.5;
        if (G && (G.residents || []).length >= 2) w += 2.8;
        if (G && G.hour >= 10 && G.hour <= 17) w += 1.8;
        return w;
      }
    },

    // --- 5. TATA RUANG ---
    {
      id: 'ev_parkir_hujan',
      type: 'tata_ruang',
      variant: 'parkir',
      title: 'Rapikan Parkir Motor Sebelum Hujan',
      subtitle: 'Awan mendung turun! Klik motor yang parkir berantakan agar masuk rapi ke slot kanopi hijau.',
      npcId: 'kang_asep',
      duration: 18,
      baseRewards: { cash: 220000, rep: 17, mood: 12 },
      weight: (G) => {
        let w = 1.5;
        if (G && (G.weather === 'hujan' || G.weather === 'badai')) w += 5.5;
        if (G && (G.buildings || []).some(b => b.type === 'parkir_motor')) w += 2.0;
        return w;
      }
    },
    {
      id: 'ev_tata_vip',
      type: 'tata_ruang',
      variant: 'kamar',
      title: 'Tata Kamar VIP Tamu Baru',
      subtitle: 'Tamu baru tiba sebentar lagi! Klik 5 perabot berantakan untuk memindahkannya ke zona hijau.',
      npcId: 'kang_asep',
      duration: 18,
      baseRewards: { cash: 270000, rep: 19, mood: 11 },
      weight: (G) => {
        let w = 1.6;
        if (G && G.hour >= 8 && G.hour <= 17) w += 2.0;
        if (G && (G.buildings || []).length >= 2) w += 1.6;
        return w;
      }
    },

    // --- 6. RONDA ---
    {
      id: 'ev_patroli_ronda',
      type: 'ronda',
      title: 'Patroli Ronda Bareng Pak RT',
      subtitle: 'Arahkan senter di halaman kos gelap & klik 4 titik rawan sebelum waktu ronda berakhir!',
      npcId: 'pak_rt',
      duration: 20,
      baseRewards: { cash: 230000, rep: 22, mood: 12 },
      weight: (G) => {
        let w = 1.0;
        if (G && (G.hour >= 18 || G.hour < 6)) w += 6.0;
        return w;
      }
    },
    {
      id: 'ev_kunci_malam',
      type: 'ronda',
      title: 'Cek Kunci Gerbang Malam',
      subtitle: 'Pastikan keamanan lingkungan malam ini! Sorot & amankan 4 titik kerawanan kos.',
      npcId: 'pak_rt',
      duration: 18,
      baseRewards: { cash: 210000, rep: 20, mood: 11 },
      weight: (G) => {
        let w = 1.0;
        if (G && (G.hour >= 19 || G.hour < 5)) w += 5.5;
        if (G && !(G.buildings || []).some(b => b.type === 'pos_satpam')) w += 2.2;
        return w;
      }
    }
  ];

  let lastPickedId = null;

  function pickEvent(G) {
    const state = G || {};
    const pool = EVENTS.map((ev) => {
      let score = typeof ev.weight === 'function' ? ev.weight(state) : 1.0;
      if (ev.id === lastPickedId) score *= 0.15;
      return { ev, score: Math.max(0.1, score) };
    });

    const total = pool.reduce((acc, item) => acc + item.score, 0);
    let r = Math.random() * total;
    let chosen = pool[0].ev;
    for (let i = 0; i < pool.length; i++) {
      r -= pool[i].score;
      if (r <= 0) {
        chosen = pool[i].ev;
        break;
      }
    }
    lastPickedId = chosen.id;
    return chosen;
  }

  // ---------------------------------------------------------------------------
  // Scoped Styles (Injected once into document.head)
  // ---------------------------------------------------------------------------
  function ensureStyles() {
    if (document.getElementById('jk-minigame-styles')) return;
    const style = document.createElement('style');
    style.id = 'jk-minigame-styles';
    style.textContent = `
      #minigame-overlay {
        position: fixed;
        inset: 0;
        z-index: 9500;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        background: rgba(15, 23, 42, 0.72);
        backdrop-filter: blur(6px);
        -webkit-backdrop-filter: blur(6px);
        font-family: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif;
        color: #0F172A;
        animation: jkMgFadeIn 180ms ease-out;
      }
      @keyframes jkMgFadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes jkMgPop {
        from { opacity: 0; transform: translateY(10px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .jk-mg-card {
        width: 100%;
        max-width: 600px;
        background: #FFFFFF;
        border-radius: 18px;
        border: 1px solid #E2E8F0;
        box-shadow: 0 24px 60px rgba(15, 23, 42, 0.35);
        overflow: hidden;
        animation: jkMgPop 220ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .jk-mg-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 18px;
        background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
        color: #F8FAFC;
      }
      .jk-mg-head-left {
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
      }
      .jk-mg-badge {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(245, 158, 11, 0.18);
        border: 1px solid rgba(245, 158, 11, 0.45);
        color: #FCD34D;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }
      .jk-mg-title {
        margin: 4px 0 0;
        font-size: 17px;
        font-weight: 800;
        line-height: 1.25;
        color: #FFFFFF;
      }
      .jk-mg-timer-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.12);
        border: 1px solid rgba(255, 255, 255, 0.2);
        color: #F8FAFC;
        font-size: 14px;
        font-weight: 800;
        font-variant-numeric: tabular-nums;
        flex-shrink: 0;
      }
      .jk-mg-timer-pill.urgent {
        background: rgba(220, 38, 38, 0.28);
        border-color: #F87171;
        color: #FECACA;
      }
      .jk-mg-progress-track {
        height: 4px;
        background: #E2E8F0;
        width: 100%;
      }
      .jk-mg-progress-fill {
        height: 100%;
        width: 100%;
        background: linear-gradient(90deg, #0F766E, #F59E0B);
        transition: width 100ms linear;
      }
      .jk-mg-body {
        padding: 16px 18px 18px;
      }
      .jk-mg-sub {
        margin: 0 0 12px;
        font-size: 13px;
        color: #475569;
        line-height: 1.45;
      }
      .jk-mg-canvas-wrap {
        position: relative;
        width: 100%;
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid #CBD5E1;
        background: #F1F5F9;
        touch-action: none;
        user-select: none;
      }
      .jk-mg-canvas-wrap canvas {
        display: block;
        width: 100%;
        height: auto;
        cursor: pointer;
      }
      .jk-mg-status-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 10px;
        padding: 9px 12px;
        border-radius: 10px;
        background: #F8FAFC;
        border: 1px solid #E2E8F0;
        font-size: 13px;
        font-weight: 600;
        color: #1E293B;
      }
      .jk-mg-pill-stat {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 3px 9px;
        border-radius: 999px;
        background: #EFF6FF;
        color: #1D4ED8;
        font-size: 12px;
        font-weight: 700;
        white-space: nowrap;
      }
      .jk-mg-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 10px 14px;
        border-radius: 10px;
        border: 1px solid #CBD5E1;
        background: #FFFFFF;
        color: #0F172A;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: transform 120ms ease, background 120ms ease, border-color 120ms ease;
      }
      .jk-mg-btn:hover:not(:disabled) {
        background: #F8FAFC;
        border-color: #94A3B8;
        transform: translateY(-1px);
      }
      .jk-mg-btn:active:not(:disabled) {
        transform: translateY(0);
      }
      .jk-mg-btn.primary {
        background: #0F766E;
        border-color: #0F766E;
        color: #FFFFFF;
      }
      .jk-mg-btn.primary:hover:not(:disabled) {
        background: #115E59;
      }
      /* MCB Panel */
      .jk-mcb-box {
        background: #1E293B;
        border-radius: 14px;
        padding: 14px;
        color: #F8FAFC;
        border: 2px solid #334155;
      }
      .jk-mcb-meter {
        background: #0F172A;
        border-radius: 10px;
        padding: 10px 12px;
        margin-bottom: 12px;
        border: 1px solid #334155;
      }
      .jk-mcb-bar {
        position: relative;
        height: 16px;
        border-radius: 8px;
        background: #334155;
        overflow: hidden;
        margin-top: 6px;
      }
      .jk-mcb-zone {
        position: absolute;
        top: 0;
        bottom: 0;
        background: rgba(16, 185, 129, 0.35);
        border-left: 2px solid #10B981;
        border-right: 2px solid #10B981;
      }
      .jk-mcb-fill {
        position: relative;
        height: 100%;
        background: #38BDF8;
        transition: width 160ms ease, background 160ms ease;
      }
      .jk-mcb-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 10px;
      }
      .jk-mcb-sw {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        padding: 10px 8px;
        border-radius: 10px;
        background: #0F172A;
        border: 1.5px solid #475569;
        color: #E2E8F0;
        cursor: pointer;
        transition: border-color 140ms ease, background 140ms ease, transform 100ms ease;
      }
      .jk-mcb-sw:hover { border-color: #94A3B8; }
      .jk-mcb-sw.on { border-color: #10B981; background: rgba(16, 185, 129, 0.14); }
      .jk-mcb-sw.trip { border-color: #F59E0B; background: rgba(245, 158, 11, 0.16); }
      .jk-mcb-lever {
        width: 34px;
        height: 46px;
        border-radius: 6px;
        background: #334155;
        position: relative;
        border: 1px solid #64748B;
      }
      .jk-mcb-lever::after {
        content: '';
        position: absolute;
        left: 4px;
        right: 4px;
        height: 18px;
        border-radius: 4px;
        background: #94A3B8;
        bottom: 4px;
        transition: transform 140ms ease, background 140ms ease;
      }
      .jk-mcb-sw.on .jk-mcb-lever::after {
        transform: translateY(-20px);
        background: #10B981;
      }
      .jk-mcb-sw.trip .jk-mcb-lever::after {
        transform: translateY(-10px);
        background: #F59E0B;
      }
      /* Mediasi */
      .jk-med-npc {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 12px;
        border-radius: 12px;
        background: #F8FAFC;
        border: 1px solid #E2E8F0;
        margin-bottom: 12px;
      }
      .jk-med-meters {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
        margin-bottom: 12px;
      }
      .jk-med-meter-box {
        padding: 8px 10px;
        border-radius: 10px;
        background: #F8FAFC;
        border: 1px solid #E2E8F0;
      }
      .jk-med-bar {
        height: 8px;
        border-radius: 999px;
        background: #E2E8F0;
        overflow: hidden;
        margin-top: 5px;
      }
      .jk-med-bar > div {
        height: 100%;
        border-radius: 999px;
        transition: width 260ms ease;
      }
      .jk-med-options {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .jk-med-opt {
        text-align: left;
        padding: 11px 13px;
        border-radius: 10px;
        border: 1.5px solid #CBD5E1;
        background: #FFFFFF;
        color: #0F172A;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        line-height: 1.35;
        transition: border-color 140ms ease, background 140ms ease, transform 100ms ease;
      }
      .jk-med-opt:hover:not(:disabled) {
        border-color: #0F766E;
        background: #F0FDFA;
        transform: translateX(2px);
      }
      /* Antrean */
      .jk-queue-dots {
        display: flex;
        gap: 6px;
        margin-bottom: 10px;
      }
      .jk-queue-dot {
        flex: 1;
        height: 8px;
        border-radius: 999px;
        background: #E2E8F0;
      }
      .jk-queue-dot.done { background: #10B981; }
      .jk-queue-dot.miss { background: #EF4444; }
      .jk-queue-dot.active { background: #F59E0B; }
      .jk-queue-ticket {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 14px;
        border-radius: 12px;
        background: #FFFBEB;
        border: 1.5px solid #FDE68A;
        margin-bottom: 12px;
      }
      .jk-queue-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 10px;
      }
      .jk-queue-btn {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px;
        border-radius: 12px;
        border: 1.5px solid #CBD5E1;
        background: #FFFFFF;
        color: #0F172A;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        transition: transform 110ms ease, border-color 120ms ease, background 120ms ease;
      }
      .jk-queue-btn:hover {
        border-color: #0F766E;
        background: #F8FAFC;
        transform: translateY(-1px);
      }
      .jk-queue-icon {
        width: 36px;
        height: 36px;
        border-radius: 9px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #FFFFFF;
        flex-shrink: 0;
      }
      /* Result Screen */
      .jk-mg-result {
        text-align: center;
        padding: 10px 6px 4px;
      }
      .jk-mg-grade {
        width: 78px;
        height: 78px;
        margin: 0 auto 10px;
        border-radius: 20px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-weight: 900;
        color: #FFFFFF;
        box-shadow: 0 12px 24px rgba(15, 23, 42, 0.18);
      }
      .jk-mg-grade.grade-S { background: linear-gradient(135deg, #D97706, #F59E0B); }
      .jk-mg-grade.grade-A { background: linear-gradient(135deg, #0F766E, #10B981); }
      .jk-mg-grade.grade-B { background: linear-gradient(135deg, #334155, #64748B); }
      .jk-mg-rewards {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
        margin: 14px 0 16px;
      }
      .jk-mg-rew-box {
        padding: 10px 8px;
        border-radius: 10px;
        background: #F8FAFC;
        border: 1px solid #E2E8F0;
      }
      .jk-mg-rew-label {
        font-size: 11px;
        color: #64748B;
        font-weight: 700;
        text-transform: uppercase;
      }
      .jk-mg-rew-val {
        margin-top: 3px;
        font-size: 14px;
        font-weight: 800;
        color: #0F172A;
      }
      @media (max-width: 520px) {
        .jk-mcb-grid { grid-template-columns: repeat(2, 1fr); }
        .jk-mg-rewards { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  // ---------------------------------------------------------------------------
  // Resource / Lifecycle Manager (Prevents any leaked intervals or rAFs)
  // ---------------------------------------------------------------------------
  function createSession() {
    const intervals = [];
    const timeouts = [];
    const rafs = [];
    const cleanups = [];
    let closed = false;

    return {
      isClosed() { return closed; },
      setInterval(fn, ms) {
        const id = global.setInterval(() => { if (!closed) fn(); }, ms);
        intervals.push(id);
        return id;
      },
      setTimeout(fn, ms) {
        const id = global.setTimeout(() => { if (!closed) fn(); }, ms);
        timeouts.push(id);
        return id;
      },
      requestAnimationFrame(fn) {
        const id = global.requestAnimationFrame((ts) => { if (!closed) fn(ts); });
        rafs.push(id);
        return id;
      },
      onCleanup(fn) {
        cleanups.push(fn);
      },
      destroy() {
        if (closed) return;
        closed = true;
        intervals.forEach((id) => global.clearInterval(id));
        timeouts.forEach((id) => global.clearTimeout(id));
        rafs.forEach((id) => global.cancelAnimationFrame(id));
        cleanups.forEach((fn) => { try { fn(); } catch (_) {} });
        intervals.length = 0;
        timeouts.length = 0;
        rafs.length = 0;
        cleanups.length = 0;
      }
    };
  }

  function setupHiDPICanvas(canvas, logicalW, logicalH) {
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }

  function getCanvasPos(canvas, evt, logicalW, logicalH) {
    const rect = canvas.getBoundingClientRect();
    const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
    const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * logicalW,
      y: ((clientY - rect.top) / rect.height) * logicalH
    };
  }

  // ---------------------------------------------------------------------------
  // ENGINE 1: INSPEKSI & CARI OBJEK
  // ---------------------------------------------------------------------------
  function mountInspeksi(container, ev, session, finish) {
    const LOCATIONS = [
      {
        id: 'halaman', name: 'Halaman & Gerbang Kos', sky: '#BAE6FD', wall: '#FEF3C7', floor: '#CBD5E1', accent: '#D9532F',
        spots: ['Pot Tanaman', 'Motor Parkir', 'Jemuran Baju', 'Rak Sepatu', 'Tong Sampah', 'Bangku Teras'],
        targets: [
          { name: 'Kucing Oren', kind: 'cat', col: '#EA580C', clue: 'Terdengar suara mengeong pelan...' },
          { name: 'Kunci Gerbang Emas', kind: 'key', col: '#EAB308', clue: 'Ada kilauan logam di sekitar sini...' },
          { name: 'Dompet Penghuni', kind: 'item', col: '#78350F', clue: 'Jatuh saat terburu-buru berangkat!' }
        ]
      },
      {
        id: 'warung', name: 'Dapur & Warung Bu Sari', sky: '#FDE68A', wall: '#FFFBEB', floor: '#E7DCCB', accent: '#B45309',
        spots: ['Lemari Bumbu', 'Keranjang Sayur', 'Kulkas Minuman', 'Tumpukan Piring', 'Meja Kasir', 'Kolong Kompor'],
        targets: [
          { name: 'Anak Kucing Belang', kind: 'cat', col: '#475569', clue: 'Mengendus aroma ikan goreng!' },
          { name: 'Buku Resep Rahasia', kind: 'item', col: '#DC2626', clue: 'Sampul merah bertuliskan Sambal Bu Sari.' },
          { name: 'Kunci Laci Kasir', kind: 'key', col: '#CA8A04', clue: 'Sempat terselip saat jam makan siang.' }
        ]
      },
      {
        id: 'taman', name: 'Taman & Gazebo Kota', sky: '#93C5FD', wall: '#BBF7D0', floor: '#86EFAC', accent: '#15803D',
        spots: ['Semak Bunga', 'Kolam Mancur', 'Bangku Taman', 'Akar Pohon', 'Lampu Taman', 'Gazebo Kayu'],
        targets: [
          { name: 'Anak Anjing Hilang', kind: 'dog', col: '#92400E', clue: 'Ekornya terlihat bergoyang di balik dedaunan!' },
          { name: 'Burung Lovebird', kind: 'bird', col: '#16A34A', clue: 'Terdengar kicauan nyaring di dekat sini!' },
          { name: 'Kamera Wisatawan', kind: 'item', col: '#1E293B', clue: 'Tali kameranya menyembul sedikit.' }
        ]
      },
      {
        id: 'rooftop', name: 'Rooftop & Toren Lantai Atas', sky: '#7DD3FC', wall: '#E2E8F0', floor: '#94A3B8', accent: '#0284C7',
        spots: ['Toren Air', 'Outdoor AC', 'Jemuran Selimut', 'Pot Kaktus', 'Tangga Besi', 'Sofa Santai'],
        targets: [
          { name: 'Drone Nyangkut', kind: 'item', col: '#0284C7', clue: 'Lampu LED biru berkedip pelan!' },
          { name: 'Kucing Oren Santai', kind: 'cat', col: '#EA580C', clue: 'Lagi berjemur di tempat yang hangat.' },
          { name: 'Pipa Rembes Utama', kind: 'key', col: '#0369A1', clue: 'Ada tetesan air dingin dari sambungan!' }
        ]
      },
      {
        id: 'lorong', name: 'Lorong Kamar & Gudang', sky: '#CBD5E1', wall: '#F8FAFC', floor: '#D6D3D1', accent: '#4F46E5',
        spots: ['Kardus Pindahan', 'Rak Helm', 'Dispenser Galon', 'Lemari Linen', 'Panel Meteran', 'Sepeda Lipat'],
        targets: [
          { name: 'Paket Kurir Nyelip', kind: 'item', col: '#B45309', clue: 'Kardus kecil berstiker Fragile.' },
          { name: 'Kunci Master Kos', kind: 'key', col: '#EAB308', clue: 'Gantungan merah bertuliskan MASTER.' },
          { name: 'Hamster Penghuni', kind: 'dog', col: '#D97706', clue: 'Terdengar suara mengunyah kuaci!' }
        ]
      },
      {
        id: 'pantai', name: 'Dermaga Pantai Tepi Damai', sky: '#BAE6FD', wall: '#FEF3C7', floor: '#F3DFB6', accent: '#0F766E',
        spots: ['Perahu Nelayan', 'Payung Pantai', 'Pohon Kelapa', 'Kotak Umpan', 'Jembatan Kayu', 'Kursi Pantai'],
        targets: [
          { name: 'Kura-Kura Pantai', kind: 'bird', col: '#15803D', clue: 'Ada jejak kaki kecil di atas pasir!' },
          { name: 'Jam Tangan Jatuh', kind: 'key', col: '#F59E0B', clue: 'Memantulkan cahaya matahari sore.' },
          { name: 'Botol Surat Tetangga', kind: 'item', col: '#0284C7', clue: 'Botol kaca berisi gulungan kertas.' }
        ]
      }
    ];

    const loc = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
    const target = loc.targets[Math.floor(Math.random() * loc.targets.length)];
    const secretIdx = Math.floor(Math.random() * 6);
    let timeLeft = 18;
    let tries = 0;
    let found = false;
    const checked = new Set();

    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
        <div>
          <strong style="font-size:0.94rem;color:#1e293b">Lokasi: ${loc.name}</strong>
          <div style="font-size:0.78rem;color:#475569">Cari <strong>${target.name}</strong> — ${target.clue}</div>
        </div>
        <span id="mg-ins-timer" style="font-weight:800;font-size:0.9rem;color:#dc2626;background:#fee2e2;padding:4px 10px;border-radius:999px">18 dtk</span>
      </div>
      <canvas id="mg-ins-canvas" width="520" height="250" style="width:100%;height:auto;border-radius:12px;border:2px solid #cbd5e1;cursor:pointer;display:block"></canvas>
      <div id="mg-ins-hint" style="margin-top:8px;font-size:0.8rem;font-weight:600;color:#0f766e;text-align:center">Klik objek di gambar untuk mengintip di baliknya!</div>
    `;

    const cv = container.querySelector('#mg-ins-canvas');
    const c = cv.getContext('2d');
    const spots = loc.spots.map((lbl, i) => ({
      idx: i,
      label: lbl,
      x: 44 + (i % 3) * 165,
      y: i < 3 ? 62 : 158,
      w: 112,
      h: 64
    }));

    function drawScene() {
      c.clearRect(0, 0, cv.width, cv.height);
      // Sky / upper wall & lower floor
      c.fillStyle = loc.sky; c.fillRect(0, 0, 520, 74);
      c.fillStyle = loc.wall; c.fillRect(0, 74, 520, 62);
      c.fillStyle = loc.floor; c.fillRect(0, 136, 520, 114);
      c.strokeStyle = 'rgba(15,23,42,0.12)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, 136); c.lineTo(520, 136); c.stroke();

      spots.forEach((sp, i) => {
        const isChecked = checked.has(i);
        const isSecret = i === secretIdx;
        // Shadow
        c.fillStyle = 'rgba(15,23,42,0.12)';
        c.beginPath(); c.ellipse(sp.x + sp.w / 2, sp.y + sp.h + 2, 46, 8, 0, 0, Math.PI * 2); c.fill();

        if (isChecked && isSecret) {
          // Draw revealed target!
          c.fillStyle = '#DCFCE7';
          c.strokeStyle = '#16A34A'; c.lineWidth = 3;
          c.beginPath(); c.roundRect(sp.x, sp.y, sp.w, sp.h, 10); c.fill(); c.stroke();
          const cx = sp.x + sp.w / 2, cy = sp.y + 28;
          c.fillStyle = target.col;
          if (target.kind === 'cat' || target.kind === 'dog') {
            c.beginPath(); c.ellipse(cx, cy + 5, 16, 10, 0, 0, Math.PI * 2); c.fill();
            c.beginPath(); c.arc(cx + 12, cy - 4, 9, 0, Math.PI * 2); c.fill();
          } else if (target.kind === 'bird') {
            c.beginPath(); c.ellipse(cx, cy + 2, 14, 10, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = '#FACC15'; c.beginPath(); c.moveTo(cx + 12, cy); c.lineTo(cx + 22, cy + 4); c.lineTo(cx + 12, cy + 7); c.fill();
          } else {
            c.beginPath(); c.roundRect(cx - 14, cy - 8, 28, 20, 5); c.fill();
          }
          c.fillStyle = '#15803D'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center';
          c.fillText(`Ketemu: ${target.name}!`, cx, sp.y + sp.h - 8);
        } else {
          // Object card with distinct shape silhouette
          c.fillStyle = isChecked ? '#E2E8F0' : '#FFFFFF';
          c.strokeStyle = isChecked ? '#94A3B8' : loc.accent;
          c.lineWidth = 2.2;
          c.beginPath(); c.roundRect(sp.x, sp.y, sp.w, sp.h, 10); c.fill(); c.stroke();

          // Distinct colored object icon block
          c.fillStyle = isChecked ? '#CBD5E1' : loc.accent;
          c.globalAlpha = isChecked ? 0.45 : 0.88;
          if (i % 3 === 0) { c.beginPath(); c.arc(sp.x + sp.w / 2, sp.y + 24, 13, 0, Math.PI * 2); c.fill(); }
          else if (i % 3 === 1) { c.beginPath(); c.roundRect(sp.x + sp.w / 2 - 18, sp.y + 13, 36, 20, 4); c.fill(); }
          else { c.beginPath(); c.moveTo(sp.x + sp.w / 2, sp.y + 10); c.lineTo(sp.x + sp.w / 2 + 18, sp.y + 34); c.lineTo(sp.x + sp.w / 2 - 18, sp.y + 34); c.closePath(); c.fill(); }
          c.globalAlpha = 1;

          c.fillStyle = isChecked ? '#64748B' : '#1E293B';
          c.font = 'bold 11.5px sans-serif'; c.textAlign = 'center';
          c.fillText(isChecked ? `${sp.label} (Kosong)` : sp.label, sp.x + sp.w / 2, sp.y + sp.h - 10);
        }
      });
    }
    drawScene();

    const timerId = setInterval(() => {
      if (found) return;
      timeLeft -= 1;
      const tEl = container.querySelector('#mg-ins-timer');
      if (tEl) tEl.textContent = `${timeLeft} dtk`;
      if (timeLeft <= 0) {
        clearInterval(timerId);
        finish({ grade: 'B', cashDelta: 65000, repDelta: 5, moodDelta: 2, summary: `Waktu habis di ${loc.name}, ${target.name} akhirnya muncul sendiri.` });
      }
    }, 1000);
    session.addCleanup(() => clearInterval(timerId));

    cv.addEventListener('click', (e) => {
      if (found) return;
      const rect = cv.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (cv.width / rect.width);
      const my = (e.clientY - rect.top) * (cv.height / rect.height);
      const hit = spots.find(sp => mx >= sp.x && mx <= sp.x + sp.w && my >= sp.y && my <= sp.y + sp.h);
      if (!hit || checked.has(hit.idx)) return;
      checked.add(hit.idx);
      tries += 1;

      if (hit.idx === secretIdx) {
        found = true;
        clearInterval(timerId);
        if (global.JKAudio) global.JKAudio.sfx('success');
        drawScene();
        const grade = tries <= 2 ? 'S' : tries <= 4 ? 'A' : 'B';
        const cash = grade === 'S' ? 240000 : grade === 'A' ? 165000 : 100000;
        const rep = grade === 'S' ? 18 : grade === 'A' ? 12 : 7;
        setTimeout(() => finish({ grade, cashDelta: cash, repDelta: rep, moodDelta: 6, summary: `${target.name} ditemukan di balik ${hit.label} (${loc.name})!` }), 650);
      } else {
        if (global.JKAudio) global.JKAudio.sfx('click');
        drawScene();
        const secretSp = spots[secretIdx];
        const dist = Math.hypot(hit.x - secretSp.x, hit.y - secretSp.y);
        const hEl = container.querySelector('#mg-ins-hint');
        if (hEl) {
          hEl.textContent = dist < 180
            ? `Kosong di ${hit.label} — tapi SANGAT DEKAT dengan ${target.name}!`
            : `Kosong di ${hit.label} — coba cek sisi lain di ${loc.name}.`;
        }
      }
    });
  }

  function mountPerbaikan(container, ev, session, finish) {
    if (ev.variant === 'pipa') {
      mountPerbaikanPipa(container, ev, session, finish);
      return;
    }

    // Variant: Panel Listrik MCB
    const switches = [
      { id: 'lt1',   label: 'Kamar Lt.1',   amp: 4, state: 'trip' },
      { id: 'lt2',   label: 'Kamar Lt.2',   amp: 4, state: 'off' },
      { id: 'pompa', label: 'Pompa Air',    amp: 5, state: 'trip' },
      { id: 'wifi',  label: 'Router Wi-Fi', amp: 2, state: 'on' },
      { id: 'teras', label: 'Lampu Teras',  amp: 2, state: 'off' },
      { id: 'ac',    label: 'AC Koridor',   amp: 6, state: 'on' }
    ];
    const targetMin = 14;
    const targetMax = 16;
    const maxAmp = 22;
    let clicks = 0;
    let done = false;

    container.innerHTML = `
      <p class="jk-mg-sub">${escapeHtml(ev.subtitle)} Reset saklar kuning (TRIP) dan atur beban ke zona hijau (<strong>${targetMin}A – ${targetMax}A</strong>).</p>
      <div class="jk-mcb-box">
        <div class="jk-mcb-meter">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:700">
            <span>${iconSVG('bolt', '#F59E0B', 16)} Beban Panel MCB</span>
            <span id="jk-mcb-readout">8A / Target ${targetMin}–${targetMax}A</span>
          </div>
          <div class="jk-mcb-bar">
            <div class="jk-mcb-zone" style="left:${(targetMin / maxAmp) * 100}%;width:${((targetMax - targetMin) / maxAmp) * 100}%"></div>
            <div class="jk-mcb-fill" id="jk-mcb-fill" style="width:0%"></div>
          </div>
        </div>
        <div class="jk-mcb-grid" id="jk-mcb-grid"></div>
      </div>
      <div class="jk-mg-status-bar">
        <span id="jk-mcb-msg">Reset saklar TRIP (kuning) dan seimbangkan arus listrik.</span>
        <span class="jk-mg-pill-stat" id="jk-mcb-trips">TRIP: 2</span>
      </div>
    `;

    const grid = container.querySelector('#jk-mcb-grid');
    const fillEl = container.querySelector('#jk-mcb-fill');
    const readoutEl = container.querySelector('#jk-mcb-readout');
    const msgEl = container.querySelector('#jk-mcb-msg');
    const tripsEl = container.querySelector('#jk-mcb-trips');

    function renderPanel() {
      const totalAmp = switches.reduce((s, sw) => s + (sw.state === 'on' ? sw.amp : 0), 0);
      const trips = switches.filter((sw) => sw.state === 'trip').length;
      const pct = clamp((totalAmp / maxAmp) * 100, 0, 100);
      fillEl.style.width = pct + '%';
      if (totalAmp > targetMax) {
        fillEl.style.background = '#EF4444';
      } else if (totalAmp >= targetMin && trips === 0) {
        fillEl.style.background = '#10B981';
      } else {
        fillEl.style.background = '#38BDF8';
      }
      readoutEl.textContent = `${totalAmp}A / Target ${targetMin}–${targetMax}A`;
      tripsEl.textContent = `TRIP: ${trips}`;

      grid.innerHTML = switches.map((sw, idx) => `
        <button type="button" class="jk-mcb-sw ${sw.state}" data-idx="${idx}">
          <div class="jk-mcb-lever"></div>
          <div style="font-size:12px;font-weight:700">${escapeHtml(sw.label)}</div>
          <div style="font-size:11px;color:${sw.state === 'trip' ? '#FCD34D' : '#94A3B8'}">${sw.amp}A · ${sw.state.toUpperCase()}</div>
        </button>
      `).join('');

      if (!done && trips === 0 && totalAmp >= targetMin && totalAmp <= targetMax) {
        done = true;
        sfx('success');
        msgEl.textContent = 'Panel MCB stabil di zona hijau! Listrik kos kembali normal.';
        session.setTimeout(() => {
          finish({
            won: true,
            perfect: clicks <= 6,
            summary: `Panel MCB seimbang di ${totalAmp}A dalam ${clicks} klik.`
          });
        }, 550);
      } else if (totalAmp > targetMax) {
        msgEl.textContent = 'Kelebihan beban! Matikan salah satu saklar besar.';
      } else if (trips > 0) {
        msgEl.textContent = `Masih ada ${trips} saklar TRIP yang perlu direset.`;
      } else {
        msgEl.textContent = 'Beban masih kurang, nyalakan saklar agar masuk zona hijau.';
      }
    }

    function onGridClick(e) {
      if (done || session.isClosed()) return;
      const btn = e.target.closest('.jk-mcb-sw');
      if (!btn) return;
      const sw = switches[Number(btn.dataset.idx)];
      if (!sw) return;
      clicks++;
      if (sw.state === 'trip') {
        sw.state = 'on';
        sfx('build');
      } else if (sw.state === 'on') {
        sw.state = 'off';
        sfx('click');
      } else {
        sw.state = 'on';
        sfx('click');
      }
      renderPanel();
    }

    grid.addEventListener('click', onGridClick);
    session.onCleanup(() => grid.removeEventListener('click', onGridClick));
    renderPanel();
  }

  // Variant B of Perbaikan: Sambung Pipa Air Bocor (4x3 rotatable pipe grid on Canvas)
  function mountPerbaikanPipa(container, ev, session, finish) {
    const W = 540, H = 280;
    container.innerHTML = `
      <p class="jk-mg-sub">${escapeHtml(ev.subtitle)}</p>
      <div class="jk-mg-canvas-wrap">
        <canvas id="jk-pipe-canvas" width="${W}" height="${H}"></canvas>
      </div>
      <div class="jk-mg-status-bar">
        <span id="jk-pipe-msg">Klik ubin pipa untuk memutar 90 derajat hingga tersambung hijau.</span>
        <span class="jk-mg-pill-stat" id="jk-pipe-moves">Putaran: 0</span>
      </div>
    `;

    const canvas = container.querySelector('#jk-pipe-canvas');
    const msgEl = container.querySelector('#jk-pipe-msg');
    const movesEl = container.querySelector('#jk-pipe-moves');
    const ctx = setupHiDPICanvas(canvas, W, H);

    // Ports bitmask: N=1, E=2, S=4, W=8
    // Types: 'I' (E+W=10), 'L' (E+S=6), 'T' (E+S+W=14)
    const BASE_MASK = { I: 10, L: 6, T: 14 };
    function rotateMask(mask, rot) {
      let m = mask;
      for (let i = 0; i < (rot % 4); i++) {
        let nm = 0;
        if (m & 1) nm |= 2;
        if (m & 2) nm |= 4;
        if (m & 4) nm |= 8;
        if (m & 8) nm |= 1;
        m = nm;
      }
      return m;
    }

    // Guaranteed solvable 4x3 layout: Start (0,1) W-in -> End (3,1) E-out
    // Path: (0,1) I -> (1,1) L(up/left? no: W+N) -> (1,0) L(S+E) -> (2,0) I(W+E) -> (3,0) L(W+S) -> (3,1) L(N+E)
    const COLS = 4, ROWS = 3;
    const grid = [
      [ { t: 'L', r: 1 }, { t: 'L', r: 2 }, { t: 'I', r: 1 }, { t: 'L', r: 3 } ],
      [ { t: 'I', r: 1 }, { t: 'L', r: 0 }, { t: 'T', r: 2 }, { t: 'L', r: 2 } ],
      [ { t: 'L', r: 0 }, { t: 'I', r: 0 }, { t: 'L', r: 1 }, { t: 'I', r: 1 } ]
    ];
    // Scramble initial rotations slightly while keeping solvable
    const tileW = 96, tileH = 74;
    const startX = (W - COLS * tileW) / 2;
    const startY = (H - ROWS * tileH) / 2;
    let moves = 0;
    let won = false;

    function computeFlow() {
      const visited = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
      const q = [];
      const startCell = grid[1][0];
      if (rotateMask(BASE_MASK[startCell.t], startCell.r) & 8) {
        visited[1][0] = true;
        q.push([1, 0]);
      }
      const dirs = [
        { dr: -1, dc: 0, out: 1, opp: 4 },
        { dr: 0,  dc: 1, out: 2, opp: 8 },
        { dr: 1,  dc: 0, out: 4, opp: 1 },
        { dr: 0,  dc: -1, out: 8, opp: 2 }
      ];
      while (q.length) {
        const [r, c] = q.shift();
        const m = rotateMask(BASE_MASK[grid[r][c].t], grid[r][c].r);
        for (const d of dirs) {
          if (!(m & d.out)) continue;
          const nr = r + d.dr, nc = c + d.dc;
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || visited[nr][nc]) continue;
          const nm = rotateMask(BASE_MASK[grid[nr][nc].t], grid[nr][nc].r);
          if (nm & d.opp) {
            visited[nr][nc] = true;
            q.push([nr, nc]);
          }
        }
      }
      const endMask = rotateMask(BASE_MASK[grid[1][3].t], grid[1][3].r);
      const reached = visited[1][3] && Boolean(endMask & 2);
      return { visited, reached };
    }

    function drawPipeTile(r, c, filled) {
      const x = startX + c * tileW;
      const y = startY + r * tileH;
      const cx = x + tileW / 2;
      const cy = y + tileH / 2;
      const m = rotateMask(BASE_MASK[grid[r][c].t], grid[r][c].r);

      ctx.fillStyle = filled ? '#ECFDF5' : '#FFFFFF';
      ctx.strokeStyle = filled ? '#10B981' : '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x + 4, y + 4, tileW - 8, tileH - 8, 10);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = filled ? '#059669' : '#64748B';
      ctx.lineWidth = 14;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      if (m & 1) { ctx.moveTo(cx, cy); ctx.lineTo(cx, y + 4); }
      if (m & 2) { ctx.moveTo(cx, cy); ctx.lineTo(x + tileW - 4, cy); }
      if (m & 4) { ctx.moveTo(cx, cy); ctx.lineTo(cx, y + tileH - 4); }
      if (m & 8) { ctx.moveTo(cx, cy); ctx.lineTo(x + 4, cy); }
      ctx.stroke();

      // Inner water highlight
      if (filled) {
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 6;
        ctx.beginPath();
        if (m & 1) { ctx.moveTo(cx, cy); ctx.lineTo(cx, y + 4); }
        if (m & 2) { ctx.moveTo(cx, cy); ctx.lineTo(x + tileW - 4, cy); }
        if (m & 4) { ctx.moveTo(cx, cy); ctx.lineTo(cx, y + tileH - 4); }
        if (m & 8) { ctx.moveTo(cx, cy); ctx.lineTo(x + 4, cy); }
        ctx.stroke();
      }

      // Center joint bolt
      ctx.fillStyle = filled ? '#047857' : '#475569';
      ctx.beginPath();
      ctx.arc(cx, cy, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(0, 0, W, H);

      const { visited, reached } = computeFlow();

      // Left Inlet (Pompa)
      const inY = startY + 1 * tileH + tileH / 2;
      ctx.fillStyle = '#0F766E';
      ctx.beginPath(); ctx.roundRect(12, inY - 22, 56, 44, 8); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('POMPA', 40, inY + 4);
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(68, inY); ctx.lineTo(startX + 4, inY); ctx.stroke();

      // Right Outlet (Tangki)
      const outX = startX + COLS * tileW;
      ctx.fillStyle = reached ? '#10B981' : '#334155';
      ctx.beginPath(); ctx.roundRect(outX + 12, inY - 22, 56, 44, 8); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('TANGKI', outX + 40, inY + 4);
      ctx.strokeStyle = reached ? '#10B981' : '#94A3B8';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(outX - 4, inY); ctx.lineTo(outX + 12, inY); ctx.stroke();

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          drawPipeTile(r, c, visited[r][c]);
        }
      }

      if (reached && !won) {
        won = true;
        sfx('success');
        msgEl.textContent = 'Aliran pipa tersambung sempurna ke tangki kos!';
        session.setTimeout(() => {
          finish({
            won: true,
            perfect: moves <= 8,
            summary: `Sambungan pipa air selesai dalam ${moves} putaran.`
          });
        }, 550);
      }
    }

    function onPointerDown(e) {
      if (won || session.isClosed()) return;
      const pos = getCanvasPos(canvas, e, W, H);
      const c = Math.floor((pos.x - startX) / tileW);
      const r = Math.floor((pos.y - startY) / tileH);
      if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
        grid[r][c].r = (grid[r][c].r + 1) % 4;
        moves++;
        movesEl.textContent = `Putaran: ${moves}`;
        sfx('click');
        draw();
      }
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    session.onCleanup(() => canvas.removeEventListener('pointerdown', onPointerDown));
    draw();
  }

  // ---------------------------------------------------------------------------
  // ENGINE 3: MEDIASI & NEGOSIASI WARGA
  // ---------------------------------------------------------------------------
  // === ARCADE ENGINE: TENANGKAN WARGA (LIVE TIMING SWEET-SPOT BAR, BUKAN KUIS ABC!) ===
  function mountMediasi(container, ev, session, finish) {
    let hits = 0;
    const goal = 4;
    let pos = 0.1;
    let dir = 1;
    let speed = 1.15;
    let zoneStart = 0.36;
    let zoneW = 0.24;
    let done = false;
    let flash = 0;

    container.innerHTML = `
      <p class="jk-mg-sub">${escapeHtml(ev.subtitle || 'Tekan tombol TENANGKAN tepat saat jarum berada di zona hijau!')}</p>
      <canvas id="jk-med-cv" width="520" height="200" style="width:100%;height:auto;border-radius:12px;border:2px solid #cbd5e1;display:block;cursor:pointer"></canvas>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:10px">
        <span id="jk-med-stat" style="font-size:0.84rem;font-weight:700;color:#0f766e">Berhasil: 0 / ${goal}</span>
        <button type="button" id="jk-med-btn" style="flex:1;max-width:240px;padding:11px 16px;border:none;border-radius:12px;background:#ea580c;color:#fff;font-weight:800;font-size:0.95rem;cursor:pointer;box-shadow:0 3px 0 #9a3412">TENANGKAN! (Spasi / Tap)</button>
      </div>
    `;

    const cv = container.querySelector('#jk-med-cv');
    const c = cv.getContext('2d');
    const statEl = container.querySelector('#jk-med-stat');
    const btn = container.querySelector('#jk-med-btn');

    function attempt() {
      if (done) return;
      if (pos >= zoneStart && pos <= zoneStart + zoneW) {
        hits += 1;
        flash = 1;
        sfx('coin');
        speed = Math.min(2.1, speed + 0.22);
        zoneStart = 0.15 + Math.random() * 0.58;
        zoneW = Math.max(0.16, zoneW - 0.02);
        if (statEl) statEl.textContent = `Berhasil: ${hits} / ${goal}`;
        if (hits >= goal) {
          done = true;
          sfx('success');
          session.setTimeout(() => finish({ won: true, perfect: true, summary: 'Negosiasi berjalan mulus & warga langsung sepakat!' }), 350);
        }
      } else {
        flash = -1;
        sfx('warn');
      }
    }

    btn.addEventListener('click', attempt);
    cv.addEventListener('pointerdown', attempt);
    const onKey = (e) => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); attempt(); } };
    window.addEventListener('keydown', onKey);
    session.onCleanup(() => window.removeEventListener('keydown', onKey));

    let last = performance.now();
    function loop(now) {
      if (done) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      pos += dir * speed * dt;
      if (pos >= 1) { pos = 1; dir = -1; }
      if (pos <= 0) { pos = 0; dir = 1; }
      if (flash !== 0) flash *= 0.88;

      c.clearRect(0, 0, 520, 200);
      c.fillStyle = flash > 0.15 ? '#DCFCE7' : flash < -0.15 ? '#FEE2E2' : '#F8FAFC';
      c.fillRect(0, 0, 520, 200);

      // Visual calming tension faces
      c.fillStyle = '#1E293B'; c.font = 'bold 14px sans-serif'; c.textAlign = 'center';
      c.fillText(hits < 2 ? 'Suasana Tegang — Tahan Emosi di Zona Hijau!' : 'Hampir Sepakat — Satu Kali Lagi!', 260, 42);

      // Bar track
      const bx = 40, by = 92, bw = 440, bh = 38;
      c.fillStyle = '#E2E8F0'; c.beginPath(); c.roundRect(bx, by, bw, bh, 19); c.fill();
      // Sweet spot green zone
      c.fillStyle = '#22C55E'; c.beginPath(); c.roundRect(bx + bw * zoneStart, by, bw * zoneW, bh, 12); c.fill();
      // Moving needle
      const nx = bx + bw * pos;
      c.fillStyle = '#0F172A'; c.beginPath(); c.roundRect(nx - 6, by - 10, 12, bh + 20, 6); c.fill();
      c.fillStyle = '#FACC15'; c.beginPath(); c.arc(nx, by + bh / 2, 4, 0, Math.PI * 2); c.fill();

      // Progress pips
      for (let i = 0; i < goal; i++) {
        c.beginPath(); c.arc(200 + i * 40, 166, 9, 0, Math.PI * 2);
        c.fillStyle = i < hits ? '#16A34A' : '#CBD5E1'; c.fill();
      }
      session.requestAnimationFrame(loop);
    }
    session.requestAnimationFrame(loop);
  }

  // === ARCADE ENGINE: CONVEYOR SERVE & CATCH (TAP PESANAN YANG LEWAT DI ZONA HIJAU!) ===
  function mountAntrean(container, ev, session, finish) {
    const itemsPool = (Array.isArray(ev.choices) && ev.choices.length > 0)
      ? ev.choices.map(x => x.label)
      : ['Kopi Susu', 'Mie Telur', 'Air Mineral', 'Token PLN'];
    let targetItem = itemsPool[Math.floor(Math.random() * itemsPool.length)];
    let served = 0;
    const goal = 5;
    let combo = 0;
    let done = false;
    const belt = [];
    let spawnAcc = 0;

    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
        <span style="font-size:0.86rem;font-weight:700;color:#1e293b">Pesanan Pelanggan: <strong id="jk-conv-target" style="color:#ea580c;background:#fff7ed;padding:3px 9px;border-radius:8px;border:1.5px solid #fb923c">${targetItem}</strong></span>
        <span id="jk-conv-score" style="font-size:0.84rem;font-weight:800;color:#15803d">Tersaji: 0 / ${goal}</span>
      </div>
      <canvas id="jk-conv-cv" width="520" height="220" style="width:100%;height:auto;border-radius:12px;border:2px solid #cbd5e1;display:block;cursor:pointer"></canvas>
      <div style="margin-top:6px;font-size:0.78rem;color:#64748b;text-align:center">Klik langsung kotak pesanan yang cocok saat melintas di meja konveyor!</div>
    `;

    const cv = container.querySelector('#jk-conv-cv');
    const c = cv.getContext('2d');
    const tgtEl = container.querySelector('#jk-conv-target');
    const scEl = container.querySelector('#jk-conv-score');
    const cols = ['#EA580C', '#0284C7', '#16A34A', '#9333EA'];

    function spawnCard() {
      const want = Math.random() < 0.48 ? targetItem : itemsPool[Math.floor(Math.random() * itemsPool.length)];
      const ci = itemsPool.indexOf(want);
      belt.push({ label: want, x: -110, y: 74 + (belt.length % 2) * 66, w: 112, h: 48, speed: 125 + served * 16, col: cols[Math.max(0, ci) % cols.length] });
    }
    spawnCard();

    cv.addEventListener('pointerdown', (e) => {
      if (done) return;
      const rect = cv.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (cv.width / rect.width);
      const my = (e.clientY - rect.top) * (cv.height / rect.height);
      for (let i = belt.length - 1; i >= 0; i--) {
        const it = belt[i];
        if (mx >= it.x && mx <= it.x + it.w && my >= it.y && my <= it.y + it.h) {
          if (it.label === targetItem) {
            belt.splice(i, 1);
            served += 1; combo += 1;
            sfx('coin');
            if (scEl) scEl.textContent = `Tersaji: ${served} / ${goal} (Combo x${combo})`;
            targetItem = itemsPool[Math.floor(Math.random() * itemsPool.length)];
            if (tgtEl) tgtEl.textContent = targetItem;
            if (served >= goal) {
              done = true; sfx('success');
              session.setTimeout(() => finish({ won: true, perfect: combo >= 4, summary: `Mantap! ${served} pesanan tersaji kilat di konveyor!` }), 300);
            }
          } else {
            combo = 0; sfx('warn');
            belt.splice(i, 1);
          }
          break;
        }
      }
    });

    let last = performance.now();
    function loop(now) {
      if (done) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      spawnAcc += dt;
      if (spawnAcc >= 0.85) { spawnAcc = 0; spawnCard(); }

      c.clearRect(0, 0, 520, 220);
      c.fillStyle = '#FFFBEB'; c.fillRect(0, 0, 520, 220);
      // Conveyor belt tracks
      c.fillStyle = '#334155'; c.fillRect(0, 66, 520, 64); c.fillRect(0, 134, 520, 64);
      c.strokeStyle = '#64748B'; c.setLineDash([14, 10]); c.lineDashOffset = -(now * 0.08);
      c.beginPath(); c.moveTo(0, 98); c.lineTo(520, 98); c.moveTo(0, 166); c.lineTo(520, 166); c.stroke();
      c.setLineDash([]);

      for (let i = belt.length - 1; i >= 0; i--) {
        const it = belt[i];
        it.x += it.speed * dt;
        if (it.x > 540) { belt.splice(i, 1); continue; }
        const isMatch = it.label === targetItem;
        c.fillStyle = '#FFFFFF';
        c.strokeStyle = isMatch ? '#FACC15' : it.col;
        c.lineWidth = isMatch ? 3.5 : 2;
        c.beginPath(); c.roundRect(it.x, it.y, it.w, it.h, 10); c.fill(); c.stroke();
        c.fillStyle = it.col; c.fillRect(it.x + 6, it.y + 8, 8, it.h - 16);
        c.fillStyle = '#0F172A'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center';
        c.fillText(it.label, it.x + it.w / 2 + 4, it.y + 29);
      }
      session.requestAnimationFrame(loop);
    }
    session.requestAnimationFrame(loop);
  }

  // === NEW 60 FPS ARCADE ENGINE: NGOJEK ANTAR PENGHUNI & PAKET (3-LANE DODGE & COINS!) ===
  function mountOjek(container, ev, session, finish) {
    let lane = 1; // 0 = kiri, 1 = tengah, 2 = kanan
    let bikeX = 260;
    let dist = 0;
    const goalDist = 420;
    let coins = 0;
    let hits = 0;
    let shake = 0;
    let done = false;
    const objs = [];
    let spawnT = 0;
    const laneXs = [155, 260, 365];

    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;flex-wrap:wrap;gap:6px">
        <span style="font-size:0.84rem;font-weight:700;color:#15803d" id="jk-oj-dist">Jarak: 0 / ${goalDist}m</span>
        <span style="font-size:0.84rem;font-weight:800;color:#b45309" id="jk-oj-coin">Koin: 0 · Tabrak: 0</span>
      </div>
      <canvas id="jk-oj-cv" width="520" height="270" style="width:100%;height:auto;border-radius:12px;border:2px solid #334155;display:block;touch-action:none"></canvas>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">
        <button type="button" id="jk-oj-left" style="padding:10px;border:none;border-radius:10px;background:#1e293b;color:#fff;font-weight:800;font-size:0.9rem;cursor:pointer">&larr; Belok Kiri (A)</button>
        <button type="button" id="jk-oj-right" style="padding:10px;border:none;border-radius:10px;background:#1e293b;color:#fff;font-weight:800;font-size:0.9rem;cursor:pointer">Belok Kanan (D) &rarr;</button>
      </div>
    `;

    const cv = container.querySelector('#jk-oj-cv');
    const c = cv.getContext('2d');
    const distEl = container.querySelector('#jk-oj-dist');
    const coinEl = container.querySelector('#jk-oj-coin');

    const moveL = () => { if (!done && lane > 0) { lane -= 1; sfx('click'); } };
    const moveR = () => { if (!done && lane < 2) { lane += 1; sfx('click'); } };
    container.querySelector('#jk-oj-left').addEventListener('click', moveL);
    container.querySelector('#jk-oj-right').addEventListener('click', moveR);
    cv.addEventListener('pointerdown', (e) => {
      const rect = cv.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width;
      if (rx < 0.5) moveL(); else moveR();
    });
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') moveL();
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moveR();
    };
    window.addEventListener('keydown', onKey);
    session.onCleanup(() => window.removeEventListener('keydown', onKey));

    let last = performance.now();
    let roadOff = 0;
    function loop(now) {
      if (done) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const spd = 210 + (dist / goalDist) * 85;
      roadOff = (roadOff + spd * dt) % 40;
      dist += dt * 26;
      bikeX += (laneXs[lane] - bikeX) * Math.min(1, dt * 16);
      if (shake > 0) shake = Math.max(0, shake - dt * 18);

      spawnT += dt;
      if (spawnT >= 0.62) {
        spawnT = 0;
        const l = Math.floor(Math.random() * 3);
        const isCoin = Math.random() < 0.46;
        objs.push({ lane: l, x: laneXs[l], y: -32, kind: isCoin ? 'coin' : (Math.random() < 0.5 ? 'car' : 'hole') });
      }

      if (distEl) distEl.textContent = `Jarak: ${Math.min(goalDist, Math.floor(dist))} / ${goalDist}m`;
      if (dist >= goalDist) {
        done = true; sfx('success');
        const bonusCash = 120000 + coins * 25000;
        session.setTimeout(() => finish({
          won: true,
          perfect: hits === 0,
          cashDelta: bonusCash,
          repDelta: hits === 0 ? 18 : 10,
          summary: `Sampai tujuan! Dapat ${coins} koin bonus & ${hits === 0 ? 'mulus tanpa tabrak!' : hits + ' kali senggol.'}`
        }), 320);
        return;
      }

      c.save();
      if (shake > 0) c.translate((Math.random() - 0.5) * shake * 6, (Math.random() - 0.5) * shake * 4);
      // Grass shoulders & 3-lane Indonesian asphalt road
      c.fillStyle = '#86EFAC'; c.fillRect(0, 0, 520, 270);
      c.fillStyle = '#334155'; c.fillRect(100, 0, 320, 270);
      c.fillStyle = '#F8FAFC'; c.fillRect(102, 0, 5, 270); c.fillRect(413, 0, 5, 270);
      // Scrolling lane dashes
      c.fillStyle = '#FACC15';
      for (let y = -40 + roadOff; y < 270; y += 40) {
        c.fillRect(206, y, 4, 22);
        c.fillRect(310, y, 4, 22);
      }
      // Side trees scrolling
      for (let y = -40 + roadOff; y < 290; y += 64) {
        c.fillStyle = '#15803D';
        c.beginPath(); c.arc(52, y, 18, 0, Math.PI * 2); c.arc(468, y + 22, 18, 0, Math.PI * 2); c.fill();
      }

      // Update & draw obstacles / coins
      for (let i = objs.length - 1; i >= 0; i--) {
        const o = objs[i];
        o.y += spd * dt;
        if (o.y > 295) { objs.splice(i, 1); continue; }

        if (o.kind === 'coin') {
          c.fillStyle = '#FACC15'; c.strokeStyle = '#A16207'; c.lineWidth = 2;
          c.beginPath(); c.arc(o.x, o.y, 12, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = '#713F12'; c.font = 'bold 11px sans-serif'; c.textAlign = 'center'; c.fillText('Rp', o.x, o.y + 4);
        } else if (o.kind === 'car') {
          c.fillStyle = '#DC2626'; c.beginPath(); c.roundRect(o.x - 22, o.y - 24, 44, 48, 8); c.fill();
          c.fillStyle = '#BAE6FD'; c.fillRect(o.x - 16, o.y - 12, 32, 14);
          c.fillStyle = '#FEF08A'; c.fillRect(o.x - 18, o.y + 18, 8, 5); c.fillRect(o.x + 10, o.y + 18, 8, 5);
        } else {
          c.fillStyle = '#0F172A'; c.beginPath(); c.ellipse(o.x, o.y, 20, 11, 0, 0, Math.PI * 2); c.fill();
          c.strokeStyle = '#F59E0B'; c.lineWidth = 2; c.stroke();
        }

        // Collision check with player Ojol at y=214
        if (Math.abs(o.y - 214) < 26 && Math.abs(o.x - bikeX) < 26) {
          objs.splice(i, 1);
          if (o.kind === 'coin') {
            coins += 1; sfx('coin');
          } else {
            hits += 1; shake = 1.6; sfx('warn');
          }
          if (coinEl) coinEl.textContent = `Koin: ${coins} · Tabrak: ${hits}`;
        }
      }

      // Player Motor Ojol Hijau!
      c.fillStyle = '#0F172A'; c.beginPath(); c.roundRect(bikeX - 11, 194, 22, 40, 7); c.fill();
      c.fillStyle = '#16A34A'; c.beginPath(); c.roundRect(bikeX - 14, 204, 28, 20, 7); c.fill();
      c.fillStyle = '#15803D'; c.beginPath(); c.arc(bikeX, 212, 9, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FACC15'; c.fillRect(bikeX - 5, 192, 10, 4); // headlight
      c.restore();

      session.requestAnimationFrame(loop);
    }
    session.requestAnimationFrame(loop);
  }

  function mountTataRuang(container, ev, session, finish) {
    const W = 540, H = 300;
    const isParkir = ev.variant !== 'kamar';
    container.innerHTML = `
      <p class="jk-mg-sub">${escapeHtml(ev.subtitle)}</p>
      <div class="jk-mg-canvas-wrap">
        <canvas id="jk-tata-canvas" width="${W}" height="${H}"></canvas>
      </div>
      <div class="jk-mg-status-bar">
        <span id="jk-tata-msg">Klik item yang berantakan untuk merapikannya ke zona hijau!</span>
        <span class="jk-mg-pill-stat" id="jk-tata-count">Rapi: 0 / 5</span>
      </div>
    `;

    const canvas = container.querySelector('#jk-tata-canvas');
    const msgEl = container.querySelector('#jk-tata-msg');
    const countEl = container.querySelector('#jk-tata-count');
    const ctx = setupHiDPICanvas(canvas, W, H);

    const items = isParkir ? [
      { label: 'M1', color: '#1D4ED8', x: 52,  y: 196, ang: 0.45,  tx: 56,  ty: 62,  tang: 0, placed: false },
      { label: 'M2', color: '#DC2626', x: 162, y: 210, ang: -0.52, tx: 148, ty: 62,  tang: 0, placed: false },
      { label: 'M3', color: '#0F766E', x: 266, y: 190, ang: 0.38,  tx: 240, ty: 62,  tang: 0, placed: false },
      { label: 'M4', color: '#D97706', x: 368, y: 214, ang: -0.4,  tx: 332, ty: 62,  tang: 0, placed: false },
      { label: 'M5', color: '#475569', x: 454, y: 186, ang: 0.55,  tx: 424, ty: 62,  tang: 0, placed: false }
    ] : [
      { label: 'Kasur',  color: '#1D4ED8', x: 58,  y: 195, ang: 0.3,   tx: 54,  ty: 58,  tang: 0, placed: false },
      { label: 'Meja',   color: '#92400E', x: 170, y: 212, ang: -0.42, tx: 152, ty: 58,  tang: 0, placed: false },
      { label: 'Lemari', color: '#B45309', x: 274, y: 188, ang: 0.35,  tx: 250, ty: 58,  tang: 0, placed: false },
      { label: 'Kipas',  color: '#0284C7', x: 374, y: 210, ang: -0.35, tx: 348, ty: 58,  tang: 0, placed: false },
      { label: 'Karpet', color: '#0F766E', x: 452, y: 186, ang: 0.48,  tx: 446, ty: 58,  tang: 0, placed: false }
    ];

    let placedCount = 0;
    let done = false;

    function draw() {
      ctx.clearRect(0, 0, W, H);
      // Floor background
      ctx.fillStyle = isParkir ? '#CBD5E1' : '#FEF3C7';
      ctx.fillRect(0, 0, W, H);

      // Canopy / Target Zone header
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.fillRect(24, 24, W - 48, 108);
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.strokeRect(24, 24, W - 48, 108);
      ctx.setLineDash([]);

      ctx.fillStyle = '#065F46';
      ctx.font = '800 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(isParkir ? 'ZONA KANOPI PARKIR RAPI' : 'ZONA TATA KAMAR VIP', 34, 42);

      // Target slots
      items.forEach((it) => {
        ctx.save();
        ctx.fillStyle = it.placed ? 'rgba(16, 185, 129, 0.22)' : 'rgba(255, 255, 255, 0.65)';
        ctx.strokeStyle = it.placed ? '#059669' : '#34D399';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(it.tx - 30, it.ty - 10, 60, 68, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#047857';
        ctx.font = '700 10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(it.label, it.tx, it.ty + 52);
        ctx.restore();
      });

      // Animate & draw items
      items.forEach((it) => {
        if (it.placed) {
          it.x += (it.tx - it.x) * 0.22;
          it.y += ((it.ty + 22) - it.y) * 0.22;
          it.ang += (it.tang - it.ang) * 0.22;
        }
        ctx.save();
        ctx.translate(it.x, it.y);
        ctx.rotate(it.ang);

        // Shadow
        ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
        ctx.beginPath();
        ctx.roundRect(-24, -22, 48, 48, 8);
        ctx.fill();

        if (isParkir) {
          // Top-down scooter
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(-6, -24, 12, 48);
          ctx.fillStyle = it.color;
          ctx.beginPath();
          ctx.roundRect(-14, -18, 28, 36, 9);
          ctx.fill();
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.roundRect(-10, -4, 20, 18, 5);
          ctx.fill();
          // Handlebar
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(-18, -12); ctx.lineTo(18, -12); ctx.stroke();
        } else {
          // Top-down furniture block
          ctx.fillStyle = it.color;
          ctx.beginPath();
          ctx.roundRect(-22, -20, 44, 40, 6);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 2;
          ctx.strokeRect(-16, -14, 32, 28);
        }

        // Unplaced indicator ring
        if (!it.placed) {
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, 28, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      });

      session.requestAnimationFrame(draw);
    }

    function onPointerDown(e) {
      if (done || session.isClosed()) return;
      const pos = getCanvasPos(canvas, e, W, H);
      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        if (it.placed) continue;
        if (Math.hypot(pos.x - it.x, pos.y - it.y) <= 34) {
          it.placed = true;
          placedCount++;
          sfx('build');
          countEl.textContent = `Rapi: ${placedCount} / ${items.length}`;
          msgEl.textContent = `${it.label} berhasil dirapikan ke zona hijau!`;
          if (placedCount >= items.length) {
            done = true;
            sfx('success');
            session.setTimeout(() => {
              finish({
                won: true,
                perfect: true,
                summary: `Semua ${items.length} item tertata rapi sebelum batas waktu.`
              });
            }, 520);
          }
          break;
        }
      }
    }

    canvas.addEventListener('pointerdown', onPointerDown);
    session.onCleanup(() => canvas.removeEventListener('pointerdown', onPointerDown));
    session.requestAnimationFrame(draw);
  }

  // ---------------------------------------------------------------------------
  // ENGINE 6: RONDA & KEAMANAN MALAM (SENTER)
  // ---------------------------------------------------------------------------
  function mountRonda(container, ev, session, finish) {
    const W = 540, H = 300;
    container.innerHTML = `
      <p class="jk-mg-sub">${escapeHtml(ev.subtitle)}</p>
      <div class="jk-mg-canvas-wrap">
        <canvas id="jk-ronda-canvas" width="${W}" height="${H}"></canvas>
      </div>
      <div class="jk-mg-status-bar">
        <span id="jk-ronda-msg">Gerakkan senter untuk menyapu halaman, lalu klik 4 titik rawan!</span>
        <span class="jk-mg-pill-stat" id="jk-ronda-count">Aman: 0 / 4</span>
      </div>
    `;

    const canvas = container.querySelector('#jk-ronda-canvas');
    const msgEl = container.querySelector('#jk-ronda-msg');
    const countEl = container.querySelector('#jk-ronda-count');
    const ctx = setupHiDPICanvas(canvas, W, H);

    const spots = [
      { id: 'gerbang', label: 'Gerbang Terbuka',    x: 82 + Math.random() * 40,  y: 95 + Math.random() * 40,  fixed: false },
      { id: 'lampu',   label: 'Lampu Teras Mati',   x: 240 + Math.random() * 50, y: 65 + Math.random() * 35,  fixed: false },
      { id: 'motor',   label: 'Motor Tak Terkunci', x: 390 + Math.random() * 75, y: 190 + Math.random() * 45, fixed: false },
      { id: 'tamu',    label: 'Tamu Tak Dikenal',   x: 130 + Math.random() * 90, y: 205 + Math.random() * 45, fixed: false }
    ];

    let lightX = W / 2, lightY = H / 2;
    let fixedCount = 0;
    let done = false;

    function drawSpotIcon(sp, t) {
      ctx.save();
      ctx.translate(sp.x, sp.y);
      const pulse = 1 + Math.sin(t * 0.01) * 0.12;
      if (sp.fixed) {
        ctx.fillStyle = 'rgba(16, 185, 129, 0.25)';
        ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-2, 7); ctx.lineTo(10, -7); ctx.stroke();
      } else {
        ctx.strokeStyle = '#F59E0B';
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(0, 0, 20 * pulse, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
        // Distinct geometric glyph per hazard
        ctx.strokeStyle = '#B45309';
        ctx.fillStyle = '#B45309';
        ctx.lineWidth = 2.4;
        if (sp.id === 'gerbang') {
          ctx.strokeRect(-7, -7, 14, 14);
          ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(0, 7); ctx.stroke();
        } else if (sp.id === 'lampu') {
          ctx.beginPath(); ctx.arc(0, -2, 6, 0, Math.PI * 2); ctx.stroke();
          ctx.fillRect(-3, 5, 6, 3);
        } else if (sp.id === 'motor') {
          ctx.beginPath(); ctx.arc(-5, 3, 4, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(5, 3, 4, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-5, 3); ctx.lineTo(0, -5); ctx.lineTo(6, 3); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.arc(0, -4, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(0, 8, 7, Math.PI, 0); ctx.fill();
        }
      }
      ctx.fillStyle = sp.fixed ? '#6EE7B7' : '#FDE68A';
      ctx.font = '700 10.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sp.label, 0, 32);
      ctx.restore();
    }

    function render(t) {
      ctx.clearRect(0, 0, W, H);
      // Night courtyard base
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, W, 118);
      // Simple kos wall silhouettes
      ctx.fillStyle = '#475569';
      for (let i = 0; i < 4; i++) {
        ctx.fillRect(36 + i * 128, 34, 48, 70);
      }
      // Tiles
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 48) {
        ctx.beginPath(); ctx.moveTo(gx, 118); ctx.lineTo(gx, H); ctx.stroke();
      }

      // Draw spots (visible when near flashlight or already fixed)
      spots.forEach((sp) => {
        const d = Math.hypot(sp.x - lightX, sp.y - lightY);
        if (sp.fixed || d < 105) {
          drawSpotIcon(sp, t);
        }
      });

      // Darkness mask with radial flashlight cutout
      ctx.save();
      const grad = ctx.createRadialGradient(lightX, lightY, 18, lightX, lightY, 110);
      grad.addColorStop(0, 'rgba(254, 249, 195, 0.08)');
      grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.25)');
      grad.addColorStop(1, 'rgba(2, 6, 23, 0.94)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();

      // Subtle crosshair on flashlight center
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(lightX, lightY, 12, 0, Math.PI * 2);
      ctx.stroke();

      session.requestAnimationFrame(render);
    }

    function onMove(e) {
      if (session.isClosed()) return;
      const pos = getCanvasPos(canvas, e, W, H);
      lightX = pos.x;
      lightY = pos.y;
    }

    function onDown(e) {
      if (done || session.isClosed()) return;
      const pos = getCanvasPos(canvas, e, W, H);
      lightX = pos.x;
      lightY = pos.y;
      for (const sp of spots) {
        if (sp.fixed) continue;
        if (Math.hypot(pos.x - sp.x, pos.y - sp.y) <= 32) {
          sp.fixed = true;
          fixedCount++;
          sfx('bell');
          countEl.textContent = `Aman: ${fixedCount} / ${spots.length}`;
          msgEl.textContent = `${sp.label} berhasil diamankan!`;
          if (fixedCount >= spots.length) {
            done = true;
            sfx('success');
            session.setTimeout(() => {
              finish({
                won: true,
                perfect: true,
                summary: `Seluruh ${spots.length} titik rawan malam berhasil diamankan.`
              });
            }, 480);
          }
          break;
        }
      }
    }

    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerdown', onDown);
    session.onCleanup(() => {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
    });
    session.requestAnimationFrame(render);
  }

  // ---------------------------------------------------------------------------
  // Modal Controller: open(ev, onComplete)
  // ---------------------------------------------------------------------------
  let activeSession = null;

  function open(evInput, onComplete) {
    ensureStyles();
    if (activeSession) {
      activeSession.destroy();
      activeSession = null;
    }

    const ev = evInput || pickEvent({});
    const duration = ev.duration || 18;
    let remaining = duration;
    let finished = false;
    const session = createSession();
    activeSession = session;

    let overlay = document.getElementById('minigame-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'minigame-overlay';
      document.body.appendChild(overlay);
    }

    const typeLabels = {
      inspeksi: 'Inspeksi & Cari Objek',
      perbaikan: 'Perbaikan Teknis',
      mediasi: 'Mediasi Warga',
      antrean: 'Layanan Jam Sibuk',
      tata_ruang: 'Penataan Kilat',
      ronda: 'Ronda Malam'
    };

    overlay.style.display = 'flex';
    overlay.innerHTML = `
      <div class="jk-mg-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(ev.title)}">
        <div class="jk-mg-header">
          <div class="jk-mg-head-left">
            <div>
              <span class="jk-mg-badge">${iconSVG(ev.type, '#FCD34D', 13)} ${escapeHtml(typeLabels[ev.type] || 'Mini-Game')}</span>
              <h3 class="jk-mg-title">${escapeHtml(ev.title)}</h3>
            </div>
          </div>
          <div class="jk-mg-timer-pill" id="jk-mg-timer">
            ${iconSVG('clock', 'currentColor', 15)}
            <span id="jk-mg-sec">${duration}d</span>
          </div>
        </div>
        <div class="jk-mg-progress-track">
          <div class="jk-mg-progress-fill" id="jk-mg-pfill"></div>
        </div>
        <div class="jk-mg-body" id="jk-mg-body"></div>
      </div>
    `;

    const timerPill = overlay.querySelector('#jk-mg-timer');
    const secEl = overlay.querySelector('#jk-mg-sec');
    const pfillEl = overlay.querySelector('#jk-mg-pfill');
    const bodyEl = overlay.querySelector('#jk-mg-body');

    function computeResult(outcome) {
      const timeRatio = clamp(remaining / duration, 0, 1);
      let grade = 'B';
      if (outcome.won && (outcome.perfect || timeRatio >= 0.4)) {
        grade = 'S';
      } else if (outcome.won) {
        grade = 'A';
      }

      const mult = grade === 'S' ? 1.35 : (grade === 'A' ? 1.0 : 0.45);
      const base = ev.baseRewards || { cash: 180000, rep: 14, mood: 8 };
      const cashDelta = Math.round((base.cash * mult) / 10000) * 10000;
      const repDelta = Math.round(base.rep * mult);
      const moodDelta = grade === 'B' ? Math.max(2, Math.round(base.mood * 0.35)) : Math.round(base.mood * mult);
      return {
        grade,
        cashDelta,
        repDelta,
        moodDelta,
        summary: outcome.summary || `${ev.title} selesai dengan Grade ${grade}.`
      };
    }

    function closeAndReport(res) {
      session.destroy();
      if (activeSession === session) activeSession = null;
      overlay.innerHTML = '';
      overlay.style.display = 'none';
      if (typeof onComplete === 'function') {
        try { onComplete(res); } catch (_) {}
      }
    }

    function finish(outcome) {
      if (finished) return;
      finished = true;
      session.destroy();

      const res = computeResult(outcome);
      sfx(res.grade === 'B' ? 'warn' : 'success');

      bodyEl.innerHTML = `
        <div class="jk-mg-result">
          <div class="jk-mg-grade grade-${res.grade}">
            <span style="font-size:11px;letter-spacing:0.06em;opacity:0.9">GRADE</span>
            <span style="font-size:34px;line-height:1">${res.grade}</span>
          </div>
          <div style="font-size:16px;font-weight:800;color:#0F172A">${escapeHtml(ev.title)}</div>
          <p style="margin:6px 0 0;font-size:13px;color:#475569">${escapeHtml(res.summary)}</p>
          <div class="jk-mg-rewards">
            <div class="jk-mg-rew-box">
              <div class="jk-mg-rew-label">Kas Kos</div>
              <div class="jk-mg-rew-val" style="color:#0F766E">${formatRp(res.cashDelta)}</div>
            </div>
            <div class="jk-mg-rew-box">
              <div class="jk-mg-rew-label">Reputasi</div>
              <div class="jk-mg-rew-val" style="color:#1D4ED8">+${res.repDelta}</div>
            </div>
            <div class="jk-mg-rew-box">
              <div class="jk-mg-rew-label">Mood Warga</div>
              <div class="jk-mg-rew-val" style="color:#B45309">+${res.moodDelta}</div>
            </div>
          </div>
          <button type="button" class="jk-mg-btn primary" id="jk-mg-done-btn" style="width:100%">
            ${iconSVG('check', '#FFFFFF', 16)} Lanjutkan Permainan
          </button>
        </div>
      `;

      const doneBtn = bodyEl.querySelector('#jk-mg-done-btn');
      if (doneBtn) {
        doneBtn.addEventListener('click', () => {
          sfx('click');
          closeAndReport(res);
        }, { once: true });
      }
    }

    // Countdown timer (100ms tick for smooth progress bar)
    const startMs = Date.now();
    session.setInterval(() => {
      const elapsed = (Date.now() - startMs) / 1000;
      remaining = Math.max(0, duration - elapsed);
      const sec = Math.ceil(remaining);
      secEl.textContent = `${sec}d`;
      pfillEl.style.width = `${(remaining / duration) * 100}%`;
      if (remaining <= 5) {
        timerPill.classList.add('urgent');
      }
      if (remaining <= 0) {
        finish({
          won: false,
          perfect: false,
          summary: `Waktu habis pada ${ev.title}, namun upaya tetap diapresiasi warga.`
        });
      }
    }, 100);

    // Mount corresponding tactile engine (supports both ev.type and ev.engine!)
    const eng = ev.type || ev.engine || 'inspeksi';
    if (eng === 'inspeksi') {
      mountInspeksi(bodyEl, ev, session, finish);
    } else if (eng === 'perbaikan') {
      mountPerbaikan(bodyEl, ev, session, finish);
    } else if (eng === 'perbaikan_pipa') {
      mountPerbaikanPipa(bodyEl, ev, session, finish);
    } else if (eng === 'mediasi') {
      mountMediasi(bodyEl, ev, session, finish);
    } else if (eng === 'antrean') {
      mountAntrean(bodyEl, ev, session, finish);
    } else if (eng === 'tata_ruang') {
      mountTataRuang(bodyEl, ev, session, finish);
    } else if (eng === 'ronda') {
      mountRonda(bodyEl, ev, session, finish);
    } else if (eng === 'ojek') {
      mountOjek(bodyEl, ev, session, finish);
    } else {
      mountPerbaikan(bodyEl, ev, session, finish);
    }
  }

  function close() {
    if (activeSession) {
      activeSession.destroy();
      activeSession = null;
    }
    const overlay = document.getElementById('minigame-overlay');
    if (overlay) {
      overlay.innerHTML = '';
      overlay.style.display = 'none';
    }
  }

  global.JKMinigames = {
    EVENTS,
    pickEvent,
    open,
    close
  };
})(window);
