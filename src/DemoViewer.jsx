import { useEffect, useRef, useState } from 'https://esm.sh/react@18.3.1';
import * as THREE from 'https://esm.sh/three@0.160.0';
import { GLTFLoader } from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'https://esm.sh/three@0.160.0/examples/jsm/controls/OrbitControls.js';

// Single shared demo model. Every submission points at this same file; it is never duplicated.
export const DEMO_MODEL_URL = '/demo-model.glb';

// Rotate (drag), zoom (wheel / pinch) and fullscreen. Switch to real Tripo output later by
// passing a different modelUrl (e.g. the Supabase storage URL of each submission's model).
export default function DemoViewer({ modelUrl = DEMO_MODEL_URL, lang = 'en' }) {
  const mountRef = useRef(null);
  const wrapRef = useRef(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const fr = lang === 'fr';

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, mount.clientWidth / mount.clientHeight, 0.01, 1000);
    camera.position.set(0, 0, 3);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x444444, 1.2));
    const dir = new THREE.DirectionalLight(0xffffff, 1.5);
    dir.position.set(2, 3, 4);
    scene.add(dir);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 2;

    let frame;
    const animate = () => { frame = requestAnimationFrame(animate); controls.update(); renderer.render(scene, camera); };
    animate();

    let cancelled = false;
    new GLTFLoader().load(
      modelUrl,
      gltf => {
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
      undefined,
      () => { if (!cancelled) { setError(fr ? 'Impossible de charger le modèle.' : 'Could not load the model.'); setLoading(false); } }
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

  return (
    <div ref={wrapRef} className="demo-viewer" style={{ position: 'relative', background: '#f4f1ea', borderRadius: 12, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 8, left: 8, zIndex: 1, background: '#38271F', color: '#F7F4EE', padding: '4px 10px', borderRadius: 999, fontSize: 12 }}>
        {fr ? 'Aperçu 3D de démonstration' : 'Demo 3D Preview'}
      </div>
      <button type="button" onClick={toggleFull}
        style={{ position: 'absolute', top: 8, right: 8, zIndex: 1, padding: '4px 10px', borderRadius: 8, border: 'none', background: '#fff', cursor: 'pointer' }}>
        {fr ? 'Plein écran' : 'Fullscreen'}
      </button>
      <div ref={mountRef} style={{ width: '100%', height: 360, touchAction: 'none' }} />
      {loading && !error && <p style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', margin: 0 }}>{fr ? 'Chargement…' : 'Loading…'}</p>}
      {error && <p style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', margin: 0, color: '#b00020' }}>{error}</p>}
    </div>
  );
}
