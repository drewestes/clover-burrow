function mushrooms(x,z,s,count=3){
 for(let i=0;i<count;i++){
  let a=x+.64*i*s,b=z+sin(i*4)*s*.41,h=height(a,b),r=s*(i?rand(.32,.78):1);
  ball([a,h+.24*r,b],[.129*r,.32*r,.129*r],shade(0xe6aa71,0xfff5ce),0,10,7,.08);
  ball([a,h+.437*r,b],[.41*r,.139*r,.41*r],0xffdca9,0,12,6);
  ball([a,h+.54*r,b],[.426*r,.269*r,.426*r],shade(0xc63219,0xff6833),0,16,9,.025);
  for(let j=0;j<7;j++){
   let t=j*2.79,m=rand(.13,1.08),f=sin(m)*.41*r,w=rand(.045,.086)*r;
   ball([a+cos(t)*f,h+.536*r+.26*r*cos(m),b+sin(t)*f],[w,w*.58,w],0xffefbd,0,7,4,0)
  }
 }
}
function hut(){
 const x=-3.96,z=.855;
 group(door[0],door[1],3.6,4,()=>{
  ball([x,-.1,-1.14],[3.45,2.948,2.56],shade(0x854427,0xbc7a35),5,34,18,0,.043);
  ball([x,.038,-1.26],[3.59,3.037,2.66],shade(0x5f8725,0xafd644),3,32,16,0,.039);
  ball([x,.945,.34],[2.59,1.66,1.048],shade(0x8b4425,0xc27639),5,36,18);
  for(let i=0;i<19;i++){
   let u=(i/18-.5)*2.92;
   ball([x+2.45*sin(u),1.07+1.52*cos(u),.83],[.61,rand(.38,.55),.51],shade(0x477724,0xb8d73e),3,10,6,0,.13)
  }
  let y=1.146;
  // Round painted door, thick oak arch, little brass porthole and handle.
  log([x,y,z-.24],[x,y,z+.603],1.385,1.385,0x5d2d21,5,44);
  hoop(x,y,z+.61,1.184,.15,0xa45f2f,5,false,44);
  hoop(x,y,z+.705,1.116,.045,0xe19a45);
  for(let i=0;i<16;i++){
   let a=TAU*i/16;
   ball([x+1.248*cos(a),y+1.248*sin(a),z+.76],[.035,.035,.026],0x713c21,0,8,5)
  }
  // A live view of the hall sits just behind the moving oak leaf.
  const portal=B.v.length;
  log([x,y,z+.604],[x,y,z+.621],1.084,1.084,0xffde8b,22,56);
  for(let j=portal;j<B.v.length;j+=10){
   B.v[j+6]=.5+(B.v[j]-x)*.256;B.v[j+7]=.50+(B.v[j+1]-y)*.452
  }
  const casing=B;B=new Batch();
  log([x,y,z+.58],[x,y,z+.668],1.095,1.095,0x164448,5,44);
  for(let i=-6;i<=6;i++){
   let dx=i*.163,h=sqrt(1.069**2-dx*dx);
   box(x+dx,y,z+.695,.155,h*2,.058,tint(0x176557,0x328c70,rnd()))
  }
  let p=z+.783;
  log([x,1.57,p-.08],[x,1.57,p],.349,.349,0xffcb53,7,32);
  hoop(x,1.57,p+.016,.369,.07,0x6a321d);
  hoop(x,1.57,p+.067,.331,.022,0xf6ad43);
  box(x,1.57,p+.032,.059,.652,.04,0x83421e);box(x,1.57,p+.032,.652,.059,.04,0x83421e);
  for(let h of [.55,1.32]){
   box(x-.775,h,p-.04,.413,.085,.073,0x412f28);
   ball([x-.59,h,p],[.064,.064,.034],0xe19936,0,10,6)
  }
  ball([x+.63,.927,p],[.145,.145,.069],0x4d311e,0,12,8);
  ball([x+.63,.927,p+.074],[.102,.102,.122],0xfda522,6,14,8);
  const board=B.done();B=casing;
  const pinX=x-1.062,pinZ=z+.703;
  const place=trans(door[0]-3.96,groundY(door[0],door[1]-2.65),door[1]-.91,PI);
  doorLeaf=()=>draw(board,mul(place,mul(trans(pinX,0,pinZ,-1.57*openingAngle()),trans(-pinX,0,-pinZ))));
  for(let s of [-1,1]){
   let xx=x+s*1.86;
   log([xx,1.066,.92],[xx,1.066,1.397],.431,.431,0x70361c,5,28);
   log([xx,1.066,1.387],[xx,1.066,1.424],.343,.343,0xffcc59,7,22);
   hoop(xx,1.066,1.433,.379,.066,0xc88238,5);
   box(xx,1.066,1.473,.06,.66,.066,0x884224);box(xx,1.066,1.473,.66,.06,.066,0x884224);
   box(xx,.673,1.464,.979,.15,.34,0x803f23);
   for(let i=0;i<9;i++){
    let fx=xx+rand(-.42,.42),fy=rand(.75,.92),fz=rand(1.52,1.64);
    ball([fx,fy-.064,fz],[.129,.126,.14],0x638c28,3,8,5);
    ball([fx,fy+.031,fz+.031],[.069,.068,.072],pick([0xff7352,0xffbd17,0xfffbd0]),8,7,5)
   }
  }
  box(x-1.26,2.95,-1.19,.69,1.64,.67,0xa8542d);
  for(let i=0;i<4;i++)box(x-1.26,3.03+.227*i,-1.19,.72,.042,.69,0xe6a576);
  box(x-1.26,3.85,-1.19,.86,.25,.819,0x844129);
  for(let i=0;i<4;i++)ball([x+rand(-.11,.11),.042-i*.012,1.79+i*.382],[rand(.57,.84),.074,.263],0xd6b084,4,11,6,0,.14);

  const y0=groundY(door[0],door[1]-2.65);
  for(let i=0;i<B.v.length;i+=10){
   B.v[i]=door[0]-(B.v[i]+3.96);B.v[i+1]+=y0;B.v[i+2]=door[1]-(B.v[i+2]+.91);B.v[i+3]*=-1;B.v[i+5]*=-1
  }
  mushrooms(door[0]-2.43,door[1]-3,.72);mushrooms(door[0]+1.36,door[1]-2.89,.56,4);
 },2.34);
 for(let s of [-1,1])solids.push({x:door[0]+s*1.67,z:door[1]-.72,r:1.38,h:3});
 solids.push({x:door[0],z:door[1]-1.54,r:1.28,h:3});
}
function blade(x,y,z,a,w,h,lean,base,tip){
 let X=cos(a)*w,Z=sin(a)*w,dx=-sin(a)*lean,dz=cos(a)*lean;
 let n=unit([-sin(a),1.49,cos(a)]),t=B.v.length/10;
 B.vert([x-X,y,z-Z],n,base,2);B.vert([x+X,y,z+Z],n,base,2);
 B.vert([x+dx,y+h,z+dz],up,tip,2.87);B.tri(t,t+1,t+2)
}
function flower(x,z,h,r,c,petals=7){
 let y=height(x,z)-.03,a=rand(0,TAU),X=x+cos(a)*h*.18,Z=z+sin(a)*h*.18,Y=y+h;
 let n=unit([rand(-.68,.68),rand(.32,1),rand(-.62,1.24)]),u=unit(cross(n,[1,0,0])),v=cross(n,u),p=[X,Y,Z];
 log([x,y,z],p,.013,.008,0x517b24,2.31,3,false);
 for(let k of [-1,1])blade(x,y+h*.34,z,a+1.57*k,h*.092,h*.29,h*.39,0x548623,0x9cc735);
 for(let i=0;i<petals;i++){
  let t=i/petals*TAU,e=add(scale(u,sin(t)),scale(v,cos(t))),f=cross(e,n);
  let b=B.v.length/10,tip=add(add(p,scale(e,r)),scale(n,r*.21)),mid=lerp(p,tip,.68),wide=scale(f,r*(petals===5?.39:.286));
  B.vert(p,n,tone(c,.74),8.34);B.vert(sub(mid,wide),n,c,8.41);
  B.vert(sub(tip,scale(wide,.61)),unit(add(n,scale(e,.29))),c,8.44);B.vert(add(tip,scale(wide,.61)),n,c,8.44);
  B.vert(add(mid,wide),n,c,8.41);
  B.tri(b,b+1,b+2);B.quad(b,b+2,b+3,b+4)
 }
 let s=r*.346;
 ball(add(p,scale(n,r*.185)),[s,s,s],shade(0xe77a03,0xffd538),8.41,6,4)
}
function clover(x,z,h){
 let y=height(x,z),r=h*.46,a=rnd()*TAU;
 log([x,y-.03,z],[x,y+h,z],.009,.007,0x508324,2.22,3,false);
 for(let i=0;i<3;i++){
  let t=a+i*TAU/3,dx=cos(t)*r,dz=sin(t)*r,s=B.v.length/10,c=pick([0xaacb32,0x8ac331,0x95c739,0x69b13a]);
  let p=[x,y+h,z];
  for(let [m,l] of [[0,0],[.56,-.59],[.92,-.48],[1,-.21],[.85,0],[1,.21],[.92,.48],[.56,.59]]){
   B.vert([x+dx*m-dz*l,y+h+(.29*m+.28*abs(l))*r,z+dz*m+dx*l],unit([-dx*.64,1,-dz*.64]),tint(0x367429,c,m),2.46)
  }
  for(let j=1;j<=6;j++)B.tri(s,s+j,s+j+1)
 }
}
function makeWing(c){
 B=new Batch();
 ball([.13,.06,.042],[.165,.041,.115],0x503021,0,10,6,.45);
 ball([.13,.064,.042],[.141,.048,.088],c,8,10,6,.45);
 ball([.083,.024,-.075],[.091,.033,.07],0xffb921,0,10,6,.34);
 ball([.218,.116,.055],[.023,.017,.022],0xffec9c,7,8,5);
 return B.done()
}
/* Crown colors, from red maple to hemlock */
const crowns=[[0x7c2219,0xec4820,0xff992d],[0x923613,0xf78410,0xffca38],[0x772121,0xc72d1f,0xf76633],[0x3d512a,0x95a82f,0xffd634],[0x10362e,0x20624c,0x61833d],[0x20362a,0x315834,0x9b9c39]];
function spray(p,r,palette,n=28,flat=.65,pine=false){
 let [x,y,z]=p;
 for(let i=0;i<n;i++){
  let a=rand(0,TAU),v=rand(-.88,.99),h=sqrt(1-v*v),dx=h*cos(a),dz=h*sin(a);
  let mid=[x+dx*r*.88,y+v*r*flat*.93,z+dz*r*.88],norm=unit([dx*.65,v*.6+.65,dz*.65]);
  let c=tint(palette[1],v<-.15?palette[0]:palette[2],rnd()*.85),base=tone(c,.66),s=rand(.11,.23)*r;
  for(let k=0;k<3;k++){
   let t=a+1.98*(k-1),w=s*(pine?.43:.76),l=rand(1.13,2.13)*s;
   let bb=B.v.length/10,end=add(mid,[l*cos(t),l*rand(pine?-.78:-.43,pine?.15:.72),l*sin(t)]),m=lerp(mid,end,.54),side=[w*sin(t),w*rand(-.64,.63),-w*cos(t)];
   B.vert(mid,norm,base,3.11);B.vert(add(m,side),norm,c,3.36);
   B.vert(end,norm,tone(c,1.19),3.45);B.vert(sub(m,side),norm,c,3.37);B.quad(bb,bb+1,bb+2,bb+3)
  }
 }
}
function tuft(p,r,pal,depth,flat=.66){
 let palette=crowns[pal];
 ball(p,[r,flat*r,r*.96],y=>y<0?tint(palette[0],palette[1],y+1):tint(palette[1],palette[2],y*.79),3.27,depth?8:6,depth?5:4,rand(-.18,.18),.256);
 if(depth)spray(p,r,palette,depth,flat,pal>=4)
}
function maple(x,z,h,pal,quality=1,y=groundY(x,z)){
 const bark=pick([0x5a3029,0x462328,0x693629]),r=h*.047,dx=h*rand(-.111,.103),dz=h*rand(-.092,.11);
 group(x,z,h*.44,h*1.17,()=>{
  let p=[x,y-.36,z],m=add(p,[dx*.29,h*.382,dz*.19]),t=add(p,[dx,h*.923,dz]);
  log(p,m,r*1.35,r*.81,bark,5,8,false);log(m,t,r*.82,r*.168,bark,5,8,false);
  if(quality)for(let i=0;i<7;i++){
   let a=i*2.41,u=x+cos(a)*r*rand(2.58,4.13),v=z+sin(a)*r*rand(2.59,4.06);
   log([x,y+r*2.64,z],[u,groundY(u,v)-.07,v],r*.94,r*.22,bark,5,6,false)
  }
  for(let j=0;j<(quality?10:7);j++){
   let a=j*2.37+rand(-.46,.46),s=j/(quality?10:7),u=h*(.335-.22*s)*rand(.65,1.24),o=lerp(m,t,.07+.73*s);
   let d=[u*cos(a),(.24-.126*s)*h,u*sin(a)],b=add(o,[d[0]*.54,d[1]*.26,d[2]*.54]),q=add(o,d);
   log(o,b,r*.52,r*.32,bark,5,6,false);log(b,q,r*.34,.026,bark,5,5,false);
   if(quality){
    let f=add(b,[d[0]*.19-d[2]*.48,d[1]*.61,d[2]*.19+d[0]*.48]);
    log(lerp(b,q,.35),f,r*.198,.025,bark,5,5,false);
    tuft(f,h*rand(.084,.137),pal,quality===2?30:5);
   }
   tuft(q,h*rand(.149,.231),pal,quality===2?94:quality?13:0);
  }
  tuft(t,h*.213,pal,quality*10,.88)
 },quality?r*1.08:0);
 groups[groups.length-1].tree=true
}
function pineTree(x,z,h,quality=1,y=groundY(x,z)){
 let r=h*.024,pal=rnd()<.18?5:4;
 group(x,z,h*.32,h*1.1,()=>{
  let p=[x,y-.57,z],t=[x+rand(-.22,.22),y+h,z+rand(-.22,.22)];
  log(p,t,r*1.48,.024,0x51312b,5,7,false);
  const n=quality?65:52,colors=crowns[pal];
  for(let i=0;i<n;i++){
   let u=i/n,a=2.4*i+rand(-.21,.21),b=lerp(p,t,.224+.776*u),s=h*(.211-.203*u)*rand(.63,1.25),lift=rand(-.148,.01)*s;
   let v=[cos(a),0,sin(a)],w=[-v[2],0,v[0]],c=tint(colors[0],colors[1],.19+.53*u+.32*rnd());
   function pt(l,f,o){return add(add(b,add(scale(v,l*s),scale(w,s*f))),[0,l*lift+s*o,0])}
   if(quality&&i%3===0)log(b,pt(.85,0,0),r*(.28-.25*u),.023,0x522e28,5,4,false);
   for(let j of [-1,1]){
    let k=B.v.length/10,normal=unit(add(scale(w,j*.9),up)),tip=tint(c,colors[2],rand(.1,.71));
    B.vert(b,normal,tone(c,.61),3);B.vert(pt(.63,j*.32,-.23),normal,c,3.21);
    B.vert(pt(1,0,-.105),normal,tip,3.32);B.vert(pt(.48,0,.058),up,c,3.23);B.quad(k,k+1,k+2,k+3);
    let count=quality?6:3;
    for(let m=0;m<count;m++){
     let a=.13+m*.79/count,d=rand(.68,1.1)*(1-a*.72),k=B.v.length/10;
     B.vert(pt(a,0,.033),normal,c,3.21);B.vert(pt(a+.17,0,.026),normal,c,3.24);
     B.vert(pt(a+.34*d,.531*j*d,-.266*d),normal,tip,3.42);B.tri(k,k+1,k+2)
    }
   }
  }
 },quality?r:0);
 groups[groups.length-1].tree=true
}
function* woodlands(){
 hut();yield;
 for(let [x,z,h,c] of [[-5.87,3.03,7.49,1],[7.82,2.05,6.59,2],[-8.54,7.58,6.43,2],[-21,3.63,8.24,0],[21,6,7.2,1],[-9.54,21.7,7.6,1],[.43,21.5,8.12,0],[4.54,13.43,6.64,1],[6.14,17.73,8.48,2],[18.78,15.36,7.19,0],[-22.2,14.35,8.16,3],[-17.66,19.99,7.14,2],[-7.86,14.15,6.86,0],[16.5,9.76,6.96,3]]){maple(x,z,h,c,2);yield}
 for(let [x,z,h] of [[-12.4,4.85,8.1],[-13.47,5.24,6.54],[-20.5,7.1,8.27],[2.86,13.2,6.728],[16.6,7.2,8.05],[7.12,19.64,8.19],[16.34,18.58,8.99],[-12.6,20.4,6.796],[1.88,20.21,8.26],[19,.44,5.41],[-10.65,.32,5.5],[-5.14,9.11,5.63]]){pineTree(x,z,h);yield}
 for(let x=-29;x<32;x+=rand(2.05,3.79)){
  if(abs(x)<6.7||abs(x+17.3)<4.11||abs(x-22)<2.12||abs(x-11)<1.3)continue;
  let z=brink(x)-2;pineTree(x,z,rand(6.6,9.37),0,-5.56);yield
 }
 for(let i=0;i<2;i++){
  function put(x,z){let h=rand(6.54,12.88)+i*2.2;
   if(rnd()<.54)pineTree(x,z,h,0);else maple(x,z,h,pick([0,1,2,3,5]),0)
  }
  for(let x=-30;x<31;x+=rand(2.35,3.86)){put(x,26.8+rand(-1,1)+i*4.01);yield}
  for(let s of [-1,1])for(let z=-2;z<30;z+=rand(2.83,4.22)){put(s*(26.3+rand(-.68,.96)+i*4.13),z);yield}
 }
 for(let [x,z,s] of [[-3.84,2.17,.84],[5.71,1.89,.92],[-14.1,3.89,1.42],[-19.8,.67,.72],[3.17,11.94,.83],[6.88,14.16,.66],[7.12,17.33,.98],[-8.74,16.05,1.22],[-9.27,15.5,.64],[-15.36,6.7,.96],[-20.71,13.83,1.6],[16.5,9.1,.65],[16.5,19.77,1.49],[23,12,1.1],[4.2,6.6,.56],[-5.5,7.1,.84],[1.96,21.77,1.84],[-1.48,22.33,1.18]])outcrop(x,z,s);
 let treeBase=groups.filter(g=>g.tree);
 for(let g of treeBase){
  yield;
  let {x,z}=g;if(z<brink(x)||abs(x)>28||z>28.76)continue;
  let s=rand(.66,1.44);
  group(x,z,2.84,s,()=>{
   for(let i=0;i<6;i++){
    let a=i*2.54,l=rand(.31,1.55),u=x+l*cos(a),v=z+l*sin(a),w=s*rand(.45,1.14);
    if(pathDist(u,v)<.4||hypot(u-door[0],v-door[1])<3.3)continue;
    tuft([u,groundY(u,v)+w*.256,v],w,pick([0,1,3,4,5,5]),12,.723)
   }
  })
 }
}
function leaves(x,y,z,h,c,angle){
 let p=[x,y,z],v=[cos(angle),0,sin(angle)],w=[-v[2],0,v[0]],n=[0,1,0];
 for(let i=0;i<6;i++){
  let f=(i+1)/6,k=B.v.length/10,t=add(p,scale(v,h*f)),l=(.16-.074*f)*h;
  t[1]+=sin(f*2.34)*h*.57;
  for(let j of [-1,1]){
   let m=B.v.length/10;
   B.vert(t,up,c,2.11);B.vert(add(t,scale(v,l)),n,c,2.19);B.vert(add(t,add(scale(w,j*l*1.87),scale(v,l*1.67))),n,tone(c,1.69),2.31);B.tri(m,m+1,m+2)
  }
  if(i)B.quad(k-6,k-5,k,k+1)
 }
}
function oat(x,z,h){
 let p=[x,groundY(x,z),z],a=rand(0,TAU),dx=.26*h*cos(a),dz=.24*h*sin(a),w=.017,k=B.v.length/10;
 for(let t=0;t<=3;t++){
  let f=t/3,q=add(p,[dx*f*f,f*h,dz*f*f]),c=[0x675f24,0xba7d18,0xffc446,0xffef9f][t];
  for(let s of [-1,1])B.vert(add(q,[s*w,0,s*w*.44]),up,c,2+f*.68);
  if(t)B.quad(k,k+1,k+3,k+2);w=t===2?.007:t===1?.039:.013;k+=2
 }
}
function* field(){
 for(let tx=-5;tx<5;tx++)for(let tz=-1;tz<5;tz++){
  let x0=tx*5,z0=tz*5;
  group(x0+2.5,z0+2.5,4.24,1.7,()=>{
   for(let i=0;i<375;i++){
    let x=x0+5*rnd(),z=z0+5*rnd(),y=groundY(x,z),d=pathDist(x,z),r=z-brink(x),meadow=x< -7&&z>6.4;
    if(r<.25||abs(x-stream(z))<span(z)+.16||deck(x,z))continue;
    if(d<.0){
     if(rnd()>.16||hypot(x,z-4)<1.2)continue;
     if(rnd()>.55){
      let r=rand(.036,.092);ball([x,y+.013,z],[r*1.36,r*.27,r],pick([0xe7ac65,0xffd894,0xaf7751,0xcc9253]),4,5,3)
     }else{
      let a=rnd()*TAU,c=pick([0xf68514,0xda491b,0xeeb63e]),q=B.v.length/10;
      for(let m=0;m<6;m++){
       let b=a+m*TAU/6,dx=x+cos(b)*.106,dz=z+sin(b)*.086;
       B.vert([dx,groundY(dx,dz)+.033,dz],up,c,20)
      }
      B.quad(q,q+1,q+2,q+3);B.quad(q,q+3,q+4,q+5)
     }continue
    }
    let h=rand(.127,meadow?.68:.478)*mix(.49,1,smooth(.04,.52,d));
    let c=pick([0x4d7c33,0x678128,0x355d36,0x8f8b20]),tip=pick([0xa7bd30,0xe2c743,0xbfc633,0xcdb842,0x95b338]);
    if(meadow){c=0xa36a22;tip=pick([0xe6a72f,0xffca44,0xffd059,0xef9337])}
    for(let j=0;j<5;j++)blade(x+rand(-.086,.086),y-.062,z+rand(-.086,.086),rnd()*TAU,rand(.022,.049),h*rand(.59,1.42),h*rand(.14,.89),c,tip);
    if(rnd()<(meadow?.34:.064))oat(x,z,rand(.38,.96));
    else if(rnd()<.023)clover(x,z,rand(.214,.356));
    else if(rnd()<.009)for(let f=0;f<6;f++)leaves(x,y,z,rand(.46,.83),0x53812d,rnd()*TAU)
   }
   for(let j=0;j<5;j++){
    let X=x0+rand(0,5),Z=z0+rand(0,5),c=pick([0xfffaf1,0xffeda1,0xffb307,0xfffbe1,0xffaf00,0xff6551,0xad76ff,0xcb90f2,0xfe84ab]),h=rand(.31,.77);
    for(let i=0;i<6;i++){
     let x=X+rand(-.824,.824),z=Z+rand(-.824,.824);
     if(z<brink(x)+.44||pathDist(x,z)<.06||abs(x-stream(z))<span(z)+.52||deck(x,z))continue;
     flower(x,z,h*rand(.69,1.26),rand(.083,.17),c,j%2?8:5)
    }
   }
  },0,false);yield
 }
 for(let [X,Z] of [[-2.4,5.62],[-3.35,6.41],[2.56,5.98],[3.42,6.97],[-2.44,2.36],[3.37,2.64],[-4.11,3.21],[-17,3.37],[-15.4,.31],[7.84,12.74],[16.26,14.1],[-6.81,20.71],[-1.85,20.35],[-12.4,12.64],[-14.69,12.3],[-16.1,13.92]]){
  group(X,Z,1.62,1.15,()=>{
   let c=pick([0xe28df2,0xff796a,0xb781ff]);
   for(let i=0;i<34;i++){
    let x=X+rand(-.85,.85),z=Z+rand(-.57,.57);
    if(z<brink(x)+.2||hypot(x,z-4)<1.91)continue;
    if(i%4===0)clover(x,z,rand(.18,.36));
    else if(i%4===1)oat(x,z,rand(.56,1.07));
    else flower(x,z,rand(.27,.73),rand(.112,.196),pick([0xfff9d8,0xffbe15,c,0xfffbee]),8)
   }
  },0,false);yield
 }
}
