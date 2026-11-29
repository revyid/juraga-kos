/* ==========================================================================
   ILLUSTRATED 60 FPS CANVAS ARCADE MINI-GAME ENGINE
   6 Distinct Engines · 20 Types · 30 Variants · Custom Drawn Sprites · Juice
   ========================================================================== */
let activeMiniGameCleanup = null;
function clearMiniGame() {
  if (activeMiniGameCleanup) { activeMiniGameCleanup(); activeMiniGameCleanup = null; }
  AudioSys.duckBGM = false;
}

/* Custom Illustrated Sprite Drawers (Zero plain circles!) */
function drawSpriteDrop(c, x, y, bad, theme) {
  c.save(); c.translate(x, y);
  if (theme === 'rain') {
    if (!bad) {
      // Glistening water droplet
      c.fillStyle = '#38BDF8';
      c.beginPath(); c.moveTo(0, -16); c.bezierCurveTo(12, -2, 13, 12, 0, 14); c.bezierCurveTo(-13, 12, -12, -2, 0, -16); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.ellipse(-4, 2, 2.5, 5, -0.3, 0, Math.PI * 2); c.fill();
    } else {
      // Broken jagged terracotta roof tile shard
      c.fillStyle = '#991B1B';
      c.beginPath(); c.moveTo(-14, -6); c.lineTo(4, -12); c.lineTo(15, 2); c.lineTo(6, 12); c.lineTo(-12, 8); c.closePath(); c.fill();
      c.strokeStyle = '#FCA5A5'; c.lineWidth = 1.5; c.stroke();
    }
  } else if (theme === 'fry') {
    if (!bad) {
      // Golden crispy gorengan bakwan
      c.fillStyle = '#F59E0B';
      c.beginPath(); c.ellipse(0, 0, 15, 11, 0.2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#B45309'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#FEF08A'; c.fillRect(-6, -3, 5, 3); c.fillRect(2, 1, 5, 3);
    } else {
      // Burnt charcoal lump
      c.fillStyle = '#1F2937';
      c.beginPath(); c.ellipse(0, 0, 13, 10, -0.2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#EF4444'; c.lineWidth = 1.8; c.stroke();
    }
  } else if (theme === 'laundry') {
    if (!bad) {
      // Fluttering folded colorful shirt
      c.fillStyle = '#34D399';
      c.beginPath(); c.moveTo(-14, -8); c.lineTo(-6, -12); c.lineTo(6, -12); c.lineTo(14, -8); c.lineTo(11, 0); c.lineTo(8, -1); c.lineTo(8, 12); c.lineTo(-8, 12); c.lineTo(-8, -1); c.lineTo(-11, 0); c.closePath(); c.fill();
      c.strokeStyle = '#065F46'; c.lineWidth = 1.4; c.stroke();
    } else {
      // Stormy dark cloud hazard
      c.fillStyle = '#475569';
      c.beginPath(); c.arc(-7, 2, 8, 0, Math.PI * 2); c.arc(7, 2, 8, 0, Math.PI * 2); c.arc(0, -4, 9, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#FACC15'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 2); c.lineTo(-3, 9); c.lineTo(2, 9); c.lineTo(-1, 15); c.stroke();
    }
  } else {
    // Rent banknotes vs red bill
    if (!bad) {
      c.fillStyle = '#16A34A'; c.beginPath(); c.roundRect(-16, -10, 32, 20, 4); c.fill();
      c.strokeStyle = '#BBF7D0'; c.lineWidth = 1.5; c.strokeRect(-13, -7, 26, 14);
      c.fillStyle = '#FFF'; c.font = 'bold 10px sans-serif'; c.textAlign = 'center'; c.fillText('Rp', 0, 3.5);
    } else {
      c.fillStyle = '#DC2626'; c.beginPath(); c.roundRect(-13, -11, 26, 22, 3); c.fill();
      c.fillStyle = '#FFF'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('BON', 0, 3);
    }
  }
  c.restore();
}

function drawCatcher(c, x, y, theme, squash) {
  c.save(); c.translate(x, y); c.scale(1 + squash * 0.16, 1 - squash * 0.14);
  if (theme === 'rain') {
    // Blue plastic ember (bucket)
    c.fillStyle = '#2563EB';
    c.beginPath(); c.moveTo(-32, -12); c.lineTo(32, -12); c.lineTo(25, 14); c.lineTo(-25, 14); c.closePath(); c.fill();
    c.fillStyle = '#60A5FA'; c.beginPath(); c.ellipse(0, -12, 32, 6, 0, 0, Math.PI * 2); c.fill();
  } else if (theme === 'fry') {
    // Wok / frying pan
    c.fillStyle = '#334155'; c.beginPath(); c.arc(0, -6, 34, 0, Math.PI); c.fill();
    c.strokeStyle = '#94A3B8'; c.lineWidth = 3; c.beginPath(); c.moveTo(-36, -6); c.lineTo(36, -6); c.stroke();
  } else {
    // Woven rattan laundry / rent basket
    c.fillStyle = '#C27838';
    c.beginPath(); c.roundRect(-34, -12, 68, 24, 8); c.fill();
    c.strokeStyle = '#78350F'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 1.5;
    for (let i = -20; i <= 20; i += 10) { c.beginPath(); c.moveTo(i, -10); c.lineTo(i, 10); c.stroke(); }
  }
  c.restore();
}

function drawWhackSprite(c, x, y, bad, theme, popScale) {
  c.save(); c.translate(x, y); c.scale(popScale, popScale);
  if (theme === 'rat') {
    if (!bad) {
      // Illustrated grey scurrying mouse
      c.fillStyle = '#94A3B8'; c.beginPath(); c.ellipse(0, 4, 18, 13, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#CBD5E1'; c.beginPath(); c.arc(-12, -9, 7, 0, Math.PI * 2); c.arc(12, -9, 7, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#F9A8D4'; c.beginPath(); c.arc(-12, -9, 3.8, 0, Math.PI * 2); c.arc(12, -9, 3.8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#111827'; c.beginPath(); c.arc(-6, 0, 2.2, 0, Math.PI * 2); c.arc(6, 0, 2.2, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#F472B6'; c.beginPath(); c.arc(0, 6, 3, 0, Math.PI * 2); c.fill();
    } else {
      // Cute Si Oren cat (DO NOT HIT!)
      c.fillStyle = '#F59E0B'; c.beginPath(); c.arc(0, 3, 17, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(-14, -8); c.lineTo(-10, -20); c.lineTo(-2, -12); c.fill();
      c.beginPath(); c.moveTo(14, -8); c.lineTo(10, -20); c.lineTo(2, -12); c.fill();
      c.fillStyle = '#111827'; c.beginPath(); c.arc(-6, 1, 2.3, 0, Math.PI * 2); c.arc(6, 1, 2.3, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FFF'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('OREN', 0, 14);
    }
  } else if (theme === 'cat') {
    if (!bad) {
      // Si Oren peeking out of bush!
      c.fillStyle = '#F59E0B'; c.beginPath(); c.arc(0, 2, 17, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(-14, -9); c.lineTo(-9, -21); c.lineTo(-2, -12); c.fill();
      c.beginPath(); c.moveTo(14, -9); c.lineTo(9, -21); c.lineTo(2, -12); c.fill();
      c.fillStyle = '#111827'; c.beginPath(); c.arc(-5, 0, 2.3, 0, Math.PI * 2); c.arc(5, 0, 2.3, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#FEF3C7'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.fillText('MEONG!', 0, 14);
    } else {
      // Rustling leaf decoy
      c.fillStyle = '#16A34A'; c.beginPath(); c.ellipse(0, 0, 16, 10, 0.4, 0, Math.PI * 2); c.fill();
    }
  } else if (theme === 'mcb') {
    // Electrical MCB breaker switch
    c.fillStyle = '#E2E8F0'; c.beginPath(); c.roundRect(-18, -20, 36, 40, 6); c.fill();
    c.fillStyle = bad ? '#16A34A' : '#DC2626';
    c.beginPath(); c.roundRect(-11, bad ? -13 : 2, 22, 13, 3); c.fill();
    c.fillStyle = '#FFF'; c.font = 'bold 9px sans-serif'; c.textAlign = 'center';
    c.fillText(bad ? 'ON' : 'TRIP!', 0, bad ? -3 : 12);
  } else {
    // Buzzing mosquito vs friendly firefly
    if (!bad) {
      c.fillStyle = 'rgba(255,255,255,0.65)';
      c.beginPath(); c.ellipse(-11, -5, 10, 5, -0.4, 0, Math.PI * 2); c.ellipse(11, -5, 10, 5, 0.4, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#F43F5E'; c.beginPath(); c.ellipse(0, 2, 5, 13, 0, 0, Math.PI * 2); c.fill();
    } else {
      c.fillStyle = '#FACC15'; c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(250,204,21,0.3)'; c.beginPath(); c.arc(0, 0, 16, 0, Math.PI * 2); c.fill();
    }
  }
  c.restore();
}

function drawSortItem(c, x, y, side, theme) {
  c.save(); c.translate(x, y);
  if (theme === 'shirt') {
    c.fillStyle = side === 0 ? '#F8FAFC' : '#F472B6';
    c.beginPath(); c.moveTo(-18,-10); c.lineTo(-8,-15); c.lineTo(8,-15); c.lineTo(18,-10); c.lineTo(14,0); c.lineTo(10,-1); c.lineTo(10,15); c.lineTo(-10,15); c.lineTo(-10,-1); c.lineTo(-14,0); c.closePath(); c.fill();
    c.strokeStyle = '#334155'; c.lineWidth = 1.6; c.stroke();
  } else if (theme === 'mart') {
    if (side === 0) {
      // Yellow PLN token card / drink bottle
      c.fillStyle = '#38BDF8'; c.beginPath(); c.roundRect(-11, -15, 22, 30, 6); c.fill();
      c.fillStyle = '#0284C7'; c.fillRect(-6, -20, 12, 6);
    } else {
      // Snack bag / galon
      c.fillStyle = '#FB923C'; c.beginPath(); c.roundRect(-15, -14, 30, 28, 4); c.fill();
      c.fillStyle = '#FFF'; c.fillRect(-10, -4, 20, 8);
    }
  } else if (theme === 'cafe') {
    // Coffee cup vs Matcha cup
    c.fillStyle = side === 0 ? '#92400E' : '#16A34A';
    c.beginPath(); c.moveTo(-13, -12); c.lineTo(13, -12); c.lineTo(10, 15); c.lineTo(-10, 15); c.closePath(); c.fill();
    c.fillStyle = '#FFFDF8'; c.fillRect(-15, -16, 30, 5);
  } else {
    // Cardboard parcel with floor tape color
    c.fillStyle = '#D99B58'; c.beginPath(); c.roundRect(-18, -14, 36, 28, 4); c.fill();
    c.fillStyle = side === 0 ? '#22C55E' : '#8B5CF6'; c.fillRect(-18, -3, 36, 7);
    c.strokeStyle = '#78350F'; c.lineWidth = 1.4; c.strokeRect(-18, -14, 36, 28);
  }
  c.restore();
}


function drawHideObject(c, x, y, kind, opened, hasCat, shakeAmt, rustlePhase) {
  c.save();
  c.translate(x + (shakeAmt > 0 ? Math.sin(shakeAmt * 40) * 5 : 0), y);
  const wigg = (!opened && hasCat && rustlePhase > 0) ? Math.sin(rustlePhase * 18) * 0.08 : 0;
  c.rotate(wigg);

  // Subtle floor shadow
  c.fillStyle = 'rgba(0,0,0,0.28)';
  c.beginPath(); c.ellipse(0, 22, 26, 7, 0, 0, Math.PI * 2); c.fill();

  c.globalAlpha = (opened && !hasCat) ? 0.42 : 1;

  if (kind === 0) { // Kardus Paket
    c.fillStyle = '#C88D52'; c.beginPath(); c.roundRect(-22, -12, 44, 32, 4); c.fill();
    c.strokeStyle = '#78350F'; c.lineWidth = 1.8; c.stroke();
    c.fillStyle = '#A66C36'; c.fillRect(-22, -12, 44, 7);
    c.fillStyle = '#FDE68A'; c.fillRect(-6, -12, 12, 22);
  } else if (kind === 1) { // Pot Monstera
    c.fillStyle = '#B8502D'; c.beginPath(); c.moveTo(-16, 2); c.lineTo(16, 2); c.lineTo(12, 20); c.lineTo(-12, 20); c.closePath(); c.fill();
    c.fillStyle = '#15803D'; c.beginPath(); c.arc(-10, -8, 11, 0, Math.PI * 2); c.arc(10, -8, 11, 0, Math.PI * 2); c.arc(0, -16, 12, 0, Math.PI * 2); c.fill();
  } else if (kind === 2) { // Keranjang Laundry
    c.fillStyle = '#38BDF8'; c.beginPath(); c.moveTo(-20, -10); c.lineTo(20, -10); c.lineTo(16, 20); c.lineTo(-16, 20); c.closePath(); c.fill();
    c.strokeStyle = '#0369A1'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = '#F472B6'; c.beginPath(); c.arc(-6, -12, 8, Math.PI, 0); c.fill();
    c.fillStyle = '#F8FAFC'; c.beginPath(); c.arc(7, -12, 9, Math.PI, 0); c.fill();
  } else if (kind === 3) { // Motor Parkir
    c.fillStyle = '#1E293B'; c.beginPath(); c.arc(-15, 13, 8, 0, Math.PI * 2); c.arc(15, 13, 8, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#DC2626'; c.beginPath(); c.roundRect(-22, -6, 44, 16, 6); c.fill();
    c.fillStyle = '#475569'; c.fillRect(-10, -14, 16, 8);
  } else if (kind === 4) { // Bangku Taman
    c.fillStyle = '#92400E'; c.fillRect(-26, -12, 52, 8); c.fillRect(-26, 0, 52, 8);
    c.fillStyle = '#334155'; c.fillRect(-20, 8, 5, 13); c.fillRect(15, 8, 5, 13);
  } else if (kind === 5) { // Semak Melati
    c.fillStyle = '#166534'; c.beginPath(); c.arc(-13, 4, 14, 0, Math.PI * 2); c.arc(13, 4, 14, 0, Math.PI * 2); c.arc(0, -6, 16, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FEF9C3'; [[-10,2],[8,-4],[0,8]].forEach(([fx,fy]) => { c.beginPath(); c.arc(fx, fy, 2.6, 0, Math.PI * 2); c.fill(); });
  } else if (kind === 6) { // Tong Air Biru
    c.fillStyle = '#1D4ED8'; c.beginPath(); c.roundRect(-16, -16, 32, 36, 7); c.fill();
    c.fillStyle = '#60A5FA'; c.beginPath(); c.ellipse(0, -16, 16, 5, 0, 0, Math.PI * 2); c.fill();
  } else if (kind === 7) { // Rak Sepatu
    c.fillStyle = '#78350F'; c.fillRect(-22, -12, 44, 5); c.fillRect(-22, 4, 44, 5); c.fillRect(-22, -12, 4, 32); c.fillRect(18, -12, 4, 32);
    c.fillStyle = '#F8FAFC'; c.fillRect(-14, -18, 12, 6); c.fillStyle = '#3B82F6'; c.fillRect(2, -2, 12, 6);
  } else { // Gerobak Kopi
    c.fillStyle = '#D97706'; c.beginPath(); c.roundRect(-22, -12, 44, 24, 4); c.fill();
    c.fillStyle = '#1E293B'; c.beginPath(); c.arc(-13, 15, 6, 0, Math.PI * 2); c.arc(13, 15, 6, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#FFFDF8'; c.fillRect(-16, -6, 32, 9);
  }

  // Subtle peeking orange ear hint right before/during rustle!
  if (!opened && hasCat && rustlePhase > 0) {
    c.fillStyle = '#F59E0B';
    c.beginPath(); c.moveTo(-7, -14); c.lineTo(-4, -24); c.lineTo(1, -14); c.fill();
  }

  // Si Oren leaps out happily when found!
  if (opened && hasCat) {
    c.globalAlpha = 1;
    c.translate(0, -18);
    c.fillStyle = '#F59E0B'; c.beginPath(); c.arc(0, 0, 17, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(-14,-8); c.lineTo(-9,-21); c.lineTo(-2,-12); c.fill();
    c.beginPath(); c.moveTo(14,-8); c.lineTo(9,-21); c.lineTo(2,-12); c.fill();
    c.fillStyle = '#111827'; c.beginPath(); c.arc(-5,-2,2.4,0,Math.PI*2); c.arc(5,-2,2.4,0,Math.PI*2); c.fill();
    c.strokeStyle = '#78350F'; c.lineWidth = 1.8; c.beginPath(); c.arc(0, 4, 4, 0, Math.PI); c.stroke();
  }
  c.restore();
}

function launchMiniGame(mgId, onCompleteCallback = null) {
  const cfg = MINIGAME_CATALOG.find(m => m.id === mgId) || MINIGAME_CATALOG[0];
  AudioSys.duckBGM = true;

  const controlsHTML = cfg.engine === 'sort'
    ? `<div class="mg-controls"><button class="btn btn-primary" id="mg-btn-l">&lt;-- ${cfg.leftLbl}</button><button class="btn btn-green" id="mg-btn-r">${cfg.rightLbl} --&gt;</button></div>`
    : cfg.engine === 'lane'
    ? `<div class="mg-controls"><button class="btn btn-primary" id="mg-btn-l">&lt;-- Kiri</button><button class="btn btn-primary" id="mg-btn-r">Kanan --&gt;</button></div>`
    : cfg.engine === 'gauge'
    ? `<div class="mg-controls"><button class="btn btn-primary" id="mg-btn-hit">KENCANGKAN / SETEL SEKARANG!</button></div>`
    : `<div id="mg-hide-hint" style="font-size:0.82em;color:var(--ink-soft);text-align:center;margin-top:6px;">${cfg.engine === 'hide' ? 'Ketuk objek di halaman untuk mencari Si Oren yang bersembunyi (maks 4 percobaan)!' : cfg.engine === 'catch' ? 'Geser jari / mouse di layar untuk menangkap barang!' : cfg.engine === 'whack' ? 'Ketuk cepat target di layar, hindari pengecoh!' : 'Perhatikan urutan cahaya & nada lalu ulangi!'}</div>`;

  const html = `
    <div class="mg-hud">
      <span class="tag blue">${cfg.type} · ${cfg.variant}</span>
      <span class="tag warn num" id="mg-stat-score">Skor 0 · Combo x1</span>
      <span class="tag good num" id="mg-stat-time">12.0s</span>
    </div>
    <canvas id="mg-canvas"></canvas>
    ${controlsHTML}`;
  openModal(`${cfg.type}`, html, '', true);

  const mc = document.getElementById('mg-canvas');
  const mctx = mc.getContext('2d');
  const rect = mc.getBoundingClientRect();
  const mdpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const MW = Math.max(280, Math.floor(rect.width)), MH = Math.max(260, Math.floor(rect.height));
  mc.width = Math.floor(MW * mdpr); mc.height = Math.floor(MH * mdpr);

  let score = 0, combo = 1, timeLeft = cfg.engine === 'hide' ? 25 : (cfg.engine === 'memory' || cfg.engine === 'gauge' ? 18 : 13);
  let running = true, rafId = 0, lastT = performance.now();
  let shakeTime = 0, catcherSquash = 0;
  const mgParts = [], mgFloats = [], flyingSorts = [];

  function mgSpark(x, y, col, n = 12) {
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n + Math.random() * 0.3, sp = 50 + Math.random() * 75;
      mgParts.push({ x, y, vx:Math.cos(a) * sp, vy:Math.sin(a) * sp - 20, col, life:0.55, r:3 + Math.random() * 2.5 });
    }
  }
  function mgPop(x, y, txt, col = '#FACC15') { mgFloats.push({ x, y, txt, col, life:0.9 }); }
  function triggerShake(dur = 0.14) { shakeTime = Math.max(shakeTime, dur); }

  function updateMGHud() {
    const sc = document.getElementById('mg-stat-score'), tm = document.getElementById('mg-stat-time');
    if (sc) sc.textContent = `Skor ${score} · Combo x${combo}`;
    if (tm) tm.textContent = `${Math.max(0, timeLeft).toFixed(1)}s`;
  }

  function finishMG(won = true) {
    if (!running) return;
    running = false; clearMiniGame();
    const mult = (G.promoTime > 0 ? 2 : 1) * Math.max(0.45, Math.min(2.5, 0.65 + score * 0.14));
    const moneyWon = Math.round(cfg.reward * mult);
    const repWon = Math.max(4, Math.round(cfg.rep * (won ? 1.2 : 0.5)));
    G.money += moneyWon; G.reputation += repWon;
    G.mgHighScores[cfg.id] = Math.max(G.mgHighScores[cfg.id] || 0, score);
    AudioSys.sfx(won ? 'levelup' : 'coin');
    showToast(`${cfg.type} selesai! Skor ${score} → +${fmtRp(moneyWon)} & +${repWon} Rep`, 'good');
    advanceMission('action', 1); saveGame();
    if (onCompleteCallback) onCompleteCallback(won, score, moneyWon);
    else closeModal();
  }

  // State per engine
  const catchS = { px:MW / 2, items:[], spawnT:0.15 };
  const whackS = { slots:Array.from({ length:9 }, () => ({ active:0, max:1, bad:false })), spawnT:0.15 };
  const sortS  = { queue:Array.from({ length:4 }, () => ({ side:Math.random() < 0.5 ? 0 : 1 })), beltOff:0 };
  const gaugeS = { pos:15, dir:1, zStart:36, zW:24, hits:0, need:cfg.hits || 3, wrenchAng:0 };
  const memS   = { seq:Array.from({ length:cfg.seqLen || 4 }, () => Math.floor(Math.random() * 4)), showing:true, showIdx:0, showT:0.55, inputIdx:0, lit:-1 };
  const memCols = ['#EF4444', '#22C55E', '#3B82F6', '#F59E0B'], memNotes = [330, 392, 440, 523.25];
  const laneS  = { lane:1, px:MW / 2, obs:[], spawnT:0.35, roadOff:0 };
  const hideLabels = ['Kardus', 'Pot Bunga', 'Laundry', 'Motor', 'Bangku', 'Semak', 'Tong Air', 'Rak Sepatu', 'Gerobak'];
  const hideS  = { catIdx:Math.floor(Math.random() * 9), tries:4, found:false, rustleT:2.2, rustlePhase:0, spots:Array.from({ length:9 }, (_, i) => ({ kind:i, opened:false, shake:0 })) };

  function getMGPt(e) { const r = mc.getBoundingClientRect(); return { x:((e.clientX - r.left) / r.width) * MW, y:((e.clientY - r.top) / r.height) * MH }; }

  const onPtrDown = e => {
    AudioSys.unlock();
    const pt = getMGPt(e);
    if (cfg.engine === 'catch') catchS.px = Math.max(38, Math.min(MW - 38, pt.x));
    else if (cfg.engine === 'whack') {
      const cw = MW / 3, ch = MH / 3, idx = Math.floor(pt.y / ch) * 3 + Math.floor(pt.x / cw);
      const sl = whackS.slots[idx];
      if (sl && sl.active > 0) {
        if (!sl.bad) {
          score += combo; AudioSys.sfx(cfg.sfxHit, combo); combo = Math.min(5, combo + 1);
          mgSpark(pt.x, pt.y, '#FACC15'); mgPop(pt.x, pt.y - 12, `+${combo - 1}`, '#4ADE80');
        } else {
          combo = 1; score = Math.max(0, score - 1); triggerShake(0.16);
          AudioSys.sfx(cfg.theme === 'rat' ? 'meow' : 'err');
          mgSpark(pt.x, pt.y, '#EF4444'); mgPop(pt.x, pt.y - 12, 'UPS!', '#F87171');
        }
        sl.active = 0; updateMGHud();
      }
    } else if (cfg.engine === 'memory' && !memS.showing) {
      const pad = (pt.y > MH / 2 ? 2 : 0) + (pt.x > MW / 2 ? 1 : 0);
      memS.lit = pad; AudioSys.tone(memNotes[pad], 0.18, 'triangle', 0.22);
      setTimeout(() => { if (memS.lit === pad) memS.lit = -1; }, 190);
      if (pad === memS.seq[memS.inputIdx]) {
        score += 2; combo++; memS.inputIdx++; mgSpark(pt.x, pt.y, memCols[pad]); mgPop(pt.x, pt.y, 'TEPAT!', '#4ADE80'); updateMGHud();
        if (memS.inputIdx >= memS.seq.length) { score += 5; finishMG(true); }
      } else {
        AudioSys.sfx('err'); triggerShake(0.18); combo = 1; memS.inputIdx = 0; memS.showing = true; memS.showIdx = 0; memS.showT = 0.5;
        mgPop(MW / 2, MH / 2, 'ULANGI!', '#F87171');
      }
    } else if (cfg.engine === 'lane') {
      laneS.lane = pt.x < MW / 2 ? Math.max(0, laneS.lane - 1) : Math.min(2, laneS.lane + 1);
      AudioSys.sfx('whoosh');
    } else if (cfg.engine === 'hide' && !hideS.found) {
      const cw = MW / 3, ch = MH / 3, idx = Math.floor(pt.y / ch) * 3 + Math.floor(pt.x / cw);
      const sp = hideS.spots[idx];
      if (sp && !sp.opened) {
        sp.opened = true; sp.shake = 0.35;
        const cx = (idx % 3) * cw + cw / 2, cy = Math.floor(idx / 3) * ch + ch / 2;
        if (idx === hideS.catIdx) {
          hideS.found = true; score = 4 + hideS.tries * 2; combo = hideS.tries + 1;
          AudioSys.sfx('meow'); mgSpark(cx, cy - 10, '#FACC15', 18); mgPop(cx, cy - 26, 'KETEMU MEONG!', '#4ADE80');
          const hEl = document.getElementById('mg-hide-hint'); if (hEl) hEl.textContent = `Ketemu! Si Oren bersembunyi di ${hideLabels[idx]}!`;
          updateMGHud();
          setTimeout(() => finishMG(true), 850);
        } else {
          hideS.tries--; AudioSys.sfx('whoosh'); mgSpark(cx, cy, '#94A3B8', 7);
          const dist = Math.abs(Math.floor(idx / 3) - Math.floor(hideS.catIdx / 3)) + Math.abs((idx % 3) - (hideS.catIdx % 3));
          const hEl = document.getElementById('mg-hide-hint');
          if (hideS.tries <= 0) {
            hideS.spots[hideS.catIdx].opened = true; hideS.found = true;
            mgPop(cx, cy - 14, 'KABUR!', '#F87171');
            if (hEl) hEl.textContent = `Si Oren kabur dari ${hideLabels[hideS.catIdx]}!`;
            setTimeout(() => finishMG(false), 850);
          } else {
            mgPop(cx, cy - 14, dist <= 1 ? 'DEKAT!' : 'KOSONG', dist <= 1 ? '#FACC15' : '#CBD5E1');
            if (hEl) hEl.textContent = dist <= 1 ? `Dekat sekali! Ada suara meong halus di sebelah sini (sisa ${hideS.tries} klik).` : `Kosong! Coba cari objek lain yang agak jauh (sisa ${hideS.tries} klik).`;
          }
          updateMGHud();
        }
      }
    }
  };
  const onPtrMove = e => { if (cfg.engine === 'catch' && (e.buttons > 0 || e.pointerType === 'touch')) catchS.px = Math.max(38, Math.min(MW - 38, getMGPt(e).x)); };
  mc.addEventListener('pointerdown', onPtrDown); mc.addEventListener('pointermove', onPtrMove);

  function handleSort(side) {
    const head = sortS.queue[0];
    const destX = side === 0 ? MW * 0.16 : MW * 0.84;
    flyingSorts.push({ x:MW / 2, y:MH - 66, tx:destX, ty:MH * 0.48, side:head.side, life:0.25 });
    if (head.side === side) {
      score += combo; AudioSys.sfx(cfg.sfxHit, combo); combo = Math.min(5, combo + 1);
      mgSpark(destX, MH * 0.48, '#4ADE80'); mgPop(destX, MH * 0.36, `x${combo - 1}!`, '#4ADE80');
    } else {
      combo = 1; timeLeft = Math.max(0.5, timeLeft - 1.5); triggerShake(0.16); AudioSys.sfx('err');
      mgPop(destX, MH * 0.36, 'SALAH!', '#F87171');
    }
    sortS.queue.shift(); sortS.queue.push({ side:Math.random() < 0.5 ? 0 : 1 }); updateMGHud();
  }

  const btnL = document.getElementById('mg-btn-l'), btnR = document.getElementById('mg-btn-r'), btnH = document.getElementById('mg-btn-hit');
  if (btnL && cfg.engine === 'sort') btnL.addEventListener('click', () => handleSort(0));
  if (btnR && cfg.engine === 'sort') btnR.addEventListener('click', () => handleSort(1));
  if (btnL && cfg.engine === 'lane') btnL.addEventListener('click', () => { laneS.lane = Math.max(0, laneS.lane - 1); AudioSys.sfx('whoosh'); });
  if (btnR && cfg.engine === 'lane') btnR.addEventListener('click', () => { laneS.lane = Math.min(2, laneS.lane + 1); AudioSys.sfx('whoosh'); });
  if (btnH && cfg.engine === 'gauge') btnH.addEventListener('click', () => {
    if (gaugeS.pos >= gaugeS.zStart && gaugeS.pos <= gaugeS.zStart + gaugeS.zW) {
      gaugeS.hits++; score += 3; combo++; gaugeS.wrenchAng = 0.7; triggerShake(0.1);
      AudioSys.sfx(cfg.sfxHit, combo);
      const sx = 24 + (MW - 48) * (gaugeS.pos / 100);
      mgSpark(sx, MH * 0.68, '#FACC15', 16); mgPop(sx, MH * 0.52, 'KLIK PAS!', '#4ADE80'); updateMGHud();
      if (gaugeS.hits >= gaugeS.need) finishMG(true);
      else gaugeS.zStart = 18 + Math.floor(Math.random() * 54);
    } else {
      combo = 1; timeLeft = Math.max(1, timeLeft - 1.8); triggerShake(0.18); AudioSys.sfx('err');
      mgPop(MW / 2, MH * 0.5, 'MELESET!', '#F87171');
    }
  });

  function stepMG(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    timeLeft -= dt; if (timeLeft <= 0) { finishMG(score >= 4); return; }
    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);
    if (catcherSquash > 0) catcherSquash = Math.max(0, catcherSquash - dt * 5);
    updateMGHud();

    mctx.setTransform(mdpr, 0, 0, mdpr, 0, 0);
    if (shakeTime > 0) mctx.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7);

    // Rich themed backdrop per engine
    const bgGrad = mctx.createLinearGradient(0, 0, 0, MH);
    bgGrad.addColorStop(0, cfg.engine === 'lane' ? '#26303D' : '#1A2433');
    bgGrad.addColorStop(1, cfg.engine === 'lane' ? '#1A2029' : '#111824');
    mctx.fillStyle = bgGrad; mctx.fillRect(0, 0, MW, MH);

    if (cfg.engine === 'catch') {
      // Wooden ceiling rafters / floor line
      mctx.fillStyle = '#3B2C22'; mctx.fillRect(0, 0, MW, 14);
      mctx.fillStyle = '#2A231E'; mctx.fillRect(0, MH - 18, MW, 18);
      catchS.spawnT -= dt * cfg.speed;
      if (catchS.spawnT <= 0) {
        catchS.spawnT = 0.5;
        catchS.items.push({ x:30 + Math.random() * (MW - 60), y:-16, vy:(135 + Math.random() * 55) * cfg.speed, bad:Math.random() < 0.28 });
      }
      drawCatcher(mctx, catchS.px, MH - 30, cfg.theme, catcherSquash);
      for (let i = catchS.items.length - 1; i >= 0; i--) {
        const it = catchS.items[i]; it.y += it.vy * dt;
        drawSpriteDrop(mctx, it.x, it.y, it.bad, cfg.theme);
        if (it.y > MH - 48 && it.y < MH - 12 && Math.abs(it.x - catchS.px) < 42) {
          catcherSquash = 1;
          if (!it.bad) {
            score += combo; AudioSys.sfx(cfg.sfxHit, combo); combo = Math.min(5, combo + 1);
            mgSpark(it.x, it.y, '#FACC15'); mgPop(it.x, it.y - 16, `+${combo - 1}`, '#4ADE80');
          } else {
            combo = 1; score = Math.max(0, score - 1); triggerShake(0.16); AudioSys.sfx('err');
            mgSpark(it.x, it.y, '#EF4444'); mgPop(it.x, it.y - 16, 'BAHAYA!', '#F87171');
          }
          catchS.items.splice(i, 1);
        } else if (it.y > MH + 20) catchS.items.splice(i, 1);
      }
    } else if (cfg.engine === 'whack') {
      whackS.spawnT -= dt * cfg.speed;
      if (whackS.spawnT <= 0) {
        whackS.spawnT = 0.55;
        const idx = Math.floor(Math.random() * 9);
        if (whackS.slots[idx].active <= 0) { const m = 1.35 / cfg.speed; whackS.slots[idx] = { active:m, max:m, bad:Math.random() < 0.25 }; }
      }
      const cw = MW / 3, ch = MH / 3;
      whackS.slots.forEach((sl, i) => {
        const cx = (i % 3) * cw + cw / 2, cy = Math.floor(i / 3) * ch + ch / 2;
        mctx.fillStyle = cfg.theme === 'cat' ? '#1B3826' : cfg.theme === 'mcb' ? '#27303F' : '#2E2620';
        mctx.beginPath(); mctx.roundRect(cx - cw * 0.42, cy - ch * 0.4, cw * 0.84, ch * 0.8, 12); mctx.fill();
        mctx.strokeStyle = 'rgba(255,255,255,0.12)'; mctx.lineWidth = 1.5; mctx.stroke();
        if (sl.active > 0) {
          sl.active -= dt;
          const lifeFrac = Math.min(1, (sl.max - sl.active) * 6);
          drawWhackSprite(mctx, cx, cy, sl.bad, cfg.theme, 0.5 + lifeFrac * 0.5);
        }
      });
    } else if (cfg.engine === 'sort') {
      sortS.beltOff = (sortS.beltOff + 90 * dt) % 24;
      // Moving conveyor belt with metallic rollers
      mctx.fillStyle = '#334155'; mctx.fillRect(MW * 0.34, 10, MW * 0.32, MH - 20);
      mctx.strokeStyle = '#64748B'; mctx.lineWidth = 2;
      for (let ry = 16 + sortS.beltOff; ry < MH - 12; ry += 24) {
        mctx.beginPath(); mctx.moveTo(MW * 0.35, ry); mctx.lineTo(MW * 0.65, ry); mctx.stroke();
      }
      // Left & Right Chutes
      mctx.fillStyle = '#1E3A5F'; mctx.beginPath(); mctx.roundRect(10, MH * 0.34, MW * 0.22, 82, 12); mctx.fill();
      mctx.fillStyle = '#1E4D38'; mctx.beginPath(); mctx.roundRect(MW * 0.78 - 10, MH * 0.34, MW * 0.22, 82, 12); mctx.fill();
      mctx.fillStyle = '#FFF'; mctx.font = 'bold 11px sans-serif'; mctx.textAlign = 'center';
      mctx.fillText(cfg.leftLbl, 10 + MW * 0.11, MH * 0.34 + 45);
      mctx.fillText(cfg.rightLbl, MW * 0.78 - 10 + MW * 0.11, MH * 0.34 + 45);
      sortS.queue.forEach((it, idx) => drawSortItem(mctx, MW / 2, MH - 56 - idx * 62, it.side, cfg.theme));
      for (let i = flyingSorts.length - 1; i >= 0; i--) {
        const fl = flyingSorts[i]; fl.life -= dt;
        const p = 1 - fl.life / 0.25;
        drawSortItem(mctx, fl.x + (fl.tx - fl.x) * p, fl.y + (fl.ty - fl.y) * p - Math.sin(p * Math.PI) * 28, fl.side, cfg.theme);
        if (fl.life <= 0) flyingSorts.splice(i, 1);
      }
    } else if (cfg.engine === 'gauge') {
      gaugeS.pos += gaugeS.dir * (82 + gaugeS.hits * 22) * cfg.speed * dt;
      if (gaugeS.pos >= 95) { gaugeS.pos = 95; gaugeS.dir = -1; }
      if (gaugeS.pos <= 5)  { gaugeS.pos = 5;  gaugeS.dir = 1; }
      if (gaugeS.wrenchAng > 0) gaugeS.wrenchAng = Math.max(0, gaugeS.wrenchAng - dt * 3.5);

      // Illustrated Mechanical Subject above the gauge (Brass Pipe / WiFi Router / Bike Gear)
      mctx.save(); mctx.translate(MW / 2, MH * 0.32);
      if (cfg.theme === 'wifi') {
        mctx.fillStyle = '#334155'; mctx.beginPath(); mctx.roundRect(-44, 6, 88, 22, 6); mctx.fill();
        mctx.strokeStyle = '#94A3B8'; mctx.lineWidth = 4;
        mctx.beginPath(); mctx.moveTo(-26, 6); mctx.lineTo(-36, -26); mctx.moveTo(26, 6); mctx.lineTo(36, -26); mctx.stroke();
        for (let w = 1; w <= gaugeS.hits + 1; w++) {
          mctx.strokeStyle = '#38BDF8'; mctx.lineWidth = 2.5;
          mctx.beginPath(); mctx.arc(0, -18, w * 11, Math.PI * 1.2, Math.PI * 1.8); mctx.stroke();
        }
      } else {
        // Brass pipe joint + rotating wrench!
        mctx.fillStyle = '#B45309'; mctx.fillRect(-75, -10, 150, 20);
        mctx.fillStyle = '#F59E0B'; mctx.beginPath(); mctx.roundRect(-18, -18, 36, 36, 5); mctx.fill();
        mctx.rotate(-gaugeS.wrenchAng);
        mctx.fillStyle = '#CBD5E1'; mctx.fillRect(-6, -42, 12, 34);
        mctx.beginPath(); mctx.arc(0, -10, 14, 0.3, Math.PI * 1.7); mctx.strokeStyle = '#CBD5E1'; mctx.lineWidth = 6; mctx.stroke();
      }
      mctx.restore();

      const bx = 24, bw = MW - 48, by = MH * 0.66;
      mctx.fillStyle = '#334155'; mctx.beginPath(); mctx.roundRect(bx, by, bw, 40, 20); mctx.fill();
      mctx.fillStyle = '#22C55E'; mctx.fillRect(bx + bw * (gaugeS.zStart / 100), by, bw * (gaugeS.zW / 100), 40);
      mctx.fillStyle = '#FACC15'; mctx.beginPath(); mctx.roundRect(bx + bw * (gaugeS.pos / 100) - 6, by - 6, 12, 52, 6); mctx.fill();
      mctx.fillStyle = '#FFF'; mctx.font = 'bold 13px sans-serif'; mctx.textAlign = 'center';
      mctx.fillText(`Progres perbaikan: ${gaugeS.hits} / ${gaugeS.need}`, MW / 2, MH * 0.9);
    } else if (cfg.engine === 'memory') {
      if (memS.showing) {
        memS.showT -= dt;
        if (memS.showT <= 0) {
          if (memS.showIdx < memS.seq.length) {
            memS.lit = memS.seq[memS.showIdx]; AudioSys.tone(memNotes[memS.lit], 0.22, 'triangle', 0.22);
            memS.showIdx++; memS.showT = 0.56;
          } else { memS.lit = -1; memS.showing = false; }
        }
      }
      for (let i = 0; i < 4; i++) {
        const x = (i % 2) * (MW / 2) + 14, y = Math.floor(i / 2) * (MH / 2) + 14, w = MW / 2 - 28, h = MH / 2 - 28;
        mctx.globalAlpha = memS.lit === i ? 1 : 0.45;
        mctx.fillStyle = memCols[i]; mctx.beginPath(); mctx.roundRect(x, y, w, h, 14); mctx.fill();
        mctx.strokeStyle = '#FFF'; mctx.lineWidth = memS.lit === i ? 3.5 : 1; mctx.stroke();
        mctx.globalAlpha = 1;
      }
      mctx.fillStyle = '#FFF'; mctx.font = 'bold 13px sans-serif'; mctx.textAlign = 'center';
      mctx.fillText(memS.showing ? 'PERHATIKAN URUTAN...' : `ULANGI (${memS.inputIdx}/${memS.seq.length})`, MW / 2, MH / 2 + 5);
    } else if (cfg.engine === 'lane') {
      // Top-Down Indonesian Street with green verges, sidewalks, moving dashes, cones & coins!
      const margin = 28, roadW = MW - margin * 2, lw = roadW / 3;
      mctx.fillStyle = '#2E6F40'; mctx.fillRect(0, 0, margin, MH); mctx.fillRect(MW - margin, 0, margin, MH);
      mctx.fillStyle = '#94A3B8'; mctx.fillRect(margin - 6, 0, 6, MH); mctx.fillRect(MW - margin, 0, 6, MH);
      laneS.roadOff = (laneS.roadOff + 240 * cfg.speed * dt) % 44;
      mctx.strokeStyle = 'rgba(255,255,255,0.45)'; mctx.lineWidth = 3; mctx.setLineDash([20, 24]); mctx.lineDashOffset = -laneS.roadOff;
      mctx.beginPath(); mctx.moveTo(margin + lw, 0); mctx.lineTo(margin + lw, MH); mctx.moveTo(margin + lw * 2, 0); mctx.lineTo(margin + lw * 2, MH); mctx.stroke(); mctx.setLineDash([]);

      laneS.spawnT -= dt * cfg.speed;
      if (laneS.spawnT <= 0) { laneS.spawnT = 0.54; laneS.obs.push({ lane:Math.floor(Math.random() * 3), y:-26, star:Math.random() < 0.48 }); }

      const targetPx = margin + laneS.lane * lw + lw / 2;
      laneS.px += (targetPx - laneS.px) * Math.min(1, dt * 16);
      const py = MH - 52;

      // Headlight beam
      mctx.fillStyle = cfg.theme === 'night' ? 'rgba(254,240,138,0.28)' : 'rgba(254,240,138,0.14)';
      mctx.beginPath(); mctx.moveTo(laneS.px - 8, py - 24); mctx.lineTo(laneS.px - 28, py - 95); mctx.lineTo(laneS.px + 28, py - 95); mctx.lineTo(laneS.px + 8, py - 24); mctx.closePath(); mctx.fill();
      // Top-down illustrated Ojol scooter + green helmet rider
      mctx.fillStyle = '#1E293B'; mctx.beginPath(); mctx.roundRect(laneS.px - 10, py - 26, 20, 48, 8); mctx.fill();
      mctx.fillStyle = '#16A34A'; mctx.beginPath(); mctx.roundRect(laneS.px - 14, py - 8, 28, 22, 8); mctx.fill();
      mctx.fillStyle = '#22C55E'; mctx.beginPath(); mctx.arc(laneS.px, py - 8, 10, 0, Math.PI * 2); mctx.fill();
      mctx.fillStyle = '#FFF'; mctx.fillRect(laneS.px - 6, py - 15, 12, 3); // visor

      for (let i = laneS.obs.length - 1; i >= 0; i--) {
        const o = laneS.obs[i]; o.y += 220 * cfg.speed * dt;
        const ox = margin + o.lane * lw + lw / 2;
        if (o.star) {
          // Golden Rupiah coin
          mctx.fillStyle = '#FACC15'; mctx.beginPath(); mctx.arc(ox, o.y, 15, 0, Math.PI * 2); mctx.fill();
          mctx.strokeStyle = '#B45309'; mctx.lineWidth = 2; mctx.stroke();
          mctx.fillStyle = '#78350F'; mctx.font = 'bold 11px sans-serif'; mctx.textAlign = 'center'; mctx.fillText('Rp', ox, o.y + 4);
        } else {
          // Red-white traffic cone
          mctx.fillStyle = '#EA580C'; mctx.beginPath(); mctx.moveTo(ox, o.y - 16); mctx.lineTo(ox + 15, o.y + 13); mctx.lineTo(ox - 15, o.y + 13); mctx.closePath(); mctx.fill();
          mctx.fillStyle = '#FFF'; mctx.fillRect(ox - 7, o.y - 2, 14, 5);
        }
        if (o.lane === laneS.lane && Math.abs(o.y - py) < 34) {
          if (o.star) { score += combo; AudioSys.sfx('coin'); combo = Math.min(5, combo + 1); mgSpark(ox, o.y, '#FACC15'); mgPop(ox, o.y - 14, `+${combo - 1}`, '#FACC15'); }
          else { combo = 1; score = Math.max(0, score - 2); triggerShake(0.2); AudioSys.sfx('horn'); mgSpark(ox, o.y, '#EF4444'); mgPop(ox, o.y - 14, 'REM!', '#F87171'); }
          laneS.obs.splice(i, 1);
        } else if (o.y > MH + 24) { if (!o.star) score += 1; laneS.obs.splice(i, 1); }
      }
    } else if (cfg.engine === 'hide') {
      // Cozy paved urban courtyard backdrop for hide-and-seek
      mctx.fillStyle = '#2B3442'; mctx.fillRect(0, 0, MW, MH);
      mctx.strokeStyle = 'rgba(255,255,255,0.06)'; mctx.lineWidth = 1;
      for (let gx = 0; gx < MW; gx += 44) { mctx.beginPath(); mctx.moveTo(gx, 0); mctx.lineTo(gx, MH); mctx.stroke(); }
      hideS.rustleT -= dt;
      if (hideS.rustleT <= 0 && !hideS.found) { hideS.rustlePhase = 0.65; hideS.rustleT = 2.6; AudioSys.sfx('whoosh'); }
      if (hideS.rustlePhase > 0) hideS.rustlePhase = Math.max(0, hideS.rustlePhase - dt);
      const cw = MW / 3, ch = MH / 3;
      hideS.spots.forEach((sp, i) => {
        if (sp.shake > 0) sp.shake = Math.max(0, sp.shake - dt);
        const cx = (i % 3) * cw + cw / 2, cy = Math.floor(i / 3) * ch + ch / 2 - 4;
        mctx.fillStyle = sp.opened ? 'rgba(15,23,42,0.35)' : 'rgba(255,255,255,0.06)';
        mctx.beginPath(); mctx.roundRect(cx - cw * 0.43, cy - ch * 0.38, cw * 0.86, ch * 0.84, 12); mctx.fill();
        drawHideObject(mctx, cx, cy, sp.kind, sp.opened, i === hideS.catIdx, sp.shake, i === hideS.catIdx ? hideS.rustlePhase : 0);
        mctx.fillStyle = sp.opened && i !== hideS.catIdx ? '#64748B' : '#E2E8F0';
        mctx.font = 'bold 10px sans-serif'; mctx.textAlign = 'center';
        mctx.fillText(sp.opened && i !== hideS.catIdx ? 'Kosong' : hideLabels[i], cx, cy + 33);
      });
    }

    // Particles & Floating Combo Texts
    for (let i = mgParts.length - 1; i >= 0; i--) {
      const p = mgParts[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 120 * dt; p.life -= dt;
      if (p.life <= 0) { mgParts.splice(i, 1); continue; }
      mctx.globalAlpha = Math.max(0, p.life); mctx.fillStyle = p.col; mctx.beginPath(); mctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); mctx.fill(); mctx.globalAlpha = 1;
    }
    for (let i = mgFloats.length - 1; i >= 0; i--) {
      const f = mgFloats[i]; f.y -= 36 * dt; f.life -= dt;
      if (f.life <= 0) { mgFloats.splice(i, 1); continue; }
      mctx.globalAlpha = Math.min(1, f.life * 2); mctx.font = 'bold 14px sans-serif'; mctx.textAlign = 'center';
      mctx.strokeStyle = '#111827'; mctx.lineWidth = 3; mctx.strokeText(f.txt, f.x, f.y);
      mctx.fillStyle = f.col; mctx.fillText(f.txt, f.x, f.y); mctx.globalAlpha = 1;
    }
    rafId = requestAnimationFrame(stepMG);
  }
  rafId = requestAnimationFrame(stepMG);
  activeMiniGameCleanup = () => { running = false; cancelAnimationFrame(rafId); mc.removeEventListener('pointerdown', onPtrDown); mc.removeEventListener('pointermove', onPtrMove); };
}
