// Makes the site installable and keeps it usable offline.
// Online, everything comes fresh from the network (and the copy here is refreshed);
// the stored copy is only used when the network fails. Live data (Spotify/Steam,
// GitHub API, visitor counts) is never stored.
const CACHE = "cmax-6dee2605";
const PRECACHE = [
  "/", "/404.html", "/ascii-cam.html", "/ascii-pc.html", "/cutout.html", "/gamepad.html", "/guestbook.html", "/hall-effect.html",
  "/keyboard.html", "/lab.html", "/making-of.html", "/monitor.html", "/mouse.html", "/note-36-to-8.html", "/note-no-ai.html", "/now.html",
  "/project-invoices.html", "/project-sakura.html", "/projects.html", "/sakura.html", "/setup.html", "/work.de.html", "/work.html", "/home.css",
  "/palette.js", "/season.js", "/lab.js", "/desk-map.js", "/ascii-cover.js", "/cutout-core.js", "/block-font.js", "/gear.js",
  "/favicon.svg", "/sandbox.js", "/vendor/n8n-snippets/find-invoice-date.js", "/vendor/n8n-snippets/find-invoice-number.js", "/vendor/n8n-snippets/clean-file-name.js", "/vendor/n8n-snippets/score-match.js",
];
const FONTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const own = url.origin === location.origin;
  if (!own && !FONTS.includes(url.hostname)) return; // live data and other sites: straight to the network
  if (own && url.pathname.startsWith("/data/")) return; // the daily feed should never be stale

  if (!own) { // fonts never change, so the stored copy wins
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); return res;
    })));
    return;
  }

  // no-cache: always ask GitHub whether the file changed (a cheap 304 when it hasn't), so a push shows up right away
  e.respondWith(fetch(req, { cache: "no-cache" }).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: req.mode === "navigate" })
    .then((hit) => hit || (req.mode === "navigate" ? caches.match("/404.html") : Response.error()))));
});
