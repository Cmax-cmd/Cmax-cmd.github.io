// The invoice sandbox on project-invoices.html: the same kind of rules as the real workflow,
// run on made-up documents for made-up companies. Uses the n8n snippets in vendor/n8n-snippets.
// Nothing here is real business data.

const COMPANIES = [
  { name: "Alpha Bau GmbH", strong: ["ATU11111111", "Alpha Bau GmbH"], domains: ["alpha-bau.example"], weak: ["alpha bau"] },
  { name: "Beta Studio OG", strong: ["ATU22222222", "Beta Studio OG"], domains: ["beta-studio.example"], weak: ["beta studio"] },
  { name: "Gamma Handel KG", strong: ["ATU33333333", "Gamma Handel KG"], domains: ["gamma-handel.example"], weak: ["gamma"] },
];
// last four digits of a card → who paid
const CARDS = {
  "1111": { kind: "company", company: "Alpha Bau GmbH", tag: "KK1111" },
  "2222": { kind: "debit", company: "Beta Studio OG", tag: "BK2222" },
  "3333": { kind: "private", company: "Gamma Handel KG", tag: "PK3333" },
};

const SAMPLES = [
  { label: "Supplier invoice", mail: "2026-05-12", from: "billing@tools-direct.example", file: "Rechnung_RE-2026-0412.pdf", text:
`Tools Direct e.U.
An: Alpha Bau GmbH, UID ATU11111111
Rechnungsnummer: RE-2026-0412
Kundennummer: 88123
Rechnungsdatum: 11.05.2026
Lieferdatum: 09.05.2026
2x Akkuschrauber          389,00
Summe netto               389,00
USt 20 %                   77,80
Gesamtbetrag EUR          466,80
Zahlbar bis 25.05.2026` },
  { label: "Receipt, company card", mail: "2026-06-09", from: "scanner@alpha-bau.example", file: "scan_0609.pdf", text:
`MARKT 24 Filiale 17
Kaffee                 4,99
Milch                  1,49
Druckerpapier         28,31
SUMME EUR             34,79
Gegeben Karte         34,79
MwSt 20%               5,80
Kartenzahlung **** **** **** 1111
09.06.2026 14:22  Beleg-Nr. 5531
Danke für Ihren Einkauf` },
  { label: "Receipt, private card", mail: "2026-03-02", from: "scanner@gamma-handel.example", file: "IMG_2231.jpg", text:
`Bürowelt
Ordner 10 Stk          24,90
TOTAL                  24,90
Bar gegeben            50,00
Rückgeld               25,10
Debit **** 3333
02-MAR-2026
Gamma Handel KG Lieferadresse` },
  { label: "Unknown card + old date", mail: "2026-09-26", from: "scanner@alpha-bau.example", file: "scan.pdf", text:
`Tankstelle Nord
Diesel 41,2 l          68,40
Zu zahlen              68,40
Karte **** 9999
Kunde seit 14.02.2006
26.09.2026` },
];

// ---- the money: a receipt prints the total, cash handed over, change and VAT; only the total counts
const AMOUNT = /(\d{1,3}(?:[.\s]\d{3})*,\d{2}|\d+[.,]\d{2})\s*(?:€|EUR)?\s*$/;
const TOTAL_LABEL = /\b(gesamtbetrag|gesamt|summe|total|zu zahlen|betrag)\b/i;
const NOT_TOTAL = /\b(netto|mwst|ust|vat|gegeben|rückgeld|rueckgeld|bar|change)\b/i;
function parseAmount(s) {
  const t = s.replace(/\s/g, "");
  return t.includes(",") ? +t.replace(/\./g, "").replace(",", ".") : +t;
}
function findTotal(text) {
  let best = null;
  for (const line of (text || "").split("\n")) {
    if (!TOTAL_LABEL.test(line) || NOT_TOTAL.test(line)) continue;
    const m = line.trim().match(AMOUNT);
    if (m) { const v = parseAmount(m[1]); if (best === null || v > best) best = v; }
  }
  return best;
}
// 1234.5 → "1.234,50", the way the accountant writes it
const formatAmount = (v) => v.toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");

