// Timed actions keep their own preparatory, contact and release poses.
const actionNames={guitar:'Strumming guitar',drums:'Playing drums',steve:'Petting Steve',flight:'Floating',apple:'Eating an apple',burrito:'Eating a burrito',plantains:'Eating platanos fritos',flutter:'Watching butterflies',painting:'Painting',pockets:'Checking pockets',sauna:'In the sauna',chicken:'Eating a whole chicken',piano:'Playing piano',bear:'Hugging a bear',sofa:'Lounging',dining:'Eating',cornbread:'Eating cornbread',office:'Typing',gym:'Lifting weights',pool:'Swimming',music:'Playing music',chair:'Reading',bookcase:'Reading',mug:'Sipping tea',basket:'Eating',bed:'Napping',pie:'Eating pie',banjo:'Playing banjo',fish:'Feeding fish',pot:'Watering',mush:'Bouncing'};
const bookTitles=[
 ['The Alchemy of Meaning','Anna Marshall'],
 ['How to Cook a Carrot','Homer'],
 ['Lembas Bread Recipes','Galadriel'],
 ['The Groundhog and the Sea','Captain Charles Jokstad'],
 ['Walden','Henry David Thoreau'],
 ['Groundhog Day','Rubin and Ramis']
];
const isReading=h=>h.sit>0&&['chair','bookcase'].includes(h.activity);
const titleLine=h=>bookTitles[h.id].join(' by ');
function activityLabel(h){
 return h.waitJam?'Tuning up':h.activity==='music'?(h.activitySlot===0?'Playing piano':'Jam Sesh'):actionNames[h.activity]||'Relaxing'
}
function sendToActivity(h,x,y,k,slot=0){
 const start=h.returnTo||(h.out?[h.x,0]:[h.x,h.y]);order(h,x,y,null,false,true);
 Object.assign(h.job,{rest:k,origin:start,slot});G.tips=false
}
function beginActivity(h,job){
 if(h.id===3&&job.rest==='flutter'&&h.out&&h.y===0&&night()>=.2){startFlight(h);return}
 const k=job.rest;h.activity=k;h.activitySlot=job.slot||0;h.returnTo=job.origin;
 h.duration=k==='piano'?pianoScores[soloIndex(h)].seconds:({guitar:8,drums:8,flutter:13,painting:11,pockets:8,chicken:9,chair:60,bookcase:60,bed:10,office:9,pool:12,gym:9,mush:5,banjo:9,fish:6.3,stove:7,counter:6,mat:8,spices:6.6})[k]||6;
 h.sit=h.duration;
 if(k==='fish')restoreFeeder(h);
 if(k==='fish'||k==='stove')h.dir=h.activitySlot||1;
 if(k==='flutter'||k==='pockets'||k==='painting')toast(tricks[h.id].line,4);
 if(isReading(h)){
   h.hideTitle=false;
   if(!onScreen(h.x*TILE,h.y*TILE-72,0))toast(names[h.id]+' is reading '+titleLine(h)+'.',4)
 }
 if(k==='music'&&G.jam?.ids.includes(h.id)){h.waitJam=true;h.sit=3600}
 else if(k==='piano'||playedPiece(k)){
   for(const other of G.crew)if(h!==other&&other.sit&&(other.activity==='piano'||playedPiece(other.activity)))other.quiet=true;
   h.quiet=false;bandUntil=0;musicFailure=false;
   if(jukebox?.key===soloCue(h))stopScore(.05);
   if(k==='piano')toast(names[h.id]+' plays “'+soloTitles[soloIndex(h)]+'”.',3);
   wakeMusic()
 }
 else if(k==='banjo')playTogether(h.duration);
 else sfx('tap')
}
function startActivity(r){
 let k=r.kind,i=fl((r.slots-1)/2);
 if(k==='music'&&G.jam){toast('The band is already playing!');return}
 if(k==='music'){
   // Release soloists for the band, including anyone still walking to a seat.
   endPianoSolo();
   for(const h of G.crew)if(playedPiece(h.activity)||playedPiece(h.job?.rest))cancelJob(h);
   wakeMusic()
 }
 const free=activityCrew();
 if(!free.length){toast('Everyone is busy. Stop a job under Family to take a break.');return}
 if(paused)pauseGame();G.tips=false;tool();
 if(k==='music'){
   let crew=free.slice(0,r.slots);
   // Reserve the piano first, even when the family has only one free player.
   const spots=Array.from({length:r.slots},(_,j)=>j).sort((a,b)=>abs(a-(r.slots-1)/2)-abs(b-(r.slots-1)/2));
   // The piano leads. Fill the new instruments next and leave the goat
   // his space whenever there's a spare spot on stage.
   const priority=i=>playedPiece(r.furn[i]?.k)?0:r.furn[i]?.k==='goat'?2:1;
   const seats=[spots[0],...spots.slice(1).sort((a,b)=>priority(a)-priority(b))];
   crew.forEach((h,i)=>sendToActivity(h,floorX(r,seats[i])/TILE,r.y,'music',i));
   G.jam={ids:crew.map(a=>a.id),x:r.x,y:r.y,playing:false,began:time};
   hushEffects();
   callBandPets(r);
   toast('Jam Sesh! Veverka is bringing the drums.')
 }else{
   let h=activityHog(r.x,r.y);focusId=h.id;
   sendToActivity(h,k==='pool'?r.x:floorX(r,i)/TILE,r.y,k);
   toast(names[h.id]+({office:' is writing to the Daily Progress.',gym:' has a personal best to beat.',pool:' is going for a dip.'}[k]||' is on the way.'))
 }
 syncSelection();save()
}
function updateSession(){
 let session=G.jam;if(!session)return;
 let crew=session.ids.map(i=>resident(i)).filter(Boolean);
 if(!crew.length){releaseBandPets();G.jam=null;return}
 if(!crew.some(h=>h.job?h.job.slot===0:h.activitySlot===0)){
   const next=crew[0],r=G.rooms.find(a=>a.x===session.x&&a.y===session.y);
   if(!r||r.kind!=='music'){endJam();return}
   const seat=fixtureX(r)/TILE;
   if(next.job){
      const origin=next.job.origin;
      sendToActivity(next,seat,r.y,'music',0);
      next.job.origin=origin;session.ids.unshift(next.id)
   }else{
      const p=screenHog(next);
      next.x=seat;next.activitySlot=0;next.glide={x:p.x,y:p.y,left:.11}
   }
 }
 if(!session.playing&&crew.every(h=>h.waitJam)&&G.pets.every(f=>!f.band||!f.steps.length)){
   session.playing=true;session.downbeat=time;
   const debut=!G.songUnlocked;
   for(let h of crew){h.waitJam=false;h.duration=h.sit=32}
   G.songUnlocked=true;
   // Enter on the drum pickup. The normal radio version always starts at zero.
   if(!kikiFlight())cueRecord(3,53.37);
   if(debut)toast('New song unlocked in Burrow radio! Slow My Breathing (Instrumental) by Drew Estes',6);
   else if(!kikiFlight())toast('Veverka on drums! Playing Slow My Breathing.',3);
   burst(session.x*TILE,session.y*TILE-34,12,light);save()
 }
}
function stopActivities(r){
 for(let h of G.crew){
    let pos=h.job?.rest?h.job.goal:h.sit?[h.x,h.y]:null;
    if(pos&&pos[1]===r.y&&abs(pos[0]-r.x)<r.slots)cancelJob(h)
 }
}
function activityPosition(h,a){
 if(!h.sit)return a;
 let t=h.duration-h.sit;
 if(h.activity==='steve')stevePose(a,t);
 else if(h.activity==='fish'||h.activity==='stove'){
   a.x+=7*h.activitySlot;a.mirror=h.activitySlot||1
 }else if(h.activity==='pool'){
   let r=whichRoom(h.x*TILE,h.y*TILE-5);
   let stretch=(r?max(4,(r.slots-2)*20-18):12);
   a.x+=stretch*sin(t*1.5);a.y+=-4+2*sin(t*6);a.scale*=.87;a.mirror=cos(t*1.5)<0?-1:1
 }else if(h.activity==='mush'){a.y-=18+abs(sin(t*5))*23}
 else if(h.activity==='bed'){a.y-=4;a.scale*=.84}
 else if(h.activity==='sofa'){a.y-=6;a.scale*=.89}
 else if(h.activity==='chair'){a.y-=9;a.scale*=.85}
 else if(h.activity==='music'||h.activity==='banjo'||h.activity==='piano'){a.y-=abs(sin(t*6.7))*2}
 else if(h.activity==='gym'||h.activity==='weights'){a.y+=sin(t*5)*2}
 return a
}
function paw(id,x,y){
 e(x,y,4,4,ink);e(x,y,3,3,skins[id][1]);e(x,y-1,3,2,skins[id][2]);b(x-2,y+1,1,2,skins[id][4]);p(x,y+2,skins[id][4])
}
function reading(id,t){
 let q=t%2.25,turn=clamp((q-1.36)/.7,0,1),u=11*cos(turn*Math.PI),v=-8-sin(turn*Math.PI)*4;
 at(0,-9+sin(t*3)*.8,()=>{
   poly([-14,-8,0,-4,14,-8,14,6,0,10,-14,6],ink);
   poly([-12,-6,0,-3,12,-6,12,5,0,8,-12,5],'#187370');b(-1,-3,3,11,'#dc9d3f');star(7,1,light,2);
   for(let s of [-1,1]){
     l(0,-4,s*11,-8,white,2);l(0,-4,s*10,-6,'#eba348');
     b(s*6-2,3,4,1,'#dfb948')
   }
   if(turn>0&&turn<1){
     poly([0,-3,u,v,u,2,0,6],'#efb969');poly([0,-4,u,v-1,u,1,0,4],white);
     for(let i=0;i<3;i++)l(1,-3+2*i,.8*u,v+2+i*2,'#c08c56')
   }
   paw(id,-13,2);paw(id,turn>0&&turn<1?u:13,turn>0&&turn<1?v+6:2)
 });
 // Glasses with shifting little reflections.
 for(let s of [-1,1]){let u=s*7;
  path([u-4,-27,u-4,-22,u-2,-20,u+2,-20,u+4,-22,u+4,-27,u-4,-27],dark);b(u-3+fl(q*2),-26,2,1,white)
 }
 b(-3,-25,7,1,ink)
}
function snack(id,t,k){
 let n=fl(t/1.5),frac=(t%1.5)/1.5;
 let reach=clamp(min(frac*3,(1-frac)*3),0,1);
 let v=-8-reach*9,u=8-reach*6,chew=reach>.91;
 if(k==='mug'){
   at(u,v,()=>{
     e(7,0,4,4,ink);e(7,0,2,2,'#f6b55d');box(-6,-5,14,12,ink,2);box(-5,-4,12,9,'#208b87',2);b(-5,-4,12,2,white);b(-1,-1,4,4,'#ffde6b');
     for(let i=0;i<3;i++){let y=fl(t*11+i*3)%9;b(5+2*sin(y)+(1-reach)*y*.75,-6-y,2,2,'#ffeecaa0')}
   })
   if(reach<.7){
     e(1,-18,2,1,ink);
     for(let i=0;i<3;i++){let a=(t*2.4+i/3)%1;b(4+a*12,-18+a*6,2,1,'#fff2c399')}
   }
 }else{
   if(k==='apple'){
     e(u+1,v+3,8,8,ink);e(u+1,v+3,7,7,'#d33324');e(u-1,v,4,3,'#ff6339');b(u-3,v-1,3,2,white);
     b(u,v-7,2,4,ink);leaf(u,v-5,1);if(n>0)e(u+7,v+1,2+n,2+n,'#fff3ce')
   }else if(k==='basket'){
     let length=16-n*3;
     l(u,v,u+length*.62,v+length,ink,5);
     l(u+1,v+1,u+length*.62+1,v+length,'#f28724',3);l(u+1,v+2,u+length*.59+1,v+length,'#ffca45');
     leaf(u+length*.63+3,v+length+2,1);leaf(u+length*.63+4,v+length+3,-1)
   }else{
     let d=15-n*3;
     poly([u-3,v-2,u+d,v-1,u+d,v+7,u,v+6],ink);
     b(u,v,d,5,k==='pie'?'#b43c33':'#ed921d');b(u,v,d,2,honey);b(u,v+5,d,1,'#ffde74');if(k!=='pie')b(u+1,v-2,4,3,white)
   }
   if(chew){
      let bite=fl(1.5+1.49*sin(t*22));e(0,-18,2+bite,1,ink);
      for(let i of [-1,1]){e(8*i,-19,2+bite,2,skins[id][4]);b(i*9,-20,3,1,'#ff9c73')}
      for(let j=0;j<5;j++){let a=(t*2+j*.2)%1;b((j%2?1:-1)*(4+7*a),-16+11*a*a,2,1,'#ffbf48')}
   }
 }
 paw(id,u-5,v+4);paw(id,u+7,v+4)
}
function instrument(h,t){
 let id=h.id,k=h.activity==='banjo'?0:[3,1,0,2,1,0][h.activitySlot]??0;
 if(h.waitJam){t=0}
 let a=sin(t*13.4),q=sin(t*6.7);
 if(h.activity==='music'&&!h.waitJam){a=sin(3*TAU*t);q=sin(1.5*TAU*t)}
 if(h.activity==='music'&&h.activitySlot>0){
   const room=whichRoom(h.x*TILE,h.y*TILE-8);
   const piece=room?.furn.find((f,i)=>f&&floorX(room,i)===h.x*TILE)?.k;
   if(playedPiece(piece)){playPiece(h,(t*.75)%6,piece);return}
 }
 if(k===0){
   at(-3,-12,banjo);paw(id,-9,-9+a*4);paw(id,7,-19+q*2)
 }else if(k===1){
   at(0,-12,()=>{
    e(-5,0,8,6,ink);e(-5,0,7,5,'#ba4b20');e(2,-2,5,5,ink);e(2,-2,4,4,'#d57023');
    l(0,-3,15,-7,ink,3);l(-9,1,15,-6,light);b(14,-8,4,4,dark);
    paw(id,11,-3);let d=a*5;l(-12+d,10+d,-2+d,-11+d,ink,2);l(-10+d,9+d,d,-10+d,white);paw(id,-12+d,10+d)
   })
 }else if(k===2){
   for(let s of [-1,1]){
     let v=-14+s*6*a;
     box(s*9-7,-10,15,11,ink);b(s*9-6,-8,13,6,'#cb3425');b(s*9-4,-7,2,5,honey);e(s*9,-9,6,2,light);
     l(s*13,-12,s*5,v,'#efb05e',2);paw(id,s*13,-11+s*3*a)
   }
 }else{
   // Real keys span the whole front of the piano. The paws follow the notes.
   box(-19,-16,39,18,ink,2);b(-17,-14,35,14,'#783622');b(-16,-5,33,4,'#471f27');
   const touches=pianoHands(h,t);
   for(let i=0;i<11;i++){
     let u=-16+3*i,down=touches.some(p=>p.key===i&&p.press>0);
     b(u,-14,3,9,'#947a64');b(u,-14,2,down?7:9,down?honey:white);
   }
   for(let i of [0,1,3,4,5,7,8,10])b(-15+i*3,-14,2,5,ink);
   b(-16,-4,33,1,'#bf6530');b(-4,-3,9,1,honey);
   for(const hand of touches)paw(id,-15+3*hand.key,-15+hand.press*4)
 }
 if(!h.waitJam){let u=t*14%21;musicNote(14+sin(t*3)*3,-32-u,light)}
}
function drawActivity(h,t){
 let id=h.id,k=h.activity;
 switch(k){
 case 'steve':steveArms(h,t);break;
 case 'flutter':case 'painting':case 'pockets':drawTrick(h,t);break;
 case 'burrito':case 'plantains':eatCasita(h,t);break;
 case 'chicken':chickenDinner(h,t);break;
 case 'chair':case 'bookcase':reading(id,t);break;
 case 'supper':case 'apple':case 'dining':case 'cornbread':case 'basket':case 'mug':case 'pie':snack(id,t,k);break;
 case 'sofa':
   for(let s of [-1,1])paw(id,14*s,-9+sin(t*2));break;
 case 'bear':
   at(0,-2+sin(t*3),()=>{teddy();paw(id,-9,-9);paw(id,9,-9);heart(16,-28-4*sin(t*3))});break;
 case 'bed':
   box(-20,-15,40,15,ink,3);box(-19,-14,38,13,'#3198a4',3);b(-18,-12,36,3,white);for(let i=-16;i<=15;i+=6)b(i,-9,2,7,'#60ccbe');
   overlayText('Zzz',15,-44-3*sin(t*3),white,10);break;
 case 'weights':case 'gym':
   for(let s of [-1,1]){let v=-10-14*max(0,s*sin(t*4));weight(s*16,v);paw(id,s*14,v+2)}
   b(16,-36+fl(t*18)%10,2,4,'#79dbfa');break;
 case 'desk':case 'office':
   typewriter(0,-1,t);for(let s of [-1,1])paw(id,s*8+sin(t*6),-7+3*s*sin(t*18));break;
 case 'guitar':case 'drums':playPiece(h,t,k);break;
 case 'music':case 'piano':case 'banjo':instrument(h,t);break;
 case 'pool':break; // The waterline and splashes are drawn once, in world space.
 case 'fish':case 'stove':break; // Reaching paws are drawn at the unscaled work surface.
 case 'mat':case 'counter':case 'spices':kitchenAction(h,t);break;
 case 'pot':
   box(-12,-14,14,13,ink);b(-11,-13,12,10,'#4cb1b1');l(-4,-7,7,-14,'#317a85',3);
   for(let i=0;i<3;i++)b(8+i,-13+fl(i*4+t*21)%11,2,2,'#94e2fc');paw(id,-10,-11);leaf(13,0,1);break;
 default:for(let j of [-1,1])paw(id,j*11,-11+sin(7*t)*4)
 }
}
function drawCharacter(h,x,y,scale,dir,phase,dig,walk){
 let action=h.sit>0,t=action&&!h.waitJam?h.duration-h.sit:0,k=h.activity;
 const closeEyes=(h.anim+h.id*.94)%4.7>4.54||action&&(k==='bed'||k==='steve'&&petStroke(t)>.6||k==='spices'&&t%2.2>1.15&&t%2.2<1.5||(['mug','basket','pie','dining','cornbread','apple','burrito','plantains'].includes(k)&&t%1.5>.54&&t%1.5<.88));
 const draw=()=>{
   if(h.job?.fill&&!h.job.steps.length){
     const drop=round(3*abs(sin(h.job.pct*TAU*1.5)));
     at(0,drop,()=>hog(h.id,'idle',phase,closeEyes,false,wearing(h),true));patDirt(h);return
   }
   hog(h.id,dig?'dig':walk?'walk':action?'sit':'idle',phase,closeEyes,action,wearing(h),action);
   if(action)drawActivity(h,t);
   if(h.coffee>54||h.sweat>0)afterVisit(h,t)
 };
 if(scale===1)at(x,y,draw,dir);
 else{
   // Paint whole pixels first. Scaling individual shapes softens the smaller kits.
   const size=round(48*scale);
   paint(hogLayer,()=>{c.clearRect(0,0,96,96);at(48,72,draw)});
   at(x,y,()=>{
     c.imageSmoothingEnabled=false;
     c.drawImage(hogLayer,-size,-round(size*1.5),size*2,size*2)
   },dir)
 }
 if(action&&(k==='fish'||k==='stove'))at(x,y,()=>stationPose(h,t),dir)
}
function extraGoods(k,v,t,use){
 if(k==='banjo'){
   board(-13,-5,26,5);l(-8,-4,4,-27,dark,3);at(-1,-18,banjo)
 }
 if(k==='train'){
   table(0,37);board(-19,-18,38,4);
   at((use?sin(t*6):0)*5,-21,()=>{
      box(-12,-9,25,10,ink);b(-11,-8,23,7,'#c73828');box(1,-17,12,15,ink);b(3,-15,8,7,'#82d7cf');b(0,-17,15,3,'#ed8d26');b(-10,-15,5,7,ink);b(-11,-15,7,2,honey);
      for(let i of [-8,0,8]){e(i,1,3,3,ink);p(i,1,honey)}
      if(use)for(let i=0;i<3;i++){let a=(i*3+t*16)%9;e(-8+a,-17-a,2,2,'#fff3d9cb')}
   })
 }
 if(k==='flies'){
   table(0,29);box(-12,-39,25,24,ink,3);box(-10,-37,21,20,'#164552',2);b(-8,-35,2,9,'#85cebe');board(-10,-42,21,5);
   for(let j=0;j<7;j++){let x=sin(j*6.5+t)*7,y=-27+sin(j*2+t)*7;glow(x,y,use?15:6,'#d7ff4d96');p(x,y,white)}
 }
}

