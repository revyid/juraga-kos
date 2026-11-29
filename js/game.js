// Juragan Kos v1.0 Release — Main Game Controller (All Systems Integrated)
(function (global) {
  'use strict';

  const SAVE_PREFIX = 'jk_v1_save_';
  const WEATHERS = ['cerah', 'cerah', 'mendung', 'hujan', 'badai'];

  function fmtRp(n) {
    const neg = n < 0;
    const abs = Math.abs(Math.round(n || 0));
    return (neg ? '-Rp ' : 'Rp ') + abs.toLocaleString('id-ID');
  }

  function toast(msg, type = '') {
    const wrap = document.getElementById('toast-wrap');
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

    init() {
      this.setupDraft.avatar = global.JKAvatar.defaultAvatar();
      this.bindAuthUI();
      this.bindHudUI();

      // Check existing login session
      const session = global.JKAuth.getSession();
      if (session) {
        const saved = this.loadLocalSave(session.userId);
        if (saved) {
          this.startGame(saved);
          return;
        }
        // Logged in but no save yet -> go straight to profile/district/avatar setup
        this.showSetupStep(session);
      } else {
        document.getElementById('auth-screen').classList.remove('hidden');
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
      const tabLogin = document.getElementById('tab-login');
      const tabReg = document.getElementById('tab-register');
      const nameWrap = document.getElementById('field-reg-name');
      const submitBtn = document.getElementById('btn-auth-submit');
      const errEl = document.getElementById('auth-err');

      const setMode = (m) => {
        this.authMode = m;
        tabLogin.classList.toggle('active', m === 'login');
        tabReg.classList.toggle('active', m === 'register');
        nameWrap.style.display = m === 'register' ? 'block' : 'none';
        submitBtn.textContent = m === 'register' ? 'Daftar & Atur Kota' : 'Masuk ke Kota';
        errEl.textContent = '';
      };

      tabLogin.addEventListener('click', () => setMode('login'));
      tabReg.addEventListener('click', () => setMode('register'));

      submitBtn.addEventListener('click', async () => {
        global.JKAudio.init();
        global.JKAudio.sfx('click');
        const email = document.getElementById('inp-email').value;
        const pw = document.getElementById('inp-password').value;
        const name = document.getElementById('inp-reg-name').value;
        errEl.textContent = 'Memproses...';

        const res = this.authMode === 'register'
          ? await global.JKAuth.register(email, pw, name)
          : await global.JKAuth.login(email, pw);

        if (!res.ok) {
          errEl.textContent = res.error;
          global.JKAudio.sfx('warn');
          return;
        }
        errEl.textContent = '';
        const saved = this.loadLocalSave(res.session.userId);
        if (saved) {
          this.startGame(saved);
        } else {
          this.showSetupStep(res.session);
        }
      });

      document.getElementById('btn-rand-avatar').addEventListener('click', () => {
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

      document.getElementById('btn-finish-setup').addEventListener('click', async () => {
        global.JKAudio.init();
        global.JKAudio.sfx('success');
        const session = global.JKAuth.getSession();
        const kosName = document.getElementById('inp-kos-name').value.trim() || 'Kos Nusantara';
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
        // Open Babak 1 intro dialog naturally
        setTimeout(() => this.openStoryModal(), 400);
      });
    },

    showSetupStep(session) {
      document.getElementById('auth-screen').classList.remove('hidden');
      document.getElementById('auth-step-login').style.display = 'none';
      document.getElementById('auth-step-setup').style.display = 'block';

      const dGrid = document.getElementById('setup-district-grid');
      dGrid.innerHTML = Object.values(global.JKData.DISTRICTS).map(d => `
        <button type="button" class="district-opt ${d.id === this.setupDraft.district ? 'active' : ''}" data-dist="${d.id}">
          <strong>${d.name}</strong>
          <span>${d.subtitle} · ${d.baseRentRange}</span>
        </button>
      `).join('');
      dGrid.querySelectorAll('.district-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          this.setupDraft.district = btn.dataset.dist;
          dGrid.querySelectorAll('.district-opt').forEach(b => b.classList.toggle('active', b === btn));
          global.JKAudio.sfx('click');
        });
      });

      this.renderAvatarStudio('setup-avatar-preview', 'setup-avatar-controls', this.setupDraft.avatar);
    },

    renderAvatarStudio(previewId, controlsId, avatarObj, onChange) {
      const O = global.JKAvatar.OPTIONS;
      const prevEl = document.getElementById(previewId);
      const ctrlEl = document.getElementById(controlsId);
      if (!prevEl || !ctrlEl) return;

      const updatePrev = () => {
        prevEl.innerHTML = global.JKAvatar.renderAvatarSVG(avatarObj, 'senang', 92);
        if (onChange) onChange();
      };
      updatePrev();

      ctrlEl.innerHTML = `
        <div class="field" style="margin:0"><label>Rambut / Hijab</label>
          <select id="${controlsId}-hair">${O.hairs.map(x => `<option value="${x.id}" ${avatarObj.hair === x.id ? 'selected' : ''}>${x.label}</option>`).join('')}</select>
        </div>
        <div class="field" style="margin:0"><label>Pakaian</label>
          <select id="${controlsId}-outfit">${O.outfits.map(x => `<option value="${x.id}" ${avatarObj.outfit === x.id ? 'selected' : ''}>${x.label}</option>`).join('')}</select>
        </div>
        <div class="field" style="margin:0"><label>Kacamata</label>
          <select id="${controlsId}-glasses">${O.glasses.map(x => `<option value="${x.id}" ${avatarObj.glasses === x.id ? 'selected' : ''}>${x.label}</option>`).join('')}</select>
        </div>
        <div class="field" style="margin:0"><label>Aksesoris</label>
          <select id="${controlsId}-acc">${O.accessories.map(x => `<option value="${x.id}" ${avatarObj.accessory === x.id ? 'selected' : ''}>${x.label}</option>`).join('')}</select>
        </div>
        <div style="grid-column:1/-1"><label style="font-size:0.75rem;font-weight:600;color:#475569">Warna Kulit</label>
          <div class="swatch-row">${O.skins.map(s => `<button type="button" class="swatch ${avatarObj.skin === s.id ? 'active' : ''}" data-k="skin" data-v="${s.id}" style="background:${s.id}"></button>`).join('')}</div>
        </div>
        <div style="grid-column:1/-1"><label style="font-size:0.75rem;font-weight:600;color:#475569">Warna Baju</label>
          <div class="swatch-row">${O.outfitColors.map(s => `<button type="button" class="swatch ${avatarObj.outfitColor === s.id ? 'active' : ''}" data-k="outfitColor" data-v="${s.id}" style="background:${s.id}"></button>`).join('')}</div>
        </div>
      `;

      ctrlEl.querySelector(`#${controlsId}-hair`).addEventListener('change', e => { avatarObj.hair = e.target.value; updatePrev(); });
      ctrlEl.querySelector(`#${controlsId}-outfit`).addEventListener('change', e => { avatarObj.outfit = e.target.value; updatePrev(); });
      ctrlEl.querySelector(`#${controlsId}-glasses`).addEventListener('change', e => { avatarObj.glasses = e.target.value; updatePrev(); });
      ctrlEl.querySelector(`#${controlsId}-acc`).addEventListener('change', e => { avatarObj.accessory = e.target.value; updatePrev(); });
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

      document.getElementById('auth-screen').classList.add('hidden');
      document.getElementById('hud-top').style.display = 'flex';
      document.getElementById('story-chip').style.display = 'block';
      document.getElementById('neighbor-dock').style.display = 'flex';
      document.getElementById('cam-controls').style.display = 'flex';
      document.getElementById('hud-bottom').style.display = 'flex';

      const canvas = document.getElementById('game-canvas');
      global.JKRenderer.init(canvas, {
        onBuildingClick: (b) => {
          global.JKAudio.init();
          global.JKAudio.sfx('click');
          if (b.type === 'kos_utama') this.openPanel('kos');
          else toast(`${global.JKData.PLACEABLES[b.type]?.name || b.type} beroperasi lancar.`);
        },
        onNeighborClick: () => {
          global.JKAudio.init();
          global.JKAudio.sfx('click');
          this.openPanel('multiplayer');
        },
        onTileClick: (gx, gy) => this.handleEditTileClick(gx, gy)
      });

      this.recalcMetrics();
      this.updateHud();
      this.renderEditToolbar();

      if (global.JKMultiplayer.pendingInviteCode) {
        const code = global.JKMultiplayer.pendingInviteCode;
        global.JKMultiplayer.pendingInviteCode = null;
        global.JKMultiplayer.addFriendByCode(code, this.G.juraganCode).then(r => {
          if (r.ok) toast(`Tetangga ${r.friend.display_name} (${code}) bergabung ke Dermaga!`, 'ok');
        });
      }

      if (this.rafId) cancelAnimationFrame(this.rafId);
      this.lastFrame = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, (now - this.lastFrame) / 1000);
        this.lastFrame = now;
        this.tick(dt);
        global.JKRenderer.render(this.G, dt);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);

      window.addEventListener('beforeunload', () => this.saveGame(false));
    },

    bindHudUI() {
      document.getElementById('btn-modal-close').addEventListener('click', () => this.closeModal());
      document.getElementById('modal-backdrop').addEventListener('click', (e) => {
        if (e.target.id === 'modal-backdrop') this.closeModal();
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

      document.getElementById('btn-audio-quick').addEventListener('click', () => {
        global.JKAudio.init();
        const muted = global.JKAudio.toggleMute();
        document.getElementById('btn-audio-quick').textContent = muted ? 'Senyap' : 'Audio';
      });

      document.getElementById('btn-hud-profile').addEventListener('click', () => this.openPanel('settings'));
      document.getElementById('story-chip').addEventListener('click', () => this.openStoryModal());

      document.getElementById('btn-nbr-next').addEventListener('click', () => {
        global.JKAudio.init();
        global.JKAudio.sfx('click');
        const list = global.JKMultiplayer.neighbors;
        if (list.length > 0) {
          global.JKMultiplayer.selectSlot((global.JKMultiplayer.activeSlotIndex + 1) % list.length);
          this.updateHud();
          toast(`Pulau tetangga berganti ke ${global.JKMultiplayer.getActiveNeighbor().kos_name}.`);
        }
      });

      document.getElementById('btn-nbr-visit').addEventListener('click', () => {
        global.JKAudio.init();
        global.JKAudio.sfx('click');
        global.JKRenderer.centerOn(18, 6);
        this.openPanel('multiplayer');
      });

      document.getElementById('btn-zoom-in').addEventListener('click', () => global.JKRenderer.zoomBy(1.18));
      document.getElementById('btn-zoom-out').addEventListener('click', () => global.JKRenderer.zoomBy(0.84));
      document.getElementById('btn-cam-home').addEventListener('click', () => global.JKRenderer.centerOn(6, 6));
      document.getElementById('btn-cam-bridge').addEventListener('click', () => global.JKRenderer.centerOn(16, 6));

      document.getElementById('btn-exit-edit').addEventListener('click', () => this.toggleEditMode(false));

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
        // 1 real second = 10 in-game minutes at 1x speed
        this.G.hour += simDt * 0.165;
        if (this.G.hour >= 24) {
          this.G.hour -= 24;
          this.onNewDay();
        }
        // Update audio mood
        const tod = this.G.hour < 11 ? 'pagi' : this.G.hour < 15.5 ? 'siang' : this.G.hour < 18.5 ? 'sore' : 'malam';
        global.JKAudio.setMood(tod, this.G.weather);

        // NPC-driven event timer
        if (!this.G.pendingEvent) {
          this.G.eventCooldown -= simDt;
          if (this.G.eventCooldown <= 0 && this.G.residents.length >= 1) {
            this.G.pendingEvent = global.JKMinigames.pickEvent(this.G);
            this.G.eventCooldown = 28 + Math.random() * 16;
            global.JKAudio.sfx('bell');
            toast(`Kejadian baru: ${this.G.pendingEvent.title}! Buka tab Kejadian.`);
            this.updateHud();
          }
        }
        global.JKNpcAI.update(simDt, this.G);
      }

      this.saveTimer += dt;
      if (this.saveTimer >= 12) {
        this.saveTimer = 0;
        this.saveGame(false);
        this.updateClockOnly();
      } else {
        this.updateClockOnly();
      }
    },

    onNewDay() {
      this.G.day += 1;
      // Realistic weather shift
      this.G.weather = WEATHERS[Math.floor(Math.random() * WEATHERS.length)];

      // Refresh applicants pool
      if (this.G.applicants.length < 4) {
        this.G.applicants.push(global.JKData.createApplicant(this.G.district, this.G.day));
      }

      // Monthly realistic utility & rent settlement every 7 in-game days (1 game week = 1 billing cycle)
      if (this.G.day % 7 === 0) {
        this.settleBillingCycle();
      }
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
      const el = document.getElementById('hud-clock');
      if (el) el.textContent = `Hari ${this.G.day} · ${hh}:${mm}`;
    },

    updateHud() {
      if (!this.G) return;
      const d = global.JKData.DISTRICTS[this.G.district] || global.JKData.DISTRICTS.kampus;
      const maxRooms = this.G.floors * this.G.roomsPerFloor;
      const avgMood = this.G.residents.length > 0
        ? Math.round(this.G.residents.reduce((s, r) => s + r.mood, 0) / this.G.residents.length)
        : 80;

      document.getElementById('hud-avatar').innerHTML = global.JKAvatar.renderAvatarSVG(this.G.avatar, 'senang', 34);
      document.getElementById('hud-kos-name').textContent = this.G.kosName;
      document.getElementById('hud-district-name').textContent = `${d.name} · Lt.${this.G.floors}`;
      document.getElementById('hud-cash').textContent = fmtRp(this.G.cash);
      document.getElementById('hud-occ').textContent = `${this.G.residents.length} / ${maxRooms}`;
      document.getElementById('hud-rep-mood').textContent = `${this.G.rep} · ${avgMood}%`;
      const wMap = { cerah: 'Cerah', mendung: 'Mendung', hujan: 'Hujan', badai: 'Badai' };
      document.getElementById('hud-weather').textContent = wMap[this.G.weather] || 'Cerah';

      // Connection state pill
      const connEl = document.getElementById('hud-conn');
      const connTxt = document.getElementById('hud-conn-txt');
      const st = global.JKMultiplayer.state;
      connTxt.textContent = st;
      connEl.className = 'conn-pill ' + (st === 'LIVE BERSAMA' ? 'live' : st === 'TERHUBUNG' ? 'connected' : '');

      // Story chip
      const act = global.JKData.STORY_ACTS.find(a => a.act === this.G.storyAct);
      const chip = document.getElementById('story-chip');
      if (act) {
        const done = act.check(this.G);
        chip.classList.toggle('ready', done);
        document.getElementById('story-chip-title').textContent = done ? `${act.title} (Selesai — Klaim!)` : act.title;
        document.getElementById('story-chip-goal').textContent = act.goalText;
      } else {
        chip.classList.remove('ready');
        document.getElementById('story-chip-title').textContent = 'Mode Juragan Kepulauan';
        document.getElementById('story-chip-goal').textContent = 'Bebas kembangkan kota & 4 daerah tanpa batas.';
      }

      // Neighbor dock
      const nbr = global.JKMultiplayer.getActiveNeighbor();
      if (nbr) {
        document.getElementById('nbr-active-name').textContent = nbr.display_name;
        document.getElementById('nbr-active-meta').textContent = `${nbr.juragan_code} · ${nbr.online ? 'Online' : 'Offline (Permanen)'}`;
      }

      // Badges
      const evBadge = document.getElementById('badge-event');
      evBadge.style.display = this.G.pendingEvent ? 'inline-flex' : 'none';
      const unreadMail = global.JKMultiplayer.mailbox.filter(m => m.status === 'unread').length;
      const mailBadge = document.getElementById('badge-mail');
      mailBadge.style.display = unreadMail > 0 ? 'inline-flex' : 'none';
      mailBadge.textContent = String(unreadMail);
    },

    toggleEditMode(on) {
      this.editMode = Boolean(on);
      document.getElementById('edit-bar').classList.toggle('show', this.editMode);
      global.JKRenderer.setEditMode(this.editMode, this.placingType);
      if (this.editMode) {
        toast('Mode Tata Kota aktif: klik petak hijau yang terhubung jalan untuk menempatkan bangunan.');
      }
    },

    renderEditToolbar() {
      const wrap = document.getElementById('edit-items');
      const items = Object.values(global.JKData.PLACEABLES);
      wrap.innerHTML = items.map(it => `
        <button type="button" class="edit-item ${it.id === this.placingType ? 'active' : ''}" data-type="${it.id}">
          ${it.id === 'kos_utama' ? 'Pindah Kos' : it.name} ${it.cost > 0 ? '(' + (it.cost / 1000) + 'rb)' : ''}
        </button>
      `).join('');
      wrap.querySelectorAll('.edit-item').forEach(btn => {
        btn.addEventListener('click', () => {
          this.placingType = btn.dataset.type;
          wrap.querySelectorAll('.edit-item').forEach(b => b.classList.toggle('active', b === btn));
          global.JKRenderer.setEditMode(this.editMode, this.placingType);
          global.JKAudio.sfx('click');
        });
      });
    },

    handleEditTileClick(gx, gy) {
      if (!this.editMode || !this.G) return;
      const def = global.JKData.PLACEABLES[this.placingType];
      if (!def) return;
      if (gx < 0 || gy < 0 || gx + def.w > 14 || gy + def.h > 14) {
        toast('Lokasi di luar batas lahan pulau utama.', 'err');
        return;
      }
      // Check road access
      if (def.needsRoad && !global.JKNpcAI.checkRoadAccess(this.G.buildings, gx, gy, def.w, def.h)) {
        toast('Bangunan ini wajib menempel ke akses jalan utama (jalur tengah)!', 'err');
        global.JKAudio.sfx('warn');
        return;
      }
      // Check collision
      const overlap = this.G.buildings.some(b => {
        if (this.placingType === 'kos_utama' && b.type === 'kos_utama') return false;
        const bd = global.JKData.PLACEABLES[b.type] || { w: 1, h: 1 };
        return !(gx + def.w <= b.x || gx >= b.x + bd.w || gy + def.h <= b.y || gy >= b.y + bd.h);
      });
      if (overlap) {
        toast('Petak sudah terisi bangunan lain.', 'err');
        global.JKAudio.sfx('warn');
        return;
      }

      if (this.placingType === 'kos_utama') {
        const kos = this.G.buildings.find(b => b.type === 'kos_utama');
        if (kos) { kos.x = gx; kos.y = gy; }
        toast('Gedung Kos Utama berhasil dipindahkan!', 'ok');
      } else {
        if (this.G.cash < def.cost) {
          toast(`Kas tidak cukup! Butuh ${fmtRp(def.cost)}.`, 'err');
          global.JKAudio.sfx('warn');
          return;
        }
        this.G.cash -= def.cost;
        this.G.buildings.push({ id: 'b_' + Date.now(), type: def.id, x: gx, y: gy, rot: 0 });
        toast(`${def.name} selesai dibangun!`, 'ok');
      }
      global.JKAudio.sfx('build');
      this.recalcMetrics();
      this.updateHud();
      this.saveGame(false);
    },

    openModal(title, html) {
      document.getElementById('modal-title').textContent = title;
      document.getElementById('modal-body').innerHTML = html;
      document.getElementById('modal-backdrop').classList.add('open');
    },

    closeModal() {
      document.getElementById('modal-backdrop').classList.remove('open');
    },

    openStoryModal() {
      const act = global.JKData.STORY_ACTS.find(a => a.act === this.G.storyAct);
      if (!act) {
        this.openModal('Cerita Utama Selesai', `<p>Seluruh 4 Babak Storyline sudah kamu selesaikan! Kamu bebas mengembangkan kota di 4 daerah berbeda dan memimpin Festival Kepulauan Co-op.</p>`);
        return;
      }
      const npc = global.JKData.STORY_NPCS[act.npc];
      const done = act.check(this.G);
      const html = `
        <div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:14px">
          ${global.JKAvatar.renderAvatarSVG(npc.avatar, done ? 'senang' : 'netral', 72)}
          <div>
            <strong>${npc.name}</strong> <span style="font-size:0.78rem;color:#64748b">(${npc.role})</span>
            <p style="margin:6px 0 0;font-size:0.9rem;color:#334155;line-height:1.5">"${done ? act.completeText : act.intro}"</p>
          </div>
        </div>
        <div class="list-card">
          <div>
            <strong>Target ${act.title}</strong>
            <small>${act.goalText}</small>
          </div>
          <span class="auth-badge">${done ? 'Siap Klaim' : 'Berjalan'}</span>
        </div>
        <div style="font-size:0.84rem;color:#0f766e;font-weight:700;margin:10px 0">
          Hadiah Babak: ${fmtRp(act.rewardCash)} + ${act.rewardRep} Reputasi
        </div>
        ${done ? `<button type="button" class="btn btn-teal btn-full" id="btn-claim-act">Klaim Hadiah &amp; Lanjut Babak ${act.act + 1}</button>` : ''}
      `;
      this.openModal(act.title, html);
      const btn = document.getElementById('btn-claim-act');
      if (btn) {
        btn.addEventListener('click', () => {
          this.G.cash += act.rewardCash;
          this.G.rep += act.rewardRep;
          this.G.storyClaimed.push(act.act);
          this.G.storyAct += 1;
          global.JKAudio.sfx('success');
          toast(`${act.title} selesai! Hadiah diterima.`, 'ok');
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
              <strong>Gedung Kos (${this.G.floors} Lantai · ${this.G.residents.length}/${maxRooms} Kamar Terisi)</strong>
              <small>Tipe Kamar: ${this.G.roomTier.toUpperCase()} · Daya Tarik Kawasan: ${this.G.dtk}/100</small>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-add-floor">+ Lantai ${this.G.floors + 1} (${fmtRp(floorCost)})</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 14px">
            ${global.JKData.ROOM_TIERS.map(t => `
              <button type="button" class="btn btn-sm ${this.G.roomTier === t.id ? 'btn-teal' : 'btn-soft'} btn-tier" data-tier="${t.id}">
                ${t.name} (${t.id === this.G.roomTier ? 'Aktif' : fmtRp(t.buildCost)})
              </button>
            `).join('')}
          </div>
          <h3 style="margin:12px 0 8px;font-size:0.92rem">Pelamar Masuk (${this.G.applicants.length})</h3>
          ${this.G.applicants.length === 0 ? '<p style="font-size:0.84rem;color:#64748b">Belum ada pelamar baru hari ini.</p>' : this.G.applicants.map((ap, i) => `
            <div class="list-card">
              <div style="display:flex;align-items:center;gap:10px">
                ${global.JKAvatar.renderAvatarSVG(ap.avatar, 'senang', 42)}
                <div>
                  <strong>${ap.name} · ${ap.role}</strong>
                  <small>Sifat: ${ap.trait} · Sewa: ${fmtRp(ap.willingness)}/bln</small>
                </div>
              </div>
              <button type="button" class="btn btn-primary btn-sm btn-accept-ap" data-idx="${i}">Terima</button>
            </div>
          `).join('')}
          <h3 style="margin:14px 0 8px;font-size:0.92rem">Penghuni Aktif (${this.G.residents.length})</h3>
          ${this.G.residents.map(r => `
            <div class="list-card">
              <div style="display:flex;align-items:center;gap:10px">
                ${global.JKAvatar.renderAvatarSVG(r.avatar, r.mood >= 70 ? 'senang' : 'serius', 38)}
                <div>
                  <strong>${r.name} (${r.role})</strong>
                  <small>Mood: ${r.mood}% · ${r.trait}</small>
                </div>
              </div>
            </div>
          `).join('')}
        `;
        this.openModal('Kelola Kos & Penghuni', html);

        document.getElementById('btn-add-floor').addEventListener('click', () => {
          if (this.G.cash < floorCost) { toast('Kas belum cukup untuk tambah lantai.', 'err'); return; }
          this.G.cash -= floorCost;
          this.G.floors += 1;
          this.G.rep += 18;
          global.JKAudio.sfx('build');
          toast(`Berhasil bangun Lantai ${this.G.floors}! Kapasitas +4 kamar.`, 'ok');
          this.recalcMetrics();
          this.updateHud();
          this.openPanel('kos');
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
            toast(`Standar kamar naik ke ${t.name}!`, 'ok');
            this.updateHud();
            this.openPanel('kos');
          });
        });

        document.querySelectorAll('.btn-accept-ap').forEach(btn => {
          btn.addEventListener('click', () => {
            if (this.G.residents.length >= this.G.floors * this.G.roomsPerFloor) {
              toast('Kamar penuh! Tambah lantai terlebih dahulu.', 'err'); return;
            }
            const idx = Number(btn.dataset.idx);
            const ap = this.G.applicants.splice(idx, 1)[0];
            if (!ap) return;
            this.G.residents.push(ap);
            this.G.cash += Math.round(ap.willingness * 0.5); // uang muka sewa
            this.G.rep += 6;
            global.JKNpcAI.syncResidents(this.G);
            global.JKAudio.sfx('coin');
            toast(`${ap.name} resmi menghuni kos (+DP ${fmtRp(ap.willingness * 0.5)})!`, 'ok');
            this.recalcMetrics();
            this.updateHud();
            this.openPanel('kos');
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
            <span class="auth-badge">${ev.engine.toUpperCase()}</span>
          </div>
          <p style="font-size:0.86rem;color:#475569;margin:10px 0 14px">
            Selesaikan mini-game taktil ini dengan rapi untuk mendapatkan <strong>Grade S / A / B</strong> beserta bonus kas, reputasi, dan Mood warga.
          </p>
          <button type="button" class="btn btn-primary btn-full" id="btn-launch-mg">Tangani Kejadian Sekarang</button>
        `;
        this.openModal('Kejadian Kota & Mini-Game', html);
        document.getElementById('btn-launch-mg').addEventListener('click', () => {
          this.closeModal();
          this.G.pendingEvent = null;
          global.JKMinigames.open(ev, (res) => {
            this.G.cash += (res.cashDelta || 0);
            this.G.rep += (res.repDelta || 0);
            this.G.stats.minigamesWon = (this.G.stats.minigamesWon || 0) + 1;
            global.JKAudio.sfx('success');
            toast(`Grade ${res.grade}! ${res.summary || 'Kejadian tertangani.'}`, 'ok');
            this.updateHud();
            this.saveGame(false);
          });
        });
      } else if (panel === 'finance') {
        const b = this.calcMonthlyBreakdown();
        const d = global.JKData.DISTRICTS[this.G.district];
        const html = `
          <p style="font-size:0.86rem;color:#475569;margin-top:0">
            Proyeksi siklus tagihan per 7 hari in-game di <strong>${d.name}</strong> (pengali sewa ${d.rentMult}x, utilitas ${d.utilMult}x):
          </p>
          <div class="ledger-row"><span>Pemasukan Sewa Kamar (${this.G.residents.length} penghuni)</span><strong style="color:#047857">+${fmtRp(b.rentIn)}</strong></div>
          <div class="ledger-row"><span>Bagi Hasil Bisnis Sekitar</span><strong style="color:#047857">+${fmtRp(b.bizIn)}</strong></div>
          <div class="ledger-row"><span>Tagihan Listrik PLN</span><strong style="color:#b91c1c">-${fmtRp(b.plnOut)}</strong></div>
          <div class="ledger-row"><span>Tagihan Air PDAM</span><strong style="color:#b91c1c">-${fmtRp(b.pdamOut)}</strong></div>
          <div class="ledger-row"><span>Langganan Internet Wi-Fi</span><strong style="color:#b91c1c">-${fmtRp(b.wifiOut)}</strong></div>
          <div class="ledger-row"><span>Retribusi Sampah &amp; Iuran RT</span><strong style="color:#b91c1c">-${fmtRp(b.rtOut)}</strong></div>
          <div class="ledger-row"><span>Perawatan Taman &amp; Keamanan</span><strong style="color:#b91c1c">-${fmtRp(b.maintOut)}</strong></div>
          <div class="ledger-row total"><span>Estimasi Laba Bersih / Siklus</span><span style="color:${b.net >= 0 ? '#047857' : '#b91c1c'}">${fmtRp(b.net)}</span></div>
        `;
        this.openModal('Laporan Keuangan & Utilitas Riil', html);
      } else if (panel === 'multiplayer') {
        const mp = global.JKMultiplayer;
        const active = mp.getActiveNeighbor();
        const inviteUrl = mp.getInviteLink(this.G.juraganCode);
        const unread = mp.mailbox.filter(m => m.status === 'unread');
        const html = `
          <div class="list-card">
            <div>
              <strong>Kode Juragan Kamu: <code>${this.G.juraganCode}</code></strong>
              <small>Status: ${mp.state} · Bagikan 1 link untuk menambah pulau tetangga.</small>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="btn-copy-inv">Salin Link</button>
          </div>
          <div style="display:flex;gap:8px;margin:10px 0 14px">
            <input type="text" id="inp-add-code" placeholder="Masukkan Kode Tetangga (cth: JK-4829)" style="flex:1;padding:8px 10px;border:1.5px solid #cbd5e1;border-radius:10px;font-size:0.86rem">
            <button type="button" class="btn btn-teal btn-sm" id="btn-add-nbr">Tambah</button>
          </div>

          <h3 style="margin:10px 0 8px;font-size:0.9rem">Dermaga Kepulauan (${mp.neighbors.length} / 6 Slot Permanen)</h3>
          ${mp.neighbors.map((n, idx) => `
            <div class="list-card" style="${idx === mp.activeSlotIndex ? 'border-color:#1d4ed8;background:#eff6ff' : ''}">
              <div style="display:flex;align-items:center;gap:10px">
                ${global.JKAvatar.renderAvatarSVG(n.avatar, 'senang', 38)}
                <div>
                  <strong>${n.kos_name} (${n.juragan_code})</strong>
                  <small>${n.display_name} · ${global.JKData.DISTRICTS[n.district]?.name || n.district} · ${n.online ? 'Online' : 'Offline'}</small>
                </div>
              </div>
              <div style="display:flex;gap:5px">
                <button type="button" class="btn btn-soft btn-sm btn-sel-slot" data-idx="${idx}">${idx === mp.activeSlotIndex ? 'Aktif' : 'Sandar'}</button>
              </div>
            </div>
          `).join('')}

          ${active ? `
            <h3 style="margin:14px 0 8px;font-size:0.9rem">Aksi Kunjungan ke ${active.display_name}</h3>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
              <button type="button" class="btn btn-teal btn-sm" id="btn-act-help">Bantu Rawat (+Rp 75rb)</button>
              <button type="button" class="btn btn-primary btn-sm" id="btn-act-gift">Kirim Paket Rp 100rb</button>
              <button type="button" class="btn btn-soft btn-sm" id="btn-act-app">Teruskan Pelamar Langka</button>
            </div>
          ` : ''}

          <div class="list-card">
            <div>
              <strong>Festival Kepulauan Co-op (${mp.coop.progress} / ${mp.coop.target})</strong>
              <small>Kontribusimu minggu ini: ${mp.coop.myContribution} aksi lintas pulau.</small>
            </div>
            <span class="auth-badge">${Math.round((mp.coop.progress / mp.coop.target) * 100)}%</span>
          </div>

          <h3 style="margin:14px 0 8px;font-size:0.9rem">Kotak Pos (${unread.length} belum diklaim)</h3>
          ${unread.length === 0 ? '<p style="font-size:0.82rem;color:#64748b">Kotak Pos kosong.</p>' : unread.map(m => `
            <div class="list-card">
              <div>
                <strong>${m.title} · ${m.senderName}</strong>
                <small>${m.message} (${fmtRp(m.amount)})</small>
              </div>
              <button type="button" class="btn btn-teal btn-sm btn-claim-mail" data-id="${m.id}">Klaim</button>
            </div>
          `).join('')}
        `;
        this.openModal('Kepulauan & Kotak Pos v1.0', html);

        document.getElementById('btn-copy-inv').addEventListener('click', () => {
          try {
            if (navigator.clipboard) navigator.clipboard.writeText(inviteUrl);
            else {
              const ta = document.createElement('textarea');
              ta.value = inviteUrl; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
            }
            toast('Link undangan disalin: ' + inviteUrl, 'ok');
          } catch (_) { toast(inviteUrl); }
        });

        document.getElementById('btn-add-nbr').addEventListener('click', async () => {
          const val = document.getElementById('inp-add-code').value;
          const r = await mp.addFriendByCode(val, this.G.juraganCode);
          if (!r.ok) { toast(r.error, 'err'); return; }
          toast(`${r.friend.kos_name} ditambahkan ke Dermaga!`, 'ok');
          this.updateHud();
          this.openPanel('multiplayer');
        });

        document.querySelectorAll('.btn-sel-slot').forEach(btn => {
          btn.addEventListener('click', () => {
            mp.selectSlot(Number(btn.dataset.idx));
            global.JKRenderer.centerOn(18, 6);
            this.updateHud();
            this.openPanel('multiplayer');
          });
        });

        const helpBtn = document.getElementById('btn-act-help');
        if (helpBtn) helpBtn.addEventListener('click', async () => {
          const r = await mp.performVisitAction(active.id, 'help_care', 0);
          if (!r.ok) { toast(r.error, 'err'); return; }
          this.G.cash += 75000; this.G.rep += 8; this.G.stats.neighborHelps += 1;
          global.JKNpcAI.spawnBridgeCourier('Bantu Rawat!', true);
          global.JKAudio.sfx('success');
          toast(`Berhasil bantu rawat pulau ${active.display_name}! (+Rp 75.000, +8 Rep)`, 'ok');
          this.updateHud(); this.openPanel('multiplayer');
        });

        const giftBtn = document.getElementById('btn-act-gift');
        if (giftBtn) giftBtn.addEventListener('click', async () => {
          if (this.G.cash < 100000) { toast('Kas tidak cukup untuk kirim Rp 100.000.', 'err'); return; }
          const r = await mp.performVisitAction(active.id, 'cash', 100000);
          if (!r.ok) { toast(r.error, 'err'); return; }
          this.G.cash -= 100000; this.G.rep += 12; this.G.stats.neighborHelps += 1;
          global.JKNpcAI.spawnBridgeCourier('Paket Rp 100rb!', true);
          global.JKAudio.sfx('coin');
          toast(`Paket Rp 100.000 dikirim ke Kotak Pos ${active.display_name}!`, 'ok');
          this.updateHud(); this.openPanel('multiplayer');
        });

        const appBtn = document.getElementById('btn-act-app');
        if (appBtn) appBtn.addEventListener('click', async () => {
          const r = await mp.performVisitAction(active.id, 'applicant', 0);
          if (!r.ok) { toast(r.error, 'err'); return; }
          this.G.rep += 15; this.G.stats.neighborHelps += 1;
          global.JKNpcAI.spawnBridgeCourier('Pelamar Langka!', true);
          global.JKAudio.sfx('success');
          toast(`Pelamar langka berjalan menyeberangi jembatan ke pulau ${active.display_name}!`, 'ok');
          this.updateHud(); this.openPanel('multiplayer');
        });

        document.querySelectorAll('.btn-claim-mail').forEach(btn => {
          btn.addEventListener('click', async () => {
            const r = await mp.claimMail(btn.dataset.id);
            if (!r.ok) { toast(r.error, 'err'); return; }
            this.G.cash += (r.item.amount || 0);
            global.JKAudio.sfx('coin');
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
              <small>Kode Juragan: ${this.G.juraganCode} · Mode: ${session?.mode === 'cloud' ? 'Cloud Vercel + Supabase' : 'Akun Lokal'}</small>
            </div>
            <button type="button" class="btn btn-danger btn-sm" id="btn-logout">Keluar Akun</button>
          </div>

          <h3 style="margin:12px 0 8px;font-size:0.9rem">Pindah / Ganti Daerah Arsitektur</h3>
          <div class="district-grid" id="set-dist-grid">
            ${Object.values(global.JKData.DISTRICTS).map(d => `
              <button type="button" class="district-opt ${d.id === this.G.district ? 'active' : ''}" data-d="${d.id}">
                <strong>${d.name}</strong><span>${d.baseRentRange}</span>
              </button>
            `).join('')}
          </div>

          <h3 style="margin:12px 0 8px;font-size:0.9rem">Mixer Audio 4 Kanal</h3>
          <div class="mixer-row"><span>Master</span><input type="range" id="vol-master" min="0" max="100" value="${Math.round(v.master * 100)}"><span>${Math.round(v.master * 100)}%</span></div>
          <div class="mixer-row"><span>Backsound</span><input type="range" id="vol-bgm" min="0" max="100" value="${Math.round(v.bgm * 100)}"><span>${Math.round(v.bgm * 100)}%</span></div>
          <div class="mixer-row"><span>SFX</span><input type="range" id="vol-sfx" min="0" max="100" value="${Math.round(v.sfx * 100)}"><span>${Math.round(v.sfx * 100)}%</span></div>
          <div class="mixer-row"><span>Ambience</span><input type="range" id="vol-amb" min="0" max="100" value="${Math.round(v.ambience * 100)}"><span>${Math.round(v.ambience * 100)}%</span></div>

          <h3 style="margin:12px 0 8px;font-size:0.9rem">Edit Avatar Juragan</h3>
          <div class="avatar-studio">
            <div class="avatar-preview-box"><div id="set-av-prev"></div></div>
            <div class="avatar-controls" id="set-av-ctrl"></div>
          </div>
        `;
        this.openModal('Profil, Daerah & Mixer Audio', html);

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
            toast(`Daerah berganti ke ${nd.name}! Arsitektur kota diperbarui.`, 'ok');
            this.recalcMetrics(); this.updateHud(); this.saveGame(true);
            this.openPanel('settings');
          });
        });

        const bindVol = (id, key) => {
          const inp = document.getElementById(id);
          inp.addEventListener('input', () => {
            global.JKAudio.init();
            global.JKAudio.setVolumes({ [key]: Number(inp.value) / 100 });
            inp.nextElementSibling.textContent = inp.value + '%';
          });
        };
        bindVol('vol-master', 'master');
        bindVol('vol-bgm', 'bgm');
        bindVol('vol-sfx', 'sfx');
        bindVol('vol-amb', 'ambience');

        document.getElementById('btn-logout').addEventListener('click', () => {
          this.saveGame(true);
          global.JKAuth.logout();
          this.closeModal();
          document.getElementById('auth-step-setup').style.display = 'none';
          document.getElementById('auth-step-login').style.display = 'block';
          document.getElementById('auth-screen').classList.remove('hidden');
          toast('Berhasil keluar akun.');
        });
      }
    }
  };

  global.JKGame = JKGame;
  window.addEventListener('load', () => JKGame.init());
})(window);
