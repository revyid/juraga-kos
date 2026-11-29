/* ==========================================================================
   CORE GAME CONTROLLER: DIEGETIC EVENTS, PINCH-ZOOM, ANTI-LAG HUD, SAVE/LOAD
   ========================================================================== */
const ICONS = {
  kos:`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>`,
  app:`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/></svg>`,
  rnk:`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
  biz:`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v9h14v-9"/></svg>`,
  set:`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  mis:`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
  dec:`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>`,
  pro:`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
  fin:`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  soundOn:`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
  soundOff:`<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`
};

function renderAvatarSVG(a, size = 52) {
  const skin = a.skin || '#E2AE82', hair = a.hair || '#2B221E', shirt = a.shirt || '#3B7EA1';
  const hijab = a.hijab || null, glasses = !!a.glasses, beard = !!a.beard, cap = a.cap || null;
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" style="border-radius:12px;background:#EFE7D8;border:1px solid #D8CBB4;flex-shrink:0;">
    <rect width="64" height="64" fill="#EFE7D8"/><ellipse cx="32" cy="60" rx="22" ry="15" fill="${shirt}"/>
    <rect x="27" y="38" width="10" height="10" rx="4" fill="${skin}"/>
    ${hijab ? `<path d="M15 30 C15 14 49 14 49 30 L52 54 C44 58 20 58 12 54 Z" fill="${hijab}"/>` : ''}
    <circle cx="32" cy="28" r="14" fill="${skin}"/>
    ${!hijab ? `<path d="M18 26 C18 13 46 13 46 26 C44 19 38 17 32 17 C26 17 20 20 18 26 Z" fill="${hair}"/>` : ''}
    ${a.hairStyle === 'bun' && !hijab ? `<circle cx="32" cy="12" r="5" fill="${hair}"/>` : ''}
    ${a.hairStyle === 'spiky' && !hijab ? `<path d="M20 20 L25 11 L30 17 L35 10 L40 17 L45 13 L44 22 Z" fill="${hair}"/>` : ''}
    ${cap ? `<path d="M17 22 C19 12 45 12 47 22 Z" fill="${cap}"/><rect x="15" y="20" width="34" height="4" rx="2" fill="${cap}"/>` : ''}
    <circle cx="27" cy="28" r="1.9" fill="#1F242C"/><circle cx="37" cy="28" r="1.9" fill="#1F242C"/>
    ${glasses ? `<rect x="22.5" y="24.5" width="8.5" height="6.5" rx="2" fill="none" stroke="#1F242C" stroke-width="1.5"/><rect x="33" y="24.5" width="8.5" height="6.5" rx="2" fill="none" stroke="#1F242C" stroke-width="1.5"/><line x1="31" y1="27.5" x2="33" y2="27.5" stroke="#1F242C" stroke-width="1.5"/>` : ''}
    ${beard ? `<path d="M24 34 Q32 41 40 34 Q39 39 32 40 Q25 39 24 34 Z" fill="${hair}" opacity="0.78"/>` : ''}
    <path d="M28 34 Q32 37.5 36 34" fill="none" stroke="#7A4430" stroke-width="1.8" stroke-linecap="round"/></svg>`;
}

function renderRoomCutawaySVG(room, res) {
  const rt = ROOM_TYPES[room.type], isNight = G.hour >= 19;
  const hasPlant = G.decorOwned.includes('tanaman'), hasPoster = G.decorOwned.includes('poster'), hasRug = G.decorOwned.includes('karpet'), hasLamp = G.decorOwned.includes('lampu');
  return `<svg viewBox="0 0 380 128" style="width:100%;height:auto;display:block;">
    <rect width="380" height="128" fill="${isNight ? '#384052' : rt.color}"/><rect x="0" y="94" width="380" height="34" fill="${isNight ? '#5C5042' : '#C9B190'}"/>
    <rect x="26" y="18" width="58" height="44" rx="3" fill="${isNight ? '#1D2940' : '#A4D4F0'}" stroke="#7A5C43" stroke-width="3"/>
    ${hasPoster ? `<rect x="112" y="20" width="38" height="44" rx="3" fill="#FFFDF8" stroke="#C8562E" stroke-width="2"/><circle cx="131" cy="36" r="9" fill="#E6A15C"/>` : ''}
    ${(room.type === 'ac' || room.type === 'kmdalam') ? `<rect x="235" y="14" width="84" height="22" rx="4" fill="#F8FAFC" stroke="#94A3B8" stroke-width="2"/>` : ''}
    ${hasRug ? `<ellipse cx="195" cy="109" rx="68" ry="11" fill="#C8562E" opacity="0.72"/>` : ''}
    <rect x="24" y="78" width="72" height="8" rx="2" fill="#8C5E3C"/><rect x="30" y="86" width="6" height="20" fill="#734A2C"/><rect x="84" y="86" width="6" height="20" fill="#734A2C"/>
    ${hasLamp ? `<rect x="34" y="62" width="4" height="16" fill="#475569"/><polygon points="28,62 44,62 40,52 32,52" fill="#E89D24"/>` : ''}
    <rect x="218" y="74" width="132" height="30" rx="4" fill="#8C5E3C"/><rect x="224" y="66" width="120" height="20" rx="5" fill="${room.type === 'kmdalam' ? '#60428A' : room.type === 'ac' ? '#236192' : '#C8562E'}"/>
    <rect x="308" y="60" width="32" height="12" rx="5" fill="#FFFDF8"/>
    ${hasPlant ? `<rect x="166" y="82" width="18" height="19" rx="3" fill="#B85D3B"/><circle cx="175" cy="72" r="12" fill="#1E754D"/>` : ''}
    ${res ? `<circle cx="145" cy="66" r="13" fill="${res.avatar.skin}"/><rect x="135" y="78" width="20" height="24" rx="7" fill="${res.avatar.shirt}"/>` : `<text x="190" y="58" text-anchor="middle" font-size="13" font-weight="600" fill="#545D6A">Kamar kosong</text>`}</svg>`;
}

const LS_KEYS = { meta:'jk_meta', main:'jk_save_main', residents:'jk_residents', collection:'jk_collection', progress:'jk_progress', settings:'jk_settings', stats:'jk_stats', b1:'jk_backup_1', b2:'jk_backup_2', b3:'jk_backup_3' };
function calcChecksum(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); }
function makeInitialRooms() {
  const rooms = [];
  for (let fl = 1; fl <= 3; fl++) for (let i = 0; i < 3; i++) {
    const num = (fl - 1) * 3 + i + 1;
    rooms.push({ id:`k${num}`, num, floor:fl, slot:i, built:fl === 1, type:num === 2 ? 'standar' : 'kecil', residentId:null, condition:num === 1 ? 74 : 96, issue:num === 1 ? 'keran' : null });
  }
  return rooms;
}
function makeResidentInstance(tpl, roomId) { return { ...tpl, roomId, mood:76, daysStayed:1 }; }
function generateDailyMissions(day) {
  return [
    { id:`m_${day}_1`, title:'Selesaikan 1 perbaikan kamar atau layani bisnis', type:'action', target:1, prog:0, rewardMoney:160000, rewardRep:12, claimed:false },
    { id:`m_${day}_2`, title:'Tanggapi 1 event kota atau tolong warga', type:'event', target:1, prog:0, rewardMoney:150000, rewardRep:15, claimed:false },
    { id:`m_${day}_3`, title:'Tutup hari & tagih sewa + omzet bisnis', type:'dayend', target:1, prog:0, rewardMoney:220000, rewardRep:18, claimed:false }
  ];
}
function createInitialState() {
  const rooms = makeInitialRooms(), firstRes = makeResidentInstance(RESIDENT_POOL[0], 'k1');
  rooms[0].residentId = firstRes.id;
  return {
    playerId:'jk_' + Math.random().toString(36).slice(2, 10), createdAt:Date.now(), lastSavedAt:Date.now(),
    juraganName:'Juragan', kosName:'Kos Melati Asri', city:'Yogyakarta', playerAvatar:{ skin:'#E2AE82', hair:'#231F1E', shirt:'#C8562E', hijab:null, glasses:false, cap:null }, onboarded:false, tier:1, unlockedFloors:1, day:1, hour:7.5, weather:'Cerah',
    money:3000000, reputation:15, styleScores:{ tegas:0, santai:2, kekeluargaan:1 },
    rooms, facilities:[], decorOwned:[], custom:{ wall:'ivory', roof:'terracotta', balcony:'glass', rooftop:'toren' }, friends:[], plots:INITIAL_PLOTS.map(p => ({ ...p })),
    residents:[firstRes],
    applicants:[{ ...RESIDENT_POOL[1], appliedDay:1 }, { ...RESIDENT_POOL[2], appliedDay:1 }, { ...RESIDENT_POOL[3], appliedDay:1 }],
    loan:0, stockPrice:250000, stockShares:0, promoTime:0, promoCooldown:0,
    eventTriggeredToday:false, daySummaryShown:false, lastTeaser:TEASERS[0], tutorialStep:1,
    dailyMissions:generateDailyMissions(1),
    memories:['Hari pertama membuka Kos Melati Asri di kawasan ramai dekat Kampus Nusantara & Masjid Al-Ikhlas.'],
    ledger:[], mgHighScores:{},
    stats:{ totalDays:1, maxMoney:3000000, totalFixed:0, totalEvents:0, totalRentCollected:0, totalServed:0, emergencyCount:0 },
    settings:{ muted:false, musicVol:0.2, sfxVol:0.5, textSize:'normal', cbMode:false, reduceMotion:false, powerSave:false },
    activeFloor:0
  };
}

let G = createInitialState(), speed = 1, dirtySave = false, modalOpen = false, offlineReport = null, helpSpawnTimer = 22;
const keys = {}, domCache = {};

