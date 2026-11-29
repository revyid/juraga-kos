/* ==========================================================================
   DATA-DRIVEN CATALOG: 20 MINI-GAME TYPES / 30 VARIANTS, 24 DIEGETIC EVENTS,
   ROOMS, 6 BUSINESSES, RESIDENTS & RIVALS
   ========================================================================== */
const SCHEMA_VERSION = 3;
const OP_COST_PER_OCCUPIED = 150000;
const MAX_OFFLINE_HOURS = 8;

const MINIGAME_CATALOG = [
  // Engine 1: CATCH (Illustrated Bucket / Pan / Basket catching custom drawn sprites!)
  { id:'mg1',  typeId:1,  type:'Tadah Bocor Atap',      variant:'Hujan Gerimis',     engine:'catch',  theme:'rain',    sfxHit:'splash',  speed:1.0,  reward:110000, rep:9  },
  { id:'mg2',  typeId:1,  type:'Tadah Bocor Atap',      variant:'Badai Angin Malam', engine:'catch',  theme:'rain',    sfxHit:'splash',  speed:1.38, reward:170000, rep:14 },
  { id:'mg3',  typeId:2,  type:'Panen Gorengan Warung', variant:'Shift Sore Ramai',  engine:'catch',  theme:'fry',     sfxHit:'sizzle',  speed:1.1,  reward:135000, rep:10 },
  { id:'mg4',  typeId:2,  type:'Panen Gorengan Warung', variant:'Pesanan Kampus',    engine:'catch',  theme:'fry',     sfxHit:'sizzle',  speed:1.42, reward:190000, rep:14 },
  { id:'mg5',  typeId:3,  type:'Selamatkan Jemuran',    variant:'Angin Kencang',     engine:'catch',  theme:'laundry', sfxHit:'whoosh',  speed:1.15, reward:125000, rep:11 },
  { id:'mg6',  typeId:4,  type:'Tangkap Amplop Sewa',   variant:'Tanggal Muda',      engine:'catch',  theme:'rent',    sfxHit:'coin',    speed:1.25, reward:160000, rep:12 },

  // Engine 2: WHACK (Illustrated Kitchen Cabinets / Bushes / Breaker Panel with animated sprites!)
  { id:'mg7',  typeId:5,  type:'Usir Tikus Dapur',      variant:'Dapur Bersama',     engine:'whack',  theme:'rat',     sfxHit:'whoosh',  speed:1.0,  reward:120000, rep:10 },
  { id:'mg8',  typeId:5,  type:'Usir Tikus Dapur',      variant:'Gudang Belakang',   engine:'whack',  theme:'rat',     sfxHit:'whoosh',  speed:1.38, reward:180000, rep:15 },
  { id:'mg9',  typeId:6,  type:'Tepuk Nyamuk Kamar',    variant:'Malam Lembap',      engine:'whack',  theme:'bug',     sfxHit:'whoosh',  speed:1.2,  reward:125000, rep:10 },
  { id:'mg10', typeId:7,  type:'Reset Saklar MCB',      variant:'Listrik Jeglek',    engine:'whack',  theme:'mcb',     sfxHit:'zap',     speed:1.15, reward:145000, rep:13 },
  { id:'mg11', typeId:7,  type:'Reset Saklar MCB',      variant:'Beban Puncak AC',   engine:'whack',  theme:'mcb',     sfxHit:'zap',     speed:1.48, reward:200000, rep:16 },
  { id:'mg12', typeId:8,  type:'Cari Kucing Oren',      variant:'Sembunyi di Objek', engine:'hide',   theme:'cat',     sfxHit:'meow',    speed:1.0,  reward:155000, rep:15 },

  // Engine 3: SORT (Animated Conveyor Belt + Flying Illustrated Items!)
  { id:'mg13', typeId:9,  type:'Sortir Laundry Kos',    variant:'Putih vs Warna',    engine:'sort',   theme:'shirt',   leftLbl:'PUTIH',   rightLbl:'WARNA',   sfxHit:'whoosh', speed:1.0,  reward:140000, rep:11 },
  { id:'mg14', typeId:9,  type:'Sortir Laundry Kos',    variant:'Kilat vs Setrika',  engine:'sort',   theme:'shirt',   leftLbl:'CUCI',    rightLbl:'SETRIKA', sfxHit:'whoosh', speed:1.35, reward:195000, rep:15 },
  { id:'mg15', typeId:10, type:'Kasir Minimarket 24J',  variant:'Minuman vs Snack',  engine:'sort',   theme:'mart',    leftLbl:'MINUM',   rightLbl:'SNACK',   sfxHit:'coin',   speed:1.15, reward:155000, rep:12 },
  { id:'mg16', typeId:10, type:'Kasir Minimarket 24J',  variant:'Token vs Galon',    engine:'sort',   theme:'mart',    leftLbl:'TOKEN',   rightLbl:'GALON',   sfxHit:'coin',   speed:1.4,  reward:210000, rep:16 },
  { id:'mg17', typeId:11, type:'Pilah Paket Kurir',     variant:'Lantai 1 vs Lt.2+', engine:'sort',   theme:'parcel',  leftLbl:'LT. 1',   rightLbl:'LT. 2+',  sfxHit:'whoosh', speed:1.1,  reward:135000, rep:13 },
  { id:'mg18', typeId:12, type:'Racik Pesanan Kafe',    variant:'Kopi vs Matcha',    engine:'sort',   theme:'cafe',    leftLbl:'KOPI',    rightLbl:'MATCHA',  sfxHit:'sizzle', speed:1.25, reward:175000, rep:14 },
  { id:'mg19', typeId:12, type:'Racik Pesanan Kafe',    variant:'Meja vs Ojol',      engine:'sort',   theme:'cafe',    leftLbl:'MEJA',    rightLbl:'OJOL',    sfxHit:'sizzle', speed:1.48, reward:225000, rep:17 },

  // Engine 4: GAUGE (Illustrated Pipe / Router / Pump / Bike with Wrench & Spark Showers!)
  { id:'mg20', typeId:13, type:'Kencangkan Pipa Bocor', variant:'Keran Kamar Mandi', engine:'gauge',  theme:'pipe',    sfxHit:'wrench',  hits:3, speed:1.0,  reward:115000, rep:11 },
  { id:'mg21', typeId:13, type:'Kencangkan Pipa Bocor', variant:'Pipa Utama Toren',  engine:'gauge',  theme:'pipe',    sfxHit:'wrench',  hits:4, speed:1.32, reward:175000, rep:15 },
  { id:'mg22', typeId:14, type:'Setel Antena WiFi',     variant:'Cari Sinyal 5GHz',  engine:'gauge',  theme:'wifi',    sfxHit:'zap',     hits:3, speed:1.15, reward:130000, rep:12 },
  { id:'mg23', typeId:15, type:'Pompa Air Manual',      variant:'Pancing Tekanan',   engine:'gauge',  theme:'pump',    sfxHit:'splash',  hits:4, speed:1.2,  reward:150000, rep:13 },
  { id:'mg24', typeId:16, type:'Servis Motor Bengkel',  variant:'Setel Rantai & Oli',engine:'gauge',  theme:'bike',    sfxHit:'wrench',  hits:4, speed:1.3,  reward:185000, rep:14 },

  // Engine 5: MEMORY (Illuminated 3D Beveled Pads with Pentatonic Chimes!)
  { id:'mg25', typeId:17, type:'Ingat Pesanan Rombongan',variant:'Meja Mahasiswa',   engine:'memory', theme:'cafe',    sfxHit:'sizzle',  seqLen:4, reward:155000, rep:13 },
  { id:'mg26', typeId:18, type:'Kode Token Listrik',    variant:'Meteran Lorong',    engine:'memory', theme:'pln',     sfxHit:'zap',     seqLen:4, reward:145000, rep:12 },
  { id:'mg27', typeId:19, type:'Cocokkan Kunci Kamar',  variant:'Kunci Duplikat',    engine:'memory', theme:'keys',    sfxHit:'wrench',  seqLen:5, reward:185000, rep:16 },

  // Engine 6: LANE (Top-Down Indonesian Street Ojol Scooter Rush with Headlights, Cones & Coins!)
  { id:'mg28', typeId:20, type:'Balap Ojol Antar Paket',variant:'Gang Pagi Lancar',  engine:'lane',   theme:'day',     sfxHit:'horn',    speed:1.0,  reward:160000, rep:14 },
  { id:'mg29', typeId:20, type:'Balap Ojol Antar Paket',variant:'Antar Galon Kilat', engine:'lane',   theme:'galon',   sfxHit:'horn',    speed:1.28, reward:205000, rep:17 },
  { id:'mg30', typeId:20, type:'Balap Ojol Antar Paket',variant:'Ronda Malam Ngebut',engine:'lane',   theme:'night',   sfxHit:'horn',    speed:1.5,  reward:255000, rep:21 }
];

