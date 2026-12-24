// A small walkable cavern in each band. Coordinates are the center of the
// floor. Keep a cavern apart from rooms, the two mysteries and the safe.
const caveDetails=[
 {point:[-39,15],color:'#ade766',wall:['#321b20','#9a5328','#50331d','#192921'],bed:['#386129','#609533','#bbdf58'],
  story:'Nobody planted all this clover. Then again, nobody has checked the bottoms of Pip’s feet.'},
 {point:[37,32],color:'#74ffec',wall:['#18182c','#405274','#28304c','#101b32'],bed:['#136068','#2a9787','#7eefc4'],
  story:'These mushrooms glow just brightly enough to read by. They prefer mysteries.'},
 {point:[-42,55],color:'#f1abff',wall:['#20152d','#805282','#4e315d','#241637'],bed:['#503575','#9957ac','#de98fa'],
  story:'One drop of water, and the whole hollow rings like a little glass bell.'},
 {point:[44,94],color:'#ffc379',wall:['#221624','#945639','#53313a','#36202b'],bed:['#874334','#c8794b','#ffbf75'],
  story:'There was an ocean here once. Homer is still holding out hope for a beach day.'}
];
function caveBlocked(room,q){
 const [l,t,r,b]=bounds(room),u=q.x*TILE,v=q.y*TILE;
 return l<u+126&&r>u-126&&t<v+29&&b>v-123
}
function cavePosition(i){
 const [cx,cy]=caveDetails[i].point;
 const rooms=G.rooms.concat(G.crew.map(h=>h.job?.build).filter(Boolean));
 let best,score=Infinity;
 // Prefer an untouched pocket beyond the central building area. In a mature save search the
 // entire region before considering locations crossed by existing tunnels.
 const depths=[];
 for(let y=7;y<YMAX;y++)if(band(y)===i&&band(y-6)===i)depths.push(y);
 depths.sort((a,b)=>abs(a-cy)-abs(b-cy));
 for(let radius=0;radius<=XMAX+abs(cx);radius++){
   if(radius>score)break;
   for(let y of depths){
     if(radius+2*abs(y-cy)>=score)break;
     for(let x of radius?[cx-radius,cx+radius]:[cx]){
       if(abs(x)>XMAX-7)continue;
       const q={i,x,y,open:false};
       let cost=radius+abs(y-cy)*2;
       if(cost>=score||rooms.some(r=>caveBlocked(r,q))||
          G.sites.some(a=>abs(x-a.x)<15&&abs(y-2-a.y)<10))continue;
       for(let u=x-6;u<=x+6&&cost<score;u++)for(let v=y-6;v<=y+1;v++){
         const k=idx(u,v),n=nodes.get(k);
         if(floor.has(k))cost+=300;
         if(n)cost+=n.t==='safe'?Infinity:n.t==='chest'?160:2
       }
       if(cost<score){best=q;score=cost}
     }
   }
 }
 return best
}
// Caverns share the furniture layout, but remain natural landmarks.
function furnishedSpaces(){return G.rooms.concat((G.caverns||[]).filter(q=>q.open&&q.furn))}
function registerCavern(q){
 q.kind='cavern';q.slots=5;q.furn??=Array(q.slots).fill(null);
 for(let i=-4;i<=4;i++)addFloor(q.x+i,q.y);
 reveal(q.x,q.y-2,9)
}
function setupCaverns(){
 G.caverns??=[];
 for(let i=0;i<4;i++){
   let q=G.caverns.find(a=>a.i===i);
   // Never move a known, furnished or targeted cavern during a save upgrade.
   if(q&&!G.widerValley&&!q.open&&!q.furn?.some(Boolean)&&!seen[idx(q.x,q.y-3)]&&
      abs(q.x)<32&&!G.crew.some(h=>h.job?.cavern===i||h.job?.steps.some(([x,y])=>abs(x-q.x)<=5&&y>=q.y-5&&y<=q.y))){
     const spot=cavePosition(i);if(spot&&abs(spot.x)>abs(q.x))Object.assign(q,spot)
   }
   if(!q){
     q=cavePosition(i);
     if(q)G.caverns.push(q)
   }
   if(q?.open)registerCavern(q)
 }
 G.widerValley=true
}
function discoverCaverns(h){
 for(const q of G.caverns){
   if(q.open||abs(h.x-q.x)>5||h.y<q.y-5||h.y>q.y)continue;
   q.open=true;registerCavern(q);
   // Credit any ordinary caches exposed by the opening only once.
   const before=G.stock.slice();
   for(const n of nodes.values())if(abs(n.x-q.x)<=5&&n.y>=q.y-5&&n.y<=q.y)acquire(n.x,n.y,true,h);
   const gains=G.stock.map((v,j)=>v>before[j]?'+'+(v-before[j])+' '+['acorns','wood','gems'][j]:'').filter(Boolean);
   const small=compactScout(h);
   if(small)pulseSupplies(G.stock.map((v,j)=>v-before[j]));
   else if(gains.length)popup(q.x*TILE,q.y*TILE+33,gains.join(' · '));
   burst(h.x*TILE,h.y*TILE-9,22,caveDetails[q.i].color);
   if(!small||(!lock&&$('toast').hidden))toast(names[h.id]+' found a cavern in '+bands[q.i]+'!',small?2.6:4);
   mapSound('found',h.x*TILE,h.y*TILE-9);save()
 }
}
function cavernAt(x,y){
 return G.caverns.find(q=>q.open&&abs(x-q.x*TILE)<106&&y>=q.y*TILE-108&&y<=q.y*TILE+8)
}
function cavernLabel(q,x,y){
 return abs(x-q.x*TILE)<56&&abs(y-(q.y*TILE-89))<13
}
function cavernRows(){
 return bands.map((name,i)=>{
   const q=G.caverns.find(a=>a.i===i);
   if(!q)return '<div class="row"><b>'+name+'</b><small>Depth '+[0,20,40,80][i]+'</small></div>';
   return '<div class="row cavernRow">'+ic('cavern-'+i)+'<div><h2>'+name+'</h2><small>Depth '+q.y+(q.open?' · '+q.furn.filter(f=>!f).length+' free spots':!q.x?' · Under home':q.x<0?' · West of home':' · East of home')+'</small></div>'+(q.open?act('Furnish','dress'+i):'')+act(q.open?'Visit':'Explore','cave'+i,!q.open)+'</div>'
 }).join('')
}
function visitCavern(q){
 if(!q)return;
 closePanel();const h=directHog(q.x,q.y);
 order(h,q.x,q.y);h.job.cavern=q.i;h.job.settle=true;follow=h.id;
 tool();save();toast(names[h.id]+(q.open?' is on the way to ':' is digging toward ')+bands[q.i]+'.')
}
function arriveCavern(h,i){
 const q=G.caverns.find(a=>a.i===i);
 if(q&&follow===h.id&&h===selectedHog()){
   follow=-1;
   toast(caveDetails[i].story,6);
   // Fit the entire chamber between the HUD and its story. On a short
   // phone, simply centering the floor would put the character under it.
   const top=screenH<511?51:screenW>=590&&screenW<1120?107:72;
   const bottom=($('toast').getBoundingClientRect?.().top||screenH*.77)-7;
   cam.zoom=clamp(min(screenW/254,(bottom-top)/134)/baseScale,.42,1.55);
   sizing();cam.x=q.x*TILE;
   cam.y=q.y*TILE-49+(screenH-top-bottom)/(2*S);camera()
 }
 save()
}
function cavernInfo(q){
 if(!q.open)return;
 const pieces=q.furn.map((f,i)=>f?'<button class="tile" data-go="f'+i+'">'+ic(f.k)+GOODS[f.k][0]+'</button>':'').join('');
 panel(bands[q.i],'<div class="item">'+ic('cavern-'+q.i)+'<div>'+caveDetails[q.i].story+'</div></div>'+
   '<small>Natural cavern · '+q.furn.filter(f=>!f).length+' of 5 spots free</small>'+
   buttons(act('Furnish','add',true),act('Walk here','go'),act('Journal','journal'))+
   (pieces?'<h2>In this cavern</h2><div class="shop">'+pieces+'</div>':''),k=>{
     if(k[0]==='f'){inspect(q,+k.slice(1));return}
     if(k==='add'){furnishRoom(q);return}
     if(k==='journal')journal();else if(k==='go')visitCavern(q);else closePanel()
   })
}
function walkCavern(q,x){
 const dx=clamp(round(x/TILE)-q.x,-4,4);
 walkTo(q.x+dx,q.y)
}


