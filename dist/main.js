// src/main.jsx
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";
import { createElement } from "https://esm.sh/react@18.3.1";

// src/App.jsx
import { useState, useEffect, useCallback } from "https://esm.sh/react@18.3.1";

// src/i18n.js
var translations = {
  rw: {
    appName: "AI Artisan",
    welcome: "Twereke ibyo ukora",
    welcomeSub: "Fata amafoto y'ibikoresho byawe by'amabati",
    start: "TANGIRA",
    captureTitle: "Fata Amafoto",
    captureInstructions: "Fata amafoto 4 y'igikoresho cyawe",
    angleFront: "Imbere",
    angleLeft: "Ibumoso",
    angleBack: "Inyuma",
    angleRight: "Iburyo",
    takePhoto: "Fata Ifoto",
    retake: "Ongera Ufate",
    next: "Komeza",
    previous: "Subira Inyuma",
    details: "Amakuru",
    voiceRecord: "Andika amajwi (ntibisabwa)",
    startRecording: "Tangira kwandika",
    stopRecording: "Hagarika",
    dimensions: "Ingano (ntibisabwa)",
    length: "Uburebure",
    width: "Ubugari",
    height: "Ubuhagarike",
    cm: "cm",
    submit: "OHEREZA",
    submitting: "Birimo koherezwa...",
    success: "Byagenze neza!",
    successMessage: "Ibikoresho byawe byoherejwe neza",
    submitAnother: "Ohereza ikindi",
    offline: "Nta interineti",
    offlineMessage: "Bizasubizwa igihe interineti izagaruka",
    uploadProgress: "Birimo koherezwa",
    error: "Habaye ikosa",
    retry: "Ongera ugerageze",
    cameraError: "Ntibishoboka kubona kamera",
    permissionDenied: "Nta burenganzira bwo gukoresha kamera",
    positionGuide: "Shyira igikoresho hagati",
    photoSaved: "Ifoto yabitswe",
    language: "Ururimi"
  },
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
    welcome: "Montrez-nous ce que vous cr\xE9ez",
    welcomeSub: "Capturez des photos de vos cr\xE9ations de meubles",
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
    success: "Succ\xE8s!",
    successMessage: "Votre produit a \xE9t\xE9 soumis",
    submitAnother: "Soumettre un autre",
    offline: "Pas d'internet",
    offlineMessage: "R\xE9essayera quand la connexion reviendra",
    uploadProgress: "T\xE9l\xE9chargement",
    error: "Erreur survenue",
    retry: "R\xE9essayer",
    cameraError: "Impossible d'acc\xE9der \xE0 la cam\xE9ra",
    permissionDenied: "Permission cam\xE9ra refus\xE9e",
    positionGuide: "Positionnez le produit au centre",
    photoSaved: "Photo enregistr\xE9e",
    language: "Langue"
  },
  sw: {
    appName: "AI Artisan",
    welcome: "Tuonyeshe unachotengeneza",
    welcomeSub: "Piga picha za samani zako",
    start: "ANZA",
    captureTitle: "Piga Picha",
    captureInstructions: "Piga picha 4 za bidhaa yako",
    angleFront: "Mbele",
    angleLeft: "Kushoto",
    angleBack: "Nyuma",
    angleRight: "Kulia",
    takePhoto: "Piga Picha",
    retake: "Rudia",
    next: "Endelea",
    previous: "Rudi",
    details: "Maelezo",
    voiceRecord: "Maelezo ya sauti (si lazima)",
    startRecording: "Anza kurekodi",
    stopRecording: "Simamisha",
    dimensions: "Vipimo (si lazima)",
    length: "Urefu",
    width: "Upana",
    height: "Kimo",
    cm: "cm",
    submit: "TUMA",
    submitting: "Inatumwa...",
    success: "Imefanikiwa!",
    successMessage: "Bidhaa yako imetumwa",
    submitAnother: "Tuma nyingine",
    offline: "Hakuna mtandao",
    offlineMessage: "Itajaribu tena wakati mtandao utakapopatikana",
    uploadProgress: "Inapakia",
    error: "Hitilafu imetokea",
    retry: "Jaribu tena",
    cameraError: "Haiwezi kufikia kamera",
    permissionDenied: "Ruhusa ya kamera imekataliwa",
    positionGuide: "Weka bidhaa katikati",
    photoSaved: "Picha imehifadhiwa",
    language: "Lugha"
  }
};
var languages = [
  { code: "rw", name: "Kinyarwanda" },
  { code: "en", name: "English" },
  { code: "fr", name: "Fran\xE7ais" },
  { code: "sw", name: "Kiswahili" }
];
function getTranslation(lang, key) {
  return translations[lang]?.[key] || translations.rw[key] || key;
}

