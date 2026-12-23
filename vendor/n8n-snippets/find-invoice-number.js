// Copied from github.com/Cmax-cmd/n8n-snippets (commit b17ab50) for the sandbox on project-invoices.html. Change it there, then copy it again.
/**
 * findInvoiceNumber(text, fileName) → string or null
 *
 * Looks for the invoice number next to its label, in English or German:
 *   "Invoice No. INV-2026-0042", "Invoice #: 51234", "Rechnungsnummer: RE-2026-029",
 *   "Rechnung Nr. 2026/118", "Beleg-Nr. 88412"
 * Numbers next to other labels (customer number, order number, delivery note)
 * are ignored, because those are the usual false matches.
 * If the text has nothing, the file name is tried ("Rechnung_RE-2026-031.pdf").
 */
function findInvoiceNumber(text, fileName = "") {
  const LABEL = /(?:invoice\s*(?:no\.?|number|nr\.?|#)|rechnungs?\s*-?\s*(?:nummer|nr\.?|no\.?)|rechnung\s+(?:nr\.?|no\.?)?|beleg\s*-?\s*(?:nummer|nr\.?))\s*[:#.]?\s*/gi;
  const NOT_INVOICE = /(kunden|customer|auftrags?|order|bestell|liefer(?:schein)?|angebots?|offer|quote|vertrags?|contract)\s*-?\s*(nummer|nr|no|number)?\.?\s*[:#.]?\s*$/i;
  const TOKEN = /^([A-Z0-9][A-Z0-9\-\/._]{2,30}[A-Z0-9])/i;

  const tryText = (s) => {
    for (const m of (s || "").matchAll(LABEL)) {
      const before = s.slice(Math.max(0, m.index - 25), m.index);
      if (NOT_INVOICE.test(before)) continue;
      const t = s.slice(m.index + m[0].length).match(TOKEN);
      // a real invoice number has at least one digit and isn't just a date
      if (t && /\d/.test(t[1]) && !/^\d{1,2}[./-]\d{1,2}[./-]\d{2,4}$/.test(t[1])) return t[1].replace(/\0/g, "-");
    }
    return null;
  };
  return tryText(text) ?? tryText(fileName.replace(/\.[a-z0-9]{2,4}$/i, "").replace(/_/g, " "));
}

if (typeof module !== "undefined") module.exports = { findInvoiceNumber };

/* n8n Code node ("Run Once for Each Item"):
return { json: { ...$json, invoiceNo: findInvoiceNumber($json.text, $json.fileName) } };
*/
