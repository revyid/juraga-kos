const { sendJson, sanitizeText, verifyUser, sbAdmin } = require('../_lib/supabase');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method tidak diizinkan.' });
  const auth = await verifyUser(req);
  if (auth.error) return sendJson(res, auth.status, { error: auth.error });

  const idempotencyKey = sanitizeText(req.headers['x-idempotency-key'] || '', 64);
  if (!idempotencyKey || idempotencyKey.length < 8) {
    return sendJson(res, 400, { error: 'Header X-Idempotency-Key wajib disertakan.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const receiverId = sanitizeText(body.receiverId || '', 64);
  const giftType = ['cash', 'help_care', 'applicant', 'coop_reward'].includes(body.giftType) ? body.giftType : 'help_care';
  const amount = Math.max(0, Math.min(250000, Math.floor(Number(body.amount) || 0)));

  if (!receiverId || receiverId === auth.user.id) {
    return sendJson(res, 400, { error: 'Target pulau tetangga tidak valid.' });
  }

  // Cek kuota harian pengirim (UTC hari ini)
  const dayStart = new Date();
  dayStart.setUTCHours(0, 0, 0, 0);
  const todayRes = await sbAdmin(
    `mailbox_gifts?sender_id=eq.${auth.user.id}&created_at=gte.${encodeURIComponent(dayStart.toISOString())}&select=receiver_id,gift_type,amount`
  );
  const sentToday = todayRes.data || [];

  if (giftType === 'help_care') {
    const alreadyHelped = sentToday.some(g => g.receiver_id === receiverId && g.gift_type === 'help_care');
    if (alreadyHelped) return sendJson(res, 429, { error: 'Kamu sudah membantu rawat pulau teman ini hari ini.' });
  }
  if (giftType === 'cash') {
    const cashToday = sentToday.filter(g => g.gift_type === 'cash').reduce((s, g) => s + (g.amount || 0), 0);
    if (cashToday + amount > 250000) {
      return sendJson(res, 429, { error: 'Batas kirim bantuan tunai Rp 250.000/hari sudah tercapai.' });
    }
  }

  const ins = await sbAdmin('mailbox_gifts', {
    method: 'POST',
    body: {
      idempotency_key: idempotencyKey,
      sender_id: auth.user.id,
      receiver_id: receiverId,
      gift_type: giftType,
      amount,
      payload_json: body.payload && typeof body.payload === 'object' ? body.payload : {},
      status: 'unread'
    }
  });

  if (!ins.ok) {
    if (ins.status === 409) return sendJson(res, 409, { error: 'Aksi sudah tercatat sebelumnya.' });
    return sendJson(res, 500, { error: 'Gagal mencatat aksi kunjungan.' });
  }

  return sendJson(res, 201, { gift: ins.data?.[0], ok: true });
};
