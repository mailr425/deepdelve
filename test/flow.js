// Flow-mode check (the default since v0.36): time moves only when you move or act, sneak costs, the secondary
// button, the pack menu pages, the first-time hint, then a bot plays from floor 1.
// Usage: node test/flow.js [seconds]   (uses the Playwright that ships with Node; no install step here)
const {chromium}=require('playwright');
const path=require('path');
const GAME='file://'+path.resolve(__dirname,'..','index.html');
const secs=+(process.argv[2]||60);
let fails=0;const ok=(c,msg)=>{console.log((c?'PASS ':'FAIL ')+msg);if(!c)fails++};
(async()=>{
  const b=await chromium.launch();
  const pg=await b.newPage({viewport:{width:800,height:600}});
  const errors=[];pg.on('pageerror',e=>errors.push(String(e)));pg.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await pg.goto(GAME);
  // an old save's settings: the retired grid mode becomes flow
  await pg.evaluate("localStorage.clear();localStorage.setItem('deepdelve_settings',JSON.stringify({res:'retro',fsStart:0,mode:'turn',pad:1,invy:1}))");
  await pg.reload();await pg.waitForTimeout(400);
  ok(await pg.evaluate("SET.mode==='flow'&&FLOW()&&SET.pad===undefined&&SET.invy===undefined"),'old turn-based settings load as flow');
  await pg.click('[data-cmd=newslot]');await pg.waitForTimeout(600);
  await pg.evaluate('hideAll();startRun(1);G.mons.forEach(m=>{m.sleep=1;m.awake=false})');await pg.waitForTimeout(300);
  ok(await pg.evaluate("document.body.classList.contains('hint')"),'the first-time hint shows');
  // standing still: the world clock stops
  let s=await pg.evaluate('[WT,G.turn]');await pg.waitForTimeout(1200);let t=await pg.evaluate('[WT,G.turn]');
  ok(s[0]===t[0]&&s[1]===t[1],'standing still freezes the world');
  // turning is free
  s=await pg.evaluate('[WT,G.P.a]');await pg.keyboard.down('ArrowRight');await pg.waitForTimeout(500);await pg.keyboard.up('ArrowRight');
  t=await pg.evaluate('[WT,G.P.a]');ok(t[0]===s[0]&&Math.abs(t[1]-s[1])>.05,'turning costs no time ('+(t[0]-s[0])+' ms, '+(t[1]-s[1]).toFixed(2)+' rad)');
  await pg.keyboard.down('d');await pg.waitForTimeout(300);await pg.keyboard.up('d');
  ok(await pg.evaluate('[WT,G.P.a]').then(q=>q[0]===t[0]&&q[1]>t[1]+.1),'D turns (no strafing)');
  // the left stick strafes by default (Options can make it turn); the right stick turns and looks
  {const st=await pg.evaluate(`(()=>{const P=G.P;G.mons=[];const a0=P.a,x0=P.px,y0=P.py,w0=WT;IN.sx=1;let now=2e7;for(let i=0;i<20;i++){now+=1000/60;rtUpdate(1/60,now)}IN.sx=0;
     const side=(P.px-x0)*Math.cos(P.a)+(P.py-y0)*Math.sin(P.a),r={def:SET.lstick,da:P.a-a0,side,dw:WT-w0};
     SET.lstick='turn';const a1=P.a;IN.sx=1;for(let i=0;i<20;i++){now+=1000/60;rtUpdate(1/60,now)}IN.sx=0;r.turned=P.a-a1;SET.lstick='strafe';
     const a2=P.a;IN.rx=1;for(let i=0;i<20;i++){now+=1000/60;rtUpdate(1/60,now)}IN.rx=0;r.rturn=P.a-a2;P.lr=0;return r})()`);
   ok(st.def==='strafe'&&st.da===0&&(st.side>.05||st.side===0&&st.dw===0),'the left stick strafes by default ('+st.side.toFixed(3)+' tiles sideways, '+st.dw.toFixed(0)+' ms)');
   ok(st.turned>.1,'with Left stick set to TURN it turns');
   ok(st.rturn>.1,'holding the right stick past its rim keeps turning');}
  // walking passes time at the real rate; sneaking walks at half speed, so twice the time per tile (fixed 60 fps inside the page)
  const walk=await pg.evaluate(`(()=>{const P=G.P;G.mons=[];let best=0,bd=0;for(let d=0;d<4;d++){let k=0;while(k<20&&!solid(cell(P.x+DX[d]*(k+1),P.y+DY[d]*(k+1))))k++;if(k>best){best=k;bd=d}}
    const run=(sn)=>{syncPos(true);P.dir=bd;P.a=bd*Math.PI/2;P.sneak=sn;const x=P.px,y=P.py,w=WT;KEYS.add('w');let now=1e7;
      for(let i=0;i<30;i++){rtUpdate(1/60,now);now+=1000/60}KEYS.delete('w');const d=Math.hypot(P.px-x,P.py-y);P.x=Math.floor(x);P.y=Math.floor(y);return{d,w:WT-w}};
    const a=run(false),c=run(true);P.sneak=false;syncPos(true);return{best,a,c}})()`);
  ok(walk.best<2||(Math.abs(walk.a.w-500)<20&&walk.a.d>1.1),'walking half a second passes half a second ('+walk.a.w.toFixed(0)+' ms, '+walk.a.d.toFixed(2)+' tiles)');
  ok(walk.best<2||Math.abs((walk.c.w/walk.c.d)/(walk.a.w/walk.a.d)-2)<.15,'sneaking takes twice the world time per tile ('+(walk.c.w/walk.c.d).toFixed(0)+' vs '+(walk.a.w/walk.a.d).toFixed(0)+' ms/tile)');
  // a swing lets a moment pass, scaled by weapon speed
  s=await pg.evaluate('WT');await pg.evaluate('atkReady=0;ACT.atk()');await pg.waitForFunction('FLOWB<=0',null,{timeout:25000});await pg.waitForTimeout(100);t=await pg.evaluate('[WT,weaponCD()]');
  ok(Math.abs(t[0]-s-t[1])<40,'a swing passes '+(t[0]-s).toFixed(0)+' ms (weapon: '+t[1].toFixed(0)+')');
  // a monster's wind-up freezes when you stand still
  const fr=await pg.evaluate(`(()=>{const P=G.P;let d=-1;for(let k=0;k<4;k++)if(!solid(cell(P.x+DX[k],P.y+DY[k]))){d=k;break}
    G.mons=G.mons.slice(0,0);startRun.toString;return d})()`);
  await pg.evaluate(`(()=>{startRun(1);G.mons.forEach(m=>{m.sleep=1;m.awake=false})})()`);await pg.waitForTimeout(300);
  const mon=await pg.evaluate(`(()=>{const P=G.P;syncPos(true);let d=-1;for(let k=0;k<4;k++)if(!solid(cell(P.x+DX[k],P.y+DY[k]))&&!monAt(P.x+DX[k],P.y+DY[k])){d=k;break}
    const m=G.mons.find(m=>!m.boss);G.mons=[m];m.x=P.x+DX[d];m.y=P.y+DY[d];m.px=m.x+.5;m.py=m.y+.5;m.awake=true;m.sleep=0;m.hp=999;m.maxhp=999;m.cd=0;
    P.dir=d;P.a=d*Math.PI/2;P.hp=999;window._m=m;let now=1e7;FLOWB=50;for(let i=0;i<6;i++){rtUpdate(1/60,now);now+=1000/60}return{wind:m.wind,hp:P.hp}})()`);
  ok(mon.wind>0,'an adjacent monster starts its wind-up');
  await pg.waitForTimeout(1200);
  ok(await pg.evaluate('_m.wind>0&&G.P.hp===999'),'standing still, the blow never lands');
  // sneak: refused while hunted; attacking from sneak reveals you; dodge and block are halved
  ok(await pg.evaluate('(toggleSneak(),!G.P.sneak)'),'cannot sneak while a monster is hunting you');
  // the spell book: one hotbar slot; it won't open, and spells won't swap, while something hunts you
  const bk=await pg.evaluate(`(()=>{H.sk.arcane.lv=Math.max(H.sk.arcane.lv,30);H.ready='missile';const sl=hotbarSlots().map(x=>x.k),i=sl.indexOf('sb');
    hotbarUse(i);const open=$('castov').classList.contains('show');const other=SPELLS.find(S=>S.id!=='missile'&&sk(S.s)>=S.req);
    if(other){const b=document.createElement('button');b.dataset.cmd='readysp';b.dataset.sp=other.id;document.body.appendChild(b);b.click();b.remove()}
    return{n:sl.filter(k=>k==='sb').length,sp:sl.filter(k=>k==='sp').length,open,ready:H.ready}})()`);
  ok(bk.n===1&&bk.sp===0,'the hotbar has one spell-book slot');
  ok(!bk.open&&bk.ready==='missile','mid-fight the spell book stays shut and the readied spell stays');
  const sn=await pg.evaluate(`(()=>{const P=G.P,m=_m;m.awake=false;const d0=dodgeCh();toggleSneak();const on=P.sneak,d1=dodgeCh();atkReady=0;ACT.atk();return{on,d0,d1,after:P.sneak}})()`);
  ok(sn.on&&!sn.after,'attacking from sneak gives you away');
  const bk2o=await pg.evaluate(`(()=>{G.mons=[];hud();hotbarUse(hotbarSlots().findIndex(x=>x.k==='sb'));return $('castov').classList.contains('show')})()`);
  await pg.waitForTimeout(500);const sp2=await pg.evaluate(`([...document.querySelectorAll('#castbox [data-cmd=readysp]')].find(b=>!b.disabled)||{}).dataset?.sp`);
  if(sp2)await pg.click(`#castbox [data-cmd=readysp][data-sp=${sp2}]`);await pg.waitForTimeout(400);
  ok(bk2o&&!!sp2&&await pg.evaluate(`H.ready==='${sp2}'&&!$('castov').classList.contains('show')`),'out of combat the spell slot opens the book and READY swaps the spell');
  ok(sn.d0===0||Math.abs(sn.d1-sn.d0/2)<1e-9,'dodge is halved while sneaking ('+sn.d0.toFixed(3)+' -> '+sn.d1.toFixed(3)+')');
  // no vertical look
  await pg.mouse.move(400,300);await pg.mouse.down();await pg.mouse.move(400,120,{steps:6});await pg.mouse.up();
  // vertical look with a graduated spring: a drag tilts the view (never past PITCH_MAX), and it eases back to level after
  {const fr=await pg.evaluate(`(()=>{const def=SET.lspring;const P=G.P;P.lr=0;LOOK.t=-1e9;IN.pitch=.3;let now=1e7;rtUpdate(1/60,now);const a=P.pitch;
     for(let i=0;i<60;i++){now+=1000/60;rtUpdate(1/60,now)}const b=P.pitch;IN.pitch=3;rtUpdate(1/60,now+=16);return{def,a,b,c:P.pitch,max:PITCH_MAX}})()`);
   ok(!fr.def&&Math.abs(fr.a-.3)<1e-9&&fr.b===fr.a&&Math.abs(fr.c)===fr.max,'look spring is off by default: the view stays where you leave it, up to the limit');
   await pg.evaluate('SET.lspring=1');}
  {const tl=await pg.evaluate(`(()=>{const P=G.P;P.lr=0;LOOK.v=0;LOOK.t=-1e9;IN.pitch=3;let now=1e7;rtUpdate(1/60,now);const a=P.pitch;
     LOOK.t=-1e9;const tr=[];for(let i=0;i<60;i++){now+=1000/60;rtUpdate(1/60,now);tr.push(P.pitch)}return{a,max:PITCH_MAX,mid:tr[8],end:tr[59],mono:tr.every((v,i)=>!i||Math.abs(v)<=Math.abs(tr[i-1])+1e-9)}})()`);
   ok(Math.abs(tl.a)>.3&&Math.abs(tl.a)<tl.max,'a big drag tilts the view but stops short of the limit ('+tl.a.toFixed(3)+')');
   ok(tl.mono&&Math.abs(tl.mid)<Math.abs(tl.a)&&Math.abs(tl.end)<3e-3,'let go and it springs back to level, no overshoot ('+tl.mid.toFixed(3)+' -> '+tl.end.toFixed(4)+')');await pg.evaluate('SET.lspring=0;G.P.lr=0')}
  // secondary button: CAST with nothing in front, the door's label in front of a door
  const sec=await pg.evaluate(`(()=>{G.mons=[];hud();const a=$('seclbl').textContent;const P=G.P;let found=null;
    for(let i=0;i<G.map.length&&!found;i++)if(G.map[i]===DOOR){const x=i%MW,y=i/MW|0;for(let k=0;k<4;k++){const px=x-DX[k],py=y-DY[k];if(passable(cell(px,py))&&!solid(cell(px,py))){found={px,py,k};break}}}
    if(!found)return{a,skip:true};P.x=found.px;P.y=found.py;P.dir=found.k;syncPos(true);hud();return{a,b:$('seclbl').textContent,use:$('secbtn').classList.contains('use')}})()`);
  ok(/CAST|^[A-Z]/.test(sec.a)&&(sec.skip||(sec.b==='OPEN'&&sec.use)),'secondary button: '+sec.a+' -> '+(sec.b||'(no door)'));
  if(!sec.skip){const xh=await pg.evaluate(`(()=>{const P=G.P;P.a=P.dir*Math.PI/2;render(performance.now());const on=$('xhair').style.visibility;P.a+=Math.PI;P.dir=(P.dir+2)%4;render(performance.now());return{on,off:$('xhair').style.visibility,t:!!lookTarget()}})()`);
   ok(xh.on==='hidden'&&(xh.t||xh.off===''),'the crosshair hides while a USE card is showing ('+JSON.stringify(xh)+')')}
  // pages: the pack slot is last on the hotbar and opens the menu; swipes, tabs and keys move between pages
  ok(await pg.evaluate("[...document.querySelectorAll('#hotbar .hs')].pop().classList.contains('pk')"),'the pack button ends the hotbar');
  await pg.evaluate("[...document.querySelectorAll('#hotbar .hs')].pop().click()");await pg.waitForTimeout(300);
  ok(await pg.evaluate("pageOf()==='inv'&&document.querySelectorAll('#bagbox .pgtabs button').length===6"),'it opens the pack page with 6 tabs');
  const seq=[];for(let i=0;i<6;i++){const sy=await pg.evaluate("(document.querySelector('.ov.show .pgtabs')||{getBoundingClientRect:()=>({top:100})}).getBoundingClientRect().top+20");await pg.mouse.move(600,sy);await pg.mouse.down();await pg.mouse.move(420,sy+5,{steps:5});await pg.mouse.up();await pg.waitForTimeout(250);seq.push(await pg.evaluate('pageOf()'))}
  ok(seq.join()==='skills,spells,map,log,opts,inv','swiping left walks through every page ('+seq.join(' > ')+')');
  await pg.keyboard.press('q');await pg.waitForTimeout(200);ok(await pg.evaluate("pageOf()==='opts'"),'Q flips back a page');
  await pg.evaluate("document.querySelector('#menubox .pgtabs [data-p=map]').click()");await pg.waitForTimeout(200);
  ok(await pg.evaluate("pageOf()==='map'"),'tapping a tab jumps to it (map stays open)');
  await pg.keyboard.press('m');await pg.waitForTimeout(200);ok(await pg.evaluate("!pageOf()&&playing()"),'M closes the map page');
  await pg.keyboard.press('k');await pg.waitForTimeout(200);ok(await pg.evaluate("pageOf()==='skills'"),'K opens the hero page');
  {const r=await pg.evaluate(`(()=>{const out=[];for(const[k,,ov] of PAGES){goPage(k);const b=$(ov).querySelector('.box').getBoundingClientRect();out.push([k,Math.round(b.width),Math.round(b.height),!!$(ov).querySelector('.pgfoot .pgclose')])}return out})()`);
   ok(r.every(x=>x[1]===r[0][1]&&x[2]===r[0][2]&&x[3]),'every page is the same window with a CLOSE footer ('+r.map(x=>x[0]+' '+x[1]+'x'+x[2]).join(', ')+')')}
  await pg.waitForTimeout(400);await pg.evaluate("document.querySelector('#menuov .pgfoot [data-d=\"1\"]').click()");await pg.waitForTimeout(200);
  ok(await pg.evaluate("pageOf()==='inv'"),'the footer arrow goes to the next page');
  await pg.waitForTimeout(400);await pg.mouse.click(5,300);await pg.waitForTimeout(200);ok(await pg.evaluate('!pageOf()'),'tapping outside the window closes it');
  await pg.keyboard.press('k');await pg.waitForTimeout(400);await pg.evaluate("document.querySelector('#bagov .pgclose').click()");await pg.waitForTimeout(200);
  ok(await pg.evaluate('!pageOf()'),'the CLOSE button closes it');
  // vendors and other windows close on a tap outside too
  await pg.evaluate("panel('<h2>TEST VENDOR</h2>')");await pg.waitForTimeout(400);await pg.mouse.click(5,300);await pg.waitForTimeout(200);
  ok(await pg.evaluate("!$('npcov').classList.contains('show')"),'tapping outside a vendor window closes it');
  // the hint goes once you have walked a few tiles
  await pg.evaluate('HINT.walk=5');await pg.waitForTimeout(1800);
  ok(await pg.evaluate("!document.body.classList.contains('hint')&&SET.hinted===1"),'the hint fades after walking and stays gone');
  // real time still works
  await pg.evaluate("SET.mode='rt';applyVideo()");s=await pg.evaluate('WT');await pg.waitForTimeout(800);t=await pg.evaluate('WT');
  ok(t-s>50,'real-time mode runs the clock on its own ('+(t-s).toFixed(0)+' ms, overlay '+await pg.evaluate("(document.querySelector('.ov.show')||{}).id")+')');await pg.evaluate("SET.mode='flow';applyVideo()");
  // the bot run
  await pg.evaluate('hideAll();startRun(1)');await pg.waitForTimeout(300);
  await pg.addScriptTag({path:path.join(__dirname,'rtbot.js')});
  for(let i=0;i<Math.max(1,secs/5|0);i++){
    await pg.waitForTimeout(5000);
    const st=await pg.evaluate('[BOT.on,G&&G.depth,G&&G.P.hp,G&&G.kills,H&&H.lvl,H&&H.potions,G&&G.turn]');
    console.log(`${String((i+1)*5).padStart(4)}s alive=${st[0]} floor=${st[1]} hp=${st[2]} kills=${st[3]} lvl=${st[4]} potions=${st[5]} ticks=${st[6]}`);
    if(!st[0])break}
  console.log(JSON.stringify(await pg.evaluate('BOT.log')));
  ok(errors.length===0,'no JavaScript errors'+(errors.length?': '+errors.slice(0,5).join(' | '):''));
  await b.close();
  console.log(fails?`${fails} FAILED`:'ALL PASSED');process.exit(fails?1:0);
})();
