import { supabase } from './supabase.js';

export async function checkConnection() {
  try { return navigator.onLine !== false && !!supabase; } catch { return false; }
}

const num = (v) => (v === '' || v == null || isNaN(Number(v)) ? null : Number(v));

// Saves the design to Supabase: row in submissions, photos + voice in storage.
export async function uploadSubmission(submission, onProgress) {
  const { photos = {}, voice, dimensions } = submission;
  const { data: u, error: ue } = await supabase.auth.getUser();
  if (ue || !u?.user) throw new Error('Please sign in again.');
  const uid = u.user.id;
  const d = dimensions || {};
  const total = Object.keys(photos).length + (voice ? 1 : 0) + 1;
  let done = 0;
  const tick = () => onProgress?.(Math.round((++done / total) * 100));

  const { data: row, error } = await supabase.from('submissions').insert({
    length_cm: num(d.length ?? d.length_cm ?? d.l),
    width_cm: num(d.width ?? d.width_cm ?? d.w),
    depth_cm: num(d.depth ?? d.height ?? d.depth_cm ?? d.h),
    has_voice: !!voice
  }).select('id').single();
  if (error) throw new Error(error.message);
  const sid = row.id;
  tick();

  for (const [angle, blob] of Object.entries(photos)) {
    const path = `${uid}/${sid}/${angle}.jpg`;
    const up = await supabase.storage.from('submission-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
    if (up.error) throw new Error(up.error.message);
    const ins = await supabase.from('submission_photos').insert({ submission_id: sid, angle, storage_path: path });
    if (ins.error) throw new Error(ins.error.message);
    tick();
  }
  if (voice) {
    const up = await supabase.storage.from('submission-photos').upload(`${uid}/${sid}/voice.webm`, voice, { contentType: 'audio/webm', upsert: true });
    if (up.error) throw new Error(up.error.message);
    tick();
  }
  onProgress?.(100);
  // Start 3D generation server-side (fire and forget; status shows in the portal)
  try {
    const { data: ss } = await supabase.auth.getSession();
    const r = await fetch('/.netlify/functions/neural4d?action=start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + ss.session.access_token },
      body: JSON.stringify({ submissionId: sid })
    });
    if (!r.ok) {
      const t = await r.text();
      throw new Error('3D generation did not start (' + r.status + '): ' + t.slice(0, 200));
    }
  } catch (e) {
    if (String(e.message).startsWith('3D generation')) throw e;
    throw new Error('3D generation did not start: ' + e.message);
  }
  return { id: sid };
}
