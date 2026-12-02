/* Dimensions are millimetres on the flattened ridge crown. */
(function (root) {
  'use strict';
  const defaults = {crown: 300, clearance: 70, drip: 20, anchor: 400, pitch: 300, first: 150, length: 600};
  const ranges = {crown:[100,800], clearance:[20,250], drip:[-400,400], anchor:[100,2000], pitch:[80,800], first:[20,800], length:[200,2000]};
  function check(d) {
    for (const [name,[low,high]] of Object.entries(ranges)) {
      if (!Number.isInteger(d[name]) || d[name]<low || d[name]>high) throw Error(name+' must be a whole number from '+low+' to '+high+' mm.');
    }
    if ((d.crown-d.clearance)/2<30) throw Error('Leave at least 30 mm of wool on each shoulder for the proposed edge fixing.');
    if (Math.abs(d.drip)>d.crown/2-5) throw Error('The drip line falls outside the usable crown.');
    if (d.pitch<=d.clearance+20) throw Error('Allow a bridge of at least 20 mm between adjacent stem openings.');
    if (d.first<d.clearance/2+5 || d.first+d.clearance/2+5>d.length) throw Error('Place the first complete opening inside this strip.');
    const last=d.first+Math.floor((d.length-d.first)/d.pitch)*d.pitch;
    if (last+d.clearance/2>d.length-5 || last+d.pitch-d.clearance/2<d.length+5) throw Error('Change the strip length so its end clears the nearest stem opening by 5 mm.');
  }
  const line=(x1,y1,x2,y2,style='')=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" '+style+'/>';
  const box=(x,y,w,h)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"/>';
  function marks(d,variant) {
    check(d);
    if (!['bands','slit'].includes(variant)) throw Error('Unknown pattern.');
    const half=(d.crown-d.clearance)/2;
    let outlines=variant==='bands'?box(0,0,half,d.length)+box(d.crown-half,0,half,d.length):box(0,0,d.crown,d.length);
    if(variant==='slit') for(let y=d.first;y<d.length;y+=d.pitch){
      outlines+='<circle cx="'+d.crown/2+'" cy="'+y+'" r="'+d.clearance/2+'"/>'+line(d.crown/2+d.clearance/2,y,d.crown,y);
    }
    let anchors='';
    // Edge ballast or removable pegs. Symbols are location marks, never punch holes.
    const positions=[25];
    for(let y=25+d.anchor;y<d.length-25;y+=d.anchor) positions.push(y);
    if(positions.at(-1)!==d.length-25)positions.push(d.length-25);
    for(const y of positions)for(const x of [12,d.crown-12]) anchors+=line(x-3,y-3,x+3,y+3)+line(x-3,y+3,x+3,y-3);
    return '<g fill="none" stroke="#273e2e" stroke-width="1">'+outlines+'</g><g stroke="#a14a05" stroke-width="1.2">'+anchors+'</g><g stroke="#11637b" fill="none" stroke-width="1" stroke-dasharray="6 3">'+line(d.crown/2+d.drip,0,d.crown/2+d.drip,d.length)+'</g>';
  }
  function svg(d,variant) {
    return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+(variant==='bands'?'Twin bands':'Slit strip')+' full-size cutting pattern" width="'+(d.crown+12)+'mm" height="'+(d.length+12)+'mm" viewBox="-6 -6 '+(d.crown+12)+' '+(d.length+12)+'">'+marks(d,variant)+'</svg>';
  }
  function tiles(d,variant) {
    const content=marks(d,variant), width=180, height=235;
    const cols=Math.ceil((d.crown+8)/width), rows=Math.ceil((d.length+8)/height);
    const pages=[];
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
      const caption=(variant==='bands'?'Twin bands':'Slit strip')+' · row '+(row+1)+' of '+rows+' · column '+(col+1)+' of '+cols;
      pages.push('<section class="tile"><b>Wool Ridge / '+caption+'</b><div>Measure the 50 mm bar. Trim at the frame. Butt adjacent frames edge to edge.</div><svg width="180mm" height="235mm" viewBox="'+(col*width-4)+' '+(row*height-4)+' '+width+' '+height+'" xmlns="http://www.w3.org/2000/svg">'+content+'</svg><span class="scale"></span> 50 mm · solid cut / dashed drip / crosses fixing</section>');
    }
    return pages.join('');
  }
  const api={defaults,check,marks,svg,tiles};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.WoolPattern=api;
})(globalThis);
