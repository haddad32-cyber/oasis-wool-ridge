/* Original invented coordinates, values and outcomes. No partner observations. */
(function(root){
  const lib = typeof module !== "undefined" && module.exports ? require("./reference-core.js") : root.WoolReference;
  function fixture(){
    const plots=[lib.plotFields.join(",")], passes=[lib.passFields.join(",")];
    for(let block=0;block<4;block++) {
      for(let col=0;col<3;col++) {
        const id="S"+(block+1)+"-"+(col+1), w=500000+col*12, s=3300000+block*8;
        const geometry=[32636,w,s,w+10,s+6], observed=[32636,w+0.2,s+0.2,w+9.8,s+5.8];
        const idx=block*3+col, ndvi=[0.42,0.54,0.68,0.51,0.59,0.66,0.46,0.58,0.72,0.55,0.52,0.63][idx];
        const gradeA=[102,125,112,108,135,114,104,128,119,120,111,130][idx];
        if (idx===11) observed[3]=w+10.2;
        plots.push(["synthetic","synthetic-u1",id,"B"+(block+1),"2026-03-05","2026-05-12","synthetic-cal-1",0.1,...geometry,gradeA,20].join(","));
        passes.push(["synthetic","synthetic-u1",id,"2026-03-05","synthetic-cal-1","yes","observed_rectangle",0.15,0.08,...observed,ndvi].join(","));
      }
    }
    return {plots:plots.join("\n")+"\n",passes:passes.join("\n")+"\n"};
  }
  if(typeof module!=="undefined" && module.exports) module.exports=fixture;
  else root.woolReferenceFixture=fixture;
})(globalThis);
