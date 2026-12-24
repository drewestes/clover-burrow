// Short player-directed trips compare travel time, with a small preference for
// existing passages. Pets, builders and longer trips retain the tunnel network.
function directRoute(h,x,y){
 const dx=x-h.x,dy=y-h.y,n=max(abs(dx),abs(dy));
 const regular=()=>route([h.x,h.y],[x,y],h.out);
 if(!y||h.out||n>4||fillMode&&floor.has(idx(x,y)))return regular();
 if(!n)return [];
 const line=[];
 for(let i=1;i<=n;i++)line.push([h.x+round(dx*i/n),h.y+round(dy*i/n)]);
 if(n===1||line.every(q=>floor.has(idx(...q))))return line;
 const normal=regular(),walk=.125/walkPace(h);
 const cost=path=>path.reduce((acc,q)=>acc+(floor.has(idx(...q))?walk:.51),0);
 return cost(line)+.12<cost(normal)?line:normal
}
function groundGoal(u,v,r=whichRoom(u,v)){
 const node=r?null:nodeAt(u,v);
 const [x,y]=node?[node.x,node.y]:targetAt(u,v);
 return {x,y,node}
}
// Only a nearby, already open tile might be reached faster by tunneling.
// Cache the decision while the pointer stays in one tile.
let lastAim,aimCursor={},touchNote;
function needsDig(h,x,y){
 if(!floor.has(idx(x,y)))return true;
 if(h.out||max(abs(h.x-x),abs(h.y-y))>4)return false;
 const code=[h.x,h.y,x,y,walkPace(h),floor.size,terrainStamp].join('.');
 if(lastAim?.code===code)return lastAim.cut;
 const cut=directRoute(h,x,y).some(q=>!floor.has(idx(...q)));
 lastAim={code,cut};return cut
}
function intentAt(q){
 if(mode!=='dig'||lock||bubbleHit(q))return;
 const {x:u,y:v}=q,r=whichRoom(u,v);
 if(hogAt(q)||petHit(u,v)||carAtSign(u,v))return;
 if(v<14){
   if(hilltop(u,v))return;
   if(inFlightSky(v))return canSteer(v)?{action:'glide',label:''}:undefined;
   const hint=surfaceHint(u,v);
   if(hint.startsWith('Walk'))return {action:'walk',label:hint};
   return
 }
 if(r){
   if(pencilHit(r,u,v)||r.kind==='cavern'&&cavernLabel(r,u,v)||drumHit(u,v)||pieceAt(r,u,v)!==-1||fixtureHit(r,u,v)||r.kind==='theater'&&v<r.y*TILE-6)return
 }else if(siteAt(u,v))return;
 const {x,y,node}=groundGoal(u,v,r);
 if(fillMode&&!r&&!node){
   const tile=fillAt(u,v);
   if(tile!=null){
     const [a,b]=decode(tile),blocked=!!fillProblem([tile]);
     return {action:'fill',tile,blocked,x:a*TILE,y:b*TILE-14,label:blocked?'Keep clear · Hold for details':'Hold to fill · Click to walk'}
   }
   if(!floor.has(idx(x,y)))return {action:'soil',label:''}
 }
 const cut=needsDig(worker(x,y),x,y),label=cut?'Dig':'Walk';
 return {action:cut?'dig':'walk',label:label+(node?' · '+ndName[node.t]:' here'),x:x*TILE,y:y*TILE-9,node}
}
function routeCursor(action){
 if(action==='soil')action='fill';
 if(!aimCursor[action]){
   const image=canvas(32,32);
   if(action==='dig'||action==='fill')icon(image,action);
   else paint(image,()=>{
     if(action==='walk'){
       // A pair of little paw prints, travelling uphill.
       for(const [x,y] of [[8,21],[20,9]]){
         for(const [u,v,r] of [[0,3,4],[-5,-1,2],[-2,-4,2],[3,-4,2],[6,0,2]]){
           e(x+u,y+v,r+1,r+1,ink);e(x+u,y+v,r,r,'#98ffda')
         }
       }
     }else{glow(15,15,15,'#fdb84599');star(15,15,'#ffed91',6);star(23,7,white,2)}
   });
   aimCursor[action]='url('+image.toDataURL()+') '+(action==='fill'?'3 28, crosshair':action==='dig'?'3 29, crosshair':action==='walk'?'20 9, pointer':'15 15, pointer')
 }
 return aimCursor[action]
}
function showTouchIntent(p,x,y){
 if(!p||p.action==='glide')return;
 const el=$('tip');el.textContent=p.action==='fill'?'Hold to fill':p.action==='soil'?'Fill mode':p.action==='dig'?'Dig':'Walk';el.hidden=false;
 el.style.left=clamp(round(x-el.offsetWidth/2),5,screenW-el.offsetWidth-5)+'px';
 el.style.top=round(y<87?y+38:y-el.offsetHeight-39)+'px';
 touchNote=true
}
function endTouchIntent(immediate=false){
 if(!touchNote)return;
 touchNote=false;
 if(immediate)tip();
 else{$('tip').hidden=false;tipTimer=setTimeout(()=>tip(),540)}
}
