"use strict";
const el = id=>document.getElementById(id);
function element(tag, text) {
  const node=document.createElement(tag); node.textContent=text; return node;
}
function table(headings, rows) {
  const frame=document.createElement("div"), tab=document.createElement("table"), header=tab.createTHead().insertRow(), body=tab.createTBody();
  frame.className="scroll"; frame.append(tab);
  headings.forEach(h=>header.append(element("th",h)));
  for (const fields of rows) { const row=body.insertRow(); fields.forEach(v=>row.append(element("td",v))); }
  return frame;
}
function render(plots,passes) {
  const result=WoolReference.audit(plots,passes), model=WoolReference.evaluate(result.accepted), target=el("result");
  target.replaceChildren();
  el("status").textContent=(result.origin==="synthetic"?"Synthetic demonstration":"Field import")+" · "+result.accepted.length+" accepted observation(s).";
  if (model.reason) target.append(element("p",model.reason));
  else {
    target.append(element("h3","Held-out prediction"),element("p","Equal-block mean absolute error: canopy model "+model.model.toFixed(3)+" kg/m²; training-mean baseline "+model.baseline.toFixed(3)+" kg/m²."),
      table(["Held-out block","Plots","Canopy MAE (kg/m²)","Baseline MAE (kg/m²)"], model.folds.map(f=>[f.block,f.n,f.model.toFixed(3),f.baseline.toFixed(3)])));
  }
  target.append(element("h3","Plot audit"),table(["Plot","Outcome"],result.outcomes));
}
el("demo").onclick=()=>{const f=woolReferenceFixture();render(f.plots,f.passes);};
el("run").onclick=async()=>{
  try {
    if (!el("plots").files[0] || !el("passes").files[0]) throw Error("Select both CSV files.");
    const [plots,passes]=await Promise.all([el("plots").files[0].text(),el("passes").files[0].text()]);
    render(plots,passes);
  } catch(e) {el("result").replaceChildren();el("status").textContent="Import paused. "+e.message;}
};
