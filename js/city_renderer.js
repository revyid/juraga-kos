/* ==========================================================================
   MODERN URBAN INDONESIAN CITY 2.5D ISOMETRIC RENDERER (28x24)
   Sleek glass towers, urban concrete plazas, RS + Helipad, Modern Mosque,
   Universitas Nusantara, Plaza Ruko, Fountain Park & Tropical-Modern Kos!
   ========================================================================== */
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d', { alpha: false });
let W = 1280, H = 720, DPR = 1;
const cam = { x:0, y:10, zoom:0.78, targetZoom:0.78, dragging:false, moved:false, sx:0, sy:0, cx:0, cy:0 };
let hitZones = [], badges = [], particles = [], floatTexts = [], hoveredHit = null;

const clouds = [{ x:-650, y:-340, s:1.2, v:8 }, { x:80, y:-380, s:1.0, v:6 }, { x:600, y:-310, s:1.3, v:10 }];
const stars = Array.from({ length:32 }, (_, i) => ({ x:((i * 197) % 1200) - 600, y:-220 - ((i * 89) % 260), r:1 + (i % 2) * 0.8 }));
const cityNPCs = [
  { gx:-7.5, gy:2.75, dir:1,  sp:0.85, shirt:'#2563EB', skin:'#E2AE82', hair:'#231F1E', phase:0, helpMg:'mg12' },
  { gx:1.5,  gy:2.75, dir:-1, sp:0.72, shirt:'#C8562E', skin:'#D49A6A', hair:'#2B221E', phase:2, helpMg:null },
  { gx:-3.0, gy:4.55, dir:1,  sp:0.95, shirt:'#1E754D', skin:'#E9BC96', hair:'#1E1A18', phase:4, helpMg:'mg28' },
  { gx:8.0,  gy:2.75, dir:-1, sp:0.8,  shirt:'#60428A', skin:'#CE9265', hair:'#251D19', phase:1, helpMg:null },
  { gx:4.3,  gy:-4.0, dir:1,  sp:0.75, shirt:'#D48A1A', skin:'#E2AE82', hair:'#1E1A18', phase:3, helpMg:null, vertical:true }
];
const roadVehicles = [
  { gx:-10.0, gy:3.38, dir:1,  sp:2.6, color:'#1E754D', kind:'ojol' },
  { gx:9.0,   gy:3.96, dir:-1, sp:2.2, color:'#2563EB', kind:'car' },
  { gx:1.0,   gy:3.38, dir:1,  sp:2.8, color:'#DC2626', kind:'scooter' },
  { gx:5.0,   gy:-8.0, dir:1,  sp:2.3, color:'#F59E0B', kind:'car', vertical:true }
];

function resizeCanvas() {
  const capDpr = window.innerWidth < 768 ? 1.35 : 1.75;
  DPR = Math.min(window.devicePixelRatio || 1, G.settings.powerSave ? 1 : capDpr);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.floor(W * DPR); canvas.height = Math.floor(H * DPR);
  if (!cam._inited) {
    cam.zoom = cam.targetZoom = W < 540 ? 0.46 : W < 960 ? 0.65 : 0.78;
    cam.x = 0; cam.y = W < 540 ? 20 : 12; cam._inited = true;
  }
}

const TW = 60, TH = 30, TZ = 28;
function iso(gx, gy, gz = 0) { return { x:(gx - gy) * (TW / 2), y:(gx + gy) * (TH / 2) - gz * TZ }; }
function spawnFloatingText(wx, wy, text, color = '#1E754D') { floatTexts.push({ x:wx, y:wy, text, color, life:1.5 }); }
function spawnSparkles(wx, wy, color = '#F4C14E', count = 10) {
  if (G.settings.reduceMotion) return;
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count, sp = 28 + Math.random() * 48;
    particles.push({ x:wx, y:wy, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp - 22, color, life:0.72, r:3 });
  }
}
function drawIsoBox(gx, gy, gz, sx, sy, sz, topCol, leftCol, rightCol, strokeCol = 'rgba(25,30,40,0.18)') {
  const p0 = iso(gx, gy, gz), p1 = iso(gx + sx, gy, gz), p2 = iso(gx + sx, gy + sy, gz), p3 = iso(gx, gy + sy, gz);
  const t0 = iso(gx, gy, gz + sz), t1 = iso(gx + sx, gy, gz + sz), t2 = iso(gx + sx, gy + sy, gz + sz), t3 = iso(gx, gy + sy, gz + sz);
  ctx.beginPath(); ctx.moveTo(p3.x, p3.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(t2.x, t2.y); ctx.lineTo(t3.x, t3.y); ctx.closePath();
  ctx.fillStyle = leftCol; ctx.fill(); if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.lineTo(t2.x, t2.y); ctx.lineTo(t1.x, t1.y); ctx.closePath();
  ctx.fillStyle = rightCol; ctx.fill(); if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 1; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(t0.x, t0.y); ctx.lineTo(t1.x, t1.y); ctx.lineTo(t2.x, t2.y); ctx.lineTo(t3.x, t3.y); ctx.closePath();
  ctx.fillStyle = topCol; ctx.fill(); if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 1; ctx.stroke(); }
}
function drawIsoQuad(a, b, c, d, fillCol, strokeCol = null) {
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.closePath();
  ctx.fillStyle = fillCol; ctx.fill(); if (strokeCol) { ctx.strokeStyle = strokeCol; ctx.lineWidth = 1; ctx.stroke(); }
}