const ROOM_TYPES = {
  kecil:   { id:'kecil',   name:'Kamar Kecil',       rent:600000,  upgradeCost:0,       minTier:1, comfort:58, color:'#EAD8BE' },
  standar: { id:'standar', name:'Kamar Standar',     rent:900000,  upgradeCost:1100000, minTier:1, comfort:72, color:'#E3DEC8' },
  ac:      { id:'ac',      name:'Kamar AC',          rent:1300000, upgradeCost:1800000, minTier:2, comfort:86, color:'#D7E8EE' },
  kmdalam: { id:'kmdalam', name:'Kamar Mandi Dalam', rent:1800000, upgradeCost:2600000, minTier:3, comfort:96, color:'#E0D9EE' }
};

const TIERS = [
  { level:1, name:'Rumah Petak',   reqRes:0, reqRep:0,   floors:1, unlockText:'Lantai 1 (3 kamar), 6 kapling bisnis kawasan' },
  { level:2, name:'Kos Sederhana', reqRes:3, reqRep:90,  floors:2, unlockText:'Lantai 2 terbuka, Kamar AC, Parkiran & Kafe' },
  { level:3, name:'Kos Nyaman',    reqRes:6, reqRep:260, floors:3, unlockText:'Lantai 3 terbuka (9 kamar), Kamar Mandi Dalam' },
  { level:4, name:'Kos Eksklusif', reqRes:9, reqRep:550, floors:3, unlockText:'Bonus daya tarik kawasan +25% & gelar Juragan Elit' }
];

