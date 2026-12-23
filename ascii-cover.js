// Draws an image (an album cover) as characters on a square canvas.
// Used by the Now page and the album wall.
//
//   AsciiCover.load(url) → Promise<Image>            (Spotify's image server allows reading pixels)
//   AsciiCover.draw(canvas, img, { size, detail, style, animate })
//     detail: characters across (12–100); style: "color" | "mono" | "sakura"
//     animate: build in row by row (skipped for reduced motion)
(() => {
  const RAMP = " .:-=+*#%@";
  const PINKS = ["#3a1a2c", "#7a2c52", "#b8457a", "#e7739e", "#ff9cc2", "#ffc4dc", "#fff0f6"];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const jobs = new WeakMap(); // canvas → current job, so a newer draw cancels an older animation

  function load(url) {
    return new Promise((ok, fail) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => ok(img);
      img.onerror = fail;
      img.src = url;
    });
  }

  function draw(cv, img, { size = 320, detail = 56, style = "color", animate = false } = {}) {
    const cols = detail, cw = size / cols;
    const rows = Math.max(4, Math.round(size / (cw / 0.6))), ch = size / rows; // characters are about 0.6 as wide as tall
    const probe = document.createElement("canvas"); probe.width = cols; probe.height = rows;
    const pg = probe.getContext("2d", { willReadFrequently: true }); pg.drawImage(img, 0, 0, cols, rows);
    const px = pg.getImageData(0, 0, cols, rows).data;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = size * dpr; cv.height = size * dpr;
    const g = cv.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = "#070508"; g.fillRect(0, 0, size, size);
    g.font = `600 ${(ch * 0.92).toFixed(1)}px 'IBM Plex Mono', ui-monospace, monospace`;
    g.textBaseline = "middle"; g.textAlign = "center";
    const glow = cols <= 72 ? Math.max(2, cw * 0.6) : 0; // glow only while characters are big enough to see it

    const row = (y) => {
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4, r = px[i], gr = px[i + 1], b = px[i + 2];
        const l = (0.299 * r + 0.587 * gr + 0.114 * b) / 255;
        let tile, col;
        if (style === "mono") { tile = "#0d0a0f"; const v = 70 + l * 185 | 0; col = `rgb(${v},${v - 8},${v - 2})`; }
        else if (style === "sakura") { tile = "#120a10"; col = PINKS[Math.min(PINKS.length - 1, (l * PINKS.length) | 0)]; }
        else {
          tile = `rgb(${r * 0.3 | 0},${gr * 0.3 | 0},${b * 0.3 | 0})`; // a dim tile of the pixel's own colour
          const k = Math.max(1.15, 130 / Math.max(r, gr, b, 1));     // the character itself, brighter
          col = `rgb(${Math.min(255, r * k) | 0},${Math.min(255, gr * k) | 0},${Math.min(255, b * k) | 0})`;
        }
        g.shadowBlur = 0; g.fillStyle = tile; g.fillRect(x * cw, y * ch, cw + 0.5, ch + 0.5);
        g.fillStyle = col; g.shadowColor = col; g.shadowBlur = glow;
        g.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(l * RAMP.length))], x * cw + cw / 2, y * ch + ch / 2);
      }
    };

    const job = {};
    jobs.set(cv, job);
    // background tabs pause animation frames, so draw those in one go instead of stalling halfway
    if (!animate || reduce || document.hidden) { for (let y = 0; y < rows; y++) row(y); return; }
    let y = 0;
    (function step() {
      if (jobs.get(cv) !== job) return; // a newer draw on this canvas took over
      for (let n = 0; n < Math.max(1, rows / 16) && y < rows; n++, y++) row(y);
      if (y < rows) { g.shadowBlur = 0; g.fillStyle = window.ACCENT || "#ff9cc2"; g.fillRect(0, y * ch, size, 2); requestAnimationFrame(step); }
    })();
  }

  // detail and style are shared between the Now page and the album wall, remembered per browser
  function prefs() {
    let detail = 56, style = "color";
    try { detail = +localStorage.getItem("cover-detail") || 56; style = localStorage.getItem("cover-style") || "color"; } catch {}
    return { detail, style };
  }
  function savePrefs({ detail, style }) {
    try { localStorage.setItem("cover-detail", detail); localStorage.setItem("cover-style", style); } catch {}
  }

  window.AsciiCover = { load, draw, prefs, savePrefs };
})();
