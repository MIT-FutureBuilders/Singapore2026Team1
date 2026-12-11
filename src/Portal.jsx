import { useState, useEffect, useRef, useCallback } from 'https://esm.sh/react@18.3.1';
import { supabase, isSupabaseConfigured } from './supabase.js';

let viewerLoaded = false;
function loadViewer() {
  if (viewerLoaded) return;
  viewerLoaded = true;
  const s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://esm.sh/@google/model-viewer@3';
  document.head.appendChild(s);
}

async function signed(bucket, path) {
  const { data } = await supabase.storage.from(bucket).createSignedUrl(path, 3600);
  return data?.signedUrl || null;
}

// ─── Auth ────────────────────────────────────────────────────────────────────
function Auth({ onAuth }) {
  const [mode, setMode] = useState('in');
  const [role, setRole] = useState('designer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const go = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    const em = email.trim().toLowerCase();
    let r;
    try {
      r = mode === 'in'
        ? await supabase.auth.signInWithPassword({ email: em, password: pw })
        : await supabase.auth.signUp({ email: em, password: pw, options: { data: { role, display_name: name } } });
      if (mode === 'up' && !r.error && !r.data.session) {
        const s = await supabase.auth.signInWithPassword({ email: em, password: pw });
        if (s.error) r = { error: { message: /confirm/i.test(s.error.message) ? 'Email confirmation is still ON in Supabase. Turn it off, then sign in.' : s.error.message } };
        else r = s;
      }
    } catch (x) { r = { error: { message: 'Network error: ' + x.message } }; }
    setBusy(false);
    if (r.error) setErr(/invalid login/i.test(r.error.message) ? 'Wrong email or password.' : /already registered/i.test(r.error.message) ? 'This email already has an account.' : r.error.message);
  };

  return (
    <div className="p-wrap">
      <h1>AI Artisan</h1>
      <form className="p-card" onSubmit={go}>
        <h3>{mode === 'in' ? 'Sign in' : 'Create account'}</h3>
        {mode === 'up' && (<>
          <div className="p-roles">
            <button type="button" className={role === 'designer' ? 'on' : ''} onClick={() => setRole('designer')}>🛠 Designer<br /><small>I make products</small></button>
            <button type="button" className={role === 'investor' ? 'on' : ''} onClick={() => setRole('investor')}>💼 Investor<br /><small>I back products</small></button>
          </div>
          <input className="p-in" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} required />
        </>)}
        <input className="p-in" type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="p-in" type="password" placeholder="Password (min 6)" minLength={6} value={pw} onChange={e => setPw(e.target.value)} required />
        {err && <div className="p-err">{err}</div>}
        <button className="p-btn" disabled={busy}>{mode === 'in' ? 'Sign in' : 'Sign up'}</button>
        <button type="button" className="p-btn alt" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setErr(''); }}>
          {mode === 'in' ? 'New here? Sign up' : 'Have an account? Sign in'}
        </button>
      </form>
    </div>
  );
}

// ─── 3D Model Viewer ─────────────────────────────────────────────────────────
function Viewer({ modelPath, modelUrl }) {
  const [url, setUrl] = useState(modelUrl || null);
  useEffect(() => {
    loadViewer();
    if (modelUrl) { setUrl(modelUrl); return; }
    if (modelPath) signed('product-models', modelPath).then(setUrl);
  }, [modelPath, modelUrl]);
  if (!url) return <div className="p-muted">No 3D model yet</div>;
  return <model-viewer src={url} camera-controls auto-rotate shadow-intensity="1" style={{ width: '100%', height: 300, background: '#1a1a1a', borderRadius: 8 }} />;
}

// ─── Photo Grid ──────────────────────────────────────────────────────────────
function Photos({ submissionId, localPhotos }) {
  const [urls, setUrls] = useState([]);
  useEffect(() => {
    if (localPhotos && Object.keys(localPhotos).length) {
      // Show local blobs
      setUrls(Object.values(localPhotos).filter(b => b instanceof Blob).map(b => URL.createObjectURL(b)));
      return;
    }
    if (!submissionId) return;
    (async () => {
      const { data } = await supabase.from('submission_photos').select('storage_path').eq('submission_id', submissionId);
      setUrls((await Promise.all((data || []).map(p => signed('submission-photos', p.storage_path)))).filter(Boolean));
    })();
  }, [submissionId, localPhotos]);
  return <div className="p-photos">{urls.map((u, i) => <img key={i} src={u} alt="" />)}</div>;
}