const FACILITIES = [
  { id:'wifi',    name:'WiFi Fiber Kos',    cost:1200000, minTier:1, bonusMood:8, rep:25, dtk:10, desc:'+8 kenyamanan penghuni, kurangi gangguan WiFi.' },
  { id:'dapur',   name:'Dapur Bersama',     cost:1400000, minTier:1, bonusMood:7, rep:28, dtk:12, desc:'+7 sosial & mood penghuni hemat.' },
  { id:'jemuran', name:'Kanopi Jemuran',    cost:850000,  minTier:1, bonusMood:5, rep:18, dtk:8,  desc:'Melindungi jemuran saat hujan & +5 kebersihan.' },
  { id:'parkir',  name:'Parkiran Beratap',  cost:1650000, minTier:2, bonusMood:8, rep:32, dtk:15, desc:'+8 privasi & keamanan.' },
  { id:'kucing',  name:'Adopsi Kucing Kos', cost:450000,  minTier:1, bonusMood:6, rep:30, dtk:10, desc:'Si Oren jadi maskot kos! +6 mood harian.' }
];

const DECOR_ITEMS = [
  { id:'tanaman', name:'Tanaman Monstera Sudut', cost:320000, mood:4, rep:12, dtk:5, desc:'Kesegaran visual di semua kamar.' },
  { id:'poster',  name:'Poster Estetik Nusantara', cost:280000, mood:3, rep:10, dtk:5, desc:'Penghuni kreatif makin betah.' },
  { id:'karpet',  name:'Karpet Tenun Hangat', cost:480000, mood:5, rep:15, dtk:7, desc:'Interior kamar terasa mewah.' },
  { id:'lampu',   name:'Lampu Meja Warm LED', cost:390000, mood:4, rep:14, dtk:6, desc:'Nyaman untuk belajar malam hari.' }
];

