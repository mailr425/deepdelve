// The new-hero path: intro cards, then the Threshold tutorial step by step, then floor 1.
// Run: node test/tutorial.js
const {chromium,devices}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const pg=await ctx.newPage();const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,4).join(' ')));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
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
// the camp tutorial: clearing floor 1 brings the hero home, where Trunelro waits
const ct=()=>pg.evaluate('H.story.ct||0'),talk=async()=>{await pg.evaluate(`(()=>{const n=G.npcs.find(n=>n.k==='trunelro');interact(n)})()`);await pg.waitForTimeout(450)};
await pg.evaluate('G.P.gold=0;completeFloor()');await pg.waitForTimeout(400);
ok(await pg.evaluate("G.camp&&G.npcs.some(n=>n.k==='trunelro')&&$('tut').classList.contains('on')&&/fire/.test($('tuttxt').textContent)"),'at camp Trunelro waits by the fire and calls you over');
ok(await pg.evaluate("H.camp.vis.filter(v=>v.kind==='merchant').map(v=>v.type).sort().join()==='armorer,weaponsmith'"),'a weaponsmith and an armorer are visiting');
ok(await pg.evaluate("(()=>{const P=G.P,n=G.npcs.find(n=>n.k==='trunelro');return P.x===n.x&&n.y<P.y})()"),'he stands straight ahead of where you arrive');
await talk();await pg.tap('[data-cmd=ct][data-o=next]');await pg.waitForTimeout(300);
ok(await ct()===1&&await pg.evaluate("/pack/.test($('tuttxt').textContent)"),'SHOW ME starts the tour with the pack');
await pg.evaluate("goPage('inv')");await pg.waitForTimeout(450);await pg.evaluate("goPage('skills',1)");await pg.waitForTimeout(450);
ok(await ct()===2,'reaching the HERO page finishes the pack step');
await pg.evaluate('closePages()');await pg.waitForTimeout(200);await talk();
ok(await pg.evaluate("document.querySelectorAll('[data-cmd=ct][data-o=mat]').length===4"),'he offers materials for four crafts');
await pg.tap('[data-cmd=ct][data-m=forge]');await pg.waitForTimeout(300);
ok(await ct()===3&&await pg.evaluate("matCount('ore1')>=10&&/Forge/.test($('tuttxt').textContent)"),'choosing the forge gives 10 Steel Bars and points you to the forge');
await pg.evaluate("openStation('forge')");await pg.waitForTimeout(450);await pg.tap('#npcbox [data-cmd=craft][data-s=forge]');await pg.waitForTimeout(300);
await pg.evaluate("$('npcov').classList.remove('show')");await pg.waitForTimeout(200);
ok(await ct()===4&&await pg.evaluate("H.bag.length>0"),'crafting something finishes the craft step');
await talk();const gold=await pg.evaluate('H.bank');await pg.tap('[data-cmd=ct][data-o=gold]');await pg.waitForTimeout(300);
ok(await ct()===5&&await pg.evaluate(`H.bank>${gold}&&H.bank>=ctGold()`),'he gives enough gold for the cheapest piece of gear');
const vi=await pg.evaluate("H.camp.vis.findIndex(v=>v.kind==='merchant')");
const cheap=await pg.evaluate(`(()=>{const v=H.camp.vis[${vi}];let bi=-1,bp=1e9;v.stock.forEach((x,i)=>{if(x.g&&buyPrice(x.g,v.type)<bp){bp=buyPrice(x.g,v.type);bi=i}});return bi})()`);
await pg.evaluate(`openVisitor(${vi})`);await pg.waitForTimeout(450);await pg.tap(`#npcbox [data-cmd=vbuy][data-v="${vi}"][data-i="${cheap}"]`);await pg.waitForTimeout(300);
await pg.evaluate("$('npcov').classList.remove('show')");await pg.waitForTimeout(200);
ok(await ct()===6&&await pg.evaluate('H.story.bought===1'),'buying a piece of gear finishes the merchant step');
await talk();await pg.tap('[data-cmd=ct][data-o=done]');await pg.waitForTimeout(300);
ok(await pg.evaluate("H.story.camp===1&&H.story.town==='open'&&!G.npcs.some(n=>n.k==='trunelro')&&G.npcs.some(n=>n.k==='portal')"),'OPEN THE PORTAL ends the camp tutorial: Trunelro leaves a portal by the fire');
await pg.evaluate("enterCamp('',true)");await pg.waitForTimeout(200);
ok(await pg.evaluate("!G.npcs.some(n=>n.k==='trunelro')&&G.npcs.some(n=>n.k==='portal')"),'he does not come back on later visits, but the portal waits');
// old saves skip all of it; skipping the tutorial goes straight to floor 1
ok(await pg.evaluate("(()=>{const h=ensureSkills({lvl:3,runs:4});return h.story.intro&&h.story.tut})()"),'old heroes are marked as having seen the intro');
await pg.evaluate("save();G=null;showTitle()");await pg.waitForTimeout(300);
const slot=await pg.evaluate("[...document.querySelectorAll('[data-cmd=newslot]')].length");
await pg.tap('[data-cmd=newslot]');await pg.waitForTimeout(300);await pg.tap('[data-cmd=introgo]');await pg.waitForTimeout(300);
ok(await pg.evaluate("G&&G.tut===1"),"SKIP INTRO goes to the tutorial");await pg.evaluate("showTitle()");await pg.waitForTimeout(600);
await pg.tap('[data-cmd=newslot]');await pg.waitForTimeout(300);for(let i=0;i<8;i++){await pg.tap('#introtxt');await pg.waitForTimeout(40)}
await pg.tap('[data-cmd=introskiptut]');await pg.waitForTimeout(300);ok(await pg.evaluate("G&&!G.tut&&G.depth===1&&H.story.tut===1"),'SKIP TUTORIAL goes straight to floor 1');
ok(!errs.length,'no JavaScript errors'+(errs.length?': '+errs.slice(0,4).join(' | '):''));
await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
