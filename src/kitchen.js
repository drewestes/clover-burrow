// All of these pieces travel with the owner. Only the tile, pans and
// gingham curtains belong permanently to a kitchen.
const additions={
 counter:['Kitchen counter',9,5,0,4,'Knead dough','A cool slab of marble. Small paws make excellent biscuits.','Kneading dough'],
 stove:['Stove',14,7,1,5,'Stir the soup','A tiny enamel range. Something delicious has been simmering since Tuesday.','Stirring soup'],
 spices:['Spice rack',7,3,0,3,'Sniff the spices','Cinnamon, nutmeg and one jar marked “probably pepper.”','Sniffing spices'],
 supper:['Dining table',13,8,0,5,'Have a meal','The corner by the warm bread is Pip’s favorite.','Eating'],
 desk:['Writing desk',14,8,1,5,'Write a letter','A ribbon full of ink and a stack of unsent thank-you notes.','Typing'],
 weights:['Weights',8,4,0,3,'Lift weights','Just heavy enough to make picking up a potato feel easy.','Lifting weights'],
 mat:['Yoga mat',6,2,0,2,'Stretch','Ideal for downward hog and the slightly more ambitious upward hog.','Stretching'],
 preserves:['Jam shelves',7,4,0,4,'Sort the jars','Apricot, strawberry, and one batch labeled “probably jam.”'],
 breadTin:['Bread box',6,3,0,3,'Open the lid','The first loaf goes in at dawn. The crumbs come out at noon.'],
 rootBins:['Root bins',6,4,0,3,'Rotate the stock','Carrots on top, beets underneath. No one has told the potatoes.'],
 towels:['Towel rack',7,4,0,3,'Swap towels','Soft, warm and almost long enough for Jimothy.'],
 float:['Pool float',7,1,0,2,'Change color','A doughnut you can take swimming. Homer checked. It’s definitely vinyl.']
};
for(const [k,[name,a,w,g,comfort,verb,description,doing]] of Object.entries(additions)){
 GOODS[k]=[name,a,w,g,comfort,verb];flavors[k]=description;
 if(doing)actionNames[k]=doing
}
function kitchenWall(w,h){
 // The tiles peek through even when all the work surfaces are in use.
 const n=fl((w-16)/8);
 b(-n*8,-45,n*16,40,'#7a614c');
 for(let i=-n;i<n;i++)for(let j=0;j<5;j++){
   const x=8*i,y=-44+8*j;
   b(x,y,7,7,(i+j)%2?'#72bba7':'#fff1b8');
   b(x,y,7,1,(i+j)%2?'#b9efc2':'#fffada');
   if((i+j)%2===0)b(x+2,y+2,3,3,'#e7c984')
 }
 board(-n*8-1,-47,16*n+2,4);
 for(let s of [-1,1]){
   at(s*(w-31),-48,()=>{
     if(s<0){
       l(-4,0,-4,10,ink,3);l(-3,0,-3,8,honey);
       e(-3,13,7,7,ink);e(-3,13,6,6,'#b24d22');e(-3,12,5,5,'#f4973d');
       b(-6,9,4,2,'#ffda7e');l(6,0,6,8,ink,2);e(7,10,3,4,ink);e(7,10,2,3,'#efd4a0')
     }else{
       for(let j=-1;j<=1;j++){
         let u=j*7;
         l(u,0,u,8,'#563624',2);leaf(u,6,1,'#356938');leaf(u,7,-1,'#6b9f43');
         e(u,12+2*j,3,5,ink);e(u,12+2*j,2,4,j===0?'#c43924':'#f5b442');b(u-1,10+2*j,1,3,white)
       }
     }
   });
   if(w>85){
     const u=s*(w-56);
     box(u-11,-54,23,19,ink,2);b(u-9,-52,19,15,'#387262');b(u-7,-50,15,11,'#52917d');
     b(u-8,-51,15,1,'#a6cc8e');box(u+4,-44,4,4,'#87512c');b(u+4,-44,3,2,light)
   }
 }
 box(-20,-58,41,30,ink,4);box(-18,-56,37,26,'#ffbd53',3);
 box(-15,-54,31,22,'#98d8d0',2);e(6,-49,4,4,'#fff78f');
 poly([-15,-35,-7,-43,0,-38,11,-45,15,-41,15,-31,-15,-31],'#6d9949');
 b(-1,-55,3,25,'#a65526');b(-15,-45,30,2,'#a65526');
 board(-22,-32,45,5);board(-21,-60,43,4);
 for(let s of [-1,1])at(0,0,()=>{
   for(let j=0;j<24;j++){
     const d=4+fl(6*abs(j-15)/15);
     for(let k=0;k<d;k++)p(18-k,-56+j,['#fff0b9','#f97751','#bb3328'][fl(k/3)%2+fl(j/3)%2])
   }
   b(14,-42,6,2,'#ffbf33')
 },s)
}
function counterBase(){
 box(-19,-19,39,20,ink,2);b(-17,-17,35,15,'#25564e');
 for(let x of [-16,1]){
   box(x,-15,16,13,'#529783',1);b(x,-15,16,2,'#8dd09d');b(x+2,-11,12,7,'#367464');
   b(x+6,-12,5,3,ink);b(x+6,-12,4,2,honey)
 }
 box(-20,-22,41,7,ink);b(-18,-21,37,4,'#e3b78c');b(-18,-21,37,2,'#fff4cf');
 b(-14,-20,4,1,white);b(9,-19,5,1,'#c79876')
}
function dough(t=0,id){
 const work=id!==undefined;
 const y=work?8:0,press=work?max(0,sin(t*6)):0;
 at(0,y,()=>{
   e(0,-22,12,2,'#ae6035');e(0,-23,11,2,'#ffb857');
   e(0,-25,8+3*press,4-press,'#9e521f');e(0,-26,7+3*press,3-press,'#ffdf98');
   b(-4,-28+press,6,2,'#fff7dc');
   for(let s of [-1,1]){
     if(work){
       for(let j=0;j<4;j++){let a=(j*.26+t*1.8)%1;p(s*(6+11*a),-24-sin(a*3.14)*5,'#fff7d6')}
       paw(id,s*(8-4*press),-28+3*press)
     }else{
       b(s*12-3,-34,6,5,ink);b(s*12-2,-33,4,3,'#db832d')
     }
   }
   if(!work){box(-10,-36,21,8,ink);b(-9,-35,19,6,'#d68d37');b(-8,-35,17,3,'#ffcb6a');b(-5,-35,7,1,white)}
 })
}
function enamelStove(t,stir=0){
 for(let x of [-15,11])box(x,-6,5,7,ink);
 box(-18,-26,37,24,ink,3);b(-16,-24,33,21,'#9a3731');b(-15,-23,31,17,'#e55a40');
 box(-14,-18,29,13,'#69272b');box(-12,-16,25,9,ink);
 b(-10,-13,21,4,'#a73521');
 for(let j=0;j<5;j++)e(-8+j*4,-10,2,1+abs(sin(3*t+j)),'#ffad3e');
 b(-11,-17,23,2,'#ffd791');b(-9,-17,14,1,white);
 b(-16,-24,33,5,'#fcd599');
 for(let x of [-11,-5,6,12]){e(x,-22,2,2,ink);p(x,-23,white)}
 box(-19,-28,39,5,ink);b(-17,-27,35,2,'#666076');
 for(let d of [-1,1])box(d*12-3,-35,7,4,ink);
 box(-11,-36,23,10,ink,2);box(-9,-35,19,8,'#278286',2);
 b(-7,-35,3,7,'#6bcaca');box(-12,-38,25,5,ink);
 b(-10,-37,21,2,stir?'#ffab2f':'#ffefa2');
 if(!stir){box(-5,-41,11,4,ink);b(-3,-41,7,2,'#ffcf58')}
 for(let i=0;i<3;i++){let z=(i*4+t*8)%12;e(i*7-7+sin(z*.57+i)*2,-39-z,1,2,'#fff1cead')}
}
function pantryShelf(v){
 // Three preserves in front, three on the high shelf.
 box(-18,-43,37,43,ink,3);box(-16,-41,33,39,'#7b3925',2);
 for(let n=0;n<2;n++){
   const y=-5-17*n;
   for(let i=-1;i<2;i++)jar(i*11,y,(v+i+1+n*2)%4);
   board(-18,y,37,4)
 }
 board(-19,-43,39,5);b(-13,-42,26,1,light)
}
function breadTin(v){
 const open=v!==0;
 box(-17,-17,35,18,ink,3);box(-15,-16,31,15,'#258c85',2);b(-13,-15,27,3,'#5ecac2');
 box(-9,-11,19,8,'#ffeec2');e(-1,-7,5,2,'#9b5226');b(-2,-9,2,2,'#fabd4c');
 if(open){
   box(-17,-33,35,18,ink,4);box(-15,-31,31,14,'#51b1a8',3);
   e(0,-19,16,6,ink);e(0,-19,14,5,'#a95425');e(0,-21,13,4,'#ffc459');
   for(let i=-6;i<=6;i+=6)l(i,-24,i-2,-21,'#ffed99',2);
   b(-16,-17,33,2,ink);b(-15,-16,31,1,white)
 }else{
   box(-18,-23,37,9,ink,4);box(-16,-22,33,6,'#fbe094',2);
   b(-13,-21,27,2,white);box(-4,-19,9,6,ink);b(-3,-18,7,3,'#a0623e')
 }
}
function rootBins(v){
 for(let j=1;j>=0;j--){
   const y=-10-j*17;
   for(let i=-1;i<=1;i++){
     const x=i*11,kind=(v+j)%3;
     e(x,y-2,6,7,ink);e(x,y-2,5,6,['#e9852a','#b04358','#bb843e'][kind]);
     e(x-1,y-4,3,3,['#ffc240','#f77d84','#ffcf7d'][kind]);
     if(kind!==2){leaf(x,y-7,-1);leaf(x,y-7,1)}else p(x+2,y-5,'#85452e')
   }
   board(-18,y,37,11);b(-15,y+4,31,2,'#a14827');
   box(-6,y+1,13,6,'#ffe7a5');b(-3,y+3,7,2,'#8c4434')
 }
}
// A placed tube rides the surface of the basin. Its dry-side furniture slot
// stays the destination for Walk and is available in every other room too.
const twinTubes=r=>r.slots===3&&r.furn[0]?.k==='float'&&r.furn[2]?.k==='float';
function floatSpot(r,i){
 const d=i===0?-1:1,rad=(r.slots-2)*20+2;
 return [r.x*TILE+d*(twinTubes(r)?11:rad-12),r.y*TILE-18+round(1.6*sin(2.7*time+.6*d))]
}
function poolPiece(r,i,f){
 const [x,y]=floatSpot(r,i);
 const base=['#c02462','#2967b4','#cf641a'][f.v%3],top=['#ff7099','#71daff','#ffe058'][f.v%3];
 at(x,y,()=>{
   if(twinTubes(r))c.scale(.68,.79);
   e(0,4,15,5,'#16578398');e(0,1,15,8,ink);e(0,1,14,7,base);e(0,-1,14,6,top);
   for(const s of [-1,1]){
     b(s*10-2,-5,4,9,'#fff5cb');b(s*10-2,3,4,3,'#f2be99');
     b(s*4-2,-6,4,1,white)
   }
   e(0,-1,8,4,ink);e(0,0,7,3,base);e(0,1,7,2,'#24a8ce');b(-5,0,9,1,'#8bf8ff');
   b(-12,7,7,1,'#b7ffff');b(3,8,9,1,'#98f5ed')
 })
}
function towelRail(v){
 for(let d of [-1,1]){e(d*14,-31,3,4,ink);e(d*14,-31,2,3,honey)}
 b(-15,-33,31,5,ink);b(-15,-32,31,3,'#dc953f');b(-15,-32,31,1,light);
 for(let j=0;j<2;j++){
   const x=j*13-12;
   box(x,-34,12,28-j*5,ink,2);b(x+1,-32,10,24-j*5,['#32bfbd','#ec5b51','#98ba36'][(j+v)%3]);
   b(x+2,-32,2,23-5*j,'#ffffff5e');b(x+1,-31,10,1,'#ffefdba6');
   for(let y of [-15,-11])b(x+1,y-5*j,10,2,white)
 }
}
function kitchenGoods(k,v,t,use,worker){
 if(k==='preserves'){pantryShelf(v);return}
 if(k==='breadTin'){breadTin(v);return}
 if(k==='rootBins'){rootBins(v);return}
 if(k==='counter'){counterBase();dough();return}
 if(k==='stove'){enamelStove(t,worker);return}
 if(k==='spices'){
   box(-18,-37,37,37,ink,2);b(-16,-34,33,30,'#803d27');
   for(let j=0;j<2;j++){
     for(let u=-1;u<=1;u++)jar(u*10,-4-16*j,(u+1+j*2)%4);
     board(-19,-5-16*j,39,5)
   }
   board(-19,-39,39,5);
   return
 }
 if(k==='supper'){supperTable(0,0);return}
 if(k==='desk'){desk(0,0);return}
 if(k==='weights'){board(-16,-6,33,6);weight(-4,-12);weight(4,-20);return}
 if(k==='mat'){
   box(-19,-6,39,7,ink,2);b(-17,-5,35,4,'#3da393');b(-16,-5,30,1,'#94ffd2');
   for(let j=0;j<7;j++)b(j*4-14,-3,2,1,'#266b72');
   if(!use){
     box(-18,-17,36,13,ink,3);box(-17,-15,33,10,'#2d9088',3);b(-15,-14,25,2,'#91e4ba');
     e(12,-11,6,6,ink);e(12,-11,5,5,'#95f1ca');e(12,-11,3,3,'#27757a');p(13,-12,light);
     b(-8,-16,5,11,'#85414a');b(-7,-16,3,10,'#ee7773')
   }
   return
 }
 if(k==='towels'){towelRail(v);return}
 if(k==='float'){
   const y=-16+(use?sin(t*6)*4:0);
   e(0,y,16,16,ink);e(0,y,14,14,['#f35857','#4cbde6','#ffbf47'][v%3]);
   b(-4,y-14,9,29,'#fff0b1');b(-14,y-4,29,9,'#fff0b1');
   e(0,y,8,8,ink);e(0,y,6,6,'#4f2b31');b(-10,y-8,4,2,white);b(-8,y-10,3,2,white)
 }
}

