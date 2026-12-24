// Kiki flies on the valley clock. Keep the ground tile valid for other orders.
const landingTime=4.5, morning=290-.2*32;
const untilMorning=()=>max(0,morning-G.t%300);
const skyLeft=f=>max(0,f.end-f.t);
const kikiFlight=()=>resident(3)?.flight;
const easeSky=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const mixSky=(a,b,t)=>a+(b-a)*t;
const altitudeLimit=()=>max(720,game.height*.5+458);
const fullSky=f=>easeSky((f.t-.35)/2.2)*easeSky(skyLeft(f)/2.4);
const inFlightSky=y=>y< -7&&focusId===3&&!!kikiFlight();
const canSteer=y=>inFlightSky(y)&&!kikiFlight().land;
const lanternLine='Kiki tries to summon the butterflies. Instead she gets a thousand hugs, from ten thousand lightning bugs.';
let flightHud=false;
function setFlightHud(on){
 if(flightHud===on)return;
 flightHud=on;
 const el=$('burrow');
 if(el.classList?.toggle)el.classList.toggle('skywalk',on);
 if($('toastText').textContent===lanternLine)placeMessage()
}
function skyControls(){
 const f=kikiFlight();
 setFlightHud(!!(f&&focusId===3&&follow===3&&skyLeft(f)>1.3&&mode==='dig'&&!f.controls))
}
function flightSpeed(f){
 f.previousSpeed??=speed;
 speed=1;pauseUI()
}
function startFlight(h){
 hushEffects();
 if(jukebox&&jukebox.key!==flightCue)stopScore(.035);
 const x=h.x*TILE;
 h.out=true;h.y=0;h.auto=false;h.returnTo=null;h.waitJam=false;
 h.sit=h.duration=max(1,untilMorning());h.activity='flight';
 h.flight={start:x,x,y:onTrail(x)-1,t:0,end:h.duration,dx:0,dy:0};
 rememberParty('sky');flightSpeed(h.flight);
 if(selectedHog()===h){
   if(cam.zoom<.78||cam.zoom>1.44){h.flight.zoom=cam.zoom;cam.zoom=1;sizing()}
   follow=3;cam.x=x;cam.y=-21;camera();
   tool();skyControls();toast(lanternLine,7.8);$('toast').classList.add('nightCall');placeMessage()
 }
 wakeMusic();save()
}
function resumeFlight(){
 const f=kikiFlight();
 if(!f)return;
 // Legacy saves had a 68 s cutoff. Preserve an existing descent if present.
 if(f.end==null){
   f.end=f.land?68:f.t+max(landingTime,untilMorning());
   if(f.land)f.land.start=63.5
 }
 const h=resident(3);h.duration=f.end;h.sit=skyLeft(f);
 flightSpeed(f);
 if(focusId!==3)return;
 follow=3;cam.x=f.x;cam.y=f.y-25;camera();skyControls();
 if(f.t<7){toast(lanternLine,7.8-f.t);$('toast').classList.add('nightCall');placeMessage()}
}
function steerTo(x,y){
 const f=kikiFlight();
 f.target={x:clamp(x,-XMAX*TILE,BANK*TILE),y:clamp(y+17,-altitudeLimit(),-39),at:f.t};
 follow=3;if(paused)pauseGame();tip();save()
}
function beginLanding(h,atDawn=false){
 const f=h.flight;
 if(!f||f.land)return;
 // Automatic descents land at first light. Stop scales the glide to her height.
 const dawn=f.end;
 if(!atDawn)f.end=min(dawn,f.t+clamp(1.7+abs(f.y)*.006,1.7,landingTime));
 h.duration=f.end;h.sit=skyLeft(f);
 f.land={dawn,start:f.t,x:f.x,y:f.y,tx:round(f.x/TILE)*TILE};
 f.target=null;
 if($('toastText').textContent===lanternLine)dismissNotice()
}
function finishFlight(h,natural=false){
 const f=h.flight;if(!f)return;
 h.x=clamp(round(f.x/TILE),-XMAX,BANK);h.y=0;h.out=true;
 if(!G.trail.includes(h.x)){G.trail.push(h.x);extendSkyline(h.x);reveal(h.x,0,4)}
 h.flight=null;h.activity=null;h.sit=0;h.returnTo=null;
 speed=f.previousSpeed||1;pauseUI();
 if(follow===3){
   follow=-1;
   if(f.zoom&&cam.zoom===1){cam.zoom=f.zoom;sizing()}
   cam.x=h.x*TILE;cam.y=originTop+game.height/2
 }
 if($('toastText').textContent===lanternLine)dismissNotice();
 setFlightHud(false);camera();wakeMusic();
 if(natural){burst(h.x*TILE,-16,16,'#ffea8d');save()}
}
function flightStep(h,dt){
 const f=h.flight,t=f.t+=dt;
 h.sit=skyLeft(f);
 if(!h.sit){finishFlight(h,true);return}
 if(!f.land&&h.sit<=landingTime)beginLanding(h,true);
 if(f.land){
   const a=f.land,u=easeSky((t-a.start)/((f.end-a.start)*.93));
   f.dx=f.dy=0;
   f.x=mixSky(a.x,a.tx,u)+sin(TAU*u)*min(14,-a.y*.08);
   f.y=mixSky(a.y,onTrail(a.tx)-1,u)
 }else{
   const lift=easeSky((t-2.42)/5.5);
   if(f.target&&t>2.42){
     // Damped steering preserves momentum if another tap bends the arc.
     const ax=f.target.x-f.x,ay=f.target.y-f.y;
     const maxSpeed=325,rate=5.8;
     const k=min(rate,maxSpeed/max(1,Math.hypot(ax,ay))),response=1-Math.exp(-dt*12);
     f.dx+=(ax*k-f.dx)*response;f.dy+=(ay*k-f.dy)*response;
     f.x=clamp(f.x+f.dx*dt,-XMAX*TILE,BANK*TILE);f.y=clamp(f.y+f.dy*dt,-altitudeLimit(),-1);
     if(abs(f.dx)>14)h.dir=Math.sign(f.dx)
   }else{
     f.x=clamp(f.start+lift*(sin(t*.57)*12+sin(t*.227)*9),-XMAX*TILE,BANK*TILE);
     f.y=mixSky(onTrail(f.start)-1,-382-18*sin(t*.35)-max(0,game.height*.5-284),lift)-10*easeSky((t-1.4)/1.6)*(1-lift)
   }
 }
 h.x=clamp(round(f.x/TILE),-XMAX,BANK)
}
function floatingPoint(f){
 const float=easeSky((f.t-1.6)/2)*easeSky((skyLeft(f)-.42)/2.9);
 return {x:f.x,y:f.y+float*(3.4*sin(2.42*f.t)+1.27*cos(3.4*f.t)),dig:false,scale:1}
}
function followTraveler(h,dt){
 const q=screenHog(h),f=h.flight;
 let goal=q.y-(G.greeting?.id===h.id?25:13);
 if(f){
   const lift=easeSky((f.t-1.32)/4.5)*easeSky((skyLeft(f)-.4)/4);
   goal=q.y-mixSky(21,min(50,game.height*.103),lift);
   if(f.land){
     const u=(f.t-f.land.start)/(f.end-f.land.start);
     goal=mixSky(goal,originTop+game.height/2,easeSky((u-.46)/.44))
   }
 }
 const a=1-Math.exp(-dt*(f?6.4:8));
 cam.x+=(q.x-cam.x)*a;cam.y+=(goal-cam.y)*a;camera()
}
const sparks=(()=>{
 const r=rng(35524);
 return Array.from({length:144},(_,i)=>{
   const side=i%2?-1:1,theta=r()*TAU;
   const wing=Math.exp(cos(theta))-2*cos(4*theta)+sin(theta/12)**5;
   // The insects gather in two slow, luminous arcs behind her.
   return {side,theta,phase:r()*TAU,delay:r()*1.7,x:side*(34+r()*250),y:-4-r()*68,
     wx:Math.abs(wing*sin(theta))*12+10,wy:-wing*cos(theta)*12,rad:r(),rate:.74+r()*.62}
 })
})();
let glowDots;
function lanternSwarm(f,x,y,front){
 const t=f.t;
 if(!glowDots)glowDots=['#ffd743','#feff94','#83ffd1'].map(col=>paint(canvas(32,32),()=>{
   glow(16,16,16,col+'49');glow(16,16,8,col+'ad');e(16,16,2,2,col);b(15,15,2,2,'#ffffed')
 }));
 const left=skyLeft(f),fade=easeSky(left/1.1);
 const gathered=easeSky((t-1)/2),high=easeSky((t-3)/4.8);
 const fly=high*easeSky((left-1.5)/3.6);
 const speedY=f.land?0:f.dy;
 const wingSpread=.96+.04*cos(t*1.18);
 if(!front){
   glow(x,y-15,88,'#ffc5351a');glow(x,y-16,43,'#ffde6547');
   if(f.target&&!f.land){
     const s=clamp(1-(t-f.target.at)/1.15,0,1);
     if(s){c.save();c.globalAlpha=s;star(f.target.x,f.target.y-17,'#faffbe',4);
       for(let j=0;j<9;j++){const a=TAU*j/9+t,r=6+18*(1-s);p(f.target.x+r*cos(a),f.target.y-17+r*sin(a),light)}c.restore()}
   }
 }
 c.save();c.globalCompositeOperation='lighter';
 for(let i=front?1:0;i<sparks.length;i+=2){
   const m=sparks[i],a=m.phase+t*2.18*m.rate;
   const pull=easeSky((t-m.delay)/1.86),release=easeSky((2.5-left-m.delay*.45)/1.93);
   const orbit=22+m.rad*(13+6*cos(a*.6)),arc=a+.9*sin(t*.68+m.theta);
   const depth=sin(arc);
   const entryX=f.start+m.x+sin(a)*10,entryY=m.y+sin(t*2+m.phase)*5;
   const fold=fly*(.87+.13*sin(t*.52))*(i<96?1:0);
   const wingX=m.side*m.wx*wingSpread+2.2*sin(2*a);
   const wingY=m.wy-21+2*cos(m.phase+t*2.4);
   let u=cos(arc)*orbit,v=depth*15-21+12*sin(m.phase+3*t);
   if(i>=96&&high){
     const lag=.06+m.rad*.6;
     u+=clamp(-f.dx*.58,-144,144)*lag+(m.rad*2-1)*14;
     v+=lag*(clamp(-speedY*.58,-130,130)+52+sin(t*.54)*26)
   }
   u=mixSky(u,wingX,fold);v=mixSky(v,wingY,fold);
   if(fold>.48&&front&&abs(u)<15&&v< -7)continue;
   let sx=mixSky(entryX,x+u,pull)+release*m.x*.47,sy=mixSky(entryY,y+v,pull)+release*(m.y-5);
   if(front&&abs(sx-x)<22&&sy-y< -4&&sy-y> -44)continue;
   const pulse=.48+.52*sin(a*1.93+m.phase)**2;
   c.globalAlpha=fade*pulse*(.73+.24*gathered)*easeSky((t-m.delay*.52)/.68);
   const d=round((i<96?10:13)*(m.rad*.63+.66));
   c.drawImage(glowDots[i%9===0?2:i%3===0?1:0],round(sx-d/2),round(sy-d/2),d,d);
   if(i%11===0&&pulse>.92)star(sx,sy,light,1)
 }
 c.restore()
}
function drawFloat(h,x,y){
 const f=h.flight,t=f.t;
 lanternSwarm(f,x,y,false);
 const u=easeSky((t-1)/1.8)*easeSky((skyLeft(f)-.2)/1.6);
 at(x,y,()=>{
   const blink=t<2.25&&t>1.05||t%5.17>5;
   hog(3,'hover',0,blink,true,wearing(h),true);
   // Her paws open once, then stay level while the swarm does the work.
   for(const d of [-1,1]){
     const handX=d*round(mixSky(9,18,u)),handY=round(mixSky(-8,-11,u));
     const from=min(8*d,handX);
     box(from-2,handY-3,abs(handX-8*d)+5,7,ink,2);
     box(from-1,handY-2,abs(handX-8*d)+3,5,skins[3][1],1);
     b(from,handY-2,abs(handX-8*d)+1,2,skins[3][2]);
     paw(3,handX,handY)
   }
 },h.dir);
 lanternSwarm(f,x,y,true)
}

