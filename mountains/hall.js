// Dimensions are in trail units. The front of the house is uphill at +Z.
const foyer=3.048,stairStart=5.54+foyer,rise=.19,run=.388,landing=stairStart+8*run;
function stairHeight(a,b){
 return abs(a)<1.85?clamp((b-stairStart)/run,0,8)*rise:0
}
function insideDoors(){
 // A door with an inset round light and two bigger front windows.
 const z=9.67+foyer,y=3.07;
 log([0,y,z+.13],[0,y,z],1.59,1.59,0x173d37,5,48);
 for(let i=-8;i<=8;i++){
  const u=i*.171,v=sqrt(1.487**2-u*u);
  box(u,y,z-.025,.164,v*2,.073,tint(0x224b36,0x416452,rnd()))
 }
 hoop(0,y,z-.07,1.582,.181,walnut,5,false,48);
 hoop(0,y,z-.17,1.487,.052,honeyOak,5,false,48);
 for(let s of [-1,1]){
  box(-1.13,y+s*.48,z-.15,.518,.109,.073,0x331b18);
  soft(-.93,y+s*.48,z-.19,.05,.046,.05,brass,6,9,5);
  box(1.083,y-.237,z-.131,.191,.395,.096,walnut);
  soft(1.08,y-.24,z-.251,.131,.13,.123,brass,6);
  let u=s*1.972;
  box(u,y+.46,z-.19,.228,.79,.23,walnut);
  box(u,y+.177,z-.385,.394,.096,.362,brass,6);
  taper(u,y+.229,z-.416,.42)
 }
 function porthole(x,y,r,z){

  hoop(x,y,z-.022,r,r*.109,walnut,5,false,54);
  hoop(x,y,z-.071,r*.912,r*.039,0xd18748,5,false,54);
  hoop(x,y,z-.119,r*1.077,r*.026,0xa05728,5,false,54);
  box(x,y,z-.072,1.855*r,r*.083,.092,walnut);
  box(x,y,z-.07,r*.084,1.86*r,.098,walnut)
 }
 porthole(0,y+.43,.401,z-.128);
 for(let s of [-1,1]){
  const a=s*4.17;
  porthole(a,3.56,1.59,z);
  box(a,2.06,foyer+9.46,3.68,.16,.702,hazel);
  vase(a+s*.91,2.139,foyer+9.34,porcelain,true,.88);
  box(a,1.05,foyer+9.42,3.27,1.926,.77,pine);
  for(let i=-1;i<=1;i++){
   box(a+i*1.05,1.1,foyer+9.011,.96,1.51,.089,0x4c6956);
   ringH(a+i*1.05,1.353,foyer+8.93,.069,.025,brass,6,12)
  }
  box(a,1.94,foyer+9.04,3.59,.123,.221,walnut)
 }
 box(0,.763,foyer+9.17,3.7,1.526,1.105,walnut);
 box(0,1.53,foyer+9.18,3.7,.08,1.18,hazel);
 for(let i=0;i<8;i++){
  const b=stairStart+(i+.5)*run,h=(i+1)*rise;
  box(0,h/2,b,3.63,h,run,walnut);
  box(0,h-.032,b-.026,3.68,.079,run+.039,honeyOak);
  box(0,h+.013,b-.024,2.32,.035,run+.045,plum,0);
  box(0,h-.086,b-run/2-.048,2.32,.174,.019,plum,0);
  for(let j of [-1,1])box(.987*j,h+.037,b-.026,.033,.015,run+.04,brass,6);
  for(let j=-2;j<=2;j++)soft(j*.366,h+.033,b,.066,.009,.10,0xf9b956,6,6,4)
 }
 for(let s of [-1,1]){
  let x=1.773*s;
  for(let i=0;i<10;i++){
   let z=stairStart+i*run,h=min(i,8)*rise;
   let post=i===0||i===8;
   let r=post?.137:.068;
   log([x,0,z],[x,h+1.047,z],r,r,hazel,5,10);
   for(let j of [.253,.751])dish(x,h+j,z,r*1.37,.092,honeyOak,5,10);
   if(post){box(x,h+1.038,z,.347,.136,.347,honeyOak);soft(x,h+1.23,z,.163,.17,.163,honeyOak,5)}
  }
  for(let h of [.231,1.013]){
   log([x,h,stairStart],[x,h+1.52,landing],.103,.103,hazel,5,12);
   log([x,h+1.52,landing],[x,h+1.52,foyer+9.67],.102,.102,hazel,5,12)
  }
 }
}
function hearthFire(){
 // Irregular river stones around the low fireplace.
 box(0,3.22,-9.66,4.31,6.44,1.08,0x593530,3);
 box(0,1.24,-8.998,3.77,2.43,.55,0x201117,3);
 const stone=()=>tint(0x634643,0xb09574,rnd());
 for(let j=0;j<8;j++){
  for(let s of [-1,1]){
   soft(s*(1.856+.08*cos(2*j)),.214+j*.454,-8.69,.514,.35,.58,stone(),3,10,6,j*.3);
  }
 }
 for(let j=0;j<=10;j++){
  let t=PI*j/10;
  soft(1.82*cos(t),1.215+1.57*sin(t),-8.62,.495,.401,.554,stone(),3,11,7,t)
 }
 box(0,.084,-8.39,4.32,.165,1.76,0x805242,3);
 box(0,3.36,-8.624,5.14,.258,1.23,walnut);
 box(0,3.517,-8.58,5.35,.126,1.29,honeyOak);
 for(let i=0;i<7;i++)for(let j=-2;j<=2;j++){
  soft(.822*j+.08*cos(i*5),3.817+i*.464,-9.07,.53,.343,.4,stone(),3,9,6,.16*sin(j+i))
 }
 // A little gilded portrait of the layered ridgelines on the mantel.
 box(0,4.74,-8.56,3.12,1.967,.19,walnut);
 box(0,4.74,-8.44,2.94,1.78,.086,brass,6);
 box(0,4.74,-8.385,2.79,1.62,.056,0xd98047,0);
 soft(.55,5.02,-8.325,.28,.271,.028,0xffcf70,7,22,12);
 for(let j=0;j<3;j++)for(let i=0;i<26;i++){
  let x=(i-12.5)*.105,h=1.08-.277*j+.145*sin(i*.456+2*j)+.06*cos(5*i+8*j);
  box(x,3.94+h*.5,-8.30+.05*j,.106,h,.065,[0x85546d,0x634460,0x233d3e][j],0)
 }
 for(let s of [-1,1]){
  taper(s*1.91,3.575,-8.43,.35);
  vase(s*2.35,3.574,-8.514,pine,true,.747);
  for(let j=0;j<3;j++){
   for(let k=0;k<4-j;k++)log([s*(2.77+.4*k+.2*j),.179+j*.322,-9.31],[s*(2.77+.4*k+.2*j),.179+j*.322,-8.04],.186,.203,0x714327,5,9)
  }
 }
 for(let i=0;i<8;i++){
  const x=(i-3.5)*.31,h=1.24-.089*abs(i-3.5)+.14*cos(i*4);
  const start=B.v.length;
  soft(x,.593,-8.361,.329,h*.62,.343,shade(0xff4e0e,0xffb517),26,10,7,.25*sin(i*5));
  soft(x,.436,-8.13,.215,h*.472,.24,shade(0xffeb52,0xffae14),26,10,7,.15*cos(i));
  for(let j=start;j<B.v.length;j+=10)B.v[j+9]+=.69*clamp((B.v[j+1]-.267)/1.24)
 }
 for(let s of [-1,1])log([s*1.34,.256,-8.09],[-s*.434,.532,-7.92],.18,.145,0x532519,5,10);
 // A black iron kettle hangs above the coals.
 log([0,1.84,-8.349],[0,2.62,-8.349],.026,.026,0x26191a,6,8);
 hoop(0,1.699,-8.34,.301,.029,0x362124,6);
 soft(0,1.31,-8.34,.506,.369,.403,0x2a1d24,24,18,11);
 dish(0,1.626,-8.34,.381,.094,0x3a2f2a,6);
 soft(0,1.68,-8.34,.092,.081,.092,brass,6);
 log([.26,1.227,-8.34],[.661,1.603,-8.33],.17,.078,0x332325,6)
}
// Oval ribs run the length of the burrow. The two passages use the same
// construction turned on its side, with round beams leading into each alcove.
function vault(from,to,side=false,crossingBay=false){
 const rad=side?2.335:8.22,upset=side?1.87:3.146,ry=side?2.42:4.09;
 const offset=side?-3.82:0;
 // Raise the spring line over both bedroom openings. The crown stays
 // level while the sides sweep up to form a transverse arch.
 const trusses=crossingBay?[from,bedX-2.101,bedX+2.101,to]:[from,to];
 const lift=t=>crossingBay&&t>from&&t<to?1.772:0;
 function point(a,t,k=0){
  const p=(rad-k)*cos(a)+offset,h=upset+lift(t)+(ry-lift(t)-k)*sin(a);
  return side?[t,h,p]:[p,h,t]
 }
 for(let i=0;i<36;i++){
  const t=i*PI/36,u=(i+1)*PI/36;
  const colors=Array.from({length:4},()=>tint(0xb76f41,0xcd915d,rnd()));
  for(let j=1;j<trusses.length;j++){
   const idx=B.v.length/10;
   let k=0;
   for(let a of [t,u])for(let d of [trusses[j-1],trusses[j]]){
    const n=unit([-cos(a)/rad,-sin(a)/(ry-lift(d)),0]);
    B.vert(point(a,d),side?[0,n[1],n[0]]:n,colors[k++],3)
   }
   B.quad(idx,idx+1,idx+3,idx+2)
  }
 }
 const rafters=crossingBay?trusses:side?[from,(from+to)*.5,to]:[-9.21,-6.53,-2.68,1.7,5.58,9.06,9.33+foyer];
 for(let d of rafters){
  for(let i=0;i<22;i++){
   let a=PI*i/22,b=PI*(i+1)/22;
   let r=side?.165:.218;
   log(point(a,d,.13),point(b,d,.13),r,r,walnut,5,9,false);
   if(!side)log(point(a,d-.099,.305),point(b,d-.099,.305),.053,.053,0xcb8442,5,6,false)
  }
  if(!side&&abs(d+3.82)<2.3)continue;
  for(let a of [0,PI]){
   let p=point(a,d,.13);log([p[0],0,p[2]],p,.231,.221,walnut,5,10)
  }
 }
}
function walls(){
 vault(-9.86,9.86+foyer);
 for(let j=-19;j<=25;j++)box(0,-.09,j*.508,16.6,.174,.502,tint(0x85502e,0xb27044,rnd()),1);
 soft(0,.007,0,4.7,.029,5.46,0x9c2429,4,82,6);
 for(let s of [-1,1]){
  box(0,3.5,s*9.95+(s>0?foyer:0),16.77,7.5,.336,0xb26c3b,3);
  const x=s*8.18;
  box(x,1.57,4.26+foyer/2,.3,3.24,11.52+foyer,0xaa7546,3);
  box(x,1.57,-8.03,.32,3.24,3.72,0xa06441,3);
  box(x,4.96,-3.82,.44,1.37,4.72,0x9d643d,3);
  // Fill the spandrels around the side tunnel without obstructing it.
  for(let j=-15;j<=15;j++){
   let z=j*.15,y=1.87+2.41*sqrt(max(0,1-z*z/5.43));
   box(x, (y+4.49)/2,z-3.82,.35,4.49-y,.157,0xb57542,3)
  }
  vault(7.87*s,12.47*s,true);
  box(10.317*s,-.12,-3.82,4.69,.233,4.74,hazel,1);
  if(s<0)box(12.519*s,2.16,-3.82,.27,4.42,4.95,0xb77742,3);
  for(let j of [-1,1]){
   box(s*10.238,.99,-3.82+2.405*j,4.69,2,.165,0x9a5839,3);
   box(s*10.237,.33,-3.82+2.263*j,4.65,.63,.183,walnut);
  }
  for(let i=0;i<4;i++)box(x-s*.2,.211+i*.325,4.08+foyer/2,.12,.31,10.68+foyer,i%2?hazel:walnut)
 }
}
function bookcase(x,z,a,w,stock){
 const start=B.v.length;
 box(0,1.98,-.28,w,3.94,.16,0x452024);
 for(let s of [-1,1])box((w/2-.085)*s,1.93,.156,.17,3.89,.866,walnut);
 for(let j=0;j<6;j++){
  const h=.139+j*.763;
  box(0,h,.143,w+.15,.117,.91,j===5?honeyOak:hazel);
  for(let k=-1;k<=1;k++){
   const u=k*(w-.25)/3;
   if(!stock&&((j+k)%3!==0)){
    let dx=u-.48;
    for(let i=0;i<6;i++){
      const t=rand(.096,.18),d=rand(.357,.565),c=pick([0x4c694b,0x425679,0x833035,0xb24d28,0x93475a,0x476369]);
      box(dx+t*.5,h+.065+d*.5,.176,t,d,.444,c,0);
      box(dx+t*.5,h+d*.771,.401,t*.91,.036,.013,brass,6);dx+=t+.019
    }
   }else if(j<5){
    let c=pick([pine,plum,0x9b572c,0xb46236,0xe6d490]);
    if(j%2===0){
     for(let r of [-1,1]){
      dish(u+r*.209,h+.292,.173,.177,.447,c,19,12);
      dish(u+r*.209,h+.55,.173,.175,.069,honeyOak,5,10)
     }
    }else vase(u,h+.069,.221,c,false,.87)
   }else if(k===0)vase(u,h+.07,.272,pine,true,.86);
   else taper(u,h+.06,.182,.243)
  }
 }
 const c=cos(a),s=sin(a);
 for(let i=start;i<B.v.length;i+=10){
  const A=B.v[i],Z=B.v[i+2],u=B.v[i+3],v=B.v[i+5];
  B.v[i]=x+A*c+Z*s;B.v[i+2]=z-A*s+Z*c;
  B.v[i+3]=u*c+v*s;B.v[i+5]=-u*s+v*c
 }
}
function furniture(){
 for(let s of [-1,1]){
  bookcase(s*7.538,1.02,-s*PI/2,3.646,s<0);
  if(s<0)bookcase(s*11.974,-3.82,-s*PI/2,3.742,s>0);
  bookcase(s*5.376,-9.075,0,3.66,s<0);
  box(s*7.046,.698,5.079,1.393,1.379,3.93,pine);
  box(s*7.046,1.417,5.079,1.568,.137,4.117,honeyOak);
  for(let j=-1;j<=1;j++){
   let b=5.079+j*1.255;
   box(s*6.32,.74,b,.082,1.074,1.14,0x54755c);
   soft(s*6.244,.797,b,.094,.082,.081,brass,6);
   if(j===1)vase(s*6.911,1.483,b,porcelain,true,1.30);
   else if(j===0)for(let i=-1;i<=1;i++)mead(s*6.998,1.49,b+i*.379,-s*PI/2,.774);
   else taper(s*6.51,1.492,b,.811)
  }
  for(let i=0;i<3;i++){
   let u=s*3.17+.286*i;
   taper(u,2.178,foyer+9.322,.31+i*.13)
  }
  // Greenery threaded over the front lights and archways.
  for(let j=0;j<6;j++){
    const u=rand(2.64,6.53),a=rand(.23,1.05),y=6.98-.039*u*u;
    for(let i=0;i<13;i++){
     let v=i*.1;
     soft(s*(u+sin(v*3+j)*.185),y-v*a,foyer+9.131+.06*cos(i),.145,.192,.041,pick([0x5d7931,0x798334,0x425722]),0,6,4,i%2?.62:-.62)
    }
  }
  // Hanging bunches of lavender, garlic and dried sage beside the hearth.
  for(let j=0;j<4;j++){
   let a=s*(3.029+j*.49),h=4.8+rand(-.25,.41);
   log([a,h,-8.571],[a,h+1.118,-8.571],.019,.018,hazel,5,6);
   for(let i=0;i<6;i++)soft(a+.125*sin(2.4*i),h+.12*cos(i),-8.53+.125*cos(2.4*i),.086,.241,.078,[0x9a799a,0xdab788,0x717c2f][j%3],0,7,5,.24*sin(i))
  }
 }
}
function chandelier(){
 ringH(0,4.392,0,1.732,.085,0x633023,6,40);
 ringH(0,4.264,0,1.73,.032,brass,6,42);
 for(let i=0;i<10;i++){
  const a=TAU*i/10,x=1.73*cos(a),z=1.73*sin(a);
  taper(x,4.382,z,.38+.07*cos(7*i));
  if(i%2===0)log([x,4.399,z],[0,6.399,0],.026,.026,0x45231b,6,6)
 }
 log([0,6.38,0],[0,7.471,0],.048,.053,walnut,6,8);
 soft(0,6.36,0,.168,.203,.168,brass,6)
}
// Braided leaves hang over the bookcases and across each tunnel mouth.
function greenery(){
 const leaf=()=>pick([0x54713a,0x698335,0x849339,0x35563c,0x457047]);
 function vine(point,n,width){
  let prev=point(0);
  for(let i=1;i<=n;i++){
   let f=i/n,p=point(f);
   log(prev,p,.023,.022,0x4a5330,0,5,false);
   for(let s of [-1,1]){
    const a=add(p,[s*.071,s*rand(.05,.133),rand(-.1,.1)]);
    soft(...a,width*.61,width*rand(.88,1.43),width*.58,leaf(),0,7,4,s*.72+sin(f*17))
   }
   if(i%5===0)for(let j=0;j<3;j++)soft(...add(p,[.067*sin(j*3.8),-.143+.097*cos(j*3.8),.11]),.062,.075,.065,0xbe3c28,19,7,4);
   prev=p
  }
 }
 for(let s of [-1,1]){
  vine(t=>[s*(2.48+4.83*t),5.46-.913*sin(t*PI)-.34*t,-8.167+.11*cos(t*12)],34,.167);
  vine(t=>[s*(2.69+1.89*t),4.648-.811*t-.289*sin(t*PI),-8.407],17,.126);
  vine(t=>[s*(2.25+4*t),5.671-.20*t-.317*sin(t*PI*2),foyer+9.066],27,.158);
  vine(t=>[s*(7.71-.093*sin(t*19)),1.87+2.38*sin(PI*t),-3.82+2.261*cos(PI*t)],36,.174);
  for(let j of [-1,1]){
   let a=7.634*s,b=-3.82+2.55*j;
   box(a,2.24,b,.688,.145,.65,walnut);
   taper(a-.13*s,2.315,b,.537)
  }
  for(let j=0;j<5;j++){
   let a=s*(4.28+j*.458),z=-8.456;
   if(j%2===1)vase(a,4.03,z,0x557561,true,.862);
   else taper(a,4.03,z,.23+.073*j)
  }
  for(let j=0;j<8;j++){
   let x=rand(4.11,7.108)*s,z=pick([1.7,5.58,-2.68]),h=6.77-3.94*(1-sqrt(1-(x/8.04)**2));
   const d=rand(.41,1.22);
   vine(t=>[x+.121*sin(5*t),h+.25-t*d,z+.071*cos(5*t)],7,.106)
  }
 }
}
