import * as THREE from 'https://esm.sh/three@0.160.0';
import { OrbitControls } from 'https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js';
import { segmentMainObject } from './segment.js';

const $ = (id) => document.getElementById(id);
const el = {
  stepInput: $('step-input'), stepModel: $('step-model'),
  file: $('fileInput'), camStart: $('btnCamStart'), camCap: $('btnCamCapture'),
  video: $('video'), thumbs: $('thumbs'), count: $('count'), clear: $('btnClear'),
  toModel: $('btnToModel'), back: $('btnBack'),
  gen: $('btnGenerate'), status: $('status'), viewer: $('viewer'),
};

const images = [];
let stream = null;

function refresh() {
  el.count.textContent = `${images.length} image${images.length === 1 ? '' : 's'}`;
  el.toModel.disabled = images.length === 0;
}

// ---- Step 1: input ----
function addImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      images.push({ img, x: 0, y: 0 });
      const t = document.createElement('img');
      t.src = src;
      t.className = 'thumb';
      el.thumbs.appendChild(t);
      refresh();
      resolve();
    };
    img.src = src;
  });
}

el.file.addEventListener('change', async (e) => {
  for (const f of e.target.files) await addImage(URL.createObjectURL(f));
  el.file.value = '';
});

function stopCamera() {
  stream.getTracks().forEach((t) => t.stop());
  stream = null;
  el.video.srcObject = null;
  el.video.classList.remove('on');
  el.camCap.disabled = true;
  el.camStart.textContent = 'Start camera';
}

el.camStart.addEventListener('click', async () => {
  if (stream) return stopCamera();
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    el.video.srcObject = stream;
    el.video.classList.add('on');
    el.camCap.disabled = false;
    el.camStart.textContent = 'Stop camera';
  } catch (err) {
    el.count.textContent = 'Camera unavailable: ' + err.message;
  }
});

el.camCap.addEventListener('click', async () => {
  const c = document.createElement('canvas');
  c.width = el.video.videoWidth;
  c.height = el.video.videoHeight;
  c.getContext('2d').drawImage(el.video, 0, 0);
  await addImage(c.toDataURL('image/jpeg', 0.92));
});

el.clear.addEventListener('click', () => {
  images.length = 0;
  el.thumbs.innerHTML = '';
  refresh();
});

// ---- Navigation ----
function showStep(step) {
  el.stepInput.classList.toggle('hidden', step !== 'input');
  el.stepModel.classList.toggle('hidden', step !== 'model');
  if (step === 'model') resizeViewer();
}
el.toModel.addEventListener('click', () => showStep('model'));
el.back.addEventListener('click', () => showStep('input'));

// ---- Step 2: 3D viewer ----
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
const camera = new THREE.PerspectiveCamera(45, 1, 0.01, 100);
camera.position.set(0, 0, 3);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
el.viewer.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
scene.add(new THREE.AmbientLight(0xffffff, 0.7));
const light = new THREE.DirectionalLight(0xffffff, 1.2);
light.position.set(2, 3, 4);
scene.add(light);
let model = null;

function resizeViewer() {
  const w = el.viewer.clientWidth, h = el.viewer.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resizeViewer);
resizeViewer();
(function loop() {
  requestAnimationFrame(loop);
  controls.update();
  renderer.render(scene, camera);
})();

// Each image becomes a relief mesh: brightness -> height, pixel color kept.
// Images are placed in a ring; the user can drag each one's position in the list.
function buildModel() {
  const MAX = 128;
  const group = new THREE.Group();
  const n = images.length;

  images.forEach(({ img }, idx) => {
    const s = Math.min(MAX / img.width, MAX / img.height, 1);
    const w = Math.max(2, Math.round(img.width * s));
    const h = Math.max(2, Math.round(img.height * s));
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    const pos = [], col = [], index = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        pos.push(x / (w - 1) - 0.5, 0.5 - y / (h - 1), lum * 0.35);
        col.push(r, g, b);
      }
    }
    for (let y = 0; y < h - 1; y++) {
      for (let x = 0; x < w - 1; x++) {
        const a = y * w + x, b = a + 1, c = a + w, d = c + 1;
        index.push(a, c, b, b, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      vertexColors: true, side: THREE.DoubleSide, roughness: 0.8,
    }));
    if (n > 1) {
      const angle = (idx / n) * Math.PI * 2;
      mesh.position.set(Math.sin(angle) * 0.8, 0, Math.cos(angle) * 0.8);
      mesh.rotation.y = -angle;
    }
    group.add(mesh);
  });
  return group;
}

el.gen.addEventListener('click', () => {
  if (!images.length) return;
  el.gen.disabled = true;
  el.status.textContent = 'Generating…';
  setTimeout(() => {
    if (model) {
      scene.remove(model);
      model.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    }
    model = buildModel();
    scene.add(model);
    const box = new THREE.Box3().setFromObject(model);
    const size = box.getSize(new THREE.Vector3()).length();
    const center = box.getCenter(new THREE.Vector3());
    controls.target.copy(center);
    camera.position.copy(center).add(new THREE.Vector3(0, size * 0.25, size * 0.9));
    controls.update();
    el.status.textContent = `Model generated from ${images.length} image${images.length > 1 ? 's' : ''}. Drag to explore.`;
    el.gen.disabled = false;
  }, 30);
});

refresh();
