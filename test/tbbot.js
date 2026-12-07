// Turn-based playtest bot: injected into the page by test/turnbased.js. Plays like a person would, through
// ACT (step, turn, attack, use, potion), one action whenever the hero is not mid-glide.
window.BOT={log:[],floorStart:0,on:true,acts:0,stuck:0,lastKey:''};
function botTick(){
  if(!BOT.on||!G||!H)return;
  const ov=topOverlay();
  if(ov){
    if(ov.id==='deadov'){BOT.on=false;BOT.log.push({ev:'dead',depth:G.depth,turn:G.turn,kills:G.kills});return}
    if(ov.id==='stairov'){const b=[...ov.querySelectorAll('button')].find(x=>/DESCEND/.test(x.textContent));if(b){BOT.log.push({ev:'floor',depth:G.depth,turn:G.turn,hp:G.P.hp,max:maxHP(),kills:G.kills,pots:H.potions});ovT=0;b.click()}return}
    ov.classList.remove('show');return}
  if(G.camp){BOT.log.push({ev:'cleared',next:campFloor,hp:H&&maxHP(),lvl:H.lvl});hideAll();startRun(campFloor);return}
  if(tbBusy())return;
  const P=G.P;BOT.acts++;
  if(P.hp<maxHP()*.35&&H.potions>0&&P.hp<maxHP()){ACT.pot();return}
  const turnTo=d=>{const r=(d-P.dir+4)%4;ACT[r===3?'tl':'tr']()};
  // a foe next to us: face it and strike
  for(let d=0;d<4;d++){const m=monAt(P.x+DX[d],P.y+DY[d]);if(m){if(d===P.dir)ACT.atk();else turnTo(d);return}}
  const pass=t=>t!==WALL&&t!==GATE,dist=bfs(G.map,P.x,P.y,pass);
  let tgt=null,best=1e9;
  for(const m of G.mons){const dd=dist[idx(m.x,m.y)];if(dd>=0&&G.seen[idx(m.x,m.y)]&&m.awake&&dd<best){best=dd;tgt=[m.x,m.y]}}
  if(!tgt&&!G.sealed)for(let i=0;i<G.map.length;i++)if(G.map[i]===STAIRS)tgt=[i%MW,Math.floor(i/MW),'stairs'];
  if(!tgt)for(let i=0;i<G.map.length;i++){if(G.seen[i]||G.map[i]===WALL)continue;const dd=dist[i];if(dd>=0&&dd<best){best=dd;tgt=[i%MW,Math.floor(i/MW)]}}
  if(!tgt)for(const m of G.mons){const dd=dist[idx(m.x,m.y)];if(dd>=0&&dd<best){best=dd;tgt=[m.x,m.y]}}
  if(!tgt){ACT.use();return}
  if(tgt[2]==='stairs'&&P.x===tgt[0]&&P.y===tgt[1]){useAction();return}
  const back=bfs(G.map,tgt[0],tgt[1],pass);let nd=-1,nv=1e9;
  for(let d=0;d<4;d++){const x=P.x+DX[d],y=P.y+DY[d],v=back[idx(x,y)];if(v>=0&&v<nv&&!monAt(x,y)){nv=v;nd=d}}
  if(nd<0){ACT.use();return}
  if(nd!==P.dir){turnTo(nd);return}
  if(cell(P.x+DX[nd],P.y+DY[nd])===DOOR){ACT.use();return}
  const key=P.x+','+P.y;ACT.fwd();
  if(key===BOT.lastKey){if(++BOT.stuck>30){BOT.log.push({ev:'stuck',depth:G.depth,x:P.x,y:P.y});BOT.stuck=0;ACT.use()}}else BOT.stuck=0;BOT.lastKey=key;
}
setInterval(botTick,40);
