// Furniture has a common footprint so any piece can move to any room.
const GOODS={
 christmas:['Christmas tree',14,6,1,6,'Turn off lights'],
 drums:['Drums',12,5,1,5,'Play a groove'],
 guitar:['Guitar',10,4,1,4,'Strum a tune'],
 goat:['Live goat',14,0,1,6,'Encore!'],
 banjo:['Blue Ridge banjo',9,4,1,4,'Play a tune'],
 pie:['Kitchen hutch',8,3,0,3,'Choose a snack'],
 train:['Toy train',12,5,1,5,'Wind it up'],
 flies:['Firefly jar',8,2,1,4,'Wake the fireflies'],
 chair:['Reading chair',12,5,0,3,'Read a book'],
 tv:['TV set',20,8,2,5,'Switch channel'],
 bookcase:['Bookcase',14,8,0,3,'Read a book'],
 pot:['Houseplant',6,1,0,2,'Water it'],
 fish:['Fish tank',16,5,2,4,'Feed the fish'],
 record:['Gramophone',22,7,2,5,'Next record'],
 light:['Floor lamp',7,3,1,2,'Switch light'],
 bed:['Patchwork bed',16,9,0,4,'Take a nap'],
 mug:['Tea table',10,6,0,3,'Make tea'],
 mush:['Toadstool',5,1,0,1,'Bounce'],
 basket:['Veggie basket',8,3,0,2,'Have a snack'],
 clock:['Cuckoo clock',25,10,3,6,'Call the bird'],
 sofa:['Velvet sofa',14,6,0,4,'Lounge'],
 bear:['Teddy bear',7,1,0,2,'Give a hug'],
 blocks:['Toy blocks',5,3,0,2,'Rebuild'],
 rocket:['Toy rocket',10,4,1,4,'Lift off'],
 wheel:['Pinwheel',4,1,0,1,'Spin it'],
 xylo:['Xylophone',9,3,0,3,'Play a scale'],
 skyline:['Skyline Drive',12,3,1,4,'View painting'],
 globe:['Snow globe',9,2,1,3,'Shake it'],
 flowers:['Wildflowers',6,1,0,2,'Change blooms'],
 quilt:['Patchwork quilt',11,2,0,3,'Change pattern'],
 lava:['Lava lamp',10,2,1,3,'Change color']
};
function board(x,y,w,h=5){
  box(x,y,w,h,ink);b(x+1,y+1,w-2,h-2,'#9c4e28');b(x+2,y+1,w-4,1,'#f7ac51');if(h>4)b(x+2,y+2,w-5,1,'#c16b30');
  for(let i=x+4;i<x+w-3;i+=17){p(i,y+2,'#71331e');p(i+1,y+3,'#f99233')}
}
function pot(x,y,tall=0){
 at(x,y,()=>{
  for(let i=-2;i<3;i++){
    let xx=i*4,yy=-16-tall+abs(i)*2;
    l(0,-8,xx,yy,'#354a20',2);l(1,-8,xx,yy,'#8aa330');
    for(let s of [-1,1]){let bx=xx+s*2,by=yy+(s+1)*2;
     e(bx,by,3,3,'#293c1f');e(bx,by-1,3,2,'#56791c');b(bx-1,by-3,3,2,'#a6be28');p(bx,by-3,'#e7db41')
    }
  }
  poly([-7,-9,7,-9,5,0,-5,0],ink);poly([-5,-8,5,-8,4,-1,-4,-1],'#b94826');b(-3,-7,3,6,'#e3692d');
  box(-8,-11,17,5,ink);b(-7,-10,15,3,'#dd5d27');b(-6,-10,12,1,'#ffa74c');b(-3,-5,7,1,'#ffb768');b(1,-4,2,1,'#ffb768')
 })
}
function books(x,y,n,sd=0){
 const r=rng(33+sd),types=[['#a5302a','#ef7446'],['#1b5354','#50afa1'],['#773a25','#e49336'],['#9d5727','#e6b64e'],['#335276','#8ea8c1'],['#672736','#ce5353']];
 let a=0;while(a<n-2){let h=r.n(6,11),w=r.n(3,5),[d,g]=r.pick(types);
 b(x+a,y-h,w,h,ink);b(x+a+1,y-h+1,w-1,h-1,d);b(x+a+1,y-h+1,1,h-1,g);b(x+a+1,y-h+2,w-1,1,g);if(h>7)b(x+a+1,y-3,w-1,1,g);a+=w}
}
function stack(x,y){
 for(let i=0;i<3;i++){box(x-7+i%2*2,y-i*4-4,14,5,ink);b(x-6+i%2*2,y-3-i*4,12,3,['#b63922','#226564','#eca23a'][i]);b(x-5+i%2*2,y-2-i*4,9,1,light)}
}
function jar(x,y,k){
  box(x-5,y-10,11,11,ink,2);box(x-4,y-9,9,9,'#dc9b5e',1);
  let [q,t]=[['#ac3233','#ec5440'],['#607a3a','#a7c557'],['#7d323e','#d65668'],['#c35f22','#ffa62d']][k];
  box(x-4,y-7,9,7,q);box(x-3,y-7,6,6,t);b(x-2,y-6,5,4,'#ffdf99');b(x-1,y-5,3,1,q);b(x-3,y-8,1,3,white);
  box(x-4,y-12,9,4,ink);b(x-3,y-11,7,2,'#efbf79');b(x-2,y-11,3,1,light)
}
function veg(x,y,s=1){
 at(x,y,()=>{
  leaf(-1,-11,-1);leaf(0,-11,1);
  poly([-5,-11,-3,-13,3,-13,5,-10,-2,0,-4,-2],ink);poly([-4,-10,-2,-12,2,-12,3,-10,-2,-2], '#db4b1b');poly([-3,-10,1,-11,-2,-3],'#ff9427');b(-3,-10,2,1,'#ffdb6c');p(1,-8,light);p(-2,-6,'#a93c1d')
 },s)
}
function vegetableBox(x,y){
 at(x,y,()=>{
  box(-16,-13,33,13,ink);b(-14,-12,29,11,'#783728');for(let i=-2;i<=2;i++)veg(i*6,-4-(i%2===0?0:4),i<0?-1:1);
  board(-16,-12,33,6);board(-16,-6,33,6);
  for(let x of [-15,11]){b(x,-11,4,10,'#ea9843');b(x+3,-11,1,10,'#7a3520');p(x+1,-9,ink);p(x+1,-4,ink)}
 })
}
function mushroom(x,y,s=1,pal=0){
 at(x,y,()=>{
   let d=['#ae2724','#243683','#b45a27'][pal],m=['#ef4931','#488bee','#e4a52f'][pal],a=['#ff9043','#64f9ff','#ffdd5c'][pal];
   e(0,-5,4,6,ink);e(0,-5,3,5,'#d3854a');b(-2,-6,3,5,'#ffd580');
   e(0,-10,9,6,ink);e(0,-9,10,4,ink);e(0,-10,9,4,d);e(0,-12,7,4,m);e(-2,-13,5,2,a);
   b(-5,-13,3,3,white);b(2,-14,3,2,light);b(5,-10,3,2,white);b(-1,-10,2,2,light);b(-8,-10,2,1,white);
 },s)
}
function tea(x,y){e(x+5,y-7,4,4,ink);e(x+5,y-7,2,2,'#ae4b23');e(x,y-6,6,6,ink);l(x-4,y-5,x-9,y-10,ink,3);l(x-4,y-5,x-8,y-9,white,2);e(x,y-6,5,5,'#f4ad6a');e(x-1,y-7,4,4,white);b(x-4,y-11,9,2,'#45a1a4');box(x-1,y-13,3,3,ink);b(x-2,y-7,3,3,'#eb5341')}
function table(y,w=29){
 for(let x of [-fl(w/2)+3,fl(w/2)-7]){b(x,y-12,5,13,ink);b(x+1,y-10,3,10,'#9f4b21');b(x+1,y-10,1,8,'#f8933c')}
 board(-fl(w/2),y-16,w,7)
}
function furn(key,x,y,v=0,t=0,use=0,worker=null){
  at(x,y,()=>{
   if(!['skyline','quilt'].includes(key))e(0,0,18,2,'#3214187f');
   if(use&&key==='mush')c.translate(0,-fl(abs(sin(t*8))*6));
   switch(key){
    case 'guitar':guitarStand();break;
    case 'drums':drumKit();break;
    case 'goat':at(0,0,()=>littleGoat(t,use,worker),worker?.dir||1);break;
    case 'christmas':christmasTree(t,v===0);break;
    case 'banjo':case 'train':case 'flies':extraGoods(key,v,t,use);break;
    default:if(additions[key])kitchenGoods(key,v,t,use,worker);else if(isFind(key))displayFind(key,t,use);else decorSprite(key,v,t,use);break;
    case 'chair':
     for(let x of [-14,9]){b(x,-8,6,9,ink);b(x+1,-5,4,5,'#843a23');b(x+2,-5,1,4,'#cf6934')}
     box(-16,-35,33,30,ink,4);box(-14,-37,29,10,ink,3);box(-14,-33,29,22,'#922032',3);box(-13,-35,27,19,'#e44432',3);box(-11,-35,23,4,'#ff8650',2);
     box(-11,-32,23,16,'#be2c2f',2);box(-10,-32,21,13,'#de4133',2);
     for(let a of [-6,0,6]){b(a-1,-27,3,2,'#ab212a');b(a,-25,2,1,'#ff7749')}
     box(-12,-19,25,14,ink,2);box(-12,-17,25,11,'#9c202b',2);box(-12,-18,25,7,'#eb4831',2);b(-9,-18,19,2,'#ff8c4f');b(-8,-9,16,1,'#d6432c');
     for(let xx of [-14,14]){
       box(xx-5,-22,11,17,ink,2);box(xx-4,-21,9,15,'#b3292d',2);box(xx-4,-21,8,12,'#e63f2c',2);box(xx-3,-21,6,5,'#ff8349',1);b(xx-2,-21,4,1,'#ffbc62');b(xx-3,-15,1,4,'#ff7543')
     }
     poly([0,-25,7,-28,10,-19,2,-17],ink);poly([1,-24,6,-26,8,-20,3,-19],'#ffc450');b(3,-23,3,2,light);
     break;
    case 'tv':
     path([-10,-40,0,-30,10,-40],ink,2);e(-10,-40,1,1,'#afaa89');e(11,-40,1,1,'#afaa89');
     for(let i of [-12,10])b(i,-8,4,8,ink);
     box(-19,-31,39,27,ink,3);box(-17,-29,35,23,'#8c4528',2);b(-15,-29,31,1,'#ffae54');b(-17,-27,34,19,'#d17839');box(-16,-27,26,20,ink,3);
     box(-14,-25,22,16,['#69bace','#284065','#bad252','#423841'][v%4],2);
     if(v%4===0){e(2,-20,3,3,'#ffe14b');poly([-14,-13,-6,-19,2,-13,7,-16,7,-11,-14,-11],'#2c8563');b(-12,-11,18,2,'#7fc849');b(-12+fl(t*3)%8,-22,5,1,white)}
     if(v%4===1){heart(-3,-17)}
     if(v%4===2){for(let i=0;i<5;i++)b(-13+i*4,-24,4,14,['#fdf48d','#69d5d9','#63b644','#f090b3','#ea4632'][i])}
     if(v%4!==3){b(-12,-23,2,7,'#ffffef77');for(let i=-24;i<-10;i+=3)b(-13,i,20,1,'#25163527');glow(-3,-17,25,'#6efaff35')}
     for(let i of [-23,-16]){e(14,i,3,3,ink);e(14,i,2,2,'#cfab79');p(13,i-1,white)}
     for(let j=-11;j<-7;j+=2)b(12,j,5,1,dark);
     break;
    case 'mug':
     table(0,35);tea(-5,-16);box(4,-23,8,7,ink);b(5,-22,6,5,'#6dd5bb');b(5,-22,6,1,white);if(t)for(let j=0;j<3;j++){let n=(j*4+fl(t*6))%12;b(-6+2*sin(n),-30-n,2,2,'#fffac985')}break;
    case 'mush':at(0,0,()=>{c.scale(1.65,1.65);mushroom(0,0)});break;
    case 'bookcase':
     box(-17,-40,35,41,ink,2);b(-15,-37,31,36,'#a75928');b(-13,-37,27,35,'#452122');
     for(let i=0;i<3;i++){let y=-3-i*12;books(-13,y,25,54+i);board(-16,y,33,4)}
     board(-18,-41,37,5);break;
    case 'pot':at(0,0,()=>{c.scale(1.35,1.35);pot(0,0,9)});break;
    case 'basket':vegetableBox(0,0);break;
    case 'light':
     e(0,-2,9,3,ink);e(0,-3,7,1,'#dd8533');b(-2,-36,5,34,ink);b(-1,-33,3,29,'#ad5d26');b(-1,-33,1,28,'#fdbf4c');
     e(0,-24,4,4,v?dark:'#fffca0');poly([-7,-42,7,-42,13,-24,-13,-24],ink);poly([-6,-40,6,-40,11,-26,-11,-26],v?'#ab6540':'#ffab2f');
     poly([-4,-40,1,-40,2,-26,-7,-26],v?'#e19055':'#ffe779');b(-10,-27,20,1,light);b(8,-23,1,10,dark);b(7,-14,3,3,'#ffbf3b');if(!v)glow(0,-29,39,'#ffd74f78');break;
    case 'fish':aquarium(t,worker);break;
    case 'record':
     board(-15,-11,31,12);box(-9,-14,20,5,ink);b(-7,-13,15,1,'#6b5350');b(-6,-7,13,3,dark);b(-5,-6,11,1,'#eaba52');path([-11,-11,-11,-21,-2,-24],ink,5);path([-10,-12,-10,-20,-2,-23],honey,2);
     poly([-8,-21,-7,-26,2,-32,12,-42,18,-20,4,-22],ink);poly([-6,-23,-6,-25,2,-30,12,-38,15,-22,4,-24],'#e5921e');l(-5,-25,10,-35,'#ffdf5c',2);e(12,-31,6,11,ink);e(12,-31,5,10,'#ffce4b');e(12,-31,4,8,'#a44922');e(11,-31,3,5,dark);break;
    case 'bed':
     box(-20,-24,6,24,ink);b(-18,-22,2,20,'#bd7036');e(-17,-25,3,3,ink);e(-17,-25,2,2,honey);
     box(-17,-16,36,12,ink,3);box(-16,-15,34,10,'#e8a968',2);box(-16,-20,17,8,ink,2);box(-15,-19,15,6,white,2);b(-12,-15,10,2,'#f6c99a');
     box(-6,-17,26,13,ink,2);box(-5,-16,24,11,'#205d74',2);b(-5,-15,24,7,'#2897a3');b(-4,-16,21,2,'#69d7ba');b(-5,-16,4,11,'#ffb73b');
     for(let i=1;i<18;i+=5)b(i,-14,2,7,'#62c5bf');b(-3,-11,21,1,'#ffcc68');board(-20,-6,41,5);b(15,-4,4,5,ink);break;
    case 'clock':
     box(-11,-32,23,32,ink,2);b(-9,-29,19,26,'#924126');e(0,-22,9,9,ink);e(0,-22,7,7,'#ffe493');l(0,-22,0,-27,dark);l(0,-22,4,-20,dark);b(-1,-13,2,8,honey);e(round(sin(t*4)*3),-7,3,3,honey);
     poly([-15,-32,0,-45,15,-32],ink);poly([-11,-33,0,-42,11,-33],'#bc3926');e(0,-36,3,3,ink);if(use)e(0,-36,2,2,honey);break;
   }
  })
}

