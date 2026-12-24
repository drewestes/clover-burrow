// The public radio unlock is independent of the party. Only remember things
// that persist in the world, or a small allowlist of witnessed moments.
const partyMoments={
 poem:['An Inch of Winter','There’s something to read behind a four-digit lock.'],
 sky:['A thousand hugs','Kiki might call for butterflies after they’ve gone to bed.'],
 fireworks:['Orchard fireworks','Take a closer look at the barn on the hill after sunset.'],
 coffee:['The colors are loud','Try the smallest cup by the Rivanna.'],
 spa:['Steamed groundhog','There’s a very warm room beside the café.'],
 bread:['Pip’s favorite','Find out what Pip orders at Michie Tavern.'],
 scritch:['A butterfly’s best friend','Steve could use a little attention.'],
 goat:['Unexpected vocals','A member of the band has a taste for velvet.'],
 cardinal:['Taking requests','Say hello to a visiting red songbird.'],
 briar:['The Beast of Briar Hollow','Stay for the end of the movie in Clover Theater.']
};
function rememberParty(id){
 G.moments??=[];
 if(!G.moments.includes(id)){G.moments.push(id);save()}
}
function lastFinds(){
 const ready=G.moments||[];
 return [
   [G.caverns.filter(x=>x.open).length===caveDetails.length,'Four secret rooms','Visit each of the four underground regions.'],
   [Object.keys(specimens).every(x=>G.collect['sample'+x]),'A full mantel','Check your Finds for all ten samples of what grows and glitters underground.'],
   [Object.keys(friends).every(k=>G.pets.some(p=>p.k===k)),'Three little friends','Two friends live at the shop. A third flutters by the front door.'],
   [G.safeOpen,'A stubborn lock','Look for a heavy little box in the soil.'],
   [G.wardrobe.includes('fig'),'A change of clothes','An apple a day keeps the trousers away.'],
   [resident(2)?.secondBreakfast,'Second breakfast','Let Pip finish a good meal.'],
   ...Object.entries(partyMoments).map(([id,lines])=>[ready.includes(id),...lines])
 ]
}
function encoreReady(){
 return !!G.primaryCompleted&&!!G.theaterEarned&&lastFinds().every(row=>row[0])
}
function lastFindRows(){
 if(!G.primaryCompleted)return '';
 const finds=lastFinds();
 if(G.encore)return '<div class="row"><div><h2>One Last Cap</h2><small>The whole band is back on Burrow radio.</small></div>'+act('Watch','concert')+'</div>';
 return '<details class="lastFinds"><summary>Little secrets · '+finds.filter(x=>x[0]).length+' / '+finds.length+'</summary>'+
 finds.map(([done,title,hint])=>done?'<div class="milestone">'+title+'<b class="ok">✓ Done</b></div>':'<div class="milestone"><small>'+hint+'</small></div>').join('')+'</details>'
}
let concertPlayer=null;
function checkEncore(){
 if(G.encore||!G.primaryCompleted||lock||paused||screening||document.hidden||kikiFlight()||orchardShow||
   G.greeting||G.jam||mode!=='dig'||drag||pointers.size||!$('toast').hidden||!encoreReady())return;
 G.encore=true;
 partyInvite()
}
function partyCostume(){
 if(!G.wardrobe.includes('walrus'))G.wardrobe.push('walrus')
}
function partyInvite(){
 partyCostume();save();
 panel('An invitation','<div class="shindig"><canvas id="partyArt" width="300" height="100" aria-hidden="true"></canvas>'+
 '<h2>You’ve left no stone unturned!</h2><p>Pip checked under the last one twice.<br>Just in case there were snacks.</p>'+
 '<strong>Time for a well-deserved party!</strong></div>'+
 buttons(act('Join the party','party',true),act('Later','later'))+
 '<small class="replayNote">Watch anytime from the filmstrip beside Galliard of Gdansk on Burrow radio.</small>',k=>{
   if(k==='party')showEncore();
   else closePanel()
 });
 paint($('partyArt'),()=>{
  b(0,0,300,100,grad(0,100,['#15153e','#64377c','#ec7466']));
  for(let i=0;i<42;i++)star((i*131)%296,6+(i*59)%72,i%3?light:'#7ff5cf',i%3?1:2);
  e(150,105,202,29,'#39244e');e(150,109,166,29,'#1d3c44');
  for(const [id,x,y] of [[3,37,85],[4,259,85],[5,220,91],[0,74,94],[1,183,89],[2,131,97]])
   at(x,y,()=>{c.scale(id===2?1.55:1.04,id===2?1.55:1.04);hog(id,'idle',0,false,true,{body:'scarf'})},x>150?-1:1);
  for(let j=0;j<13;j++){
   let x=j*25,y=4+17*sin(j*Math.PI/12);
   if(j>0)l(x-25,4+17*sin((j-1)*Math.PI/12),x,y,'#28152d');
   e(x,y+4,3,4,['#ff7471','#ffd460','#6cf1cf'][j%3]);p(x-1,y+3,white)
  }
  musicNote(94,45,'#ffd867');musicNote(217,37,'#87ffdf');heart(153,34)
 })
}
function reelButton(i){
 if(i!==4||!G.encore)return '';
 return '<button class="action encoreButton" data-go="concert" title="Watch the concert" aria-label="Watch the Galliard of Gdansk concert"><svg viewBox="0 0 28 24" width="26" height="22" aria-hidden="true"><rect x="1" y="1" width="26" height="22" rx="3" fill="#462235"/><path fill="#ffdf84" d="M10 6V18L19 12Z"/><path stroke="#fff5c6" stroke-dasharray="3 2" stroke-width="3" d="M5 4V21M23 4V21"/></svg></button>'
}
// Keep the film off the network until the player accepts the invitation.
// Each fragment starts on a keyframe, so a seek can skip straight to it.
const concertFilm=/*CONCERT*/null;
function loadConcert(movie,fail,info,retry){
 const {files,starts,duration,url}=concertFilm,dir='media/encore/';
 const type='video/mp4; codecs="avc1.64001f, mp4a.40.2"';
 const stop=new AbortController(),{signal}=stop;
 let objectURL;
 movie.releaseFilm=()=>{
   stop.abort();
   if(objectURL)URL.revokeObjectURL(objectURL)
 };
 function attach(data){
   objectURL=URL.createObjectURL(data);movie.src=objectURL
 }
 function play(){
   movie.play()?.catch(()=>{
     if(!signal.aborted&&!movie.error)info('Tap Play to start the concert.',false)
   })
 }
 async function read(name){
   const r=await fetch(dir+name,{signal});
   if(!r.ok)throw Error('Concert fragment unavailable');
   return r.arrayBuffer()
 }
 function failed(){
   if(!signal.aborted){stop.abort();fail()}
 }
 if(url)movie.src=url;
 else if(!retry&&movie.canPlayType('application/vnd.apple.mpegurl')){
   movie.src=dir+'index.m3u8'
 }else if(!retry&&window.MediaSource?.isTypeSupported(type)){
   const source=new MediaSource();
   source.addEventListener('sourceopen',async()=>{
     try{
       const buffer=source.addSourceBuffer(type);
       source.duration=duration;
       let busy=true;
       async function fill(){
         if(busy||signal.aborted||buffer.updating)return;
         try{
           const time=movie.currentTime,ranges=buffer.buffered;
           // Release distant sections on phones. A later seek refetches them.
           if(ranges.length&&ranges.start(0)<time-40){
             buffer.remove(0,time-20);return
           }
           if(ranges.length&&ranges.end(ranges.length-1)>time+45){
             buffer.remove(time+30,duration+1);return
           }
           for(let i=0;i<starts.length&&starts[i]<time+16;i++){
             const end=starts[i+1]??duration;
             if(end<time-.25)continue;
             // Trimming or eviction can leave only part of a fragment.
             // Allow for the small offset between audio and video keyframes.
             let loaded=false;
             for(let j=0;j<ranges.length;j++){
               if(ranges.start(j)<=starts[i]+.15&&ranges.end(j)>=end-.15){loaded=true;break}
             }
             if(loaded)continue;
             busy=true;
             const data=await read(files[i+1]);
             if(signal.aborted)return;
             busy=false;buffer.appendBuffer(data);return
           }
           if(time+16>duration&&source.readyState==='open')source.endOfStream()
         }catch{failed()}
       }
       const init=await read(files[0]);
       if(signal.aborted)return;
       buffer.addEventListener('error',failed,{signal});
       buffer.addEventListener('updateend',fill,{signal});
       movie.addEventListener('seeking',fill,{signal});
       movie.addEventListener('timeupdate',fill,{signal});
       busy=false;buffer.appendBuffer(init)
     }catch{failed()}
   },{once:true,signal});
   attach(source)
 }else{
   // A plain MP4 fallback for browsers without HLS or multiplexed MSE.
   info('Loading the concert…',false);
   Promise.all(files.map(read)).then(parts=>{
     if(signal.aborted)return;
     attach(new Blob(parts,{type:'video/mp4'}));play()
   }).catch(failed);
   return
 }
 play()
}
function exitEncore(){
 if(!concertPlayer)return;
 const el=concertPlayer;
 concertPlayer=null;el.onplay=el.ontimeupdate=el.onseeked=el.onended=el.onerror=null;
 el.pause();el.releaseFilm?.();el.removeAttribute('src');el.load();
 $('veil').classList.remove('cinema','encoreMode');
 then=performance.now();wakeMusic()
}
// Match the last close-up to the real burrow. Follow Pip where he actually
// is, keeping any outstanding job and the rest of the player's outfit.
function homeFromConcert(movie,first){
 if(movie.readyState>=2&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const frame=canvas(movie.videoWidth,movie.videoHeight);
   frame.getContext('2d').drawImage(movie,0,0);
   frame.className='lastCap';frame.setAttribute('aria-hidden','true');
   document.body.append(frame);
   frame.onanimationend=frame.onanimationcancel=()=>frame.remove()
 }
 closePanel();
 const pip=resident(2);
 if(cam.zoom<1.65){cam.zoom=1.65;sizing()}
 fillMode=false;locate(pip);
 const {x,y}=screenHog(pip);
 burst(x,y,18,'#ff3353');burst(x,y,10,'#ffe59e');
 if(first){
   toast('',7);
   const el=$('toastText');$('toast').classList.add('treasureNotice');
   el.innerHTML=ic('wear-2-walrus')+'<div><strong>There’s no place like home!</strong><small>Ruby red slippers and a walrus suit</small></div>'+act('Outfits','closet');
   icons(el);placeMessage();
   el.querySelector('button').onclick=()=>{
     dismissNotice();outfitMenu(pip);
     $('body').querySelector('[data-go=walrus]')?.scrollIntoView({block:'nearest'})
   }
 }
}
function showEncore(){
 if(!G.encore||!G.theaterEarned||screening||concertPlayer)return;
 hushEffects();stopScore(.1);
 $('veil').classList.add('cinema','encoreMode');
 panel('Galliard of Gdansk','<video id="concertMovie" controls playsinline preload="none" tabindex="0" aria-label="Galliard of Gdansk. Pip finds a mushroom and the burrow band takes the stage."></video>'+
   '<div id="showStatus" role="status" hidden></div><div id="homeCue" hidden>'+act(ic('home')+'Go home?','return',true)+'</div>'+
   '<div class="filmControls">'+act('Radio','radio')+act('Leave','leave')+'</div>',k=>{
    if((k==='return'||k==='leave')&&atHome()){homeCue();homeFromConcert(movie,first);return}
    if(k==='leave'){closePanel();return}
    if(k==='radio'){exitEncore();musicMenu();return}
    if(k==='again')start()
   });
 const movie=concertPlayer=$('concertMovie'),label=$('showStatus'),cue=$('homeCue');
 const first=!G.wardrobe.includes('ruby');
 const atHome=()=>!movie.error&&(movie.ended||movie.duration>3&&movie.currentTime>=movie.duration-3);
 function homeCue(){
   cue.hidden=!atHome();
   if(!cue.hidden&&!G.wardrobe.includes('ruby')){
     G.wardrobe.push('ruby');tryOn(resident(2),'ruby');save()
   }
 }
 function info(msg,retry){
   label.hidden=false;label.innerHTML=msg+(retry?buttons(act('Try again','again')):'')
 }
 function start(){
   const retry=!!movie.releaseFilm;
   movie.releaseFilm?.();
   label.hidden=cue.hidden=true;
   loadConcert(movie,movie.onerror,info,retry)
 }
 movie.onplay=()=>label.hidden=true;
 movie.ontimeupdate=movie.onseeked=homeCue;
 movie.onended=()=>{
   homeCue();
   // A native fullscreen player hides page buttons until it returns inline.
   if(document.fullscreenElement===movie)document.exitFullscreen?.().catch(()=>{});
   else if(movie.webkitDisplayingFullscreen)movie.webkitExitFullscreen?.();
   if(document.activeElement===movie)cue.querySelector('button').focus({preventScroll:true})
 };
 movie.onerror=()=>{cue.hidden=true;info('The film couldn’t load. Your invitation is safe on Burrow radio.',true)};
 movie.volume=G.volume;
 movie.muted=!G.music||G.volume===0;
 movie.focus({preventScroll:true});
 start()
}
