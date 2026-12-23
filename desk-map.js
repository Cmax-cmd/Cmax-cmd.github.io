// The homepage desk, seen from above and drawn in characters.
// Each piece of gear is a link (to its Setup entry); hovering, focusing or tapping it
// shows its card beside the drawing. A first tap on a phone selects, a second one opens.
import { gear } from "./gear.js";

// each piece, drawn from above
const S = {
  monitor: String.raw`╭──────────────────────────────────────╮
│                                      │
│                                      │
│                                      │
│                                      │
│                                      │
│                                      │
╰─────────────────┬──┬─────────────────╯
             ╭────┴──┴────╮
             ╰────────────╯`,
  mic: String.raw`▐█▌─────────╮
            │
          ╭─┴─╮
          │▒▒▒│
          │▒▒▒│
          ╰───╯`,
  keyboard: String.raw`╭──────────────────────────────────╮
│ ▄  ▄▄▄▄  ▄▄▄▄  ▄▄▄▄  ▄     (o)  │
│ ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄ ▄  │
│ ▄▄▄ ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄ ▄  │
│ ▄▄▄▄ ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄ ▄▄▄▄ ▄  │
│ ▄▄▄▄▄ ▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄▄ ▄▄▄ ▄ ▄  │
│ ▄▄ ▄▄ ▄▄ ▄▄▄▄▄▄▄▄▄▄▄▄ ▄ ▄ ▄▄▄    │
╰──────────────────────────────────╯`,
  mousepad: String.raw`╭────────────────────╮
│                    │
│                    │
│                    │
│                    │
│                    │
│                    │
│            artisan │
╰────────────────────╯`,
  mouse: String.raw`╭─┬─╮
│ │ │
│   │
│   │
╰───╯`,
  iem: String.raw`╭──╮     ╭──╮
│▓▓│     │▓▓│
╰┬─╯     ╰─┬╯
 ╰────┬────╯
      │`,
  controller: String.raw` ╭─────────╮
╭╯ +    o ╰╮
│  ( ) ( ) │
╰──╯     ╰─╯`,
  pc: String.raw`╭──────────────╮
│ ╭──────────╮ │
│ │  ╭────╮  │ │
│ │  │ () │  │ │
│ │  ╰────╯  │ │
│ │  ╭────╮  │ │
│ │  │ () │  │ │
│ │  ╰────╯  │ │
│ │  ╭────╮  │ │
│ │  │ () │  │ │
│ │  ╰────╯  │ │
│ │ ▒▒▒▒▒▒▒▒ │ │
│ ╰──────────╯ │
╰──────────────╯`,
  wheel: String.raw`  ╭───────╮
╭─╯       ╰─╮
│   ╭───╮   │
├───┤ o ├───┤
│   ╰───╯   │
╰─╮       ╭─╯
  ╰───────╯`,
  chair: String.raw` ╭─────────╮
╭┤         ├╮
││         ││
╰┤         ├╯
 ╰────┬────╯
      │`,
};

// where each piece sits on the 100 × 30 grid: [row, column] of its top-left corner
const AT = { mic: [1, 3], monitor: [1, 22], iem: [10, 3], controller: [16, 2], keyboard: [11, 18], mousepad: [10, 56], mouse: [12, 65], pc: [3, 84], wheel: [22, 10], chair: [22, 40] };
const W = 100, H = 30, DESK = { r0: 0, r1: 20, c0: 0, c1: 80 };
const SCREEN = { r: 2, c: 23, w: 38, h: 6 }; // inside the monitor, where the clock and live line go
// pieces whose gaps show the desk through (an arm, a cable, the wheel's open rim)
const OPEN = new Set(["mic", "iem", "wheel"]);

// ART[r][c] = [character, owner], owner = a gear id, "tex" for the desk's dot texture, or ""
const ART = Array.from({ length: H }, () => Array.from({ length: W }, () => [" ", ""]));
for (let r = DESK.r0; r <= DESK.r1; r++) for (let c = DESK.c0; c <= DESK.c1; c++) {
  const er = r === DESK.r0 || r === DESK.r1, ec = c === DESK.c0 || c === DESK.c1;
  ART[r][c] = er && ec ? [r === DESK.r0 ? (c === DESK.c0 ? "╭" : "╮") : (c === DESK.c0 ? "╰" : "╯"), ""]
    : er ? ["─", ""] : ec ? ["│", ""] : r % 2 === 0 && c % 4 === 2 ? [".", "tex"] : [" ", ""];
}
for (const [id, [r0, c0]] of Object.entries(AT)) S[id].split("\n").forEach((line, i) => [...line].forEach((ch, j) => {
  if (ch !== " ") ART[r0 + i][c0 + j] = [ch, id];
  else if (!OPEN.has(id)) ART[r0 + i][c0 + j] = [" ", ""];
}));

const byId = Object.fromEntries(gear.map((g) => [g.id, g]));

const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const VERDICT = { yes: "Would buy again", upgrade: "Upgrading next", no: "Would not rebuy" };