function cavernHint(x,y){
 const q=cavernAt(x,y);
 return q?(cavernLabel(q,x,y)?bands[q.i]:'Walk here'):''
}
// The caves are painted once at sprite resolution. Moving creatures, drifting
// motes and reflected light are separate from the stone and foliage.
function cloverSprig(x,y,size,sign=1){
 at(x,y,()=>{
   const n=size>=8?4:size>=5?3:2,k=n-1;
   path([0,1,3,n+5,2,n*3+3],'#142d20',2);
   path([0,1,3,n+5,2,n*3+3],'#94c63b');
   for(let i of [-1,1])for(let j of [-1,1]){
     const a=i*(n-1),v=j*(n-1);
     for(let u of [-1,1]){e(a+u,v-u*i*j,n,n,'#153c29');e(a+u,v-u*i*j,k,k,j<0?'#99d538':'#48a039')}
     l(0,0,a+i,v+j,'#cbee51');b(a-1,v-k,2,1,'#d5f868')
   }
   p(0,0,light)
 },sign)
}
function blossom(x,y,sz,pink=true){
 at(x,y,()=>{
   for(let n=0;n<5;n++){
     const a=n*TAU/5;
     e(sz*cos(a),sz*sin(a),sz-1,sz-1,pink?'#d84870':'#ffca68');
     e(sz*cos(a),sz*sin(a)-1,sz-1,sz-2,pink?'#ff9aaa':'#fff6c8')
   }
   e(0,0,sz-1,sz-1,honey);p(-1,-1,white)
 })
}
function capBell(x,y,r,s,kind=0){
 const palettes=[['#172958','#256ba2','#1dcedb','#adfff3'],['#38215d','#8c42ab','#de81eb','#ffe9fa'],['#073844','#127571','#4fe6b6','#eaffe0']];
 const [shadow,rim,cap,lit]=palettes[kind],h=round(r*.62),w=max(2,round(r*.23));
 at(x,y,()=>{
   glow(0,-s,round(r*1.9),cap+'46');
   poly([-w-2,1,-w,-s,w,-s,w+1,-8,w+3,1],shadow);
   poly([-w,0,-w+1,-s,w-1,-s,w+1,0],rim);
   b(-w+1,-s,w,s-3,cap);l(-w+1,-s+4,-w+1,-4,lit);
   e(0,-s+fl(s*.4),w+2,2,cap);b(-w,-s+fl(s*.4)-1,2*w,1,lit);
   e(0,-s,r+1,h,shadow);e(0,-s,r,h-1,rim);
   e(0,-s+1,r+2,fl(h*.62)+1,shadow);
   e(0,-s+1,r+1,fl(h*.55),rim);
   e(-1,-s-2,r-2,h-3,cap);e(-fl(r*.3),-s-fl(h*.52),fl(r*.36),max(1,fl(h*.19)),lit);
   e(0,-s+3,r-1,max(1,fl(h*.3)),cap);
   for(let j=-3;j<=3;j++)l(j,-s+3,j*r*.28,-s+1,lit);
   for(const [u,v,k] of [[-.62,-.23,.12],[-.16,-.38,.17],[.26,-.62,.09],[.58,-.28,.16],[.13,-.16,.07]]){
     e(r*u,-s+v*h,max(1,fl(r*k)),max(1,fl(r*k*.86)),lit);p(r*u,-s+v*h,white)
   }
   path([1-r,-s,1-round(.6*r),-s-1,0,-s-2,r*.64,-s-1,r-1,-s],lit)
 })
}
function spiralShell(x,y,rad){
 const scale=rad/22;let px=0,py=0;
 at(x,y,()=>{
   e(0,0,rad+2,rad+1,'#462330');e(0,-1,rad,rad,'#9e6047');e(0,-1,rad-2,rad-2,'#593139');
   for(let j=0;j<=92;j++){
     const a=.166*j,r=rad*.89*Math.pow(j/92,1.6),u=round(r*cos(a)),v=round(r*sin(a));
     l(px,py,u,v,'#b96f46',max(2,round(scale*5)));l(px,py,u,v,'#ffcf81',max(1,round(scale*2)));
     if(j>50&&j%2===0){
       const dx=round(r*.6*cos(a+.12)),dy=round(r*.6*sin(a+.12));
       l(dx,dy,u,v,'#dd975e',max(1,round(scale*2)));p(u,v,'#fff1c3')
     }
     px=u;py=v
   }
   e(0,0,2,2,'#ffce8b');p(-1,0,white);
   for(let j=0;j<26;j++){
     const a=.24*j,x=(rad-1)*cos(a),y=(rad-1)*sin(a)-1;
     b(x,y,2,1,'#ffe2a2')
   }
 })
}
function caveMark(i){
 const q=caveDetails[i];
 e(0,1,23,22,ink);e(0,0,22,22,q.wall[1]);e(0,0,20,20,q.wall[3]);
 glow(0,1,19,q.color+'44');
 if(i===0){cloverSprig(-3,-3,10);cloverSprig(6,4,4,-1);blossom(8,-5,3)}
 if(i===1){capBell(-3,10,11,16,0);capBell(7,12,7,8,1)}
 if(i===2){shard(-5,11,1.1,-.39,1);shard(0,11,1.55,.14,1);shard(6,13,.95,.43,1)}
 if(i===3)spiralShell(0,0,15);
 star(13,-13,q.color,3)
}
function rootGrotto(r){
 // A small shaft of sunlight below a tangled root ceiling.
 glow(-39,-55,51,'#e4d95434');glow(74,-24,32,'#a9fe5040');
 for(const x of [-29,-18,36,44]){
   poly([x,-89,x+4,-89,x-27,-4,x-43,-4],'#fed86c12')
 }
 for(let j=0;j<7;j++){
   const x=r.n(-86,86),y=r.n(-83,-76),d=r.pick([-1,1]);
   path([x,y,x+3*d,-66,x,-52,x+6*d,-43],'#4d371e',4);
   path([x,y,x+3*d,-66,x,-52,x+6*d,-43],'#886431',2);
   path([x,-62,x-6*d,-55,x-8*d,-49],'#986232')
 }
 for(let s of [-1,1]){
   for(let j=0;j<5;j++){
     const x=s*(52+j*8),len=r.n(7,38),y=-81+fl(j*j*.6);
     for(let k=0;k<len;k++){
       const u=x+round(3*sin(k*.15));
       b(u,y+k,1,2,'#588f30');if(k%5===2)leaf(u,y+k,(k%2?1:-1),'#488331')
     }
     if(j%2)blossom(x+round(3*sin(len*.15)),y+len,3)
   }
 }
 for(let j=0;j<31;j++){
   const x=r.n(-93,93),y=r.n(-15,-7);
   e(x,y,r.n(6,13),r.n(6,11),'#305a27');leaf(x,y,1)
 }
 for(const [x,y,n] of [[-83,-21,6],[-62,-36,9],[-50,-19,6],[-25,-13,5],[2,-16,6],[27,-19,7],[58,-31,9],[69,-19,7],[85,-27,6]]){
   path([x,y+4,x+3,-7,x+1,0],'#759829',2);cloverSprig(x,y,n,x<0?1:-1)
 }
 for(let x of [-88,-69,-41,-9,16,41,76]){
   const y=r.n(-22,-8);b(x,y,1,-y,'#96b034');blossom(x,y,r.n(2,4),x%2===0)
 }
}
function capGrotto(r){
 for(let j=0;j<21;j++){
   const x=r.n(-87,87),y=r.n(-35,-13),n=r.n(4,12);
   b(x,y,3,-y,'#1d4859');e(x,y,n,fl(n*.64),'#1b4254');e(x,y+2,n+1,1,'#2b7679')
 }
 for(let d of [-1,1]){
   for(let j=0;j<7;j++){
     const x=d*(83-j*8),y=-75+fl(j*.3),length=r.n(5,31);
     b(x,y,1,length,'#347b86');
     e(x,y+length,2,3,'#39cdc9');p(x,y+length,white);glow(x,y+length,7,'#68fff845')
   }
 }
 for(let args of [[-83,-7,12,35,1],[-59,-7,22,48,0],[-33,-8,13,18,2],[-76,-3,16,23,2],[-48,-5,9,13,1],[32,-6,10,32,1],[61,-5,23,43,2],[81,-5,12,25,0],[49,-4,12,16,0],[68,-2,8,10,1],[-9,-7,7,8,0]]){
   capBell(...args)
 }
}
function crystalGrotto(r){
 glow(-65,-36,44,'#ee74fa59');glow(58,-27,46,'#9767ff7d');
 for(let d of [-1,1]){
   for(let i=0;i<11;i++)shard(d*r.n(32,82),-9,r.n(9,24)/10,d*r.n(-4,6)/10,1);
   for(let j=0;j<6;j++)at(d*(42+j*7),-78+j*2,()=>{c.scale(1,-1);shard(0,0,r.n(7,15)/10,.14*d,1)})
 }
 for(let [x,y,n,t] of [[-79,-8,1.9,-.4],[-61,-10,3.34,.18],[-42,-8,2.14,.58],[-73,-5,1.55,.41],[46,-6,2.93,.27],[78,-8,2.11,.36],[64,-8,1.88,-.47],[38,-7,1.37,-.45]])shard(x,y,n,t,1);
 e(0,-9,55,7,'#201a43');e(0,-9,51,6,'#37518d');
 for(let j=0;j<28;j++)b(r.n(-39,36),r.n(-12,-5),r.n(3,11),1,r.pick(['#dd92ed','#72d8dd','#7281c2','#6855b2']));
 for(let d of [-1,1])for(let i=0;i<5;i++)shard(d*(39+i*9),-2,r.n(6,11)/10,d*.37,1)
}
function fossilGrotto(r){
 for(let j=0;j<9;j++){
   const y=-69+8*j;
   for(let x=-91;x<=91;x++){
     const y1=y+round(sin(x*.061+j*.3)*3+x*.037);
     b(x,y1,1,5,j%2?'#653939':'#573338');b(x,y1,1,1,'#9c5841')
   }
 }
 for(let d of [-1,1]){
   const x=d*72;
   path([x,-14,x+d*4,-24,x,-39,x+4,-47],'#cb8659',2);
   for(let j=0;j<8;j++){
     const u=round(x+sin(j*.66)*3*d),v=-16-4*j;
     for(let s of [-1,1])l(u,v,u+s*(8-j),v-5,'#d38c58',2)
   }
 }
 spiralShell(-39,-39,27);spiralShell(-78,-14,10);
 // A fish in profile, preserved in the sandstone.
 at(31,-44,()=>{
   const bone='#f2ba74',edge='#814132';
   poly([14,1,28,-9,26,2,28,10],edge);poly([17,1,26,-6,24,2,26,8],bone);
   for(let i=-3;i<=3;i++){
     const x=i*4,v=10-abs(i)*2;
     path([x+3,-v,x,0,x+3,v],edge,4);path([x+3,-v,x,0,x+3,v],bone,2)
   }
   l(-14,0,18,0,edge,5);l(-14,1,18,1,'#ffdb91',2);
   poly([-30,2,-23,-9,-13,-8,-17,1,-12,8,-22,8],edge);
   poly([-28,1,-22,-7,-15,-7,-19,2,-15,6,-22,6],bone);
   e(-22,-2,3,3,'#5a322e');b(-27,3,5,1,'#854033')
 });
 for(let i=0;i<3;i++)spiralShell(23+i*15,-12-(i%2)*4,6+i)
}

