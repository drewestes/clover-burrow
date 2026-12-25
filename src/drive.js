// The toy is a single reusable find. The parking spot is a location, not a second item.
const carStop=-117,carBayX=(carStop+3.97)*TILE;
const carBayY=()=>onTrail(carBayX)-3;
let carStartTime=-9,mountainRide=null;
const toyNoise=/*TOY_MOTOR*/null||'media/toy-motor.mp3';
const mountainTrack=/*MOUNTAIN_MUSIC*/null||'media/mountain-breeze.mp3';
const hearthTrack=/*HEARTH_MUSIC*/null||'media/homers-hearth.mp3';
const mountainDocument=/*SCENERY_PAGE*/null;
let motorSound=null;
function restoreToyCar(){
 carStartTime=-9;
 // Existing burrows can already have a recorded visit to this sign.
 G.carRead??=G.sights?.includes(carStop)??false;
 const shown=locateItem('findCar');
 if(G.found>=3||shown||G.carParked||G.collect.findCar){
   G.collect.findCar=true;
   if(shown)G.carParked=false;
   G.attic.findCar=shown||G.carParked?0:1
 }
}
function carView(){
 follow=-1;hover=null;
 if(cam.zoom>1.3||cam.zoom<.94||view.w<207){cam.zoom=min(1.14,screenW/(208*baseScale));sizing(false)}
 cam.x=carBayX-min(36,max(0,view.w/2-82));
 cam.y=view.h/2+min(originTop,-70-65/S);camera()
}
function selectToyCar(preferred){
 if(G.carParked){
   panel('Toy car','<div class="item">'+ic('findCar')+'<div>'+flavors.findCar+'<br><small>Parked at the Shenandoah sign</small></div></div>'+
    buttons(act('Visit car','visit',true),act('Put away','store'),act('Back','back')),a=>{
     if(a==='back'){findsMenu(preferred);return}
     closePanel();tool();
     if(a==='store'){
       G.carParked=false;G.attic.findCar=1;carStartTime=-9;save();
       toast('Toy car returned to Furnish → Finds.');return
     }
     carView()
   });
   return
 }
 const held=locateItem('findCar');
 offerDrive(held,preferred,false)
}
function offerDrive(held,preferred,moving){
 function place(road){
   if(!G.collect.findCar||G.carParked)return;
   if(!road&&held&&!moving){gotoRoom(held.r);inspectFind(held.r,held.i);return}
   const room=held?.r||spaceForPiece(preferred);
   const local=view.y<0&&onScreen(carBayX,carBayY(),29);
   closePanel();follow=-1;G.tips=false;
   if(road)carView();
   else if(room&&(!local||G.carRead))gotoRoom(room);
   tool('furnish',held?{k:'findCar',from:held.r,i:held.i,guided:road}:{k:'findCar',guided:road});
   sfx('pick');
   if(!road&&!room)toast('The rooms are full. Look for another place to park.',4)
 }
 if(!G.carRead){place(false);return}
 panel('Toy car','<div class="item">'+ic('findCar')+'<div>Nice day for a drive, don’t you think?</div></div>'+
  buttons(act('Yes','yes',true),act('No','no')),a=>place(a==='yes'))
}
function placingCar(){return mode==='furnish'&&plan?.k==='findCar'&&!G.carParked}
function validToyPlan(){
 if(!placingCar()||!G.collect.findCar)return false;
 const held=locateItem('findCar');
 return plan.from?held?.r===plan.from&&held.i===plan.i:!held&&G.attic.findCar===1
}
function carSlotHit(u,v){
 const d=max(16,26/S);
 return placingCar()&&abs(u-carBayX)<d&&abs(v-carBayY()+16)<d
}
function carAtSign(u,v){
 return G.carParked&&abs(u-carBayX)<max(34,27/S)&&abs(v-carBayY()+13)<max(17,22/S)
}
function carMotor(gain=.72,seek=0){
 if(!G.audio||!fx||G.jam||kikiFlight()||concertPlayer||document.hidden)return;
 if(motorSound)motorSound.pause();
 const a=motorSound=new Audio(toyNoise);
 a.volume=gain;
 if(seek)a.currentTime=seek;
 a.play().catch(()=>{})
}
function parkToyCar(){
 if(!validToyPlan()){tool();return}
 if(plan.from)plan.from.furn[plan.i]=null;
 else G.made++;
 G.carParked=true;G.attic.findCar=0;carStartTime=time;follow=-1;
 tool();save();carMotor();
 burst(carBayX,carBayY()-11,23,'#a5fffc');toast('The little engine just turned over…',3)
}
// Leave the previous driver and all other residents where they were.
// Use the normal interruption path so a reserved build is refunded once.
function callPip(){
 const pip=resident(2);
 if(!pip||!G.carParked||mountainRide)return;
 cancelJob(pip);
 const x=round(carBayX/TILE)+3;
 Object.assign(pip,{x,y:0,out:true,dir:-1,glide:{x:x*TILE+33,y:onTrail(x*TILE)-1,left:.48,duration:.48}});
 if(!G.trail.includes(x)){G.trail.push(x);extendSkyline(x);reveal(x,0,4)}
 focusId=pip.id;G.tips=false;
 closePanel();tool();carView();
 burst(x*TILE,onTrail(x*TILE)-8,12,light);
 save()
}
function rideQuestion(){
 if(!G.carParked||mountainRide)return;
 const who=selectedHog();
 if(who&&who.id!==2){
   const pip=resident(2);
   const aside=pip.job?.build?'His unfinished room will be canceled and the supplies returned.':
     pip.job||pip.sit||pip.auto?'He’ll stop what he’s doing and come to the car.':'';
   panel('Toy car','<div class="item">'+ic('hog2')+'<div>Pip has the keys...'+
     (aside?'<small>'+aside+'</small>':'')+'</div></div>'+
     buttons(act('Call Pip','call',true),act('Not yet','later')),a=>{
       if(a==='call')callPip();else closePanel()
     });
   return
 }
 panel('Shenandoah','<div class="item">'+ic('findCar')+'<div>The mountains are calling and Pip must go.</div></div>'+
  buttons(act('Let’s ride','ride',true),act('Not yet','later')),a=>{
    if(a==='ride'&&G.carParked)startDrive();
    else closePanel()
  })
}
function drawRoadsideCar(pos){
 const x=carBayX,y=carBayY();
 if(!onScreen(x,y,95))return;
 if(G.carParked){
   const age=max(0,time-carStartTime),hot=pos&&carAtSign(pos.x,pos.y);
   at(x,y,()=>{
     e(0,1,33,4,'#43263078');
     if(age<2.5||hot)glow(-22,-8,25,'#ffdf72a6');
     const ignition=age<2.25?round(sin(age*54)*(1.5-age*.5)):0;
     if(age<2.5)for(let i=0;i<8;i++){
      let t=(age*1.22+i/8)%1;
      c.save();c.globalAlpha=(1-t)*min(1,2.5-age);
      e(31+t*22,-6-t*18,1+t*5,1+t*4,'#f8e5c1');c.restore()
     }
     at(0,ignition,()=>toyCoupe(time,hot?.22:0,false,age<2.5||hot));
     if(age<4||hot||sin(time*2)>.65)star(-11,-29-2*sin(time*4),white,2)
   });return
 }
 if(!placingCar())return;
 const hot=pos&&carSlotHit(pos.x,pos.y),guided=plan.guided,q=sin(time*5.3);
 at(x,y-16,()=>{
  const s=clamp(1.61/S,1,2.1)*(guided?1.12+.094*q:1);
  c.scale(s,s);glow(0,0,19+q*3,guided?'#fff478b6':'#ffe38c78');
  for(let u of [-1,1])for(let v of [-1,1]){
    l(13*u,12*v,8*u,12*v,white,2);l(13*u,12*v,13*u,7*v,white,2)
  }
  e(0,0,10,10,ink);e(0,0,8,8,hot?'#69c383':guided?'#fda622':'#cf9135');
  b(-1,-5,3,11,white);b(-5,-1,11,3,white);
  if(guided){star(14,-16+q*2,light,2);star(-16,9-q*2,white,1)}
 })
}
// Brushed steel, rear louvers, a thin black rub strip and a gullwing door.
function toyCoupe(t,door=0,driver=false,lit=false,velocity=0){
 const steel='#acbcca',rim='#f0f4e6',metal='#64758e',jet='#212033',glass='#315373';
 poly([-33,-7,-31,-12,-20,-15,-7,-25,11,-25,25,-18,31,-18,33,-6,30,-3,-30,-3],ink);
 poly([-31,-7,-29,-11,-19,-14,-6,-23,11,-23,24,-16,29,-16,31,-8,30,-6,-30,-6],steel);
 poly([-18,-14,-6,-22,9,-22,14,-14],jet);poly([-14,-15,-5,-21,7,-21,10,-15],glass);
 path([-15,-15,-6,-22,7,-22],rim,1);l(-12,-15,-5,-20,'#80c9d5',2);
 for(let i=0;i<4;i++)l(11+i*3,-22+i*2,14+i*3,-15,jet,2);
 if(driver)at(-2,-12,()=>{c.scale(-.42,.42);face(2,false,false)});
 b(-30,-11,60,6,metal);b(-29,-13,58,5,steel);b(-29,-13,58,1,rim);
 b(-31,-10,63,2,jet);b(-32,-7,64,3,jet);
 b(29,-15,3,5,'#ff4328');b(-32,-11,7,3,lit?'#fffb9d':'#f1dfb6');
 if(lit){
   glow(-33,-10,12,'#fff4869e');b(-33,-11,7,2,'#fffdea');p(29,-14,'#ffe5a0');
   l(4,-7,12,-7,'#55f7ff');l(26,-7,29,-7,'#6cffff')
 }
 for(let h of [-21,20]){
   e(h,-5,7,7,ink);e(h,-5,5,5,jet);e(h,-5,4,4,steel);e(h,-5,3,3,metal);
   for(let j=0;j<5;j++){
    let q=j*TAU/5+t*velocity;l(h,-5,h+cos(q)*3,-5+sin(q)*3,rim)
   }
   e(h,-5,1,1,jet)
 }
 if(door>.012){
  c.save();c.translate(1,-22);c.scale(1.05,1-1.86*door);
  poly([-7,0,9,0,13,9,12,16,-14,16,-14,9],jet);
  poly([-6,1,7,1,10,8,-11,8],glass);
  b(-13,9,25,6,steel);b(-13,10,25,2,rim);b(5,12,4,1,metal);
  b(-10,15,21,1,'#42f4fe');c.restore()
 }else{l(12,-13,12,-7,metal);b(6,-12,4,1,jet)}
}
