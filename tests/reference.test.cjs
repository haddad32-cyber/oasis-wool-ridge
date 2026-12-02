const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs"), path=require("node:path");
const dir=path.join(__dirname,"../website/products/wool-ridge");
const lib=require(path.join(dir,"reference-core.js"));
const fixture=require(path.join(dir,"reference-demo.js"));
const f=fixture();
const pass=(change)=>lib.audit(f.plots,f.passes.replace("0.15,0.08",change));
test("versioned reference files reproduce and exclude the cross-boundary footprint",()=>{
  assert.equal(fs.readFileSync(path.join(dir,"examples/reference-plots-v1.csv"),"utf8").replaceAll("\r\n","\n"),f.plots);
  assert.equal(fs.readFileSync(path.join(dir,"examples/reference-pass-v1.csv"),"utf8").replaceAll("\r\n","\n"),f.passes);
  const r=lib.audit(f.plots,f.passes);
  assert.equal(r.accepted.length,11);
  assert.match(r.outcomes.at(-1)[1],/crosses plot boundary/);
});
test("coarse support, unknown uncertainty, date, calibration and coordinate mismatch fail closed",()=>{
  for(const r of [pass("2,0.08"),pass("0.15,"),...[
    ["2026-03-05","2026-03-06"],["synthetic-cal-1","other"],["32636","32637"],["observed_rectangle","ring_average"],
    ["500000.2","500003.2"],["500000.2","500000.01"]
  ].map(([a,b])=>lib.audit(f.plots,f.passes.replace(a,b)))]) assert.equal(r.accepted.length,10);
});
test("duplicate rows suppress every ambiguous observation and missing grades suppress only prediction",()=>{
  const r=lib.audit(f.plots.replace(",102,20",",,20"),f.passes);
  assert.equal(r.accepted[0].y,null);
  assert.equal(lib.evaluate(r.accepted).folds[0].n,2);
  const dup=lib.audit(f.plots,f.passes+f.passes.split("\n")[1]+"\n");
  assert.equal(dup.accepted.length,10);
  assert.equal(dup.outcomes.filter(v=>v[1].includes("Ambiguous")).length,2);
});
test("block holdout predicts with training rows only",()=>{
  const entries=["a","b","c"].flatMap((block,i)=>[0,1].map(x=>({block,x,y:2*x+3+(i===2?10:0)})));
  const m=lib.evaluate(entries);
  assert.equal(m.folds[2].model,10);
  assert.equal(m.folds[2].baseline,10);
  assert.match(lib.evaluate(entries.slice(0,4)).reason,/three/);
});
