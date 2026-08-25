// Smoke test post-CSS-fix
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "out", "calcolatore-tfr", "index.html"), "utf8");
const checks = [
  { name: "lang attr", re: /<html lang="it">/ },
  { name: "meta description", re: /<meta name="description"/ },
  { name: "canonical", re: /<link rel="canonical"/ },
  { name: "FAQPage JSON-LD", re: /"@type":"FAQPage"/ },
  { name: "CSS stylesheet link", re: /rel="stylesheet"/ },
  { name: "RAL input", re: /id="retribuzioneLordaAnnua"/ },
  { name: "Anni input", re: /id="anniServizio"/ },
  { name: "Tassazione input", re: /id="tassazioneMedia"/ },
  { name: "Inflazione input", re: /id="inflazioneStimata"/ },
  { name: "Data assunzione input", re: /id="dataAssunzione"/ },
  { name: "Methodology title", re: /id="methodology-title"/ },
  { name: "ISTAT note", re: /Nota ISTAT/ },
  { name: "Disclaimer footer", re: /non costituiscono consulenza/ },
  { name: "Related tools /calcolo-imu/", re: /href="\/calcolo-imu\/"/ },
];
let p = 0, f = 0;
for (const c of checks) {
  const ok = c.re.test(html);
  console.log(`${ok ? "PASS" : "FAIL"} - ${c.name}`);
  ok ? p++ : f++;
}
const d = (html.match(/<details/g) || []).length;
const ok = d === 7;
console.log(`${ok ? "PASS" : "FAIL"} - FAQ details count = ${d} (expected 7)`);
ok ? p++ : f++;
console.log(`\n=== TOTAL: ${p} pass, ${f} fail ===`);
process.exit(f === 0 ? 0 : 1);