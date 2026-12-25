function pauseUI(){
 icon($('pause').querySelector('canvas'),paused?'play':'pause');$('pause').setAttribute('aria-label',paused?'Resume':'Pause');$('paused').hidden=!paused;
 const pace=$('speed');pace.textContent=speed+'×';pace.disabled=!!kikiFlight();
 pace.dataset.hint=pace.disabled?'1× during Kiki’s flight':'Game speed'
}
function pauseGame(){paused=!paused;pauseUI();wakeMusic()}
// Fresh burrows stay at time zero until the visitor chooses to play.
// The pending flag survives a reload. Pre-existing and imported saves skip it.
const welcome=$('welcome');
function showWelcome(){
 keys.clear();menuPress=null;lock=true;menuPainted=false;
 welcome.showModal()
}
welcome.oncancel=e=>e.preventDefault();
$('start-digging').onclick=e=>{
 if(!welcome.open)return;
 if(e.detail)lastControlPress={x:e.clientX,y:e.clientY,when:e.timeStamp,touch:e.pointerType==='touch',dialog:true};
 delete G.welcomePending;
 welcome.close();lock=false;menuPainted=false;then=performance.now();
 game.focus({preventScroll:true});save();audioOn()
};
// Keep the paging control outside the scroll area so it never covers a
// choice. Count its height only when it is already taking up space.
const sheet=$('veil').querySelector('.sheet'),more=$('scrollMore');
function refreshMenuScroll(){
 if(!lock||welcome.open||$('veil').classList.contains('cinema')){more.hidden=true;return}
 const limit=sheet.scrollHeight-sheet.clientHeight;
 const need=limit>more.offsetHeight+2;
 if(more.hidden===need)more.hidden=!need;
 if(!need)return;
 const end=sheet.scrollHeight-sheet.clientHeight-sheet.scrollTop<=3;
 if(more.classList.contains('up')!==end){
   more.classList.toggle('up',end);
   more.firstElementChild.textContent=end?'Back to top':'Scroll for more'
 }
 const header=sheet.querySelector('.head').offsetHeight+'px';
 if(sheet.style.getPropertyValue('--heading-height')!==header)sheet.style.setProperty('--heading-height',header)
}
sheet.addEventListener('scroll',refreshMenuScroll,{passive:true});
if(typeof ResizeObserver!=='undefined'){
 const watcher=new ResizeObserver(refreshMenuScroll);
 for(const node of [sheet,$('body'),$('panelNote'),$('heading')])watcher.observe(node)
}
more.onclick=()=>{
 const room=sheet.clientHeight-sheet.querySelector('.head').offsetHeight-$('panelNote').offsetHeight;
 const top=more.classList.contains('up')?0:sheet.scrollTop+max(45,room-30);
 sheet.scrollTo({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
};
const clicks={
 restoreHud:()=>{const f=kikiFlight();if(f)f.controls=true;setFlightHud(false);placeMessage()},
 undoFill,closeToast:dismissNotice,closeNote:dismissNotice,closeHint:dismissHint,
 market:()=>visitShop(),music:musicMenu,close:closePanel,dig:toggleFill,room:buildMode,furnish:shop,explore:()=>family(true),family:()=>family(),settings:settingsMenu,home,plus:()=>zoom(1.25),minus:()=>zoom(.8),
 pause:pauseGame,paused:pauseGame,speed:()=>{if(kikiFlight())return;speed=speed===4?1:speed*2;paused=false;pauseUI()},
 log:journal,expand:bigMap,trackName:()=>mode==='dig'?member(selectedHog()):tool(),clearTrack:clearSelection,trackFollow:toggleFollow,trackAction:changePace,trackStop:()=>{const h=selectedHog();if(h?.auto)stopScout(h)},useHere:useAtFeet,nuts:supplies,logs:supplies,gems:supplies,comfort:supplies
};
for(let [id,fn] of Object.entries(clicks))$(id).onclick=()=>{audioOn();clearTimeout(tipTimer);tip();fn()};
$('veil').onclick=e=>{if(e.target===$('veil'))closePanel()};
let pointers=new Map(),drag=null,pinch=null,lastControlPress=null,skipControl=null;
// On touchscreens a rapid second press can land on the soil directly under a
// just-dismissed control. Reject only that tap, preserving pans and pinches.
function repeatsControlPress(e){
 const a=lastControlPress;lastControlPress=null;
 if(!a)return false;
 const elapsed=e.timeStamp-a.when,touch=e.pointerType!=='mouse'||a.touch;
 return elapsed>=0&&elapsed<(touch?475:260)&&Math.hypot(e.clientX-a.x,e.clientY-a.y)<(touch?32:10)
}
function cancelMapGesture(){
 stopStroke();tip();pointers.clear();drag=pinch=null;game.classList.remove('drag')
}
// Some touch browsers retarget a compatibility click after the canvas's
// pointerup opened a dialog. Only accept a press begun on this panel/target.
// Keyboard and accessibility activation have no pointer press.
const menuTarget=el=>el.closest('button')||el;
document.addEventListener('pointerdown',e=>{
 if(mountainRide||welcome.open)return;
 menuPress=lock&&$('veil').contains(e.target)?menuTarget(e.target):null;
 skipControl=null;
 if(!lock&&e.target!==game&&lastControlPress?.dialog&&repeatsControlPress(e)){
    skipControl=menuTarget(e.target);
    if(e.cancelable)e.preventDefault();
    e.stopImmediatePropagation()
 }
},true);
document.addEventListener('pointercancel',()=>{menuPress=skipControl=null},true);
document.addEventListener('click',e=>{
 if(mountainRide||welcome.open)return;
 const started=menuPress;menuPress=null;
 if(!e.detail&&!e.pointerType)return;
 if(skipControl===menuTarget(e.target)||lock&&(!started||started!==menuTarget(e.target))){
    skipControl=null;
    e.preventDefault();e.stopImmediatePropagation();return
 }
 if(lock||e.target.closest('button')){
   lastControlPress={x:e.clientX,y:e.clientY,when:e.timeStamp,touch:e.pointerType==='touch',dialog:lock}
 }
},true);
function pair(){
 let [a,b]=pointers.values();
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:max(2,Math.hypot(a.x-b.x,a.y-b.y))}
}
game.onpointerdown=e=>{
 if(lock)return;
 if(e.pointerType==='touch'&&e.cancelable)e.preventDefault();
 audioOn();clearTimeout(tipTimer);tip();hover=null;game.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===1){
   const at=coords(e.clientX,e.clientY);
   const choice=fillMode||e.pointerType==='touch'?intentAt(at):null;
   if(e.pointerType==='touch')showTouchIntent(choice,e.clientX,e.clientY);
   drag={touch:e.pointerType==='touch',x:e.clientX,y:e.clientY,u:cam.x,v:cam.y,at,air:inFlightSky(at.y),repeat:repeatsControlPress(e),bubble:bubbleHit(at),wing:wildWing(at.x,at.y),hog:hogAt(at)||null,pet:petHit(at.x,at.y)||null,when:e.timeStamp,move:false};
   if(e.button===0)armStroke(drag,choice)
 }
 if(pointers.size===2){stopStroke();tip();endTouchIntent(true);pinch=pair();drag.move=true;follow=-1}
};
game.onpointermove=e=>{
 let x=e.clientX,y=e.clientY;
 if(pointers.has(e.pointerId)){
   pointers.set(e.pointerId,{x,y});
   if(pointers.size>=2&&pinch){
     let next=pair();zoom(next.d/pinch.d,next.x,next.y);cam.x+=(pinch.x-next.x)/S;cam.y+=(pinch.y-next.y)/S;pinch=next;camera();return
   }
   if(!drag)return;
   if(fillStroke){extendStroke(coords(x,y));if(fillStroke.touch)showStrokeLabel(x,y);return}
   if(Math.hypot(x-drag.x,y-drag.y)>(e.pointerType==='touch'?10:5))drag.move=true;
   if(drag.move){stopStroke();endTouchIntent(true);game.classList.add('drag');follow=-1;cam.x=drag.u-(x-drag.x)/S;cam.y=drag.v-(y-drag.y)/S;camera()}
 }else if(e.pointerType==='mouse'){
   hover={x,y};clearTimeout(tipTimer);mapHint(x,y)
 }
};
function mapHint(x,y){
   let q=coords(x,y),n=nodeAt(q.x,q.y),h=hogAt(q);
   let r=whichRoom(q.x,q.y),i=r?pieceAt(r,q.x,q.y):-1;
   const outside=q.y<14;
   let pet=petHit(q.x,q.y);
   let msg=bubbleHit(q)?'Dismiss':mode!=='dig'?'':pet?friends[pet.k][0]:r?.kind==='theater'&&q.y<r.y*TILE-6?'Clover Theater':r?.kind==='cavern'&&cavernLabel(r,q.x,q.y)?roomName(r):r?(pencilHit(r,q.x,q.y)?'Room options':drumHit(q.x,q.y)?'Veverka':i!==-1?GOODS[r.furn[i].k][0]:fixtureHit(r,q.x,q.y)?fixtureName[r.kind]:h?'':'Walk here'):h?'':
     outside?surfaceHint(q.x,q.y):siteAt(q.x,q.y)?.label||cavernHint(q.x,q.y)||(n?ndName[n.t]:'');
   if(carSlotHit(q.x,q.y)||mode==='dig'&&carAtSign(q.x,q.y)){tip('Toy car',x,y);game.style.cursor='pointer';return}
   if(signalHit(q.x,q.y))msg=GOODS.tv[0];
   const choice=intentAt(q);
   if(choice)msg=choice.label;
   else if(inFlightSky(q.y)&&!canSteer(q.y))msg='';
   tip(msg,x,y);game.style.cursor=choice?routeCursor(choice.action):msg||h?'pointer':'crosshair'
}
game.onpointerleave=e=>{hover=null;game.style.cursor='';if(e.pointerType!=='touch')tip()};
function pointerEnd(e){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);
 const stroke=fillStroke;
 if(stroke&&e.type==='pointerup')extendStroke(coords(e.clientX,e.clientY));
 stopStroke();
 if(!pointers.size){
   if(stroke){
     if(e.type==='pointerup'&&!lock&&fillMode)requestFill(stroke.keys);
     if(drag)drag.move=true
   }
   if(drag&&!drag.move&&!drag.repeat&&e.type==='pointerup'&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=10){
     if(drag.bubble){
       dismissBubble(drag.bubble);
       lastControlPress={x:e.clientX,y:e.clientY,when:e.timeStamp,touch:e.pointerType!=='mouse'}
     }else if(!drag.air||inFlightSky(drag.at.y))mapClick(drag.at.x,drag.at.y,e.button===2||(e.pointerType!=='mouse'&&e.timeStamp-drag.when>=500),drag.hog,drag.pet,drag.wing)
   }
   drag=null;pinch=null;game.classList.remove('drag');
   if(touchNote)endTouchIntent(e.type!=='pointerup'||lock);else tip();
   if(kikiFlight()&&!lock&&e.pointerType==='mouse'&&e.type==='pointerup')hover={x:e.clientX,y:e.clientY}
 }else{
   let a=pointers.values().next().value;drag={x:a.x,y:a.y,u:cam.x,v:cam.y,move:true};pinch=pointers.size>=2?pair():null
 }
}
game.onpointerup=game.onpointercancel=game.onlostpointercapture=pointerEnd;
game.onwheel=e=>{e.preventDefault();if(fillStroke)return;follow=-1;zoom(Math.exp(-clamp(e.deltaY,-180,180)*.00165),e.clientX,e.clientY);tip()};game.oncontextmenu=e=>e.preventDefault();
function moveMap(a,e){
 let rect=a.getBoundingClientRect();follow=-1;
 const box=a===$('mini')?(lockedMap||localMap):{sx:-120.5,sy:-.5,sw:241,sh:129};
 cam.x=(box.sx+(e.clientX-rect.left)/rect.width*box.sw)*TILE;
 cam.y=(box.sy+(e.clientY-rect.top)/rect.height*box.sh)*TILE;camera()
}
$('mini').onlostpointercapture=()=>lockedMap=null;
$('mini').onpointerdown=e=>{lockedMap=localMap;$('mini').setPointerCapture(e.pointerId);moveMap($('mini'),e)};
$('mini').onpointermove=e=>{if($('mini').hasPointerCapture(e.pointerId))moveMap($('mini'),e)};
document.addEventListener('keydown',e=>{
 if(mountainRide||welcome.open)return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 let k=e.key.length===1?e.key.toLowerCase():e.key;
 if(lock){
   if(k==='Escape'){closePanel();return}
   if(screening&&k===' '){e.preventDefault();if(!e.repeat)filmCommand('hold');return}
   if(k==='Tab'){
     const buttons=[...$('veil').querySelectorAll('button:enabled,select:enabled,input:enabled,[tabindex="0"]')].filter(n=>n.offsetWidth&&n.tabIndex>=0);
     if(!buttons.length)return;
     const index=buttons.indexOf(document.activeElement),last=buttons.length-1;
     if(index<0||index===(e.shiftKey?0:last)){
       e.preventDefault();buttons[e.shiftKey?last:0].focus()
     }
   }
   return
 }
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','a','d','s','w'].includes(k)){e.preventDefault();keys.add(k);return}
 let fn={'1':'dig','2':'room','3':'furnish','4':'explore','5':'family','6':'market','n':'music',' ':'pause','j':'log','m':'expand','h':'instructions','Home':'home','Escape':'clearTrack','+':'plus','=':'plus','-':'minus'}[k];
 if(fn){e.preventDefault();if(e.repeat)return;
   if(fn==='instructions')help();
   else if(k==='Escape'&&fillMode){cancelMapGesture();toggleFill()}
   else $(fn).click()
 }
});
document.addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));
window.addEventListener('blur',()=>{keys.clear();menuPress=null;cancelMapGesture()});
window.addEventListener('storage',e=>{
 if(e.key!==SAVE||!e.newValue||staleBurrow)return;
 try{changedElsewhere(localStorage.getItem(SAVE))}catch{}
});
// A touch pointerdown can happen before the browser grants activation.
// Retry on release as well, including taps on the map or the welcome card.
function recoverAudio(){
 if(!document.hidden&&(!ac||ac.state!=='running'))audioOn()
}
for(const event of ['pointerup','touchend','keydown']){
 document.addEventListener(event,recoverAudio,{capture:true,passive:true})
}
window.addEventListener('pageshow',()=>{if(ac)recoverAudio()});
window.addEventListener('online',()=>{
 if(G.music&&musicFailure){musicFailure=false;wakeMusic()}
});
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){save();concertPlayer?.pause()}
 else if(ac)recoverAudio();
 if(screening)screening.stamp=performance.now();
 wakeMusic();then=performance.now()
});
window.addEventListener('resize',()=>{
 if(lock)refreshMenuScroll();
 let start=!screenW||!kikiFlight()&&abs(view.y-originTop)<3,ox=cam.x;
 sizing(start);if(screenW&&Number.isFinite(ox)){cam.x=ox;camera()}
 if(fillMode)earthHint();else placeMessage()
});
loadGame();setInterval(wakeMusic,85);icons(document);
document.fonts?.ready.then(()=>{for(const key of slices.keys())if(key.startsWith('m'))slices.delete(key);terrainStamp++;menuPainted=false});
home();tool();pauseUI();resumeFlight();
if(G.greeting&&G.greeting.id===focusId)locate(resident(focusId));
if(screenW)miniMap();
if(G.welcomePending)showWelcome();
if(window.frameElement?.burrowAudio)audioOn();
save();
requestAnimationFrame(frame);