const hogLayer=canvas(96,96);
// Keep the close targets in the same world coordinates as the speech.
const bubbleTargets=[];
function bubbleHit(at){
 for(let j=bubbleTargets.length-1;j>=0;j--){
   let {x,y,h}=bubbleTargets[j];
   if(abs(x-at.x)<=clamp(16/S,8,13)&&abs(y-at.y)<=clamp(17/S,10,15))return h
 }
}
function dismissBubble(h){
 if(h.wordTime>0)h.wordTime=0;
 else if(isReading(h))h.hideTitle=true;
 else h.chatter=0;
 save()
}
function activityBubble(h){
 const readingNow=isReading(h)&&!h.hideTitle;
 if(!readingNow&&!(h.chatter>0)&&!(h.wordTime>0))return;
 const a=screenHog(h);
 if(!onScreen(a.x,a.y,30))return;
 const lines=h.wordTime>0?(h.words.startsWith('It')?['It belongs in','a museum!']:['He who controls the spice,','controls the universe,']):readingNow?[bookTitles[h.id][0],'by '+bookTitles[h.id][1]]:['But what about','second breakfast?'];
 const size=10;
 c.save();c.font=size+'px Clover,monospace';c.textAlign='center';c.textBaseline='middle';
 const w=min(fl(view.w/2)-3,Math.ceil(max(...lines.map(t=>c.measureText(t).width))/2)+15);
 const x=clamp(round(a.x),view.x+w+2,view.x+view.w-w-2);
 const above=round(a.y-a.scale*45)-12;
 // Move the card and its close target together when a reader is near the HUD.
 const below=above-28<view.y+(screenH<511?47:70)/S&&a.y+38<view.y+view.h-66/S;
 const y=below?round(a.y)+39:above,u=clamp(round(a.x),x-w+7,x+w-7);
 const base=below?y-28:y,d=below?-1:1;
 poly([u-5,base-d,u+5,base-d,u,base+6*d],ink);box(x-w,y-28,w*2+1,29,ink,4);
 box(x-w+1,y-27,w*2-1,26,'#fff1bd',3);poly([u-3,base-2*d,u+3,base-2*d,u,base+3*d],'#fff1bd');
 const bx=x+w-9,by=y-14;
 bubbleTargets.push({x:bx,y:by,h});
 box(bx-6,by-7,13,15,'#e9b775',3);l(bx-3,by-3,bx+2,by+2,ink,2);l(bx-3,by+2,bx+2,by-3,ink,2);
 c.fillStyle='#50211d';c.fillText(lines[0],x-8,y-19,w*2-25);
 c.fillStyle=readingNow?'#8f4022':'#50211d';c.fillText(lines[1],x-8,y-8,w*2-25);c.restore()
}
