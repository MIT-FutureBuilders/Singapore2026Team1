// Server-side Neural4D integration. Secrets come from Netlify env vars only.
// Needs: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, NEURAL4D_API_KEY, NEURAL4D_BASE_URL
const SB = process.env.SUPABASE_URL;
const SRK = process.env.SUPABASE_SERVICE_ROLE_KEY;
const N4D = process.env.NEURAL4D_BASE_URL; // e.g. https://api.example.com/v1 (from your Neural4D docs)
const N4D_KEY = process.env.NEURAL4D_API_KEY;

const json = (statusCode, obj) => ({ statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(obj) });
const sbH = { apikey: SRK, Authorization: `Bearer ${SRK}`, 'Content-Type': 'application/json' };
const n4h = { Authorization: `Bearer ${N4D_KEY}` };

async function getUser(event) {
  const token = (event.headers.authorization || event.headers.Authorization || '').replace(/^Bearer /i, '');
  if (!token) return null;
  const r = await fetch(`${SB}/auth/v1/user`, { headers: { apikey: SRK, Authorization: `Bearer ${token}` } });
  return r.ok ? r.json() : null;
}
async function rest(path, opts = {}) {
  const r = await fetch(`${SB}/rest/v1/${path}`, { ...opts, headers: { ...sbH, Prefer: 'return=representation', ...(opts.headers || {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(`Supabase: ${t.slice(0, 200)}`);
  return t ? JSON.parse(t) : null;
}
const patch = (id, body) => rest(`submissions?id=eq.${id}`, { method: 'PATCH', body: JSON.stringify({ ...body, updated_at: new Date().toISOString() }) });

async function storeFile(bucket, path, buf, type) {
  const r = await fetch(`${SB}/storage/v1/object/${bucket}/${path}`, { method: 'POST', headers: { apikey: SRK, Authorization: `Bearer ${SRK}`, 'Content-Type': type, 'x-upsert': 'true' }, body: buf });
  if (!r.ok) throw new Error('Storage: ' + (await r.text()).slice(0, 200));
}

async function start(user, id) {
  if (!N4D || !N4D_KEY) return json(500, { error: 'NEURAL4D_BASE_URL / NEURAL4D_API_KEY not set' });
  const [s] = await rest(`submissions?id=eq.${id}&select=*`);
  if (!s || s.artisan_id !== user.id) return json(403, { error: 'Not your submission' });
  if (s.status === 'Processing' || s.status === 'Completed') return json(200, { status: s.status });
  // Atomic claim so a double tap cannot be charged twice.
  const claimed = await rest(`submissions?id=eq.${id}&status=in.(Submitted,Failed)`, { method: 'PATCH', body: JSON.stringify({ status: 'Processing', error_message: null }) });
  if (!claimed?.length) return json(200, { status: 'Processing' });
  try {
    const photos = await rest(`submission_photos?submission_id=eq.${id}&select=*`);
    const order = ['front', 'left', 'back', 'right'];
    const ids = [];
    for (const angle of order) {
      const p = photos.find(x => x.angle === angle);
      if (!p) continue;
      const img = await fetch(`${SB}/storage/v1/object/submission-photos/${p.storage_path}`, { headers: sbH });
      if (!img.ok) throw new Error('Could not read photo ' + angle);
      const buf = Buffer.from(await img.arrayBuffer());
      if (buf.length > 10 * 1024 * 1024) throw new Error('Photo over 10 MB: ' + angle);
      const fd = new FormData();
      fd.append('file', new Blob([buf], { type: 'image/jpeg' }), `${angle}.jpg`);
      const up = await fetch(`${N4D}/files`, { method: 'POST', headers: n4h, body: fd });
      const uj = await up.json().catch(() => ({}));
      if (!up.ok) throw new Error(`Neural4D upload ${up.status}: ${JSON.stringify(uj).slice(0, 200)}`);
      const fid = uj.file_id || uj.id || uj.data?.file_id || uj.data?.id;
      if (!fid) throw new Error('Neural4D upload returned no file id');
      ids.push(fid);
      await rest(`submission_photos?id=eq.${p.id}`, { method: 'PATCH', body: JSON.stringify({ file_id: fid }) });
    }
    if (ids.length < 1) throw new Error('No photos to send');
    const g = await fetch(`${N4D}/3dmodels/generations`, {
      method: 'POST', headers: { ...n4h, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'dreamtech/neural4d-3.0', multi_view_images: ids, texture: true, pbr: true, polycount: 500000 })
    });
    const gj = await g.json().catch(() => ({}));
    if (g.status === 429) { await patch(id, { status: 'Submitted', error_message: 'Neural4D is busy, try again shortly.' }); return json(429, { error: 'busy' }); }
    if (!g.ok) throw new Error(`Neural4D generate ${g.status}: ${JSON.stringify(gj).slice(0, 200)}`);
    const task = gj.task_id || gj.id || gj.data?.task_id || gj.data?.id;
    if (!task) throw new Error('Neural4D returned no task id');
    await patch(id, { neural4d_task_id: String(task) });
    return json(200, { status: 'Processing' });
  } catch (e) {
    await patch(id, { status: 'Failed', error_message: String(e.message).slice(0, 300) });
    return json(502, { error: e.message });
  }
}

const find = (o, re) => { // first string value whose key matches re and looks like a URL
  if (!o || typeof o !== 'object') return null;
  for (const [k, v] of Object.entries(o)) {
    if (typeof v === 'string' && /^https?:/.test(v) && re.test(k)) return v;
    const r = typeof v === 'object' ? find(v, re) : null;
    if (r) return r;
  }
  return null;
};

async function status(user, id) {
  const [s] = await rest(`submissions?id=eq.${id}&select=*`);
  if (!s) return json(404, { error: 'Not found' });
  if (s.artisan_id !== user.id) return json(403, { error: 'Forbidden' });
  if (s.status !== 'Processing' || !s.neural4d_task_id) return json(200, { status: s.status });
  const r = await fetch(`${N4D}/tasks/task-info?task_id=${encodeURIComponent(s.neural4d_task_id)}`, { headers: n4h });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) return json(200, { status: 'Processing' });
  const st = String(j.status || j.data?.status || '').toLowerCase();
  if (/fail|error|cancel/.test(st)) {
    await patch(id, { status: 'Failed', error_message: String(j.message || j.error || j.data?.error || 'Generation failed').slice(0, 300) });
    return json(200, { status: 'Failed' });
  }
  if (!/succe|complete|done|finish/.test(st)) return json(200, { status: 'Processing' });
  const glbUrl = find(j, /glb|model/i) || find(j, /url/i);
  if (!glbUrl) { await patch(id, { status: 'Failed', error_message: 'Finished but no model URL in response' }); return json(200, { status: 'Failed' }); }
  try {
    const m = await fetch(glbUrl);
    if (!m.ok) throw new Error('GLB download ' + m.status);
    const path = `${s.artisan_id}/${id}/model.glb`;
    await storeFile('product-models', path, Buffer.from(await m.arrayBuffer()), 'model/gltf-binary');
    const credits = Number(j.credits_used ?? j.data?.credits_used ?? 0) || 0;
    await patch(id, { status: 'Completed', model_storage_path: path, credits_used: credits });
    return json(200, { status: 'Completed' });
  } catch (e) {
    await patch(id, { status: 'Failed', error_message: String(e.message).slice(0, 300) });
    return json(200, { status: 'Failed' });
  }
}

export async function handler(event) {
  try {
    if (!SB || !SRK) return json(500, { error: 'Server env not set' });
    const user = await getUser(event);
    if (!user?.id) return json(401, { error: 'Sign in required' });
    const q = event.queryStringParameters || {};
    if (q.action === 'start' && event.httpMethod === 'POST') {
      const { submissionId } = JSON.parse(event.body || '{}');
      if (!submissionId) return json(400, { error: 'submissionId required' });
      return await start(user, submissionId);
    }
    if (q.action === 'status' && q.id) return await status(user, q.id);
    return json(400, { error: 'Unknown action' });
  } catch (e) {
    return json(500, { error: e.message });
  }
}
