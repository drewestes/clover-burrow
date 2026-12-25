'use strict';
const byId=id=>document.getElementById(id);
const desk=byId('desk'),stage=desk.querySelector('.stage'),art=byId('art');
const play=byId('play'),closeArt=byId('close-art'),zoom=byId('zoom'),expand=byId('expand');
const desktop=matchMedia('(hover:hover) and (pointer:fine) and (min-width:761px) and (min-height:541px)');
const viaBench=/^https?:$/.test(location.protocol)&&document.referrer.split(/[?#]/)[0]===new URL('../workbench.html',location.href).href;
let player=null,drag=null,moved=false;
closeArt.hidden=!viaBench;
byId('exit').setAttribute('aria-label',viaBench?'Exit to Workbench':'Exit to cover');
function label(btn,on,text){
 btn.setAttribute('aria-pressed',String(on));
 btn.title=text;btn.setAttribute('aria-label',text)
}
function fit(){
 desk.classList.remove('zoomed');stage.style.removeProperty('--zoom-width');stage.tabIndex=-1;
 label(zoom,false,'Zoom in')
}
function magnify(x=.5,y=.5){
 if(player)return;
 if(desk.classList.contains('zoomed'))return fit();
 stage.style.setProperty('--zoom-width',Math.max(art.clientWidth*2,Math.min(art.naturalWidth,1200))+'px');
 desk.classList.add('zoomed');stage.tabIndex=0;
 stage.scrollLeft=x*art.clientWidth-stage.clientWidth/2;stage.scrollTop=y*art.clientHeight-stage.clientHeight/2;
 label(zoom,true,'Fit to screen')
}
zoom.onclick=()=>magnify();
art.onpointerdown=e=>{
 moved=false;
 if(e.pointerType!=='mouse'||e.button!==0||!desk.classList.contains('zoomed'))return;
 art.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,left:stage.scrollLeft,top:stage.scrollTop}
};
art.onpointermove=e=>{
 if(!drag)return;
 if(Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>4)moved=true;
 stage.scrollLeft=drag.left+drag.x-e.clientX;stage.scrollTop=drag.top+drag.y-e.clientY
};
art.onlostpointercapture=()=>{drag=null};
art.onclick=e=>{
 if(moved)return;
 const box=art.getBoundingClientRect();
 magnify((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height)
};
function focusGame(){
 const doc=player?.contentDocument;
 (doc?.querySelector('#welcome[open] button')||doc?.activeElement||player)?.focus({preventScroll:true});
 player?.contentWindow.focus()
}
expand.onclick=()=>{
 const big=desk.classList.toggle('expanded');
 label(expand,big,big?'Restore game size':'Enlarge game');focusGame()
};
function cover(){
 const audio=player?.burrowAudio;
 if(audio&&audio.state!=='closed'){
   audio.onstatechange=null;
   audio.close().catch(()=>{})
 }
 player?.remove();player=null;
 desk.classList.remove('launching','playing','expanded','touch-play');
 play.disabled=zoom.disabled=false;play.querySelector('span').textContent='Play now';
 label(expand,false,'Enlarge game');stage.setAttribute('aria-label','Cover artwork');
 byId('loading').textContent='';fit();play.focus({preventScroll:true})
}
function exit(){
 if(viaBench){
   if(history.length>1)history.back();
   else location.replace('../workbench.html')
 }else cover()
}
closeArt.onclick=byId('exit').onclick=exit;
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||player)return;
 if(desk.classList.contains('zoomed'))fit();else if(viaBench)exit()
});
function layout(){
 if(player)desk.classList.toggle('touch-play',!desktop.matches)
}
desktop.addEventListener('change',layout);
play.onclick=()=>{
 if(player)return;
 fit();
 const frame=player=document.createElement('iframe');
 frame.title='Clover Burrow';frame.inert=true;
 // Play now is the returning player's only guaranteed gesture. Open the
 // audio output here, before the same-origin game document starts loading.
 frame.allow='autoplay';
 try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(Audio){
     const output=frame.burrowAudio=new Audio();
     if(output.state!=='running')output.resume().catch(()=>{})
   }
 }catch{} // The game can still open its own output on an in-game tap.
 desk.classList.add('launching');layout();
 play.disabled=zoom.disabled=true;
 play.querySelector('span').textContent='Loading…';
 byId('loading').textContent='Opening the burrow';
 function failed(){
   if(frame!==player)return;
   cover();play.querySelector('span').textContent='Try again';
   byId('loading').textContent='The game could not load. Please try again.'
 }
 frame.onerror=failed;
 frame.onload=async()=>{
   if(player!==frame)return;
   const doc=frame.contentDocument;
   if(!doc?.getElementById('game'))return failed();
   await doc.fonts.ready;
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(player!==frame)return;
     desk.classList.remove('launching');desk.classList.add('playing');
     stage.setAttribute('aria-label','Game');byId('loading').textContent='';
     frame.inert=false;focusGame()
   }))
 };
 frame.src='play.html';
 stage.append(frame)
};
