// Two rooms face each other across a barrel-vaulted gallery. Its far end
// opens onto the study. Furniture is modeled in the doorway's own frame.
const galleryZ=-3.82,bedX=16.3,studyX=22.1,doorInset=2.335;
const chambers=[
 {name:'Moonflower Room',x:bedX,z:galleryZ-doorInset,a:0,cloth:0x315472,trim:0x74b0ae},
 {name:'Clover Room',x:bedX,z:galleryZ+doorInset,a:PI,cloth:0x883d4b,trim:0xb78c41},
 {name:'The Study',x:studyX,z:galleryZ,a:-PI/2,cloth:0x275643,trim:0xb78c41}
];
for(let r of chambers)r.frame=trans(r.x,0,r.z,r.a);
function roomPoint(i,u,h,w){
 const {x,z,a}=chambers[i];
 return [x+cos(a)*u+sin(a)*w,h,z-sin(a)*u+cos(a)*w]
}
function chamberAt(u,w){
 if(u>studyX)return 2;
 if(u>12.36&&u<20.25&&abs(w-galleryZ)>doorInset)return w<galleryZ?0:1;
 return -1
}
function archFrame(width,h,d,color){
 const point=a=>[width*cos(a),h+width*sin(a),d];
 for(let s of [-1,1]){
  log([s*width,0,d],[s*width,h,d],.153,.136,color,5,12);
  for(let j of [.15,h])box(s*width,j,d,.391,.133,.366,honeyOak)
 }
 for(let i=0;i<24;i++){
  let a=i*PI/24,b=a+PI/24;
  log(point(a),point(b),.146,.146,color,5,10,false);
  log(add(point(a),[0,0,.109]),add(point(b),[0,0,.109]),.049,.049,honeyOak,5,6,false)
 }
}
function roomShell(room,index){
 const r=3.93,d=8.29,wall=index===0?0x9c785f:index===1?0xc18853:0xb88b56;
 const arc=a=>[r*cos(a),2.38+2.81*sin(a)];
 for(let i=0;i<28;i++){
  let t=i*PI/28,end=t+PI/28,q=B.v.length/10;
  for(let a of [t,end])for(let z of [-d,0]){
   const [x,y]=arc(a);B.vert([x,y,z],unit([-cos(a)/r,-sin(a)/2.81,0]),wall,3)
  }
  B.quad(q,q+1,q+3,q+2);
  for(let z of [-.25,-3.26,-6.24,-8.015]){
   const p=a=>[3.829*cos(a),2.38+2.711*sin(a),z];
   log(p(t),p(end),.13,.13,walnut,5,9,false)
  }
 }
 box(0,2.61,-d-.106,r*2+.25,5.33,.23,wall,3);
 for(let i=0;i<17;i++)box(0,-.078,-.244-i*.489,r*2,.148,.482,tint(0x7e4127,0xb67341,rnd()),1);
 const opening=index===2?2.215:1.647;
 const spring=index===2?1.77:1.83;
 for(let s of [-1,1]){
  box(s*3.988,1.217,-d/2,.133,2.454,d,wall,3);
  box(s*3.902,.605,-d/2,.131,1.266,d,walnut);
  for(let j=0;j<11;j++)box(s*3.823,.631,-.36-j*.757,.065,1.132,.699,hazel);
  for(let h of [.097,1.192])box(s*3.761,h,-d/2,.218,.14,d,honeyOak);
  for(let z of [-.25,-3.26,-6.24,-8.015])log([3.821*s,0,z],[3.821*s,2.41,z],.165,.147,walnut,5,10);
  box(s*(r+opening)/2,2.56,0,r-opening,5.26,.134,wall,3)
 }
 for(let j=0;j<48;j++){
  let x=(j-23.5)*opening/24,y=spring+sqrt(max(0,opening*opening-x*x));
  box(x,(y+5.27)/2,0,opening/24+.006,5.27-y,.134,wall,3)
 }
 archFrame(opening,spring,0,walnut);
 box(0,.013,-.026,2*opening,.043,.274,honeyOak);
 for(let s of [-1,1]){
  box(s*3.24,.618,-8.093,1.41,1.223,.142,walnut);
  box(s*3.24,1.22,-8.034,1.41,.108,.231,honeyOak)
 }
 // A hand-braided oval with a scalloped, embroidered border.
 const rug=index===2?0x295144:room.cloth,z=index===2?-4.871:-3.477;
 for(let i=0;i<3;i++){
  soft(0,.026+i*.016,z,2.841-.128*i,.033,2.412-.128*i,[rug,0xd8a854,rug][i],27,54,5)
 }
 for(let j=0;j<48;j++){
  const a=j*TAU/48;
  soft(2.353*cos(a),.079,z+1.906*sin(a),.081,.018,.079,j%2===0?0xf5c385:room.trim,27,6,3)
 }
}
function joinery(x,y,z,w,c){
 box(x,y+.46,z,w,.821,.771,c);
 for(let j=0;j<2;j++){
  box(x,y+.299+j*.348,z+.406,w-.124,.286,.079,hazel);
  for(let s of [-1,1])soft(x+s*w*.323,y+.297+j*.348,z+.474,.048,.049,.053,brass,6)
 }
 box(x,y+.942,z,w+.126,.148,.943,honeyOak);
 for(let s of [-1,1])for(let j of [-1,1])soft(x+s*(w/2-.085),y+.103,z+j*.322,.108,.108,.108,walnut)
}
function crystalLamp(x,y,z,scale){
 const s=scale;
 dish(x,y+.096*s,z,.256*s,.095*s,brass,6);
 dish(x,y+.281*s,z,.081*s,.21*s,hazel);
 soft(x,y+.418*s,z,.201*s,.123*s,.201*s,0x456044,19);
 log([x,y+.466*s,z],[x,y+.973*s,z],.372*s,.239*s,0xfcc779,7,18);
 ringH(x,y+.474*s,z,.37*s,.022*s,brass);
 ringH(x,y+.969*s,z,.24*s,.019*s,hazel);
 for(let i=0;i<12;i++){
  const u=i*TAU/12;
  log([x+.374*s*cos(u),y+.471*s,z+.374*s*sin(u)],[x+.241*s*cos(u),y+.972*s,z+.241*s*sin(u)],.009,.008,0xcd7b34,6,5)
 }
}
function stack(x,y,z,n){
 for(let i=0;i<n;i++){
  const a=x+.039*cos(i*5),h=y+i*.142,w=.614+.055*sin(i);
  const c=[0x40674f,0x7d2b2c,0x245373,0x92522a][i%4];
  box(a,h+.073,z,w,.086,.38,0xf9d797,19);
  for(let t of [.014,.131])box(a,h+t,z,w+.037,.028,.424,c);
  box(a-w/2,h+.073,z,.032,.125,.412,c)
 }
}
function bedroom(room,id){
 const night=id===0,cloth=room.cloth;
 // A headboard assembled from oak slats, with a convex carved crown.
 for(let j=-6;j<=6;j++){
  const a=.226*j,h=2.407-.013*j*j;
  box(a,h*.506,-7.62,.222,h,.19,hazel);
  soft(a,h,-7.62,.168,.091,.144,honeyOak,5,10,6,-.11*j)
 }
 for(let s of [-1,1]){
  joinery(s*2.382,.003,-7.136,1.153,night?0x324e59:pine);
  if(s<0)crystalLamp(s*2.398,1.035,-7.12,1.087);
  else{stack(2.114,1.033,-6.988,2);vase(2.643,1.026,-7.23,cloth,true,.816)}
  box(s*1.436,.555,-5.644,.156,.43,3.893,walnut);
  for(let b of [-7.556,-3.683]){
   let h=b<-5?2.691:1.125;
   log([s*1.472,0,b],[s*1.472,h,b],.121,.091,walnut,5,13);
   for(let t of [.213,h-.123,h])dish(s*1.472,t,b,.156,.085,honeyOak,5,13);
   soft(s*1.472,h+.11,b,.136,.173,.136,brass,6)
  }
  for(let j=0;j<9;j++){
   const x=s*(1.417+j*.076);
   const a=[x,4.201-.168*j,-7.788],b=[x+s*.369,1.888,-7.697];
   log(a,b,.134,.048,j%2?cloth:room.trim,27,8);
   log(b,[x+.111*s,.32,-7.799],.057,.117,cloth,27,8)
  }
  // Little framed silhouettes of the local trees.
  for(let j=0;j<2;j++){
   const b=-4.487+1.517*j;
   box(s*3.703,2.169,b,.135,1.338,.94,walnut);
   box(s*3.616,2.169,b,.054,1.185,.795,0xefcd84,19);
   for(let k=0;k<3;k++)log([s*3.574,1.811+.148*k,b],[s*3.574,2.34+.162*k,b],.264-k*.051,.01,k%2?0x63804a:pine,0,7)
  }
 }
 box(0,.477,-3.679,2.933,.713,.137,hazel);
 box(0,.888,-3.679,3.042,.15,.209,honeyOak);
 box(0,.739,-5.631,2.816,.42,3.661,0xf1d3a8,27);
 for(let j=0;j<4;j++){
  let x=(j%2?1:-1)*(j<2?.704:.781);
  soft(x,1.1+(j<2?.1:0),-6.929+(j<2?-.071:.351),.695,.279,.471,j<2?room.trim:0xffe2bc,27,22,11,x*.091)
 }
 for(let s of [-1,1])for(let j=0;j<12;j++)soft(s*1.388,.759,-3.962-j*.182,.133,.345,.149,cloth,27,9,6);
 bedroomArt(night);
}
function quilt(room,raised){
 const cloth=room.cloth;
 // The relief on the patchwork is modeled, including scallops and buttons.
 for(let i=0;i<7;i++)for(let j=0;j<6;j++){
  const u=(i-3)*.404,w=-3.957-j*.395;
  const c=(j+i)%2===0?cloth:room.trim;
  soft(u,.973,w,.314,.128+.024*sin(j*3+i),.305,c,27,10,6);
  if((i+j)%2===0){
   for(let k of [-1,1])soft(u,.984,w+.057*k,.054,.129,.067,0xf4c574,27,6,5);
   for(let k of [-1,1])soft(u+.071*k,.988,w,.064,.126,.052,0xffedb7,27,6,5)
  }
 }
 soft(0,1.008,-6.093,1.477,.154,.226,0xffebcd,27,48,13);
 if(raised){
  // Lift the same patchwork and its stitched hem around Pip's sleeping pose.
  const lift=(u,w)=>.749*exp(-1.8*(u*u+.512*(w+5.484)**2));
  for(let i=0;i<B.v.length;i+=10){
   let u=B.v[i],w=B.v[i+2],height=lift(u,w);
   B.v[i+1]+=height;
   B.v[i+3]+=B.v[i+4]*3.6*u*height;
   B.v[i+5]+=B.v[i+4]*1.843*(w+5.484)*height
  }
 }
}
function bedroomArt(night){
 // Sunflowers in one room and a constellation in the other.
 const hue=night?0x253866:0x955430;
 soft(0,3.474,-8.142,1.12,1.12,.091,hue,27,46,6);
 hoop(0,3.474,-8.073,1.121,.067,honeyOak,5,false,44);
 if(night){
  soft(-.074,3.531,-8.038,.539,.539,.042,0xffdf96,7,31,6);
  soft(.136,3.658,-7.996,.487,.495,.043,hue,0,31,6);
  for(let j=0;j<18;j++){
    let a=j*2.4,r=.661+.327*sin(j*1.83)**2;
    soft(cos(a)*r,3.47+sin(a)*r,-8.011,.029,.053,.029,0xffe78c,7,6,4)
  }
 }else{
  for(let i=0;i<15;i++){
   const a=TAU*i/15;
   soft(.535*cos(a),3.471+.535*sin(a),-8.026,.143,.378,.071,0xffb631,19,13,6,a-PI/2)
  }
  soft(0,3.471,-7.938,.391,.393,.087,0x623124,19,24,7);
  for(let j=0;j<25;j++){
   const a=j*2.4,r=.064*sqrt(j);
   soft(cos(a)*r,3.47+sin(a)*r,-7.857,.037,.044,.026,brass,6,6,4)
  }
 }
}
function quill(){
 const root=[0,0,0],end=[.331,.979,-.147];
 log(root,end,.021,.006,0xffd595,6,9);
 for(let i=0;i<22;i++){
  const t=.292+i*.031;
  for(let j of [-1,1]){
   const a=lerp(root,end,t),w=sin((t-.252)*4.54)*.136;
   log(a,add(a,[j*w,.117-.062*j,-.055]),.023,.009,j===-1?0xf2e7bb:0xd69e56,19,6)
  }
 }
}
function study(){
 for(let u of [-1,1]){
  bookcase(2.516*u,-7.744,0,2.304,false);
  bookcase(3.514*u,-4.116,-u*PI/2,3.341,false);
  // Copper armillary sphere above the shelves and a wall of old folios.
  for(let j=0;j<7;j++){
   let y=.614+.389*j;
   box(.982*u,y,-7.962,.43,.343,.427,j%2?0x5d4833:0x285845);
   box(.974*u,y,-7.741,.288,.133,.04,brass,6)
  }
 }
 // A framed relief of Skyline Drive behind the desk.
 box(0,2.688,-8.031,2.721,2.45,.176,walnut);
 box(0,2.688,-7.904,2.557,2.322,.072,brass,6);
 box(0,2.688,-7.85,2.397,2.191,.062,0xd69f5a,19);
 for(let j=0;j<4;j++)for(let i=0;i<24;i++){
  const h=.856+.146*sin(i*.377+j)+.272*sin(i*.205+4*j)-j*.127;
  box((i-11.5)*.096,1.674+h*.5,-7.807+.043*j,.097,h,.035,[0x944f45,0x74445a,0x424768,0x194745][j],0)
 }
 soft(-.487,3.127,-7.781,.316,.31,.045,0xffc969,7,26,9);
 for(let j=0;j<8;j++){
  let a=j*TAU/8;
  const q=[.692,3.179,-7.764];
  log(q,add(q,[.318*sin(a),.311*cos(a),.002]),.038,.001,pine,0,5)
 }
 // Kneehole desk, turned feet, drawer pulls and a green leather inset.
 for(let s of [-1,1]){
  const a=s*1.398;
  joinery(a,.195,-4.956,1.036,walnut);
  for(let j of [-1,1])for(let k of [-1,1]){
   const b=a+j*.368,w=-4.934+k*.357;
   log([b,0,w],[b,.494,w],.123,.086,walnut,5,11);
   soft(b,.161,w,.154,.128,.154,hazel,5)
  }
  for(let j=0;j<3;j++){
   box(a,1.539+j*.189,-5.619,1.005,.169,.391,walnut);
   box(a,1.539+j*.189,-5.414,.928,.146,.039,hazel);
   soft(a,1.537+j*.189,-5.375,.058,.045,.053,brass,6)
  }
 }
 box(0,1.162,-4.947,4.228,.278,1.824,walnut);
 box(0,1.283,-4.947,4.343,.106,1.949,honeyOak);
 box(0,1.346,-4.85,2.345,.023,1.337,brass,6);
 box(0,1.361,-4.85,2.267,.016,1.266,0x205346,27);
 openBook(-.165,1.364,-4.639,1.347,0x862e32);
 // A sand shaker, ink, brass reading glasses and sealing wax.
 dish(.821,1.554,-4.699,.154,.144,0x182331,24);
 ringH(.821,1.571,-4.699,.122,.024,brass);
 dish(.821,1.597,-4.699,.071,.055,0x15141c,24);
 for(let j=0;j<2;j++){
  const u=-1.706+.248*j;
  ringH(u,1.362,-4.312,.115,.014,brass,6,18);
  log([u,1.365,-4.417],[u+.137,1.369,-4.734],.014,.012,brass,6,6)
 }
 log([-1.137,1.41,-4.611],[-1.264,1.407,-4.253],.042,.043,0xa42724,0,9);
 stack(1.602,1.363,-4.474,3);stack(-.373,1.373,-5.612,2);
 taper(-1.489,2.013,-5.524,.55);taper(-1.147,2.016,-5.49,.228);
 // A brass and lapis globe in a meridian ring.
 dish(1.404,2.095,-5.593,.264,.084,hazel);
 log([1.404,2.097,-5.593],[1.404,2.453,-5.593],.073,.059,brass,6);
 soft(1.404,2.666,-5.593,.352,.368,.349,0x28657a,19,28,14);
 hoop(1.404,2.666,-5.593,.413,.023,brass,6);
 ringH(1.404,2.666,-5.593,.358,.013,brass);
 for(let j=0;j<32;j++){
  const a=j*2.4,t=.722*sin(j*.37);
  if(sin(a*2+t*5)<-.16)continue;
  soft(1.404+.311*cos(t)*cos(a),2.666+.331*sin(t),-5.593+.31*cos(t)*sin(a),.091,.083,.061,0xd9b25c,19,8,5)
 }
 for(let i=0;i<3;i++){
  let a=-1.834+i*.151;
  log([a,1.434,-5.165],[a+.427,1.443,-4.863],.083,.082,0xffde9f,19,13)
 }
 stool(0,-3.258,PI,true);
 for(let j=0;j<2;j++)for(let i=0;i<7;i++){
  const u=2.042+i*.219;
  soft((j?1:-1)*u,4.381-.498*(u-2),-6.955,.139,.261,.075,pick([pine,0x647c35,0x729936]),0,8,5,.35*i)
 }
}
function longHall(){
 vault(12.46,studyX,true,true);
 box(17.32,-.106,galleryZ,9.719,.199,4.69,honeyOak,1);
 box(15.24,.012,galleryZ,13.591,.028,2.186,0x246155,27);
 for(let s of [-1,1]){
  box(15.242,.029,galleryZ+s*.952,13.589,.017,.068,brass,6);
  for(let i=0;i<39;i++)soft(8.728+i*.343,.033,galleryZ+s*.763,.036,.012,.057,0xffc278,27,6,3);
  const b=galleryZ+s*doorInset;
  box(21.21,1.662,b,1.97,3.361,.177,hazel);
  for(let j=0;j<2;j++){
   const a=13.568+5.514*j;
   box(a,1.514,b-s*.163,.931,.131,.482,walnut);
   taper(a,1.579,b-s*.237,.648)
  }
 }
 for(let i=0;i<3;i++){
  const a=11.427+i*4.538;
  log([a,4.429,galleryZ],[a,3.672,galleryZ],.031,.028,brass,6);
  soft(a,3.479,galleryZ,.194,.308,.193,0xffcb64,7);
  ringH(a,3.201,galleryZ,.188,.033,brass);
  ringH(a,3.734,galleryZ,.213,.033,brass)
 }
}
function buildWing(){
 const corridor=stagePart(longHall),pen=stagePart(quill);
 const rooms=chambers.map((r,i)=>stagePart(()=>{roomShell(r,i);if(i===2)study();else bedroom(r,i)}));
 const duvets=chambers.slice(0,2).map(r=>[false,true].map(raised=>stagePart(()=>quilt(r,raised))));
 const paw=stagePart(()=>{
  log([.398,1.678,-3.61],[.251,1.743,-4.18],.156,.144,0xca6b2d,16,16);
  soft(.205,1.761,-4.279,.166,.146,.211,0x96431f,16);
  for(let i=-1;i<=1;i++)soft(.145+.058*i,1.765+.037*i,-4.389,.091,.062,.103,0xae5726,16)
 });
 return function wing(eye,portal){
  draw(corridor);
  for(let i=0;i<3;i++){
   const r=chambers[i];
   if((i!==2&&eye[0]<7.48)||portal)continue;
   draw(rooms[i],r.frame);
   if(i===2){
    const writing=resting===2&&!viewOnly;
    const q=writing?trans(.021+.129*sin(5*clock),1.573+.014*cos(9*clock),-4.427+.067*sin(2*clock)):trans(.824,1.603,-4.711);
    if(writing)draw(paw,mul(r.frame,trans(.097*sin(5*clock),.016*cos(9*clock),.051*sin(2*clock))));
    draw(pen,mul(r.frame,mul(q,rotZ(writing?-.206+.159*sin(8*clock):0))))
   }else draw(duvets[i][resting===i&&!viewOnly?1:0],r.frame)
  }
 }
}
// Local coordinates of a door are (0, 0), and each room extends toward -Z.
function galleryOpen(a,b,rad){
 const along=abs(b-galleryZ),across=abs(a-bedX);
 if(a<studyX-rad&&along<doorInset-rad)return true;
 if(abs(a-studyX)<=rad+.015&&along<2.1-rad)return true;
 if(a>studyX+rad&&a<studyX+8.1-rad&&along<3.69-rad)return true;
 if(abs(along-doorInset)<=rad+.018&&across<1.499-rad)return true;
 return along>doorInset+rad&&along<doorInset+8.13-rad&&across<3.746-rad
}
function wingFloor(a,b){
 if(!galleryOpen(a,b,.435))return false;
 const id=chamberAt(a,b),dz=abs(b-galleryZ);
 if(id<0)return true;
 if(id===2){
  const d=a-studyX;
  return !(dz<2.606&&d>3.528&&d<6.339||dz<1.091&&d>2.32&&d<4.4||
    dz>2.336&&d>1.82&&d<6.471||d>6.574)
 }
 const depth=dz-doorInset;
 return !(abs(a-bedX)<1.945&&depth>3.128||depth>6.172)
}
function roomCameraBlocked(u,h,w){
 const dz=abs(w-galleryZ);
 if(!galleryOpen(u,w,.208))return true;
 const i=chamberAt(u,w);
 if(abs(dz-doorInset)<.44&&abs(u-bedX)<1.805){
  return h>1.78+sqrt(max(0,1.422**2-(u-bedX)**2))
 }
 if(i<0){
  const spring=abs(u-bedX)<1.926?3.13:1.791;
  return h>spring+(3.965-spring)*sqrt(max(0,1-(dz/2.286)**2))
 }
 const x=i===2?dz:abs(u-bedX);
 if(i===2&&(u>studyX+6.94||x>2.728&&u>studyX+2.051&&u<studyX+6.191))return true;
 return h>2.189+2.49*sqrt(max(0,1-(x/3.754)**2))
}
let resting=-1;
const restingHere=()=>atSupper||resting>=0;
const restAction=i=>['moon','clover','write'][i];
function useRoom(i){
 if(!indoors||restingHere()||crossing||paused||chamberAt(x,z)!==i)return;
 approach={x,z,yaw,pitch,zoom};
 resetStride();resting=i;nearby='rise';
 const writing=i===2;
 [x,,z]=roomPoint(i,0,0,writing?-3.258:-5.438);
 yaw=targetYaw=writing?-.84:.67;pitch=writing?.302:.516;zoom=writing?3.944:4.788;
 if(homeEffects)homeEffects('seat',true)
}
function restCamera(fy){
 const study=resting===2;
 const d=clamp(zoom+offsetZoom,2.593,study?4.549:5.159);
 const v=clamp(pitch+offsetPitch,.079,.779);
 const u=clamp(d*sin(yaw)*cos(v),study?-2.34:-3.32,study?2.34:3.32);
 const b=study?-4.18:-5.696;
 const w=clamp(b+cos(yaw)*d*cos(v),study?-6.871:-7.286,study?-.58:-.488);
 const y=clamp(1.509+sin(v)*d,study?2.537:1.818,2.283+2.19*sqrt(max(.01,1-(u/3.751)**2)));
 return {eye:roomPoint(resting,u,y,w),center:roomPoint(resting,0,study?1.601:1.366,b),fy:fy*.935}
}
function restPose(){
 const frame=chambers[resting].frame;
 if(resting===2){
  const m=mul(frame,trans(0,.823,-3.24,PI,.841));
  hero(m,0,0,0,0,clock*.246%1,1-.93*smooth(.98,1,cos(clock*1.42)),{turn:-.167+.094*sin(clock*2.01),pitch:.36+.044*cos(clock*4),writing:true});
 }else{
  const m=mul(frame,mul(trans(0,1.255+.019*sin(1.72*clock),-5.469,0,.848),nod(-1.535)));
  hero(m,0,0,0,0,clock*.103%1,0)
 }
}
