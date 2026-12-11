import { useState, useEffect, useRef } from 'https://esm.sh/react@18.3.1';
import { supabase, isSupabaseConfigured } from './supabase.js';
import App from './App.jsx';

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

function Auth() {
  const [mode, setMode] = useState('in');
  const [role, setRole] = useState('designer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const go = async (e) => {
    e.preventDefault(); setErr(''); setInfo(''); setBusy(true);
    const em = email.trim().toLowerCase();
    let r;
    try {
      r = mode === 'in'
        ? await supabase.auth.signInWithPassword({ email: em, password: pw })
        : await supabase.auth.signUp({ email: em, password: pw, options: { data: { role, display_name: name } } });
      if (mode === 'up' && !r.error && !r.data.session) {
        const s = await supabase.auth.signInWithPassword({ email: em, password: pw });
        if (s.error) r = { error: { message: /confirm/i.test(s.error.message) ? 'Email confirmation is still ON in Supabase (Auth > Providers > Email). Turn it off, then sign in.' : s.error.message } };
        else r = s;
      }
    } catch (x) { r = { error: { message: 'Network error: ' + x.message } }; }
    setBusy(false);
    if (r.error) setErr(/invalid login/i.test(r.error.message) ? 'Wrong email or password. If you have no account yet, choose Create account.' : /already registered/i.test(r.error.message) ? 'This email already has an account. Please sign in.' : r.error.message);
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
        {info && <div className="p-muted">{info}</div>}
        <button className="p-btn" disabled={busy}>{mode === 'in' ? 'Sign in' : 'Sign up'}</button>{' '}
        <button type="button" className="p-btn alt" onClick={() => { setMode(mode === 'in' ? 'up' : 'in'); setErr(''); }}>
          {mode === 'in' ? 'New here? Sign up' : 'Have an account? Sign in'}
        </button>
      </form>
    </div>
  );
}

function Viewer({ s }) {
  const [url, setUrl] = useState(null);
  useEffect(() => { loadViewer(); if (s.model_storage_path) signed('product-models', s.model_storage_path).then(setUrl); }, [s.model_storage_path]);
  if (!s.model_storage_path) return null;
  if (!url) return <div className="p-muted">Loading 3D model…</div>;
  return <model-viewer src={url} camera-controls auto-rotate shadow-intensity="1" />;
}

function Photos({ id }) {
  const [urls, setUrls] = useState([]);
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('submission_photos').select('storage_path').eq('submission_id', id);
      setUrls((await Promise.all((data || []).map(p => signed('submission-photos', p.storage_path)))).filter(Boolean));
    })();
  }, [id]);
  return <div className="p-photos">{urls.map(u => <img key={u} src={u} alt="" />)}</div>;
}

function Chat({ submission, me, investorId }) {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const end = useRef(null);
  const load = async () => {
    const { data } = await supabase.from('messages').select('*').eq('submission_id', submission.id).eq('investor_id', investorId).order('created_at');
    setMsgs(data || []);
  };
  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, [submission.id, investorId]);
  useEffect(() => { end.current?.scrollIntoView(); }, [msgs.length]);
  const send = async (e) => {
    e.preventDefault();
    const body = text.trim(); if (!body) return;
    setText('');
    await supabase.from('messages').insert({ submission_id: submission.id, investor_id: investorId, sender_id: me.id, body });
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

function Detail({ id, me, role, onBack }) {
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
        <p className="p-muted">{[s.length_cm, s.width_cm, s.depth_cm].some(Boolean) && `${s.length_cm ?? '?'} × ${s.width_cm ?? '?'} × ${s.depth_cm ?? '?'} cm`}</p>
        <Viewer s={s} />
        {role === 'designer' && s.status === 'Processing' && <p className="p-muted">Generating your 3D model… this page updates automatically.</p>}
        {s.error_message && <div className="p-err">{s.error_message}</div>}
        {err && <div className="p-err">{err}</div>}
        {role === 'designer' && (s.status === 'Failed' || s.status === 'Submitted') && <button className="p-btn" onClick={start}>Generate 3D model{s.status === 'Failed' ? ' (try again)' : ''}</button>}
        <Photos id={id} />
      </div>
      {s.status === 'Completed' && (
        <div className="p-card">
          <h3>{role === 'investor' ? 'Message the designer' : 'Messages from investors'}</h3>
          {role === 'designer' && threads.length > 1 && (
            <select className="p-in" value={active || ''} onChange={e => setActive(e.target.value)}>
              {threads.map((t, i) => <option key={t} value={t}>Investor {i + 1}</option>)}
            </select>
          )}
          {active ? <Chat submission={s} me={me} investorId={active} /> : <p className="p-muted">No messages yet.</p>}
        </div>
      )}
    </div>
  );
}

function List({ role, onOpen }) {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    supabase.from('submissions').select('*').order('created_at', { ascending: false })
      .then(({ data, error }) => { if (error) alert('Could not load designs: ' + error.message); setRows(data || []); });
  }, [role]);
  if (!rows) return <div className="p-wrap">Loading…</div>;
  return (
    <div className="p-wrap">
      <h2>{role === 'investor' ? 'Browse designs' : 'My designs'}</h2>
      {!rows.length && <p className="p-muted">{role === 'investor' ? 'No completed designs yet.' : 'Nothing yet. Tap “New design”.'}</p>}
      <div className="p-grid">
        {rows.map(r => (
          <button key={r.id} className="p-card p-item" onClick={() => onOpen(r.id)}>
            <h3>{r.product_name || 'Untitled design'}</h3>
            <span className={'p-badge ' + r.status}>{r.status}</span>
            <div className="p-muted">{new Date(r.created_at).toLocaleDateString()}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export default function Portal() {
  const [session, setSession] = useState(undefined);
  const [role, setRole] = useState(null);
  const [tab, setTab] = useState('list');
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => {
    if (!session) { setRole(null); return; }
    supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle()
      .then(({ data }) => setRole(data?.role || 'designer'));
  }, [session?.user?.id]);

  if (!isSupabaseConfigured) return <div className="p-wrap"><div className="p-card p-err">Supabase is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY missing at build time).</div></div>;
  if (session === undefined) return <div className="p-wrap">Loading…</div>;
  if (!session) return <div className="portal"><Auth /></div>;
  if (!role) return <div className="p-wrap">Loading…</div>;

  const me = session.user;
  const goto = (t) => { setTab(t); setOpenId(null); };
  return (
    <div className="portal">
      <div className="p-bar">
        <b>AI Artisan · {role === 'investor' ? 'Investor' : 'Designer'}</b>
        <button className={'p-tab' + (tab === 'list' ? ' on' : '')} onClick={() => goto('list')}>{role === 'investor' ? 'Browse' : 'My designs'}</button>
        {role === 'designer' && <button className={'p-tab' + (tab === 'new' ? ' on' : '')} onClick={() => goto('new')}>New design</button>}
        <button onClick={() => supabase.auth.signOut()}>Sign out</button>
      </div>
      {tab === 'new' && role === 'designer' ? <App />
        : openId ? <Detail id={openId} me={me} role={role} onBack={() => setOpenId(null)} />
        : <List role={role} onOpen={setOpenId} />}
    </div>
  );
}
