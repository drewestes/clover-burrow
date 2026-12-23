// The meadow and soil are drawn in strips, with repeatable detail at every zoom.
const TILE=20, XMAX=120,YMAX=128,L= -(XMAX+1)*TILE,R=-L,D=(YMAX+1)*TILE;
const grass=['#183e34','#316139','#53962d','#87bb2b','#b5d935','#e6f760'];
function cloud(x,y,r,s=1){
  at(x,y,()=>{
    c.scale(s,s);
    let parts=[[-28,3,14,6],[-18,0,12,11],[-4,-4,15,15],[8,-1,13,10],[21,3,14,7],[31,6,10,4]];
    for(let a of parts)e(...a,'#c4ede7');
    for(let [a,b,w,h] of parts)e(a,b-2,w-1,h-1,'#ffffed');
    b(-36,8,70,2,'#b6eae7');b(-46,10,19,1,'#fbfff2');b(39,7,8,2,'#f8fff6')
  })
}
function bush(x,y,w,h,r,col=grass,detail=1){
  let dots=[];
  for(let j=0;j<w*1.7;j++){
    let a=r()*TAU,d=.85*Math.sqrt(r()),u=round(x+cos(a)*d*w),v=round(y+sin(a)*d*h),n=r.n(3,6);
    dots.push([u,v,n])
  }
  e(x,y,w-2,h-1,col[0]);dots.sort((a,b)=>a[1]-b[1]);
  for(let [u,v,n] of dots)e(u,v,n+1,n+1,col[0]);
  for(let [u,v,n] of dots){
    const step=clamp(fl((y-v-h*.25)/h*2.4+r()*1.45+1.6),1,4);
    e(u,v,n,n-1,col[step]);e(u-1,v-2,n-1,n-2,col[min(5,step+1)]);
  }
  if(!detail)return;
  for(let i=0;i<w*h*.35;i++){
    let a=r()*TAU,d=Math.sqrt(r()),u=round(x+cos(a)*w*d),v=round(y+sin(a)*h*d),n=clamp(fl((y-v)/h*1.9+r()*3.6+1),0,5);
    b(u,v,2,1,col[n]);b(u+1,v-1,2,1,col[n]);if(r()<.27)b(u-2,v-1,2,2,col[min(5,n+1)])
  }
}
function tree(r){
    const q=['#163e37','#195737','#27773a','#45952b','#7ab727','#b2d829'];
    bush(-20,-95,62,38,r,q);
    bush(42,-103,56,40,r,q);
    let outline=[-38,0,-17,-15,-14,-34,-18,-58,-44,-84,-34,-85,-13,-70,-16,-98,7,-91,8,-59,32,-71,48,-92,51,-83,33,-58,14,-46,11,-29,20,-10,39,0];
    poly(outline,'#39212a');poly([-32,-1,-11,-18,-13,-58,-37,-80,-15,-66,-10,-85,5,-82,6,-54,31,-68,43,-79,30,-60,10,-45,9,-25,15,-11,30,-1],'#683520');
    poly([-9,-1,-4,-27,-6,-42,-17,-63,-6,-57,3,-68,2,-47,14,-51,7,-41,5,-20,12,-3],'#9b5327');
    for(let j=0;j<26;j++){
      let u=r.n(-12,7),v=r.n(-67,-8),s=r.n(-4,5);
      path([u,v,u+s,v-8,u+s-1,v-14],r.pick(['#472629','#854323','#aa5726','#c57836']),r.n(1,2));
    }
    path([2,-33,4,-27,2,-16,7,-7,18,-2],'#d28a37',3);path([-6,-25,-10,-9,-22,-2],'#b16c32',2);
    e(-2,-36,6,10,'#512520');e(-2,-35,4,8,'#834425');e(-2,-34,3,6,'#422123');b(-1,-37,2,5,'#673023');
    bush(-42,-74,35,23,r,q);bush(-9,-84,33,22,r,q);bush(38,-83,40,18,r,q);bush(66,-88,21,17,r,q);
    for(let i of [-37,50,58])vine(i,-70,r.n(8,29),r)
}
// Draw whole sprites before resizing them. Scaling individual pixel rows
// leaves hairline gaps in the canopy that let the sky show through.
const treetops=new Map();
function trailTree(j){
  if(!treetops.has(j)){
    const t=rng(seed(j,53)),scale=abs(j)===1?1.04:t.n(7,12)/10;
    const sprite=paint(canvas(208,164),()=>at(96,156,()=>tree(t)));
    treetops.set(j,{sprite,scale})
  }
  const {sprite,scale}=treetops.get(j);
  at(j===1?320:j*260,1,()=>{
    c.imageSmoothingEnabled=false;
    c.drawImage(sprite,-round(96*scale),-round(156*scale),round(208*scale),round(164*scale))
  },j<0?1:-1)
}
function vine(x,y,h,r){
  let xx=x;
  for(let i=0;i<h;i++){
    if(i%4===0)xx+=r.n(-1,1);
    b(xx,y+i,2,2,'#424323');
    if((i%4)===0){let s=i%8?1:-1;b(xx+s*2-1,y+i,4,3,'#274222');b(xx+s*2-1,y+i,3,2,r.pick(['#638a22','#7ca129','#4e7226']));p(xx+s*3,y+i+2,'#b6c634')}
  }
}
function flowers(x,y,r){
 let f=r.pick(['#fffad6','#ffe750','#fff6c4','#ffaac9','#fd7146']),h=r.n(4,10);
 b(x,y-h,1,h,'#376c28');l(x,y-3,x-2,y-5,'#5f9f29',2);
 y-=h;b(x-2,y-1,5,2,f);b(x-1,y-2,2,5,f);b(x-1,y-1,2,2,'#ffad20')
}
function gline(x){return round(1.4*sin(x/19)+.8*sin(x/8)+sin(x/45))}
function skyStrip(x0,w){
  let r=rng(seed(x0,1)),x1=x0+w;
  mountain(x0,x1);
  for(let i=fl((x0-100)/45);i<(x1+100)/45;i++){
    let t=rng(seed(i,4)),x=i*45+t.n(-9,8);
    if(i%5!==0&&abs(x)>70)bush(x,-9,t.n(19,37),t.n(9,24),t,['#2b8050','#499c55','#5eaf46','#75c554','#94d652','#bfe870'],0)
  }
  b(x0,-12,w,18,'#b9dd36');b(x0,-8,w,15,'#91c531');
  for(let j=fl((x0-120)/260);j<(x1+120)/260;j++){
    if(j===0||nearWalk(j*260,116))continue;
    trailTree(j)
  }
  for(let i=fl((x0-75)/213);i<=(x1+75)/213;i++)if(i!==0&&i!==1&&!nearWalk(i*213+10,104))dogwood(i*213+10,-7,.86);
  // A weathered split-rail fence.
  for(let j=fl((x0-52)/39);j<(x1+40)/39;j++){
    if(abs(j)<2||abs(j)%7===0||nearWalk(j*39+18,84))continue;
    let x=39*j,yy=-6+gline(x);
    if(j!==-2){
     let v=-6+gline(x+39);
     for(let s of [-5,-14]){l(x,yy+s,x+39,v+s,'#663723',5);l(x,yy+s+1,x+39,v+s+1,'#bc7131',3);l(x,yy+s+1,x+39,v+s+1,'#f1b75c')}
    }
    box(x-4,yy-19,9,25,'#5b3724');b(x-3,yy-18,7,22,'#a8522d');b(x-3,yy-18,5,22,'#cf7830');b(x-2,yy-18,3,15,'#e4963e');b(x-3,yy-18,7,2,'#ffcb6b');b(x-1,yy-14,2,2,'#633b31');b(x-1,yy-5,2,2,'#633b31');
  }
  for(let i=fl((x0-52)/27);i<(x1+50)/27;i++){
    let t=rng(seed(i,6)),x=i*27+t.n(-4,2);
    if(abs(x)>35&&t()>.28)bush(x,0,t.n(12,25),t.n(6,16),t)
  }
  walkSights(x0,x1);
  for(let x=x0;x<x1;x++){
    let y=gline(x);b(x,y-3,1,11,'#50851c');b(x,y-2,1,5,'#95bf25');
    if(r()<.55)l(x,y,x+r.n(-4,4),y-r.n(3,9),r.pick(grass.slice(1)),2);
    b(x,y,1,r.n(2,5),'#709b20');b(x,y-1,1,2,r.pick(grass.slice(3)));if(r()<.24)b(x,y-r.n(2,4),2,1,'#eff963');
    if(r()<.115&&abs(x)>25)flowers(x,y-3,r)
  }
  for(let i=fl((x0-60)/83);i<=(x1+60)/83;i++){
    let t=rng(seed(i,83)),x=i*83+t.n(-18,21);
    if(abs(x)>60&&i%3!==0&&abs(x+161)>30&&abs(x-STALL)>48&&!nearWalk(x,80))at(x,-1,()=>{mushroom(0,0,1,0);c.scale(.65,.65);mushroom(15,0,1,2)},i%2?1:-1)
  }
}
function root(x,y,len,dir,r,sz=5){
 let u=x,v=y;
 for(let i=0;i<len;i++){
  let w=max(1,round(sz*(1-i/len))),dx=r.n(-4,6)+dir*4,dy=r.n(4,10);
  l(u,v,u+dx,v+dy,'#3e2020',w+2);l(u+1,v,u+dx+1,v+dy,'#75371f',w);
  if(w>=2)l(u+1,v,u+dx+1,v+dy,'#ab5428',max(1,w-3));
  u+=dx;v+=dy;if(i>1&&w>=2&&r()<.35)root(u,v,fl(len*.43),-dir,r,w-1)
 }
}
function soilY(k){return ['#703727','#5c2c24','#4c2623','#442527','#40222a','#3c2631','#302238','#2a2339','#282339'][clamp(k,0,8)]}
function peb(x,y,s,col){
  e(x,y+1,s,round(s*.65),col[0]);e(x,y,s-1,round(s*.62),col[1]);b(x-fl(s/2),y-fl(s*.53),s,1,col[2]);if(s>3)b(x-s+1,y-1,2,2,col[2])
}
function soilChunk(x0,y0,w){
  let r=rng(seed(x0,y0,130)),x1=x0+w,y1=y0+w;
  let k=fl(y0/385),tone=k<1?['#341d20','#532926','#73372a']:k<3?['#311c27','#522836','#74394b']:k<5?['#20182c','#3a2a40','#563552']:['#1b172a','#302743','#3b395a'];
  b(x0,y0,w,w,grad(y0,w,[soilY(fl(y0/128)),soilY(fl((y0+w)/128))]));
  for(let x=x0;x<x1;x++)if(y0===0){
     let h=round(10+sin(x*.05)*3+sin(x*.147)*1+cos(x*.7)+sin(x*.023)*4);
     b(x,0,1,h+21+r.n(0,3),'#773822');b(x,0,1,h+9+r.n(0,3),'#994723');b(x,0,1,h+r.n(0,3),'#bd662c');
     b(x,0,1,h-3,'#8c3a1e');b(x,0,1,7+gline(x),'#66321b');
  }
  for(let j=0;j<500;j++){
    let x=r.n(x0,x1),y=r.n(y0,y1);
    e(x,y,r.n(3,18),r.n(1,7),r.pick(['#1d131917','#100e160f','#dc7d4712','#ff976509']))
  }
  for(let j=0;j<1600;j++){
   let x=r.n(x0,x1),y=r.n(y0,y1),s=r.n(1,4);
   b(x,y,s,s===4?2:1,r.pick(['#220f183d','#100e1633','#ff97531b','#ffb47421']));if(r()<.25)b(x+2,y-1,2,1,'#1a0c1929')
  }
  for(let i=0;i<46;i++){
   let x=r.n(x0,x1),y=r.n(y0,y1),n=r.n(1,5);
   for(let j=0;j<n;j++){let sz=r.n(1,3)+(i%4===0?2:0);peb(x,y,sz,tone);x+=r.n(-10,9);y+=r.n(4,8)}
  }
  if(!y0){
    for(let j=fl((x0-150)/48);j<(x1+150)/48;j++){
      let t=rng(seed(j,405)),x=j*48;
      if(!j)continue;root(x+t.n(-15,15),2,t.n(4,10),j%2?-1:1,t,t.n(2,5));
      if(abs(j)%5===0)for(let s of [-1,1])root(x+s*8,2,t.n(8,15),s,t,10);
      if(t()<.72)vine(x-4,1,t.n(6,18),t)
    }
  }
}
const slices=new Map();
function cacheTile(key,w,h,x,y,paintFn){
  if(!slices.has(key)){
    if(slices.size>=66)slices.delete(slices.keys().next().value);
    slices.set(key,paint(canvas(w,h),()=>{c.translate(-x,-y);paintFn()}))
  }
  c.drawImage(slices.get(key),x,y)
}
function landscape(x,y,w,h){
  // Keep the silhouette transparent all the way through the terrain cache.
  if(y<0)c.clearRect(x,y,w,min(-y,h));
  if(y+h>0)b(x,max(0,y),w,y+h-max(0,y),'#251b2a');
  for(let i=fl(x/256);i<(x+w)/256;i++){
    for(let j=max(0,fl(y/256));j<(y+h)/256;j++)cacheTile('s'+i+'|'+j,256,256,i*256,j*256,()=>soilChunk(i*256,j*256,256));
    if(y<8&&y+h>-192)cacheTile('m'+i,256,202,i*256,-192,()=>skyStrip(i*256,256))
  }
}
function entry(){
  at(0,0,()=>{
    let t=rng(818);
    for(let i=-31;i<=31;i++){let h=round(14*(1-(i/32)**2))+t.n(0,2);
      b(i,-h,1,h+2,'#683323');b(i,-h,1,h-1,'#9f502a');b(i,-h-1,1,t.n(2,5),'#ca7634');b(i,-h-2,1,2,'#ef9e48')}
    for(let k=0;k<21;k++){let x=t.n(-29,29);peb(x,-t.n(1,round(10*(1-(x/31)**2))),t.n(1,3),['#7a3824','#ae5225','#ec9942'])}
    e(0,1,16,12,'#4a251b');e(0,2,13,11,'#29191a');
    for(let j of [-1,1]){for(let i=0;i<5;i++)leaf(j*round(20+t.n(1,8)),0,i%2?1:-1)}
    // A garden post with a painted paw.
    b(-47,-31,6,34,ink);b(-46,-30,4,33,'#af582f');b(-46,-29,1,31,'#f99744');
    poly([-59,-30,-35,-32,-28,-25,-34,-18,-59,-16],ink);
    poly([-57,-28,-36,-30,-30,-25,-35,-20,-57,-18],'#bf672a');l(-57,-28,-36,-30,'#ffc45c',2);l(-56,-20,-35,-22,'#9e4623');
    e(-44,-22,4,2,light);e(-44,-24,2,2,light);for(let i=-1;i<=1;i++)e(-44+i*4,-28+abs(i)*2,1,1,light);
    b(-56,-24,2,2,dark);b(-35,-25,2,2,dark);
    // Postbox
    b(40,-16,5,18,ink);b(41,-15,3,16,'#e79842');board(32,-15,21,4);box(32,-28,21,14,ink,3);box(33,-27,19,12,'#bd2c2b',3);
    b(37,-27,12,2,'#ff7546');box(33,-27,9,13,dark,3);box(34,-26,7,11,'#ed4730',2);b(35,-23,5,2,dark);b(46,-34,2,14,ink);b(47,-33,7,6,ink);b(47,-32,6,4,'#ffce37');e(47,-20,1,1,light);
    flowers(35,0,t);flowers(48,0,t)
  })
}
function terrainNode(type,x,y,z=0){
 if(type==='safe'){at(x,y+12,()=>{glow(0,-12,32,'#ffc2406b');brassSafe(false)});return}
 if(type==='grove'||type==='geode'||type==='fossil'){seam(x,y,rng(seed(x,y,762)));return}
 at(x,y,()=>{
  e(0,8,17,4,'#28161b70');
  const q=['#2d1720','#69312a','#aa5233'];
  if(type==='gem'||type==='purple'||type==='coral'){
    let p=type==='gem'?0:type==='purple'?1:2;
    glow(0,-1,38,['#27eaea3a','#d049c14e','#fa622539'][p]);
    for(let i=-2;i<=2;i++)peb(i*6,6,5,['#2b1b26','#4a3438','#876166']);
    shard(-2,7,1.45,-.04,p);shard(-6,9,.94,-.54,p);shard(5,7,1.08,.51,p);shard(2,10,.68,.17,p);
    peb(10,10,3,q);peb(-12,10,4,q)
  }else if(type==='nuts'){
    glow(0,0,32,'#ffb03130');at(-6,2,()=>{c.scale(.93,.93);itemAcorn()},-1);itemAcorn(5,-2);at(3,6,()=>{c.scale(.73,.73);itemAcorn()});leaf(-9,-5,-1);leaf(-8,-6,1);peb(13,6,3,q)
  }else if(type==='logs'){
    at(0,0,()=>{c.scale(1.32,1.32);wood(0,0)});leaf(6,-9,1);leaf(6,-8,-1);peb(-14,9,3,q)
  }else if(type==='chest'){
    // The only source of lost treasures. A sealed box hides what's inside.
    glow(0,0,36,'#ffad334d');
    box(-15,-13,31,26,ink,3);box(-13,-11,27,22,'#275079',2);
    b(-12,-10,24,7,'#4aa9bf');b(-12,-10,25,2,'#a6f0dc');
    b(-14,-4,29,3,ink);b(-14,-4,29,1,'#fff0ac');
    for(const x of [-12,9]){
      b(x,-11,4,22,'#ae5226');b(x,-11,3,20,'#ffb643');b(x,-10,1,17,light);
      b(x+1,-8,2,2,'#a85727');b(x+1,6,2,2,'#a85727')
    }
    box(-8,-10,17,21,ink,3);box(-7,-9,15,18,'#f79b2d',2);box(-6,-8,13,15,'#ffda67',2);
    path([-4,-4,-4,-5,-2,-6,1,-6,3,-5,3,-3,0,0,0,1],ink,2);
    b(0,3,2,2,ink);b(-4,7,9,1,'#e18531');p(-5,-7,white)
  }else if(type==='snacks'){
    veg(-4,8,-1);veg(4,11);veg(8,3);peb(-10,7,4,q);peb(0,10,2,q)
  }else if(type==='caps'){
    mushroom(-4,6,1,z>30?1:0);at(7,8,()=>{c.scale(.64,.64);mushroom(0,0,1,z>30?1:2)})
  }
 })
}


