// Every camp window (vendors, visitors, stations) must leave room to tap outside it on phones, and that tap must close it.
// Run: node test/closeout.js
const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch();
for(const dev of ['iPhone 13','iPhone 13 landscape','iPhone SE']){
const ctx=await b.newContext({...devices[dev]});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+require('path').join(__dirname,'..','index.html'));
await pg.evaluate("localStorage.clear();localStorage.setItem('deepdelve_settings',JSON.stringify({fsStart:0,hinted:1}))");await pg.reload();await pg.waitForTimeout(500);
await pg.click('[data-cmd=newslot]');await pg.waitForTimeout(600);await pg.evaluate('hideAll();enterCamp("hi",true)');await pg.waitForTimeout(800);
const res=[];
const ns=await pg.evaluate("G.npcs?G.npcs.length:(window.CAMP_NPCS||[]).length");
const list=await pg.evaluate(`(()=>{const out=[];const N=G.npcs||[];N.forEach((n,i)=>out.push([i,n.k]));return out})()`);
for(const [i,k] of list){
  await pg.evaluate(`(()=>{const n=G.npcs[${i}];hideAll();interact(n)})()`);await pg.waitForTimeout(450);
  const o=await pg.evaluate("(()=>{const o=document.querySelector('.ov.show');if(!o)return null;const b=o.querySelector('.box').getBoundingClientRect();return{id:o.id,l:b.left,t:b.top,w:b.width,h:b.height,W:innerWidth,H:innerHeight}})()");
  if(!o){res.push([k,'no overlay']);continue}
  const x=o.l>20?5:null,y=o.t>20?5:(o.t+o.h<o.H-20?o.H-5:null);
  if(x!==null)await (false?pg.mouse.click(x,o.H/2):pg.touchscreen.tap(x,o.H/2));else if(y!==null)await (false?pg.mouse.click(o.W/2,y):pg.touchscreen.tap(o.W/2,y));
  await pg.waitForTimeout(250);
  const still=await pg.evaluate("(document.querySelector('.ov.show')||{}).id||''");
  res.push([k,o.id,Math.round(o.w)+'x'+Math.round(o.h)+' in '+o.W+'x'+o.H,x===null&&y===null?'NO OUTSIDE AREA':(still?'STILL OPEN '+still:'closed')])}
const bad=res.filter(r=>r[1]!=='no overlay'&&r[3]!=='closed');console.log(dev,bad.length?'FAIL '+JSON.stringify(bad):'PASS all '+res.length+' windows close on a tap outside',errs.length?errs:'');if(bad.length||errs.length)process.exitCode=1;await ctx.close()}
await b.close()})();
