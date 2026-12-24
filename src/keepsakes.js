// A find is a single reusable item. Its journal entry survives display and storage.
const specimens={gem:'Turquoise',purple:'Amethyst',coral:'Fire opal',caps:'Mushrooms',fossil:'Ammonite',grove:'Glowcaps',geode:'Geode',nuts:'Acorn stash',logs:'Firewood',snacks:'Carrots'};
const findKeys=awards.map((_,i)=>'find'+i).concat(Object.keys(specimens).map(k=>'sample'+k));
for(let [i,k] of findKeys.entries()){
 const type=k.slice(6);
 GOODS[k]=[awards[i]?.[0]||specimens[type],0,0,0,i<12?4:2,'Admire'];
 flavors[k]=awards[i]?.[1]||'A little piece of the underground, saved for the mantel.'
}
// A companion find in the third box keeps all existing journal IDs stable.
findKeys.unshift('findCar','safe','diary');
GOODS.findCar=['Toy car',0,0,0,4,'Admire'];
flavors.findCar="Where we're going, we don't need roads.";
GOODS.safe=[ndName.safe,0,0,0,4,'Open'];
GOODS.diary=['Little red journal',0,0,0,5,'Read'];
flavors.safe='A tiny dial, four numbers, and a door that weighs more than Homer.';
flavors.diary='A red cloth cover with a clover pressed between the pages.';
const isFind=k=>k==='safe'||k==='diary'||k.startsWith('find')||k.startsWith('sample');
const collection=()=>findKeys.filter(k=>G.collect?.[k]);
function locateItem(k){
 for(const r of furnishedSpaces()){
   const i=r.furn.findIndex(f=>f?.k===k);
   if(i>=0)return {r,i}
 }
}
function collectItem(k){
 if(!GOODS[k]||G.collect[k])return;
 G.collect[k]=true;if(!locateItem(k))G.attic[k]=1
}
function restoreCollection(){
 G.collect??={};
 restoreToyCar();
 if(G.safeOpen){collectItem("safe");collectItem("diary")}
 for(let i=0;i<min(G.found,awards.length);i++)collectItem('find'+i);
 for(let n of G.taken){const t=nodes.get(n)?.t;if(specimens[t])collectItem('sample'+t)}
}
function findsMenu(preferred){
 const items=collection(),grid=items.map(k=>{
   const placed=!!locateItem(k);
   if(k==='findCar')return '<button class="tile" data-go="findCar">'+ic(k)+'<span>Toy car</span><small class="ok">'+(G.carParked?'Parked':placed?'On display':'Place')+'</small></button>';
   return '<button class="tile" data-go="'+k+'">'+ic(k)+'<span>'+GOODS[k][0]+'</span><small class="ok">'+(placed?'On display':'Place')+'</small></button>'
 }).join('');
 panel('Finds',buttons(act('Furnish','home'),act('Lost and found','lost'))+
 (grid?'<p>Tap a find to display it for free or visit it in its room.</p><div class="shop catalog">'+grid+'</div>':'<p>Dig up a box marked with a question mark or a cache to bring home your first find.</p>')+
 '<small>'+min(G.found,awards.length)+' of '+awards.length+' lost treasures · '+items.filter(k=>k.startsWith('sample')).length+' of '+Object.keys(specimens).length+' specimens</small>',a=>{
   if(a==='home'){shop();return}
   if(a==='lost'){lostAndFound();return}
   placeFind(a,preferred)
 })
}
function lostAndFound(){
 const list=awards.map(([n,d],i)=>{
   const k='find'+i;
   return i<G.found?'<div class="row">'+ic(k)+'<div><h2>'+n+'</h2><small>'+d+'</small></div>'+act(locateItem(k)?'Visit':'Place',k,true)+'</div>':'<div class="row muted">'+ic('chest')+'<div>Treasure '+(i+1)+'</div><small>Still buried</small></div>'
 }).join('');
 panel('Lost and found','<p>'+min(G.found,awards.length)+' of '+awards.length+' treasures found. Each one has a place in the burrow.</p>'+buttons(act('Journal','log'),act('All finds','finds'))+safeEntry()+(G.collect.findCar?'<div class="row">'+ic('findCar')+'<div><h2>Toy car</h2><small>'+flavors.findCar+'</small></div>'+act(G.carParked||locateItem('findCar')?'Visit':'Place','findCar',true)+'</div>':'')+list,k=>k==='log'?journal():k==='finds'?findsMenu():k==='seek'?seekSafe():placeFind(k))
}
function placeFind(k,preferred){
 if(!G.collect[k])return;
 if(k==='findCar'){selectToyCar(preferred);return}
 const placed=locateItem(k);
 if(placed){gotoRoom(placed.r);inspectFind(placed.r,placed.i);return}
 const r=spaceForPiece(preferred);
 if(!r){toast('Make space by putting a find away or building a room.');return}
 G.attic[k]=1;startPlacing(k,r)
}
function inspectFind(r,i,h){
 const f=r.furn[i],k=f.k;
 panel(GOODS[k][0],'<div class="item">'+ic(k)+'<div>'+flavors[k]+'<div>'+ic('heart')+' '+GOODS[k][4]+' comfort</div></div></div>'+
 buttons(act(k==='safe'?'Open':k==='diary'?'Read':'Admire','admire',true),act('Walk here','walk'),selectOccupant(h),act('Move item','move'),act('Put away','store')),a=>{
   if(a==='admire'&&k==='safe'){openSafe(r,i);return}
   if(a==='admire'&&k==='diary'){redJournal(()=>inspectFind(r,i,h));return}
   if(a==='who'){chooseOccupant(h);return}
   if(a==='walk'){walkTo(floorX(r,i)/TILE,r.y);return}
   if(a==='move'&&k==='findCar'){offerDrive({r,i},r,true);return}
   closePanel();follow=-1;gotoRoom(r);
   if(a==='move'){tool('furnish',{k,from:r,i});return}
   if(a==='store'){r.furn[i]=null;G.attic[k]=1;tool();save();toast('Back in Furnish under Finds.');return}
   if(paused)pauseGame();f.until=G.t+4;burst(floorX(r,i),r.y*TILE-24,16,light);sfx('reward');toast(flavors[k])
 })
}
function displayFind(k,t,use){
 if(k==='safe'){brassSafe(G?.safeOpen);return}
 if(k==='diary'){bookStand(t);return}
 board(-12,-6,25,7);box(-8,-6,17,5,'#ffcc6c');b(-5,-4,11,1,'#975026');board(-16,-10,33,5);
 at(0,-12-(use?abs(sin(t*4))*4:0),()=>{
  if(k==='findCar'){c.scale(.49,.49);toyCoupe(t,0,false,!!use);return}
  if(k.startsWith('find'))relic(+k.slice(4),t,use);
  else{
    const what=k.slice(6);
    if(what==='fossil'){
       e(0,-10,11,10,ink);e(0,-10,10,9,'#bd6745');
       for(let n=0;n<34;n++){const q=.38*n;b(cos(q)*n*.31,-10+sin(q)*n*.25,2,2,'#ffc272')}
    }else if(what==='grove'||what==='geode'){
       if(what==='grove'){mushroom(0,0,1,1);glow(0,-13,15,'#92fdec64')}
       else{shard(0,0,1.3,0,1);shard(-6,0,.9,-.3,1);shard(6,0,.84,.4,1)}
    }else{c.scale(.83,.83);terrainNode(what,0,-10)}
  }
 })
}
function relic(i,t,use){
 const cream='#fff1c9',gold='#ffa82c',red='#d33e38',sky='#47c6de';
 switch(i){
 case 0:
   poly([-7,-24,6,-24,6,-8,12,-6,12,-1,8,1,-7,1],ink);
   b(-5,-22,10,22,red);b(-4,-6,14,6,red);b(-6,-23,12,4,white);b(-5,-14,10,2,white);b(7,-5,4,5,cream);break;
 case 1:
   poly([-14,-20,-6,-12,0,-23,6,-12,14,-20,11,0,-11,0],ink);
   poly([-12,-16,-5,-10,0,-19,5,-10,12,-16,10,-2,-10,-2],gold);b(-10,-5,21,3,light);e(0,-8,3,3,red);star(0,-23,light,2);break;
 case 2:
   l(-6,0,1,-12,ink,5);l(-5,0,2,-12,gold,3);
   for(let j=0;j<3;j++)path([2,-9,0-j*3,-18,2-j*2,-24,9,-28+j*3,13,-23+j,11,-17,2,-9],j===0?cream:gold,2);break;
 case 3:
   e(0,-11,11,11,ink);e(0,-11,10,10,'#774ead');e(-3,-14,6,5,'#a77fee');path([-15,-6,-14,-5,-8,-5,4,-9,15,-17,14,-18],gold,2);star(-11,-23,light,2);break;
 case 4:
   poly([-9,-25,11,-21,8,-11,2,-4,-7,1,-5,-11],ink);
   poly([-7,-22,9,-20,6,-12,-4,-2,-3,-13],cream);b(-6,-21,15,4,'#cc8c50');l(6,-16,1,-9,'#dbb78a',2);break;
 case 5:
   l(-11,-6,7,-14,ink,7);l(-11,-6,7,-14,gold,5);
   poly([3,-16,10,-25,16,-9,5,-10],ink);poly([5,-16,9,-22,14,-11,4,-12],gold);
   b(-2,-18,2,7,cream);b(2,-19,2,7,cream);e(-3,-5,5,4,gold);e(-3,-5,3,2,'#7e392b');break;
 case 6:
   poly([-12,-15,9,-23,13,-5,-11,0],ink);poly([-10,-14,7,-21,11,-6,-10,-2],gold);poly([-10,-14,-4,-24,7,-21,2,-15],light);
   for(let [x,y] of [[-5,-10],[6,-7],[3,-15]])e(x,y,2,2,'#c86721');break;
 case 7:
   e(-2,-7,12,7,ink);e(-2,-7,11,6,gold);e(-5,-7,6,4,light);e(6,-15,7,7,ink);e(6,-15,6,6,'#ffcf24');b(6,-18,2,3,ink);b(11,-15,6,3,'#fa5e1b');break;
 case 8:
   e(0,-11,11,11,ink);e(0,-11,10,10,'#b9552b');e(0,-12,9,9,'#ff9a4b');e(0,-11,7,7,'#bc502e');star(0,-11,light,5);break;
 case 9:
   box(-8,-21,17,21,ink,3);box(-6,-20,13,19,'#bcc6d6',2);b(-10,-4,21,4,'#687a9a');b(-4,-18,3,14,white);
   for(let y=-16;y<-4;y+=4)for(let x=-3;x<6;x+=4)b(x,y,2,2,'#69728d');break;
 case 10:
   e(10,-10,6,6,ink);e(10,-10,4,4,cream);e(10,-10,2,2,'#894527');e(0,-4,13,4,ink);e(0,-5,13,3,sky);
   box(-10,-17,20,13,ink,3);box(-8,-15,16,11,cream,3);b(-8,-15,16,2,sky);heart(0,-10);break;
 case 11:
   l(0,-13,-3,0,'#2e7250',3);
   for(let a of [-1,1])for(let j of [-1,1]){
     const x=a*6,y=-14+j*6;e(x,y,6,6,ink);e(x,y,5,5,'#1e9c7c');e(x-1,y-1,3,3,'#50eec3');p(x-2,y-3,white)
   }
   star(-4,-20,light,3)
 }
 if(use)star(10,-22+sin(t*5)*2,white,2)
}

