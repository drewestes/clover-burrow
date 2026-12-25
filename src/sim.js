const SAVE='cloverburrow-1', names=['Thomas','Homer','Pip','Kiki','Maple','Jimothy'];
const awards=[
 ['The missing sock','At last. Now to find the other one.'],
 ['A tiny crown','Pip has declared the pantry a kingdom.'],
 ['Golden whisk','The perfect size for an acorn omelet.'],
 ['Pocket planet','Still spinning. Probably best to leave it alone.'],
 ['Dinosaur tooth','A very large groundhog used to live here.'],
 ['Hollow trumpet','An excellent way to wake up the worms.'],
 ['Moon cheese','A small step for a hungry groundhog.'],
 ['Rubber duck','Squeaks in three different languages.'],
 ['Lucky penny','Heads, we dig. Tails, we also dig.'],
 ['Silver thimble','A fine hat for a very formal beetle.'],
 ['Tiny teacup','One sip per sitting.'],
 ['Crystal clover','Four leaves, plus a spare.']
];
let G,nodes,floor,packedTiles,seen,seenCount,cam={x:0,y:0,zoom:1},particles=[],popups=[],speed=1,paused=false,follow=-1,focusId=-1,mode='dig',plan=null,hover=null,fx=true,lock=false,saveOK=true,terrainStamp=0,clock=0;
let fog=canvas(XMAX*2+1,YMAX+1), fogPaint=fog.getContext('2d');
const ndName={safe:'Mysterious Safe',geode:'Amethyst geode',grove:'Glowcap grove',fossil:'Ancient fossil',nuts:'Acorn cache',logs:'Timber',gem:'Turquoise',purple:'Amethyst',coral:'Fire opal',chest:'Treasure box',caps:'Mushrooms',snacks:'Carrots'};
const idx=(x,y)=>x+XMAX+y*(2*XMAX+1), decode=n=>[n%(2*XMAX+1)-XMAX,fl(n/(XMAX*2+1))];
const newHog=(id,x,y,dir)=>({id,x,y,dir,job:null,auto:false,anim:0});
const fItem=k=>k?{k,v:0}:null;
function starting(){
  let rooms=[chamber(0,5,0),chamber(-11,8,1),chamber(11,7,2)];
  rooms[0].furn=['bookcase','chair',null,null,'pot'].map(fItem);
  rooms[1].furn=['basket',null,null].map(fItem);
  rooms[2].furn=['bed',null,'mush'].map(fItem);
  let portrait=typeof innerWidth!=='undefined'&&innerWidth<720&&innerHeight>innerWidth;
  let a={rooms,stock:[80,45,8],paths:[],taken:[],crew:[newHog(0,0,5,1),newHog(1,-10,8,1),newHog(2,portrait?2:11,portrait?5:7,-1)],t:0,dug:0,found:0,made:0,added:0,tips:true,seed:fl(Math.random()*100000)};
  const path0=points=>{for(let i=2;i<points.length;i+=2)a.paths.push(points.slice(i-2,i+2).map(k=>k*TILE))};
  path0([-4,5,-5,5,-6,5,-7,6,-8,7,-9,8]);
  path0([4,5,5,5,6,5,7,5,8,6,9,7]);
  path0([0,5,0,6,0,7,-1,8,-2,9,-2,10]);
  return a
}
function genWorld(){
 nodes=new Map();floor=new Set();packedTiles=new Set(G.filled);seen=new Uint8Array((YMAX+1)*(2*XMAX+1));seenCount=0;
 fogPaint.fillStyle='#160f20';fogPaint.fillRect(0,0,2*XMAX+1,YMAX+1);
 let specials=[[-14,4,'snacks'],[-10,2,'gem'],[-7,2,'nuts'],[7,2,'logs'],[12,2,'caps'],[15,4,'gem'],[-6,10,'logs'],[2,10,'chest'],[6,9,'gem'],[12,11,'nuts'],[-12,12,'caps'],[-9,13,'gem'],[-4,14,'nuts'],[3,15,'snacks'],[8,14,'logs']];
 function insert(x,y,t){nodes.set(idx(x,y),{x,y,t})}
 specials.forEach(q=>insert(...q));
 for(let i=-30;i<30;i++)for(let j=0;j<32;j++){
    let r=rng(seed(i,j,G.seed));if(r()<.14)continue;
    let x=i*4+r.n(1,3),y=j*4+r.n(1,3);
    if((abs(x)<17&&y<16)||y<2)continue;
    let gem=y>80?'coral':y>33?'purple':'gem';
    insert(x,y,r.pick(['nuts','logs',gem,'snacks','logs','nuts',gem,'caps','nuts',gem,'logs','chest','logs','nuts']))
 }
 addLandmarks();
 restoreCollection();
 for(let n of G.taken)nodes.delete(n);
 prepareSites();
 for(let a of G.paths)for(let i=0;i<4;i+=2){let x=a[i]/TILE,y=a[i+1]/TILE;addFloor(x,y)}
 for(const k of G.filled)reveal(...decode(k),7);
 for(let r of G.rooms)registerRoom(r);
 for(const a of G.sites){if(!a.seen)for(let v=-7;v<=7;v++)for(let u=-10;u<=10;u++)if(floor.has(idx(a.x+u,a.y+v)))a.seen=true;if(a.seen)reveal(a.x,a.y,10)}
 for(let i=-12;i<13;i++)reveal(i,5,8);
 reveal(0,6,10);for(let i of G.trail||[])reveal(i,0,4);
 plantSafe();setupCaverns();
 terrainStamp++
}
function reveal(x,y,r=6){
 let rr=r*r;
 for(let j=max(0,y-r);j<=min(YMAX,y+r);j++)for(let i=max(-XMAX,x-r);i<=min(XMAX,x+r);i++){
  let dist=(j-y)**2+(i-x)**2;if(dist>rr)continue;let n=idx(i,j),light=round(clamp((r-Math.sqrt(dist))/2.8,.02,1)*255);
  if(seen[n]>=light)continue;
  if(!seen[n]&&nodes.has(n))changedNodes.add(nodes.get(n));
  if(seen[n]<128&&light>=128)seenCount++;
  seen[n]=light;fogPaint.clearRect(i+XMAX,j,1,1);if(light<255){fogPaint.fillStyle='rgba(22,15,32,'+(1-light/255)+')';fogPaint.fillRect(i+XMAX,j,1,1)}
 }
}
function addFloor(x,y){
 const n=idx(x,y);if(floor.has(n))return false;
 const reopened=packedTiles.delete(n);
 if(reopened)G.filled.splice(G.filled.indexOf(n),1);
 floor.add(n);reveal(x,y,7);
 return !reopened
}
function registerRoom(r){if(r.kind==='theater')reveal(r.x,r.y-5,16);for(let i=-(r.slots-1);i<=r.slots-1;i++)addFloor(r.x+i,r.y)}
function loadGame(reset=false,incoming=null){
 let a=incoming;
 if(!reset&&!incoming)try{a=JSON.parse(localStorage.getItem(SAVE));if(!a||!a.rooms||!a.crew) a=null}catch{}
 G=a||starting();if(!a)G.welcomePending=true;
 follow=-1;setFlightHud(false);bubbleTargets.length=0;G.audio??=true;
 G.filled??=[];G.trail??=[];resetSkyline();G.pets??=[];G.yard??={};G.harvested??=[];G.wardrobe??=[];G.recipes??=[];G.attic??={};
 if(!G.radioModeSaved){G.repeatOne=true;G.radioModeSaved=true}
 // Music and effects have independent preferences. Keep a saved mute or zero level.
 G.song??=0;G.music??=true;G.volume??=.46;
 focusId=G.crew.some(h=>h.id===G.focusId)?G.focusId:-1;
 resetValley();
 G.crew.forEach(h=>{if(h.job?.brisk){h.brisk=true;delete h.job.brisk}h.outfit??='scarf';unpackOutfit(h);if(h.sit)h.duration??=h.sit;h.out??=h.y===0});
 if(G.encore)partyCostume(); // Early party saves predate the wardrobe rewards.
 G.crew.forEach(h=>{if(h.job?.build){h.job.build.kind??='den';h.job.build.paint??='oak'}});
 G.rooms.forEach(r=>{
   r.kind??='den';r.paint??='oak';
   const starter=starterStyle(r);
   if(starter!==undefined&&r.kind==='den')r.style=starter;
   if(r.kind==='theater')G.theaterEarned=true
 });
 // Before the TV switch, the theater could only be earned by finishing the journal.
 G.primaryCompleted??=!!G.theaterEarned&&!G.devTheater;
 G.theaterEarned=!!(G.theaterEarned||G.primaryCompleted||G.devTheater);
 if(!radioKeys().includes(G.song))G.song=0;
 aerialFlash=0;
 if(G.dug&&!G.depth)G.depth=Math.max(...G.crew.map(h=>h.y));
 fx=G.audio;
 genWorld();G.crew.forEach(restoreFeeder)
}
function save(){
 G.focusId=focusId;
 try{
   if(changedElsewhere(localStorage.getItem(SAVE)))return;
   localStorage.setItem(SAVE,JSON.stringify(G));saveOK=true
 }
 catch{
   if(saveOK)toast('Couldn’t save your burrow. Check free space and site storage in this browser.',9);
   saveOK=false
 }
}
const percent=()=>Math.max(1,round(seenCount*100/seen.length));
function comfort(){return furnishedSpaces().reduce((n,r)=>n+r.furn.reduce((s,f)=>s+(f?GOODS[f.k][4]:0),0),0)}
const payFor=k=>GOODS[k].slice(1,4),afford=cost=>cost.every((v,i)=>v<=G.stock[i]),adjust=(cost,a=-1)=>cost.forEach((v,i)=>G.stock[i]+=v*a);
const roomCost=[10,10,0],adoptCost=[35,5,2];
function inside(room,x,y){let [u,v,s,t]=bounds(room);return x>=u&&x<=s&&y>=v&&y<=t}
function whichRoom(x,y){return G.rooms.find(r=>inside(r,x,y))||cavernAt(x,y)}
function targetAt(x,y){
 let r=whichRoom(x,y);
 if(r)return [clamp(round(x/TILE),r.x-r.slots+1,r.x+r.slots-1),r.y];
 return [clamp(round(x/TILE),-XMAX,XMAX),clamp(round((y+7)/TILE),2,YMAX)]
}
function nodeAt(x,y){
 let d=15*15,n=null,u=round(x/TILE),v=round(y/TILE);
 for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++){
   if(abs(i)>XMAX||j<0||j>YMAX)continue;
   let k=idx(i,j),a=nodes.get(k);if(!a||seen[k]<=32)continue;
   const z=(i*TILE-x)**2+(j*TILE-y)**2;
   if(z<d){n=a;d=z}
 }
 return n
}
// On phones, keep routine exploration feedback in the existing supply bar.
function compactScout(h){
 return !!h?.auto&&(screenW<720||screenH<=510||typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches)
}
function pulseSupplies(q){
 for(let i=0;i<3;i++)if(q[i]>0){
   const el=$('c'+i).parentElement;
   el?.animate?.([{filter:'brightness(1.5)'},{filter:'brightness(1)'}],{duration:610,easing:'ease-out'})
 }
}
function mapSound(type,x,y){
 sfx(type,!view.w||onScreen(x,y,0)?1:.18)
}
function acquire(x,y,quiet=false,h=null){
 let key=idx(x,y),n=nodes.get(key);if(!n)return;
 const small=compactScout(h);
 if(n.t==='safe'){
   changedNodes.add(n);nodes.delete(key);G.safeSpot=null;collectItem('safe');
   burst(x*TILE,y*TILE-12,26,light);mapSound('found',x*TILE,y*TILE-12);
   if(small)toast('Mysterious Safe · Furnish → Finds',3);
   else toast('Mysterious Safe found! Place it in a room from Furnish → Finds.',6);
   return
 }
 let r=rng(seed(x,y,224)),t=n.t,q={grove:[20,0,3],geode:[0,0,12],fossil:[40,4,3],nuts:[r.n(12,20),0,0],logs:[0,r.n(8,14),0],snacks:[8,0,0],caps:[5,0,1],gem:[0,0,r.n(3,6)],purple:[0,0,7],coral:[0,0,9],chest:[25,10,4]}[t];
 changedNodes.add(n);nodes.delete(key);G.taken.push(key);adjust(q,1);
 if(quiet&&t!=='chest'){collectItem('sample'+t);return}
 burst(x*TILE,y*TILE,18,t==='gem'?'#66ffe6':'#ffce62');
 if(t==='chest'){
   const i=G.found++,find=awards[i];
   if(find)collectItem('find'+i);
   const bonus=G.found===3&&!G.collect.findCar;
   if(bonus)collectItem('findCar');
   if(small&&!bonus){
     pulseSupplies(q);
     if(find&&!lock&&$('toast').hidden)toast(names[h.id]+' found '+find[0]+'!',2.4);
     mapSound('found',x*TILE,y*TILE-8);return
   }
   const source=h?names[h.id]+' opened a treasure box':'Inside a treasure box';
   const name=bonus?find[0]+' + Toy car':find?find[0]:'Supplies';
   toast(source+'! '+name+'. '+(find?find[1]:'25 acorns, 10 wood and 4 gems.'),5);
   if(!lock){
     $('toastText').innerHTML=ic('chest')+'<span><small>'+source+'</small><b>'+name+'</b> · '+(find?find[1]:'25 acorns, 10 wood and 4 gems.')+'</span>'+(find?ic('find'+i):'');
     $('toast').classList.add('treasureNotice');icons($('toastText'));placeMessage()
   }
   if(bonus&&!lock){
     $('toastText').innerHTML=ic('findCar')+'<span><small>'+name+' · Furnish → Finds</small><b>Toy car</b> · '+flavors.findCar+'</span>';
     icons($('toastText'));placeMessage()
   }
   mapSound('found',x*TILE,y*TILE-8)
 }else{
   if(small)pulseSupplies(q);
   else{
     const goods=q.map((n,j)=>n?'+'+n+' '+['acorns','wood','gems'][j]:'').filter(Boolean).join(' · ');
     popup(x*TILE,y*TILE-18,(t==='snacks'?'Carrots · ':t==='caps'?'Mushrooms · ':'')+goods)
   }
   collectItem('sample'+t);mapSound('reward',x*TILE,y*TILE-8)
 }
}
// A route collects exactly what it crosses. Clearing an entire room is
// handled separately, with the same mapping from node to find.
function collectAtFeet(h){acquire(h.x,h.y,false,h)}
function underground(start,finish){
 // Follow connected floor tiles cheaply, then cut the shortest stretch of new earth.
 const end=idx(...finish),first=idx(...start);
 let que=[first],prev=new Map([[first,null]]),len=new Map([[first,0]]),best=first,bestScore=1e8;
 for(let q=0;q<que.length;q++){
   let k=que[q],[x,y]=decode(k),dst=Math.hypot(finish[0]-x,finish[1]-y),d=len.get(k),score=dst+d*.18;
   if(score<bestScore){best=k;bestScore=score}
   if(k===end){best=k;break}
   if(!floor.has(end)&&d*.18>=bestScore)break;
   for(let i of [-1,0,1])for(let j of [-1,0,1]){
     if(abs(x+i)>XMAX||y+j>YMAX)continue;
     let z=idx(x+i,y+j);if(!floor.has(z)||prev.has(z))continue;
     prev.set(z,k);len.set(z,d+1);que.push(z)
   }
 }
 let out=[];for(let i=best;i!==first;i=prev.get(i))out.unshift(decode(i));
 let [x,y]=decode(best),[a,b]=finish,steps=max(abs(a-x),abs(b-y));
 for(let i=1;i<=steps;i++)out.push([round(x+(a-x)*i/steps),round(y+(b-y)*i/steps)]);
 return out
}
// Only an explicit change of character or clear-selection action releases direct control.
function selectedHog(){return focusId<0?null:G.crew.find(h=>h.id===focusId)}
function directHog(x,y){
 const h=selectedHog()||worker(x,y);
 focusId=h.id;
 return h
}
function activityCrew(){
 const chosen=selectedHog();
 const idle=G.crew.filter(h=>h!==chosen&&!h.job&&!h.sit&&!h.waitJam&&!G.jam?.ids.includes(h.id));
 return chosen?[chosen,...idle]:idle
}
function activityHog(x,y){
 return selectedHog()||activityCrew().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
}
function worker(x,y){
 if(selectedHog())return selectedHog();
 let rank=h=>Math.hypot(h.x-x,h.y-y)+(h.job?500+h.job.steps.length:h.sit?260:0)+(h.job?.build?5000:0);
 return [...G.crew].sort((a,b)=>rank(a)-rank(b))[0]
}
function cancelJob(h){
 if(G.greeting?.id===h.id)endGreeting();
 if(h.flight)finishFlight(h);
 if(h.job?.build)adjust(h.job.build.cost||roomCost,1);
 if(G.jam?.ids.includes(h.id))G.jam.ids=G.jam.ids.filter(id=>id!==h.id);
 h.waitJam=false;
 h.glide=null;h.job=null;h.auto=false;h.sit=0;h.returnTo=null;h.activity=null
}
function openSpot(x,y,except=null){
 let a=furnishedSpaces().find(r=>r.y===y&&abs(x-r.x)<r.slots);
 if(!a)return x;
 let spots=[];for(let i=a.x-a.slots+1;i<=a.x+a.slots-1;i++){
    if(G.crew.some(h=>h!==except&&h.y===y&&abs(h.x-i)<2))continue;
    let penalty=0;
    for(let j=0;j<a.slots;j++)if(a.furn[j]&&abs(floorX(a,j)/TILE-i)<2)penalty+=i===floorX(a,j)/TILE?15:6;
    spots.push([i,abs(i-x)+penalty])
 }
 return spots.sort((p,q)=>p[1]-q[1])[0]?.[0]??x
}
function order(h,x,y,build=null,auto=false,quiet=false){
 if(y===0)x=clamp(x,-XMAX,BANK);
 const prior=h.job,first=prior?.steps[0],before=first?screenHog(h):null;
 cancelJob(h);if(build)adjust(build.cost||roomCost);
 h.auto=auto;
 let steps=!auto&&!build&&!quiet?directRoute(h,x,y):route([h.x,h.y],[x,y],h.out);
 const same=first&&steps.length&&first[0]===steps[0][0]&&first[1]===steps[0][1]&&!!first[2]===!!steps[0][2];
 h.job={steps,build,pct:same?prior.pct:0,goal:[x,y]};
 // Re-steer without snapping back to the center of the previous tile.
 if(before&&!same)h.glide={x:before.x,y:before.y,left:.11};
 if(!auto&&!quiet&&paused)pauseGame();
 h.sit=0;
 if(!auto&&!quiet){G.tips=false;burst(x*TILE,y*TILE-5,7,'#fcd84a');sfx('pick')}
}
// Preview, touch placement and renovation all use the same footprint and margins.
// Hidden locations share one neutral message, regardless of what lies there.
const placementReasons={
 surface:['Too shallow','Too close to the surface. Try deeper soil.'],
 edge:['Map edge','The room would cross the map edge. Move it inward.'],
 overlap:['Room overlap','This overlaps another room. Try an open patch of soil.'],
 gap:['Too close','Leave a little more soil between rooms.'],
 reserved:['Being built','A room is under construction here. Try farther away.'],
 blocked:['Something in the way',"Can't build here, there's something in the way!"],
 theater:['Unavailable','The theater is already under construction.'],
 locked:['Locked','Complete the journal to unlock more.']
};
function placementIssue(room,skip=null,tapY=Infinity){
 const reason=placementReasons;
 if(room.kind==='theater'){
   if(!G.theaterEarned)return reason.locked;
   if(theaterBuilder())return reason.theater
 }
 const [l,t,r,b]=bounds(room);
 if(tapY<15||t<16)return reason.surface;
 if(l<L+4||r>R-4||b>D-8)return reason.edge;
 let gap=false;
 for(const s of G.rooms){
   if(s===skip)continue;
   const [x,y,u,v]=bounds(s);
   if(u<l-18||x>r+18||v<t-20||y>b+20)continue;
   if(u>=l&&x<=r&&v>=t&&y<=b)return reason.overlap;
   gap=true
 }
 if(gap)return reason.gap;
 for(const h of G.crew)if(h.job?.build){
   const [x,y,u,v]=bounds(h.job.build);
   if(!(u<l-18||x>r+18||v<t-20||y>b+20))return reason.reserved
 }
 return overlapsSite(room)||G.caverns.some(q=>caveBlocked(room,q))?reason.blocked:null
}
function explore(h){
 const r=rng(seed(h.id,G.dug,fl(G.t)));
 let options=[],dist=1e9;
 const claimed=new Set(G.crew.filter(v=>v!==h&&v.job).map(v=>idx(...v.job.goal)));
 for(let [i,n] of nodes){
   if(claimed.has(i))continue;
   let d=Math.hypot(n.x-h.x,n.y-h.y);
   if(d<.1)continue;
   let a=d+(seen[i]>150?6:0)+(n.t==='chest'?-6:0)+r()*4;
   if(a<dist){dist=a;options=[n.x,n.y]}
 }
 if(!options.length){cancelJob(h);toast('Every cache is home safe.');return}
 order(h,...options,null,true)
}
const scenic=h=>!!(h.job?.scenic||h.job?.destination!=null);
const walkPace=h=>(h.coffee>0?4:1)*(h.brisk?2:1);
function travelCost(h,tile,cut){
 if(cut)return .51;
 if(h.job.fill)return .056;
 if(h.job.greet)return h.job.greet*speed;
 // A leisurely outing keeps its cadence even while the burrow runs at 4×.
 // The pace button and coffee apply only to walking, never to a dig.
 if(scenic(h))return speed*(tile[2]?.25:.15)/walkPace(h);
 const boost=h.job.lanterns?12:['music','piano'].includes(h.job.rest)?8:h.coffee>0?4:h.job.rest?3:1;
 // Quick activity entrances and timed cues use their own choreography.
 const brisk=h.brisk&&!h.job.lanterns&&!h.job.rest?2:1;
 return (tile[2]?.155:.125)/(boost*brisk)
}
function step(h,dt){
 h.anim+=dt;
 if(h.sweat>0)h.sweat=max(0,h.sweat-dt/speed);
 if(h.coffee>0&&h.activity!=='mug')h.coffee=max(0,h.coffee-dt/speed);
 if(h.wordTime>0)h.wordTime=max(0,h.wordTime-dt/speed);
 if(h.chatter>0)h.chatter=max(0,h.chatter-dt/speed);
 if(h.flight){flightStep(h,dt/speed);return}
 if(h.glide&&(h.glide.left-=dt)<=0)h.glide=null;
 if(h.sit&&h.activity==='steve'&&G.greeting?.id===h.id)return;
 if(h.sit){
   h.sit=max(0,h.sit-(isReading(h)||playedPiece(h.activity)||['music','piano','sauna','flutter','painting','pockets','chicken','burrito','plantains','apple','fish','counter','stove','spices','mat'].includes(h.activity)||h.activity==='mug'&&h.coffee===60?dt/speed:dt));
   if(!h.sit){
     if(h.activity==='mug'&&h.coffee===60){rememberParty('coffee');toast(names[h.id]+': “I CAN HEAR THE COLORS!”  4× speed for 60 seconds.',4);burst(h.x*TILE,-34,14,light)}
     if(h.activity==='sauna'){rememberParty('spa');h.sweat=14;toast(names[h.id]+': “I seem to have melted a little. Lovely.”',4)}
     if(h.activity==='chicken'&&h.id!==2)toast(names[h.id]+': “I left room for the plate.”',4);
     if(h.id===2&&['supper','basket','dining','pie','cornbread','chicken','burrito','plantains'].includes(h.activity)){
       h.secondBreakfast=true;h.chatter=7;
       if(h.activity==='cornbread')rememberParty('bread');
       toast('Pip: “But what about second breakfast?”',5)
     }
     const apple=h.activity==='apple'&&!h.ateApple;
     let to=h.returnTo;
     if(to&&h!==selectedHog())order(h,...to,null,false,true);
     else cancelJob(h);
     if(apple)appleSurprise(h)
   }
 }
 let job=h.job;if(!job){if(h.auto)explore(h);return}
 let next=job.steps[0],dig=next&&!next[2]&&!floor.has(idx(...next));
 if(next&&next[0]!==h.x)h.dir=Math.sign(next[0]-h.x);
 if(!next&&job.fill)h.dir=job.face;
 let cost=next?travelCost(h,next,dig):job.fill ? .86*speed : job.build?1.5:.01;
 job.pct+=dt/cost;
 if(dig&&Math.random()<dt*15)burst((h.x+next[0])*10,(h.y+next[1])*10-7,2,'#e58e47');
 if(job.pct<1)return;
 if(!next&&job.fill){finishFill(h,job.fill);return}
 const spare=(job.pct-1)*cost;
 job.pct=0;
 if(next){
   let [x,y]=job.steps.shift();
   if(dig){
     G.paths.push([h.x*TILE,h.y*TILE,x*TILE,y*TILE]);
     if(addFloor(x,y)){G.dug++;G.stock[0]++;if(G.dug%2===0)G.stock[1]++;if(G.dug%9===0)G.stock[2]++}
     burst(x*TILE,y*TILE-10,9,'#ffaf50');mapSound('dig',x*TILE,y*TILE-10)
   }
   h.x=x;h.y=y;h.out=!!next[2];
   if(h.out){if(y===0)trailStep(h)}else {collectAtFeet(h);discoverNearby(h);discoverCaverns(h)}
   if(y>(G.depth||0)){
     if(band(y)>band(G.depth||0)){
       const small=compactScout(h);
       if(!small||(!lock&&$('toast').hidden))toast(names[h.id]+' found the '+bands[band(y)]+'!',small?2.4:4);
       mapSound('found',x*TILE,y*TILE-8)
     }
     G.depth=y
   }
   if(job.steps.length||job.build||job.fill){
     let a=job.steps[0],cut=a&&!a[2]&&!floor.has(idx(...a));
     job.pct=spare/(a?travelCost(h,a,cut):job.fill ? .86*speed : 1.5);
     return
   }
 }
 if(job.build){
   let a=job.build;G.rooms.push(a);registerRoom(a);terrainStamp++;G.added++;
   const auditorium=a.kind==='theater',before=G.stock.slice(),found=G.found,safe=G.collect.safe;
   for(let z of [...nodes.values()])if(inside(a,z.x*TILE,z.y*TILE))acquire(z.x,z.y,auditorium);
   if(auditorium){
     const gains=G.stock.map((n,i)=>n>before[i]?'+'+(n-before[i])+' '+['acorns','wood','gems'][i]:'').filter(Boolean);
     if(gains.length)popup(a.x*TILE,a.y*TILE-9,gains.join(' · '))
   }
   burst(h.x*TILE,h.y*TILE-20,36,'#ffd650');
   const news=!safe&&G.collect.safe?' You found the Mysterious Safe! See Furnish → Finds.':G.found>=3&&found<3?' You found a toy car! See Furnish → Finds.':G.found>found&&found<awards.length?' Something new in Furnish → Finds!':'';
   toast((auditorium?'Clover Theater is open! Tap the screen to invite everyone over.':['blank','den'].includes(a.kind)?'Room ready! Choose Furnish to decorate it.':roomName(a)+' ready! Tap the pencil to try it.')+news);
   sfx('found')
 }
 if(!h.out&&!next)collectAtFeet(h);h.job=null;
 if(job.greet&&G.greeting?.id===h.id){
   h.activity='steve';h.duration=h.sit=helloLength;h.dir=G.greeting.side;return
 }
 if(job.cavern!=null){discoverCaverns(h);arriveCavern(h,job.cavern);return}
 if(job.survey){
    const a=G.sites.find(s=>s.id===job.survey);
    follow=-1;save();if(a&&!lock&&selectedHog()===h)showDiscovery(a);
    return
 }
 if(job.investigate){finishStudy(h,job.investigate);return}
 if(job.visit){h.lastVisit=job.visit;arriveAtShop(h);return}
 if(job.destination!=null){arrivedAtStop(h,job.destination);return}
 if(job.rest){beginActivity(h,job);if(h.flight)return}
 else if(!job.settle&&!h.auto&&h!==selectedHog()&&!h.out){let spot=openSpot(h.x,h.y,h);if(spot!==h.x){order(h,spot,h.y,null,false,true);h.job.settle=true}}
 if(h.auto)explore(h);
 else {
   if(follow===h.id){
     const q=screenHog(h);
     cam.x=q.x;cam.y=q.y-13;camera();follow=-1
   }
   save()
 }
}
function screenHog(h){
 if(h.flight)return floatingPoint(h.flight);
 let j=h.job,a=j?.steps[0],dig=a&&!a[2]&&!floor.has(idx(...a)),k=a?(dig?max(0,j.pct-.6)*2.5:j.pct):0;
 let x=TILE*(h.x+((a?a[0]:h.x)-h.x)*k),y=TILE*(h.y+((a?a[1]:h.y)-h.y)*k);
 let insideHome=whichRoom(x,y-9);if(y<=0)y=onTrail(x);
 let state={x,y:y-1,dig,scale:(h.id===2?.82:1)*(insideHome||y<5?1:.78)};
 if(h.glide){const a=clamp(h.glide.left/(h.glide.duration||.11),0,1);state.x+=(h.glide.x-state.x)*a;state.y+=(h.glide.y-state.y)*a}
 return activityPosition(h,state)
}
function status(h){return (h.coffee>0&&h.activity!=='mug'?'4× · '+Math.ceil(h.coffee)+'s · ':h.sweat>0?'Relaxed · ':'')+taskName(h)}
function taskName(h){return h.job?.fill?'Filling a tunnel':h.job?.greet?'Meeting Steve':h.job?.rest==='music'?'Off to jam':scenic(h)?'On a scenic walk':h.job?.visit?'Visiting Bramble':h.out&&!h.job&&!h.sit?'Above ground':h.auto?'Exploring':h.job?.build?'Building a room':h.job?(screenHog(h).dig?'Digging':'On the move'):h.sit?activityLabel(h):'Idle'}
function burst(x,y,n,f){
 for(let i=0;i<n;i++)particles.push({x,y,dx:(Math.random()-.5)*55,dy:-Math.random()*40-6,t:.35+Math.random()*.42,f})
}
function popup(x,y,msg){
 // Float surface pickups below the trail, away from landmark lettering.
 if(y<0)y=35;
 for(let a of popups)if(Math.abs(a.x-x)<55&&Math.abs(a.y-y)<13)y=max(y,a.y+14);
 popups.push({x,y,msg,t:1.8})
}
let ac,effectBus;
// Retire the old effects bus so queued chimes cannot leak into a performance
// or Kiki's flight. The score has its own output and player settings stay intact.
function effectOutput(){
 if(!fx||!ac||ac.state!=='running'||G.jam||kikiFlight()||concertPlayer||mountainRide)return null;
 if(!effectBus){effectBus=ac.createGain();effectBus.connect(ac.destination)}
 return effectBus
}
function hushEffects(){
 if(!effectBus)return;
 effectBus.gain.setValueAtTime(1,ac.currentTime);
 effectBus.gain.linearRampToValueAtTime(0,ac.currentTime+.012);
 effectBus=null
}
function audioOn(){
 try{
   if(!ac||ac.state==='closed'){
     const shared=window.frameElement?.burrowAudio;
     ac=shared&&shared.state!=='closed'?shared:new (window.AudioContext||window.webkitAudioContext)();
     effectBus=jukebox=null;
     ac.onstatechange=wakeMusic
   }
   // iOS can interrupt the context during a call, tab change or screen lock.
   if(ac.state==='suspended'||ac.state==='interrupted')ac.resume().then(wakeMusic,()=>{})
 }catch{return}
 wakeMusic()
}
function sfx(type,strength=1){
 const out=effectOutput();if(!out)return;
 let notes={scale:[523,587,659,698,784,880,988,1047],pick:[523,659],dig:[153],reward:[740,988],found:[523,659,784,1047],sell:[392,330],tap:[440],chirp:[1050,880,1050,880]}[type]||[550];
 notes.forEach((hz,i)=>{
   let v=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*(type==='scale'?.145:.085);v.type=type==='dig'?'triangle':'sine';v.frequency.value=hz;
   if(type==='dig')v.frequency.exponentialRampToValueAtTime(55,t+.09);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime((type==='dig'?.042:.065)*strength,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+(type==='dig'?.11:.26));
   v.connect(g).connect(out);v.start(t);v.stop(t+.33)
 })
}
