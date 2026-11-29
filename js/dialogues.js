/* ==========================================================================
   RICH NON-REPETITIVE RESIDENT DIALOGUE ENGINE (60+ UNIQUE LINES + CHAT)
   Contextual by Archetype, Time of Day, Weather, Mood & Kos Facilities
   ========================================================================== */
const DIALOGUE_BANK = {
  'Mahasiswa Rantau': [
    'Akhir bulan gini mi instan dua bungkus plus telur rasanya udah kayak restoran bintang lima.',
    'Tadi habis bimbingan skripsi di Universitas Nusantara, untung kos kita deket banget tinggal jalan kaki.',
    'Juragan, makasih ya WiFi-nya kenceng—semalam berhasil upload tugas 2 menit sebelum deadline!',
    'Lagi kangen masakan rumah sih, tapi penghuni di sini ramah-ramah jadi kerasa punya keluarga baru.',
    'Besok ada praktikum jam 7 pagi, semoga alarm hape bunyi dan nggak ketiduran lagi.',
    'Tadi ketemu teman kampus di Halte TransKota, dia nanya masih ada kamar kosong nggak di sini.',
    'Sore-sore gini paling enak duduk di balkon sambil ngerjain revisi ditemani kopi saset.',
    'Kalau nanti udah wisuda dan dapat kerja, aku pengin traktir satu lantai makan bareng!'
  ],
  'Karyawan Baru': [
    'Pulang dari Menara Perkantoran badan pegal semua, tapi begitu masuk kamar adem langsung rileks.',
    'Enaknya tinggal di kawasan kota gini: mau ke klinik, minimarket, atau halte semua serba dekat.',
    'Gajian bulan ini aman, Juragan! Rencananya mau mulai nabung buat beli motor sendiri.',
    'Tadi pagi sempat macet sedikit di perempatan, tapi masih sempat absen tepat waktu.',
    'Suka banget sama suasana kos yang tertib dan bersih, istirahat malam jadi berkualitas.',
    'Besok ada presentasi penting ke manajer, doain lancar ya Juragan!',
    'Kadang lembur sampai malam, lega rasanya lihat lampu jalan depan kos selalu terang.',
    'Menurutku desain kos kita makin hari makin kayak apartemen butik, keren banget!'
  ],
  'Content Creator': [
    'Barusan rekam vlog "Room Tour Kos Estetik di Tengah Kota", penontonnya langsung naik drastis!',
    'Pencahayaan sore di balkon lantai atas bagus banget buat ambil B-roll video.',
    'Juragan, nanti kapan-kapan boleh nggak aku ajak kolab konten "Sehari Jadi Juragan Kos"?',
    'Kafe di sebelah bikin ide konten ngalir terus, kemarin dapat 3 naskah sekaligus.',
    'Tenang, aku udah pakai peredam busa di pintu biar rekaman nggak ganggu kamar sebelah.',
    'Followers banyak yang nanya lokasi kos ini di kolom komentar, reputasi kita makin naik!',
    'Lagi nunggu paket ring light baru datang, semoga kurirnya nggak nyasar ke Urban Residence.',
    'Kucing Oren tadi masuk frame video aku, malah dia yang paling banyak dapat komentar lucu!'
  ],
  'Pekerja Shift': [
    'Baru selesai shift malam di RS Kota, jam segini waktunya tidur nyenyak sampai sore.',
    'Terima kasih ya Juragan udah jaga ketenangan siang hari, sangat membantu buat yang kerja shift.',
    'Subuh tadi pulang bawa gorengan hangat dari warung, aku taruh sebagian di dapur bersama.',
    'Enaknya kos dekat rumah sakit: kalau ada panggilan darurat bisa langsung meluncur 5 menit.',
    'Jadwal tidur memang terbalik, tapi selama kamar sejuk dan nyaman badan tetap fit.',
    'Tadi lihat ojol mondar-mandir depan kos, kawasan kita sekarang makin hidup ya!',
    'Minggu depan akhirnya dapat libur dua hari berturut-turut, mau santai di Taman Air Mancur.',
    'Untung ada minimarket 24 jam dekat sini, pulang shift jam 2 pagi masih bisa beli makan.'
  ],
  'Pasangan Muda': [
    'Sore ini kami rencana masak sayur sop di dapur bersama, Juragan mau ikut nyicip?',
    'Kami betah banget tinggal di sini sambil pelan-pelan nabung uang muka rumah pertama.',
    'Taman Air Mancur di seberang enak banget buat jalan sore berdua habis pulang kerja.',
    'Kamarnya makin nyaman setelah dihias, rasanya benar-benar seperti rumah sendiri.',
    'Tadi belanja bahan masak di City Plaza, harganya bersahabat dan dekat banget.',
    'Senang lihat tetangga kamar pada akur, jarang ada kos yang suasananya sehangat ini.',
    'Bulan depan ulang tahun pernikahan pertama kami, mungkin bakal pesan kue buat bagi-bagi ke kos!',
    'Semoga usaha kos dan bisnis Juragan makin maju dan berkah terus ya.'
  ],
  'Anak Band': [
    'Tenang Juragan, aku latihan gitarnya pakai headphone kok biar nggak bikin tetangga protes!',
    'Akhir pekan ini band kami dapat jadwal manggung di kafe dekat kampus, nanti Juragan nonton ya!',
    'Lagu baru kami terinspirasi dari suara hujan di atap kos dan lampu-lampu kota malam hari.',
    'Kemarin ketemu sesama anak kreatif di kos, eh malah jadi rekan bikin video klip!',
    'Kopi susu di kawasan sini mantap banget buat nemenin cari chord lagu baru.',
    'Maaf ya kalau kadang pulang agak malam habis latihan studio, selalu kupastikan pagar terkunci.',
    'Suasana kota dari balkon atas kalau malam kerasa puitis banget buat nulis lirik.',
    'Kalau band kami nanti terkenal, kos ini bakal kusebut sebagai saksi sejarah!'
  ],
  'Bapak Pensiunan': [
    'Pagi-pagi jalan kaki keliling Taman Air Mancur bikin lutut tetap kuat dan pikiran segar.',
    'Masjid Agung Kota dekat sekali, suara azannya terdengar jelas dan menenangkan hati.',
    'Saya senang mengobrol dengan anak-anak muda di kos ini, jadi ikut merasa muda lagi.',
    'Tanaman di depan teras tadi sudah saya bantu siram ya, Juragan, biar makin rimbun.',
    'Pengelolaan kos yang sabar dan manusiawi seperti ini jarang ditemui di kota besar.',
    'Kalau butuh saran soal warga sekitar atau sejarah blok ini, jangan sungkan tanya saya.',
    'Sore hari paling nikmat duduk santai sambil baca koran dan minum teh tawar hangat.',
    'Anak saya yang kerja di luar kota tenang sekali tahu saya tinggal di lingkungan seaman ini.'
  ],
  'Penghuni Misterius': [
    'Aku memang jarang keluar kamar, tapi aku memperhatikan setiap perbaikan kecil yang Juragan lakukan.',
    'Tadi kutitip sekotak kue kering di meja depan untuk Juragan. Anggap saja apresiasi.',
    'Suasana kota malam hari paling cocok untuk menerjemahkan naskah novel tanpa gangguan.',
    'Beberapa orang mengira aku penyendiri, padahal aku hanya suka mengamati ritme kota dari jendela.',
    'Kos ini punya energi yang berbeda dari tempat lain—hangat tapi tetap menghargai privasi.',
    'Sewa bulan depan sudah kusiapkan lebih awal. Ketepatan waktu itu penting bagiku.',
    'Si Oren kadang duduk diam di depan pintuku selama satu jam, seolah kami saling mengerti.',
    'Teruskan membangun kawasan ini, Juragan. Tempat ini punya potensi jadi ikon kota.'
  ]
};

