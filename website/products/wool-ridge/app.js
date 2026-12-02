const $=id=>document.getElementById(id);
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt=x=>x==null?"—":Number(x).toLocaleString("en",{maximumFractionDigits:3});
const say=x=>$("status").textContent=x;
const key="oasis-wool-ridge-v1";
let s=Ridge.demo();
try{const old=localStorage.getItem(key);if(old)s=Ridge.unpack(old)}catch(e){say("Saved notebook unavailable: "+e.message)}
function persist(){try{localStorage.setItem(key,Ridge.pack(s));say("Notebook saved on this device.")}catch{say("Browser storage unavailable. Export your notebook CSV to keep this change.")}}
function download(name,body){const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([body],{type:"text/csv;charset=utf-8"}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function table(head,rows){return '<table><thead><tr>'+head.map(x=>'<th scope="col">'+esc(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join("")+'</tr>').join("")+'</tbody></table>'}
function control(id,label,value,type="text",options=[]){const attrs=' id="'+id+'"';return '<label>'+esc(label)+(type==="select"?'<select'+attrs+'>'+options.map(o=>'<option'+(o===value?' selected':'')+'>'+esc(o)+'</option>').join("")+'</select>':type==="check"?'<input type="checkbox"'+attrs+(value?' checked':'')+'>':'<input'+attrs+' type="'+type+'" '+(type==="number"?'min="0" step="any" ':'')+'value="'+esc(value)+'">')+'</label>'}
function val(id){const e=$(id);if(e.type==="checkbox")return e.checked;if(e.type==="number"&&(!e.checkValidity()||e.validity.badInput))throw Error("Check "+e.parentNode.textContent.trim());return e.value}
const setup={length:"Net field length (m)",width:"Net field width (m)",pitch:"Row pitch (m)",blocks:"Replicate blocks",seed:"Randomization seed",slope:"Block direction / slope",soil:"Soil texture and baseline",usual:"Usual mulch or bare soil",bare:"Bare control name",twin:"Twin band treatment",slit:"Slit strip treatment",irrigation:"Grower’s irrigation method",sequence:"Local planting and hilling sequence",meter:"Irrigation metering"};
const pf={rowM:"Measured planted row (m)",a:"Grade A (kg)",b:"Grade B (kg)",reject:"Rejected tubers (kg)",minutes:"Additional crew labour (min)",notes:"Reject causes, grade limits and residue"};
const pr={priceA:"Grade A (CU/kg)",priceB:"Grade B (CU/kg)",wage:"Labour (CU/hour)",waterCost:"Water (CU/m³)",hurdle:"Minimum margin gain (CU/m²)",minGain:"Minimum productivity gain (kg/m³)"};
const rates=["Cleaning","Fabrication / wool","Transport","Installation","Recovery","Field interference","Conventional cover"];
function experiment(){const d=Ridge.demo(),p=d.plots.find(p=>p.block===2&&p.name===$("design").value),r=Ridge.result(d,p),gross=$("lens").value==="Gross harvest";
  const values=[[fmt(gross?r.total:r.sale)+" kg",gross?"Lifted, all grades":"Saleable, grades A + B"],[fmt(r.water)+" m³","Applied irrigation"],[fmt(gross?r.total/r.water:r.ratio),gross?"Gross kg/m³":"Marketable kg/m³"],[fmt(r.margin),"Margin, CU/m²"]];
  $("metrics").innerHTML=values.map(([v,l])=>'<div class="metric"><strong>'+v+'</strong><span>'+l+'</span></div>').join("");
  $("explain").textContent=p.name+" yielded "+r.total+" kg. Grading removed "+p.reject+" kg, leaving "+r.sale+" kg from 2,000 L. The margin includes "+p.minutes+" crew minutes and "+fmt(r.material)+" CU of row costs. Straw returned 19 marketable kg/m³ in this block."}
$("design").onchange=$("lens").onchange=experiment;experiment();
function renderPlot(){const p=s.plots.find(q=>q.id===$("plot").value)||s.plots[0];const water=s.c.meter==="Plot meter"?control("pwater","Verified seasonal application",p.water,"number")+control("punit","Application unit",p.unit,"select",["L","mm","m³"])+control("pverified","Application volume verified",p.verified,"check"):s.c.meter==="Shared valve"?control("pshare","Measured share of valve delivery (%)",p.share,"number"):"";
  $("plotFields").innerHTML=Object.entries(pf).map(([k,l])=>control("p"+k,l,p[k],k==="notes"?"text":"number")).join("")+water}
const heads=["Plot","Block","Cover","Valve","Area m²","A kg","B kg","Reject kg","Saleable kg","Total kg","Saleable kg/m²","Total kg/m²","Applied m³","Marketable kg/m³","Crew min","Row costs CU","Margin CU/m²"];
// On-screen order: plot, cover and the two decision results first (CSV export keeps the heads order).
const shown=[0,2,13,16,1,3,4,5,6,7,8,9,10,11,12,14,15];
function resrows(){return s.plots.map(p=>{const r=Ridge.result(s,p);return [p.id,p.block,p.name,p.valve,p.area,p.a,p.b,p.reject,r.sale,r.total,r.sale==null?null:r.sale/p.area,r.total==null?null:r.total/p.area,r.water,r.ratio,p.minutes,r.material,r.margin]})}
function render(){
  $("origin").textContent=s.source==="SYNTHETIC"?"SYNTHETIC TRIAL":"FIELD NOTEBOOK";
  $("setupFields").innerHTML=Object.entries(setup).map(([k,l])=>control("c"+k,l,s.c[k],k==="meter"?"select":["length","width","pitch","blocks"].includes(k)?"number":"text",["Plot meter","Shared valve","No verified meter"])).join("");
  $("geometry").textContent=s.source+" · "+s.c.length+" × "+s.c.width+" m · "+s.c.blocks+" blocks · seed "+s.c.seed+". Within each block, labels run across the width from the marked field origin. Each cell is "+fmt(s.plots[0].area)+" m².";
  $("map").innerHTML=Array.from({length:+s.c.blocks},(_,i)=>'<div class="maprow">'+s.plots.filter(p=>p.block===i+1).map(p=>'<div class="plot"><b>'+esc(p.id)+'</b><br>'+esc(p.name)+'<br>'+esc(p.valve)+'</div>').join("")+'</div>').join("");
  const selected=$("plot").value,options=s.plots.map(p=>'<option value="'+p.id+'">'+p.id+' · '+esc(p.name)+'</option>').join("");
  $("plot").innerHTML=$("eventPlot").innerHTML=options;if(s.plots.some(p=>p.id===selected))$("plot").value=selected;renderPlot();
  $("valves").innerHTML=s.c.meter==="Shared valve"?'<p>Enter each valve total once. Plot shares must come from an independent catch or flow survey and sum to 100% per valve. Blank shares keep the water ratio unavailable.</p><div class="form">'+Object.entries(s.valves).map(([v,o])=>control("w"+v,v+" seasonal total (L)",o.litres,"number")+control("v"+v,v+" total verified",o.verified,"check")).join("")+'</div><button id="saveValves">Save valve totals</button>':s.c.meter==="No verified meter"?"<p>Water productivity unavailable. Continue recording grades, area and costs.</p>":"";
  if($("saveValves"))$("saveValves").onclick=guard(()=>{const changes=Object.fromEntries(Object.keys(s.valves).map(v=>[v,{litres:val("w"+v),verified:val("v"+v)}]));s.valves=changes;commit()});
  $("prices").innerHTML=Object.entries(pr).map(([k,l])=>control("rate"+k,l,s.c[k],"number")).join("");
  $("costs").innerHTML=Object.keys(s.costs).map((n,i)=>{const sum=Ridge.fields.reduce((t,k)=>t+Number(s.costs[n][k]),0);return '<details><summary>'+esc(n)+' · '+fmt(sum)+' CU/m · '+fmt(sum*10000/s.c.pitch)+' CU/ha</summary><div class="form">'+Ridge.fields.map((k,j)=>control("cost"+i+"_"+k,rates[j]+" (CU/m)",s.costs[n][k],"number")).join("")+'</div></details>'}).join("");
  $("events").innerHTML=table(["Date","Plot","Event","Observation"],s.events.map(e=>[e.date,e.plot,e.type,e.note]));
  $("results").innerHTML=table(shown.map(i=>heads[i]),resrows().map(r=>shown.map(i=>r[i]).map(v=>v===""||v===null?"—":typeof v==="number"?fmt(v):v)));
  $("valveResults").innerHTML=s.c.meter==="Shared valve"?"<h3>Whole-valve totals across all covers</h3><p>Each meter enters once. A mixed-cover valve measures combined productivity. Leave treatment-specific water ratios empty until delivery shares are verified.</p>"+table(["Valve","Marketable kg","Metered m³","Combined kg/m³"],Object.keys(s.valves).map(id=>{const v=Ridge.valveSummary(s,id);return [id,fmt(v.sale),fmt(v.water),fmt(v.ratio)]})):"";
  $("comparison").innerHTML=[s.c.twin,s.c.slit].map(n=>{
    const q=Ridge.compare(s,n.trim(),"ratio"),m=Ridge.compare(s,n.trim(),"margin");
    const full=q.n===+s.c.blocks&&m.n===+s.c.blocks&&q.n>=2;
    const verdict=!full?"Collect complete paired measurements":q.mean>s.c.minGain&&m.mean>s.c.hurdle?"Clears entered thresholds on the sample means":"Below the grower’s decision threshold";
    return '<h3>'+esc(n)+'</h3><p><b>'+verdict+'</b></p>'+table(["Paired metric","Mean difference","Between-block SD","Paired blocks"],[["Marketable kg/m³",fmt(q.mean),fmt(q.sd),q.n],["Margin CU/m²",fmt(m.mean),fmt(m.sd),m.n]])}).join("")+'<p>Differences are strip minus usual practice in the same block. SD describes variation among paired differences. A shared valve supplies one irrigation unit. Only verified delivery fractions support descriptive plot ratios. Independent valve-level replication is needed to test irrigation schedules.</p>'}
function commit(){persist();render()}
function guard(fn){return async e=>{try{await fn(e)}catch(err){say(err.message)}}}
$("config").onsubmit=guard(e=>{e.preventDefault();const c={...s.c};for(const k of Object.keys(setup))c[k]=val("c"+k);const fresh=Ridge.plan(c);if(!confirm("Replace this notebook with a blank field trial? Export first to keep a copy."))return;s=fresh;commit();$("layout").open=true});
$("savePlot").onclick=guard(()=>{const p=s.plots.find(q=>q.id===$("plot").value),updates={};for(const k of [...Object.keys(pf),"water","unit","verified","share"])if($("p"+k))updates[k]=val("p"+k);if(updates.share>100)throw Error("A valve share cannot exceed 100%.");Object.assign(p,updates);commit()});
$("plot").onchange=renderPlot;
$("saveCosts").onclick=guard(()=>{const c={...s.c},costs={};for(const k of Object.keys(pr))c[k]=val("rate"+k);Ridge.plan(c);Object.keys(s.costs).forEach((n,i)=>{costs[n]={};for(const k of Ridge.fields){const v=val("cost"+i+"_"+k);if(v==="")throw Error("Enter zero for unused cost rates.");costs[n][k]=v}});s.c=c;s.costs=costs;commit()});
$("eventType").innerHTML=["Planting","Emergence","Hilling","Heat event","Irrigation and meter check","Rain","Mulch movement","Grading","Harvest","Residue and integrity","Shading / amendment","Other"].map(x=>'<option>'+x+'</option>').join("");
$("eventForm").onsubmit=guard(e=>{e.preventDefault();s.events.push({date:val("eventDate"),plot:val("eventPlot"),type:val("eventType"),note:val("eventNote")});$("eventNote").value="";commit()});
$("export").onclick=()=>download(s.source+"-notebook-v1.csv",Ridge.pack(s));
$("resultsCsv").onclick=()=>download(s.source+"-results-v1.csv",Ridge.csv([["Source",...heads],...resrows().map(r=>[s.source,...r])]));
$("import").onchange=guard(async e=>{const f=e.target.files[0];if(!f)return;const fresh=Ridge.unpack(await f.text());if(confirm("Replace this notebook with the imported CSV?")){s=fresh;commit()}e.target.value=""});
$("printmap").onclick=()=>{document.body.classList.add("mapprint");window.print()};window.onafterprint=()=>document.body.classList.remove("mapprint");render();

