// Portable saves contain progress, never a live object graph, script, markup or URL.
// The browser's rolling autosave can still resume ongoing animations and jobs.
const PREVIOUS=SAVE+'-previous',saveLimit=2*1024*1024,worldSize=(XMAX*2+1)*(YMAX+1);
let staleBurrow=false;
const gameDay=g=>1+fl(g.t/300);
function requireSave(test){if(!test)throw Error('Invalid burrow')}
function numberIn(value,lo,hi,whole=true){
 requireSave((whole?Number.isSafeInteger(value):Number.isFinite(value))&&value>=lo&&value<=hi);
 return value
}
function saveArray(value,hi,lo=0){
 requireSave(Array.isArray(value)&&value.length>=lo&&value.length<=hi);return value
}
function saveChoice(value,choices){requireSave(choices.includes(value));return value}
function distinct(items,field){
 requireSave(new Set(field?items.map(q=>q[field]):items).size===items.length);return items
}
function saveDict(dict,keys,pick){
 requireSave(dict&&typeof dict==='object'&&!Array.isArray(dict));
 return Object.fromEntries(Object.keys(dict).map(k=>[saveChoice(k,keys),pick(dict[k])]))
}
function portableWorld(g,exporting=false){
 const flag=v=>saveChoice(v,[true,false]);
 const integer=v=>numberIn(v,0,1000000000);
 const tile=v=>numberIn(v,2*(2*XMAX+1),worldSize-1);
 const xPos=x=>numberIn(x,-XMAX,XMAX),yPos=y=>numberIn(y,2,YMAX);
 const terrainKeys=keys=>distinct(saveArray(keys,worldSize).map(tile));
 const travelKeys=keys=>distinct(saveArray(keys,2*XMAX+1).map(xPos));
 const goods=Object.keys(GOODS);
 const furnishing=(items,slots)=>saveArray(items,slots,slots).map(f=>f===null?null:{
   k:saveChoice(f.k,goods),v:numberIn(f.v??0,0,f.k==='tv'?3:2)
 });
 const rooms=saveArray(g.rooms,640,3).map(q=>{
   const kind=saveChoice(q.kind,[...Object.keys(styles),'theater']);
   const slots=saveChoice(q.slots,kind==='theater'?[10]:[3,4,5,6]);
   const a={kind,x:xPos(q.x),y:yPos(q.y),style:numberIn(q.style,0,4),paint:saveChoice(q.paint,Object.keys(stains)),slots,furn:furnishing(q.furn,slots)};
   requireSave(abs(a.x)+slots-1<=XMAX&&a.y>=4);return a
 });
 requireSave([0,1,2].every(i=>starterStyle(rooms[i])===i));
 distinct(rooms.map(q=>idx(q.x,q.y)));
 const edgesSeen=new Set();
 const paths=saveArray(g.paths,2*worldSize).map(segment=>{
   const [u,v,a,b]=saveArray(segment,4,4);
   for(const n of segment)requireSave(typeof n==='number');
   xPos(u/TILE);xPos(a/TILE);yPos(v/TILE);yPos(b/TILE);
   requireSave(abs(u-a)<=TILE&&abs(v-b)<=TILE);
   const left=idx(u/TILE,v/TILE),right=idx(a/TILE,b/TILE);
   const edge=min(left,right)*worldSize+max(left,right);
   requireSave(!edgesSeen.has(edge));edgesSeen.add(edge);
   return [u,v,a,b]
 });
 const stock=saveArray(g.stock,3,3).map(integer);
 const crew=distinct(saveArray(g.crew,6,3).map(h=>{
   const id=numberIn(h.id,0,5);
   // A resident on the ladder returns to the landing. An unfinished room
   // goes back into the supplies, without changing the original game.
   const out=flag(h.out??h.y===0);
   if(exporting&&h.job?.build) (h.job.build.cost||roomCost).forEach((n,i)=>stock[i]=integer(stock[i]+n));
   return {id,x:xPos(h.x),y:out?0:yPos(h.y),out,dir:saveChoice(h.dir,[-1,1]),
     outfit:saveChoice(h.outfit,Object.keys(clothing)),hat:saveChoice(h.hat??'',['',...Object.keys(caps)]),
     separates:saveChoice(h.separates??'scarf',['scarf','fig']),spicy:flag(h.spicy??false),
     ...('brisk' in h?{brisk:flag(h.brisk)}:{}),
     ...('ruby' in h?{ruby:flag(h.ruby)}:{}),
     ateApple:flag(h.ateApple??false),secondBreakfast:flag(h.secondBreakfast??false),
     coffee:numberIn(h.coffee??0,0,60,false),sweat:numberIn(h.sweat??0,0,15,false),auto:flag(h.auto??false)}
 }),'id');
 requireSave([0,1,2].every(i=>crew[i].id===i));
 const pets=distinct(saveArray(g.pets,3).map(p=>({k:saveChoice(p.k,Object.keys(friends)),
   hue:numberIn(p.hue??0,0,2),x:xPos(p.x),y:yPos(p.y),dir:saveChoice(p.dir,[-1,1])})),'k');
 const caverns=distinct(saveArray(g.caverns,4).map(q=>{
   let a={i:numberIn(q.i,0,3),x:numberIn(q.x,-XMAX+6,XMAX-6),y:yPos(q.y),open:flag(q.open)};
   if(a.open)a.furn=furnishing(q.furn,5);
   return a
 }),'i');
 const sites=distinct(saveArray(g.sites,2,2).map(q=>{
   const id=saveChoice(q.id,Object.keys(legends));
   return {id,x:numberIn(q.x,-110,110),y:saveChoice(q.y,[legends[id].y]),seen:flag(q.seen),done:flag(q.done)}
 }),'id');
 const data={rooms,paths,stock,crew,pets,caverns,sites,
   seed:numberIn(g.seed,0,99999),t:numberIn(g.t,0,1e11,false),depth:numberIn(g.depth??0,0,YMAX),
   focusId:numberIn(g.focusId??-1,-1,5),taken:terrainKeys(g.taken),filled:terrainKeys(g.filled),
   trail:travelKeys(g.trail),sights:travelKeys(g.sights),harvested:travelKeys(g.harvested),
   safeSpot:g.safeSpot?{x:xPos(g.safeSpot.x),y:yPos(g.safeSpot.y)}:null,
   wardrobe:distinct(saveArray(g.wardrobe,32).map(k=>saveChoice(k,[...Object.keys(clothing),'ruby']))),
   recipes:distinct(saveArray(g.recipes,64).map(k=>saveChoice(k,Object.keys(blueprints)))),
   collect:saveDict(g.collect,findKeys,flag),attic:saveDict(g.attic,goods,integer),
   yard:saveDict(g.yard,Object.keys(yardGoods),a=>({owned:flag(a.owned),placed:flag(a.placed??false),v:numberIn(a.v??0,0,2)})),
   song:saveChoice(g.song,Object.keys(records).map(Number)),volume:numberIn(g.volume,0,1,false),radioModeSaved:true,widerValley:true
 };
 for(const k of ['dug','made','added','found'])data[k]=integer(g[k]);
 for(const k of ['tips','audio','music','repeatOne','songUnlocked','safeOpen','primaryCompleted','theaterEarned','devTheater','theaterNew'])data[k]=flag(g[k]??false);
 // Older exports omit these optional fields. Keep that shape on validation.
 if('moments' in g)data.moments=distinct(saveArray(g.moments,Object.keys(partyMoments).length).map(id=>saveChoice(id,Object.keys(partyMoments))));
 if('encore' in g)data.encore=flag(g.encore);
 if('flagRaised' in g)data.flagRaised=flag(g.flagRaised);
 if('carRead' in g)data.carRead=flag(g.carRead);
 if('sanctuaryUnlocked' in g)data.sanctuaryUnlocked=flag(g.sanctuaryUnlocked);
 if('hearthUnlocked' in g)data.hearthUnlocked=flag(g.hearthUnlocked);
 if('carParked' in g)data.carParked=flag(g.carParked);
 const shownCars=[...rooms,...caverns.filter(q=>q.open)].reduce((n,r)=>n+r.furn.filter(f=>f?.k==='findCar').length,0);
 const cars=shownCars+Number(!!data.carParked)+(data.attic.findCar||0);
 requireSave(cars<=1&&(!cars||data.collect.findCar===true));
 // Check actor positions and filled tiles against the canonical map, before swapping worlds.
 const ground=new Set();
 for(const [a,b,u,v] of paths){ground.add(idx(a/TILE,b/TILE));ground.add(idx(u/TILE,v/TILE))}
 for(const a of [...rooms,...caverns.filter(q=>q.open)]){
   let w=(a.slots||5)-1;
   for(let i=-w;i<=w;i++)ground.add(idx(a.x+i,a.y))
 }
 requireSave(data.filled.every(k=>!ground.has(k)));
 requireSave([...crew,...pets].every(h=>h.out||ground.has(idx(h.x,h.y))));
 // A valid burrow has a walkable path to each built room. Natural caves
 // can be revealed from above before their floor connects to the den.
 const todo=new Set(rooms.map(q=>idx(q.x,q.y))),queue=[idx(0,5)];
 ground.delete(queue[0]);
 for(let i=0;i<queue.length&&todo.size;i++){
   const k=queue[i],[x,y]=decode(k);todo.delete(k);
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
     if(abs(x+a)>XMAX)continue;
     const n=idx(x+a,y+b);if(ground.delete(n))queue.push(n)
   }
 }
 requireSave(!todo.size);
 return data
}
function datedSave(){
 const world=portableWorld(G,true);world.focusId=focusId;
 return {format:'clover-burrow',version:1,savedAt:new Date().toISOString(),explored:percent(),world}
}
function serializeSave(pack){
 const raw=JSON.stringify(pack);
 // The portable format has only ASCII keys, numbers, flags and known identifiers.
 requireSave(raw.length<=saveLimit);return raw
}
function parseSave(raw){
 requireSave(typeof raw==='string'&&raw.length>0&&raw.length<=saveLimit);
 const input=JSON.parse(raw);
 requireSave(input?.format==='clover-burrow'&&input.version===1);
 const savedAt=input.savedAt;
 requireSave(typeof savedAt==='string'&&savedAt.length===24&&new Date(savedAt).toISOString()===savedAt);
 const pack={format:'clover-burrow',version:1,savedAt,explored:numberIn(input.explored,1,100),world:portableWorld(input.world)};
 // Reject extra, missing or coerced fields. Recurse only over the bounded
 // projection so deeply nested unknown data can never drive recursion.
 function sameShape(clean,original){
   if(clean===original)return;
   requireSave(clean!==null&&typeof clean==='object'&&original!==null&&typeof original==='object'&&
     Array.isArray(clean)===Array.isArray(original)&&Object.keys(clean).length===Object.keys(original).length);
   for(const key of Object.keys(clean))sameShape(clean[key],original[key])
 }
 sameShape(pack,input);return pack
}
function unpackSave(pack){
 const g=pack.world;
 g.crew=g.crew.map(h=>({...newHog(h.id,h.x,h.y,h.dir),...h}));
 g.pets=g.pets.map(p=>({...p,steps:[],pct:0,wait:2}));
 return g
}
function saveFileName(pack){
 const d=new Date(pack.savedAt),pad=n=>String(n).padStart(2,'0');
 return 'Clover-Burrow-'+[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')+'-'+[d.getHours(),d.getMinutes(),d.getSeconds()].map(pad).join('')+'-Day-'+gameDay(pack.world)+'.json'
}
function exportSave(){
 try{
   const pack=datedSave(),raw=serializeSave(pack);
   const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
   const link=document.createElement('a');link.href=url;link.download=saveFileName(pack);
   document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),60000);
   toast('Keep the .json file in Downloads or save it to Files.',5)
 }catch{toast('This burrow couldn’t be exported. Your game is unchanged.',6)}
}
async function readSave(file,stillHere){
 try{
   requireSave(file&&file.size>0&&file.size<=saveLimit);
   const pack=parseSave(await file.text());
   if(stillHere())previewSave(pack)
 }catch{
   if(stillHere())toast('Choose a valid Clover Burrow .json save up to 2 MB. Your burrow is unchanged.',6)
 }
}
function pickSave(){
 const picker=document.createElement('input');picker.type='file';picker.accept='.json,application/json';picker.hidden=true;
 const current=$('body').onclick;
 picker.onchange=()=>{
   const file=picker.files[0];picker.remove();
   if(file)readSave(file,()=>lock&&current===$('body').onclick)
 };
 picker.oncancel=()=>picker.remove();
 $('body').append(picker);picker.click()
}
function saveStamp(iso){
 return new Date(iso).toLocaleString('en-US',{year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
}
function saveCard(pack,title){
 const g=pack.world;
 return '<div class="saveHeading">'+ic('room-den')+'<div><b>'+title+' · Day '+gameDay(g)+'</b><small>'+saveStamp(pack.savedAt)+'</small></div></div>'+
    '<small>'+g.rooms.length+' rooms · '+g.crew.length+' residents · '+pack.explored+'% explored</small>'
}
// Backgrounded browsers may defer storage events until after visibilitychange.
// Check the slot again before writing, including on pagehide.
function changedElsewhere(raw){
 if(staleBurrow)return true;
 if(!raw)return false;
 if(!G.saveId&&!raw.includes('"saveId":'))return false;
 if(JSON.parse(raw)?.saveId===G.saveId)return false;
 staleBurrow=true;paused=true;pauseUI();
 toast('A different burrow opened in another tab. Reload to play it. You can export this copy first.',10);
 return true
}
function previousSave(){
 try{const data=localStorage.getItem(PREVIOUS);return data?parseSave(data):null}catch{return null}
}
function settingsMenu(){
 save();
 const backup=previousSave(),here={world:G,savedAt:new Date().toISOString(),explored:percent()};
 const status=staleBurrow?'Your game changed in another tab. Export this one if needed, then reload.':saveOK?'Autosaves in this browser every 5 seconds. Export a copy to keep.':'Couldn’t autosave. Export a copy now and check site storage.';
 panel('Settings','<div class="saveCard">'+saveCard(here,'Your burrow')+
   '<small class="'+(saveOK&&!staleBurrow?'':'bad')+'">'+status+'</small>'+
   '<div class="actions saveChoices">'+act('Export save','export',true)+act('Import save','import',false,staleBurrow)+'</div>'+
   (backup?'<div class="backupRow"><small><b>Previous · Day '+gameDay(backup.world)+'</b><br>'+saveStamp(backup.savedAt)+'</small>'+act('Restore','restore',false,staleBurrow)+'</div>':'')+'</div>'+
   '<div class="actions settingActions">'+act('Effects '+(fx?'on':'off'),'sound')+act('Music player','music')+'</div>'+
   '<div class="actions settingActions restart">'+act('How to Play','help',true)+act('New Game','new',false,staleBurrow)+'</div>',k=>{
     if(k==='sound'){fx=G.audio=!fx;audioOn();sfx('reward');settingsMenu();return}
     if(k==='music'){musicMenu();return}
     if(k==='help'){help();return}
     if(k==='export'){exportSave();return}
     if(k==='import'){pickSave();return}
     if(k==='restore'&&backup){previewSave(backup,true);return}
     if(k==='new')askRestart()
   })
}
function previewSave(pack,restore=false){
 panel(restore?'Restore previous burrow?':'Import this save?',
   '<div class="saveCard">'+saveCard(pack,restore?'Previous':'Saved game')+'</div>'+
   '<p>Your current Day '+gameDay(G)+' burrow will become the one recovery copy on this browser. This replaces any earlier copy.</p>'+
   '<small>'+(restore?'':'Only use files you trust. ')+'Activities end on transfer. Unfinished rooms are refunded.</small>'+
   buttons(act('Cancel','back',true),act(restore?'Restore':'Import save','load')),
   k=>k==='load'?replaceBurrow(pack):settingsMenu())
}
function askRestart(final=false){
 if(!final){
   panel('Are you sure?','<p>Start a new game? Your Day '+gameDay(G)+' burrow will move to <b>Previous</b> in Settings, replacing any older recovery copy.</p><small>For a lasting copy, export a save before starting over.</small>'+
     buttons(act('Export save','export'))+buttons(act('Keep playing','back',true),act('Continue','next')),k=>{
       if(k==='export'){exportSave();return}
       if(k==='next'){askRestart(true);return}
       closePanel()
     });return
 }
 // A second tap at the old Continue position cannot confirm a reset.
 const ready=performance.now()+750;
 panel('Are you super duper sure?','<p>A fresh little den, three groundhogs, and a whole hillside of undug dirt.</p>'+
   '<div class="restart"><button disabled class="action finalReset" data-go="reset">Start New Game</button></div>'+
   buttons(act('Keep my burrow','back',true)),k=>{
     if(k==='reset'){if(performance.now()>=ready&&replaceBurrow())showWelcome();return}
     closePanel()
   });
 const btn=$('body').querySelector('.finalReset');
 setTimeout(()=>{if(btn?.isConnected)btn.disabled=false},760)
}
function replaceBurrow(pack=null){
 if(staleBurrow){toast('Your game changed in another tab. Reload before continuing.',6);return false}
 const current=G;
 let oldBackup,prior,backupWritten=false;
 try{
   const recovery=serializeSave(datedSave());
   oldBackup=localStorage.getItem(PREVIOUS);
   const next=pack?unpackSave(parseSave(serializeSave(pack))):{
     ...starting(),welcomePending:true,audio:G.audio,music:G.music,volume:G.volume,repeatOne:G.repeatOne,radioModeSaved:true
   };
   // Protect the old active slot until the recovery copy and new state fit.
   // A new ID prevents an old tab's next autosave from undoing the switch.
   next.saveId=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
   prior=localStorage.getItem(SAVE);
   if(changedElsewhere(prior))return false;
   localStorage.setItem(PREVIOUS,recovery);backupWritten=true;
   localStorage.setItem(SAVE,JSON.stringify(next));
   loadGame(false,next)
 }catch{
   if(backupWritten)try{
     if(G!==current){
       if(prior===null)localStorage.removeItem(SAVE);else localStorage.setItem(SAVE,prior);
       loadGame(false,current)
     }
     if(oldBackup===null)localStorage.removeItem(PREVIOUS);else localStorage.setItem(PREVIOUS,oldBackup)
   }catch{}
   toast(staleBurrow?'Your game changed in another tab. Reload first.':'Couldn’t save both burrows. Check free space and site storage. Your current game is unchanged.',7);
   return false
 }
 stopScore();bandUntil=recordPosition=0;lastRecord=-1;prepared=null;musicFailure=false;
 clearFillState();particles=[];popups=[];lastAim=null;hover=null;paused=false;speed=1;
 home();pauseUI();closePanel();tool();miniMap();save();wakeMusic();
 toast(pack?'Welcome back! Your previous burrow is in Settings.':'Day 1! Your previous burrow is in Settings.',5);
 return true
}
