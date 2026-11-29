// Juragan Kos v1.0.1 — Main Game Controller (Null-Safe DOM, Form Submit, Escape Key, All Systems)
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

  function defaultGameState(profile) {
    const dist = profile.district || 'kampus';
    const dCfg = global.JKData.DISTRICTS[dist] || global.JKData.DISTRICTS.kampus;
    return {
      schemaVersion: 4,
      playerName: profile.displayName || 'Juragan',
      kosName: profile.kosName || 'Kos Nusantara',
      juraganCode: profile.juraganCode || 'JK-1024',
      district: dist,
      avatar: profile.avatar || global.JKAvatar.defaultAvatar(),
      cash: 3200000,
      rep: 65,
      dtk: 54,
      day: 1,
      hour: 7.5,
      speed: 1,
      weather: 'cerah',
      floors: 1,
      roomsPerFloor: 4,
      roomTier: 'standar',
      custom: { wall: dCfg.kosWall, roof: dCfg.kosRoof },
      storyAct: 1,
      storyClaimed: [],
      buildings: [
        { id: 'b_kos', type: 'kos_utama', x: 4, y: 4, rot: 0 },
        { id: 'b_park', type: 'parkir_motor', x: 8, y: 4, rot: 0 }
      ],
      residents: [],
      applicants: [
        global.JKData.createApplicant(dist, 0),
        global.JKData.createApplicant(dist, 3),
        global.JKData.createApplicant(dist, 7)
      ],
      pendingEvent: null,
      eventCooldown: 14,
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
          this.startGame(saved);
          return;
        }
        this.showSetupStep(session);
      } else {
        const screen = $('auth-screen');
        if (screen) screen.classList.remove('hidden');
      }
    },

    loadLocalSave(userId) {
      try {
        const raw = localStorage.getItem(SAVE_PREFIX + userId);
        return raw ? JSON.parse(raw) : null;
      } catch (_) {
        return null;
      }
    },

    saveGame(syncCloudNow = false) {
      const session = global.JKAuth.getSession();
      if (!session || !this.G) return;
      const payload = {
        ...this.G,
        mp: global.JKMultiplayer.exportState(),
        savedAt: Date.now()
      };
      try {
        localStorage.setItem(SAVE_PREFIX + session.userId, JSON.stringify(payload));
      } catch (_) {}

      if (syncCloudNow) {
        const snap = {
          district: this.G.district,
          floors: this.G.floors,
          rooms: this.G.floors * this.G.roomsPerFloor,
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
          global.JKAudio.init();
          global.JKAudio.sfx('click');
          const email = ($('inp-email')?.value || '').trim();
          const pw = $('inp-password')?.value || '';
          const name = ($('inp-reg-name')?.value || '').trim();
          if (errEl) errEl.textContent = 'Memproses...';

          const res = this.authMode === 'register'
            ? await global.JKAuth.register(email, pw, name)
            : await global.JKAuth.login(email, pw);

          if (!res.ok) {
            if (errEl) errEl.textContent = res.error;
            global.JKAudio.sfx('warn');
            return;
          }
          if (errEl) errEl.textContent = '';
          const saved = this.loadLocalSave(res.session.userId);
          if (saved) this.startGame(saved);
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
          global.JKAudio.init();
          global.JKAudio.sfx('success');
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
          setTimeout(() => this.openStoryModal(), 360);
        });
      }
    },

    showSetupStep(session) {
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
            <strong>${d.name}</strong>
            <span>${d.baseRentRange}</span>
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
        <div style="grid-column:1/-1"><label style="font-size:0.75rem;color:#57534e">Warna kulit</label>
          <div class="swatch-row">${O.skins.map(s => `<button type="button" class="swatch ${avatarObj.skin === s.id ? 'active' : ''}" data-k="skin" data-v="${s.id}" style="background:${s.id}" aria-label="${s.label}"></button>`).join('')}</div>
        </div>
        <div style="grid-column:1/-1"><label style="font-size:0.75rem;color:#57534e">Warna baju</label>
          <div class="swatch-row">${O.outfitColors.map(s => `<button type="button" class="swatch ${avatarObj.outfitColor === s.id ? 'active' : ''}" data-k="outfitColor" data-v="${s.id}" style="background:${s.id}" aria-label="${s.label}"></button>`).join('')}</div>
        </div>
      `;

      const bindSel = (suffix, key) => {
        const el = $(`${controlsId}-${suffix}`);
        if (el) el.addEventListener('change', e => { avatarObj[key] = e.target.value; updatePrev(); });
      };
      bindSel('hair', 'hair');
      bindSel('outfit', 'outfit');
      bindSel('glasses', 'glasses');
      bindSel('acc', 'accessory');

      ctrlEl.querySelectorAll('.swatch').forEach(btn => {
        btn.addEventListener('click', () => {
          avatarObj[btn.dataset.k] = btn.dataset.v;
          ctrlEl.querySelectorAll(`.swatch[data-k="${btn.dataset.k}"]`).forEach(b => b.classList.toggle('active', b === btn));
          updatePrev();
        });
      });
    },

    startGame(stateObj) {
      this.G = stateObj;
      if (!this.G.stats) this.G.stats = { neighborHelps: 0, minigamesWon: 0, monthsPassed: 0 };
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
            global.JKAudio.init();
            global.JKAudio.sfx('click');
            if (b.type === 'kos_utama') this.openPanel('kos');
            else toast(`${global.JKData.PLACEABLES[b.type]?.name || b.type} beroperasi normal.`);
          },
          onNeighborClick: () => {
            global.JKAudio.init();
            global.JKAudio.sfx('click');
            this.openPanel('multiplayer');
          },
          onTileClick: (gx, gy) => this.handleEditTileClick(gx, gy)
        });
      }

      this.recalcMetrics();
      this.updateHud();
      this.renderEditToolbar();

      if (global.JKMultiplayer.pendingInviteCode) {
        const code = global.JKMultiplayer.pendingInviteCode;
        global.JKMultiplayer.pendingInviteCode = null;
        global.JKMultiplayer.addFriendByCode(code, this.G.juraganCode).then(r => {
          if (r.ok) toast(`Tetangga ${r.friend.display_name} (${code}) bergabung ke Dermaga.`, 'ok');
        });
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
      if (backdrop) {
        backdrop.addEventListener('click', (e) => {
          if (e.target.id === 'modal-backdrop') this.closeModal();
        });
      }
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closeModal();
          if (this.editMode) this.toggleEditMode(false);
        }
      });

      document.querySelectorAll('.spd-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          global.JKAudio.init();
          global.JKAudio.sfx('click');
          if (!this.G) return;
          this.G.speed = Number(btn.dataset.spd);
          document.querySelectorAll('.spd-btn').forEach(b => b.classList.toggle('active', b === btn));
        });
      });

      onClick('btn-audio-quick', () => {
        global.JKAudio.init();
        const muted = global.JKAudio.toggleMute();
        const b = $('btn-audio-quick');
        if (b) b.textContent = muted ? 'Senyap' : 'Audio';
      });

      onClick('btn-hud-profile', () => this.openPanel('settings'));
      const profWrap = $('btn-hud-profile');
      if (profWrap) {
        profWrap.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.openPanel('settings'); }
        });
      }

      onClick('story-chip', () => this.openStoryModal());

      onClick('btn-nbr-next', () => {
        global.JKAudio.init();
        global.JKAudio.sfx('click');
        const list = global.JKMultiplayer.neighbors;
        if (list.length > 0) {
          global.JKMultiplayer.selectSlot((global.JKMultiplayer.activeSlotIndex + 1) % list.length);
          this.updateHud();
          toast(`Pulau tetangga berganti ke ${global.JKMultiplayer.getActiveNeighbor().kos_name}.`);
        }
      });

      onClick('btn-nbr-visit', () => {
        global.JKAudio.init();
        global.JKAudio.sfx('click');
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
          global.JKAudio.init();
          global.JKAudio.sfx('click');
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
        if (this.G.hour >= 24) {
          this.G.hour -= 24;
          this.onNewDay();
        }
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
      if (this.saveTimer >= 12) {
        this.saveTimer = 0;
        this.saveGame(false);
      }
      this.updateClockOnly();
    },

    onNewDay() {
      this.G.day += 1;
      this.G.weather = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];
      if (this.G.applicants.length < 4) {
        this.G.applicants.push(global.JKData.createApplicant(this.G.district, this.G.day));
      }
      if (this.G.day % 7 === 0) this.settleBillingCycle();
      this.recalcMetrics();
      this.updateHud();
      this.saveGame(true);
    },

    calcMonthlyBreakdown() {
      const d = global.JKData.DISTRICTS[this.G.district] || global.JKData.DISTRICTS.kampus;
      const tier = global.JKData.ROOM_TIERS.find(t => t.id === this.G.roomTier) || global.JKData.ROOM_TIERS[0];
      const occ = this.G.residents.length;
      const rentIn = Math.round(occ * tier.baseRent * d.rentMult);
      const bizIn = this.G.buildings.reduce((s, b) => {
        const net = global.JKData.PLACEABLES[b.type]?.monthlyNet || 0;
        return s + (net > 0 ? net : 0);
      }, 0);
      const plnOut = Math.round(occ * tier.elecCost * d.utilMult);
      const pdamOut = Math.round(occ * tier.waterCost * d.utilMult);
      const wifiOut = occ > 0 ? 350000 : 150000;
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
      const kos = this.G.buildings.find(b => b.type === 'kos_utama') || { x: 4, y: 4 };
      let dtk = 40 + this.G.floors * 8;
      let moodMod = 0;
      this.G.buildings.forEach(b => {
        const def = global.JKData.PLACEABLES[b.type];
        if (!def) return;
        dtk += def.dtk || 0;
        if (def.moodBonus) {
          const dist = Math.hypot(b.x - kos.x, b.y - kos.y);
          if (dist <= (def.radius || 3) + 1.5) moodMod += def.moodBonus;
        }
      });
      this.G.dtk = Math.min(100, dtk);
      this.G.residents.forEach(r => {
        r.mood = Math.max(35, Math.min(100, 74 + moodMod));
      });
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
      const maxRooms = this.G.floors * this.G.roomsPerFloor;
      const avgMood = this.G.residents.length > 0
        ? Math.round(this.G.residents.reduce((s, r) => s + r.mood, 0) / this.G.residents.length)
        : 80;

      const avEl = $('hud-avatar');
      if (avEl) avEl.innerHTML = global.JKAvatar.renderAvatarSVG(this.G.avatar, 'senang', 34);
      setTxt('hud-kos-name', this.G.kosName);
      setTxt('hud-district-name', `${d.name} (Lantai ${this.G.floors})`);
      setTxt('hud-cash', fmtRp(this.G.cash));
      setTxt('hud-occ', `${this.G.residents.length} / ${maxRooms}`);
      setTxt('hud-rep-mood', `${this.G.rep} / ${avgMood}%`);
      const wMap = { cerah: 'Cerah', mendung: 'Mendung', hujan: 'Hujan', badai: 'Badai' };
      setTxt('hud-weather', wMap[this.G.weather] || 'Cerah');

      const connEl = $('hud-conn');
      const st = global.JKMultiplayer.state;
      const stLabel = st === 'LIVE BERSAMA' ? 'Live bersama' : st === 'TERHUBUNG' ? 'Terhubung' : st === 'MENYINKRONKAN' ? 'Menyinkronkan' : 'Offline';
      setTxt('hud-conn-txt', stLabel);
      if (connEl) connEl.className = 'conn-status ' + (st === 'LIVE BERSAMA' ? 'live' : st === 'TERHUBUNG' ? 'connected' : '');

      const act = global.JKData.STORY_ACTS.find(a => a.act === this.G.storyAct);
      const chip = $('story-chip');
      if (act && chip) {
        const done = act.check(this.G);
        chip.classList.toggle('ready', done);
        setTxt('story-chip-title', done ? `${act.title} (Siap klaim)` : act.title);
        setTxt('story-chip-goal', act.goalText);
      } else if (chip) {
        chip.classList.remove('ready');
        setTxt('story-chip-title', 'Mode Juragan Kepulauan');
        setTxt('story-chip-goal', 'Kelola kota di 4 daerah tanpa batas.');
      }

      const nbr = global.JKMultiplayer.getActiveNeighbor();
      if (nbr) {
        setTxt('nbr-active-name', nbr.display_name);
        setTxt('nbr-active-meta', `${nbr.juragan_code} (${nbr.online ? 'Online' : 'Offline'})`);
      }

      const evBadge = $('badge-event');
      if (evBadge) evBadge.style.display = this.G.pendingEvent ? 'inline-flex' : 'none';
      const unreadMail = global.JKMultiplayer.mailbox.filter(m => m.status === 'unread').length;
      const mailBadge = $('badge-mail');
      if (mailBadge) {
        mailBadge.style.display = unreadMail > 0 ? 'inline-flex' : 'none';
        mailBadge.textContent = String(unreadMail);
      }
    },

    toggleEditMode(on) {
      this.editMode = Boolean(on);
      const bar = $('edit-bar');
      if (bar) bar.classList.toggle('show', this.editMode);
      if (global.JKRenderer) global.JKRenderer.setEditMode(this.editMode, this.placingType);
      if (this.editMode) toast('Mode Tata Kota aktif: pilih petak hijau yang tersambung ke jalan utama.');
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
        toast('Lokasi di luar batas lahan pulau utama.', 'err'); return;
      }
      if (def.needsRoad && !global.JKNpcAI.checkRoadAccess(this.G.buildings, gx, gy, def.w, def.h)) {
        toast('Bangunan ini harus terhubung ke akses jalan utama.', 'err');
        global.JKAudio.sfx('warn'); return;
      }
      const overlap = this.G.buildings.some(b => {
        if (this.placingType === 'kos_utama' && b.type === 'kos_utama') return false;
        const bd = global.JKData.PLACEABLES[b.type] || { w: 1, h: 1 };
        return !(gx + def.w <= b.x || gx >= b.x + bd.w || gy + def.h <= b.y || gy >= b.y + bd.h);
      });
      if (overlap) {
        toast('Petak sudah terisi bangunan lain.', 'err');
        global.JKAudio.sfx('warn'); return;
      }

      if (this.placingType === 'kos_utama') {
        const kos = this.G.buildings.find(b => b.type === 'kos_utama');
        if (kos) { kos.x = gx; kos.y = gy; }
        toast('Gedung Kos Utama berhasil dipindahkan.', 'ok');
      } else {
        if (this.G.cash < def.cost) {
          toast(`Kas belum cukup, butuh ${fmtRp(def.cost)}.`, 'err');
          global.JKAudio.sfx('warn'); return;
        }
        this.G.cash -= def.cost;
        this.G.buildings.push({ id: 'b_' + Date.now(), type: def.id, x: gx, y: gy, rot: 0 });
        toast(`${def.name} selesai dibangun.`, 'ok');
      }
      global.JKAudio.sfx('build');
      this.recalcMetrics();
      this.updateHud();
      this.saveGame(false);
    },

    openModal(title, html) {
      const t = $('modal-title');
      const b = $('modal-body');
      const m = $('modal-backdrop');
      if (t) t.textContent = title;
      if (b) b.innerHTML = html;
      if (m) m.classList.add('open');
    },

    closeModal() {
      const m = $('modal-backdrop');
      if (m) m.classList.remove('open');
    },

    openStoryModal() {
      const act = global.JKData.STORY_ACTS.find(a => a.act === this.G.storyAct);
      if (!act) {
        this.openModal('Cerita Utama Selesai', '<p>Seluruh 4 Babak Storyline sudah selesai. Kamu bebas mengembangkan kota di 4 daerah berbeda dan memimpin Festival Kepulauan.</p>');
        return;
      }
      const npc = global.JKData.STORY_NPCS[act.npc];
      const done = act.check(this.G);
      const html = `
        <div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:16px">
          ${global.JKAvatar.renderAvatarSVG(npc.avatar, done ? 'senang' : 'netral', 72)}
          <div>
            <strong>${npc.name}</strong> <span style="font-size:0.8125rem;color:#57534e">(${npc.role})</span>
            <p style="margin:6px 0 0;font-size:0.9375rem;color:#44403c;line-height:1.5">"${done ? act.completeText : act.intro}"</p>
          </div>
        </div>
        <div class="list-card">
          <div>
            <strong>Target ${act.title}</strong>
            <small>${act.goalText}</small>
          </div>
          <span style="font-size:0.75rem;font-weight:600;color:${done ? '#1f6b45' : '#57534e'}">${done ? 'Siap klaim' : 'Berjalan'}</span>
        </div>
        <div style="font-size:0.875rem;color:#1f6b45;font-weight:600;margin:12px 0">
          Hadiah babak: ${fmtRp(act.rewardCash)} dan ${act.rewardRep} Reputasi
        </div>
        ${done ? `<button type="button" class="btn btn-primary btn-full" id="btn-claim-act">Klaim hadiah dan lanjut Babak ${act.act + 1}</button>` : ''}
      `;
      this.openModal(act.title, html);
      const btn = $('btn-claim-act');
      if (btn) {
        btn.addEventListener('click', () => {
          this.G.cash += act.rewardCash;
          this.G.rep += act.rewardRep;
          this.G.storyClaimed.push(act.act);
          this.G.storyAct += 1;
          global.JKAudio.sfx('success');
          toast(`${act.title} selesai, hadiah diterima.`, 'ok');
          this.updateHud();
          this.saveGame(true);
          this.closeModal();
        });
      }
    },

    openPanel(panel) {
      if (!this.G) return;
      if (this.editMode) this.toggleEditMode(false);

      if (panel === 'kos') {
        const maxRooms = this.G.floors * this.G.roomsPerFloor;
        const floorCost = 2200000 + this.G.floors * 1400000;
        const html = `
          <div class="list-card">
            <div>
              <strong>Gedung Kos (Lantai ${this.G.floors}, ${this.G.residents.length}/${maxRooms} kamar terisi)</strong>
              <small>Standar kamar: ${this.G.roomTier.toUpperCase()}, Daya Tarik Kawasan: ${this.G.dtk}/100</small>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-add-floor">Tambah Lantai ${this.G.floors + 1} (${fmtRp(floorCost)})</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 16px">
            ${global.JKData.ROOM_TIERS.map(t => `
              <button type="button" class="btn btn-sm ${this.G.roomTier === t.id ? 'btn-teal' : 'btn-soft'} btn-tier" data-tier="${t.id}">
                ${t.name} (${t.id === this.G.roomTier ? 'Aktif' : fmtRp(t.buildCost)})
              </button>
            `).join('')}
          </div>
          <h3 style="margin:12px 0 8px;font-size:0.9375rem;font-weight:600">Pelamar masuk (${this.G.applicants.length})</h3>
          ${this.G.applicants.length === 0 ? '<p style="font-size:0.875rem;color:#57534e">Belum ada pelamar baru hari ini.</p>' : this.G.applicants.map((ap, i) => `
            <div class="list-card">
              <div style="display:flex;align-items:center;gap:10px">
                ${global.JKAvatar.renderAvatarSVG(ap.avatar, 'senang', 42)}
                <div>
                  <strong>${ap.name} (${ap.role})</strong>
                  <small>Sifat: ${ap.trait}, sewa ${fmtRp(ap.willingness)}/bln</small>
                </div>
              </div>
              <button type="button" class="btn btn-primary btn-sm btn-accept-ap" data-idx="${i}">Terima</button>
            </div>
          `).join('')}
          <h3 style="margin:16px 0 8px;font-size:0.9375rem;font-weight:600">Penghuni aktif (${this.G.residents.length})</h3>
          ${this.G.residents.length === 0 ? '<p style="font-size:0.875rem;color:#57534e">Belum ada penghuni. Terima pelamar di atas untuk memulai pemasukan sewa.</p>' : this.G.residents.map(r => `
            <div class="list-card">
              <div style="display:flex;align-items:center;gap:10px">
                ${global.JKAvatar.renderAvatarSVG(r.avatar, r.mood >= 70 ? 'senang' : 'serius', 38)}
                <div>
                  <strong>${r.name} (${r.role})</strong>
                  <small>Mood: ${r.mood}%, ${r.trait}</small>
                </div>
              </div>
            </div>
          `).join('')}
        `;
        this.openModal('Kelola Kos dan Penghuni', html);

        const addFloorBtn = $('btn-add-floor');
        if (addFloorBtn) addFloorBtn.addEventListener('click', () => {
          if (this.G.cash < floorCost) { toast('Kas belum cukup untuk tambah lantai.', 'err'); return; }
          this.G.cash -= floorCost;
          this.G.floors += 1;
          this.G.rep += 18;
          global.JKAudio.sfx('build');
          toast(`Berhasil bangun Lantai ${this.G.floors}, kapasitas bertambah 4 kamar.`, 'ok');
          this.recalcMetrics(); this.updateHud(); this.openPanel('kos');
        });

        document.querySelectorAll('.btn-tier').forEach(btn => {
          btn.addEventListener('click', () => {
            const t = global.JKData.ROOM_TIERS.find(x => x.id === btn.dataset.tier);
            if (!t || this.G.roomTier === t.id) return;
            if (this.G.cash < t.buildCost) { toast(`Butuh ${fmtRp(t.buildCost)} untuk upgrade kamar.`, 'err'); return; }
            this.G.cash -= t.buildCost;
            this.G.roomTier = t.id;
            this.G.rep += 20;
            global.JKAudio.sfx('build');
            toast(`Standar kamar naik ke ${t.name}.`, 'ok');
            this.updateHud(); this.openPanel('kos');
          });
        });

        document.querySelectorAll('.btn-accept-ap').forEach(btn => {
          btn.addEventListener('click', () => {
            if (this.G.residents.length >= this.G.floors * this.G.roomsPerFloor) {
              toast('Kamar penuh, tambah lantai terlebih dahulu.', 'err'); return;
            }
            const idx = Number(btn.dataset.idx);
            const ap = this.G.applicants.splice(idx, 1)[0];
            if (!ap) return;
            this.G.residents.push(ap);
            this.G.cash += Math.round(ap.willingness * 0.5);
            this.G.rep += 6;
            global.JKNpcAI.syncResidents(this.G);
            global.JKAudio.sfx('coin');
            toast(`${ap.name} resmi masuk kos (+DP ${fmtRp(ap.willingness * 0.5)}).`, 'ok');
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
            <span style="font-size:0.75rem;font-weight:600;color:#8a320f">${ev.engine}</span>
          </div>
          <p style="font-size:0.875rem;color:#57534e;margin:12px 0 16px">
            Selesaikan mini-game ini untuk memperoleh Grade S, A, atau B beserta bonus kas, reputasi, dan mood warga.
          </p>
          <button type="button" class="btn btn-primary btn-full" id="btn-launch-mg">Tangani kejadian sekarang</button>
        `;
        this.openModal('Kejadian Kota dan Mini-Game', html);
        const launchBtn = $('btn-launch-mg');
        if (launchBtn) launchBtn.addEventListener('click', () => {
          this.closeModal();
          this.G.pendingEvent = null;
          global.JKMinigames.open(ev, (res) => {
            this.G.cash += (res.cashDelta || 0);
            this.G.rep += (res.repDelta || 0);
            this.G.stats.minigamesWon = (this.G.stats.minigamesWon || 0) + 1;
            global.JKAudio.sfx('success');
            toast(`Grade ${res.grade}: ${res.summary || 'Kejadian tertangani.'}`, 'ok');
            this.updateHud(); this.saveGame(false);
          });
        });
      } else if (panel === 'finance') {
        const b = this.calcMonthlyBreakdown();
        const d = global.JKData.DISTRICTS[this.G.district];
        const html = `
          <p style="font-size:0.875rem;color:#57534e;margin-top:0">
            Proyeksi buku kas per 7 hari in-game di <strong>${d.name}</strong> (sewa ${d.rentMult}x, utilitas ${d.utilMult}x):
          </p>
          <div class="ledger-row"><span>Pemasukan sewa kamar (${this.G.residents.length} penghuni)</span><strong style="color:#1f6b45">+${fmtRp(b.rentIn)}</strong></div>
          <div class="ledger-row"><span>Bagi hasil bisnis sekitar</span><strong style="color:#1f6b45">+${fmtRp(b.bizIn)}</strong></div>
          <div class="ledger-row"><span>Tagihan listrik PLN</span><strong style="color:#a62b2b">-${fmtRp(b.plnOut)}</strong></div>
          <div class="ledger-row"><span>Tagihan air PDAM</span><strong style="color:#a62b2b">-${fmtRp(b.pdamOut)}</strong></div>
          <div class="ledger-row"><span>Langganan internet Wi-Fi</span><strong style="color:#a62b2b">-${fmtRp(b.wifiOut)}</strong></div>
          <div class="ledger-row"><span>Retribusi sampah dan iuran RT</span><strong style="color:#a62b2b">-${fmtRp(b.rtOut)}</strong></div>
          <div class="ledger-row"><span>Perawatan taman dan keamanan</span><strong style="color:#a62b2b">-${fmtRp(b.maintOut)}</strong></div>
          <div class="ledger-row total"><span>Estimasi laba bersih per siklus</span><span class="tabular" style="color:${b.net >= 0 ? '#1f6b45' : '#a62b2b'}">${fmtRp(b.net)}</span></div>
        `;
        this.openModal('Buku Kas dan Utilitas Riil', html);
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
            <button type="button" class="btn btn-primary btn-sm" id="btn-copy-inv">Salin tautan</button>
          </div>
          <div style="display:flex;gap:8px;margin:12px 0 16px">
            <input type="text" id="inp-add-code" placeholder="Kode tetangga (contoh: JK-4829)" style="flex:1;min-height:40px;padding:8px 12px;border:1px solid rgba(28,25,23,0.24);border-radius:8px;font-size:15px">
            <button type="button" class="btn btn-teal btn-sm" id="btn-add-nbr">Tambah</button>
          </div>

          <h3 style="margin:12px 0 8px;font-size:0.9375rem;font-weight:600">Dermaga Kepulauan (${mp.neighbors.length} / 6 slot permanen)</h3>
          ${mp.neighbors.map((n, idx) => `
            <div class="list-card" style="${idx === mp.activeSlotIndex ? 'border-color:#b44a1c;background:#f9ebe4' : ''}">
              <div style="display:flex;align-items:center;gap:10px">
                ${global.JKAvatar.renderAvatarSVG(n.avatar, 'senang', 38)}
                <div>
                  <strong>${n.kos_name} (${n.juragan_code})</strong>
                  <small>${n.display_name}, ${global.JKData.DISTRICTS[n.district]?.name || n.district} (${n.online ? 'Online' : 'Offline'})</small>
                </div>
              </div>
              <button type="button" class="btn btn-soft btn-sm btn-sel-slot" data-idx="${idx}">${idx === mp.activeSlotIndex ? 'Aktif' : 'Sandar'}</button>
            </div>
          `).join('')}

          ${active ? `
            <h3 style="margin:16px 0 8px;font-size:0.9375rem;font-weight:600">Aksi kunjungan ke ${active.display_name}</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
              <button type="button" class="btn btn-primary btn-sm" id="btn-act-help">Bantu rawat (+Rp 75rb)</button>
              <button type="button" class="btn btn-teal btn-sm" id="btn-act-gift">Kirim paket Rp 100rb</button>
              <button type="button" class="btn btn-soft btn-sm" id="btn-act-app">Teruskan pelamar</button>
            </div>
          ` : ''}

          <div class="list-card">
            <div>
              <strong>Festival Kepulauan Co-op (${mp.coop.progress} / ${mp.coop.target})</strong>
              <small>Kontribusimu minggu ini: ${mp.coop.myContribution} aksi lintas pulau.</small>
            </div>
            <span class="tabular" style="font-size:0.875rem;font-weight:600;color:#8a320f">${Math.round((mp.coop.progress / mp.coop.target) * 100)}%</span>
          </div>

          <h3 style="margin:16px 0 8px;font-size:0.9375rem;font-weight:600">Kotak Pos (${unread.length} belum diklaim)</h3>
          ${unread.length === 0 ? '<p style="font-size:0.875rem;color:#57534e">Kotak Pos kosong.</p>' : unread.map(m => `
            <div class="list-card">
              <div>
                <strong>${m.title} (${m.senderName})</strong>
                <small>${m.message} (${fmtRp(m.amount)})</small>
              </div>
              <button type="button" class="btn btn-primary btn-sm btn-claim-mail" data-id="${m.id}">Klaim</button>
            </div>
          `).join('')}
        `;
        this.openModal('Kepulauan dan Kotak Pos', html);

        const copyBtn = $('btn-copy-inv');
        if (copyBtn) copyBtn.addEventListener('click', () => {
          try {
            if (navigator.clipboard) navigator.clipboard.writeText(inviteUrl);
            else {
              const ta = document.createElement('textarea');
              ta.value = inviteUrl; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
            }
            toast('Tautan undangan disalin: ' + inviteUrl, 'ok');
          } catch (_) { toast(inviteUrl); }
        });

        const addBtn = $('btn-add-nbr');
        if (addBtn) addBtn.addEventListener('click', async () => {
          const val = $('inp-add-code')?.value || '';
          const r = await mp.addFriendByCode(val, this.G.juraganCode);
          if (!r.ok) { toast(r.error, 'err'); return; }
          toast(`${r.friend.kos_name} ditambahkan ke Dermaga.`, 'ok');
          this.updateHud(); this.openPanel('multiplayer');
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
          global.JKNpcAI.spawnBridgeCourier('Bantu rawat', true);
          global.JKAudio.sfx('success');
          toast(`Berhasil bantu rawat pulau ${active.display_name} (+Rp 75.000, +8 Rep).`, 'ok');
          this.updateHud(); this.openPanel('multiplayer');
        });

        const giftBtn = $('btn-act-gift');
        if (giftBtn) giftBtn.addEventListener('click', async () => {
          if (this.G.cash < 100000) { toast('Kas belum cukup untuk kirim Rp 100.000.', 'err'); return; }
          const r = await mp.performVisitAction(active.id, 'cash', 100000);
          if (!r.ok) { toast(r.error, 'err'); return; }
          this.G.cash -= 100000; this.G.rep += 12; this.G.stats.neighborHelps += 1;
          global.JKNpcAI.spawnBridgeCourier('Paket Rp 100rb', true);
          global.JKAudio.sfx('coin');
          toast(`Paket Rp 100.000 dikirim ke Kotak Pos ${active.display_name}.`, 'ok');
          this.updateHud(); this.openPanel('multiplayer');
        });

        const appBtn = $('btn-act-app');
        if (appBtn) appBtn.addEventListener('click', async () => {
          const r = await mp.performVisitAction(active.id, 'applicant', 0);
          if (!r.ok) { toast(r.error, 'err'); return; }
          this.G.rep += 15; this.G.stats.neighborHelps += 1;
          global.JKNpcAI.spawnBridgeCourier('Pelamar baru', true);
          global.JKAudio.sfx('success');
          toast(`Pelamar langka berjalan menyeberangi jembatan ke pulau ${active.display_name}.`, 'ok');
          this.updateHud(); this.openPanel('multiplayer');
        });

        document.querySelectorAll('.btn-claim-mail').forEach(btn => {
          btn.addEventListener('click', async () => {
            const r = await mp.claimMail(btn.dataset.id);
            if (!r.ok) { toast(r.error, 'err'); return; }
            this.G.cash += (r.item.amount || 0);
            global.JKAudio.sfx('coin');
            toast(`Hadiah Kotak Pos diklaim (+${fmtRp(r.item.amount)}).`, 'ok');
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
              <small>Kode Juragan: ${this.G.juraganCode} (${session?.mode === 'cloud' ? 'Cloud Vercel + Supabase' : 'Mode akun lokal'})</small>
            </div>
            <button type="button" class="btn btn-danger btn-sm" id="btn-logout">Keluar akun</button>
          </div>

          <h3 style="margin:14px 0 8px;font-size:0.9375rem;font-weight:600">Ganti daerah arsitektur</h3>
          <div class="district-grid" id="set-dist-grid">
            ${Object.values(global.JKData.DISTRICTS).map(d => `
              <button type="button" class="district-opt ${d.id === this.G.district ? 'active' : ''}" data-d="${d.id}">
                <strong>${d.name}</strong><span>${d.baseRentRange}</span>
              </button>
            `).join('')}
          </div>

          <h3 style="margin:14px 0 8px;font-size:0.9375rem;font-weight:600">Mixer audio 4 kanal</h3>
          <div class="mixer-row"><span>Master</span><input type="range" id="vol-master" min="0" max="100" value="${Math.round(v.master * 100)}"><span>${Math.round(v.master * 100)}%</span></div>
          <div class="mixer-row"><span>Backsound</span><input type="range" id="vol-bgm" min="0" max="100" value="${Math.round(v.bgm * 100)}"><span>${Math.round(v.bgm * 100)}%</span></div>
          <div class="mixer-row"><span>SFX</span><input type="range" id="vol-sfx" min="0" max="100" value="${Math.round(v.sfx * 100)}"><span>${Math.round(v.sfx * 100)}%</span></div>
          <div class="mixer-row"><span>Ambience</span><input type="range" id="vol-amb" min="0" max="100" value="${Math.round(v.ambience * 100)}"><span>${Math.round(v.ambience * 100)}%</span></div>

          <h3 style="margin:14px 0 8px;font-size:0.9375rem;font-weight:600">Edit avatar Juragan</h3>
          <div class="avatar-studio">
            <div class="avatar-preview-box"><div id="set-av-prev"></div></div>
            <div class="avatar-controls" id="set-av-ctrl"></div>
          </div>
        `;
        this.openModal('Profil, Daerah, dan Audio', html);

        this.renderAvatarStudio('set-av-prev', 'set-av-ctrl', this.G.avatar, () => {
          this.updateHud();
          this.saveGame(false);
        });

        document.querySelectorAll('#set-dist-grid .district-opt').forEach(btn => {
          btn.addEventListener('click', () => {
            const nd = global.JKData.DISTRICTS[btn.dataset.d];
            if (!nd) return;
            this.G.district = nd.id;
            this.G.custom = { wall: nd.kosWall, roof: nd.kosRoof };
            global.JKAudio.sfx('build');
            toast(`Daerah berganti ke ${nd.name}.`, 'ok');
            this.recalcMetrics(); this.updateHud(); this.saveGame(true);
            this.openPanel('settings');
          });
        });

        const bindVol = (id, key) => {
          const inp = $(id);
          if (!inp) return;
          inp.addEventListener('input', () => {
            global.JKAudio.init();
            global.JKAudio.setVolumes({ [key]: Number(inp.value) / 100 });
            if (inp.nextElementSibling) inp.nextElementSibling.textContent = inp.value + '%';
          });
        };
        bindVol('vol-master', 'master');
        bindVol('vol-bgm', 'bgm');
        bindVol('vol-sfx', 'sfx');
        bindVol('vol-amb', 'ambience');

        const logoutBtn = $('btn-logout');
        if (logoutBtn) logoutBtn.addEventListener('click', () => {
          this.saveGame(true);
          global.JKAuth.logout();
          this.closeModal();
          const s = $('auth-step-setup');
          const l = $('auth-step-login');
          const scr = $('auth-screen');
          if (s) s.style.display = 'none';
          if (l) l.style.display = 'block';
          if (scr) scr.classList.remove('hidden');
          toast('Berhasil keluar akun.');
        });
      }
    }
  };

  global.JKGame = JKGame;
  window.addEventListener('load', () => JKGame.init());
})(window);
