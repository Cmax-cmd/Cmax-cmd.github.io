// Loaded in <head> on every page, before anything paints: the accent and the tab icon follow
// the season like the sakura does. Frosty pink in winter, warmer in autumn, the usual pink otherwise.
// Ctrl K → "season autumn" stores a pick in localStorage that wins over the calendar ("season auto" clears it).
(() => {
  let pick = null;
  try { pick = localStorage.getItem("season"); } catch {}
  const m = new Date().getMonth();
  const s = pick || (m === 11 || m < 2 ? "winter" : m > 7 && m < 11 ? "autumn" : "spring");
  const a = s === "winter" ? "#f3c5dd" : s === "autumn" ? "#ffab94" : "";
  window.ACCENT = a || "#ff9cc2"; // for canvas drawing, which can't read var(--accent); add 2 hex digits for alpha
  if (!a) return;
  document.documentElement.style.setProperty("--accent", a);
  const icon = document.querySelector('link[rel="icon"]');
  if (icon) icon.href = "data:image/svg+xml," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b080c"/><g transform="translate(32 33)" fill="${a}"><path id="p" d="M0 -3 C-7 -9 -8 -19 -3 -24 L0 -21 L3 -24 C8 -19 7 -9 0 -3Z"/><use href="#p" transform="rotate(72)"/><use href="#p" transform="rotate(144)"/><use href="#p" transform="rotate(216)"/><use href="#p" transform="rotate(288)"/><circle r="4" fill="#fff4f8"/></g></svg>`);
})();
