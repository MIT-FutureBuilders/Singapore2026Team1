// One-file instance segmentation for the main object in a photo (no model download).
// Pipeline: saliency seed -> color-model GrabCut-style refinement -> largest connected component.
// Returns { mask: Uint8Array(w*h) (1 = object), box: {x0,y0,x1,y1}, width, height }.

export function segmentMainObject(img, maxSide = 256) {
  const s = Math.min(1, maxSide / Math.max(img.width, img.height));
  const width = Math.max(8, Math.round(img.width * s));
  const height = Math.max(8, Math.round(img.height * s));
  const cv = document.createElement('canvas');
  cv.width = width; cv.height = height;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, width, height);
  const { data } = ctx.getImageData(0, 0, width, height);

  // 1) Saliency seed: pixels whose color differs from the image border (background model).
  const bgSamples = [];
  for (let x = 0; x < width; x++) { bgSamples.push(px(0, x), px(height - 1, x)); }
  for (let y = 0; y < height; y++) { bgSamples.push(px(y, 0), px(y, width - 1)); }
  const bg = median(bgSamples);
  const sal = new Float32Array(width * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const c = pixelAt(x, y);
    sal[y * width + x] = dist(c, bg) / 441;
  }

  // 2) Initial labels: salient & central = foreground, border/background otherwise.
  const threshold = 0.22;
  const mask = new Uint8Array(width * height);
  for (let i = 0; i < mask.length; i++) mask[i] = sal[i] > threshold ? 1 : 0;

  // 3) Refinement: iteratively re-estimate fg/bg color models and relabel (GrabCut-like).
  for (let iter = 0; iter < 3; iter++) {
    const fg = [], bgc = [];
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const i = y * width + x;
      (mask[i] ? fg : bgc).push(pixelAt(x, y));
    }
    if (!fg.length || !bgc.length) break;
    const fgM = mean(fg), bgM = mean(bgc);
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      const i = y * width + x;
      const c = pixelAt(x, y);
      mask[i] = dist(c, fgM) < dist(c, bgM) ? 1 : 0;
    }
  }

  // 4) Keep only the connected component nearest the image center (the object in focus).
  const keep = centerComponent(mask, width, height);

  // 5) Bounding box of the kept object, in original image coordinates.
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    if (keep[y * width + x]) {
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  const k = img.width / width;
  const box = x1 < 0 ? null : {
    x0: Math.round(x0 * k), y0: Math.round(y0 * k),
    x1: Math.round((x1 + 1) * k), y1: Math.round((y1 + 1) * k),
  };
  return { mask: keep, box, width, height };

  function pixelAt(x, y) { return px(y, x); }
  function px(y, x) {
    const i = (y * width + x) * 4;
    return [data[i], data[i + 1], data[i + 2]];
  }
}

function dist(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function mean(list) {
  const s = [0, 0, 0];
  for (const c of list) { s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; }
  return s.map((v) => v / list.length);
}

function median(list) {
  return [0, 1, 2].map((ch) => {
    const v = list.map((c) => c[ch]).sort((a, b) => a - b);
    return v[v.length >> 1];
  });
}

function centerComponent(mask, w, h) {
  const seen = new Uint8Array(w * h);
  const cx = w / 2, cy = h / 2;
  let best = null, bestScore = Infinity;
  const comps = [];
  for (let start = 0; start < mask.length; start++) {
    if (!mask[start] || seen[start]) continue;
    const pts = [];
    const stack = [start];
    seen[start] = 1;
    while (stack.length) {
      const i = stack.pop();
      pts.push(i);
      const x = i % w, y = (i / w) | 0;
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (mask[j] && !seen[j]) { seen[j] = 1; stack.push(j); }
      }
    }
    comps.push(pts);
  }
  for (const pts of comps) {
    let sx = 0, sy = 0;
    for (const i of pts) { sx += i % w; sy += (i / w) | 0; }
    const d = Math.hypot(sx / pts.length - cx, sy / pts.length - cy);
    // Prefer large and central components: penalize distance, reward size.
    const score = d / Math.sqrt(pts.length);
    if (score < bestScore) { bestScore = score; best = pts; }
  }
  const out = new Uint8Array(w * h);
  if (best) for (const i of best) out[i] = 1;
  return out;
}
