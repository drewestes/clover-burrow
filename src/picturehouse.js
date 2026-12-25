// Journal milestones, player-placed theaters and movie night.
let theaterLast=-1000,screening=null;
const theater=()=>G.rooms.find(r=>r.kind==='theater');
function goals(){
 return [
   ['Dig tunnel tiles',G.dug,260],
   ['Build new rooms',G.added,6],
   ['Place furnishings',G.made,18],
   ['Make a cozy home',comfort(),80],
   ['Add roommates',G.crew.length-3,3],
   ['Adopt two pets',G.pets.length,2],
   ['Visit every landmark',walks.filter(([u])=>G.sights.includes(u)).length,walks.length],
   ['Start a Jam Sesh',G.songUnlocked?1:0,1,G.rooms.some(r=>r.kind==='music')?'Tap the piano or pencil in your Music room and choose Start Jam Sesh.':'Build a Music room, then tap the piano and choose Start Jam Sesh.'],
   ['Collect lost treasures',G.found,awards.length],
   ['Investigate deep mysteries',G.sites.filter(s=>s.done).length,2]
 ]
}
// The TV is a hidden switch. It never spends supplies, moves a placed set
// or grants any journal credit. Its tiny on-screen marker has a larger tap area.
const aerial={x:walks.find(w=>w[3]===rotunda)[0]*TILE,y:-99};
let aerialFlash=0;
const tuning=()=>mode==='furnish'&&plan?.k==='tv'&&!G.theaterEarned;
function signalHit(u,v){
 const pad=max(23/S,13);
 return tuning()&&abs(u-aerial.x)<=pad&&abs(v-aerial.y)<=pad
}
function signalArt(pos){
 const {x,y}=aerial;
 if(!onScreen(x,y,33))return;
 if(aerialFlash>time){
   const q=1-(aerialFlash-time)/2;
   at(x,y,()=>{
     c.globalAlpha=1-easeSky((q-.65)/.35);
     glow(0,0,32,'#ffed5894');furn('tv',0,16,fl(q*13)%4,time);
     for(let i=0;i<8;i++)star(24*cos(i*TAU/8+q),19*sin(i*TAU/8+q),i%2?white:honey,2)
   });
   return
 }
 if(!tuning())return;
 const hot=pos&&signalHit(pos.x,pos.y);
 at(x,y,()=>{
   const s=clamp(1.6/S,1,2);
   c.scale(s,s);
   glow(0,0,17+sin(4*time)*2,'#ffe48199');
   box(-11,-11,23,23,'#3c253656',3);
   for(let i of [-1,1])for(let j of [-1,1]){
     l(i*10,j*10,i*6,j*10,light);l(i*10,j*10,i*10,j*6,light)
   }
   e(0,0,8,8,ink);e(0,0,7,7,hot?'#91dc8c':'#e9a944');
   b(-1,-5,3,11,white);b(-5,-1,11,3,white);
   star(9+2*sin(time*3),-10,white,2)
 })
}
function tuneTheater(){
 G.theaterEarned=true;G.devTheater=true;G.theaterNew=true;
 aerialFlash=time+2;tool();sfx('found');save();
 toast('Dev shortcut, theater unlocked. Galliard of Gdansk is on Burrow radio!',6)
}
function checkMarquee(){
 if(G.primaryCompleted||goals().some(([,n,v])=>n<v))return false;
 G.primaryCompleted=true;G.theaterEarned=true;G.theaterNew=!theater();save();sfx('found');
 panel('Burrow journal',
    '<div class="earned"><div class="prizeArt" aria-hidden="true">'+ic('room-theater')+'</div>'+
    '<h2>Primary achievements completed. <span>Theater unlocked!</span></h2>'+
    '<p>Galliard of Gdansk is now on Burrow radio!</p>'+
    '<p>And there\'s still more to discover...</p></div>'+
    buttons(act(theater()?'Movie night':'See room plans','show',true),act('Keep exploring','close')),key=>{
      if(key==='close'){closePanel();return}
      if(theater())cinemaMenu(theater());else roomDesigner()
    });
 return true
}
function theaterTile(){
 if(!G.theaterEarned)return '';
 const badge=theaterBuilder()?'Building…':theater()?'10 seats':'Free';
 return '<button class="tile picturePlan" data-go="theater">'+ic('room-theater')+
   '<span>'+(G.theaterNew?'<em>NEW</em>':'')+'Clover Theater</span><small>'+badge+'</small></button>'
}
const theaterBuilder=()=>G.crew.find(h=>h.job?.build?.kind==='theater');
function theaterPlan(){
 const built=theater();
 return {...chamber(0,0),kind:'theater',slots:10,furn:Array(10).fill(null),cost:built?[18,20,2]:[0,0,0]}
}
function theaterDesigner(){
 if(!G.theaterEarned)return;
 G.theaterNew=false;save();
 const r=theaterPlan(),builder=theaterBuilder();
 const label=builder?'Follow '+names[builder.id]:theater()?'Choose site'+pay(r.cost):'Choose site · Free';
 panel('Clover Theater','<canvas id="theaterPreview" width="400" height="208" aria-label="Ten red seats and a projector"></canvas>'+
   '<p>'+(builder?names[builder.id]+' is already building a theater.':(theater()?'An encore venue for the family.':'Your first theater is on the house.')+' Leave room for a big screen, ten seats and an unreasonable amount of popcorn.')+'</p>'+
   buttons(act(label,'place',true,!builder&&!afford(r.cost)),act('Other rooms','back')),key=>{
   if(key==='back'){roomDesigner();return}
   closePanel();follow=-1;G.tips=false;
   if(builder){locate(builder);return}
   tool('room',r);sfx('pick');
   cam.zoom=max(.42,min(cam.zoom,screenW/(500*baseScale),screenH/(414*baseScale)));
   cam.y=max(cam.y,19*TILE);sizing();camera()
 });
 paint($('theaterPreview'),()=>at(200,205,()=>theaterArt(null,true)))
}
function journal(){
 if(checkMarquee())return;
 const q=goals(),won=G.primaryCompleted,n=q.filter(([,a,b])=>a>=b).length;
 const milestones=q.map(([s,a,b,hint])=>'<div class="milestone"><span>'+s+(hint&&a<b&&!won?'<small>'+hint+'</small>':'')+'</span><b class="'+(a>=b||won?'ok':'')+'">'+(a>=b||won?'✓ Done':a+' / '+b)+'</b></div>').join('');
 const clues=G.sites.map((a,i)=>'<div class="row">'+ic(a.done?'wear-0-'+legends[a.id].key:a.seen?'gem':'compass')+'<div><h2>'+(a.seen?a.label:'Mystery '+(i+1))+'</h2><small>'+(a.done?clothing[legends[a.id].key][0]+' unlocked':a.seen?investigationHint(a):legends[a.id].clue+' Depth '+a.y+'.')+'</small></div>'+act(a.done?'Visit':a.seen?'Show me':'Follow clue','s'+i,!a.done)+'</div>').join('');
 const prize='<div class="marquee">'+ic(won?'room-theater':'chest')+'<div><h2>'+(won?'Clover Theater':n+' of '+q.length+' milestones')+'</h2><small>'+(won?(theater()?'Ten seats. One enchanted forest.':theaterBuilder()?'The projector is on its way.':'Your theater is ready to build.'):'Complete the journal to unlock more')+'</small><div class="meter"><div style="width:'+(won?100:100*n/q.length)+'%"></div></div></div></div>';
 panel('Burrow journal',prize+(G.theaterEarned?buttons(act(theater()?'Movie night':theaterBuilder()?'Check construction':'Build Clover Theater','movie',true)):'')+buttons(act('Lost and found','lost'),act(G.crew.length<6?'Add roommates':'Roommates','invite'),act('Scenic walks','walk'))+
 lastFindRows()+'<h2>Milestones</h2>'+milestones+'<h2>Deep discoveries</h2>'+clues+
 '<h2>Underground regions</h2>'+cavernRows()+
 buttons(act('World map','map'),act('How to play','help')),k=>{
    if(k==='concert'){showEncore();return}
    if(k==='movie'){if(theater())cinemaMenu(theater());else theaterDesigner();return}
    if(k.startsWith('dress')){furnishRoom(G.caverns.find(q=>q.i===+k.slice(5)));return}
    if(k.startsWith('cave')){visitCavern(G.caverns.find(q=>q.i===+k.slice(4)));return}
    if(k[0]==='s'){
      const a=G.sites[+k.slice(1)];
      if(a.seen&&!a.done){closePanel();showDiscovery(a)}else siteMenu(a);
      return
    }
    const pages={invite:roommates,lost:lostAndFound,map:bigMap,walk:walkMenu,help};pages[k]()
 })
}
function movieIcon(){
 box(-21,-32,43,32,ink,3);box(-19,-30,39,28,'#c54a35',3);
 box(-16,-27,33,20,'#fac255');b(-14,-25,29,16,'#28365d');
 e(9,-20,4,4,light);star(-7,-19,white,2);
 poly([-15,-10,-4,-16,2,-12,6,-14,14,-10],'#638592');
 for(let x of [-12,0,12]){box(x-6,-8,13,10,ink,2);box(x-5,-7,11,7,'#993140',2);b(x-3,-6,7,1,'#fe7863')}
}
const reelLength=150;
function cinemaMenu(r){
 if(!r){theaterDesigner();return}
 panel('Clover Theater','<div class="item">'+ic('room-theater')+'<div><small>Now showing · 2 min 30 sec</small><h2>The Beast of Briar Hollow</h2>A missing cook. A beast in the woods. Gorald takes the job for a very reasonable fee.</div></div>'+
 '<p>Bramble brings the popcorn. Veverka promises to chew quietly.</p>'+
 buttons(act('Invite everyone over','movie',true),act('Locate','look'),act('Walk here','walk'),act('Journal','log')),k=>{
   if(k==='log'){journal();return}
   if(k==='movie'){showMovie(r);return}
   if(k==='walk'){walkTo(r.x,r.y);return}
   closePanel();tool();follow=-1;cam.zoom=max(.42,min(1,innerWidth/baseScale/452,innerHeight/baseScale/330));sizing();cam.x=r.x*TILE;cam.y=r.y*TILE-92;camera()
 })
}
function showMovie(r=theater()){
 if(!G.theaterEarned||!r||!G.rooms.includes(r)||r.kind!=='theater')return;
 save();
 screening={elapsed:0,paused:false,seats:false,seatMix:0,frame:-1,stage:canvas(400,208),reel:canvas(1,1),cache:new Map()};
 $('veil').classList.add('cinema');
 panel('Movie night','<canvas id="film" aria-label="The Beast of Briar Hollow. An animated woodland mystery."></canvas>'+
   '<div class="filmControls">'+act('Pause','hold')+act('Seats','seats')+act('Leave','leave')+'</div>'+
   '<div id="filmProgress"><div id="filmTime"></div></div><span id="filmWords" aria-live="polite"></span>',filmCommand);
 $('film').onclick=()=>filmCommand('hold');
 $('body').querySelector('[data-go="hold"]').focus({preventScroll:true});
 screeningFrame(0);wakeMusic()
}
function filmCommand(k){
 const f=screening;if(!f)return;
 if(k==='leave'){closePanel();return}
 if(k==='hold'){
   if(f.elapsed>=reelLength){f.elapsed=0;f.paused=false;f.seats=false;f.seatMix=0;f.dolly=null}
   else f.paused=!f.paused
 }
 if(k==='seats'){
    f.seats=!f.seats;
    f.dolly={start:performance.now(),from:f.seatMix,to:f.seats?1:0}
 }
 f.frame=-1;screeningFrame(0);wakeMusic()
}
function endScreening(){
 $('veil').classList.remove('cinema');
 screening=null;stopScore(.13);$('body').innerHTML='';then=performance.now()
}
function screeningFrame(dt){
 const f=screening;if(!f||document.hidden)return;
 // The soundtrack is the clock. Dropped frames skip straight to the right
 // pose. Muted shows run on wall time, independent of simulation speed.
 const now=performance.now();
 if(dt==null){
   dt=ac?.state==='running'&&jukebox?.key===14
     ?max(0,ac.currentTime-jukebox.start-f.elapsed)
     :max(0,now-(f.stamp??now))*.001
 }
 f.stamp=now;
 const film=$('film'),w=innerWidth,h=innerHeight;
 if(!w||!h)return;
 const ratio=min(window.devicePixelRatio||1,2,Math.sqrt(2150000/(w*h)));
 const W=round(w*ratio),H=round(h*ratio);
 if(!f.paused)f.elapsed=min(reelLength,f.elapsed+dt);
 const t=f.elapsed,frame=fl(t*24),ended=t>=reelLength;
 if(frame===f.frame&&W===film.width&&H===film.height&&!f.dolly)return;
 if(f.dolly){
   const d=f.dolly,k=easeSky((now-d.start)/820);
   f.seatMix=d.from+(d.to-d.from)*k;
   if(k===1)f.dolly=null
 }
 if(ended&&!f.paused){rememberParty('briar');f.paused=true;wakeMusic()}
 if(f.frame===-1||ended){
   $('body').querySelector('[data-go="hold"]').textContent=ended?'Replay':f.paused?'Play':'Pause';
   $('body').querySelector('[data-go="seats"]').textContent=f.seats?'Movie':'Seats'
 }
 f.frame=frame;
 if(W!==film.width||H!==film.height){
   film.width=W;film.height=H;f.cache.clear()
 }
 $('filmTime').style.width=(100*t/reelLength)+'%';
 const word=filmCaption(t);
 if(f.word!==word){$('filmWords').textContent=word;f.word=word}
 projectMovie(f,film.getContext('2d'),W,H,ratio,t,word)
}
function movieCamera(f,W,H,ratio){
 // One gate, one image. The camera interpolates between two rectangles
 // with the same aspect ratio. Never clip or re-stage an actor on rotation.
 const open=easeSky((f.elapsed-5.57)/3.05),zoom=open*(1-f.seatMix);
 const aperture=130*16/9;
 const head=min(H*.15,53*ratio),foot=min(.21*H,75*ratio)*open;
 const house=min(W/402,(H-head-foot)/211);
 const screen=min(W/aperture,H/130);
 const scale=house+(screen-house)*zoom;
 const wide=aperture*scale,high=130*scale;
 const start=(H+head-foot)/2-10*house;
 const finish=H/2-min(.046*H,(H-130*screen)*.25);
 const y=start+(finish-start)*zoom-high/2;
 return {zoom,scale,x:(W-wide)/2,y,w:wide,h:high}
}
function captionFilm(ctx,word,gate,W,H,ratio){
 if(!word)return;
 ctx.save();
 const sz=clamp(min(W/ratio*.044,H/ratio*.053),15,30)*ratio;
 ctx.font=sz+'px Rounded,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 const lines=[],limit=min(W*.90,sz*34);
 let row='';
 for(const part of word.split(' ')){
   const test=row?row+' '+part:part;
   if(row&&ctx.measureText(test).width>limit){lines.push(row);row=part}else row=test
 }
 lines.push(row);
 const margin=sz*.8,block=sz*(lines.length*1.22+.4),end=gate.y+gate.h;
 // Follow the camera. Put dialogue just underneath the seats on a tall
 // phone and over the dark foot of the image when there is no letterbox.
 const space=easeSky((H-end-block-margin)/(sz*2.1));
 const below=end+block/2+sz*1.12;
 const screenY=mixSky(end-margin-block/2,below,space);
 const seatsY=min(H-margin*.65-block/2,below+49*gate.scale);
 const mid=mixSky(seatsY,screenY,gate.zoom);
 const shadeAlpha=mixSky(1-easeSky((H-end-49*gate.scale-block-margin)/(sz*2)),1-space,gate.zoom);
 if(shadeAlpha>0){
   ctx.globalAlpha=shadeAlpha;
   const shade=ctx.createLinearGradient(0,mid-block,0,mid+block*.8);
   shade.addColorStop(0,'#02041800');shade.addColorStop(.61,'#02041886');shade.addColorStop(1,'#020418a0');
   ctx.fillStyle=shade;ctx.fillRect(0,mid-block,W,block*2);ctx.globalAlpha=1
 }
 ctx.shadowColor='#020315';ctx.shadowBlur=sz*.13;ctx.shadowOffsetY=2*ratio;
 ctx.fillStyle='#fff2d3';
 lines.forEach((s,i)=>ctx.fillText(s,W/2,mid+(i-(lines.length-1)/2)*sz*1.22));
 ctx.restore()
}
function projectMovie(f,ctx,W,H,ratio,t,word){
 const gate=movieCamera(f,W,H,ratio),{zoom,scale,x,y,w,h}=gate;
 const dissolve=easeSky((t-5.59)/.89);
 const matte=ctx.createRadialGradient(W/2,y+h/2,0,W/2,y+h/2,Math.hypot(W,H)*.62);
 const warmth=easeSky((t-10)/3)*(1-easeSky((t-42)/3))+easeSky((t-103)/12);
 const curtain=1-easeSky((t-9)/4);
 const light=[34+38*curtain+62*warmth,36-7*curtain+14*warmth,71-21*curtain-33*warmth];
 matte.addColorStop(0,'rgb('+light.map(n=>round(n)).join(',')+')');
 matte.addColorStop(.64,'#100b1c');matte.addColorStop(1,'#050614');
 ctx.fillStyle=matte;ctx.fillRect(0,0,W,H);
 if(zoom<1){
   paint(f.stage,()=>at(200,205,()=>theaterArt(t)));
   ctx.globalAlpha=1-easeSky((zoom-.52)/.48);
   ctx.imageSmoothingEnabled=false;
   ctx.drawImage(f.stage,W/2-200*scale,y-29*scale,400*scale,208*scale);
   ctx.globalAlpha=1
 }
 if(dissolve>0){
   // Render once at final resolution, including when pulling back to Seats.
   const rw=max(16,16*round(min(W,H*16/9)/16)),rh=rw*9/16;
   if(f.reel.width!==rw||f.reel.height!==rh){
     f.reel.width=rw;f.reel.height=rh;f.cache.clear();f.reelFrame=-1
   }
   if(f.reelFrame!==f.frame){briarMovie(f,rw,rh);f.reelFrame=f.frame}
   ctx.imageSmoothingEnabled=true;ctx.globalAlpha=dissolve;
   ctx.drawImage(f.reel,x,y,w,h);ctx.globalAlpha=1;
   if(H>h+105*ratio&&zoom>.01){
     ctx.globalAlpha=zoom*.62;
     const trim=ctx.createLinearGradient(x,0,x+w,0);
     trim.addColorStop(0,'#ffcf8600');trim.addColorStop(.5,'#ffcf86a8');trim.addColorStop(1,'#ffcf8600');
     ctx.fillStyle=trim;ctx.fillRect(x,y-1,w,ratio);ctx.fillRect(x,y+h,w,ratio);ctx.globalAlpha=1
   }
 }
 captionFilm(ctx,word,gate,W,H,ratio)
}
// The camera is in the back row. These sprites show ears, scarves, tails
// and the backs of hats. No front-facing overworld faces in the auditorium.
function patron(id,h,t){
 const fur=skins[id]?.[2]||['#ec7126','#e07329'][id-6],rim=skins[id]?.[3]||'#ffb562';
 const jim=id===5,fox=id===6,squirrel=id===7;
 if(id===8){
   for(let j=0;j<6;j++){
     const x=j*2-8,y=-20-max(0,j-2)*3-2*sin(t*4+.25*j);
     e(x,y,4,4,ink);e(x,y,3,3,j%2?'#ffac89':'#eb6972');p(x-1,y-2,'#ffe0c4')
   }
   leaf(3,-32,1);return
 }
 if(id===9){
   const flap=sin(t*12);
   e(0,-28,6,9,ink);e(0,-29,5,7,'#287785');b(-5,-27,11,2,honey);b(-4,-24,9,2,honey);
   for(let k of [-1,1]){
     l(2*k,-33,6*k,-39,ink,2);p(6*k,-39,honey);
     at(0,-26,()=>{
       poly([1,-3,9,-7-flap,13,2,7,8,1,5],ink);poly([2,-2,8,-5-flap,11,2,7,6,2,4],'#97c4bd');
       l(3,-1,8,3,'#d4fff4');l(4,-1,8,-2,'#ecfce9')
     },k)
   }
   return
 }
 const look=id<6?wearing(h):null;
 const neck=id<6?scarf[id]:['#143b48','#288884','#64bc99'];
 const high=fox?-30:jim?-26:squirrel?-27:-30;
 const rad=squirrel?9:fox?13:12;
 e(0,-11,12,14,ink);e(0,-10,10,13,fur);
 box(-11,-24,23,9,ink,2);box(-10,-23,21,7,neck[0],2);
 b(-9,-22,19,4,neck[1]);b(-9,-19,18,1,neck[2]);
 at(sin(t*2+id)*.8,high,()=>{
   for(const d of [-1,1]){
     if(fox||squirrel)at(0,0,()=>{
       poly([2,-4,rad,-15,rad+1,-2],ink);
       poly([5,-5,rad-1,-12,rad-1,-2],fur);l(rad-3,-9,rad-1,-11,rim)
     },d);
     else{
       e(d*8,-6,5,5,ink);e(d*8,-6,4,4,jim?'#4f4552':fur);
       b(d*8-1,-10,4,2,rim);b(d*8-2,-7,4,3,jim?'#262439':skins[id][1])
     }
   }
   const edge=jim?'#433743':id<6?skins[id][0]:'#992f26';
   e(0,0,rad+1,10,ink);e(0,0,rad,9,edge);
   e(0,-1,rad,8,fur);e(0,-3,rad-2,5,rim);e(1,-1,rad-2,6,fur);
   if(jim){b(-12,-2,4,5,ink);b(9,-2,4,5,ink);b(-5,-7,8,1,'#d2c7b7')}
   for(let u of [-6,0,4])b(u,2+u%3,2,2,edge+'88');
   if(look?.hat)at(0,look.hat==='walrus'?14:20,()=>{c.scale(.8,.8);outfitHat(look.hat)});
   else if(id===3)butterfly(7,-7,.71,1);
   else if(id===4){for(let d=0;d<5;d++)e(-7+cos(d*TAU/5)*3,-7+sin(d*TAU/5)*3,2,2,white);e(-7,-7,2,2,honey)}
   else if(id===2){l(0,-7,1,-13,'#375326',2);e(-2,-12,3,2,'#8cb42b');e(4,-14,4,2,'#aad647');b(3,-15,3,1,light)}
   else if(id===0)path([-4,-7,-3,-11,0,-8,2,-11,3,-6],rim,2)
 });
 if(squirrel){
   at(-6+sin(3*t)*2,-17,()=>{
     e(-1,0,9,9,ink);e(-2,-1,8,8,'#c04b23');e(-3,-2,6,6,'#ed8c30');e(-2,-2,4,4,'#a13720');e(0,0,3,3,'#ed8c30');b(-5,-7,5,2,'#ffdc78')
   })
 }
}
function kernel(x,y,size=2){
 e(x,y,size+1,size,ink);e(x,y,size,size,'#f4b039');e(x+1,y-1,size-1,size-1,'#fff2ad');
 e(x-1,y-2,size-1,size-1,'#fffbdc')
}
function drinkPop(t,i,id){
 const grab=easeSky((t-1.79-.084*i)/.47);
 const pour=easeSky((t-2.27-.085*i)/.4);
 const sip=max(0,sin(1.87*t+i*2))**6;
 const shoots=id===2?3.38:id===6?4.05:id===7?4.84:-5;
 const throwHand=sin(Math.PI*clamp((t-shoots+.28)/.56,0,1));
 const snack=max(0,sin(2.4*t+i))**4;
 // First the striped tub, then a lidded drink with a bendy straw.
 if(grab>0)at(-16+3*grab,-8-16*grab-3*snack,()=>{
    poly([-6,-6,6,-6,4,4,-4,4],ink);poly([-5,-5,5,-5,3,3,-3,3],'#f54633');
    for(let j of [-3,0,3])l(j,-5,j*.67,2,'#fff4d3',1);
    for(let j=-4;j<=4;j+=2)e(j,-6-j%3,2,2,j%4?'#fffaac':'#ffbd37');
    b(-6,-5,13,1,white);e(3,1,2,2,'#bf693e')
 });
 if(pour>0)at(15-3*pour,-9-14*pour-6*sip,()=>{
   l(-1,-5,-3,-11,ink,2);l(-3,-11,-5,-11,ink,2);l(-1,-5,-3,-11,'#fff2ce');l(-3,-11,-5,-11,'#fff2ce');
   box(-5,-5,10,12,ink,2);box(-4,-4,8,10,i%2?'#189ac2':'#8a53b9',2);
   b(-5,-6,10,2,white);b(-3,-2,2,6,'#ffffff88');b(-4,2,8,1,white);e(-4,3,2,2,'#ce7541')
 });
 if(throwHand>0){
   const x=-12-3*throwHand,y=-25-14*throwHand;
   l(-9,-22,x,y,ink,5);l(-9,-22,x,y,'#d07940',3);
   if(t<shoots)kernel(x+2,y-1)
 }else if(grab===1&&snack>.29)kernel(-13+8*snack,-29-5*snack,1.6)
}
// Stable character IDs are shared by movie night and the Shenandoah feast.
function gathering(){
 return [9,4,6,0,7,2,1,3,5,8].filter(id=>id<6?resident(id):id<8||G.pets.some(p=>p.k===(id===8?'worm':'cicada')))
}
function audience(t){
 const lineup=gathering();
 const seat=i=>round((i-4.5)*38),first=fl((10-lineup.length)/2);
 const where=id=>seat(first+lineup.indexOf(id));
 const play=[[2,6,3.38],[6,7,4.05],[7,2,4.84]];
 for(const [i,id] of lineup.entries()){
   const x=where(id),entry=easeSky((t-.1*i)/1.19);
   const walk=x+Math.sign(x)*(223-abs(x))*(1-entry);
   const startle=max(0,1-abs(t-59.51)/.32,1-abs(t-136.36)/.26)*5;
   const dodge=play.reduce((v,[,b,q])=>b===id?max(v,1-abs(t-q-.94)/.22):v,0);
   const bounce=abs(sin(entry*Math.PI*4))*6+startle+sin(t*2.4+id);
   at(walk+3*dodge,-bounce+14*(1-entry)+dodge*5,()=>{
     patron(id,resident(id),t);
     if((id===3||id===0&&!resident(3))&&stevePet()){
       const land=easeSky((t-1.64)/1.05);
       butterfly(6+8*sin(4*t)*(1-land),-42-(1-land)*26,.6+.36*cos(t*9),stevePet().hue)
     }
   })
 }
 for(const [i,id] of lineup.entries())at(where(id),0,()=>drinkPop(t,i,id));
 for(const [from,to,start] of play){
   const x=where(from),y=where(to);
   for(let j=0;j<5;j++){
     const q=(t-start-j*.046)/(.83+.028*j);
     if(q<0||q>1)continue;
     const flight=x-13+q*(y-x+12)+j*1.8;
     const high=40+4*q*(1-q)*(35+abs(x-y)*.21+sin(j*2)*12);
     kernel(flight,-high,j%2?2:2.75)
   }
   if(t>start+.88&&t<start+1.18)star(y,-46,light,3)
 }
}
function velvetSeats(){
 for(let i=0;i<10;i++)at(round((i-4.5)*38),0,()=>{
   for(let d of [-1,1]){
     box(16*d-3,-19,7,18,'#251424',2);
     box(16*d-2,-18,5,13,'#853739',1);
     b(16*d-2,-17,5,2,'#ed9c46');b(16*d-1,-18,3,1,light)
   }
   box(-16,-19,33,22,'#1d1021',5);box(-14,-17,29,18,'#722039',4);
   box(-13,-16,27,13,'#be3746',4);
   b(-9,-16,19,2,'#f26b5b');b(-10,-14,2,2,'#ed5d59');
   for(let j=-1;j<=1;j++){
     b(j*7-1,-11,3,7,'#97233a');p(j*7,-11,'#ff7564')
   }
   box(-12,-4,25,5,'#551834',2);b(-10,-4,21,1,'#93243f');
   b(-2,-9,5,3,'#d7833b');b(-1,-9,3,1,'#ffd879')
 })
}
function filmType(words,x,y,size,color=light){
 c.save();c.font=size+'px Clover,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#21122c';c.fillText(words,x+1,y+2);c.fillStyle=color;c.fillText(words,x,y);c.restore()
}
function theaterArt(elapsed,preview=false){
 const full=elapsed!==null,t=full?elapsed:time;
 if(full)b(-200,-205,400,209,'#241229');
 box(-196,-149,393,152,'#3e152a',9);box(-165,-177,331,160,'#531a2b',6);
 for(let d of [-1,1])at(0,0,()=>{
   box(119,-175,36,139,'#52152b',5);
   for(let i=0;i<6;i++){
     const x=126+i*5;
     poly([x,-176,x+5,-176,x+12,-111,x+16,-46,x+6,-44,x+3,-113],i%2?'#882035':'#ae2f36');
     l(x,-174,x+5,-113,'#dc4040');l(x+5,-113,x+12,-46,'#c13a3a',2)
   }
   b(133,-112,27,5,'#c87224');b(134,-112,25,2,'#ffa63b');l(139,-108,140,-95,'#ffa63b',2);e(141,-94,2,3,'#ffce5f');
   for(let x of [168,185]){b(x,-133,4,86,'#5f2532');b(x+1,-133,1,83,'#883134')}
   glow(177,-112,31,'#ff9d314a');lantern(177,-129,11);
   for(let y=-86;y<-49;y+=10)star(176,y,y%3?light:'#f89834',1)
 },d);
 box(-128,-182,257,141,'#25152b',4);box(-126,-180,253,137,'#b9692b',4);box(-124,-178,249,133,'#632234',3);
 for(let x=-120;x<=120;x+=8){const y=-188+round((x/120)**2*12);e(x,y,6,5,'#66152f');e(x,y-2,6,4,'#c6393b');e(x,y+1,1,1,honey);if((x/8+fl(t*3))%4===0)star(x,y+1,light,2)}
 at(-123,-176,()=>{
   c.save();c.beginPath();c.rect(0,0,246,130);c.clip();
   if(!full||t<6.51){
     woodScene(full?t:0,0);b(0,0,246,130,'#140d25a1');
     filmType('THE BEAST OF',123,34,11,'#ffd68a');filmType('Briar Hollow',123,58,23);
     for(let d of [-1,1]){l(123+8*d,78,123+55*d,78,'#d09b62');star(123+60*d,78,light,2)}
     star(123,78,light,3);filmType(full||preview?'A Clover Burrow picture':'Tap to invite everyone',123,101,10,white)
   }else b(0,0,246,130,'#120e1a');
   c.restore()
 });
 board(-198,-7,397,9);
 if(full)audience(t);
 velvetSeats();
 // Projector reels, lens and moving motes in the cone of light.
 poly([-2,-193,-81,-173,82,-173,3,-193],'#fff0aa24');
 for(let i=0;i<9;i++)p(sin(t*.78+i*51)*42,-174-((t*4+i*4)%8),'#fff7b9aa');
 for(let x of [-7,7]){
   e(x,-198,7,7,ink);e(x,-198,6,6,'#906672');e(x,-198,4,4,'#583a53');
   for(let j=0;j<3;j++)e(x+3*cos(t*4+j*TAU/3),-198+3*sin(t*4+j*TAU/3),1,1,'#29192c')
 }
 box(-10,-193,21,9,ink,2);box(-8,-192,17,6,'#906672');e(0,-189,4,4,'#351f39');e(0,-189,2,2,light);glow(0,-188,12,'#fff4be88')
}
function fir(x,y,h,color){
 b(x-1,y-h*.65,3,.68*h,color);
 for(let z=0;z<3;z++){
   const w=h*(.13+.044*z),v=y-h+.215*h*z;
   poly([x,v,x+w,v+h*.43,x,v+h*.39,x-w,v+h*.43],color)
 }
}
function woodScene(t,scroll,bright=false){
 const r=rng(404);
 b(0,0,246,130,grad(0,113,bright?['#52639a','#d98483','#ffe094']:['#191935','#434579','#8f6998','#f9aa76']));
 for(let i=0;i<72;i++){const u=r.n(0,246),v=r.n(0,78);if(sin(t*2+i*.68)>.75)star(u,v,'#ffdcb5',1);else p(u,v,'#ffe9daad')}
 const x=193-scroll*.075;
 glow(x,27,36,'#ffdda654');e(x,27,16,16,'#fff3ba');e(x-7,31,4,3,'#ffe4b0');e(x-2,18,2,2,'#ffe4b0');
 for(let i=-1;i<7;i++){
   let u=i*60-scroll*.17%60,v=51+sin(i*7)*8;poly([u-40,89,u,v,u+54,91],'#58497d');poly([u-11,v+11,u,v,u+15,v+11,u+4,v+7,u-4,v+12,u-4,v+8],'#ddadd1')
 }
 at(63-scroll*.22,0,()=>{
   poly([-55,90,-18,51,15,51,51,87],'#362d5a');
   for(let i of [-14,-7,1,9,17]){
     let h=abs(i)<3?23:abs(i)>10?11:16;
     b(i-4,55-h,9,h+3,'#382b53');poly([i-6,55-h,i,44-h,i+6,55-h],'#382b53');
     for(let j=0;j<h-4;j+=6)b(i-1,58-h+j,2,3,j%4===0?light:'#76608b')
   }
   l(1,12,1,26,'#382b53');poly([2,12,12,14+sin(t*4),2,16],'#fb6955')
 });
 for(let row=0;row<2;row++){
   let col=row?'#182441':'#353661',gap=row?17:10;
   for(let i=-1;i<28;i++){
     const x=i*gap-(scroll*(row?.7:.41))%gap;
     fir(x,row?99:90,(row?35:21)+sin((i+fl(scroll*(row?.7:.41)/gap))*7.14)*12,col)
   }
   b(0,row?97:89,246,38,col)
 }
 for(const d of [1,-1])at(d===1?0:246,0,()=>{
   poly([0,0,20,0,15,27,23,44,39,45,20,49,12,31,13,76,28,105,0,108],'#10172f');
   path([9,23,40,13,45,1],'#10172f',4);l(27,17,53,25,'#10172f',2);
   for(let i=0;i<7;i++)e(r.n(4,43),r.n(-3,4),r.n(8,18),r.n(6,12),'#10172f')
 },d);
 b(0,102,246,32,'#284053');
 for(let j=0;j<64;j++){
   const x=(r.n(0,246)-scroll%246+246)%246,y=r.n(104,129);
   b(x,y,r.n(1,7),1,r.pick(['#435a63','#18233e','#567377','#377477']));
   if(j%4===0){l(x,y,x+1,y-4,'#151f38');e(x,y-4,1,1,r.pick(['#ff9a60','#ffe0a7','#6edfc9']))}
 }
 for(let i=0;i<19;i++){
   const x=(r.n(0,246)+5*cos(i+t*.4)),y=r.n(53,102)+sin(t+i)*4;
   if(sin(i*6+t*2)>-.3){glow(x,y,4,'#e5ff9544');p(x,y,light)}
 }
}
