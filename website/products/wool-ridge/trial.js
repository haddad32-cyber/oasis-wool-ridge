/* The browser and Node tests use the same field arithmetic. */
const Ridge = (() => {
  const defaults = {length:30,width:8,blocks:3,seed:"Oasis-17",usual:"Straw",bare:"Bare soil",twin:"Twin bands",slit:"Slit strip",meter:"Plot meter",soil:"",sequence:"",slope:"",irrigation:"",pitch:1,priceA:0.55,priceB:0.25,wage:6,waterCost:0,hurdle:0,minGain:0};
  const fields = ["clean","make","transport","install","recover","interference","conventional"];
  const nonnegative = v => v!==null && v!==undefined && String(v).trim()!=="" && Number.isFinite(Number(v)) && Number(v)>=0;
  const positive = v => nonnegative(v) && Number(v)>0;
  function volume(v,unit,area) {
    if(!nonnegative(v)||!positive(area)) return null;
    return unit==="L"?v/1000:unit==="mm"?v*area/1000:unit==="m³"?Number(v):null;
  }
  function random(seed) {
    let n=2166136261;
    for(const c of String(seed)) n=Math.imul(n^c.charCodeAt(0),16777619);
    return ()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296};
  }
  function plan(config={},synthetic=false) {
    const c={...defaults,...config}, norm=s=>s.trim().toLowerCase();
    if(![c.width,c.length,c.pitch].every(positive)||!Number.isInteger(+c.blocks)||c.blocks<1||c.blocks>100) throw Error("Enter positive dimensions and 1–100 whole blocks.");
    const names=[c.bare,...(norm(c.usual)===norm(c.bare)?[]:[c.usual]),c.twin,c.slit].map(s=>s.trim());
    if(names.some(s=>!s)||new Set(names.map(norm)).size!==names.length) throw Error("Give distinct names to the strip designs and controls.");
    if(![c.priceA,c.priceB,c.wage,c.waterCost,c.hurdle,c.minGain].every(nonnegative)) throw Error("Prices and thresholds must be zero or greater.");
    const rng=random(c.seed),plots=[],valves={},costs=Object.fromEntries(names.map(n=>[n,Object.fromEntries(fields.map(k=>[k,0]))]));
    for(let b=1;b<=c.blocks;b++) {
      const order=names.slice();
      for(let j=order.length-1;j>0;j--){const i=Math.floor(rng()*(j+1));[order[j],order[i]]=[order[i],order[j]]}
      order.forEach((name,i)=>{
        const id='B'+b+'-P'+(i+1), v=c.meter==="Shared valve"?'V'+b:'V-'+id;
        const area=c.length*c.width/(names.length*c.blocks);
        plots.push({id,block:b,name,valve:v,area,rowM:"",a:"",b:"",reject:"",water:"",unit:"L",verified:false,share:"",minutes:"",notes:""});
        valves[v]={litres:"",verified:false};
      });
    }
    return {version:1,source:synthetic?"SYNTHETIC":"FIELD",c,plots,valves,costs,events:[]};
  }
  function demo(){
    const s=plan({},true);
    Object.assign(s.c,{soil:"Synthetic sandy loam",slope:"Three successive bands down a gentle slope",irrigation:"Drip, independent plot meters",sequence:"Plant, form ridge, place lateral, fit strip, hill, lift"});
    for(const p of s.plots){
      const k=[s.c.bare,s.c.usual,s.c.twin,s.c.slit].indexOf(p.name), d=p.block-2;
      Object.assign(p,{rowM:20,a:[28,32,37,27][k]+d*(k+1),b:[6,6,6,8][k],reject:[5,4,5,19][k],water:2000,verified:true,minutes:[0,9,14,40][k]});
    }
    s.costs.Straw.conventional=0.05;s.costs["Twin bands"].make=0.07;s.costs["Slit strip"].make=0.10;
    return s;
  }
  function applied(s,p){
    if(s.c.meter==="Plot meter") return p.verified===true?volume(p.water,p.unit,p.area):null;
    if(s.c.meter!=="Shared valve") return null;
    const v=s.valves[p.valve], members=s.plots.filter(q=>q.valve===p.valve);
    if(!v||v.verified!==true||!nonnegative(v.litres)||members.some(q=>!nonnegative(q.share))||Math.abs(members.reduce((a,q)=>a+Number(q.share),0)-100)>0.00001)return null;
    return v.litres*p.share/100000;
  }
  function valveSummary(s,id){
    const ps=s.plots.filter(p=>p.valve===id),v=s.valves[id];
    const sale=ps.length&&ps.every(p=>[p.a,p.b,p.reject].every(nonnegative))?ps.reduce((n,p)=>n+Number(p.a)+Number(p.b),0):null;
    const water=v?.verified&&nonnegative(v.litres)?v.litres/1000:null;
    return {sale,water,ratio:water>0&&sale!==null?sale/water:null};
  }
  function result(s,p){
    const c=s.c,water=applied(s,p),graded=[p.a,p.b,p.reject].every(nonnegative),sale=graded?Number(p.a)+Number(p.b):null;
    const rates=s.costs[p.name], ratesOK=fields.every(k=>nonnegative(rates[k]));
    const material=ratesOK&&nonnegative(p.rowM)?p.rowM*fields.reduce((sum,k)=>sum+Number(rates[k]),0):null;
    const margin=graded&&material!==null&&nonnegative(p.minutes)&&(water!==null||Number(c.waterCost)===0)?(p.a*c.priceA+p.b*c.priceB-material-p.minutes*c.wage/60-(water||0)*c.waterCost)/p.area:null;
    return {sale,total:graded?sale+Number(p.reject):null,water,ratio:water>0&&graded?sale/water:null,margin,material};
  }
  function compare(s,name,key){
    const diffs=[];
    for(const p of s.plots.filter(p=>p.name===name)){
      const control=s.plots.find(q=>q.block===p.block&&q.name.trim().toLowerCase()===s.c.usual.trim().toLowerCase());
      if(!control)continue;
      const x=result(s,p)[key], y=result(s,control)[key];
      if(x!==null&&y!==null)diffs.push(x-y);
    }
    const n=diffs.length,mean=n?diffs.reduce((a,b)=>a+b,0)/n:null;
    return {n,mean,sd:n>1?Math.sqrt(diffs.reduce((a,b)=>a+(b-mean)**2,0)/(n-1)):null,diffs};
  }
  function csv(rows){return rows.map(r=>r.map(x=>'"'+String(x??"").replaceAll('"','""')+'"').join(",")).join("\r\n")+"\r\n"}
  function readCSV(input){
    const rows=[];let row=[],v="",quoted=false;input=input.replace(/^\uFEFF/,"");
    for(let i=0;i<input.length;i++){const c=input[i];
      if(c==='"'){if(quoted&&input[i+1]==='"'){v+='"';i++}else quoted=!quoted}
      else if(!quoted&&c===','){row.push(v);v=""}
      else if(!quoted&&(c==='\n'||c==='\r')){if(c==='\r'&&input[i+1]==='\n')i++;row.push(v);rows.push(row);row=[];v=""}
      else v+=c;
    }
    if(quoted)throw Error("Unclosed CSV quote.");if(row.length||v)rows.push([...row,v]);return rows;
  }
  // Whole-notebook CSV carries configuration and provenance alongside each record.
  function pack(s){
    const rows=[["version","source","type","key","json"]];
    const add=(t,k,v)=>rows.push([1,s.source,t,k,JSON.stringify(v)]);
    add("config","field",s.c);
    for(const p of s.plots)add("plot",p.id,p);
    for(const [k,v] of Object.entries(s.valves))add("valve",k,v);
    for(const [k,v] of Object.entries(s.costs))add("cost",k,v);
    s.events.forEach((v,i)=>add("event",i,v));return csv(rows);
  }
  function unpack(input){
    const [header,...rows]=readCSV(input);
    if(header?.join()!=="version,source,type,key,json"||!rows.length)throw Error("Choose a Wool Ridge v1 notebook CSV.");
    const source=rows[0][1];if(!["SYNTHETIC","FIELD"].includes(source)||rows.some(r=>r.length!==5||r[0]!=="1"||r[1]!==source))throw Error("Mixed provenance or version.");
    const records=rows.map(r=>[r[2],r[3],JSON.parse(r[4])]);
    if(records.filter(r=>r[0]==="config").length!==1)throw Error("Expected one field configuration.");
    const s=plan(records.find(r=>r[0]==="config")[2],source==="SYNTHETIC");
    const seen=new Set();
    for(const [t,k,v] of records){
      if(seen.has(t+"|"+k))throw Error("Duplicate record.");seen.add(t+"|"+k);
      if(t==="plot"){
        const p=s.plots.find(q=>q.id===k);if(!p||["id","block","name","area","valve"].some(f=>p[f]!==v[f]))throw Error("Plot does not match the seeded design.");
        for(const f of ["a","b","reject","water","share","minutes","rowM"])if(v[f]!==""&&!nonnegative(v[f]))throw Error("Invalid plot value: "+f);
        if(!["L","mm","m³"].includes(v.unit)||typeof v.verified!=="boolean")throw Error("Invalid water record.");Object.assign(p,v);
      }else if(t==="cost"){if(!Object.hasOwn(s.costs,k)||!fields.every(f=>nonnegative(v[f])))throw Error("Invalid cost record.");s.costs[k]=v}
      else if(t==="valve"){if(!Object.hasOwn(s.valves,k)||(v.litres!==""&&!nonnegative(v.litres))||typeof v.verified!=="boolean")throw Error("Invalid valve record.");s.valves[k]=v}
      else if(t==="event"){if(!s.plots.some(p=>p.id===v.plot)||!v.date||!v.type)throw Error("Invalid event.");s.events.push(v)}
      else if(t!=="config")throw Error("Unknown record type.");
    }
    if(s.plots.some(p=>!seen.has("plot|"+p.id))||Object.keys(s.costs).some(k=>!seen.has("cost|"+k))||Object.keys(s.valves).some(k=>!seen.has("valve|"+k)))throw Error("Notebook is missing design records.");return s;
  }
  return {defaults,fields,volume,plan,demo,applied,valveSummary,result,compare,csv,pack,unpack};
})();
if(typeof module!=="undefined")module.exports=Ridge;

