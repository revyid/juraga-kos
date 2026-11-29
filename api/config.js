// Public runtime config endpoint for Vercel deployment.
// Exposes ONLY public Supabase URL and anon key (never service_role key).
const { sendJson } = require('./_lib/supabase');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method tidak diizinkan.' });
  return sendJson(res, 200, {
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || ''
  });
};