const BUSINESS_TYPES = {
  warung:     { id:'warung',     name:'Warung Makan',      buyCost:1600000, upgCost:1100000, dailyBase:420000, mood:6, dtk:18, roof:'#C8562E', wall:'#F6E8D0', awningA:'#1E754D', awningB:'#FFFDF8', mgIds:['mg3','mg4','mg25'], synergy:'Dekat kos: mood penghuni +6' },
  laundry:    { id:'laundry',    name:'Laundry Kos',       buyCost:2100000, upgCost:1400000, dailyBase:540000, mood:5, dtk:22, roof:'#236192', wall:'#EAF4FA', awningA:'#E89D24', awningB:'#FFFDF8', mgIds:['mg13','mg14'],       synergy:'Dekat kampus: omzet +20%' },
  minimarket: { id:'minimarket', name:'Minimarket 24 Jam', buyCost:2900000, upgCost:1800000, dailyBase:760000, mood:5, dtk:28, roof:'#B83535', wall:'#FFFDF9', awningA:'#236192', awningB:'#E89D24', mgIds:['mg15','mg16'],       synergy:'Cegah event galon habis' },
  kafe:       { id:'kafe',       name:'Kafe & Coworking',  buyCost:3400000, upgCost:2200000, dailyBase:920000, mood:8, dtk:35, roof:'#5A3E2D', wall:'#F2E7D8', awningA:'#C8562E', awningB:'#F5DEC4', mgIds:['mg18','mg19','mg25'],synergy:'Tarik kreator & karyawan' },
  fotokopi:   { id:'fotokopi',   name:'Fotokopi & Print',  buyCost:1850000, upgCost:1200000, dailyBase:490000, mood:4, dtk:20, roof:'#3B5B8C', wall:'#EEF2F6', awningA:'#236192', awningB:'#FFFFFF', mgIds:['mg17','mg27'],       synergy:'Sebelah Kampus: bonus skripsi!' },
  bengkel:    { id:'bengkel',    name:'Bengkel Motor',     buyCost:2450000, upgCost:1550000, dailyBase:640000, mood:4, dtk:24, roof:'#475569', wall:'#E5E7EB', awningA:'#C8562E', awningB:'#FACC15', mgIds:['mg24','mg28'],       synergy:'Persimpangan ramai: omzet stabil' }
};

const INITIAL_PLOTS = [
  { id:'p1', gx:-5.6, gy:-1.6, sx:2.2, sy:2.0, defaultBiz:'warung',     owned:false, bizType:null, level:0, queueReady:false, queueTimer:11 },
  { id:'p2', gx:2.2,  gy:-1.6, sx:2.0, sy:2.0, defaultBiz:'laundry',    owned:false, bizType:null, level:0, queueReady:false, queueTimer:14 },
  { id:'p3', gx:-5.6, gy:5.0,  sx:2.3, sy:1.9, defaultBiz:'minimarket', owned:false, bizType:null, level:0, queueReady:false, queueTimer:16 },
  { id:'p4', gx:-1.6, gy:5.0,  sx:2.4, sy:1.9, defaultBiz:'kafe',       owned:false, bizType:null, level:0, queueReady:false, queueTimer:18 },
  { id:'p5', gx:-6.8, gy:-5.1, sx:2.2, sy:1.9, defaultBiz:'fotokopi',   owned:false, bizType:null, level:0, queueReady:false, queueTimer:15 },
  { id:'p6', gx:1.8,  gy:5.0,  sx:2.2, sy:1.9, defaultBiz:'bengkel',    owned:false, bizType:null, level:0, queueReady:false, queueTimer:17 }
];

const RIVALS = [
  { id:'rv1', name:'Bu Marni (Kos Anggrek)',      netWorth:5200000,  dtk:24,  avatar:{ skin:'#DFAC82', hijab:'#8E4B64', shirt:'#6C7A58' } },
  { id:'rv2', name:'Pak Joko (Wisma Putra Jaya)', netWorth:9800000,  dtk:48,  avatar:{ skin:'#CE9265', hair:'#5A5E66', shirt:'#236192', beard:true } },
  { id:'rv3', name:'Teh Sinta (Paviliun Senja)',  netWorth:16500000, dtk:78,  avatar:{ skin:'#E9BC96', hair:'#251D19', shirt:'#C8562E', hairStyle:'bun', glasses:true } },
  { id:'rv4', name:'Ko Hendra (Griya Eksklusif)', netWorth:28000000, dtk:125, avatar:{ skin:'#EBC2A0', hair:'#1E1A18', shirt:'#3B4252', glasses:true } }
];

