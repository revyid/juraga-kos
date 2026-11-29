const { sendJson, sanitizeText, verifyUser, sbAdmin, generateJuraganCode } = require('../_lib/supabase');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method tidak diizinkan.' });
  const auth = await verifyUser(req);
  if (auth.error) return sendJson(res, auth.status, { error: auth.error });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const displayName = sanitizeText(body.displayName || 'Juragan Baru', 28) || 'Juragan Baru';
  const kosName = sanitizeText(body.kosName || 'Kos Nusantara', 32) || 'Kos Nusantara';
  const district = ['kampus', 'cbd', 'industri', 'heritage'].includes(body.district) ? body.district : 'kampus';
  const style = ['tegas', 'santai', 'kekeluargaan'].includes(body.style) ? body.style : 'kekeluargaan';
  const avatar = body.avatar && typeof body.avatar === 'object' ? body.avatar : {};
  const preferredCode = sanitizeText(body.preferredCode || '', 12).toUpperCase();

  // 1. Jika profil sudah ada di database, kembalikan juragan_code ASLI dari database
  const existing = await sbAdmin(`profiles?id=eq.${auth.user.id}&select=*`);
  if (existing.ok && Array.isArray(existing.data) && existing.data.length > 0) {
    const upd = await sbAdmin(`profiles?id=eq.${auth.user.id}`, {
      method: 'PATCH',
      body: { display_name: displayName, kos_name: kosName, district, style, avatar_json: avatar, last_seen_at: new Date().toISOString() }
    });
    return sendJson(res, 200, { profile: upd.data?.[0] || existing.data[0], created: false });
  }

  // 2. Jika profil belum ada, coba daftarkan preferredCode klien dulu (jika format JK-XXXX valid), lalu fallback acak
  const candidates = [];
  if (/^JK-[A-Z0-9]{4}$/.test(preferredCode)) candidates.push(preferredCode);
  for (let i = 0; i < 5; i++) candidates.push(generateJuraganCode());

  for (const code of candidates) {
    const created = await sbAdmin('profiles', {
      method: 'POST',
      body: {
        id: auth.user.id,
        juragan_code: code,
        display_name: displayName,
        kos_name: kosName,
        district,
        style,
        avatar_json: avatar
      }
    });
    if (created.ok && created.data?.[0]) {
      return sendJson(res, 201, { profile: created.data[0], created: true });
    }
  }
  return sendJson(res, 500, { error: 'Gagal menyimpan profil Juragan ke database Supabase.' });
};
