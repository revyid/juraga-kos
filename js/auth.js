// Juragan Kos v1.1 — Email & Password Auth (Real Supabase JWT + Auto Refresh + Clean Local Fallback)
(function (global) {
  'use strict';

  const LS_ACCOUNTS = 'jk_v1_local_accounts';
  const LS_SESSION = 'jk_v1_auth_session';

  function getCfg() {
    return global.JK_CONFIG || { supabaseUrl: '', supabaseAnonKey: '', apiBase: '/api' };
  }

  function isCloudConfigured() {
    const c = getCfg();
    return Boolean(c.supabaseUrl && c.supabaseAnonKey && c.supabaseUrl.startsWith('https://'));
  }

  function safeGet(key, fallback) {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (_) { return fallback; }
  }
  function safeSet(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (_) { return false; }
  }

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'h_' + (h >>> 0).toString(16);
  }

  function genCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = 'JK-';
    for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  const JKAuth = {
    isCloud: isCloudConfigured,

    async loadRuntimeConfig() {
      try {
        if (!isCloudConfigured() && global.location && /^https?:/.test(global.location.protocol)) {
          const resp = await fetch(`${getCfg().apiBase || '/api'}/config`, { cache: 'no-store' });
          if (resp.ok) {
            const data = await resp.json();
            if (data && data.supabaseUrl && data.supabaseAnonKey) {
              global.JK_CONFIG = { ...getCfg(), supabaseUrl: data.supabaseUrl, supabaseAnonKey: data.supabaseAnonKey };
            }
          }
        }
      } catch (_) {}

      // If cloud is now active, invalidate any stale local/empty-token session so user gets a real JWT
      const cur = this.getSession();
      if (isCloudConfigured() && cur && (cur.mode !== 'cloud' || !cur.accessToken || cur.accessToken === 'local_jwt')) {
        this.logout();
      }
      return isCloudConfigured();
    },

    getSession() {
      return safeGet(LS_SESSION, null);
    },

    logout() {
      try { localStorage.removeItem(LS_SESSION); } catch (_) {}
    },

    async getValidAccessToken() {
      const s = this.getSession();
      if (!s || s.mode !== 'cloud' || !isCloudConfigured()) return '';
      if (s.accessToken && (!s.expiresAt || Date.now() < s.expiresAt - 60000)) {
        return s.accessToken;
      }
      if (!s.refreshToken) return s.accessToken || '';
      try {
        const c = getCfg();
        const resp = await fetch(`${c.supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
          method: 'POST',
          headers: { apikey: c.supabaseAnonKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: s.refreshToken })
        });
        if (!resp.ok) return '';
        const data = await resp.json();
        if (data.access_token) {
          s.accessToken = data.access_token;
          s.refreshToken = data.refresh_token || s.refreshToken;
          s.expiresAt = Date.now() + (Number(data.expires_in) || 3600) * 1000;
          safeSet(LS_SESSION, s);
          return s.accessToken;
        }
      } catch (_) {}
      return s.accessToken || '';
    },

    async register(email, password, displayName) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanName = String(displayName || 'Juragan Baru').trim().slice(0, 28) || 'Juragan Baru';
      if (!validEmail(cleanEmail)) return { ok: false, error: 'Format email tidak valid.' };
      if (!password || password.length < 6) return { ok: false, error: 'Password minimal 6 karakter.' };

      if (isCloudConfigured()) {
        try {
          const c = getCfg();
          const resp = await fetch(`${c.supabaseUrl}/auth/v1/signup`, {
            method: 'POST',
            headers: { apikey: c.supabaseAnonKey, 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: cleanEmail, password, data: { display_name: cleanName } })
          });
          const data = await resp.json();
          if (!resp.ok) return { ok: false, error: data.msg || data.error_description || 'Gagal mendaftar akun.' };

          // Handle Supabase "Confirm Email" enabled (no access_token returned yet)
          const token = data.access_token || data.session?.access_token || '';
          const refresh = data.refresh_token || data.session?.refresh_token || '';
          if (!token) {
            return {
              ok: false,
              error: 'Akun terdaftar! Cek email untuk konfirmasi lalu klik Masuk (atau matikan Confirm Email di Supabase Auth agar langsung login).'
            };
          }

          const session = {
            mode: 'cloud',
            userId: data.user?.id || data.session?.user?.id,
            email: cleanEmail,
            displayName: cleanName,
            accessToken: token,
            refreshToken: refresh,
            expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
            juraganCode: genCode()
          };
          safeSet(LS_SESSION, session);
          return { ok: true, session };
        } catch (_) {
          return { ok: false, error: 'Tidak dapat terhubung ke server Supabase. Periksa koneksi internet.' };
        }
      }

      // Offline / Preview Local Mode
      const accounts = safeGet(LS_ACCOUNTS, {});
      if (accounts[cleanEmail]) return { ok: false, error: 'Email sudah terdaftar. Silakan masuk.' };
      const userId = 'loc_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
      const juraganCode = genCode();
      accounts[cleanEmail] = { userId, email: cleanEmail, passwordHash: simpleHash(password), displayName: cleanName, juraganCode, createdAt: new Date().toISOString() };
      safeSet(LS_ACCOUNTS, accounts);
      const session = { mode: 'local', userId, email: cleanEmail, displayName: cleanName, accessToken: '', juraganCode };
      safeSet(LS_SESSION, session);
      return { ok: true, session };
    },

    async login(email, password) {
      const cleanEmail = String(email || '').trim().toLowerCase();
      if (!validEmail(cleanEmail)) return { ok: false, error: 'Format email tidak valid.' };
      if (!password || password.length < 6) return { ok: false, error: 'Password minimal 6 karakter.' };

      if (isCloudConfigured()) {
        try {
          const c = getCfg();
          const resp = await fetch(`${c.supabaseUrl}/auth/v1/token?grant_type=password`, {
            method: 'POST',
            headers: { apikey: c.supabaseAnonKey, 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: cleanEmail, password })
          });
          const data = await resp.json();
          if (!resp.ok || !data.access_token) {
            return { ok: false, error: data.error_description || data.msg || 'Email atau password salah (pastikan email sudah dikonfirmasi).' };
          }
          const session = {
            mode: 'cloud',
            userId: data.user?.id,
            email: cleanEmail,
            displayName: data.user?.user_metadata?.display_name || cleanEmail.split('@')[0],
            accessToken: data.access_token,
            refreshToken: data.refresh_token || '',
            expiresAt: Date.now() + (Number(data.expires_in) || 3600) * 1000,
            juraganCode: genCode()
          };
          safeSet(LS_SESSION, session);
          return { ok: true, session };
        } catch (_) {
          return { ok: false, error: 'Gagal menghubungi server login Supabase.' };
        }
      }

      const accounts = safeGet(LS_ACCOUNTS, {});
      const acc = accounts[cleanEmail];
      if (!acc || acc.passwordHash !== simpleHash(password)) {
        return { ok: false, error: 'Email atau password salah. Belum punya akun? Pilih Daftar akun baru.' };
      }
      const session = { mode: 'local', userId: acc.userId, email: acc.email, displayName: acc.displayName, accessToken: '', juraganCode: acc.juraganCode };
      safeSet(LS_SESSION, session);
      return { ok: true, session };
    },

    async bootstrapProfile(profileData) {
      const session = this.getSession();
      if (!session) return { ok: false, error: 'Belum login.' };
      if (isCloudConfigured() && session.mode === 'cloud') {
        const token = await this.getValidAccessToken();
        if (!token) return { ok: false, error: 'Token sesi kosong. Silakan login ulang.' };
        try {
          const c = getCfg();
          const resp = await fetch(`${c.apiBase}/auth/bootstrap`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify(profileData)
          });
          const data = await resp.json();
          if (resp.ok && data.profile?.juragan_code) {
            session.juraganCode = data.profile.juragan_code;
            safeSet(LS_SESSION, session);
            return { ok: true, profile: data.profile };
          }
          return { ok: false, error: data.error || 'Gagal inisialisasi profil cloud.' };
        } catch (_) {
          return { ok: false, error: 'Gagal terhubung ke API /api/auth/bootstrap.' };
        }
      }
      return { ok: true, profile: { juragan_code: session.juraganCode } };
    }
  };

  global.JKAuth = JKAuth;
})(window);
