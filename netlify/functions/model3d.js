// Stateless Neural4D proxy: photos in -> 3D model out. No database involved.
// Needs env vars: NEURAL4D_API_KEY (and optionally NEURAL4D_BASE_URL)
const N4D = process.env.NEURAL4D_BASE_URL || 'https://api.neural4d.com/openapi/v1';
const KEY = process.env.NEURAL4D_API_KEY;
const h = { Authorization: `Bearer ${KEY}` };
const json = (statusCode, obj) => ({ statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(obj) });

function sniff(b) {
  if (b[0] === 0xff && b[1] === 0xd8) return { type: 'image/jpeg', ext: 'jpg' };
  if (b[0] === 0x89 && b[1] === 0x50) return { type: 'image/png', ext: 'png' };
  if (b.slice(0, 4).toString() === 'RIFF') return { type: 'image/webp', ext: 'webp' };
  return null;
}

async function start(event) {
  const { images } = JSON.parse(event.body || '{}');
  if (!images?.front || !images?.back) return json(400, { error: 'Front and back photos are required' });
  const views = [];
  for (const angle of ['front', 'left', 'back', 'right']) {
    if (!images[angle]) continue;
    const buf = Buffer.from(String(images[angle]).replace(/^data:[^,]*,/, ''), 'base64');
    const kind = sniff(buf);
    if (!kind) return json(400, { error: `Unsupported image for ${angle}` });
    const fd = new FormData();
    fd.append('file', new Blob([buf], { type: kind.type }), `${angle}.${kind.ext}`);
    const up = await fetch(`${N4D}/files`, { method: 'POST', headers: h, body: fd });
    const uj = await up.json().catch(() => ({}));
    if (!up.ok) return json(502, { error: `Neural4D upload ${up.status}: ${JSON.stringify(uj).slice(0, 200)}` });
    const fid = uj.id || uj.file_id || uj.data?.id;
    if (!fid) return json(502, { error: 'Neural4D upload returned no file id' });
    views.push({ view_type: angle, file_id: fid });
  }
  const g = await fetch(`${N4D}/3dmodels/generations`, {
    method: 'POST', headers: { ...h, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'dreamtech/neural4d-3.0', multi_view_images: views, with_texture: true, with_pbr: true, target_polycount: 500000, n: 1 })
  });
  const gj = await g.json().catch(() => ({}));
  if (!g.ok) return json(502, { error: `Neural4D generate ${g.status}: ${gj.error?.message || JSON.stringify(gj).slice(0, 200)}` });
  if (!gj.id) return json(502, { error: 'Neural4D returned no task id' });
  return json(200, { taskId: String(gj.id) });
}

async function status(id) {
  const r = await fetch(`${N4D}/tasks/task-info?id=${encodeURIComponent(id)}`, { headers: h });
  const j = await r.json().catch(() => ({}));
  if (r.status === 404 || !r.ok) return json(200, { status: 'processing' }); // not registered yet / transient
  if (j.status === 'failed') return json(200, { status: 'failed', error: j.error?.message || 'Generation failed' });
  if (j.status !== 'succeeded') return json(200, { status: 'processing' });
  const glb = j.output?.models?.find(m => m.status === 'succeeded' && m.model_urls?.glb)?.model_urls.glb;
  if (!glb) return json(200, { status: 'failed', error: 'Finished but no model URL' });
  return json(200, { status: 'succeeded', glbUrl: glb });
}

// Fallback for browsers blocked by CORS: stream the GLB through us.
async function model(url) {
  const m = await fetch(url);
  if (!m.ok) return json(502, { error: 'GLB download ' + m.status });
  const buf = Buffer.from(await m.arrayBuffer());
  return { statusCode: 200, isBase64Encoded: true, headers: { 'Content-Type': 'model/gltf-binary', 'Cache-Control': 'no-store' }, body: buf.toString('base64') };
}

export async function handler(event) {
  try {
    if (!KEY) return json(500, { error: 'NEURAL4D_API_KEY is not set on Netlify' });
    const q = event.queryStringParameters || {};
    if (q.action === 'start' && event.httpMethod === 'POST') return await start(event);
    if (q.action === 'status' && q.id) return await status(q.id);
    if (q.action === 'model' && q.url) return await model(q.url);
    return json(400, { error: 'Unknown action' });
  } catch (e) {
    return json(500, { error: e.message });
  }
}
