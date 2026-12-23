// Keeps the copy-pasted parts of the site in step, so no page drifts:
//   - the top menu and the footer on every page
//   - sitemap.xml and the offline list (PRECACHE) in sw.js
//   - the page and line counts on the Making of page
// Run after adding, removing or renaming a page:   node tools/sync.mjs
// CI runs it with --check, which changes nothing and fails if a file is out of step.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";

const SITE = "https://cmax-cmd.github.io/";
const MENU = [["./", "Home"], ["work.html", "Work"], ["setup.html", "Setup"], ["projects.html", "Projects"], ["now.html", "Now"]];
const FOOTER = `<footer class="footer">
    <p>© 2026 Cmax · <a href="https://github.com/Cmax-cmd" target="_blank" rel="noopener">github.com/Cmax-cmd</a><span class="jump-hint"> · <button type="button" onclick="window.cmdkOpen && cmdkOpen()">Ctrl K</button> to jump anywhere</span></p>
  </footer>`;
// shared files every page needs offline, next to the pages themselves
const SHARED = ["/home.css", "/palette.js", "/season.js", "/lab.js", "/desk-map.js", "/ascii-cover.js", "/cutout-core.js", "/block-font.js", "/gear.js", "/favicon.svg",
  "/sandbox.js", "/vendor/n8n-snippets/find-invoice-date.js", "/vendor/n8n-snippets/find-invoice-number.js", "/vendor/n8n-snippets/clean-file-name.js", "/vendor/n8n-snippets/score-match.js"];

const check = process.argv.includes("--check");
const changed = [];
const read = (f) => readFileSync(f, "utf8");
function write(f, before, after) {
  if (before === after) return;
  changed.push(f);
  if (!check) writeFileSync(f, after);
}
// keep each file's own line endings
const eol = (s) => (s.includes("\r\n") ? "\r\n" : "\n");
const withEol = (s, text) => text.replace(/\r?\n/g, eol(s));

const files = readdirSync(".").filter((f) => f.endsWith(".html")).sort();
const isStub = (s) => /http-equiv="refresh"/.test(s);
const pages = files.filter((f) => !isStub(read(f)));

// ---- menu and footer
function menuHtml(current) {
  const items = MENU.map(([href, name]) => `      <li><a href="${href}"${href === current ? ' aria-current="page"' : ""}>${name}</a></li>`);
  return `<ul class="menu">\n${items.join("\n")}\n    </ul>`;
}
for (const f of pages) {
  const s = read(f);
  let out = s.replace(/<ul class="menu">[\s\S]*?<\/ul>/, (old) => {
    // the page keeps whatever it marked as current; a page not in the menu marks nothing
    const cur = old.match(/href="([^"]+)" aria-current="page"/)?.[1];
    return withEol(s, menuHtml(MENU.some(([h]) => h === cur) ? cur : null));
  });
  out = out.replace(/<footer class="footer">[\s\S]*?<\/footer>/, withEol(s, FOOTER));
  write(f, s, out);
}

// ---- sitemap: every real page, dated by its last commit (today if it has uncommitted changes)
const today = new Date().toISOString().slice(0, 10);
const lastmod = (f) => {
  try {
    if (execSync(`git status --porcelain -- "${f}"`).toString().trim()) return today;
    return execSync(`git log -1 --format=%cs -- "${f}"`).toString().trim() || today;
  } catch { return today; }
};
const listed = pages.filter((f) => f !== "404.html");
const order = (f) => (f === "index.html" ? "" : f); // home first
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.sort((a, b) => order(a).localeCompare(order(b))).map((f) => `  <url><loc>${SITE}${f === "index.html" ? "" : f}</loc><lastmod>${lastmod(f)}</lastmod></url>`).join("\n")}
</urlset>
`;
{
  const s = read("sitemap.xml");
  // dates alone don't make --check fail; only a page added or removed does
  const locs = (x) => [...x.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort().join();
  if (!check || locs(s) !== locs(sitemap)) write("sitemap.xml", s, withEol(s, sitemap));
}

// ---- sw.js: precache every page plus the shared files; the cache name follows the list
{
  const s = read("sw.js");
  const list = ["/", ...pages.filter((f) => f !== "index.html").map((f) => "/" + f), ...SHARED];
  const name = "cmax-" + createHash("sha256").update(list.join()).digest("hex").slice(0, 8);
  const rows = [];
  for (let i = 0; i < list.length; i += 8) rows.push("  " + list.slice(i, i + 8).map((p) => JSON.stringify(p)).join(", ") + ",");
  const out = s
    .replace(/const CACHE = "[^"]*";/, `const CACHE = "${name}";`)
    .replace(/const PRECACHE = \[[\s\S]*?\];/, withEol(s, `const PRECACHE = [\n${rows.join("\n")}\n];`));
  write("sw.js", s, out);
}

// ---- Making of: pages and lines of code
{
  const s = read("making-of.html");
  const code = readdirSync(".").filter((f) => /\.(html|css|js)$/.test(f));
  const lines = code.reduce((n, f) => n + read(f).split("\n").length, 0);
  const out = s
    .replace(/(<span class="num">)\d+(<\/span><span class="lbl">pages<\/span>)/, `$1${pages.length - 1}$2`) // the 404 page doesn't count
    .replace(/(<span class="num">)~[\d,]+(<\/span><span class="lbl">lines of HTML, CSS and JS<\/span>)/, `$1~${(Math.round(lines / 100) * 100).toLocaleString("en-US")}$2`);
  // counts drift with every edit, so only a real run updates them; --check ignores them
  if (!check) write("making-of.html", s, out);
}

if (check && changed.length) {
  console.error("Out of step, run `node tools/sync.mjs`:\n  " + changed.join("\n  "));
  process.exit(1);
}
console.log(changed.length ? (check ? "" : "updated: " + changed.join(", ")) : "all in step");
