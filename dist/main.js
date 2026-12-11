// src/main.jsx
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";
import { createElement } from "https://esm.sh/react@18.3.1";

// src/Portal.jsx
import { useState as useState2, useEffect as useEffect2, useRef } from "https://esm.sh/react@18.3.1";

// src/supabase.js
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
var url = "https://anhizelhiwsmfmqvahoi.supabase.co";
var key = "Ysb_publishable_hVtTj3VM0nqQiNG6iQQP8Q_oL7zyRWn";
var isSupabaseConfigured = Boolean(url && key);
var supabase = isSupabaseConfigured ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } }) : null;

// src/App.jsx
import { useState, useEffect, useCallback } from "https://esm.sh/react@18.3.1";

// src/i18n.js
var translations = {
  en: {
    appName: "AI Artisan",
    welcome: "Show us what you make",
    welcomeSub: "Capture photos of your furniture creations",
    start: "START",
    captureTitle: "Capture Photos",
    captureInstructions: "Take 4 photos of your product",
    angleFront: "Front",
    angleLeft: "Left",
    angleBack: "Back",
    angleRight: "Right",
    takePhoto: "Take Photo",
    retake: "Retake",
    next: "Next",
    previous: "Back",
    details: "Details",
    voiceRecord: "Voice description (optional)",
    startRecording: "Start recording",
    stopRecording: "Stop",
    dimensions: "Dimensions (optional)",
    length: "Length",
    width: "Width",
    height: "Height",
    cm: "cm",
    submit: "SUBMIT",
    submitting: "Submitting...",
    success: "Success!",
    successMessage: "Your product has been submitted",
    submitAnother: "Submit another",
    offline: "No internet",
    offlineMessage: "Will retry when connection returns",
    uploadProgress: "Uploading",
    error: "Error occurred",
    retry: "Try again",
    cameraError: "Cannot access camera",
    permissionDenied: "Camera permission denied",
    positionGuide: "Position product in center",
    photoSaved: "Photo saved",
    language: "Language"
  },
  fr: {
    appName: "AI Artisan",
    welcome: "Montrez-nous ce que vous fabriquez",
    welcomeSub: "Prenez des photos de vos cr\xE9ations de meubles",
    start: "COMMENCER",
    captureTitle: "Capturer des Photos",
    captureInstructions: "Prenez 4 photos de votre produit",
    angleFront: "Devant",
    angleLeft: "Gauche",
    angleBack: "Derri\xE8re",
    angleRight: "Droite",
    takePhoto: "Prendre une Photo",
    retake: "Reprendre",
    next: "Suivant",
    previous: "Retour",
    details: "D\xE9tails",
    voiceRecord: "Description vocale (optionnel)",
    startRecording: "Commencer l'enregistrement",
    stopRecording: "Arr\xEAter",
    dimensions: "Dimensions (optionnel)",
    length: "Longueur",
    width: "Largeur",
    height: "Hauteur",
    cm: "cm",
    submit: "SOUMETTRE",
    submitting: "Envoi en cours...",
    success: "Succ\xE8s !",
    successMessage: "Votre produit a \xE9t\xE9 soumis",
    submitAnother: "Soumettre un autre",
    offline: "Pas d'internet",
    offlineMessage: "Nouvel essai \xE0 la reconnexion",
    uploadProgress: "Envoi",
    error: "Une erreur est survenue",
    retry: "R\xE9essayer",
    cameraError: "Impossible d'acc\xE9der \xE0 la cam\xE9ra",
    permissionDenied: "Permission cam\xE9ra refus\xE9e",
    positionGuide: "Positionnez le produit au centre",
    photoSaved: "Photo enregistr\xE9e",
    language: "Langue"
  }
};
var languages = [
  { code: "en", name: "English" },
  { code: "fr", name: "Fran\xE7ais" }
];
function getTranslation(lang, key2) {
  return translations[lang]?.[key2] || translations.en[key2] || key2;
}

