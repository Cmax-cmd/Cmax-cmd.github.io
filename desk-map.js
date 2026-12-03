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

export function deskMap(root) {
  const pre = el("pre", "desk-art");
  const card = el("article", "gear desk-card");
  card.setAttribute("aria-live", "polite");
  const runs = {}, first = new Set();

  ART.forEach((line, r) => {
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
        pre.append(a);
      } else { const s = el("span", null, text); s.setAttribute("aria-hidden", "true"); pre.append(s); }
      c = e;
    }
    pre.append("\n");
  });

  let sel = "";
  function select(id) {
    if (id === sel) return;
    runs[sel]?.forEach((a) => a.classList.remove("on"));
    runs[id].forEach((a) => a.classList.add("on"));
    sel = id;
    const g = byId[id];
    card.textContent = "";
    const media = el("div", "gear-media");
    const img = g.images?.[0];
    if (img) {
      const im = el("img"); im.src = img.src; im.alt = g.name;
      if (!/\.jpe?g$/i.test(img.src)) im.className = "cutout";
      media.append(im);
    }
    const body = el("div", "gear-body");
    body.append(el("p", "gear-cat", g.category), el("h3", null, g.name));
    if (g.note) body.append(el("p", "gear-note", g.note));
    if (g.verdict) body.append(el("p", "verdict-tag mono verdict-" + g.verdict.rebuy, { yes: "Would buy again", upgrade: "Upgrading next", no: "Would not rebuy" }[g.verdict.rebuy] || "Verdict"));
    const chips = el("ul", "chips");
    for (const v of Object.values(g.specs || {}).slice(0, 3)) chips.append(el("li", null, v));
    if (chips.children.length) body.append(chips);
    const actions = el("div", "gear-actions");
    const s = el("a", null, "Details"); s.href = "setup.html#" + id; actions.append(s);
    if (g.link) { const a = el("a", null, "Product page ↗"); a.href = g.link; a.target = "_blank"; a.rel = "noopener"; actions.append(a); }
    body.append(actions);
    card.append(media, body);
  }

  // only a mouse previews on hover; a touch would select and open in one tap
  pre.addEventListener("pointerover", (e) => { const id = e.target.dataset?.id; if (id && e.pointerType === "mouse") select(id); });
  pre.addEventListener("focusin", (e) => { const id = e.target.dataset?.id; if (id) select(id); });
  pre.addEventListener("click", (e) => {
    const id = e.target.dataset?.id;
    if (id && id !== sel) { e.preventDefault(); select(id); } // touch: first tap shows the card
  });

  select("monitor");
  root.append(pre, card);
}
