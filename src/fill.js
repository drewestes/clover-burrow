// Fill shares the normal interaction layer. Only a deliberate hold on a tunnel
// starts a stroke. A quick tap walks, and a swipe or pinch moves the camera.
let fillMode=false,fillStroke=null,fillTimer,fillUndo=null,undoTimer,fillHint=true,fillCache=null;
const homeLine='“I was rather hoping to get home tonight.” Leave a path back to the den.';
function earthButton(){
 const el=$('dig'),name=fillMode?'fill':'dig',label=fillMode?'Fill':'Dig';
 const image=el.querySelector('canvas');
 if(image.dataset.i!==name){icon(image,name);game.style.cursor=''}
 $('earthLabel').textContent=label;
 el.classList.toggle('packing',fillMode);
 el.dataset.hint=mode!=='dig'?'Return to Dig · 1':fillMode?'Switch to Dig · 1':'Switch to Fill · 1';
 el.setAttribute('aria-label',label+' · '+el.dataset.hint)
}
function toggleFill(){
 fillMode=mode==='dig'&&!fillMode;fillHint=true;stopStroke();
 tool();sfx('tap')
}
function earthHint(){
 const undo=!!fillUndo&&mode==='dig';
 $('undoFill').hidden=!undo;
 const s=mode==='room'?(plan?.kind==='theater'?'Tap clear soil to place the theater.':'Tap open soil to build and connect.'):
   mode==='furnish'?(plan?.guided?'Tap the glowing + beside the sign.':'Tap a glowing + to place it.'):
   undo?(fillUndo.keys.length===1?'Tunnel filled':fillUndo.keys.length+' sections filled'):
   fillMode?(fillHint?(screenH<511?'Hold to fill · Tap to walk':'Tap to walk · Hold and drag to fill'):''):
   G.tips&&!lock?(screenH<511?'Tap to dig · Drag to pan':screenW<720?'Tap soil to dig. Drag to look around.':'Click soil to dig  ·  Drag to look around'):'';
 say('hint',s);
 placeMessage()
}
function clearFillState(){
 stopStroke();clearTimeout(undoTimer);fillMode=false;fillUndo=fillCache=null;fillHint=true
}
function protectedFloor(x,y){
 return y<2||x===0&&y<=5||!!whichRoom(x*TILE,y*TILE-8)||!!siteAt(x*TILE,y*TILE-8)||
    G.crew.some(h=>h.job?.build&&inside(h.job.build,x*TILE,y*TILE-8))
}
// Pick the visible center of the tunnel, rather than the tile under its lower rim.
function fillAt(u,v){
 if(!fillMode||mode!=='dig'||v<14||whichRoom(u,v)||siteAt(u,v)||nodeAt(u,v))return;
 let best,d=clamp(17/S,13,18);
 const tx=round(u/TILE),ty=round((v+14)/TILE);
 for(let x=tx-1;x<=tx+1;x++)for(let y=ty-1;y<=ty+1;y++){
   const k=idx(x,y);
   if(abs(x)>XMAX||y>YMAX||!floor.has(k)||protectedFloor(x,y))continue;
   const dist=Math.hypot(x*TILE-u,y*TILE-14-v);
   if(dist<d){best=k;d=dist}
 }
 return best
}
function adjacentFloor(k,visit){
 const [x,y]=decode(k);
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   if(!i&&!j||abs(x+i)>XMAX||y+j<2||y+j>YMAX)continue;
   const n=idx(x+i,y+j);if(floor.has(n))visit(n)
 }
}
// A connected stroke can be removed iff every remaining neighbor of the cut
// can still reach every other neighbor. This preserves every existing route
// home, even in older saves with an isolated natural cavern.
function fillBoundary(cut){
 const rim=new Set();
 for(const k of cut)adjacentFloor(k,n=>{if(!cut.has(n))rim.add(n)});
 return rim
}
function connectedRim(cut,rim){
 if(rim.size<2)return rim.size===1;
 const want=new Set(rim),queue=[rim.values().next().value],visited=new Set(queue);
 for(let i=0;i<queue.length;i++){
   want.delete(queue[i]);if(!want.size)return true;
   adjacentFloor(queue[i],n=>{if(!cut.has(n)&&!visited.has(n)){visited.add(n);queue.push(n)}})
 }
 return false
}
function fillProblem(keys,working=null){
 const cut=new Set(keys);
 if(!cut.size)return 'Hold on an open tunnel to fill it.';
 for(const k of cut){
   const [x,y]=decode(k);
   if(!floor.has(k)||protectedFloor(x,y)||nodes.has(k))return 'Leave rooms, entrances and discoveries open.'
 }
 const hits=q=>q&&!q[2]&&cut.has(idx(q[0],q[1]));
 for(const h of G.crew){
   if(!h.out&&cut.has(idx(h.x,h.y)))return 'Let '+names[h.id]+' step out of the way first.';
   if(h===working)continue;
   if(h.job?.steps.some(hits)||hits(h.job?.goal)||hits(h.returnTo)||hits(h.job?.origin)||h.job?.fill?.some(n=>cut.has(n)))
     return names[h.id]+' is using that route. Try again in a moment.'
 }
 for(const p of G.pets)if(cut.has(idx(p.x,p.y))||p.steps.some(hits))return friends[p.k][0]+' needs that tunnel. Give them a moment.';
 const key=terrainStamp+':'+floor.size+':'+keys.join(',');
 if(fillCache?.key!==key)fillCache={key,ok:connectedRim(cut,fillBoundary(cut))};
 return fillCache.ok?'':homeLine
}
function fillApproach(h,cut){
 const rim=fillBoundary(cut),from=h.out?idx(0,5):idx(h.x,h.y);
 const q=[from],prev=new Map([[from,null]]);
 for(let i=0;i<q.length;i++){
   const k=q[i];
   if(rim.has(k)){
     const path=[];
     for(let j=k;j!==from;j=prev.get(j))path.push(decode(j));
     const start=h.out?route([h.x,h.y],[0,5],true):[];
     return {steps:start.concat(path.reverse()),goal:decode(k)}
   }
   adjacentFloor(k,n=>{if(!cut.has(n)&&!prev.has(n)){prev.set(n,k);q.push(n)}})
 }
}
function requestFill(keys){
 const issue=fillProblem(keys);
 if(issue){toast(issue,4);return false}
 const cut=new Set(keys),[x,y]=decode(keys[0]);
 const idle=h=>!h.job&&!h.auto&&!h.sit&&!h.flight&&!h.waitJam;
 const h=selectedHog()||G.crew.filter(idle).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
 if(!h||!idle(h)){toast(h?names[h.id]+' is busy. Pick a free helper or finish the current task.':'Everyone’s busy. Try again in a moment.',4);return false}
 const approach=fillApproach(h,cut);
 if(!approach){toast(homeLine,4);return false}
 focusId=h.id;
 const [u,v]=approach.goal;
 const near=keys.map(decode).find(([a,b])=>max(abs(u-a),abs(v-b))===1);
 h.job={...approach,fill:keys.slice(),pct:0,face:Math.sign(near[0]-u)||h.dir};
 if(paused)pauseGame();
 G.tips=false;tool();save();sfx('pick');return true
}
function endsOfPath(a){
 return [idx(a[0]/TILE,a[1]/TILE),idx(a[2]/TILE,a[3]/TILE)]
}
function finishFill(h,keys){
 const issue=fillProblem(keys,h);h.job=null;
 if(follow===h.id)follow=-1;
 if(issue){toast(issue,4);save();return}
 const cut=new Set(keys),segments=[],remaining=new Set(),tips=new Set(),markers=[];
 G.paths=G.paths.filter(a=>{
   const [u,v]=endsOfPath(a);
   if(!cut.has(u)&&!cut.has(v)){remaining.add(u);remaining.add(v);return true}
   segments.push(a);tips.add(u);tips.add(v);return false
 });
 // Keep surviving endpoints, which may only touch their neighbors diagonally.
 for(const k of tips)if(!cut.has(k)&&!remaining.has(k)){
   const [x,y]=decode(k).map(n=>n*TILE);
   const marker=[x,y,x,y];markers.push(marker);G.paths.push(marker)
 }
 for(const k of cut){
   floor.delete(k);packedTiles.add(k);G.filled.push(k);
   const [x,y]=decode(k);burst(x*TILE,y*TILE-10,max(2,fl(24/cut.size)),honey)
 }
 terrainStamp++;sfx('dig');save();
 clearTimeout(undoTimer);fillUndo={keys,segments,markers};
 undoTimer=setTimeout(()=>{fillUndo=null;earthHint()},10000);
 earthHint()
}
function undoFill(){
 if(!fillUndo)return;
 const {keys,segments,markers}=fillUndo;
 clearTimeout(undoTimer);fillUndo=null;
 const reopen=new Set(keys.filter(k=>!floor.has(k)&&G.filled.includes(k)));
 if(reopen.size){
   G.paths=G.paths.filter(a=>!markers.includes(a));
   G.paths.push(...segments.filter(a=>endsOfPath(a).some(k=>reopen.has(k))));
   for(const k of reopen)addFloor(...decode(k));
   terrainStamp++;save();sfx('pick')
 }
 earthHint();toast('Tunnel reopened.')
}
function stopStroke(){
 clearTimeout(fillTimer);fillStroke=null
}
function armStroke(contact,choice){
 if(choice?.action!=='fill'||contact.repeat)return;

 fillTimer=setTimeout(()=>{
   if(lock||!fillMode||drag!==contact||drag.move||pointers.size!==1)return;
   follow=-1;endTouchIntent(true);tip();fillStroke={keys:[choice.tile],last:contact.at,touch:contact.touch};
   if(contact.touch)showStrokeLabel(contact.x,contact.y);
   game.style.cursor=routeCursor('fill')
 },280)
}
function showStrokeLabel(x,y){
 const keys=fillStroke.keys,blocked=fillProblem(keys);
 const text=blocked?'Keep clear':keys.length===1?'Release to fill':'Fill '+keys.length+' sections';
 tip(text,x,y<94?y+28:y-100)
}
function extendStroke(pos){
 const {last,keys}=fillStroke,d=max(1,Math.ceil(Math.hypot(pos.x-last.x,pos.y-last.y)/6));
 for(let j=1;j<=d;j++){
   const n=fillAt(last.x+(pos.x-last.x)*j/d,last.y+(pos.y-last.y)*j/d);
   if(n==null)continue;
   const tail=keys.at(-1);if(n===tail)continue;
   if(n===keys.at(-2)){keys.pop();continue}
   if(keys.length>=128||keys.includes(n))continue;
   const [x,y]=decode(n),[u,v]=decode(tail);
   if(max(abs(x-u),abs(y-v))===1)keys.push(n)
 }
 fillStroke.last=pos
}
function fillTint(k,blocked=false,working=false){
 const [u,v]=decode(k),x=u*TILE,y=v*TILE-14;
 if(!onScreen(x,y))return;
 const f=blocked?'#ff9871':working?'#ffce61':'#9bffbb';
 box(x-10,y-10,21,21,blocked?'#e9493c6a':working?'#e98b345f':'#93ec9a55',4);
 for(let i of [-1,1])for(let j of [-1,1]){
   const a=x+i*10,q=y+j*10;l(a,q,a-5*i,q,f,2);l(a,q,a,q-5*j,f,2)
 }
 if(blocked){l(x-3,y-3,x+3,y+3,f,2);l(x-3,y+3,x+3,y-3,f,2)}
 else{b(x-5,y+1,11,3,'#743321');b(x-3,y-2,7,4,'#d6783b');b(x-2,y-3,4,2,'#ffd880')}
}
function drawFills(){
 for(const h of G.crew)if(h.job?.fill)for(const k of h.job.fill)fillTint(k,false,true);
 if(fillStroke){
   const blocked=!!fillProblem(fillStroke.keys);
   for(const k of fillStroke.keys)fillTint(k,blocked)
 }
}
function patDirt(h){
 const t=h.job.pct,down=abs(sin(t*TAU*1.5));
 e(17,-2,10,4,ink);e(17,-3,9,3,'#a45530');e(16,-4,6,2,'#df8b41');b(12,-5,4,1,'#ffcc75');
 for(const i of [-1,1]){
   const x=13+i*4,y=-15+down*9;
   l(i*5,-11,x,y,ink,6);l(i*5,-11,x,y,skins[h.id][1],4);paw(h.id,x,y)
 }
 if(down>.78)for(const s of [-1,1])b(16+11*s,-8-(down-.78)*24,2,2,light)
}