function findCard(text) {
  const m = (text || "").match(/(?:\*{2,}|x{4})[\s*x]*(\d{4})\b/i);
  return m ? m[1] : null;
}

// runs every rule and returns the decision plus a log a person can follow
function decide(s) {
  const log = [];
  const hit = scoreMatch(s.text, COMPANIES, { sender: s.from });
  const ranks = (hit?.scores || COMPANIES.map((c) => ({ name: c.name, score: scoreMatch(s.text, [c], { sender: s.from, minScore: 0, minLead: 0 })?.score ?? 0 })))
    .map((x) => `${x.name} ${x.score}`).join(", ");
  log.push(["company", hit ? `${hit.name} (scores: ${ranks})` : `nobody stands out (scores: ${ranks})`, !!hit]);
  const date = findInvoiceDate(s.text, { refDate: s.mail });
  log.push(["date", date || "no plausible date", !!date]);
  const number = findInvoiceNumber(s.text, s.file);
  log.push(["number", number || "none (fine for receipts)", true]);
  const total = findTotal(s.text);
  log.push(["amount", total === null ? "no total found" : formatAmount(total), total !== null]);
  const last4 = findCard(s.text), card = last4 ? CARDS[last4] : null;
  log.push(["card", last4 ? (card ? `…${last4}: ${card.kind} card of ${card.company}` : `…${last4}: unknown card`) : "none, so it's an invoice", !last4 || !!card]);

  // a known card names the company even when the text doesn't
  const company = card?.company || hit?.name;
  let folder, why = null;
  if (last4 && !card) why = "a card nobody knows: guessing who paid is worse than asking";
  else if (!company) why = "no company stands out";
  else if (!date) why = "no readable date";
  else if (total === null) why = "no total";
  const month = date ? date.slice(0, 7) : "";
  if (why) folder = "_Review";
  else if (card?.kind === "company") folder = `${company} / Credit cards / ${month}`;
  else if (card?.kind === "private") folder = `${company} / Clearing account`;
  else folder = `${company} / ER ${date.slice(0, 4)} / ${month}`;

  const supplier = s.text.split("\n")[0].trim();
  const ext = s.file.match(/\.\w+$/)?.[0] || ".pdf";
  const name = why ? cleanFileName(s.file)
    : cleanFileName([date, supplier, formatAmount(total), card ? card.tag : "", number || ""].filter(Boolean).join(" ") + ext);
  return { folder, name, why, log };
}

if (typeof module !== "undefined") module.exports = { findTotal, formatAmount, findCard, decide, SAMPLES };

// ---- the page
if (typeof document !== "undefined") {
  const root = document.getElementById("sandbox");
  const seg = root.querySelector(".seg"), area = root.querySelector("textarea"), out = root.querySelector(".sandbox-out");
  let current = { ...SAMPLES[0] };
  SAMPLES.forEach((s, i) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = s.label;
    b.setAttribute("aria-pressed", String(i === 0));
    b.addEventListener("click", () => {
      seg.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      current = { ...s }; area.value = s.text; run();
    });
    seg.append(b);
  });
  function run() {
    current.text = area.value;
    const r = decide(current);
    out.textContent = "";
    const line = (k, v, ok = true) => {
      const row = document.createElement("div");
      const a = document.createElement("span"); a.className = "k"; a.textContent = k;
      const b = document.createElement("span"); b.className = ok ? "v" : "v bad"; b.textContent = v;
      row.append(a, b); out.append(row);
    };
    line("mail", `${current.mail} from ${current.from}`);
    for (const [k, v, ok] of r.log) line(k, v, ok);
    line("→ folder", r.folder + (r.why ? ` (${r.why})` : ""), !r.why);
    line("→ name", r.name);
  }
  area.value = current.text;
  area.addEventListener("input", run);
  run();
}
