// Copied from github.com/Cmax-cmd/n8n-snippets (commit b17ab50) for the sandbox on project-invoices.html. Change it there, then copy it again.
/**
 * findInvoiceDate(text, options) → "YYYY-MM-DD" or null
 *
 * Finds the invoice date in text pulled from a PDF or OCR. Handles the formats
 * invoices actually use:
 *   05.09.2026  5.9.26  2026-09-05  05-09-2026  05/09/2026  09/05/2026 (US)
 *   26-SEP-2026  26 Sep 2026  September 26, 2026  26. März 2026
 *
 * Dates next to a label like "Invoice date" or "Rechnungsdatum" win over any
 * other date in the text. Dates far from `refDate` (usually when the mail
 * arrived) are thrown out, which stops an old date in the small print from
 * filing the invoice under the wrong year.
 *
 * options:
 *   refDate  Date or ISO string to judge plausibility against (default: today)
 *   before   how many days before refDate a date may be (default 400)
 *   after    how many days after refDate a date may be (default 45)
 *   us       true / false to force month-first slash dates; default guesses
 */
function findInvoiceDate(text, options = {}) {
  if (!text) return null;
  const ref = options.refDate ? new Date(options.refDate) : new Date();
  const before = options.before ?? 400, after = options.after ?? 45;

  const MONTHS = {
    jan: 1, january: 1, januar: 1, jänner: 1, jaenner: 1,
    feb: 2, february: 2, februar: 2, mar: 3, march: 3, mär: 3, märz: 3, maerz: 3,
    apr: 4, april: 4, may: 5, mai: 5, jun: 6, june: 6, juni: 6, jul: 7, july: 7, juli: 7,
    aug: 8, august: 8, sep: 9, sept: 9, september: 9, oct: 10, october: 10, okt: 10, oktober: 10,
    nov: 11, november: 11, dec: 12, december: 12, dez: 12, dezember: 12,
  };
  const LABEL = /(invoice\s*date|date\s*of\s*invoice|rechnungsdatum|belegdatum|ausstellungsdatum|datum|date)\s*[:#.]?\s*$/i;

  // a US document writes 05/31/26; if any slash date has a first part > 12 it can't be US
  const slashPairs = [...text.matchAll(/\b(\d{1,2})\/(\d{1,2})\/(\d{2,4})\b/g)].map((m) => [+m[1], +m[2]]);
  const us = options.us ?? (slashPairs.some(([a, b]) => b > 12 && a <= 12) && !slashPairs.some(([a]) => a > 12));

  const year = (y) => (y.length === 2 ? 2000 + +y : +y);
  const found = [];
  const add = (index, y, m, d) => {
    if (m < 1 || m > 12 || d < 1 || d > 31) return;
    const date = new Date(Date.UTC(y, m - 1, d));
    if (date.getUTCMonth() !== m - 1) return; // 31.02. and friends
    const labelled = LABEL.test(text.slice(Math.max(0, index - 40), index));
    found.push({ date, labelled, index });
  };

  for (const m of text.matchAll(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g)) add(m.index, +m[1], +m[2], +m[3]);
  for (const m of text.matchAll(/\b(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4}|\d{2})\b/g)) add(m.index, year(m[3]), +m[2], +m[1]);
  for (const m of text.matchAll(/\b(\d{1,2})-(\d{1,2})-(\d{4})\b/g)) add(m.index, +m[3], +m[2], +m[1]);
  for (const m of text.matchAll(/\b(\d{1,2})\/(\d{1,2})\/(\d{4}|\d{2})\b/g)) {
    const [a, b] = [+m[1], +m[2]];
    us ? add(m.index, year(m[3]), a, b) : add(m.index, year(m[3]), b, a);
  }
  const monthWord = "([A-Za-zäÄ]{3,9})";
  for (const m of text.matchAll(new RegExp(`\\b(\\d{1,2})[.\\-\\s]+${monthWord}[.\\-\\s,]+(\\d{4}|\\d{2})\\b`, "g"))) {
    const mo = MONTHS[m[2].toLowerCase()];
    if (mo) add(m.index, year(m[3]), mo, +m[1]);
  }
  for (const m of text.matchAll(new RegExp(`\\b${monthWord}\\.?\\s+(\\d{1,2}),?\\s+(\\d{4})\\b`, "g"))) {
    const mo = MONTHS[m[1].toLowerCase()];
    if (mo) add(m.index, +m[3], mo, +m[2]);
  }

  const day = 864e5;
  const plausible = found.filter(({ date }) => date - ref <= after * day && ref - date <= before * day);
  if (!plausible.length) return null;
  plausible.sort((a, b) => (b.labelled - a.labelled) || (a.index - b.index));
  return plausible[0].date.toISOString().slice(0, 10);
}

if (typeof module !== "undefined") module.exports = { findInvoiceDate };

/* In an n8n Code node ("Run Once for Each Item"), paste the function above, then:

const text = $json.text;                               // from "Extract from File" or OCR
const date = findInvoiceDate(text, { refDate: $json.mailDate });
return { json: { ...$json, invoiceDate: date } };
*/
