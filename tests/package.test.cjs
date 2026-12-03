const test=require("node:test"), assert=require("node:assert/strict"), fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,"../website/products/wool-ridge"),R=require(path.join(root,"trial.js"));
test("every bundled page has existing local links, assets and downloads",()=>{
 for(const file of fs.readdirSync(root,{recursive:true}).filter(x=>x.endsWith(".html"))){
  const html=fs.readFileSync(path.join(root,file),"utf8");
  for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
   if(/^(?:https?:|mailto:)/.test(url))continue;
   if(url.startsWith("/"))continue; // shared site header, footer and styles come from the main oasisagritech.org Worker
   const [p,anchor]=url.split("#"),target=p?path.resolve(root,path.dirname(file),p):path.join(root,file);
   assert.ok(fs.existsSync(target),file+" -> "+url);
   if(anchor)assert.ok(fs.readFileSync(target,"utf8").includes('id="'+anchor+'"'),url);
  }
 }
});
test("versioned example reproduces from source",()=>{
 assert.equal(fs.readFileSync(path.join(root,"examples/synthetic-v1.csv"),"utf8"),R.pack(R.demo()));
});
test("a mixed valve gives combined productivity even without per-plot allocation",()=>{
 const s=R.plan({meter:"Shared valve"});const plots=s.plots.filter(p=>p.valve==="V1");
 s.valves.V1={verified:true,litres:4000};plots.forEach(p=>Object.assign(p,{a:8,b:2,reject:1}));
 assert.deepEqual(R.valveSummary(s,"V1"),{sale:40,water:4,ratio:10});
 assert.equal(R.result(s,plots[0]).ratio,null);plots[0].a="";assert.equal(R.valveSummary(s,"V1").ratio,null);
});
