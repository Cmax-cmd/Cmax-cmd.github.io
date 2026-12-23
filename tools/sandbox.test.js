// node tools/sandbox.test.js — checks the invoice sandbox rules on its sample documents
const assert = require("node:assert");
for (const f of ["find-invoice-date", "find-invoice-number", "clean-file-name", "score-match"]) Object.assign(globalThis, require(`../vendor/n8n-snippets/${f}.js`));
const { findTotal, formatAmount, findCard, decide, SAMPLES } = require("../sandbox.js");

assert.equal(findTotal("Summe netto 389,00\nUSt 20 % 77,80\nGesamtbetrag EUR 466,80"), 466.8);
assert.equal(findTotal("TOTAL 24,90\nBar gegeben 50,00\nRückgeld 25,10"), 24.9);
assert.equal(findTotal("Gesamt 1.234,56 €"), 1234.56);
assert.equal(findTotal("nothing here"), null);
assert.equal(formatAmount(1234.5), "1.234,50");
assert.equal(formatAmount(34.79), "34,79");
assert.equal(findCard("Kartenzahlung **** **** **** 1111"), "1111");
assert.equal(findCard("Beleg-Nr. 5531"), null);

const r = SAMPLES.map(decide);
assert.equal(r[0].folder, "Alpha Bau GmbH / ER 2026 / 2026-05");
assert.equal(r[0].name, "2026-05-11 Tools Direct e.U. 466,80 RE-2026-0412.pdf");
assert.equal(r[1].folder, "Alpha Bau GmbH / Credit cards / 2026-06");
assert.equal(r[1].name, "2026-06-09 MARKT 24 Filiale 17 34,79 KK1111 5531.pdf");
assert.equal(r[2].folder, "Gamma Handel KG / Clearing account");
assert.equal(r[3].folder, "_Review");
console.log("sandbox ok");
for (const x of r) console.log(" ", x.folder, "|", x.name);
