// Juragan Kos v1.0 — 2.5D Isometric City Renderer (60 FPS, DPR-aware, 4 Architectural Districts, Living NPCs, Weather & Touch Camera)
(function (global) {
  'use strict';

  const GRID_W = 23;
  const GRID_H = 14;
  const MAIN_MAX_X = 13;
  const CANAL_X1 = 14;
  const CANAL_X2 = 15;
  const BRIDGE_Y1 = 6;
  const BRIDGE_Y2 = 7;
  const NBR_MIN_X = 16;

  // Base isometric tile dimensions (world units at zoom = 1)
  const TILE_W = 64;
  const TILE_H = 32;
  const HALF_W = TILE_W / 2;
  const HALF_H = TILE_H / 2;

  const MIN_ZOOM = 0.282;
  const MAX_ZOOM = 2.25;

  const BUILDING_LABELS = {
    kos_utama: 'Kos Utama',
    parkir_motor: 'Parkir',
    taman_gazebo: 'Taman',
    warkop: 'Warkop',
    laundry: 'Laundry',
    minimarket: 'Minimarket',
    pos_satpam: 'Pos Satpam',
    tps_genset: 'Genset'
  };

  let canvas = null;
  let ctx = null;
  let callbacks = {};
  let viewW = 960;
  let viewH = 540;
  let dpr = 1;

  // Camera state (world origin offset in screen pixels)
  const cam = {
    x: 0,
    y: 0,
    zoom: 1.0,
    tx: 0,
    ty: 0,
    tz: 1.0,
    initialized: false
  };

  // Edit mode & pointer state
  let editMode = false;
  let placingType = null;
  let hoverTile = null;
  let lastG = null;
  let animTime = 0;

  // Hitboxes cached each frame for accurate tall-building & neighbor clicking
  let buildingHitboxes = [];
  let neighborBannerBox = null;

  // Weather particles
  const rainDrops = [];
  const ripples = [];
  let lightningAlpha = 0;
  let lightningCooldown = 4.0;

  // Pointer / Touch tracking
  const activePointers = new Map();
  let isDragging = false;
  let dragMoved = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let lastDragX = 0;
  let lastDragY = 0;
  let pinchStartDist = 0;
  let pinchStartZoom = 1;
  let pinchMidX = 0;
  let pinchMidY = 0;

  // ---------------------------------------------------------------------------
  // Coordinate projection & color helpers
  // ---------------------------------------------------------------------------
  function isoToWorld(gx, gy) {
    return {
      x: (gx - gy) * HALF_W,
      y: (gx + gy) * HALF_H
    };
  }

  function gridToWorld(gx, gy, z) {
    const p = isoToWorld(gx, gy);
    return { x: p.x, y: p.y - (z || 0) };
  }

  function shadeColor(hex, pct) {
    const f = Math.abs(pct) > 1 ? pct / 100 : pct;
    return shadeHex(hex, f);
  }

  function worldToScreen(wx, wy) {
    return {
      x: wx * cam.zoom + cam.x,
      y: wy * cam.zoom + cam.y
    };
  }

  function isoToScreen(gx, gy, elev) {
    const w = isoToWorld(gx, gy);
    return {
      x: w.x * cam.zoom + cam.x,
      y: (w.y - (elev || 0)) * cam.zoom + cam.y
    };
  }

  function screenToIso(sx, sy) {
    const wx = (sx - cam.x) / cam.zoom;
    const wy = (sy - cam.y) / cam.zoom;
    const gx = (wx / HALF_W + wy / HALF_H) * 0.5;
    const gy = (wy / HALF_H - wx / HALF_W) * 0.5;
    return { gx, gy };
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#94A3B8').replace('#', '');
    const full = clean.length === 3
      ? clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2]
      : clean.padEnd(6, '0').slice(0, 6);
    const num = parseInt(full, 16);
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function shadeHex(hex, percent) {
    const { r, g, b } = hexToRgb(hex);
    const f = 1 + percent;
    const nr = Math.max(0, Math.min(255, Math.round(r * f)));
    const ng = Math.max(0, Math.min(255, Math.round(g * f)));
    const nb = Math.max(0, Math.min(255, Math.round(b * f)));
    return `rgb(${nr},${ng},${nb})`;
  }

  function isRoadTile(gx, gy) {
    // Main Island 2-lane avenues: y=6..7 and x=6..7
    if (gx >= 0 && gx <= MAIN_MAX_X) {
      return gy === BRIDGE_Y1 || gy === BRIDGE_Y2 || gx === 6 || gx === 7;
    }
    // Bridge across canal
    if (gx === CANAL_X1 || gx === CANAL_X2) {
      return gy === BRIDGE_Y1 || gy === BRIDGE_Y2;
    }
    // Neighbor Island road connecting from bridge
    if (gx >= NBR_MIN_X && gx < GRID_W) {
      return gy === BRIDGE_Y1 || gy === BRIDGE_Y2 || gx === 17;
    }
    return false;
  }

  function isSidewalkTile(gx, gy) {
    if (gx === CANAL_X1 || gx === CANAL_X2) return false;
    if (isRoadTile(gx, gy)) return false;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (let i = 0; i < dirs.length; i++) {
      const nx = gx + dirs[i][0];
      const ny = gy + dirs[i][1];
      if (nx >= 0 && nx < GRID_W && ny >= 0 && ny < GRID_H && isRoadTile(nx, ny)) {
        if ((gx <= MAIN_MAX_X && nx <= MAIN_MAX_X) || (gx >= NBR_MIN_X && nx >= NBR_MIN_X)) {
          return true;
        }
      }
    }
    return false;
  }

  function getDistrictTheme(districtId) {
    const list = global.JKData && global.JKData.DISTRICTS;
    if (list && list[districtId]) return list[districtId];
    if (list && list.kampus) return list.kampus;
    return {
      id: 'kampus',
      name: 'Kawasan Kampus',
      groundColor: '#DDE7D5',
      roadColor: '#475569',
      sidewalkColor: '#E2E8F0',
      kosWall: '#F8FAFC',
      kosWallSide: '#CBD5E1',
      kosRoof: '#C2410C',
      kosAccent: '#1D4ED8',
      landmarkName: 'Universitas Nusantara'
    };
  }

  function getTimePhase(hour) {
    const h = ((hour == null ? 9 : hour) % 24 + 24) % 24;
    if (h >= 5 && h < 9) return 'pagi';
    if (h >= 9 && h < 15) return 'siang';
    if (h >= 15 && h < 18) return 'sore';
    return 'malam';
  }

  function isNightHour(hour) {
    const h = ((hour == null ? 9 : hour) % 24 + 24) % 24;
    return h >= 18 || h < 6;
  }

  // ---------------------------------------------------------------------------
  // Isometric 2.5D primitive drawing helpers (all in world-space, scaled by ctx)
  // ---------------------------------------------------------------------------
  function drawIsoDiamond(gx, gy, w, h, fill, stroke, lineWidth) {
    const p0 = isoToWorld(gx, gy);
    const p1 = isoToWorld(gx + w, gy);
    const p2 = isoToWorld(gx + w, gy + h);
    const p3 = isoToWorld(gx, gy + h);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 1;
      ctx.stroke();
    }
  }

  // Draw an extruded 2.5D isometric box at grid (gx, gy) size (w, h), base z0, height dz
  function drawIsoBox(gx, gy, w, h, z0, dz, topColor, leftColor, rightColor, strokeColor) {
    const p0 = isoToWorld(gx, gy);
    const p1 = isoToWorld(gx + w, gy);
    const p2 = isoToWorld(gx + w, gy + h);
    const p3 = isoToWorld(gx, gy + h);

    // Left visible face (p3 -> p2)
    ctx.beginPath();
    ctx.moveTo(p3.x, p3.y - z0);
    ctx.lineTo(p2.x, p2.y - z0);
    ctx.lineTo(p2.x, p2.y - z0 - dz);
    ctx.lineTo(p3.x, p3.y - z0 - dz);
    ctx.closePath();
    ctx.fillStyle = leftColor;
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }

    // Right visible face (p2 -> p1)
    ctx.beginPath();
    ctx.moveTo(p2.x, p2.y - z0);
    ctx.lineTo(p1.x, p1.y - z0);
    ctx.lineTo(p1.x, p1.y - z0 - dz);
    ctx.lineTo(p2.x, p2.y - z0 - dz);
    ctx.closePath();
    ctx.fillStyle = rightColor;
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }

    // Top face
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y - z0 - dz);
    ctx.lineTo(p1.x, p1.y - z0 - dz);
    ctx.lineTo(p2.x, p2.y - z0 - dz);
    ctx.lineTo(p3.x, p3.y - z0 - dz);
    ctx.closePath();
    ctx.fillStyle = topColor;
    ctx.fill();
    if (strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  // Draw a quad on the left-facing wall (u in [0..1] along gx..gx+w, at gy+h)
  function drawLeftWallQuad(gx, gy, w, h, u0, u1, z0, z1, fill, stroke) {
    const a = isoToWorld(gx + w * u0, gy + h);
    const b = isoToWorld(gx + w * u1, gy + h);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - z0);
    ctx.lineTo(b.x, b.y - z0);
    ctx.lineTo(b.x, b.y - z1);
    ctx.lineTo(a.x, a.y - z1);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  // Draw a quad on the right-facing wall (v in [0..1] along gy+h..gy, at gx+w)
  function drawRightWallQuad(gx, gy, w, h, v0, v1, z0, z1, fill, stroke) {
    const a = isoToWorld(gx + w, gy + h * (1 - v0));
    const b = isoToWorld(gx + w, gy + h * (1 - v1));
    ctx.beginPath();
    ctx.moveTo(a.x, a.y - z0);
    ctx.lineTo(b.x, b.y - z0);
    ctx.lineTo(b.x, b.y - z1);
    ctx.lineTo(a.x, a.y - z1);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  // Draw a pyramidal / limasan hipped roof
  function drawLimasanRoof(gx, gy, w, h, zBase, roofH, roofColor, ridgeRatio) {
    const over = 0.08;
    const p0 = isoToWorld(gx - over, gy - over);
    const p1 = isoToWorld(gx + w + over, gy - over);
    const p2 = isoToWorld(gx + w + over, gy + h + over);
    const p3 = isoToWorld(gx - over, gy + h + over);

    const inset = ridgeRatio || 0.34;
    const r0 = isoToWorld(gx + w * inset, gy + h * inset);
    const r1 = isoToWorld(gx + w * (1 - inset), gy + h * inset);
    const r2 = isoToWorld(gx + w * (1 - inset), gy + h * (1 - inset));
    const r3 = isoToWorld(gx + w * inset, gy + h * (1 - inset));

    // Back-left slope
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y - zBase);
    ctx.lineTo(p1.x, p1.y - zBase);
    ctx.lineTo(r1.x, r1.y - zBase - roofH);
    ctx.lineTo(r0.x, r0.y - zBase - roofH);
    ctx.closePath();
    ctx.fillStyle = shadeHex(roofColor, 0.08);
    ctx.fill();

    // Back-right slope
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y - zBase);
    ctx.lineTo(p3.x, p3.y - zBase);
    ctx.lineTo(r3.x, r3.y - zBase - roofH);
    ctx.lineTo(r0.x, r0.y - zBase - roofH);
    ctx.closePath();
    ctx.fillStyle = shadeHex(roofColor, -0.05);
    ctx.fill();

    // Front-left slope
    ctx.beginPath();
    ctx.moveTo(p3.x, p3.y - zBase);
    ctx.lineTo(p2.x, p2.y - zBase);
    ctx.lineTo(r2.x, r2.y - zBase - roofH);
    ctx.lineTo(r3.x, r3.y - zBase - roofH);
    ctx.closePath();
    ctx.fillStyle = roofColor;
    ctx.fill();
    ctx.strokeStyle = shadeHex(roofColor, -0.25);
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Front-right slope
    ctx.beginPath();
    ctx.moveTo(p2.x, p2.y - zBase);
    ctx.lineTo(p1.x, p1.y - zBase);
    ctx.lineTo(r1.x, r1.y - zBase - roofH);
    ctx.lineTo(r2.x, r2.y - zBase - roofH);
    ctx.closePath();
    ctx.fillStyle = shadeHex(roofColor, -0.18);
    ctx.fill();
    ctx.strokeStyle = shadeHex(roofColor, -0.3);
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Top ridge cap
    ctx.beginPath();
    ctx.moveTo(r0.x, r0.y - zBase - roofH);
    ctx.lineTo(r1.x, r1.y - zBase - roofH);
    ctx.lineTo(r2.x, r2.y - zBase - roofH);
    ctx.lineTo(r3.x, r3.y - zBase - roofH);
    ctx.closePath();
    ctx.fillStyle = shadeHex(roofColor, 0.14);
    ctx.fill();
  }

  function drawRoundedRect(x, y, w, h, r) {
    const rad = Math.min(r, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function drawWorldLabel(wx, wy, text, bgColor, textColor, dotColor) {
    ctx.save();
    ctx.font = '600 10px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    const tw = ctx.measureText(text).width;
    const dotSpace = dotColor ? 11 : 0;
    const padX = 7;
    const boxW = tw + padX * 2 + dotSpace;
    const boxH = 18;
    const bx = wx - boxW * 0.5;
    const by = wy - boxH;

    drawRoundedRect(bx, by, boxW, boxH, 9);
    ctx.fillStyle = bgColor || 'rgba(15, 23, 42, 0.82)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    if (dotColor) {
      ctx.beginPath();
      ctx.arc(bx + padX + 3.5, by + boxH * 0.5, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = dotColor;
      ctx.fill();
    }

    ctx.fillStyle = textColor || '#F8FAFC';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + padX + dotSpace, by + boxH * 0.5 + 0.5);
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Background skyline & district landmark silhouettes
  // ---------------------------------------------------------------------------
  function drawSkyAndBackdrop(mainTheme, hour, weather) {
    const phase = getTimePhase(hour);
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);

    if (phase === 'pagi') {
      grad.addColorStop(0, '#7DD3FC');
      grad.addColorStop(0.55, '#BAE6FD');
      grad.addColorStop(1, '#FEF3C7');
    } else if (phase === 'siang') {
      grad.addColorStop(0, '#38BDF8');
      grad.addColorStop(0.6, '#BAE6FD');
      grad.addColorStop(1, '#E0F2FE');
    } else if (phase === 'sore') {
      grad.addColorStop(0, '#1E3A8A');
      grad.addColorStop(0.45, '#C2410C');
      grad.addColorStop(1, '#FDE68A');
    } else {
      grad.addColorStop(0, '#020617');
      grad.addColorStop(0.55, '#0F172A');
      grad.addColorStop(1, '#1E293B');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Cloud wash for overcast / rain / storm
    if (weather === 'mendung' || weather === 'hujan' || weather === 'badai') {
      ctx.fillStyle = weather === 'badai'
        ? 'rgba(15, 23, 42, 0.45)'
        : weather === 'hujan'
          ? 'rgba(30, 41, 59, 0.30)'
          : 'rgba(71, 85, 105, 0.22)';
      ctx.fillRect(0, 0, viewW, viewH);
    }

    // Subtle stars at night when clear
    if (phase === 'malam' && weather === 'cerah') {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
      for (let i = 0; i < 34; i++) {
        const sx = ((i * 197 + 43) % 1000) / 1000 * viewW;
        const sy = ((i * 97 + 19) % 1000) / 1000 * (viewH * 0.32);
        const r = (i % 3 === 0) ? 1.5 : 1.0;
        const twinkle = 0.55 + 0.45 * Math.sin(animTime * 2.1 + i);
        ctx.globalAlpha = twinkle;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // Distant district skyline silhouette in world-back
    drawDistrictHorizon(mainTheme, phase);
  }

  function drawDistrictHorizon(theme, phase) {
    const night = phase === 'malam';
    const baseSil = night ? 'rgba(15, 23, 42, 0.65)' : 'rgba(51, 65, 85, 0.16)';
    const accentSil = night ? 'rgba(30, 41, 59, 0.75)' : 'rgba(71, 85, 105, 0.22)';
    const baseY = Math.min(viewH * 0.28, 170);

    ctx.save();
    ctx.fillStyle = baseSil;

    if (theme.id === 'cbd') {
      // Modern skyscrapers silhouette
      const towers = [
        [0.06, 54, 110], [0.13, 42, 145], [0.20, 60, 95], [0.30, 46, 165],
        [0.42, 52, 120], [0.66, 48, 150], [0.75, 62, 105], [0.85, 44, 132]
      ];
      towers.forEach(([rx, w, h], idx) => {
        const x = rx * viewW;
        ctx.fillStyle = idx % 2 === 0 ? baseSil : accentSil;
        ctx.fillRect(x, baseY - h * 0.55, w, h * 0.55 + 40);
        if (night) {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
          for (let wy = baseY - h * 0.5 + 8; wy < baseY; wy += 12) {
            for (let wx = x + 6; wx < x + w - 8; wx += 10) {
              if ((wx + wy + idx) % 3 !== 0) ctx.fillRect(wx, wy, 4, 5);
            }
          }
        }
      });
    } else if (theme.id === 'industri') {
      // Sawtooth factory roofs & clean smokestacks
      for (let i = 0; i < 6; i++) {
        const x = (0.05 + i * 0.16) * viewW;
        ctx.fillStyle = baseSil;
        ctx.beginPath();
        ctx.moveTo(x, baseY + 25);
        ctx.lineTo(x, baseY - 35);
        ctx.lineTo(x + 36, baseY - 15);
        ctx.lineTo(x + 36, baseY - 35);
        ctx.lineTo(x + 72, baseY - 15);
        ctx.lineTo(x + 72, baseY + 25);
        ctx.closePath();
        ctx.fill();
        if (i % 2 === 0) {
          ctx.fillStyle = accentSil;
          ctx.fillRect(x + 54, baseY - 70, 10, 55);
        }
      }
    } else if (theme.id === 'heritage') {
      // Pendopo & temple-like limasan silhouette + hills
      ctx.beginPath();
      ctx.moveTo(0, baseY + 30);
      ctx.quadraticCurveTo(viewW * 0.25, baseY - 52, viewW * 0.5, baseY - 10);
      ctx.quadraticCurveTo(viewW * 0.78, baseY - 60, viewW, baseY + 18);
      ctx.lineTo(viewW, baseY + 40);
      ctx.lineTo(0, baseY + 40);
      ctx.closePath();
      ctx.fill();

      // Pendopo roof centerpiece
      const cx = viewW * 0.5;
      ctx.fillStyle = accentSil;
      ctx.beginPath();
      ctx.moveTo(cx - 58, baseY - 12);
      ctx.lineTo(cx - 20, baseY - 46);
      ctx.lineTo(cx + 20, baseY - 46);
      ctx.lineTo(cx + 58, baseY - 12);
      ctx.closePath();
      ctx.fill();
    } else {
      // Kampus: academic clocktower & low modern wings
      const cx = viewW * 0.22;
      ctx.fillStyle = accentSil;
      ctx.fillRect(cx - 55, baseY - 30, 110, 50);
      ctx.fillRect(cx - 14, baseY - 76, 28, 60);
      ctx.beginPath();
      ctx.moveTo(cx - 18, baseY - 76);
      ctx.lineTo(cx, baseY - 96);
      ctx.lineTo(cx + 18, baseY - 76);
      ctx.closePath();
      ctx.fill();

      const rx = viewW * 0.76;
      ctx.fillStyle = baseSil;
      ctx.fillRect(rx - 65, baseY - 34, 130, 54);
    }

    // Subtle landmark badge top-left of horizon
    if (theme.landmarkName) {
      ctx.font = '600 11px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
      ctx.fillStyle = night ? 'rgba(226, 232, 240, 0.45)' : 'rgba(15, 23, 42, 0.35)';
      ctx.textAlign = 'center';
      ctx.fillText(theme.landmarkName, viewW * 0.5, Math.max(24, baseY - 54));
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Terrain, Canal Water, Bridge, and Island Slabs
  // ---------------------------------------------------------------------------
  function drawIslandsAndCanal(mainTheme, nbrTheme, night) {
    // 1. Massive Main Coastal Peninsula Slab (x: -9..13, y: -7..15 -> 23x23 tiles!)
    drawIslandSlab(-9, -7, 23, 23, 28, '#9A8262', '#756147');

    // 2. Expanded Neighbor Resort Island Slab (x: 16..25, y: -3..15 -> 10x19 tiles!)
    drawIslandSlab(16, -3, 10, 19, 28, '#9A8262', '#756147');

    // 3. Golden Sand Shoreline / Tepi Damai Beach Strip along southern edge (y: 15..16.2)
    drawIsoDiamond(-9, 15, 23, 1.35, night ? '#645A48' : '#F3DFB6', '#D4BA8B', 1);
    drawIsoDiamond(16, 15, 10, 1.35, night ? '#645A48' : '#F3DFB6', '#D4BA8B', 1);

    // 4. Deep Canal Water between Main Peninsula and Neighbor Island (x: 14..15, y: -7..17)
    drawCanalWater(night);

    // 5. Render Outer Metropolis Ground Blocks (fast batch polygons for 60 FPS!)
    // North District (Blok B Perkantoran & Apartemen: x:-9..13, y:-7..-1)
    drawIsoDiamond(-9, -7, 23, 7, night ? '#26313E' : shadeHex(mainTheme.groundColor, -0.05), 'rgba(15,23,42,0.08)', 1);
    // West District (Blok C Perumahan, Sekolah & SPBU: x:-9..-1, y:0..15)
    drawIsoDiamond(-9, 0, 9, 15, night ? '#243038' : shadeHex(mainTheme.groundColor, -0.03), 'rgba(15,23,42,0.08)', 1);
    // South Promenade Strip (Tepi Damai: x:0..13, y:14..15)
    drawIsoDiamond(0, 14, 14, 1, night ? '#334155' : '#E2E8F0', '#94A3B8', 1);
    // Neighbor Island Expansion Perimeter
    drawIsoDiamond(16, -3, 10, 18, night ? '#25333A' : nbrTheme.groundColor, 'rgba(15,23,42,0.08)', 1);

    // 6. Extended Metropolitan Boulevards & Ring Roads (crisp asphalt + white dashed lane markings)
    const roadFill = night ? '#1E293B' : mainTheme.roadColor;
    const swFill = night ? '#334155' : mainTheme.sidewalkColor;
    // Extended West-East Avenue (x: -9..0, y: 6..7)
    drawIsoDiamond(-9, 5.7, 9, 2.6, swFill, null, 0);
    drawIsoDiamond(-9, 6, 9, 2, roadFill, null, 0);
    // Extended North-South Avenue (x: 6..7, y: -7..0)
    drawIsoDiamond(5.7, -7, 2.6, 7, swFill, null, 0);
    drawIsoDiamond(6, -7, 2, 7, roadFill, null, 0);
    // Outer Northern Ring Road (x: -9..13, y: -1.5..-0.5)
    drawIsoDiamond(-9, -1.6, 23, 1.2, roadFill, null, 0);
    // Outer Western Avenue (x: -2.2..-1.0, y: -7..15)
    drawIsoDiamond(-2.2, -7, 1.2, 22, roadFill, null, 0);

    // 7. Detailed Core Playable Tiles (Main 0..13 & Neighbor 16..22)
    for (let gy = 0; gy < GRID_H; gy++) {
      for (let gx = 0; gx < GRID_W; gx++) {
        if (gx === CANAL_X1 || gx === CANAL_X2) continue;
        const theme = gx <= MAIN_MAX_X ? mainTheme : nbrTheme;
        const road = isRoadTile(gx, gy);
        const sidewalk = isSidewalkTile(gx, gy);
        let fill = theme.groundColor;
        if (road) fill = theme.roadColor;
        else if (sidewalk) fill = theme.sidewalkColor;
        else if ((gx + gy) % 2 === 1) fill = shadeHex(theme.groundColor, -0.025);
        drawIsoDiamond(gx, gy, 1, 1, fill, 'rgba(15, 23, 42, 0.05)', 0.6);
        if (road) drawRoadMarkings(gx, gy);
      }
    }

    // 8. Grand Twin-Tower Suspension Bridge (Jembatan Kepulauan)
    drawCanalBridge(mainTheme, night);
    // Suspension bridge twin towers & golden cables!
    const tL = gridToWorld(14.3, 6.0, 0), tR = gridToWorld(15.7, 6.0, 0);
    ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(tL.x, tL.y); ctx.lineTo(tL.x, tL.y - 44); ctx.moveTo(tR.x, tR.y); ctx.lineTo(tR.x, tR.y - 44); ctx.stroke();
    ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tL.x - 24, tL.y - 4); ctx.quadraticCurveTo(tL.x - 10, tL.y - 24, tL.x, tL.y - 42);
    ctx.quadraticCurveTo((tL.x + tR.x) * 0.5, tL.y - 16, tR.x, tR.y - 42);
    ctx.quadraticCurveTo(tR.x + 10, tR.y - 24, tR.x + 24, tR.y - 4);
    ctx.stroke();

    // 9. Streetlamps along main avenue
    drawStreetLamps(night);

    // 10. Waterfront Wooden Pier & 3 Stilt Cottages over Southern Ocean (Tepi Damai!)
    const cottCoords = [{ x: 1, y: 17.2, lbl: 'Cottage 1' }, { x: 4.5, y: 17.5, lbl: 'Cottage 2' }, { x: 8, y: 17.2, lbl: 'Cottage 3' }];
    for (let c = 0; c < cottCoords.length; c++) {
      const ct = cottCoords[c];
      // Pier walkway
      drawIsoDiamond(ct.x + 0.6, 15.8, 0.4, 1.5, '#92400E', '#78350F', 0.8);
      // Stilt deck
      drawIsoBox(ct.x, ct.y, 1.8, 1.4, 2, 3, '#D6B88D', '#92400E', '#78350F', '#451A03');
      // Cottage cabin + limasan roof
      drawIsoBox(ct.x + 0.2, ct.y + 0.2, 1.4, 1.0, 5, 14, '#FFFDF7', '#FEF3C7', '#E7DCCB', '#78350F');
      drawLimasanRoof(ct.x + 0.1, ct.y + 0.1, 1.6, 1.2, 19, 10, '#0F766E', 0.35);
    }
  }

  function drawIslandSlab(gx, gy, w, h, depth, leftCol, rightCol) {
    const p1 = isoToWorld(gx + w, gy);
    const p2 = isoToWorld(gx + w, gy + h);
    const p3 = isoToWorld(gx, gy + h);

    // Left cliff edge
    ctx.beginPath();
    ctx.moveTo(p3.x, p3.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p2.x, p2.y + depth);
    ctx.lineTo(p3.x, p3.y + depth);
    ctx.closePath();
    ctx.fillStyle = leftCol;
    ctx.fill();

    // Right cliff edge
    ctx.beginPath();
    ctx.moveTo(p2.x, p2.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p1.x, p1.y + depth);
    ctx.lineTo(p2.x, p2.y + depth);
    ctx.closePath();
    ctx.fillStyle = rightCol;
    ctx.fill();
  }

  function drawCanalWater(night) {
    const waterDrop = 6;
    const p0 = isoToWorld(CANAL_X1, 0);
    const p1 = isoToWorld(CANAL_X2 + 1, 0);
    const p2 = isoToWorld(CANAL_X2 + 1, GRID_H);
    const p3 = isoToWorld(CANAL_X1, GRID_H);

    // Canal bank walls
    const bankL0 = isoToWorld(CANAL_X1, 0);
    const bankL1 = isoToWorld(CANAL_X1, GRID_H);
    ctx.beginPath();
    ctx.moveTo(bankL0.x, bankL0.y);
    ctx.lineTo(bankL1.x, bankL1.y);
    ctx.lineTo(bankL1.x, bankL1.y + waterDrop + 18);
    ctx.lineTo(bankL0.x, bankL0.y + waterDrop + 18);
    ctx.closePath();
    ctx.fillStyle = '#475569';
    ctx.fill();

    // Water surface
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y + waterDrop);
    ctx.lineTo(p1.x, p1.y + waterDrop);
    ctx.lineTo(p2.x, p2.y + waterDrop);
    ctx.lineTo(p3.x, p3.y + waterDrop);
    ctx.closePath();
    ctx.fillStyle = night ? '#0C4A6E' : '#0284C7';
    ctx.fill();

    // Animated water shimmer lines
    ctx.strokeStyle = night ? 'rgba(125, 211, 252, 0.25)' : 'rgba(224, 242, 254, 0.45)';
    ctx.lineWidth = 1.3;
    for (let i = 0; i < 12; i++) {
      const flowY = ((i * 1.25 + animTime * 0.45) % (GRID_H - 0.8)) + 0.4;
      const laneX = CANAL_X1 + 0.45 + (i % 2) * 1.05;
      const a = isoToWorld(laneX, flowY);
      const b = isoToWorld(laneX, flowY + 0.55);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y + waterDrop);
      ctx.lineTo(b.x, b.y + waterDrop);
      ctx.stroke();
    }
  }

  function drawRoadMarkings(gx, gy) {
    ctx.save();
    ctx.strokeStyle = 'rgba(248, 250, 252, 0.48)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);

    // Horizontal road centerline between y=6 and y=7
    if (gy === BRIDGE_Y1 && !(gx === 6 || gx === 7)) {
      const a = isoToWorld(gx + 0.15, gy + 1);
      const b = isoToWorld(gx + 0.85, gy + 1);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    // Vertical road centerline between x=6 and x=7 on main island
    if (gx === 6 && gy !== BRIDGE_Y1 && gy !== BRIDGE_Y2) {
      const a = isoToWorld(gx + 1, gy + 0.15);
      const b = isoToWorld(gx + 1, gy + 0.85);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCanalBridge(theme, night) {
    // Bridge deck (x: 14..16, y: 6..8) slightly elevated
    drawIsoBox(CANAL_X1, BRIDGE_Y1, 2, 2, -2, 4, theme.roadColor, '#64748B', '#475569', 'rgba(15,23,42,0.2)');

    // Center dashed line across bridge
    ctx.save();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 4]);
    const c0 = isoToWorld(CANAL_X1 + 0.08, BRIDGE_Y2);
    const c1 = isoToWorld(CANAL_X2 + 0.92, BRIDGE_Y2);
    ctx.beginPath();
    ctx.moveTo(c0.x, c0.y - 2.5);
    ctx.lineTo(c1.x, c1.y - 2.5);
    ctx.stroke();
    ctx.restore();

    // Bridge railings (top side y=6 and bottom side y=8)
    const drawRail = (ry) => {
      const a = isoToWorld(CANAL_X1, ry);
      const b = isoToWorld(CANAL_X2 + 1, ry);
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y - 10);
      ctx.lineTo(b.x, b.y - 10);
      ctx.stroke();

      for (let i = 0; i <= 4; i++) {
        const px = CANAL_X1 + i * 0.5;
        const pt = isoToWorld(px, ry);
        ctx.strokeStyle = '#94A3B8';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y - 2);
        ctx.lineTo(pt.x, pt.y - 11);
        ctx.stroke();
      }
    };
    drawRail(BRIDGE_Y1 + 0.06);
    drawRail(BRIDGE_Y2 + 0.94);

    // Two bridge lamp posts
    [
      { x: 14.2, y: 6.08 },
      { x: 15.8, y: 7.92 }
    ].forEach(lp => {
      const pt = isoToWorld(lp.x, lp.y);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y - 2);
      ctx.lineTo(pt.x, pt.y - 24);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(pt.x, pt.y - 25, 2.8, 0, Math.PI * 2);
      ctx.fillStyle = night ? '#FEF08A' : '#E2E8F0';
      ctx.fill();

      if (night) {
        const glow = ctx.createRadialGradient(pt.x, pt.y - 25, 1, pt.x, pt.y - 25, 22);
        glow.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
        glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y - 25, 22, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  function drawStreetLamps(night) {
    const spots = [
      { x: 5.9, y: 5.9 }, { x: 8.1, y: 5.9 },
      { x: 5.9, y: 8.1 }, { x: 11.5, y: 5.9 },
      { x: 2.5, y: 8.1 }, { x: 16.9, y: 5.9 }
    ];
    spots.forEach(s => {
      const pt = isoToWorld(s.x, s.y);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y);
      ctx.lineTo(pt.x, pt.y - 20);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(pt.x, pt.y - 21, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = night ? '#FDE047' : '#CBD5E1';
      ctx.fill();

      if (night) {
        const glow = ctx.createRadialGradient(pt.x, pt.y - 21, 1, pt.x, pt.y - 21, 18);
        glow.addColorStop(0, 'rgba(253, 224, 71, 0.42)');
        glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y - 21, 18, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  // ---------------------------------------------------------------------------
  // Building Renderers (Main Kos, Support Buildings, Neighbor Kos)
  // ---------------------------------------------------------------------------
  function recordBuildingHitbox(building, gx, gy, w, h, totalH) {
    const p0 = isoToWorld(gx, gy);
    const p1 = isoToWorld(gx + w, gy);
    const p2 = isoToWorld(gx + w, gy + h);
    const p3 = isoToWorld(gx, gy + h);
    const minX = Math.min(p0.x, p1.x, p2.x, p3.x);
    const maxX = Math.max(p0.x, p1.x, p2.x, p3.x);
    const minY = Math.min(p0.y, p1.y, p2.y, p3.y) - totalH;
    const maxY = Math.max(p0.y, p1.y, p2.y, p3.y);
    buildingHitboxes.push({
      building,
      minX,
      maxX,
      minY,
      maxY,
      depth: gx + gy + w + h
    });
  }

  function drawKosBuilding(opts) {
    const gx = opts.gx, gy = opts.gy;
    const unlockedFloors = Math.max(1, opts.floors || 1);
    const totalShownFloors = opts.isNeighbor ? unlockedFloors : Math.max(4, unlockedFloors);
    const floorH = 26;
    const w = 2.6, h = 2.0;
    const wallBase = opts.wallColor || '#A7D7C5';
    const wallLeft = shadeColor(wallBase, -12);
    const wallRight = shadeColor(wallBase, -24);
    const roofCol = opts.roofColor || '#D9532F';
    const night = opts.night;

    // Ground concrete plinth & green lawn apron
    drawIsoDiamond(gx - 0.15, gy - 0.15, w + 0.3, h + 0.3, '#CBD5E1', '#94A3B8', 1);

    for (let f = 0; f < totalShownFloors; f++) {
      const z0 = f * floorH;
      const locked = !opts.isNeighbor && (f >= unlockedFloors);
      const cTop = locked ? '#94A3B8' : '#E2E8F0';
      const cLeft = locked ? '#7D9B93' : wallLeft;
      const cRight = locked ? '#69857D' : wallRight;

      // Main floor slab + walls
      drawIsoBox(gx, gy, w, h, z0, floorH, cTop, cLeft, cRight, '#334155');

      // Balcony railing along right-front face
      const b1 = gridToWorld(gx, gy + h, z0 + 9);
      const b2 = gridToWorld(gx + w, gy + h, z0 + 9);
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(b1.x, b1.y); ctx.lineTo(b2.x, b2.y); ctx.stroke();
      for (let r = 0; r <= 8; r++) {
        const t = r / 8;
        const pTop = gridToWorld(gx + w * t, gy + h, z0 + 9);
        const pBot = gridToWorld(gx + w * t, gy + h, z0 + 1);
        ctx.beginPath(); ctx.moveTo(pTop.x, pTop.y); ctx.lineTo(pBot.x, pBot.y); ctx.stroke();
      }

      // External concrete staircase on left side (like reference image_e41245.png!)
      const st1 = gridToWorld(gx - 0.25, gy + 0.2, z0);
      const st2 = gridToWorld(gx - 0.25, gy + h - 0.2, z0 + floorH);
      ctx.strokeStyle = '#64748B'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(st1.x, st1.y); ctx.lineTo(st2.x, st2.y); ctx.stroke();
      ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(st1.x, st1.y - 7); ctx.lineTo(st2.x, st2.y - 7); ctx.stroke();

      // 3 room bays along the front-right wall (doors + windows)
      for (let bay = 0; bay < 3; bay++) {
        const u0 = 0.08 + bay * 0.30;
        const uDoor = u0 + 0.16;
        // Window
        drawRightWallQuad(gx, gy, w, h, u0, u0 + 0.13, z0 + 8, z0 + 20, locked ? '#334155' : (night ? '#FDE68A' : '#E0F2FE'), '#1E293B');
        // Door
        drawRightWallQuad(gx, gy, w, h, uDoor, uDoor + 0.09, z0 + 2, z0 + 20, locked ? '#475569' : '#7C2D12', '#1E293B');

        if (locked) {
          // Crossed wooden planks X over locked windows (exact reference detail!)
          const wa = gridToWorld(gx + w * u0, gy + h, z0 + 20);
          const wb = gridToWorld(gx + w * (u0 + 0.13), gy + h, z0 + 8);
          const wc = gridToWorld(gx + w * u0, gy + h, z0 + 8);
          const wd = gridToWorld(gx + w * (u0 + 0.13), gy + h, z0 + 20);
          ctx.strokeStyle = '#78350F'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(wa.x, wa.y); ctx.lineTo(wb.x, wb.y); ctx.moveTo(wc.x, wc.y); ctx.lineTo(wd.x, wd.y); ctx.stroke();
        } else {
          // Live cutaway activity inside unlocked rooms: bed + animated moving resident silhouette!
          const actShift = Math.sin((animTime || 0) * 1.8 + f * 2.1 + bay * 1.7) * 2.6;
          const bedP = gridToWorld(gx + w * (u0 + 0.06), gy + h, z0 + 10);
          ctx.fillStyle = '#D9532F';
          ctx.fillRect(bedP.x - 5, bedP.y - 1.5, 9, 4);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(bedP.x - 5, bedP.y - 1.5, 3, 2.5);
          // Animated tiny resident moving inside room
          const resP = gridToWorld(gx + w * (u0 + 0.07), gy + h, z0 + 14);
          ctx.fillStyle = ['#1D4ED8', '#0F766E', '#B45309', '#9F1239'][(f + bay) % 4];
          ctx.fillRect(resP.x - 2 + actShift, resP.y - 3, 4, 5);
          ctx.beginPath(); ctx.arc(resP.x + actShift, resP.y - 5, 2.1, 0, Math.PI * 2);
          ctx.fillStyle = '#E8BA94'; ctx.fill();
        }
      }

      // Floating "TERKUNCI · LANTAI X" tag on next unlockable floor!
      if (locked && f === unlockedFloors) {
        const lp = gridToWorld(gx + w * 0.55, gy + h, z0 + 14);
        drawWorldLabel(lp.x, lp.y, `TERKUNCI · LANTAI ${f + 1}`, 'rgba(30,41,59,0.9)', '#F8FAFC', '#FACC15');
      }
    }

    // Roof cap
    const zRoof = totalShownFloors * floorH;
    drawIsoBox(gx - 0.06, gy - 0.06, w + 0.12, h + 0.12, zRoof, 6, '#CBD5E1', roofCol, shadeColor(roofCol, -18), '#334155');

    // Top name badge
    const topP = gridToWorld(gx + w * 0.5, gy + h * 0.5, zRoof + 16);
    drawWorldLabel(topP.x, topP.y, opts.label || 'KOS UTAMA', opts.isNeighbor ? 'rgba(15,118,110,0.92)' : 'rgba(180,83,9,0.94)', '#FFFFFF', opts.onlineDot ? '#22C55E' : '#FACC15');

    if (opts.buildingRef) {
      recordBuildingHitbox(opts.buildingRef, gx, gy, w, h, zRoof + 12);
    }
  }

  function drawSupportBuilding(b, night) {
    const gx = b.x;
    const gy = b.y;
    const type = b.type;
    let totalH = 26;

    // Subtle ground shadow
    drawIsoDiamond(gx + 0.02, gy + 0.02, 0.96, 0.96, 'rgba(15, 23, 42, 0.10)');

    if (type === 'parkir_motor') {
      // Paved lot + 4 steel poles + semi-translucent canopy + 3 motorcycles
      drawIsoDiamond(gx + 0.05, gy + 0.05, 0.9, 0.9, '#64748B', '#475569', 0.8);
      // 3 parked motorcycles
      const bikes = [[0.26, 0.32, '#DC2626'], [0.52, 0.45, '#1D4ED8'], [0.38, 0.68, '#0F766E']];
      bikes.forEach(([bx, by, col]) => {
        const p = isoToWorld(gx + bx, gy + by);
        ctx.fillStyle = '#0F172A';
        ctx.fillRect(p.x - 5, p.y - 2, 10, 3);
        ctx.fillStyle = col;
        ctx.fillRect(p.x - 4, p.y - 6, 8, 4);
      });
      // Canopy poles
      [[0.12, 0.12], [0.88, 0.12], [0.88, 0.88], [0.12, 0.88]].forEach(([px, py]) => {
        const pt = isoToWorld(gx + px, gy + py);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x, pt.y - 16);
        ctx.stroke();
      });
      // Canopy roof
      drawIsoBox(gx + 0.06, gy + 0.06, 0.88, 0.88, 15, 2.5, 'rgba(56, 189, 248, 0.72)', '#0284C7', '#0369A1');
      totalH = 20;
    } else if (type === 'taman_gazebo') {
      // Lush grass + stone path + wooden gazebo + tree
      drawIsoDiamond(gx + 0.04, gy + 0.04, 0.92, 0.92, '#4ADE80', '#16A34A', 0.8);
      // Gazebo wooden deck
      drawIsoBox(gx + 0.22, gy + 0.22, 0.56, 0.56, 0, 3, '#D97706', '#B45309', '#92400E');
      // 4 wooden posts
      [[0.26, 0.26], [0.74, 0.26], [0.74, 0.74], [0.26, 0.74]].forEach(([px, py]) => {
        const pt = isoToWorld(gx + px, gy + py);
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y - 3);
        ctx.lineTo(pt.x, pt.y - 15);
        ctx.stroke();
      });
      // Gazebo limasan roof
      drawLimasanRoof(gx + 0.18, gy + 0.18, 0.64, 0.64, 15, 10, '#9A3412', 0.42);
      // Corner ornamental tree
      const tp = isoToWorld(gx + 0.82, gy + 0.24);
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(tp.x, tp.y);
      ctx.lineTo(tp.x, tp.y - 10);
      ctx.stroke();
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.arc(tp.x, tp.y - 14, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.arc(tp.x - 2, tp.y - 16, 4.5, 0, Math.PI * 2);
      ctx.fill();
      totalH = 26;
    } else if (type === 'warkop') {
      // Warm neighborhood coffee shop with striped awning & outdoor table
      drawIsoBox(gx + 0.12, gy + 0.12, 0.76, 0.76, 0, 17, '#FDE68A', '#FEF3C7', '#E7D5B4', 'rgba(120,53,15,0.2)');
      // Service counter window
      drawLeftWallQuad(gx + 0.12, gy + 0.12, 0.76, 0.76, 0.14, 0.86, 6, 13, night ? '#FEF08A' : '#78350F');
      // Awning roof overhang
      drawIsoBox(gx + 0.08, gy + 0.08, 0.84, 0.84, 17, 4, '#EA580C', '#C2410C', '#9A3412');
      // Striped awning band on front
      for (let s = 0; s < 4; s++) {
        drawLeftWallQuad(
          gx + 0.08, gy + 0.08, 0.84, 0.84,
          s * 0.25, (s + 1) * 0.25, 14, 17,
          s % 2 === 0 ? '#F97316' : '#FFFBEB'
        );
      }
      totalH = 24;
    } else if (type === 'laundry') {
      // Clean cyan-white laundry shop with two round washing machine portholes
      drawIsoBox(gx + 0.12, gy + 0.12, 0.76, 0.76, 0, 19, '#E0F2FE', '#F8FAFC', '#CBD5E1', 'rgba(2,132,199,0.25)');
      // Blue signage fascia
      drawLeftWallQuad(gx + 0.12, gy + 0.12, 0.76, 0.76, 0, 1, 15, 19, '#0284C7');
      drawRightWallQuad(gx + 0.12, gy + 0.12, 0.76, 0.76, 0, 1, 15, 19, '#0369A1');
      // Window with 2 front-load washer drums
      drawLeftWallQuad(gx + 0.12, gy + 0.12, 0.76, 0.76, 0.12, 0.88, 3, 13, night ? '#BAE6FD' : '#E0F2FE', '#0284C7');
      const m1 = isoToWorld(gx + 0.36, gy + 0.88);
      const m2 = isoToWorld(gx + 0.66, gy + 0.88);
      [m1, m2].forEach(mp => {
        ctx.beginPath();
        ctx.arc(mp.x, mp.y - 7.5, 3.2, 0, Math.PI * 2);
        ctx.fillStyle = '#0369A1';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(mp.x, mp.y - 7.5, 1.8, 0, Math.PI * 2);
        ctx.fillStyle = '#E0F2FE';
        ctx.fill();
      });
      totalH = 22;
    } else if (type === 'minimarket') {
      // Iconic Indonesian 24h convenience store with tri-color band
      drawIsoBox(gx + 0.08, gy + 0.08, 0.84, 0.84, 0, 22, '#F1F5F9', '#FFFFFF', '#E2E8F0', 'rgba(15,23,42,0.18)');
      // Tri-color parapet stripes (red, yellow, blue)
      drawLeftWallQuad(gx + 0.08, gy + 0.08, 0.84, 0.84, 0, 1, 19.5, 22, '#DC2626');
      drawLeftWallQuad(gx + 0.08, gy + 0.08, 0.84, 0.84, 0, 1, 17.5, 19.5, '#FACC15');
      drawLeftWallQuad(gx + 0.08, gy + 0.08, 0.84, 0.84, 0, 1, 15.8, 17.5, '#2563EB');

      drawRightWallQuad(gx + 0.08, gy + 0.08, 0.84, 0.84, 0, 1, 19.5, 22, '#B91C1C');
      drawRightWallQuad(gx + 0.08, gy + 0.08, 0.84, 0.84, 0, 1, 17.5, 19.5, '#EAB308');
      drawRightWallQuad(gx + 0.08, gy + 0.08, 0.84, 0.84, 0, 1, 15.8, 17.5, '#1D4ED8');

      // Bright glass storefront
      drawLeftWallQuad(gx + 0.08, gy + 0.08, 0.84, 0.84, 0.12, 0.88, 2, 13.5, night ? '#FEF9C3' : '#BAE6FD', '#0284C7');
      totalH = 25;
    } else if (type === 'pos_satpam') {
      // Compact security guard post with red-white boom barrier
      drawIsoBox(gx + 0.22, gy + 0.22, 0.56, 0.56, 0, 16, '#E2E8F0', '#F8FAFC', '#CBD5E1', 'rgba(15,23,42,0.2)');
      drawLeftWallQuad(gx + 0.22, gy + 0.22, 0.56, 0.56, 0, 1, 0, 6, '#0F766E');
      drawRightWallQuad(gx + 0.22, gy + 0.22, 0.56, 0.56, 0, 1, 0, 6, '#115E59');
      drawLeftWallQuad(gx + 0.22, gy + 0.22, 0.56, 0.56, 0.18, 0.82, 8, 14, night ? '#FEF08A' : '#38BDF8');
      drawLimasanRoof(gx + 0.16, gy + 0.16, 0.68, 0.68, 16, 7, '#0F766E', 0.35);
      // Portal boom arm
      const pA = isoToWorld(gx + 0.82, gy + 0.82);
      const pB = isoToWorld(gx + 0.96, gy + 0.42);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y - 7);
      ctx.lineTo(pB.x, pB.y - 9);
      ctx.stroke();
      totalH = 24;
    } else if (type === 'tps_genset') {
      // Enclosed industrial generator room + waste bin
      drawIsoBox(gx + 0.12, gy + 0.14, 0.62, 0.72, 0, 15, '#71717A', '#52525B', '#3F3F46', '#27272A');
      // Ventilation louvers
      for (let v = 4; v <= 11; v += 3) {
        drawLeftWallQuad(gx + 0.12, gy + 0.14, 0.62, 0.72, 0.16, 0.84, v, v + 1.2, '#18181B');
      }
      // Exhaust stack
      const ex = isoToWorld(gx + 0.28, gy + 0.28);
      ctx.strokeStyle = '#27272A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ex.x, ex.y - 15);
      ctx.lineTo(ex.x, ex.y - 23);
      ctx.stroke();
      // Closed waste bin next to genset
      drawIsoBox(gx + 0.76, gy + 0.54, 0.2, 0.3, 0, 8, '#16A34A', '#15803D', '#166534');
      // Power indicator LED
      const led = isoToWorld(gx + 0.64, gy + 0.86);
      ctx.beginPath();
      ctx.arc(led.x, led.y - 12, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#22C55E';
      ctx.fill();
      totalH = 24;
    } else {
      // Generic fallback building
      drawIsoBox(gx + 0.12, gy + 0.12, 0.76, 0.76, 0, 18, '#E2E8F0', '#CBD5E1', '#94A3B8');
      totalH = 20;
    }

    if (b.id) {
      recordBuildingHitbox(b, gx, gy, 1, 1, totalH);
    }

    const labelText = BUILDING_LABELS[type] || type;
    const center = isoToWorld(gx + 0.5, gy + 0.5);
    drawWorldLabel(center.x, center.y - totalH - 5, labelText, 'rgba(15, 23, 42, 0.74)', '#F8FAFC');
  }

  // ---------------------------------------------------------------------------
  // NPC Agent Renderer (Proportional Body, Hijab/Hair, Umbrella, Box, Bubble)
  // ---------------------------------------------------------------------------
  function drawNpcAgent(a) {
    const pos = isoToWorld(a.x + 0.5, a.y + 0.5);
    const av = a.avatar || {};
    const skin = av.skin || '#E8BA94';
    const outfit = av.outfitColor || '#1E3A8A';
    const hair = av.hairColor || '#1E1B18';
    const hairStyle = av.hair || 'pendek';
    const isHijab = hairStyle === 'hijab_modern' || hairStyle === 'hijab_pashmina';
    const isPeci = hairStyle === 'peci_nasional';

    const walking = a.state === 'WALKING';
    const phase = animTime * 8.5 + (a.x + a.y) * 2.1;
    const bob = walking ? Math.abs(Math.sin(phase)) * 2.2 : Math.sin(animTime * 2.2 + a.x) * 0.4;
    const stride = walking ? Math.sin(phase) * 2.6 : 0;

    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Ground shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5.8, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2, -6 - bob);
    ctx.lineTo(-2 - stride * 0.6, -0.5);
    ctx.moveTo(2, -6 - bob);
    ctx.lineTo(2 + stride * 0.6, -0.5);
    ctx.stroke();

    // Torso / outfit
    ctx.fillStyle = outfit;
    drawRoundedRect(-4.6, -15.5 - bob, 9.2, 10, 3);
    ctx.fill();

    // Subtle collar/shirt detail
    ctx.fillStyle = 'rgba(255, 255, 255, 0.32)';
    ctx.fillRect(-1.2, -15 - bob, 2.4, 4);

    // Head
    const headY = -20.2 - bob;
    ctx.fillStyle = skin;
    ctx.beginPath();
    ctx.arc(0, headY, 4.4, 0, Math.PI * 2);
    ctx.fill();

    // Hair / Hijab / Peci
    if (isHijab) {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(0, headY - 0.6, 4.8, Math.PI * 0.9, Math.PI * 2.1);
      ctx.lineTo(4.6, headY + 4.4);
      ctx.quadraticCurveTo(0, headY + 6.2, -4.6, headY + 4.4);
      ctx.closePath();
      ctx.fill();
      // Face oval visible inside hijab
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(0, headY + 0.5, 3.1, 3.3, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (isPeci) {
      ctx.fillStyle = '#111827';
      drawRoundedRect(-4.2, headY - 6.2, 8.4, 3.8, 1.5);
      ctx.fill();
    } else {
      ctx.fillStyle = hair;
      ctx.beginPath();
      ctx.arc(0, headY - 1.2, 4.4, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    // Carrying parcel box (courier)
    if (a.carryingBox) {
      ctx.fillStyle = '#D97706';
      ctx.fillRect(2.5, -13.5 - bob, 7.5, 6.2);
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 0.8;
      ctx.strokeRect(2.5, -13.5 - bob, 7.5, 6.2);
      ctx.fillStyle = '#FDE68A';
      ctx.fillRect(5.4, -13.5 - bob, 1.8, 6.2);
    }

    // Umbrella when raining/storming
    if (a.hasUmbrella) {
      const umbY = headY - 7.5;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(3.5, -11 - bob);
      ctx.lineTo(0, umbY);
      ctx.stroke();

      ctx.fillStyle = outfit;
      ctx.beginPath();
      ctx.arc(0, umbY + 1, 9.5, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawNpcBubble(a) {
    if (!a.bubble) return;
    const pos = isoToWorld(a.x + 0.5, a.y + 0.5);
    const yOff = a.hasUmbrella ? 42 : 34;
    const text = String(a.bubble);

    ctx.save();
    ctx.font = '600 9.5px "Plus Jakarta Sans", "Inter", system-ui, sans-serif';
    const tw = ctx.measureText(text).width;
    const padX = 8;
    const bw = tw + padX * 2;
    const bh = 18;
    const bx = pos.x - bw * 0.5;
    const by = pos.y - yOff - bh;

    drawRoundedRect(bx, by, bw, bh, 8);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Pointer triangle
    ctx.beginPath();
    ctx.moveTo(pos.x - 4, by + bh);
    ctx.lineTo(pos.x + 4, by + bh);
    ctx.lineTo(pos.x, by + bh + 4.5);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, pos.x, by + bh * 0.5 + 0.5);
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Edit Layout Mode Grid & Placement Validation Overlay
  // ---------------------------------------------------------------------------
  function validatePlacement(G, type, gx, gy) {
    const def = (global.JKData && global.JKData.PLACEABLES && global.JKData.PLACEABLES[type]) || { w: 1, h: 1, needsRoad: true };
    const w = def.w || 1;
    const h = def.h || 1;

    // Bounds check within Main Island (0..13, 0..13)
    if (gx < 0 || gy < 0 || gx + w - 1 > MAIN_MAX_X || gy + h - 1 >= GRID_H) {
      return { valid: false, reason: 'Di luar Pulau Utama', w, h };
    }

    // Cannot place on main road
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        if (isRoadTile(gx + dx, gy + dy)) {
          return { valid: false, reason: 'Terhalang jalan raya', w, h };
        }
      }
    }

    // Check overlap with existing buildings
    const list = (G && G.buildings) || [];
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      const bDef = (global.JKData && global.JKData.PLACEABLES && global.JKData.PLACEABLES[b.type]) || { w: 1, h: 1 };
      const bw = bDef.w || 1;
      const bh = bDef.h || 1;
      const overlap = !(gx + w <= b.x || gx >= b.x + bw || gy + h <= b.y || gy >= b.y + bh);
      if (overlap) {
        return { valid: false, reason: 'Lahan terisi', w, h };
      }
    }

    // Road access check
    if (def.needsRoad) {
      const hasRoad = global.JKNpcAI && typeof global.JKNpcAI.checkRoadAccess === 'function'
        ? global.JKNpcAI.checkRoadAccess(list, gx, gy, w, h)
        : true;
      if (!hasRoad) {
        return { valid: false, reason: 'Butuh akses jalan', w, h };
      }
    }

    return { valid: true, reason: 'Siap bangun', w, h };
  }

  function drawEditOverlay(G) {
    if (!editMode) return;

    // Grid overlay across Main Island 0..13, 0..13
    for (let gy = 0; gy < GRID_H; gy++) {
      for (let gx = 0; gx <= MAIN_MAX_X; gx++) {
        const road = isRoadTile(gx, gy);
        drawIsoDiamond(
          gx, gy, 1, 1,
          road ? 'rgba(148, 163, 184, 0.14)' : 'rgba(255, 255, 255, 0.08)',
          'rgba(15, 23, 42, 0.24)',
          0.9
        );
      }
    }

    // Hover highlight
    if (hoverTile && hoverTile.gx >= 0 && hoverTile.gx <= MAIN_MAX_X && hoverTile.gy >= 0 && hoverTile.gy < GRID_H) {
      const check = validatePlacement(G, placingType || 'parkir_motor', hoverTile.gx, hoverTile.gy);
      const fillCol = check.valid ? 'rgba(34, 197, 94, 0.42)' : 'rgba(239, 68, 68, 0.45)';
      const strokeCol = check.valid ? '#15803D' : '#B91C1C';

      drawIsoDiamond(hoverTile.gx, hoverTile.gy, check.w, check.h, fillCol, strokeCol, 2.0);
      drawIsoBox(
        hoverTile.gx + 0.1, hoverTile.gy + 0.1,
        check.w - 0.2, check.h - 0.2,
        0, 14,
        check.valid ? 'rgba(74, 222, 128, 0.35)' : 'rgba(248, 113, 113, 0.35)',
        check.valid ? 'rgba(34, 197, 94, 0.30)' : 'rgba(239, 68, 68, 0.30)',
        check.valid ? 'rgba(22, 163, 74, 0.30)' : 'rgba(220, 38, 38, 0.30)',
        strokeCol
      );

      const c = isoToWorld(hoverTile.gx + check.w * 0.5, hoverTile.gy + check.h * 0.5);
      drawWorldLabel(
        c.x,
        c.y - 22,
        check.reason,
        check.valid ? 'rgba(21, 128, 61, 0.92)' : 'rgba(185, 28, 28, 0.92)',
        '#FFFFFF'
      );
    }
  }

  // ---------------------------------------------------------------------------
  // Weather & Time-of-Day Lighting Post-Pass (Screen Space)
  // ---------------------------------------------------------------------------
  function updateAndDrawWeather(weather, hour, dt) {
    const phase = getTimePhase(hour);

    // Time-of-day atmospheric tint
    if (phase === 'pagi') {
      ctx.fillStyle = 'rgba(254, 243, 199, 0.10)';
      ctx.fillRect(0, 0, viewW, viewH);
    } else if (phase === 'sore') {
      ctx.fillStyle = 'rgba(234, 88, 12, 0.14)';
      ctx.fillRect(0, 0, viewW, viewH);
    } else if (phase === 'malam') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.fillRect(0, 0, viewW, viewH);
    }

    if (weather === 'mendung') {
      ctx.fillStyle = 'rgba(51, 65, 85, 0.14)';
      ctx.fillRect(0, 0, viewW, viewH);
    }

    const isRain = weather === 'hujan' || weather === 'badai';
    if (!isRain) {
      rainDrops.length = 0;
      ripples.length = 0;
      return;
    }

    const targetDrops = weather === 'badai' ? 140 : 82;
    while (rainDrops.length < targetDrops) {
      rainDrops.push({
        x: Math.random() * (viewW + 140) - 70,
        y: Math.random() * viewH,
        len: (weather === 'badai' ? 18 : 12) + Math.random() * 10,
        speed: (weather === 'badai' ? 680 : 460) + Math.random() * 160
      });
    }
    if (rainDrops.length > targetDrops) rainDrops.length = targetDrops;

    // Slanted rain streaks
    const windX = weather === 'badai' ? -185 : -95;
    ctx.save();
    ctx.strokeStyle = weather === 'badai' ? 'rgba(224, 242, 254, 0.56)' : 'rgba(224, 242, 254, 0.44)';
    ctx.lineWidth = weather === 'badai' ? 1.35 : 1.05;
    ctx.beginPath();
    for (let i = 0; i < rainDrops.length; i++) {
      const d = rainDrops[i];
      d.x += windX * dt;
      d.y += d.speed * dt;
      if (d.y > viewH + 20 || d.x < -80) {
        d.x = Math.random() * (viewW + 180);
        d.y = -20;
        if (ripples.length < 28 && Math.random() < 0.32) {
          ripples.push({
            x: Math.random() * viewW,
            y: viewH * 0.25 + Math.random() * (viewH * 0.7),
            r: 1.5,
            maxR: 10 + Math.random() * 8,
            alpha: 0.55
          });
        }
      }
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + windX * 0.025, d.y + d.len);
    }
    ctx.stroke();

    // Ground/water rain ripples
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += dt * 24;
      rp.alpha -= dt * 0.9;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) {
        ripples.splice(i, 1);
        continue;
      }
      ctx.strokeStyle = `rgba(224, 242, 254, ${rp.alpha.toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Occasional storm lightning flash
    if (weather === 'badai') {
      lightningCooldown -= dt;
      if (lightningCooldown <= 0) {
        lightningAlpha = 0.42;
        lightningCooldown = 4.5 + Math.random() * 6.5;
      }
      if (lightningAlpha > 0) {
        ctx.fillStyle = `rgba(241, 245, 249, ${lightningAlpha.toFixed(2)})`;
        ctx.fillRect(0, 0, viewW, viewH);
        lightningAlpha = Math.max(0, lightningAlpha - dt * 1.6);
      }
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // Camera Sizing, Clamping & Input Handling
  // ---------------------------------------------------------------------------
  function resizeCanvas() {
    if (!canvas) return;
    const rect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : canvas.getBoundingClientRect();
    const nextW = Math.max(320, Math.floor(rect.width || window.innerWidth));
    const nextH = Math.max(240, Math.floor(rect.height || window.innerHeight));
    dpr = Math.min(2.5, window.devicePixelRatio || 1);

    if (canvas.width !== Math.floor(nextW * dpr) || canvas.height !== Math.floor(nextH * dpr)) {
      canvas.width = Math.floor(nextW * dpr);
      canvas.height = Math.floor(nextH * dpr);
      canvas.style.width = nextW + 'px';
      canvas.style.height = nextH + 'px';
    }
    viewW = nextW;
    viewH = nextH;

    if (!cam.initialized) {
      cam.initialized = true;
      cam.zoom = cam.tz = viewW < 640 ? 0.72 : 0.96;
      centerOnImmediate(9.5, 6.8);
    }
  }

  function centerOnImmediate(gx, gy) {
    const w = isoToWorld(gx, gy);
    cam.x = cam.tx = viewW * 0.5 - w.x * cam.zoom;
    cam.y = cam.ty = viewH * 0.54 - w.y * cam.zoom;
  }

  function applyZoomAtPoint(nextZoom, screenX, screenY, immediate) {
    const clamped = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, nextZoom));
    const wx = (screenX - cam.tx) / cam.tz;
    const wy = (screenY - cam.ty) / cam.tz;
    cam.tz = clamped;
    cam.tx = screenX - wx * clamped;
    cam.ty = screenY - wy * clamped;
    if (immediate) {
      cam.zoom = cam.tz;
      cam.x = cam.tx;
      cam.y = cam.ty;
    }
  }

  function handleCanvasTap(sx, sy) {
    const wx = (sx - cam.x) / cam.zoom;
    const wy = (sy - cam.y) / cam.zoom;
    const iso = screenToIso(sx, sy);
    const gx = Math.floor(iso.gx);
    const gy = Math.floor(iso.gy);

    // Edit Mode prioritizes Main Island grid clicks
    if (editMode) {
      if (gx >= 0 && gx <= MAIN_MAX_X && gy >= 0 && gy < GRID_H) {
        if (callbacks.onTileClick) callbacks.onTileClick(gx, gy);
      }
      return;
    }

    // 1. Check Neighbor Island banner or tiles (x: 16..22)
    if (neighborBannerBox && wx >= neighborBannerBox.minX && wx <= neighborBannerBox.maxX && wy >= neighborBannerBox.minY && wy <= neighborBannerBox.maxY) {
      if (callbacks.onNeighborClick) callbacks.onNeighborClick();
      return;
    }
    if (gx >= NBR_MIN_X && gx < GRID_W && gy >= 0 && gy < GRID_H) {
      if (callbacks.onNeighborClick) callbacks.onNeighborClick();
      return;
    }

    // 2. Check Main Island building visual hitboxes (front-most first)
    const sortedHits = buildingHitboxes.slice().sort((a, b) => b.depth - a.depth);
    for (let i = 0; i < sortedHits.length; i++) {
      const hb = sortedHits[i];
      if (wx >= hb.minX && wx <= hb.maxX && wy >= hb.minY && wy <= hb.maxY) {
        if (callbacks.onBuildingClick) callbacks.onBuildingClick(hb.building);
        return;
      }
    }

    // 3. Fallback tile click on Main Island
    if (gx >= 0 && gx <= MAIN_MAX_X && gy >= 0 && gy < GRID_H) {
      if (callbacks.onTileClick) callbacks.onTileClick(gx, gy);
    }
  }

  function bindEvents() {
    if (!canvas) return;
    canvas.style.touchAction = 'none';

    const getLocalPos = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };

    canvas.addEventListener('pointerdown', (e) => {
      const pos = getLocalPos(e);
      activePointers.set(e.pointerId, pos);
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}

      if (activePointers.size === 1) {
        isDragging = true;
        dragMoved = false;
        dragStartX = lastDragX = pos.x;
        dragStartY = lastDragY = pos.y;
      } else if (activePointers.size === 2) {
        isDragging = false;
        dragMoved = true;
        const pts = Array.from(activePointers.values());
        pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
        pinchStartZoom = cam.tz;
        pinchMidX = (pts[0].x + pts[1].x) * 0.5;
        pinchMidY = (pts[0].y + pts[1].y) * 0.5;
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      const pos = getLocalPos(e);
      if (activePointers.has(e.pointerId)) {
        activePointers.set(e.pointerId, pos);
      }

      // Hover tile tracking for edit mode
      const iso = screenToIso(pos.x, pos.y);
      hoverTile = { gx: Math.floor(iso.gx), gy: Math.floor(iso.gy) };

      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
        const midX = (pts[0].x + pts[1].x) * 0.5;
        const midY = (pts[0].y + pts[1].y) * 0.5;
        const scale = dist / pinchStartDist;

        // Pan by midpoint delta + zoom around midpoint
        cam.tx += midX - pinchMidX;
        cam.ty += midY - pinchMidY;
        cam.x = cam.tx;
        cam.y = cam.ty;
        pinchMidX = midX;
        pinchMidY = midY;
        applyZoomAtPoint(pinchStartZoom * scale, midX, midY, true);
        return;
      }

      if (isDragging && activePointers.size === 1) {
        const dx = pos.x - lastDragX;
        const dy = pos.y - lastDragY;
        lastDragX = pos.x;
        lastDragY = pos.y;

        if (Math.hypot(pos.x - dragStartX, pos.y - dragStartY) > 7) {
          dragMoved = true;
        }
        cam.tx += dx;
        cam.ty += dy;
        cam.x = cam.tx;
        cam.y = cam.ty;
      }
    });

    const onPointerUp = (e) => {
      const pos = getLocalPos(e);
      const wasSingle = activePointers.size === 1;
      activePointers.delete(e.pointerId);

      if (wasSingle && isDragging && !dragMoved) {
        handleCanvasTap(pos.x, pos.y);
      }
      if (activePointers.size === 0) {
        isDragging = false;
      } else if (activePointers.size === 1) {
        // Smooth handoff back to 1-finger drag after pinch
        const rem = Array.from(activePointers.values())[0];
        isDragging = true;
        dragMoved = true;
        lastDragX = rem.x;
        lastDragY = rem.y;
      }
    };

    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('pointerleave', () => {
      if (activePointers.size === 0) hoverTile = null;
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const pos = getLocalPos(e);
      const factor = e.deltaY < 0 ? 1.1 : 0.91;
      applyZoomAtPoint(cam.tz * factor, pos.x, pos.y, false);
    }, { passive: false });

    window.addEventListener('resize', resizeCanvas);
  }

  // ---------------------------------------------------------------------------
  // Public API: window.JKRenderer
  // ---------------------------------------------------------------------------
  const JKRenderer = {
    init(targetCanvas, cbs) {
      canvas = targetCanvas;
      ctx = canvas ? canvas.getContext('2d') : null;
      callbacks = cbs || {};
      cam.initialized = false;
      resizeCanvas();
      bindEvents();
    },

    setEditMode(active, type) {
      editMode = Boolean(active);
      placingType = type || null;
    },

    centerOn(gx, gy) {
      const w = isoToWorld(gx, gy);
      cam.tx = viewW * 0.5 - w.x * cam.tz;
      cam.ty = viewH * 0.54 - w.y * cam.tz;
    },

    zoomBy(factor) {
      const f = Number(factor) || 1;
      applyZoomAtPoint(cam.tz * f, viewW * 0.5, viewH * 0.5, false);
    },

    render(G, dt) {
      if (!canvas || !ctx || !G) return;
      lastG = G;
      const safeDt = Math.max(0.001, Math.min(0.1, Number(dt) || 0.016));
      animTime += safeDt;

      resizeCanvas();

      // Smooth camera interpolation
      const lerp = 1 - Math.exp(-safeDt * 12);
      cam.x += (cam.tx - cam.x) * lerp;
      cam.y += (cam.ty - cam.y) * lerp;
      cam.zoom += (cam.tz - cam.zoom) * lerp;

      const mainTheme = getDistrictTheme(G.district);
      const activeNeighbor = global.JKMultiplayer && typeof global.JKMultiplayer.getActiveNeighbor === 'function'
        ? global.JKMultiplayer.getActiveNeighbor()
        : null;
      const nbrTheme = getDistrictTheme(activeNeighbor ? activeNeighbor.district : 'kampus');
      const night = isNightHour(G.hour);
      const weather = G.weather || 'cerah';

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Sky & District horizon backdrop
      drawSkyAndBackdrop(mainTheme, G.hour, weather);

      // 2. Enter isometric world camera transform
      ctx.save();
      ctx.translate(cam.x, cam.y);
      ctx.scale(cam.zoom, cam.zoom);

      // 3. Islands, roads, sidewalks, canal water, bridge & streetlamps
      drawIslandsAndCanal(mainTheme, nbrTheme, night);

      // 4. Edit mode grid overlay under buildings/ghost
      if (editMode) {
        drawEditOverlay(G);
      }

      // 5. Collect all depth-sorted entities (Buildings + Neighbor Buildings + NPC Agents)
      buildingHitboxes = [];
      neighborBannerBox = null;
      const renderQueue = [];

      // Main Island buildings
      const buildings = Array.isArray(G.buildings) ? G.buildings : [];
      for (let i = 0; i < buildings.length; i++) {
        const b = buildings[i];
        const def = (global.JKData && global.JKData.PLACEABLES && global.JKData.PLACEABLES[b.type]) || { w: 1, h: 1 };
        renderQueue.push({
          kind: 'building',
          depth: b.x + b.y + (def.w - 1) * 0.5 + (def.h - 1) * 0.5,
          data: b
        });
      }

      // Active Neighbor Island buildings (matching npc_ai.js footprints: kos at 18..19, 4..5 and shop at 18, 8)
      if (activeNeighbor) {
        const isl = activeNeighbor.island || { floors: 2, businesses: ['warkop'] };
        renderQueue.push({
          kind: 'neighbor_kos',
          depth: 18 + 4 + 1.0,
          data: {
            neighbor: activeNeighbor,
            theme: nbrTheme,
            floors: isl.floors || 2,
            facade: isl.facade || nbrTheme.kosWall,
            roof: isl.roof || nbrTheme.kosRoof
          }
        });
        const bizRaw = (isl.businesses && isl.businesses[0]) || 'warkop';
        const bizType = (global.JKData && global.JKData.PLACEABLES && global.JKData.PLACEABLES[bizRaw]) ? bizRaw : 'warkop';
        renderQueue.push({
          kind: 'neighbor_biz',
          depth: 18 + 8,
          data: { type: bizType, x: 18, y: 8 }
        });
      }

      // === PUBLIC URBAN LANDMARKS, TREES & AVENUE TRAFFIC (So the city looks ALIVE & DENSE!) ===
      const distId = G.district || 'kampus';
      const civicName = distId === 'cbd' ? 'Menara Finansial' : distId === 'industri' ? 'Kawasan Pabrik' : distId === 'heritage' ? 'Galeri Heritage' : 'Univ. Nusantara';
      // Clickable DIJUAL Kavling Plots (tap directly on map to buy & build!)
      const kavlingSlots = [
        { id: 'kav_taman', type: 'taman_gazebo', x: 2, y: 4, label: 'DIJUAL · Taman (850rb)' },
        { id: 'kav_warkop', type: 'warkop', x: 8, y: 8, label: 'DIJUAL · Warkop (1,4jt)' },
        { id: 'kav_laundry', type: 'laundry', x: 10, y: 8, label: 'DIJUAL · Laundry (1,2jt)' },
        { id: 'kav_mini', type: 'minimarket', x: 4, y: 8, label: 'DIJUAL · Minimarket (2,2jt)' },
        { id: 'kav_satpam', type: 'pos_satpam', x: 8, y: 2, label: 'DIJUAL · Pos Satpam (950rb)' }
      ];
      for (let k = 0; k < kavlingSlots.length; k++) {
        const kv = kavlingSlots[k];
        const built = (G.buildings || []).some(b => b.type === kv.type);
        if (!built) {
          renderQueue.push({ kind: 'kavling_for_sale', depth: kv.x + kv.y + 0.05, data: kv });
        }
      }
      // === MASSIVE METROPOLIS DISTRICTS (BLOK B SKYLINE, BLOK C PERUMAHAN/SPBU/SEKOLAH, TEPI DAMAI, LIGHTHOUSE) ===
      // Blok B: High-Rise Office Towers & Apartments (North: y = -6..-3)
      const skyscrapers = [
        { x: -7, y: -6, w: 2.2, h: 2.2, floors: 6, wall: '#CBD5E1', glass: '#38BDF8', accent: '#1E3A8A', label: 'Menara Graha' },
        { x: -4, y: -6, w: 2.2, h: 2.2, floors: 5, wall: '#E2E8F0', glass: '#60A5FA', accent: '#0F766E', label: 'Apartemen Harmoni' },
        { x: 0,  y: -6, w: 2.4, h: 2.2, floors: 7, wall: '#F1F5F9', glass: '#0284C7', accent: '#1D4ED8', label: 'Wisma Nusantara' },
        { x: 3,  y: -6, w: 2.0, h: 2.0, floors: 5, wall: '#E5E7EB', glass: '#38BDF8', accent: '#B45309', label: 'Hotel Grand Kota' },
        { x: 9,  y: -6, w: 2.2, h: 2.2, floors: 6, wall: '#CBD5E1', glass: '#60A5FA', accent: '#334155', label: 'Tower Bisnis C' },
        { x: 11.5, y: -5.5, w: 1.8, h: 2.0, floors: 4, wall: '#FEF3C7', glass: '#38BDF8', accent: '#D9532F', label: 'Kantor Pos & Bank' }
      ];
      for (let i = 0; i < skyscrapers.length; i++) {
        renderQueue.push({ kind: 'skyscraper', depth: skyscrapers[i].x + skyscrapers[i].y + 2.2, data: skyscrapers[i] });
      }

      // Blok C (West: x = -8..-3): SPBU Pom Bensin, Sekolah SMA, Pasar Modern & 12 Detailed Perumahan Houses!
      renderQueue.push({ kind: 'spbu', depth: -5 + 3 + 1.5, data: { x: -5.5, y: 3, label: 'SPBU Nusantara' } });
      renderQueue.push({ kind: 'sekolah', depth: -8 + 0 + 1.8, data: { x: -8.5, y: 0.5, label: 'SMA Negeri 1' } });
      renderQueue.push({ kind: 'pasar', depth: -5.5 + 9 + 1.6, data: { x: -5.5, y: 9.2, label: 'Pasar Modern' } });

      // Neighbor Island Lighthouse & Resort Villas
      renderQueue.push({ kind: 'lighthouse', depth: 23 + 12 + 1.2, data: { x: 23, y: 12, label: 'Mercusuar Pantai' } });
      renderQueue.push({ kind: 'skyscraper', depth: 21 + 0, data: { x: 21, y: -1.5, w: 2.0, h: 1.8, floors: 4, wall: '#FFFDF7', glass: '#38BDF8', accent: '#0F766E', label: 'Resort Kepulauan' } });

      // 14+ Detailed Indonesian Perumahan Houses across West & South blocks
      const westHouses = [
        { x: -8.5, y: 3.5, roof: '#D9532F' }, { x: -8.5, y: 8.5, roof: '#0284C7' }, { x: -8.5, y: 10.5, roof: '#16A34A' },
        { x: -8.5, y: 12.5, roof: '#D97706' }, { x: -6.2, y: 12.5, roof: '#7C3AED' }, { x: -4.0, y: 12.5, roof: '#DC2626' },
        { x: -4.5, y: 0.5, roof: '#0F766E' }, { x: -4.5, y: -3.2, roof: '#EA580C' }, { x: -7.5, y: -3.2, roof: '#2563EB' },
        { x: 9.0, y: -3.2, roof: '#D9532F' }, { x: 11.2, y: -3.2, roof: '#0F766E' }
      ];
      for (let i = 0; i < westHouses.length; i++) {
        renderQueue.push({ kind: 'perumahan', depth: westHouses[i].x + westHouses[i].y + 0.9, data: westHouses[i] });
      }

      // Coastal Palm Trees along Tepi Damai shoreline
      const palms = [[-8, 15.2], [-4, 15.2], [0, 15.2], [3.5, 15.2], [7, 15.2], [11, 15.2], [17, 15.2], [21, 15.2]];
      for (let i = 0; i < palms.length; i++) {
        renderQueue.push({ kind: 'palm', depth: palms[i][0] + palms[i][1] + 0.2, data: { x: palms[i][0], y: palms[i][1] } });
      }

      // Dense Indonesian Perumahan houses & Lapangan Futsal (like reference image_e41241.png!)
      const perumahan = [
        { x: 2, y: 0, roof: '#DC2626' }, { x: 4, y: 0, roof: '#0284C7' },
        { x: 2, y: 11, roof: '#D97706' }, { x: 4, y: 11, roof: '#16A34A' }, { x: 8, y: 11, roof: '#7C3AED' }
      ];
      for (let i = 0; i < perumahan.length; i++) {
        renderQueue.push({ kind: 'perumahan', depth: perumahan[i].x + perumahan[i].y + 0.8, data: perumahan[i] });
      }
      renderQueue.push({ kind: 'futsal', depth: 2 + 2 + 0.3, data: { x: 2, y: 2 } });

      const publicLandmarks = [
        { kind: 'pub_civic', x: 0, y: 0, label: civicName },
        { kind: 'pub_fountain', x: 8, y: 0, label: 'Taman Kota' },
        { kind: 'pub_mosque', x: 11, y: 0, label: 'Masjid Agung' },
        { kind: 'pub_halte', x: 0, y: 5, label: 'Halte TransKota' },
        { kind: 'pub_hospital', x: 0, y: 11, label: 'RS Kota' },
        { kind: 'pub_plaza', x: 11, y: 11, label: 'City Plaza' }
      ];
      for (let i = 0; i < publicLandmarks.length; i++) {
        const pl = publicLandmarks[i];
        renderQueue.push({ kind: 'public', depth: pl.x + pl.y + 1.4, data: pl });
      }
      // Perimeter shade trees
      const treeCoords = [[3, 0], [5, 0], [10, 0], [0, 3], [0, 9], [13, 3], [13, 9], [3, 13], [9, 13]];
      for (let i = 0; i < treeCoords.length; i++) {
        renderQueue.push({ kind: 'tree', depth: treeCoords[i][0] + treeCoords[i][1] + 0.1, data: { x: treeCoords[i][0], y: treeCoords[i][1] } });
      }
      // Zebra crossings & working 4-corner traffic lights at Perempatan (x:6..7, y:6..7)
      const tSec = animTime || 0;
      const tlPhase = Math.floor(tSec / 4) % 3; // 0: green-H/red-V, 1: yellow, 2: red-H/green-V
      renderQueue.push({ kind: 'zebra_and_lights', depth: 5.5 + 5.5, data: { tlPhase } });

      // Detailed animated vehicles (Bus TransKota, Sedan, Ojol Scooter)
      const veh1x = (tSec * 1.35) % 13.2;
      const veh2x = 13.2 - ((tSec * 1.05 + 5) % 13.2);
      const veh3y = (tSec * 1.15 + 3) % 13.0;
      const ojolX = (tSec * 1.85 + 2) % 13.2;
      renderQueue.push({ kind: 'vehicle', depth: veh1x + 6.35, data: { x: veh1x, y: 6.35, color: '#0284C7', vtype: 'bus', dir: 'x' } });
      renderQueue.push({ kind: 'vehicle', depth: veh2x + 7.35, data: { x: veh2x, y: 7.35, color: '#DC2626', vtype: 'sedan', dir: 'x' } });
      renderQueue.push({ kind: 'vehicle', depth: ojolX + 6.65, data: { x: ojolX, y: 6.65, color: '#16A34A', vtype: 'ojol', dir: 'x' } });
      renderQueue.push({ kind: 'vehicle', depth: 6.45 + veh3y, data: { x: 6.45, y: veh3y, color: '#F59E0B', vtype: 'sedan', dir: 'y' } });

      // Ambient City Pedestrians (non-kos citizens walking along sidewalks!)
      const pedSpecs = [
        { x: (tSec * 0.55 + 1) % 12.5, y: 5.75, shirt: '#2563EB', skin: '#E8BA94' },
        { x: 12.5 - ((tSec * 0.48 + 4) % 12.5), y: 7.85, shirt: '#DB2777', skin: '#D69F72' },
        { x: 5.75, y: (tSec * 0.5 + 2) % 12.2, shirt: '#0F766E', skin: '#C08253' },
        { x: 7.85, y: 12.2 - ((tSec * 0.45 + 6) % 12.2), shirt: '#7C3AED', skin: '#F5D6BA' },
        { x: (tSec * 0.4 + 7) % 12.0, y: 5.82, shirt: '#EA580C', skin: '#D69F72' }
      ];
      for (let i = 0; i < pedSpecs.length; i++) {
        renderQueue.push({ kind: 'pedestrian', depth: pedSpecs[i].x + pedSpecs[i].y + 0.12, data: pedSpecs[i] });
      }

      // Animals: Kucing Oren near Kos/Warkop, Anjing Penjaga near Taman, Fishing Boat in ocean, & Flying Birds!
      const catX = 4.6 + Math.sin(tSec * 0.6) * 1.4;
      const catY = 6.1 + Math.cos(tSec * 0.5) * 0.4;
      const dogX = 8.8 + Math.cos(tSec * 0.7) * 1.1;
      const dogY = 2.4 + Math.sin(tSec * 0.65) * 0.7;
      renderQueue.push({ kind: 'animal', depth: catX + catY + 0.1, data: { atype: 'cat', x: catX, y: catY } });
      renderQueue.push({ kind: 'animal', depth: dogX + dogY + 0.1, data: { atype: 'dog', x: dogX, y: dogY } });
      renderQueue.push({ kind: 'boat', depth: 15.2 + 11.8, data: { x: 14.8, y: 11.4 + Math.sin(tSec * 0.8) * 0.35 } });

      // Empty Neighbor Dock Sign when no friends added yet
      if (!activeNeighbor) {
        renderQueue.push({ kind: 'empty_nbr_sign', depth: 18 + 5, data: { x: 18, y: 5 } });
      }

      // NPC Agents from window.JKNpcAI.agents
      const agents = (global.JKNpcAI && Array.isArray(global.JKNpcAI.agents)) ? global.JKNpcAI.agents : [];
      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];
        renderQueue.push({
          kind: 'npc',
          depth: a.x + a.y + 0.15,
          data: a
        });
      }

      // Painter's algorithm sort (back to front by x + y)
      renderQueue.sort((a, b) => a.depth - b.depth);

      const custom = G.custom || {};
      const kosWallCustom = custom.wallColor || custom.facade || custom.wall || mainTheme.kosWall;
      const kosRoofCustom = custom.roofColor || custom.roof || mainTheme.kosRoof;
      const kosAccentCustom = custom.accentColor || custom.accent || mainTheme.kosAccent;
      const kosLabel = custom.name || G.kosName || 'Kos Utama';

      for (let i = 0; i < renderQueue.length; i++) {
        const item = renderQueue[i];
        if (item.kind === 'building') {
          const b = item.data;
          if (b.type === 'kos_utama') {
            drawKosBuilding({
              gx: b.x,
              gy: b.y,
              floors: G.floors || 1,
              theme: mainTheme,
              wallColor: kosWallCustom,
              roofColor: kosRoofCustom,
              accentColor: kosAccentCustom,
              night,
              label: kosLabel,
              onlineDot: false,
              isNeighbor: false,
              buildingRef: b
            });
          } else {
            drawSupportBuilding(b, night);
          }
        } else if (item.kind === 'neighbor_kos') {
          const nd = item.data;
          drawKosBuilding({
            gx: 18,
            gy: 4,
            floors: nd.floors,
            theme: nd.theme,
            wallColor: nd.facade,
            roofColor: nd.roof,
            accentColor: nd.theme.kosAccent,
            night,
            label: nd.neighbor.kos_name || `Kos ${nd.neighbor.display_name}`,
            onlineDot: Boolean(nd.neighbor.online),
            isNeighbor: true,
            buildingRef: null
          });
        } else if (item.kind === 'neighbor_biz') {
          drawSupportBuilding(item.data, night);
        } else if (item.kind === 'public') {
          const pl = item.data;
          if (pl.kind === 'pub_civic') {
            drawIsoBox(pl.x, pl.y, 2, 2, 0, 56, '#E2E8F0', '#F8FAFC', '#CBD5E1', '#64748B');
            drawIsoBox(pl.x + 0.15, pl.y + 0.15, 1.7, 1.7, 56, 12, mainTheme.kosAccent, mainTheme.kosRoof, '#1E293B', '#334155');
            drawLeftWallQuad(pl.x, pl.y, 2, 2, 0.15, 0.85, 16, 44, night ? '#FDE68A' : '#93C5FD', '#475569');
            drawRightWallQuad(pl.x, pl.y, 2, 2, 0.15, 0.85, 16, 44, night ? '#FCD34D' : '#60A5FA', '#475569');
            const p = gridToWorld(pl.x + 1, pl.y + 1, 74);
            drawWorldLabel(p.x, p.y, pl.label, 'rgba(30,58,138,0.92)', '#FFFFFF', '#FBBF24');
          } else if (pl.kind === 'pub_mosque') {
            drawIsoBox(pl.x, pl.y, 2, 2, 0, 34, '#F8FAFC', '#FFFFFF', '#E2E8F0', '#94A3B8');
            const dm = gridToWorld(pl.x + 1, pl.y + 1, 36);
            ctx.beginPath(); ctx.arc(dm.x, dm.y - 6, 18, Math.PI, 0); ctx.closePath();
            ctx.fillStyle = '#0F766E'; ctx.fill(); ctx.strokeStyle = '#115E59'; ctx.lineWidth = 1.5; ctx.stroke();
            drawIsoBox(pl.x + 1.55, pl.y + 0.1, 0.35, 0.35, 0, 58, '#0F766E', '#FFFFFF', '#CBD5E1', '#64748B');
            const p = gridToWorld(pl.x + 1, pl.y + 1, 64);
            drawWorldLabel(p.x, p.y, pl.label, 'rgba(15,118,110,0.92)', '#FFFFFF', '#34D399');
          } else if (pl.kind === 'pub_fountain') {
            drawIsoDiamond(pl.x, pl.y, 2, 2, '#86EFAC', '#4ADE80', 1);
            const fc = gridToWorld(pl.x + 1, pl.y + 1, 2);
            ctx.beginPath(); ctx.ellipse(fc.x, fc.y, 18, 10, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#38BDF8'; ctx.fill(); ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2.5; ctx.stroke();
            ctx.beginPath(); ctx.arc(fc.x, fc.y - 8 - Math.sin((animTime || 0) * 5) * 2.5, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#E0F2FE'; ctx.fill();
            const p = gridToWorld(pl.x + 1, pl.y + 1, 22);
            drawWorldLabel(p.x, p.y, pl.label, 'rgba(21,128,61,0.9)', '#FFFFFF', '#86EFAC');
          } else if (pl.kind === 'pub_hospital') {
            drawIsoBox(pl.x, pl.y, 2, 2, 0, 44, '#F1F5F9', '#FFFFFF', '#CBD5E1', '#64748B');
            const hc = gridToWorld(pl.x + 1, pl.y + 1, 45);
            ctx.beginPath(); ctx.ellipse(hc.x, hc.y, 14, 8, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#334155'; ctx.fill();
            ctx.fillStyle = '#FACC15'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('H', hc.x, hc.y + 3);
            const p = gridToWorld(pl.x + 1, pl.y + 1, 56);
            drawWorldLabel(p.x, p.y, pl.label, 'rgba(185,28,28,0.9)', '#FFFFFF', '#FCA5A5');
          } else if (pl.kind === 'pub_plaza') {
            drawIsoBox(pl.x, pl.y, 2, 2, 0, 40, '#FEF3C7', '#FFFDF7', '#E7DCCB', '#92400E');
            drawLeftWallQuad(pl.x, pl.y, 2, 2, 0.1, 0.9, 6, 20, '#38BDF8', '#0284C7');
            drawRightWallQuad(pl.x, pl.y, 2, 2, 0.1, 0.9, 6, 20, '#D9532F', '#9A3412');
            const p = gridToWorld(pl.x + 1, pl.y + 1, 52);
            drawWorldLabel(p.x, p.y, pl.label, 'rgba(180,83,9,0.92)', '#FFFFFF', '#FDE68A');
          } else if (pl.kind === 'pub_halte') {
            drawIsoBox(pl.x, pl.y, 1.8, 0.8, 0, 16, '#0284C7', '#E0F2FE', '#BAE6FD', '#0369A1');
            const p = gridToWorld(pl.x + 0.9, pl.y + 0.4, 24);
            drawWorldLabel(p.x, p.y, pl.label, 'rgba(3,105,161,0.9)', '#FFFFFF', '#7DD3FC');
          }
          recordBuildingHitbox({ id: pl.kind, type: pl.kind, name: pl.label, x: pl.x, y: pl.y, isPublic: true }, pl.x, pl.y, 2, 2, 42);
        } else if (item.kind === 'kavling_for_sale') {
          const kv = item.data;
          drawIsoDiamond(kv.x, kv.y, 1.15, 1.15, '#D6C7A9', '#A16207', 1.6);
          const kp = gridToWorld(kv.x + 0.58, kv.y + 0.58, 12);
          drawWorldLabel(kp.x, kp.y, kv.label, '#FACC15', '#422006', '#EA580C');
          recordBuildingHitbox({ id: kv.id, type: kv.type, x: kv.x, y: kv.y, isKavlingForSale: true }, kv.x, kv.y, 1.15, 1.15, 22);
        } else if (item.kind === 'skyscraper') {
          const sk = item.data;
          const totalH = sk.floors * 16;
          // Multi-story main tower with detailed floor ledges & window grid
          drawIsoBox(sk.x, sk.y, sk.w, sk.h, 0, totalH, '#CBD5E1', sk.wall, shadeColor(sk.wall, -14), '#475569');
          for (let fl = 0; fl < sk.floors; fl++) {
            const zf = fl * 16;
            const winCol = night ? (fl % 2 === 0 ? '#FDE68A' : '#94A3B8') : sk.glass;
            drawLeftWallQuad(sk.x, sk.y, sk.w, sk.h, 0.12, 0.42, zf + 4, zf + 12, winCol, '#334155');
            drawLeftWallQuad(sk.x, sk.y, sk.w, sk.h, 0.56, 0.88, zf + 4, zf + 12, winCol, '#334155');
            drawRightWallQuad(sk.x, sk.y, sk.w, sk.h, 0.12, 0.42, zf + 4, zf + 12, winCol, '#334155');
            drawRightWallQuad(sk.x, sk.y, sk.w, sk.h, 0.56, 0.88, zf + 4, zf + 12, winCol, '#334155');
          }
          // Rooftop penthouse crown + antenna spire
          drawIsoBox(sk.x + 0.3, sk.y + 0.3, sk.w - 0.6, sk.h - 0.6, totalH, 10, sk.accent, shadeColor(sk.accent, -10), shadeColor(sk.accent, -22), '#1E293B');
          const ant = gridToWorld(sk.x + sk.w * 0.5, sk.y + sk.h * 0.5, totalH + 10);
          ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(ant.x, ant.y); ctx.lineTo(ant.x, ant.y - 18); ctx.stroke();
          ctx.beginPath(); ctx.arc(ant.x, ant.y - 19, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = night ? '#EF4444' : '#F59E0B'; ctx.fill();
          if (sk.label) {
            const lp = gridToWorld(sk.x + sk.w * 0.5, sk.y + sk.h * 0.5, totalH + 26);
            drawWorldLabel(lp.x, lp.y, sk.label, 'rgba(15,23,42,0.86)', '#F8FAFC', '#38BDF8');
          }
          recordBuildingHitbox({ id: 'sk_' + sk.x, type: 'pub_civic', name: sk.label || 'Gedung Menara', x: sk.x, y: sk.y, isPublic: true }, sk.x, sk.y, sk.w, sk.h, totalH + 10);
        } else if (item.kind === 'spbu') {
          const sp = item.data;
          drawIsoDiamond(sp.x, sp.y, 2.6, 2.0, '#CBD5E1', '#64748B', 1);
          // 4 white pillars + fuel pumps
          drawIsoBox(sp.x + 0.3, sp.y + 0.4, 0.25, 0.25, 0, 20, '#FFFFFF', '#F8FAFC', '#CBD5E1', '#64748B');
          drawIsoBox(sp.x + 2.0, sp.y + 0.4, 0.25, 0.25, 0, 20, '#FFFFFF', '#F8FAFC', '#CBD5E1', '#64748B');
          drawIsoBox(sp.x + 0.9, sp.y + 0.8, 0.4, 0.3, 0, 9, '#DC2626', '#EF4444', '#B91C1C', '#7F1D1D');
          drawIsoBox(sp.x + 1.5, sp.y + 0.8, 0.4, 0.3, 0, 9, '#DC2626', '#EF4444', '#B91C1C', '#7F1D1D');
          // Iconic Red-White SPBU Canopy Roof
          drawIsoBox(sp.x + 0.05, sp.y + 0.1, 2.5, 1.8, 20, 7, '#F8FAFC', '#DC2626', '#B91C1C', '#7F1D1D');
          const lp = gridToWorld(sp.x + 1.3, sp.y + 1.0, 34);
          drawWorldLabel(lp.x, lp.y, sp.label, 'rgba(185,28,28,0.92)', '#FFFFFF', '#FACC15');
          recordBuildingHitbox({ id: 'spbu', type: 'spbu', name: sp.label, x: sp.x, y: sp.y, isPublic: true }, sp.x, sp.y, 2.6, 2.0, 28);
        } else if (item.kind === 'sekolah') {
          const sc = item.data;
          drawIsoDiamond(sc.x, sc.y, 2.6, 2.2, '#E2E8F0', '#94A3B8', 1);
          drawIsoBox(sc.x, sc.y, 2.6, 1.1, 0, 26, '#FFFDF7', '#FEF3C7', '#E7DCCB', '#78350F');
          drawLimasanRoof(sc.x - 0.06, sc.y - 0.06, 2.72, 1.22, 26, 12, '#B45309', 0.3);
          // Flagpole with Merah Putih!
          const fp = gridToWorld(sc.x + 1.3, sc.y + 1.6, 0);
          ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fp.x, fp.y); ctx.lineTo(fp.x, fp.y - 26); ctx.stroke();
          ctx.fillStyle = '#DC2626'; ctx.fillRect(fp.x, fp.y - 26, 11, 4);
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect(fp.x, fp.y - 22, 11, 4);
          const lp = gridToWorld(sc.x + 1.3, sc.y + 0.8, 44);
          drawWorldLabel(lp.x, lp.y, sc.label, 'rgba(30,58,138,0.9)', '#FFFFFF', '#F8FAFC');
          recordBuildingHitbox({ id: 'sekolah', type: 'sekolah', name: sc.label, x: sc.x, y: sc.y, isPublic: true }, sc.x, sc.y, 2.6, 2.2, 38);
        } else if (item.kind === 'pasar') {
          const ps = item.data;
          drawIsoBox(ps.x, ps.y, 2.6, 2.0, 0, 22, '#FDE68A', '#FFFBEB', '#F59E0B', '#92400E');
          drawLimasanRoof(ps.x - 0.08, ps.y - 0.08, 2.76, 2.16, 22, 14, '#0F766E', 0.28);
          drawRightWallQuad(ps.x, ps.y, 2.6, 2.0, 0.1, 0.9, 4, 14, '#D9532F', '#7C2D12');
          const lp = gridToWorld(ps.x + 1.3, ps.y + 1.0, 42);
          drawWorldLabel(lp.x, lp.y, ps.label, 'rgba(15,118,110,0.92)', '#FFFFFF', '#FACC15');
          recordBuildingHitbox({ id: 'pasar', type: 'pasar', name: ps.label, x: ps.x, y: ps.y, isPublic: true }, ps.x, ps.y, 2.6, 2.0, 36);
        } else if (item.kind === 'lighthouse') {
          const lh = item.data;
          drawIsoBox(lh.x, lh.y, 1.0, 1.0, 0, 22, '#FFFFFF', '#F8FAFC', '#E2E8F0', '#64748B');
          drawIsoBox(lh.x + 0.1, lh.y + 0.1, 0.8, 0.8, 22, 18, '#DC2626', '#EF4444', '#B91C1C', '#7F1D1D');
          drawIsoBox(lh.x + 0.18, lh.y + 0.18, 0.64, 0.64, 40, 12, '#FACC15', '#FEF08A', '#FDE047', '#A16207');
          const lp = gridToWorld(lh.x + 0.5, lh.y + 0.5, 58);
          drawWorldLabel(lp.x, lp.y, lh.label, 'rgba(185,28,28,0.9)', '#FFFFFF', '#FACC15');
        } else if (item.kind === 'palm') {
          const pm = item.data;
          const pp = gridToWorld(pm.x, pm.y, 0);
          const sway = Math.sin((animTime || 0) * 2 + pm.x) * 2.2;
          ctx.strokeStyle = '#92400E'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(pp.x, pp.y); ctx.quadraticCurveTo(pp.x + 3, pp.y - 12, pp.x + sway, pp.y - 24); ctx.stroke();
          ctx.strokeStyle = '#15803D'; ctx.lineWidth = 2.6;
          [[-12, 4], [-10, -5], [0, -9], [10, -5], [12, 4]].forEach(([dx, dy]) => {
            ctx.beginPath(); ctx.moveTo(pp.x + sway, pp.y - 24); ctx.quadraticCurveTo(pp.x + sway + dx * 0.6, pp.y - 28 + dy * 0.4, pp.x + sway + dx, pp.y - 22 + dy); ctx.stroke();
          });
        } else if (item.kind === 'perumahan') {
          const ph = item.data;
          // Detailed Indonesian House: Yard + Main House + Porch + Windows + Door + Limasan Roof
          drawIsoDiamond(ph.x - 0.1, ph.y - 0.1, 1.5, 1.5, '#BBF7D0', '#86EFAC', 0.8);
          drawIsoBox(ph.x, ph.y, 1.3, 1.3, 0, 18, '#F8FAFC', '#FFFDF7', '#E2E8F0', '#64748B');
          drawRightWallQuad(ph.x, ph.y, 1.3, 1.3, 0.15, 0.42, 6, 13, night ? '#FDE68A' : '#BAE6FD', '#475569');
          drawRightWallQuad(ph.x, ph.y, 1.3, 1.3, 0.58, 0.82, 2, 13, '#7C2D12', '#451A03');
          drawLimasanRoof(ph.x - 0.08, ph.y - 0.08, 1.46, 1.46, 18, 12, ph.roof, 0.35);
        } else if (item.kind === 'futsal') {
          const ft = item.data;
          drawIsoDiamond(ft.x, ft.y, 1.8, 1.3, '#16A34A', '#FFFFFF', 1.8);
          const fc = gridToWorld(ft.x + 0.9, ft.y + 0.65, 2);
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.ellipse(fc.x, fc.y, 10, 5.5, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (item.kind === 'tree') {
          const tc = gridToWorld(item.data.x + 0.5, item.data.y + 0.5, 0);
          ctx.fillStyle = '#78350F'; ctx.fillRect(tc.x - 2.5, tc.y - 12, 5, 12);
          ctx.beginPath(); ctx.arc(tc.x, tc.y - 18, 11, 0, Math.PI * 2); ctx.fillStyle = '#15803D'; ctx.fill();
          ctx.beginPath(); ctx.arc(tc.x - 4, tc.y - 21, 7, 0, Math.PI * 2); ctx.fillStyle = '#22C55E'; ctx.fill();
        } else if (item.kind === 'zebra_and_lights') {
          // Zebra crossings around Perempatan (x:6..7, y:6..7)
          ctx.fillStyle = 'rgba(255,255,255,0.88)';
          for (let s = 0; s < 4; s++) {
            const z1 = gridToWorld(5.65, 6.12 + s * 0.42, 0.5);
            ctx.fillRect(z1.x - 5, z1.y - 1.5, 10, 2.5);
            const z2 = gridToWorld(8.25, 6.12 + s * 0.42, 0.5);
            ctx.fillRect(z2.x - 5, z2.y - 1.5, 10, 2.5);
          }
          // 2 Traffic Light Poles with cycling Red/Yellow/Green bulbs
          const tlCols = item.data.tlPhase === 0 ? ['#16A34A', '#DC2626'] : item.data.tlPhase === 1 ? ['#FACC15', '#FACC15'] : ['#DC2626', '#16A34A'];
          [[5.8, 5.8, tlCols[0]], [8.1, 8.1, tlCols[1]]].forEach(([tx, ty, col]) => {
            const tp = gridToWorld(tx, ty, 0);
            ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(tp.x, tp.y); ctx.lineTo(tp.x, tp.y - 22); ctx.stroke();
            ctx.fillStyle = '#0F172A'; ctx.fillRect(tp.x - 3.5, tp.y - 28, 7, 13);
            ctx.beginPath(); ctx.arc(tp.x, tp.y - 22, 2.4, 0, Math.PI * 2);
            ctx.fillStyle = col; ctx.fill();
          });
        } else if (item.kind === 'vehicle') {
          const v = item.data;
          const vc = gridToWorld(v.x, v.y, 2);
          ctx.save();
          if (v.vtype === 'bus') {
            // Detailed 3D Bus TransKota
            ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(vc.x, vc.y + 1, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = v.color; drawRoundedRect(vc.x - 15, vc.y - 14, 30, 13, 3); ctx.fill();
            ctx.fillStyle = '#E0F2FE'; ctx.fillRect(vc.x - 12, vc.y - 12, 24, 5);
            ctx.fillStyle = '#FACC15'; ctx.fillRect(vc.x - 15, vc.y - 5, 30, 2);
            ctx.fillStyle = '#1E293B'; ctx.beginPath(); ctx.arc(vc.x - 9, vc.y - 1, 3, 0, Math.PI * 2); ctx.arc(vc.x + 9, vc.y - 1, 3, 0, Math.PI * 2); ctx.fill();
          } else if (v.vtype === 'ojol') {
            // Motor Ojol Scooter + Green Jacket Rider
            ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.beginPath(); ctx.ellipse(vc.x, vc.y + 1, 7, 3, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#1E293B'; ctx.fillRect(vc.x - 5, vc.y - 5, 10, 4);
            ctx.fillStyle = '#16A34A'; ctx.fillRect(vc.x - 3, vc.y - 11, 6, 7);
            ctx.beginPath(); ctx.arc(vc.x, vc.y - 13, 3, 0, Math.PI * 2); ctx.fillStyle = '#15803D'; ctx.fill();
          } else {
            // Detailed City Sedan with cabin roof & wheels
            ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(vc.x, vc.y + 1, 11, 4.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = v.color; drawRoundedRect(vc.x - 10, vc.y - 8, 20, 7, 2.5); ctx.fill();
            ctx.fillStyle = shadeColor(v.color, 18); drawRoundedRect(vc.x - 6, vc.y - 13, 12, 6, 2); ctx.fill();
            ctx.fillStyle = '#BAE6FD'; ctx.fillRect(vc.x - 4.5, vc.y - 12, 9, 3.5);
            ctx.fillStyle = '#0F172A'; ctx.beginPath(); ctx.arc(vc.x - 6, vc.y - 1, 2.4, 0, Math.PI * 2); ctx.arc(vc.x + 6, vc.y - 1, 2.4, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        } else if (item.kind === 'pedestrian') {
          const pd = item.data;
          const pp = gridToWorld(pd.x, pd.y, 0);
          const bob = Math.abs(Math.sin((animTime || 0) * 7 + pd.x)) * 1.8;
          ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.ellipse(pp.x, pp.y, 4, 2, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#334155'; ctx.fillRect(pp.x - 2, pp.y - 5, 4, 5);
          ctx.fillStyle = pd.shirt; ctx.fillRect(pp.x - 3, pp.y - 11 - bob, 6, 6);
          ctx.beginPath(); ctx.arc(pp.x, pp.y - 13.5 - bob, 2.8, 0, Math.PI * 2); ctx.fillStyle = pd.skin; ctx.fill();
        } else if (item.kind === 'animal') {
          const an = item.data;
          const ap = gridToWorld(an.x, an.y, 0);
          const hop = Math.abs(Math.sin((animTime || 0) * 6 + an.x)) * 1.2;
          if (an.atype === 'cat') {
            // Kucing Oren!
            ctx.fillStyle = '#EA580C';
            ctx.beginPath(); ctx.ellipse(ap.x, ap.y - 3 - hop, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(ap.x + 4, ap.y - 5 - hop, 2.8, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = '#EA580C'; ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.moveTo(ap.x - 4, ap.y - 4 - hop); ctx.quadraticCurveTo(ap.x - 8, ap.y - 9, ap.x - 6, ap.y - 10); ctx.stroke();
          } else {
            // Anjing Penjaga!
            ctx.fillStyle = '#78350F';
            ctx.beginPath(); ctx.ellipse(ap.x, ap.y - 4 - hop, 6.5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.arc(ap.x + 5.5, ap.y - 6.5 - hop, 3.2, 0, Math.PI * 2); ctx.fill();
          }
        } else if (item.kind === 'boat') {
          const bp = gridToWorld(item.data.x, item.data.y, 0);
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.moveTo(bp.x - 16, bp.y); ctx.lineTo(bp.x + 16, bp.y); ctx.lineTo(bp.x + 11, bp.y + 6); ctx.lineTo(bp.x - 11, bp.y + 6); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#D9532F'; ctx.fillRect(bp.x - 6, bp.y - 7, 12, 7);
          ctx.fillStyle = '#BAE6FD'; ctx.fillRect(bp.x - 4, bp.y - 5, 8, 3);
        } else if (item.kind === 'empty_nbr_sign') {
          const sp = gridToWorld(item.data.x + 0.5, item.data.y + 0.5, 16);
          drawWorldLabel(sp.x, sp.y, 'Pulau Tetangga · Undang Teman', 'rgba(35,31,32,0.84)', '#FFFDF7', '#F59E0B');
        } else if (item.kind === 'npc') {
          drawNpcAgent(item.data);
        }
      }

      // 6. Draw NPC speech bubbles on top layer so roofs never clip them
      for (let i = 0; i < agents.length; i++) {
        if (agents[i].bubble) {
          drawNpcBubble(agents[i]);
        }
      }

      ctx.restore(); // exit world camera transform

      // 6b. Coastal Panorama: Drifting Clouds & Flapping Birds across the sky!
      if (!night) {
        const cw = canvas.width / (global.devicePixelRatio || 1);
        ctx.fillStyle = 'rgba(255,255,255,0.68)';
        for (let c = 0; c < 3; c++) {
          const cx = ((animTime * (12 + c * 4) + c * 320) % (cw + 180)) - 90;
          const cy = 42 + c * 28;
          ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.arc(cx + 18, cy - 5, 20, 0, Math.PI * 2); ctx.arc(cx + 36, cy, 15, 0, Math.PI * 2); ctx.fill();
        }
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6;
        for (let b = 0; b < 4; b++) {
          const bx = ((animTime * 42 + b * 170) % (cw + 120)) - 60;
          const by = 68 + (b % 2) * 34 + Math.sin(animTime * 3 + b) * 6;
          const flap = Math.sin(animTime * 10 + b * 1.5) * 4;
          ctx.beginPath(); ctx.moveTo(bx - 6, by + flap); ctx.quadraticCurveTo(bx - 2, by - 3, bx, by); ctx.quadraticCurveTo(bx + 2, by - 3, bx + 6, by + flap); ctx.stroke();
        }
      }

      // 7. Screen-space weather & time-of-day lighting effects
      updateAndDrawWeather(weather, G.hour, safeDt);

      ctx.restore(); // exit DPR scale
    }
  };

  global.JKRenderer = JKRenderer;
})(window);
