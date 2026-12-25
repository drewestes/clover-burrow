const panel=$('panel'),fx=$('fx'),ctx=fx.getContext('2d');
const hosted=parent!==window&&window.name==='clover-shenandoah';
const homePage='https://www.drewestes.com/clover-burrow/';
const burrowOrigin=/^https?:/.test(window.origin)?window.origin:'*';
function sendToBurrow(action){if(hosted)parent.postMessage({type:'clover-shenandoah',action},burrowOrigin)}
let touch=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('touch',touch);
let page='',previous='',lensAt=0;
const musicButton=$('musicBtn');
let breeze=null,playing=false,waitingForRide=hosted,guideSet=false;
const outsideRecording='__AMBIENCE__',roomRecording='media/homers-hearth.mp3';
let musicWanted=true,roomScore=false,trailPosition=0;
function soundIcon(on){
 playing=!!on;musicButton.classList.toggle('off',!playing);
 musicButton.hidden=!hosted&&!outsideRecording&&!roomScore;
 musicButton.setAttribute('aria-pressed',String(playing));
 musicButton.title=(playing?'Mute ':'Play ')+(roomScore?houseName:'Sanctuary');
 musicButton.setAttribute('aria-label',musicButton.title)
}
function playBreeze(){
 const url=roomScore?roomRecording:outsideRecording;
 if(!url)return;
 if(!breeze){
  breeze=new Audio(url);breeze.loop=true;breeze.volume=.52;
  breeze.onplaying=breeze.onpause=breeze.onerror=()=>soundIcon(!breeze.paused&&!breeze.error)
 }
 breeze.play().catch(()=>soundIcon(!breeze.paused&&!breeze.error))
}
function sceneMusic(inside){
 if(roomScore===inside)return;
 roomScore=inside;
 if(hosted){
  sendToBurrow(inside?'hearth':'trail');soundIcon(playing);return
 }
 const url=inside?roomRecording:outsideRecording;
 if(breeze){
  if(inside)trailPosition=breeze.currentTime||0;
  breeze.pause();
  if(!url){breeze.removeAttribute('src');breeze.load();breeze=null}
  else{
   breeze.src=url;
   if(!inside&&trailPosition>0)try{breeze.currentTime=trailPosition}catch{}
  }
 }
 soundIcon(false);
 if(musicWanted)playBreeze()
}
soundIcon(false);
musicButton.onclick=()=>{
 if(hosted)sendToBurrow('music');
 else{
  musicWanted=!breeze||breeze.paused;
  if(musicWanted)playBreeze();else breeze.pause()
 }
 canvas.focus({preventScroll:true})
};
function startAudio(e){
 if(!ready||e.target.closest?.('#musicBtn'))return;
 for(let n of ['pointerdown','keydown'])removeEventListener(n,startAudio,true);
 if(!hosted&&!breeze&&musicWanted)playBreeze()
}
if(!hosted)for(let n of ['pointerdown','keydown'])addEventListener(n,startAudio,true);
function guide(on){
 if(on){toastUntil=0;$('message').classList.add('away')}
 $('keyList').hidden=!on;$('guideToggle').setAttribute('aria-expanded',String(on))}
$('guideToggle').onclick=()=>{guideSet=true;guide($('keyList').hidden);canvas.focus({preventScroll:true})};
function freeView(){
 if(!document.body.classList.contains('arriving'))return;
 document.body.classList.remove('arriving')
}
if(hosted){
 document.body.classList.add('arriving');
 addEventListener('message',ev=>{
  if(ev.source!==parent||ev.data?.type!=='clover-shenandoah'||(burrowOrigin!=='*'&&ev.origin!==burrowOrigin))return;
  const {action,music,skip}=ev.data;
  if(action==='sound')soundIcon(music);
  if(action==='earned'&&indoors)tell('Burrow radio unlocked “Homer’s Hearth”',3.2);
  if(action!=='reveal'||!waitingForRide||!ready)return;
  setParty(ev.data.guests,ev.data.wing);
  soundIcon(music);waitingForRide=false;last=performance.now();
  if(skip){arrivalStart=-100;freeView()}else arrivalStart=clock;
  render();canvas.focus({preventScroll:true});sendToBurrow('visible');requestAnimationFrame(tick)
 });
 for(let kind of ['keydown','pointerdown','wheel'])addEventListener(kind,()=>{
  if(!waitingForRide&&document.body.classList.contains('arriving')){arrivalStart=clock-3.85;freeView()}
 },{capture:true,passive:true})
}

