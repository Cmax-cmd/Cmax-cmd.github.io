// On every page: Ctrl+K / ⌘K opens a quick search to jump anywhere,
// the Konami code (↑ ↑ ↓ ↓ ← → ← → B A) starts a petal storm,
// a "More" menu and a footer site map list every page,
// a "♪ now playing" line shows above the footer while I'm listening or in a game,
// and sw.js is registered so the site can be installed and the tools work offline.
(() => {
  const PAGES = [
    ["Home", "./", "start index"],
    ["Setup", "setup.html", "gear pc build peripherals desk monitor keyboard mouse"],
    ["Projects", "projects.html", "all projects tools"],
    ["Now", "now.html", "lately spotify steam playing listening"],
    ["Album wall", "listening.html", "spotify albums music covers ascii"],
    ["My games", "gaming.html", "steam games hours library"],
    ["Making of", "making-of.html", "how built colophon stack credits"],
    ["ASCII sakura", "sakura.html", "tree cherry blossom seasons moon"],
    ["ASCII PC", "ascii-pc.html", "case fans rgb 3d"],
    ["ASCII camera", "ascii-cam.html", "webcam photo selfie postcard"],
    ["Keyboard tester", "keyboard.html", "keys typing test wpm heatmap su75"],
    ["Mouse lab", "mouse.html", "polling rate click speed sensitivity cm/360"],
    ["Photo cutter", "cutout.html", "background remove transparent png"],
    ["Monitor test", "monitor.html", "dead pixel oled black level motion blur screen"],
    ["Reaction time", "reaction.html", "reflex ms click test"],
    ["Gamepad tester", "gamepad.html", "controller dualsense stick drift wheel moza"],
    ["ASCII clock", "clock.html", "time wallpaper desktop sakura"],
    ["ASCII banner maker", "banner.html", "text big letters figlet discord readme"],
    ["How Hall effect keys work", "hall-effect.html", "magnetic rapid trigger actuation"],
    ["How the sakura works", "project-sakura.html", "write-up ascii engine"],
    ["Invoice sorting", "project-invoices.html", "n8n automation case study ocr"],
    ["Changelog", "changelog.html", "history commits changes"],
    ["Guestbook", "guestbook.html", "comments hello say hi"],
    ["n8n snippets on GitHub", "https://github.com/Cmax-cmd/n8n-snippets", "code repo open source"],
  ];

  const css = `
  .cmdk-back{position:fixed;inset:0;z-index:1000;background:rgba(4,3,8,.6);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);display:grid;place-items:start center;padding:max(80px,12vh) 16px 16px}
  .cmdk{width:min(560px,100%);border-radius:14px;overflow:hidden;background:#131015;border:1px solid rgba(241,233,238,.16);box-shadow:0 24px 64px rgba(0,0,0,.5);font-family:"IBM Plex Sans",system-ui,sans-serif}
  .cmdk input{width:100%;height:52px;padding:0 16px;border:0;border-bottom:1px solid rgba(241,233,238,.08);background:transparent;color:#f1e9ee;font:inherit;font-size:16px;outline:none}
  .cmdk ul{list-style:none;margin:0;padding:6px;max-height:min(360px,55vh);overflow:auto}
  .cmdk li{display:flex;justify-content:space-between;gap:12px;padding:10px 12px;border-radius:8px;color:#b4a7b0;font-size:14px;cursor:pointer}
  .cmdk li small{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:12px;color:#8f828b}
  .cmdk li[aria-selected="true"]{background:#1b161d;color:#f1e9ee}
  .cmdk li[aria-selected="true"] small{color:var(--accent,#ff9cc2)}
  .cmdk .hint{padding:8px 16px;border-top:1px solid rgba(241,233,238,.08);font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:12px;color:#8f828b}`;
  const style = document.createElement("style"); style.textContent = css; document.head.append(style);

  let back = null, sel = 0, shown = [];
  function render(q) {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    // matches in the title rank above matches in the keywords
    const score = (name) => words.reduce((s, w) => s + (name.toLowerCase().startsWith(w) ? 3 : name.toLowerCase().includes(w) ? 2 : 0), 0);
    shown = PAGES.filter(([name, , kw]) => words.every((w) => (name + " " + kw).toLowerCase().includes(w)))
      .sort((a, b) => score(b[0]) - score(a[0]));
    const ul = back.querySelector("ul"); ul.textContent = "";
    shown.forEach(([name, href], i) => {
      const li = document.createElement("li");
      li.setAttribute("role", "option"); li.setAttribute("aria-selected", String(i === sel));
      li.append(name);
      const small = document.createElement("small"); small.textContent = href.startsWith("http") ? "github ↗" : href; li.append(small);
      li.addEventListener("mousemove", () => { if (sel !== i) { sel = i; mark(); } });
      li.addEventListener("click", () => go(i));
      ul.append(li);
    });
    if (!shown.length) { const li = document.createElement("li"); li.textContent = "Nothing matches"; ul.append(li); }
  }
  const mark = () => back.querySelectorAll("li[role=option]").forEach((li, i) => { li.setAttribute("aria-selected", String(i === sel)); if (i === sel) li.scrollIntoView({ block: "nearest" }); });
  const go = (i) => { const p = shown[i]; if (p) location.href = new URL(p[1], location.origin + "/").href; }; // from the root, so it works from a 404 at /a/b
  function open() {
    if (back) return;
    back = document.createElement("div"); back.className = "cmdk-back";
    back.innerHTML = '<div class="cmdk" role="dialog" aria-label="Jump to a page"><input type="text" placeholder="Jump to…" aria-label="Search pages" autocomplete="off"><ul role="listbox"></ul><div class="hint">↑ ↓ to move · Enter to open · Esc to close</div></div>';
    document.body.append(back);
    const input = back.querySelector("input");
    sel = 0; render("");
    input.addEventListener("input", () => { sel = 0; render(input.value); });
    input.addEventListener("keydown", (e) => {
      e.stopPropagation(); // keep pages like the keyboard tester from reacting
      if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(shown.length - 1, sel + 1); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); mark(); }
      else if (e.key === "Enter") { e.preventDefault(); go(sel); }
      else if (e.key === "Escape") close();
    });
    back.addEventListener("mousedown", (e) => { if (e.target === back) close(); });
    input.focus();
  }
  function close() { back?.remove(); back = null; }
  window.addEventListener("keydown", (e) => {
    if ((e.key === "k" || e.key === "K") && (e.ctrlKey || e.metaKey)) { e.preventDefault(); e.stopImmediatePropagation(); back ? close() : open(); }
  }, true); // capture: runs before the page's own key handlers, like the keyboard tester's
  window.cmdkOpen = open; // for the footer hint

  // ---- Konami code → petal storm (snow in winter, leaves in autumn)
  const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let pos = 0;
  window.addEventListener("keydown", (e) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === KONAMI[pos] ? pos + 1 : (k === KONAMI[0] ? 1 : 0);
    if (pos === KONAMI.length) { pos = 0; storm(); }
  }, true);
  function storm() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const m = new Date().getMonth();
    const look = m === 11 || m < 2 ? { chars: "*.+*", cols: ["#ffffff", "#dfe7f0", "#c4cedc"] }
      : m >= 8 && m <= 10 ? { chars: "*',`~", cols: ["#c2471a", "#e0702a", "#f2a23a", "#ffd27a"] }
      : m >= 5 && m <= 7 ? { chars: "',`.", cols: ["#4c9a4f", "#79bf6a", "#b5e39a"] }
      : { chars: "*.,'`o", cols: ["#ff6aa0", "#ff9cc2", "#ffc6dd", "#fff0f6"] };
    const cv = document.createElement("canvas");
    cv.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:999";
    document.body.append(cv);
    const g = cv.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; g.scale(dpr, dpr);
    g.font = "600 16px 'IBM Plex Mono', ui-monospace, monospace";
    const ps = Array.from({ length: 260 }, () => ({
      x: Math.random() * innerWidth, y: -Math.random() * innerHeight, vy: 60 + Math.random() * 120, vx: 30 + Math.random() * 60,
      ph: Math.random() * 6, c: look.chars[Math.random() * look.chars.length | 0], col: look.cols[Math.random() * look.cols.length | 0],
    }));
    const t0 = performance.now(); let last = t0;
    (function frame(now) {
      const dt = Math.min(0.05, (now - last) / 1000), age = (now - t0) / 1000; last = now;
      g.clearRect(0, 0, innerWidth, innerHeight);
      g.globalAlpha = Math.min(1, Math.max(0, 7 - age)); // fade out after six seconds
      for (const p of ps) {
        p.ph += dt * 3; p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.ph) * 40) * dt;
        if (p.y > innerHeight + 20 && age < 5) { p.y = -20; p.x = Math.random() * innerWidth - 100; }
        g.fillStyle = p.col; g.fillText(p.c, p.x, p.y);
      }
      if (age < 7) requestAnimationFrame(frame); else cv.remove();
    })(t0);
  }

  // ---- "More" in the top menu and a site map in the footer, built from the page list above.
  // Links are root-based so they also work from the 404 page on any deep path.
  const nameOf = Object.fromEntries(PAGES.map(([name, href]) => [href, name]));
  const link = (href, text) => { const a = document.createElement("a"); a.href = "/" + href; a.textContent = text || nameOf[href]; return a; };
  const menu = document.querySelector(".menu");
  if (menu) {
    const inMenu = new Set([...menu.querySelectorAll("a")].map((a) => a.getAttribute("href")));
    const li = document.createElement("li"); li.className = "more-menu";
    const btn = document.createElement("button"); btn.type = "button"; btn.textContent = "More"; btn.setAttribute("aria-expanded", "false");
    const list = document.createElement("ul"); list.hidden = true;
    for (const [, href] of PAGES) {
      if (href === "./" || href.startsWith("http")) continue;
      const item = document.createElement("li");
      if (inMenu.has(href)) item.className = "in-menu"; // shown in More only where the menu is cut short (phones)
      item.append(link(href)); list.append(item);
    }
    const toggle = (open) => { list.hidden = !open; btn.setAttribute("aria-expanded", String(open)); };
    btn.addEventListener("click", () => toggle(list.hidden));
    document.addEventListener("click", (e) => { if (!li.contains(e.target)) toggle(false); });
    li.addEventListener("keydown", (e) => { if (e.key === "Escape") { toggle(false); btn.focus(); } });
    li.append(btn, list); menu.append(li);
  }
  const foot = document.querySelector(".footer");
  if (foot) {
    const map = document.createElement("nav"); map.className = "sitemap"; map.setAttribute("aria-label", "All pages");
    for (const [title, hrefs] of [
      ["About me", ["setup.html", "now.html", "listening.html", "gaming.html"]],
      ["Tools", ["keyboard.html", "mouse.html", "monitor.html", "gamepad.html", "reaction.html", "cutout.html"]],
      ["ASCII and more", ["projects.html", "sakura.html", "clock.html", "banner.html", "ascii-cam.html", "ascii-pc.html", "hall-effect.html", "project-sakura.html", "project-invoices.html"]],
      ["This site", ["making-of.html", "changelog.html", "guestbook.html"]],
    ]) {
      const col = document.createElement("div");
      const h = document.createElement("p"); h.textContent = title; col.append(h);
      for (const href of hrefs) col.append(link(href));
      map.append(col);
    }
    foot.prepend(map);
  }

  // ---- live line: what's playing on Spotify / open on Steam, from the cmax-now Worker.
  // The Now page polls on its own (it shows much more), so it's skipped there, and so are footer-less pages like the sakura.
  // Other pages can listen for the "cmax-live" event (the games page does).
  const LIVE = "https://cmax-now.cristiancrismari2000.workers.dev/";
  const footer = document.querySelector(".footer");
  if (footer && !document.getElementById("cover")) (function poll() {
    if (document.hidden) return setTimeout(poll, 60000);
    fetch(LIVE).then((r) => (r.ok ? r.json() : null)).then((n) => {
      if (!n) return;
      dispatchEvent(new CustomEvent("cmax-live", { detail: n }));
      let line = footer.querySelector(".live-line");
      const parts = [];
      if (n.playing && n.title) parts.push(["♪ ", n.title + " · " + n.artist]);
      if (n.game) parts.push(["● in ", n.game.name]);
      if (!parts.length) { line?.remove(); return; }
      if (!line) { line = document.createElement("p"); line.className = "mono live-line"; footer.prepend(line); }
      line.textContent = "";
      parts.forEach(([pre, text], i) => {
        if (i) line.append(" · ");
        const a = document.createElement("a"); a.href = "now.html"; a.textContent = pre + text; line.append(a);
      });
    }).catch(() => {}).finally(() => setTimeout(poll, 60000));
  })();

  // ---- installable site: the service worker keeps pages for offline use
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(() => {});
})();
