// Room plans and renovations share the same building rules and previews.
const styles={
 blank:['Blank','Bare walls, open floor, and space for your own ideas.',[0,0,0],''],
 den:['Den','A flexible room for the family’s favorite things.',[0,0,0],''],
 kitchen:['Kitchen','A sunny spot for a stove, counters and spice jars. Choose the fittings under Furnish.',[3,2,0],''],
 dining:['Dining room','Gather around the table for home-baked cornbread.',[3,2,0],'Have a meal'],
 gym:['Gym','Curl the acorn weights and work up an appetite.',[6,4,0],'Lift weights'],
 pool:['Swimming pool','A spring-fed pool, with two dry spots for furniture.',[10,5,1],'Go swimming'],
 office:['Office','Type a very important letter on the tiny typewriter.',[5,4,0],'Write a letter'],
 music:['Music room','Bring everyone together for piano, fiddle, banjo and drums.',[10,4,1],'Start Jam Sesh']
};
const stains={oak:['Honey oak','#c57439','#924526','#6b9435','#cae052'],sky:['Blue Ridge','#4d9497','#33536d','#3c657e','#b4efee'],rose:['Dogwood','#d3876e','#983f58','#984a5b','#ffb381'],pine:['Shenandoah','#759646','#365442','#bc4a29','#f9d962']};
const sizes={3:'Small',4:'Medium',6:'Large'};
const roomName=r=>r.kind==='cavern'?bands[r.i]:r.kind==='theater'?'Clover Theater':r.style<3&&(!r.kind||r.kind==='den')?['Family den','Pantry','Bedroom'][r.style]:styles[r.kind||'den'][0];
const hasFixture=(r,i)=>r.kind==='theater'?true:r.kind==='pool'?i>0&&i<r.slots-1:r.kind==='dining'||r.kind==='gym'||r.kind==='office'||r.kind==='music'?i===fl((r.slots-1)/2):false;
const freeSlots=r=>Array.from({length:r.slots},(_,i)=>i).filter(i=>!hasFixture(r,i));
function storeItem(k){G.attic[k]=(G.attic[k]||0)+1}
// Original homes have built-in wall art independent of size and finish.
function starterStyle(r){
 if(r.x===0&&r.y===5)return 0;
 if(r.x===-11&&r.y===8)return 1;
 if(r.x===11&&r.y===7)return 2
}
function newPlan(kind,slots,paintName,old){
 let n=old?{...old}:chamber(0,0,3);
 n.kind=kind;n.slots=slots;n.paint=paintName;
 n.style=old&&kind==='den'?(starterStyle(old)??old.style??3):3;
 if(old)fitFurnishings(old,n);else n.furn=Array(n.slots).fill(null);
 const change=old&&((old.kind||'den')!==kind),grow=old?slots-old.slots:0;
 const base=old?[change?4:0,4*grow+(change?3:0),0]:({3:[7,6,0],4:[10,10,0],6:[16,18,0]})[slots];
 n.cost=base.map((q,i)=>q+(!old||change?styles[kind][2][i]:0)+(old&&paintName!==old.paint&&i===0?3:0));
 return n
}
function buildMode(){
 if(mode==='room'){tool();return}
 roomDesigner()
}
function roomList(){
 let list=G.rooms.map((r,i)=>'<div class="row">'+ic('room-'+r.kind)+'<div><h2>'+roomName(r)+'</h2><small>Depth '+r.y+' · '+r.slots+(r.kind==='theater'?' seats':' spaces')+'</small></div>'+act('Open','r'+i)+'</div>').join('');
 panel('Your rooms',buttons(act('Build a room','new',true))+list,k=>k==='new'?roomDesigner():roomDetails(G.rooms[+k.slice(1)]))
}
function roomDesigner(old=null,kind=old?.kind||'den',slots=old?.slots||4,tint=old?.paint||'oak'){
 if(old?.kind==='cavern'){cavernInfo(old);return}
 if(old?.kind==='theater'){cinemaMenu(old);return}
 const r=newPlan(kind,slots,tint,old),price=r.cost,issue=old&&slots!==old.slots&&placementIssue(r,old),fit=!issue,space=freeSlots(r).length;
 let current=!!old&&!price.some(Boolean),missing=!afford(price);
 let options=Object.keys(styles).map(k=>'<button class="tile '+(k===kind?'selected':'')+'" data-go="kind-'+k+'">'+ic('room-'+k)+'<span>'+(k==='den'&&old&&starterStyle(old)>0?['','Pantry','Bedroom'][starterStyle(old)]:{music:'Music',pool:'Pool',dining:'Dining'}[k]||styles[k][0])+'</span></button>').join('');
 if(!old)options=theaterTile()+options;
 let sizeChoices=Object.keys(sizes).map(Number);if(old&&!sizeChoices.includes(old.slots))sizeChoices.push(old.slots);
 let sizeHTML=sizeChoices.sort((a,b)=>a-b).filter(j=>!old||j>=old.slots).map(j=>act((sizes[j]||'Original')+' · '+j,'size-'+j,j===slots)).join('');
 let colors=Object.entries(stains).map(([k,[t,u]])=>'<button data-go="tint-'+k+'" aria-label="'+t+'" title="'+t+'" class="swatch '+(k===tint?'picked':'')+'" style="background:'+u+'"></button>').join('');
 let html=buttons(act('Build','new',!old),act(old?'Renovating':'Renovate','list',!!old))+wallet()+
 '<div class="roomTypes">'+options+'</div><div class="choices">'+sizeHTML+'</div>'+
 '<canvas id="sample" width="282" height="99" aria-label="Room preview"></canvas>'+
 '<div class="palette">'+colors+'<small>'+stains[tint][0]+'</small></div>'+
 '<p><b>'+roomName(r)+'</b> · '+space+' furniture '+(space===1?'spot':'spots')+'<br><small>'+styles[kind][1]+'</small></p>';
 if(old&&old.furn.some(Boolean))html+='<small>Furniture that no longer fits goes back to Furnish for free placement.</small>';
 if(!fit)html+='<small class="bad">'+issue[1]+'</small>';
 if(missing)html+='<small class="bad">Dig or barter for the supplies in red.</small>';
 html+=buttons(act(current?'Current room':(old?'Renovate':'Choose site')+pay(price),'ok',true,missing||!fit||current));
 panel(old?'Renovate '+roomName(old):'Build a room',html,cmd=>{
    let [key,val]=cmd.split('-');
    if(key==='theater'){theaterDesigner();return}
    if(key==='list'){roomList();return}if(key==='new'){roomDesigner();return}
    if(key!=='ok'){roomDesigner(old,key==='kind'?val:kind,key==='size'?+val:slots,key==='tint'?val:tint);return}
    if(!fit||current||!afford(price))return;
    closePanel();follow=-1;G.tips=false;
    if(old){renovate(old,r);return}
    tool('room',r);sfx('pick')
 });
 roomSample(r)
}
function fitFurnishings(r,n){
 const keep=[];
 n.furn=Array(n.slots).fill(null);
 // Preserve relative position whenever a finish or a floor plan changes.
 for(let [i,item] of r.furn.entries())if(item){
   const j=round(i*(n.slots-1)/(r.slots-1));
   if(hasFixture(n,j))keep.push(item);else n.furn[j]=item
 }
 for(let i of freeSlots(n))if(!n.furn[i]&&keep.length)n.furn[i]=keep.shift();
 return keep
}
function renovate(r,n){
 if(r.kind==='cavern'||r.kind==='theater')return;
 stopActivities(r);adjust(n.cost);
 const keep=fitFurnishings(r,n);
 for(let item of keep)storeItem(item.k);
 Object.assign(r,n);registerRoom(r);terrainStamp++;
 for(let a of [...nodes.values()])if(inside(r,a.x*TILE,a.y*TILE))acquire(a.x,a.y);
 burst(r.x*TILE,r.y*TILE-18,35,light);sfx('found');tool();gotoRoom(r);save();
 toast(keep.length?'Renovated! Spare pieces are in Furnish.':roomName(r)+' is ready. Tap the pencil for options.')
}
function gotoRoom(r){follow=-1;cam.x=r.x*TILE;cam.y=r.y*TILE-25;camera()}
function roomDetails(r){
 if(r.kind==='cavern'){cavernInfo(r);return}
 if(r.kind==='theater'){cinemaMenu(r);return}
 let open=freeSlots(r).filter(i=>!r.furn[i]).length;
 const performing=r.kind==='music'&&G.jam;
 let hasAction=styles[r.kind]?.[3],pieces=r.furn.map((f,i)=>f?'<button class="tile" data-go="f'+i+'">'+ic(f.k)+GOODS[f.k][0]+'</button>':'').join('');
 panel(roomName(r),'<canvas id="sample" width="282" height="99"></canvas><small>'+stains[r.paint||'oak'][0]+' · '+open+' free furniture '+(open===1?'spot':'spots')+'</small>'+buttons(performing?act('End Jam Sesh','end',true):hasAction?act(hasAction,'use',true):'',r.kind==='music'&&!performing?act('Play solo','solo'):r.kind==='dining'?act('Rotisserie chicken','chicken'):'',act('Furnish','add',!hasAction),act('Renovate','ren'),act('Locate','loc'))+(pieces?'<h2>In this room</h2><div class="shop">'+pieces+'</div>':''),cmd=>{
   if(cmd==='solo'){pianoPlayers(r);return}
   if(cmd==='ren'){roomDesigner(r);return}
   if(cmd[0]==='f'){inspect(r,+cmd.slice(1));return}
   closePanel();tool();gotoRoom(r);
   if(cmd==='end')endJam();
   if(cmd==='chicken')serveChicken(r);
   if(cmd==='use')startActivity(r);
   if(cmd==='add')furnishRoom(r)
 });
 roomSample(r)
}
function roomSample(r){
 const local={...r,x:0,y:0};
 paint($('sample'),()=>at(141,84,()=>{
   roomBack(r);roomEffects(local);
   r.furn.forEach((f,i)=>{
     if(!f)return;
     if(r.kind==='pool'&&f.k==='float')poolPiece(local,i,f);
     else furn(f.k,floorX(local,i),-2,f.v,time)
   })
 }))
}
function roomIcon(el,kind){
 el.width=48;el.height=48;
 paint(el,()=>at(24,42,()=>{
   if(kind==='theater')movieIcon();
   if(kind==='den')furn('chair',0,0);
   if(kind==='kitchen')furn('stove',0,0);
   if(kind==='dining')supperTable(0,0);
   if(kind==='blank'){
     box(-18,-32,36,32,ink,4);box(-16,-30,32,28,'#9a4d29',3);
     board(-19,-6,38,6);board(-18,-32,36,5);
     b(-2,-24,4,15,'#ffe2a1');b(-7,-19,14,4,'#ffe2a1')
   }
   if(kind==='gym'){at(0,-17,()=>{c.scale(1.7,1.7);weight(0,0)})}
   if(kind==='office')desk(0,0);
   if(kind==='pool'){box(-20,-22,41,19,ink);b(-18,-20,37,15,'#1680ac');b(-18,-20,37,6,'#2fd7cc');poolLadder(-6,-19);b(3,-17,12,2,light);b(-16,-13,7,2,white)}
   if(kind==='music'){at(0,-19,()=>{c.scale(1.4,1.4);banjo()})}
 }))
}
function weight(x,y){
 b(x-10,y-2,21,5,ink);b(x-9,y-1,19,2,'#a0b1b1');
 for(let d of [-1,1]){
   box(x+d*8-3,y-6,7,13,ink);b(x+d*8-2,y-5,5,10,'#515269');b(x+d*8-2,y-4,3,7,'#8a8baa');b(x+d*8-2,y-4,3,2,'#d6e0c8');
   b(x+d*11,y-2,2,5,ink)
 }
}
function typewriter(x,y,t=0){
 at(x,y,()=>{
   box(-13,-13,27,14,ink);b(-12,-11,25,8,'#14605d');box(-15,-4,31,6,ink);b(-12,-3,24,3,'#247977');
   box(-13,-17,27,7,ink);b(-12,-15,25,2,'#49a694');
   let slide=round(sin(t*3)*4);b(-8+slide,-26,16,15,ink);b(-7+slide,-25,14,13,white);
   for(let i=0;i<4;i++)b(-5+slide,-23+3*i,i===3?fl(t*12)%10:10,1,'#8b7766');
   for(let i=0;i<6;i++)for(let j=0;j<2;j++)b(i*4-11,j*4-7+((fl(t*13)%6===i&&t)?1:0),2,2,'#ffdc87')
 })
}
function desk(x,y){at(x,y,()=>{table(0,38);typewriter(0,-16)})}
function poolLadder(x,y){for(let i of [0,10]){box(x+i-2,y-13,5,29,ink);b(x+i-1,y-12,3,26,'#c8d0bf');b(x+i-1,y-12,1,24,white)}for(let j=-7;j<14;j+=6)b(x,y+j,10,2,'#e7cf9b')}
function musicNote(x,y,f){
 e(x,y,3,2,ink);b(x+1,y-10,2,10,ink);b(x+1,y-10,5,4,ink);b(x+2,y-9,3,2,f);b(x+1,y-8,1,7,f);b(x-1,y-1,3,2,f)
}
function banjo(){
 l(-4,6,12,-13,ink,6);l(-3,6,13,-12,'#b35527',3);l(-2,6,13,-12,honey);
 for(let i=0;i<3;i++)b(10+i*2,-14+i*2,2,2,white);
 e(-4,4,10,10,ink);e(-4,4,8,8,'#e58234');e(-4,4,7,7,white);e(-4,4,3,3,'#956032');
 l(-7,8,9,-7,'#c6a36c');l(-9,6,-4,10,dark)
}
function roomFeature(room,w,h){
 let xx=floorX(room,fl((room.slots-1)/2))-room.x*TILE;
 switch(room.kind){
  case 'kitchen':kitchenWall(w,h);break;
  case 'office':
   board(-w+20,-40,26);books(-w+22,-40,19,4);
   box(w-46,-53,25,20,ink);b(w-44,-51,21,16,'#cd7b35');b(w-43,-49,9,10,white);b(w-32,-48,7,12,'#9adcd3');b(w-41,-50,2,2,'#b53d23');b(w-30,-49,2,2,'#bd3b26');
   break;
  case 'gym':
    for(let a of [-w+23,w-37]){
      b(a,-54,4,53,ink);b(a+14,-54,4,53,ink);
      for(let j=0;j<7;j++)board(a,-50+7*j,18,4)
    }
    poly([-11,-53,11,-53,11,-35,0,-30,-11,-35],ink);poly([-9,-51,9,-51,9,-36,0,-32,-9,-36],'#22405f');
    path([-6,-47,-1,-37,4,-47],'#f58b30',3);
    break;
  case 'pool':
    // A single water basin occupies the floor. Only a life ring hangs above it.
    e(0,-41,10,10,ink);e(0,-41,9,9,'#f34d30');b(-3,-50,7,18,white);b(-9,-44,19,7,white);e(0,-41,5,5,ink);e(0,-41,4,4,'#216078');break;
  case 'music':
    for(let s of [-1,1]){let a=s*(w-26);
     for(let i=-2;i<3;i++){b(a+i*4,-h+15,5,h-17,i%2?'#902038':'#b7353f');b(a+i*4,-h+15,1,h-17,'#dc5f44')}
     b(a-8,-30,19,4,honey);b(a-7,-30,17,1,light)
    }
    for(let i=0;i<5;i++)b(-27,-51+i*3,55,1,'#572a25');
    for(let j=0;j<4;j++)musicNote(-18+j*12,-38-j%3*3,light);
    break;
 }
}
function roomEffects(r){
 const x=r.x*TILE,y=r.y*TILE;
 if(!r.kind||r.kind==='den'||r.kind==='theater')return;
 let u=floorX(r,fl((r.slots-1)/2)),d=(r.slots-2)*20;
 if(r.kind==='pool'){
    const radius=d+2;
    box(x-radius-4,y-20,2*radius+9,27,ink,3);
    box(x-radius-2,y-19,2*radius+5,24,'#72aeaf',2);
    b(x-radius,y-18,radius*2+1,21,grad(y-18,21,['#48dbd2','#209ec0','#1b6995']));
    for(let i=-radius;i<=radius;i++){
       let yy=round(sin(i*.15+time*2.7)*1.1+sin(i*.22-time*4)*.7);
       b(x+i,y-17+yy,1,3,'#60e9d6');b(x+i,y-18+yy,1,1,'#c8ffec');
       if(sin(i*.26+time)> .69)b(x+i,y-9+round(sin(i*.08+time)*2),1,1,'#87e6ef');
       if(cos(i*.17-time*2)> .7)b(x+i,y-5+round(sin(i*.16+time)),1,1,'#4cc6d8')
    }
    for(let j=-radius;j<=radius;j+=12){
      let n=min(11,radius-j+1);
      b(x+j,y+1,n,4,'#e5d6a6');b(x+j,y+1,n,1,'#fff5ce');b(x+j,y+4,n,1,'#b9744b')
    }
    const leftFloat=r.furn[0]?.k==='float',rightFloat=r.furn[r.slots-1]?.k==='float';
    if(!(leftFloat&&rightFloat))poolLadder(leftFloat?x+radius-14:x-radius+4,y-15);
    if(!leftFloat&&!rightFloat&&!G.crew.some(h=>h.activity==='pool'&&h.sit&&h.y===r.y&&abs(h.x-r.x)<r.slots)){
      let ux=x+d-10,uy=y-21+sin(time*3);
      e(ux,uy,6,4,ink);e(ux,uy,5,3,'#ffca39');e(ux-3,uy-5,4,4,ink);e(ux-3,uy-5,3,3,'#ffe55e');p(ux-4,uy-6,ink);b(ux-8,uy-4,4,2,'#f98722')
    }
 }
 if(r.kind==='dining')supperTable(u,y-2);
 if(r.kind==='office')desk(u,y-2);
 if(r.kind==='gym'){weight(u,y-10);board(u-17,y-5,35,5)}
 if(r.kind==='music'&&!G.crew.some(h=>h.sit&&(h.activity==='music'||h.activity==='piano')&&h.y===r.y&&h.x===u/TILE)){
   at(u,y,upright)
 }
}


function supperTable(x,y){
 at(x,y,()=>{
   table(0,40);b(-19,-17,39,4,'#ac3230');b(-19,-17,39,1,'#ffdeb6');
   for(let j=-18;j<=17;j+=5)b(j,-16,2,3,'#ffb281');
   e(0,-19,13,3,ink);e(0,-20,12,2,'#fff7d4');
   for(let j of [-8,0,6]){box(j-3,-25,8,6,'#a33e19');b(j-2,-25,6,4,'#ffb02e');b(j-2,-26,6,2,'#ffe688')}
   b(-3,-28,6,3,white);b(-3,-27,6,1,'#ffdb56');
   for(let i=0;i<3;i++){let s=(i*4+time*9)%12;b(i*6-8+sin(s*.68)*2,-29-s,2,2,'#fff5c8b5')}
 })
}
