// The label is drawn once, then wrapped onto the glass. No image downloads.
function wildflowerLabel(){
 const w=512,h=576;
 const c=typeof document!=='undefined'&&document.createElement?.('canvas');
 if(!c||!c.getContext)return pixels(1,1,new Uint8Array([217,211,169,255]));
 c.width=w;c.height=h;
 const g=c.getContext('2d');
 if(!g?.fillRect)return pixels(1,1,new Uint8Array([217,211,169,255]));
 const ink='#284f49',cream='#fff6d8',sage='#427565';
 g.fillStyle='#151610';g.fillRect(0,0,w,h);
 g.fillStyle=cream;g.fillRect(0,127,w,h-127);
 g.lineWidth=3;g.strokeStyle=sage;g.fillStyle=ink;
 for(let s of [-1,1]){
  g.save();g.translate(256,510);g.scale(s,1);
  for(let branch=0;branch<3;branch++){
   const a=branch*70;
   g.beginPath();g.moveTo(a,0);g.bezierCurveTo(a+71,-98,a-31,-131,a+52,-233);g.stroke();
   for(let j=0;j<12;j++){
    const x=a+17+8*cos(j*.7)+j*1.6,y=-16-j*18,l=j%2?1:-1;
    g.beginPath();g.ellipse(x+12*l,y,16,4.7,-.5*l,0,TAU);g.fill()
   }
   for(let j=0;j<5;j++){
    let t=j*TAU/5;
    g.beginPath();g.ellipse(a+52+11*cos(t),-233+11*sin(t),10,5,t,0,TAU);g.stroke()
   }
  }
  g.restore()
 }
 g.fillStyle=ink;g.fillRect(0,498,w,83);
 for(const [r,col] of [[146,'#16170f'],[127,sage],[121,'#c2c5a0'],[118,sage],[111,'#9cb6a3'],[109,sage]]){
  g.beginPath();g.arc(256,140,r,0,TAU);g.fillStyle=col;g.fill()
 }
 g.fillStyle=cream;g.textAlign='center';g.font='bold 24px serif';
 [...'THISTLEROCK'].forEach((letter,i)=>{
   g.save();g.translate(256,140);g.rotate((i-5)*.238);g.fillText(letter,0,-85);g.restore()
 });
 g.font='bold 26px serif';g.fillText('MEAD',256,123);g.fillText('CO',256,149);
 g.strokeStyle=cream;g.lineWidth=2;
 for(let j=-1;j<2;j++){
  g.beginPath();g.ellipse(256+j*32,183,12,30,j*.89,0,TAU);g.stroke()
 }
 g.font='bold 21px serif';g.fillText('PIEDMONT WILDFLOWER',256,544);
 return pixels(w,h,new Uint8Array(g.getImageData(0,0,w,h).data.buffer),true)
}
const pine=0x365948,walnut=0x68331e,hazel=0xa85a2f,honeyOak=0xce8746;
const brass=0xe2a644,porcelain=0xffe5b6,plum=0x762935;
function dish(x,y,z,r,h,c,k=19,n=20){
 log([x,y-h*.5,z],[x,y+h*.5,z],r*.88,r,c,k,n)
}
function ringH(x,y,z,r,w,col,k=6,n=24){hoop(x,y,z,r,w,col,k,true,n)}
function soft(x,y,z,a,b,d,c,k=19,n=12,m=7,tilt=0){
 ball([x,y,z],[a,b,d],c,k,n,m,tilt)
}
function taper(x,y,z,h=.49){
 dish(x,y+.037,z,.168,.07,brass,6);dish(x,y+.116,z,.068,.15,0x92511f,6);
 dish(x,y+.21,z,.124,.076,brass,6);dish(x,y+.20+h*.5,z,.089,h,0xffdf98,19);
 log([x,y+h+.21,z],[x,y+h+.297,z],.012,.012,0x281513,0,5);
 flame(x,y+h+.257,z,.067,.172)
}
function flame(x,y,z,r,h){
 const k=B.v.length;
 soft(x,y+h*.71,z,r,h,r,shade(0xff8112,0xffed78),7,9,6,-.14);
 soft(x,y+h*.37,z,r*1.03,h*.6,r*1.03,0xfff7bc,7,8,5);
 for(let i=k;i<B.v.length;i+=10)B.v[i+9]+=.82*clamp((B.v[i+1]-y)/h*.59)
}
function mead(x,y,z,ang=0,s=1){
 const dark=0x151518;
 const profile=[[0,.15],[.026,.184],[.84,.183],[.885,.169],[1.037,.075],[1.414,.071],[1.43,.08],[1.51,.08]];
 for(let i=1;i<profile.length;i++){
  const [a,b]=profile[i-1],[d,e]=profile[i];
  log([x,y+a*s,z],[x,y+d*s,z],b*s,e*s,dark,24,24,false)
 }
 dish(x,y+1.527*s,z,.073*s,.061*s,0xca8249,5);
 for(let j=-1;j<=1;j+=2){
  let first=B.v.length/10;
  for(let i=0;i<=26;i++){
   let a=(i/26-.5)*PI+ang+(j>0?PI:0);
   for(let t=0;t<2;t++){
    let u=first+2*i;
    B.vert([x+.187*s*sin(a),y+s*(.795-.679*t),z+.187*s*cos(a)],[sin(a),0,cos(a)],[i/26,t,1],25);
    if(i&&t)B.quad(u-2,u-1,u+1,u)
   }
  }
 }
}
function goblet(x,y,z,wine){
 const glass=0xb4946f;
 dish(x,y+.02,z,.139,.031,glass,24);dish(x,y+.165,z,.024,.28,0xddba82,24,9);
 soft(x,y+.369,z,.155,.129,.155,wine?0x86152a:0xec9320,24,17,9);
 dish(x,y+.416,z,.153,.039,wine?0xb22948:0xffbd39,24);
 ringH(x,y+.544,z,.145,.009,0xffe3bc,14,26);
 for(let a of [-1.23,1.84,2.18]){
   const p=[x+sin(a)*.151,y+.372,z+cos(a)*.151];
   log(p,add(p,[0,.163,0]),.009,.005,0xffeed4,14,6)
 }
}
function vase(x,y,z,c,flowers=false,s=1){
 soft(x,y+.21*s,z,.257*s,.249*s,.257*s,c,19);
 dish(x,y+.432*s,z,.141*s,.17*s,c);ringH(x,y+.517*s,z,.128*s,.023*s,porcelain,19,16);
 ringH(x,y+.242*s,z,.255*s,.013*s,brass,6,16);
 if(flowers)for(let i=0;i<8;i++){
   let a=i*2.36,b=[x+.32*s*sin(a),y+s*(.83+.17*cos(i*1.4)),z+.32*s*cos(a)];
   log([x,y+.4*s,z],b,.016,.008,0x486928,0,5);
   soft(...lerp([x,y+.39*s,z],b,.55),.107*s,.042*s,.046*s,0x749b40,0,7,4,a);
   for(let j=0;j<5;j++){
    let t=j*TAU/5;
    soft(...add(b,[.064*s*cos(t),.066*s*sin(t),0]),.054*s,.049*s,.057*s,[0xffb633,0xffefbe,0xc38cd4][i%3],0,6,4)
   }
   soft(...b,.057*s,.05*s,.054*s,0xee741d,0,7,4)
 }
}
// The two claret bottles use deep shoulders, foil necks and a ridge seal.
function claret(x,y,z,s,turn){
 const c=0x241927;
 const profile=[[0,.129],[.081,.153],[.732,.149],[.802,.137],[.93,.057],[1.269,.056]];
 for(let i=1;i<profile.length;i++){
  let [u,a]=profile[i-1],[v,b]=profile[i];
  log([x,y+s*u,z],[x,y+s*v,z],a*s,b*s,c,24,22,false)
 }
 dish(x,y+.598*s,z,.154*s,.398*s,0xffe6bd,19);
 for(let j of [.194,.576,.921])ringH(x,y+s*j,z,s*(j<.7?.152:.059),.009,brass);
 dish(x,y+1.298*s,z,.063*s,.31*s,0x882333,19);
 dish(x,y+1.261*s,z,.071*s,.044*s,brass,6);
 for(let t of [turn,turn+PI]){
  const a=x+.147*s*sin(t),b=z+.147*s*cos(t);
  soft(a,y+s*.398,b,s*.083,s*.105,s*.083,0x702439,19);
  for(let j=0;j<6;j++)soft(x+s*.229*sin(t+(j%3-1)*.126),y+s*(.43-.038*floor(j/3)),z+s*.229*cos(t+(j%3-1)*.126),.017,.017,.017,brass,6,7,4)
 }
}
function meal(){
 // A trestle table with a carved edge, an embroidered runner and place settings.
 const y=1.31;
 for(let j of [-1,1]){
  const z=j*2.56;
  box(0,.122,z,2.93,.235,.43,walnut);
  for(let k of [-1,1]){
   const x=k*.93;
   dish(x,.59,z,.239,1.06,hazel,5);
   for(let h of [.24,.31,.92,1.04])ringH(x,h,z,.222,.056,walnut,5,14);
   beam([x,.48,z],[1.55*k,1.15,z],.196,.204,hazel)
  }
  box(0,.986,z,2.84,.19,.38,walnut)
 }
 box(0,.53,0,.28,.21,5.3,walnut);box(0,1.114,0,3.37,.235,6.74,walnut);
 box(0,1.171,0,3.49,.061,6.84,0xda984f);
 for(let i=-4;i<=4;i++)box(i*.39,1.24,0,.386,.14,6.94,tint(0x99502a,0xcb7841,rnd()),1);
 box(0,y+.016,0,1.33,.024,6.95,0x984232,0);
 for(let s of [-1,1]){
  box(s*.604,y+.031,0,.023,.009,6.96,brass,6);
  for(let i=-15;i<=15;i++)soft(s*.533,y+.031,i*.213,.044,.01,.065,0xf6c776,0,6,3);
  box(0,y-.352,s*3.491,1.33,.754,.033,0x984232,0);
  box(0,y-.645,s*3.512,1.33,.038,.017,brass,6);
  for(let i=-7;i<=7;i++)log([i*.088,.58,s*3.49],[i*.088,.48,s*3.49],.021,.038,0xffda8d,0,6)
 }
 function plate(x,z,r=.349,h=y+.032){
  dish(x,h,z,r,.052,porcelain);
  ringH(x,h+.034,z,r*.937,.016,0x5c8968,19);
  ringH(x,h+.031,z,r,.019,0xffe6b4,19);
 }
 for(let s of [-1,1]){
  for(let i=-1;i<=1;i++){
   let z=i*2.26,x=s*1.293;
   plate(x,z);
   for(let j=-1;j<=1;j++)soft(x+j*.1,y+.125,z+.09*cos(4*j),.139,.086,.107,[0xb64c1e,0xf6b640,0x718335][j+1],19,9,5);
   box(x,y+.069,z+s*.48,.514,.057,.197,pine,0);
   beam([x-.224,y+.109,z+s*.49],[x+.21,y+.109,z+s*.49],.044,.033,brass,6);

  }
  plate(0,2.983*s,.369,y+.059);

  taper(-s*.85,y+.03,s>0?2.31:-1.97,.69);
 }
 function pie(x,z){
  plate(x,z,.61,y+.06);
  dish(x,y+.155,z,.537,.177,0xb7531c);dish(x,y+.244,z,.485,.055,0x9d3620);
  ringH(x,y+.252,z,.511,.057,0xffbc51,19,32);
  for(let i=-3;i<=3;i++){
    let a=i*.135,b=sqrt(.48**2-a*a);
    box(x+a,y+.29,z,.061,.034,b*2,0xf1a449,19);
    box(x,y+.31,z+a,b*2,.034,.061,0xffca61,19)
  }
  for(let i=0;i<26;i++){
   let a=i*TAU/26;soft(x+.51*sin(a),y+.276,z+.51*cos(a),.068,.052,.072,0xffbd57,19,7,4)
  }
 }
 pie(-.11,1.86);
 function fruit(x,z){
  dish(x,y+.157,z,.412,.24,0x40705a);ringH(x,y+.28,z,.411,.033,brass,6);
  for(let j=0;j<9;j++){
   let a=j*2.4,u=x+cos(a)*(j>5?.13:.274),v=z+sin(a)*(j>5?.13:.274),h=y+(j>5?.52:.33);
   soft(u,h,v,.154,.15,.157,j%3?0xd12b24:0xdbb53f,19,11,7);
   log([u,h+.099,v],[u+.03,h+.209,v],.018,.009,walnut,5,6);
   soft(u-.044,h+.144,v,.083,.033,.042,0x7d923c,0,7,4,.3)
  }
 }
 fruit(.31,.879);
 plate(0,-.226,.704,y+.06);
 soft(0,1.659,-.226,.409,.295,.551,shade(0x7b2614,0xe79034),19,19,12);
 for(let s of [-1,1]){
  soft(s*.309,1.602,.025,.155,.16,.24,0xc26422,19,12,7);
  log([s*.321,1.6,.172],[s*.414,1.717,.354],.045,.036,porcelain,19);
  soft(s*.42,1.712,.36,.078,.057,.068,porcelain)
 }
 for(let i=0;i<16;i++){
  let a=TAU*i/16;
  soft(.559*cos(a),1.493,-.226+.58*sin(a),.121,.086,.098,[0xe77124,0x68852a,0xebad31,0x91ad3d][i%4],19,8,5)
 }
 plate(.024,-2.024,.508,y+.064);
 for(let i=-1;i<2;i++){
  const z=-2.024+i*.224;
  soft(.029,1.543,z,.416,.151,.149,shade(0xb95823,0xf7b75c),19,14,8);
  for(let j=-1;j<=1;j++)soft(.04+.157*j,1.689-.016*abs(j),z,.026,.017,.081,0xffd595,19,7,4)
 }
 dish(-.248,1.51,-1.185,.361,.284,0x577657);
 for(let i=0;i<21;i++)soft(-.248+.26*cos(i*2.4),1.66+.05*sin(i*3),-1.185+.236*sin(i*2.4),.1,.095,.089,[0x83a73e,0xedb33c,0x517632][i%3],19,7,4);
 mead(.764,1.32,1.65,.07,.94);mead(-.757,1.32,-2.68,2.78,.82);
 claret(-.701,1.326,.532,.903,-.35);
 claret(.715,1.326,-.422,.871,1.12);
 vase(.533,1.347,-1.127,pine,true,.76)
}
