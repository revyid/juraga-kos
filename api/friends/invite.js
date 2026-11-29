const { sendJson, sanitizeText, verifyUser, sbAdmin } = require('../_lib/supabase');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method tidak diizinkan.' });
  const auth = await verifyUser(req);
  if (auth.error) return sendJson(res, auth.status, { error: auth.error });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const code = sanitizeText(body.juraganCode || '', 12).toUpperCase();
  if (!/^JK-[A-Z0-9]{4}$/.test(code)) {
    return sendJson(res, 400, { error: 'Format Kode Juragan harus seperti JK-4829.' });
  }

  const targetRes = await sbAdmin(`profiles?juragan_code=ilike.${encodeURIComponent(code)}&select=id,juragan_code,display_name,kos_name,district,avatar_json,last_seen_at`);
  const target = targetRes.data?.[0];
  if (!target) {
    return sendJson(res, 404, { error: `Kode Juragan ${code} tidak ditemukan di database. Pastikan perangkat tersebut sudah login & tersinkron.` });
  }
  if (target.id === auth.user.id) return sendJson(res, 400, { error: 'Tidak bisa menambahkan pulau milik sendiri.' });

  const myFriends = await sbAdmin(`friendships?or=(requester_id.eq.${auth.user.id},addressee_id.eq.${auth.user.id})&select=id,requester_id,addressee_id,status`);
  const list = myFriends.data || [];
  if (list.length >= 20) return sendJson(res, 400, { error: 'Batas maksimal 20 tetangga sudah penuh.' });

  const exists = list.find(f =>
    (f.requester_id === auth.user.id && f.addressee_id === target.id) ||
    (f.addressee_id === auth.user.id && f.requester_id === target.id)
  );

  // Fetch target island snapshot if available
  const islRes = await sbAdmin(`islands?player_id=eq.${target.id}&select=snapshot_json`);
  const friendPayload = { ...target, island: islRes.data?.[0]?.snapshot_json || null };

  if (exists) {
    if (exists.status === 'blocked') return sendJson(res, 403, { error: 'Tidak dapat terhubung dengan akun ini.' });
    return sendJson(res, 200, { friend: friendPayload, alreadyConnected: true });
  }

  const slotOrder = Math.min(6, list.length + 1);
  const ins = await sbAdmin('friendships', {
    method: 'POST',
    body: { requester_id: auth.user.id, addressee_id: target.id, status: 'accepted', slot_order: slotOrder }
  });
  if (!ins.ok) return sendJson(res, 500, { error: 'Gagal menyimpan pertemanan.' });

  return sendJson(res, 201, { friend: friendPayload, slotOrder });
};
