// The peripheral lab: a small menu across the tester pages, and one place on this device
// where their results are kept (localStorage, never sent anywhere). lab.html reads them into a card.
// A tester saves a result with labSave("poll-peak", 1000); the best/latest rule is in KEYS.
(() => {
  const TOOLS = [["lab.html", "Lab"], ["keyboard.html", "Keyboard"], ["mouse.html", "Mouse"], ["monitor.html", "Monitor"], ["gamepad.html", "Gamepad"], ["hall-effect.html", "Hall effect"]];
  // keys the testers already used before the lab existed stay as they are
  const KEYS = {
    "wpm-best": { label: "typing", unit: "wpm", keep: "max" },
    "cps-best": { label: "clicking", unit: "clicks/s", keep: "max", digits: 1 },
    "reaction-best": { label: "reaction", unit: "ms", keep: "min" },
    "poll-peak": { label: "polling", unit: "Hz", keep: "max" },
    "cm360": { label: "aim", unit: "cm/360", keep: "last", digits: 1 },
    "monitor-fps": { label: "screen", unit: "fps", keep: "last" },
    "pad": { label: "gamepad", unit: "", keep: "last" },
  };
  window.LAB_KEYS = KEYS;

  // a small "saved" note the first time a page stores a new best, so the testers visibly feed the Lab card
  let noted = false;
  const savedNote = () => {
    if (noted || location.pathname.endsWith("lab.html")) return; noted = true;
    const n = document.createElement("p"); n.className = "lab-saved"; n.setAttribute("role", "status");
    n.innerHTML = 'New best saved to your <a href="/lab.html">Lab card</a>';
    document.body.append(n); setTimeout(() => n.remove(), 4000);
  };
  window.labSave = (key, value) => {
    const k = KEYS[key]; if (!k) return;
    try {
      const old = localStorage.getItem(key);
      const better = old === null || k.keep === "last" || (k.keep === "max" ? +value > +old : +value < +old);
      if (better) { localStorage.setItem(key, value); savedNote(); }
    } catch {}
  };
  window.labRead = () => Object.entries(KEYS).map(([key, k]) => {
    let v = null; try { v = localStorage.getItem(key); } catch {}
    if (v !== null && k.unit) v = (+v).toFixed(k.digits || 0);
    return { key, ...k, value: v };
  });

  // the menu, right under the page title
  const head = document.querySelector(".page-head");
  if (!head) return;
  const here = location.pathname.split("/").pop() || "index.html";
  const nav = document.createElement("nav"); nav.className = "jump lab-nav"; nav.setAttribute("aria-label", "Peripheral lab");
  for (const [href, name] of TOOLS) {
    const a = document.createElement("a"); a.href = href; a.textContent = name;
    if (href === here) a.setAttribute("aria-current", "page");
    nav.append(a);
  }
  head.append(nav);
})();