// ─── Chat Component ──────────────────────────────────────────────────────────
function Chat({ submissionId, me, investorId }) {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const end = useRef(null);

  const load = async () => {
    const { data } = await supabase.from('messages').select('*').eq('submission_id', submissionId).eq('investor_id', investorId).order('created_at');
    setMsgs(data || []);
  };
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [submissionId, investorId]);
  useEffect(() => { end.current?.scrollIntoView(); }, [msgs.length]);

  const send = async (e) => {
    e.preventDefault();
    const body = text.trim(); if (!body) return;
    setText('');
    await supabase.from('messages').insert({ submission_id: submissionId, investor_id: investorId, sender_id: me.id, body });
    load();
  };

  return (
    <div>
      <div className="p-msgs">{msgs.map(m => <div key={m.id} className={'p-msg' + (m.sender_id === me.id ? ' me' : '')}>{m.body}</div>)}<div ref={end} /></div>
      <form onSubmit={send} style={{ display: 'flex', gap: 6 }}>
        <input className="p-in" style={{ margin: 0 }} value={text} onChange={e => setText(e.target.value)} placeholder="Write a message…" />
        <button className="p-btn">Send</button>
      </form>
    </div>
  );
}

// ─── NEW: Capture Flow (photos → 3D → review → save → details → post) ────────
const ANGLES = ['front', 'left', 'back', 'right'];

