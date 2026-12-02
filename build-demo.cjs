// Recreate all generated fixtures and default cut drawings without dependencies.
const fs=require("node:fs"), path=require("node:path");
const base=path.join(__dirname,"website/products/wool-ridge");
const R=require(path.join(base,"trial.js")), P=require(path.join(base,"kit/pattern.js"));
const s=R.demo();
fs.writeFileSync(path.join(base,"examples/synthetic-v1.csv"),R.pack(s));
const rows=[["source","id","treatment","marketable_kg","total_kg","applied_m3","marketable_kg_per_m3","margin_CU_per_m2"]];
for(const p of s.plots){const r=R.result(s,p);rows.push([s.source,p.id,p.name,r.sale,r.total,r.water,r.ratio,r.margin])}
fs.writeFileSync(path.join(base,"examples/expected-v1.csv"),R.csv(rows));
for(const [v,file] of [["bands","twin-bands"],["slit","slit-strip"]])fs.writeFileSync(path.join(base,"kit/"+file+".svg"),P.svg(P.defaults,v));
console.log("SYNTHETIC | "+s.plots.length+" plots; three blocks. Block 2 slit strip: 35 saleable kg / 2 m³ = 17.5 kg/m³.");