function flightCursor(){
 const f=kikiFlight();
 if(!f||f.land||focusId!==3||mode!=='dig'||lock||game.classList.contains('drag'))return;
 let x,y,alpha=1;
 if(hover){
   const pos=coords(hover.x,hover.y);
   if(intentAt(pos)?.action!=='glide')return;
   x=pos.x;y=pos.y
 }else{
   // A small, wordless invitation on touchscreens, then a ripple at each tap.
   const age=f.target?f.t-f.target.at:f.t-5.5;
   const span=f.target?1.2:4.2;
   if(age<0||age>=span)return;
   x=f.target?f.target.x:f.x+(f.x>BANK*TILE-100?-1:1)*min(86,view.w*.28);
   y=f.target?f.target.y-17:f.y-72;
   alpha=easeSky((span-age)/(.42*span))*(f.target?1:easeSky(age/.85))
 }
 const size=clamp(1.8/S,.65,2.9);
 c.save();c.translate(x,y);c.scale(size,size);
 c.globalCompositeOperation='lighter';c.globalAlpha=alpha;
 if(!hover)star(0,0,'#ffed91',3);
 for(let j=0;j<5;j++){
   const a=f.t*2.45+j*TAU/5,r=12+2.5*sin(f.t*2+j*1.6);
   const color=j===1?'#8bffde':'#ffdb56';
   for(let tail=3;tail>=0;tail--){
     const u=a-tail*.12,px=cos(u)*r,py=sin(u)*r*.83;
     c.globalAlpha=alpha*(1-tail*.26)*(.78+.22*sin(2*a));
     if(tail){p(px,py,color);continue}
     glow(px,py,5,color+'9e');b(px-1,py-1,2,2,color);p(px,py,white)
   }
 }
 c.restore()
}