const CONTEXT_DIALOGUES = {
  rain: [
    'Hujan deras gini paling pas nyeduh teh hangat sambil dengar rintik air dari balkon.',
    'Untung jalanan kota drainasenya bagus, hujan tetap terasa syahdu tanpa banjir.',
    'Kalau hujan begini enaknya pesan makanan hangat dari warung depan!'
  ],
  night: [
    'Lampu-lampu Menara Perkantoran dan jalanan malam ini kelihatan keren banget dari sini!',
    'Suasana malam di kos tenang dan aman, lampu jalannya terang semua.',
    'Belum ngantuk nih, lagi nikmati angin malam kota sebentar di teras.'
  ],
  happy: [
    'Jujur ini kos paling nyaman yang pernah kutempati sejak merantau ke kota ini!',
    'Fasilitas lengkap, tetangga asyik, juragannya juga gerak cepat. Nilai 10/10!',
    'Aku udah rekomendasikan kos ini ke tiga temanku lho, Juragan!'
  ],
  tired: [
    'Hari ini lumayan melelahkan, semoga kondisi kamar selalu terawat biar bisa istirahat tenang.',
    'Agak sumpek dikit sih akhir-akhir ini, mungkin dekorasi atau fasilitas baru bisa bikin segar lagi.'
  ]
};

const seenDialogues = new Set();

