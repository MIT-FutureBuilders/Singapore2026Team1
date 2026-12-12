// src/main.jsx
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";
import { createElement } from "https://esm.sh/react@18.3.1";

// src/Portal.jsx
import { useState as useState2, useEffect as useEffect2, useRef as useRef2, useCallback } from "https://esm.sh/react@18.3.1";

// src/supabase.js
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
var url = "https://anhizelhiwsmfmqvahoi.supabase.co";
var key = "Ysb_publishable_hVtTj3VM0nqQiNG6iQQP8Q_oL7zyRWn";
var isSupabaseConfigured = Boolean(url && key);
var supabase = isSupabaseConfigured ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }) : null;

// src/DemoViewer.jsx
import { useEffect, useRef, useState } from "https://esm.sh/react@18.3.1";
import * as THREE from "https://esm.sh/three@0.160.0";
import { GLTFLoader } from "https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js";
import { jsx, jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime";
var DEMO_MODEL_URL = "/demo-model.glb";
function DemoViewer({ modelUrl = DEMO_MODEL_URL, lang = "en" }) {
  const mountRef = useRef(null);
  const wrapRef = useRef(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const fr = lang === "fr";
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, mount.clientWidth / mount.clientHeight, 0.01, 1e3);
    camera.position.set(0, 0, 3);
    scene.add(new THREE.HemisphereLight(16777215, 4473924, 1.2));
    const dir = new THREE.DirectionalLight(16777215, 1.5);
    dir.position.set(2, 3, 4);
    scene.add(dir);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2;
    let frame;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();
    let cancelled = false;
    new GLTFLoader().load(
      modelUrl,
      (gltf) => {
        if (cancelled) return;
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        model.position.sub(center);
        const scale = 2 / Math.max(size.x, size.y, size.z || 1);
        model.scale.setScalar(scale);
        scene.add(model);
        setLoading(false);
      },
      void 0,
      () => {
        if (!cancelled) {
          setError(fr ? "Impossible de charger le mod\xE8le." : "Could not load the model.");
          setLoading(false);
        }
      }
    );
    const onResize = () => {
      const w = mount.clientWidth, h = mount.clientHeight || 1;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(mount);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [modelUrl, lang]);
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else wrapRef.current?.requestFullscreen?.();
  };
  return /* @__PURE__ */ jsxs("div", { ref: wrapRef, className: "demo-viewer", style: { position: "relative", background: "#f4f1ea", borderRadius: 12, overflow: "hidden" }, children: [
    /* @__PURE__ */ jsx("div", { style: { position: "absolute", top: 8, left: 8, zIndex: 1, background: "#38271F", color: "#F7F4EE", padding: "4px 10px", borderRadius: 999, fontSize: 12 }, children: fr ? "Aper\xE7u 3D de d\xE9monstration" : "Demo 3D Preview" }),
    /* @__PURE__ */ jsx(
      "button",
      {
        type: "button",
        onClick: toggleFull,
        style: { position: "absolute", top: 8, right: 8, zIndex: 1, padding: "4px 10px", borderRadius: 8, border: "none", background: "#fff", cursor: "pointer" },
        children: fr ? "Plein \xE9cran" : "Fullscreen"
      }
    ),
    /* @__PURE__ */ jsx("div", { ref: mountRef, style: { width: "100%", height: 360, touchAction: "none" } }),
    loading && !error && /* @__PURE__ */ jsx("p", { style: { position: "absolute", inset: 0, display: "grid", placeItems: "center", margin: 0 }, children: fr ? "Chargement\u2026" : "Loading\u2026" }),
    error && /* @__PURE__ */ jsx("p", { style: { position: "absolute", inset: 0, display: "grid", placeItems: "center", margin: 0, color: "#b00020" }, children: error })
  ] });
}