// Stand beside a tall piece. The activity stores the side so the same
// piece, paw and food coordinates are used even after a mid-action reload.
// Older saves put a feeder in the aquarium. Shift them to the working side.
function restoreFeeder(h){
 if(h.activity!=='fish'||h.activitySlot||!h.sit)return;
 const r=whichRoom(h.x*TILE,h.y*TILE-5);
 if(!r||!r.furn.some((f,i)=>f?.k==='fish'&&floorX(r,i)===h.x*TILE)){h.sit=0;h.activity=null;return}
 h.dir=h.activitySlot=h.x>=r.x?1:-1;
 h.x-=2*h.activitySlot
}
function stationUser(k,x,y){
 return G.crew.find(h=>h.sit&&h.activity===k&&h.y===y&&h.x+2*h.activitySlot===x)
}
function workBeside(h,r,x,k){
 const side=x>=r.x?1:-1;
 const busy=stationUser(k,x,r.y);
 if(busy&&busy!==h)cancelJob(busy);
 for(let other of G.crew)if(other!==h&&other.job?.rest===k&&other.job.goal[1]===r.y&&other.job.goal[0]+2*other.job.slot===x)cancelJob(other);
 sendToActivity(h,x-2*side,r.y,k,side)
}
function stationPose(h,t){
 const id=h.id,fed=h.activity==='fish';
 const s=id===2?.82:1;
 // Work in world pixels. A shorter cook still reaches the pot.
 const u=33,z=fed?(t%2.1)/2.1:0;
 const toss=fed?clamp(1-abs(z-.18)*7,0,1):0;
 const x=fed?15*s+3*toss:16+cos(t*4)*4;
 const y=fed?-13*s-7*toss:-21+2*sin(t*4);
 paw(id,-8*s,-9*s);
 path([7*s,-10*s,x-2,y+1],ink,6);path([7*s+1,-10*s,x-1,y+2],skins[id][1],4);
 if(fed){
    box(9*s-4,-16*s,9,14,ink);b(9*s-3,-15*s,7,10,'#b73629');b(9*s-3,-13*s,7,4,light);
    paw(id,x,y);
    if(z<.18)b(x+2,y-4,3,2,honey)
 }else{
    const a=u+sin(t*4)*6;
    path([x,y,a,-36],ink,4);path([x+1,y,a+1,-36],'#eea242',2);
    e(a+1,-36,3,2,ink);e(a+1,-37,2,1,'#e68d30');
    e(a-3,-37,1,1,'#fff380');paw(id,x,y)
 }
}
function kitchenAction(h,t){
 const id=h.id;
 switch(h.activity){
  case 'counter':at(0,3,()=>{counterBase();dough(t,id)});break;
  case 'spices':{
   const z=t%2.2,lift=clamp(min(z*2,(1.65-z)*2),0,1);
   const v=-3-7*lift;
   jar(0,v,fl(t/2.2)%4);
   for(let s of [-1,1])paw(id,s*6,v-4);
   if(z>1.17&&z<1.73){
     const u=(z-1.17)*1.8;
     for(let j=-3;j<=3;j++)b(5+j*6*u,-19-14*u+sin(j*3)*6*u,2,2,j%2?'#ffdd61':'#fff7d4')
   }
   break
  }
  case 'mat':{
   const q=(1-cos(t*2.4))/2;
   for(let d of [-1,1]){
     const u=d*(11+4*sin(q*3.14)),v=-9-22*q;
     l(7*d,-10,u,v,ink,4);l(7*d+1,-10,u+1,v,skins[id][2],2);paw(id,u,v)
   }
   break
  }
 }
}
// The very same fish and tank are used while idle, feeding, and in previews.
function aquarium(t,h){
 const direction=h?h.activitySlot||1:1;
 const elapsed=h?h.duration-h.sit:0;
 const phase=(elapsed%2.1)/2.1;
 const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 let feed=h?ease((phase-.22)/.39)*(1-ease((phase-.73)/.26)):0;
 const idle=sin(t*1.8)*8;
 const target=-3*direction,tx=idle+(target-idle)*feed,ty=-27+sin(t*4)*(1-feed)-3*feed;
 table(0,37);box(-17,-39,35,24,ink);b(-15,-37,31,20,'#15909e');
 b(-15,-36,31,3,'#6bfbee');b(-15,-32,31,14,'#12799c');b(-15,-19,31,2,'#ecaa4b');
 for(let i=0;i<4;i++){
   leaf(-11+i,-20-i,1);
   const v=-21-fl((i*3+t*4)%11);
   b(12-i%2,v,1,1,'#a5ffec')
 }
 at(tx,ty,()=>{
   b(-7,-2,3,5,'#f58021');b(-6,-1,2,3,honey);
   e(0,0,4,3,'#b53c16');e(0,-1,4,2,'#ff8915');e(0,1,3,1,'#ffce4e');
   b(-2,-2,2,4,'#ffedb7');p(2,-2,ink);b(4,-1,1,1,phase>.59&&phase<.71?ink:'#ffac25')
 },feed>.33?direction:cos(t*1.8)>0?1:-1);
 b(-13,-35,2,10,'#ffffff80');
 if(!h){board(-18,-41,37,4);return}
 board(-18,-41,11,4);board(8,-41,11,4);
 const s=h.id===2?.82:1;
 for(let j=0;j<3;j++){
   const z=phase-j*.036;
   if(z<.18||z>.63)continue;
   const w=clamp((z-.18)/.29,0,1);
   let x=(-33+15*s+5)*(1-w)+(j-1)*2*w,y=(1-13*s-10)*(1-w)-36*w-23*4*w*(1-w);
   if(z>.47){
     const f=(z-.47)/.16;
     y+=5*f;x*=1-f;
     if(f<.35){p(x*direction-2,-37-f*10,white);p(x*direction+3,-37-f*10,white)}
   }
   box(x*direction-1,y-1,3,3,'#a4561a');b(x*direction-1,y-1,2,2,'#ffde54')
 }
 if(phase>.75&&phase<.94)heart(7*direction,-40-(phase-.75)*41)
}