const RESIDENT_POOL = [
  { id:'r1',  name:'Bima Pratama',    archetype:'Mahasiswa Rantau',  job:'Teknik Sipil Smt 6', budget:950000,  traits:['Hemat','Begadang','Ramah'],    habit:'Masak mi instan jam 11 malam', bio:'Anak rantau asal Lampung.', avatar:{ skin:'#D9A072', hair:'#251D19', shirt:'#3B6E8C', hairStyle:'spiky' } },
  { id:'r2',  name:'Nadia Putri',     archetype:'Karyawan Baru',     job:'Staf Akuntansi',     budget:1400000, traits:['Rajin','Tenang','Rapi'],       habit:'Berangkat 06.30, pulang magrib', bio:'Menghargai ketenangan kamar.', avatar:{ skin:'#E9BC96', hijab:'#8E4B64', shirt:'#D48C70', glasses:true } },
  { id:'r3',  name:'Raka Mahendra',   archetype:'Content Creator',   job:'Kreator Tech & Vlog',budget:1550000, traits:['Berisik','Begadang','Kreatif'],habit:'Rekaman ring light malam', bio:'Sering bikin kos masuk FYP.', avatar:{ skin:'#E0AC80', hair:'#3B281E', shirt:'#D95D39', cap:'#2E3B4E' } },
  { id:'r4',  name:'Sari Wulandari',  archetype:'Mahasiswa Rantau',  job:'Desain Komunikasi',  budget:1000000, traits:['Kreatif','Begadang','Ramah'],  habit:'Lembur poster ditemani lo-fi', bio:'Suka dekorasi estetik.', avatar:{ skin:'#E6B790', hair:'#2A1E1A', shirt:'#4B8B6F', hairStyle:'bun', glasses:true } },
  { id:'r5',  name:'Dimas Kurniawan', archetype:'Pekerja Shift',     job:'Perawat IGD',        budget:1350000, traits:['Tenang','Rapi','Shift'],       habit:'Tidur siang, kerja malam', bio:'Butuh kamar adem & sepi.', avatar:{ skin:'#CE9265', hair:'#1E1A18', shirt:'#236192' } },
  { id:'r6',  name:'Rina & Fadli',    archetype:'Pasangan Muda',     job:'Desainer & Barista', budget:1900000, traits:['Ramah','Rapi','Sosial'],       habit:'Masak bareng sore hari', bio:'Sedang menabung rumah pertama.', avatar:{ skin:'#E3B288', hijab:'#3A7D6B', shirt:'#C87D55' } },
  { id:'r7',  name:'Gilang Ramadhan', archetype:'Anak Band',         job:'Gitaris Indie',      budget:950000,  traits:['Berisik','Santai','Sosial'],   habit:'Latihan gitar sore', bio:'Ramah ke semua tetangga.', avatar:{ skin:'#C98C5E', hair:'#221C19', shirt:'#60428A', hairStyle:'spiky' } },
  { id:'r8',  name:'Pak Hendro',      archetype:'Bapak Pensiunan',   job:'Pensiunan Guru',     budget:1300000, traits:['Tenang','Rajin','Bijak'],      habit:'Siram tanaman tiap pagi', bio:'Mentor hangat bagi penghuni.', avatar:{ skin:'#D49E74', hair:'#8D9299', shirt:'#6C7A58', glasses:true, beard:true } },
  { id:'r9',  name:'Vira Kusuma',     archetype:'Penghuni Misterius',job:'Penerjemah Lepas',   budget:1850000, traits:['Tenang','Rapi','Begadang'],    habit:'Selalu bayar tepat waktu', bio:'Sering menitip kue mahal.', avatar:{ skin:'#EBC2A0', hair:'#1C1B22', shirt:'#3B4252', glasses:true } },
  { id:'r10', name:'Arief Nugroho',   archetype:'Karyawan Baru',     job:'Programmer Junior',  budget:1500000, traits:['Begadang','Tenang','Hemat'],   habit:'Coding ditemani kopi saset', bio:'Sering WFH di kamar.', avatar:{ skin:'#D79E73', hair:'#241E1B', shirt:'#1E754D', glasses:true } },
  { id:'r11', name:'Lestari Dewi',    archetype:'Mahasiswa Rantau',  job:'Farmasi Smt 4',      budget:900000,  traits:['Rajin','Hemat','Rapi'],        habit:'Belajar kelompok & rapi', bio:'Cermat atur uang bulanan.', avatar:{ skin:'#E4B58D', hijab:'#C67B5C', shirt:'#5B7C99' } },
  { id:'r12', name:'Bayu Santoso',    archetype:'Pekerja Shift',     job:'Teknisi Bandara',    budget:1450000, traits:['Shift','Santai','Ramah'],      habit:'Pulang subuh bawa gorengan', bio:'Suka berbagi camilan.', avatar:{ skin:'#C88B5D', hair:'#1F1B18', shirt:'#A85D3B', cap:'#3D5A6C' } }
];

