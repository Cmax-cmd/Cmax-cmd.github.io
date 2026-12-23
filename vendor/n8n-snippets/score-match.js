// Copied from github.com/Cmax-cmd/n8n-snippets (commit b17ab50) for the sandbox on project-invoices.html. Change it there, then copy it again.
/**
 * scoreMatch(text, candidates, options) → { name, score, scores } or null
 *
 * Decides which of several known targets (companies, clients, projects) a
 * document belongs to, without AI: every clue found in the text adds points.
 *
 * candidates: [{ name, strong: [...], weak: [...], domains: [...] }]
 *   strong   clues that are almost proof (VAT ID, IBAN, full legal name)   3 points each
 *   domains  e-mail or web domains, matched against `sender`              2 points each
 *   weak     hints that also show up elsewhere (short name, card ending)    1 point each
 *
 * The best candidate only wins if it reaches `minScore` and beats the runner-up
 * by `minLead`. Otherwise you get null, so the document goes to a person
 * instead of being guessed.
 */
function scoreMatch(text, candidates, { sender = "", minScore = 2, minLead = 1 } = {}) {
  const hay = (text || "").toLowerCase().replace(/\s+/g, " ");
  const compact = hay.replace(/[\s.\-]/g, ""); // VAT IDs and IBANs are often printed with spaces
  const from = (sender || "").toLowerCase();
  const has = (clue) => {
    const c = clue.toLowerCase();
    return hay.includes(c) || (c.replace(/[\s.\-]/g, "").length >= 6 && compact.includes(c.replace(/[\s.\-]/g, "")));
  };

  const scores = candidates.map((c) => {
    let score = 0;
    for (const s of c.strong || []) if (has(s)) score += 3;
    for (const d of c.domains || []) if (from.endsWith("@" + d.toLowerCase()) || from.endsWith("." + d.toLowerCase()) || hay.includes(d.toLowerCase())) score += 2;
    for (const w of c.weak || []) if (has(w)) score += 1;
    return { name: c.name, score };
  }).sort((a, b) => b.score - a.score);

  const [best, second = { score: 0 }] = scores;
  if (!best || best.score < minScore || best.score - second.score < minLead) return null;
  return { name: best.name, score: best.score, scores };
}

if (typeof module !== "undefined") module.exports = { scoreMatch };

/* n8n Code node ("Run Once for Each Item"):
const COMPANIES = [
  { name: "Example GmbH", strong: ["ATU12345678", "Example GmbH"], domains: ["example.at"], weak: ["example"] },
  { name: "Other KG",     strong: ["ATU87654321", "Other KG"],     domains: ["other.at"],   weak: ["other"] },
];
const hit = scoreMatch($json.text, COMPANIES, { sender: $json.from });
return { json: { ...$json, company: hit ? hit.name : null, needsReview: !hit } };
*/