// src/imageUtils.js
async function compressImage(blob, targetSizeKB = 300, maxWidth = 1200) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(blob);
    img.onload = async () => {
      URL.revokeObjectURL(url);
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
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load image"));
    };
    img.src = url;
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
var API_BASE = "/api";
async function uploadImage(blob, submissionId, angleKey) {
  const formData = new FormData();
  formData.append("file", blob, `${angleKey}.jpg`);
  formData.append("submission_id", submissionId);
  formData.append("angle", angleKey);
  const response = await fetch(`${API_BASE}/upload-image`, {
    method: "POST",
    body: formData
  });
  if (!response.ok) {
    throw new Error(`Upload failed: ${response.status}`);
  }
  return response.json();
}
async function uploadVoice(blob, submissionId) {
  const formData = new FormData();
  formData.append("file", blob, "voice.webm");
  formData.append("submission_id", submissionId);
  const response = await fetch(`${API_BASE}/upload-voice`, {
    method: "POST",
    body: formData
  });
  if (!response.ok) {
    throw new Error(`Voice upload failed: ${response.status}`);
  }
  return response.json();
}
async function submitProduct(submission) {
  const response = await fetch(`${API_BASE}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(submission)
  });
  if (!response.ok) {
    throw new Error(`Submission failed: ${response.status}`);
  }
  return response.json();
}
async function checkConnection() {
  try {
    const response = await fetch(`${API_BASE}/health`, {
      method: "GET",
      cache: "no-store"
    });
    return response.ok;
  } catch {
    return false;
  }
}
async function uploadSubmission(submission, onProgress) {
  const { id, photos, voice, dimensions } = submission;
  const totalSteps = Object.keys(photos).length + (voice ? 1 : 0) + 1;
  let completed = 0;
  for (const [angle, blob] of Object.entries(photos)) {
    await uploadImage(blob, id, angle);
    completed++;
    onProgress?.(Math.round(completed / totalSteps * 100));
  }
  if (voice) {
    await uploadVoice(voice, id);
    completed++;
    onProgress?.(Math.round(completed / totalSteps * 100));
  }
  const result = await submitProduct({
    id,
    dimensions: dimensions || null,
    photoAngles: Object.keys(photos),
    hasVoice: !!voice,
    submittedAt: (/* @__PURE__ */ new Date()).toISOString()
  });
  onProgress?.(100);
  return result;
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
  return useCallback((key) => getTranslation(lang, key), [lang]);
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
    if (node && stream) {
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
      if (activeStream) {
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
  const updateDimension = (key, value) => {
    const num = value === "" ? "" : parseInt(value, 10) || 0;
    setDimensions((prev) => ({ ...prev, [key]: num }));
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
  const [lang, setLang] = useState(() => localStorage.getItem("artisan-lang") || "rw");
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
      const pending = getPendingSubmissions();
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

// src/main.jsx
initDB().then(() => {
  createRoot(document.getElementById("root")).render(createElement(App));
}).catch((err) => {
  console.error("Failed to initialize database:", err);
  createRoot(document.getElementById("root")).render(createElement(App));
});
//# sourceMappingURL=main.js.map
