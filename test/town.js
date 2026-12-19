// Millbrook, the first town: the camp portal, the point-and-click mystery played by taps, the lock, saving mid-town,
// the reward (a legendary weapon and Renown) and the way home. Run: node test/town.js
const {chromium,devices}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({...devices['iPhone 13']});const pg=await ctx.newPage();const errs=[];
pg.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' ')));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const W=ms=>pg.waitForTimeout(ms||250),say=()=>pg.evaluate("$('townsay').textContent"),F=k=>pg.evaluate(`!!H.town&&!!H.town.f['${k}']`);
const hot=async h=>{await pg.tap(`[data-cmd=thot][data-h=${h}]`);await W()},go=async s=>{await pg.tap(`[data-cmd=tgo][data-s=${s}]`);await W()};
const topic=async t=>{await pg.tap(`[data-cmd=ttopic][data-t=${t}]`);await W()},item=async i=>{await pg.tap(`[data-cmd=titem][data-i=${i}]`);await W()};
await pg.goto('file://'+path.join(__dirname,'..','index.html'));
await pg.evaluate("localStorage.clear();localStorage.setItem('deepdelve_settings',JSON.stringify({fsStart:0,hinted:1}))");await pg.reload();await W(500);
await pg.tap('[data-cmd=newslot]');await W(400);
// a hero who has just finished the camp tutorial
await pg.evaluate("H.story={intro:1,tut:1,camp:1,town:'open'};hideAll();enterCamp('',true)");await W(400);
ok(await pg.evaluate("G.camp&&G.npcs.some(n=>n.k==='portal')"),'the portal waits by the campfire');
ok(await pg.evaluate("(()=>{const P=G.P,n=G.npcs.find(n=>n.k==='portal');P.x=n.x;P.y=n.y+1;P.dir=0;syncPos(true);return useMode()[1]==='ENTER'&&lookTarget().name===\"Trunelro's Portal\"})()"),'facing it shows [ENTER] Trunelro\'s Portal');
await pg.evaluate("useAction()");await W(500);
ok(await pg.evaluate("$('townov').classList.contains('show')&&H.town.scene==='square'"),'USE on the portal opens Millbrook square');
ok(/Tap people to talk/.test(await say()),'the first scene explains how to play');
// locked in: a tap outside, B and the portal itself do not let you leave
await pg.tap('#townov',{position:{x:5,y:5}});await W();ok(await pg.evaluate("$('townov').classList.contains('show')"),'a tap at the edge does not close the town');
await pg.keyboard.press('Escape');await W(300);ok(await pg.evaluate("$('menuov').classList.contains('show')&&$('townov').classList.contains('show')"),'Escape opens the menu over the town');
await pg.keyboard.press('Escape');await W(400);
await hot('portal');ok(/Not yet/.test(await say())&&await pg.evaluate("$('townov').classList.contains('show')"),'the portal home stays shut until the town is helped');
await pg.tap('[data-cmd=thint]');await W();ok(/elder/.test(await say()),'Trunelro\'s first hint points to the elder');
// the mystery
await hot('maren');ok(await pg.evaluate("document.querySelectorAll('[data-cmd=ttopic]').length>0"),'tapping the elder starts a conversation with topics');
await topic('well');ok(await F('maren')&&await pg.evaluate("H.town.clues.length===1"),'asking about the well sets the goal and adds a clue');
await pg.tap('[data-cmd=tbye]');await W();
await hot('well');ok(await pg.evaluate("H.town.clues.some(c=>c.id==='well')"),'looking at the well finds soured Mana');
await pg.tap('[data-cmd=tjournal]');await W();ok(/Find out what fouled the well/.test(await say())&&/soured Mana/.test(await say()),'the journal shows the goal and the clues');
await go('mill');await hot('door');ok(/Locked/.test(await say())&&!await F('door'),'the mill door is locked');
await hot('wheel');ok(await pg.evaluate("H.town.clues.some(c=>c.id==='roots')"),'the jammed wheel is a clue');
await pg.tap('[data-cmd=thint]');await W();ok(/inn/.test(await say()),'the hint now points to the inn');
await go('square');await go('inn');await hot('bram');await topic('tobin');ok(await pg.evaluate("H.town.items.includes('key')"),'Bram gives you the miller\'s key');
await pg.tap('[data-cmd=tbye]');await W();await hot('lantern');ok(await pg.evaluate("H.town.items.includes('lantern')&&!document.querySelector('[data-h=lantern]')"),'tapping the lantern takes it');
await go('square');await go('mill');
await item('key');ok(await pg.evaluate("H.town.sel==='key'&&document.querySelector('.ths.tgt')!==null"),'tapping a carried item selects it');
await hot('wheel');ok(/no use/.test(await say())&&!await F('door'),'using it in the wrong place does nothing');
await item('key');await hot('door');ok(await F('door'),'the key opens the mill door');
await hot('door');ok(await pg.evaluate("H.town.scene==='cellar'")&&!await F('lit'),'the open door leads down into a dark cellar');
await item('lantern');await hot('dark');ok(await F('lit')&&await pg.evaluate("!!document.querySelector('[data-h=knot]')"),'the lantern lights the cellar and shows the knot');
await hot('tobin');await topic('wake');await pg.tap('[data-cmd=tbye]');await W();
// save and reload in the middle: you come back to the town
await pg.evaluate('save()');await pg.reload();await W(500);await pg.tap('[data-cmd=play][data-s="0"]');await W(600);
ok(await pg.evaluate("$('townov').classList.contains('show')&&H.town.scene==='cellar'&&H.town.f.lit===1"),'loading the save puts you back in the cellar');
await pg.tap('[data-cmd=thint]');await W();ok(/chapel|Alda/.test(await say()),'without holy water the hint sends you to the chapel');
await go('mill');await go('square');await go('chapel');await hot('child');await hot('alda');await topic('sick');await topic('help');
ok(await pg.evaluate("H.town.items.includes('vial')"),'Sister Alda gives you holy water');
await pg.tap('[data-cmd=tbye]');await W();await go('square');await go('mill');await hot('door');
await item('vial');await hot('knot');ok(await F('knot')&&await pg.evaluate("!H.town.items.includes('vial')"),'holy water on the knot undoes it');
await go('mill');await go('square');await hot('maren');const ren=await pg.evaluate('H.renown||0');await topic('done');
ok(await pg.evaluate(`H.town.f.rewarded&&H.renown===${ren}+10`),'telling the elder ends the mystery: Renown +10');
ok(await pg.evaluate("[...H.bag,H.weapon].some(g=>g&&g.rar===3&&g.lname&&g.kind==='w'&&g.wt===H.weapon.wt&&g.aff.length===3)"),'the reward is a legendary weapon of your own weapon type, with three bonuses');
ok(await pg.evaluate("!!document.querySelector('[data-h=trunelro]')"),'Trunelro steps out of the portal');
await pg.tap('[data-cmd=tbye]');await W();await hot('portal');
ok(await pg.evaluate("!$('townov').classList.contains('show')&&G.camp&&H.story.town===1&&!H.town&&!G.npcs.some(n=>n.k==='portal')"),'the portal takes you home to camp and closes behind you');
ok(await pg.evaluate("(()=>{openBag();invTab='skills';openBag();const t=$('bagbox').textContent;hideAll();return /Renown/.test(t)})()"),'Renown shows on the Hero page');
ok(await pg.evaluate("(()=>{const h=ensureSkills({lvl:4});return h.story.town===1&&h.renown===0})()"),'old heroes count Millbrook as done and start with 0 Renown');
// landscape: the same town fits side by side
await pg.setViewportSize({width:844,height:390});await pg.evaluate("document.body.classList.add('landscape');H.town={id:'millbrook',scene:'square',items:['key'],clues:[],f:{}};openTown('millbrook')");await W(500);
ok(await pg.evaluate("(()=>{const s=$('townscene').getBoundingClientRect(),p=$('townpanel').getBoundingClientRect();return s.right<=p.left+2&&s.bottom<=innerHeight+1&&p.width>200})()"),'in landscape the scene and the text sit side by side');
ok(!errs.length,'no JavaScript errors'+(errs.length?': '+errs.slice(0,4).join(' | '):''));
await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