function pickUniqueDialogue(res) {
  const pool = [...(DIALOGUE_BANK[res.archetype] || DIALOGUE_BANK['Mahasiswa Rantau'])];
  if (G.weather === 'Hujan') pool.push(...CONTEXT_DIALOGUES.rain);
  if (G.hour >= 19) pool.push(...CONTEXT_DIALOGUES.night);
  if (res.mood >= 78) pool.push(...CONTEXT_DIALOGUES.happy);
  else if (res.mood < 55) pool.push(...CONTEXT_DIALOGUES.tired);

  let unseen = pool.filter(line => !seenDialogues.has(line));
  if (unseen.length === 0) {
    // Reset only this resident's pool memory so lines stay fresh across long endless sessions
    pool.forEach(l => seenDialogues.delete(l));
    unseen = pool;
  }
  const chosen = unseen[Math.floor(Math.random() * unseen.length)];
  seenDialogues.add(chosen);
  return chosen;
}

/* Procedural Endless Indonesian Resident Generator (For No-Limit Floors!) */
const GEN_FIRST = ['Adi','Bagas','Cahya','Dina','Eka','Fajar','Gita','Hadi','Indah','Jaka','Kartika','Lutfi','Maya','Naufal','Oktavia','Putra','Qori','Reza','Salsa','Taufik','Utami','Vino','Wulan','Yogi','Zahra'];
const GEN_LAST  = ['Wijaya','Santoso','Pratiwi','Saputra','Kusuma','Hidayat','Nugraha','Lestari','Maulana','Rahmawati','Setiawan','Permana','Anggraini','Gunawan','Puspita'];
const GEN_ARCH  = [
  { archetype:'Mahasiswa Rantau',  job:'Mahasiswa Informatika', budget:1100000, traits:['Hemat','Begadang','Ramah'],    habit:'Ngerjain proyek sambil dengar musik' },
  { archetype:'Karyawan Baru',     job:'Analis Bisnis',         budget:1650000, traits:['Rajin','Tenang','Rapi'],       habit:'Berangkat pagi pulang sore' },
  { archetype:'Content Creator',   job:'Desainer & Streamer',   budget:1800000, traits:['Kreatif','Begadang','Sosial'], habit:'Edit video & foto produk' },
  { archetype:'Pekerja Shift',     job:'Apoteker RS Kota',      budget:1550000, traits:['Tenang','Rapi','Shift'],       habit:'Jaga shift bergantian di RS Kota' },
  { archetype:'Pasangan Muda',     job:'Arsitek & Akuntan',     budget:2200000, traits:['Ramah','Rapi','Sosial'],       habit:'Jalan sore di Taman Air Mancur' },
  { archetype:'Anak Band',         job:'Produser Musik Indie',  budget:1250000, traits:['Kreatif','Santai','Sosial'],   habit:'Mixing lagu pakai headphone' },
  { archetype:'Bapak Pensiunan',   job:'Pensiunan Dosen',       budget:1500000, traits:['Tenang','Bijak','Rajin'],      habit:'Membaca buku di balkon pagi' },
  { archetype:'Penghuni Misterius',job:'Penulis Novel',         budget:2100000, traits:['Tenang','Rapi','Begadang'],    habit:'Menulis cerita saat kota sunyi' }
];
const GEN_SKINS  = ['#E9BC96','#E2AE82','#D9A072','#CE9265','#EBC2A0'];
const GEN_SHIRTS = ['#2563EB','#C8562E','#1E754D','#60428A','#0F766E','#B45309','#475569','#BE185D'];
const GEN_HIJABS = [null, null, '#8E4B64', '#1E754D', '#236192', '#B45309'];

function generateProceduralApplicant(day) {
  const fn = GEN_FIRST[Math.floor(Math.random() * GEN_FIRST.length)];
  const ln = GEN_LAST[Math.floor(Math.random() * GEN_LAST.length)];
  const a  = GEN_ARCH[Math.floor(Math.random() * GEN_ARCH.length)];
  const tierMult = 1 + (G.tier - 1) * 0.15;
  return {
    id: 'rp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6),
    name: `${fn} ${ln}`,
    archetype: a.archetype,
    job: a.job,
    budget: Math.round(a.budget * tierMult / 50000) * 50000,
    traits: [...a.traits],
    habit: a.habit,
    bio: `Pendatang baru yang tertarik dengan kawasan modern ${G.kosName}.`,
    avatar: {
      skin: GEN_SKINS[Math.floor(Math.random() * GEN_SKINS.length)],
      hair: '#231F1E',
      shirt: GEN_SHIRTS[Math.floor(Math.random() * GEN_SHIRTS.length)],
      hijab: GEN_HIJABS[Math.floor(Math.random() * GEN_HIJABS.length)],
      glasses: Math.random() < 0.35,
      beard: Math.random() < 0.18,
      hairStyle: Math.random() < 0.3 ? 'spiky' : Math.random() < 0.5 ? 'bun' : null
    },
    appliedDay: day
  };
}