function setText(id, val) { if (domCache[id] === val) return; domCache[id] = val; const el = document.getElementById(id); if (el) el.textContent = val; }
function fmtRp(n) { return (n < 0 ? '-Rp ' : 'Rp ') + Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
function getCityAttraction() {
  let d = 10 + G.unlockedFloors * 6;
  G.facilities.forEach(fid => { d += FACILITIES.find(f => f.id === fid)?.dtk || 0; });
  G.decorOwned.forEach(did => { d += DECOR_ITEMS.find(x => x.id === did)?.dtk || 0; });
  G.plots.forEach(p => { if (p.owned && p.bizType) d += (BUSINESS_TYPES[p.bizType].dtk || 15) * p.level; });
  return d;
}
function getNetWorth() {
  let nw = G.money - G.loan + G.stockShares * G.stockPrice + G.rooms.filter(r => r.built).length * 1400000;
  G.plots.forEach(p => { if (p.owned && p.bizType) nw += BUSINESS_TYPES[p.bizType].buyCost * p.level; });
  return Math.max(0, Math.round(nw));
}
function getJuraganStyle() { const s = G.styleScores; return s.tegas >= s.santai && s.tegas >= s.kekeluargaan ? 'Tegas' : s.kekeluargaan >= s.santai && s.kekeluargaan >= s.tegas ? 'Kekeluargaan' : 'Santai'; }
function getNeighbors(r) { return G.rooms.filter(x => x.floor === r.floor && Math.abs(x.slot - r.slot) === 1 && x.residentId); }
function evaluateVibe(a, b) {
  let sc = 0;
  for (const tA of a.traits) for (const tB of b.traits) {
    if (VIBE_GOOD_PAIRS.some(p => (p[0] === tA && p[1] === tB) || (p[0] === tB && p[1] === tA))) sc++;
    if (VIBE_BAD_PAIRS.some(p => (p[0] === tA && p[1] === tB) || (p[0] === tB && p[1] === tA))) sc--;
  }
  return sc > 0 ? { status:'Harmonis', score:sc, tag:'good' } : sc < 0 ? { status:'Konflik', score:sc, tag:'bad' } : { status:'Netral', score:0, tag:'blue' };
}
function getRoomVibeSummary(room, cand = null) {
  const subj = cand || G.residents.find(r => r.id === room.residentId);
  if (!subj) return { status:'Kosong', delta:0, details:[] };
  const nbs = getNeighbors(room); if (!nbs.length) return { status:'Belum ada tetangga', delta:0, details:[] };
  let tot = 0; const details = [];
  for (const nr of nbs) { const nb = G.residents.find(r => r.id === nr.residentId); if (!nb) continue; const ev = evaluateVibe(subj, nb); tot += ev.score; details.push({ name:nb.name, roomNum:nr.num, ...ev }); }
  return { status:tot > 0 ? 'Harmonis' : tot < 0 ? 'Konflik' : 'Netral', delta:tot, details };
}
function getFloorUnlockCost(fl) { return Math.round(2400000 * Math.pow(1.38, Math.max(0, fl - 2)) / 50000) * 50000; }
function getTierDef(lvl) {
  const found = TIERS.find(t => t.level === lvl);
  if (found) return found;
  return { level:lvl, name:`Kerajaan Kos Lv.${lvl}`, reqRes:lvl * 3, reqRep:lvl * 180, floors:lvl, unlockText:`Ekspansi tanpa batas + bonus daya tarik!` };
}
function getPhaseName(h) { return h < 11 ? 'Pagi' : h < 15 ? 'Siang' : h < 19 ? 'Sore' : 'Malam'; }
function formatClock(h) { return `${String(Math.floor(h) % 24).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`; }
function advanceMission(type, amt = 1) {
  let done = false;
  for (const m of G.dailyMissions) if (m.type === type && !m.claimed && m.prog < m.target) { m.prog = Math.min(m.target, m.prog + amt); if (m.prog >= m.target) done = true; }
  if (done) showToast('Misi harian selesai! Klaim hadiah di Misi & tier.', 'good');
  dirtySave = true; updateHUD();
}
function checkTierUpgrade() { const n = getTierDef(G.tier + 1); return G.residents.length >= n.reqRes && G.reputation >= n.reqRep; }
function performTierUpgrade() {
  const n = getTierDef(G.tier + 1);
  if (G.residents.length < n.reqRes || G.reputation < n.reqRep) { AudioSys.sfx('err'); showToast(`Butuh ${n.reqRes} penghuni & ${n.reqRep} Rep.`, 'warn'); return; }
  G.tier = n.level; G.reputation += 35; G.memories.unshift(`Hari ${G.day}: Naik ke Tingkat ${n.level} (${n.name})!`);
  AudioSys.sfx('levelup'); spawnFloatingText(0, -160, `NAIK TINGKAT: ${n.name}!`, '#A6650A');
  showToast(`Selamat! Naik ke Tingkat ${n.level}: ${n.name}!`, 'good'); saveGame(true); updateHUD();
}
function unlockFloor(fl) {
  const cost = getFloorUnlockCost(fl);
  if (G.money < cost) { AudioSys.sfx('err'); showToast(`Uang belum cukup (${fmtRp(cost)}).`, 'bad'); return; }
  G.money -= cost; G.unlockedFloors = Math.max(G.unlockedFloors, fl);
  // Dynamically create rooms for ANY floor (No-Limit!)
  if (!G.rooms.some(r => r.floor === fl)) {
    for (let i = 0; i < 3; i++) {
      const num = (fl - 1) * 3 + i + 1;
      G.rooms.push({ id:`k${num}`, num, floor:fl, slot:i, built:true, type:fl >= 3 ? 'ac' : 'standar', residentId:null, condition:100, issue:null });
    }
  } else {
    G.rooms.filter(r => r.floor === fl).forEach(r => { r.built = true; r.condition = 100; });
  }
  G.reputation += 35; G.memories.unshift(`Hari ${G.day}: Membangun Lantai ${fl} (3 kamar baru)!`);
  AudioSys.sfx('levelup'); spawnSparkles(0, -fl * 45, '#F4C14E', 14);
  showToast(`Lantai ${fl} resmi dibangun! (Mode No-Limit)`, 'good'); saveGame(true); updateHUD();
}
function refreshApplicants() {
  const used = new Set([...G.residents.map(r => r.id), ...G.applicants.map(a => a.id)]);
  const avail = RESIDENT_POOL.filter(r => !used.has(r.id));
  while (G.applicants.length < 3 && avail.length > 0) G.applicants.push({ ...avail.splice(Math.floor(Math.random() * avail.length), 1)[0], appliedDay:G.day });
  // Endless procedural applicants when named pool is full!
  while (G.applicants.length < 3) G.applicants.push(generateProceduralApplicant(G.day));
}
function checkEmergencyMode() { if (G.money < 0 && !modalOpen) { G.stats.emergencyCount++; openEmergencyModal(); } }

function buildSaveBundle(s) {
  const main = { juraganName:s.juraganName, kosName:s.kosName, city:s.city, playerAvatar:s.playerAvatar, onboarded:s.onboarded, tier:s.tier, unlockedFloors:s.unlockedFloors, day:s.day, hour:s.hour, weather:s.weather, money:s.money, reputation:s.reputation, styleScores:s.styleScores, rooms:s.rooms, facilities:s.facilities, decorOwned:s.decorOwned, custom:s.custom, friends:s.friends || [], plots:s.plots, loan:s.loan, stockPrice:s.stockPrice, stockShares:s.stockShares, promoTime:s.promoTime, promoCooldown:s.promoCooldown, eventTriggeredToday:s.eventTriggeredToday, daySummaryShown:s.daySummaryShown, lastTeaser:s.lastTeaser, activeFloor:s.activeFloor, ledger:s.ledger.slice(-20), mgHighScores:s.mgHighScores };
  const residents = { residents:s.residents, applicants:s.applicants }, collection = { memories:s.memories }, progress = { tutorialStep:s.tutorialStep, dailyMissions:s.dailyMissions }, settings = s.settings, stats = s.stats;
  const meta = { schemaVersion:SCHEMA_VERSION, playerId:s.playerId, createdAt:s.createdAt, lastSavedAt:Date.now(), checksum:calcChecksum(JSON.stringify({ main, residents, collection, progress, settings, stats })) };
  return { meta, main, residents, collection, progress, settings, stats };
}
function saveGame(isMajor = false) {
  const dot = document.getElementById('hud-save'), txt = document.getElementById('hud-save-txt');
  try {
    if (dot) { dot.className = 'save-dot saving'; txt.textContent = 'Menyimpan...'; }
    const b = buildSaveBundle(G); G.lastSavedAt = b.meta.lastSavedAt;
    if (isMajor && localStorage.getItem(LS_KEYS.main)) {
      const p2 = localStorage.getItem(LS_KEYS.b2), p1 = localStorage.getItem(LS_KEYS.b1);
      if (p2) localStorage.setItem(LS_KEYS.b3, p2); if (p1) localStorage.setItem(LS_KEYS.b2, p1);
      localStorage.setItem(LS_KEYS.b1, JSON.stringify({ savedAt:Date.now(), day:G.day, kosName:G.kosName, tier:G.tier, bundle:b }));
    }
    localStorage.setItem(LS_KEYS.main, JSON.stringify(b.main));
    localStorage.setItem(LS_KEYS.residents, JSON.stringify(b.residents));
    localStorage.setItem(LS_KEYS.collection, JSON.stringify(b.collection));
    localStorage.setItem(LS_KEYS.progress, JSON.stringify(b.progress));
    localStorage.setItem(LS_KEYS.settings, JSON.stringify(b.settings));
    localStorage.setItem(LS_KEYS.stats, JSON.stringify(b.stats));
    localStorage.setItem(LS_KEYS.meta, JSON.stringify(b.meta));
    dirtySave = false;
    setTimeout(() => { if (dot) { dot.className = 'save-dot'; txt.textContent = 'Tersimpan'; } }, 200);
    return true;
  } catch (_) { if (dot) { dot.className = 'save-dot err'; txt.textContent = 'Gagal'; } return false; }
}
function hydrateFromBundle(b) {
  const base = createInitialState();
  if ((b.meta?.schemaVersion || 1) < 3) {
    base.kosName = b.main?.kosName || base.kosName; base.money = b.main?.money ?? base.money;
    base.reputation = b.main?.reputation ?? base.reputation; base.day = b.main?.day ?? 1;
    base.tier = Math.min(4, b.main?.tier ?? 1); base.unlockedFloors = Math.min(3, Math.max(1, base.tier));
    base.facilities = b.main?.facilities || []; base.decorOwned = b.main?.decorOwned || [];
    base.settings = { ...base.settings, ...(b.settings || {}) }; return base;
  }
  Object.assign(base, {
    playerId:b.meta?.playerId || base.playerId, createdAt:b.meta?.createdAt || base.createdAt, lastSavedAt:b.meta?.lastSavedAt || Date.now(),
    ...b.main, plots:(b.main?.plots && b.main.plots.length === 6) ? b.main.plots : base.plots,
    residents:b.residents?.residents || base.residents, applicants:b.residents?.applicants || base.applicants,
    memories:b.collection?.memories || base.memories, tutorialStep:b.progress?.tutorialStep ?? 0,
    dailyMissions:b.progress?.dailyMissions || base.dailyMissions, custom:{ ...base.custom, ...(b.main?.custom || {}) }, friends:b.main?.friends || [], settings:{ ...base.settings, ...(b.settings || {}) },
    stats:{ ...base.stats, ...(b.stats || {}) }, mgHighScores:b.main?.mgHighScores || {}
  });
  return base;
}
function loadGame() {
  try {
    const meta = JSON.parse(localStorage.getItem(LS_KEYS.meta) || 'null'); if (!meta) return;
    const main = JSON.parse(localStorage.getItem(LS_KEYS.main) || 'null');
    const residents = JSON.parse(localStorage.getItem(LS_KEYS.residents) || 'null');
    const collection = JSON.parse(localStorage.getItem(LS_KEYS.collection) || 'null');
    const progress = JSON.parse(localStorage.getItem(LS_KEYS.progress) || 'null');
    const settings = JSON.parse(localStorage.getItem(LS_KEYS.settings) || 'null');
    const stats = JSON.parse(localStorage.getItem(LS_KEYS.stats) || 'null');
    if (!main || !residents) return;
    G = hydrateFromBundle({ meta, main, residents, collection, progress, settings, stats });
    const ms = Date.now() - (meta.lastSavedAt || Date.now());
    if (ms > 300000) {
      const h = Math.min(MAX_OFFLINE_HOURS, Math.max(0, ms / 3600000));
      const bm = Math.round((G.residents.length * 45000 + G.plots.filter(p => p.owned).length * 65000) * h);
      const br = Math.max(2, Math.round(h * 2));
      if (bm > 0) { G.money += bm; G.reputation += br; offlineReport = { hours:h.toFixed(1), bonusMoney:bm, bonusRep:br }; }
    }
  } catch (_) {}
}

function stepSimulation(dt) {
  if (speed === 0 || modalOpen) return;
  const effDt = dt * speed, prevH = G.hour;
  G.hour += 0.2 * effDt;
  if (G.promoTime > 0) G.promoTime = Math.max(0, G.promoTime - dt);
  if (G.promoCooldown > 0) G.promoCooldown = Math.max(0, G.promoCooldown - dt);

  for (const n of cityNPCs) {
    if (n.vertical) { n.gy += n.dir * n.sp * Math.min(2, speed) * dt; if (n.gy > 9.5) n.dir = -1; if (n.gy < -9.0) n.dir = 1; }
    else { n.gx += n.dir * n.sp * Math.min(2, speed) * dt; if (n.gx > 10.5) n.dir = -1; if (n.gx < -10.5) n.dir = 1; }
    n.phase += dt * 7 * Math.min(2, speed);
  }
  // Move walking residents outside in courtyard & front sidewalk
  for (const res of G.residents) {
    if (typeof res.wx !== 'number') continue;
    const dx = res.tx - res.wx, dy = res.ty - res.wy, dist = Math.hypot(dx, dy);
    if (dist < 0.12) {
      res.tx = -2.3 + Math.random() * 4.6;
      res.ty = 0.95 + Math.random() * 1.45;
    } else {
      const sp = 0.55 * Math.min(2, speed);
      res.wx += (dx / dist) * sp * dt; res.wy += (dy / dist) * sp * dt;
      res.wPhase = (res.wPhase || 0) + dt * 6.5 * Math.min(2, speed);
    }
  }
  for (const v of roadVehicles) {
    if (v.vertical) { v.gy += v.dir * v.sp * Math.min(2, speed) * dt; if (v.gy > 11) v.gy = -10.5; }
    else { v.gx += v.dir * v.sp * Math.min(2, speed) * dt; if (v.gx > 11.2) v.gx = -11.5; if (v.gx < -11.5) v.gx = 11.2; }
  }

  helpSpawnTimer -= dt * Math.min(2, speed);
  if (helpSpawnTimer <= 0) {
    helpSpawnTimer = 20;
    const freeNpc = cityNPCs.find(n => !n.helpMg);
    if (freeNpc) { const wMgs = ['mg12', 'mg17', 'mg28', 'mg29', 'mg30']; freeNpc.helpMg = wMgs[Math.floor(Math.random() * wMgs.length)]; }
  }
  const qRate = G.promoTime > 0 ? 2.2 : 1;
  for (const p of G.plots) if (p.owned && !p.queueReady) { p.queueTimer -= dt * qRate * Math.min(2, speed); if (p.queueTimer <= 0) { p.queueReady = true; p.queueTimer = 14 + Math.random() * 8; } }

  if (prevH < 12.2 && G.hour >= 12.2) maybeSpawnRoomIssue();
  if (!G.eventTriggeredToday && prevH < 15.5 && G.hour >= 15.5) { G.eventTriggeredToday = true; triggerWeightedEvent(); return; }
  if (!G.daySummaryShown && G.hour >= 23.0) { G.hour = 23.0; G.daySummaryShown = true; openNightRecapModal(); return; }

  const facM = G.facilities.reduce((a, f) => a + (FACILITIES.find(x => x.id === f)?.bonusMood || 0), 0);
  const decM = G.decorOwned.reduce((a, d) => a + (DECOR_ITEMS.find(x => x.id === d)?.mood || 0), 0);
  const bizM = G.plots.reduce((a, p) => a + (p.owned && p.bizType ? BUSINESS_TYPES[p.bizType].mood : 0), 0);
  for (const res of G.residents) {
    const r = G.rooms.find(x => x.id === res.roomId); if (!r) continue;
    const wMod = G.weather === 'Cerah' ? 3 : G.weather === 'Mendung' ? 5 : (G.facilities.includes('jemuran') ? 0 : -4);
    const t = Math.max(15, Math.min(100, ROOM_TYPES[r.type].comfort + facM + decM + bizM + wMod + getRoomVibeSummary(r).delta * 9 - (r.issue ? 18 : 0)));
    res.mood += (t - res.mood) * dt * 0.12;
  }
}

function maybeSpawnRoomIssue() {
  const occ = G.rooms.filter(r => r.built && r.residentId && !r.issue);
  const rainChance = G.weather === 'Hujan' ? (G.facilities.includes('jemuran') ? 0.38 : 0.68) : 0.34;
  if (!occ.length || Math.random() > rainChance) return;
  const r = occ[Math.floor(Math.random() * occ.length)], iss = ISSUES[Math.floor(Math.random() * ISSUES.length)];
  r.issue = iss.id; r.condition = Math.max(40, r.condition - 14);
  showToast(`Kamar ${r.num}: ${iss.name}! Ketuk untuk perbaiki.`, 'warn'); AudioSys.sfx('event');
}
function triggerWeightedEvent() {
  const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
  AudioSys.sfx('event'); openEventModal(ev);
}
function advanceToNextPhase() {
  AudioSys.sfx('click'); if (modalOpen) return;
  if (G.hour < 11) G.hour = 11.5;
  else if (G.hour < 15.5) { G.hour = 15.5; if (!G.eventTriggeredToday) { G.eventTriggeredToday = true; triggerWeightedEvent(); } }
  else if (G.hour < 23) { G.hour = 23.0; if (!G.daySummaryShown) { G.daySummaryShown = true; openNightRecapModal(); } }
  updateHUD();
}
function startNewDay() {
  G.day++; G.stats.totalDays = Math.max(G.stats.totalDays, G.day);
  G.hour = 7.0; G.eventTriggeredToday = false; G.daySummaryShown = false;
  G.weather = ['Cerah', 'Cerah', 'Mendung', 'Hujan'][Math.floor(Math.random() * 4)];
  G.lastTeaser = TEASERS[Math.floor(Math.random() * TEASERS.length)];
  G.dailyMissions = generateDailyMissions(G.day);
  G.stockPrice = Math.max(120000, Math.min(620000, G.stockPrice + Math.round((Math.random() - 0.46) * 65000)));
  G.rooms.forEach(r => { if (r.built && r.residentId) r.condition = Math.max(35, r.condition - 4); });
  G.residents.forEach(r => r.daysStayed++);
  refreshApplicants(); saveGame(true); updateHUD(); checkEmergencyMode();
}

function showToast(msg, kind = '') {
  const w = document.getElementById('toast-wrap'), el = document.createElement('div');
  el.className = 'toast ' + kind; el.textContent = msg; w.appendChild(el);
  setTimeout(() => { el.remove(); }, 2800);
}
function openModal(title, bodyHTML, footHTML = '', canClose = true) {
  clearMiniGame(); modalOpen = true;
  document.getElementById('modal-title').innerHTML = title;
  document.getElementById('modal-body').innerHTML = bodyHTML;
  const f = document.getElementById('modal-foot'); f.innerHTML = footHTML; f.classList.toggle('hidden', !footHTML.trim());
  document.getElementById('modal-close').style.display = canClose ? 'inline-flex' : 'none';
  document.getElementById('modal-bg').classList.add('open');
}
function closeModal() { clearMiniGame(); modalOpen = false; document.getElementById('modal-bg').classList.remove('open'); updateHUD(); }

function updateHUD() {
  const tierObj = getTierDef(G.tier);
  setText('hud-tier', `Tk.${G.tier} ${tierObj.name}`);
  setText('hud-money', fmtRp(G.money)); setText('hud-rep', `Rep ${G.reputation}`);
  setText('hud-dtk', `DTK ${getCityAttraction()}`); setText('hud-style', getJuraganStyle());
  setText('hud-time', `Hari ${G.day} · ${getPhaseName(G.hour)} ${formatClock(G.hour)}`);
  setText('hud-weather', G.weather);

  ['all', '1', '2', '3'].forEach(k => {
    const el = document.getElementById('btn-fl-' + k), v = k === 'all' ? 0 : Number(k);
    el.classList.toggle('active', G.activeFloor === v);
    if (v >= 2) el.classList.toggle('locked', G.unlockedFloors < v);
  });

  const proBtn = document.getElementById('rail-promo');
  if (G.promoTime > 0) { proBtn.classList.add('active-promo'); setText('lbl-promo', `Promo 2x (${Math.ceil(G.promoTime)}d)`); }
  else if (G.promoCooldown > 0) { proBtn.classList.remove('active-promo'); setText('lbl-promo', `Tunggu ${Math.ceil(G.promoCooldown)}d`); }
  else { proBtn.classList.remove('active-promo'); setText('lbl-promo', 'Promo 2x'); }

  const hasEmpty = G.rooms.some(r => r.built && !r.residentId);
  const appB = document.getElementById('badge-app');
  if (hasEmpty && G.applicants.length) { appB.style.display = 'flex'; setText('badge-app', String(G.applicants.length)); } else appB.style.display = 'none';

  const claimMis = G.dailyMissions.filter(m => m.prog >= m.target && !m.claimed).length + (checkTierUpgrade() ? 1 : 0);
  const misB = document.getElementById('badge-mis');
  if (claimMis > 0) { misB.style.display = 'inline-flex'; setText('badge-mis', String(claimMis)); } else misB.style.display = 'none';
  document.getElementById('badge-biz').style.display = G.plots.some(p => p.owned && p.queueReady) ? 'flex' : 'none';

  const tutBox = document.getElementById('tutorial-box');
  if (G.tutorialStep > 0 && G.tutorialStep <= 4) {
    tutBox.style.display = 'block';
    const steps = {
      1:['Panduan (1/4): Perbaiki & tolong warga', 'Ketuk Kamar 1 (!) untuk mini-game pipa, atau ketuk ? Tolong di jalan! Cubit 2 jari untuk zoom.'],
      2:['Panduan (2/4): Sambut penghuni', 'Buka menu Pelamar di bawah untuk menerima penghuni baru di Kamar 2 & 3.'],
      3:['Panduan (3/4): Buka bisnis kawasan', 'Beli kapling Dijual (Warung, Laundry, Fotokopi, dll) lalu layani antreannya!'],
      4:['Panduan (4/4): Alami event & rekap', 'Tekan Lanjut >> di atas untuk mengalami event kota interaktif dan tagih sewa malam.']
    };
    setText('tut-step-title', steps[G.tutorialStep][0]); setText('tut-step-body', steps[G.tutorialStep][1]);
  } else tutBox.style.display = 'none';
}

/* DIEGETIC EVENT MODAL — LAUNCHES THE EVENT'S OWN ILLUSTRATED MINI-GAME! */
function openEventModal(ev) {
  const html = `<div class="card"><span class="tag warn">${ev.cat}</span><h3 style="margin:8px 0 5px;">${ev.title}</h3><p style="margin:0;">${ev.body}</p></div>` +
    ev.choices.map((c, i) => `<button class="btn choice-btn ${c.playMg ? 'btn-primary' : ''}" data-evc="${i}">
      <span>${c.label}</span>
      <span class="choice-sub" style="${c.playMg ? 'color:rgba(255,255,255,0.88);' : ''}">${c.playMg ? 'Turun tangan langsung — hadiah uang & reputasi lebih besar!' : `Gaya ${c.style} · ${c.rep >= 0 ? '+' : ''}${c.rep} Rep · Mood ${c.mood >= 0 ? '+' : ''}${c.mood}`}</span>
    </button>`).join('');
  openModal('Kejadian di kawasan kos', html, '', false);
  document.querySelectorAll('[data-evc]').forEach(b => b.addEventListener('click', () => {
    const c = ev.choices[Number(b.getAttribute('data-evc'))];
    G.styleScores[c.style] = (G.styleScores[c.style] || 0) + 1;
    G.stats.totalEvents++;
    if (c.playMg && ev.mgId) {
      launchMiniGame(ev.mgId, () => {
        G.residents.forEach(r => r.mood = Math.min(100, r.mood + 6));
        advanceMission('event', 1); saveGame(); closeModal();
      });
      return;
    }
    G.money += (c.money || 0); G.reputation = Math.max(0, G.reputation + (c.rep || 0));
    G.residents.forEach(r => r.mood = Math.max(10, Math.min(100, r.mood + (c.mood || 0))));
    AudioSys.sfx((c.money || 0) >= 0 ? 'coin' : 'click'); showToast(c.note, (c.mood || 0) >= 0 ? 'good' : 'warn');
    advanceMission('event', 1); saveGame(); closeModal(); checkEmergencyMode();
  }));
}


function openResidentChatModal(resId) {
  const res = G.residents.find(x => x.id === resId); if (!res) return;
  res.friendship = res.friendship || 1;
  const line = pickUniqueDialogue(res);
  const rm = G.rooms.find(r => r.id === res.roomId);
  const html = `
    <div class="card">
      <div class="card-row">
        ${renderAvatarSVG(res, 58)}
        <div class="card-col">
          <strong>${res.name}</strong> <span style="color:var(--ink-soft);font-size:0.84em;">· Kamar ${rm ? rm.num : '-'}</span>
          <div style="font-size:0.81em;color:var(--ink-soft);">${res.archetype} · Kedekatan Lv.${res.friendship}</div>
          <div class="tag-row"><span class="tag ${res.mood >= 70 ? 'good' : 'warn'}">Mood ${Math.round(res.mood)}%</span>${res.traits.map(t => `<span class="tag">${t}</span>`).join('')}</div>
        </div>
      </div>
      <blockquote style="margin:12px 0 0;padding:10px 12px;border-left:3px solid var(--accent);background:var(--bg-paper);border-radius:0 9px 9px 0;font-size:0.93em;">"${line}"</blockquote>
    </div>
    <button class="btn choice-btn" id="ch-talk"><span>Ngobrol santai lagi</span><span class="choice-sub">Dengar cerita lain (+3 Mood, +Kedekatan)</span></button>
    <button class="btn choice-btn" id="ch-treat" ${G.money < 35000 ? 'disabled' : ''}><span>Traktir kopi &amp; camilan (-Rp 35.000)</span><span class="choice-sub">+12 Mood, +6 Reputasi, +1 Level Kedekatan!</span></button>`;
  openModal(`Obrolan dengan ${res.name}`, html, '');
  document.getElementById('ch-talk').addEventListener('click', () => {
    res.mood = Math.min(100, res.mood + 3); G.reputation += 2; AudioSys.sfx('click');
    openResidentChatModal(resId);
  });
  document.getElementById('ch-treat').addEventListener('click', () => {
    G.money -= 35000; res.mood = Math.min(100, res.mood + 12); res.friendship = (res.friendship || 1) + 1; G.reputation += 6;
    G.memories.unshift(`Hari ${G.day}: Ngobrol akrab bareng ${res.name} di teras kos (Kedekatan Lv.${res.friendship}).`);
    AudioSys.sfx('coin'); showToast(`${res.name} senang banget ditraktir!`, 'good'); saveGame(); openResidentChatModal(resId);
  });
}

function openRoomModal(roomId) {
  const r = G.rooms.find(x => x.id === roomId); if (!r) return;
  const rt = ROOM_TYPES[r.type], res = r.residentId ? G.residents.find(x => x.id === r.residentId) : null;
  const vibe = getRoomVibeSummary(r), iss = r.issue ? ISSUES.find(x => x.id === r.issue) : null;
  const order = ['kecil', 'standar', 'ac', 'kmdalam'], nextType = ROOM_TYPES[order[order.indexOf(r.type) + 1]] || null;

  let html = `<div class="cutaway-preview">${renderRoomCutawaySVG(r, res)}</div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <div><strong>Kamar ${r.num} (Lt.${r.floor}) · ${rt.name}</strong><div style="font-size:0.82em;color:var(--ink-soft);">Sewa ${fmtRp(rt.rent)}/hari · Kondisi ${Math.round(r.condition)}%</div></div>
        <span class="tag ${vibe.status === 'Harmonis' ? 'good' : vibe.status === 'Konflik' ? 'bad' : 'blue'}">Vibe: ${vibe.status}</span>
      </div>
      ${iss ? `<div style="margin-top:9px;padding:10px;border-radius:10px;background:var(--red-soft);border:1px solid var(--red);">
        <strong style="color:var(--red);">Masalah: ${iss.name}</strong>
        <div style="font-size:0.83em;margin:3px 0 8px;">${iss.desc}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm btn-green" id="act-fix-mg">Perbaiki sendiri (Mini-game gratis!)</button>
          <button class="btn btn-sm btn-danger" id="act-fix-inst" ${G.money < iss.cost ? 'disabled' : ''}>Panggil tukang (${fmtRp(iss.cost)})</button>
        </div></div>`
      : `<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm" id="act-maint" ${r.condition >= 95 || G.money < 90000 ? 'disabled' : ''}>Rawat kamar (-Rp 90.000)</button>
          <button class="btn btn-sm" id="act-decor">Hias interior</button>
        </div>`}
    </div>`;
  if (res) {
    html += `<div class="card"><div class="card-row">${renderAvatarSVG(res, 52)}<div class="card-col">
      <strong>${res.name}</strong> <span style="color:var(--ink-soft);font-size:0.85em;">(${res.archetype})</span>
      <div style="font-size:0.81em;color:var(--ink-soft);">${res.job} · ${res.daysStayed} hari</div>
      <div class="tag-row">${res.traits.map(t => `<span class="tag">${t}</span>`).join('')}<span class="tag ${res.mood >= 70 ? 'good' : 'warn'}">Mood ${Math.round(res.mood)}%</span></div>
    </div></div></div>`;
  } else html += `<div class="card" style="text-align:center;"><button class="btn btn-primary" id="act-pick-app">Pilih pelamar untuk K${r.num}</button></div>`;
  if (nextType) {
    const lck = G.tier < nextType.minTier;
    html += `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
      <div><strong>Upgrade ke ${nextType.name}</strong><div style="font-size:0.81em;color:var(--ink-soft);">Sewa ${fmtRp(nextType.rent)}</div></div>
      <button class="btn btn-sm btn-green" id="act-upg-rm" ${lck || G.money < nextType.upgradeCost ? 'disabled' : ''}>${lck ? `Tk.${nextType.minTier}` : `Upgrade (${fmtRp(nextType.upgradeCost)})`}</button></div>`;
  }
  openModal(`Interior Kamar ${r.num}`, html, '');

  const mgBtn = document.getElementById('act-fix-mg');
  if (mgBtn && iss) mgBtn.addEventListener('click', () => {
    launchMiniGame(iss.mgId, () => { r.issue = null; r.condition = 100; G.stats.totalFixed++; if (res) res.mood = Math.min(100, res.mood + 15); if (G.tutorialStep === 1) G.tutorialStep = 2; saveGame(); closeModal(); });
  });
  const instBtn = document.getElementById('act-fix-inst');
  if (instBtn && iss) instBtn.addEventListener('click', () => { G.money -= iss.cost; r.issue = null; r.condition = 100; G.reputation += iss.rep; G.stats.totalFixed++; AudioSys.sfx('fix'); if (G.tutorialStep === 1) G.tutorialStep = 2; saveGame(); closeModal(); });
  const mBtn = document.getElementById('act-maint'); if (mBtn) mBtn.addEventListener('click', () => { G.money -= 90000; r.condition = 100; G.reputation += 4; AudioSys.sfx('fix'); saveGame(); closeModal(); });
  const dBtn = document.getElementById('act-decor'); if (dBtn) dBtn.addEventListener('click', () => { closeModal(); openDecorModal(); });
  const pBtn = document.getElementById('act-pick-app'); if (pBtn) pBtn.addEventListener('click', () => { closeModal(); openApplicantsModal(r.id); });
  const uBtn = document.getElementById('act-upg-rm'); if (uBtn) uBtn.addEventListener('click', () => { G.money -= nextType.upgradeCost; r.type = nextType.id; r.condition = 100; G.reputation += 15; AudioSys.sfx('levelup'); saveGame(true); closeModal(); });
}

function openPlotModal(plotId) {
  const plot = G.plots.find(p => p.id === plotId); if (!plot) return;
  if (!plot.owned) {
    const biz = BUSINESS_TYPES[plot.defaultBiz];
    const html = `<div class="card"><span class="tag good">Kapling dijual</span><h3 style="margin:8px 0 4px;">Bangun ${biz.name}</h3>
      <p style="margin:0 0 8px;color:var(--ink-soft);font-size:0.85em;">${biz.synergy}</p>
      <div class="ledger-row"><span>Harga lahan &amp; bangun</span><b class="num">${fmtRp(biz.buyCost)}</b></div>
      <div class="ledger-row"><span>Omzet harian awal</span><b class="num" style="color:var(--green);">+${fmtRp(biz.dailyBase)}/hari</b></div>
      <div class="ledger-row"><span>Daya tarik kawasan</span><b class="num" style="color:var(--purple);">+${biz.dtk} DTK</b></div></div>`;
    openModal('Kapling bisnis', html, `<button class="btn btn-primary" id="act-buy-pl" ${G.money < biz.buyCost ? 'disabled' : ''}>Beli &amp; bangun (${fmtRp(biz.buyCost)})</button>`);
    document.getElementById('act-buy-pl').addEventListener('click', () => {
      G.money -= biz.buyCost; plot.owned = true; plot.bizType = biz.id; plot.level = 1; plot.queueReady = true; G.reputation += 22;
      G.memories.unshift(`Hari ${G.day}: Membuka ${biz.name}!`); AudioSys.sfx('levelup');
      if (G.tutorialStep === 3) G.tutorialStep = 4; saveGame(true); closeModal();
    });
    return;
  }
  const biz = BUSINESS_TYPES[plot.bizType], upgCost = Math.round(biz.upgCost * plot.level);
  const html = `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;"><strong>${biz.name} · Level ${plot.level} (No-Limit)</strong><span class="tag purple">+${biz.dtk * plot.level} DTK</span></div>
    <p style="font-size:0.83em;color:var(--ink-soft);margin:5px 0 8px;">${biz.synergy}</p>
    <div class="ledger-row"><span>Omzet harian</span><b class="num" style="color:var(--green);">+${fmtRp(biz.dailyBase * plot.level)}/hari</b></div></div>`;
  const foot = `${plot.queueReady ? `<button class="btn btn-green" id="act-sv-mg">Layani pelanggan sekarang!</button>` : ''}<button class="btn btn-primary" id="act-up-bz" ${G.money < upgCost ? 'disabled' : ''}>Upgrade Lv.${plot.level + 1} (${fmtRp(upgCost)})</button>`;
  openModal(`Kelola ${biz.name}`, html, foot);
  const sv = document.getElementById('act-sv-mg');
  if (sv) sv.addEventListener('click', () => {
    const mgId = biz.mgIds[Math.floor(Math.random() * biz.mgIds.length)];
    launchMiniGame(mgId, () => { plot.queueReady = false; plot.queueTimer = 15; G.stats.totalServed++; saveGame(); closeModal(); });
  });
  const ub = document.getElementById('act-up-bz'); if (ub) ub.addEventListener('click', () => { G.money -= upgCost; plot.level++; G.reputation += 18; AudioSys.sfx('levelup'); saveGame(true); openPlotModal(plot.id); });
}

function openKosModal() {
  let html = `<div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
    <div><strong>${G.kosName}</strong> · ${G.unlockedFloors} lantai (No-Limit) · ${G.residents.length}/${G.rooms.filter(r => r.built).length} terisi</div>
    <button class="btn btn-sm btn-primary" id="kos-ufl">+ Tambah Lt.${G.unlockedFloors + 1} (${fmtRp(getFloorUnlockCost(G.unlockedFloors + 1))})</button></div>`;
  for (let fl = 1; fl <= G.unlockedFloors; fl++) {
    html += `<h3 style="margin:10px 0 6px;font-size:0.92em;">Lantai ${fl}</h3><div class="grid-2">`;
    G.rooms.filter(r => r.floor === fl).forEach(r => {
      const res = r.residentId ? G.residents.find(x => x.id === r.residentId) : null;
      html += `<div class="card" style="margin:0;"><div style="display:flex;justify-content:space-between;"><strong>Kamar ${r.num}</strong>${r.issue ? '<span class="tag bad">Rusak</span>' : res ? `<span class="tag good">Mood ${Math.round(res.mood)}%</span>` : '<span class="tag blue">Kosong</span>'}</div>
        <div style="font-size:0.81em;color:var(--ink-soft);margin:4px 0 8px;">${ROOM_TYPES[r.type].name} · ${res ? res.name : 'Kosong'}</div>
        <button class="btn btn-sm" data-orm="${r.id}">Lihat interior</button></div>`;
    });
    html += `</div>`;
  }
  openModal('Kelola gedung kos', html, '');
  const ufl = document.getElementById('kos-ufl'); if (ufl) ufl.addEventListener('click', () => { unlockFloor(G.unlockedFloors + 1); openKosModal(); });
  document.querySelectorAll('[data-orm]').forEach(b => b.addEventListener('click', () => { closeModal(); openRoomModal(b.getAttribute('data-orm')); }));
}

function openApplicantsModal(prefId = null) {
  refreshApplicants();
  const empty = G.rooms.filter(r => r.built && !r.residentId), tgt = empty.find(r => r.id === prefId) || empty[0] || null;
  let html = !tgt ? `<div class="card" style="background:var(--amber-soft);">Semua kamar terisi! Buka lantai baru di menu Kos.</div>`
    : `<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;"><label for="sel-tr" style="font-weight:600;">Kamar tujuan</label>
      <select id="sel-tr" style="min-height:36px;padding:4px 10px;border-radius:9px;border:1px solid var(--border);font-weight:600;">${empty.map(r => `<option value="${r.id}" ${r.id === tgt.id ? 'selected' : ''}>Kamar ${r.num} (Lt.${r.floor}) · ${ROOM_TYPES[r.type].name}</option>`).join('')}</select></div>`;
  html += `<div id="app-lw"></div>`;
  openModal('Seleksi calon penghuni', html, `<button class="btn btn-sm" id="btn-ref-a">Cari pelamar baru (-Rp 50.000)</button>`);
  function renderL(rid) {
    const rm = G.rooms.find(r => r.id === rid), w = document.getElementById('app-lw');
    w.innerHTML = G.applicants.map(a => {
      const vb = rm ? getRoomVibeSummary(rm, a) : { status:'-' };
      return `<div class="card"><div class="card-row">${renderAvatarSVG(a, 52)}<div class="card-col">
        <strong>${a.name}</strong> <span style="color:var(--ink-soft);font-size:0.84em;">· ${a.archetype}</span>
        <div style="font-size:0.81em;color:var(--ink-soft);">${a.job} · Anggaran ${fmtRp(a.budget)}</div>
        <div class="tag-row">${a.traits.map(t => `<span class="tag">${t}</span>`).join('')}${rm ? `<span class="tag ${vb.status === 'Harmonis' ? 'good' : vb.status === 'Konflik' ? 'bad' : 'blue'}">Vibe: ${vb.status}</span>` : ''}</div>
      </div></div><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:8px;">
        <button class="btn btn-sm" data-rj="${a.id}">Tolak</button>
        <button class="btn btn-sm btn-green" data-ac="${a.id}" ${!rm ? 'disabled' : ''}>Terima di K${rm ? rm.num : '-'}</button></div></div>`;
    }).join('');
    w.querySelectorAll('[data-ac]').forEach(b => b.addEventListener('click', () => {
      const idx = G.applicants.findIndex(x => x.id === b.getAttribute('data-ac')); if (idx < 0 || !rm) return;
      const inst = makeResidentInstance(G.applicants.splice(idx, 1)[0], rm.id);
      G.residents.push(inst); rm.residentId = inst.id; G.reputation += 10;
      G.memories.unshift(`Hari ${G.day}: ${inst.name} masuk Kamar ${rm.num}.`); AudioSys.sfx('coin');
      if (G.tutorialStep === 2) G.tutorialStep = 3; saveGame(true); closeModal();
    }));
    w.querySelectorAll('[data-rj]').forEach(b => b.addEventListener('click', () => { G.applicants = G.applicants.filter(x => x.id !== b.getAttribute('data-rj')); renderL(rm?.id || null); }));
  }
  const sel = document.getElementById('sel-tr'); if (sel) sel.addEventListener('change', () => renderL(sel.value));
  renderL(tgt?.id || null);
  document.getElementById('btn-ref-a').addEventListener('click', () => { if (G.money < 50000) return; G.money -= 50000; G.applicants = []; refreshApplicants(); renderL(sel?.value || null); updateHUD(); });
}

function openRankModal(tab = 'rank') {
  let html = `<div class="tabs"><button class="tab-btn ${tab === 'rank' ? 'active' : ''}" data-rt="rank">Peringkat Kawasan</button><button class="tab-btn ${tab === 'mp' ? 'active' : ''}" data-rt="mp">Multiplayer (Vercel WebRTC)</button></div>`;
  if (tab === 'rank') {
    const me = { id:'player', name:`${G.kosName} (Kamu · ${G.unlockedFloors} Lt.)`, netWorth:getNetWorth(), dtk:getCityAttraction(), isPlayer:true, avatar:{ skin:'#E2AE82', hair:'#231F1E', shirt:'#C8562E' } };
    const friends = (G.friends || []).map(f => ({ id:f.kosName, name:`${f.kosName} (Teman · ${f.floors} Lt.)`, netWorth:f.netWorth, dtk:f.dtk, avatar:{ skin:'#E9BC96', hair:'#251D19', shirt:'#1E754D' } }));
    html += [...RIVALS, ...friends, me].sort((a, b) => b.netWorth - a.netWorth).map((it, i) => `
      <div class="card" style="${it.isPlayer ? 'border-color:var(--accent);background:#FFF8EE;' : ''}"><div class="card-row">
        <div class="num" style="font-size:1.15em;font-weight:800;width:28px;text-align:center;">#${i + 1}</div>
        ${renderAvatarSVG(it.avatar, 46)}
        <div class="card-col"><strong>${it.name}</strong><div class="num" style="font-size:0.82em;color:var(--ink-soft);"><b style="color:var(--green);">${fmtRp(it.netWorth)}</b> · <b style="color:var(--purple);">${it.dtk} DTK</b></div></div>
      </div></div>`).join('');
  } else {
    html += `<div class="card"><strong>Room Live WebRTC (Siap Deploy Vercel!)</strong>
      <p style="font-size:0.82em;color:var(--ink-soft);margin:4px 0 8px;">Saat di-deploy ke Vercel, pemain bisa saling terhubung langsung browser-ke-browser pakai Kode Room tanpa server tambahan, adu peringkat, dan kirim oleh-oleh!</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <button class="btn btn-sm btn-primary" id="mp-host">Buat Room Live</button>
        ${MultiplayerSys.roomCode ? `<span class="tag good">Room: ${MultiplayerSys.roomCode} (${MultiplayerSys.status})</span>` : ''}
        ${MultiplayerSys.conn?.open ? `<button class="btn btn-sm btn-green" id="mp-gift">Kirim Oleh-oleh (-Rp 150k)</button>` : ''}
      </div>
      <div style="display:flex;gap:6px;"><input id="mp-join-in" placeholder="Masukkan Kode Room (mis. JK-AB12C)" style="flex:1;min-height:36px;padding:4px 10px;border-radius:9px;border:1px solid var(--border);"><button class="btn btn-sm btn-green" id="mp-join">Gabung</button></div>
    </div>
    <div class="card"><strong>Kunjungan &amp; Adu Skor Offline (Kode JKMP)</strong>
      <div style="display:flex;gap:8px;margin:6px 0;"><button class="btn btn-sm" id="mp-copy-snap">Salin Kode Kos Saya</button></div>
      <div style="display:flex;gap:6px;"><input id="mp-snap-in" placeholder="Tempel kode JKMP:... milik teman" style="flex:1;min-height:36px;padding:4px 10px;border-radius:9px;border:1px solid var(--border);"><button class="btn btn-sm btn-primary" id="mp-add-snap">Tambahkan</button></div>
    </div>`;
  }
  openModal('Peringkat &amp; Multiplayer', html, '');
  document.querySelectorAll('[data-rt]').forEach(b => b.addEventListener('click', () => openRankModal(b.getAttribute('data-rt'))));
  if (tab === 'mp') {
    document.getElementById('mp-host').addEventListener('click', () => MultiplayerSys.hostRoom(() => openRankModal('mp')));
    document.getElementById('mp-join').addEventListener('click', () => MultiplayerSys.joinRoom(document.getElementById('mp-join-in').value, () => openRankModal('mp')));
    const gf = document.getElementById('mp-gift'); if (gf) gf.addEventListener('click', () => MultiplayerSys.sendGiftToFriend());
    document.getElementById('mp-copy-snap').addEventListener('click', () => {
      const code = MultiplayerSys.encodeShareCode();
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(code).then(() => showToast('Kode kos disalin!', 'good'));
    });
    document.getElementById('mp-add-snap').addEventListener('click', () => {
      try {
        const snap = MultiplayerSys.decodeShareCode(document.getElementById('mp-snap-in').value);
        MultiplayerSys.upsertFriend(snap); showToast(`${snap.kosName} masuk papan peringkat!`, 'good'); openRankModal('rank');
      } catch (err) { showToast(err.message, 'bad'); }
    });
  }
}

function openBusinessModal() {
  let html = `<h3 style="margin:0 0 8px;font-size:0.93em;">6 Kapling bisnis kawasan</h3><div class="grid-2">`;
  G.plots.forEach(p => {
    const biz = BUSINESS_TYPES[p.bizType || p.defaultBiz];
    html += `<div class="card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between;">
      <div><div style="display:flex;justify-content:space-between;"><strong>${biz.name}</strong><span class="tag ${p.owned ? 'good' : 'warn'}">${p.owned ? `Lv.${p.level}` : 'Dijual'}</span></div>
      <div style="font-size:0.8em;color:var(--ink-soft);margin:4px 0 8px;">${biz.synergy}</div></div>
      <button class="btn btn-sm ${p.owned && p.queueReady ? 'btn-green' : 'btn-primary'}" data-opl="${p.id}">${!p.owned ? `Beli (${fmtRp(biz.buyCost)})` : p.queueReady ? 'Layani antrean!' : 'Kelola / upgrade'}</button></div>`;
  });
  html += `</div><h3 style="margin:12px 0 8px;font-size:0.93em;">Fasilitas bersama kos</h3><div class="grid-2">`;
  FACILITIES.forEach(f => {
    const own = G.facilities.includes(f.id), lck = G.tier < f.minTier;
    html += `<div class="card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between;">
      <div><strong>${f.name}</strong><div style="font-size:0.8em;color:var(--ink-soft);margin:4px 0 8px;">${f.desc}</div></div>
      <div style="display:flex;justify-content:space-between;align-items:center;"><span class="tag ${own ? 'good' : 'warn'}">${own ? 'Terpasang' : fmtRp(f.cost)}</span>
      ${own ? '' : `<button class="btn btn-sm btn-green" data-bf="${f.id}" ${lck || G.money < f.cost ? 'disabled' : ''}>${lck ? `Tk.${f.minTier}` : 'Pasang'}</button>`}</div></div>`;
  });
  html += `</div>`;
  openModal('Bisnis &amp; fasilitas', html, '');
  document.querySelectorAll('[data-opl]').forEach(b => b.addEventListener('click', () => {
    const p = G.plots.find(x => x.id === b.getAttribute('data-opl'));
    if (p?.owned && p.queueReady) {
      const biz = BUSINESS_TYPES[p.bizType];
      launchMiniGame(biz.mgIds[Math.floor(Math.random() * biz.mgIds.length)], () => { p.queueReady = false; p.queueTimer = 15; G.stats.totalServed++; saveGame(); closeModal(); });
    } else openPlotModal(p.id);
  }));
  document.querySelectorAll('[data-bf]').forEach(b => b.addEventListener('click', () => {
    const f = FACILITIES.find(x => x.id === b.getAttribute('data-bf')); if (!f || G.money < f.cost) return;
    G.money -= f.cost; G.facilities.push(f.id); G.reputation += f.rep; AudioSys.sfx('levelup'); saveGame(true); openBusinessModal();
  }));
}

function openDecorModal(tab = 'fasad') {
  const walls = [['ivory','Ivory Minimalis'],['concrete','Beton Industrial'],['terracotta','Terracotta Hangat'],['sage','Sage Tropis'],['nordic','Biru Skandinavia'],['cream','Krem Klasik']];
  const roofs = [['terracotta','Terracotta'],['slate','Slate Modern'],['emerald','Hijau Zamrud'],['navy','Biru Navy'],['teak','Kayu Jati'],['maroon','Marun Elegan']];
  const bals  = [['glass','Kaca Modern'],['steel','Besi Industrial'],['timber','Kayu Tropis']];
  const tops  = [['toren','Toren Biru',0],['solar','Panel Surya (Hemat Energi)',450000],['garden','Taman Rooftop (+Mood)',650000],['neon','Papan Neon Malam (+DTK)',550000]];

  let body = `<div class="tabs"><button class="tab-btn ${tab === 'fasad' ? 'active' : ''}" data-dt="fasad">Fasad &amp; Atap 2.5D</button><button class="tab-btn ${tab === 'interior' ? 'active' : ''}" data-dt="interior">Dekor Interior</button></div>`;
  if (tab === 'fasad') {
    body += `<div class="card"><strong>Cat dinding gedung kos (Gratis ubah kapan saja)</strong><div class="tag-row" style="margin-top:8px;">
      ${walls.map(([id, lbl]) => `<button class="btn btn-sm ${G.custom.wall === id ? 'btn-primary' : ''}" data-cw="${id}">${lbl}</button>`).join('')}
    </div></div>
    <div class="card"><strong>Warna aksen atap &amp; kanopi</strong><div class="tag-row" style="margin-top:8px;">
      ${roofs.map(([id, lbl]) => `<button class="btn btn-sm ${G.custom.roof === id ? 'btn-primary' : ''}" data-cr="${id}">${lbl}</button>`).join('')}
    </div></div>
    <div class="card"><strong>Gaya pagar balkon</strong><div class="tag-row" style="margin-top:8px;">
      ${bals.map(([id, lbl]) => `<button class="btn btn-sm ${G.custom.balcony === id ? 'btn-primary' : ''}" data-cb="${id}">${lbl}</button>`).join('')}
    </div></div>
    <div class="card"><strong>Dekorasi Rooftop 2.5D</strong><div class="grid-2" style="margin-top:8px;">
      ${tops.map(([id, lbl, cost]) => `<button class="btn btn-sm ${G.custom.rooftop === id ? 'btn-green' : ''}" data-ct="${id}" data-cc="${cost}">${lbl} ${G.custom.rooftop === id ? '(Aktif)' : cost > 0 ? `(${fmtRp(cost)})` : ''}</button>`).join('')}
    </div></div>`;
  } else {
    body += `<div class="grid-2">${DECOR_ITEMS.map(d => {
      const own = G.decorOwned.includes(d.id);
      return `<div class="card" style="margin:0;display:flex;flex-direction:column;justify-content:space-between;">
        <div><strong>${d.name}</strong><div style="font-size:0.8em;color:var(--ink-soft);margin:4px 0 8px;">${d.desc} (+${d.mood} Mood)</div></div>
        <div style="display:flex;justify-content:space-between;align-items:center;"><span class="tag ${own ? 'good' : 'warn'}">${own ? 'Terpasang' : fmtRp(d.cost)}</span>
        ${own ? '' : `<button class="btn btn-sm btn-primary" data-bd="${d.id}" ${G.money < d.cost ? 'disabled' : ''}>Beli</button>`}</div></div>`;
    }).join('')}</div>`;
  }
  openModal('Kustomisasi &amp; hias kos', body, '');
  document.querySelectorAll('[data-dt]').forEach(b => b.addEventListener('click', () => openDecorModal(b.getAttribute('data-dt'))));
  document.querySelectorAll('[data-cw]').forEach(b => b.addEventListener('click', () => { G.custom.wall = b.getAttribute('data-cw'); AudioSys.sfx('click'); saveGame(); openDecorModal('fasad'); }));
  document.querySelectorAll('[data-cr]').forEach(b => b.addEventListener('click', () => { G.custom.roof = b.getAttribute('data-cr'); AudioSys.sfx('click'); saveGame(); openDecorModal('fasad'); }));
  document.querySelectorAll('[data-cb]').forEach(b => b.addEventListener('click', () => { G.custom.balcony = b.getAttribute('data-cb'); AudioSys.sfx('click'); saveGame(); openDecorModal('fasad'); }));
  document.querySelectorAll('[data-ct]').forEach(b => b.addEventListener('click', () => {
    const id = b.getAttribute('data-ct'), cost = Number(b.getAttribute('data-cc'));
    if (G.custom.rooftop !== id && cost > 0 && G.money < cost) { AudioSys.sfx('err'); showToast('Uang belum cukup!', 'bad'); return; }
    if (G.custom.rooftop !== id && cost > 0) { G.money -= cost; G.reputation += 15; }
    G.custom.rooftop = id; AudioSys.sfx('levelup'); showToast('Rooftop kos diperbarui!', 'good'); saveGame(true); openDecorModal('fasad');
  }));
  document.querySelectorAll('[data-bd]').forEach(b => b.addEventListener('click', () => {
    const d = DECOR_ITEMS.find(x => x.id === b.getAttribute('data-bd')); if (!d || G.money < d.cost) return;
    G.money -= d.cost; G.decorOwned.push(d.id); G.reputation += d.rep; AudioSys.sfx('coin'); saveGame(true); openDecorModal('interior');
  }));
}

function openFinanceModal() {
  const html = `<div class="card"><strong>Pinjaman bank daerah (5%/hari)</strong>
    <div class="ledger-row"><span>Pinjaman aktif</span><b class="num">${fmtRp(G.loan)}</b></div>
    <div style="display:flex;gap:8px;margin-top:8px;"><button class="btn btn-sm btn-primary" id="f-brw" ${G.loan >= 4000000 ? 'disabled' : ''}>Pinjam Rp 1.500.000</button><button class="btn btn-sm btn-green" id="f-rep" ${G.loan <= 0 || G.money < 500000 ? 'disabled' : ''}>Cicil Rp 500.000</button></div></div>
    <div class="card"><strong>Reksadana properti</strong>
    <div class="ledger-row"><span>Harga unit Hari ${G.day}</span><b class="num">${fmtRp(G.stockPrice)}</b></div>
    <div class="ledger-row"><span>Dimiliki</span><b class="num">${G.stockShares} unit (${fmtRp(G.stockShares * G.stockPrice)})</b></div>
    <div style="display:flex;gap:8px;margin-top:8px;"><button class="btn btn-sm btn-primary" id="f-bst" ${G.money < G.stockPrice ? 'disabled' : ''}>Beli 1 unit</button><button class="btn btn-sm btn-green" id="f-sst" ${G.stockShares <= 0 ? 'disabled' : ''}>Jual 1 unit</button></div></div>`;
  openModal('Bank &amp; saham', html, '');
  document.getElementById('f-brw').addEventListener('click', () => { G.money += 1500000; G.loan += 1500000; AudioSys.sfx('coin'); saveGame(true); openFinanceModal(); });
  document.getElementById('f-rep').addEventListener('click', () => { const p = Math.min(G.loan, 500000); G.money -= p; G.loan -= p; saveGame(true); openFinanceModal(); });
  document.getElementById('f-bst').addEventListener('click', () => { G.money -= G.stockPrice; G.stockShares++; saveGame(); openFinanceModal(); });
  document.getElementById('f-sst').addEventListener('click', () => { G.money += G.stockPrice; G.stockShares--; AudioSys.sfx('coin'); saveGame(); openFinanceModal(); });
}

function openMissionsModal() {
  const next = TIERS.find(t => t.level === G.tier + 1);
  let html = `<h3 style="margin:0 0 8px;font-size:0.93em;">Misi harian (Hari ${G.day})</h3>` + G.dailyMissions.map(m => {
    const rdy = m.prog >= m.target && !m.claimed;
    return `<div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
      <div><strong>${m.title}</strong><div class="num" style="font-size:0.8em;color:var(--ink-soft);">${m.prog}/${m.target} · +${fmtRp(m.rewardMoney)} + ${m.rewardRep} Rep</div></div>
      ${m.claimed ? `<span class="tag good">Diklaim</span>` : `<button class="btn btn-sm ${rdy ? 'btn-green' : ''}" data-cm="${m.id}" ${rdy ? '' : 'disabled'}>${rdy ? 'Klaim' : 'Proses'}</button>`}</div>`;
  }).join('') + `<h3 style="margin:12px 0 8px;font-size:0.93em;">Tangga tingkat kos</h3>` + TIERS.map(t => {
    const rch = G.tier >= t.level, isN = next && next.level === t.level, canU = isN && G.residents.length >= t.reqRes && G.reputation >= t.reqRep;
    return `<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
      <div><strong>Tk.${t.level}: ${t.name}</strong><div style="font-size:0.8em;color:var(--ink-soft);">Syarat ${t.reqRes} penghuni · ${t.reqRep} Rep</div></div>
      ${rch ? `<span class="tag good">Tercapai</span>` : isN ? `<button class="btn btn-sm btn-primary" id="btn-tu" ${canU ? '' : 'disabled'}>Naik tingkat</button>` : `<span class="tag">Terkunci</span>`}</div></div>`;
  }).join('');
  openModal('Misi &amp; tingkat kos', html, '');
  document.querySelectorAll('[data-cm]').forEach(b => b.addEventListener('click', () => {
    const m = G.dailyMissions.find(x => x.id === b.getAttribute('data-cm')); if (!m || m.claimed || m.prog < m.target) return;
    m.claimed = true; G.money += m.rewardMoney; G.reputation += m.rewardRep; AudioSys.sfx('coin'); saveGame(); openMissionsModal();
  }));
  const tu = document.getElementById('btn-tu'); if (tu) tu.addEventListener('click', () => { performTierUpgrade(); openMissionsModal(); });
}

function openNightRecapModal() {
  let grossRent = 0, vibeBonus = 0, lateRes = null;
  for (const res of G.residents) {
    const r = G.rooms.find(x => x.id === res.roomId); if (!r) continue;
    const rt = ROOM_TYPES[r.type], vb = getRoomVibeSummary(r);
    if (res.mood < 52 && !lateRes) lateRes = { res, room:r, rent:rt.rent };
    else { grossRent += rt.rent; if (vb.status === 'Harmonis') vibeBonus += Math.round(rt.rent * 0.08); }
  }
  const bizInc = G.plots.reduce((a, p) => {
    if (!p.owned || !p.bizType) return a;
    let base = BUSINESS_TYPES[p.bizType].dailyBase * p.level;
    if (G.weather === 'Hujan' && (p.bizType === 'warung' || p.bizType === 'kafe')) base = Math.round(base * 1.25);
    if (G.weather === 'Cerah' && p.bizType === 'laundry') base = Math.round(base * 1.2);
    return a + base;
  }, 0);
  const opCost = G.residents.length * OP_COST_PER_OCCUPIED, interest = Math.round(G.loan * 0.05);
  let lateAct = lateRes ? 'sopan' : null;
  function render() {
    const lVal = lateRes ? (lateAct === 'tegas' ? Math.round(lateRes.rent * 1.1) : lateRes.rent) : 0;
    const net = grossRent + vibeBonus + lVal + bizInc - opCost - interest;
    const html = `<div class="card">
      <div class="ledger-row"><span>Sewa kamar (${G.residents.length} penghuni)</span><strong class="num" style="color:var(--green);">+${fmtRp(grossRent + lVal)}</strong></div>
      ${vibeBonus > 0 ? `<div class="ledger-row"><span>Bonus Vibe Matching</span><strong class="num" style="color:var(--green);">+${fmtRp(vibeBonus)}</strong></div>` : ''}
      ${bizInc > 0 ? `<div class="ledger-row"><span>Omzet bisnis kawasan</span><strong class="num" style="color:var(--green);">+${fmtRp(bizInc)}</strong></div>` : ''}
      <div class="ledger-row"><span>Operasional &amp; bunga</span><strong class="num" style="color:var(--red);">-${fmtRp(opCost + interest)}</strong></div>
      <div class="ledger-row total"><span>Laba bersih Hari ${G.day}</span><span class="num" style="color:${net >= 0 ? 'var(--green)' : 'var(--red)'};">${net >= 0 ? '+' : ''}${fmtRp(net)}</span></div>
    </div>
    ${lateRes ? `<div class="card" style="background:var(--amber-soft);"><strong>${lateRes.res.name} telat bayar</strong><div style="display:flex;gap:8px;margin-top:6px;"><button class="btn btn-sm ${lateAct === 'sopan' ? 'btn-green' : ''}" id="lt-s">Sopan (0%)</button><button class="btn btn-sm ${lateAct === 'tegas' ? 'btn-primary' : ''}" id="lt-t">Tegas (+10%)</button></div></div>` : ''}
    <div class="card" style="background:var(--blue-soft);"><strong style="color:var(--blue);">Teaser Hari ${G.day + 1}</strong><div style="font-size:0.84em;margin-top:3px;">${G.lastTeaser}</div></div>`;
    openModal(`Rekap malam · Hari ${G.day}`, html, `<button class="btn btn-primary" id="btn-ed">Tagih &amp; lanjut Hari ${G.day + 1}</button>`, false);
    if (lateRes) { document.getElementById('lt-s').addEventListener('click', () => { lateAct = 'sopan'; render(); }); document.getElementById('lt-t').addEventListener('click', () => { lateAct = 'tegas'; render(); }); }
    document.getElementById('btn-ed').addEventListener('click', () => {
      G.money += net; G.stats.maxMoney = Math.max(G.stats.maxMoney, G.money); AudioSys.sfx('coin'); advanceMission('dayend', 1);
      if (G.tutorialStep === 4) { G.tutorialStep = 0; showToast('Tutorial selesai!', 'good'); }
      closeModal(); startNewDay();
    });
  }
  render();
}

function openEmergencyModal() {
  const html = `<div class="card" style="background:var(--red-soft);"><strong style="color:var(--red);">Kas menipis (${fmtRp(G.money)}) — Mode darurat</strong></div>
    <button class="btn choice-btn" id="em-1"><span>Pinjam kerabat (+Rp 1.500.000)</span><span class="choice-sub">Tanpa bunga bank, -5 Reputasi.</span></button>
    <button class="btn choice-btn" id="em-2"><span>Bantuan RT (+Rp 850.000)</span><span class="choice-sub">Gratis, +gaya kekeluargaan.</span></button>`;
  openModal('Mode darurat', html, '', false);
  document.getElementById('em-1').addEventListener('click', () => { G.money += 1500000; G.reputation = Math.max(0, G.reputation - 5); saveGame(true); closeModal(); });
  document.getElementById('em-2').addEventListener('click', () => { G.money += 850000; G.styleScores.kekeluargaan++; saveGame(true); closeModal(); });
}

function openMenuModal(tab = 'data') {
  const html = `<div class="tabs"><button class="tab-btn ${tab === 'data' ? 'active' : ''}" data-tb="data">Simpan &amp; ekspor</button><button class="tab-btn ${tab === 'settings' ? 'active' : ''}" data-tb="settings">Pengaturan</button><button class="tab-btn ${tab === 'stats' ? 'active' : ''}" data-tb="stats">Statistik &amp; kenangan</button></div><div id="menu-tb"></div>`;
  openModal('Data &amp; pengaturan', html, '');
  document.querySelectorAll('[data-tb]').forEach(b => b.addEventListener('click', () => openMenuModal(b.getAttribute('data-tb'))));
  const box = document.getElementById('menu-tb');
  if (tab === 'data') {
    box.innerHTML = `<div class="card"><strong>Penyimpanan offline (localStorage · v${SCHEMA_VERSION})</strong>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;"><button class="btn btn-sm btn-green" id="dt-sv">Simpan</button><button class="btn btn-sm" id="dt-ex">Unduh .json</button><button class="btn btn-sm" id="dt-cp">Salin kode</button></div></div>
      <div class="card"><label for="dt-txt" style="font-weight:700;display:block;margin-bottom:5px;">Impor save</label>
        <textarea class="code-box" id="dt-txt" placeholder="Tempel kode save JSON..."></textarea>
        <div style="margin-top:6px;"><button class="btn btn-sm btn-primary" id="dt-im">Impor</button></div></div>
      <div class="card" style="border-color:var(--red);display:flex;justify-content:space-between;align-items:center;"><span style="color:var(--red);font-weight:600;font-size:0.84em;">Hapus progres</span><button class="btn btn-sm btn-danger" id="dt-rs">Reset</button></div>`;
    document.getElementById('dt-sv').addEventListener('click', () => { if (saveGame(true)) showToast('Tersimpan!', 'good'); });
    document.getElementById('dt-ex').addEventListener('click', () => { const u = URL.createObjectURL(new Blob([JSON.stringify(buildSaveBundle(G), null, 2)], { type:'application/json' })); const a = document.createElement('a'); a.href = u; a.download = `juragan-kos-h${G.day}.json`; a.click(); URL.revokeObjectURL(u); });
    document.getElementById('dt-cp').addEventListener('click', () => { const t = JSON.stringify(buildSaveBundle(G)); if (navigator.clipboard?.writeText) navigator.clipboard.writeText(t).then(() => showToast('Disalin!', 'good')); });
    document.getElementById('dt-im').addEventListener('click', () => { try { const p = JSON.parse(document.getElementById('dt-txt').value.trim()); G = hydrateFromBundle(p); applySettings(); saveGame(true); showToast('Impor berhasil!', 'good'); closeModal(); } catch (_) { showToast('Format tidak valid.', 'bad'); } });
    document.getElementById('dt-rs').addEventListener('click', () => {
      openModal('Konfirmasi reset', `<div class="card">Hapus semua progres dan mulai baru?</div>`, `<button class="btn btn-sm btn-danger" id="rc-y" style="margin-right:auto;">Hapus</button><button class="btn btn-sm" id="rc-n">Batal</button>`);
      document.getElementById('rc-n').addEventListener('click', () => openMenuModal('data'));
      document.getElementById('rc-y').addEventListener('click', () => { try { Object.values(LS_KEYS).forEach(k => localStorage.removeItem(k)); } catch (_) {} G = createInitialState(); applySettings(); saveGame(); closeModal(); });
    });
  } else if (tab === 'settings') {
    box.innerHTML = `<div class="card"><label for="st-n" style="font-weight:700;display:block;margin-bottom:4px;">Nama kos</label>
      <div style="display:flex;gap:8px;margin-bottom:10px;"><input id="st-n" value="${G.kosName}" maxlength="24" style="flex:1;min-height:36px;padding:4px 10px;border-radius:9px;border:1px solid var(--border);"><button class="btn btn-sm btn-primary" id="st-sn">Simpan</button></div>
      <label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><input type="checkbox" id="st-cb" ${G.settings.cbMode ? 'checked' : ''}> Mode ramah buta warna</label>
      <label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;"><input type="checkbox" id="st-rm" ${G.settings.reduceMotion ? 'checked' : ''}> Kurangi gerakan</label>
      <label style="display:flex;align-items:center;gap:8px;margin-bottom:10px;"><input type="checkbox" id="st-ps" ${G.settings.powerSave ? 'checked' : ''}> Mode hemat daya</label>
      <button class="btn btn-sm" id="st-tut">Ulangi panduan</button></div>`;
    document.getElementById('st-sn').addEventListener('click', () => { const v = document.getElementById('st-n').value.trim(); if (v) { G.kosName = v; saveGame(); showToast('Nama diperbarui!', 'good'); } });
    document.getElementById('st-cb').addEventListener('change', e => { G.settings.cbMode = e.target.checked; applySettings(); saveGame(); });
    document.getElementById('st-rm').addEventListener('change', e => { G.settings.reduceMotion = e.target.checked; saveGame(); });
    document.getElementById('st-ps').addEventListener('change', e => { G.settings.powerSave = e.target.checked; resizeCanvas(); saveGame(); });
    document.getElementById('st-tut').addEventListener('click', () => { G.tutorialStep = 1; saveGame(); closeModal(); });
  } else {
    box.innerHTML = `<div class="card"><strong>Statistik</strong>
      <div class="ledger-row"><span>Kekayaan bersih</span><b class="num" style="color:var(--green);">${fmtRp(getNetWorth())}</b></div>
      <div class="ledger-row"><span>Aksi mini-game dituntaskan</span><b class="num">${Object.keys(G.mgHighScores).length}/30 varian</b></div>
      <div class="ledger-row"><span>Event ditanggapi</span><b class="num">${G.stats.totalEvents}x</b></div></div>
      <div class="card"><strong>Buku kenangan</strong><ul style="margin:6px 0 0;padding-left:18px;font-size:0.83em;">${G.memories.slice(0, 12).map(m => `<li>${m}</li>`).join('')}</ul></div>`;
  }
}

function applySettings() {
  document.body.classList.remove('text-lg', 'text-xl', 'cb-mode');
  if (G.settings.textSize === 'lg') document.body.classList.add('text-lg');
  if (G.settings.textSize === 'xl') document.body.classList.add('text-xl');
  if (G.settings.cbMode) document.body.classList.add('cb-mode');
  AudioSys.muted = !!G.settings.muted;
  document.getElementById('btn-mute').innerHTML = AudioSys.muted ? ICONS.soundOff : ICONS.soundOn;
}

/* MULTI-TOUCH PINCH-TO-ZOOM + PAN + DESKTOP INPUT */
const activePointers = new Map();
let prevPinchDist = 0;
function screenToWorld(sx, sy) { return { x:(sx - W / 2 - cam.x) / cam.zoom, y:(sy - H / 2 - cam.y) / cam.zoom }; }
function clampCam() { const m = 1050 * cam.zoom; cam.x = Math.max(-m, Math.min(m, cam.x)); cam.y = Math.max(-440 * cam.zoom, Math.min(460 * cam.zoom, cam.y)); }
function findHit(wx, wy) { for (let i = hitZones.length - 1; i >= 0; i--) { const h = hitZones[i]; if (wx >= h.x && wx <= h.x + h.w && wy >= h.y && wy <= h.y + h.h) return h; } return null; }

canvas.addEventListener('pointerdown', e => {
  AudioSys.unlock(); canvas.setPointerCapture(e.pointerId);
  activePointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
  if (activePointers.size === 1) { cam.dragging = true; cam.moved = false; cam.sx = e.clientX; cam.sy = e.clientY; cam.cx = cam.x; cam.cy = cam.y; }
  else if (activePointers.size === 2) { cam.moved = true; const pts = [...activePointers.values()]; prevPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y); }
});
canvas.addEventListener('pointermove', e => {
  if (activePointers.has(e.pointerId)) activePointers.set(e.pointerId, { x:e.clientX, y:e.clientY });
  if (activePointers.size === 2) {
    const pts = [...activePointers.values()], dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    if (prevPinchDist > 8) { cam.zoom = cam.targetZoom = Math.max(0.35, Math.min(1.55, cam.zoom * (dist / prevPinchDist))); clampCam(); }
    prevPinchDist = dist; document.getElementById('hover-tip').style.display = 'none'; return;
  }
  if (cam.dragging && activePointers.size === 1) {
    const dx = e.clientX - cam.sx, dy = e.clientY - cam.sy;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) cam.moved = true;
    cam.x = cam.cx + dx; cam.y = cam.cy + dy; clampCam(); document.getElementById('hover-tip').style.display = 'none'; return;
  }
  if (modalOpen) return;
  const wp = screenToWorld(e.clientX, e.clientY); hoveredHit = findHit(wp.x, wp.y);
  const tip = document.getElementById('hover-tip');
  if (hoveredHit) { canvas.style.cursor = 'pointer'; tip.style.display = 'block'; tip.textContent = hoveredHit.tooltip; tip.style.left = Math.min(W - 250, e.clientX + 14) + 'px'; tip.style.top = Math.min(H - 60, e.clientY + 14) + 'px'; }
  else { canvas.style.cursor = 'grab'; tip.style.display = 'none'; }
});
function handlePointerEnd(e) {
  const wasSingleClick = activePointers.size === 1 && !cam.moved && !modalOpen;
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) prevPinchDist = 0;
  if (activePointers.size === 1) { const r = [...activePointers.values()][0]; cam.sx = r.x; cam.sy = r.y; cam.cx = cam.x; cam.cy = cam.y; }
  if (activePointers.size === 0) cam.dragging = false;
  if (wasSingleClick) {
    const wp = screenToWorld(e.clientX, e.clientY), hit = findHit(wp.x, wp.y); if (!hit) return;
    AudioSys.sfx('click');
    if (hit.type === 'room') openRoomModal(hit.id);
    else if (hit.type === 'floor_lock') unlockFloor(hit.id);
    else if (hit.type === 'plot') {
      const pl = G.plots.find(p => p.id === hit.id);
      if (pl?.owned && pl.queueReady) {
        const biz = BUSINESS_TYPES[pl.bizType];
        launchMiniGame(biz.mgIds[Math.floor(Math.random() * biz.mgIds.length)], () => { pl.queueReady = false; pl.queueTimer = 15; G.stats.totalServed++; saveGame(); closeModal(); });
      } else openPlotModal(hit.id);
    } else if (hit.type === 'resident_chat') { openResidentChatModal(hit.id); } else if (hit.type === 'neighbor_island') { openRankModal('mp'); } else if (hit.type === 'help') {
      const npc = hit.id, mgId = npc.helpMg;
      launchMiniGame(mgId, () => { npc.helpMg = null; advanceMission('event', 1); saveGame(); closeModal(); });
    }
  }
}
canvas.addEventListener('pointerup', handlePointerEnd);
canvas.addEventListener('pointercancel', handlePointerEnd);
canvas.addEventListener('wheel', e => { e.preventDefault(); cam.targetZoom = Math.max(0.35, Math.min(1.55, cam.targetZoom * (e.deltaY < 0 ? 1.1 : 0.91))); }, { passive:false });