// A pixel budget keeps high-density phones from drawing several times
// more sky than the player can see. Keep text and the stick at native resolution.
let budget=1,measuredTime=0,frameCount=0,skipSamples=15;
function density(){
 const cap=touch?1340000:2360000;
 pixel=min(devicePixelRatio||1,touch?2:1.625,sqrt(cap/(width*heightPx)))*budget;
 canvas.width=round(width*pixel);canvas.height=round(heightPx*pixel);
}
function adapt(dt){
 if(!touch||paused||document.hidden||dt<=0||dt>.34)return;
 if(skipSamples){--skipSamples;return}
 measuredTime+=dt;++frameCount;
 if(measuredTime<1.65)return;
 const fps=frameCount/measuredTime;
 const next=clamp(budget+(fps<25?-.12:fps>49?.065:0),.64,1);
 if(abs(budget-next)>.01){budget=next;density();skipSamples=24}
 measuredTime=frameCount=0
}
function size(){
 clearInput();
 if(!guideSet)guide(!indoors&&!touch&&innerWidth>=905&&innerHeight>=598);
 width=max(1,innerWidth);heightPx=max(1,innerHeight);aspect=width/heightPx;
 fov=.86+clamp((1.13-aspect)*.609,0,.488);
 measuredTime=frameCount=0;skipSamples=15;density();
 fx.width=round(width*min(1.65,devicePixelRatio));fx.height=round(heightPx*min(1.65,devicePixelRatio));
 ctx.setTransform(fx.width/width,0,0,fx.height/heightPx,0,0);
 if(ready)render()
}
function tell(str,duration=2.2){
 if(touch)guide(false);
 $('message').textContent=str;$('message').classList.remove('away');toastUntil=clock+duration
}
function clearStick(){
 stick=null;sx=sz=0;$('knob').style.transform=''
}
function clearInput(){keys.clear();clearStick();orbit=null;bufferHop=0}
function circle(c,x,y,r,fill,stroke,w=1){
 c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function resume(){
 page='';clearInput();paused=false;panel.hidden=true;canvas.focus({preventScroll:true});last=performance.now()
}
function goHome(){
 if(hosted)sendToBurrow('home');else window.location.assign(homePage)
}
const interactions={knock:openHearth,dine:takeSeat,stand:leaveSeat,outside:goOut,moon:()=>useRoom(0),clover:()=>useRoom(1),write:()=>useRoom(2),rise:leaveSeat};
function menu(option){
 if(!ready||waitingForRide||viewOnly||crossing)return;
 if(interactions[option]){
  if(!paused){
   clearInput();guide(false);$('message').classList.add('away');
   interactions[option]();
   if(crossing){
    if(hosted)sendToBurrow(crossing.enter?'opening':'leaving');
    else if(crossing.enter)sceneMusic(true) // Keep the initial play in the door tap.
   }
   canvas.focus({preventScroll:true})
  }
  return
 }
 if(paused&&page===option){resume();return}
 previous=page;page=option;if(touch)guide(false);$('message').classList.add('away');
 paused=true;clearInput();panel.hidden=false;
 const map=option==='map'||option==='trail',plan=indoors&&option==='map',help=option==='help',home=option==='home';
 $('badge').hidden=map;$('mapSheet').hidden=!map;$('help').hidden=!help;
 $('summary').classList.toggle('mapOpen',map);
 $('kicker').textContent=indoors?houseName:'Clover Burrow';
 $('dialogTitle').textContent=plan?'Around the hearth':map?'Trail map':help?'Take a breather':'Head back to Clover Burrow?';
 const tip=indoors?'Tap the table to join supper. Follow the green runner through the right arch to the bedrooms and writing desk.':'Follow the trails or make your own.';
 $('detail').textContent=map?'Pick a stop to take a shortcut.':help?tip:hosted?'You’ll be back at the Shenandoah sign.':'This opens the main game at drewestes.com. You can return to the mountains with your browser’s Back button.';
 $('secondary').textContent=home?'Stay here':plan?'Trail map':map?'Back':'Go home';
 $('primary').textContent=home?'Go home':map?'Keep walking':'Resume';
 $('primary').onclick=home?goHome:resume;
 $('secondary').onclick=help?()=>menu('home'):plan?()=>menu('trail'):map&&indoors?()=>menu('map'):resume;
 if(map){
  $('chart').setAttribute('aria-label',plan?'Map of the hearth, bedrooms and study':'Map of Shenandoah');
  if(plan)floorPlan();else chart()
 }
 if(home)$('secondary').focus({preventScroll:true});else $('primary').focus({preventScroll:true})
}
function ride(i){
 resume();
 if(indoors){
  indoors=atSupper=false;resting=-1;resetStride();roomTitle();sceneMusic(false);fadeStart=-1;
 }
 landAt(i);$('legend').classList.add('away');tell(stops[i][0]);render()
}
// Each shortcut lands on clear floor, never inside a prop. Walking to
// the same spot traverses the full hallway without another loading screen.
const houseStops=[['Feast',183,221],['Front door',183,407],
 ['Moonflower',483,79],['Clover',483,344],['Study',719,218]];
function visit(i){
 resume();
 if(!indoors||crossing)return;
 if(restingHere())leaveSeat();
 resetStride();
 if(i<2){
  x=0;z=i===0?5.694:8.729+foyer;
  yaw=i===0?0:PI
 }else{
  const j=i-2;
  [x,,z]=roomPoint(j,0,0,-1.765);yaw=chambers[j].a
 }
 targetYaw=yaw;angle=yaw+PI;camX=x;camZ=z;camY=1.681+stairHeight(x,z);
 zoom=4.91;pitch=.195;fadeStart=clock;
 stepHome(0,x,z,0);roomTitle();render()
}
function floorPlan(){
 const b=$('chart'),q=b.getContext('2d'),loc=$('locations');
 q.fillStyle='#f9dc9a';q.fillRect(0,0,840,486);
 q.lineCap=q.lineJoin='round';
 const stroke=(a,b,c,d,w,color)=>{
  q.strokeStyle=color;q.lineWidth=w;q.beginPath();q.moveTo(a,b);q.lineTo(c,d);q.stroke()
 };
 for(let [size,hue] of [[22,'#71452d'],[12,'#d6984d'],[0,'#ce8647']]){
  stroke(183,217,720,217,81+size,hue);stroke(483,87,483,339,73+size,hue);
  stroke(183,183,183,401,94+size,hue);
  stroke(183,170,183,245,257+size,hue);stroke(717,185,717,250,154+size,hue);
  for(const y of [82,348])stroke(445,y,521,y,115+size,hue)
 }
 stroke(185,219,713,219,23,'#466451');
 stroke(183,153,183,286,100,'#a54132');
 for(let i=0;i<6;i++)stroke(133,351+7*i,233,351+7*i,4,'#8a4d31');
 for(let i=0;i<3;i++)for(let s of [-1,1])circle(q,183+s*60,168+i*50,15,'#80512c','#f6c069',4);
 for(let y of [82,348])stroke(448,y,517,y,67,y===82?'#406983':'#af4636');
 for(let i=0;i<2;i++)stroke(658,163+110*i,772,163+110*i,17,'#6a3022');
 q.font='bold 33px Nunito';q.textAlign='center';q.textBaseline='middle';
 loc.replaceChildren();
 const room=chamberAt(x,z);
 const marker=room>=0?room+2:x>8?-1:z>8?1:0;
 if(marker===-1)circle(q,309+(x-8)*23,217,11,'#e95535','#fff3cb',4);
 houseStops.forEach(([name,a,c],i)=>{
  circle(q,a,c,28,'#294937','#fff0bb',5);
  q.fillStyle='#fff4cd';q.fillText(i+1,a,c+2);
  if(marker===i)circle(q,a+24,c-22,10,'#e95535','#fff3cb',4);
  const el=document.createElement('button');
  el.innerHTML='<b>'+(i+1)+'</b>'+name;el.onclick=()=>visit(i);loc.appendChild(el)
 });
 b.onclick=e=>{
  const r=b.getBoundingClientRect(),u=(e.clientX-r.x)*840/r.width,v=(e.clientY-r.y)*486/r.height;
  const i=houseStops.findIndex(([,a,c])=>hypot(u-a,v-c)<67);
  if(i>=0)visit(i)
 }
}
const chartLoc=(x,z)=>[420+x*14.96,114+z*13.24];
function chart(){
 const b=$('chart'),q=b.getContext('2d'),u=chartLoc;
 q.fillStyle='#d7ce82';q.fillRect(0,0,840,486);
 q.fillStyle='#edc460';q.beginPath();q.ellipse(213,297,177,95,.31,0,TAU);q.fill();
 let g=q.createLinearGradient(0,0,0,145);g.addColorStop(0,'#f88e62');g.addColorStop(.46,'#ffda85');g.addColorStop(1,'#ffc165');
 q.fillStyle=g;q.fillRect(0,0,840,103);
 circle(q,488,47,28,'#fff2be');
 for(let k=0;k<3;k++){
  q.fillStyle=['#bc7883','#7d778c','#48627a'][k];q.beginPath();q.moveTo(0,104);
  for(let i=0;i<=840;i+=3)q.lineTo(i,47+k*17+12*cos(i*.033+k*3)+7*sin(i*.073)+3*sin(i*.171+k));q.lineTo(840,104);q.fill()
 }
 q.strokeStyle='#998063';q.lineWidth=12;q.beginPath();
 for(let i=-28;i<29;i+=.23)q.lineTo(...u(i,brink(i)));q.stroke();
 q.fillStyle='#d7ce82';q.lineTo(860,159);q.lineTo(0,159);q.fill();
 for(let i=0;i<260;i++){
  let x=-27+(i*8.197)%54,z=1+(i*4.113)%27;if(z<22&&abs(x)<22)continue;
  let [a,b]=u(x,z);circle(q,a,b,13+9*sin(i),['#7c954e','#7d9744','#567e4b'][i%3])
 }
 for(let r of groups){
  if(!r.tree||r.z<brink(r.x))continue;
  let [a,b]=u(r.x,r.z),c=r.h>9?'#365d48':r.r>2.6?'#c96632':'#587142';
  q.fillStyle='#6e512d';q.fillRect(a-2,b-18,5,18);
  if(r.r>2.8){circle(q,a,b-21,15,c);circle(q,a+8,b-21,11,'#d9832c')}
  else{q.fillStyle=c;q.beginPath();q.moveTo(a-15,b-7);q.lineTo(a,b-47);q.lineTo(a+15,b-7);q.fill()}
 }
 q.lineCap='round';q.lineJoin='round';
 for(let j=0;j<2;j++){
  q.strokeStyle=j?'#8fd1c7':'#5a938e';q.beginPath();q.lineWidth=j?27:37;
  for(let z=.12;z<18;z+=.12)q.lineTo(...u(stream(z),z));q.stroke()
 }
 let [X,Y]=u(...pool);q.fillStyle='#8fd1c7';q.beginPath();q.ellipse(X,Y,41,29,0,0,TAU);q.fill();
 q.lineCap='round';q.lineJoin='round';
 for(let j=0;j<2;j++){
  q.strokeStyle=j?'#fff0b2':'#b18c54';q.lineWidth=j?10:15;q.beginPath();
  for(let e of paths){q.moveTo(...u(e.x,e.z));q.lineTo(...u(e.x+e.dx,e.z+e.dz))}q.stroke()
 }
 q.fillStyle='#93502d';q.fillRect(...u(8,3.6),104,26);
 for(let k=0;k<14;k++){q.fillStyle='#e7ab65';q.fillRect(...u(8.13+k*.49,3.6),5,26)}
 q.font='bold 25px Nunito';q.textAlign='center';q.textBaseline='middle';
 const loc=$('locations');loc.replaceChildren();
 stops.forEach(([label,a,b],i)=>{
  let [mx,my]=u(a,b);
  circle(q,mx,my,23,'#315f46','#fff3bb',4);
  q.fillStyle='#fff9dd';q.fillText(i+1,mx,my+1);
  const el=document.createElement('button');el.innerHTML='<b>'+(i+1)+'</b>'+label;el.onclick=()=>ride(i);loc.appendChild(el)
 });
 let [px,pz]=indoors?u(...doorSpot):u(x,z);
 circle(q,px,pz-32,11,'#ef5730','#fff6d0',5);
 b.onclick=e=>{
  let r=b.getBoundingClientRect(),mx=(e.clientX-r.x)*840/r.width,my=(e.clientY-r.y)*486/r.height;
  for(let i=0;i<stops.length;i++){
   let [a,c]=u(stops[i][1],stops[i][2]);
   if(hypot(mx-a,my-c)<49){ride(i);return}
  }
 }
}
let shownSky=-1;
const skyNames=['Golden hour','Afterglow','Starlight'];
function light(){if(crossing||paused)return;setSky((skyMode+1)%3);tell(skyNames[skyMode]);skyButton();canvas.focus({preventScroll:true})}
function skyButton(){
 if(shownSky===skyMode)return;
 shownSky=skyMode;
 const label=skyNames[skyMode]+' · Jump to '+skyNames[(skyMode+1)%3];
 $('light').setAttribute('aria-label',label);$('light').title=label+' (T)';
 $('light').querySelector('svg').innerHTML=[
 '<circle cx="12" cy="12" r="4.7"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.8 1.8M20 20l-1.8-1.8M4 20l1.8-1.8M20 4l-1.8 1.8"/>',
 '<path d="M2 16h20M6 20h12M7 16a5 5 0 0 1 10 0M12 4v3M4 8l2 2M20 8l-2 2"/>',
 '<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11ZM17 3v5m-2.5-2.5h5"/>'
 ][skyMode];
}
function lens(){
 if(paused||crossing)return;
 clearInput();viewOnly=!viewOnly;document.body.classList.toggle('lens',viewOnly);
 $('exitLens').hidden=!viewOnly;lensAt=clock;
 if(viewOnly)tell(touch?'Tap to bring Pip back':'Press C or click to bring Pip back',2.2);
 else $('message').classList.add('away');
 canvas.focus({preventScroll:true})
}
$('map').onclick=()=>menu('map');$('cam').onclick=$('exitLens').onclick=lens;$('light').onclick=light;
$('pause').onclick=()=>menu('help');$('act').onclick=()=>nearby&&menu(nearby);
panel.onclick=e=>{if(e.target===panel)resume()};
const controls=['KeyA','KeyS','KeyD','KeyW','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyE','ShiftLeft','ShiftRight','Space','Escape','KeyC','KeyM','KeyF','KeyT','KeyR'];
addEventListener('keydown',e=>{
 if(!ready||waitingForRide||crossing||e.altKey||e.metaKey||e.ctrlKey)return;
 let k=e.code;
 if(paused){
  if(k==='Escape'||((page==='map'||page==='trail')&&k==='KeyM')){e.preventDefault();resume()}
  if(k==='Tab'){
   let buttons=[...panel.querySelectorAll('button')].filter(b=>b.offsetWidth);
   let i=buttons.indexOf(document.activeElement);
   buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();e.preventDefault()
  }return
 }
 if(!controls.includes(k)||(e.target instanceof HTMLButtonElement&&k==='Space'))return;
 e.preventDefault();if(e.repeat)return;
 if(k==='Escape'){if(viewOnly)lens();else menu('help');return}
 if(k==='KeyC'){lens();return}
 if(k==='KeyT'){light();return}
 if(k==='KeyR'){targetYaw=atSupper?PI:resting===2?-.84:resting>=0?.67:indoors?chambers[chamberAt(x,z)]?.a??(x>8?-PI/2:0):0;offsetPitch=offsetZoom=0;return}
 if(k==='KeyM'){if(viewOnly)lens();menu('map');return}
 if(k==='KeyF'){if(nearby&&!viewOnly)menu(nearby);return}
 if(k==='Space'){if(!viewOnly&&!restingHere())bufferHop=.16;return}
 if(viewOnly&&k!=='KeyQ'&&k!=='KeyE')return;
 keys.add(k)
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{clearInput();last=performance.now()});
function pointed(a,b){return hits.find(h=>abs(a-h.x)<h.w&&abs(b-h.y)<h.h)?.id}
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=true;document.body.classList.add('touch');guide(false)}},{capture:true});
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
 if(paused||crossing||orbit)return;
 if(touch&&!($('keyList').hidden))guide(false);
 orbit={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true})
};
canvas.onpointermove=e=>{
 if(orbit?.id!==e.pointerId){canvas.style.cursor=pointed(e.clientX,e.clientY)||viewOnly?'pointer':'';return}
 let dx=e.clientX-orbit.x,dy=e.clientY-orbit.y;
 orbit.d+=abs(dx)+abs(dy);targetYaw-=dx*.007;offsetPitch=clamp(offsetPitch+dy*.004,-.405,1.12);
 orbit.x=e.clientX;orbit.y=e.clientY;
};
canvas.onpointerup=e=>{
 if(orbit?.id!==e.pointerId)return;
 if(orbit.d<8){let t=pointed(e.clientX,e.clientY);if(viewOnly)lens();else if(t)menu(t)}
 orbit=null
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===orbit?.id)orbit=null};
$('stick').onpointerdown=e=>{
 if(paused||crossing||viewOnly||stick!==null)return;if(touch)guide(false);stick=e.pointerId;$('stick').setPointerCapture(e.pointerId);moveStick(e);
};
function moveStick(e){
 if(e.pointerId!==stick)return;
 const r=$('stick').getBoundingClientRect(),w=r.width*.36;
 let a=e.clientX-r.x-r.width/2,b=e.clientY-r.y-r.height/2,d=max(w,hypot(a,b));
 const force=clamp((hypot(a,b)/w-.105)/.895),n=max(.01,hypot(a,b));sx=a/n*force;sz=b/n*force;
 $('knob').style.transform='translate('+sx*w+'px,'+sz*w+'px)'
}
$('stick').onpointermove=moveStick;$('stick').onpointercancel=$('stick').onlostpointercapture=$('stick').onpointerup=e=>{if(e.pointerId===stick)clearStick()};
$('hop').onpointerdown=e=>{e.preventDefault();if(!paused&&!restingHere()&&!crossing)bufferHop=.16};
canvas.addEventListener('wheel',e=>{e.preventDefault();if(!paused&&!crossing)offsetZoom=clamp(offsetZoom+e.deltaY*.006,-4.1,5.7)},{passive:false});
function projectPoint(vp,f,x,y,z){
  let w=x*vp[3]+y*vp[7]+z*vp[11]+vp[15];
  if(w<.72)return null;
  let a=(vp[0]*x+vp[4]*y+vp[8]*z+vp[12])/w,b=(vp[1]*x+vp[5]*y+vp[9]*z+vp[13])/w;
  if(abs(a)>1.43||abs(b)>1.26)return null;
  return [(a+1)*.5*width,(1-b)*.5*heightPx,f/w]
 }
