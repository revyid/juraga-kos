const { sendJson, sanitizeText, verifyUser, sbAdmin } = require('../_lib/supabase');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method tidak diizinkan.' });
  const auth = await verifyUser(req);
  if (auth.error) return sendJson(res, auth.status, { error: auth.error });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const giftId = sanitizeText(body.giftId || '', 64);
  if (!giftId) return sendJson(res, 400, { error: 'ID hadiah Kotak Pos wajib diisi.' });

  // Klaim atomik: hanya berhasil jika status masih 'unread' milik receiver ini
  const claimed = await sbAdmin(
    `mailbox_gifts?id=eq.${encodeURIComponent(giftId)}&receiver_id=eq.${auth.user.id}&status=eq.unread`,
    {
      method: 'PATCH',
      body: { status: 'claimed', claimed_at: new Date().toISOString() }
    }
  );

  if (!claimed.ok || !Array.isArray(claimed.data) || claimed.data.length === 0) {
    return sendJson(res, 409, { error: 'Hadiah ini sudah diklaim sebelumnya atau tidak ditemukan.' });
  }

  return sendJson(res, 200, { claimed: claimed.data[0], ok: true });
};
