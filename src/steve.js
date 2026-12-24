// Steve takes the same tunnels as the family. Only the loops and nuzzles
// depart from the path. Both travellers always have a valid tile to resume on.
const stevePet=()=>G.pets.find(p=>p.k==='butterfly');
const helloLength=5.55;
function steveFriend(p){
 if(selectedHog())return selectedHog();
 const k=resident(3);
 return k&&activityCrew().includes(k)?k:activityHog(p.x,p.y)
}
function endGreeting(){
 const g=G.greeting;if(!g)return;
 const h=resident(g.id),p=stevePet();
 delete G.greeting;
 if(h&&(h.job?.greet||h.activity==='steve')){
   h.job=null;h.sit=0;h.activity=null;h.glide=null;
   if(follow===h.id)follow=-1
 }
 if(p){p.steps=[];p.pct=0;p.wait=1.65}
}
function meetSteve(p){
 if(p.band)return;
 const h=steveFriend(p);
 if(!h){toast('Everyone has their paws full. Pick a friend in Family.');return}
 if(paused)pauseGame();
 if(G.greeting?.id===h.id){locate(h);return}
 endGreeting();
 const atPet=petAt(p);
 if(p.pct>.5&&p.steps.length)[p.x,p.y]=p.steps[0];
 // Favor a clear patch of room floor near the halfway point. If the resident
 // starts outside, the first landing is just inside the burrow entrance.
 const path=[[h.x,h.y,h.out],...route([h.x,h.y],[p.x,p.y],h.out)];
 let best=Infinity,spot=[p.x,p.y],side=1;
 const others=G.crew.filter(a=>a!==h);
 for(let i=0;i<path.length;i++){
   const [x,y,out]=path[i];
   if(out||!y||!floor.has(idx(x,y)))continue;
   const r=whichRoom(x*TILE,y*TILE-7);
   const here=r&&(r.kind==='pool'||r.kind==='music')?4:r?0:4;
   const score=abs(i-(path.length-1)/2)+here+(others.some(a=>a.y===y&&abs(a.x-x)<2)?4:0);
   if(score<best){
     best=score;spot=[x,y];side=Math.sign(p.x-x)||h.dir||1;
     if(others.some(a=>a.y===y&&a.x===x+side))side*=-1
   }
 }
 const [x,y]=spot;
 // Leave his friend a clear view when he flutters back up. Prefer two
 // steps of free floor on the same side as the hand that catches him.
 let dock=spot,quality=-Infinity;
 for(const d of [side,-side])for(let i=1;i<=2;i++){
   const u=x+i*d;
   if(!floor.has(idx(u,y)))break;
   const score=i+(d===side?.6:0)-(others.some(a=>a.y===y&&abs(a.x-u)<1)?3:0);
   if(score>quality){quality=score;dock=[u,y]}
 }
 side=Math.sign(dock[0]-x)||side;
 selectHog(h);
 order(h,x,y,null,false,true);
 const homeward=underground([p.x,p.y],spot).filter(q=>floor.has(idx(...q)));
 const span=max(h.job.steps.length,homeward.length);
 const duration=clamp(.30+span*.042,.42,1.68);
 h.job.greet=clamp(duration/max(1,h.job.steps.length),.027,.075);
 h.job.settle=true;
 p.steps=homeward;p.wait=p.pct=p.love=0;
 G.greeting={id:h.id,side,dock,t:-1,age:0,pace:homeward.length/duration,atPet};
 // Keep the action in view. A manual pan still releases the camera.
 const a=screenHog(h);
 if(!onScreen(a.x,a.y,-15)){cam.x=a.x;cam.y=a.y-23;camera()}
 follow=h.id;
 sfx('chirp');save()
}
function greetStep(p,dt){
 const g=G.greeting,h=resident(g.id);
 if(!h||(!h.job?.greet&&h.activity!=='steve')){endGreeting();return}
 g.age+=dt;
 if(g.t<0){
   if(p.steps.length||h.job)return;
   g.from=petAt(p);g.t=0;h.dir=g.side;h.sit=h.duration=helloLength
 }else{
   const prior=g.t;
   g.t+=dt;
   if(prior<2.52&&g.t>=2.52){rememberParty('scritch');sfx('reward')}
   h.sit=max(.001,helloLength-g.t);
   if(g.t>=helloLength){[p.x,p.y]=g.dock;endGreeting();save()}
 }
}
function petApproach(p,a){
 const g=G.greeting;
 if(!g||p.k!=='butterfly')return a;
 if(g.t<0){
   const rise=easeSky(g.age/.16),near=easeSky(1-p.steps.length+p.pct);
   return {x:mixSky(g.atPet.x,a.x+4*sin(16*g.age)+16*g.side*near,rise),y:mixSky(g.atPet.y,a.y+4*sin(13*g.age)-8*near,rise)}
 }
 // Two delighted loops, then a landing on the outstretched paw.
 const h=resident(g.id),q=screenHog(h),t=g.t;
 const k=clamp(t/2.21,0,1),curl=TAU*k*2;
 const arc=cos(curl)*(25+7*sin(k*Math.PI)),bob=sin(curl);
 const nuzzle=easeSky((t-1.94)/.45),lift=easeSky((t-4.32)/1.05);
 const contact=petStroke(t);
 const dx=mixSky(arc,19.5+contact*.92,nuzzle);
 const dy=mixSky(-33-13*bob-7*sin(k*Math.PI),-13+1.38*contact,nuzzle);
 const into=easeSky(t/.26);
 const x=mixSky(g.from.x,q.x+g.side*q.scale*dx,into);
 const y=mixSky(g.from.y,q.y+q.scale*dy+7,into);
 const hoverX=g.dock[0]*TILE+5*sin(time*2),hoverY=g.dock[1]*TILE-28-7*sin(time*3.8);
 return {x:mixSky(x,hoverX,lift)+g.side*13*sin(lift*Math.PI),y:mixSky(y,hoverY,lift)-16*sin(lift*Math.PI)}
}
function petStroke(t){return (.5+.5*cos((t-2.52)*TAU/.64))*easeSky((t-2.21)/.25)*easeSky((4.34-t)/.37)}
function stevePose(a,t){
 const g=G.greeting;
 if(!g||g.t<0)return;
 const spin=cos(TAU*2*clamp(t/2.21,0,1));
 a.mirror=spin<0?-g.side:g.side;
 a.y-=a.scale*(max(0,sin((t+.04)*TAU/.78))*4*easeSky((2.2-t)/.6)+petStroke(t)*.8);
 a.x+=g.side*a.scale*(2.7*spin+petStroke(t)*1.5)*easeSky(t/.23)*easeSky((5.38-t)/.8)
}
function steveArms(h,t){
 const ready=easeSky((t-1.63)/.65)*easeSky((5.2-t)/.85);
 const wave=sin(11*t),id=h.id;
 // Render the reaching arm behind the wings and the paw above them.
 paw(id,-10+ready*9,-11-3*wave*(1-ready)+2*ready);
 if(t<=1.89||t>=4.74)paw(id,12,-13-3*cos(11*t)*(1-ready));
 else{
   const {x,y}=scratchPaw(t);
   l(9,-11,x-1,y+1,ink,6);
   l(10,-12,x,y+1,skins[id][1],4)
 }
}
function scratchPaw(t){
 const reach=easeSky((t-1.89)/.48)*easeSky((4.74-t)/.47),beat=petStroke(t);
 return {x:12+reach*(4+4*beat),y:-13-reach*(12-6*beat)}
}
function steveFlurry(p,a){
 const g=G.greeting,t=g.t,h=resident(g.id);
 const happy=t<2.18||t>4.32;
 const beat=petStroke(t),flap=happy?.56+.44*sin(g.age*26):.84-.31*beat+.09*sin(11*t);
 at(a.x,a.y-7,()=>{
   if(happy)c.rotate(.27*sin(g.age*10));
   butterfly(0,0,flap+.28*easeSky(g.age/.4)*easeSky((helloLength-t)/.66),p.hue)
 });
 if(happy){
   for(let i=0;i<3;i++){
     const f=(g.age*1.72+i/3)%1;
     c.globalAlpha=1-f;
     star(a.x+(11+3*f)*cos(1.5+2*i+f*2),a.y-6-11*f+sin(i*3)*6,light,i===0?1:0)
   }
   c.globalAlpha=1
 }
 if(t<0)return;
 const q=screenHog(h),s=q.scale;
 if(t>1.89&&t<4.74){
   const {x,y}=scratchPaw(t);
   paw(h.id,q.x+x*g.side*s,q.y+y*s)
 }
 for(let j=0;j<3;j++){
   const age=(t-2.52-.64*j)/1.04;
   if(age<=0||age>=1)continue;
   c.globalAlpha=min(1,5*age,4*(1-age));
   heart(q.x+g.side*(28+4*sin(5*age+j))*s,q.y-(23+23*age)*s);c.globalAlpha=1
 }
}
