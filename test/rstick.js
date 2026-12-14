// The right touch stick must turn and look exactly as much as dragging the view by the same distance.
// Real touch events through CDP on a phone. Run: node test/rstick.js
const {chromium,devices}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+path.join(__dirname,'..','index.html'));
await pg.evaluate("localStorage.clear();localStorage.setItem('deepdelve_settings',JSON.stringify({fsStart:0,hinted:1}))");await pg.reload();await pg.waitForTimeout(500);
await pg.tap('[data-cmd=newslot]');await pg.waitForTimeout(600);await pg.evaluate('hideAll();startRun(1);G.mons=[]');await pg.waitForTimeout(600);
const cdp=await ctx.newCDPSession(pg);let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const drag=async(x,y,dx,dy)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=10;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*i/10,y:y+dy*i/10}]});await pg.waitForTimeout(16)}
  const r=await pg.evaluate('[G.P.a,G.P.pitch]');await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await pg.waitForTimeout(100);return r};
const c=await pg.evaluate("(()=>{const b=$('rstick').getBoundingClientRect();return{x:b.left+b.width/2,y:b.top+b.height/2}})()");
const st=async()=>pg.evaluate('[G.P.a,G.P.pitch]');
let s0=await st();let s1=await drag(c.x-20,c.y+20,40,-30);const stick=[s1[0]-s0[0],s1[1]-s0[1]];
await pg.evaluate('G.P.lr=0;G.P.pitch=0');await pg.waitForTimeout(100);
s0=await st();s1=await drag(200,300,40,-30);const view=[s1[0]-s0[0],s1[1]-s0[1]];
ok(Math.abs(stick[0]-view[0])<.04&&stick[0]>.1,'the right stick turns as much as a view drag (the view ignores its first 8 px, a tap; '+stick[0].toFixed(3)+' vs '+view[0].toFixed(3)+' rad)');
ok(Math.abs(stick[1]-view[1])<.03&&stick[1]>.05,'and looks up as much ('+stick[1].toFixed(3)+' vs '+view[1].toFixed(3)+')');
// held out past the rim it keeps turning
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:c.x,y:c.y}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:c.x+80,y:c.y}]});
const a1=(await st())[0];await pg.waitForTimeout(500);const a2=(await st())[0];await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
ok(a2-a1>.3,'held past the rim it keeps turning ('+(a2-a1).toFixed(2)+' rad in 0.5 s)');
ok(!errs.length,'no JavaScript errors '+errs.join(' | '));
await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
