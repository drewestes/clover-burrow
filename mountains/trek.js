const data='__PIP__';
let hero,ground,clock=.18,evening=0,skyMode=0,x=0,z=4.25,angle=.37,phase=0,pace=0,jump=0,flying=0,hop=0;
let yaw=0,pitch=.116,zoom=8.58,camX=0,camY=2.39,camZ=4.25,targetYaw=0,offsetPitch=0,offsetZoom=0,viewOnly=false;
let vx=0,vz=0,started=false,paused=false,air=-1,bufferHop=0,grounded=0,lastDust=0;
let width=1200,heightPx=740,aspect=1200/740,fov=.86,pixel=1,ready=false,toastUntil=0,activeTime=0;
let stick=null,orbit=null,sx=0,sz=0,puffs=[],spores=[],hits=[],effects=null,nearby='',movingSince=-10;
const keys=new Set();
const stops=[
 ['Skyline Drive',-1.65,4.32,0,.116,8.62,2.39,.205],
 ['Crescent Rock',-17.21,.91,.102,.087,8.95,2.63,PI+.29],
 ['Big Meadows',-15.31,10.04,-3.033,.232,8.22,1.975,.61],
 ['Dark Hollow Falls',8.34,12.41,-2.76,.176,7.43,1.965,.68],
 ['Footbridge',11.15,4.66,-.148,.261,8.77,1.845,PI-.12]
];
let at=0;
// Generate the same seeded scenery in small batches while the car is on
// the road. Finish each batch before yielding so random draws stay in order.
function* makeWorld(){
 hero=readPip(data);yield;
 for(const build of [trailSign,ledge,water,bridge]){build();yield}
 yield* woodlands();yield* field();visitors();yield;
 for(let g of groups)g.base=groundY(g.x,g.z);
 ground=yield* terrain();yield;
 castShadows(grove,sunVP,()=>{for(let g of groups)if(g.cast)draw(g.buf);fawnDraw(x,z)});
 for(let i=0;i<179;i++){
  let x=rand(-22,22),z=rand(.71,20.78);spores.push({x,z,y:groundY(x,z)+rand(.625,3.47),r:rand(.009,.023),t:rnd()*TAU})
 }
}
function world(){for(const batch of makeWorld()){} }
const vertical=()=>deck(x,z)?height(x,z):abs(x-stream(z))<span(z)+.24?max(height(x,z),waterY(z)-.183):height(x,z);
function portraitFrame(){
 return at===0?(started?smooth(.85,0,clock-activeTime):1):0
}
function landAt(i){
 arrivalStart=-100;
 nearby='';at=i;let [,a,b,t,p,d,h,f]=stops[i];
 camX=x=a;camZ=z=b;camY=vertical()+h;
 vx=vz=phase=pace=hop=flying=jump=grounded=bufferHop=0;
 angle=f;yaw=targetYaw=t;offsetPitch=offsetZoom=0;pitch=p;zoom=d;air=-1;started=false;
 puffs.length=0;keys.clear();movingSince=-10;
}
function start(){
 if(started)return;started=true;activeTime=clock;
}
function dust(n=1){
 if(indoors)return;
 for(let i=0;i<n;i++)puffs.push({x:x+rand(-.19,.19),y:height(x,z)+.095,z:z+rand(-.17,.17),a:rnd()*TAU,r:rand(.068,.146),age:0})
}
// Block the face itself. Resolve along the crossing axis, never send a player
// on the upper bank downstream. The corners remain easy to walk around.
const fallFace={west:8.78,east:15.56,foot:16.27,lip:19.14};
function guardFalls(oldX,oldZ){
 let {west,east,foot,lip}=fallFace;
 if(x<=west||x>=east||z<=foot||z>=lip)return;
 if(oldZ>=lip){z=lip;return}
 if(oldZ<=foot){z=foot;return}
 if(oldX<=west){x=west;return}
 if(oldX>=east){x=east;return}
 const d=Math.min(x-west,east-x,z-foot,lip-z);
 if(d===x-west)x=west;else if(d===east-x)x=east;else if(d===z-foot)z=foot;else z=lip
}
// Active trail time only. Each shortcut moves the same evening forward
// or back. Night holds until the player chooses another golden hour.
const duskLength=180,twilightLength=90;
let arrivalStart=-100,skyTarget=0;
function setSky(index){skyTarget=skyMode=index}
function passSun(dt){
 if(skyTarget<1)skyTarget=min(1,skyTarget+dt/duskLength);
 else if(skyTarget<2)skyTarget=min(2,skyTarget+dt/twilightLength);
 skyMode=floor(skyTarget);
 evening=mix(evening,skyTarget,1-exp(-dt*2.35));
 if(abs(evening-skyTarget)<.000012)evening=skyTarget
}
function update(dt){
 if(paused)return;
 clock+=dt;
 if(clock-arrivalStart>=3.7)passSun(dt);
 if(crossing){stepAcross(dt);return}

 let hit=(...codes)=>codes.some(k=>keys.has(k))?1:0;
 let ix=hit('KeyD','ArrowRight')-hit('KeyA','ArrowLeft')+sx,iz=hit('KeyS','ArrowDown')-hit('KeyW','ArrowUp')+sz;
 let strength=hypot(ix,iz),keyOrbit=hit('KeyE')-hit('KeyQ');
 targetYaw+=keyOrbit*dt*2.35;
 let fast=hit('ShiftLeft','ShiftRight')||(stick!==null&&strength>.92);
 let speed=indoors?(fast?5.7:3.26):fast?7.95:4.66;
 if(restingHere()){
  if(strength>.105)leaveSeat();
  else{
   if(atSupper)tableOrbit(dt);else yaw=mix(yaw,targetYaw,1-exp(-dt*9));
   return
  }
 }
 let response=1-exp(-(strength>.105?14:19)*dt);
 if(strength<.105){ix=iz=0}else{ix/=max(1,strength);iz/=max(1,strength);start()}
 let ca=cos(yaw),sa=sin(yaw);
 vx=mix(vx,(ix*ca+iz*sa)*speed,response);
 vz=mix(vz,(iz*ca-ix*sa)*speed,response);
 let v=hypot(vx,vz);
 if(v>.08){
  let d=atan2(vx,vz)-angle;
  angle+=atan2(sin(d),cos(d))*(1-exp(-16*dt));
  phase=(phase+dt*min(2.94,v*.435))%1;
 }
 pace=mix(pace,smooth(.06,2.26,v),1-exp(-18*dt));
 if(bufferHop>0&&air<0){air=0;bufferHop=0;start();dust(4)}
 bufferHop-=dt;grounded=max(0,grounded-dt);
 if(air>=0){
  air+=dt;hop=clamp(air/.68);jump=(indoors?3.2:5.32)*hop*(1-hop);
  flying=smooth(0,.124,hop)*smooth(1,.84,hop);
  if(hop>=1){air=-1;jump=flying=0;dust(8);grounded=.145}
 }else if(v>1&&clock-lastDust>(fast?.057:.102)){dust();lastDust=clock}
 const oldX=x,oldZ=z;
 x+=vx*dt;z+=vz*dt;
 if(indoors){stepHome(dt,oldX,oldZ,v);return}
 for(let i=0;i<2;i++){
  for(let b of solids){
   if(jump>b.h+.064)continue;
   let dx=x-b.x,dz=z-b.z,r=b.r+.456,d=dx*dx+dz*dz;
   if(d<r*r){
    d=sqrt(d)||.00001;
    x+=dx*(r/d-1);z+=dz*(r/d-1)
   }
  }
  x=clamp(x,-23.83,23.83);z=clamp(z,brink(x)+.61,24.06);
  guardFalls(oldX,oldZ);
  // The handrails stop sideways movement, unless Pip hops over.
  if(x>8.14&&x<14.68&&jump<.96){
   let d=z-4.66;
   if(abs(d)>.987&&abs(d)<1.53)z=4.66+Math.sign(d)*(abs(d-vz*dt)<1.275?.987:1.53)
  }
 }
 for(let p of puffs){p.y+=dt*.49;p.x+=cos(p.a)*dt*.54;p.z+=sin(p.a)*dt*.54;p.age+=dt}
 while(puffs.length&&puffs[0].age>.45)puffs.shift();
 if(v>.2)movingSince=clock;
 const move=smooth(3.2,.43,clock-movingSince),heroY=vertical();
 let slope=started?mix(.138,.336,move):stops[at][4];
 let dist=started?8.15+v*.118:stops[at][5];
 let h=heroY+(started?mix(2.09,1.38,move):stops[at][6])+jump*.342;
 pitch=mix(pitch,clamp(slope+offsetPitch,-.147,1.273),1-exp(-dt*5.6));
 zoom=mix(zoom,clamp(dist+offsetZoom,4.47,14.33),1-exp(-dt*5.3));
 yaw=mix(yaw,targetYaw,1-exp(-dt*16));
 camX=mix(camX,x,1-exp(-dt*10.5));camZ=mix(camZ,z,1-exp(-dt*10.5));camY=mix(camY,h,1-exp(-dt*10.2));
 nearby=hypot(x-sign[0],z-sign[1])<2.5?'home':hypot(x-door[0],z-door[1]+2.48)<2.38?'knock':''
}
function render(){
 if(indoors){renderHome();return}
 if(crossing&&crossing.enter)prepareThreshold();
 // Keep Pip facing the player through the blink. The camera stays put
 // for a breath, then pulls back along the trail into the normal follow view.
 const arrival=smooth(3.85,.94,clock-arrivalStart),homePose=portraitFrame();
 const tall=smooth(1.05,.47,aspect),narrow=smooth(.67,.4,aspect);
 const aim=mix(yaw,.137-.067*tall,arrival),tilt=mix(pitch,.092+.112*tall,arrival);
 let back=[sin(aim)*cos(tilt),sin(tilt),cos(aim)*cos(tilt)],right=[cos(aim),0,-sin(aim)],top=cross(back,right);
 let t=tan(.5*fov);
 const drift=homePose*(.67+1.56*tall);
 let center=add([camX,mix(camY,vertical()+1.345+.042*tall,arrival),camZ],scale(right,mix(drift,.155-.055*tall,arrival)));
 const near=3.55*(.459/t)*mix(1,1.11,tall)+narrow*.71;
 let eye=add(center,scale(back,mix(zoom+homePose*(.35+1.99*tall+2.03*narrow),near,arrival))),y=vertical();
 // Raise a trailing camera over the lip of the cascade and the hillside.
 for(let i=8;i>=2;i--){
  let l=i/8,a=mix(camX,eye[0],l),b=mix(camZ,eye[2],l);
  let h=height(a,b)+.21+.48*l;
  const ridge=smooth(6.2,4.2,abs(a-12.15))*smooth(15.65,17.26,b)*smooth(20.9,19.3,b);
  h=mix(h,max(h,5.9),ridge);
  eye[1]=max(eye[1],camY+(h-camY)/l)
 }
 back=unit(sub(eye,center));top=cross(back,right);
 let vp=mul(perspective(fov,aspect,.127,160),view(eye,right,top,back));
 let lean=grounded>0?.095*sin(grounded/.145*PI):0;
 let root=trans(x,y+jump,z,angle);root[5]=1-lean;
 function pip(){hero(root,phase,pace,flying,hop,(clock*.25)%1,smooth(.15,.70,clock-arrivalStart))}
 landscape(vp,eye,back,right,top,t,aspect,x,y,z,jump,pip,viewOnly,canvas.width,canvas.height,true)
}
// The view through the windows uses this same world, projection and clock.
function landscape(vp,eye,back,right,top,t,aspect,x,y,z,jump,pip,viewOnly,w,h,overlay){
 let seeSign=false,seeDoor=false;
 renderWorld(vp,eye,scale(right,t*aspect),scale(top,t),back,x,y,z,jump,pip,()=>{
  draw(ground);
  let dx=eye[0]-x,dz=eye[2]-z,d2=dx*dx+dz*dz;
  for(let g of groups){
   let base=g.base,v=sub([g.x,base+g.h*.5,g.z],eye),d=-dot(v,back),m=g.r+g.h*.57;
   if(d< -m||abs(dot(v,right))>d*t*aspect+m*(1+t*aspect)||abs(dot(v,top))>d*t+m*(1+t))continue;
   if(!g.cast&&g.r<6&&d>20)continue;
   let isSign=g.x===sign[0]&&g.z===sign[1],isDoor=g.x===door[0]&&g.z===door[1];
   if(g.solid||g.tree||g.r<3&&g.h>.96){
    let rx=g.x-x,rz=g.z-z,along=(rx*dx+rz*dz)/d2,a=clamp(along);
    let r=g.tree?(mix(y+1.1+jump,eye[1],a)-base>g.h*.335?g.r*.87+1:g.solid+.89):g.solid?g.r+.31:1.36;
    if(along>.025&&hypot(rx-a*dx,rz-a*dz)<r&&base+g.h+.654>mix(y+.36+jump,eye[1],a))continue;
    if(hypot(v[0],v[2])<r+.26&&base+g.h+.69>eye[1])continue
   }
   if(isSign)seeSign=true;if(isDoor){seeDoor=true;doorLeaf()}
   draw(g.buf)
  }
  wildMotion(x,z);fireflies()
 },viewOnly,w,h);
 if(overlay&&effects)effects(vp,heightPx*.5/t,seeSign,seeDoor,eye)
}
