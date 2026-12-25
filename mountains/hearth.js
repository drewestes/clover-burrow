// This is a separate coordinate space. No indoor colliders, jumps, seats
// or camera offsets are left on the trail. The clock belongs to both cells.
let indoors=false,atSupper=false,crossing=null,house=null,homeEffects=null;
const houseName='Homer’s Hearth',doorSpot=[-4.75,19.91];
function setParty(ids,hue){
 if(!Array.isArray(ids))return;
 const list=new Set([0,1,2,6,7]);
 for(const n of ids)if(Number.isInteger(n)&&n>=0&&n<=10)list.add(n);
 guests=list;wingColor=Number.isInteger(hue)&&hue>=0&&hue<3?hue:0;
}
function makeHouse(){
 if(house)return;
 const oldSeed=seed;seed=5173;
 const program=candleProgram(),label=wildflowerLabel(),panes=makeWindows();
 const interior=stagePart(()=>{walls();insideDoors();furniture();hearthFire();greenery()});
 const setting=stagePart(()=>{
  meal();
  for(let i=0;i<places.length;i++)stool(...places[i],seating[i]!==5)
 });
 const lights=stagePart(chandelier),party=makeGuests(),wing=buildWing();
 const map=depthTarget(1024);
 const shadow=mul([1/10,0,0,0,0,1/10,0,0,0,0,-1/8,0,0,0,0,1],view([0,2.93,0],[1,0,0],[0,0,-1],[0,1,0]));
 castShadows(map,shadow,()=>draw(setting));
 seed=oldSeed;
 house={program,panes,interior,setting,lights,party,wing,label,shadow,map}
}
function resetStride(){
 keys.clear();stick=orbit=null;bufferHop=sx=sz=vx=vz=jump=flying=grounded=hop=pace=phase=0;air=-1;
 puffs.length=hits.length=0;offsetZoom=offsetPitch=0;started=true;activeTime=clock-4
}
function openingAngle(){
 return crossing?.enter?smooth(.19,1.07,crossing.age):0
}
function openHearth(){
 if(indoors||crossing||paused||viewOnly)return;
 makeHouse();
 resetStride();nearby='';
 crossing={enter:true,age:0};
 // Place Pip on the latch side, clear of the outward swing.
 x=-2.54;z=19.17;angle=-.67;camX=door[0];camZ=20.04;camY=groundY(-4.75,20.85)+1.56;
 pitch=.123;yaw=targetYaw=PI+.045;zoom=6.63;
 if(portalFrame)portalFrame.stamp=-100
}
function goOut(){
 if(!indoors||crossing||paused||viewOnly)return;
 resetStride();nearby='';crossing={enter:false,age:0}
}
function stepAcross(dt){
 const trip=crossing;
 trip.age+=dt;
 if(trip.enter){
  const amount=openingAngle();
  zoom=6.63-amount*amount*2.31;camY=groundY(-4.75,20.85)+1.56-.19*amount;
  if(trip.age<1.34)return
 }else if(trip.age<.32)return;
 indoors=trip.enter;atSupper=false;resting=-1;crossing=null;resetStride();
 if(indoors){
  toastAt=clock+.17;
  x=camX=0;z=camZ=8.28+foyer;angle=PI;yaw=targetYaw=0;
  camY=stairHeight(x,z)+1.84;pitch=.151;zoom=4.86;
  nearby='';movingSince=clock-4
 }else{
  [x,z]=doorSpot;camX=x;camZ=z;angle=PI;camY=vertical()+1.85;
  yaw=targetYaw=PI+.04;pitch=.198;zoom=7.33;nearby='knock';movingSince=clock-2
 }
 if(homeEffects)homeEffects('crossed',indoors)
}
let approach;
function takeSeat(){
 if(!indoors||crossing||paused||restingHere())return;
 approach={x,z,yaw,pitch,zoom};
 resetStride();atSupper=true;nearby='stand';
 x=0;z=4.15;angle=PI;yaw=targetYaw=PI;
 pitch=.08;zoom=5.23;
 if(homeEffects)homeEffects('seat',true)
}
function leaveSeat(){
 if(!restingHere())return;
 resting=-1;atSupper=false;nearby='';
 ({x,z,yaw,pitch,zoom}=approach);
 camX=x;camZ=z;targetYaw=yaw;camY=stairHeight(x,z)+1.55;
 angle=atan2(-x,-z);offsetZoom=offsetPitch=0;
 if(homeEffects)homeEffects('seat',false)
}
function tableOrbit(dt){
 yaw=mix(yaw,targetYaw,1-exp(-dt*9));
 pitch=mix(pitch,clamp(.078+offsetPitch,-.28,.72),1-exp(-dt*7));
 zoom=mix(zoom,clamp(5.33+offsetZoom,3.64,7.46),1-exp(-dt*7))
}
// Constrain the two stair rails by the axis Pip crossed, so neither
// pushing diagonally nor hopping can strand Pip underneath the landing.
function stepHome(dt,oldX,oldZ,v){
 const dtCamera=1-exp(-dt*13);
 if(max(x,oldX)>7.41){
  const can=(a,b)=>a<=7.41?b>=-5.705&&b<=-1.935:wingFloor(a,b);
  if(!can(x,oldZ))x=oldX;
  if(!can(x,z))z=oldZ;
  if(oldX<=7.41&&x<=7.41)z=oldZ+vz*dt
 }
 if(x<=7.41){
 z=clamp(z,-8.72,9.032+foyer);
 if(z>5.285+foyer){
  if(oldZ<=5.285+foyer&&abs(x)>1.365&&abs(x)<2.187)z=5.285+foyer;
  else if(oldZ>5.285+foyer){
   if(abs(oldX)<1.85)x=clamp(x,-1.362,1.362);
   else x=oldX>0?max(x,2.189):min(x,-2.189)
  }
 }
 if(x< -7.43&&oldX< -7.43)z=clamp(z,-5.698,-1.94);
 x=clamp(x,-10.87,10.87);
 if(z< -5.698||z> -1.94)x=clamp(x,-7.43,7.43);
 if(abs(x)>2.08&&z>8.42+foyer)z=8.42+foyer;
 if(abs(x)<2.974&&z< -7.118)z=-7.118;
 if(abs(x)>3.142&&z< -7.816)z=-7.816;
 if(z> -1.228&&z<7.62&&abs(x)>5.807){
  if(oldZ<=-1.228)z=-1.228;
  else if(oldZ>=7.62)z=7.62;
  else x=Math.sign(x)*5.807
 }
 const goatDx=x-bookCritic[0],goatDz=z-bookCritic[1],distance=hypot(goatDx,goatDz);
 if(distance<1.2){x=bookCritic[0]+1.2*goatDx/(distance||1);z=bookCritic[1]+1.2*goatDz/(distance||1)}
 for(let [a,b] of places){
  const dx=x-a,dz=z-b,d=hypot(dx,dz),r=b>4?.856:1.003;
  if(d<r){
   const k=r/max(d,.001);
   x=a+dx*k;z=b+dz*k
  }
 }
 if(abs(x)<2.141&&abs(z)<3.872){
  if(abs(oldX)>=2.141)x=oldX>0?2.141:-2.141;
  else z=oldZ>=0?3.872:-3.872
 }
 }
 if(v>.2)movingSince=clock;
 pitch=mix(pitch,clamp(.249-.092*smooth(5.1+foyer,8.49+foyer,z)+offsetPitch,-.187,1.13),1-exp(-dt*5.8));
 zoom=mix(zoom,clamp(4.91+offsetZoom,2.11,7.65),1-exp(-dt*6.8));
 yaw=mix(yaw,targetYaw,1-exp(-dt*16));
 camX=mix(camX,x,dtCamera);camZ=mix(camZ,z,dtCamera);
 camY=mix(camY,1.52+stairHeight(x,z)*1.23+jump*.41,dtCamera);
 const room=chamberAt(x,z);
 nearby=room>=0?restAction(room):abs(x)<1.568&&z>8.48+foyer?'outside':
   abs(x)<3.88&&abs(z)<6.04?'dine':''
}
function homeCamera(a){
 const tall=clamp((1.2-a)*1.14),fy=clamp(.903+.57*tall+.05*offsetZoom,.766,1.535);
 const b=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)];
 let center=[camX,camY,camZ],eye;
 if(resting>=0)return restCamera(fy);
 if(atSupper){
  const r=zoom-1.9;
  eye=[sin(yaw)*r*.517,2.694+pitch*1.562,cos(yaw)*r];
  center=[-sin(yaw)*2.05,2.072-pitch*1.69,-cos(yaw)*2.72]
 }else{
  let d=zoom+.34*tall;
  // Shorten the boom against walls, side passages and the arch of the roof.
  for(let i=1;i<=32;i++){
   const [u,h,w]=add(center,scale(b,d*i/32));
   if(u>7.533){
    if(roomCameraBlocked(u,h,w)){d=max(.12,d*(i-1)/32);break}
    continue
   }
   const inPassage=w>=-5.98&&w<=-1.661;
   const roof=abs(u)>7.66&&inPassage?
    1.75+2.16*sqrt(max(0,1-((w+3.82)/2.29)**2)):
    2.86+3.87*sqrt(max(0,1-(u/8.11)**2));
   if(w>9.268+foyer||w< -7.611||abs(u)>(inPassage?11.018:7.58)||h>roof||
       abs(u)>6.07&&w>-.93&&w<7.35&&h<4.12){
    d=max(.12,d*(i-1)/32);break
   }
  }
  eye=add(center,scale(b,d));
  if(d<3.52){eye[1]+=max(0,3.52-d)*.089;center=add(eye,scale(b,-1))}
  eye[1]=max(.641+stairHeight(eye[0],eye[2]),eye[1]);
  if(abs(eye[0])<3.13&&abs(eye[2])<4.77){
   eye[1]=max(eye[1],2.84+.35*smooth(3.9,1.84,abs(eye[0])))
  }
 }
 return {eye,center,fy}
}
function prepareThreshold(){
 if(!portalFrame)portalFrame=doorTarget();
 if(!portalFrame.ready)return;
 if(clock-portalFrame.stamp<.31)return;
 const {w,h}=portalFrame;
 gl.bindFramebuffer(gl.FRAMEBUFFER,portalFrame.f);
 paintHouse({eye:[.07,3.406,9.24+foyer],center:[0,1.597,-.8],fy:.69},w,h,true);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);portalFrame.stamp=clock
}
function renderHome(){
 paintHouse(homeCamera(aspect),canvas.width,canvas.height,false)
}
function paintHouse({eye,center,fy},w,h,portal=false){
 const {program:p,panes,interior,setting,lights,party,wing,label,shadow,map}=house;
 const back=unit(sub(eye,center)),right=unit(cross(up,back)),top=cross(back,right);
 const l=h/(2*tan(fy/2));
 const vp=mul(perspective(fy,w/h,.087,78),view(eye,right,top,back));

 gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.useProgram(p.p);active=p;
 bindTex(p.wood,wisps,0);
 bindTex(p.label,label,2);bindTex(p.shadeMap,map.t,3);
 gl.uniformMatrix4fv(p.vp,false,vp);gl.uniformMatrix4fv(p.shadow,false,shadow);
 gl.uniform3fv(p.eye,eye);gl.uniform3fv(p.pip,portal||viewOnly||restingHere()?[44,5,44]:[x,stairHeight(x,z)+jump,z]);
 gl.uniform1f(p.time,clock);gl.uniform1f(p.evening,evening);
 gl.uniform1f(p.opacity,1);colorGuest(2);
 if(eye[0]<13.2||abs(eye[2]-galleryZ)<2.6){
 draw(interior);draw(setting);
 if(eye[1]<4.109||hypot(eye[0],eye[2])>3.41)draw(lights);
 party();
 }
 wing(eye,portal);
 const opacity=atSupper?1:smooth(2.76,3.84,hypot(x-eye[0],z-eye[2]));
 if(resting>=0&&!viewOnly)restPose();
 else if(!portal&&!viewOnly&&opacity>0){
  gl.uniform1f(p.opacity,opacity);
  const pos=atSupper?trans(0,.805,4.15,PI,.848):trans(x,stairHeight(x,z)+jump,z,angle,.831);
  hero(pos,phase,pace,flying,hop,(clock*.25)%1)
 }
 if(!portal&&back[2]<.93&&eye[0]<12)panes(vp,eye);
 if(!portal&&homeEffects)homeEffects('paint',vp,l*heightPx/h,eye)
}