/* Helper: Draw modern glass window grid on front-left (+Y) or front-right (+X) facade */
function drawFacadeWindows(gx, gy, gz, w, h, cols, rows, isRight, isNight, glassCol = '#60A5FA') {
  const padX = 0.22, padZ = 0.25;
  const cw = (w - padX * 2) / cols, ch = (h - padZ * 2) / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = isNight && ((r + c) % 3 !== 0);
      const col = lit ? '#FDE68A' : isNight ? '#1E293B' : glassCol;
      if (!isRight) {
        const x0 = gx + padX + c * cw + 0.08, x1 = gx + padX + (c + 1) * cw - 0.08;
        const z0 = gz + padZ + r * ch + 0.08, z1 = gz + padZ + (r + 1) * ch - 0.08;
        drawIsoQuad(iso(x0, gy + 0.01, z0), iso(x1, gy + 0.01, z0), iso(x1, gy + 0.01, z1), iso(x0, gy + 0.01, z1), col);
      } else {
        const y0 = gy + padX + c * cw + 0.08, y1 = gy + padX + (c + 1) * cw - 0.08;
        const z0 = gz + padZ + r * ch + 0.08, z1 = gz + padZ + (r + 1) * ch - 0.08;
        drawIsoQuad(iso(gx + 0.01, y0, z0), iso(gx + 0.01, y1, z0), iso(gx + 0.01, y1, z1), iso(gx + 0.01, y0, z1), col);
      }
    }
  }
}

