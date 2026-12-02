/* Local, dependency-free import and validation for the optional canopy reference. */
(function (root) {
  "use strict";
  const geometry = ["epsg","west_m","south_m","east_m","north_m"];
  const plotFields = ["origin","trial_id","plot_id","block","pass_day","harvest_day","calibration_id","max_error_m",...geometry,"grade_a_kg","grade_b_kg"];
  const passFields = ["origin","trial_id","plot_id","day","calibration_id","calibrated","support","resolution_m","error_m",...geometry,"ndvi"];
  function csv(text, required) {
    const rows = []; let row = [], value = "", quoted = false, closed = false;
    text = text.replace(/^\uFEFF/, "");
    for (let i = 0; i <= text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === undefined) throw Error("Unclosed CSV quote.");
        if (c === '"' && text[i+1] === '"') { value += '"'; i++; }
        else if (c === '"') { quoted = false; closed = true; }
        else value += c;
      } else if (c === '"' && value === "" && !closed) quoted = true;
      else if ([",","\r","\n",undefined].includes(c)) {
        row.push(value.trim()); value = ""; closed = false;
        if (c !== ",") {
          if (row.some(Boolean)) rows.push(row);
          row = [];
          if (c === "\r" && text[i+1] === "\n") i++;
        }
      } else {
        if (closed || c === '"') throw Error("Malformed CSV quote.");
        value += c;
      }
    }
    const header = rows.shift() || [];
    if (new Set(header).size !== header.length || required.some(k => !header.includes(k))) throw Error("Missing or duplicate column. Follow the linked CSV schema.");
    if (!rows.length) throw Error("CSV contains no data rows.");
    return rows.map((r,i) => {
      if (r.length !== header.length) throw Error("Wrong column count on data row " + (i + 1));
      return Object.fromEntries(header.map((k,j) => [k,r[j]]));
    });
  }
  function number(v, key, min, max=Infinity) {
    if (v === undefined || v === null || !String(v).trim() || !Number.isFinite(Number(v)) || +v < min || +v > max) throw Error("Invalid " + key);
    return +v;
  }
  function date(v) {
    const d = new Date(v + "T00:00:00Z");
    if (!/^\d{4}-\d\d-\d\d$/.test(v) || !Number.isFinite(+d) || d.toISOString().slice(0,10) !== v) throw Error("Invalid ISO date");
    return v;
  }
  function rect(r) {
    const [w,s,e,n] = geometry.slice(1).map((k,i) => number(r[k], k, i%2 ? 0 : 100000, i%2 ? 10000000 : 900000));
    if (w >= e || s >= n) throw Error("Invalid rectangle");
    return {w,s,e,n,area:(e-w)*(n-s)};
  }
  const overlaps = (a,b) => a.w < b.e && a.e > b.w && a.s < b.n && a.n > b.s;
  function parsePlots(rows) {
    const plots = new Map(), first = rows[0];
    for (const p of rows) {
      if (!["synthetic","field"].includes(p.origin) || ["origin","trial_id","epsg","pass_day","calibration_id"].some(k => !p[k] || p[k] !== first[k])) throw Error("Use one trial, origin, early pass date, calibration and CRS per import.");
      if (!/^32[67](0[1-9]|[1-5]\d|60)$/.test(p.epsg)) throw Error("Supply WGS84 UTM EPSG code 32601–32660 or 32701–32760.");
      if (!p.block || !p.plot_id || plots.has(p.plot_id)) throw Error("Missing block, missing ID or repeated plot ID.");
      if (date(p.pass_day) >= date(p.harvest_day)) throw Error("Pass must precede harvest.");
      const box = rect(p);
      if ([...plots.values()].some(q => overlaps(q.box,box))) throw Error("Surveyed plot rectangles overlap.");
      const missing = [p.grade_a_kg,p.grade_b_kg].some(v => v === "");
      for (const k of ["grade_a_kg","grade_b_kg"]) if (p[k] !== "") number(p[k], k, 0);
      plots.set(p.plot_id, {...p,box, maxError:number(p.max_error_m,"max_error_m",0),
        yield: missing ? null : (+p.grade_a_kg + +p.grade_b_kg)/box.area});
    }
    return plots;
  }
  function check(p,r) {
    if (!p) throw Error("Unknown plot ID");
    for (const k of ["origin","trial_id","epsg","calibration_id"]) if (p[k] !== r[k]) throw Error("Mismatch in " + k);
    if (date(r.day) !== p.pass_day) throw Error("Outside planned pass date");
    if (r.calibrated !== "yes" || r.support !== "observed_rectangle") throw Error("Require calibrated observations over the entire footprint");
    const b = rect(r), a = p.box, error = number(r.error_m,"error_m",0), pixel = number(r.resolution_m,"resolution_m",0);
    if (error > p.maxError) throw Error("Exceeds surveyed registration tolerance");
    if (b.w-error < a.w || b.e+error > a.e || b.s-error < a.s || b.n+error > a.n) throw Error("Footprint plus registration error crosses plot boundary");
    if (b.area/a.area < 0.8) throw Error("Observed footprint covers less than 80% of plot");
    if (pixel <= 0 || pixel*4 > Math.min(b.e-b.w,b.n-b.s)) throw Error("Fewer than four resolution elements across shortest footprint dimension");
    return {id:p.plot_id,block:p.block,x:number(r.ndvi,"NDVI",-1,1),y:p.yield};
  }
  function audit(plotText,passText) {
    const plots = parsePlots(csv(plotText,plotFields)), passes = csv(passText,passFields), counts = new Map();
    for (const r of passes) counts.set(r.plot_id, (counts.get(r.plot_id)||0)+1);
    const accepted = [], outcomes = [];
    for (const r of passes) {
      try {
        if (counts.get(r.plot_id) > 1) throw Error("Ambiguous repeated pass row for plot");
        const entry = check(plots.get(r.plot_id),r);
        accepted.push(entry);
        outcomes.push([r.plot_id,entry.y === null ? "Accepted footprint; harvest incomplete" : "Accepted"]);
      } catch(e) { outcomes.push([r.plot_id,e.message]); }
    }
    for (const id of plots.keys()) if (!counts.has(id)) outcomes.push([id,"No pass observation"]);
    return {origin:[...plots.values()][0].origin, accepted,outcomes};
  }
  const mean = a => a.reduce((sum,x)=>sum+x,0)/a.length;
  function evaluate(entries) {
    const data = entries.filter(e => e.y !== null), blocks = [...new Set(data.map(r=>r.block))];
    if (blocks.length < 3) return {reason:"A held-out comparison needs accepted observations with complete grades in at least three blocks."};
    const folds = [];
    for (const block of blocks) {
      const train=data.filter(r=>r.block !== block), test=data.filter(r=>r.block === block);
      const xBar=mean(train.map(r=>r.x)), yBar=mean(train.map(r=>r.y));
      const xx=train.reduce((v,r)=>v+(r.x-xBar)**2,0);
      if (xx < 1e-12) return {reason:"Training canopy values have insufficient variation in a fold."};
      const slope=train.reduce((v,r)=>v+(r.x-xBar)*(r.y-yBar),0)/xx;
      folds.push({block,n:test.length, model:mean(test.map(r=>Math.abs(r.y-yBar-slope*(r.x-xBar)))),
        baseline:mean(test.map(r=>Math.abs(r.y-yBar)))});
    }
    return {folds,model:mean(folds.map(f=>f.model)),baseline:mean(folds.map(f=>f.baseline))};
  }
  const api = {csv,plotFields,passFields,audit,evaluate};
  if (typeof module !== "undefined" && module.exports) module.exports=api;
  else root.WoolReference=api;
})(globalThis);
