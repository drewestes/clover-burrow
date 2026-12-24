function icon(a,key=a.dataset.i){
 if(key.startsWith('wear-')||key.startsWith('hog')){
    const [,n,s]=key.split('-'),id=n===undefined?+key.slice(3):+n;
    a.width=54;a.height=54;paint(a,()=>at(27,50,()=>hog(id,'idle',0,false,true,fitting(id,s))));return
 }
 if(key.startsWith('cavern-')){a.width=a.height=50;paint(a,()=>at(25,25,()=>caveMark(+key.slice(7))));return}
 if(key==='fox'){a.width=a.height=40;paint(a,()=>at(20,23,()=>foxFace()));return}
 if(key.startsWith('wing-')||key==='butterfly'){
    const hue=key==='butterfly'?G.pets.find(p=>p.k===key)?.hue:+key.slice(5);
    a.width=a.height=24;paint(a,()=>at(12,19,()=>petSprite('butterfly',.09,hue)));return
 }
 if(key==='worm'||key==='cicada'){a.width=a.height=28;paint(a,()=>at(14,21,()=>petSprite(key,.3)));return}
 if(key==='christmas'){a.width=a.height=58;paint(a,()=>furn('christmas',29,55));return}
 if(key==='burrito'||key==='plantains'){a.width=a.height=40;paint(a,()=>at(20,25,()=>casitaPlate(key)));return}
 if(key==='paper'){a.width=a.height=44;paint(a,()=>at(21,37,()=>redBook(1)));return}
 if(key==='chest'){a.width=a.height=42;paint(a,()=>terrainNode('chest',21,22));return}
 if(key==='note'){a.width=a.height=24;paint(a,()=>{path([6,17,6,5,19,2,19,14],ink,3);e(4,18,4,3,ink);e(17,15,4,3,ink);l(7,8,19,5,ink,2);b(3,17,3,1,'#c77938');b(16,14,3,1,'#c77938')});return}
 if(key.startsWith('yard-')){a.width=a.height=54;paint(a,()=>at(27,50,()=>yardPiece(key.slice(5))));return}
 if(key==='piano'){a.width=a.height=48;paint(a,()=>at(24,41,upright));return}
 if(key.startsWith('room-')){roomIcon(a,key.slice(5));return}
 let size=['dig','fill','compass','family','room'].includes(key)?32:GOODS[key]||key.startsWith('hog')?48:24;
 a.width=size;a.height=size;a.dataset.i=key;
 paint(a,()=>at(size/2,size/2,()=>{
   if(GOODS[key]){furn(key,0,21);return}
   switch(key){
   case 'nut': itemAcorn(0,2);leaf(2,-7,-1);break;
   case 'wood':at(0,0,()=>{c.scale(.93,.93);wood(0,0)});break;
   case 'gem':shard(-3,10,1.04,.32);break;
   case 'heart': c.scale(1.68,1.68);heart(0,1);break;
   case 'sun':
    for(let j=0;j<8;j++){let x=cos(j*TAU/8),y=sin(j*TAU/8);l(x*8-1,y*8-1,x*10-1,y*10-1,'#a04a1e',3);l(x*8,y*8,x*10,y*10,'#ffba26')}
    e(0,0,7,7,'#a04a1e');e(0,0,6,6,'#ff9a11');e(-1,-1,5,5,'#ffdf24');b(-4,-4,4,2,white);break;
   case 'moon':e(-1,0,9,9,ink);e(-1,0,8,8,'#feb830');e(3,-4,7,7,'#fce198');star(5,-4,'#ea7e31',2);break;
   case 'gear':
    for(let i=0;i<8;i++){let x=cos(i*TAU/8),y=sin(i*TAU/8);box(x*8-2,y*8-2,5,5,ink,1)}
    e(0,0,8,8,ink);e(0,0,6,6,'#75422a');e(0,0,4,4,ink);e(0,0,3,3,'#ffe198');break;
   case 'expand':
    for(let i of [-1,1])for(let j of [-1,1]){path([i*4-1,j*9-1,i*9-1,j*9-1,i*9-1,j*4-1],light,3);l(i*4-1,j*4-1,i*8-1,j*8-1,light,3)}break;
   case 'pause':for(let x of [-7,2]){box(x,-8,6,16,ink);b(x+2,-6,2,10,'#734026')}break;
   case 'play':poly([-6,-9,9,0,-6,9],ink);break;
   case 'plus':case 'minus':
    box(-9,-2,19,5,ink);b(-8,-1,17,2,'#70391e');if(key==='plus'){box(-2,-9,5,19,ink);b(-1,-8,2,16,'#70391e');b(-7,-1,14,2,'#70391e')}break;
   case 'home':
    box(-8,-1,17,11,ink);b(-6,-2,13,10,'#dc7f32');poly([-10,-1,0,-10,10,-1,10,2,0,-5,-10,2],ink);
    poly([-8,-1,0,-8,8,-1,0,-5],'#e35328');box(-3,2,7,8,ink,2);p(1,6,honey);break;
   case 'book':
    box(-9,-8,19,19,ink,2);box(-8,-7,16,16,'#f9be5b');b(-6,6,13,2,white);box(-9,-10,19,17,ink,2);b(-7,-9,15,14,'#b24227');b(-6,-8,2,13,'#ed7541');b(-4,-9,1,14,'#722721');b(-3,-8,10,1,'#e1642a');b(-3,6,3,5,'#429659');
    e(2,-1,3,2,'#ffcd60');for(let i of [-1,0,1])b(1+3*i,-5+abs(i),2,2,'#ffdf86');break;
   case 'fill':
    // A raised tipper body, chunky wheels and a trail of loose soil.
    poly([-12,-4,-2,-15,5,-10,-6,3],ink);poly([-10,-4,-2,-12,2,-10,-6,0],'#e06c22');
    l(-10,-4,-2,-12,'#ffdd63',2);l(-6,-3,0,-9,'#ffaf31',2);
    box(-9,1,24,9,ink,2);b(-7,3,20,4,'#e26725');b(-6,3,19,1,'#ffce50');
    box(3,-7,10,13,ink,2);b(5,-5,6,9,'#ffad26');b(6,-4,5,5,ink);b(7,-3,4,3,'#79d8ea');b(7,-3,2,2,white);
    box(11,1,5,7,ink);b(12,3,2,3,honey);b(13,3,2,2,white);
    for(const x of [-5,9]){e(x,9,5,5,ink);e(x,9,3,3,'#505063');e(x,9,2,2,'#ece6c2');p(x,9,'#665348')}
    for(const [x,y] of [[-12,-1],[-14,4],[-11,7],[-14,11]]){e(x,y,2,2,ink);b(x-1,y-1,3,2,'#be6631');p(x-1,y-1,'#ffb345')}
    break;
   case 'dig':
    l(-7,3,6,-10,ink,6);l(-6,4,7,-9,'#a94f22',4);l(-6,4,7,-9,'#ee9842',2);
    poly([1,-9,7,-15,14,-8,8,-2,3,-3],ink);poly([3,-9,7,-13,12,-8,8,-4,5,-5],'#c45c2b');l(7,-12,11,-8,'#ffad41',2);poly([5,-9,7,-10,10,-7,8,-5,6,-6],ink);
    poly([-13,3,-8,-2,2,8,-3,13,-14,14],ink);poly([-12,4,-8,0,0,8,-4,12,-13,13],'#657581');poly([-11,4,-8,0,-3,5,-12,12],'#c4d3d3');l(-11,5,-11,9,white);l(-8,1,-4,5,'#f6f5db',2);l(-7,5,-5,3,ink,3);l(-6,5,-3,2,'#efa846');break;
   case 'room':
    box(-14,-3,29,16,ink,2);e(0,-3,14,10,ink);e(0,-3,12,9,'#b46528');b(-12,-3,25,14,'#985025');e(0,-2,9,7,ink);b(-9,-1,19,12,ink);e(0,-1,7,6,'#6d3420');b(-7,-1,15,11,'#6d3420');
    for(let x of [-12,9]){b(x,0,4,11,'#dea049');b(x,0,1,11,'#ffca65')}
    b(-13,-4,27,4,'#71301e');b(-12,-4,25,2,'#febc53');at(0,-3,()=>{c.scale(.73,.73);lantern(0,0,0)});for(let i=-10;i<=10;i+=4){e(i,-12+abs(i)*.28,3,2,'#405728');e(i,-13+abs(i)*.28,3,1,'#91bb37')}break;
   case 'compass':
    e(0,-12,4,4,ink);e(0,-12,2,2,honey);e(0,1,13,13,ink);e(0,1,11,11,'#b76223');e(0,0,11,11,'#fbae29');e(0,0,10,10,'#ffe080');e(0,0,9,9,ink);e(0,0,8,8,'#89d0cb');e(0,0,7,7,'#f8f4d3');
    for(let i of [-1,1]){b(7*i-1,-1,2,3,dark);b(-1,7*i-1,3,2,dark)}
    poly([-7,7,-2,-2,7,-7,2,2],ink);poly([-5,5,-2,-1,1,2],'#34859c');poly([5,-5,-1,-2,2,1],'#e73922');e(0,0,1,1,ink);break;
   case 'family':at(0,18,()=>{c.scale(.93,.93);face(0,false,true)});break;
   }
 }))
}
function icons(el){el.querySelectorAll('canvas[data-i]').forEach(a=>icon(a))}
const ic=key=>'<canvas class="i" data-i="'+key+'"></canvas>';
function counters(){
 let val=[...G.stock,comfort()];val.forEach((v,i)=>{let s=v<1000?''+v:(Math.floor(v/100)/10)+'k';if($('c'+i).textContent!==s)$('c'+i).textContent=s});
 const day=String(1+fl(G.t/300)),note=percent()+'% explored';
 if($('num').textContent!==day)$('num').textContent=day;
 if($('mapText').textContent!==note)$('mapText').textContent=note;
 let skyKey=night()>.52?'moon':'sun';if(skyKey!==$('sun').dataset.i)icon($('sun'),skyKey);
 syncSelection()
}
let localMap,lockedMap,mapSnapshot='';
function miniMap(big=false){
 const el=$(big?'bigMap':'mini');if(!el)return;
 const {x,y,w,h}=view;
 const sw=big?241:clamp(max(60,w/TILE*1.72,h/TILE*2.45),60,241),sh=sw*129/241;
 let sx=big?-120.5:clamp(cam.x/TILE-sw/2,-120.5,120.5-sw),sy=big?-.5:clamp(cam.y/TILE-sh/2,-6,YMAX+.5-sh);
 if(!big){
  if(lockedMap){sx=lockedMap.sx;sy=lockedMap.sy}
  localMap={sx,sy,sw,sh};
  const key=[x,y,w,h,sx,sy,terrainStamp,seenCount,G.paths.length,nodes.size,horizon.left,horizon.right,roadsideEdge(),G.sights.length,
    ...G.crew.map(a=>idx(a.x,a.y)),...G.sites.map(a=>a.done?2:a.seen?1:0),...G.caverns.map(q=>+q.open)].join('|');
  if(key===mapSnapshot)return;
  mapSnapshot=key
 }
 const scale=241/sw,X=u=>round((u-sx)*scale),Y=v=>round((v-sy)*scale);
 paint(el,()=>{
   b(0,0,241,129,'#2f1e2a');
   let rr=rng(3145);
   for(let i=0;i<176;i++)b(rr.n(0,240),rr.n(0,128),rr.n(1,3),rr.n(1,2),rr.pick(['#241624','#402434','#352333']));
   b(-1,0,244,max(0,Y(0)),'#83c6cb');
   if(sy<=0){
      let base=Y(0);
      for(let i=-1;i<242;i+=3){e(i,base-1,4,rr.n(2,5),'#528631');b(i,base-1,3,2,'#b6cd33')}
      for(let i=-120;i<120;i+=13){let u=X(i);if(abs(i)<4)continue;let t=rr.n(6,13);b(u,base-6,2,6,'#6b3e21');e(u,base-t,5,6,'#296140');e(u-1,base-t-2,5,5,'#4c9836');e(u-2,base-t-4,3,3,'#84c432')}
   }
   c.save();c.beginPath();c.rect(0,max(0,Y(0)),241,129);c.clip();
   for(let i=max(-XMAX,fl(sx));i<=min(XMAX,sx+sw);i++)for(let j=max(0,fl(sy));j<=min(YMAX,sy+sh);j++){
      let n=idx(i,j);if(!seen[n])continue;
      b(X(i-.5),Y(j-.5),Math.ceil(scale),Math.ceil(scale),seen[n]>176?'#814629':seen[n]>80?'#5c3227':'#472531')
   }
   for(let [u,v,a,j] of G.paths){
     let xx=X(u/TILE),yy=Y(v/TILE-.6);if(xx< -10||yy< -10||xx>251||yy>139)continue;
     l(xx-2,yy-2,X(a/TILE)-2,Y(j/TILE-.6)-2,'#331d24',big?2:5);l(xx-1,yy-1,X(a/TILE)-1,Y(j/TILE-.6)-1,'#f8af4b',big?1:3)
   }
   for(let r of G.rooms){
      let u=X(r.x),v=Y(r.y-1.6),rx=round(r.slots*scale),ry=round(2*scale);
      box(u-rx-1,v-ry-1,2*rx+2,2*ry+2,'#3e1c1c',2);box(u-rx,v-ry,2*rx,2*ry,'#e57a28',2);box(u-rx+2,v-ry+1,2*rx-4,2*ry-3,'#ffcc68');
   }
   for(let [i,n] of nodes)if(seen[i]>90){let f=n.t==='chest'||n.t==='safe'?'#ffe652':['gem','coral','purple'].includes(n.t)?'#64e5e4':'#df8852';e(X(n.x),Y(n.y),big?1:2,big?1:2,f)}
   for(const q of G.caverns)if(q.open){
     const u=X(q.x),v=Y(q.y-2.3),r=round(scale*5);
     e(u,v,r,r*.54,'#28192c');e(u,v,r-1,r*.54-1,caveDetails[q.i].color);e(u,v,r-2,r*.54-2,'#39233c');
     star(u,v,caveDetails[q.i].color,big?2:4)
   }
   for(let a of G.sites||[])if(a.seen)star(X(a.x),Y(a.y),a.done?'#91f7c4':light,big?3:5);
   for(let h of G.crew){let u=X(h.x),v=Y(h.y-1);e(u,v,big?1:3,big?1:3,ink);e(u,v,big?1:2,big?1:2,scarf[h.id][1]);p(u,v,white)}
   c.restore();
   if(sy<=0){
     let y0=max(3,Y(0)-2);
     const left=X(horizon.left/TILE),right=X(horizon.right/TILE);
     const gap=roadsideEdge()>L?max(0,X(roadsideEdge()/TILE)):0;
     if(left>gap)b(gap,0,left-gap,Y(0)+2,'#494055');
     if(right<241)b(right,0,241-right,Y(0)+2,'#494055');
     if(!beyondHome(BANK*TILE))b(X(BANK),max(0,y0-6),241-X(BANK),10,'#43c4eb');
     for(let [x] of walks)if(!beyondHome(x*TILE))star(X(x),y0,G.sights.includes(x)?'#ffe440':'#8bf9ff',big?1:2);
     let shopX=X(CUSTOMER+2);box(shopX-2,y0-3,5,5,ink);b(shopX-1,y0-2,3,3,'#ff8938');
     for(let h of G.crew)if(h.out&&h.y===0){let u=X(h.x);e(u,y0,3,3,ink);e(u,y0,2,2,scarf[h.id][1]);p(u,y0,white)}
   }
   let a=X(x/TILE),m=max(1,Y(y/TILE)),cw=round(w/TILE*scale),ch=max(2,Y((y+h)/TILE)-m);
   c.strokeStyle='#2f1b21af';c.lineWidth=big?2:4;c.strokeRect(a,m,cw,ch);c.strokeStyle='#fff7ca';c.lineWidth=big?1:2;c.strokeRect(a,m,cw,ch);
 })
}
