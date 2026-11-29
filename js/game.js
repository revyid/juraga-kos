// Juragan Kos v1.1 — Main Controller (Per-Room Visual Inspector & Upgrades, Non-Repeating Residents, Layout Synergy & Guided Onboarding)
(function (global) {
  'use strict';

  const SAVE_PREFIX = 'jk_v1_save_';
  const WEATHERS = ['cerah', 'cerah', 'mendung', 'hujan', 'badai'];
  const $ = (id) => document.getElementById(id);

  function fmtRp(n) {
    const neg = n < 0;
    const abs = Math.abs(Math.round(n || 0));
    return (neg ? '-Rp ' : 'Rp ') + abs.toLocaleString('id-ID');
  }

  function toast(msg, type = '') {
    const wrap = $('toast-wrap');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast ' + type;
    el.textContent = msg;
    wrap.appendChild(el);
    setTimeout(() => { el.remove(); }, 3200);
  }

  function notifyCash(amount, label = '') {
    const wrap = $('cash-float-wrap');
    if (!wrap || !amount) return;
    const el = document.createElement('div');
    el.className = 'cash-float' + (amount < 0 ? ' neg' : '');
    el.textContent = `${amount > 0 ? '+' : ''}${fmtRp(amount)}${label ? ' · ' + label : ''}`;
    wrap.appendChild(el);
    setTimeout(() => { el.remove(); }, 1680);
  }

  // Side-Cutaway 2.5D Room Interior Renderer (Front/Side View — Cozy Indonesian Boarding House Room!)
  function renderRoomInteriorSVG(room, resident) {
    const tier = global.JKData.ROOM_TIERS.find(t => t.id === room.tier) || global.JKData.ROOM_TIERS[0];
    const up = room.upgrades || {};
    const wallTop = tier.wallTint || '#FEF9EF';
    const floorCol = up.bed ? '#D4B483' : '#C9B79C';

    // AC Inverter mounted high on back wall OR standing fan on floor
    const coolingSvg = up.cooling
      ? `<g>
           <rect x="132" y="14" width="46" height="14" rx="3" fill="#FFFFFF" stroke="#64748B" stroke-width="1.4"/>
           <line x1="137" y1="24" x2="173" y2="24" stroke="#0284C7" stroke-width="1.8"/>
           <path d="M142 32 Q146 37 142 42 M154 32 Q158 37 154 42 M166 32 Q170 37 166 42" stroke="#38BDF8" stroke-width="1.3" fill="none" stroke-linecap="round"/>
         </g>`
      : `<g>
           <line x1="146" y1="74" x2="146" y2="96" stroke="#475569" stroke-width="2.2"/>
           <ellipse cx="146" cy="97" rx="8" ry="2.5" fill="#475569"/>
           <circle cx="146" cy="66" r="10" fill="#E2E8F0" stroke="#475569" stroke-width="1.4"/>
           <circle cx="146" cy="66" r="3" fill="#64748B"/>
         </g>`;

    // Side-view Bed (Left side): Headboard + Mattress + Blanket + Pillow
    const bedSvg = up.bed
      ? `<g>
           <rect x="12" y="54" width="8" height="46" rx="2" fill="#7C2D12"/>
           <rect x="18" y="72" width="66" height="16" rx="3" fill="#FFFDF7" stroke="#9A3412" stroke-width="1.2"/>
           <rect x="34" y="72" width="50" height="16" rx="3" fill="#D9532F"/>
           <rect x="20" y="65" width="16" height="8" rx="3" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1"/>
           <rect x="12" y="88" width="74" height="8" rx="1.5" fill="#92400E"/>
           <rect x="14" y="96" width="5" height="6" fill="#7C2D12"/><rect x="78" y="96" width="5" height="6" fill="#7C2D12"/>
         </g>`
      : `<g>
           <rect x="14" y="82" width="64" height="13" rx="3" fill="#94A3B8" stroke="#475569" stroke-width="1.2"/>
           <rect x="16" y="76" width="14" height="6" rx="2" fill="#F1F5F9"/>
           <rect x="14" y="95" width="64" height="5" fill="#78716C"/>
         </g>`;

    // Side-view Study Desk + Laptop + Chair (Center)
    const deskSvg = up.desk
      ? `<g>
           <rect x="94" y="74" width="44" height="5" rx="1" fill="#78350F"/>
           <rect x="97" y="79" width="4" height="22" fill="#78350F"/><rect x="131" y="79" width="4" height="22" fill="#78350F"/>
           <rect x="104" y="62" width="18" height="12" rx="1.5" fill="#1E293B"/>
           <rect x="106" y="64" width="14" height="8" fill="#38BDF8"/>
           <rect x="126" y="60" width="3" height="14" fill="#B45309"/><path d="M123 60 L132 60 L130 54 L125 54 Z" fill="#FBBF24"/>
         </g>`
      : `<g>
           <rect x="98" y="84" width="34" height="4" rx="1" fill="#A16207"/>
           <rect x="101" y="88" width="3" height="13" fill="#A16207"/><rect x="126" y="88" width="3" height="13" fill="#A16207"/>
         </g>`;

    // Far Right: Private Bathroom Partition Door (KM Dalam) OR Tall Wooden Wardrobe
    const bathSvg = up.bath
      ? `<g>
           <rect x="164" y="34" width="52" height="68" rx="3" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.6"/>
           <rect x="172" y="42" width="36" height="32" rx="2" fill="#BAE6FD" opacity="0.7"/>
           <circle cx="170" cy="70" r="2.2" fill="#0369A1"/>
           <text x="190" y="92" text-anchor="middle" font-size="8" font-weight="700" fill="#0369A1">KM Dalam</text>
         </g>`
      : `<g>
           <rect x="172" y="40" width="38" height="62" rx="2" fill="#B45309" stroke="#78350F" stroke-width="1.4"/>
           <line x1="191" y1="40" x2="191" y2="102" stroke="#78350F" stroke-width="1.3"/>
           <circle cx="187" cy="72" r="1.8" fill="#FEF3C7"/><circle cx="195" cy="72" r="1.8" fill="#FEF3C7"/>
         </g>`;

    // Resident standing/relaxing inside the side-view room!
    const actHour = (global.JKGame && global.JKGame.G) ? global.JKGame.G.hour : 10;
    const isLocked = room.unlocked === false;
    const activeJob = (global.JKGame && global.JKGame.G && Array.isArray(global.JKGame.G.activeTimers))
      ? global.JKGame.G.activeTimers.find(t => t.targetId === room.id) : null;
    const roomNum = parseInt(String(room.roomNo || '101'), 10) || 101;
    const isSleep = actHour >= 22 || actHour < 6;
    const isWorkingOut = actHour >= 8.5 && actHour < 16.0;

    let resSvg = '';
    if (activeJob) {
      const pct = Math.max(5, Math.min(100, Math.round(((activeJob.total - activeJob.remaining) / activeJob.total) * 100)));
      resSvg = `<g>
        <rect x="0" y="0" width="226" height="124" fill="rgba(15,23,42,0.52)"/>
        <rect x="28" y="40" width="170" height="44" rx="8" fill="#FFFFFF" stroke="#EA580C" stroke-width="2"/>
        <text x="113" y="58" text-anchor="middle" font-size="9.5" font-weight="800" fill="#C2410C">${activeJob.label}</text>
        <rect x="42" y="66" width="142" height="8" rx="4" fill="#E2E8F0"/>
        <rect x="42" y="66" width="${Math.round(1.42 * pct)}" height="8" rx="4" fill="#EA580C"/>
        <text x="113" y="73" text-anchor="middle" font-size="6.5" font-weight="700" fill="#0F172A">${Math.ceil(activeJob.remaining)} dtk</text>
      </g>`;
    } else if (isLocked) {
      resSvg = `<g>
        <rect x="0" y="0" width="226" height="124" fill="rgba(30,41,59,0.68)"/>
        <line x1="20" y1="20" x2="206" y2="104" stroke="#92400E" stroke-width="7"/>
        <line x1="206" y1="20" x2="20" y2="104" stroke="#78350F" stroke-width="7"/>
        <rect x="52" y="46" width="122" height="30" rx="7" fill="#FEF3C7" stroke="#B45309" stroke-width="1.8"/>
        <text x="113" y="64" text-anchor="middle" font-size="10" font-weight="800" fill="#78350F">TERKUNCI · BUKA KAMAR</text>
      </g>`;
    } else if (!resident) {
      resSvg = `<text x="113" y="56" text-anchor="middle" font-size="9.5" font-weight="700" fill="#64748B">Kamar Siap Huni</text>`;
    } else if (isWorkingOut) {
      resSvg = `<g>
        <rect x="54" y="44" width="118" height="24" rx="12" fill="rgba(255,255,255,0.94)" stroke="#0284C7" stroke-width="1.4"/>
        <text x="113" y="59" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0369A1">Sedang Bekerja di Kota</text>
      </g>`;
    } else if (isSleep) {
      resSvg = `<g class="anim-res-bob">
        <circle cx="32" cy="68" r="7.5" fill="${resident.avatar?.skin || '#E8BA94'}"/>
        <path d="M25 67 Q26 60 32 60 Q38 60 39 67 Z" fill="${resident.avatar?.hairColor || '#1E1B18'}"/>
        <text class="anim-zzz" x="48" y="54" font-size="10" font-weight="800" fill="#1E3A8A">zZz</text>
        <rect x="64" y="34" width="84" height="12" rx="6" fill="rgba(255,255,255,0.92)" stroke="#CBD5E1"/>
        <text x="106" y="42.5" text-anchor="middle" font-size="7" font-weight="700" fill="#1E293B">Tidur Nyenyak</text>
      </g>`;
    } else {
      // 4 Distinct Per-Room Activities based on room number!
      const mode = roomNum % 4;
      const actX = mode === 1 ? 112 : mode === 2 ? 44 : mode === 3 ? 68 : 138;
      const actLabel = mode === 1 ? 'Ngetik di Laptop' : mode === 2 ? 'Baca di Kasur' : mode === 3 ? 'Ngopi di Jendela' : 'Rapikan Kamar';
      const animCls = mode === 1 || mode === 2 ? 'anim-res-bob' : 'anim-res-walk';
      resSvg = `<g class="${animCls}">
        <ellipse cx="${actX}" cy="103" rx="10" ry="3.2" fill="rgba(0,0,0,0.14)"/>
        <rect x="${actX - 5}" y="84" width="4.5" height="17" rx="2" fill="#1E293B"/>
        <rect x="${actX + 0.5}" y="84" width="4.5" height="17" rx="2" fill="#1E293B"/>
        <rect x="${actX - 8}" y="64" width="16" height="22" rx="5" fill="${resident.avatar?.outfitColor || '#1D4ED8'}"/>
        <circle cx="${actX}" cy="54" r="8.5" fill="${resident.avatar?.skin || '#E8BA94'}"/>
        <path d="M${actX - 8.5} 53 Q${actX - 7.5} 43 ${actX} 43 Q${actX + 7.5} 43 ${actX + 8.5} 53 Z" fill="${resident.avatar?.hairColor || '#1E1B18'}"/>
        <rect x="${Math.max(8, actX - 36)}" y="31" width="72" height="12" rx="6" fill="rgba(255,255,255,0.95)" stroke="#CBD5E1" stroke-width="0.9"/>
        <text x="${Math.max(44, actX)}" y="39.5" text-anchor="middle" font-size="7" font-weight="700" fill="#1E293B">${actLabel}</text>
      </g>`;
    }

    return `<svg viewBox="0 0 226 124" width="100%" style="display:block;border-radius:10px;border:1.5px solid #D9CBB6;background:${wallTop}">
      <!-- Ceiling & Pendant Lamp -->
      <rect x="0" y="0" width="226" height="8" fill="#E7DCCB"/>
      <line x1="113" y1="8" x2="113" y2="18" stroke="#57534E" stroke-width="1.5"/>
      <path d="M104 22 L122 22 L117 16 L109 16 Z" fill="#F59E0B"/>
      <ellipse cx="113" cy="24" rx="14" ry="4" fill="#FDE68A" opacity="0.45"/>

      <!-- Back Wall Framed Window with Daylight & Curtains -->
      <rect x="44" y="20" width="48" height="32" rx="2" fill="#BAE6FD" stroke="#78716C" stroke-width="2"/>
      <line x1="68" y1="20" x2="68" y2="52" stroke="#78716C" stroke-width="1.5"/>
      <line x1="44" y1="36" x2="92" y2="36" stroke="#78716C" stroke-width="1.5"/>
      <rect x="42" y="18" width="9" height="36" rx="2" fill="#F59E0B" opacity="0.85"/>
      <rect x="85" y="18" width="9" height="36" rx="2" fill="#F59E0B" opacity="0.85"/>

      <!-- Baseboard & Side-View Wooden Floor -->
      <rect x="0" y="94" width="226" height="5" fill="#B8A48A"/>
      <rect x="0" y="99" width="226" height="25" fill="${floorCol}"/>
      <line x1="0" y1="107" x2="226" y2="107" stroke="rgba(0,0,0,0.07)" stroke-width="1"/>
      <line x1="0" y1="115" x2="226" y2="115" stroke="rgba(0,0,0,0.07)" stroke-width="1"/>

      ${coolingSvg}
      ${bathSvg}
      ${bedSvg}
      ${deskSvg}
      ${resSvg}
    </svg>`;
  }



  const CUTSCENES = {
    1: {
      title: 'BABAK 1 · WARISAN RUMAH TUA',
      npc: 'kang_asep',
      sky: ['#1E3A8A', '#F97316'],
      beats: [
        { side: 'npc', expr: 'serius', text: 'Hujan semalam bikin talang air rumah kakekmu bocor lagi, Juragan. Banyak warga ragu rumah tua 4 kamar ini bisa ramai lagi.' },
        { side: 'player', expr: 'serius', text: 'Tenang, Kang Asep. Justru dari rumah tua ini kita bakal bangun kos terbaik di seluruh kawasan pesisir!' },
        { side: 'npc', expr: 'senang', text: 'Nah, semangat begitu yang saya suka! Tapi Pak Darmawan dari Graha Properti sudah melirik lahan ini sejak minggu lalu.' },
        { side: 'player', expr: 'netral', text: 'Bagaimana langkah pertamamu sebagai Juragan?', choices: [
          { label: 'Buktikan lewat kualitas kamar (+Rp 200rb modal renovasi)', cash: 200000, rep: 10, reply: 'Tepat! Renovasi rapi dan sambut 2 penghuni pertama, biar seluruh warga melihat keseriusanmu.' },
          { label: 'Rangkul warga & Pak RT dulu (+25 Reputasi)', cash: 0, rep: 25, reply: 'Cerdas! Kalau warga dan Pak RT mendukung, Pak Darmawan tidak bakal berani macam-macam.' }
        ]}
      ]
    },
    2: {
      title: 'BABAK 2 · KAWASAN YANG BANGKIT',
      npc: 'bu_sari',
      sky: ['#0284C7', '#FDE68A'],
      beats: [
        { side: 'npc', expr: 'senang', text: 'Juragan! Sejak kosmu ramai, warung saya ikut kebanjiran pembeli tiap sore. Anak-anak kosmu sopan-sopan semua!' },
        { side: 'player', expr: 'senang', text: 'Syukurlah, Bu Sari! Saya memang ingin kawasan sekitar kos ini jadi tempat yang hidup dan saling menghidupi.' },
        { side: 'npc', expr: 'kaget', text: 'Eh, tapi kemarin anak buah Pak Darmawan memotret jalanan depan kosmu. Katanya mereka mau buka apartemen saingan!' },
        { side: 'player', expr: 'serius', text: 'Apa strategimu menanggapi kabar ini?', choices: [
          { label: 'Buka kavling usaha bareng warga (+Rp 300rb)', cash: 300000, rep: 15, reply: 'Setuju! Dengan Warkop, Laundry, dan Taman di sekitar kos, penghuni tidak akan pernah mau pindah!' },
          { label: 'Fokus kenyamanan & Mood penghuni (+30 Reputasi)', cash: 0, rep: 30, reply: 'Betul, pelayanan hangat itu yang tidak bisa dibeli pengembang besar!' }
        ]}
      ]
    },
    3: {
      title: 'BABAK 3 · KONFRONTASI PAK DARMAWAN',
      npc: 'pak_darmawan',
      sky: ['#0F172A', '#B45309'],
      beats: [
        { side: 'npc', expr: 'serius', text: 'Menarik. Saya kira rumah tua ini sudah gulung tikar bulan lalu. Saya tawarkan cek kosong untuk membeli seluruh lahanmu hari ini.' },
        { side: 'player', expr: 'serius', text: 'Kos ini bukan sekadar tanah kosong, Pak Darmawan. Ini rumah bagi puluhan warga dan penghuni saya.' },
        { side: 'npc', expr: 'kaget', text: 'Berani juga kamu menolak Graha Properti! Baik, kalau kamu bisa menaikkan gedung ini ke Lantai 2 dengan Reputasi 180, saya mundur teratur.' },
        { side: 'player', expr: 'senang', text: 'Bagaimana jawaban tegasmu?', choices: [
          { label: 'Terima tantangan secara terbuka (+40 Reputasi)', cash: 0, rep: 40, reply: 'Kita lihat saja! Seluruh kota akan menyaksikan siapa Juragan sejati di sini.' },
          { label: 'Minta kompensasi kerja sama jembatan (+Rp 500rb)', cash: 500000, rep: 15, reply: 'Cerdik juga negosiasimu. Baik, dana kemitraan saya cairkan jika kamu serius membangun!' }
        ]}
      ]
    },
    4: {
      title: 'BABAK 4 · PERESMIAN JEMBATAN KEPULAUAN',
      npc: 'pak_rt',
      sky: ['#0F766E', '#F59E0B'],
      beats: [
        { side: 'npc', expr: 'senang', text: 'Atas nama seluruh warga, selamat Juragan! Pak Darmawan sudah mengakui kehebatanmu dan Jembatan Kepulauan resmi dibuka!' },
        { side: 'player', expr: 'senang', text: 'Terima kasih Pak RT Hendra! Tanpa bantuan Kang Asep, Bu Sari, dan para penghuni, semua ini tak mungkin terwujud.' },
        { side: 'npc', expr: 'senang', text: 'Kini kamu bisa terhubung dengan 6 pulau Juragan lain di seberang laut, mengintip kos mereka, dan memimpin Festival Kepulauan!' },
        { side: 'player', expr: 'senang', text: 'Siap memimpin Kepulauan Juragan?', choices: [
          { label: 'Resmikan Jembatan & Mulai Festival! (+Rp 600rb)', cash: 600000, rep: 50, reply: 'Sorak warga menggema di sepanjang pantai Tepi Damai! Era Juragan Kepulauan dimulai!' }
        ]}
      ]
    }
  };

  const DIVERSE_QUESTS = [
    { id: 'q_clean', title: 'Kamar Kinclong', desc: 'Bersihkan minimal 1 kamar hingga 100% di menu Kos.', reward: 220000, rep: 10, check: (G) => (G.rooms || []).some(r => r.cleanliness >= 100) },
    { id: 'q_up_item', title: 'Perabotan Baru', desc: 'Pasang minimal 1 perabotan (Springbed/AC/KM Dalam/Meja) di kamar mana saja.', reward: 350000, rep: 14, check: (G) => (G.rooms || []).some(r => Object.values(r.upgrades || {}).some(Boolean)) },
    { id: 'q_accept', title: 'Sambut Penghuni Baru', desc: 'Miliki minimal 3 penghuni aktif di gedung kosmu.', reward: 300000, rep: 12, check: (G) => (G.residents || []).length >= 3 },
    { id: 'q_kavling', title: 'Ekspansi Lingkungan', desc: 'Beli & bangun minimal 1 kavling usaha/fasilitas (Taman, Warkop, Laundry, dll).', reward: 450000, rep: 18, check: (G) => (G.buildings || []).length >= 3 },
    { id: 'q_story_help', title: 'Juragan Gercep', desc: 'Bantu selesaikan 1 cerita dadakan warga (tidak di-skip).', reward: 280000, rep: 15, check: (G) => (G.stats?.minigamesWon || 0) >= 1 },
    { id: 'q_mood85', title: 'Kos Idaman', desc: 'Jaga rata-rata Mood penghuni minimal 82%.', reward: 320000, rep: 16, check: (G) => (G.residents || []).length > 0 && (G.residents.reduce((s, r) => s + r.mood, 0) / G.residents.length) >= 82 },
    { id: 'q_tier_up', title: 'Naik Kelas Kamar', desc: 'Upgrade kelas minimal 1 kamar ke Nyaman atau Eksklusif VIP.', reward: 500000, rep: 20, check: (G) => (G.rooms || []).some(r => r.tier !== 'standar') },
    { id: 'q_floor2', title: 'Gedung Bertingkat', desc: 'Buka Lantai 2 gedung kos (+4 kamar baru).', reward: 850000, rep: 30, check: (G) => (G.floors || 1) >= 2 },
    { id: 'q_biz2', title: 'Pusat Jajan Warga', desc: 'Miliki minimal 2 kavling usaha/fasilitas aktif di sekitar kos.', reward: 600000, rep: 22, check: (G) => (G.buildings || []).length >= 4 },
    { id: 'q_wealth', title: 'Tabungan Juragan', desc: 'Kumpulkan kas minimal Rp 5.000.000 dari setoran harian & usaha.', reward: 400000, rep: 18, check: (G) => (G.cash || 0) >= 5000000 }
  ];

  function defaultGameState(profile) {
    const dist = profile.district || 'kampus';
    const dCfg = global.JKData.DISTRICTS[dist] || global.JKData.DISTRICTS.kampus;
    const usedNames = new Set();
    const applicants = [
      global.JKData.createApplicant(dist, usedNames),
      global.JKData.createApplicant(dist, usedNames),
      global.JKData.createApplicant(dist, usedNames),
      global.JKData.createApplicant(dist, usedNames)
    ];
    return {
      schemaVersion: 5,
      playerName: profile.displayName || 'Juragan',
      kosName: profile.kosName || 'Kos Nusantara',
      juraganCode: profile.juraganCode || 'JK-1024',
      district: dist,
      avatar: profile.avatar || global.JKAvatar.defaultAvatar(),
      cash: 3400000,
      rep: 65,
      dtk: 54,
      day: 1,
      hour: 7.5,
      speed: 1,
      weather: 'cerah',
      floors: 1,
      rooms: global.JKData.createFloorRooms(1),
      custom: { wall: dCfg.kosWall, roof: dCfg.kosRoof },
      storyAct: 1,
      storyClaimed: [],
      claimedQuests: [],
      seenEventIds: [],
      activeTimers: [],
      hiredStaff: [],
      timedQuests: [],
      tutorialDone: false,
      tutorialStep: 0,
      usedNames: Array.from(usedNames),
      buildings: [
        { id: 'b_kos', type: 'kos_utama', x: 4, y: 4, rot: 0 },
        { id: 'b_park', type: 'parkir_motor', x: 8, y: 4, rot: 0 }
      ],
      residents: [],
      applicants,
      pendingEvent: null,
      eventCooldown: 16,
      stats: { neighborHelps: 0, minigamesWon: 0, monthsPassed: 0 },
      lastLedger: null
    };
  }

  const JKGame = {
    G: null,
    authMode: 'login',
    setupDraft: { district: 'kampus', avatar: null },
    editMode: false,
    placingType: 'taman_gazebo',
    selectedFloor: 1,
    selectedRoomId: 'r_101',
    kosTab: 'denah',
    rafId: null,
    lastFrame: 0,
    saveTimer: 0,

    async init() {
      this.setupDraft.avatar = global.JKAvatar.defaultAvatar();
      await global.JKAuth.loadRuntimeConfig();
      this.bindAuthUI();
      this.bindHudUI();

      const session = global.JKAuth.getSession();
      if (session) {
        const saved = this.loadLocalSave(session.userId);
        if (saved) {
          this.migrateSave(saved);
          this.startGame(saved);
          return;
        }
        this.showSetupStep(session);
      } else {
        const screen = $('auth-screen');
        if (screen) screen.classList.remove('hidden');
      }
    },

    migrateSave(s) {
      if (!Array.isArray(s.rooms) || s.rooms.length === 0) {
        s.rooms = [];
        for (let f = 1; f <= (s.floors || 1); f++) {
          s.rooms.push(...global.JKData.createFloorRooms(f));
        }
        (s.residents || []).forEach((r, idx) => {
          if (s.rooms[idx]) {
            s.rooms[idx].residentId = r.id;
            r.roomId = s.rooms[idx].id;
          }
        });
      }
      if (!Array.isArray(s.usedNames)) {
        s.usedNames = [...(s.residents || []).map(r => r.name), ...(s.applicants || []).map(a => a.name)];
      }
      if (!s.stats) s.stats = { neighborHelps: 0, minigamesWon: 0, monthsPassed: 0 };
      if (!Array.isArray(s.claimedQuests)) s.claimedQuests = [];
      if (!Array.isArray(s.seenEventIds)) s.seenEventIds = [];
      if (!Array.isArray(s.activeTimers)) s.activeTimers = [];
      if (!Array.isArray(s.hiredStaff)) s.hiredStaff = [];
      if (!Array.isArray(s.timedQuests)) s.timedQuests = [];
      (s.rooms || []).forEach((rm, idx) => { if (typeof rm.unlocked === 'undefined') rm.unlocked = true; if (!rm.unlockCost) rm.unlockCost = 450000; });
      s.schemaVersion = 5;
    },

    getUsedNamesSet() {
      const set = new Set(this.G?.usedNames || []);
      (this.G?.residents || []).forEach(r => set.add(r.name));
      (this.G?.applicants || []).forEach(a => set.add(a.name));
      return set;
    },

    loadLocalSave(userId) {
      try {
        const raw = localStorage.getItem(SAVE_PREFIX + userId);
        return raw ? JSON.parse(raw) : null;
      } catch (_) { return null; }
    },

    saveGame(syncCloudNow = false) {
      const session = global.JKAuth.getSession();
      if (!session || !this.G) return;
      const payload = { ...this.G, mp: global.JKMultiplayer.exportState(), savedAt: Date.now() };
      try { localStorage.setItem(SAVE_PREFIX + session.userId, JSON.stringify(payload)); } catch (_) {}

      if (syncCloudNow) {
        const snap = {
          district: this.G.district,
          floors: this.G.floors,
          rooms: this.G.rooms.length,
          dtk: this.G.dtk,
          rep: this.G.rep,
          businesses: this.G.buildings.map(b => b.type),
          facade: this.G.custom.wall,
          roof: this.G.custom.roof,
          roomDetails: (this.G.rooms || []).slice(0, 16).map(rm => {
            const res = (this.G.residents || []).find(r => r.id === rm.residentId);
            return {
              roomNo: rm.roomNo, floor: rm.floor, tier: rm.tier,
              upgrades: rm.upgrades || {}, cleanliness: rm.cleanliness || 85,
              resident: res ? { name: res.name, role: res.role, mood: res.mood, avatar: res.avatar } : null
            };
          })
        };
        global.JKMultiplayer.syncCloud(payload, snap).then(() => this.updateHud());
      }
    },

    bindAuthUI() {
      const loginForm = $('auth-step-login');
      const setupForm = $('auth-step-setup');
      const tabLogin = $('tab-login');
      const tabReg = $('tab-register');
      const nameWrap = $('field-reg-name');
      const submitBtn = $('btn-auth-submit');
      const errEl = $('auth-err');
      const pwInput = $('inp-password');

      const setMode = (m) => {
        this.authMode = m;
        if (tabLogin) { tabLogin.classList.toggle('active', m === 'login'); tabLogin.setAttribute('aria-selected', String(m === 'login')); }
        if (tabReg) { tabReg.classList.toggle('active', m === 'register'); tabReg.setAttribute('aria-selected', String(m === 'register')); }
        if (nameWrap) nameWrap.style.display = m === 'register' ? 'block' : 'none';
        if (submitBtn) submitBtn.textContent = m === 'register' ? 'Daftar dan atur kota' : 'Masuk ke kota';
        if (pwInput) pwInput.setAttribute('autocomplete', m === 'register' ? 'new-password' : 'current-password');
        if (errEl) errEl.textContent = '';
      };

      if (tabLogin) tabLogin.addEventListener('click', () => setMode('login'));
      if (tabReg) tabReg.addEventListener('click', () => setMode('register'));

      if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          global.JKAudio.init(); global.JKAudio.sfx('click');
          const email = ($('inp-email')?.value || '').trim();
          const pw = $('inp-password')?.value || '';
          const name = ($('inp-reg-name')?.value || '').trim();
          if (errEl) errEl.textContent = 'Memproses...';

          const res = this.authMode === 'register'
            ? await global.JKAuth.register(email, pw, name)
            : await global.JKAuth.login(email, pw);

          if (!res.ok) {
            if (errEl) errEl.textContent = res.error;
            global.JKAudio.sfx('warn'); return;
          }
          if (errEl) errEl.textContent = '';
          const saved = this.loadLocalSave(res.session.userId);
          if (saved) { this.migrateSave(saved); this.startGame(saved); }
          else this.showSetupStep(res.session);
        });
      }

      const randBtn = $('btn-rand-avatar');
      if (randBtn) {
        randBtn.addEventListener('click', () => {
          const O = global.JKAvatar.OPTIONS;
          const pick = (arr) => arr[Math.floor(Math.random() * arr.length)].id;
          this.setupDraft.avatar = {
            skin: pick(O.skins), hair: pick(O.hairs), hairColor: pick(O.hairColors),
            outfit: pick(O.outfits), outfitColor: pick(O.outfitColors),
            glasses: pick(O.glasses), facialHair: pick(O.facialHair), accessory: pick(O.accessories)
          };
          this.renderAvatarStudio('setup-avatar-preview', 'setup-avatar-controls', this.setupDraft.avatar);
          global.JKAudio.sfx('click');
        });
      }

      if (setupForm) {
        setupForm.addEventListener('submit', async (e) => {
          e.preventDefault();
          global.JKAudio.init(); global.JKAudio.sfx('success');
          const session = global.JKAuth.getSession();
          const kosName = ($('inp-kos-name')?.value || '').trim() || 'Kos Nusantara';
          const prof = {
            displayName: session?.displayName || 'Juragan',
            kosName,
            district: this.setupDraft.district,
            avatar: this.setupDraft.avatar,
            preferredCode: session?.juraganCode || '',
            juraganCode: session?.juraganCode || 'JK-1024'
          };
          const boot = await global.JKAuth.bootstrapProfile(prof);
          if (boot && boot.ok && boot.profile?.juragan_code) {
            prof.juraganCode = boot.profile.juragan_code;
          }
          const fresh = defaultGameState(prof);
          this.startGame(fresh);
          this.saveGame(true);
          this.playCutscene(1);
        });
      }
    },

    showSetupStep() {
      const screen = $('auth-screen');
      const loginForm = $('auth-step-login');
      const setupForm = $('auth-step-setup');
      if (screen) screen.classList.remove('hidden');
      if (loginForm) loginForm.style.display = 'none';
      if (setupForm) setupForm.style.display = 'block';

      const dGrid = $('setup-district-grid');
      if (dGrid) {
        dGrid.innerHTML = Object.values(global.JKData.DISTRICTS).map(d => `
          <button type="button" class="district-opt ${d.id === this.setupDraft.district ? 'active' : ''}" data-dist="${d.id}">
            <strong>${d.name}</strong><span>${d.baseRentRange}</span>
          </button>
        `).join('');
        dGrid.querySelectorAll('.district-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            this.setupDraft.district = btn.dataset.dist;
            dGrid.querySelectorAll('.district-opt').forEach(b => b.classList.toggle('active', b === btn));
            global.JKAudio.sfx('click');
          });
        });
      }
      this.renderAvatarStudio('setup-avatar-preview', 'setup-avatar-controls', this.setupDraft.avatar);
    },

    renderAvatarStudio(previewId, controlsId, avatarObj, onChange) {
      const O = global.JKAvatar.OPTIONS;
      const prevEl = $(previewId);
      const ctrlEl = $(controlsId);
      if (!prevEl || !ctrlEl) return;

      const updatePrev = () => {
        prevEl.innerHTML = global.JKAvatar.renderAvatarSVG(avatarObj, 'senang', 88);
        if (onChange) onChange();
      };
      updatePrev();

      ctrlEl.innerHTML = `
        <div class="field"><label for="${controlsId}-hair">Rambut / Hijab</label>
          <select id="${controlsId}-hair">${O.hairs.map(x => `<option value="${x.id}" ${avatarObj.hair === x.id ? 'selected' : ''}>${x.label}</option>`).join('')}</select>
        </div>
        <div class="field"><label for="${controlsId}-outfit">Pakaian</label>
          <select id="${controlsId}-outfit">${O.outfits.map(x => `<option value="${x.id}" ${avatarObj.outfit === x.id ? 'selected' : ''}>${x.label}</option>`).join('')}</select>
        </div>
        <div class="field"><label for="${controlsId}-glasses">Kacamata</label>
          <select id="${controlsId}-glasses">${O.glasses.map(x => `<option value="${x.id}" ${avatarObj.glasses === x.id ? 'selected' : ''}>${x.label}</option>`).join('')}</select>
        </div>
        <div class="field"><label for="${controlsId}-acc">Aksesoris</label>
          <select id="${controlsId}-acc">${O.accessories.map(x => `<option value="${x.id}" ${avatarObj.accessory === x.id ? 'selected' : ''}>${x.label}</option>`).join('')}</select>
        </div>
        <div style="grid-column:1/-1"><label style="font-size:0.75rem;color:#6b6159">Warna kulit</label>
          <div class="swatch-row">${O.skins.map(s => `<button type="button" class="swatch ${avatarObj.skin === s.id ? 'active' : ''}" data-k="skin" data-v="${s.id}" style="background:${s.id}" aria-label="${s.label}"></button>`).join('')}</div>
        </div>
        <div style="grid-column:1/-1"><label style="font-size:0.75rem;color:#6b6159">Warna baju</label>
          <div class="swatch-row">${O.outfitColors.map(s => `<button type="button" class="swatch ${avatarObj.outfitColor === s.id ? 'active' : ''}" data-k="outfitColor" data-v="${s.id}" style="background:${s.id}" aria-label="${s.label}"></button>`).join('')}</div>
        </div>
      `;

      const bindSel = (suffix, key) => {
        const el = $(`${controlsId}-${suffix}`);
        if (el) el.addEventListener('change', e => { avatarObj[key] = e.target.value; updatePrev(); });
      };
      bindSel('hair', 'hair'); bindSel('outfit', 'outfit'); bindSel('glasses', 'glasses'); bindSel('acc', 'accessory');

      ctrlEl.querySelectorAll('.swatch').forEach(btn => {
        btn.addEventListener('click', () => {
          avatarObj[btn.dataset.k] = btn.dataset.v;
          ctrlEl.querySelectorAll(`.swatch[data-k="${btn.dataset.k}"]`).forEach(b => b.classList.toggle('active', b === btn));
          updatePrev();
        });
      });
    },

    // Interactive 4-Step Guided Onboarding
    showTutorialStep(idx) {
      const steps = global.JKData.TUTORIAL_STEPS;
      const card = $('tutorial-card');
      if (!card || !steps || idx < 0 || idx >= steps.length) {
        if (card) card.classList.remove('show');
        if (this.G) { this.G.tutorialDone = true; this.saveGame(false); }
        return;
      }
      this.G.tutorialStep = idx;
      const s = steps[idx];
      $('tut-step-badge').textContent = `Panduan ${s.step} / ${steps.length}`;
      $('tut-title').textContent = s.title;
      $('tut-desc').textContent = s.desc;
      $('tut-example').textContent = s.example;
      $('btn-tut-act').textContent = s.actionLabel;
      $('btn-tut-prev').style.visibility = idx === 0 ? 'hidden' : 'visible';
      $('btn-tut-next').textContent = idx === steps.length - 1 ? 'Selesai' : 'Lanjut';
      card.classList.add('show');
    },

    startGame(stateObj) {
      this.G = stateObj;
      global.JKMultiplayer.init(stateObj.mp);
      global.JKNpcAI.syncResidents(this.G);

      const show = (id, disp) => { const el = $(id); if (el) el.style.display = disp; };
      const authScr = $('auth-screen');
      if (authScr) authScr.classList.add('hidden');
      show('hud-pill-wrap', 'flex');
      show('rail-left', 'flex');
      show('rail-right', 'flex');
      show('hud-bottom', 'grid');

      const canvas = $('game-canvas');
      if (canvas && global.JKRenderer) {
        global.JKRenderer.init(canvas, {
          onBuildingClick: (b) => {
            global.JKAudio.init(); global.JKAudio.sfx('click');
            if (b.isKavlingForSale) this.openKavlingBuyModal(b);
            else if (b.type === 'kos_utama') this.openPanel('kos');
            else this.openBuildingInteriorModal(b);
          },
          onNeighborClick: () => {
            global.JKAudio.init(); global.JKAudio.sfx('click');
            const active = global.JKMultiplayer.getActiveNeighbor();
            if (active) this.openNeighborPeekModal(active, 'rooms');
            else this.openPanel('multiplayer');
          },
          onTileClick: (gx, gy) => this.handleEditTileClick(gx, gy)
        });
      }

      this.recalcMetrics();
      this.updateHud();
      this.renderEditToolbar();

      // Pastikan profil & Kode Juragan selalu terdaftar dan sinkron dengan database Supabase
      if (global.JKAuth && global.JKAuth.isCloud()) {
        global.JKAuth.bootstrapProfile({
          displayName: this.G.playerName,
          kosName: this.G.kosName,
          district: this.G.district,
          avatar: this.G.avatar,
          preferredCode: this.G.juraganCode
        }).then((boot) => {
          if (boot && boot.ok && boot.profile?.juragan_code) {
            this.G.juraganCode = boot.profile.juragan_code;
            this.updateHud();
          }
          this.saveGame(true);
        });
      }

      if (!this.G.tutorialDone) {
        this.showTutorialStep(this.G.tutorialStep || 0);
      }

      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.lastFrame = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
        this.lastFrame = now;
        this.tick(dt);
        if (global.JKRenderer) global.JKRenderer.render(this.G, dt);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
      window.addEventListener('beforeunload', () => this.saveGame(false));
    },

    bindHudUI() {
      const onClick = (id, fn) => { const el = $(id); if (el) el.addEventListener('click', fn); };

      onClick('btn-modal-close', () => this.closeModal());
      const backdrop = $('modal-backdrop');
      if (backdrop) backdrop.addEventListener('click', (e) => { if (e.target.id === 'modal-backdrop') this.closeModal(); });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { this.closeModal(); if (this.editMode) this.toggleEditMode(false); }
      });

      onClick('btn-tutorial-open', () => { global.JKAudio.init(); global.JKAudio.sfx('click'); this.showTutorialStep(0); });
      onClick('btn-tut-skip', () => { const c = $('tutorial-card'); if (c) c.classList.remove('show'); if (this.G) { this.G.tutorialDone = true; this.saveGame(false); } });
      onClick('btn-tut-prev', () => this.showTutorialStep((this.G?.tutorialStep || 1) - 1));
      onClick('btn-tut-next', () => this.showTutorialStep((this.G?.tutorialStep || 0) + 1));
      onClick('btn-tut-act', () => {
        const step = global.JKData.TUTORIAL_STEPS[this.G?.tutorialStep || 0];
        if (!step) return;
        const c = $('tutorial-card'); if (c) c.classList.remove('show');
        if (step.actionPanel === 'done') { this.G.tutorialDone = true; this.saveGame(false); toast('Selamat bermain, Juragan!', 'ok'); }
        else if (step.actionPanel === 'layout') this.toggleEditMode(true);
        else this.openPanel(step.actionPanel);
      });

      document.querySelectorAll('.spd-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          global.JKAudio.init(); global.JKAudio.sfx('click');
          if (!this.G) return;
          this.G.speed = Number(btn.dataset.spd);
          document.querySelectorAll('.spd-btn').forEach(b => b.classList.toggle('active', b === btn));
        });
      });

      onClick('btn-rail-story', () => { global.JKAudio.init(); global.JKAudio.sfx('click'); this.openStoryModal(); });
      onClick('btn-rail-district', () => { global.JKAudio.init(); global.JKAudio.sfx('click'); this.openPanel('settings'); });
      onClick('btn-rail-guide', () => { global.JKAudio.init(); global.JKAudio.sfx('click'); this.showTutorialStep(0); });
      onClick('btn-rail-menu', () => { global.JKAudio.init(); global.JKAudio.sfx('click'); this.openPanel('settings'); });
      onClick('btn-rail-mp', () => { global.JKAudio.init(); global.JKAudio.sfx('click'); if (global.JKRenderer) global.JKRenderer.centerOn(17, 6); this.openPanel('multiplayer'); });
      onClick('btn-rail-audio', () => {
        global.JKAudio.init();
        const muted = global.JKAudio.toggleMute();
        const lbl = $('lbl-audio-rail'); if (lbl) lbl.textContent = muted ? 'Mati' : 'Audio';
      });
      onClick('btn-speed-cycle', () => {
        global.JKAudio.init(); global.JKAudio.sfx('click');
        if (!this.G) return;
        const seq = [1, 2, 3, 0];
        this.G.speed = seq[(seq.indexOf(this.G.speed) + 1) % seq.length];
        const b = $('btn-speed-cycle');
        if (b) { b.textContent = this.G.speed === 0 ? 'II' : `${this.G.speed}x`; b.classList.toggle('fast', this.G.speed >= 2); }
      });
      onClick('kabar-banner', () => {
        global.JKAudio.init(); global.JKAudio.sfx('click');
        if (this.G?.pendingEvent) this.showSpontaneousStory(this.G.pendingEvent);
        else this.openPanel('missions');
      });
      onClick('btn-cs-skip', () => {
        const cs = $('cutscene-overlay'); if (cs) cs.classList.remove('open');
        global.JKAudio.sfx('click');
      });
      onClick('btn-sp-skip', () => {
        global.JKAudio.init(); global.JKAudio.sfx('click');
        const pop = $('story-popup'); if (pop) pop.classList.remove('show');
        if (this.G) { this.G.pendingEvent = null; this.G.eventCooldown = 26; this.updateHud(); }
        toast('Cerita dadakan dilewati.');
      });
      onClick('btn-sp-help', () => {
        global.JKAudio.init(); global.JKAudio.sfx('click');
        const pop = $('story-popup'); if (pop) pop.classList.remove('show');
        const ev = this.G?.pendingEvent;
        if (!ev) return;
        this.G.pendingEvent = null;
        this.G.eventCooldown = 34;
        global.JKMinigames.open(ev, (res) => {
          this.G.cash += (res.cashDelta || 0); this.G.rep += (res.repDelta || 0);
          this.G.stats.minigamesWon = (this.G.stats.minigamesWon || 0) + 1;
          global.JKAudio.sfx('success');
          toast(`Grade ${res.grade}: ${res.summary || 'Warga sangat terbantu!'}`, 'ok');
          this.updateHud(); this.saveGame(false);
        });
      });

      onClick('btn-hud-profile', () => this.openPanel('settings'));
      onClick('story-chip', () => this.openStoryModal());

      onClick('btn-nbr-next', () => {
        global.JKAudio.init(); global.JKAudio.sfx('click');
        const list = global.JKMultiplayer.neighbors;
        if (list.length > 0) {
          global.JKMultiplayer.selectSlot((global.JKMultiplayer.activeSlotIndex + 1) % list.length);
          this.updateHud();
          toast(`Pulau tetangga berganti ke ${global.JKMultiplayer.getActiveNeighbor().kos_name}.`);
        }
      });

      onClick('btn-nbr-visit', () => {
        global.JKAudio.init(); global.JKAudio.sfx('click');
        if (global.JKRenderer) global.JKRenderer.centerOn(18, 6);
        this.openPanel('multiplayer');
      });

      onClick('btn-zoom-in', () => global.JKRenderer && global.JKRenderer.zoomBy(1.18));
      onClick('btn-zoom-out', () => global.JKRenderer && global.JKRenderer.zoomBy(0.84));
      onClick('btn-cam-home', () => global.JKRenderer && global.JKRenderer.centerOn(6, 6));
      onClick('btn-cam-bridge', () => global.JKRenderer && global.JKRenderer.centerOn(16, 6));
      onClick('btn-exit-edit', () => this.toggleEditMode(false));

      document.querySelectorAll('#hud-bottom .nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          global.JKAudio.init(); global.JKAudio.sfx('click');
          const p = btn.dataset.panel;
          if (p === 'layout') this.toggleEditMode(!this.editMode);
          else this.openPanel(p);
        });
      });
    },

    tick(dt) {
      if (!this.G) return;
      const simDt = dt * (this.G.speed || 0);
      if (simDt > 0) {
        const prevH = Math.floor(this.G.hour);
        this.G.hour += simDt * 0.165;
        const currH = Math.floor(this.G.hour);
        if (currH > prevH) {
          const b = this.calcMonthlyBreakdown();
          const hourlyNet = Math.round((b.net / 4) / 24);
          if (hourlyNet !== 0) {
            this.G.cash += hourlyNet;
            const cEl = $('hud-cash');
            if (cEl) cEl.textContent = fmtRp(this.G.cash);
            notifyCash(hourlyNet, hourlyNet > 0 ? 'Sewa & Usaha' : 'Utilitas');
            if (hourlyNet > 0 && currH % 3 === 0) global.JKAudio.sfx('coin');
          }
        }
        if (this.G.hour >= 24) { this.G.hour -= 24; this.onNewDay(); }
        const tod = this.G.hour < 11 ? 'pagi' : this.G.hour < 15.5 ? 'siang' : this.G.hour < 18.5 ? 'sore' : 'malam';
        global.JKAudio.setMood(tod, this.G.weather);

        if (!this.G.pendingEvent) {
          this.G.eventCooldown -= simDt;
          if (this.G.eventCooldown <= 0 && this.G.residents.length >= 1) {
            const ev = this.pickNonRepeatingEvent();
            this.G.pendingEvent = ev;
            this.G.eventCooldown = 38 + Math.random() * 18;
            global.JKAudio.sfx('bell');
            this.showSpontaneousStory(ev);
            this.updateHud();
          }
        }
        this.tickTimers(dt);
        global.JKNpcAI.update(simDt, this.G);
      }

      this.saveTimer += dt;
      if (this.saveTimer >= 12) { this.saveTimer = 0; this.saveGame(false); }
      this.updateClockOnly();
    },

    onNewDay() {
      this.G.day += 1;
      this.G.weather = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];

      // Decay cleanliness slightly (slower if Laundry is placed near kos!)
      const fx = global.JKData.evaluateLayoutEffects(this.G.buildings, this.G.weather);
      const decay = fx.hasLaundryNear ? 2 : 5;
      this.G.rooms.forEach(r => {
        if (r.residentId) r.cleanliness = Math.max(40, (r.cleanliness || 85) - decay);
      });

      // Add fresh unique non-repeating applicant
      if (this.G.applicants.length < 4) {
        const used = this.getUsedNamesSet();
        const ap = global.JKData.createApplicant(this.G.district, used);
        this.G.usedNames = Array.from(used);
        this.G.applicants.push(ap);
      }

      this.settleDailyIncome();
      this.recalcMetrics();
      this.updateHud();
      this.saveGame(true);
    },

    startTimedJob(job) {
      if (!Array.isArray(this.G.activeTimers)) this.G.activeTimers = [];
      if (this.G.activeTimers.some(t => t.targetId === job.targetId)) {
        toast('Sedang dikerjakan, tunggu hingga selesai!', 'err');
        return false;
      }
      // Kang Asep speeds up all construction/cleaning timers by 35%!
      const hasAsep = (this.G.hiredStaff || []).includes('staff_asep');
      const dur = Math.max(3, Math.round(job.duration * (hasAsep ? 0.65 : 1)));
      this.G.activeTimers.push({ ...job, total: dur, remaining: dur });
      global.JKAudio.sfx('build');
      toast(`${job.label} dimulai (${dur} detik${hasAsep ? ', dipercepat Kang Asep!' : ''})`, 'ok');
      this.updateHud();
      return true;
    },

    ensureTimedQuests() {
      if (!this.G) return;
      if (!Array.isArray(this.G.timedQuests)) this.G.timedQuests = [];
      const claimed = this.G.claimedQuests || [];
      const activeIds = new Set(this.G.timedQuests.map(q => q.id));
      const pool = DIVERSE_QUESTS.filter(q => !claimed.includes(q.id) && !activeIds.has(q.id));
      while (this.G.timedQuests.length < 3 && pool.length > 0) {
        const idx = Math.floor(Math.random() * pool.length);
        const q = pool.splice(idx, 1)[0];
        const ttl = 90 + Math.floor(Math.random() * 90); // 90..180 detik waktu misi!
        this.G.timedQuests.push({ id: q.id, remaining: ttl, total: ttl });
      }
    },

    tickTimers(dt) {
      // Tick expiring timed quests!
      if (this.G) {
        if (!Array.isArray(this.G.timedQuests) || this.G.timedQuests.length === 0) this.ensureTimedQuests();
        let qExpired = false;
        for (let i = this.G.timedQuests.length - 1; i >= 0; i--) {
          const tq = this.G.timedQuests[i];
          tq.remaining -= dt * Math.max(1, this.G.speed || 1);
          if (tq.remaining <= 0) {
            const def = DIVERSE_QUESTS.find(x => x.id === tq.id);
            this.G.timedQuests.splice(i, 1);
            qExpired = true;
            if (def) toast(`Misi "${def.title}" habis waktu dan menghilang.`, 'err');
          }
        }
        if (qExpired) {
          this.ensureTimedQuests();
          this.updateHud();
        }
        // Auto-expire spontaneous story popup after 28s if ignored
        if (this.G.pendingEvent) {
          this._spExpiry = (this._spExpiry || 28) - dt;
          if (this._spExpiry <= 0) {
            this._spExpiry = 28;
            const pop = $('story-popup'); if (pop) pop.classList.remove('show');
            this.G.pendingEvent = null;
            this.updateHud();
          }
        } else {
          this._spExpiry = 28;
        }
      }
      if (!this.G || !Array.isArray(this.G.activeTimers) || this.G.activeTimers.length === 0) return;
      let anyDone = false;
      for (let i = this.G.activeTimers.length - 1; i >= 0; i--) {
        const t = this.G.activeTimers[i];
        t.remaining -= dt * Math.max(1, this.G.speed || 1);
        if (t.remaining <= 0) {
          this.G.activeTimers.splice(i, 1);
          this.completeTimedJob(t);
          anyDone = true;
        }
      }
      // Refresh open modal live if timer finished or once per second while kos/kavling open
      this._timerUiAcc = (this._timerUiAcc || 0) + dt;
      if (anyDone || this._timerUiAcc >= 1.0) {
        this._timerUiAcc = 0;
        const m = $('modal-backdrop');
        if (m && m.classList.contains('open') && this._lastOpenPanel && ['kos', 'kavling', 'missions'].includes(this._lastOpenPanel)) {
          this.openPanel(this._lastOpenPanel);
        }
      }
    },

    completeTimedJob(job) {
      global.JKAudio.sfx('success');
      if (job.kind === 'unlock_room') {
        const rm = this.G.rooms.find(r => r.id === job.targetId);
        if (rm) { rm.unlocked = true; this.G.rep += 8; toast(`Kamar ${rm.roomNo} resmi dibuka & siap dihuni!`, 'ok'); }
      } else if (job.kind === 'clean_room') {
        const rm = this.G.rooms.find(r => r.id === job.targetId);
        if (rm) { rm.cleanliness = 100; toast(`Kamar ${rm.roomNo} selesai dibersihkan (100%)!`, 'ok'); }
      } else if (job.kind === 'up_item') {
        const rm = this.G.rooms.find(r => r.id === job.targetId);
        if (rm) { rm.upgrades[job.itemKey] = true; this.G.rep += 6; toast(`${job.label} selesai dipasang!`, 'ok'); }
      } else if (job.kind === 'up_tier') {
        const rm = this.G.rooms.find(r => r.id === job.targetId);
        if (rm) { rm.tier = job.nextTierId; this.G.rep += 12; toast(`Kamar ${rm.roomNo} naik kelas ke ${job.nextTierName}!`, 'ok'); }
      } else if (job.kind === 'add_floor') {
        this.G.floors += 1;
        this.G.rooms.push(...global.JKData.createFloorRooms(this.G.floors));
        this.G.rep += 20;
        toast(`Lantai ${this.G.floors} selesai dibangun! Buka 4 kamarnya satu per satu.`, 'ok');
      } else if (job.kind === 'build_kavling') {
        this.G.buildings.push({ id: 'b_' + Date.now(), type: job.kavType, x: job.x, y: job.y, rot: 0 });
        this.G.rep += 12;
        toast(`${job.label} selesai dibangun & mulai beroperasi!`, 'ok');
      }
      this.recalcMetrics();
      this.updateHud();
      this.saveGame(true);
    },

    calcMonthlyBreakdown() {
      const d = global.JKData.DISTRICTS[this.G.district] || global.JKData.DISTRICTS.kampus;
      let rentIn = 0, plnOut = 0, pdamOut = 0;
      this.G.rooms.forEach(r => {
        if (!r.residentId) return;
        rentIn += global.JKData.calcRoomRent(r, this.G.district);
        const t = global.JKData.ROOM_TIERS.find(x => x.id === r.tier) || global.JKData.ROOM_TIERS[0];
        const acExtra = r.upgrades?.cooling ? 55000 : 0;
        plnOut += Math.round((t.elecCost + acExtra) * d.utilMult);
        pdamOut += Math.round(t.waterCost * d.utilMult);
      });
      const hasRini = (this.G.hiredStaff || []).includes('staff_rini');
      const rawBiz = this.G.buildings.reduce((s, b) => { const net = global.JKData.PLACEABLES[b.type]?.monthlyNet || 0; return s + (net > 0 ? net : 0); }, 0);
      const bizIn = Math.round(rawBiz * (hasRini ? 1.25 : 1));
      const wifiOut = this.G.residents.length > 0 ? 350000 : 150000;
      const rtOut = 120000 + this.G.floors * 45000;
      const maintOut = this.G.buildings.reduce((s, b) => {
        const net = global.JKData.PLACEABLES[b.type]?.monthlyNet || 0;
        return s + (net < 0 ? Math.abs(net) : 0);
      }, 0);
      const staffOut = (this.G.hiredStaff || []).reduce((s, sid) => s + (global.JKData.STAFF_ROLES.find(x => x.id === sid)?.salary || 0), 0);
      const net = rentIn + bizIn - (plnOut + pdamOut + wifiOut + rtOut + maintOut + staffOut);
      return { rentIn, bizIn, plnOut, pdamOut, wifiOut, rtOut, maintOut, net };
    },

    settleDailyIncome() {
      const b = this.calcMonthlyBreakdown();
      const dailyNet = Math.round(b.net / 4);
      this.G.lastLedger = { day: this.G.day, ...b, dailyNet };
      this.G.stats.monthsPassed = (this.G.stats.monthsPassed || 0) + 1;
      if (dailyNet !== 0) {
        global.JKAudio.sfx(dailyNet > 0 ? 'coin' : 'warn');
        toast(`Ringkasan Hari ${this.G.day}: arus kas ${dailyNet >= 0 ? '+' : ''}${fmtRp(dailyNet)} masuk bertahap tiap jam.`, dailyNet >= 0 ? 'ok' : 'err');
      }
    },

    pickNonRepeatingEvent() {
      const all = (global.JKMinigames && Array.isArray(global.JKMinigames.EVENTS)) ? global.JKMinigames.EVENTS : [];
      if (all.length === 0) return global.JKMinigames.pickEvent(this.G);
      if (!Array.isArray(this.G.seenEventIds)) this.G.seenEventIds = [];
      // Rotate strictly across ALL 6 distinct mini-game genres so 'inspeksi' never dominates!
      const engineOrder = ['ojek', 'antrean', 'perbaikan', 'ronda', 'mediasi', 'tata_ruang', 'inspeksi'];
      const nextEng = engineOrder[this.G.seenEventIds.length % engineOrder.length];
      let pool = all.filter(e => (e.type || e.engine) === nextEng && !this.G.seenEventIds.includes(e.id));
      if (pool.length === 0) pool = all.filter(e => (e.type || e.engine) === nextEng);
      if (pool.length === 0) pool = all.filter(e => !this.G.seenEventIds.includes(e.id));
      if (pool.length === 0) { this.G.seenEventIds = []; pool = all; }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      this.G.seenEventIds.push(pick.id);
      return pick;
    },

    showSpontaneousStory(ev) {
      const pop = $('story-popup');
      if (!pop || !ev) return;
      const npcs = Object.values(global.JKData.STORY_NPCS);
      const speaker = (this.G.residents && this.G.residents.length > 0 && Math.random() < 0.55)
        ? this.G.residents[Math.floor(Math.random() * this.G.residents.length)]
        : npcs[Math.floor(Math.random() * npcs.length)];
      const avEl = $('sp-avatar');
      if (avEl) avEl.innerHTML = global.JKAvatar.renderAvatarSVG(speaker.avatar, 'kaget', 48);
      if ($('sp-tag')) $('sp-tag').textContent = `CERITA DADAKAN · ${speaker.name}`;
      if ($('sp-title')) $('sp-title').textContent = ev.title;
      if ($('sp-desc')) $('sp-desc').textContent = ev.desc || 'Juragan, warga sekitar butuh bantuanmu sebentar! (Bisa dilewati jika sibuk).';
      pop.classList.add('show');
    },

    recalcMetrics() {
      const fx = global.JKData.evaluateLayoutEffects(this.G.buildings, this.G.weather);
      this.G.dtk = Math.min(100, fx.totalDtk + this.G.floors * 6);
      this.G.residents.forEach(res => {
        const room = this.G.rooms.find(r => r.residentId === res.id);
        let roomBonus = 0;
        if (room) {
          if (room.tier === 'nyaman') roomBonus += 6;
          if (room.tier === 'vip') roomBonus += 12;
          Object.keys(global.JKData.ROOM_UPGRADES).forEach(k => {
            if (room.upgrades?.[k]) roomBonus += global.JKData.ROOM_UPGRADES[k].moodBonus;
          });
          if (room.cleanliness < 60) roomBonus -= 8;
        }
        const jakaBonus = (this.G.hiredStaff || []).includes('staff_jaka') ? 8 : 0;
        res.mood = Math.max(30, Math.min(100, 68 + fx.totalMood + roomBonus + jakaBonus));
      });
      const synEl = $('edit-synergy-text');
      if (synEl) {
        const sign = fx.totalMood >= 0 ? '+' : '';
        synEl.textContent = `Pengaruh Tata Letak ke Penghuni: ${sign}${fx.totalMood} Mood · DTK ${this.G.dtk}/100${fx.noisyGenset ? ' (Genset terlalu dekat kos!)' : ''}`;
      }
    },

    updateClockOnly() {
      if (!this.G) return;
      const hh = String(Math.floor(this.G.hour)).padStart(2, '0');
      const mm = String(Math.floor((this.G.hour % 1) * 60)).padStart(2, '0');
      const el = $('hud-clock');
      if (el) el.textContent = `Hari ${this.G.day}, ${hh}:${mm}`;
    },

    updateHud() {
      if (!this.G) return;
      const setTxt = (id, t) => { const el = $(id); if (el) el.textContent = t; };
      const d = global.JKData.DISTRICTS[this.G.district] || global.JKData.DISTRICTS.kampus;
      const avgMood = this.G.residents.length > 0
        ? Math.round(this.G.residents.reduce((s, r) => s + r.mood, 0) / this.G.residents.length)
        : 80;

      const avEl = $('hud-avatar');
      if (avEl) avEl.innerHTML = global.JKAvatar.renderAvatarSVG(this.G.avatar, 'senang', 34);
      setTxt('hud-kos-name', this.G.kosName);
      setTxt('hud-district-name', `${d.name} (Lt.${this.G.floors})`);
      setTxt('hud-cash', fmtRp(this.G.cash));
      const dailyEst = Math.round(this.calcMonthlyBreakdown().net / 4);
      const drEl = $('hud-daily-rate');
      if (drEl) {
        drEl.textContent = `${dailyEst >= 0 ? '+' : ''}${fmtRp(dailyEst)}/hr`;
        drEl.style.color = dailyEst >= 0 ? '#15803d' : '#dc2626';
      }
      const qBadge = $('badge-quest');
      if (qBadge) {
        const anyReady = DIVERSE_QUESTS.some(q => !(this.G.claimedQuests || []).includes(q.id) && q.check(this.G));
        qBadge.style.display = anyReady ? 'inline-flex' : 'none';
      }
      setTxt('hud-occ', `${this.G.residents.length} / ${this.G.rooms.length}`);
      setTxt('hud-rep-mood', `${this.G.rep} / ${avgMood}%`);
      const wMap = { cerah: 'Cerah', mendung: 'Mendung', hujan: 'Hujan', badai: 'Badai' };
      setTxt('hud-weather', wMap[this.G.weather] || 'Cerah');

      const dot = $('hud-conn-dot');
      const st = global.JKMultiplayer.state;
      if (dot) {
        dot.className = 'conn-dot-pill ' + (st === 'LIVE BERSAMA' ? 'live' : st === 'TERHUBUNG' ? 'connected' : '');
        dot.title = st;
      }

      const kabar = $('kabar-banner');
      const act = global.JKData.STORY_ACTS.find(a => a.act === this.G.storyAct);
      if (kabar) {
        if (this.G.pendingEvent) {
          kabar.classList.add('show');
          setTxt('kabar-tag', 'KABAR');
          setTxt('kabar-text', this.G.pendingEvent.title);
        } else if (act) {
          kabar.classList.add('show');
          const done = act.check(this.G);
          setTxt('kabar-tag', done ? 'KLAIM' : 'MISI');
          setTxt('kabar-text', done ? `${act.title} selesai! Tap untuk klaim hadiah.` : act.goalText);
        } else {
          kabar.classList.remove('show');
        }
      }

      const appBadge = $('badge-app');
      if (appBadge) {
        appBadge.style.display = this.G.applicants.length > 0 ? 'inline-flex' : 'none';
        appBadge.textContent = String(this.G.applicants.length);
      }
      const evBadge = $('badge-event');
      if (evBadge) evBadge.style.display = this.G.pendingEvent ? 'inline-flex' : 'none';
      const unreadMail = global.JKMultiplayer.mailbox.filter(m => m.status === 'unread').length;
      const mailBadge = $('badge-mail');
      if (mailBadge) { mailBadge.style.display = unreadMail > 0 ? 'inline-flex' : 'none'; mailBadge.textContent = String(unreadMail); }
    },

    toggleEditMode(on) {
      this.editMode = Boolean(on);
      const bar = $('edit-bar');
      if (bar) bar.classList.toggle('show', this.editMode);
      if (global.JKRenderer) global.JKRenderer.setEditMode(this.editMode, this.placingType);
      this.recalcMetrics();
      if (this.editMode) toast('Mode Tata Kota: pasang Taman/Warkop dekat kos untuk +Mood, jauhkan Genset!');
    },

    renderEditToolbar() {
      const wrap = $('edit-items');
      if (!wrap) return;
      const items = Object.values(global.JKData.PLACEABLES);
      wrap.innerHTML = items.map(it => `
        <button type="button" class="edit-item ${it.id === this.placingType ? 'active' : ''}" data-type="${it.id}">
          ${it.id === 'kos_utama' ? 'Pindah Kos' : it.name}${it.cost > 0 ? ' (' + (it.cost / 1000) + 'rb)' : ''}
        </button>
      `).join('');
      wrap.querySelectorAll('.edit-item').forEach(btn => {
        btn.addEventListener('click', () => {
          this.placingType = btn.dataset.type;
          wrap.querySelectorAll('.edit-item').forEach(b => b.classList.toggle('active', b === btn));
          if (global.JKRenderer) global.JKRenderer.setEditMode(this.editMode, this.placingType);
          global.JKAudio.sfx('click');
        });
      });
    },

    handleEditTileClick(gx, gy) {
      if (!this.editMode || !this.G) return;
      const def = global.JKData.PLACEABLES[this.placingType];
      if (!def) return;
      if (gx < 0 || gy < 0 || gx + def.w > 14 || gy + def.h > 14) {
        toast('Di luar batas lahan pulau utama.', 'err'); return;
      }
      if (def.needsRoad && !global.JKNpcAI.checkRoadAccess(this.G.buildings, gx, gy, def.w, def.h)) {
        toast('Bangunan ini wajib tersambung ke jalan utama (jalur tengah)!', 'err');
        global.JKAudio.sfx('warn'); return;
      }
      const overlap = this.G.buildings.some(b => {
        if (this.placingType === 'kos_utama' && b.type === 'kos_utama') return false;
        const bd = global.JKData.PLACEABLES[b.type] || { w: 1, h: 1 };
        return !(gx + def.w <= b.x || gx >= b.x + bd.w || gy + def.h <= b.y || gy >= b.y + bd.h);
      });
      if (overlap) { toast('Petak sudah terisi bangunan lain.', 'err'); global.JKAudio.sfx('warn'); return; }

      if (this.placingType === 'kos_utama') {
        const kos = this.G.buildings.find(b => b.type === 'kos_utama');
        if (kos) { kos.x = gx; kos.y = gy; }
        toast('Gedung Kos Utama dipindahkan! Pengaruh tata letak diperbarui.', 'ok');
      } else {
        if (this.G.cash < def.cost) { toast(`Kas belum cukup, butuh ${fmtRp(def.cost)}.`, 'err'); global.JKAudio.sfx('warn'); return; }
        this.G.cash -= def.cost;
        this.G.buildings.push({ id: 'b_' + Date.now(), type: def.id, x: gx, y: gy, rot: 0 });
        toast(`${def.name} dibangun! Lihat efek Mood pada penghuni.`, 'ok');
      }
      global.JKAudio.sfx('build');
      this.recalcMetrics(); this.updateHud(); this.saveGame(false);
    },

    openModal(title, html) {
      const t = $('modal-title'), b = $('modal-body'), m = $('modal-backdrop');
      if (t) t.textContent = title;
      if (b) b.innerHTML = html;
      if (m) m.classList.add('open');
    },

    closeModal() { const m = $('modal-backdrop'); if (m) m.classList.remove('open'); },

    playCutscene(actNum) {
      const sc = CUTSCENES[actNum] || CUTSCENES[1];
      const ov = $('cutscene-overlay');
      if (!ov || !sc) return;
      const npc = global.JKData.STORY_NPCS[sc.npc] || global.JKData.STORY_NPCS.kang_asep;
      if ($('cs-act-label')) $('cs-act-label').textContent = sc.title;
      // Illustrated atmospheric widescreen backdrop SVG
      const bgEl = $('cs-bg');
      if (bgEl) {
        bgEl.innerHTML = `<svg viewBox="0 0 900 420" preserveAspectRatio="xMidYMid slice" width="100%" height="100%">
          <defs><linearGradient id="csg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${sc.sky[0]}"/><stop offset="100%" stop-color="${sc.sky[1]}"/></linearGradient></defs>
          <rect width="900" height="420" fill="url(#csg)"/>
          <circle cx="720" cy="110" r="46" fill="#FEF08A" opacity="0.75"/>
          <path d="M0 320 L120 260 L240 290 L380 230 L520 275 L680 220 L900 280 L900 420 L0 420 Z" fill="rgba(15,23,42,0.52)"/>
          <rect x="110" y="210" width="90" height="140" fill="rgba(15,23,42,0.72)"/>
          <rect x="640" y="185" width="110" height="165" fill="rgba(15,23,42,0.72)"/>
        </svg>`;
      }

      let beatIdx = 0;
      const renderBeat = (customReply = null) => {
        const b = sc.beats[beatIdx];
        const pActor = $('cs-actor-player');
        const nActor = $('cs-actor-npc');
        const isPlayer = !customReply && b.side === 'player';
        if (pActor) {
          pActor.innerHTML = global.JKAvatar.renderAvatarSVG(this.G.avatar, isPlayer ? (b.expr || 'netral') : 'netral', 112);
          pActor.className = 'cs-actor ' + (isPlayer ? 'active' : 'dim');
        }
        if (nActor) {
          nActor.innerHTML = global.JKAvatar.renderAvatarSVG(npc.avatar, !isPlayer ? (customReply ? 'senang' : (b.expr || 'netral')) : 'netral', 112);
          nActor.className = 'cs-actor ' + (!isPlayer ? 'active' : 'dim');
        }
        if ($('cs-speaker')) $('cs-speaker').textContent = isPlayer ? `${this.G.playerName} (Juragan)` : `${npc.name} · ${npc.role}`;
        if ($('cs-line')) $('cs-line').textContent = customReply || b.text;

        const chWrap = $('cs-choices');
        if (!chWrap) return;
        if (customReply) {
          chWrap.innerHTML = '<button type="button" class="btn btn-primary btn-sm" id="cs-finish-btn">Lanjut ke Kota</button>';
          $('cs-finish-btn').addEventListener('click', () => { ov.classList.remove('open'); global.JKAudio.sfx('success'); });
        } else if (b.choices) {
          chWrap.innerHTML = b.choices.map((ch, i) => `<button type="button" class="btn btn-amber btn-sm cs-ch-btn" data-ci="${i}">${ch.label}</button>`).join('');
          chWrap.querySelectorAll('.cs-ch-btn').forEach(btn => {
            btn.addEventListener('click', () => {
              const ch = b.choices[Number(btn.dataset.ci)];
              if (ch.cash) { this.G.cash += ch.cash; notifyCash(ch.cash, 'Pilihan Cerita'); }
              if (ch.rep) this.G.rep += ch.rep;
              global.JKAudio.sfx('coin');
              this.updateHud(); this.saveGame(false);
              renderBeat(ch.reply);
            });
          });
        } else {
          chWrap.innerHTML = '<button type="button" class="btn btn-primary btn-sm" id="cs-next-btn">Lanjut &rarr;</button>';
          $('cs-next-btn').addEventListener('click', () => {
            global.JKAudio.sfx('click');
            beatIdx += 1;
            if (beatIdx >= sc.beats.length) ov.classList.remove('open');
            else renderBeat();
          });
        }
      };

      ov.classList.add('open');
      renderBeat();
    },

    openStoryModal() {
      const act = global.JKData.STORY_ACTS.find(a => a.act === this.G.storyAct);
      if (!act) {
        this.openModal('Cerita Utama Selesai', '<p>Seluruh 4 Babak Storyline selesai! Kamu bebas memperluas kamar, menata kota 4 daerah, dan memimpin Festival Kepulauan.</p>');
        return;
      }
      const npc = global.JKData.STORY_NPCS[act.npc];
      const done = act.check(this.G);
      const html = `
        <div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:16px">
          ${global.JKAvatar.renderAvatarSVG(npc.avatar, done ? 'senang' : 'netral', 72)}
          <div>
            <strong>${npc.name}</strong> <span style="font-size:0.82rem;color:#6b6159">(${npc.role})</span>
            <p style="margin:6px 0 0;font-size:0.92rem;color:#4a423d;line-height:1.5">"${done ? act.completeText : act.intro}"</p>
          </div>
        </div>
        <div class="list-card">
          <div><strong>Target ${act.title}</strong><small>${act.goalText}</small></div>
          <span class="room-status ${done ? 'occ' : 'empty'}">${done ? 'Siap Klaim' : 'Berjalan'}</span>
        </div>
        <div style="font-size:0.88rem;color:#1f8a5b;font-weight:700;margin:12px 0">Hadiah: ${fmtRp(act.rewardCash)} + ${act.rewardRep} Reputasi</div>
        ${done ? `<button type="button" class="btn btn-teal btn-full" id="btn-claim-act">Klaim Hadiah &amp; Lanjut Babak ${act.act + 1}</button>` : ''}
      `;
      this.openModal(act.title, html);
      const btn = $('btn-claim-act');
      if (btn) btn.addEventListener('click', () => {
        this.G.cash += act.rewardCash; this.G.rep += act.rewardRep;
        this.G.storyClaimed.push(act.act); this.G.storyAct += 1;
        global.JKAudio.sfx('success'); toast(`${act.title} selesai!`, 'ok');
        this.updateHud(); this.saveGame(true); this.closeModal();
      });
    },

    openNeighborPeekModal(nbr, peekTab = 'rooms') {
      const isl = nbr.island || {};
      const distName = global.JKData.DISTRICTS[nbr.district]?.name || nbr.district || 'Kampus';
      const roomDetails = Array.isArray(isl.roomDetails) && isl.roomDetails.length > 0
        ? isl.roomDetails
        : Array.from({ length: Math.min(8, (isl.floors || 1) * 4) }, (_, idx) => ({
            roomNo: `${Math.floor(idx / 4) + 1}0${(idx % 4) + 1}`,
            floor: Math.floor(idx / 4) + 1,
            tier: 'standar',
            upgrades: {},
            cleanliness: 85,
            resident: null
          }));
      const bizList = (Array.isArray(isl.businesses) ? isl.businesses : []).filter(t => t !== 'kos_utama');

      let bodyHtml = '';
      if (peekTab === 'rooms') {
        bodyHtml = `
          <p style="font-size:0.8rem;color:#64748b;margin:0 0 10px">
            Mengintip interior asli <strong>${nbr.kos_name}</strong> (${isl.floors || 1} lantai · ${roomDetails.length} kamar · DTK ${isl.dtk || 50}/100):
          </p>
          <div class="room-grid">
            ${roomDetails.map(rm => `
              <div class="room-card" style="cursor:default">
                <div class="room-card-top">
                  <span class="room-no">Kamar ${rm.roomNo} (${rm.tier})</span>
                  <span class="room-status ${rm.resident ? 'occ' : 'empty'}">${rm.resident ? rm.resident.name.split(' ')[0] : 'Kosong'}</span>
                </div>
                ${renderRoomInteriorSVG(rm, rm.resident)}
                <div style="font-size:0.74rem;color:#64748b;margin-top:6px">
                  ${rm.resident ? `${rm.resident.name} (${rm.resident.role}) · Mood ${rm.resident.mood}%` : 'Belum ada penghuni'}
                </div>
              </div>
            `).join('')}
          </div>
        `;
      } else {
        bodyHtml = `
          <p style="font-size:0.8rem;color:#64748b;margin:0 0 10px">
            Fasilitas &amp; usaha yang sudah dibangun di pulau <strong>${nbr.display_name}</strong> (${distName}):
          </p>
          ${bizList.length === 0 ? '<p style="font-size:0.84rem;color:#64748b">Teman ini belum membangun kavling fasilitas tambahan di pulaunya.</p>' : bizList.map(bt => {
            const def = global.JKData.PLACEABLES[bt];
            if (!def) return '';
            return `<div class="list-card">
              <div>
                <strong>${def.name}</strong>
                <small>${def.desc}</small>
              </div>
              <span class="room-status occ">Aktif</span>
            </div>`;
          }).join('')}
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
            <button type="button" class="btn btn-teal btn-sm" id="btn-peek-help">Bantu Rawat Pulau (+Rp 75rb)</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-peek-gift">Kirim Paket Rp 100rb</button>
          </div>
        `;
      }

      const html = `
        <div class="list-card" style="margin-bottom:12px;background:#f8fafc">
          <div style="display:flex;align-items:center;gap:10px">
            ${global.JKAvatar.renderAvatarSVG(nbr.avatar, 'senang', 44)}
            <div>
              <strong>${nbr.kos_name} (${nbr.juragan_code})</strong>
              <small>Juragan ${nbr.display_name} · ${distName} · Rep ${isl.rep || 65} · ${nbr.online ? 'Online' : 'Offline'}</small>
            </div>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="btn-peek-back">Daftar Pulau</button>
        </div>
        <div class="tab-row" style="margin-bottom:12px">
          <button type="button" class="tab-btn ${peekTab === 'rooms' ? 'active' : ''}" data-ptab="rooms">Isi Kamar (${roomDetails.length})</button>
          <button type="button" class="tab-btn ${peekTab === 'facilities' ? 'active' : ''}" data-ptab="facilities">Fasilitas Pulau (${bizList.length})</button>
        </div>
        ${bodyHtml}
      `;
      this.openModal(`Intip Pulau ${nbr.display_name}`, html);

      document.querySelectorAll('[data-ptab]').forEach(btn => {
        btn.addEventListener('click', () => {
          global.JKAudio.sfx('click');
          this.openNeighborPeekModal(nbr, btn.dataset.ptab);
        });
      });
      const backBtn = $('btn-peek-back');
      if (backBtn) backBtn.addEventListener('click', () => this.openPanel('multiplayer'));

      const helpBtn = $('btn-peek-help');
      if (helpBtn) helpBtn.addEventListener('click', async () => {
        const r = await global.JKMultiplayer.performVisitAction(nbr.id, 'help_care', 0);
        if (!r.ok) { toast(r.error, 'err'); return; }
        this.G.cash += 75000; this.G.rep += 8; this.G.stats.neighborHelps += 1;
        global.JKNpcAI.spawnBridgeCourier('Bantu rawat!', true);
        global.JKAudio.sfx('success'); toast(`Bantu rawat ${nbr.display_name} berhasil (+Rp 75rb)!`, 'ok');
        this.updateHud();
      });

      const giftBtn = $('btn-peek-gift');
      if (giftBtn) giftBtn.addEventListener('click', async () => {
        if (this.G.cash < 100000) { toast('Kas kurang dari Rp 100.000.', 'err'); return; }
        const r = await global.JKMultiplayer.performVisitAction(nbr.id, 'cash', 100000);
        if (!r.ok) { toast(r.error, 'err'); return; }
        this.G.cash -= 100000; this.G.rep += 12; this.G.stats.neighborHelps += 1;
        global.JKNpcAI.spawnBridgeCourier('Paket Rp 100rb!', true);
        global.JKAudio.sfx('coin'); toast(`Paket Rp 100rb dikirim ke ${nbr.display_name}!`, 'ok');
        this.updateHud();
      });
    },

    openBuildingInteriorModal(b) {
      const def = global.JKData.PLACEABLES[b.type];
      const title = b.name || def?.name || 'Gedung Kota';
      const desc = def?.desc || 'Fasilitas umum aktif yang melayani penghuni kos dan warga kota setiap hari.';
      let sceneSvg = '';
      if (b.type === 'laundry') {
        sceneSvg = `<svg viewBox="0 0 260 120" width="100%" style="display:block;border-radius:12px;background:#F0F9FF;border:1.5px solid #BAE6FD">
          <rect x="0" y="92" width="260" height="28" fill="#E0F2FE"/>
          <rect x="24" y="42" width="52" height="54" rx="5" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>
          <circle cx="50" cy="70" r="16" fill="#BAE6FD" stroke="#0284C7" stroke-width="2"/>
          <path class="anim-spin" d="M44 66 Q50 60 56 66 Q50 76 44 66 Z" fill="#0284C7"/>
          <rect x="92" y="42" width="52" height="54" rx="5" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>
          <circle cx="118" cy="70" r="16" fill="#BAE6FD" stroke="#0284C7" stroke-width="2"/>
          <path class="anim-spin" d="M112 66 Q118 60 124 66 Q118 76 112 66 Z" fill="#38BDF8"/>
          <g class="anim-res-walk"><rect x="176" y="54" width="16" height="28" rx="4" fill="#0F766E"/><circle cx="184" cy="44" r="8" fill="#E8BA94"/></g>
          <text x="130" y="24" text-anchor="middle" font-size="11" font-weight="700" fill="#0369A1">Mesin Cuci Berputar · Cucian Penghuni Beres</text>
        </svg>`;
      } else if (b.type === 'warkop') {
        sceneSvg = `<svg viewBox="0 0 260 120" width="100%" style="display:block;border-radius:12px;background:#FFFBEB;border:1.5px solid #FDE68A">
          <rect x="0" y="92" width="260" height="28" fill="#FDE68A"/>
          <rect x="20" y="58" width="110" height="36" rx="4" fill="#92400E"/>
          <rect x="34" y="42" width="20" height="16" rx="3" fill="#334155"/><text class="anim-zzz" x="44" y="36" font-size="10" fill="#B45309">~~~</text>
          <g class="anim-res-bob"><rect x="64" y="38" width="16" height="22" rx="4" fill="#EA580C"/><circle cx="72" cy="30" r="8" fill="#D69F72"/></g>
          <g class="anim-res-walk"><rect x="168" y="56" width="16" height="28" rx="4" fill="#2563EB"/><circle cx="176" cy="46" r="8" fill="#E8BA94"/></g>
          <text x="130" y="22" text-anchor="middle" font-size="11" font-weight="700" fill="#92400E">Barista Meracik Kopi · Warga Nongkrong</text>
        </svg>`;
      } else {
        sceneSvg = `<svg viewBox="0 0 260 120" width="100%" style="display:block;border-radius:12px;background:#F8FAFC;border:1.5px solid #CBD5E1">
          <rect x="0" y="92" width="260" height="28" fill="#E2E8F0"/>
          <rect x="24" y="36" width="60" height="56" rx="4" fill="#FFFFFF" stroke="#64748B" stroke-width="1.5"/>
          <rect x="176" y="36" width="60" height="56" rx="4" fill="#FFFFFF" stroke="#64748B" stroke-width="1.5"/>
          <g class="anim-res-walk"><rect x="114" y="56" width="16" height="28" rx="4" fill="#1D4ED8"/><circle cx="122" cy="46" r="8" fill="#E8BA94"/></g>
          <g class="anim-res-bob"><rect x="142" y="58" width="16" height="26" rx="4" fill="#16A34A"/><circle cx="150" cy="48" r="8" fill="#D69F72"/></g>
          <text x="130" y="22" text-anchor="middle" font-size="11" font-weight="700" fill="#1E293B">Aktivitas Dalam ${title}</text>
        </svg>`;
      }
      const html = `
        ${sceneSvg}
        <div class="list-card" style="margin-top:12px">
          <div>
            <strong>${title}</strong>
            <small>${desc}</small>
          </div>
          <span class="room-status occ">${b.isPublic ? 'Fasilitas Umum' : 'Aktif'}</span>
        </div>
        ${def && def.monthlyNet ? `<div style="font-size:0.84rem;font-weight:700;color:${def.monthlyNet > 0 ? '#15803d' : '#b45309'};margin-bottom:12px">Dampak Kas per Siklus: ${fmtRp(def.monthlyNet)} · Mood ${def.moodBonus >= 0 ? '+' : ''}${def.moodBonus}</div>` : ''}
        ${!b.isPublic ? (() => {
          const mgMap = {
            laundry:      { type: 'antrean', engine: 'antrean', title: 'Shift Express Laundry Kiloan', desc: 'Bantu sortir & serahkan cucian penghuni tepat waktu untuk bonus omzet!' },
            warkop:       { type: 'antrean', engine: 'antrean', title: 'Jam Sibuk Warkop & Kafe', desc: 'Layani pesanan kopi & mie warga dengan cepat untuk tip ekstra!' },
            minimarket:   { type: 'antrean', engine: 'antrean', title: 'Kasir Cepat Minimarket 24J', desc: 'Bantu antrean belanja malam penghuni kos & tetangga.' },
            parkir_motor: { type: 'ojek', engine: 'ojek', title: 'Ngojek Antar Penghuni (Arcade)', desc: 'Kendarai motor ojol, hindari macet & kumpulkan koin bonus!' },
            pos_satpam:   { type: 'ronda', engine: 'ronda', title: 'Patroli Keamanan Pos Satpam', desc: 'Periksa titik rawan sekitar gerbang kos bersama satpam.' },
            taman_gazebo: { type: 'inspeksi', engine: 'inspeksi', title: 'Cari Kucing Oren di Taman', desc: 'Temukan kucing kesayangan warga yang sembunyi di taman.' }
          };
          const fm = mgMap[b.type];
          if (!fm) return '';
          const cdKey = `fac_${b.type}_day`;
          const usedToday = this.G.stats && this.G.stats[cdKey] === this.G.day;
          return usedToday
            ? `<div style="font-size:0.8rem;color:#64748b;background:#f1f5f9;padding:8px 10px;border-radius:10px">Mini-game shift ${title} hari ini sudah dimainkan. Tersedia lagi besok (Hari ${this.G.day + 1}).</div>`
            : `<button type="button" class="btn btn-primary btn-full" id="btn-fac-mg">Mainkan Mini-Game: ${fm.title} (+Bonus Kas)</button>`;
        })() : ''}
      `;
      this.openModal(`Interior ${title}`, html);

      const fmgBtn = $('btn-fac-mg');
      if (fmgBtn) {
        fmgBtn.addEventListener('click', () => {
          const mgMap = {
            laundry: {
              id: 'fac_laundry', type: 'antrean', engine: 'antrean',
              title: 'Shift Express Laundry Kiloan',
              subtitle: 'Cocokkan paket cucian penghuni yang benar secepat mungkin!',
              choices: [
                { id: 'l1', label: 'Cuci Setrika', sub: 'Kiloan Rapi' },
                { id: 'l2', label: 'Cuci Selimut', sub: 'Bedcover' },
                { id: 'l3', label: 'Express 3 Jam', sub: 'Kilat' },
                { id: 'l4', label: 'Cuci Kering', sub: 'Lipat' }
              ],
              orders: [
                { customer: 'Penghuni 101', request: 'Ambil paket Cuci Setrika 3kg ya!', answer: 'l1' },
                { customer: 'Penghuni 102', request: 'Saya titip Cuci Selimut tebal.', answer: 'l2' },
                { customer: 'Karyawan Shift', request: 'Butuh seragam besok, Express 3 Jam!', answer: 'l3' },
                { customer: 'Mahasiswa', request: 'Cuci Kering lipat saja, hemat.', answer: 'l4' },
                { customer: 'Tetangga Blok B', request: 'Baju kerja saya, paket Cuci Setrika.', answer: 'l1' }
              ]
            },
            warkop: {
              id: 'fac_warkop', type: 'antrean', engine: 'antrean',
              title: 'Jam Sibuk Warkop & Kafe',
              subtitle: 'Layani pesanan kopi & camilan warga sebelum antrean menumpuk!',
              choices: [
                { id: 'w1', label: 'Kopi Susu', sub: 'Gula Aren' },
                { id: 'w2', label: 'Mie Telur', sub: 'Kuah Hangat' },
                { id: 'w3', label: 'Es Teh Manis', sub: 'Segar' },
                { id: 'w4', label: 'Roti Bakar', sub: 'Cokelat Keju' }
              ],
              orders: [
                { customer: 'Mahasiswa', request: 'Kopi Susu gula aren satu ya!', answer: 'w1' },
                { customer: 'Driver Ojol', request: 'Es Teh Manis dingin, panas banget!', answer: 'w3' },
                { customer: 'Penghuni Kos', request: 'Hujan gini enaknya Mie Telur kuah!', answer: 'w2' },
                { customer: 'Warga Taman', request: 'Pesan Roti Bakar buat nongkrong.', answer: 'w4' },
                { customer: 'Pekerja Remote', request: 'Tambah Kopi Susu satu lagi!', answer: 'w1' }
              ]
            },
            minimarket: {
              id: 'fac_mini', type: 'antrean', engine: 'antrean',
              title: 'Kasir Cepat Minimarket 24J',
              subtitle: 'Scan dan serahkan belanjaan warga dengan cepat & akurat!',
              choices: [
                { id: 'm1', label: 'Air Mineral', sub: 'Botol 600ml' },
                { id: 'm2', label: 'Token PLN', sub: 'Prabayar' },
                { id: 'm3', label: 'Sabun & Sampo', sub: 'Alat Mandi' },
                { id: 'm4', label: 'Snack & Roti', sub: 'Camilan' }
              ],
              orders: [
                { customer: 'Penghuni 101', request: 'Beli Token PLN buat kamar ya!', answer: 'm2' },
                { customer: 'Pelari Sore', request: 'Air Mineral dingin satu botol.', answer: 'm1' },
                { customer: 'Penghuni Baru', request: 'Cari Sabun & Sampo saset.', answer: 'm3' },
                { customer: 'Anak Kos', request: 'Snack & Roti buat sarapan besok.', answer: 'm4' },
                { customer: 'Warga Blok C', request: 'Isi Token PLN 100rb ya, cepat!', answer: 'm2' }
              ]
            },
            parkir_motor: { id: 'fac_parkir', type: 'ojek', engine: 'ojek', title: 'Ngojek Antar Penghuni (Arcade)', subtitle: 'Hindari angkot & lubang jalan, kumpulkan koin bonus!', duration: 22 },
            pos_satpam:   { id: 'fac_satpam', type: 'ronda', engine: 'ronda', title: 'Patroli Keamanan Pos Satpam', desc: 'Cek titik rawan di sekitar kawasan kos!' },
            taman_gazebo: { id: 'fac_taman', type: 'inspeksi', engine: 'inspeksi', title: 'Cari Kucing Oren di Taman', desc: 'Temukan kucing oren yang bersembunyi di sekitar taman!' }
          };
          const ev = mgMap[b.type];
          if (!ev) return;
          this.closeModal();
          this.G.stats[`fac_${b.type}_day`] = this.G.day;
          global.JKMinigames.open(ev, (res) => {
            const bonus = (res.cashDelta || 150000);
            this.G.cash += bonus; this.G.rep += (res.repDelta || 10);
            this.G.stats.minigamesWon = (this.G.stats.minigamesWon || 0) + 1;
            global.JKAudio.sfx('success');
            notifyCash(bonus, title);
            toast(`Grade ${res.grade} di ${title}! Bonus ${fmtRp(bonus)}.`, 'ok');
            this.updateHud(); this.saveGame(false);
          });
        });
      }
    },

    openKavlingBuyModal(kv) {
      const def = global.JKData.PLACEABLES[kv.type];
      if (!def) return;
      const html = `
        <div class="list-card">
          <div>
            <strong>${def.name}</strong>
            <small>${def.desc}</small>
          </div>
          <span class="room-status empty">${fmtRp(def.cost)}</span>
        </div>
        <div style="font-size:0.84rem;color:#15803d;font-weight:700;margin:10px 0 14px">
          Efek Langsung: +${def.moodBonus || 0} Mood Penghuni · +${def.dtk || 0} Daya Tarik Kawasan${def.monthlyNet > 0 ? ' · +' + fmtRp(def.monthlyNet) + '/siklus' : ''}
        </div>
        <button type="button" class="btn btn-primary btn-full" id="btn-buy-kav-now">Beli &amp; Bangun Sekarang (${fmtRp(def.cost)})</button>
      `;
      this.openModal('Kavling Dijual', html);
      const b = $('btn-buy-kav-now');
      if (b) b.addEventListener('click', () => {
        if (this.G.cash < def.cost) { toast(`Kas belum cukup, butuh ${fmtRp(def.cost)}.`, 'err'); global.JKAudio.sfx('warn'); return; }
        const dur = global.JKData.ACTION_DURATIONS['kav_' + def.id] || 18;
        if (this.startTimedJob({ kind: 'build_kavling', targetId: 'kav_' + def.id, kavType: def.id, x: kv.x, y: kv.y, label: `Bangun ${def.name}`, duration: dur })) {
          this.G.cash -= def.cost; this.updateHud(); this.closeModal();
        }
      });
    },

    openPanel(panel) {
      this._lastOpenPanel = panel;
      if (panel === 'missions') {
        const act = global.JKData.STORY_ACTS.find(a => a.act === this.G.storyAct);
        this.ensureTimedQuests();
        const claimed = this.G.claimedQuests || [];
        const activeQuests = (this.G.timedQuests || []).map(tq => {
          const def = DIVERSE_QUESTS.find(x => x.id === tq.id);
          return def ? { ...def, remaining: Math.max(0, Math.ceil(tq.remaining)) } : null;
        }).filter(Boolean);
        const html = `
          <h3 style="margin:0 0 8px;font-size:0.9rem">Cerita Utama</h3>
          ${act ? `
            <div class="list-card" style="background:#fef3c7;border-color:#eab308">
              <div>
                <strong>${act.title}</strong>
                <small>${act.goalText} · Hadiah ${fmtRp(act.rewardCash)}</small>
              </div>
              <div style="display:flex;gap:5px"><button type="button" class="btn btn-soft btn-sm" id="btn-play-cs-now">Cutscene</button><button type="button" class="btn btn-amber btn-sm" id="btn-open-act-dlg">${act.check(this.G) ? 'Klaim!' : 'Target'}</button></div>
            </div>
          ` : '<p style="font-size:0.82rem;color:#15803d;font-weight:600">Semua 4 Babak Cerita Utama sudah selesai!</p>'}
          <h3 style="margin:14px 0 8px;font-size:0.9rem">Misi Juragan Beragam (${claimed.length}/${DIVERSE_QUESTS.length} selesai)</h3>
          ${activeQuests.length === 0 ? '<p style="font-size:0.84rem;color:#15803d">Semua misi sudah selesai! Keren banget, Juragan!</p>' : activeQuests.map(q => {
            const ready = q.check(this.G);
            return `<div class="list-card">
              <div>
                <strong>${q.title} <span style="font-size:0.72rem;color:#c2410c;font-weight:700">(Sisa ${q.remaining} dtk)</span></strong>
                <small>${q.desc} · Hadiah ${fmtRp(q.reward)} + ${q.rep} Rep</small>
              </div>
              ${ready
                ? `<button type="button" class="btn btn-teal btn-sm btn-claim-q" data-qid="${q.id}">Klaim</button>`
                : '<span class="room-status empty">Proses</span>'}
            </div>`;
          }).join('')}
        `;
        this.openModal('Misi & Cerita Juragan', html);
        const csNowBtn = $('btn-play-cs-now');
        if (csNowBtn && act) csNowBtn.addEventListener('click', () => { this.closeModal(); this.playCutscene(act.act); });
        const actBtn = $('btn-open-act-dlg');
        if (actBtn) actBtn.addEventListener('click', () => this.openStoryModal());
        document.querySelectorAll('.btn-claim-q').forEach(btn => {
          btn.addEventListener('click', () => {
            const q = DIVERSE_QUESTS.find(x => x.id === btn.dataset.qid);
            if (!q || (this.G.claimedQuests || []).includes(q.id)) return;
            this.G.claimedQuests.push(q.id);
            this.G.timedQuests = (this.G.timedQuests || []).filter(x => x.id !== q.id);
            this.ensureTimedQuests();
            this.G.cash += q.reward;
            this.G.rep += q.rep;
            global.JKAudio.sfx('success');
            toast(`Misi "${q.title}" selesai (+${fmtRp(q.reward)})!`, 'ok');
            this.updateHud(); this.saveGame(true); this.openPanel('missions');
          });
        });
        return;
      }
      if (panel === 'applicants') {
        const emptyRoom = this.G.rooms.find(r => r.unlocked !== false && !r.residentId);
        const html = `
          <p style="font-size:0.85rem;color:#475569;margin-top:0">
            ${emptyRoom ? `Kamar kosong siap huni: <strong>Kamar ${emptyRoom.roomNo}</strong>.` : 'Semua kamar penuh. Tambah lantai di menu Kos untuk menampung pelamar baru.'}
          </p>
          ${this.G.applicants.map((ap, i) => `
            <div class="list-card">
              <div style="display:flex;align-items:center;gap:10px">
                ${global.JKAvatar.renderAvatarSVG(ap.avatar, 'senang', 44)}
                <div>
                  <strong>${ap.name} (${ap.role})</strong>
                  <small>Asal ${ap.hometown || 'Bandung'} · ${ap.trait} · Minat: ${ap.preferredTier}</small>
                </div>
              </div>
              <button type="button" class="btn btn-primary btn-sm btn-quick-acc" data-idx="${i}">Terima</button>
            </div>
          `).join('')}
        `;
        this.openModal('Calon Penghuni di Depan Gerbang', html);
        document.querySelectorAll('.btn-quick-acc').forEach(btn => {
          btn.addEventListener('click', () => {
            const target = this.G.rooms.find(r => r.unlocked !== false && !r.residentId);
            if (!target) { toast('Kamar penuh! Tambah lantai di menu Kos.', 'err'); return; }
            const ap = this.G.applicants.splice(Number(btn.dataset.idx), 1)[0];
            if (!ap) return;
            ap.roomId = target.id; target.residentId = ap.id;
            this.G.residents.push(ap);
            const dp = Math.round(global.JKData.calcRoomRent(target, this.G.district) * 0.5);
            this.G.cash += dp; this.G.rep += 6;
            const used = this.getUsedNamesSet();
            this.G.applicants.push(global.JKData.createApplicant(this.G.district, used));
            this.G.usedNames = Array.from(used);
            global.JKNpcAI.syncResidents(this.G); global.JKAudio.sfx('coin');
            toast(`${ap.name} masuk Kamar ${target.roomNo} (+DP ${fmtRp(dp)})!`, 'ok');
            this.recalcMetrics(); this.updateHud(); this.openPanel('applicants');
          });
        });
        return;
      }
      if (panel === 'kavling') {
        const slots = [
          { type: 'taman_gazebo', x: 2, y: 4 },
          { type: 'warkop', x: 8, y: 8 },
          { type: 'laundry', x: 10, y: 8 },
          { type: 'minimarket', x: 4, y: 8 },
          { type: 'pos_satpam', x: 8, y: 2 }
        ];
        const floorCost = 2200000 + this.G.floors * 1400000;
        const html = `
          <div class="list-card" style="background:#fef3c7;border-color:#eab308">
            <div>
              <strong>Buka Lantai ${this.G.floors + 1} Gedung Kos (+4 Kamar Baru)</strong>
              <small>Saat ini ${this.G.floors} lantai terbuka (${this.G.rooms.length} kamar).</small>
            </div>
            <button type="button" class="btn btn-amber btn-sm" id="btn-kav-floor">Bangun (${fmtRp(floorCost)})</button>
          </div>
          <h3 style="margin:12px 0 8px;font-size:0.9rem">Kavling Fasilitas &amp; Usaha (Bisa juga klik langsung tanda DIJUAL di peta)</h3>
          ${slots.map(s => {
            const def = global.JKData.PLACEABLES[s.type];
            const built = this.G.buildings.some(b => b.type === s.type);
            return `<div class="list-card">
              <div>
                <strong>${def.name}</strong>
                <small>${def.desc}</small>
              </div>
              ${built ? '<span class="room-status occ">Terbangun</span>' : `<button type="button" class="btn btn-primary btn-sm btn-buy-slot" data-t="${s.type}" data-x="${s.x}" data-y="${s.y}">Beli ${fmtRp(def.cost)}</button>`}
            </div>`;
          }).join('')}
        `;
        this.openModal('Kavling, Aset & Ekspansi Lantai', html);
        const bf = $('btn-kav-floor');
        if (bf) bf.addEventListener('click', () => {
          if (this.G.cash < floorCost) { toast('Kas belum cukup untuk bangun lantai baru.', 'err'); return; }
          this.G.cash -= floorCost; this.G.floors += 1;
          this.G.rooms.push(...global.JKData.createFloorRooms(this.G.floors));
          this.G.rep += 18; global.JKAudio.sfx('build');
          toast(`Lantai ${this.G.floors} terbuka (+4 kamar baru)!`, 'ok');
          this.recalcMetrics(); this.updateHud(); this.saveGame(true); this.openPanel('kavling');
        });
        document.querySelectorAll('.btn-buy-slot').forEach(btn => {
          btn.addEventListener('click', () => {
            const def = global.JKData.PLACEABLES[btn.dataset.t];
            if (this.G.cash < def.cost) { toast(`Kas belum cukup, butuh ${fmtRp(def.cost)}.`, 'err'); return; }
            this.G.cash -= def.cost;
            this.G.buildings.push({ id: 'b_' + Date.now(), type: def.id, x: Number(btn.dataset.x), y: Number(btn.dataset.y), rot: 0 });
            this.G.rep += 12; global.JKAudio.sfx('build');
            toast(`${def.name} berhasil dibangun!`, 'ok');
            this.recalcMetrics(); this.updateHud(); this.saveGame(true); this.openPanel('kavling');
          });
        });
        return;
      }
      if (!this.G) return;
      if (this.editMode) this.toggleEditMode(false);

      if (panel === 'kos') {
        const floorCost = 2200000 + this.G.floors * 1400000;
        const floorRooms = this.G.rooms.filter(r => r.floor === this.selectedFloor);
        let selRoom = this.G.rooms.find(r => r.id === this.selectedRoomId) || floorRooms[0] || this.G.rooms[0];
        this.selectedRoomId = selRoom.id;
        const selRes = this.G.residents.find(x => x.id === selRoom.residentId) || null;
        const selRent = global.JKData.calcRoomRent(selRoom, this.G.district);
        const fx = global.JKData.evaluateLayoutEffects(this.G.buildings, this.G.weather);
        const tierIdx = global.JKData.ROOM_TIERS.findIndex(t => t.id === selRoom.tier);
        const nextTier = global.JKData.ROOM_TIERS[tierIdx + 1] || null;
        const tab = this.kosTab || 'denah';

        let tabContent = '';
        if (tab === 'denah') {
          const floorJob = (this.G.activeTimers || []).find(t => t.kind === 'add_floor');
          const floorsDesc = Array.from({ length: this.G.floors }, (_, i) => this.G.floors - i);
          tabContent = `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px">
              <span style="font-size:0.8rem;color:#475569;font-weight:600">Tampilan Gedung Bertingkat (${this.G.floors} Lantai · Tap kamar untuk buka / upgrade)</span>
              ${floorJob
                ? `<span class="timer-pill-hud">Membangun Lantai ${this.G.floors + 1}: ${Math.ceil(floorJob.remaining)} dtk</span>`
                : `<button type="button" class="btn btn-amber btn-sm" id="btn-add-floor">+ Lantai ${this.G.floors + 1} (${fmtRp(floorCost)} · 30 dtk)</button>`}
            </div>
            <div class="kos-building-stack">
              <div class="kos-roof-cap">ATAP ${this.G.kosName.toUpperCase()} (${this.G.floors} LANTAI)</div>
              ${floorsDesc.map(fl => {
                const rms = this.G.rooms.filter(r => r.floor === fl);
                return `<div class="kos-floor-band">
                  <span class="kos-floor-label">LANTAI ${fl}</span>
                  <div class="room-grid" style="margin-bottom:0">
                    ${rms.map(rm => {
                      const res = this.G.residents.find(x => x.id === rm.residentId);
                      const rent = global.JKData.calcRoomRent(rm, this.G.district);
                      const job = (this.G.activeTimers || []).find(t => t.targetId === rm.id);
                      return `
                        <button type="button" class="room-card ${rm.id === selRoom.id ? 'selected' : ''}" data-rid="${rm.id}">
                          <div class="room-card-top">
                            <span class="room-no">Kamar ${rm.roomNo}</span>
                            <span class="room-status ${job ? 'empty' : rm.unlocked === false ? 'empty' : res ? 'occ' : 'empty'}">
                              ${job ? `${Math.ceil(job.remaining)} dtk` : rm.unlocked === false ? 'Terkunci' : res ? res.name.split(' ')[0] : 'Kosong'}
                            </span>
                          </div>
                          ${renderRoomInteriorSVG(rm, res)}
                          <div style="display:flex;justify-content:space-between;font-size:0.74rem;color:#64748b;margin-top:5px">
                            <span>${rm.unlocked === false ? `Buka: ${fmtRp(rm.unlockCost || 450000)}` : `Sewa: <strong style="color:#15803d">${fmtRp(rent)}</strong>`}</span>
                            <span>${rm.unlocked === false ? '15 dtk' : `Bersih ${rm.cleanliness}%`}</span>
                          </div>
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>`;
              }).join('')}
            </div>
          `;
        } else if (tab === 'interior') {
          tabContent = `
            <div class="floor-tabs">
              ${this.G.rooms.map(rm => `
                <button type="button" class="btn btn-sm ${rm.id === selRoom.id ? 'btn-primary' : 'btn-soft'} btn-pick-rm" data-rid="${rm.id}">Kamar ${rm.roomNo}</button>
              `).join('')}
            </div>
            <div class="room-inspector" style="margin-bottom:0">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px">
                <strong>Kamar ${selRoom.roomNo} · Kelas ${selRoom.tier.toUpperCase()} (${fmtRp(selRent)}/siklus)</strong>
                <div style="display:flex;gap:6px">
                  ${selRoom.unlocked === false
                    ? `<button type="button" class="btn btn-amber btn-sm" id="btn-unlock-room">Buka Kamar (${fmtRp(selRoom.unlockCost || 450000)} · 15 dtk)</button>`
                    : `<button type="button" class="btn btn-soft btn-sm" id="btn-clean-room">Bersihkan (50rb · 6 dtk)</button>
                       ${nextTier ? `<button type="button" class="btn btn-teal btn-sm" id="btn-up-tier">Naik ${nextTier.name} (${fmtRp(nextTier.upgradeCost)} · ${nextTier.id === 'vip' ? 25 : 18} dtk)</button>` : '<span class="room-status occ">Kelas Maksimal</span>'}`}
                </div>
              </div>
              <div class="room-inspect-grid">
                <div>${renderRoomInteriorSVG(selRoom, selRes)}</div>
                <div>
                  ${selRes ? `
                    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
                      ${global.JKAvatar.renderAvatarSVG(selRes.avatar, selRes.mood >= 70 ? 'senang' : 'serius', 44)}
                      <div>
                        <strong>${selRes.name}</strong>
                        <div style="font-size:0.76rem;color:#64748b">${selRes.role} asal ${selRes.hometown || 'Indonesia'} · Mood ${selRes.mood}%</div>
                      </div>
                    </div>
                  ` : `<div style="font-size:0.82rem;color:#a16207;font-weight:600;margin-bottom:10px">Kamar ${selRoom.roomNo} kosong. Buka tab Penghuni untuk terima penyewa.</div>`}
                  <div style="font-size:0.78rem;font-weight:700;color:#334155">Upgrade Perabotan Kamar ${selRoom.roomNo}:</div>
                  <div class="upgrade-chips">
                    ${Object.values(global.JKData.ROOM_UPGRADES).map(u => {
                      const owned = Boolean(selRoom.upgrades?.[u.id]);
                      return `<button type="button" class="btn btn-sm ${owned ? 'btn-teal' : 'btn-soft'} btn-room-up" data-uk="${u.id}" ${owned ? 'disabled' : ''}>
                        ${owned ? `${u.name} ✓` : `+ ${u.name} (${fmtRp(u.cost)})`}
                      </button>`;
                    }).join('')}
                  </div>
                </div>
              </div>
            </div>
          `;
        } else {
          tabContent = `
            <div class="list-card" style="background:#fef3c7;border-color:#eab308;margin-bottom:12px">
              <div>
                <strong>Pengaruh Lingkungan: ${fx.totalMood >= 0 ? '+' : ''}${fx.totalMood} Mood · DTK ${this.G.dtk}/100</strong>
                <small>${this.G.residents.length}/${this.G.rooms.length} kamar terisi · ${this.G.applicants.length} pelamar menunggu</small>
              </div>
            </div>
            <h3 style="margin:0 0 8px;font-size:0.88rem">Penghuni Aktif (${this.G.residents.length})</h3>
            ${this.G.residents.length === 0 ? '<p style="font-size:0.82rem;color:#64748b;margin:0 0 12px">Belum ada penghuni. Terima pelamar di bawah ini.</p>' : this.G.residents.map(r => {
              const rm = this.G.rooms.find(x => x.residentId === r.id);
              return `<div class="list-card">
                <div style="display:flex;align-items:center;gap:10px">
                  ${global.JKAvatar.renderAvatarSVG(r.avatar, r.mood >= 70 ? 'senang' : 'serius', 38)}
                  <div>
                    <strong>${r.name} · Kamar ${rm ? rm.roomNo : '-'}</strong>
                    <small>${r.role} · Mood ${r.mood}% · ${r.trait}</small>
                  </div>
                </div>
                ${rm ? `<button type="button" class="btn btn-soft btn-sm btn-go-room" data-rid="${rm.id}">Lihat Kamar</button>` : ''}
              </div>`;
            }).join('')}
            <h3 style="margin:14px 0 8px;font-size:0.88rem">Staf &amp; Pekerja NPC (${(this.G.hiredStaff || []).length}/${global.JKData.STAFF_ROLES.length})</h3>
            ${global.JKData.STAFF_ROLES.map(st => {
              const hired = (this.G.hiredStaff || []).includes(st.id);
              return `<div class="list-card">
                <div style="display:flex;align-items:center;gap:10px">
                  ${global.JKAvatar.renderAvatarSVG(st.avatar, 'senang', 38)}
                  <div>
                    <strong>${st.name} (${st.role})</strong>
                    <small>${st.perk} · Gaji ${fmtRp(st.salary)}/siklus</small>
                  </div>
                </div>
                ${hired ? '<span class="room-status occ">Bekerja</span>' : `<button type="button" class="btn btn-teal btn-sm btn-hire-staff" data-sid="${st.id}">Rekrut ${fmtRp(st.hireCost)}</button>`}
              </div>`;
            }).join('')}
            <h3 style="margin:14px 0 8px;font-size:0.88rem">Pelamar Masuk (${this.G.applicants.length})</h3>
            ${this.G.applicants.map((ap, i) => `
              <div class="list-card">
                <div style="display:flex;align-items:center;gap:10px">
                  ${global.JKAvatar.renderAvatarSVG(ap.avatar, 'senang', 38)}
                  <div>
                    <strong>${ap.name} (${ap.role})</strong>
                    <small>Asal ${ap.hometown || 'Bandung'} · ${ap.trait}</small>
                  </div>
                </div>
                <button type="button" class="btn btn-primary btn-sm btn-accept-ap" data-idx="${i}">Terima</button>
              </div>
            `).join('')}
          `;
        }

        const html = `
          <div class="tab-row" style="grid-template-columns:repeat(3,1fr);margin-bottom:14px">
            <button type="button" class="tab-btn ${tab === 'denah' ? 'active' : ''}" data-ktab="denah">Denah Kamar</button>
            <button type="button" class="tab-btn ${tab === 'interior' ? 'active' : ''}" data-ktab="interior">Interior &amp; Upgrade</button>
            <button type="button" class="tab-btn ${tab === 'penghuni' ? 'active' : ''}" data-ktab="penghuni">Penghuni (${this.G.residents.length})</button>
          </div>
          ${tabContent}
        `;
        this.openModal('Kelola Gedung Kos', html);

        document.querySelectorAll('[data-ktab]').forEach(btn => {
          btn.addEventListener('click', () => {
            this.kosTab = btn.dataset.ktab;
            global.JKAudio.sfx('click');
            this.openPanel('kos');
          });
        });

        document.querySelectorAll('.btn-floor-tab').forEach(btn => {
          btn.addEventListener('click', () => {
            this.selectedFloor = Number(btn.dataset.f);
            const first = this.G.rooms.find(r => r.floor === this.selectedFloor);
            if (first) this.selectedRoomId = first.id;
            global.JKAudio.sfx('click'); this.openPanel('kos');
          });
        });

        document.querySelectorAll('.room-card').forEach(btn => {
          btn.addEventListener('click', () => {
            this.selectedRoomId = btn.dataset.rid;
            this.kosTab = 'interior';
            global.JKAudio.sfx('click'); this.openPanel('kos');
          });
        });

        document.querySelectorAll('.btn-pick-rm, .btn-go-room').forEach(btn => {
          btn.addEventListener('click', () => {
            this.selectedRoomId = btn.dataset.rid;
            this.kosTab = 'interior';
            global.JKAudio.sfx('click'); this.openPanel('kos');
          });
        });

        const addFloorBtn = $('btn-add-floor');
        if (addFloorBtn) addFloorBtn.addEventListener('click', () => {
          if (this.G.cash < floorCost) { toast('Kas belum cukup untuk bangun lantai baru.', 'err'); return; }
          if (this.startTimedJob({ kind: 'add_floor', targetId: 'floor_add', label: `Bangun Lantai ${this.G.floors + 1}`, duration: global.JKData.ACTION_DURATIONS.floor })) {
            this.G.cash -= floorCost; this.updateHud(); this.openPanel('kos');
          }
        });

        const unlockBtn = $('btn-unlock-room');
        if (unlockBtn) unlockBtn.addEventListener('click', () => {
          const cost = selRoom.unlockCost || 450000;
          if (this.G.cash < cost) { toast(`Kas belum cukup, butuh ${fmtRp(cost)}.`, 'err'); return; }
          if (this.startTimedJob({ kind: 'unlock_room', targetId: selRoom.id, label: `Buka Kamar ${selRoom.roomNo}`, duration: global.JKData.ACTION_DURATIONS.unlock_room })) {
            this.G.cash -= cost; this.updateHud(); this.openPanel('kos');
          }
        });

        const cleanBtn = $('btn-clean-room');
        if (cleanBtn) cleanBtn.addEventListener('click', () => {
          if (this.G.cash < 50000) { toast('Kas kurang dari Rp 50.000.', 'err'); return; }
          if (this.startTimedJob({ kind: 'clean_room', targetId: selRoom.id, label: `Bersihkan Kamar ${selRoom.roomNo}`, duration: global.JKData.ACTION_DURATIONS.clean })) {
            this.G.cash -= 50000; this.updateHud(); this.openPanel('kos');
          }
        });

        const upTierBtn = $('btn-up-tier');
        if (upTierBtn && nextTier) upTierBtn.addEventListener('click', () => {
          if (this.G.cash < nextTier.upgradeCost) { toast(`Butuh ${fmtRp(nextTier.upgradeCost)}.`, 'err'); return; }
          const dur = nextTier.id === 'vip' ? global.JKData.ACTION_DURATIONS.tier_vip : global.JKData.ACTION_DURATIONS.tier_nyaman;
          if (this.startTimedJob({ kind: 'up_tier', targetId: selRoom.id, nextTierId: nextTier.id, nextTierName: nextTier.name, label: `Upgrade ${nextTier.name} (${selRoom.roomNo})`, duration: dur })) {
            this.G.cash -= nextTier.upgradeCost; this.updateHud(); this.openPanel('kos');
          }
        });

        document.querySelectorAll('.btn-room-up').forEach(btn => {
          btn.addEventListener('click', () => {
            if (selRoom.unlocked === false) { toast('Buka kamar ini dulu sebelum pasang perabotan!', 'err'); return; }
            const u = global.JKData.ROOM_UPGRADES[btn.dataset.uk];
            if (!u || selRoom.upgrades[u.id]) return;
            if (this.G.cash < u.cost) { toast(`Butuh ${fmtRp(u.cost)} untuk pasang ${u.name}.`, 'err'); return; }
            const dur = global.JKData.ACTION_DURATIONS['up_' + u.id] || 12;
            if (this.startTimedJob({ kind: 'up_item', targetId: selRoom.id, itemKey: u.id, label: `Pasang ${u.name}`, duration: dur })) {
              this.G.cash -= u.cost; this.updateHud(); this.openPanel('kos');
            }
          });
        });

        document.querySelectorAll('.btn-hire-staff').forEach(btn => {
          btn.addEventListener('click', () => {
            const st = global.JKData.STAFF_ROLES.find(x => x.id === btn.dataset.sid);
            if (!st) return;
            if (this.G.cash < st.hireCost) { toast(`Kas belum cukup, butuh ${fmtRp(st.hireCost)}.`, 'err'); return; }
            this.G.cash -= st.hireCost;
            if (!Array.isArray(this.G.hiredStaff)) this.G.hiredStaff = [];
            this.G.hiredStaff.push(st.id);
            global.JKAudio.sfx('success');
            toast(`${st.name} resmi bekerja sebagai ${st.role}!`, 'ok');
            this.recalcMetrics(); this.updateHud(); this.saveGame(true); this.openPanel('kos');
          });
        });

        document.querySelectorAll('.btn-accept-ap').forEach(btn => {
          btn.addEventListener('click', () => {
            const targetRoom = (selRoom.unlocked !== false && !selRoom.residentId) ? selRoom : this.G.rooms.find(r => r.unlocked !== false && !r.residentId);
            if (!targetRoom) { toast('Semua kamar penuh! Tambah lantai baru dulu.', 'err'); return; }
            const ap = this.G.applicants.splice(Number(btn.dataset.idx), 1)[0];
            if (!ap) return;
            ap.roomId = targetRoom.id; targetRoom.residentId = ap.id;
            this.G.residents.push(ap);
            const dp = Math.round(global.JKData.calcRoomRent(targetRoom, this.G.district) * 0.5);
            this.G.cash += dp; this.G.rep += 6;
            const used = this.getUsedNamesSet();
            this.G.applicants.push(global.JKData.createApplicant(this.G.district, used));
            this.G.usedNames = Array.from(used);
            global.JKNpcAI.syncResidents(this.G); global.JKAudio.sfx('coin');
            toast(`${ap.name} masuk Kamar ${targetRoom.roomNo} (+DP ${fmtRp(dp)})!`, 'ok');
            this.recalcMetrics(); this.updateHud(); this.openPanel('kos');
          });
        });
      } else if (panel === 'event') {
        const ev = this.G.pendingEvent || global.JKMinigames.pickEvent(this.G);
        const html = `
          <div class="list-card">
            <div>
              <strong>${ev.title}</strong>
              <small>${ev.desc || 'Kejadian interaktif berbasis kondisi warga dan cuaca kota.'}</small>
            </div>
            <span class="room-status empty">${ev.engine}</span>
          </div>
          <p style="font-size:0.88rem;color:#4a423d;margin:12px 0 16px">
            Selesaikan mini-game ini untuk memperoleh <strong>Grade S / A / B</strong> beserta bonus kas, reputasi, dan Mood warga.
          </p>
          <button type="button" class="btn btn-primary btn-full" id="btn-launch-mg">Mainkan Mini-Game Sekarang</button>
        `;
        this.openModal('Kejadian Kota & Mini-Game', html);
        const launchBtn = $('btn-launch-mg');
        if (launchBtn) launchBtn.addEventListener('click', () => {
          this.closeModal();
          this.G.pendingEvent = null;
          global.JKMinigames.open(ev, (res) => {
            this.G.cash += (res.cashDelta || 0); this.G.rep += (res.repDelta || 0);
            this.G.stats.minigamesWon = (this.G.stats.minigamesWon || 0) + 1;
            global.JKAudio.sfx('success');
            toast(`Grade ${res.grade}: ${res.summary || 'Kejadian tertangani!'}`, 'ok');
            this.updateHud(); this.saveGame(false);
          });
        });
      } else if (panel === 'finance') {
        const b = this.calcMonthlyBreakdown();
        const d = global.JKData.DISTRICTS[this.G.district];
        const html = `
          <p style="font-size:0.88rem;color:#6b6159;margin-top:0">
            Proyeksi buku kas per 7 hari in-game di <strong>${d.name}</strong> (sewa dihitung per kamar &amp; perabotan):
          </p>
          <div class="ledger-row"><span>Sewa kamar (${this.G.residents.length} kamar terisi)</span><strong style="color:#1f8a5b">+${fmtRp(b.rentIn)}</strong></div>
          <div class="ledger-row"><span>Bagi hasil bisnis sekitar</span><strong style="color:#1f8a5b">+${fmtRp(b.bizIn)}</strong></div>
          <div class="ledger-row"><span>Tagihan listrik PLN (termasuk AC kamar)</span><strong style="color:#c23535">-${fmtRp(b.plnOut)}</strong></div>
          <div class="ledger-row"><span>Tagihan air PDAM</span><strong style="color:#c23535">-${fmtRp(b.pdamOut)}</strong></div>
          <div class="ledger-row"><span>Langganan internet Wi-Fi</span><strong style="color:#c23535">-${fmtRp(b.wifiOut)}</strong></div>
          <div class="ledger-row"><span>Retribusi sampah &amp; iuran RT</span><strong style="color:#c23535">-${fmtRp(b.rtOut)}</strong></div>
          <div class="ledger-row"><span>Perawatan taman &amp; keamanan</span><strong style="color:#c23535">-${fmtRp(b.maintOut)}</strong></div>
          <div class="ledger-row total"><span>Laba bersih per siklus (4 hari)</span><span class="tabular" style="color:${b.net >= 0 ? '#1f8a5b' : '#c23535'}">${fmtRp(b.net)}</span></div>
          <div class="ledger-row"><span>Masuk otomatis ke Kas tiap jam in-game</span><strong style="color:${b.net >= 0 ? '#1f8a5b' : '#c23535'}">${b.net >= 0 ? '+' : ''}${fmtRp(Math.round((b.net / 4) / 24))}/jam</strong></div>
          <div class="ledger-row"><span>Saldo Kas saat ini</span><strong style="color:#1e293b">${fmtRp(this.G.cash)}</strong></div>
        `;
        this.openModal('Buku Kas & Utilitas Riil', html);
      } else if (panel === 'multiplayer') {
        const mp = global.JKMultiplayer;
        const active = mp.getActiveNeighbor();
        const inviteUrl = mp.getInviteLink(this.G.juraganCode);
        const unread = mp.mailbox.filter(m => m.status === 'unread');
        const html = `
          <div class="list-card">
            <div>
              <strong>Kode Juragan kamu: ${this.G.juraganCode}</strong>
              <small>Bagikan satu tautan undangan untuk menambah pulau tetangga.</small>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-copy-inv">Salin Tautan</button>
          </div>
          <div style="display:flex;gap:8px;margin:12px 0 16px">
            <input type="text" id="inp-add-code" placeholder="Kode tetangga (contoh: JK-4829)" style="flex:1;min-height:40px;padding:8px 12px;border:2px solid #d9cbb6;border-radius:10px;font-size:15px">
            <button type="button" class="btn btn-teal btn-sm" id="btn-add-nbr">Tambah</button>
          </div>

          <h3 style="margin:12px 0 8px;font-size:0.92rem">Dermaga Kepulauan (${mp.neighbors.length} / 6 slot pemain nyata)</h3>
          ${mp.neighbors.length === 0 ? '<p style="font-size:0.86rem;color:#6b6159">Belum ada pulau tetangga. Bagikan Kode Juragan atau masukkan kode temanmu di atas (tanpa bot).</p>' : mp.neighbors.map((n, idx) => `
            <div class="list-card" style="${idx === mp.activeSlotIndex ? 'border-color:#d9532f;background:#fdece6' : ''}">
              <div style="display:flex;align-items:center;gap:10px">
                ${global.JKAvatar.renderAvatarSVG(n.avatar, 'senang', 38)}
                <div>
                  <strong>${n.kos_name} (${n.juragan_code})</strong>
                  <small>${n.display_name} · ${global.JKData.DISTRICTS[n.district]?.name || n.district} (${n.online ? 'Online' : 'Offline'})</small>
                </div>
              </div>
              <div style="display:flex;gap:5px">
                <button type="button" class="btn btn-primary btn-sm btn-peek-nbr" data-idx="${idx}">Intip</button>
                <button type="button" class="btn btn-soft btn-sm btn-sel-slot" data-idx="${idx}">${idx === mp.activeSlotIndex ? 'Aktif' : 'Sandar'}</button>
              </div>
            </div>
          `).join('')}

          ${active ? `
            <h3 style="margin:14px 0 8px;font-size:0.92rem">Aksi Kunjungan ke ${active.display_name}</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
              <button type="button" class="btn btn-teal btn-sm" id="btn-act-help">Bantu Rawat (+Rp 75rb)</button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-act-gift">Kirim Paket Rp 100rb</button>
              <button type="button" class="btn btn-amber btn-sm" id="btn-act-app">Teruskan Pelamar</button>
            </div>
          ` : ''}

          <div class="list-card">
            <div>
              <strong>Festival Kepulauan Co-op (${mp.coop.progress} / ${mp.coop.target})</strong>
              <small>Kontribusimu minggu ini: ${mp.coop.myContribution} aksi lintas pulau.</small>
            </div>
            <span class="room-status occ">${Math.round((mp.coop.progress / mp.coop.target) * 100)}%</span>
          </div>

          <h3 style="margin:14px 0 8px;font-size:0.92rem">Kotak Pos (${unread.length} belum diklaim)</h3>
          ${unread.length === 0 ? '<p style="font-size:0.86rem;color:#6b6159">Kotak Pos kosong.</p>' : unread.map(m => `
            <div class="list-card">
              <div><strong>${m.title} (${m.senderName})</strong><small>${m.message} (${fmtRp(m.amount)})</small></div>
              <button type="button" class="btn btn-teal btn-sm btn-claim-mail" data-id="${m.id}">Klaim</button>
            </div>
          `).join('')}
        `;
        this.openModal('Kepulauan & Kotak Pos', html);

        const copyBtn = $('btn-copy-inv');
        if (copyBtn) copyBtn.addEventListener('click', () => {
          try {
            if (navigator.clipboard) navigator.clipboard.writeText(inviteUrl);
            else { const ta = document.createElement('textarea'); ta.value = inviteUrl; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
            toast('Tautan disalin: ' + inviteUrl, 'ok');
          } catch (_) { toast(inviteUrl); }
        });

        const addBtn = $('btn-add-nbr');
        if (addBtn) addBtn.addEventListener('click', async () => {
          const r = await mp.addFriendByCode($('inp-add-code')?.value || '', this.G.juraganCode);
          if (!r.ok) { toast(r.error, 'err'); return; }
          toast(`${r.friend.kos_name} masuk Dermaga!`, 'ok'); this.saveGame(true); global.JKNpcAI.syncResidents(this.G); this.updateHud(); this.openPanel('multiplayer');
        });

        document.querySelectorAll('.btn-peek-nbr').forEach(btn => {
          btn.addEventListener('click', () => {
            const target = mp.neighbors[Number(btn.dataset.idx)];
            if (target) this.openNeighborPeekModal(target, 'rooms');
          });
        });

        document.querySelectorAll('.btn-sel-slot').forEach(btn => {
          btn.addEventListener('click', () => {
            mp.selectSlot(Number(btn.dataset.idx));
            if (global.JKRenderer) global.JKRenderer.centerOn(18, 6);
            this.updateHud(); this.openPanel('multiplayer');
          });
        });

        const helpBtn = $('btn-act-help');
        if (helpBtn) helpBtn.addEventListener('click', async () => {
          const r = await mp.performVisitAction(active.id, 'help_care', 0);
          if (!r.ok) { toast(r.error, 'err'); return; }
          this.G.cash += 75000; this.G.rep += 8; this.G.stats.neighborHelps += 1;
          global.JKNpcAI.spawnBridgeCourier('Bantu rawat!', true);
          global.JKAudio.sfx('success'); toast(`Bantu rawat ${active.display_name} berhasil (+Rp 75rb)!`, 'ok');
          this.updateHud(); this.openPanel('multiplayer');
        });

        const giftBtn = $('btn-act-gift');
        if (giftBtn) giftBtn.addEventListener('click', async () => {
          if (this.G.cash < 100000) { toast('Kas kurang dari Rp 100.000.', 'err'); return; }
          const r = await mp.performVisitAction(active.id, 'cash', 100000);
          if (!r.ok) { toast(r.error, 'err'); return; }
          this.G.cash -= 100000; this.G.rep += 12; this.G.stats.neighborHelps += 1;
          global.JKNpcAI.spawnBridgeCourier('Paket Rp 100rb!', true);
          global.JKAudio.sfx('coin'); toast(`Paket dikirim ke ${active.display_name}!`, 'ok');
          this.updateHud(); this.openPanel('multiplayer');
        });

        const appBtn = $('btn-act-app');
        if (appBtn) appBtn.addEventListener('click', async () => {
          const r = await mp.performVisitAction(active.id, 'applicant', 0);
          if (!r.ok) { toast(r.error, 'err'); return; }
          this.G.rep += 15; this.G.stats.neighborHelps += 1;
          global.JKNpcAI.spawnBridgeCourier('Pelamar baru!', true);
          global.JKAudio.sfx('success'); toast(`Pelamar berjalan menyeberang ke pulau ${active.display_name}!`, 'ok');
          this.updateHud(); this.openPanel('multiplayer');
        });

        document.querySelectorAll('.btn-claim-mail').forEach(btn => {
          btn.addEventListener('click', async () => {
            const r = await mp.claimMail(btn.dataset.id);
            if (!r.ok) { toast(r.error, 'err'); return; }
            this.G.cash += (r.item.amount || 0); global.JKAudio.sfx('coin');
            toast(`Hadiah Kotak Pos diklaim (+${fmtRp(r.item.amount)})!`, 'ok');
            this.updateHud(); this.openPanel('multiplayer');
          });
        });
      } else if (panel === 'settings') {
        const v = global.JKAudio.vol;
        const session = global.JKAuth.getSession();
        const html = `
          <div class="list-card">
            <div>
              <strong>Akun: ${session?.email || 'Lokal'}</strong>
              <small>Kode Juragan: ${this.G.juraganCode} (${session?.mode === 'cloud' ? 'Cloud Vercel + Supabase' : 'Mode Akun Lokal'})</small>
            </div>
            <button type="button" class="btn btn-danger btn-sm" id="btn-logout">Keluar Akun</button>
          </div>
          <h3 style="margin:12px 0 8px;font-size:0.92rem">Ganti Daerah Arsitektur</h3>
          <div class="district-grid" id="set-dist-grid">
            ${Object.values(global.JKData.DISTRICTS).map(d => `
              <button type="button" class="district-opt ${d.id === this.G.district ? 'active' : ''}" data-d="${d.id}">
                <strong>${d.name}</strong><span>${d.baseRentRange}</span>
              </button>
            `).join('')}
          </div>
          <h3 style="margin:12px 0 8px;font-size:0.92rem">Mixer Audio 4 Kanal</h3>
          <div class="mixer-row"><span>Master</span><input type="range" id="vol-master" min="0" max="100" value="${Math.round(v.master * 100)}"><span>${Math.round(v.master * 100)}%</span></div>
          <div class="mixer-row"><span>Backsound</span><input type="range" id="vol-bgm" min="0" max="100" value="${Math.round(v.bgm * 100)}"><span>${Math.round(v.bgm * 100)}%</span></div>
          <div class="mixer-row"><span>SFX</span><input type="range" id="vol-sfx" min="0" max="100" value="${Math.round(v.sfx * 100)}"><span>${Math.round(v.sfx * 100)}%</span></div>
          <div class="mixer-row"><span>Ambience</span><input type="range" id="vol-amb" min="0" max="100" value="${Math.round(v.ambience * 100)}"><span>${Math.round(v.ambience * 100)}%</span></div>
          <h3 style="margin:12px 0 8px;font-size:0.92rem">Edit Avatar Juragan</h3>
          <div class="avatar-studio">
            <div class="avatar-preview-box"><div id="set-av-prev"></div></div>
            <div class="avatar-controls" id="set-av-ctrl"></div>
          </div>
        `;
        this.openModal('Profil, Daerah & Audio', html);

        this.renderAvatarStudio('set-av-prev', 'set-av-ctrl', this.G.avatar, () => { this.updateHud(); this.saveGame(false); });
        document.querySelectorAll('#set-dist-grid .district-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            const nd = global.JKData.DISTRICTS[btn.dataset.d]; if (!nd) return;
            this.G.district = nd.id; this.G.custom = { wall: nd.kosWall, roof: nd.kosRoof };
            global.JKAudio.sfx('build'); toast(`Daerah berganti ke ${nd.name}!`, 'ok');
            this.recalcMetrics(); this.updateHud(); this.saveGame(true); this.openPanel('settings');
          });
        });

        const bindVol = (id, key) => {
          const inp = $(id); if (!inp) return;
          inp.addEventListener('input', () => {
            global.JKAudio.init(); global.JKAudio.setVolumes({ [key]: Number(inp.value) / 100 });
            if (inp.nextElementSibling) inp.nextElementSibling.textContent = inp.value + '%';
          });
        };
        bindVol('vol-master', 'master'); bindVol('vol-bgm', 'bgm'); bindVol('vol-sfx', 'sfx'); bindVol('vol-amb', 'ambience');

        const logoutBtn = $('btn-logout');
        if (logoutBtn) logoutBtn.addEventListener('click', () => {
          this.saveGame(true); global.JKAuth.logout(); this.closeModal();
          if ($('auth-step-setup')) $('auth-step-setup').style.display = 'none';
          if ($('auth-step-login')) $('auth-step-login').style.display = 'block';
          if ($('auth-screen')) $('auth-screen').classList.remove('hidden');
          toast('Berhasil keluar akun.');
        });
      }
    }
  };

  global.JKGame = JKGame;
  window.addEventListener('load', () => JKGame.init());
})(window);
