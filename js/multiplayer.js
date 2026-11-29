// Juragan Kos v1.0 — Hybrid Multiplayer Engine (Zero PeerJS, 6-Island Dock, Kotak Pos Anti-Duplikasi)
(function (global) {
  'use strict';

  const DEFAULT_NEIGHBORS = [
    {
      id: 'nbr_rina',
      juragan_code: 'JK-7241',
      display_name: 'Mbak Rina',
      kos_name: 'Kos Melati Kampus',
      district: 'kampus',
      online: true,
      avatar: { skin: '#E8BA94', hair: 'hijab_modern', hairColor: '#2C2F3A', outfit: 'kardigan', outfitColor: '#0F766E', glasses: 'bulat', facialHair: 'none', accessory: 'tas_selempang' },
      island: { floors: 3, rooms: 12, dtk: 84, rep: 210, businesses: ['warkop', 'laundry', 'fotokopi'], facade: '#F8FAFC', roof: '#B45309' }
    },
    {
      id: 'nbr_dimas',
      juragan_code: 'JK-9054',
      display_name: 'Mas Dimas',
      kos_name: 'Coliving Sudirman 88',
      district: 'cbd',
      online: true,
      avatar: { skin: '#D69F72', hair: 'rapi_klimis', hairColor: '#1E1B18', outfit: 'kemeja_juragan', outfitColor: '#1E3A8A', glasses: 'kotak', facialHair: 'none', accessory: 'jam_tangan' },
      island: { floors: 4, rooms: 16, dtk: 92, rep: 340, businesses: ['minimarket', 'warkop', 'parkir_mobil'], facade: '#E2E8F0', roof: '#334155' }
    },
    {
      id: 'nbr_ningsih',
      juragan_code: 'JK-3318',
      display_name: 'Bu Ningsih',
      kos_name: 'Griya Terakota Jogja',
      district: 'heritage',
      online: false,
      avatar: { skin: '#C08253', hair: 'hijab_pashmina', hairColor: '#5A3A28', outfit: 'batik_parang', outfitColor: '#92400E', glasses: 'none', facialHair: 'none', accessory: 'kunci_kos' },
      island: { floors: 2, rooms: 8, dtk: 88, rep: 275, businesses: ['taman_gazebo', 'warkop', 'laundry'], facade: '#FEF3C7', roof: '#9A3412' }
    }
  ];

  const INITIAL_MAILBOX = [
    {
      id: 'mail_welcome_1',
      senderName: 'Mbak Rina (JK-7241)',
      giftType: 'help_care',
      title: 'Salam Tetangga Pulau!',
      message: 'Selamat merintis kos baru! Ini sedikit bantuan perawatan taman dan kenalan pelamar.',
      amount: 125000,
      status: 'unread',
      createdAt: new Date().toISOString()
    }
  ];

  const JKMultiplayer = {
    state: 'TERHUBUNG', // OFFLINE | MENYINKRONKAN | TERHUBUNG | LIVE BERSAMA
    activeSlotIndex: 0,
    neighbors: [],
    mailbox: [],
    dailyLog: {}, // { 'YYYY-MM-DD': { helped: [], cashSent: 0, applicantSent: false } }
    processedKeys: new Set(),
    coop: { weekKey: '2026-W48', target: 25, progress: 14, myContribution: 3, rewardClaimed: false },

    init(savedMp) {
      if (savedMp && Array.isArray(savedMp.neighbors) && savedMp.neighbors.length > 0) {
        this.neighbors = savedMp.neighbors;
        this.mailbox = Array.isArray(savedMp.mailbox) ? savedMp.mailbox : JSON.parse(JSON.stringify(INITIAL_MAILBOX));
        this.dailyLog = savedMp.dailyLog || {};
        this.coop = savedMp.coop || this.coop;
        this.activeSlotIndex = Math.min(savedMp.activeSlotIndex || 0, this.neighbors.length - 1);
      } else {
        this.neighbors = JSON.parse(JSON.stringify(DEFAULT_NEIGHBORS));
        this.mailbox = JSON.parse(JSON.stringify(INITIAL_MAILBOX));
        this.activeSlotIndex = 0;
      }
      this.updateConnectionState();
      this.checkInviteParam();
    },

    exportState() {
      return {
        activeSlotIndex: this.activeSlotIndex,
        neighbors: this.neighbors,
        mailbox: this.mailbox,
        dailyLog: this.dailyLog,
        coop: this.coop
      };
    },

    todayKey() {
      return new Date().toISOString().slice(0, 10);
    },

    getTodayLog() {
      const k = this.todayKey();
      if (!this.dailyLog[k]) this.dailyLog[k] = { helped: [], cashSent: 0, applicantSent: false };
      return this.dailyLog[k];
    },

    getActiveNeighbor() {
      return this.neighbors[this.activeSlotIndex] || this.neighbors[0] || null;
    },

    selectSlot(idx) {
      if (idx >= 0 && idx < this.neighbors.length) {
        this.activeSlotIndex = idx;
        this.updateConnectionState();
        return this.neighbors[idx];
      }
      return null;
    },

    updateConnectionState() {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        this.state = 'OFFLINE';
        return;
      }
      const active = this.getActiveNeighbor();
      this.state = active && active.online ? 'LIVE BERSAMA' : 'TERHUBUNG';
    },

    getInviteLink(juraganCode) {
      try {
        const base = global.location && global.location.origin && global.location.origin.startsWith('http')
          ? global.location.origin + global.location.pathname
          : 'https://juragankos.vercel.app/';
        return `${base}?invite=${encodeURIComponent(juraganCode)}`;
      } catch (_) {
        return `https://juragankos.vercel.app/?invite=${encodeURIComponent(juraganCode)}`;
      }
    },

    checkInviteParam() {
      try {
        const params = new URLSearchParams(global.location.search);
        const inv = params.get('invite');
        if (inv && /^JK-[A-Z0-9]{4}$/i.test(inv.trim())) {
          this.pendingInviteCode = inv.trim().toUpperCase();
        }
      } catch (_) {}
    },

    async addFriendByCode(rawCode, myCode) {
      const code = String(rawCode || '').trim().toUpperCase();
      if (!/^JK-[A-Z0-9]{4}$/.test(code)) {
        return { ok: false, error: 'Format Kode Juragan harus seperti JK-4829.' };
      }
      if (code === myCode) {
        return { ok: false, error: 'Tidak bisa menambahkan Kode Juragan milik sendiri.' };
      }
      if (this.neighbors.some(n => n.juragan_code === code)) {
        return { ok: false, error: `Pulau ${code} sudah ada di Dermaga Kepulauan.` };
      }
      if (this.neighbors.length >= 6) {
        return { ok: false, error: 'Semua 6 slot Dermaga Kepulauan sudah terisi.' };
      }

      const session = global.JKAuth ? global.JKAuth.getSession() : null;
      if (global.JKAuth && global.JKAuth.isCloud() && session?.mode === 'cloud') {
        try {
          const resp = await fetch(`${(global.JK_CONFIG?.apiBase || '/api')}/friends/invite`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.accessToken}` },
            body: JSON.stringify({ juraganCode: code })
          });
          const data = await resp.json();
          if (!resp.ok) return { ok: false, error: data.error || 'Gagal menambah tetangga.' };
          if (data.friend) {
            this.neighbors.push({
              ...data.friend,
              online: true,
              avatar: data.friend.avatar_json || DEFAULT_NEIGHBORS[0].avatar,
              island: { floors: 2, rooms: 8, dtk: 72, rep: 140, businesses: ['warkop', 'laundry'], facade: '#F8FAFC', roof: '#1D4ED8' }
            });
            return { ok: true, friend: data.friend };
          }
        } catch (_) {
          // fallback below if network drops
        }
      }

      // Deterministic neighbor creation for local/offline testing
      const districts = ['kampus', 'cbd', 'industri', 'heritage'];
      const seed = code.charCodeAt(3) + code.charCodeAt(4);
      const d = districts[seed % districts.length];
      const names = ['Pak Budi', 'Teh Vina', 'Mas Fajar', 'Mbak Citra', 'Bang Reza'];
      const nName = names[seed % names.length];
      const newNeighbor = {
        id: 'nbr_' + code.toLowerCase(),
        juragan_code: code,
        display_name: nName,
        kos_name: `Kos ${nName.split(' ')[1]} (${code})`,
        district: d,
        online: seed % 2 === 0,
        avatar: { skin: '#E8BA94', hair: 'pendek', hairColor: '#1E1B18', outfit: 'kemeja_juragan', outfitColor: '#1D4ED8', glasses: 'none', facialHair: 'none', accessory: 'kunci_kos' },
        island: { floors: 2 + (seed % 3), rooms: 8 + (seed % 3) * 4, dtk: 75 + (seed % 18), rep: 160 + seed, businesses: ['warkop', 'laundry', 'minimarket'].slice(0, 2 + (seed % 2)), facade: '#F1F5F9', roof: '#0F766E' }
      };
      this.neighbors.push(newNeighbor);
      this.activeSlotIndex = this.neighbors.length - 1;
      this.updateConnectionState();
      return { ok: true, friend: newNeighbor };
    },

    async performVisitAction(neighborId, giftType, amount = 0) {
      const target = this.neighbors.find(n => n.id === neighborId);
      if (!target) return { ok: false, error: 'Pulau tetangga tidak ditemukan.' };

      const log = this.getTodayLog();
      const idemKey = `${this.todayKey()}_${neighborId}_${giftType}_${Date.now()}`;
      if (this.processedKeys.has(idemKey)) return { ok: false, error: 'Aksi sudah diproses.' };

      if (giftType === 'help_care') {
        if (log.helped.includes(neighborId)) {
          return { ok: false, error: `Kamu sudah membantu rawat pulau ${target.display_name} hari ini.` };
        }
        log.helped.push(neighborId);
        this.coop.progress = Math.min(this.coop.target, this.coop.progress + 1);
        this.coop.myContribution += 1;
      } else if (giftType === 'cash') {
        const cleanAmt = Math.max(25000, Math.min(250000, Math.floor(amount)));
        if (log.cashSent + cleanAmt > 250000) {
          return { ok: false, error: `Batas kirim bantuan Rp 250.000/hari tersisa Rp ${(250000 - log.cashSent).toLocaleString('id-ID')}.` };
        }
        log.cashSent += cleanAmt;
        this.coop.progress = Math.min(this.coop.target, this.coop.progress + 1);
        this.coop.myContribution += 1;
      } else if (giftType === 'applicant') {
        if (log.applicantSent) {
          return { ok: false, error: 'Kamu sudah meneruskan pelamar langka hari ini.' };
        }
        log.applicantSent = true;
        this.coop.progress = Math.min(this.coop.target, this.coop.progress + 2);
        this.coop.myContribution += 2;
      }

      this.processedKeys.add(idemKey);

      // Cloud sync if configured
      const session = global.JKAuth ? global.JKAuth.getSession() : null;
      if (global.JKAuth && global.JKAuth.isCloud() && session?.mode === 'cloud') {
        try {
          await fetch(`${(global.JK_CONFIG?.apiBase || '/api')}/visit/action`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${session.accessToken}`,
              'X-Idempotency-Key': idemKey
            },
            body: JSON.stringify({ receiverId: neighborId, giftType, amount })
          });
        } catch (_) {}
      }

      return { ok: true, target, giftType, amount };
    },

    async claimMail(mailId) {
      const item = this.mailbox.find(m => m.id === mailId && m.status === 'unread');
      if (!item) return { ok: false, error: 'Hadiah sudah diklaim sebelumnya.' };
      item.status = 'claimed';

      const session = global.JKAuth ? global.JKAuth.getSession() : null;
      if (global.JKAuth && global.JKAuth.isCloud() && session?.mode === 'cloud') {
        try {
          await fetch(`${(global.JK_CONFIG?.apiBase || '/api')}/mailbox/claim`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.accessToken}` },
            body: JSON.stringify({ giftId: mailId })
          });
        } catch (_) {}
      }
      return { ok: true, item };
    },

    async syncCloud(saveData, islandSnapshot) {
      const session = global.JKAuth ? global.JKAuth.getSession() : null;
      if (!global.JKAuth || !global.JKAuth.isCloud() || !session || session.mode !== 'cloud') {
        this.updateConnectionState();
        return { ok: true, local: true };
      }
      this.state = 'MENYINKRONKAN';
      try {
        const resp = await fetch(`${(global.JK_CONFIG?.apiBase || '/api')}/save/sync`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.accessToken}` },
          body: JSON.stringify({ schemaVersion: 4, saveData, islandSnapshot })
        });
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data.neighbors) && data.neighbors.length > 0) {
            this.neighbors = data.neighbors.map(n => ({
              ...n,
              online: (Date.now() - new Date(n.last_seen_at || 0).getTime()) < 180000,
              avatar: n.avatar_json || DEFAULT_NEIGHBORS[0].avatar,
              island: n.island || DEFAULT_NEIGHBORS[0].island
            }));
          }
          if (Array.isArray(data.mailbox)) {
            data.mailbox.forEach(m => {
              if (!this.mailbox.some(x => x.id === m.id)) {
                this.mailbox.unshift({
                  id: m.id,
                  senderName: 'Tetangga Kepulauan',
                  giftType: m.gift_type,
                  title: m.gift_type === 'cash' ? 'Bantuan Tunai Tetangga' : 'Bantuan Rawat Pulau',
                  message: 'Dikirim melalui Kotak Pos Kepulauan.',
                  amount: m.amount || 50000,
                  status: m.status,
                  createdAt: m.created_at
                });
              }
            });
          }
        }
      } catch (_) {
        this.state = 'OFFLINE';
        return { ok: false };
      }
      this.updateConnectionState();
      return { ok: true };
    }
  };

  global.JKMultiplayer = JKMultiplayer;
})(window);
