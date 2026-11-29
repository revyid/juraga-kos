// Juragan Kos v1.0.1 — Email & Password Auth (Auto-reads Vercel /api/config + Seamless Local Mode)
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
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeSet(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (_) {
      return false;
    }
  }

  function simpleHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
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
      // Only fetch /api/config when hosted on real http/https origin (skips in sandbox/srcdoc preview)
      try {
        if (isCloudConfigured()) return true;
        if (!global.location || !/^https?:/.test(global.location.protocol)) return false;
        if (global.location.hostname === 'localhost' && !global.location.port) return false;
        const resp = await fetch(`${getCfg().apiBase || '/api'}/config`, { cache: 'no-store' });
        if (!resp.ok) return false;
        const data = await resp.json();
        if (data && data.supabaseUrl && data.supabaseAnonKey) {
          global.JK_CONFIG = { ...getCfg(), supabaseUrl: data.supabaseUrl, supabaseAnonKey: data.supabaseAnonKey };
          return true;
        }
      } catch (_) {}
      return false;
    },

    getSession() {
      return safeGet(LS_SESSION, null);
    },

    logout() {
      try { localStorage.removeItem(LS_SESSION); } catch (_) {}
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
          const session = {
            mode: 'cloud',
            userId: data.user?.id || 'u_' + Date.now(),
            email: cleanEmail,
            displayName: cleanName,
            accessToken: data.access_token || '',
            juraganCode: genCode()
          };
          safeSet(LS_SESSION, session);
          return { ok: true, session };
        } catch (_) {
          return { ok: false, error: 'Tidak dapat terhubung ke server autentikasi. Coba lagi.' };
        }
      }

      const accounts = safeGet(LS_ACCOUNTS, {});
      if (accounts[cleanEmail]) {
        return { ok: false, error: 'Email sudah terdaftar. Silakan masuk.' };
      }
      const userId = 'loc_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
      const juraganCode = genCode();
      accounts[cleanEmail] = {
        userId,
        email: cleanEmail,
        passwordHash: simpleHash(password),
        displayName: cleanName,
        juraganCode,
        createdAt: new Date().toISOString()
      };
      safeSet(LS_ACCOUNTS, accounts);
      const session = { mode: 'local', userId, email: cleanEmail, displayName: cleanName, accessToken: 'local_jwt', juraganCode };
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
          if (!resp.ok) return { ok: false, error: data.error_description || 'Email atau password salah.' };
          const session = {
            mode: 'cloud',
            userId: data.user?.id,
            email: cleanEmail,
            displayName: data.user?.user_metadata?.display_name || cleanEmail.split('@')[0],
            accessToken: data.access_token,
            juraganCode: genCode()
          };
          safeSet(LS_SESSION, session);
          return { ok: true, session };
        } catch (_) {
          return { ok: false, error: 'Gagal menghubungi server login.' };
        }
      }

      const accounts = safeGet(LS_ACCOUNTS, {});
      const acc = accounts[cleanEmail];
      if (!acc || acc.passwordHash !== simpleHash(password)) {
        return { ok: false, error: 'Email atau password salah. Belum punya akun? Pilih tab Daftar akun baru.' };
      }
      const session = {
        mode: 'local',
        userId: acc.userId,
        email: acc.email,
        displayName: acc.displayName,
        accessToken: 'local_jwt',
        juraganCode: acc.juraganCode
      };
      safeSet(LS_SESSION, session);
      return { ok: true, session };
    },

    async bootstrapProfile(profileData) {
      const session = this.getSession();
      if (!session) return { ok: false, error: 'Belum login.' };
      if (isCloudConfigured() && session.accessToken && session.mode === 'cloud') {
        try {
          const c = getCfg();
          const resp = await fetch(`${c.apiBase}/auth/bootstrap`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${session.accessToken}`
            },
            body: JSON.stringify(profileData)
          });
          const data = await resp.json();
          if (resp.ok && data.profile?.juragan_code) {
            session.juraganCode = data.profile.juragan_code;
            safeSet(LS_SESSION, session);
          }
          return { ok: resp.ok, profile: data.profile };
        } catch (_) {
          return { ok: true, offline: true, profile: { juragan_code: session.juraganCode } };
        }
      }
      return { ok: true, profile: { juragan_code: session.juraganCode } };
    }
  };

  global.JKAuth = JKAuth;
})(window);