function CaptureFlow({ me, onComplete, onCancel }) {
  const [step, setStep] = useState('capture'); // capture | generating | review | details
  const [photos, setPhotos] = useState({});
  const [currentAngle, setCurrentAngle] = useState(0);
  const [stream, setStream] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [modelUrl, setModelUrl] = useState(null);
  const [taskId, setTaskId] = useState(null);
  const [genError, setGenError] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', materials: '', length: '', width: '', height: '' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Camera setup
  const videoRef = useCallback(node => {
    if (node && stream instanceof MediaStream) node.srcObject = stream;
    else if (node) node.srcObject = null;
  }, [stream]);

  const streamRef = useRef(null);
  useEffect(() => {
    if (step !== 'capture') return;
    let cancelled = false;
    (async () => {
      try {
        const ms = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } }
        });
        if (cancelled) { ms.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = ms;
        setStream(ms);
      } catch (e) {
        if (!cancelled) setCameraError('Could not access camera: ' + e.message);
      }
    })();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        if (typeof streamRef.current.getTracks === 'function') streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      setStream(null);
    };
  }, [step]);

  const takePhoto = async () => {
    if (!stream) return;
    const video = document.querySelector('.capture-video');
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.85));
    const angle = ANGLES[currentAngle];
    setPhotos(p => ({ ...p, [angle]: blob }));
    if (currentAngle < ANGLES.length - 1) setCurrentAngle(currentAngle + 1);
  };

  const allPhotosTaken = ANGLES.every(a => photos[a]);

  // Step 1: photos -> Neural4D -> 3D model. No database involved.
  const toDataUrl = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });
  const [glbBlob, setGlbBlob] = useState(null);
  const cancelRef = useRef(false);
  useEffect(() => () => { cancelRef.current = true; }, []);

  const generate3D = async () => {
    setStep('generating');
    setGenerating(true);
    setGenError(null);
    cancelRef.current = false;
    try {
      const images = {};
      for (const a of ANGLES) if (photos[a]) images[a] = await toDataUrl(photos[a]);
      const res = await fetch('/.netlify/functions/model3d?action=start', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ images })
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok || !j.taskId) throw new Error(j.error || ('Could not start 3D generation (' + res.status + ')'));
      const started = Date.now();
      while (!cancelRef.current) {
        await new Promise(r => setTimeout(r, 5000));
        if (cancelRef.current) return;
        if (Date.now() - started > 15 * 60 * 1000) throw new Error('Timed out waiting for the 3D model');
        const sr = await fetch('/.netlify/functions/model3d?action=status&id=' + encodeURIComponent(j.taskId));
        const sj = await sr.json().catch(() => ({}));
        if (sj.status === 'failed') throw new Error(sj.error || 'Generation failed');
        if (sj.status === 'succeeded') {
          let blob;
          try { const m = await fetch(sj.glbUrl); if (!m.ok) throw new Error('x'); blob = await m.blob(); }
          catch { const m = await fetch('/.netlify/functions/model3d?action=model&url=' + encodeURIComponent(sj.glbUrl)); if (!m.ok) throw new Error('Could not download the 3D model'); blob = await m.blob(); }
          setGlbBlob(blob);
          setModelUrl(URL.createObjectURL(blob));
          setGenerating(false);
          setStep('review');
          return;
        }
      }
    } catch (e) {
      setGenError(e.message);
      setGenerating(false);
    }
  };

  const approveModel = () => setStep('details');

  const rejectModel = () => {
    setModelUrl(null); setGlbBlob(null); setTaskId(null);
    setStep('capture'); setPhotos({}); setCurrentAngle(0);
  };

  // Step 2: only now save to Supabase
  const saveAndPost = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const num = v => (v === '' || v == null || isNaN(Number(v)) ? null : Number(v));
      const { data: row, error } = await supabase.from('submissions').insert({
        product_name: form.name.trim() || 'Untitled',
        description: form.description.trim() || null,
        materials: form.materials.trim() || null,
        length_cm: num(form.length),
        width_cm: num(form.width),
        depth_cm: num(form.height),
        is_draft: false,
        status: 'Completed'
      }).select('id').single();
      if (error) throw new Error(error.message);
      const sid = row.id;
      for (const [angle, blob] of Object.entries(photos)) {
        const path = `${me.id}/${sid}/${angle}.jpg`;
        const { error: upErr } = await supabase.storage.from('submission-photos').upload(path, blob, { contentType: 'image/jpeg', upsert: true });
        if (upErr) throw new Error(upErr.message);
        const { error: pErr } = await supabase.from('submission_photos').insert({ submission_id: sid, angle, storage_path: path });
        if (pErr) throw new Error(pErr.message);
      }
      if (glbBlob) {
        const mpath = `${me.id}/${sid}/model.glb`;
        const { error: mErr } = await supabase.storage.from('product-models').upload(mpath, glbBlob, { contentType: 'model/gltf-binary', upsert: true });
        if (mErr) throw new Error(mErr.message);
        const { error: uErr } = await supabase.from('submissions').update({ model_storage_path: mpath }).eq('id', sid);
        if (uErr) throw new Error(uErr.message);
      }
      onComplete();
    } catch (e) {
      setSaveError(e.message);
    } finally {
      setSaving(false);
    }
  };

  // Render based on step
  if (step === 'capture') {
    return (
      <div className="p-wrap">
        <div className="p-card">
          <h2>Capture your design</h2>
          <p className="p-muted">Take photos from all 4 angles</p>
          
          {cameraError ? (
            <div className="p-err">{cameraError}</div>
          ) : (
            <>
              <div className="capture-container">
                <video ref={videoRef} className="capture-video" autoPlay playsInline muted />
                <div className="angle-label">{ANGLES[currentAngle].toUpperCase()}</div>
              </div>
              
              <div className="angle-indicators">
                {ANGLES.map((a, i) => (
                  <button
                    key={a}
                    className={'angle-btn' + (photos[a] ? ' done' : '') + (i === currentAngle ? ' active' : '')}
                    onClick={() => setCurrentAngle(i)}
                  >
                    {a}
                  </button>
                ))}
              </div>

              <div className="capture-actions">
                <button className="p-btn" onClick={takePhoto} disabled={!stream}>
                  📷 Capture {ANGLES[currentAngle]}
                </button>
                {allPhotosTaken && (
                  <button className="p-btn primary" onClick={generate3D}>
                    Generate 3D Model →
                  </button>
                )}
              </div>

              <Photos localPhotos={photos} />
            </>
          )}
          
          <button className="p-btn alt" onClick={onCancel} style={{ marginTop: 16 }}>Cancel</button>
        </div>
      </div>
    );
  }

  if (step === 'generating') {
    return (
      <div className="p-wrap">
        <div className="p-card" style={{ textAlign: 'center' }}>
          <h2>🎨 Creating your 3D model</h2>
          <p className="p-muted">This usually takes 1-3 minutes…</p>
          <div className="spinner" />
          {genError && (
            <>
              <div className="p-err">{genError}</div>
              <button className="p-btn" onClick={() => { setGenError(null); setStep('capture'); }}>Try again</button>
            </>
          )}
        </div>
      </div>
    );
  }

  if (step === 'review') {
    return (
      <div className="p-wrap">
        <div className="p-card">
          <h2>Review your 3D model</h2>
          <p className="p-muted">Does this look good?</p>
          
          <Viewer modelUrl={modelUrl} />
          <Photos localPhotos={photos} />
          
          <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
            <button className="p-btn primary" onClick={approveModel}>✓ Looks good!</button>
            <button className="p-btn alt" onClick={rejectModel}>✗ Try again</button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'details') {
    return (
      <div className="p-wrap">
        <div className="p-card">
          <h2>Add details & publish</h2>
          <p className="p-muted">Give investors more info about your design</p>

          <input
            className="p-in"
            placeholder="Product name"
            value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
          <textarea
            className="p-in"
            placeholder="Description (what is it, what's special about it?)"
            value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })}
            rows={3}
            style={{ resize: 'vertical' }}
          />
          <input
            className="p-in"
            placeholder="Materials used"
            value={form.materials}
            onChange={e => setForm({ ...form, materials: e.target.value })}
          />
          
          <p className="p-muted" style={{ marginTop: 12 }}>Dimensions (cm)</p>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="p-in" placeholder="L" type="number" value={form.length} onChange={e => setForm({ ...form, length: e.target.value })} />
            <input className="p-in" placeholder="W" type="number" value={form.width} onChange={e => setForm({ ...form, width: e.target.value })} />
            <input className="p-in" placeholder="H" type="number" value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} />
          </div>

          {saveError && <div className="p-err">{saveError}</div>}

          <button className="p-btn primary" onClick={saveAndPost} disabled={saving} style={{ marginTop: 16 }}>
            {saving ? 'Publishing…' : '🚀 Publish to investors'}
          </button>
          <button className="p-btn alt" onClick={() => setStep('review')} disabled={saving}>← Back to preview</button>
        </div>
      </div>
    );
  }

  return null;
}