export function deskMap(root) {
  const draw = el("div", "desk-draw");
  const pre = el("pre", "desk-art");
  const tip = el("span", "desk-tip"); tip.setAttribute("aria-hidden", "true");
  const card = el("article", "gear desk-card");
  card.setAttribute("aria-live", "polite");
  const runs = {}, first = new Set(), rows = [];

  ART.forEach((cells) => {
    const row = el("span", "desk-row"); rows.push(row);
    let c = 0;
    while (c < W) {
      const own = cells[c][1];
      let e = c + 1;
      while (e < W && cells[e][1] === own) e++;
      const text = cells.slice(c, e).map(([ch]) => ch).join("");
      const id = own !== "tex" && byId[own] ? own : "";
      if (id) {
        const a = el("a", "spot", text);
        a.href = "setup.html#" + id; a.dataset.id = id;
        if (first.has(id)) { a.tabIndex = -1; a.setAttribute("aria-hidden", "true"); }
        else { first.add(id); a.setAttribute("aria-label", byId[id].name); }
        (runs[id] ||= []).push(a);
        row.append(a);
      } else { const sp = el("span", own === "tex" ? "tex" : null, text); sp.setAttribute("aria-hidden", "true"); row.append(sp); }
      c = e;
    }
    pre.append(row);
  });

  // the monitor's screen: the time, and what I'm playing when there's something (palette.js sends "cmax-live")
  const screen = el("a", "desk-screen"); screen.href = "now.html"; screen.tabIndex = -1; screen.setAttribute("aria-hidden", "true");
  Object.assign(screen.style, { left: SCREEN.c + "ch", top: `calc(${SCREEN.r} * var(--lh))`, width: SCREEN.w + "ch", height: `calc(${SCREEN.h} * var(--lh))` });
  const clock = el("span", "desk-clock"), live = el("span", "desk-live", "cmax-cmd.github.io");
  screen.append(clock, live);
  // a click opens the Ctrl K terminal with "status" already run; the link to Now stays for middle-clicks and no-JS
  screen.addEventListener("click", (e) => { if (window.cmdkOpen && !e.ctrlKey && !e.metaKey && e.button === 0) { e.preventDefault(); cmdkOpen("status"); } });
  const tick = () => { clock.textContent = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); };
  tick(); setInterval(tick, 30000);
  addEventListener("cmax-live", ({ detail: n }) => {
    live.textContent = n.playing && n.title ? "♪ " + n.title : n.game ? "● " + n.game.name : "cmax-cmd.github.io";
  });

  let sel = "";
  function placeTip() {
    const box = runs[sel][0].getBoundingClientRect(), base = draw.getBoundingClientRect();
    tip.style.transform = `translate(${Math.round(box.left - base.left)}px, ${Math.round(box.top - base.top) - 20}px)`;
  }
  function select(id, quiet) {
    if (id === sel) return;
    runs[sel]?.forEach((a) => a.classList.remove("on"));
    runs[id].forEach((a) => a.classList.add("on"));
    sel = id;
    const g = byId[id];

    // the name floats just above the piece, at its top-left character
    tip.textContent = g.category;
    placeTip();
    tip.classList.add("on");

    card.textContent = "";
    const media = el("div", "gear-media");
    const img = g.images?.[0];
    if (img) {
      const im = el("img"); im.src = img.thumb || img.src; im.alt = g.name;
      if (!/.jpe?g$/i.test(img.src)) im.className = "cutout";
      media.append(im);
    }
    const body = el("div", "gear-body");
    body.append(el("p", "gear-cat", g.category), el("h3", null, g.name));
    if (g.note) body.append(el("p", "gear-note", g.note));
    if (g.verdict) body.append(el("p", "verdict-tag mono verdict-" + g.verdict.rebuy, VERDICT[g.verdict.rebuy] || "Verdict"));
    const chips = el("ul", "chips");
    for (const v of Object.values(g.specs || {}).slice(0, 3)) chips.append(el("li", null, v));
    if (chips.children.length) body.append(chips);
    const actions = el("div", "gear-actions");
    const s = el("a", null, "Details"); s.href = "setup.html#" + id; actions.append(s);
    if (g.link) { const a = el("a", null, "Product page ↗"); a.href = g.link; a.target = "_blank"; a.rel = "noopener"; actions.append(a); }
    body.append(actions);
    card.append(media, body);
    // a short soft crossfade; blur hides the old card turning into the new one
    if (!quiet && !reduce) card.animate([{ opacity: 0.4, filter: "blur(2px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 160, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
  }

  // only a mouse previews on hover; a touch would select and open in one tap
  pre.addEventListener("pointerover", (e) => { const id = e.target.dataset?.id; if (id && e.pointerType === "mouse") select(id); });
  pre.addEventListener("focusin", (e) => { const id = e.target.dataset?.id; if (id) select(id); });
  pre.addEventListener("click", (e) => {
    const id = e.target.dataset?.id;
    if (id && id !== sel) { e.preventDefault(); select(id); } // touch: first tap shows the card
  });

  draw.append(pre, screen, tip);
  root.append(draw, card);
  select("monitor", true);
  addEventListener("resize", () => { if (sel) placeTip(); }); // the card stays, only the floating name moves

  // the first time the desk scrolls into view in a visit, it draws in row by row under a scan line, like the album covers
  let seen = false;
  try { seen = sessionStorage.getItem("desk-drawn") === "1"; sessionStorage.setItem("desk-drawn", "1"); } catch {}
  if (seen || reduce || !("IntersectionObserver" in window)) return;
  // CSS does the timing (a delay per row), so a throttled tab can't leave it half drawn;
  // rows stay normal until then, so nothing sits faint while the desk is still off screen
  rows.forEach((r, i) => r.style.setProperty("--i", i));
  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    io.disconnect();
    pre.classList.add("draw");
  }, { threshold: 0.35 });
  io.observe(pre);
}
