'use strict';
const el = id=>document.getElementById(id);
let current=null;
function refresh(){
  const d=Object.fromEntries(Object.keys(WoolPattern.defaults).map(k=>[k,el(k).valueAsNumber]));
  const variant=el('variant').value;
  try{
    const drawing=WoolPattern.svg(d,variant);
    el('drawing').innerHTML=drawing;
    el('dimensions').textContent=variant==='bands'?'Each band is '+((d.crown-d.clearance)/2)+' × '+d.length+' mm. The continuous central lane is '+d.clearance+' mm wide.':'Cut a '+d.crown+' × '+d.length+' mm web. Open '+d.clearance+' mm circles at '+d.pitch+' mm intervals with a slit to the right edge.';
    el('error').textContent='';
    el('tiles').innerHTML=WoolPattern.tiles(d,variant);
    current={drawing,variant};
  }catch(e){el('error').textContent=e.message;el('drawing').replaceChildren();el('dimensions').textContent='';el('tiles').replaceChildren();current=null;}
  el('print').disabled=el('download').disabled=!current;
}
el('config').addEventListener('input',refresh);
el('print').addEventListener('click',()=>{document.body.classList.add('printing-pattern');window.print();});
window.addEventListener('afterprint',()=>document.body.classList.remove('printing-pattern'));
el('download').addEventListener('click',()=>{
  if(!current)return;
  const url=URL.createObjectURL(new Blob([current.drawing],{type:'image/svg+xml'}));
  const a=document.createElement('a');a.href=url;a.download='wool-ridge-'+current.variant+'-mm.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
refresh();