// src/imageUtils.js
async function compressImage(blob, targetSizeKB = 300, maxWidth = 1200) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url2 = URL.createObjectURL(blob);
    img.onload = async () => {
      URL.revokeObjectURL(url2);
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = Math.round(height * maxWidth / width);
        width = maxWidth;
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);
      const targetBytes = targetSizeKB * 1024;
      const minBytes = 200 * 1024;
      const maxBytes = 350 * 1024;
      let quality = 0.85;
      let result = null;
      for (let attempt = 0; attempt < 8; attempt++) {
        result = await new Promise((res) => {
          canvas.toBlob(res, "image/jpeg", quality);
        });
        if (!result) {
          reject(new Error("Compression failed"));
          return;
        }
        const size = result.size;
        if (size >= minBytes && size <= maxBytes) {
          break;
        }
        if (size > maxBytes) {
          quality -= 0.1;
          if (quality < 0.3) quality = 0.3;
        } else if (size < minBytes && quality < 0.95) {
          quality += 0.05;
        } else {
          break;
        }
      }
      resolve(result);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url2);
      reject(new Error("Failed to load image"));
    };
    img.src = url2;
  });
}
function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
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
async function savePhoto(angleKey, blob) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("photos", "readwrite");
    const store = tx.objectStore("photos");
    const request = store.put({ id: angleKey, blob, savedAt: Date.now() });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function clearPhotos() {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("photos", "readwrite");
    const store = tx.objectStore("photos");
    const request = store.clear();
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
async function addToQueue(submission) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("queue", "readwrite");
    const store = tx.objectStore("queue");
    const item = {
      ...submission,
      status: "pending",
      createdAt: Date.now(),
      retryCount: 0
    };
    const request = store.add(item);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function getPendingSubmissions() {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("queue", "readonly");
    const store = tx.objectStore("queue");
    const index = store.index("status");
    const request = index.getAll("pending");
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}
async function removeFromQueue(id) {
  const database = await initDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction("queue", "readwrite");
    const store = tx.objectStore("queue");
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
function generateSubmissionId() {
  return `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// src/api.js
async function checkConnection() {
  try {
    return navigator.onLine !== false && !!supabase;
  } catch {
    return false;
  }
}
var num = (v) => v === "" || v == null || isNaN(Number(v)) ? null : Number(v);
async function uploadSubmission(submission, onProgress) {
  const { photos = {}, voice, dimensions } = submission;
  const { data: u, error: ue } = await supabase.auth.getUser();
  if (ue || !u?.user) throw new Error("Please sign in again.");
  const uid = u.user.id;
  const d = dimensions || {};
  const total = Object.keys(photos).length + (voice ? 1 : 0) + 1;
  let done = 0;
  const tick = () => onProgress?.(Math.round(++done / total * 100));
  const { data: row, error } = await supabase.from("submissions").insert({
    length_cm: num(d.length ?? d.length_cm ?? d.l),
    width_cm: num(d.width ?? d.width_cm ?? d.w),
    depth_cm: num(d.depth ?? d.height ?? d.depth_cm ?? d.h),
    has_voice: !!voice
  }).select("id").single();
  if (error) throw new Error(error.message);
  const sid = row.id;
  tick();
  for (const [angle, blob] of Object.entries(photos)) {
    const path = `${uid}/${sid}/${angle}.jpg`;
    const up = await supabase.storage.from("submission-photos").upload(path, blob, { contentType: "image/jpeg", upsert: true });
    if (up.error) throw new Error(up.error.message);
    const ins = await supabase.from("submission_photos").insert({ submission_id: sid, angle, storage_path: path });
    if (ins.error) throw new Error(ins.error.message);
    tick();
  }
  if (voice) {
    const up = await supabase.storage.from("submission-photos").upload(`${uid}/${sid}/voice.webm`, voice, { contentType: "audio/webm", upsert: true });
    if (up.error) throw new Error(up.error.message);
    tick();
  }
  onProgress?.(100);
  try {
    const { data: ss } = await supabase.auth.getSession();
    fetch("/.netlify/functions/neural4d?action=start", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + ss.session.access_token },
      body: JSON.stringify({ submissionId: sid })
    }).catch(() => {
    });
  } catch {
  }
  return { id: sid };
}

// src/App.jsx
import { Fragment, jsx, jsxs } from "https://esm.sh/react@18.3.1/jsx-runtime";
var ANGLES = ["front", "left", "back", "right"];
var ANGLE_ICONS = {
  front: "\u2B1B",
  left: "\u25C0",
  back: "\u2B1C",
  right: "\u25B6"
};
function useT(lang) {
  return useCallback((key2) => getTranslation(lang, key2), [lang]);
}
function WelcomeScreen({ t, onStart, lang, setLang }) {
  return /* @__PURE__ */ jsxs("div", { className: "screen welcome-screen", children: [
    /* @__PURE__ */ jsxs("div", { className: "welcome-content", children: [
      /* @__PURE__ */ jsx("div", { className: "logo-wrap", children: /* @__PURE__ */ jsx("img", { src: "./icons/icon.svg", alt: "", className: "logo-icon" }) }),
      /* @__PURE__ */ jsx("h1", { className: "welcome-title", children: t("welcome") }),
      /* @__PURE__ */ jsx("p", { className: "welcome-sub", children: t("welcomeSub") }),
      /* @__PURE__ */ jsx("button", { className: "btn btn-primary btn-large", onClick: onStart, children: t("start") })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "lang-selector", children: [
      /* @__PURE__ */ jsxs("label", { children: [
        t("language"),
        ":"
      ] }),
      /* @__PURE__ */ jsx("select", { value: lang, onChange: (e) => setLang(e.target.value), children: languages.map((l) => /* @__PURE__ */ jsx("option", { value: l.code, children: l.name }, l.code)) })
    ] })
  ] });
}
function CaptureScreen({ t, photos, setPhotos, currentAngle, setCurrentAngle, onNext, onBack }) {
  const [stream, setStream] = useState(null);
  const [cameraError, setCameraError] = useState(null);
  const [preview, setPreview] = useState(null);
  const videoRef = useCallback((node) => {
    if (node && stream instanceof MediaStream) {
      node.srcObject = stream;
    }
  }, [stream]);
  const angle = ANGLES[currentAngle];
  const hasPhoto = !!photos[angle];
  useEffect(() => {
    let activeStream = null;
    async function startCamera() {
      try {
        activeStream = navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "environment",
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });
        setStream(activeStream);
        setCameraError(null);
      } catch (err) {
        console.error("Camera error:", err);
        setCameraError(err.name === "NotAllowedError" ? t("permissionDenied") : t("cameraError"));
      }
    }
    startCamera();
    return () => {
      if (activeStream && typeof activeStream.getTracks === "function") {
        activeStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);
  useEffect(() => {
    if (photos[angle]) {
      blobToDataURL(photos[angle]).then(setPreview);
    } else {
      setPreview(null);
    }
  }, [angle, photos]);
  const capturePhoto = async () => {
    if (!stream) return;
    const video = document.querySelector(".capture-video");
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        const compressed = compressImage(blob);
        savePhoto(angle, compressed);
        setPhotos((prev) => ({ ...prev, [angle]: compressed }));
        const dataUrl = blobToDataURL(compressed);
        setPreview(dataUrl);
      } catch (err) {
        console.error("Capture error:", err);
      }
    }, "image/jpeg", 0.95);
  };
  const retakePhoto = () => {
    setPhotos((prev) => {
      const updated = { ...prev };
      delete updated[angle];
      return updated;
    });
    setPreview(null);
  };
  const goToAngle = (index) => {
    if (index >= 0 && index < ANGLES.length) {
      setCurrentAngle(index);
    }
  };
  const allPhotosCaptur = ANGLES.every((a) => photos[a]);
  return /* @__PURE__ */ jsxs("div", { className: "screen capture-screen", children: [
    /* @__PURE__ */ jsxs("div", { className: "capture-header", children: [
      /* @__PURE__ */ jsx("button", { className: "btn-icon", onClick: onBack, children: "\u2190" }),
      /* @__PURE__ */ jsx("h2", { children: t("captureTitle") }),
      /* @__PURE__ */ jsxs("span", { className: "photo-count", children: [
        Object.keys(photos).length,
        "/4"
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "angle-tabs", children: ANGLES.map((a, i) => /* @__PURE__ */ jsxs(
      "button",
      {
        className: `angle-tab ${currentAngle === i ? "active" : ""} ${photos[a] ? "done" : ""}`,
        onClick: () => goToAngle(i),
        children: [
          /* @__PURE__ */ jsx("span", { className: "angle-icon", children: photos[a] ? "\u2713" : ANGLE_ICONS[a] }),
          /* @__PURE__ */ jsx("span", { className: "angle-name", children: t(`angle${a.charAt(0).toUpperCase() + a.slice(1)}`) })
        ]
      },
      a
    )) }),
    /* @__PURE__ */ jsx("div", { className: "capture-viewport", children: cameraError ? /* @__PURE__ */ jsx("div", { className: "camera-error", children: /* @__PURE__ */ jsx("p", { children: cameraError }) }) : preview ? /* @__PURE__ */ jsx("img", { src: preview, alt: angle, className: "photo-preview" }) : /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        "video",
        {
          ref: videoRef,
          className: "capture-video",
          autoPlay: true,
          playsInline: true,
          muted: true
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "capture-guide", children: [
        /* @__PURE__ */ jsx("div", { className: "guide-frame" }),
        /* @__PURE__ */ jsx("p", { className: "guide-text", children: t("positionGuide") })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "angle-instruction", children: /* @__PURE__ */ jsxs("div", { className: "angle-diagram", children: [
      ANGLES.map((a, i) => /* @__PURE__ */ jsx(
        "span",
        {
          className: `diagram-dot ${a === angle ? "current" : ""} ${photos[a] ? "captured" : ""}`,
          style: {
            transform: `rotate(${i * 90}deg) translateY(-30px)`
          }
        },
        a
      )),
      /* @__PURE__ */ jsx("span", { className: "diagram-center", children: "\u{1F4E6}" })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "capture-actions", children: hasPhoto ? /* @__PURE__ */ jsx("button", { className: "btn btn-secondary btn-large", onClick: retakePhoto, children: t("retake") }) : /* @__PURE__ */ jsx(
      "button",
      {
        className: "btn btn-capture btn-large",
        onClick: capturePhoto,
        disabled: !stream || cameraError,
        children: /* @__PURE__ */ jsx("span", { className: "capture-ring" })
      }
    ) }),
    /* @__PURE__ */ jsxs("div", { className: "capture-nav", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          className: "btn btn-secondary",
          onClick: () => goToAngle(currentAngle - 1),
          disabled: currentAngle === 0,
          children: t("previous")
        }
      ),
      currentAngle < 3 ? /* @__PURE__ */ jsx(
        "button",
        {
          className: "btn btn-primary",
          onClick: () => goToAngle(currentAngle + 1),
          disabled: !hasPhoto,
          children: t("next")
        }
      ) : /* @__PURE__ */ jsx(
        "button",
        {
          className: "btn btn-primary",
          onClick: onNext,
          disabled: !allPhotosCaptur,
          children: t("next")
        }
      )
    ] })
  ] });
}
function DetailsScreen({ t, voice, setVoice, dimensions, setDimensions, onSubmit, onBack, submitting }) {
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [voicePreview, setVoicePreview] = useState(null);
  const startRecording = async () => {
    try {
      const stream = navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });
      const chunks = [];
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        setVoice(blob);
        setVoicePreview(URL.createObjectURL(blob));
        stream.getTracks().forEach((track) => track.stop());
      };
      recorder.start();
      setMediaRecorder(recorder);
      setRecording(true);
    } catch (err) {
      console.error("Mic error:", err);
    }
  };
  const stopRecording = () => {
    if (mediaRecorder && recording) {
      mediaRecorder.stop();
      setRecording(false);
    }
  };
  const clearVoice = () => {
    setVoice(null);
    if (voicePreview) {
      URL.revokeObjectURL(voicePreview);
      setVoicePreview(null);
    }
  };
  const updateDimension = (key2, value) => {
    const num2 = value === "" ? "" : parseInt(value, 10) || 0;
    setDimensions((prev) => ({ ...prev, [key2]: num2 }));
  };
  return /* @__PURE__ */ jsxs("div", { className: "screen details-screen", children: [
    /* @__PURE__ */ jsxs("div", { className: "capture-header", children: [
      /* @__PURE__ */ jsx("button", { className: "btn-icon", onClick: onBack, disabled: submitting, children: "\u2190" }),
      /* @__PURE__ */ jsx("h2", { children: t("details") }),
      /* @__PURE__ */ jsx("span", {})
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "details-content", children: [
      /* @__PURE__ */ jsxs("section", { className: "detail-section", children: [
        /* @__PURE__ */ jsx("h3", { children: t("voiceRecord") }),
        voice && voicePreview ? /* @__PURE__ */ jsxs("div", { className: "voice-preview", children: [
          /* @__PURE__ */ jsx("audio", { src: voicePreview, controls: true }),
          /* @__PURE__ */ jsx("button", { className: "btn btn-secondary btn-small", onClick: clearVoice, children: "\u2715" })
        ] }) : /* @__PURE__ */ jsxs(
          "button",
          {
            className: `btn btn-voice ${recording ? "recording" : ""}`,
            onClick: recording ? stopRecording : startRecording,
            children: [
              /* @__PURE__ */ jsx("span", { className: "mic-icon", children: recording ? "\u23F9" : "\u{1F3A4}" }),
              recording ? t("stopRecording") : t("startRecording")
            ]
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("section", { className: "detail-section", children: [
        /* @__PURE__ */ jsx("h3", { children: t("dimensions") }),
        /* @__PURE__ */ jsx("div", { className: "dimension-diagram", children: /* @__PURE__ */ jsxs("div", { className: "dim-box", children: [
          /* @__PURE__ */ jsxs("span", { className: "dim-label dim-length", children: [
            "\u2194 ",
            t("length")
          ] }),
          /* @__PURE__ */ jsxs("span", { className: "dim-label dim-width", children: [
            "\u2195 ",
            t("width")
          ] }),
          /* @__PURE__ */ jsxs("span", { className: "dim-label dim-height", children: [
            "\u2921 ",
            t("height")
          ] })
        ] }) }),
        /* @__PURE__ */ jsxs("div", { className: "dimension-inputs", children: [
          /* @__PURE__ */ jsxs("div", { className: "dim-input-group", children: [
            /* @__PURE__ */ jsx("label", { children: t("length") }),
            /* @__PURE__ */ jsxs("div", { className: "dim-input-wrap", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "number",
                  inputMode: "numeric",
                  placeholder: "0",
                  value: dimensions.length || "",
                  onChange: (e) => updateDimension("length", e.target.value)
                }
              ),
              /* @__PURE__ */ jsx("span", { children: t("cm") })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "dim-input-group", children: [
            /* @__PURE__ */ jsx("label", { children: t("width") }),
            /* @__PURE__ */ jsxs("div", { className: "dim-input-wrap", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "number",
                  inputMode: "numeric",
                  placeholder: "0",
                  value: dimensions.width || "",
                  onChange: (e) => updateDimension("width", e.target.value)
                }
              ),
              /* @__PURE__ */ jsx("span", { children: t("cm") })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "dim-input-group", children: [
            /* @__PURE__ */ jsx("label", { children: t("height") }),
            /* @__PURE__ */ jsxs("div", { className: "dim-input-wrap", children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "number",
                  inputMode: "numeric",
                  placeholder: "0",
                  value: dimensions.height || "",
                  onChange: (e) => updateDimension("height", e.target.value)
                }
              ),
              /* @__PURE__ */ jsx("span", { children: t("cm") })
            ] })
          ] })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx("div", { className: "details-submit", children: /* @__PURE__ */ jsx(
      "button",
      {
        className: "btn btn-primary btn-large btn-submit",
        onClick: onSubmit,
        disabled: submitting,
        children: submitting ? t("submitting") : t("submit")
      }
    ) })
  ] });
}
function SuccessScreen({ t, onReset }) {
  return /* @__PURE__ */ jsx("div", { className: "screen success-screen", children: /* @__PURE__ */ jsxs("div", { className: "success-content", children: [
    /* @__PURE__ */ jsx("div", { className: "success-icon", children: "\u2713" }),
    /* @__PURE__ */ jsx("h1", { children: t("success") }),
    /* @__PURE__ */ jsx("p", { children: t("successMessage") }),
    /* @__PURE__ */ jsx("button", { className: "btn btn-primary btn-large", onClick: onReset, children: t("submitAnother") })
  ] }) });
}
function UploadOverlay({ t, progress, offline }) {
  return /* @__PURE__ */ jsx("div", { className: "upload-overlay", children: /* @__PURE__ */ jsx("div", { className: "upload-modal", children: offline ? /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("div", { className: "offline-icon", children: "\u{1F4F5}" }),
    /* @__PURE__ */ jsx("h3", { children: t("offline") }),
    /* @__PURE__ */ jsx("p", { children: t("offlineMessage") })
  ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("div", { className: "progress-ring", children: [
      /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 100 100", children: [
        /* @__PURE__ */ jsx("circle", { cx: "50", cy: "50", r: "45", className: "progress-bg" }),
        /* @__PURE__ */ jsx(
          "circle",
          {
            cx: "50",
            cy: "50",
            r: "45",
            className: "progress-fill",
            strokeDasharray: `${progress * 2.83} 283`
          }
        )
      ] }),
      /* @__PURE__ */ jsxs("span", { className: "progress-text", children: [
        progress,
        "%"
      ] })
    ] }),
    /* @__PURE__ */ jsx("h3", { children: t("uploadProgress") })
  ] }) }) });
}
function App() {
  const [lang, setLang] = useState(() => localStorage.getItem("artisan-lang") === "fr" ? "fr" : "en");
  const [screen, setScreen] = useState("welcome");
  const [photos, setPhotos] = useState({});
  const [currentAngle, setCurrentAngle] = useState(0);
  const [voice, setVoice] = useState(null);
  const [dimensions, setDimensions] = useState({ length: "", width: "", height: "" });
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [offline, setOffline] = useState(!navigator.onLine);
  const t = useT(lang);
  useEffect(() => {
    localStorage.setItem("artisan-lang", lang);
  }, [lang]);
  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);
  useEffect(() => {
    if (!offline) {
      retryPendingSubmissions();
    }
  }, [offline]);
  const retryPendingSubmissions = async () => {
    try {
      const pending = getPendingSubmissions() || [];
      for (const item of pending) {
        try {
          uploadSubmission(item, () => {
          });
          removeFromQueue(item.id);
        } catch (err) {
          console.error("Retry failed:", err);
        }
      }
    } catch (err) {
      console.error("Queue processing error:", err);
    }
  };
  const handleSubmit = async () => {
    setSubmitting(true);
    setUploadProgress(0);
    const submissionId = generateSubmissionId();
    const submission = {
      id: submissionId,
      photos,
      voice,
      dimensions: dimensions.length || dimensions.width || dimensions.height ? dimensions : null
    };
    try {
      const isOnline = checkConnection();
      if (!isOnline) {
        addToQueue(submission);
        setOffline(true);
        setTimeout(() => {
          setSubmitting(false);
          resetForm();
          setScreen("success");
        }, 1500);
        return;
      }
      uploadSubmission(submission, setUploadProgress);
      clearPhotos();
      setSubmitting(false);
      resetForm();
      setScreen("success");
    } catch (err) {
      console.error("Submit error:", err);
      alert("Saving to the database failed: " + (err?.message || err) + "\nYour design is kept and will retry.");
      addToQueue(submission);
      setOffline(true);
      setTimeout(() => {
        setSubmitting(false);
        setOffline(false);
        resetForm();
        setScreen("success");
      }, 2e3);
    }
  };
  const resetForm = () => {
    setPhotos({});
    setCurrentAngle(0);
    setVoice(null);
    setDimensions({ length: "", width: "", height: "" });
    setUploadProgress(0);
  };
  const handleReset = () => {
    resetForm();
    setScreen("welcome");
  };
  return /* @__PURE__ */ jsxs("div", { className: "app", "data-screen": screen, children: [
    screen === "welcome" && /* @__PURE__ */ jsx(
      WelcomeScreen,
      {
        t,
        onStart: () => setScreen("capture"),
        lang,
        setLang
      }
    ),
    screen === "capture" && /* @__PURE__ */ jsx(
      CaptureScreen,
      {
        t,
        photos,
        setPhotos,
        currentAngle,
        setCurrentAngle,
        onNext: () => setScreen("details"),
        onBack: () => setScreen("welcome")
      }
    ),
    screen === "details" && /* @__PURE__ */ jsx(
      DetailsScreen,
      {
        t,
        voice,
        setVoice,
        dimensions,
        setDimensions,
        onSubmit: handleSubmit,
        onBack: () => setScreen("capture"),
        submitting
      }
    ),
    screen === "success" && /* @__PURE__ */ jsx(SuccessScreen, { t, onReset: handleReset }),
    submitting && /* @__PURE__ */ jsx(UploadOverlay, { t, progress: uploadProgress, offline })
  ] });
}

// src/Portal.jsx
import { Fragment as Fragment2, jsx as jsx2, jsxs as jsxs2 } from "https://esm.sh/react@18.3.1/jsx-runtime";
var viewerLoaded = false;
function loadViewer() {
  if (viewerLoaded) return;
  viewerLoaded = true;
  const s = document.createElement("script");
  s.type = "module";
  s.src = "https://esm.sh/@google/model-viewer@3";
  document.head.appendChild(s);
}
async function signed(bucket, path) {
  const { data } = supabase.storage.from(bucket).createSignedUrl(path, 3600);
  return data?.signedUrl || null;
}
function Auth() {
  const [mode, setMode] = useState2("in");
  const [role, setRole] = useState2("designer");
  const [name, setName] = useState2("");
  const [email, setEmail] = useState2("");
  const [pw, setPw] = useState2("");
  const [err, setErr] = useState2("");
  const [info, setInfo] = useState2("");
  const [busy, setBusy] = useState2(false);
  const go = async (e) => {
    e.preventDefault();
    setErr("");
    setInfo("");
    setBusy(true);
    const em = email.trim().toLowerCase();
    let r;
    try {
      r = mode === "in" ? supabase.auth.signInWithPassword({ email: em, password: pw }) : supabase.auth.signUp({ email: em, password: pw, options: { data: { role, display_name: name } } });
      if (mode === "up" && !r.error && !r.data.session) {
        const s = supabase.auth.signInWithPassword({ email: em, password: pw });
        if (s.error) r = { error: { message: /confirm/i.test(s.error.message) ? "Email confirmation is still ON in Supabase (Auth > Providers > Email). Turn it off, then sign in." : s.error.message } };
        else r = s;
      }
    } catch (x) {
      r = { error: { message: "Network error: " + x.message } };
    }
    setBusy(false);
    if (r.error) setErr(/invalid login/i.test(r.error.message) ? "Wrong email or password. If you have no account yet, choose Create account." : /already registered/i.test(r.error.message) ? "This email already has an account. Please sign in." : r.error.message);
  };
  return /* @__PURE__ */ jsxs2("div", { className: "p-wrap", children: [
    /* @__PURE__ */ jsx2("h1", { children: "AI Artisan" }),
    /* @__PURE__ */ jsxs2("form", { className: "p-card", onSubmit: go, children: [
      /* @__PURE__ */ jsx2("h3", { children: mode === "in" ? "Sign in" : "Create account" }),
      mode === "up" && /* @__PURE__ */ jsxs2(Fragment2, { children: [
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
      info && /* @__PURE__ */ jsx2("div", { className: "p-muted", children: info }),
      /* @__PURE__ */ jsx2("button", { className: "p-btn", disabled: busy, children: mode === "in" ? "Sign in" : "Sign up" }),
      " ",
      /* @__PURE__ */ jsx2("button", { type: "button", className: "p-btn alt", onClick: () => {
        setMode(mode === "in" ? "up" : "in");
        setErr("");
      }, children: mode === "in" ? "New here? Sign up" : "Have an account? Sign in" })
    ] })
  ] });
}
function Viewer({ s }) {
  const [url2, setUrl] = useState2(null);
  useEffect2(() => {
    loadViewer();
    if (s.model_storage_path) signed("product-models", s.model_storage_path).then(setUrl);
  }, [s.model_storage_path]);
  if (!s.model_storage_path) return null;
  if (!url2) return /* @__PURE__ */ jsx2("div", { className: "p-muted", children: "Loading 3D model\u2026" });
  return /* @__PURE__ */ jsx2("model-viewer", { src: url2, "camera-controls": true, "auto-rotate": true, "shadow-intensity": "1" });
}
function Photos({ id }) {
  const [urls, setUrls] = useState2([]);
  useEffect2(() => {
    (async () => {
      const { data } = supabase.from("submission_photos").select("storage_path").eq("submission_id", id);
      setUrls(Promise.all((data || []).map((p) => signed("submission-photos", p.storage_path))).filter(Boolean));
    })();
  }, [id]);
  return /* @__PURE__ */ jsx2("div", { className: "p-photos", children: urls.map((u) => /* @__PURE__ */ jsx2("img", { src: u, alt: "" }, u)) });
}
function Chat({ submission, me, investorId }) {
  const [msgs, setMsgs] = useState2([]);
  const [text, setText] = useState2("");
  const end = useRef(null);
  const load = async () => {
    const { data } = supabase.from("messages").select("*").eq("submission_id", submission.id).eq("investor_id", investorId).order("created_at");
    setMsgs(data || []);
  };
  useEffect2(() => {
    load();
    const t = setInterval(load, 5e3);
    return () => clearInterval(t);
  }, [submission.id, investorId]);
  useEffect2(() => {
    end.current?.scrollIntoView();
  }, [msgs.length]);
  const send = async (e) => {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    supabase.from("messages").insert({ submission_id: submission.id, investor_id: investorId, sender_id: me.id, body });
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
function Detail({ id, me, role, onBack }) {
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
      /* @__PURE__ */ jsx2("p", { className: "p-muted", children: [s.length_cm, s.width_cm, s.depth_cm].some(Boolean) && `${s.length_cm ?? "?"} \xD7 ${s.width_cm ?? "?"} \xD7 ${s.depth_cm ?? "?"} cm` }),
      /* @__PURE__ */ jsx2(Viewer, { s }),
      role === "designer" && s.status === "Processing" && /* @__PURE__ */ jsx2("p", { className: "p-muted", children: "Generating your 3D model\u2026 this page updates automatically." }),
      s.error_message && /* @__PURE__ */ jsx2("div", { className: "p-err", children: s.error_message }),
      err && /* @__PURE__ */ jsx2("div", { className: "p-err", children: err }),
      role === "designer" && (s.status === "Failed" || s.status === "Submitted") && /* @__PURE__ */ jsxs2("button", { className: "p-btn", onClick: start, children: [
        "Generate 3D model",
        s.status === "Failed" ? " (try again)" : ""
      ] }),
      /* @__PURE__ */ jsx2(Photos, { id })
    ] }),
    s.status === "Completed" && /* @__PURE__ */ jsxs2("div", { className: "p-card", children: [
      /* @__PURE__ */ jsx2("h3", { children: role === "investor" ? "Message the designer" : "Messages from investors" }),
      role === "designer" && threads.length > 1 && /* @__PURE__ */ jsx2("select", { className: "p-in", value: active || "", onChange: (e) => setActive(e.target.value), children: threads.map((t, i) => /* @__PURE__ */ jsxs2("option", { value: t, children: [
        "Investor ",
        i + 1
      ] }, t)) }),
      active ? /* @__PURE__ */ jsx2(Chat, { submission: s, me, investorId: active }) : /* @__PURE__ */ jsx2("p", { className: "p-muted", children: "No messages yet." })
    ] })
  ] });
}
function List({ role, onOpen }) {
  const [rows, setRows] = useState2(null);
  useEffect2(() => {
    supabase.from("submissions").select("*").order("created_at", { ascending: false }).then(({ data, error }) => {
      if (error) alert("Could not load designs: " + error.message);
      setRows(data || []);
    });
  }, [role]);
  if (!rows) return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: "Loading\u2026" });
  return /* @__PURE__ */ jsxs2("div", { className: "p-wrap", children: [
    /* @__PURE__ */ jsx2("h2", { children: role === "investor" ? "Browse designs" : "My designs" }),
    !rows.length && /* @__PURE__ */ jsx2("p", { className: "p-muted", children: role === "investor" ? "No completed designs yet." : "Nothing yet. Tap \u201CNew design\u201D." }),
    /* @__PURE__ */ jsx2("div", { className: "p-grid", children: rows.map((r) => /* @__PURE__ */ jsxs2("button", { className: "p-card p-item", onClick: () => onOpen(r.id), children: [
      /* @__PURE__ */ jsx2("h3", { children: r.product_name || "Untitled design" }),
      /* @__PURE__ */ jsx2("span", { className: "p-badge " + r.status, children: r.status }),
      /* @__PURE__ */ jsx2("div", { className: "p-muted", children: new Date(r.created_at).toLocaleDateString() })
    ] }, r.id)) })
  ] });
}
function Portal() {
  const [session, setSession] = useState2(void 0);
  const [role, setRole] = useState2(null);
  const [tab, setTab] = useState2("list");
  const [openId, setOpenId] = useState2(null);
  useEffect2(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: data2 }) => setSession(data2.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect2(() => {
    if (!session) {
      setRole(null);
      return;
    }
    supabase.from("profiles").select("role").eq("id", session.user.id).maybeSingle().then(({ data }) => setRole(data?.role || "designer"));
  }, [session?.user?.id]);
  if (!isSupabaseConfigured) return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: /* @__PURE__ */ jsx2("div", { className: "p-card p-err", children: "Supabase is not configured (VITE_SUPABASE_URL / VITE_SUPABASE_PUBLISHABLE_KEY missing at build time)." }) });
  if (session === void 0) return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: "Loading\u2026" });
  if (!session) return /* @__PURE__ */ jsx2("div", { className: "portal", children: /* @__PURE__ */ jsx2(Auth, {}) });
  if (!role) return /* @__PURE__ */ jsx2("div", { className: "p-wrap", children: "Loading\u2026" });
  const me = session.user;
  const goto = (t) => {
    setTab(t);
    setOpenId(null);
  };
  return /* @__PURE__ */ jsxs2("div", { className: "portal", children: [
    /* @__PURE__ */ jsxs2("div", { className: "p-bar", children: [
      /* @__PURE__ */ jsxs2("b", { children: [
        "AI Artisan \xB7 ",
        role === "investor" ? "Investor" : "Designer"
      ] }),
      /* @__PURE__ */ jsx2("button", { className: "p-tab" + (tab === "list" ? " on" : ""), onClick: () => goto("list"), children: role === "investor" ? "Browse" : "My designs" }),
      role === "designer" && /* @__PURE__ */ jsx2("button", { className: "p-tab" + (tab === "new" ? " on" : ""), onClick: () => goto("new"), children: "New design" }),
      /* @__PURE__ */ jsx2("button", { onClick: () => supabase.auth.signOut(), children: "Sign out" })
    ] }),
    tab === "new" && role === "designer" ? /* @__PURE__ */ jsx2(App, {}) : openId ? /* @__PURE__ */ jsx2(Detail, { id: openId, me, role, onBack: () => setOpenId(null) }) : /* @__PURE__ */ jsx2(List, { role, onOpen: setOpenId })
  ] });
}

// src/main.jsx
var render = () => createRoot(document.getElementById("root")).render(createElement(Portal));
initDB().then(render).catch((err) => {
  console.error("DB init failed:", err);
  render();
});
//# sourceMappingURL=main.js.map