window.addEventListener('keydown', e => {
  keys[e.key.toLowerCase()] = true;
  if (modalOpen) { if (e.key === 'Escape' && document.getElementById('modal-close').style.display !== 'none') closeModal(); return; }
  if (e.key === '1') openKosModal(); else if (e.key === '2') openApplicantsModal(); else if (e.key === '3') openRankModal();
  else if (e.key === '4') openBusinessModal(); else if (e.key === '5') openMenuModal('data');
  else if (e.key === ' ') { e.preventDefault(); setSpeed(speed === 0 ? 1 : 0); }
});
window.addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });
function setSpeed(s) { speed = s; document.querySelectorAll('.speed-btn[data-speed]').forEach(b => b.classList.toggle('active', Number(b.getAttribute('data-speed')) === s)); }

function bindUI() {
  document.getElementById('ico-kos').innerHTML = ICONS.kos; document.getElementById('ico-app').innerHTML = ICONS.app;
  document.getElementById('ico-rnk').innerHTML = ICONS.rnk; document.getElementById('ico-biz').innerHTML = ICONS.biz;
  document.getElementById('ico-set').innerHTML = ICONS.set; document.getElementById('ico-mis').innerHTML = ICONS.mis;
  document.getElementById('ico-dec').innerHTML = ICONS.dec; document.getElementById('ico-pro').innerHTML = ICONS.pro;
  document.getElementById('ico-fin').innerHTML = ICONS.fin;

  document.getElementById('nav-kos').addEventListener('click', () => { AudioSys.unlock(); openKosModal(); });
  document.getElementById('nav-applicants').addEventListener('click', () => { AudioSys.unlock(); openApplicantsModal(); });
  document.getElementById('nav-rank').addEventListener('click', () => { AudioSys.unlock(); openRankModal(); });
  document.getElementById('nav-business').addEventListener('click', () => { AudioSys.unlock(); openBusinessModal(); });
  document.getElementById('nav-menu').addEventListener('click', () => { AudioSys.unlock(); openMenuModal('data'); });

  document.getElementById('rail-missions').addEventListener('click', () => { AudioSys.unlock(); openMissionsModal(); });
  const avBtn = document.getElementById('hud-avatar'); if (avBtn) avBtn.addEventListener('click', () => openStartScreen(true));
  const wEl = document.getElementById('hud-weather'); if (wEl) {
    wEl.style.cursor = 'pointer';
    wEl.addEventListener('click', () => {
      const desc = G.weather === 'Hujan'
        ? 'Hujan deras: Omzet Warung & Kafe +25%, warga pakai payung, dan kamar lebih rawan bocor jika tanpa Kanopi Jemuran.'
        : G.weather === 'Cerah'
        ? 'Cerah: Omzet Laundry +20% dan mood semua penghuni +3!'
        : 'Mendung sejuk: Kenyamanan semua kamar +5%!';
      showToast(desc, 'good');
    });
  }
  document.getElementById('rail-decor').addEventListener('click', () => { AudioSys.unlock(); openDecorModal(); });
  document.getElementById('rail-finance').addEventListener('click', () => { AudioSys.unlock(); openFinanceModal(); });
  document.getElementById('rail-promo').addEventListener('click', () => {
    AudioSys.unlock(); if (G.promoTime > 0 || G.promoCooldown > 0) { showToast('Promo sedang aktif/cooldown.', 'warn'); return; }
    G.promoTime = 25; G.promoCooldown = 55; AudioSys.sfx('levelup'); showToast('Promo 2x aktif! Hadiah aksi 2x lipat!', 'good'); updateHUD();
  });

  document.getElementById('modal-close').addEventListener('click', () => { AudioSys.sfx('click'); closeModal(); });
  document.getElementById('btn-next-phase').addEventListener('click', () => { AudioSys.unlock(); advanceToNextPhase(); });
  document.getElementById('btn-tut-skip').addEventListener('click', () => { G.tutorialStep = 0; saveGame(); updateHUD(); });
  document.querySelectorAll('.speed-btn[data-speed]').forEach(b => b.addEventListener('click', () => { AudioSys.unlock(); setSpeed(Number(b.getAttribute('data-speed'))); }));
  ['all', '1', '2', '3'].forEach(k => document.getElementById('btn-fl-' + k).addEventListener('click', () => { const v = k === 'all' ? 0 : Number(k); if (v > G.unlockedFloors) { unlockFloor(v); return; } G.activeFloor = v; updateHUD(); }));
  document.getElementById('btn-zoom-in').addEventListener('click', () => { cam.targetZoom = Math.min(1.55, cam.targetZoom * 1.18); });
  document.getElementById('btn-zoom-out').addEventListener('click', () => { cam.targetZoom = Math.max(0.35, cam.targetZoom * 0.85); });
  document.getElementById('btn-zoom-reset').addEventListener('click', () => { cam.x = 0; cam.y = W < 540 ? 20 : 12; cam.targetZoom = W < 540 ? 0.46 : 0.78; });
  document.getElementById('btn-mute').addEventListener('click', () => { AudioSys.unlock(); AudioSys.muted = !AudioSys.muted; G.settings.muted = AudioSys.muted; document.getElementById('btn-mute').innerHTML = AudioSys.muted ? ICONS.soundOff : ICONS.soundOn; saveGame(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
  window.addEventListener('beforeunload', () => saveGame());
  window.addEventListener('resize', resizeCanvas);
}

let lastFrame = 0, hudTick = 0;
function loop(ts) {
  const dt = Math.min(0.1, (ts - lastFrame) / 1000 || 0.016); lastFrame = ts;
  if (!modalOpen) {
    const panSp = 280 * dt;
    if (keys['a'] || keys['arrowleft']) cam.x += panSp; if (keys['d'] || keys['arrowright']) cam.x -= panSp;
    if (keys['w'] || keys['arrowup']) cam.y += panSp;   if (keys['s'] || keys['arrowdown']) cam.y -= panSp;
    clampCam();
    cam.zoom += (cam.targetZoom - cam.zoom) * Math.min(1, dt * 10);
    stepSimulation(dt);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawScene(dt);
    hudTick += dt; if (hudTick >= 0.6) { hudTick = 0; updateHUD(); }
  }
  requestAnimationFrame(loop);
}


/* ==========================================================================
   START PAGE, FIRST-TIME SETUP & JURAGAN AVATAR CUSTOMIZER
   ========================================================================== */
function renderHudAvatar() {
  const el = document.getElementById('hud-avatar');
  if (el) el.innerHTML = renderAvatarSVG(G.playerAvatar || {}, 30);
}

function openStartScreen(forceSetup = false) {
  const el = document.getElementById('start-screen');
  const card = document.getElementById('start-card-body');
  el.classList.remove('hidden');
  modalOpen = true;

  const hasSave = !!G.onboarded && !forceSetup;
  if (hasSave) {
    card.innerHTML = `
      <div class="start-hero">
        <h1>Juragan Kos</h1>
        <p>Simulator Manajemen Kos &amp; Kota Modern 2.5D Isometrik</p>
      </div>
      <div class="avatar-stage" style="justify-content:center;">
        ${renderAvatarSVG(G.playerAvatar || {}, 68)}
        <div>
          <strong style="font-size:1.08em;">${G.juraganName || 'Juragan'} · ${G.kosName}</strong>
          <div style="font-size:0.84em;color:var(--ink-soft);">Kota ${G.city} · Hari ${G.day} · ${G.unlockedFloors} Lantai · ${fmtRp(G.money)}</div>
        </div>
      </div>
      <div class="quick-steps">
        <div class="q-step"><strong>1. Urus Penghuni</strong>Ketuk kamar atau penghuni di halaman untuk ngobrol &amp; perbaiki masalah.</div>
        <div class="q-step"><strong>2. Bangun Kawasan</strong>Beli kapling bisnis &amp; tambah lantai tanpa batas (No-Limit).</div>
        <div class="q-step"><strong>3. Pulau Tetangga</strong>Geser ke seberang jembatan untuk kunjungi kos teman (Multiplayer).</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <button class="btn btn-primary" id="st-continue" style="width:100%;">Lanjutkan ${G.kosName}</button>
        <button class="btn" id="st-edit-profile" style="width:100%;">Ubah Avatar &amp; Profil Juragan</button>
      </div>`;
    document.getElementById('st-continue').addEventListener('click', () => {
      AudioSys.unlock(); AudioSys.sfx('coin');
      el.classList.add('hidden'); modalOpen = false; renderHudAvatar(); updateHUD();
    });
    document.getElementById('st-edit-profile').addEventListener('click', () => openStartScreen(true));
    return;
  }

  // First-time setup & Avatar Customizer
  const av = { ...(G.playerAvatar || { skin:'#E2AE82', hair:'#231F1E', shirt:'#C8562E', hijab:null, glasses:false, cap:null }) };
  const skins  = ['#F1C7A2','#E2AE82','#D49A6A','#B97B4E'];
  const shirts = ['#C8562E','#1E754D','#2563EB','#60428A','#0F766E','#334155'];
  const hijabs = [null, '#8E4B64', '#1E754D', '#236192', '#B45309'];

  function drawSetup() {
    card.innerHTML = `
      <div class="start-hero">
        <h1>Selamat Datang di Juragan Kos</h1>
        <p>Siapkan profil &amp; avatar juraganmu sebelum mulai membangun kota!</p>
      </div>
      <div class="avatar-stage">
        <div id="av-prev-box">${renderAvatarSVG(av, 76)}</div>
        <div style="flex:1;min-width:180px;">
          <div style="font-size:0.78em;font-weight:700;">Warna kulit</div>
          <div class="swatch-row">${skins.map(c => `<button class="swatch ${av.skin === c ? 'active' : ''}" data-sk="${c}" style="background:${c};" aria-label="Kulit"></button>`).join('')}</div>
          <div style="font-size:0.78em;font-weight:700;margin-top:6px;">Warna baju</div>
          <div class="swatch-row">${shirts.map(c => `<button class="swatch ${av.shirt === c ? 'active' : ''}" data-sh="${c}" style="background:${c};" aria-label="Baju"></button>`).join('')}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
            <button class="btn btn-sm ${av.hijab ? 'btn-primary' : ''}" id="av-tgl-hijab">${av.hijab ? 'Hijab: Aktif' : 'Pakai Hijab'}</button>
            <button class="btn btn-sm ${av.glasses ? 'btn-primary' : ''}" id="av-tgl-glass">${av.glasses ? 'Kacamata: Ya' : 'Kacamata'}</button>
            <button class="btn btn-sm ${av.cap ? 'btn-primary' : ''}" id="av-tgl-cap">${av.cap ? 'Topi: Ya' : 'Topi'}</button>
          </div>
        </div>
      </div>
      <div class="field-row">
        <div class="field-box"><label for="in-jname">Nama Juragan</label><input id="in-jname" value="${G.juraganName || 'Juragan'}" maxlength="20"></div>
        <div class="field-box"><label for="in-kname">Nama Kos</label><input id="in-kname" value="${G.kosName || 'Kos Melati Asri'}" maxlength="24"></div>
        <div class="field-box"><label for="in-city">Kota Awal</label>
          <select id="in-city">
            ${['Yogyakarta','Bandung','Jakarta','Surabaya'].map(c => `<option value="${c}" ${G.city === c ? 'selected' : ''}>${c}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="quick-steps">
        <div class="q-step"><strong>1. Kelola Kos</strong>Ketuk kamar untuk perbaiki atau terima pelamar yang cocok Vibe-nya.</div>
        <div class="q-step"><strong>2. Cuaca &amp; Kota</strong>Hujan naikkan omzet Warung/Kafe +25%, Cerah naikkan Laundry +20%!</div>
        <div class="q-step"><strong>3. Pulau Teman</strong>Seberangi jembatan kanal untuk lihat &amp; kunjungi kos teman (Multiplayer).</div>
      </div>
      <button class="btn btn-primary" id="st-start-go" style="width:100%;min-height:46px;font-size:0.96em;">Mulai Bangun Kos Sekarang!</button>`;

    card.querySelectorAll('[data-sk]').forEach(b => b.addEventListener('click', () => { av.skin = b.getAttribute('data-sk'); drawSetup(); }));
    card.querySelectorAll('[data-sh]').forEach(b => b.addEventListener('click', () => { av.shirt = b.getAttribute('data-sh'); drawSetup(); }));
    document.getElementById('av-tgl-hijab').addEventListener('click', () => {
      const idx = hijabs.indexOf(av.hijab); av.hijab = hijabs[(idx + 1) % hijabs.length]; if (av.hijab) av.cap = null; drawSetup();
    });
    document.getElementById('av-tgl-glass').addEventListener('click', () => { av.glasses = !av.glasses; drawSetup(); });
    document.getElementById('av-tgl-cap').addEventListener('click', () => { av.cap = av.cap ? null : '#1E293B'; if (av.cap) av.hijab = null; drawSetup(); });
    document.getElementById('st-start-go').addEventListener('click', () => {
      AudioSys.unlock(); AudioSys.sfx('levelup');
      G.juraganName = document.getElementById('in-jname').value.trim() || 'Juragan';
      G.kosName = document.getElementById('in-kname').value.trim() || 'Kos Melati Asri';
      G.city = document.getElementById('in-city').value || 'Yogyakarta';
      G.playerAvatar = av; G.onboarded = true;
      saveGame(true);
      el.classList.add('hidden'); modalOpen = false; renderHudAvatar(); updateHUD();
      showToast(`Selamat datang, ${G.juraganName}! Mari bangun ${G.kosName}!`, 'good');
    });
  }
  drawSetup();
}

window.onload = () => {
  loadGame(); bindUI(); applySettings(); resizeCanvas(); renderHudAvatar(); updateHUD(); ctx.setTransform(DPR, 0, 0, DPR, 0, 0); drawScene(0.016); openStartScreen(false);
  setInterval(() => { if (dirtySave || speed > 0) saveGame(false); }, 30000);
  if (offlineReport) {
    openModal('Laporan selamat datang kembali', `<div class="card"><p style="margin:0 0 8px;">Selama kamu pergi (<b>${offlineReport.hours} jam</b>), kos dan bisnismu tetap berjalan!</p>
      <div class="ledger-row"><span>Pemasukan offline</span><strong class="num" style="color:var(--green);">+${fmtRp(offlineReport.bonusMoney)}</strong></div>
      <div class="ledger-row"><span>Bonus reputasi</span><strong class="num" style="color:var(--amber);">+${offlineReport.bonusRep} Rep</strong></div></div>`,
      `<button class="btn btn-primary" id="wb-ok">Lanjut kelola kos</button>`);
    document.getElementById('wb-ok').addEventListener('click', () => { AudioSys.unlock(); AudioSys.sfx('coin'); closeModal(); });
  }
  requestAnimationFrame(loop);
};
