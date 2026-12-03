// The homepage desk, seen from above and drawn in characters.
// Each piece of gear is a link (to its Setup entry); hovering, focusing or tapping it
// shows its card beside the drawing. A first tap on a phone selects, a second one opens.
import { gear } from "./gear.js";

const ART = String.raw`
.--------------------------------------------------------------.   .----------.
|    .-.                                                       |   |  .----.  |
|   (   )==.     .================================.            |   | (  ()  ) |
|    '-'    \    |                                |            |   |  '----'  |
|            \   |                                |            |   |  .----.  |
|             \  |                                |            |   | (  ()  ) |
|              \ '==============.  .=============='            |   |  '----'  |
|                               |  |                           |   |  .----.  |
|                            .--'  '--.                        |   | (  ()  ) |
|   ,-.   ,-.                '--------'     .---------------.  |   |  '----'  |
|  ( o ) ( o )                              |               |  |   |  ......  |
|   \ \___/ /   .-----------------------.   |     .---.     |  |   |  ::::::  |
|    '-----'    |[][][][][][][][][][][]o|   |    ( ::: )    |  |   '----------'
|               |[][][][][][][][][][][][|   |     '---'     |  |
|   .-~~~~~-.   |[][][][][][][][][][][][|   |               |  |
|  ( +   o: )   |[_][_____________][][][|   '---------------'  |
|   '-'   '-'   '-----------------------'                      |
'--------------------------------------------------------------'
         .------.                         .-----------.
        /  .--.  \                       (             )
       |  ( () )  |                       '-----------'
        \  '--'  /                             | |
         '------'                             (___)`.slice(1).split("\n");

// [id, firstRow, lastRow, firstCol, lastCol]; earlier boxes win where they overlap
const SPOTS = [
  ["mouse", 11, 13, 49, 55],
  ["mic", 1, 6, 1, 15],
  ["monitor", 2, 9, 16, 50],
  ["iem", 9, 12, 1, 13],
  ["controller", 14, 16, 1, 13],
  ["keyboard", 11, 16, 15, 41],
  ["mousepad", 9, 15, 43, 60],
  ["pc", 0, 12, 66, 78],
  ["wheel", 18, 22, 7, 19],
  ["chair", 18, 22, 38, 56],
];

const byId = Object.fromEntries(gear.map((g) => [g.id, g]));
const spotAt = (r, c) => SPOTS.find(([id, r0, r1, c0, c1]) => byId[id] && r >= r0 && r <= r1 && c >= c0 && c <= c1)?.[0] || "";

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

  ART.forEach((line, r) => {
    const row = el("span", "desk-row"); rows.push(row);
    let c = 0;
    while (c < line.length) {
      const id = line[c] === " " ? "" : spotAt(r, c);
      let e = c + 1;
      while (e < line.length && (line[e] === " " ? "" : spotAt(r, e)) === id) e++;
      const text = line.slice(c, e);
      if (id) {
        const a = el("a", "spot", text);
        a.href = "setup.html#" + id; a.dataset.id = id;
        if (first.has(id)) { a.tabIndex = -1; a.setAttribute("aria-hidden", "true"); }
        else { first.add(id); a.setAttribute("aria-label", byId[id].name); }
        (runs[id] ||= []).push(a);
        row.append(a);
      } else { const sp = el("span", null, text); sp.setAttribute("aria-hidden", "true"); row.append(sp); }
      c = e;
    }
    pre.append(row);
  });

  let sel = "";
  function select(id, quiet) {
    if (id === sel) return;
    runs[sel]?.forEach((a) => a.classList.remove("on"));
    runs[id].forEach((a) => a.classList.add("on"));
    sel = id;
    const g = byId[id];

    // the name floats just above the piece, at its top-left character
    tip.textContent = g.category;
    const box = runs[id][0].getBoundingClientRect(), base = draw.getBoundingClientRect();
    tip.style.transform = `translate(${Math.round(box.left - base.left)}px, ${Math.round(box.top - base.top) - 20}px)`;
    tip.classList.add("on");

    card.textContent = "";
    const media = el("div", "gear-media");
    const img = g.images?.[0];
    if (img) {
      const im = el("img"); im.src = img.src; im.alt = g.name;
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

  draw.append(pre, tip);
  root.append(draw, card);
  select("monitor", true);
  addEventListener("resize", () => { const id = sel; sel = ""; select(id, true); });

  // the first time the desk scrolls into view in a visit, it draws in row by row under a scan line, like the album covers
  let seen = false;
  try { seen = sessionStorage.getItem("desk-drawn") === "1"; sessionStorage.setItem("desk-drawn", "1"); } catch {}
  if (seen || reduce || !("IntersectionObserver" in window)) return;
  rows.forEach((r) => r.classList.add("wait"));
  // never leave the desk half drawn (a throttled background tab, say): show it all after a moment
  const reveal = () => rows.forEach((r) => r.classList.remove("wait", "scan"));
  const io = new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) return;
    io.disconnect();
    setTimeout(reveal, 2000);
    let i = 0;
    (function step() {
      rows[i - 1]?.classList.remove("scan");
      if (i === rows.length) return;
      rows[i].classList.remove("wait"); rows[i].classList.add("scan"); i++;
      setTimeout(step, 28);
    })();
  }, { threshold: 0.35 });
  io.observe(pre);
}