// src/Portal.jsx
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "https://esm.sh/react@18.3.1/jsx-runtime";
var DEMO_MODEL_URL2 = "/demo-model.glb";
async function signed(bucket, path) {
  const { data } = supabase.storage.from(bucket).createSignedUrl(path, 3600);
  return data?.signedUrl || null;
}
function Auth({ onAuth }) {
  const [mode, setMode] = useState2("in");
  const [role, setRole] = useState2("designer");
  const [name, setName] = useState2("");
  const [email, setEmail] = useState2("");
  const [pw, setPw] = useState2("");
  const [err, setErr] = useState2("");
  const [busy, setBusy] = useState2(false);
  const go = async (e) => {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const em = email.trim().toLowerCase();
    let r;
    try {
      r = mode === "in" ? supabase.auth.signInWithPassword({ email: em, password: pw }) : supabase.auth.signUp({ email: em, password: pw, options: { data: { role, display_name: name } } });
      if (mode === "up" && !r.error && !r.data.session) {
        const s = supabase.auth.signInWithPassword({ email: em, password: pw });
        if (s.error) r = { error: { message: /confirm/i.test(s.error.message) ? "Email confirmation is still ON in Supabase. Turn it off, then sign in." : s.error.message } };
        else r = s;
      }
    } catch (x) {
      r = { error: { message: "Network error: " + x.message } };
    }
    setBusy(false);
    if (r.error) setErr(/invalid login/i.test(r.error.message) ? "Wrong email or password." : /already registered/i.test(r.error.message) ? "This email already has an account." : r.error.message);
  };
  return /* @__PURE__ */ jsxs2("div", { className: "p-wrap", children: [
    /* @__PURE__ */ jsx2("h1", { className: "p-brand", children: /* @__PURE__ */ jsx2("img", { src: "./public/trion-logo.png", alt: "TRION" }) }),
    /* @__PURE__ */ jsxs2("form", { className: "p-card", onSubmit: go, children: [
      /* @__PURE__ */ jsx2("h3", { children: mode === "in" ? "Sign in" : "Create account" }),
      mode === "up" && /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsxs2("div", { className: "p-roles", children: [
          /* @__PURE__ */ jsxs2("button", { type: "button", className: role === "designer" ? "on" : "", onClick: () => setRole("designer"), children: [
            "\u{1F6E0} Designer",
            /* @__PURE__ */ jsx2("br", {}),
            /* @__PURE__ */ jsx2("small", { children: "I make products" })
          ] }),
          /* @__PURE__ */ jsxs2("button", { type: "button", className: role === "investor" ? "on" : "", onClick: () => setRole("investor"), children: [
            "\u{1F4BC} Investor",
            /* @__PURE__ */ jsx2("br", {}),
            /* @__PURE__ */ jsx2("small", { children: "I back products" })
          ] })
        ] }),
        /* @__PURE__ */ jsx2("input", { className: "p-in", placeholder: "Your name", value: name, onChange: (e) => setName(e.target.value), required: true })
      ] }),
      /* @__PURE__ */ jsx2("input", { className: "p-in", type: "email", placeholder: "Email", value: email, onChange: (e) => setEmail(e.target.value), required: true }),
      /* @__PURE__ */ jsx2("input", { className: "p-in", type: "password", placeholder: "Password (min 6)", minLength: 6, value: pw, onChange: (e) => setPw(e.target.value), required: true }),
      err && /* @__PURE__ */ jsx2("div", { className: "p-err", children: err }),
      /* @__PURE__ */ jsx2("button", { className: "p-btn", disabled: busy, children: mode === "in" ? "Sign in" : "Sign up" }),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "p-btn alt", onClick: () => {
        setMode(mode === "in" ? "up" : "in");
        setErr("");
      }, children: mode === "in" ? "New here? Sign up" : "Have an account? Sign in" })
    ] })
  ] });
}
function Viewer({ modelPath, modelUrl }) {
  const p = modelUrl || modelPath;
  if (!p) return /* @__PURE__ */ jsx2("div", { className: "p-muted", children: "No 3D model yet" });
  return /* @__PURE__ */ jsx2(DemoViewer, { modelUrl: p.startsWith("/") ? p : DEMO_MODEL_URL2 });
}
function Photos({ submissionId, localPhotos }) {
  const [urls, setUrls] = useState2([]);
  useEffect2(() => {
    if (localPhotos && Object.keys(localPhotos).length) {
      setUrls(Object.values(localPhotos).filter((b) => b instanceof Blob).map((b) => URL.createObjectURL(b)));
      return;
    }
    if (!submissionId) return;
    (async () => {
      const { data } = supabase.from("submission_photos").select("storage_path").eq("submission_id", submissionId);
      setUrls(Promise.all((data || []).map((p) => signed("submission-photos", p.storage_path))).filter(Boolean));
    })();
  }, [submissionId, localPhotos]);
  return /* @__PURE__ */ jsx2("div", { className: "p-photos", children: urls.map((u, i) => /* @__PURE__ */ jsx2("img", { src: u, alt: "" }, i)) });
}
function Chat({ submissionId, me, investorId }) {
  const [msgs, setMsgs] = useState2([]);
  const [text, setText] = useState2("");
  const end = useRef2(null);
  const load = async () => {
    const { data } = supabase.from("messages").select("*").eq("submission_id", submissionId).eq("investor_id", investorId).order("created_at");
    setMsgs(data || []);
  };
  useEffect2(() => {
    load();
    const t = setInterval(load, 5e3);
    return () => clearInterval(t);
  }, [submissionId, investorId]);
  useEffect2(() => {
    end.current?.scrollIntoView();
  }, [msgs.length]);
  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    supabase.from("messages").insert({ submission_id: submissionId, investor_id: investorId, sender_id: me.id, body });
    load();
  };
  return /* @__PURE__ */ jsxs2("div", { children: [
    /* @__PURE__ */ jsxs2("div", { className: "p-msgs", children: [
      msgs.map((m) => /* @__PURE__ */ jsx2("div", { className: "p-msg" + (m.sender_id === me.id ? " me" : ""), children: m.body }, m.id)),
      /* @__PURE__ */ jsx2("div", { ref: end })
    ] }),
    /* @__PURE__ */ jsxs2("form", { onSubmit: send, style: { display: "flex", gap: 6 }, children: [
      /* @__PURE__ */ jsx2("input", { className: "p-in", style: { margin: 0 }, value: text, onChange: (e) => setText(e.target.value), placeholder: "Write a message\u2026" }),
      /* @__PURE__ */ jsx2("button", { className: "p-btn", children: "Send" })
    ] })
  ] });
}
var ANGLES = ["front", "left", "back", "right"];
function CaptureFlow({ me, onComplete, onCancel }) {
  const [step, setStep] = useState2("capture");
  const [photos, setPhotos] = useState2({});
  const [currentAngle, setCurrentAngle] = useState2(0);
  const [stream, setStream] = useState2(null);
  const [cameraError, setCameraError] = useState2(null);
  const [generating, setGenerating] = useState2(false);
  const [modelUrl, setModelUrl] = useState2(null);
  const [taskId, setTaskId] = useState2(null);
  const [genError, setGenError] = useState2(null);
  const [form, setForm] = useState2({ name: "", description: "", materials: "", length: "", width: "", height: "" });
  const [saving, setSaving] = useState2(false);
  const [saveError, setSaveError] = useState2(null);
  const videoRef = useCallback((node) => {
    if (node && stream instanceof MediaStream) node.srcObject = stream;
    else if (node) node.srcObject = null;
  }, [stream]);
  const streamRef = useRef2(null);
  useEffect2(() => {
    if (step !== "capture") return;
    let cancelled = false;
    (async () => {
      try {
        const ms = navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } }
        });
        if (cancelled) {
          ms.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = ms;
        setStream(ms);
      } catch (e) {
        if (!cancelled) setCameraError("Could not access camera: " + e.message);
      }
    })();
    return () => {
      cancelled = true;
      if (streamRef.current) {
        if (typeof streamRef.current.getTracks === "function") streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setStream(null);
    };
  }, [step]);
  const takePhoto = async () => {
    if (!stream) return;
    const video = document.querySelector(".capture-video");
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    const blob = new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    const angle = ANGLES[currentAngle];
    setPhotos((p) => ({ ...p, [angle]: blob }));
    if (currentAngle < ANGLES.length - 1) setCurrentAngle(currentAngle + 1);
  };
  const uploadPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotos({ [ANGLES[0]]: file });
  };
  const allPhotosTaken = ANGLES.every((a) => photos[a]) || !!photos[ANGLES[0]];
  const toDataUrl = (blob) => new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
  const [glbBlob, setGlbBlob] = useState2(null);
  const cancelRef = useRef2(false);
  useEffect2(() => () => {
    cancelRef.current = true;
  }, []);
  const generate3D = async () => {
    setGenError(null);
    setModelUrl(DEMO_MODEL_URL2);
    setStep("review");
  };
  const approveModel = () => setStep("details");
  const rejectModel = () => {
    setModelUrl(null);
    setGlbBlob(null);
    setTaskId(null);
    setStep("capture");
    setPhotos({});
    setCurrentAngle(0);
  };
  const saveAndPost = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const num = (v) => v === "" || v == null || isNaN(Number(v)) ? null : Number(v);
      const { data: row, error } = supabase.from("submissions").insert({
        product_name: form.name.trim() || "Untitled",
        description: form.description.trim() || null,
        materials: form.materials.trim() || null,
        length_cm: num(form.length),
        width_cm: num(form.width),
        depth_cm: num(form.height),
        is_draft: false,
        status: "Completed"
      }).select("id").single();
      if (error) throw new Error(error.message);
      const sid = row.id;
      for (const [angle, blob] of Object.entries(photos)) {
        const path = `${me.id}/${sid}/${angle}.jpg`;
        const { error: upErr } = supabase.storage.from("submission-photos").upload(path, blob, { contentType: "image/jpeg", upsert: true });
        if (upErr) throw new Error(upErr.message);
        const { error: pErr } = supabase.from("submission_photos").insert({ submission_id: sid, angle, storage_path: path });
        if (pErr) throw new Error(pErr.message);
      }
      const { error: uErr } = supabase.from("submissions").update({ model_storage_path: DEMO_MODEL_URL2, model_status: "demo" }).eq("id", sid);
      if (uErr) throw new Error(uErr.message);
      onComplete();
    } catch (e) {
      setSaveError(e.message);
    } finally {
      setSaving(false);
    }
  };
  if (step === "capture") {
    return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: /* @__PURE__ */ jsxs2("div", { className: "p-card", children: [
      /* @__PURE__ */ jsx2("h2", { children: "Capture your design" }),
      /* @__PURE__ */ jsx2("p", { className: "p-muted", children: "Take photos from all 4 angles" }),
      cameraError ? /* @__PURE__ */ jsx2("div", { className: "p-err", children: cameraError }) : /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsxs2("div", { className: "capture-container", children: [
          /* @__PURE__ */ jsx2("video", { ref: videoRef, className: "capture-video", autoPlay: true, playsInline: true, muted: true }),
          /* @__PURE__ */ jsx2("div", { className: "angle-label", children: ANGLES[currentAngle].toUpperCase() })
        ] }),
        /* @__PURE__ */ jsx2("div", { className: "angle-indicators", children: ANGLES.map((a, i) => /* @__PURE__ */ jsx2(
          "button",
          {
            className: "angle-btn" + (photos[a] ? " done" : "") + (i === currentAngle ? " active" : ""),
            onClick: () => setCurrentAngle(i),
            children: a
          },
          a
        )) }),
        /* @__PURE__ */ jsxs2("div", { className: "capture-actions", children: [
          /* @__PURE__ */ jsxs2("button", { className: "p-btn", onClick: takePhoto, disabled: !stream, children: [
            "\u{1F4F7} Capture ",
            ANGLES[currentAngle]
          ] }),
          /* @__PURE__ */ jsxs2("label", { className: "p-btn", style: { cursor: "pointer" }, children: [
            "\u2B06 Upload design photo",
            /* @__PURE__ */ jsx2("input", { type: "file", accept: "image/*", hidden: true, onChange: uploadPhoto })
          ] }),
          allPhotosTaken && /* @__PURE__ */ jsx2("button", { className: "p-btn primary", onClick: generate3D, children: "Generate 3D Model \u2192" })
        ] }),
        /* @__PURE__ */ jsx2(Photos, { localPhotos: photos })
      ] }),
      /* @__PURE__ */ jsx2("button", { className: "p-btn alt", onClick: onCancel, style: { marginTop: 16 }, children: "Cancel" })
    ] }) });
  }
  if (step === "generating") {
    return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: /* @__PURE__ */ jsxs2("div", { className: "p-card", style: { textAlign: "center" }, children: [
      /* @__PURE__ */ jsx2("h2", { children: "\u{1F3A8} Creating your 3D model" }),
      /* @__PURE__ */ jsx2("p", { className: "p-muted", children: "This usually takes 1-3 minutes\u2026" }),
      /* @__PURE__ */ jsx2("div", { className: "spinner" }),
      genError && /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("div", { className: "p-err", children: genError }),
        /* @__PURE__ */ jsx2("button", { className: "p-btn", onClick: () => {
          setGenError(null);
          setStep("capture");
        }, children: "Try again" })
      ] })
    ] }) });
  }
  if (step === "review") {
    return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: /* @__PURE__ */ jsxs2("div", { className: "p-card", children: [
      /* @__PURE__ */ jsx2("h2", { children: "Review your 3D model" }),
      /* @__PURE__ */ jsx2("p", { className: "p-muted", children: "Does this look good?" }),
      /* @__PURE__ */ jsx2(Viewer, { modelUrl }),
      /* @__PURE__ */ jsx2(Photos, { localPhotos: photos }),
      /* @__PURE__ */ jsxs2("div", { style: { display: "flex", gap: 8, marginTop: 16 }, children: [
        /* @__PURE__ */ jsx2("button", { className: "p-btn primary", onClick: approveModel, children: "\u2713 Looks good!" }),
        /* @__PURE__ */ jsx2("button", { className: "p-btn alt", onClick: rejectModel, children: "\u2717 Try again" })
      ] })
    ] }) });
  }
  if (step === "details") {
    return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: /* @__PURE__ */ jsxs2("div", { className: "p-card", children: [
      /* @__PURE__ */ jsx2("h2", { children: "Add details & publish" }),
      /* @__PURE__ */ jsx2("p", { className: "p-muted", children: "Give investors more info about your design" }),
      /* @__PURE__ */ jsx2(
        "input",
        {
          className: "p-in",
          placeholder: "Product name",
          value: form.name,
          onChange: (e) => setForm({ ...form, name: e.target.value })
        }
      ),
      /* @__PURE__ */ jsx2(
        "textarea",
        {
          className: "p-in",
          placeholder: "Description (what is it, what's special about it?)",
          value: form.description,
          onChange: (e) => setForm({ ...form, description: e.target.value }),
          rows: 3,
          style: { resize: "vertical" }
        }
      ),
      /* @__PURE__ */ jsx2(
        "input",
        {
          className: "p-in",
          placeholder: "Materials used",
          value: form.materials,
          onChange: (e) => setForm({ ...form, materials: e.target.value })
        }
      ),
      /* @__PURE__ */ jsx2("p", { className: "p-muted", style: { marginTop: 12 }, children: "Dimensions (cm)" }),
      /* @__PURE__ */ jsxs2("div", { style: { display: "flex", gap: 8 }, children: [
        /* @__PURE__ */ jsx2("input", { className: "p-in", placeholder: "L", type: "number", value: form.length, onChange: (e) => setForm({ ...form, length: e.target.value }) }),
        /* @__PURE__ */ jsx2("input", { className: "p-in", placeholder: "W", type: "number", value: form.width, onChange: (e) => setForm({ ...form, width: e.target.value }) }),
        /* @__PURE__ */ jsx2("input", { className: "p-in", placeholder: "H", type: "number", value: form.height, onChange: (e) => setForm({ ...form, height: e.target.value }) })
      ] }),
      saveError && /* @__PURE__ */ jsx2("div", { className: "p-err", children: saveError }),
      /* @__PURE__ */ jsx2("button", { className: "p-btn primary", onClick: saveAndPost, disabled: saving, style: { marginTop: 16 }, children: saving ? "Publishing\u2026" : "\u{1F680} Publish to investors" }),
      /* @__PURE__ */ jsx2("button", { className: "p-btn alt", onClick: () => setStep("review"), disabled: saving, children: "\u2190 Back to preview" })
    ] }) });
  }
  return null;
}
function DesignDetail({ id, me, role, onBack }) {
  const [s, setS] = useState2(null);
  const [threads, setThreads] = useState2([]);
  const [active, setActive] = useState2(null);
  const [err, setErr] = useState2("");
  const load = async () => {
    const { data } = supabase.from("submissions").select("*").eq("id", id).single();
    setS(data);
    return data;
  };
  const poll = async () => {
    const d = load();
    if (d?.status === "Processing" && d.neural4d_task_id) {
      const { data: { session } } = supabase.auth.getSession();
      fetch(`/.netlify/functions/neural4d?action=status&id=${id}`, { headers: { Authorization: `Bearer ${session.access_token}` } }).then(() => load()).catch(() => {
      });
    }
  };
  useEffect2(() => {
    poll();
    const t = setInterval(poll, 8e3);
    return () => clearInterval(t);
  }, [id]);
  useEffect2(() => {
    if (!s) return;
    if (role === "investor") {
      setActive(me.id);
      return;
    }
    supabase.from("messages").select("investor_id").eq("submission_id", id).then(({ data }) => {
      const ids = [...new Set((data || []).map((m) => m.investor_id))];
      setThreads(ids);
      if (ids.length && !active) setActive(ids[0]);
    });
  }, [s?.id, role]);
  const start = async () => {
    setErr("");
    const { data: { session } } = supabase.auth.getSession();
    const r = fetch("/.netlify/functions/neural4d?action=start", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ submissionId: id })
    });
    if (!r.ok) setErr(r.text().slice(0, 300));
    load();
  };
  if (!s) return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: "Loading\u2026" });
  return /* @__PURE__ */ jsxs2("div", { className: "p-wrap", children: [
    /* @__PURE__ */ jsx2("button", { className: "p-btn alt", onClick: onBack, children: "\u2190 Back" }),
    /* @__PURE__ */ jsxs2("div", { className: "p-card", style: { marginTop: 12 }, children: [
      /* @__PURE__ */ jsxs2("h3", { children: [
        s.product_name || "Untitled design",
        " ",
        /* @__PURE__ */ jsx2("span", { className: "p-badge " + s.status, children: s.status })
      ] }),
      s.description && /* @__PURE__ */ jsx2("p", { children: s.description }),
      s.materials && /* @__PURE__ */ jsxs2("p", { className: "p-muted", children: [
        "Materials: ",
        s.materials
      ] }),
      [s.length_cm, s.width_cm, s.depth_cm].some(Boolean) && /* @__PURE__ */ jsxs2("p", { className: "p-muted", children: [
        s.length_cm ?? "?",
        " \xD7 ",
        s.width_cm ?? "?",
        " \xD7 ",
        s.depth_cm ?? "?",
        " cm"
      ] }),
      /* @__PURE__ */ jsx2(Viewer, { modelPath: s.model_storage_path }),
      role === "designer" && s.status === "Processing" && /* @__PURE__ */ jsx2("p", { className: "p-muted", children: "Generating your 3D model\u2026 this page updates automatically." }),
      s.error_message && /* @__PURE__ */ jsx2("div", { className: "p-err", children: s.error_message }),
      err && /* @__PURE__ */ jsx2("div", { className: "p-err", children: err }),
      role === "designer" && (s.status === "Failed" || s.status === "Submitted") && /* @__PURE__ */ jsxs2("button", { className: "p-btn", onClick: start, children: [
        "Generate 3D model",
        s.status === "Failed" ? " (retry)" : ""
      ] }),
      /* @__PURE__ */ jsx2(Photos, { submissionId: id })
    ] }),
    s.status === "Completed" && /* @__PURE__ */ jsxs2("div", { className: "p-card", children: [
      /* @__PURE__ */ jsx2("h3", { children: role === "investor" ? "Message the designer" : "Messages from investors" }),
      role === "designer" && threads.length > 1 && /* @__PURE__ */ jsx2("select", { className: "p-in", value: active || "", onChange: (e) => setActive(e.target.value), children: threads.map((t, i) => /* @__PURE__ */ jsxs2("option", { value: t, children: [
        "Investor ",
        i + 1
      ] }, t)) }),
      active ? /* @__PURE__ */ jsx2(Chat, { submissionId: s.id, me, investorId: active }) : /* @__PURE__ */ jsx2("p", { className: "p-muted", children: "No messages yet." })
    ] })
  ] });
}
function DesignsList({ role, onOpen }) {
  const [rows, setRows] = useState2(null);
  useEffect2(() => {
    const query = role === "investor" ? supabase.from("submissions").select("*").eq("status", "Completed").eq("is_draft", false) : supabase.from("submissions").select("*").eq("is_draft", false);
    query.order("created_at", { ascending: false }).then(({ data, error }) => {
      if (error) console.error(error);
      setRows(data || []);
    });
  }, [role]);
  if (!rows) return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: "Loading\u2026" });
  return /* @__PURE__ */ jsxs2("div", { className: "p-wrap", children: [
    /* @__PURE__ */ jsx2("h2", { children: role === "investor" ? "Browse designs" : "My designs" }),
    !rows.length && /* @__PURE__ */ jsx2("p", { className: "p-muted", children: role === "investor" ? "No designs yet." : "No designs yet. Create your first one!" }),
    /* @__PURE__ */ jsx2("div", { className: "p-grid", children: rows.map((r) => /* @__PURE__ */ jsxs2("button", { className: "p-card p-item", onClick: () => onOpen(r.id), children: [
      /* @__PURE__ */ jsx2("h3", { children: r.product_name || "Untitled" }),
      /* @__PURE__ */ jsx2("span", { className: "p-badge " + r.status, children: r.status }),
      /* @__PURE__ */ jsx2("div", { className: "p-muted", children: new Date(r.created_at).toLocaleDateString() })
    ] }, r.id)) })
  ] });
}
function Home({ role, me, onNewDesign, onViewDesign }) {
  const [featured, setFeatured] = useState2([]);
  useEffect2(() => {
    supabase.from("submissions").select("*").eq("status", "Completed").eq("is_draft", false).order("created_at", { ascending: false }).limit(6).then(({ data }) => setFeatured(data || []));
  }, []);
  return /* @__PURE__ */ jsxs2("div", { className: "p-wrap", children: [
    /* @__PURE__ */ jsxs2("div", { className: "p-card hero", children: [
      /* @__PURE__ */ jsx2("h1", { children: "Welcome to Artisan AI" }),
      role === "designer" ? /* @__PURE__ */ jsxs2(Fragment, { children: [
        /* @__PURE__ */ jsx2("p", { children: "Turn your handmade products into 3D models and connect with investors." }),
        /* @__PURE__ */ jsx2("button", { className: "p-btn primary", onClick: onNewDesign, children: "+ Create new design" })
      ] }) : /* @__PURE__ */ jsx2("p", { children: "Discover unique handmade products from talented artisans around the world." })
    ] }),
    featured.length > 0 && /* @__PURE__ */ jsxs2(Fragment, { children: [
      /* @__PURE__ */ jsx2("h2", { children: "Latest designs" }),
      /* @__PURE__ */ jsx2("div", { className: "p-grid", children: featured.map((r) => /* @__PURE__ */ jsxs2("button", { className: "p-card p-item", onClick: () => onViewDesign(r.id), children: [
        /* @__PURE__ */ jsx2("h3", { children: r.product_name || "Untitled" }),
        /* @__PURE__ */ jsx2("div", { className: "p-muted", children: new Date(r.created_at).toLocaleDateString() })
      ] }, r.id)) })
    ] })
  ] });
}
function MessagesPage({ me, onViewDesign }) {
  const [threads, setThreads] = useState2([]);
  useEffect2(() => {
    supabase.from("messages").select("submission_id, submissions(id, product_name)").eq("investor_id", me.id).then(({ data }) => {
      const unique = [...new Map((data || []).map((m) => [m.submission_id, m.submissions])).values()];
      setThreads(unique.filter(Boolean));
    });
  }, [me.id]);
  return /* @__PURE__ */ jsxs2("div", { className: "p-wrap", children: [
    /* @__PURE__ */ jsx2("h2", { children: "Your conversations" }),
    !threads.length ? /* @__PURE__ */ jsx2("p", { className: "p-muted", children: "No messages yet. Browse designs and message designers you're interested in." }) : /* @__PURE__ */ jsx2("div", { className: "p-grid", children: threads.map((t) => /* @__PURE__ */ jsxs2("button", { className: "p-card p-item", onClick: () => onViewDesign(t.id), children: [
      /* @__PURE__ */ jsx2("h3", { children: t.product_name || "Untitled" }),
      /* @__PURE__ */ jsx2("div", { className: "p-muted", children: "View conversation \u2192" })
    ] }, t.id)) })
  ] });
}
function AccountPage({ me, profile, onSignOut }) {
  return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: /* @__PURE__ */ jsxs2("div", { className: "p-card", children: [
    /* @__PURE__ */ jsx2("h2", { children: "Account" }),
    /* @__PURE__ */ jsxs2("p", { children: [
      /* @__PURE__ */ jsx2("strong", { children: "Email:" }),
      " ",
      me.email
    ] }),
    /* @__PURE__ */ jsxs2("p", { children: [
      /* @__PURE__ */ jsx2("strong", { children: "Name:" }),
      " ",
      profile?.display_name || "Not set"
    ] }),
    /* @__PURE__ */ jsxs2("p", { children: [
      /* @__PURE__ */ jsx2("strong", { children: "Role:" }),
      " ",
      profile?.role === "investor" ? "\u{1F4BC} Investor" : "\u{1F6E0} Designer"
    ] }),
    /* @__PURE__ */ jsx2("button", { className: "p-btn alt", onClick: onSignOut, style: { marginTop: 16 }, children: "Sign out" })
  ] }) });
}
function Portal() {
  const [chosenRole, setChosenRole] = useState2(null);
  const [session, setSession] = useState2(void 0);
  const [profile, setProfile] = useState2(null);
  const [page, setPage] = useState2("home");
  const [openId, setOpenId] = useState2(null);
  useEffect2(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: data2 }) => setSession(data2.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect2(() => {
    if (!session) {
      setProfile(null);
      return;
    }
    supabase.from("profiles").select("*").eq("id", session.user.id).maybeSingle().then(({ data }) => setProfile(data || { role: "designer" }));
  }, [session?.user?.id]);
  if (!isSupabaseConfigured) {
    return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: /* @__PURE__ */ jsx2("div", { className: "p-card p-err", children: "Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY." }) });
  }
  const DEMO = true;
  if (!DEMO) {
    if (session === void 0) return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: "Loading\u2026" });
    if (!session) return /* @__PURE__ */ jsx2("div", { className: "portal", children: /* @__PURE__ */ jsx2(Auth, {}) });
    if (!profile) return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: "Loading\u2026" });
  }
  const me = DEMO ? { id: "demo-user", email: "demo@aiartisan.local" } : session.user;
  if (DEMO && !chosenRole) {
    return /* @__PURE__ */ jsxs2("div", { className: "p-wrap", style: { textAlign: "center", padding: "4rem 1rem" }, children: [
      /* @__PURE__ */ jsx2("h1", { children: "What are you?" }),
      /* @__PURE__ */ jsxs2("div", { style: { display: "flex", gap: "1rem", justifyContent: "center", marginTop: "2rem" }, children: [
        /* @__PURE__ */ jsx2("button", { className: "p-btn", onClick: () => setChosenRole("designer"), children: "\u{1F6E0} Designer" }),
        /* @__PURE__ */ jsx2("button", { className: "p-btn", onClick: () => setChosenRole("investor"), children: "\u{1F4BC} Investor" })
      ] })
    ] });
  }
  const role = DEMO ? chosenRole : profile.role || "designer";
  const goto = (p, id = null) => {
    setPage(p);
    setOpenId(id);
  };
  const signOut = () => {
    supabase.auth.signOut();
    setPage("home");
    setChosenRole(null);
  };
  return /* @__PURE__ */ jsxs2("div", { className: "portal", children: [
    /* @__PURE__ */ jsxs2("nav", { className: "p-nav", children: [
      /* @__PURE__ */ jsx2("img", { className: "p-logo", src: "./public/trion-logo.png", alt: "TRION" }),
      /* @__PURE__ */ jsxs2("div", { className: "p-tabs", children: [
        /* @__PURE__ */ jsx2("button", { className: "p-tab" + (page === "home" ? " on" : ""), onClick: () => goto("home"), children: "Home" }),
        /* @__PURE__ */ jsx2("button", { className: "p-tab" + (page === "designs" ? " on" : ""), onClick: () => goto("designs"), children: role === "investor" ? "Browse" : "My designs" }),
        role === "investor" && /* @__PURE__ */ jsx2("button", { className: "p-tab" + (page === "messages" ? " on" : ""), onClick: () => goto("messages"), children: "Messages" }),
        role === "designer" && /* @__PURE__ */ jsx2("button", { className: "p-tab" + (page === "new" ? " on" : ""), onClick: () => goto("new"), children: "+ New" }),
        /* @__PURE__ */ jsx2("button", { className: "p-tab" + (page === "account" ? " on" : ""), onClick: () => goto("account"), children: "Account" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs2("main", { className: "p-main", children: [
      page === "home" && /* @__PURE__ */ jsx2(
        Home,
        {
          role,
          me,
          onNewDesign: () => goto("new"),
          onViewDesign: (id) => goto("detail", id)
        }
      ),
      page === "designs" && /* @__PURE__ */ jsx2(DesignsList, { role, onOpen: (id) => goto("detail", id) }),
      page === "new" && role === "designer" && /* @__PURE__ */ jsx2(
        CaptureFlow,
        {
          me,
          onComplete: () => goto("designs"),
          onCancel: () => goto("home")
        }
      ),
      page === "messages" && role === "investor" && /* @__PURE__ */ jsx2(MessagesPage, { me, onViewDesign: (id) => goto("detail", id) }),
      page === "account" && /* @__PURE__ */ jsx2(AccountPage, { me, profile, onSignOut: signOut }),
      page === "detail" && openId && /* @__PURE__ */ jsx2(
        DesignDetail,
        {
          id: openId,
          me,
          role,
          onBack: () => goto("designs")
        }
      )
    ] })
  ] });
}

// src/db.js
var DB_NAME = "artisan-db";
var DB_VERSION = 1;
var db = null;
async function initDB() {
  if (db) return db;
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };
    request.onupgradeneeded = (e) => {
      const database = e.target.result;
      if (!database.objectStoreNames.contains("photos")) {
        database.createObjectStore("photos", { keyPath: "id", autoIncrement: true });
      }
      if (!database.objectStoreNames.contains("queue")) {
        const queue = database.createObjectStore("queue", { keyPath: "id", autoIncrement: true });
        queue.createIndex("status", "status");
        queue.createIndex("createdAt", "createdAt");
      }
      if (!database.objectStoreNames.contains("submissions")) {
        const subs = database.createObjectStore("submissions", { keyPath: "id" });
        subs.createIndex("createdAt", "createdAt");
      }
    };
  });
}

// src/main.jsx
var render = () => createRoot(document.getElementById("root")).render(createElement(Portal));
initDB().then(render).catch((err) => {
  console.error("DB init failed:", err);
  render();
});
//# sourceMappingURL=main.js.map