const cavePaintings=[];
function paintCave(i){
 const {wall,bed}=caveDetails[i],r=rng(721+i*112);
 for(let j=0;j<4;j++)shape(0,0,106,107,6-j*4,wall[j],821+i);
 for(let j=0;j<180;j++){
   const x=r.n(-93,93),y=r.n(-79,-3);
   if(abs(x)>73&&y< -70)continue;
   b(x,y,r.n(1,4),r.n(1,2),r.pick(['#ffde9a14','#17173442']))
 }
 for(let d of [-1,1]){
    for(let j=0;j<12;j++)peb(d*96,-6-j*5,r.n(4,8),wall.slice(1).reverse());
    for(let j=0;j<8;j++){
      const x=d*(36+8*j),y=-90+round(.38*j*j),len=r.n(8,21);
      poly([x-6,y,x-1,y+len,x+5,y+1],wall[2]);l(x-4,y+4,x-1,y+len-4,wall[1])
    }
 }
 const interior=[rootGrotto,capGrotto,crystalGrotto,fossilGrotto][i];
 interior(r);
 for(let x=-95;x<96;x+=4){
   const y=fl(sin(x*.077)*2);
   peb(x,y+1,r.n(4,7),bed);
   b(x-2,y-3,r.n(2,4),1,bed[2]);
   if(i<2&&r()>.24)leaf(x,y-2,r.pick([-1,1]),bed[1])
 }
 for(let j=0;j<40;j++)b(r.n(-90,90),r.n(-1,4),r.n(2,7),1,r.pick([bed[1],bed[2],wall[1]]))
}
function caveLights(i){
 const hue=caveDetails[i].color;
 const t=time;
 for(let j=0;j<(i===1?27:14);j++){
   const x=(j*47)%176-88+round(4*sin(j*7+t*.9));
   const y=-10-((j*29+t*(3+j%3))%63),bright=sin(t*2+j*31);
   if(bright<-.37)continue;
   if(i===1||bright>.78)glow(x,y,5,hue+'44');
   if(bright>.92)star(x,y,light,2);
   else b(x,y,1,1,bright>.45?light:hue)
 }
 if(i===0){
   // A very small, determined snail.
   const x=round(43*sin(t*.21)),d=cos(t*.21)<0?-1:1;
   at(x,-5+sin(x*.08),()=>{
     box(-6,-3,14,4,ink);b(-5,-2,12,2,'#d39d62');
     e(-1,-5,5,5,ink);e(-1,-5,4,4,'#d67639');path([1,-3,-3,-3,-3,-7,0,-7,0,-5],'#ffe078');
     b(5,-5,3,4,'#d39d62');l(6,-5,8,-8,ink);b(8,-8,2,2,white);p(9,-7,ink)
   },d)
 }else if(i===1){
   for(let [x,y] of [[-59,-54],[61,-47],[-76,-25],[49,-20]]){
     glow(x,y,round(20+6*sin(t*2+x)),'#70ffff26')
   }
 }else if(i===2){
   const u=(t*.49)%1;
   if(u<.67){const y=-78+69*(u/.67)**2;e(14,y,1,2,'#7efffc');p(14,y,white)}
   else {const r=round((u-.67)*36);l(14-r,-10,14+r,-10,white);l(14-r+1,-8,14+r-1,-8,'#81ebff')}
   for(let [x,y] of [[-55,-61],[52,-51],[-34,-30],[72,-29]])if(sin(t*3+x)>.34)star(x,y,white,round(3*sin(t*3+x)))
 }
}
function drawCaverns(){
 for(const q of G.caverns){
   const x=q.x*TILE,y=q.y*TILE,i=q.i;
   if(!onScreen(x,y-49,124))continue;
   if(!q.open){
     if(seen[idx(q.x,q.y-3)]>12){
       glow(x,y-47,30,caveDetails[i].color+'36');star(x,y-47,caveDetails[i].color,3+round(sin(time*2)))
     }
     continue
   }
   const layer=cavePaintings[i]??=paint(canvas(236,136),()=>at(118,117,()=>paintCave(i)));
   c.drawImage(layer,x-118,y-117);
   at(x,y,()=>{
     caveLights(i);
     plaque(0,-89,bands[i],i===1?103:96,caveDetails[i].wall[3])
   });
   drawFurnishings(q);nearby.push(q)
 }
}