/* Urban Planter Tree (Box planter + neat clipped canopy) */
function drawUrbanTree(gx, gy, sc = 1) {
  const p = iso(gx, gy, 0.05);
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale(sc, sc);
  ctx.fillStyle = '#94A3B8'; ctx.fillRect(-9, -4, 18, 7);
  ctx.fillStyle = '#6B4E3B'; ctx.fillRect(-3, -20, 6, 17);
  ctx.fillStyle = '#1E6B45'; ctx.beginPath(); ctx.arc(-7, -25, 10, 0, Math.PI * 2); ctx.arc(7, -24, 9.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2E8B57'; ctx.beginPath(); ctx.arc(0, -33, 12, 0, Math.PI * 2); ctx.fill();

  // REAL VISUAL WEATHER EFFECTS (Rain streaks + Ground splashes + Overcast tint!)
  if (G.weather === 'Hujan' && !G.settings.reduceMotion) {
    const t = performance.now() * 0.45;
    ctx.strokeStyle = 'rgba(205, 232, 255, 0.58)'; ctx.lineWidth = 1.3;
    for (let i = 0; i < 65; i++) {
      const rx = ((i * 113 + t * 0.45) % 1500) - 750;
      const ry = ((i * 83 + t * 1.8) % 860) - 430;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 5, ry + 16); ctx.stroke();
      if (i % 4 === 0) {
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
        ctx.beginPath(); ctx.ellipse(rx - 5, ry + 16, 4 + (t * 0.04 + i) % 5, 2, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = 'rgba(205, 232, 255, 0.58)';
      }
    }
  } else if (G.weather === 'Mendung') {
    ctx.fillStyle = 'rgba(100, 116, 139, 0.10)';
    ctx.fillRect(-1200, -700, 2400, 1400);
  }
  ctx.restore();
}

function drawStreetLamp(gx, gy, isNight) {
  const p = iso(gx, gy, 0.05);
  ctx.fillStyle = '#334155'; ctx.fillRect(p.x - 1.5, p.y - 36, 3, 36); ctx.fillRect(p.x - 1.5, p.y - 36, 10, 2.5);
  ctx.fillStyle = isNight ? '#FEF08A' : '#E2E8F0'; ctx.beginPath(); ctx.arc(p.x + 7, p.y - 32, 3.5, 0, Math.PI * 2); ctx.fill();
  if (isNight) { ctx.fillStyle = 'rgba(254,240,138,0.22)'; ctx.beginPath(); ctx.arc(p.x + 7, p.y - 16, 26, 0, Math.PI * 2); ctx.fill(); }
}

/* MODERN URBAN LANDMARKS (NO VILLAGE LOOK!) */

/* NEIGHBORING MULTIPLAYER ISLAND (Across the 2 Bridges over the Blue Canal!) */
function drawNeighborMultiplayerIsland(isNight) {
  const ix = 13.0, iy = -8.5, iw = 8.4, ih = 17.5;
  // Neighbor island concrete base deck
  drawIsoBox(ix, iy, -0.75, iw, ih, 0.75, '#C5D0DC', '#94A3B8', '#64748B', 'rgba(30,41,59,0.22)');
  // Connecting boulevard from the 2 bridges
  drawIsoBox(ix, 2.95, 0.02, iw - 0.6, 1.4, 0.04, '#334155', '#1E293B', '#0F172A', null);
  drawIsoBox(ix, -5.0, 0.02, iw - 0.6, 1.2, 0.04, '#334155', '#1E293B', '#0F172A', null);
  // Pocket park trees on neighbor island
  drawUrbanTree(ix + 1.4, iy + 1.6, 0.9);
  drawUrbanTree(ix + 6.6, iy + 1.8, 0.9);
  drawUrbanTree(ix + 1.6, iy + 15.6, 0.9);
  drawUrbanTree(ix + 6.4, iy + 15.4, 0.9);

  // Pick active connected friend OR first saved friend OR default demo neighbor island!
  const friend = (G.friends && G.friends.length > 0) ? G.friends[0] : {
    kosName: 'Kos Sahabat (Pulau Tetangga)',
    floors: 2, residents: 5, businesses: 2, netWorth: 7800000, dtk: 42,
    themeWall: 'sage', themeRoof: 'emerald', isPlaceholder: true
  };
  const wp = WALL_PALETTES[friend.themeWall || 'sage'] || WALL_PALETTES.sage;
  const rp = ROOF_PALETTES[friend.themeRoof || 'emerald'] || ROOF_PALETTES.emerald;

  // Friend's Multi-Story Kos Building on the Neighboring Island!
  const bx = ix + 1.8, by = -1.6, bw = 4.2, bd = 2.2, flH = 1.45;
  const maxFl = Math.min(8, Math.max(1, friend.floors || 2));
  drawIsoBox(bx - 0.4, by - 0.3, 0.02, bw + 0.8, bd + 1.6, 0.05, '#E2E8F0', '#CBD5E1', '#94A3B8');
  for (let fl = 1; fl <= maxFl; fl++) {
    const gz = 0.08 + (fl - 1) * flH;
    drawIsoBox(bx, by, gz, bw, bd, flH, wp.top, isNight ? wp.nightF : wp.front, isNight ? wp.nightS : wp.side);
    drawFacadeWindows(bx, by + bd, gz + 0.25, bw, flH - 0.45, 3, 1, false, isNight, '#7DD3FC');
  }
  const rz = 0.08 + maxFl * flH;
  drawIsoBox(bx - 0.15, by - 0.15, rz, bw + 0.3, bd + 0.35, 0.24, rp.top, rp.front, rp.side);

  // Friend's side business shop on the same island
  if ((friend.businesses || 0) > 0) {
    drawIsoBox(ix + 1.8, 5.2, 0.04, 2.2, 1.9, 1.35, '#1D4ED8', '#F8FAFC', '#CBD5E1');
    drawIsoQuad(iso(ix + 1.9, 7.12, 0.78), iso(ix + 3.9, 7.12, 0.78), iso(ix + 3.9, 7.4, 0.56), iso(ix + 1.9, 7.4, 0.56), '#F59E0B');
  }

  const labelP = iso(bx + bw * 0.5, by + bd * 0.5, rz + 0.95);
  badges.push({
    x:labelP.x, y:labelP.y,
    text: friend.isPlaceholder ? 'Pulau Tetangga · Multiplayer' : `${friend.kosName} (${friend.floors} Lt.)`,
    bg: '#0F766E', fg: '#FFF', border: '#99F6E4', pulse: false
  });
  hitZones.push({
    x:labelP.x - 86, y:labelP.y - 18, w:172, h:64,
    type:'neighbor_island', id:friend,
    tooltip:`Kunjungi ${friend.kosName} di Pulau Bersebelahan (Multiplayer Vercel)`
  });
}

function drawPublicBuildings(isNight) {
  // 1. UNIVERSITAS NUSANTARA (Modern Glass & Concrete Campus Tower)
  drawIsoBox(-10.8, -9.6, 0.04, 4.6, 3.0, 2.8, '#CBD5E1', isNight ? '#64748B' : '#F1F5F9', isNight ? '#475569' : '#CBD5E1');
  drawFacadeWindows(-10.8, -6.6, 0.25, 4.6, 2.4, 5, 3, false, isNight, '#38BDF8');
  drawFacadeWindows(-6.2, -9.6, 0.25, 3.0, 2.4, 3, 3, true, isNight, '#0284C7');
  drawIsoBox(-10.0, -9.0, 2.84, 3.0, 1.8, 0.45, '#1D4ED8', '#1E40AF', '#1E3A8A'); // Modern blue rooftop crown
  const uniP = iso(-8.5, -8.1, 3.6);
  badges.push({ x:uniP.x, y:uniP.y, text:'Universitas Nusantara', bg:'#1D4ED8', fg:'#FFF', pulse:false });

  // 2. MASJID AGUNG KOTA (Sleek White Marble Modern Mosque + Twin Minarets)
  drawIsoBox(-3.6, -9.6, 0.04, 3.8, 3.0, 1.7, '#E2E8F0', isNight ? '#94A3B8' : '#FFFFFF', isNight ? '#64748B' : '#E2E8F0');
  drawFacadeWindows(-3.6, -6.6, 0.2, 3.8, 1.2, 4, 1, false, isNight, '#10B981');
  drawIsoBox(-2.8, -8.9, 1.74, 2.2, 1.8, 0.55, '#0F766E', '#115E59', '#134E4A');
  const domeP = iso(-1.7, -8.0, 2.5);
  ctx.fillStyle = '#14B8A6'; ctx.beginPath(); ctx.arc(domeP.x, domeP.y, 21, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FACC15'; ctx.beginPath(); ctx.arc(domeP.x, domeP.y - 23, 3.5, 0, Math.PI * 2); ctx.fill();
  drawIsoBox(-3.7, -9.5, 0.04, 0.65, 0.65, 3.6, '#0F766E', '#FFFFFF', '#CBD5E1');
  drawIsoBox(0.25, -9.5, 0.04, 0.65, 0.65, 3.6, '#0F766E', '#FFFFFF', '#CBD5E1');
  badges.push({ x:domeP.x, y:domeP.y - 34, text:'Masjid Agung Kota', bg:'#0F766E', fg:'#FFF', pulse:false });

  // 3. RS KOTA & KLINIK MODERN (Multi-Story Hospital + Rooftop Helipad H!)
  drawIsoBox(7.0, -9.4, 0.04, 3.8, 2.8, 2.7, '#E2E8F0', isNight ? '#94A3B8' : '#FFFFFF', isNight ? '#64748B' : '#DCE4EC');
  drawFacadeWindows(7.0, -6.6, 0.3, 3.8, 2.1, 4, 3, false, isNight, '#67E8F9');
  // Helipad circle on roof
  const hp = iso(8.9, -8.0, 2.78);
  ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.ellipse(hp.x, hp.y, 24, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#FACC15'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('H', hp.x, hp.y + 4);
  // Red medical cross on facade
  const crP = iso(10.82, -8.0, 1.6);
  ctx.fillStyle = '#DC2626'; ctx.fillRect(crP.x - 7, crP.y - 2.5, 14, 5); ctx.fillRect(crP.x - 2.5, crP.y - 7, 5, 14);
  badges.push({ x:hp.x, y:hp.y - 24, text:'RS Kota & Klinik', bg:'#0E7490', fg:'#FFF', pulse:false });

  // 4. MENARA KOTA / CO-OFFICE TOWER (West — Sleek 4-Story Glass High-Rise!)
  drawIsoBox(-11.2, -2.8, 0.04, 3.0, 2.8, 4.2, '#334155', isNight ? '#334155' : '#475569', isNight ? '#1E293B' : '#334155');
  drawFacadeWindows(-11.2, 0.0, 0.3, 3.0, 3.6, 3, 5, false, isNight, '#7DD3FC');
  drawFacadeWindows(-8.2, -2.8, 0.3, 2.8, 3.6, 3, 5, true, isNight, '#38BDF8');
  drawIsoBox(-10.5, -2.2, 4.24, 1.6, 1.6, 0.45, '#0EA5E9', '#0284C7', '#0369A1');
  const twP = iso(-9.7, -1.4, 5.1);
  badges.push({ x:twP.x, y:twP.y, text:'Menara Perkantoran', bg:'#0F172A', fg:'#FFF', pulse:false });

  // 5. CITY PLAZA & DERETAN RUKO MODERN (East)
  [{ gx:7.0, gy:-3.4, sz:2.2, roof:'#334155', awn:'#E11D48' }, { gx:8.9, gy:-3.4, sz:2.0, roof:'#1E3A8A', awn:'#0EA5E9' }, { gx:7.0, gy:-0.4, sz:2.3, roof:'#4C1D95', awn:'#F59E0B' }, { gx:8.9, gy:-0.4, sz:2.1, roof:'#0F766E', awn:'#10B981' }].forEach(r => {
    drawIsoBox(r.gx, r.gy, 0.04, 1.7, 2.2, r.sz, r.roof, isNight ? '#64748B' : '#F8FAFC', isNight ? '#475569' : '#CBD5E1');
    drawFacadeWindows(r.gx, r.gy + 2.2, 0.75, 1.7, r.sz - 0.9, 2, 2, false, isNight, '#93C5FD');
    drawIsoQuad(iso(r.gx + 0.08, r.gy + 2.22, 0.7), iso(r.gx + 1.62, r.gy + 2.22, 0.7), iso(r.gx + 1.62, r.gy + 2.46, 0.54), iso(r.gx + 0.08, r.gy + 2.46, 0.54), r.awn);
  });
  const psP = iso(8.8, -1.8, 2.8);
  badges.push({ x:psP.x, y:psP.y, text:'City Plaza & Ruko', bg:'#334155', fg:'#FFF', pulse:false });

  // 6. STASIUN MRT / HALTE TRANSKOTA (Modern Glass Transit Canopy)
  drawIsoBox(-10.8, 4.9, 0.04, 3.0, 1.3, 0.16, '#E2E8F0', '#94A3B8', '#64748B');
  drawIsoBox(-10.7, 5.0, 1.0, 2.8, 1.1, 0.16, '#0284C7', '#0369A1', '#075985');
  const hlP = iso(-9.3, 5.5, 1.6);
  badges.push({ x:hlP.x, y:hlP.y, text:'Halte TransKota', bg:'#0284C7', fg:'#FFF', pulse:false });

  // 7. ALUN-ALUN & TAMAN AIR MANCUR KOTA (Urban Pocket Park + Fountain + Futsal)
  drawIsoBox(-10.8, 7.0, 0.03, 4.6, 3.4, 0.06, '#3B9E62', '#2E7D4D', '#23613B', '#CBD5E1');
  // Blue tiered urban fountain
  const fnP = iso(-8.5, 8.7, 0.12);
  ctx.fillStyle = '#E2E8F0'; ctx.beginPath(); ctx.ellipse(fnP.x, fnP.y, 26, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.ellipse(fnP.x, fnP.y - 2, 20, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#E0F2FE'; ctx.beginPath(); ctx.arc(fnP.x, fnP.y - 8, 5, 0, Math.PI * 2); ctx.fill();
  badges.push({ x:fnP.x, y:fnP.y - 22, text:'Taman Air Mancur', bg:'#1E754D', fg:'#FFF', pulse:false });

  // 8. APARTEMEN RIVAL: WISMA URBAN RESIDENCE (SE — 4-Story Modern Slate Tower)
  drawIsoBox(7.0, 6.0, 0.04, 3.6, 2.6, 3.6, '#334155', isNight ? '#475569' : '#64748B', isNight ? '#334155' : '#475569');
  drawFacadeWindows(7.0, 8.6, 0.3, 3.6, 3.0, 4, 4, false, isNight, '#BAE6FD');
  drawFacadeWindows(10.6, 6.0, 0.3, 2.6, 3.0, 3, 4, true, isNight, '#7DD3FC');
  const rvP = iso(8.8, 7.3, 4.1);
  badges.push({ x:rvP.x, y:rvP.y, text:'Rival · Urban Residence', bg:'#334155', fg:'#FFF', pulse:false });

  // 9. TWO MODERN CONCRETE BRIDGES OVER THE CANAL
  drawIsoBox(11.3, 2.95, 0.14, 1.7, 1.55, 0.16, '#94A3B8', '#64748B', '#475569');
  drawIsoBox(11.3, -5.0, 0.14, 1.7, 1.25, 0.16, '#94A3B8', '#64748B', '#475569');
}

/* MODERN TROPICAL-URBAN HERO BOARDING HOUSE (Kost Minimalis Eksklusif) */
const WALL_PALETTES = {
  ivory:      { top:'#F8FAFC', front:'#F8F5F0', side:'#E2DDD4', nightF:'#94A3B8', nightS:'#64748B' },
  concrete:   { top:'#E2E8F0', front:'#CBD5E1', side:'#94A3B8', nightF:'#64748B', nightS:'#475569' },
  terracotta: { top:'#FDE8DF', front:'#E8A68C', side:'#CC866B', nightF:'#9E6A58', nightS:'#7E5243' },
  sage:       { top:'#E6F2EC', front:'#CBE0D5', side:'#AFC9BC', nightF:'#6B8578', nightS:'#526B5F' },
  nordic:     { top:'#E5F0FA', front:'#C7DCF0', side:'#A8C4DF', nightF:'#5F7994', nightS:'#486078' },
  cream:      { top:'#FEF9E7', front:'#F5E8C7', side:'#DFCFA8', nightF:'#968B73', nightS:'#786E5A' }
};
const ROOF_PALETTES = {
  terracotta: { top:'#334155', front:'#C8562E', side:'#9B3D1C' },
  slate:      { top:'#1E293B', front:'#475569', side:'#334155' },
  emerald:    { top:'#14532D', front:'#1E754D', side:'#155D3B' },
  navy:       { top:'#172554', front:'#1D4ED8', side:'#1E3A8A' },
  teak:       { top:'#451A03', front:'#92400E', side:'#78350F' },
  maroon:     { top:'#4C0519', front:'#9F1239', side:'#881337' }
};

function drawHeroBuilding(isNight) {
  const bx = -2.2, by = -1.8, bw = 4.2, bd = 2.2, flH = 1.5, maxFl = G.unlockedFloors;
  const wp = WALL_PALETTES[G.custom?.wall || 'ivory'] || WALL_PALETTES.ivory;
  const rp = ROOF_PALETTES[G.custom?.roof || 'terracotta'] || ROOF_PALETTES.terracotta;
  const balStyle = G.custom?.balcony || 'glass';
  const roofFeat = G.custom?.rooftop || 'toren';

  drawIsoBox(-2.65, -2.15, 0.01, 4.9, 4.4, 0.05, '#E2E8F0', '#CBD5E1', '#94A3B8', 'rgba(30,41,59,0.2)');
  drawIsoBox(bx - 0.06, by - 0.06, 0.05, bw + 0.12, bd + 0.36, 0.2, '#475569', '#334155', '#1E293B');

  for (let fl = 1; fl <= maxFl; fl++) {
    const gz = 0.25 + (fl - 1) * flH, isDim = G.activeFloor > 0 && G.activeFloor !== fl;
    ctx.save(); if (isDim) ctx.globalAlpha = 0.4;
    drawIsoBox(bx, by, gz, bw, bd + 0.36, 0.14, '#CBD5E1', '#94A3B8', '#64748B');
    drawIsoBox(bx, by, gz + 0.14, bw, bd, flH - 0.14, wp.top, isNight ? wp.nightF : wp.front, isNight ? wp.nightS : wp.side);
    drawIsoQuad(iso(bx + bw + 0.01, by + 0.55, gz + 0.4), iso(bx + bw + 0.01, by + 1.55, gz + 0.4), iso(bx + bw + 0.01, by + 1.55, gz + 1.2), iso(bx + bw + 0.01, by + 0.55, gz + 1.2), isNight ? '#FDE68A' : '#7DD3FC', '#334155');

    const floorRooms = G.rooms.filter(r => r.floor === fl), segW = bw / 3;
    for (let i = 0; i < 3; i++) {
      const r = floorRooms[i]; if (!r) continue;
      const rx = bx + i * segW, ry = by + bd, res = r.residentId ? G.residents.find(x => x.id === r.residentId) : null, isLit = isNight && !!res;
      drawIsoQuad(iso(rx + 0.12, ry + 0.01, gz + 0.14), iso(rx + 0.48, ry + 0.01, gz + 0.14), iso(rx + 0.48, ry + 0.01, gz + 1.1), iso(rx + 0.12, ry + 0.01, gz + 1.1), r.type === 'kmdalam' ? '#60428A' : r.type === 'ac' ? '#1D4ED8' : '#B45309', '#334155');
      drawIsoQuad(iso(rx + 0.58, ry + 0.01, gz + 0.36), iso(rx + 1.28, ry + 0.01, gz + 0.36), iso(rx + 1.28, ry + 0.01, gz + 1.14), iso(rx + 0.58, ry + 0.01, gz + 1.14), isLit ? '#FDE68A' : isNight ? '#1E293B' : '#7DD3FC', '#334155');
      if (r.type === 'ac' || r.type === 'kmdalam') drawIsoQuad(iso(rx + 0.66, ry + 0.02, gz + 1.18), iso(rx + 1.16, ry + 0.02, gz + 1.18), iso(rx + 1.16, ry + 0.02, gz + 1.38), iso(rx + 0.66, ry + 0.02, gz + 1.38), '#FFFFFF', '#64748B');

      const mid = iso(rx + segW / 2, ry + 0.1, gz + flH * 0.56);
      hitZones.push({ x:mid.x - 24, y:mid.y - 22, w:48, h:44, type:'room', id:r.id, tooltip:`Kamar ${r.num} (Lt.${fl} · ${ROOM_TYPES[r.type].name}) · ${res ? res.name : 'Kosong'}${r.issue ? ' · Perbaiki!' : ''}` });
      if (r.issue) badges.push({ x:mid.x, y:mid.y - 16, text:'!', bg:'#B83535', fg:'#FFF', pulse:true });
      else if (!res) badges.push({ x:mid.x, y:mid.y - 10, text:`K${r.num} Kosong`, bg:'#236192', fg:'#FFF', pulse:false });
      else { const vb = getRoomVibeSummary(r); if (vb.status === 'Harmonis') badges.push({ x:mid.x + 12, y:mid.y - 16, text:'+V', bg:'#1E754D', fg:'#FFF', pulse:false }); }
    }
    // Custom Balcony Style (Glass / Steel / Timber)
    const r0 = iso(bx, by + bd + 0.34, gz + 0.14), r1 = iso(bx + bw, by + bd + 0.34, gz + 0.14);
    const r2 = iso(bx + bw, by + bd + 0.34, gz + 0.48), r3 = iso(bx, by + bd + 0.34, gz + 0.48);
    if (balStyle === 'glass') drawIsoQuad(r0, r1, r2, r3, 'rgba(125,211,252,0.34)', '#334155');
    else if (balStyle === 'timber') drawIsoQuad(r0, r1, r2, r3, 'rgba(180,83,9,0.72)', '#78350F');
    else { ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(r3.x, r3.y); ctx.lineTo(r2.x, r2.y); ctx.stroke(); }
    ctx.restore();
  }

  // Custom Roof Parapet + Rooftop Feature (Toren / Solar / Garden / Neon)
  const rz = 0.25 + maxFl * flH;
  drawIsoBox(bx - 0.15, by - 0.15, rz, bw + 0.3, bd + 0.45, 0.24, rp.top, rp.front, rp.side);
  drawIsoBox(bx + 0.2, by + 0.2, rz + 0.24, bw - 0.4, bd - 0.4, 0.12, '#CBD5E1', '#94A3B8', '#64748B');

  if (roofFeat === 'solar') {
    for (let s = 0; s < 3; s++) drawIsoBox(bx + 0.4 + s * 1.15, by + 0.45, rz + 0.36, 0.9, 1.1, 0.1, '#1D4ED8', '#1E3A8A', '#172554', '#93C5FD');
  } else if (roofFeat === 'garden') {
    drawIsoBox(bx + 0.35, by + 0.35, rz + 0.36, bw - 0.7, bd - 0.7, 0.12, '#22C55E', '#15803D', '#166534');
    drawUrbanTree(bx + 0.9, by + 0.9, 0.55); drawUrbanTree(bx + 3.2, by + 1.2, 0.55);
  } else {
    const tkP = iso(bx + bw - 0.35, by + 0.35, rz + 0.45);
    ctx.fillStyle = '#0284C7'; ctx.beginPath(); ctx.roundRect(tkP.x - 8, tkP.y - 15, 16, 15, 5); ctx.fill();
    ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.ellipse(tkP.x, tkP.y - 15, 8, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  }

  const signP = iso(bx + bw * 0.5, by + bd * 0.6, rz + 0.9);
  badges.push({
    x:signP.x, y:signP.y, text:G.kosName,
    bg: roofFeat === 'neon' && isNight ? '#0F172A' : '#FFFDF9',
    fg: roofFeat === 'neon' && isNight ? '#38BDF8' : '#1F242C',
    border: roofFeat === 'neon' ? '#38BDF8' : rp.front, pulse:false
  });

  // NO-LIMIT Next Floor Badge (Always expandable to Lt.2, Lt.3, Lt.4, Lt.5... ∞!)
  const nf = maxFl + 1, lp = iso(bx + bw * 0.5, by + bd * 0.3, rz + 1.85);
  badges.push({ x:lp.x, y:lp.y, text:`+ Tambah Lt.${nf} (${fmtRp(getFloorUnlockCost(nf))})`, bg:'#0F172A', fg:'#FFF', pulse:false });
  hitZones.push({ x:lp.x - 84, y:lp.y - 14, w:168, h:28, type:'floor_lock', id:nf, tooltip:`Bangun Lantai ${nf} tanpa batas! (${fmtRp(getFloorUnlockCost(nf))})` });
}

/* WALKING RESIDENTS OUTSIDE THE KOS WITH CLICKABLE DIALOGUE BUBBLES! */
function drawWalkingResidents() {
  for (const res of G.residents) {
    if (typeof res.wx !== 'number') {
      res.wx = -1.8 + Math.random() * 3.6; res.wy = 1.1 + Math.random() * 1.1;
      res.tx = -2.2 + Math.random() * 4.4; res.ty = 1.0 + Math.random() * 1.3;
      res.wPhase = Math.random() * 6;
    }
    const p = iso(res.wx, res.wy, 0.06);
    const bob = !G.settings.reduceMotion ? Math.abs(Math.sin(res.wPhase || 0)) * 2.4 : 0;
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 7.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = res.avatar.shirt || '#2563EB'; ctx.beginPath(); ctx.roundRect(p.x - 5.2, p.y - 16 - bob, 10.4, 12, 4); ctx.fill();
    ctx.fillStyle = res.avatar.skin || '#E2AE82'; ctx.beginPath(); ctx.arc(p.x, p.y - 21 - bob, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = res.avatar.hijab || res.avatar.hair || '#231F1E'; ctx.beginPath(); ctx.arc(p.x, p.y - 23 - bob, 6.2, Math.PI, Math.PI * 2); ctx.fill();

    if (G.weather === 'Hujan') {
      ctx.fillStyle = '#E89D24';
      ctx.beginPath(); ctx.arc(p.x, p.y - 29 - bob, 10, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p.x, p.y - 29 - bob); ctx.lineTo(p.x, p.y - 18 - bob); ctx.stroke();
    }
    // Subtle chat bubble indicator above resident's head so player knows they can chat!
    badges.push({ x:p.x, y:p.y - 36, text:`${res.name.split(' ')[0]} · ...`, bg:'#FFFDF9', fg:'#1F242C', border:'#236192', pulse:false });
    hitZones.push({ x:p.x - 28, y:p.y - 48, w:56, h:52, type:'resident_chat', id:res.id, tooltip:`Ngobrol dengan ${res.name} (${res.archetype})` });
  }
}

function drawBusinessPlot(plot, isNight) {
  const { gx, gy, sx, sy } = plot, c = iso(gx + sx / 2, gy + sy / 2, 0.5);
  if (!plot.owned) {
    drawIsoBox(gx, gy, 0.02, sx, sy, 0.06, '#CBD5E1', '#94A3B8', '#64748B', '#475569');
    const biz = BUSINESS_TYPES[plot.defaultBiz];
    badges.push({ x:c.x, y:c.y - 8, text:`Dijual · ${biz.name}`, bg:'#FFFDF9', fg:'#9B3D1C', border:'#C8562E', pulse:false });
    hitZones.push({ x:c.x - 56, y:c.y - 22, w:112, h:46, type:'plot', id:plot.id, tooltip:`Bangun ${biz.name} (${fmtRp(biz.buyCost)})` });
    return;
  }
  const biz = BUSINESS_TYPES[plot.bizType], h = 1.25 + (plot.level - 1) * 0.35;
  drawIsoBox(gx, gy, 0.04, sx, sy, h, biz.roof, isNight ? '#94A3B8' : biz.wall, isNight ? '#64748B' : '#CBD5E1');
  for (let i = 0; i < 4; i++) {
    const x0 = gx + 0.08 + ((sx - 0.16) * i) / 4, x1 = gx + 0.08 + ((sx - 0.16) * (i + 1)) / 4;
    drawIsoQuad(iso(x0, gy + sy + 0.02, 0.78), iso(x1, gy + sy + 0.02, 0.78), iso(x1, gy + sy + 0.36, 0.56), iso(x0, gy + sy + 0.36, 0.56), i % 2 === 0 ? biz.awningA : biz.awningB);
  }
  drawIsoQuad(iso(gx + 0.22, gy + sy + 0.02, 0.16), iso(gx + sx - 0.22, gy + sy + 0.02, 0.16), iso(gx + sx - 0.22, gy + sy + 0.02, 0.66), iso(gx + 0.22, gy + sy + 0.02, 0.66), isNight ? '#FDE68A' : '#7DD3FC', '#334155');
  const tp = iso(gx + sx / 2, gy + sy / 2, h + 0.5);
  if (plot.queueReady) badges.push({ x:tp.x, y:tp.y - 14, text:`Layani!`, bg:'#1E754D', fg:'#FFF', pulse:true });
  else badges.push({ x:tp.x, y:tp.y - 6, text:`${biz.name} Lv.${plot.level}`, bg:'rgba(15,23,42,0.88)', fg:'#FFF', pulse:false });
  hitZones.push({ x:tp.x - 54, y:tp.y - 26, w:108, h:58, type:'plot', id:plot.id, tooltip:plot.queueReady ? `Layani pelanggan ${biz.name}!` : `${biz.name} Lv.${plot.level}` });
}

function drawCityNPC(n) {
  const p = iso(n.gx, n.gy, 0.06), bob = !G.settings.reduceMotion ? Math.abs(Math.sin(n.phase)) * 2.2 : 0;
  ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 7, 3.2, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = n.shirt; ctx.beginPath(); ctx.roundRect(p.x - 5, p.y - 16 - bob, 10, 12, 4); ctx.fill();
  ctx.fillStyle = n.skin; ctx.beginPath(); ctx.arc(p.x, p.y - 21 - bob, 5.8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = n.hair; ctx.beginPath(); ctx.arc(p.x, p.y - 23 - bob, 6, Math.PI, Math.PI * 2); ctx.fill();
  if (G.weather === 'Hujan') {
    // Cute colorful umbrella during rain!
    ctx.fillStyle = n.shirt || '#2563EB';
    ctx.beginPath(); ctx.arc(p.x, p.y - 29 - bob, 10, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(p.x, p.y - 29 - bob); ctx.lineTo(p.x, p.y - 18 - bob); ctx.stroke();
  }
  if (n.helpMg) {
    badges.push({ x:p.x, y:p.y - 36, text:'? Tolong', bg:'#E89D24', fg:'#2D1A02', pulse:true });
    hitZones.push({ x:p.x - 28, y:p.y - 48, w:56, h:52, type:'help', id:n, tooltip:'Bantu warga di jalan!' });
  }
}
function drawVehicle(v) {
  const p = iso(v.gx, v.gy, 0.08);
  if (v.kind === 'car') {
    ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 3, 18, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = v.color; ctx.beginPath(); ctx.roundRect(p.x - 16, p.y - 11, 32, 11, 4); ctx.fill();
    ctx.fillStyle = '#D7E8F4'; ctx.beginPath(); ctx.roundRect(p.x - 9, p.y - 19, 18, 8, 4); ctx.fill();
  } else {
    ctx.fillStyle = v.kind === 'ojol' ? '#1E754D' : v.color; ctx.beginPath(); ctx.roundRect(p.x - 9, p.y - 9, 18, 8, 3); ctx.fill();
    ctx.fillStyle = v.kind === 'ojol' ? '#2FA36B' : '#3B4252'; ctx.beginPath(); ctx.roundRect(p.x - 4, p.y - 20, 8, 11, 3); ctx.fill();
    ctx.fillStyle = v.kind === 'ojol' ? '#175E3B' : '#E2AE82'; ctx.beginPath(); ctx.arc(p.x, p.y - 24, 4.8, 0, Math.PI * 2); ctx.fill();
  }
}
function getSkyColors(h, w) {
  if (w === 'Hujan') return h >= 19 ? ['#151E2E', '#243347'] : ['#5A7085', '#879DB0'];
  if (h < 10.5) return ['#60A5FA', '#DBEAFE']; if (h < 15.5) return ['#3B82F6', '#BFDBFE'];
  if (h < 19.0) return ['#D97757', '#FDE68A']; return ['#0F172A', '#1E293B'];
}

function drawScene(dt) {
  hitZones = []; badges = [];
  const isNight = G.hour >= 19;
  const [sT, sB] = getSkyColors(G.hour, G.weather);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, sT); g.addColorStop(1, sB);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  ctx.save(); ctx.translate(W / 2 + cam.x, H / 2 + cam.y); ctx.scale(cam.zoom, cam.zoom);

  if (isNight && G.weather !== 'Hujan') {
    ctx.fillStyle = 'rgba(255,248,220,0.75)';
    stars.forEach(s => { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#FEF3C7'; ctx.beginPath(); ctx.arc(420, -320, 22, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = isNight ? 'rgba(200,215,240,0.09)' : 'rgba(255,255,255,0.55)';
  for (const c of clouds) {
    if (!G.settings.reduceMotion) { c.x += c.v * dt * (speed || 0.3); if (c.x > 900) c.x = -900; }
    ctx.beginPath(); ctx.arc(c.x, c.y, 24 * c.s, 0, Math.PI * 2); ctx.arc(c.x + 24 * c.s, c.y - 6 * c.s, 20 * c.s, 0, Math.PI * 2); ctx.fill();
  }

  // MODERN URBAN CONCRETE CITY DECK (Paved city blocks, NOT village grass!)
  drawIsoBox(-12.2, -10.8, -0.75, 25.4, 22.4, 0.75, '#C8D1DC', '#94A3B8', '#64748B', 'rgba(30,41,59,0.22)');
  // Manicured green boulevard median strips & pocket lawns
  drawIsoBox(-11.4, -10.0, 0.01, 15.2, 4.0, 0.02, '#92B986', '#7AA36E', '#678F5C', null);
  // Blue urban canal
  drawIsoBox(11.6, -10.8, -0.14, 1.2, 22.4, 0.16, '#38BDF8', '#0284C7', '#0369A1', null);
  // Wide 2-Lane Urban Avenues + Sidewalks
  drawIsoBox(-12.2, 2.55, 0.01, 23.8, 2.2, 0.04, '#E2E8F0', '#CBD5E1', '#94A3B8', null);
  drawIsoBox(-12.2, 3.05, 0.02, 23.8, 1.25, 0.04, '#334155', '#1E293B', '#0F172A', null);
  drawIsoBox(4.35, -10.8, 0.01, 2.0, 22.4, 0.04, '#E2E8F0', '#CBD5E1', '#94A3B8', null);
  drawIsoBox(4.7, -10.8, 0.02, 1.25, 22.4, 0.04, '#334155', '#1E293B', '#0F172A', null);

  ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 2; ctx.setLineDash([12, 12]);
  const r1 = iso(-11.8, 3.68, 0.07), r2 = iso(11.2, 3.68, 0.07); ctx.beginPath(); ctx.moveTo(r1.x, r1.y); ctx.lineTo(r2.x, r2.y); ctx.stroke();
  const r3 = iso(5.32, -10.2, 0.07), r4 = iso(5.32, 11.0, 0.07); ctx.beginPath(); ctx.moveTo(r3.x, r3.y); ctx.lineTo(r4.x, r4.y); ctx.stroke();
  ctx.setLineDash([]);

  drawPublicBuildings(isNight);
  drawNeighborMultiplayerIsland(isNight);
  [[-11.2,-5.5],[-4.8,-8.0],[2.2,-7.5],[10.6,-5.2],[-11.2,1.6],[-3.4,-4.4],[10.6,1.8],[-11.0,9.8],[2.6,9.5],[10.6,9.8]].forEach(([tx, ty]) => drawUrbanTree(tx, ty, 0.92));

  drawBusinessPlot(G.plots[4], isNight); drawBusinessPlot(G.plots[0], isNight); drawBusinessPlot(G.plots[1], isNight);
  drawHeroBuilding(isNight);
  drawWalkingResidents();

  [[-8.0,2.6],[-3.5,2.6],[1.0,2.6],[8.0,2.6]].forEach(([lx, ly]) => drawStreetLamp(lx, ly, isNight));
  for (const n of cityNPCs) drawCityNPC(n);
  for (const v of roadVehicles) drawVehicle(v);

  drawBusinessPlot(G.plots[2], isNight); drawBusinessPlot(G.plots[3], isNight); drawBusinessPlot(G.plots[5], isNight);

  const pulse = G.settings.reduceMotion ? 1 : 1 + Math.sin(performance.now() / 240) * 0.07;
  for (const b of badges) {
    ctx.save(); ctx.translate(b.x, b.y); if (b.pulse) ctx.scale(pulse, pulse);
    ctx.font = 'bold 10.5px sans-serif'; const w = Math.max(22, ctx.measureText(b.text).width + 13);
    ctx.fillStyle = b.bg; ctx.beginPath(); ctx.roundRect(-w / 2, -10, w, 20, 10); ctx.fill();
    ctx.strokeStyle = b.border || '#FFF'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = b.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.text, 0, 0.5);
    ctx.restore();
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 80 * dt; p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  }
  for (let i = floatTexts.length - 1; i >= 0; i--) {
    const f = floatTexts[i]; f.y -= 28 * dt; f.life -= dt;
    if (f.life <= 0) { floatTexts.splice(i, 1); continue; }
    ctx.save(); ctx.globalAlpha = Math.min(1, f.life / 0.5); ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.strokeStyle = '#FFF'; ctx.lineWidth = 3; ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y); ctx.restore();
  }
  ctx.restore();
}
