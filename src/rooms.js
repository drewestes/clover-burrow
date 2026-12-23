const themes=[
  ['#d98230','#9f3e20','#f4aa47','#f9cc6b'],
  ['#c8742b','#92321c','#c44922','#ffc751'],
  ['#bd602b','#a04627','#247582','#61b5a2'],
  ['#c57439','#924526','#6b9435','#cae052'],
  ['#b46251','#78313d','#a3475f','#ffa576']
];
function chamber(x,y,style=3){return {x,y,style,kind:'den',paint:'oak',slots:style===0?5:style<3?3:4,furn:[]}}
const floorX=(room,i)=>room.x*TILE+(i-(room.slots-1)/2)*40,half=room=>room.slots*20+6,ht=room=>room.kind==='cavern'?108:room.kind==='theater'?218:room.style===0?81:room.style<3?70:76;
function bounds(room){return [room.x*TILE-half(room),room.y*TILE-ht(room),room.x*TILE+half(room),room.y*TILE+7]}
function shape(x,y,w,h,d,f,sd){
  let r=rng(sd);
  for(let i=-w-d;i<=w+d;i++){
    let u=(i/(w+d)),near=1-u*u;
    let top=round(h*(.58+.42*Math.pow(near,.38))+d+sin(i*.2+sd)*1.5+sin(i*.063+.6)*2+r.n(-1,1));
    let bottom=round(1+6*(near**.25)+d+1.2*sin(i*.17)+r.n(-1,1));
    if(abs(i)===w+d){top-=12;bottom-=9}
    b(x+i,y-top,1,top+bottom,f)
  }
}
function edges(x,y,room,d,f){shape(x,y,half(room),ht(room),d,f,room.x+76)}
// Each brush is an integer-pixel stamp shared by all tunnel edges.
const earthBrush=new Map();
function tunnel(a,j){
 let x=a[0],y=a[1]-16,u=a[2],v=a[3]-16;
 let q=[['#321920',22],['#8d4124',20],['#ad5b2d',18],['#31191c',16],['#4c2220',14],['#69311f',11],['#77391f',7]];
 let dy=[0,1,0,0,1,2,4][j],step=max(2,fl(Math.hypot(u-x,v-y)/4)),[f,sz]=q[j];
 for(let n=0;n<=step;n++){
    let i=round(x+(u-x)*n/step),k=round(y+(v-y)*n/step);
    let g=round(sin(i*.19)*1.6+cos(k*.21)*1.1);
    let r=sz+g,id=32*j+r;
    if(!earthBrush.has(id))earthBrush.set(id,paint(canvas(2*r+3,2*r+1),()=>e(r+1,r,r+1,r,f)));
    c.drawImage(earthBrush.get(id),i-r-1,k+dy-r)
 }
}
function ladder(x,y,h=70){
 for(let a of [-8,7]){b(x+a-1,y,5,h,ink);b(x+a,y,3,h-1,'#a85324');b(x+a,y,1,h-1,'#e09542')}
 for(let j=4;j<h;j+=9){box(x-10,y+j,23,5,ink);b(x-9,y+j+1,21,2,'#a65a2a');b(x-7,y+j+1,17,1,'#f7aa4b');p(x-7,y+j+2,ink);p(x+7,y+j+2,ink)}
}
function timber(x,y,h){
 box(x-5,y,11,h,ink,2);b(x-4,y+1,9,h-2,'#77371e');b(x-3,y+1,6,h-2,'#a55224');b(x-3,y+4,2,h-8,'#c87331');
 path([x+1,y+10,x,y+19,x+2,y+21,x+1,y+34],'#6b321e');p(x-1,y+23,'#f68c30');box(x-6,y+h-6,13,6,ink);b(x-5,y+h-5,11,4,'#9d4c24');b(x-4,y+h-5,9,1,'#e18935')
}
function picture(x,y,typ=0){
 at(x,y,()=>{
   box(-11,-10,23,21,ink);b(-10,-9,21,19,'#f6a740');b(-9,-8,19,17,'#9f4924');b(-8,-7,17,15,'#ffe2a0');
   if(typ===0){b(-7,-6,15,13,'#68b9bd');e(3,-3,2,2,'#fff28d');poly([-7,3,-2,-3,2,2,7,-1,7,6,-7,6],'#337158');b(-7,4,15,3,'#82a337')}
   if(typ===1)heart(0,0);
   if(typ===2){b(-7,-6,15,13,'#264258');e(-1,0,5,5,'#ffd36a');e(2,-2,4,4,'#264258');star(3,2,light,1);p(-5,-4,light)}
 })
}
function twine(x,y,w,n,h){
  for(let i=0;i<w;i++){
    let v=y+round(sin(i/w*Math.PI)*h);
    b(x+i,v,1,2,'#39191b')
  }
  for(let i=0;i<n;i++){
    let u=(i+.5)/n,xx=x+round(u*w),yy=y+round(sin(u*Math.PI)*h);
    b(xx-1,yy,3,4,dark);e(xx,yy+5,2,3,'#e96918');e(xx,yy+5,2,2,'#ffba23');e(xx,yy+5,1,2,'#fff298');glow(xx,yy+5,11,'#ffad295f');p(xx,yy+4,white)
  }
}
function roomBack(room){
 let {style,slots,x,y}=room,w=half(room),h=ht(room),r=rng(seed(x,y)),te=room.paint&&room.paint!=='oak'?stains[room.paint].slice(1):themes[style];
 const wall=grad(-h,h,['#32181c','#73331f',te[1],te[0],'#9a4824']);
 edges(0,0,room,-4,wall);
 for(let j=0;j<300;j++){
   let u=r.n(-w+8,w-10),v=r.n(-h+13,-3);
   if(v< -h*(1-.27*(u/w)**4))continue;
   b(u,v,r.n(1,7),r.n(1,3),r.pick(['#ffb73823','#3812182e','#e9923022']))
 }
 // Warm timber wainscot and skirt.
 b(-w+4,-23,w*2-8,27,'#5b281e');
 for(let i=-w+4;i<w-5;i+=7){b(i,-22,6,25,r.pick(['#98401c','#a54b1d','#854024']));b(i+1,-21,1,19,'#b96422');b(i+3,-20+r.n(0,6),1,9,'#6f321a')}
 board(-w+5,-25,w*2-10,4);board(-w+5,-6,w*2-10,5);
 for(let s of [-1,1]){
   let xx=(w-10)*s;
   timber(xx,-h+14,h-13);
   l(xx-2,-h+31,xx-s*20-2,-h+12,ink,6);l(xx-1,-h+31,xx-s*20-1,-h+12,'#a85528',4);l(xx,-h+31,xx-s*20,-h+12,'#e48131');
 }
 board(-w+8,-h+9,2*w-16,7);
 for(let i=-w+18;i<w-13;i+=24){b(i,-h+10,2,4,'#784021');p(i,-h+10,light)}
 if(style===0){
    // A softly glowing round window, shelves, and a garland.
    let u=0,v=-44;
    e(u,v,20,20,'#72341e');e(u,v,18,18,ink);e(u,v,16,16,'#e58c30');e(u,v,14,14,'#77301b');e(u,v,12,12,'#ffb734');e(u,v,11,11,'#ffdf61');e(u-3,v-3,8,8,'#fff099');
    b(u-1,v-13,3,27,'#803517');b(u-13,v-1,27,3,'#78331b');b(u-1,v-12,1,23,'#b85c1d');b(u-12,v-1,23,1,'#b85c1d');
    board(-19,-28,39,5);glow(0,-42,41,'#ffcb353f');
    board(-68,-37,34,5);books(-65,-37,16);jar(-42,-37,2);picture(43,-44,0);picture(66,-40,1);
    twine(-88,-68,80,7,9);twine(8,-68,80,7,9);
    for(let a of [-83,83]){glow(a,-42,37,'#ff9e235c');lantern(a,-66,11)}
 }else{
   if(room.kind!=='blank')twine(-w+19,-h+12,w*2-38,6,7);
   if(style===1){
      board(-29,-39,54,5);
      for(let i=-2;i<=1;i++)jar(i*12+3,-39,i+2);
      board(-29,-21,54,5);for(let i=0;i<4;i++)jar(i*12-21,-21,(i+2)%4);
      if(slots>3)for(let d of [-1,1]){
        const u=d*43;board(u-12,-24,25,4);jar(u-6,-24,3);jar(u+6,-24,1);
        if(slots>=6){board(d*79-15,-37,30,4);jar(d*79-6,-37,0);jar(d*79+7,-37,2)}
      }
      for(let a of [-43,39])glow(a,-32,38,'#ff9e2359');
   }
   if(style===2){
      picture(4,-38,2);board(24,-38,22,4);books(27,-38,15,3);glow(-31,-33,32,'#fe873e42');
      if(slots>3){board(-49,-31,26,4);books(-46,-31,19,2);lantern(w-23,-h+15,7)}
      if(slots>=6)for(const d of [-1,1])picture(72*d,-39,1)
   }
   if(style>=3&&(!room.kind||room.kind==='den')){picture(0,-41,style===3?1:0);glow(0,-34,43,'#ffac4533')}
   for(let s of [-1,1])if(style!==2||s===-1)lantern(s*(w-23),-h+15,7);
 }
 roomFeature(room,w,h);
 // Dusty planks with an upholstered rug.
 b(-w+2,-1,w*2-3,7,'#411e1b');
 let i=-w+2;while(i<w-2){let n=min(r.n(12,29),w-i-1);b(i,-1,n-1,5,'#aa5828');b(i,0,n-1,2,'#f59737');b(i+1,-1,n-2,1,'#ffd76b');b(i+2,2,n-4,1,'#ce6e23');p(i+1,1,'#74311b');i+=n}
 if(style!==1&&!['blank','pool'].includes(room.kind)){
   let sw=style===0?49:28;
   box(-sw,-3,2*sw+1,7,'#67221d',2);box(-sw+2,-3,sw*2-3,6,style===0?'#be3826':te[2],1);b(-sw+6,-2,sw*2-12,1,te[3]);b(-sw+5,1,sw*2-10,1,'#fcaa4a');
   for(let j=-sw+9;j<sw-5;j+=6)b(j,0,2,1,te[3])
 }
 for(let i=0;i<8;i++){
   let u=(i%2?1:-1)*r.n(w-29,w-5);
   vine(u,-h+8+r.n(-3,2),r.n(5,18),r)
 }
 for(let s of [-1,1]){leaf(s*(w-3),-2,-1);leaf(s*(w-3),-1,1)}
}
const backs=new Map();
function roomArt(room){
 if(room.kind==='theater'){at(room.x*TILE,room.y*TILE,()=>theaterArt(null));return}
 let k=[room.style,room.slots,room.kind,room.paint].join('-'),sz=half(room);
 if(!backs.has(k))backs.set(k,paint(canvas(2*sz+40,116),()=>at(sz+20,93,()=>roomBack(room))));
 c.drawImage(backs.get(k),room.x*TILE-sz-20,room.y*TILE-93)
}
function passages(x,y,w,h){
 let ss=G.paths.filter(a=>a[0]>x-80&&a[1]>y-52&&a[0]<x+w+80&&a[1]<y+h+100);
 let rooms=nearbyRooms(x,y,w,h);
 for(let j=0;j<7;j++){
    for(let a of ss)tunnel(a,j);
    if(j<5)for(let room of rooms)edges(room.x*TILE,room.y*TILE,room,[8,6,3,0,-3][j],['#341d20','#83401f','#aa5425','#30171b','#51231a'][j])
 }
 for(let a of ss){
   let [x,y,u,v]=a;
   if(x===u&&y===v)continue;
   if(x===u){
     ladder(x,min(y,v)-17,abs(v-y)+19);
   }else if(abs(x-u)===abs(y-v)){
     let dir=Math.sign(u-x);
     for(let j=0;j<4;j++){
       let i=j*.25,xx=round(x+(u-x)*i),yy=round(y+(v-y)*i);
       b(xx-4,yy-5,9,4,'#3e1b14');b(xx-4,yy-5,8,2,'#bc6625');b(xx-3,yy-5,5,1,'#ea9637')
     }
   }
   if(x===u&&y===v)continue;
   let r=rng(seed(x,y,34));
   if(y>25&&((x!==u&&r()<.17)||((x===-120||x===120)&&y===100))){let u=x+r.n(-4,4);glow(u,y-17,30,'#ff963562');lantern(u,y-32,2)}
   if(y>25&&r()<.24)vine(x+10,y-33,8,r)
   for(let i=0;i<19;i++)b(x+r.n(-10,10),y+r.n(-26,-3),r.n(1,4),1,r.pick(['#f295333d','#321b1838']))
 }
 // The entrance tunnel is always open above the main ladder.
 if(y<45&&y+h>-94&&x<345&&x+w>-205){entry();surfaceArt();ladder(-1,1,32)}
 for(let room of rooms)roomArt(room);
 return rooms
}

