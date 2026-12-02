// Background removal for product photos. Used by cutout.html (and scriptable, see process()).
//
//   Cutout.detect(src, opts) → { bg, alpha, shadow }      the slow part (flood fill); cache it
//   Cutout.compose(src, det, opts) → { canvas, crop }     edits, shape, edge smoothing, crop
//
// src: ImageData. Coordinates (shape points, brush mask) are in src pixels.
// opts:
//   bg        [r,g,b] or null (auto: median of the border)
//   tol       2–80, how close to the background a pixel must be to vanish
//   mode      "flood" (background touching the edges) | "holes" (also big inner gaps) | "white" (white product on white)
//   minGap    smallest inner gap (in pixels) that "holes" treats as background; default scales with the photo
//   shadows   "remove" | "keep" (keep = soft black shadow, looks right on dark pages)
//   specks    true: drop loose islands smaller than 1% of the biggest piece
//   smooth    0–4 px of soft edge, with the old background colour taken out of edge pixels
//   shape     [[x,y], …] outline to keep: outside goes, inside stays whole (for boxes, cases, monitors)
//   edits     Uint8Array(W*H): 1 = erased by hand, 2 = restored by hand
(() => {
  function autoBg(src) {
    const W = src.width, H = src.height, d = src.data, rs = [], gs = [], bs = [];
    const smp = (x, y) => { const i = (y * W + x) * 4; rs.push(d[i]); gs.push(d[i + 1]); bs.push(d[i + 2]); };
    for (let x = 0; x < W; x += 2) { smp(x, 0); smp(x, H - 1); }
    for (let y = 0; y < H; y += 2) { smp(0, y); smp(W - 1, y); }
    const med = (a) => a.sort((m, n) => m - n)[a.length >> 1];
    return [med(rs), med(gs), med(bs)];
  }

  function detect(src, { bg = null, tol = 24, mode = "flood", minGap = 0 } = {}) {
    const W = src.width, H = src.height, N = W * H, inp = src.data;
    bg = bg || autoBg(src);
    const dist = (k) => { const i = k * 4; return Math.max(Math.abs(inp[i] - bg[0]), Math.abs(inp[i + 1] - bg[1]), Math.abs(inp[i + 2] - bg[2])); };

    // flood fill from the edges through background-coloured pixels (and their shadows)
    const limit = mode === "white" ? tol : tol + 64, seen = new Uint8Array(N), stack = [];
    const push = (k) => { if (!seen[k] && dist(k) <= limit) { seen[k] = 1; stack.push(k); } };
    for (let x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
    while (stack.length) {
      const k = stack.pop(), x = k % W;
      if (x > 0) push(k - 1); if (x < W - 1) push(k + 1);
      if (k >= W) push(k - W); if (k < N - W) push(k + W);
    }
    // gaps inside the product, if they are big enough to be background
    if (mode === "holes") {
      const comp = new Uint8Array(N), min = minGap || Math.max(200, N / 2000);
      for (let s0 = 0; s0 < N; s0++) {
        if (seen[s0] || comp[s0] || dist(s0) > limit) continue;
        const list = [s0]; comp[s0] = 1;
        for (let n = 0; n < list.length; n++) {
          const k = list[n], x = k % W;
          for (const nk of [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k >= W ? k - W : -1, k < N - W ? k + W : -1])
            if (nk >= 0 && !seen[nk] && !comp[nk] && dist(nk) <= limit) { comp[nk] = 1; list.push(nk); }
        }
        if (list.length >= min) for (const k of list) seen[k] = 1;
      }
    }
    // alpha: 255 product, 0 background. shadow: how dark a kept shadow would be (0–153)
    const alpha = new Uint8Array(N), shadow = new Uint8Array(N);
    for (let k = 0; k < N; k++) {
      if (!seen[k]) { alpha[k] = 255; continue; }
      const dd = dist(k);
      if (mode !== "white" && dd > tol) shadow[k] = Math.round(Math.min(1, ((dd - tol) / 255) * 6.4) * 153);
    }
    return { bg, alpha, shadow, W, H };
  }

  // keep only pieces at least `frac` of the biggest one
  function dropSpecks(a, W, H, frac = 0.01) {
    const N = W * H, lab = new Int32Array(N), sizes = [0];
    for (let s0 = 0; s0 < N; s0++) {
      if (!a[s0] || lab[s0]) continue;
      const id = sizes.length, list = [s0]; lab[s0] = id;
      for (let n = 0; n < list.length; n++) {
        const k = list[n], x = k % W;
        for (const nk of [x > 0 ? k - 1 : -1, x < W - 1 ? k + 1 : -1, k >= W ? k - W : -1, k < N - W ? k + W : -1])
          if (nk >= 0 && a[nk] && !lab[nk]) { lab[nk] = id; list.push(nk); }
      }
      sizes.push(list.length);
    }
    const keep = Math.max(...sizes) * frac;
    for (let k = 0; k < N; k++) if (a[k] && sizes[lab[k]] < keep) a[k] = 0;
  }

  // separable box blur of a 0–255 mask
  function blur(a, W, H, r) {
    const tmp = new Float32Array(W * H), out = new Float32Array(W * H), n = 2 * r + 1;
    for (let y = 0; y < H; y++) {
      let s = 0; const o = y * W;
      for (let x = -r; x <= r; x++) s += a[o + Math.min(W - 1, Math.max(0, x))];
      for (let x = 0; x < W; x++) {
        tmp[o + x] = s / n;
        s += a[o + Math.min(W - 1, x + r + 1)] - a[o + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < W; x++) {
      let s = 0;
      for (let y = -r; y <= r; y++) s += tmp[Math.min(H - 1, Math.max(0, y)) * W + x];
      for (let y = 0; y < H; y++) {
        out[y * W + x] = s / n;
        s += tmp[Math.min(H - 1, y + r + 1) * W + x] - tmp[Math.max(0, y - r) * W + x];
      }
    }
    return out;
  }

  function compose(src, det, { shadows = "remove", specks = true, smooth = 1, shape = null, edits = null } = {}) {
    const { W, H, bg } = det, N = W * H, inp = src.data;
    // speck removal is slow and only depends on the detection, so it's done once per detection
    if (specks && !det.clean) { det.clean = new Uint8Array(det.alpha); dropSpecks(det.clean, W, H); }
    const a = new Uint8Array(specks ? det.clean : det.alpha);

    // the shape wins over colours: inside is product, outside is background
    let shapeA = null;
    if (shape && shape.length >= 3) {
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.beginPath();
      shape.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
      const d = g.getImageData(0, 0, W, H).data;
      shapeA = new Uint8Array(N); for (let k = 0; k < N; k++) shapeA[k] = d[k * 4 + 3];
      for (let k = 0; k < N; k++) a[k] = shapeA[k] > 127 ? 255 : 0;
    }
    if (edits) for (let k = 0; k < N; k++) { if (edits[k] === 1) a[k] = 0; else if (edits[k] === 2) a[k] = 255; }

    // soft edge on the inside of the outline only, so no background is pulled back in
    const soft = smooth > 0 ? blur(a, W, H, smooth) : null;
    const px = new Uint8ClampedArray(N * 4);
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let k = 0; k < N; k++) {
      const i = k * 4;
      let al = a[k];
      if (al && shapeA && !(edits && edits[k] === 2)) al = Math.min(al, shapeA[k]); // anti-aliased shape edge
      if (al && soft) al = Math.max(0, Math.min(al, Math.round(soft[k] * 2 - 127)));
      if (al) {
        const f = al / 255;
        if (f < 1) for (let c = 0; c < 3; c++) px[i + c] = (inp[i + c] - bg[c] * (1 - f)) / f; // take the background colour out
        else { px[i] = inp[i]; px[i + 1] = inp[i + 1]; px[i + 2] = inp[i + 2]; }
        px[i + 3] = al;
        const x = k % W, y = (k / W) | 0;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      } else if (shadows === "keep" && det.shadow[k] && !shapeA && !(edits && edits[k] === 1)) {
        px[i + 3] = det.shadow[k]; // black, partly transparent
      }
    }
    if (x1 < 0) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }
    const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04);
    const crop = { x: Math.max(0, x0 - pad), y: Math.max(0, y0 - pad) };
    crop.w = Math.min(W - 1, x1 + pad) - crop.x + 1; crop.h = Math.min(H - 1, y1 + pad) - crop.y + 1;
    const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
    canvas.getContext("2d").putImageData(new ImageData(px, W, H), 0, 0);
    return { canvas, crop };
  }

  // the cropped result as its own canvas
  function cropped({ canvas, crop }) {
    const c = document.createElement("canvas"); c.width = crop.w; c.height = crop.h;
    c.getContext("2d").drawImage(canvas, crop.x, crop.y, crop.w, crop.h, 0, 0, crop.w, crop.h);
    return c;
  }

  function process(src, opts = {}) { return cropped(compose(src, detect(src, opts), opts)); }

  window.Cutout = { detect, compose, cropped, process, autoBg };
})();
