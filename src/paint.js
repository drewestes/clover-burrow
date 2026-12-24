'use strict';
const $=id=>document.getElementById(id), game=$('game'), ctx=game.getContext('2d',{alpha:true});
let c=ctx, time=0;
const fl=Math.floor, round=Math.round, abs=Math.abs, sin=Math.sin, cos=Math.cos, max=Math.max,min=Math.min,TAU=2*Math.PI;
const clamp=(v,lo,hi)=>max(lo,min(v,hi));
function rng(a){
  const r=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
  r.n=(a,b)=>fl(a+r()*(b-a+1));r.pick=x=>x[fl(x.length*r())];return r
}
const seed=(x,y=0,k=0)=>Math.imul(x,371131)+Math.imul(y,938473)+k*1000003+47411;
function canvas(w,h){const a=document.createElement('canvas');a.width=w;a.height=h;return a}
function paint(a,fn){let old=c;c=a.getContext("2d");c.imageSmoothingEnabled=false;c.save();fn();c.restore();c=old;return a}
function at(x,y,fn,flip=1){c.save();c.translate(round(x),round(y));if(flip!==1)c.scale(flip,1);fn();c.restore()}
function b(x,y,w,h,f){c.fillStyle=f;c.fillRect(round(x),round(y),round(w),round(h))}
function p(x,y,f){b(x,y,1,1,f)}
function e(x,y,rx,ry,f){x=round(x);y=round(y);rx=round(rx);ry=round(ry);if(rx<0||ry<0)return;
  c.fillStyle=f;for(let j=-ry;j<=ry;j++){let n=fl((rx+.43)*Math.sqrt(1-j*j/((ry+.38)**2)));c.fillRect(x-n,y+j,2*n+1,1)}
}
function l(x,y,u,v,f,w=1){x=round(x);y=round(y);u=round(u);v=round(v);let n=max(abs(u-x),abs(v-y),1);c.fillStyle=f;for(let i=0;i<=n;i++)c.fillRect(round(x+(u-x)*i/n),round(y+(v-y)*i/n),w,w)}
function path(a,f,w=1){for(let i=2;i<a.length;i+=2)l(a[i-2],a[i-1],a[i],a[i+1],f,w)}
function poly(a,f){
  let yy=a.filter((_,i)=>i%2),top=fl(min(...yy)),bot=fl(max(...yy));
  for(let y=top;y<bot;y++){
    let xs=[];for(let i=0,j=a.length-2;i<a.length;j=i,i+=2){
      let v=a[j+1],u=a[i+1];if((v>y)!=(u>y))xs.push(round(a[i]+(a[j]-a[i])*(y-u)/(v-u)))}
    xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)b(xs[i],y,xs[i+1]-xs[i],1,f)
  }
  path([...a,a[0],a[1]],f)
}
function box(x,y,w,h,f,r=1){b(x+r,y,w-r*2,h,f);b(x,y+r,w,h-r*2,f);if(r>1)b(x+1,y+1,w-2,h-2,f)}
function glow(x,y,r,a,mid='transparent'){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,mid==='transparent'&&a[0]==='#'?a.slice(0,7)+'00':mid);b(x-r,y-r,r*2,r*2,g)}
function grad(y,h,cols){let g=c.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function star(x,y,f='#fff4a1',n=2){b(x-n,y,2*n+1,1,f);b(x,y-n,1,2*n+1,f);if(n>=3)b(x-1,y-1,3,3,f);p(x,y,'#fffde1')}
const ink='#2e181d',dark='#4d2521',honey='#ffa940',light='#ffecab',white='#fff7d9';
function sprite(x,y,rows,key){
  rows.forEach((row,i)=>{for(let j=0;j<row.length;j++){const f=key[row[j]];if(f)p(x+j,y+i,f)}})
}
const scarf=[['#8a2332','#d93d31','#ff7451'],['#154c6c','#228caa','#68d6cb'],['#356035','#70aa39','#bef260'],['#743765','#a35298','#f69ac2'],['#a35412','#ed8e1d','#ffdf52'],['#294a9d','#647fd6','#b4d4ff']];
const skins=[['#63312a','#925030','#b96939','#dc8a44','#ffbb69','#ffe3a0'],['#48242a','#693730','#8b4933','#b7643d','#eb9763','#ffcf8c'],['#7a3823','#b15827','#d47e32','#ef9f47','#ffcc6d','#ffe7a7'],['#5e3334','#995042','#c36b4a','#e69763','#ffbd83','#ffe1ba'],['#45324a','#67505e','#93675b','#ae8369','#dda779','#ffdea6'],['#342839','#514554','#796f78','#a49999','#ded0ba','#fff0cf']];
function face(id,blink=false,front=false,wear=null,hat='',spicy=false){
  if(wear==='walrus'){walrusFace(id,front?0:2,blink,spicy);return}
  const [sh,mid,fur,lit,bisc,cream]=skins[id];
  for(let s of [-1,1]){
    e(s*10,-24,5,5,ink);e(s*10,-24,3,4,lit);e(s*10,-23,3,3,sh);e(s*10,-23,2,2,'#df8663');
  }
  e(0,-18,14,11,ink);e(0,-15,15,8,ink);e(0,-13,13,7,ink);
  e(0,-18,12,10,fur);e(0,-15,13,8,mid);e(0,-16,13,7,fur);
  e(0,-20,11,7,lit);e(1,-18,11,7,fur);
  b(-4,-27,8,1,bisc);b(-7,-26,4,1,bisc);
  path([-7,-19,-5,-19,-5,-18,-3,-18,-3,-20,-2,-20,-2,-19,0,-19],lit);
  b(-12,-17,2,2,lit);b(-11,-18,2,1,lit);b(10,-17,2,1,lit);
  let u=front?0:2;
  for(let s of [-1,1]){
    let x=s*7+u;
    b(x-1,-22,3,1,bisc);p(x+s*2,-21,bisc);
    if(!blink){box(x-2,-20,5,6,ink,1);b(x-1,-20,2,2,'#fff');p(x+1,-16,'#85513d');if(spicy)spiceEye(x,-17)}
    else {l(x-2,-17,x+2,-17,ink,2);p(x-2,-18,ink);p(x+2,-18,ink)}
    b(x-3,-14,5,2,'#d66d4b');b(x-2,-14,3,1,'#ff9872');
  }
  e(u,-12,8,4,bisc);e(u,-11,6,4,cream);
  b(u-3,-11,6,3,sh);b(u-2,-11,2,3,white);b(u+1,-11,2,3,white);
  for(let s of [-1,1]){let x=u+3*s;e(x,-13,3,2,cream);b(x-1,-11,3,1,sh);p(x+2*s,-12,sh);p(x-2*s,-12,sh);p(x+s,-14,'#bb7645')}
  box(u-3,-16,7,4,ink);b(u-1,-13,3,1,ink);b(u-1,-15,3,1,'#75403a');
  if(hat){outfitHat(hat);return}
  if(id===3){at(-9,-26,()=>butterfly(0,0,.64,1))}
  else if(id===4){at(8,-26,()=>{leaf(-3,0,-1);for(let j=0;j<5;j++)e(4*cos(j*TAU/5),4*sin(j*TAU/5),2,2,white);e(0,0,2,2,honey)})}
  else if(id===2){
    l(1,-28,1,-31,dark,2);e(-2,-32,4,2,'#305027');e(4,-34,4,3,'#305027');
    e(-2,-32,3,1,'#97ca34');e(4,-34,3,2,'#80bd34');l(2,-33,6,-35,'#d4fa6a');
  }else if(id===0){b(-3,-28,6,1,ink);path([-3,-28,-4,-30,1,-28,3,-30,4,-28],ink);b(-2,-28,6,1,lit);p(-3,-29,lit);p(3,-29,lit)}
}
function hog(id,mode='idle',phase=0,blink=false,front=false,look=null,acting=false){
  const {body:wear,hat,spicy,ruby}=look&&typeof look==='object'?look:look?{body:look,hat:isSuit(look)||look==='arch'?look:'',spicy:look==='spicy'}:fitting(id);
  if(id===5){jimothy(mode,phase,blink,front,wear,acting,hat,spicy,ruby);return}
  const [sh,mid,fur,lit,bisc,cream]=skins[id], [d,m,a]=scarf[id];
  const walk=mode==='walk',dig=mode==='dig',f=fl(phase*2)%2;
  const up=(walk?fl(phase*4)%2:dig?f:0);
  const squat=dig?f*3:mode==='sit'?2:0;
  at(0,0,()=>{
    if(wear!=='walrus')at(-13,-7-(walk?up:0),()=>{e(-2,-1,6,6,ink);e(-5,-3,4,5,ink);e(-3,-2,5,5,sh);e(-5,-4,3,3,mid);b(-6,-6,3,1,fur);p(-7,-4,fur)});
    if(!ruby)for(let s of [-1,1]){
      let x=s*6+(walk?(f?3:-3)*s:0),y=mode==='hover'?1:(walk&&(f?1:-1)===s)?-2:0;
      box(x-5,y-5,10,6,ink,2);box(x-3,y-4,7,3,sh);b(x,y-3,3,1,lit)
    }
    at(0,-up+squat,()=>{
      e(0,-12,12,11,ink);e(0,-12,10,10,sh);e(0,-12,10,8,mid);e(1,-11,8,8,bisc);e(1,-11,7,6,cream);
      outfitBody(wear);
      if(wear==='fig')at(1,-8,figLeaf);
      box(-11,-20,22,6,ink,2);box(-10,-19,20,5,d);b(-9,-18,18,3,m);b(-7,-15,13,1,a);
      poly([-8,-16,-12,-12,-10,-8,-4,-12,-2,-16],ink);poly([-8,-15,-11,-12,-10,-10,-5,-12,-4,-15],m);b(-10,-12,4,1,a);
      if(wear==='walrus'&&!acting)for(let s of [-1,1])flipper(11*s+(dig?4:0),-11+(walk?(f?2:-2)*s:0),s);
      at(dig?f*2:0,-10+round(sin(phase*TAU)*.72),()=>face(id,blink,front,wear,hat,spicy));
      if(!acting&&wear!=='walrus')for(let s of [-1,1]){
        let x=s*9+(dig?4:0),y=-9+(walk?(f?2:-2)*s:dig?-2:0);
        e(x,y,4,4,ink);e(x,y-1,3,3,mid);e(x,y-1,2,2,fur);b(x-2,y+1,1,2,bisc);p(x,y+2,bisc)
      }
      if(dig){
        let x=f?26:16,y=f?-3:-25;
        l(7,-11,x,y,ink,4);l(8,-10,x+1,y+1,'#eca149',2);
        box(x-3,y-3,9,8,ink,2);box(x-2,y-2,7,6,'#97a2a5',1);b(x,y-2,4,2,'#f6edcf');
      }
    });
    if(ruby)for(const side of [-1,1]){
      const x=side*(walk?(f?9:5):7);
      const y=mode==='hover'?1:walk&&(f?1:-1)===side?-2:0;
      rubySlipper(x,y,front?side:1)
    }
  })
}
function itemAcorn(x=0,y=0){
 at(x,y,()=>{
  poly([-8,-3,-5,-9,5,-6,7,-2,6,4,1,9,-5,8,-8,4],ink);
  e(-1,1,6,6,'#ad5021');e(-2,0,5,6,'#ea8626');e(-3,1,3,4,'#ffb836');b(-5,1,2,3,'#ffea82');
  poly([-9,-3,-8,-7,-5,-9,0,-10,6,-7,9,-3,9,1,6,2,-1,-3],ink);
  poly([-7,-5,-5,-8,0,-8,5,-6,7,-3,7,0,0,-4], '#8d4726');
  l(-6,-6,0,-8,'#d48133');l(1,-7,6,-4,'#bb702b');b(-4,-6,2,1,'#fbc25c');b(1,-6,2,2,'#633323');b(4,-4,2,2,'#633323');
  path([1,-9,3,-12,6,-12],ink,2);p(4,-12,'#f4b448');
 })
}
function log(x,y){
  at(x,y,()=>{poly([-8,0,2,-6,6,-5,8,-1,7,2,-3,8,-8,6],ink);poly([-6,1,2,-5,5,-4,6,0,6,1,-3,6],'#984320');
    l(-5,0,3,-4,'#de853a',2);l(-2,2,6,-2,'#653020');l(-1,4,5,1,'#c0672c');
    e(-5,4,4,4,ink);e(-5,4,3,3,'#ffbd68');e(-5,4,2,2,'#b9612d');b(-6,3,2,2,'#ffdc84')
  })
}
function wood(x,y){log(x-4,y+1);log(x+4,y+3);log(x,y-4)}
function shard(x,y,n=1,tilt=0,pal=0){
 const [shade,low,med,bright,top]=[['#183747','#117582','#0fc1bb','#61f4d7','#d8ffed'],['#3c224d','#7940b6','#ba78ee','#edacff','#fff0ff'],['#58242d','#af383d','#ef705b','#ffc180','#fff9b1']][pal];
 const pts=(...arr)=>arr.map((v,i)=>i%2?y+v*n:x+v*n-tilt*arr[i+1]*n);
 poly(pts(0,-19,6,-13,5,-2,0,0,-5,-2,-6,-13),ink);
 poly(pts(0,-17,5,-12,4,-3,0,-1,-4,-3,-5,-12),shade);
 poly(pts(0,-17,4,-12,3,-4,0,-2,-3,-4,-4,-12),low);
 poly(pts(-4,-12,0,-16,1,-10,0,-3,-3,-5),med);
 poly(pts(0,-17,4,-12,0,-10,-3,-12),bright);
 l(...pts(-3,-12,-2,-6),bright);l(...pts(-3,-13,0,-16),top);p(...pts(0,-11),top)
}
function leaf(x,y,s,clr='#659527'){l(x,y,x+s*2,y-3,'#375a24',2);b(x+(s>0?1:-4),y-4,4,3,clr);b(x+(s>0?3:-4),y-5,2,2,clr);b(x+(s>0?2:-3),y-4,2,1,'#b2cf38')}
function heart(x,y){sprite(x-5,y-5,['..##...##..','.####.####.','#ooorrroor#','#ooworrror#','#orrrrrrrr#','.drrrrrrrd.','..drrrrrd..','...drrrd...','....drd....','.....d.....'],{'#':'#83242c',d:'#bf2c35',o:'#ff916d',w:white,r:'#f1444c'})}
function lantern(x,y,h=5){
  b(x-1,y,2,h+4,'#462327');b(x,y,1,h,'#835033');y+=h;
  box(x-2,y,5,4,ink);b(x,y+1,1,2,'#ffad3a');
  box(x-5,y+3,11,13,ink,2);b(x-4,y+4,9,3,'#bd6c27');b(x-3,y+4,7,1,'#ffc054');
  b(x-3,y+7,7,6,'#fd8d1c');b(x-2,y+7,5,6,'#ffdc4d');b(x-1,y+8,3,4,'#fffac5');b(x-3,y+14,7,1,'#b46125');
  glow(x,y+10,22,'#ffae294b');glow(x,y+10,10,'#ffd33a55')
}
function spark(x,y,n=1,f=0){star(x,y,light,round(n));if(f)star(x+6,y-4,white)}

