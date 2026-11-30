// Scores the user study (Q4).  node experiments/user-study/score-sus.mjs [responses.csv]
// SUS (Brooke, 1996): odd items contribute (x - 1), even items (5 - x); sum x 2.5 -> 0..100.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const file = process.argv[2] ?? join(here, "responses.csv");
const [header, ...rows] = readFileSync(file, "utf8").trim().split(/\r?\n/).map((l) => l.split(",").map((c) => c.trim().replace(/^"|"$/g, "")));
const col = (name) => header.indexOf(name);

const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const sd = (a) => Math.sqrt(a.reduce((s, x) => s + (x - mean(a)) ** 2, 0) / Math.max(1, a.length - 1));

const sus = rows.map((r) => {
  let total = 0;
  for (let i = 1; i <= 10; i++) {
    const x = Number(r[col(`Q${i}`)]);
    if (!(x >= 1 && x <= 5)) throw new Error(`Bad value for Q${i} in row: ${r.join(",")}`);
    total += i % 2 ? x - 1 : 5 - x;
  }
  return total * 2.5;
});

console.log(`Participants: ${rows.length}`);
if (col("Role") >= 0) {
  const roles = {};
  for (const r of rows) roles[r[col("Role")]] = (roles[r[col("Role")]] ?? 0) + 1;
  console.log("Roles:", roles);
}
console.log(`SUS: mean ${mean(sus).toFixed(1)}, SD ${sd(sus).toFixed(1)}, min ${Math.min(...sus)}, max ${Math.max(...sus)}`);
console.log("  (Benchmark: 68 = average usability; 80.3+ = top 10% / 'excellent')");
for (const k of ["U1", "U2", "U3", "U4", "U5", "U6", "U7", "T1", "T2", "T3"]) {
  if (col(k) < 0) continue;
  const v = rows.map((r) => Number(r[col(k)])).filter((x) => x >= 1 && x <= 5);
  console.log(`${k}: mean ${mean(v).toFixed(2)} (SD ${sd(v).toFixed(2)}, n=${v.length})`);
}