const VIBE_GOOD_PAIRS = [['Rajin','Rajin'],['Tenang','Tenang'],['Begadang','Begadang'],['Rapi','Rapi'],['Ramah','Sosial'],['Kreatif','Begadang'],['Kreatif','Berisik'],['Bijak','Rajin'],['Hemat','Rajin'],['Ramah','Ramah'],['Sosial','Santai']];
const VIBE_BAD_PAIRS = [['Tenang','Berisik'],['Rajin','Berisik'],['Shift','Berisik'],['Rapi','Santai'],['Tenang','Sosial']];

const ISSUES = [
  { id:'keran', name:'Keran bocor',    cost:120000, rep:8,  mgId:'mg20', desc:'Air menetes terus di kamar mandi.' },
  { id:'atap',  name:'Atap rembes',    cost:240000, rep:14, mgId:'mg1',  desc:'Hujan membuat plafon menetes.' },
  { id:'wifi',  name:'Sinyal lemot',   cost:100000, rep:7,  mgId:'mg22', desc:'Router perlu disetel ulang.' },
  { id:'lampu', name:'Listrik jeglek', cost:110000, rep:9,  mgId:'mg10', desc:'MCB kamar turun karena beban.' },
  { id:'tikus', name:'Tikus masuk',    cost:130000, rep:10, mgId:'mg7',  desc:'Ada tikus nakal di sudut kamar.' }
];