// Buried scenery makes the depth of an expedition visible in the rock.
const bands=['Clover Burrow','Glowcap Gardens','Amethyst Hollow','Fossil Beds'];
const band=y=>y>=80?3:y>=40?2:y>=20?1:0;
function seam(x,y,r){
 const k=band(y/TILE);
 if(!k)return;
 at(x,y,()=>{
   let pal=k===1?['#261d32','#363549','#296069']:k===2?['#291d37','#502f54','#954b90']:['#19182e','#444057','#796371'];
   for(let i=-3;i<=3;i++)peb(i*7,r.n(0,5),r.n(4,9),pal);
   if(k===1){
     glow(0,-7,48,'#53ecc634');
     for(let i of [-1,1,0]){
       let s=i?r.n(5,10)/10:r.n(12,17)/10;
       at(i*16,-1,()=>{c.scale(s,s);mushroom(0,0,1,1)});
     }
     for(let i=0;i<21;i++){let u=r.n(-28,26),v=r.n(-28,4);b(u,v,1,r.n(1,2),'#64e6b7');if(i%3===0)glow(u,v,6,'#4ef3e610')}
   }else if(k===2){
     glow(0,-12,56,'#a954fc55');
     for(let i=-2;i<=2;i++){shard(7*i,0,r.n(11,20)/10-abs(i)*.32,i*.34,1)}
     for(let i=0;i<4;i++)peb(r.n(-20,20),3,r.n(3,5),pal)
   }else{
     let px=0,py=-10;
     for(let i=1;i<=42;i++){
       let u=round(i*.53*sin(i*.36)),v=round(-10+i*.44*cos(i*.36));
       l(px,py,u,v,'#865849',5);l(px,py,u,v,'#d2a477',3);if(i%2===0)b(px,py,2,2,'#ffe79d');
       px=u;py=v
     }
   }
 },r()<.5?-1:1)
}
function addLandmarks(){
 for(let i=-15;i<15;i++)for(let j=3;j<21;j++){
   let r=rng(seed(i,j,7955));if(r()<.30)continue;
   let x=i*8+r.n(2,6),y=j*6+r.n(2,4),available=true;
   for(let a=x-2;a<=x+2;a++)for(let z=y-1;z<=y+1;z++)if(nodes.has(idx(a,z)))available=false;
   if(available)nodes.set(idx(x,y),{x,y,t:['caps','grove','geode','fossil'][band(y)]})
 }
}
