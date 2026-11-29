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

  // Visual SVG Interior Renderer for Each Individual Room!
  function renderRoomInteriorSVG(room, resident) {
    const tier = global.JKData.ROOM_TIERS.find(t => t.id === room.tier) || global.JKData.ROOM_TIERS[0];
    const up = room.upgrades || {};
    const bedColor = up.bed ? '#D9532F' : '#94A3B8';
    const pillowColor = up.bed ? '#FFFDF7' : '#E2E8F0';
    const acSvg = up.cooling
      ? `<rect x="122" y="10" width="48" height="14" rx="3" fill="#FFFFFF" stroke="#64748B" stroke-width="1.5"/><line x1="128" y1="20" x2="164" y2="20" stroke="#38BDF8" stroke-width="2"/>`
      : `<circle cx="152" cy="24" r="9" fill="#CBD5E1" stroke="#475569" stroke-width="1.5"/><line x1="146" y1="24" x2="158" y2="24" stroke="#475569" stroke-width="1.5"/>`;
    const bathSvg = up.bath
      ? `<rect x="122" y="76" width="56" height="44" rx="4" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.5"/><text x="150" y="102" text-anchor="middle" font-size="9" font-weight="700" fill="#0369A1">KM Dalam</text>`
      : `<rect x="132" y="90" width="44" height="28" rx="3" fill="#E2E8F0" stroke="#94A3B8" stroke-width="1"/><text x="154" y="107" text-anchor="middle" font-size="8" fill="#64748B">Lemari</text>`;
    const deskSvg = up.desk
      ? `<rect x="14" y="88" width="58" height="28" rx="3" fill="#92400E"/><rect x="28" y="92" width="24" height="14" rx="2" fill="#38BDF8" stroke="#0F172A" stroke-width="1.5"/>`
      : `<rect x="14" y="94" width="44" height="20" rx="2" fill="#B45309"/>`;
    const resDot = resident
      ? `<circle cx="96" cy="70" r="14" fill="${resident.avatar?.outfitColor || '#1D4ED8'}" stroke="#FFFFFF" stroke-width="2"/><circle cx="96" cy="58" r="8" fill="${resident.avatar?.skin || '#E8BA94'}"/>`
      : `<text x="96" y="68" text-anchor="middle" font-size="10" font-weight="600" fill="#6B6159">Kamar Kosong</text>`;

    return `<svg viewBox="0 0 190 130" width="100%" style="display:block;border-radius:10px;border:1.5px solid #D9CBB6;background:${tier.wallTint}">
      <!-- Floor -->
      <rect x="0" y="42" width="190" height="88" fill="${tier.floorTint}"/>
      <!-- Window -->
      <rect x="64" y="10" width="42" height="24" rx="2" fill="#BAE6FD" stroke="#64748B" stroke-width="1.5"/>
      <line x1="85" y1="10" x2="85" y2="34" stroke="#64748B" stroke-width="1.5"/>
      <!-- Cooling (AC or Fan) -->
      ${acSvg}
      <!-- Bed -->
      <rect x="12" y="46" width="58" height="34" rx="4" fill="${bedColor}" stroke="#231F20" stroke-width="1.2"/>
      <rect x="16" y="51" width="14" height="24" rx="3" fill="${pillowColor}"/>
      <!-- Desk -->
      ${deskSvg}
      <!-- Bath / Wardrobe -->
      ${bathSvg}
      <!-- Resident inside room -->
      ${resDot}
    </svg>`;
  }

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
          roof: this.G.custom.roof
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
            juraganCode: session?.juraganCode || 'JK-1024'
          };
          await global.JKAuth.bootstrapProfile(prof);
          const fresh = defaultGameState(prof);
          this.startGame(fresh);
          this.saveGame(true);
          this.showTutorialStep(0);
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
      show('hud-top', 'flex');
      show('story-chip', 'block');
      show('neighbor-dock', 'flex');
      show('cam-controls', 'flex');
      show('hud-bottom', 'flex');

      const canvas = $('game-canvas');
      if (canvas && global.JKRenderer) {
        global.JKRenderer.init(canvas, {
          onBuildingClick: (b) => {
            global.JKAudio.init(); global.JKAudio.sfx('click');
            if (b.type === 'kos_utama') this.openPanel('kos');
            else toast(`${global.JKData.PLACEABLES[b.type]?.name || b.type} aktif melayani warga.`);
          },
          onNeighborClick: () => {
            global.JKAudio.init(); global.JKAudio.sfx('click');
            this.openPanel('multiplayer');
          },
          onTileClick: (gx, gy) => this.handleEditTileClick(gx, gy)
        });
      }

      this.recalcMetrics();
      this.updateHud();
      this.renderEditToolbar();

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

      onClick('btn-audio-quick', () => {
        global.JKAudio.init();
        const muted = global.JKAudio.toggleMute();
        const b = $('btn-audio-quick'); if (b) b.textContent = muted ? 'Senyap' : 'Audio';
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
        this.G.hour += simDt * 0.165;
        if (this.G.hour >= 24) { this.G.hour -= 24; this.onNewDay(); }
        const tod = this.G.hour < 11 ? 'pagi' : this.G.hour < 15.5 ? 'siang' : this.G.hour < 18.5 ? 'sore' : 'malam';
        global.JKAudio.setMood(tod, this.G.weather);

        if (!this.G.pendingEvent) {
          this.G.eventCooldown -= simDt;
          if (this.G.eventCooldown <= 0 && this.G.residents.length >= 1) {
            this.G.pendingEvent = global.JKMinigames.pickEvent(this.G);
            this.G.eventCooldown = 28 + Math.random() * 16;
            global.JKAudio.sfx('bell');
            toast(`Kejadian baru: ${this.G.pendingEvent.title}. Buka tab Kejadian.`);
            this.updateHud();
          }
        }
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

      if (this.G.day % 7 === 0) this.settleBillingCycle();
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
      const bizIn = this.G.buildings.reduce((s, b) => {
        const net = global.JKData.PLACEABLES[b.type]?.monthlyNet || 0;
        return s + (net > 0 ? net : 0);
      }, 0);
      const wifiOut = this.G.residents.length > 0 ? 350000 : 150000;
      const rtOut = 120000 + this.G.floors * 45000;
      const maintOut = this.G.buildings.reduce((s, b) => {
        const net = global.JKData.PLACEABLES[b.type]?.monthlyNet || 0;
        return s + (net < 0 ? Math.abs(net) : 0);
      }, 0);
      const net = rentIn + bizIn - (plnOut + pdamOut + wifiOut + rtOut + maintOut);
      return { rentIn, bizIn, plnOut, pdamOut, wifiOut, rtOut, maintOut, net };
    },

    settleBillingCycle() {
      const b = this.calcMonthlyBreakdown();
      this.G.cash += b.net;
      this.G.lastLedger = { day: this.G.day, ...b };
      this.G.stats.monthsPassed = (this.G.stats.monthsPassed || 0) + 1;
      global.JKAudio.sfx(b.net >= 0 ? 'coin' : 'warn');
      toast(`Tutup buku Hari ${this.G.day}: bersih ${fmtRp(b.net)}`, b.net >= 0 ? 'ok' : 'err');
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
        res.mood = Math.max(30, Math.min(100, 68 + fx.totalMood + roomBonus));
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
      setTxt('hud-occ', `${this.G.residents.length} / ${this.G.rooms.length}`);
      setTxt('hud-rep-mood', `${this.G.rep} / ${avgMood}%`);
      const wMap = { cerah: 'Cerah', mendung: 'Mendung', hujan: 'Hujan', badai: 'Badai' };
      setTxt('hud-weather', wMap[this.G.weather] || 'Cerah');

      const connEl = $('hud-conn');
      const st = global.JKMultiplayer.state;
      const stLabel = st === 'LIVE BERSAMA' ? 'Live bersama' : st === 'TERHUBUNG' ? 'Terhubung' : st === 'MENYINKRONKAN' ? 'Sinkron...' : 'Offline';
      setTxt('hud-conn-txt', stLabel);
      if (connEl) connEl.className = 'conn-status ' + (st === 'LIVE BERSAMA' ? 'live' : st === 'TERHUBUNG' ? 'connected' : '');

      const act = global.JKData.STORY_ACTS.find(a => a.act === this.G.storyAct);
      const chip = $('story-chip');
      if (act && chip) {
        const done = act.check(this.G);
        chip.classList.toggle('ready', done);
        setTxt('story-chip-title', done ? `${act.title} (Siap klaim!)` : act.title);
        setTxt('story-chip-goal', act.goalText);
      } else if (chip) {
        chip.classList.remove('ready');
        setTxt('story-chip-title', 'Mode Juragan Kepulauan');
        setTxt('story-chip-goal', 'Kelola kota & kamar di 4 daerah tanpa batas.');
      }

      const nbr = global.JKMultiplayer.getActiveNeighbor();
      if (nbr) {
        setTxt('nbr-active-name', nbr.display_name);
        setTxt('nbr-active-meta', `${nbr.juragan_code} (${nbr.online ? 'Online' : 'Offline'})`);
      } else {
        setTxt('nbr-active-name', 'Pulau Tetangga');
        setTxt('nbr-active-meta', 'Belum ada teman');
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

    openPanel(panel) {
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

        const html = `
          <div class="list-card" style="background:#fef4e3;border-color:#d98218">
            <div>
              <strong>Dampak Tata Letak Kota: ${fx.totalMood >= 0 ? '+' : ''}${fx.totalMood} Mood · DTK ${this.G.dtk}/100</strong>
              <small>${fx.details.slice(0, 2).map(d => `${d.label} (${d.effect})`).join(' · ') || 'Bangun Taman/Warkop dekat kos di Tata Kota!'}</small>
            </div>
            <button type="button" class="btn btn-amber btn-sm" id="btn-add-floor">+ Lantai ${this.G.floors + 1} (${fmtRp(floorCost)})</button>
          </div>

          <div class="floor-tabs">
            ${Array.from({ length: this.G.floors }, (_, i) => i + 1).map(f => `
              <button type="button" class="btn btn-sm ${f === this.selectedFloor ? 'btn-primary' : 'btn-soft'} btn-floor-tab" data-f="${f}">Lantai ${f}</button>
            `).join('')}
          </div>

          <div class="room-grid">
            ${floorRooms.map(rm => {
              const res = this.G.residents.find(x => x.id === rm.residentId);
              const rent = global.JKData.calcRoomRent(rm, this.G.district);
              return `
                <button type="button" class="room-card ${rm.id === selRoom.id ? 'selected' : ''}" data-rid="${rm.id}">
                  <div class="room-card-top">
                    <span class="room-no">Kamar ${rm.roomNo} (${rm.tier})</span>
                    <span class="room-status ${res ? 'occ' : 'empty'}">${res ? res.name.split(' ')[0] : 'Kosong'}</span>
                  </div>
                  ${renderRoomInteriorSVG(rm, res)}
                  <div style="display:flex;justify-content:space-between;font-size:0.75rem;color:#6b6159;margin-top:6px">
                    <span>Sewa: <strong style="color:#1f8a5b">${fmtRp(rent)}</strong></span>
                    <span>Bersih: ${rm.cleanliness}%</span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <!-- Individual Room Interior Inspector & Upgrade Panel -->
          <div class="room-inspector">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px">
              <strong>Inspeksi &amp; Upgrade Kamar ${selRoom.roomNo} (Kelas ${selRoom.tier.toUpperCase()} · Sewa ${fmtRp(selRent)})</strong>
              <div style="display:flex;gap:6px">
                <button type="button" class="btn btn-soft btn-sm" id="btn-clean-room">Bersihkan (Rp 50rb)</button>
                ${nextTier ? `<button type="button" class="btn btn-teal btn-sm" id="btn-up-tier">Naik ke ${nextTier.name} (${fmtRp(nextTier.upgradeCost)})</button>` : '<span class="room-status occ">Kelas Maksimal</span>'}
              </div>
            </div>
            <div class="room-inspect-grid">
              <div>${renderRoomInteriorSVG(selRoom, selRes)}</div>
              <div>
                ${selRes ? `
                  <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px">
                    ${global.JKAvatar.renderAvatarSVG(selRes.avatar, selRes.mood >= 70 ? 'senang' : 'serius', 44)}
                    <div>
                      <strong>${selRes.name}</strong>
                      <div style="font-size:0.78rem;color:#6b6159">${selRes.role} asal ${selRes.hometown || 'Indonesia'} · Mood ${selRes.mood}% · ${selRes.trait}</div>
                    </div>
                  </div>
                ` : '<div style="font-size:0.84rem;color:#9c590a;font-weight:600;margin-bottom:8px">Kamar ini masih kosong. Pilih pelamar di bawah untuk langsung masuk ke Kamar ' + selRoom.roomNo + '.</div>'}
                <div style="font-size:0.78rem;font-weight:700;color:#4a423d">Upgrade Perabotan Kamar ${selRoom.roomNo}:</div>
                <div class="upgrade-chips">
                  ${Object.values(global.JKData.ROOM_UPGRADES).map(u => {
                    const owned = Boolean(selRoom.upgrades?.[u.id]);
                    return `<button type="button" class="btn btn-sm ${owned ? 'btn-teal' : 'btn-soft'} btn-room-up" data-uk="${u.id}" ${owned ? 'disabled' : ''}>
                      ${owned ? `${u.name} (Terpasang)` : `+ ${u.name} (${fmtRp(u.cost)})`}
                    </button>`;
                  }).join('')}
                </div>
              </div>
            </div>
          </div>

          <h3 style="margin:12px 0 8px;font-size:0.92rem">Pelamar Unik Tersedia (${this.G.applicants.length})</h3>
          ${this.G.applicants.map((ap, i) => `
            <div class="list-card">
              <div style="display:flex;align-items:center;gap:10px">
                ${global.JKAvatar.renderAvatarSVG(ap.avatar, 'senang', 42)}
                <div>
                  <strong>${ap.name} (${ap.role})</strong>
                  <small>Asal ${ap.hometown || 'Bandung'} · ${ap.trait} · Minat: ${ap.preferredTier}</small>
                </div>
              </div>
              <button type="button" class="btn btn-primary btn-sm btn-accept-ap" data-idx="${i}">Masuk ${selRes ? 'Kamar Kosong' : 'Kamar ' + selRoom.roomNo}</button>
            </div>
          `).join('')}
        `;
        this.openModal('Denah Kamar, Interior & Penghuni', html);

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
            global.JKAudio.sfx('click'); this.openPanel('kos');
          });
        });

        const addFloorBtn = $('btn-add-floor');
        if (addFloorBtn) addFloorBtn.addEventListener('click', () => {
          if (this.G.cash < floorCost) { toast('Kas belum cukup untuk bangun lantai baru.', 'err'); return; }
          this.G.cash -= floorCost;
          this.G.floors += 1;
          this.G.rooms.push(...global.JKData.createFloorRooms(this.G.floors));
          this.selectedFloor = this.G.floors;
          this.selectedRoomId = `r_${this.G.floors}01`;
          this.G.rep += 18;
          global.JKAudio.sfx('build');
          toast(`Lantai ${this.G.floors} (+4 kamar baru) selesai dibangun!`, 'ok');
          this.recalcMetrics(); this.updateHud(); this.openPanel('kos');
        });

        const cleanBtn = $('btn-clean-room');
        if (cleanBtn) cleanBtn.addEventListener('click', () => {
          if (this.G.cash < 50000) { toast('Kas kurang dari Rp 50.000.', 'err'); return; }
          this.G.cash -= 50000; selRoom.cleanliness = 100;
          global.JKAudio.sfx('success'); toast(`Kamar ${selRoom.roomNo} bersih mengkilap (100%)!`, 'ok');
          this.recalcMetrics(); this.updateHud(); this.openPanel('kos');
        });

        const upTierBtn = $('btn-up-tier');
        if (upTierBtn && nextTier) upTierBtn.addEventListener('click', () => {
          if (this.G.cash < nextTier.upgradeCost) { toast(`Butuh ${fmtRp(nextTier.upgradeCost)}.`, 'err'); return; }
          this.G.cash -= nextTier.upgradeCost; selRoom.tier = nextTier.id; this.G.rep += 10;
          global.JKAudio.sfx('build'); toast(`Kamar ${selRoom.roomNo} naik ke kelas ${nextTier.name}!`, 'ok');
          this.recalcMetrics(); this.updateHud(); this.openPanel('kos');
        });

        document.querySelectorAll('.btn-room-up').forEach(btn => {
          btn.addEventListener('click', () => {
            const u = global.JKData.ROOM_UPGRADES[btn.dataset.uk];
            if (!u || selRoom.upgrades[u.id]) return;
            if (this.G.cash < u.cost) { toast(`Butuh ${fmtRp(u.cost)} untuk pasang ${u.name}.`, 'err'); return; }
            this.G.cash -= u.cost;
            selRoom.upgrades[u.id] = true;
            this.G.rep += 6;
            global.JKAudio.sfx('build');
            toast(`${u.name} terpasang di Kamar ${selRoom.roomNo}! Interior & sewa meningkat.`, 'ok');
            this.recalcMetrics(); this.updateHud(); this.openPanel('kos');
          });
        });

        document.querySelectorAll('.btn-accept-ap').forEach(btn => {
          btn.addEventListener('click', () => {
            const targetRoom = !selRoom.residentId ? selRoom : this.G.rooms.find(r => !r.residentId);
            if (!targetRoom) { toast('Semua kamar penuh! Tambah lantai baru dulu.', 'err'); return; }
            const idx = Number(btn.dataset.idx);
            const ap = this.G.applicants.splice(idx, 1)[0];
            if (!ap) return;
            ap.roomId = targetRoom.id;
            targetRoom.residentId = ap.id;
            this.G.residents.push(ap);
            const dp = Math.round(global.JKData.calcRoomRent(targetRoom, this.G.district) * 0.5);
            this.G.cash += dp; this.G.rep += 6;
            // Immediately replenish a brand new unique applicant
            const used = this.getUsedNamesSet();
            this.G.applicants.push(global.JKData.createApplicant(this.G.district, used));
            this.G.usedNames = Array.from(used);
            global.JKNpcAI.syncResidents(this.G);
            global.JKAudio.sfx('coin');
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
          <div class="ledger-row total"><span>Estimasi laba bersih per siklus</span><span class="tabular" style="color:${b.net >= 0 ? '#1f8a5b' : '#c23535'}">${fmtRp(b.net)}</span></div>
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
              <button type="button" class="btn btn-soft btn-sm btn-sel-slot" data-idx="${idx}">${idx === mp.activeSlotIndex ? 'Aktif' : 'Sandar'}</button>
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