// ─── Design Detail (view existing design) ────────────────────────────────────
function DesignDetail({ id, me, role, onBack }) {
  const [s, setS] = useState(null);
  const [threads, setThreads] = useState([]);
  const [active, setActive] = useState(null);
  const [err, setErr] = useState('');

  const load = async () => {
    const { data } = await supabase.from('submissions').select('*').eq('id', id).single();
    setS(data);
    return data;
  };
  
  const poll = async () => {
    const d = await load();
    if (d?.status === 'Processing' && d.neural4d_task_id) {
      const { data: { session } } = await supabase.auth.getSession();
      fetch(`/.netlify/functions/neural4d?action=status&id=${id}`, { headers: { Authorization: `Bearer ${session.access_token}` } })
        .then(() => load()).catch(() => {});
    }
  };
  
  useEffect(() => { poll(); const t = setInterval(poll, 8000); return () => clearInterval(t); }, [id]);

  useEffect(() => {
    if (!s) return;
    if (role === 'investor') { setActive(me.id); return; }
    supabase.from('messages').select('investor_id').eq('submission_id', id).then(({ data }) => {
      const ids = [...new Set((data || []).map(m => m.investor_id))];
      setThreads(ids); if (ids.length && !active) setActive(ids[0]);
    });
  }, [s?.id, role]);

  const start = async () => {
    setErr('');
    const { data: { session } } = await supabase.auth.getSession();
    const r = await fetch('/.netlify/functions/neural4d?action=start', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ submissionId: id })
    });
    if (!r.ok) setErr((await r.text()).slice(0, 300));
    load();
  };

  if (!s) return <div className="p-wrap">Loading…</div>;
  
  return (
    <div className="p-wrap">
      <button className="p-btn alt" onClick={onBack}>← Back</button>
      <div className="p-card" style={{ marginTop: 12 }}>
        <h3>{s.product_name || 'Untitled design'} <span className={'p-badge ' + s.status}>{s.status}</span></h3>
        {s.description && <p>{s.description}</p>}
        {s.materials && <p className="p-muted">Materials: {s.materials}</p>}
        {[s.length_cm, s.width_cm, s.depth_cm].some(Boolean) && (
          <p className="p-muted">{s.length_cm ?? '?'} × {s.width_cm ?? '?'} × {s.depth_cm ?? '?'} cm</p>
        )}
        
        <Viewer modelPath={s.model_storage_path} />
        
        {role === 'designer' && s.status === 'Processing' && (
          <p className="p-muted">Generating your 3D model… this page updates automatically.</p>
        )}
        {s.error_message && <div className="p-err">{s.error_message}</div>}
        {err && <div className="p-err">{err}</div>}
        {role === 'designer' && (s.status === 'Failed' || s.status === 'Submitted') && (
          <button className="p-btn" onClick={start}>Generate 3D model{s.status === 'Failed' ? ' (retry)' : ''}</button>
        )}
        
        <Photos submissionId={id} />
      </div>

      {s.status === 'Completed' && (
        <div className="p-card">
          <h3>{role === 'investor' ? 'Message the designer' : 'Messages from investors'}</h3>
          {role === 'designer' && threads.length > 1 && (
            <select className="p-in" value={active || ''} onChange={e => setActive(e.target.value)}>
              {threads.map((t, i) => <option key={t} value={t}>Investor {i + 1}</option>)}
            </select>
          )}
          {active ? <Chat submissionId={s.id} me={me} investorId={active} /> : <p className="p-muted">No messages yet.</p>}
        </div>
      )}
    </div>
  );
}

