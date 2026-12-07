// Turn-based check: real key presses and taps, then a bot plays from floor 1.
// Usage: node test/turnbased.js [seconds]   (uses the Playwright that ships with Node; no install step here)
const {chromium}=require('playwright');
const path=require('path');
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const secs=+(process.argv[2]||90);
let fails=0;const ok=(c,msg)=>{console.log((c?'PASS ':'FAIL ')+msg);if(!c)fails++};
(async()=>{
  const b=await chromium.launch();
  const pg=await b.newPage({viewport:{width:800,height:600}});
  const errors=[];pg.on('pageerror',e=>errors.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await pg.goto(GAME);
  await pg.evaluate("localStorage.clear();localStorage.setItem('deepdelve_settings',JSON.stringify({res:'retro',fsStart:0}))");
  await pg.reload();await pg.waitForTimeout(400);
  await pg.click('[data-cmd=newslot]');await pg.waitForTimeout(600);
  await pg.evaluate('hideAll();startRun(1);G.mons.forEach(m=>{m.sleep=1;m.awake=false})');await pg.waitForTimeout(300);
  ok(await pg.evaluate('TB()'),'turn-based is the default');
  // a quarter turn with a real key: free (no turn passes), glides to the exact angle
  let s=await pg.evaluate('({dir:G.P.dir,turn:G.turn})');
  await pg.keyboard.press('ArrowRight');await pg.waitForTimeout(900);
  let t=await pg.evaluate('({dir:G.P.dir,turn:G.turn,a:G.P.a,ta:G.P.ta})');
  ok(t.dir===(s.dir+1)%4&&t.turn===s.turn&&Math.abs(t.a-t.ta)<1e-6,'ArrowRight turns 90 degrees and costs no turn');
  // find a free tile ahead (turn until one is open), then a real W press steps one tile and passes one turn
  for(let i=0;i<4;i++){const open=await pg.evaluate('!solid(cell(G.P.x+DX[G.P.dir],G.P.y+DY[G.P.dir]))&&!monAt(G.P.x+DX[G.P.dir],G.P.y+DY[G.P.dir])');if(open)break;await pg.keyboard.press('ArrowLeft');await pg.waitForTimeout(300)}
  s=await pg.evaluate('({x:G.P.x,y:G.P.y,turn:G.turn,dir:G.P.dir})');
  await pg.keyboard.press('w');await pg.waitForTimeout(1000);
  t=await pg.evaluate('({x:G.P.x,y:G.P.y,turn:G.turn,px:G.P.px,py:G.P.py})');
  ok(Math.abs(t.x-s.x)+Math.abs(t.y-s.y)===1&&t.turn===s.turn+1&&Math.abs(t.px-t.x-.5)<1e-6&&Math.abs(t.py-t.y-.5)<1e-6,'W steps exactly one tile, passes one turn, ends centred'+(fails?'':' ')+JSON.stringify({s,t}));
  // a slow press (key down ~250 ms) is still one step; holding keeps walking
  {const free=async()=>{for(let i=0;i<4;i++){const n=await pg.evaluate('(()=>{const P=G.P;let k=0;for(let i=1;i<=4;i++){const x=P.x+DX[P.dir]*i,y=P.y+DY[P.dir]*i;if(solid(cell(x,y))||monAt(x,y))break;k=i}return k})()');if(n>=3)return true;await pg.keyboard.press('ArrowLeft');await pg.waitForTimeout(800)}return false};
   if(await free()){const a=await pg.evaluate('G.turn');await pg.keyboard.down('w');await pg.waitForTimeout(250);await pg.keyboard.up('w');await pg.waitForTimeout(900);
     const b=await pg.evaluate('G.turn');ok(b===a+1,'a slow 250 ms press is exactly one step ('+(b-a)+')')}
   if(await free()){const a=await pg.evaluate('G.turn');await pg.keyboard.down('w');await pg.waitForTimeout(900);await pg.keyboard.up('w');await pg.waitForTimeout(500);
     const b=await pg.evaluate('G.turn');ok(b>=a+2,'holding W keeps walking ('+(b-a)+' steps)')}}
  // no strafing: A turns left; walking bobs the view, turning doesn't, and the bob settles to zero
  {const d0=await pg.evaluate('G.P.dir'),x0=await pg.evaluate('G.P.x+","+G.P.y');await pg.keyboard.press('a');await pg.waitForTimeout(900);
   const d1=await pg.evaluate('G.P.dir'),x1=await pg.evaluate('G.P.x+","+G.P.y');ok(d1===(d0+3)%4&&x0===x1,'A turns left (no strafing)');
   ok((await pg.evaluate('document.querySelectorAll("#dpad button").length'))===4,'the arrow pad has 4 buttons (turn, forward, turn, back)');
   {const s0=await pg.evaluate('!!G.P.sneak');await pg.keyboard.press('2');await pg.waitForTimeout(200);const s1=await pg.evaluate('[!!G.P.sneak,!!document.querySelector("#hotbar .hs.on")]');ok(s1[0]!==s0&&s1[1]===s1[0],'hotbar key 2 toggles sneak and lights its slot');await pg.keyboard.press('2');await pg.waitForTimeout(200)}
   for(let i=0;i<4;i++){if(await pg.evaluate('!solid(cell(G.P.x+DX[G.P.dir],G.P.y+DY[G.P.dir]))&&!monAt(G.P.x+DX[G.P.dir],G.P.y+DY[G.P.dir])'))break;await pg.keyboard.press('ArrowLeft');await pg.waitForTimeout(800)}
   const sw=[];await pg.keyboard.press('w');let mx=0;for(let i=0;i<12;i++){await pg.waitForTimeout(30);mx=Math.max(mx,await pg.evaluate('TBS.bobY'));sw.push(await pg.evaluate('TBS.sway'))}
   await pg.waitForTimeout(900);for(let i=0;i<4;i++){if(await pg.evaluate('!solid(cell(G.P.x+DX[G.P.dir],G.P.y+DY[G.P.dir]))&&!monAt(G.P.x+DX[G.P.dir],G.P.y+DY[G.P.dir])'))break;await pg.keyboard.press('ArrowLeft');await pg.waitForTimeout(800)}
   await pg.keyboard.press('w');for(let i=0;i<12;i++){await pg.waitForTimeout(30);sw.push(await pg.evaluate('TBS.sway'))}
   const a1=sw.slice(0,12),a2=sw.slice(12),side=x=>x.reduce((m,v)=>Math.abs(v)>Math.abs(m)?v:m,0);
   ok(side(a1)*side(a2)<0&&Math.abs(side(a1))>.01,'consecutive steps sway to opposite sides ('+side(a1).toFixed(3)+', '+side(a2).toFixed(3)+')')
   await pg.waitForTimeout(900);const rest=await pg.evaluate('TBS.bobY');ok(mx>.006&&rest<.001,'a step bobs the view and settles ('+mx.toFixed(4)+' -> '+rest.toFixed(4)+')')}
  // the world does not move while you stand still
  s=await pg.evaluate('G.turn');await pg.waitForTimeout(1500);t=await pg.evaluate('G.turn');
  ok(s===t,'standing still passes no turns');
  // two quick taps during one glide both happen (the second is queued)
  s=await pg.evaluate('G.P.dir');await pg.keyboard.press('ArrowRight');await pg.waitForTimeout(30);await pg.keyboard.press('ArrowRight');await pg.waitForTimeout(1300);
  t=await pg.evaluate('G.P.dir');ok(t===(s+2)%4,'a tap during a glide is queued, not lost');
  // a monster in front: attack passes a turn and the monster answers
  const r=await pg.evaluate(`(()=>{const P=G.P;let d=-1;for(let k=0;k<4;k++)if(!solid(cell(P.x+DX[k],P.y+DY[k]))){d=k;break}
    const m=G.mons.find(m=>!m.boss);G.mons=[m];m.x=P.x+DX[d];m.y=P.y+DY[d];m.vx=m.x;m.vy=m.y;m.awake=true;m.sleep=0;m.hp=999;m.maxhp=999;
    P.dir=d;P.a=P.ta=d*Math.PI/2;P.hp=999;const t0=G.turn,h0=P.hp;ACT.atk();return{t0,t1:G.turn,hit:m.hp<999,hurt:P.hp<h0,atk:!!m.atkT}})()`);
  ok(r.t1===r.t0+1,'ATTACK passes one turn');
  await pg.waitForTimeout(500);{const t0=await pg.evaluate('G.turn');await pg.evaluate("document.querySelector('#iwpn .hb').click()");await pg.waitForTimeout(300);
   const t=await pg.evaluate("[G.turn,!!document.querySelector('.ov.show')]");ok(t[0]===t0+1&&!t[1],'tapping the weapon box attacks (no hero screen)')}ok(r.atk,'the adjacent monster takes its turn (attacks back)');
  // swipe on the view: left swipe turns left
  await pg.waitForTimeout(400);s=await pg.evaluate('G.P.dir');
  await pg.mouse.move(500,300);await pg.mouse.down();await pg.mouse.move(420,300,{steps:4});await pg.mouse.move(340,302,{steps:4});await pg.mouse.up();await pg.waitForTimeout(900);
  t=await pg.evaluate('G.P.dir');ok(t===(s+3)%4,'swiping left turns left');
  // monsters chase on the grid: wake one far away and check it closes in by one tile per step
  // the bot run
  await pg.evaluate('hideAll();startRun(1)');await pg.waitForTimeout(300);
  await pg.addScriptTag({path:path.join(__dirname,'tbbot.js')});
  for(let i=0;i<Math.max(1,secs/5|0);i++){
    await pg.waitForTimeout(5000);
    const st=await pg.evaluate('[BOT.on,G&&G.depth,G&&G.P.hp,G&&G.kills,H&&H.lvl,H&&H.potions,G&&G.turn,BOT.acts]');
    console.log(`${String((i+1)*5).padStart(4)}s alive=${st[0]} floor=${st[1]} hp=${st[2]} kills=${st[3]} lvl=${st[4]} potions=${st[5]} turn=${st[6]} actions=${st[7]}`);
    if(!st[0])break}
  console.log(JSON.stringify(await pg.evaluate('BOT.log')));
  ok(errors.length===0,'no JavaScript errors'+(errors.length?': '+errors.slice(0,5).join(' | '):''));
  await b.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0);
})();