const legends={
 rex:{label:'Giant T. rex',x:-48,y:87,key:'arch',quote:'It belongs in a museum!',clue:'A very large tooth points west.',color:'#ffc668'},
 ship:{label:'Stranded spaceship',x:65,y:118,key:'spicy',quote:'He who controls the spice, controls the universe,',clue:'There’s a strange humming far to the east.',color:'#6ff2ff'}
};
function nearSite(a,x,y){return abs(a.x-x)<=10&&abs(a.y-y)<=7}
function intersectsSite(r,a){
 let [x,y,u,v]=bounds(r);
 return !(x>a.x*TILE+154||u<a.x*TILE-154||y>a.y*TILE+98||v<a.y*TILE-92)
}
function overlapsSite(r){return G.sites?.some(a=>intersectsSite(r,a))}
function prepareSites(){
 if(!G.sites)G.sites=Object.entries(legends).map(([id,s])=>{
   const base={id,x:s.x,y:s.y,seen:false,done:false};
   for(let dx=0;dx<60;dx++)for(let sign of [1,-1]){
     let x=s.x+dx*sign;if(abs(x)>110)continue;
     const a={...base,x};
     if(!G.rooms.some(r=>intersectsSite(r,a))&&!G.crew.some(h=>h.job?.build&&intersectsSite(h.job.build,a)))return a
   }
   return base
 });
 for(const a of G.sites){
   a.label=legends[a.id].label;
   for(let x=a.x-7;x<=a.x+7;x++)for(let y=a.y-4;y<=a.y+4;y++){
      nodes.delete(idx(x,y));
      if(nearSite(a,x,y)&&floor.has(idx(x,y)))a.seen=true
   }
   if(a.seen)reveal(a.x,a.y,10)
 }
}
function discoverNearby(h){
 for(let a of G.sites)if(!a.seen&&nearSite(a,h.x,h.y)){
    a.seen=true;reveal(a.x,a.y,10);mapSound('found',h.x*TILE,h.y*TILE-9);
    burst(h.x*TILE,h.y*TILE-25,15,legends[a.id].color);
    if(compactScout(h)){
      if(!lock&&$('toast').hidden)toast(names[h.id]+' discovered '+a.label+'!',3)
    }else toast('New discovery! '+investigationHint(a),7)
 }
}
function siteAt(x,y){return G.sites?.find(a=>a.seen&&abs(x-a.x*TILE)<145&&y>=a.y*TILE-82&&y<=a.y*TILE+73)}
function focusSite(a){follow=-1;cam.zoom=min(1,innerWidth/baseScale/325);sizing();cam.x=a.x*TILE;cam.y=a.y*TILE;camera()}
function investigator(a){
 const thomas=resident(0);
 return selectedHog()||(thomas&&!thomas.job&&!thomas.sit?thomas:worker(a.x,a.y+4))
}
function investigationHint(a){
 return 'Tap the '+(a.id==='ship'?'ship':'skeleton')+', then choose “Investigate with '+names[investigator(a).id]+'”.'
}
function showDiscovery(a){
 tool();focusSite(a);
 if(a.seen&&!a.done)toast(investigationHint(a),7)
}
function siteMenu(a){
 const info=legends[a.id],here=investigator(a),who=names[here.id];
 panel(a.seen?a.label:'A deep mystery','<p>'+(a.seen?(a.id==='rex'?'Tiny arms. Enormous dental bill.':'The parking meter expired eleven thousand years ago. That worm looks hungry.'):(info.clue+' Dig near depth '+a.y+'.'))+'</p>'+
    buttons(act(a.seen?'Investigate with '+who:'Dig toward the clue','go',true),act('Show on map','look'),a.seen?act('Walk here','walk'):'',act('Back','cancel')),cmd=>{
      if(cmd==='walk'){focusSite(a);walkTo(a.x,a.y+4);return}
      if(!['go','look','cancel'].includes(cmd)||!G.sites.includes(a))return;
      closePanel();if(cmd==='cancel')return;
      if(cmd==='look'){showDiscovery(a);return}
      const h=here;focusId=h.id;follow=h.id;
      order(h,a.x,a.y+4);h.job.settle=true;
      if(a.seen)h.job.investigate=a.id;
      else h.job.survey=a.id;
      tool();save();toast(names[h.id]+(a.seen?' is on the way to investigate.':' is following the clue. Use 4× to speed up digging.'))
    })
}
function finishStudy(h,id){
 const a=G.sites.find(s=>s.id===id),info=legends[id];
 const debut=!a.done;a.done=true;a.seen=true;
 if(!G.wardrobe.includes(info.key))G.wardrobe.push(info.key);
 if(debut)h.wordTime=0;
 mapSound('found',h.x*TILE,h.y*TILE-24);burst(h.x*TILE,h.y*TILE-24,20,info.color);save();
 if(lock||h!==selectedHog()){
   h.words=info.quote;h.wordTime=7;toast(names[h.id]+': “'+info.quote+'”  '+clothing[info.key][0]+' unlocked!',6);return
 }
 focusSite(a);
 panel(a.label,'<div class="item">'+ic('hog'+h.id)+'<div><b>'+names[h.id]+'</b><p>“'+info.quote+'”</p></div></div>'+
 '<div class="row">'+ic('wear-'+h.id+'-'+info.key)+'<div><small>'+(debut?'New outfit unlocked!':'In your wardrobe')+'</small><h2>'+clothing[info.key][0]+'</h2></div></div>'+
 buttons(act('Wear now','wear',true),act('Keep exploring','close')),cmd=>{
   if(cmd==='wear'&&G.wardrobe.includes(info.key))tryOn(h,info.key);
   closePanel();sfx('tap');tool();save()
 })
}
const digsArt={};
function drawDigSites(){
 for(let a of G.sites){
    const x=a.x*TILE,y=a.y*TILE;
    if(!onScreen(x,y,163))continue;
    if(!a.seen){
       const u=sin(time*1.6);
       glow(x,y,25+8*u,'#e7c9ff29');star(x,y,legends[a.id].color,3+round(u));continue
    }
    const ship=a.id==='ship';
    if(!digsArt[a.id])digsArt[a.id]=paint(canvas(310,174),()=>at(155,87,()=>{
       const r=rng(ship?129:744);
       for(let j=0;j<4;j++)shape(0,68,144,138,3-j*4,(ship?['#291a32','#443051','#302244','#191830']:['#301b22','#754531','#57302b','#381e27'])[j],12);
       for(let j=0;j<135;j++){
         const u=r.n(-123,123),v=r.n(-48,59);
         if(abs(u)<98||abs(v)<29)b(u,v,r.n(2,8),r.n(1,3),'#fff3be10')
       }
       for(let i=-13;i<14;i++)peb(i*10,59+r.n(-4,4),r.n(5,12),ship?['#191327','#433460','#71587b']:['#261926','#654236','#96563e']);
       if(ship){
          sandWorm();
          at(-40,6,()=>{c.scale(.84,.84);saucer()})
       }else skeleton()
    }));
    c.drawImage(digsArt[a.id],x-155,y-87);
    at(x,y,()=>{
       if(ship){
         wormMouth();
         c.save();c.translate(-40,6);c.scale(.84,.84);
         for(let i=-3;i<=3;i++){
            const bright=sin(time*4-i)>0;
            let u=18*i,v=11-i*i*.52;
            e(u,v,4,3,bright?'#f5ff92':'#249291');if(bright)glow(u,v,14,'#77fddd70')
         }
         for(let i=0;i<3;i++)e(-15+i*13,-16,2,2,sin(time*4+i)>0?'#ff5ea2':'#195678');
         e(33,-58,3,3,sin(time*5)>0?'#ff7d76':'#914058');glow(33,-58,13,'#ff716478');c.restore();
       }
       for(let j=0;j<12;j++){
         let q=sin(time*1.6+j*42);
         if(q>.56)star(j*81%226-113,j*37%88-47,legends[a.id].color,round(2*q))
       }
       const w=a.done?(ship?67:53):64;
       box(-w,-79,w*2,17,ink,3);box(1-w,-78,2*w-2,14,ship?'#225369':'#774128',2);
       overlayText(a.done?a.label:ship?'Tap the ship':'Tap the bones',0,-71,light,9)
    })
 }
}
function skeleton(){
 const bone='#efc68b',edge='#8f5838',glint='#ffeac0',voids='#422631';
 function joint(x,y,r=4){e(x,y,r+1,r+1,edge);e(x,y,r,r,bone);e(x-1,y-1,max(1,r-2),max(1,r-2),glint)}
 function shaft(x,y,u,v,w=5){
   l(x-w/2-1,y-w/2-1,u-w/2-1,v-w/2-1,edge,w+2);
   l(x-w/2,y-w/2,u-w/2,v-w/2,bone,w);l(x-1,y-1,u-1,v-1,glint,2);
   joint(x,y,round(w*.65));joint(u,v,round(w*.65))
 }
 // Foreground hip and two articulated running legs.
 for(let side of [-1,1])at(0,0,()=>{
    const x=side===-1?-16:3;
    shaft(x,-5,x+16,14,8);shaft(x+16,14,x-6,39,6);shaft(x-6,39,x-3,54,4);
    for(let j=-1;j<2;j++){
       let u=x-15+j*6;shaft(x-3,54,u,56-j*2,3);poly([u-1,54-j*2,u-7,58-j*2,u,58-j*2],glint)
    }
 },side);
 // Tapering vertebrae run all the way to the tip of the tail.
 for(let j=0;j<35;j++){
   const x=-61+j*5.35,y=-23+sin(j*.23)*6+(j>14?(j-14)*2.7:0)-(j>28?(j-28)**2*.64:0);
   const w=j>18?max(1,6-fl((j-18)/3)):5;
   if(j<24){l(x,y,x+1,y-w-4,edge,3);l(x,y,x+1,y-w-4,bone,1)}
   joint(x,y,w);
   if(j>=3&&j<14){
      const h=28-abs(j-8)*1.3;
      path([x,y+2,x-4,y+8,x-3,y+h-9,x+3,y+h-2,x+8,y+h],edge,4);
      path([x,y+2,x-4,y+8,x-3,y+h-9,x+3,y+h-2,x+8,y+h],bone,2)
   }
 }
 shaft(1,-22,16,-10,8);shaft(14,-8,5,2,6);
 for(let i=0;i<2;i++){
    let x=-47+i*10;shaft(x,-4,x-2,5,3);shaft(x-2,5,x-12,10,2);
    for(let j=0;j<2;j++)l(x-12,10,x-16-j*3,13+j*3,bone,2)
 }
 poly([-64,-22,-73,-42,-90,-45,-99,-37,-120,-31,-125,-20,-125,-14,-89,-14,-79,-8,-65,-12],edge);
 poly([-65,-23,-74,-41,-89,-43,-97,-35,-118,-29,-123,-19,-123,-16,-89,-16,-77,-10,-67,-14],bone);
 path([-119,-25,-100,-31,-90,-40,-75,-38],glint,3);
 e(-83,-30,8,9,voids);e(-83,-29,6,7,'#2c1823');e(-114,-23,3,2,voids);
 poly([-106,-22,-98,-31,-93,-23],voids);poly([-72,-28,-68,-19,-74,-16],voids);
 shaft(-77,-12,-94,3,5);shaft(-94,3,-121,-2,5);
 for(let i=0;i<9;i++){
    const x=-122+i*4;
    poly([x,-17,x+1,-11+i%3,x+3,-17],glint);
    poly([x,fl(i*.5)-2,x+2,-7+fl(i*.4),x+3,fl(i*.5)-2],bone)
 }
}
// A very large burrowing neighbor curves out of a bank of sand.
// Cache the segmented body with the cave. The jaw flexes independently.
function sandWorm(){
 const r=rng(183);
 glow(78,3,85,'#fd8d3554');
 for(let i=0;i<=11;i++){
   const t=i/11,x=87+22*sin(3.3*t)-10*t,y=41-55*t;
   const size=23+10*t;
   e(x,y,size,size*.79,'#391b2a');
   e(x,y-1,size-2,size*.79-2,'#913d31');
   e(x-3,y-4,size-5,size*.79-5,i%2?'#da6c36':'#bd512e');
   e(x-5,y-7,size-9,size*.79-9,'#f6a54e');
   l(x+size*.77,y-8,x+size*.9,y-4,'#ffcb70',2)
 }
 for(let i=0;i<30;i++){
   const x=r.n(49,128),y=51+r.n(-5,2)+abs(x-91)*.23,w=r.n(4,13);
   e(x,y,w,5,'#472438');e(x,y-2,w-1,4,'#994530');e(x-1,y-4,w-4,2,'#ef9650')
 }
}
function wormMouth(){
 const x=70+sin(time*.94)*2,y=-17+sin(time*1.6)*2;
 if(!digsArt.jaw)digsArt.jaw=paint(canvas(84,84),()=>at(42,42,()=>{
   e(0,0,40,39,'#32182c');e(0,-1,38,36,'#97442f');e(-2,-3,35,34,'#f69243');
   e(-3,-5,32,31,'#ffd583');e(-3,-2,32,31,'#7c3025');e(-3,-2,30,29,'#351625');
   e(-4,-3,23,22,'#a03939');e(-5,-3,20,19,'#56182f');e(-6,-3,13,13,'#170e21');
   for(let j=0;j<2;j++){
     const count=j?15:23,r=j?19:29;
     for(let i=0;i<count;i++){
       const t=TAU*(i+.3*j)/count,u=cos(t),v=sin(t);
       const a=-3-j*2+r*u,b=-2+r*v,d=(j?5:9)+(i*7%4),w=j?2:3;
       poly([a-v*w,b+u*w,a+v*w,b-u*w,a-u*d,b-v*d],j?'#ffab62':'#ffe5a8');
       l(a-v*w,b+u*w,a-u*(d-2),b-v*(d-2),j?'#ffdf96':white)
     }
   }
   for(let i=0;i<13;i++){const t=TAU*i/13;l(34*cos(t),34*sin(t),37*cos(t),37*sin(t),'#9a482d',2)}
 }));
 c.save();c.translate(round(x),round(y));c.rotate(.058*sin(time*1.6));
 const breath=sin(time*2.1)*1.35;
 c.drawImage(digsArt.jaw,-42,-42-breath,84,84+2*breath);c.restore();
 for(let j=0;j<6;j++){
   const z=(time*14+j*7)%36;
   e(87+36*sin(j*2.4+z*.036),52-z,1,1,'#ffca72')
 }
}
function saucer(){
 const teal='#52e0d4',deep='#19314c',shine='#ccfff3';
 for(let i of [-1,1])at(0,0,()=>{
   for(let j=0;j<4;j++)shard(90+j*9,57,1.2+sin(j*4)*.6,-.25,1);
   path([31,17,41,37,63,47],ink,9);path([32,17,42,37,64,47],'#8f91a0',5);
   e(65,50,14,5,ink);e(65,49,12,3,'#c4a6a4');
 },i);
 glow(0,0,105,'#1ffff932');
 e(0,9,72,23,ink);e(0,10,69,19,'#4d3c6d');e(0,16,47,11,'#225474');e(0,21,29,6,teal);
 l(26,-30,32,-57,ink,4);l(27,-30,33,-57,'#ffda83',2);
 e(0,-11,44,40,ink);e(0,-12,41,37,'#31a1ad');e(0,-10,37,34,'#185175');
 path([-32,-24,-26,-34,-16,-40,-8,-41],shine,3);b(-2,-42,6,3,white);
 // An empty cockpit with a crooked seat and two levers.
 box(-11,-33,21,21,deep,4);box(-9,-31,17,14,'#914d5d',3);b(-7,-28,13,3,'#c67c65');
 for(let s of [-1,1]){l(10*s,-15,17*s,-25,ink,3);e(17*s,-25,3,3,honey)}
 box(-23,-20,47,13,ink,3);b(-20,-18,41,8,'#497c98');
 e(0,0,98,17,ink);e(0,-1,95,14,'#73658b');e(0,-6,84,14,'#aea7bb');e(0,-8,62,10,'#deded4');
 e(0,-2,83,9,'#526282');b(-65,-5,131,3,teal);e(0,-11,44,7,deep);
 for(let s of [-1,1])for(let j=1;j<=3;j++){let x=s*(56+j*10);box(x-4,-5,9,9,ink);b(x-3,-4,7,5,'#ffbb66')}
}