// ─── Designs List ────────────────────────────────────────────────────────────
function DesignsList({ role, onOpen }) {
  const [rows, setRows] = useState(null);
  
  useEffect(() => {
    // Designers see own designs (not drafts), investors see all completed
    const query = role === 'investor'
      ? supabase.from('submissions').select('*').eq('status', 'Completed').eq('is_draft', false)
      : supabase.from('submissions').select('*').eq('is_draft', false);
    
    query.order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) console.error(error);
        setRows(data || []);
      });
  }, [role]);

  if (!rows) return <div className="p-wrap">Loading…</div>;
  
  return (
    <div className="p-wrap">
      <h2>{role === 'investor' ? 'Browse designs' : 'My designs'}</h2>
      {!rows.length && (
        <p className="p-muted">{role === 'investor' ? 'No designs yet.' : 'No designs yet. Create your first one!'}</p>
      )}
      <div className="p-grid">
        {rows.map(r => (
          <button key={r.id} className="p-card p-item" onClick={() => onOpen(r.id)}>
            <h3>{r.product_name || 'Untitled'}</h3>
            <span className={'p-badge ' + r.status}>{r.status}</span>
            <div className="p-muted">{new Date(r.created_at).toLocaleDateString()}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Home Page ───────────────────────────────────────────────────────────────
function Home({ role, me, onNewDesign, onViewDesign }) {
  const [featured, setFeatured] = useState([]);
  
  useEffect(() => {
    supabase.from('submissions')
      .select('*')
      .eq('status', 'Completed')
      .eq('is_draft', false)
      .order('created_at', { ascending: false })
      .limit(6)
      .then(({ data }) => setFeatured(data || []));
  }, []);

  return (
    <div className="p-wrap">
      <div className="p-card hero">
        <h1>Welcome to AI Artisan</h1>
        {role === 'designer' ? (
          <>
            <p>Turn your handmade products into 3D models and connect with investors.</p>
            <button className="p-btn primary" onClick={onNewDesign}>+ Create new design</button>
          </>
        ) : (
          <p>Discover unique handmade products from talented artisans around the world.</p>
        )}
      </div>
      
      {featured.length > 0 && (
        <>
          <h2>Latest designs</h2>
          <div className="p-grid">
            {featured.map(r => (
              <button key={r.id} className="p-card p-item" onClick={() => onViewDesign(r.id)}>
                <h3>{r.product_name || 'Untitled'}</h3>
                <div className="p-muted">{new Date(r.created_at).toLocaleDateString()}</div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Messages Page (Investor) ────────────────────────────────────────────────
function MessagesPage({ me, onViewDesign }) {
  const [threads, setThreads] = useState([]);
  
  useEffect(() => {
    // Get all threads for this investor
    supabase.from('messages')
      .select('submission_id, submissions(id, product_name)')
      .eq('investor_id', me.id)
      .then(({ data }) => {
        const unique = [...new Map((data || []).map(m => [m.submission_id, m.submissions])).values()];
        setThreads(unique.filter(Boolean));
      });
  }, [me.id]);

  return (
    <div className="p-wrap">
      <h2>Your conversations</h2>
      {!threads.length ? (
        <p className="p-muted">No messages yet. Browse designs and message designers you're interested in.</p>
      ) : (
        <div className="p-grid">
          {threads.map(t => (
            <button key={t.id} className="p-card p-item" onClick={() => onViewDesign(t.id)}>
              <h3>{t.product_name || 'Untitled'}</h3>
              <div className="p-muted">View conversation →</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Account Page ────────────────────────────────────────────────────────────
function AccountPage({ me, profile, onSignOut }) {
  return (
    <div className="p-wrap">
      <div className="p-card">
        <h2>Account</h2>
        <p><strong>Email:</strong> {me.email}</p>
        <p><strong>Name:</strong> {profile?.display_name || 'Not set'}</p>
        <p><strong>Role:</strong> {profile?.role === 'investor' ? '💼 Investor' : '🛠 Designer'}</p>
        <button className="p-btn alt" onClick={onSignOut} style={{ marginTop: 16 }}>Sign out</button>
      </div>
    </div>
  );
}

// ─── Main Portal ─────────────────────────────────────────────────────────────
export default function Portal() {
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(null);
  const [page, setPage] = useState('home'); // home | designs | new | messages | account | detail
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session) { setProfile(null); return; }
    supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle()
      .then(({ data }) => setProfile(data || { role: 'designer' }));
  }, [session?.user?.id]);

  if (!isSupabaseConfigured) {
    return (
      <div className="p-wrap">
        <div className="p-card p-err">
          Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.
        </div>
      </div>
    );
  }

  // DEMO MODE: login is skipped. Set DEMO = false to restore the login screen.
  const DEMO = true;
  if (!DEMO) {
    if (session === undefined) return <div className="p-wrap">Loading…</div>;
    if (!session) return <div className="portal"><Auth /></div>;
    if (!profile) return <div className="p-wrap">Loading…</div>;
  }

  const me = DEMO ? { id: 'demo-user', email: 'demo@aiartisan.local' } : session.user;
  const role = DEMO ? 'designer' : (profile.role || 'designer');
  
  const goto = (p, id = null) => {
    setPage(p);
    setOpenId(id);
  };

  const signOut = () => {
    supabase.auth.signOut();
    setPage('home');
  };

  return (
    <div className="portal">
      <nav className="p-nav">
        <b className="p-logo">AI Artisan</b>
        <div className="p-tabs">
          <button className={'p-tab' + (page === 'home' ? ' on' : '')} onClick={() => goto('home')}>Home</button>
          <button className={'p-tab' + (page === 'designs' ? ' on' : '')} onClick={() => goto('designs')}>
            {role === 'investor' ? 'Browse' : 'My designs'}
          </button>
          {role === 'investor' && (
            <button className={'p-tab' + (page === 'messages' ? ' on' : '')} onClick={() => goto('messages')}>Messages</button>
          )}
          {role === 'designer' && (
            <button className={'p-tab' + (page === 'new' ? ' on' : '')} onClick={() => goto('new')}>+ New</button>
          )}
          <button className={'p-tab' + (page === 'account' ? ' on' : '')} onClick={() => goto('account')}>Account</button>
        </div>
      </nav>

      <main className="p-main">
        {page === 'home' && (
          <Home
            role={role}
            me={me}
            onNewDesign={() => goto('new')}
            onViewDesign={(id) => goto('detail', id)}
          />
        )}
        
        {page === 'designs' && (
          <DesignsList role={role} onOpen={(id) => goto('detail', id)} />
        )}
        
        {page === 'new' && role === 'designer' && (
          <CaptureFlow
            me={me}
            onComplete={() => goto('designs')}
            onCancel={() => goto('home')}
          />
        )}
        
        {page === 'messages' && role === 'investor' && (
          <MessagesPage me={me} onViewDesign={(id) => goto('detail', id)} />
        )}
        
        {page === 'account' && (
          <AccountPage me={me} profile={profile} onSignOut={signOut} />
        )}
        
        {page === 'detail' && openId && (
          <DesignDetail
            id={openId}
            me={me}
            role={role}
            onBack={() => goto('designs')}
          />
        )}
      </main>
    </div>
  );
}
