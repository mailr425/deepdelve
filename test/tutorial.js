// The new-hero path: intro cards, then the Threshold tutorial step by step, then floor 1.
// Run: node test/tutorial.js
const {chromium,devices}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const pg=await ctx.newPage();const errs=[];
pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
await pg.goto('file://'+path.join(__dirname,'..','index.html'));
await pg.evaluate("localStorage.clear();localStorage.setItem('deepdelve_settings',JSON.stringify({fsStart:0}))");await pg.reload();await pg.waitForTimeout(500);
await pg.tap('[data-cmd=newslot]');await pg.waitForTimeout(400);
ok(await pg.evaluate("$('introov').classList.contains('show')&&!G"),'a new hero starts with the intro, not in camp');
// tapping the text first finishes the line, then moves on
await pg.tap('#introtxt');await pg.waitForTimeout(100);ok(await pg.evaluate("INTR.i===0&&$('introtxt').textContent===INTRO[0]"),'a tap finishes the line being written');
for(let i=0;i<4;i++){await pg.tap('#introtxt');await pg.waitForTimeout(60);await pg.tap('#introtxt');await pg.waitForTimeout(60)}
ok(await pg.evaluate("INTR.i===4&&!!document.querySelector('[data-cmd=introskiptut]')"),'five cards; the last offers BEGIN and SKIP TUTORIAL');
await pg.mouse.click(3,3);await pg.waitForTimeout(400);ok(await pg.evaluate("$('introov').classList.contains('show')"),'a tap outside does not close the intro');
await pg.tap('[data-cmd=introgo]');await pg.waitForTimeout(700);
ok(await pg.evaluate("G&&G.tut===1&&$('tut').classList.contains('on')&&$('mloc').textContent==='THRESHOLD'"),'BEGIN opens the Threshold with Trunelro talking');
const step=()=>pg.evaluate('TUTS[TUT.step].k');
// drive the hero in-page with a fixed frame time
const sim=(js,frames=40)=>pg.evaluate(`(()=>{let now=performance.now();for(let i=0;i<${frames};i++){${js};now+=16.7;rtUpdate(1/60,now);tutTick(now)}})()`);
ok(await step()==='walk','step 1: walk');
await sim('IN.sy=-1',70);await sim('IN.sy=0',2);ok(await step()==='look','walking moves on to looking ('+await pg.evaluate('TUT.walk.toFixed(1)')+' tiles)');
await sim('IN.look=.12',30);ok(await step()==='time','looking moves on');
await sim('',2);await pg.evaluate('TUT.t-=6000');await sim('',2);ok(await step()==='door','after a pause: the door');
await pg.evaluate(`(()=>{const P=G.P;for(let y=THRESH.length-1;y>=0;y--){const x=THRESH[y].indexOf('D');if(x>=0){P.x=x+G.tox;P.y=y+G.toy+1;P.dir=0;break}}syncPos(true);useAction()})()`);
await sim('',3);ok(await step()==='pick','opening the door moves on to supplies');
await pg.evaluate(`(()=>{const P=G.P;for(const it of G.items.filter(i=>i.tut)){P.x=it.x;P.y=it.y;onEnter()}})()`);await sim('',3);
ok(await step()==='fight','picking up moves on to the rat');
const hp0=await pg.evaluate('G.P.hp');
await pg.evaluate(`(()=>{const m=G.mons.find(m=>m.tut==='r');damageMon(m,99,false)})()`);await sim('',3);ok(await step()==='pot','killing the rat moves on to potions');
await pg.evaluate('G.P.hp=5;quaff()');await sim('',3);ok(await step()==='sneak','drinking moves on to sneaking');
// dying on the Threshold: the ward catches you
await pg.evaluate('G.P.hp=0;die()');ok(await pg.evaluate('!G.dead&&G.P.hp===maxHP()&&!$("deadov").classList.contains("show")'),'dying on the Threshold: Trunelro\'s ward catches you');
await pg.evaluate(`(()=>{const P=G.P,[x,y]=tutPos('z');P.x=x;P.y=y-1;syncPos(true)})()`);await sim('',3);ok(await step()==='boss','getting past the sleeper moves on to the guardian');
const b0=await pg.evaluate('[H.bosses,H.waypoint]');
await pg.evaluate(`(()=>{const m=G.mons.find(m=>m.boss);damageMon(m,999,false)})()`);await sim('',3);ok(await step()==='stairs','slaying the guardian opens the stairs');
ok(await pg.evaluate(`!G.sealed&&H.bosses===${b0[0]}&&H.waypoint===${b0[1]}`),'the tutorial guardian does not count as a floor guardian');
await pg.evaluate(`(()=>{const P=G.P,[x,y]=tutPos('>');P.x=x;P.y=y;syncPos(true);useAction()})()`);await pg.waitForTimeout(300);
ok(await pg.evaluate("G&&!G.tut&&!G.camp&&G.depth===1&&H.story.tut===1&&$('tut').classList.contains('on')&&!document.body.classList.contains('tut')"),'the stairs lead straight to floor 1, with a parting word');
// old saves skip all of it; skipping the tutorial goes straight to floor 1
ok(await pg.evaluate("(()=>{const h=ensureSkills({lvl:3,runs:4});return h.story.intro&&h.story.tut})()"),'old heroes are marked as having seen the intro');
await pg.evaluate("save();showTitle()");await pg.waitForTimeout(300);
const slot=await pg.evaluate("[...document.querySelectorAll('[data-cmd=newslot]')].length");
await pg.tap('[data-cmd=newslot]');await pg.waitForTimeout(300);await pg.tap('[data-cmd=introgo]');await pg.waitForTimeout(300);
ok(await pg.evaluate("G&&G.tut===1"),"SKIP INTRO goes to the tutorial");await pg.evaluate("showTitle()");await pg.waitForTimeout(600);
await pg.tap('[data-cmd=newslot]');await pg.waitForTimeout(300);for(let i=0;i<8;i++){await pg.tap('#introtxt');await pg.waitForTimeout(40)}
await pg.tap('[data-cmd=introskiptut]');await pg.waitForTimeout(300);ok(await pg.evaluate("G&&!G.tut&&G.depth===1&&H.story.tut===1"),'SKIP TUTORIAL goes straight to floor 1');
ok(!errs.length,'no JavaScript errors'+(errs.length?': '+errs.slice(0,4).join(' | '):''));
await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