/* 24 DIEGETIC EVENTS — EACH LINKS DIRECTLY TO AN ILLUSTRATED MINI-GAME! */
const EVENTS = [
  { id:'e1',  cat:'Harian',  title:'Galon bersama habis', body:'Mang Galon butuh bantuan mengantar galon cepat sebelum penghuni kehausan!', mgId:'mg29', choices:[{ label:'Antar galon sendiri! (Mini-game Ojol)', playMg:true, style:'kekeluargaan', note:'Galon tiba tepat waktu!' },{ label:'Pesan lewat kurir (-Rp 60.000)', money:-60000, rep:8, mood:5, style:'santai', note:'Praktis dan aman.' }] },
  { id:'e2',  cat:'Harian',  title:'WiFi tiba-tiba lemot', body:'Penghuni mengetuk pintu karena rapat dan tugas tersendat.', mgId:'mg22', choices:[{ label:'Setel antena 5GHz sendiri! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Sinyal penuh kembali!' },{ label:'Panggil teknisi (-Rp 150.000)', money:-150000, rep:10, mood:7, style:'santai', note:'Teknisi langsung bereskan.' }] },
  { id:'e3',  cat:'Kota',    title:'Wisuda Kampus Nusantara', body:'Kampus sebelah wisuda besar! Pembeli gorengan dan kopi membludak.', mgId:'mg4', choices:[{ label:'Buka lapak gorengan kilat! (Mini-game)', playMg:true, style:'santai', note:'Laris manis!' },{ label:'Pasang spanduk promo kos (-Rp 80.000)', money:-80000, rep:24, mood:3, style:'tegas', note:'Banyak orang tua melirik kos!' }] },
  { id:'e4',  cat:'Kota',    title:'Pasar malam di ujung gang', body:'Warga RT menggelar pasar malam akhir pekan dekat taman kota.', mgId:'mg18', choices:[{ label:'Buka stan kopi & matcha! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Stan kita paling ramai!' },{ label:'Ajak penghuni jajan bareng (-Rp 40.000)', money:-40000, rep:10, mood:10, style:'santai', note:'Penghuni makin akrab.' }] },
  { id:'e5',  cat:'Krisis',  title:'Mati lampu satu blok', body:'Listrik PLN padam mendadak! Panel MCB kos harus segera di-reset.', mgId:'mg11', choices:[{ label:'Reset panel MCB sekarang! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Listrik kos menyala paling cepat!' },{ label:'Sewa genset mini (-Rp 240.000)', money:-240000, rep:16, mood:9, style:'santai', note:'Kos tetap terang.' }] },
  { id:'e6',  cat:'Peluang', title:'Influencer kampus review kos', body:'Kreator populer datang bersama rombongan untuk membuat video review!', mgId:'mg25', choices:[{ label:'Layani pesanan rombongan! (Mini-game)', playMg:true, style:'santai', note:'Video viral dan ulasan bintang 5!' },{ label:'Beri camilan standar (-Rp 90.000)', money:-90000, rep:18, mood:4, style:'tegas', note:'Review tetap positif.' }] },
  { id:'e7',  cat:'Sosial',  title:'Ulang tahun penghuni kos', body:'Salah satu penghuni berulang tahun hari ini.', mgId:'mg3', choices:[{ label:'Masak camilan spesial! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Pesta kecil super hangat!' },{ label:'Traktir martabak (-Rp 130.000)', money:-130000, rep:15, mood:11, style:'santai', note:'Semua senang.' }] },
  { id:'e8',  cat:'Kota',    title:'Badai hujan malam di kawasan', body:'Angin kencang dan hujan deras! Beberapa titik atap mulai menetes.', mgId:'mg2', choices:[{ label:'Tadah bocor badai malam! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Kamar aman dari genangan!' },{ label:'Panggil tukang darurat (-Rp 190.000)', money:-190000, rep:12, mood:6, style:'tegas', note:'Atap segera ditambal.' }] },
  { id:'e9',  cat:'Harian',  title:'Angin kencang menyapu jemuran', body:'Baju-baju penghuni di jemuran mulai beterbangan sebelum hujan turun!', mgId:'mg5', choices:[{ label:'Selamatkan jemuran sekarang! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Semua baju selamat kering!' },{ label:'Biarkan penghuni ambil sendiri', money:0, rep:-4, mood:-6, style:'tegas', note:'Sebagian baju kebasahan.' }] },
  { id:'e10', cat:'Harian',  title:'Tikus nakal serbu gudang', body:'Terdengar suara berisik dari gudang belakang malam ini.', mgId:'mg8', choices:[{ label:'Usir tikus di gudang! (Mini-game)', playMg:true, style:'tegas', note:'Gudang bersih total!' },{ label:'Pasang perangkap otomatis (-Rp 110.000)', money:-110000, rep:8, mood:4, style:'santai', note:'Aman terkendali.' }] },
  { id:'e11', cat:'Harian',  title:'Nyamuk musim hujan menyerbu', body:'Lorong kos ramai nyamuk karena udara lembap sore ini.', mgId:'mg9', choices:[{ label:'Basmi nyamuk lorong! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Tidur malam jadi nyenyak!' },{ label:'Pasang obat nyamuk elektrik (-Rp 70.000)', money:-70000, rep:7, mood:5, style:'santai', note:'Cukup ampuh.' }] },
  { id:'e12', cat:'Sosial',  title:'Si Oren tersesat di gang', body:'Maskot kucing kos berlari ke semak-semak depan gang!', mgId:'mg12', choices:[{ label:'Cari Si Oren di semak! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Si Oren kembali dengan selamat!' },{ label:'Panggil dengan makanan (-Rp 45.000)', money:-45000, rep:8, mood:5, style:'santai', note:'Akhirnya pulang sendiri.' }] },
  { id:'e13', cat:'Harian',  title:'Token listrik lorong bunyi tit-tit', body:'Meteran listrik umum hampir habis, harus segera input kode token!', mgId:'mg26', choices:[{ label:'Masukkan kode token PLN! (Mini-game)', playMg:true, style:'tegas', note:'Listrik lorong kembali penuh!' },{ label:'Minta tolong penjaga (-Rp 120.000)', money:-120000, rep:5, mood:3, style:'santai', note:'Sudah diisi.' }] },
  { id:'e14', cat:'Krisis',  title:'Pompa air toren macet', body:'Keran lantai atas hanya keluar angin saat pagi hari.', mgId:'mg23', choices:[{ label:'Pancing tekanan pompa air! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Air kembali mengalir deras!' },{ label:'Ganti kapasitor baru (-Rp 200.000)', money:-200000, rep:12, mood:7, style:'tegas', note:'Pompa kembali sehat.' }] },
  { id:'e15', cat:'Krisis',  title:'Pipa utama toren rembes', body:'Sambungan pipa di atap mulai menyemburkan air!', mgId:'mg21', choices:[{ label:'Kencangkan pipa utama! (Mini-game)', playMg:true, style:'tegas', note:'Kebocoran teratasi cepat!' },{ label:'Panggil tukang ledeng (-Rp 210.000)', money:-210000, rep:11, mood:6, style:'santai', note:'Sudah ditambal.' }] },
  { id:'e16', cat:'Kota',    title:'Ronda malam Menara Kota', body:'Giliran blok kita patroli ronda malam bersama warga.', mgId:'mg30', choices:[{ label:'Patroli motor ronda malam! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Kawasan aman & Pak RT bangga!' },{ label:'Kirim kopi & gorengan (-Rp 70.000)', money:-70000, rep:12, mood:4, style:'santai', note:'Warga berterima kasih.' }] },
  { id:'e17', cat:'Harian',  title:'Tumpukan paket kurir datang', body:'Kurir menurunkan banyak paket belanja online penghuni di teras.', mgId:'mg17', choices:[{ label:'Pilah paket per lantai! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Tidak ada paket yang tertukar!' },{ label:'Taruh di rak depan saja', money:0, rep:2, mood:0, style:'santai', note:'Penghuni ambil sendiri.' }] },
  { id:'e18', cat:'Peluang', title:'Tanggal muda gajian tiba!', body:'Penghuni bersemangat menyerahkan amplop sewa lebih awal!', mgId:'mg6', choices:[{ label:'Kumpulkan amplop sewa! (Mini-game)', playMg:true, style:'santai', note:'Kas kos langsung gemuk!' },{ label:'Terima via transfer biasa (+Rp 120.000)', money:120000, rep:6, mood:4, style:'tegas', note:'Tercatat rapi.' }] },
  { id:'e19', cat:'Sosial',  title:'Kunci cadangan penghuni tertukar', body:'Beberapa kunci duplikat di papan resepsionis tercampur.', mgId:'mg27', choices:[{ label:'Cocokkan kunci kamar! (Mini-game)', playMg:true, style:'tegas', note:'Semua kunci kembali teratur!' },{ label:'Bikin duplikat baru (-Rp 95.000)', money:-95000, rep:6, mood:3, style:'santai', note:'Aman untuk cadangan.' }] },
  { id:'e20', cat:'Kota',    title:'Antrean laundry membludak', body:'Musim hujan bikin cucian mahasiswa menumpuk!', mgId:'mg14', choices:[{ label:'Bantu sortir laundry kilat! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Pelanggan puas & kasih tip!' },{ label:'Batasi kuota harian', money:0, rep:-2, mood:0, style:'tegas', note:'Tetap terkendali.' }] },
  { id:'e21', cat:'Kota',    title:'Serbuan pembeli minimarket malam', body:'Mahasiswa begadang ramai membeli token dan mi instan.', mgId:'mg16', choices:[{ label:'Bantu jaga kasir cepat! (Mini-game)', playMg:true, style:'santai', note:'Antrean lancar jaya!' },{ label:'Biarkan antre santai (+Rp 80.000)', money:80000, rep:4, mood:2, style:'santai', note:'Tetap untung.' }] },
  { id:'e22', cat:'Kota',    title:'Orderan kafe & ojol bersamaan', body:'Pesanan meja dan aplikasi ojol masuk bareng saat jam istirahat!', mgId:'mg19', choices:[{ label:'Racik & pisahkan order! (Mini-game)', playMg:true, style:'santai', note:'Rating kafe naik bintang 5!' },{ label:'Fokus pelanggan meja saja (+Rp 90.000)', money:90000, rep:5, mood:3, style:'tegas', note:'Meja terlayani rapi.' }] },
  { id:'e23', cat:'Kota',    title:'Motor penghuni mogok di gang', body:'Rantai motor penghuni lepas saat mau berangkat kuliah!', mgId:'mg24', choices:[{ label:'Bantu setel rantai motor! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Penghuni sangat berterima kasih!' },{ label:'Panggil montir sebelah (-Rp 75.000)', money:-75000, rep:10, mood:6, style:'santai', note:'Cepat tertolong.' }] },
  { id:'e24', cat:'Kota',    title:'Pengiriman kilat pagi kampus', body:'Ada titipan dokumen skripsi yang harus segera sampai ke Kampus Nusantara!', mgId:'mg28', choices:[{ label:'Antar naik motor sekarang! (Mini-game)', playMg:true, style:'kekeluargaan', note:'Skripsi terselamatkan!' },{ label:'Pesan kurir instan (-Rp 35.000)', money:-35000, rep:9, mood:4, style:'santai', note:'Sampai tepat waktu.' }] }
];

const TEASERS = [
  'Kabar dari warung sebelah: besok ada calon penghuni baru beranggaran besar.',
  'Kampus Nusantara akan mengadakan seminar besok—bisnis kawasan bakal ramai!',
  'Pak RT titip salam, katanya mau mampir melihat perkembangan blok kos kita.',
  'Masjid Al-Ikhlas mengadakan acara akhir pekan—suasana kawasan makin hidup.'
];
