const { sendJson, verifyUser, sbAdmin } = require('../_lib/supabase');

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method tidak diizinkan.' });
  const auth = await verifyUser(req);
  if (auth.error) return sendJson(res, auth.status, { error: auth.error });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const payloadSize = Buffer.byteLength(JSON.stringify(body), 'utf8');
  if (payloadSize > 65536) {
    return sendJson(res, 413, { error: 'Ukuran data sinkronisasi melebihi batas 64 KB.' });
  }

  const schemaVersion = Number(body.schemaVersion) || 4;
  const nowIso = new Date().toISOString();

  // 1. Upsert full cloud save
  if (body.saveData && typeof body.saveData === 'object') {
    await sbAdmin('saves?on_conflict=player_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: { player_id: auth.user.id, schema_version: schemaVersion, save_json: body.saveData, updated_at: nowIso }
    });
  }

  // 2. Upsert compact island snapshot for neighbor dock
  if (body.islandSnapshot && typeof body.islandSnapshot === 'object') {
    const district = ['kampus', 'cbd', 'industri', 'heritage'].includes(body.islandSnapshot.district)
      ? body.islandSnapshot.district : 'kampus';
    await sbAdmin('islands?on_conflict=player_id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: { player_id: auth.user.id, schema_version: schemaVersion, district, snapshot_json: body.islandSnapshot, updated_at: nowIso }
    });
  }

  await sbAdmin(`profiles?id=eq.${auth.user.id}`, {
    method: 'PATCH',
    prefer: 'return=minimal',
    body: { last_seen_at: nowIso }
  });

  // 3. Ambil daftar hingga 6 pulau tetangga + isi Kotak Pos belum diklaim
  const friendsRes = await sbAdmin(
    `friendships?or=(requester_id.eq.${auth.user.id},addressee_id.eq.${auth.user.id})&status=eq.accepted&order=slot_order.asc.nullslast&limit=6`
  );
  const friendIds = (friendsRes.data || []).map(f =>
    f.requester_id === auth.user.id ? f.addressee_id : f.requester_id
  );

  let neighbors = [];
  if (friendIds.length > 0) {
    const idList = friendIds.join(',');
    const [profRes, islRes] = await Promise.all([
      sbAdmin(`profiles?id=in.(${idList})&select=id,juragan_code,display_name,kos_name,district,avatar_json,last_seen_at`),
      sbAdmin(`islands?player_id=in.(${idList})&select=player_id,district,snapshot_json,updated_at`)
    ]);
    const islMap = new Map((islRes.data || []).map(i => [i.player_id, i]));
    neighbors = (profRes.data || []).map(p => ({
      ...p,
      island: islMap.get(p.id)?.snapshot_json || null,
      updatedAt: islMap.get(p.id)?.updated_at || p.last_seen_at
    }));
  }

  const mailRes = await sbAdmin(
    `mailbox_gifts?receiver_id=eq.${auth.user.id}&status=eq.unread&order=created_at.desc&limit=25`
  );

  return sendJson(res, 200, {
    syncedAt: nowIso,
    neighbors,
    mailbox: mailRes.data || []
  });
};
