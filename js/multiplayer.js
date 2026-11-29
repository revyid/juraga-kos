// Juragan Kos v1.1 — Real Multiplayer Only (ZERO BOTS, Validated JWT Token, 6-Island Dock, Kotak Pos)
(function (global) {
  'use strict';

  const JKMultiplayer = {
    state: 'OFFLINE', // OFFLINE | MENYINKRONKAN | TERHUBUNG | LIVE BERSAMA
    activeSlotIndex: 0,
    neighbors: [],
    mailbox: [],
    dailyLog: {},
    processedKeys: new Set(),
    coop: { weekKey: '2026-W48', target: 25, progress: 0, myContribution: 0, rewardClaimed: false },
    pendingInviteCode: null,

    init(savedMp) {
      // Remove any legacy bot entries ('nbr_rina', 'nbr_dimas', 'nbr_ningsih', 'mail_welcome_1')
      const cleanNeighbors = (savedMp && Array.isArray(savedMp.neighbors))
        ? savedMp.neighbors.filter(n => !['nbr_rina', 'nbr_dimas', 'nbr_ningsih'].includes(n.id))
        : [];
      const cleanMail = (savedMp && Array.isArray(savedMp.mailbox))
        ? savedMp.mailbox.filter(m => m.id !== 'mail_welcome_1')
        : [];

      this.neighbors = cleanNeighbors;
      this.mailbox = cleanMail;
      this.dailyLog = savedMp?.dailyLog || {};
      this.coop = savedMp?.coop || { weekKey: '2026-W48', target: 25, progress: 0, myContribution: 0, rewardClaimed: false };
      this.activeSlotIndex = this.neighbors.length > 0 ? Math.min(savedMp?.activeSlotIndex || 0, this.neighbors.length - 1) : 0;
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

    todayKey() { return new Date().toISOString().slice(0, 10); },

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
        this.state = 'OFFLINE'; return;
      }
      if (!global.JKAuth || !global.JKAuth.isCloud()) {
        this.state = 'OFFLINE'; return;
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

      if (!global.JKAuth || !global.JKAuth.isCloud()) {
        return { ok: false, error: 'Multiplayer online butuh koneksi Supabase di Vercel (isi SUPABASE_URL & SUPABASE_ANON_KEY di Vercel Env).' };
      }

      const token = await global.JKAuth.getValidAccessToken();
      if (!token) {
        return { ok: false, error: 'Sesi login cloud belum aktif. Silakan keluar lalu login kembali dengan Email & Password.' };
      }

      try {
        const resp = await fetch(`${(global.JK_CONFIG?.apiBase || '/api')}/friends/invite`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ juraganCode: code })
        });
        const data = await resp.json();
        if (!resp.ok) return { ok: false, error: data.error || 'Gagal menambah tetangga.' };
        if (data.friend) {
          const added = {
            ...data.friend,
            online: true,
            avatar: data.friend.avatar_json || global.JKAvatar.defaultAvatar(),
            island: { floors: 1, rooms: 4, dtk: 50, rep: 65, businesses: [], facade: '#FFFDF7', roof: '#D9532F' }
          };
          this.neighbors.push(added);
          this.activeSlotIndex = this.neighbors.length - 1;
          this.updateConnectionState();
          return { ok: true, friend: added };
        }
        return { ok: false, error: 'Data tetangga tidak dikembalikan oleh server.' };
      } catch (_) {
        return { ok: false, error: 'Gagal menghubungi server /api/friends/invite.' };
      }
    },

    async performVisitAction(neighborId, giftType, amount = 0) {
      const target = this.neighbors.find(n => n.id === neighborId);
      if (!target) return { ok: false, error: 'Pulau tetangga tidak ditemukan.' };
      if (!global.JKAuth || !global.JKAuth.isCloud()) {
        return { ok: false, error: 'Aksi multiplayer membutuhkan sesi cloud aktif di Vercel.' };
      }

      const token = await global.JKAuth.getValidAccessToken();
      if (!token) return { ok: false, error: 'Token sesi habis. Silakan login ulang.' };

      const log = this.getTodayLog();
      const idemKey = `${this.todayKey()}_${neighborId}_${giftType}_${Date.now()}`;
      if (this.processedKeys.has(idemKey)) return { ok: false, error: 'Aksi sudah diproses.' };

      if (giftType === 'help_care' && log.helped.includes(neighborId)) {
        return { ok: false, error: `Kamu sudah membantu rawat pulau ${target.display_name} hari ini.` };
      }
      if (giftType === 'cash' && log.cashSent + amount > 250000) {
        return { ok: false, error: `Batas kirim bantuan Rp 250.000/hari tersisa Rp ${(250000 - log.cashSent).toLocaleString('id-ID')}.` };
      }

      try {
        const resp = await fetch(`${(global.JK_CONFIG?.apiBase || '/api')}/visit/action`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            'X-Idempotency-Key': idemKey
          },
          body: JSON.stringify({ receiverId: neighborId, giftType, amount })
        });
        const data = await resp.json();
        if (!resp.ok) return { ok: false, error: data.error || 'Aksi ditolak server.' };
      } catch (_) {
        return { ok: false, error: 'Gagal menghubungi server /api/visit/action.' };
      }

      if (giftType === 'help_care') log.helped.push(neighborId);
      if (giftType === 'cash') log.cashSent += amount;
      if (giftType === 'applicant') log.applicantSent = true;
      this.coop.progress = Math.min(this.coop.target, this.coop.progress + 1);
      this.coop.myContribution += 1;
      this.processedKeys.add(idemKey);
      return { ok: true, target, giftType, amount };
    },

    async claimMail(mailId) {
      const item = this.mailbox.find(m => m.id === mailId && m.status === 'unread');
      if (!item) return { ok: false, error: 'Hadiah sudah diklaim sebelumnya.' };
      const token = global.JKAuth ? await global.JKAuth.getValidAccessToken() : '';
      if (!token) return { ok: false, error: 'Token sesi habis. Silakan login ulang.' };

      try {
        const resp = await fetch(`${(global.JK_CONFIG?.apiBase || '/api')}/mailbox/claim`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ giftId: mailId })
        });
        const data = await resp.json();
        if (!resp.ok) return { ok: false, error: data.error || 'Gagal klaim Kotak Pos.' };
      } catch (_) {
        return { ok: false, error: 'Gagal menghubungi server /api/mailbox/claim.' };
      }

      item.status = 'claimed';
      return { ok: true, item };
    },

    async syncCloud(saveData, islandSnapshot) {
      if (!global.JKAuth || !global.JKAuth.isCloud()) {
        this.updateConnectionState();
        return { ok: true, local: true };
      }
      const token = await global.JKAuth.getValidAccessToken();
      if (!token) {
        this.state = 'OFFLINE';
        return { ok: false };
      }
      this.state = 'MENYINKRONKAN';
      try {
        const resp = await fetch(`${(global.JK_CONFIG?.apiBase || '/api')}/save/sync`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ schemaVersion: 5, saveData, islandSnapshot })
        });
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data.neighbors)) {
            this.neighbors = data.neighbors.map(n => ({
              ...n,
              online: (Date.now() - new Date(n.last_seen_at || 0).getTime()) < 180000,
              avatar: n.avatar_json || global.JKAvatar.defaultAvatar(),
              island: n.island || { floors: 1, rooms: 4, dtk: 50, rep: 65, businesses: [], facade: '#FFFDF7', roof: '#D9532F' }
            }));
            if (this.activeSlotIndex >= this.neighbors.length) this.activeSlotIndex = 0;
          }
          if (Array.isArray(data.mailbox)) {
            this.mailbox = data.mailbox.map(m => ({
              id: m.id,
              senderName: 'Tetangga Kepulauan',
              giftType: m.gift_type,
              title: m.gift_type === 'cash' ? 'Bantuan Tunai Tetangga' : m.gift_type === 'applicant' ? 'Rekomendasi Pelamar' : 'Bantuan Rawat Pulau',
              message: 'Dikirim melalui Kotak Pos Kepulauan.',
              amount: m.amount || 50000,
              status: m.status,
              createdAt: m.created_at
            }));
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
