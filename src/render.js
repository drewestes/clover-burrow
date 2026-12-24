let view={},S=2,baseScale=2,screenW=0,screenH=0,keys=new Set(),originTop=0;
function sizing(reset=false){
 menuPainted=false;
 if(!innerWidth||!innerHeight){screenW=screenH=0;return}
 if(!screenW||!Number.isFinite(cam.x+cam.y))reset=true;
 if(!screenW&&G.tips&&G.dug===0&&G.made===0&&innerWidth<720&&innerHeight>innerWidth&&!G.crew[2].job){
   G.crew[2].x=2;G.crew[2].y=5
 }
 screenW=innerWidth;screenH=innerHeight;
 let handset=screenW<720&&screenH>screenW;
 baseScale=handset?max(1.2,min(screenW/246,screenH/395)):max(1,min(screenW/600,screenH/366));
 S=baseScale*cam.zoom;
 let w=round(screenW/S),h=round(screenH/S);
 if(game.width!==w||game.height!==h){game.width=w;game.height=h;c.imageSmoothingEnabled=false}
 // Frame the hilltops below the controls on Home, keeping the den in view.
 const skyline=handset?84+58/S:87+(($('supplies').getBoundingClientRect?.().bottom||0)+6)/S;
 const clearance=min(h*.36,skyline);
 originTop=-round(max(clearance,min(146,max(screenH<511?108:91,h*(handset?.251:.285)))));
 if(reset){cam.x=0;cam.y=h/2+originTop}
 camera()
}
function camera(){
 let w=game.width,h=game.height;
 cam.x=clamp(cam.x,L+w/2,R-w/2);const ceiling=kikiFlight()?-altitudeLimit()-h*.62:originTop-min(115,round(h*.28));
 cam.y=clamp(cam.y,h/2+ceiling,D-h/2);
 view={x:round(cam.x-w/2),y:round(cam.y-h/2),w,h}
}
function coords(x,y){return {x:view.x+x*view.w/screenW,y:view.y+y*view.h/screenH}}
function home(){follow=-1;cam.zoom=1;sizing(true)}
function zoom(k,x=screenW/2,y=screenH/2){
 let anchor=coords(x,y);
 cam.zoom=clamp(cam.zoom*k,max(.42,innerWidth/(baseScale*4000)),2.6);sizing();
 let after=coords(x,y);cam.x+=anchor.x-after.x;cam.y+=anchor.y-after.y;camera()
}
function night(){const z=G.t%300;return clamp(min((z-158)/40,(290-z)/32),0,1)}
function overlayText(msg,x,y,f=white,sz=9){
 c.textAlign='center';c.textBaseline='middle';c.font=sz+'px Clover,monospace';
 c.fillStyle=ink;c.fillText(msg,x-1,y);c.fillText(msg,x,y+1);c.fillText(msg,x+1,y);c.fillText(msg,x,y-1);
 c.fillStyle=f;c.fillText(msg,x,y)
}
function drawSurface(){
 let {x,y,w}=view;if(y>12)return;
 drawValley();
 drawRidgeVeil(x,y,w);
 let opacity=night();
 if(opacity){
   // Dusk colors the ground and foliage. Empty sky pixels stay empty.
   c.save();c.globalCompositeOperation='source-atop';
   b(x,y,w,-y+7,'rgba(19,19,65,'+opacity*.62+')');c.restore();
   c.globalAlpha=opacity;ridgeWindows(x,w);glow(1,-6,35,'#ffbf4852');c.globalAlpha=1
 }
 drawMonticelloFlag(opacity);
 if(orchardShow)orchardFireworks();
 meadowLights(x,w,opacity)
}
const onScreen=(x,y,z=65)=>x>=view.x-z&&x<=view.x+view.w+z&&y>=view.y-z&&y<=view.y+view.h+z;
function dotPath(h){
 let pts=h.job.steps;if(!pts.length)return;
 let from=screenHog(h),n=0;
 for(let [x,y] of pts){
  x*=TILE;y=y*TILE-10;
  for(let i=1;i<=3;i++){let a=from.x+(x-from.x)*i/3,v=from.y+(y-from.y)*i/3;
   if(onScreen(a,v,1))e(a,v,1,1,(n++ + fl(time*5))%4?'#ffe491c9':white)}
  from={x,y};
 }
 let x=from.x,y=from.y;
 if(h.job.build){roomPreview(h.job.build)}
 else{e(x,y,5,2,'#ffc132');e(x,y,3,1,'#7c3d1a');b(x-1,y-17,2,17,ink);b(x,y-17,1,15,light);poly([x+1,y-18,x+12,y-13,x+1,y-9],ink);poly([x+2,y-16,x+9,y-13,x+2,y-11],scarf[h.id][2])}
}
function roomPreview(r,issue=null){
 const ok=!issue;
 c.save();let [x,y,u,v]=bounds(r);let f=ok?'#b8f35a':'#ff7454';b(x,y,u-x,v-y,ok?'#c5ed4c29':'#fa412239');c.strokeStyle=f;c.lineWidth=1.5;c.setLineDash([4,3]);c.strokeRect(x,y,u-x,v-y);c.restore();
 if(r.kind==='theater'){
   c.save();c.globalAlpha=ok?.55:.18;at(r.x*TILE,r.y*TILE,()=>theaterArt(null,true));c.restore()
 }
 for(let i=0;i<r.slots;i++)b(floorX(r,i)-17,v-10,34,2,f);
 if(ok){overlayText(roomName(r),r.x*TILE,r.y*TILE-35,white,10);return}
 // Keep the reason in view even with the pointer at the edge of the map.
 const size=clamp(round(15/S),8,17);
 c.save();c.font=size+'px Clover,monospace';
 const w=min(view.w-6,Math.ceil(c.measureText(issue[0]).width)+14);
 const tx=clamp(r.x*TILE,view.x+3+w/2,view.x+view.w-3-w/2);
 const ty=clamp(r.y*TILE-(r.kind==='theater'?103:35)-size-9,view.y+size+6,view.y+view.h-size-6);
 box(tx-w/2,ty-size/2-5,w,size+10,'#ff9168',3);
 box(tx-w/2+1,ty-size/2-4,w-2,size+8,'#60232c',2);
 c.fillStyle='#fff4d6';c.textAlign='center';c.textBaseline='middle';c.fillText(issue[0],tx,ty,w-8);c.restore()
}
function slotPick(r,x){
 let empty=[];for(let i=0;i<r.slots;i++)if(!hasFixture(r,i)&&(!r.furn[i]||(plan?.from===r&&plan.i===i)))empty.push(i);
 return empty.sort((i,j)=>abs(floorX(r,i)-x)-abs(floorX(r,j)-x))[0]
}
function roomAt(u,v){
 let r={...plan,x:clamp(round(u/TILE),-XMAX+plan.slots,XMAX-plan.slots),y:clamp(round((v+(plan.kind==='theater'?103:35))/TILE),5,YMAX)};
 return r
}
function decoratePreview(rooms){
 const pos=hover?coords(hover.x,hover.y):mode==='room'&&plan.kind==='theater'?{x:cam.x,y:cam.y}:null;
 if(mode==='furnish'&&plan){
    for(let r of rooms)for(let i=0;i<r.slots;i++)if(!hasFixture(r,i)&&(!r.furn[i]||(plan.from===r&&i===plan.i))){
      let x=floorX(r,i),y=r.y*TILE,hi=pos&&inside(r,pos.x,pos.y)&&slotPick(r,pos.x)===i;
      box(x-17,y-40,35,39,'#ffe08744',3);b(x-16,y-2,33,2,'#fff897');
      if(hi){c.globalAlpha=.82;if(r.kind==='pool'&&plan.k==='float')poolPiece(r,i,{v:0});else furn(plan.k,x,y-2);c.globalAlpha=1}
      else{e(x,y-19,8,8,ink);e(x,y-19,7,7,'#eec65c');b(x-4,y-20,9,3,ink);b(x-1,y-23,3,9,ink)}
    }
 }
 if(!pos||!$('veil').hidden||game.classList.contains('drag'))return;
 let {x,y}=pos;
 if(mode==='room'){
   let r=roomAt(x,y);roomPreview(r,placementIssue(r,null,y))
 }else if(mode==='dig'&&y>13){
    const hint=intentAt(pos);if(!hint||hint.action==='soil'||fillStroke)return;
    if(hint.action==='fill'){fillTint(hint.tile,hint.blocked);return}
    const {x:tx,y:ty,node}=hint,tint=hint.action==='dig'?'#ffd568':'#89ffcf';
    let size=node?20:10;c.globalAlpha=.85;
    for(let i of [-1,1])for(let j of [-1,1]){
      let u=tx+i*size,v=ty+j*size;
      l(u,v,u-5*i,v,tint,2);l(u,v,u,v-5*j,tint,2)
    }c.globalAlpha=1
 }
}
function drawHog(h){
 const {x,y,dig,scale,mirror}=screenHog(h);if(!onScreen(x,y))return;
 if(h.flight){drawFloat(h,x,y);return}
 if(h.sit&&h.activity==='sauna'){saunaGuest(h,x,y);return}
 let go=!!h.job,walk=go&&!dig;
 let phase=h.anim*(go?(dig?2.7:h.job.greet?6/speed:scenic(h)?min(12,2.35*walkPace(h))/speed:h.job.rest==='music'?12:h.job.rest?6:min(12,(h.coffee>0?8:3.8)*(h.brisk?2:1))):.56)+h.id*.27;
 const swimming=h.activity==='pool'&&h.sit;
 if(!swimming)e(x,y,17*scale,2,'#281118a7');
 let selected=focusId===h.id,over=hover&&mode==='dig'&&hogAt(coords(hover.x,hover.y))===h;
 if(selected&&!swimming){e(x,y,18*scale,3,'#ffcd3a');e(x,y,15*scale,2,'#8c431b')}
 let surface=h.y*TILE-14+round(sin(time*3+x*.11));
 if(swimming){c.save();c.beginPath();c.rect(round(x)-40,surface-80,80,80);c.clip()}
 drawCharacter(h,x,y,scale,mirror||h.dir,phase,dig||(go&&!h.job.steps.length&&!!h.job.build),walk);
 if(!h.job&&!h.sit&&!h.out){
   const r=whichRoom(x,y);
   if(r?.kind==='music'&&x===fixtureX(r))at(x,r.y*TILE,keyboardFront)
 }
 if(swimming){
    c.restore();
    for(let d of [-1,1]){
      const a=d*sin((h.duration-h.sit)*5);
      b(x+d*12-6,surface-1,13,2,'#d3ffff');b(x+d*9-4,surface+2,7,1,'#87eeff');
      paw(h.id,x+d*12,surface-2-max(0,a*4));
      for(let j=1;j<=3;j++)b(x+d*(12+3*j),surface-1-max(0,(a+.25)*j*3),2,2,white)
    }
 }
 if((h.coffee>0||h.job?.greet||h.job?.rest==='music')&&walk&&!dig)for(let i=0;i<3;i++)b(x-(19+i*3)*h.dir-4,y-7-i*6,8,1,'#ffdd70');
 if((selected||over)&&h.activity!=='steve'){
   let j=y-(h.id===5&&h.outfit==='scarf'?35:46)*scale+sin(time*4)*1.3;
   poly([x-6,j-6,x+6,j-6,x,j],ink);poly([x-4,j-5,x+4,j-5,x,j-1],'#ffe051');
   if(over)overlayText(names[h.id],x,j-13,'#fff5c4',10)
 }
 if(go&&h.job.build&&!h.job.steps.length){box(x-14,y-47,29,5,ink);b(x-13,y-46,fl(27*h.job.pct),3,'#b1e74f')}
}
// Keep painted portions of the world at their own coordinates. A new dig
// changes a few neighboring patches even when the whole valley is in view.
const scenery=new Map(),oreArt=new Map(),changedNodes=new Set();
let backdrop,panX=0,panY=0;
let sceneStamp=-1,pathCount=0,nearby=[];
const nearbyRooms=(x,y,w,h)=>G.rooms.filter(a=>{
 const u=a.x*TILE,v=a.y*TILE,r=half(a)+22;
 return u>x-r&&u<x+w+r&&v>y-30&&v<y+h+ht(a)+22
});
function paintPatch(tile,x,y,u=x,v=y,w=256,h=256){
 paint(tile,()=>{
   c.translate(-x,-y);
   c.beginPath();c.rect(u,v,w,h);c.clip();
   landscape(u,v,w,h);passages(u,v,w,h)
 })
}
function sceneTiles(x,y,w,h){
 const guard=90;
 const shift=!backdrop||sceneStamp!==terrainStamp||pathCount>G.paths.length||backdrop.width!==w+2*guard||backdrop.height!==h+2*guard||x<panX||x>panX+2*guard||y<panY||y>panY+2*guard;
 if(shift){
   panX=x-guard;panY=y-guard;
   if(!backdrop||backdrop.width!==w+2*guard||backdrop.height!==h+2*guard)backdrop=canvas(w+2*guard,h+2*guard)
 }
 if(sceneStamp!==terrainStamp||pathCount>G.paths.length){
   scenery.clear();sceneStamp=terrainStamp;pathCount=G.paths.length
 }
 const updates=[];
 while(pathCount<G.paths.length){
   const [x1,y1,x2,y2]=G.paths[pathCount++];
   const u=min(x1,x2)-38,v=min(y1,y2)-50,right=max(x1,x2)+38,bot=max(y1,y2)+22;
   updates.push([u,v,right,bot]);
   for(let i=fl(u/256);i<=fl(right/256);i++)for(let j=fl(v/256);j<=fl(bot/256);j++){
     const tile=scenery.get(i*64+j);
     if(tile)paintPatch(tile,i*256,j*256,u,v,right-u,bot-v)
   }
 }
 for(const n of changedNodes){
   const halfSize=['geode','fossil','grove'].includes(n.t)?74:40;
   updates.push([n.x*TILE-halfSize,n.y*TILE-halfSize,n.x*TILE+halfSize,n.y*TILE+halfSize])
 }
 changedNodes.clear();
 if(shift)paintBackdrop(panX,panY,backdrop.width,backdrop.height);
 else if(updates.length){
   // Merge adjacent ore and tunnel damage. Distant workers stay independent.
   const regions=[];
   for(let [l,t,r,b] of updates){
     if(l>=panX+backdrop.width||t>=panY+backdrop.height||r<=panX||b<=panY)continue;
     for(let j=regions.length-1;j>=0;j--){
       let q=regions[j];if(q[2]<l||q[0]>r||q[1]>b||q[3]<t)continue;
       regions.splice(j,1);l=min(l,q[0]);r=max(r,q[2]);t=min(t,q[1]);b=max(b,q[3])
     }
     regions.push([l,t,r,b])
   }
   for(let [l,t,r,b] of regions)paintBackdrop(l,t,r-l,b-t)
 }
 if(y<0)c.clearRect(0,0,w,min(-y,h));
 c.drawImage(backdrop,panX-x,panY-y)
}
function paintBackdrop(x,y,w,h){
 paint(backdrop,()=>{
 c.translate(-panX,-panY);
 c.beginPath();c.rect(x,y,w,h);c.clip();
 if(y<0)c.clearRect(x,y,w,min(-y,h));
 const limit=max(48,(Math.ceil(backdrop.width/256)+3)*(Math.ceil(backdrop.height/256)+3));
 for(let j=fl(y/256);j<(y+h)/256;j++)for(let i=fl(x/256);i<(x+w)/256;i++){
   const k=i*64+j,u=i*256,v=j*256;
   let tile=scenery.get(k);
   if(tile)scenery.delete(k);
   else{
     tile=canvas(256,256);
     paintPatch(tile,u,v)
   }
   scenery.set(k,tile);
   c.drawImage(tile,u,v)
 }
 while(scenery.size>limit)scenery.delete(scenery.keys().next().value);
 for(const n of nodes.values()){
   const u=n.x*TILE,v=n.y*TILE;
   if(u<x-74||v<y-74||u>x+w+74||v>y+h+74)continue;
   if(seen[idx(n.x,n.y)])drawOre(n,u,v);
   else if(['chest','gem','purple','coral','safe'].includes(n.t))buriedGlow(n.t==='chest'||n.t==='safe'?'warm':'cold',u,v)
 }
 })
}
function drawOre(n,u,v){
 const type=n.t,rare=type==='grove'||type==='geode'||type==='fossil';
 const key=rare?type+((idx(n.x,n.y)*7)%5):type==='caps'&&n.y>30?'caps2':type;
 const halfSize=rare?74:40;
 if(!oreArt.has(key)){
   const image=canvas(halfSize*2,halfSize*2);
   paint(image,()=>{c.translate(halfSize-u,halfSize-v);terrainNode(type,u,v,n.y)});
   oreArt.set(key,image)
 }
 c.drawImage(oreArt.get(key),u-halfSize,v-halfSize)
}
function buriedGlow(kind,x,y){
 if(!oreArt.has(kind))oreArt.set(kind,paint(canvas(32,32),()=>glow(16,16,16,kind==='warm'?'#ffca5a88':'#90d4ff53')));
 c.drawImage(oreArt.get(kind),x-16,y-16)
}
function drawFurnishings(a){
    for(let [j,f] of a.furn.entries()){
     if(!f)continue;
     let u=floorX(a,j),v=a.y*TILE-2;if(!onScreen(u,v,64))continue;
     if(a.kind==='pool'&&f.k==='float'){poolPiece(a,j,f);continue}
     if(playedPiece(f.k)&&G.crew.some(h=>h.sit&&(h.activity===f.k||h.activity==='music')&&h.x===u/TILE&&h.y===a.y))continue;
     const station=f.k==='stove'||f.k==='fish';
     const helper=station?stationUser(f.k,u/TILE,a.y):f.k==='goat'?goatStage(a,j):null;
     const atWork=(f.k==='counter'||f.k==='mat')&&G.crew.some(h=>h.sit&&h.activity===f.k&&h.x===u/TILE&&h.y===a.y);
     if(atWork&&f.k==='counter')continue;
     furn(f.k,u,v,f.v,time,atWork||f.until>G.t,helper);
     if(!station&&!atWork&&f.until>G.t){heart(u+sin(time*3),v-49+sin(time*4)*2);star(u-11,v-48,white,1)}
    }
}
function render(){
 let {x,y,w,h}=view;
 // Above the trees, leave the terrain cache in place for the return trip.
 if(y<0)skyWindow(night());
 if(y+h<=-205&&kikiFlight()){
   nearby=[];bubbleTargets.length=0;
   c.clearRect(0,0,w,h);c.save();c.translate(-x,-y);
   drawHog(resident(3));flightCursor();c.restore();return
 }
 sceneTiles(x,y,w,h);
 nearby=nearbyRooms(x,y,w,h);
 c.save();c.translate(-x,-y);
 drawSurface();drawVisitors();
 for(let n of nodes.values()){
    if(!onScreen(n.x*TILE,n.y*TILE,74))continue;
    const i=idx(n.x,n.y);
    if(!seen[i]){
       if(n.t==='chest'||n.t==='safe'||n.t==='gem'||n.t==='purple'||n.t==='coral'){star(n.x*TILE,n.y*TILE,light,2+fl(sin(time*3+i)*1.4))}
       continue
    }
    let u=n.x*TILE,v=n.y*TILE;
    if(['gem','coral','purple','chest','nuts','safe'].includes(n.t)){
       let f=sin(time*3.6+i);
       if(f>-.35)star(u-13,v-12,'#fffda1',f>.6?3:1);
       if(f<-.15)star(u+15,v-4,white,2)
    }
 }
 for(let a of nearby){
    roomEffects(a);
    drawFurnishings(a);
    let xx=a.x*TILE,yy=a.y*TILE;
    for(let i=0;i<8;i++){let j=i*33+a.style;
      let u=xx+sin(j*7+time*.17)*(half(a)-10),v=yy-10-(j*19+time*4)%43;
      if(sin(time*1.8+j)>-.25)p(u,v,'#ffdd71c7')
    }
 }
 // Feather the line between the surveyed burrow and the unexplored depths.
 c.save();c.imageSmoothingEnabled=true;c.globalAlpha=.8;
 c.beginPath();c.rect(x,6,w,D);c.clip();
 // Keep a pixel beyond each edge for interpolation. Only expand the portion
 // of the exploration mask that can affect this frame.
 const x0=-(XMAX+.5)*TILE,y0=-TILE/2;
 const sx=max(0,fl((x-x0)/TILE)-1),sy=max(0,fl((y-y0)/TILE)-1);
 const spanX=min(fog.width,Math.ceil((x+w-x0)/TILE)+1)-sx;
 const spanY=min(fog.height,Math.ceil((y+h-y0)/TILE)+1)-sy;
 if(spanY>0&&spanX>0)c.drawImage(fog,sx,sy,spanX,spanY,x0+sx*TILE,y0+sy*TILE,spanX*TILE,spanY*TILE);
 c.restore();
 if(y<12&&x+w>BANK*TILE&&horizon.right===R)b(R-TILE/2,6,TILE/2,11,'#24172a');
 drawCaverns();drawDigSites();drawFills();
 for(let a of G.crew)if(a.job)dotPath(a);
 // Keep a followed resident in front when everyone crowds together.
 const lead=G.greeting?.id??follow;
 for(let a of G.crew)if(a.id!==lead)drawHog(a);
 if(lead>=0)drawHog(resident(lead));
 drawPets();drawDrummer();
 if(mode==='dig')for(let r of nearby)roomPencil(r);
 bubbleTargets.length=0;
 for(let h of G.crew)activityBubble(h);
 decoratePreview(nearby);
 if(G.carParked||placingCar())drawRoadsideCar(hover?coords(hover.x,hover.y):null);
 if(tuning()||aerialFlash>time)signalArt(hover?coords(hover.x,hover.y):null);
 for(let a of particles){c.globalAlpha=clamp(a.t*4,0,1);b(a.x,a.y,2,2,a.f)}c.globalAlpha=1;
 for(let q of popups){c.globalAlpha=min(1,q.t*2);overlayText(q.msg,q.x,q.y,light,10)}c.globalAlpha=1;
 if(kikiFlight())flightCursor();
 c.restore()
}
let then=0,lastHUD=0,lastSave=0,menuPainted=false;
function frame(ts){
 if(!innerWidth||!innerHeight){requestAnimationFrame(frame);return}
 if(!screenW||!screenH)sizing(true);
 let dt=clamp((ts-then)*.001,0,.22);then=ts;
 if(screening){screeningFrame();requestAnimationFrame(frame);return}
 // Game time is frozen behind a dialog. Keep its backdrop until the
 // menu or canvas changes, without interrupting autosave or movie playback.
 if(lock&&menuPainted){
   if(ts-lastSave>5000){lastSave=ts;save()}
   requestAnimationFrame(frame);return
 }
 if(!paused&&!lock){
   time+=dt;G.t+=dt*speed;valleyStep(dt);
   let n=Math.ceil(dt*speed/(G.crew.some(h=>h.job?.rest==='music')?.014:.025));
   for(let j=0;j<n&&!lock;j++){for(let h of G.crew){step(h,dt*speed/n);if(lock)break}if(!lock){updatePets(dt*speed/n);updateSession()}}
   for(let a of particles){a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=98*dt;a.t-=dt}
   particles=particles.filter(a=>a.t>0);
   for(let a of popups){a.t-=dt;a.y-=dt*10}popups=popups.filter(a=>a.t>0)
 }
 if(!lock){
   let x=(keys.has('ArrowRight')||keys.has('d'))-(keys.has('ArrowLeft')||keys.has('a')),y=(keys.has('ArrowDown')||keys.has('s'))-(keys.has('ArrowUp')||keys.has('w'));
   if(x||y){follow=-1;cam.x+=x*dt*560/S;cam.y+=y*dt*560/S}
   if(follow>=0)followTraveler(resident(follow),dt);
   skyControls();orchardStep(dt);
   camera()
 }
 render();menuPainted=lock;
 if(!lock&&ts-theaterLast>550){theaterLast=ts;if(!checkMarquee())checkEncore()}
 if(ts-lastHUD>135){
   lastHUD=ts;miniMap();counters();
   // The world can scroll under a stationary mouse, changing a walk to a dig.
   if(hover&&!lock)mapHint(hover.x,hover.y)
 }
 if(ts-lastSave>5000){lastSave=ts;save()}
 requestAnimationFrame(frame)
}