effects=(vp,f,seeSign,seeDoor,eye)=>{
 ctx.clearRect(0,0,width,heightPx);
 const project=(a,b,c)=>projectPoint(vp,f,a,b,c);
 function glow(p,r,str){
  if(!p||p[2]>heightPx*.65)return;
  let [a,b,k]=p;let q=ctx.createRadialGradient(a,b,0,a,b,k*r);
  q.addColorStop(0,'rgba(255,245,151,'+str+')');q.addColorStop(.3,'rgba(255,182,65,'+str*.48+')');q.addColorStop(1,'rgba(255,171,35,0)');circle(ctx,a,b,k*r,q)
 }
 function mote(x,y,z,r,col){
  let p=project(x,y,z);if(p&&p[2]<heightPx*.49)circle(ctx,p[0],p[1],r*p[2],col)
 }
 hits=[];
 if(seeSign){
  const [a,b]=sign,y=groundY(a,b)+1.73,p=project(a,y,b);
  if(p&&hypot(x-a,z-b)<12)hits.push({id:'home',x:p[0],y:p[1],w:max(26,p[2]*1.55*abs(cos(yaw))+.23*p[2]),h:max(26,p[2]*.72)});
  const crest=project(a-.46,y+1.003,b+.015);
  if(crest&&hypot(x-a,z-b)<12)hits.push({id:'home',x:crest[0],y:crest[1],w:max(22,crest[2]*.68),h:max(22,crest[2]*.61)});
  glow(project(a+.393,y+.833,b),.79,.38+.171*evening)
 }
 if(seeDoor&&eye[2]<door[1]-1.57&&hypot(x-door[0],z-door[1])<12){
  let [a,b]=door,y=groundY(a,b-2.65),p=project(a,y+1.14,b-2.565);
  if(p)hits.push({id:'knock',x:p[0],y:p[1],w:p[2]*1.13,h:p[2]*1.17});
  for(let j of [-1,0,1])glow(project(a+1.862*j,y+(j?1.066:1.57),b-(j?2.34:2.55)),1.17,.34+.18*evening);
  for(let i=0;i<7;i++){
   let t=(clock*.284+i/7)%1;mote(a+1.26+.41*t+.17*sin(t*6),y+3.98+t*2.24,b+.28,.121+.34*t,'rgba(255,246,229,'+(.25*(1-t))+')')
  }
 }
 for(let a of spores){
  let t=clock*.801+a.t,xx=a.x+.714*sin(t),zz=a.z+.459*cos(t*1.46),yy=a.y+.43*sin(t*2.1);
  if(hypot(xx-x,zz-z)>13.3)continue;
  let s=(.32+.69*smooth(-1,.67,cos(3.415*t)))*smooth(.22,1.29,evening);
  let p=project(xx,yy,zz);if(!p||p[2]>heightPx*.37)continue;
  if(s>.115)glow(p,.23+.122*s,s*.729);
  else circle(ctx,p[0],p[1],p[2]*a.r,'rgba(255,249,172,'+(.47+.36*sin(t*2.89))+')')
 }
 for(let p of puffs){
  let a=p.age/.45;mote(p.x,p.y,p.z,p.r*(.47+a),'rgba(255,226,154,'+.36*(1-a)+')')
 }
 finishHud()
};
// Pip leaves a few lines in the guest book. The first page follows the sky.
let entry=0,entries=[];
function turnPage(){
 $('leafTitle').textContent='Pip’s journal   ·   '+(entry+1)+' / '+entries.length;
 $('writing').textContent=entries[entry];
 entry=(entry+1)%entries.length
}
$('journal').onclick=()=>{turnPage();canvas.focus({preventScroll:true})};
function openJournal(){
 const ridge=evening<.86?'The sun fit exactly in the round window. For a minute we had two fires.':
  evening<1.56?'I tried to mix the color of the ridge with ink and a drop of wine. Close.':
  'A light came on across the valley. I held my candle to the glass and waited.';
 entries=[ridge,'Homer set a place for me before he knew I was coming. I wonder how many nights he’s done that.',
  'The goat ate the last page of my book. I’ve decided it ended happily.'];
 if(guests.has(5))entries.push('Jimothy fell asleep between courses. Nobody had the heart to clear his plate.');
 entry=0;turnPage()
}
let fadeStart=-1;
function roomTitle(){
 $('brand').querySelector('h1').textContent=indoors?houseName:'Shenandoah';
 document.body.classList.toggle('inside',indoors);
 document.body.classList.toggle('seated',restingHere());
 $('journal').hidden=resting!==2;
 if(resting===2)openJournal();
 const mapHint=indoors?'House map':'Trail map';
 $('map').title=mapHint+' (M)';$('map').setAttribute('aria-label',mapHint);
}
homeEffects=(event,vp,f)=>{
 if(event==='crossed'){roomTitle();sceneMusic(indoors);fadeStart=clock;return}
 if(event==='seat'){roomTitle();return}
 ctx.clearRect(0,0,width,heightPx);hits=[];
 function target(id,a,b,c,r){
  const p=projectPoint(vp,f,a,b,c);
  if(p)hits.push({id,x:p[0],y:p[1],w:max(18,p[2]*r),h:max(18,p[2]*r)})
 }
 if(!restingHere()&&!crossing&&!viewOnly){
  const room=chamberAt(x,z);
  if(room>=0)for(let a of [-1,0,1])for(let d of [4.117,5.55,6.87]){
   let pt=roomPoint(room,a,1.12,room===2?-4.71:-d);
   target(restAction(room),...pt,1)
  }
  if(z>1.9&&abs(x)<5.9)target('outside',0,3.07,9.5+foyer,1.5);
  if(abs(x)<7.35){
   for(let a of [-1.03,0,1.03])for(let c=-3;c<=3;c+=1.5)target('dine',a,1.41,c,.8);
   target('dine',0,1.04,4.15,.61)
  }
 }
 finishHud()
};
const actions={home:'Head home',knock:'Open the door',dine:'Join the feast',stand:'Stand up',outside:'Step outside',moon:'Lie down',clover:'Lie down',write:'Write a page',rise:'Get up'};
function finishHud(){
 if(crossing)hits.length=0;
 const fade=crossing?(crossing.enter?smooth(1.14,1.34,crossing.age):smooth(0,.32,crossing.age)):smooth(.37,0,clock-fadeStart);
 if(fade>0){ctx.fillStyle='rgba(33,14,13,'+fade+')';ctx.fillRect(0,0,width,heightPx)}
 const shouldHide=started&&clock-activeTime>2.6||nearby||clock>17;
 if(shouldHide)$('legend').classList.add('away');
 if(clock>=toastUntil)$('message').classList.add('away');
 $('exitLens').classList.toggle('shy',clock-lensAt>2.55);
 const label=actions[nearby]||'';
 if(indoors){
  const name=chambers[chamberAt(x,z)]?.name||(x>8?'Lantern Hall':houseName);
  const title=$('brand').querySelector('h1');
  if(title.textContent!==name)title.textContent=name
 }
 $('act').hidden=!label;if($('act').textContent!==label)$('act').textContent=label
};
let last=0;
function tick(now){
 let real=max(0,(now-last)/1000),dt=min(.115,real);last=now;adapt(real);
 if(clock-arrivalStart>3.84&&!waitingForRide)freeView();
 if(!paused&&!document.hidden){
  while(dt>.0000001){let substep=min(dt,1/90);update(substep);dt-=substep}
  skyButton();render()
 }
 requestAnimationFrame(tick)
}
function failed(e){
 paused=true;$('error').hidden=false;$('loading').hidden=true;
 if(hosted){$('errBack').hidden=false;$('errBack').onclick=goHome;sendToBurrow('error')}
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed()});
canvas.addEventListener('webglcontextrestored',()=>{if(hosted)goHome();else location.reload()});
async function init(){
 try{
  size();skyButton();
  const batches=makeWorld();
  let slice=performance.now();
  for(const stage of batches){
    if(performance.now()-slice<(hosted?6:13))continue;
    await new Promise(done=>requestAnimationFrame(done));
    slice=performance.now()
  }
  landAt(0);window.addEventListener('resize',size);
  if(width!==innerWidth||heightPx!==innerHeight)size();
  if(hosted)arrivalStart=clock;render();ready=window.ready=true;$('loading').hidden=true;canvas.focus({preventScroll:true});
  last=performance.now();sendToBurrow('ready');if(!hosted)requestAnimationFrame(tick)
 }catch(e){failed();throw e}
}
requestAnimationFrame(()=>requestAnimationFrame(init));
