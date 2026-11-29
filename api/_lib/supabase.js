// Shared helper for Juragan Kos v1.0 Vercel Serverless API routes
// Zero external dependencies — uses native Node 18+ fetch against Supabase REST & Auth APIs.

const SUPABASE_URL = process.env.SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || '';
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

function sendJson(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

function sanitizeText(str, maxLen = 32) {
  return String(str || '')
    .replace(/[<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

async function verifyUser(req) {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return { error: 'Konfigurasi SUPABASE_URL / SUPABASE_ANON_KEY belum diisi di Vercel.', status: 503 };
  }
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return { error: 'Token sesi login tidak ditemukan.', status: 401 };

  const resp = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`
    }
  });
  if (!resp.ok) return { error: 'Sesi login tidak valid atau kedaluwarsa.', status: 401 };
  const user = await resp.json();
  if (!user || !user.id) return { error: 'Akun pengguna tidak valid.', status: 401 };
  return { user, token };
}

async function sbAdmin(path, options = {}) {
  const key = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
  const headers = {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    Prefer: options.prefer || 'return=representation',
    ...(options.headers || {})
  };
  const resp = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const text = await resp.text();
  let json = null;
  try { json = text ? JSON.parse(text) : null; } catch (_) { json = { raw: text }; }
  return { ok: resp.ok, status: resp.status, data: json };
}

function generateJuraganCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'JK-';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

module.exports = { sendJson, sanitizeText, verifyUser, sbAdmin, generateJuraganCode };
