// Geometry is generated once on load. Small scenery groups can clear the camera independently.
let B;
function ball(p,r,c,k=0,n=12,m=8,tilt=0,wobble=0){
 let off=B.v.length/10,cs=cos(tilt),sn=sin(tilt),ax=r[0],ay=r[1],az=r[2];
 for(let j=0;j<=m;j++){
  let b=(j/m-.5)*PI,y=sin(b),h=cos(b);
  for(let i=0;i<n;i++){
   let a=i/n*TAU,x=h*cos(a),z=h*sin(a),w=1+wobble*(cos(4*a+b)*h*.55+sin(3*b-a)*h*.34+.11*cos(a*6));
   let xx=x*ax*w,yy=y*ay*w;
   B.vert([p[0]+xx*cs-yy*sn,p[1]+yy*cs+xx*sn,p[2]+z*az*w],unit([x*cs/ax-y*sn/ay,y*cs/ay+x*sn/ax,z/az]),typeof c==='function'?c(y,x,z):c,k);
   if(j>0){let q=off+j*n+i,t=off+j*n+(i+1)%n;B.quad(q,t,t-n,q-n)}
  }
 }
}
function beam(a,b,w,h,c,k=5){
 let f=unit(sub(b,a)),r=unit(cross(abs(f[1])>.99?[0,0,1]:up,f)),u=cross(f,r);
 const dir=[scale(r,w/2),scale(u,h/2),scale(sub(b,a),.5)],mid=lerp(a,b,.5);
 for(let i=0;i<3;i++)for(let s of [-1,1]){
  let d=scale(dir[i],s),n=unit(d),p=add(mid,d),e=dir[(i+1)%3],f=dir[(i+2)%3],t=B.v.length/10;
  for(let [l,h] of [[1,1],[1,-1],[-1,-1],[-1,1]])B.vert(add(p,add(scale(e,l),scale(f,h))),n,c,k);
  B.quad(t,t+1,t+2,t+3)
 }
}
function box(x,y,z,w,h,d,c,k=5){beam([x,y,z-d*.5],[x,y,z+d*.5],w,h,c,k)}
function log(a,b,r,s,c,k=5,n=9,caps=true){
 let q=unit(sub(b,a)),e=unit(cross(abs(q[1])>.98?[0,0,1]:up,q)),f=cross(q,e);
 const off=B.v.length/10;
 for(let i=0;i<n;i++){
  let t=i/n*TAU,v=add(scale(e,cos(t)),scale(f,sin(t))),norm=unit(add(v,scale(q,(r-s)/(hypot(...sub(a,b))||1))));
  let j=off+i*2,l=off+(i+1)%n*2;
  B.vert(add(a,scale(v,r)),norm,c,k);B.vert(add(b,scale(v,s)),norm,c,k);B.quad(j,l,l+1,j+1);
 }
 if(caps)for(let j=0;j<2;j++){
  let p=j?b:a,r0=j?s:r,norm=scale(q,j?1:-1),mid=B.vert(p,norm,c,k);
  for(let i=0;i<n;i++){let t=i/n*TAU;B.vert(add(p,scale(add(scale(e,cos(t)),scale(f,sin(t))),r0)),norm,c,k);B.tri(mid,mid+1+i,mid+1+(i+1)%n)}
 }
}
function hoop(x,y,z,r,w,c,k=5,ground=false,n=32){
 let off=B.v.length/10;
 for(let i=0;i<n;i++)for(let j=0;j<7;j++){
  let a=i*TAU/n,b=j*TAU/7,p=cos(a)*(r+w*cos(b)),q=sin(a)*(r+w*cos(b)),v=w*sin(b);
  let norm=[cos(a)*cos(b),sin(a)*cos(b),sin(b)];
  B.vert([x+p,y+(ground?v:q),z+(ground?q:v)],ground?[norm[0],norm[2],norm[1]]:norm,c,k);
  let a0=off+i*7,b0=off+(i+1)%n*7;B.quad(a0+j,b0+j,b0+(j+1)%7,a0+(j+1)%7)
 }
}
const shade=(a,b)=>y=>tint(a,b,.5+.5*y);
const groups=[],solids=[];
function group(x,z,r,h,build,solid=0,cast=true){
 B=new Batch();build();groups.push({x,z,r,h,cast,solid,buf:B.done()});
 if(solid)solids.push({x,z,r:solid,h})
}
const paths=[];
function addTrail(pts,w){
 for(let i=1;i<pts.length;i++){
  let [x,z]=pts[i-1],[a,b]=pts[i],dx=a-x,dz=b-z;
  paths.push({x,z,dx,dz,L:1/(dx*dx+dz*dz),w})
 }
}
const sign=[3.54,2.88],door=[-4.75,23.5],lookout=[-17.2,1.45],pool=[12.4,14.4],spawn=[0,4.25];
addTrail([[-24,3],[-20,2],[-17,1.45],[-12.7,1.86],[-9,3.8],[-4.6,4.5],spawn,[4.9,4.08],[8.4,4.66],[13.97,4.66],[17.5,4.15],[21.2,1.24],[24,-.6]],1.17);
addTrail([[0,4.25],[.88,6.73],[.6,8.9],[-2.54,11.46],[-6.3,11.39],[-11.4,10.4],[-16.71,11.84],[-20,9.6],[-19,6],[-17,1.45]],1.06);
addTrail([[-16.71,11.84],[-15.4,15.22],[-11.48,18.56],[-8.2,19.93],[-5.14,20.44],[-4.75,22.48]],.74);
addTrail([[-8.2,19.93],[-5.17,17.45],[-1.01,16.18],[3.75,17.26],[7.55,15.74],[8.54,12.64],[7.55,9.47],[7.73,6.96],[6.11,4.3]],.82);
addTrail([[17.5,4.15],[18.86,8.37],[17.9,12.47],[16.75,15.6],[18,18.66],[21,21.18]],.91);
addTrail([[.5,8.64],[3.65,9.64],[7.53,9.65]],.78);
// Two gradual paths around the cascade reach the upper bank.
addTrail([[17.9,12.47],[17.48,15.21],[17.68,17.37],[16.1,19.88],[14.38,21.04],[12.88,21.5]],.72);
addTrail([[7.55,15.74],[8.09,17.72],[8.36,19.67],[9.31,21.08]],.61);
function pathDist(x,z){
 let d=64;
 for(let i=0;i<paths.length;i++){
  let s=paths[i],a=x-s.x,b=z-s.z;
  if(abs(a)>8||abs(b)>8)continue;
  let t=clamp((a*s.dx+b*s.dz)*s.L);a-=s.dx*t;b-=s.dz*t;
  d=min(d,sqrt(a*a+b*b)-s.w)
 }
 return min(d,hypot(x*.835,z-4.25)-1.89)
}
function brink(x){return .1+1.08*sin(.306*x+.18)-1.65*sin(.41*x+.11)**2-.58*cos(.86*x)-2.45*exp(-((x+17)**2)/10)-1.57*exp(-((x-21)**2)/8)}
function stream(z){return 11.56+.98*sin(.443*z-5.05)+.33*sin(.88*z-3.76)}
function span(z){return 1.11+.212*sin(.66*z)+1.79*exp(-((z-14.96)**2)/7.62)}
function waterY(z){return -.936+.049*z+.4*smooth(4,12,z)+.39*smooth(12.5,14.32,z)+4.2*smooth(16.57,18.46,z)+.075*max(0,z-18)-6.65*smooth(1,-3,z)}
function groundY(x,z){
 let edge=z-brink(x);
 let a=smooth(3,12,hypot(x,z-4));
 let r=(.45*sin(.293*x+.14*z)+.34*cos(z*.442+.06*x)+.29*sin(.59*x+.262*z)+.13*sin(z*.735+.46*x)+.11*cos(z*1.11-x*.27))*a;
 r+=.027*cos(x*1.91-z)*sin(z*1.39+.177*x);
 r+=.69*exp(-((x+17.56)**2+(z-.82)**2)/28)-1.73*exp(-((x+14)**2+(z-13.85)**2)/36);
 r+=.719*smooth(5,24,z)+.041*max(0,z-20)+1.28*smooth(20,26,abs(x))+5.8*smooth(24,36,z);
 let dx=abs(x-stream(z)),b=dx-span(z);
 if(dx<13){
  let banks=waterY(z)-.31+.62*smooth(-.3,.58,b);
  // The shoulders climb independently of the near-vertical drop in the stream.
  const lateral=abs(x-12.15), flank=smooth(11,3,lateral)*smooth(12.62,19.12,z);
  const rise=5.076+.081*max(0,z-18)+.084*sin(x*2.1)*cos(z);
  r=mix(r,max(r,rise),flank);
  r=mix(r,banks,smooth(2.05,.13,b));
 }
 r-=smooth(.38,-3.85,edge)*(11.76+1.24*sin(x*1.55));
 return r
}
function deck(x,z){return x>=8&&x<=14.81&&abs(z-4.66)<1.36}
function boardY(x){return .152+sin(clamp((x-8)/6.81)*PI)*.46}
function height(x,z){return deck(x,z)?max(boardY(x),groundY(x,z)):groundY(x,z)}
function normal(x,z){return unit([groundY(x-.12,z)-groundY(x+.12,z),.24,groundY(x,z-.12)-groundY(x,z+.12)])}
function soil(x,z){
 let v=.51+.196*sin(x*1.73+z*1.84)+.138*cos(z*1.27-x*.46)+.116*sin(z*3.8+x*2.9)+.045*sin(x*11+z*5);
 let g=tint(0x527737,0xc0bf41,v);
 g=tint(g,0xc7902f,.59*smooth(1.,5,z-brink(x))*smooth(7,12,z)*smooth(3,-6,x));
 g=tint(g,0x255046,.64*smooth(16,24,z)+.24*max(0,sin(x*.43+z*.26)));
 return g
}
function* terrain(){
 B=new Batch();const nx=244,nz=166;
 for(let j=0;j<=nz;j++){
  if(j%3===0)yield;
  for(let i=0;i<=nx;i++){
   let x=(i/nx-.5)*65,z=(j/nz)*43-8.45,y=groundY(x,z),a=z-brink(x),d=pathDist(x,z);
   let dx=abs(x-stream(z))-span(z);
   let v=rnd()*.25+.31+.098*sin(z*2.87+x*1.95)+.114*sin(x*1.36-z*1.27);
   let c=soil(x,z),p=tint(0x9f5940,0xffcd79,v);
   c=lerp(p,c,smooth(-.37,.22,d+rand(-.199,.199)+.11*cos(x*4+z*3.72)));
   let slab=smooth(2.1,.12,a)*.92;
   if(abs(x)<3.23)slab=max(slab,smooth(3.4,1.28,hypot((z-3.82)*1.16,x*.87))*.95);
   if(abs(x+17)<4.1)slab=max(slab,smooth(4.1,2.24,hypot(x+17,z-.81)));
   c=lerp(c,tint(0x736064,0xe1ac85,v),max(slab,smooth(.88,.09,dx)));
   if(dx<-.31)c=tint(0x206257,0x528885,v);
   let ao=1;
   for(let n=0;n<solids.length;n++){
    let q=solids[n],w=q.r+1.02;
    if(abs(x-q.x)>w||abs(z-q.z)>w)continue;
    let dist=((x-q.x)**2+(z-q.z)**2)/w**2;
    ao*=1-.52*max(0,1-dist)**2
   }
   let k=B.vert([x,y,z],normal(x,z),tone(c,ao),1);
   if(i&&j)B.quad(k,k-1,k-nx-2,k-nx-1)
  }
 }
 return B.done()
}
function wallStone(x,y,z,w,h,d,tilt=0,grass=false){
 let color=pick([0x8c7572,0x776268,0x9a827c,0x746675,0x97837a]),o=B.v.length/10,n=8;
 let face=Array.from({length:n},(_,i)=>[i*TAU/n+rand(-.165,.165),rand(.864,1.135)]);
 let a=rand(-.109,.109);
 for(let j=0;j<=3;j++)for(let i=0;i<n;i++){
  let [b,r]=face[i],sz=[.713,1,.95,.754][j],u=cos(b)*sz*r,v=sin(b)*r*sz;
  let xx=u*w,zz=v*d,yy=[-1,-.329,.622,1][j]*h+tilt*xx+a*zz+rand(-.056,.056)*h;
  let N=unit([u*(j===3?.32:1)-tilt,[-.77,-.15,.553,1][j],v*(j===3?.32:1)-a]);
  let c=tint(0x443744,color,j*.346);if(j===3)c=tint(c,grass?0x999934:0xd5ab8e,.52);
  let idx=B.vert([x+xx,y+yy,z+zz],N,c,4),b0=o+j*n+(i+1)%n;
  if(j)B.quad(idx,b0,b0-n,idx-n)
 }
 for(let k=1;k<n-1;k++)B.tri(o+3*n,o+3*n+k,o+3*n+k+1)
}
function outcrop(x,z,r){
 let y=groundY(x,z);
 group(x,z,r,r*.9,()=>{wallStone(x,y+.029,z,r,.59*r,.85*r,rand(-.18,.18),rnd()>.42)},r*.74)
}
function ledge(){
 group(0,-1,35,6,()=>{
  for(let x=-29;x<29;){
   const r=rand(.69,2.06);let z=brink(x)-.243,y=groundY(x,z+1.1)-1.78;
   wallStone(x,y,z,r,rand(1.49,1.91),rand(.83,1.63),rand(-.076,.081));
   wallStone(x,y-3.16,z-.93,r*1.2,3.558,1.91,rand(-.14,.14));
   x+=r*.944
  }
  for(let i=0;i<136;i++){
   let x=rand(-23,23),z=brink(x)+rand(.44,1.62),r=rand(.18,.76);
   if(abs(x)<2.4||abs(x+17)<2.9||abs(x-stream(z))<1.5)continue;
   wallStone(x,groundY(x,z)-.14,z,r,r*.625,r*.72,rand(-.22,.23),rnd()>.63)
  }
 })
}
function bridge(){
 group(11.38,4.66,3.68,1.6,()=>{
  for(let i=0;i<23;i++){
   let x=8+(i+.5)*6.81/23;
   box(x,boardY(x)-.081,4.66,.282,.16,rand(2.76,2.99),pick([0xb16d3f,0xbd7b44,0xc4864e,0xa35d37]))
  }
  for(let s of [-1,1]){
   let z=4.66+s*1.339;
   for(let i=0;i<5;i++){
    let x=8.09+i*1.648,y=boardY(x);
    log([x,y-.72,z],[x,y+1.18,z],.135,.114,0x68391e,5,9);
    log([x,y+1.16,z],[x,y+1.211,z],.137,.131,0xbd7844,5,9);
    if(i){
     let prev=x-1.648;
     for(let h of [.47,.997,-.252])log([prev,boardY(prev)+h,z],[x,y+h,z],h===.47?.045:.094,h===.47?.045:.094,h===.47?0xc69355:0x8c4c2c,5,8,false)
    }
   }
  }
 })
}
function water(){
 group(12,11,17,9,()=>{
  for(let i=0;i<=160;i++){
   let z=-2+25*i/160,x=stream(z),w=span(z)+.232,y=waterY(z);
   for(let j=0;j<=12;j++){
    let q=j/6-1,mat=z>16.64&&z<18.57?17:9;
    let c=tint(0x267371,0x7dc6be,abs(q)**2+.12*cos(7*q+z*3.1));
    let o=B.vert([x+w*q,y,z],unit([0,1,-(waterY(z+.1)-waterY(z-.1))*5]),c,mat);
    if(i&&j)B.quad(o,o-1,o-14,o-13)
   }
  }
 },0,false);
 group(12,14,14,6,()=>{
  for(let i=0;i<119;i++){
   let z=rand(.55,20),s=pick([-1,1]),r=rand(.19,.79),x=stream(z)+s*(span(z)+rand(.06,.56));
   if(abs(z-4.66)<1.69)continue;
   wallStone(x,groundY(x,z)-r*.17,z,r,r*.721,r*.84,rand(-.31,.33),rnd()>.64)
  }
  for(let s of [-1,1])for(let j=0;j<8;j++){
   let z=17.8+rand(-.2,1.15),x=stream(z)+s*rand(1.82,4.3);
   wallStone(x,waterY(16.65)+1.26,z,rand(1.42,2.53),rand(2.14,3.29),1.04,rand(-.35,.35),j%3===0)
  }
  for(let i=0;i<34;i++){
   let z=16.55+rand(-.38,.12),x=stream(z)+rand(-1.66,1.66);
   ball([x,waterY(16.57)+.06,z],[rand(.15,.398),rand(.069,.218),rand(.235,.62)],0xc9f3ef,9,7,5)
  }
 });
 // The lip and the rocks share a single collision boundary in trek.js.
}
// A miniature painted portico and a carved, two-sided HOME arrow.
function trailSign(){
 let [x,z]=sign,y=groundY(x,z);
 group(x,z,1.53,3.21,()=>{
  log([x,y-.28,z],[x,y+2.49,z],.151,.132,0x834024,5,9);
  log([x,y+2.482,z],[x,y+2.596,z],.169,.138,0xe19d4a,5,8);
  box(x,y+1.72,z,2.53,.87,.21,0x7f3d21);box(x,y+1.72,z,2.47,.796,.231,0x8b4522);
  let k=B.v.length/10;
  for(let s of [-1,1]){
   let q=z+s*.105;
   B.vert([x-1.22,y+1.101,q],[0,0,s],0x824023,5);B.vert([x-1.22,y+2.339,q],[0,0,s],0x824023,5);B.vert([x-1.88,y+1.72,q],[0,0,s],0x74391e,5)
  }
  B.tri(k,k+1,k+2);B.tri(k+3,k+4,k+5);B.quad(k,k+2,k+5,k+3);B.quad(k+1,k+2,k+5,k+4);
  for(let s of [-1,1]){
   let P=z+s*.142,ivory=0xffedb1,white=0xfff4ce;
   function stroke(a,b,c,d,w=.047,clr=white){beam([x+a*s,y+1.72+b,P],[x+c*s,y+1.72+d,P],.023,w,clr,18)}
   function rect(a,b,w,h,c=white){box(x+s*a,y+1.72+b,P,w,h,.02,c,18)}
   for(let h of [-.352,.352])rect(0,h,2.391,.018,0xffc26e);
   // Rotunda, pediment and columns.
   let q=-.755;
   rect(q,-.216,.735,.04);rect(q,-.153,.59,.041);
   for(let i=-2;i<=2;i++)rect(q+i*.119,-.086,.049,.171);
   rect(q,.011,.637,.035);rect(q,.073,.539,.035);
   ball([x+q*s,y+1.823,P],[.191,.142,.016],ivory,18,18,11);
   rect(q,.241,.08,.066);rect(q,.281,.124,.019);
   stroke(q-.34,.006,q,.146,.04);stroke(q,.146,q+.34,.006,.04);
   let glyphs=[[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],[[0,.17,0,.83],[0,.83,.22,1],[.22,1,.78,1],[.78,1,1,.83],[1,.83,1,.17],[1,.17,.78,0],[.78,0,.22,0],[.22,0,0,.17]],[[0,0,0,1],[0,1,.5,.43],[.5,.43,1,1],[1,1,1,0]],[[0,0,0,1],[0,1,1,1],[0,.53,.8,.53],[0,0,1,0]]];
   glyphs.forEach((g,i)=>g.forEach(([a,b,c,d])=>stroke(-.224+i*.351+a*.217,b*.363-.183,-.224+i*.351+c*.217,d*.363-.183,.054,ivory)));
   stroke(-1.43*s,-.145,-1.59*s,0,.046);stroke(-1.59*s,0,-1.43*s,.145,.046);
   for(let w of [-1,1])ball([x+w*1.166,y+1.73,P],[.038,.038,.035],0xd69c47,6,9,5)
  }
  stateHeart(x-.46,y+2.733,z+.015);
  // An oil lamp on a short brass hook.
  beam([x-.32,y+2.37,z],[x+.496,y+2.37,z],.096,.074,0x6a351b);
  let l=x+.393,r=y+2.5;
  log([l,r-.15,z],[l,r-.058,z],.128,.128,0x513225,5,6);
  log([l,r-.058,z],[l,r+.178,z],.097,.118,0xffc759,7,6);
  log([l,r+.178,z],[l,r+.335,z],.166,.033,0x573026,5,6);
  for(let s of [-1,1])box(l+s*.101,r+.067,z,.022,.242,.035,0x593721);
 },.147)
}
// A painted, two-sided enamel pin above the home board.
function stateHeart(x,y,z){
 const ring=Array.from({length:72},(_,i)=>{
  let t=i*TAU/72;
  return [.527*sin(t)**3,.033*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))+.044]
 });
 for(let s of [-1,1]){
  function faceLayer(size,depth,col,mat){
   const n=[0,0,s],mid=B.vert([x,y,z+s*depth],n,col,mat);
   ring.forEach(([u,v])=>B.vert([x+u*size,y+v*size,z+s*depth],n,col,mat));
   for(let i=0;i<72;i++)B.tri(mid,mid+1+i,mid+1+(i+1)%72);
  }
  faceLayer(1,.083,0x622729,5);faceLayer(.959,.09,0xffcc78,18);
  faceLayer(.918,.095,0xbc183b,18);
  let alphabet={
   V:[0,0,1.5,5,3,0],I:[1,0,1,5],R:[0,5,0,0,2.2,0,3,.8,3,1.9,2.1,2.68,0,2.68,1.48,2.68,3,5],
   G:[3,.8,2.3,0,.7,0,0,.87,0,4.1,.7,5,2.42,5,3,4.45,3,2.81,1.77,2.81],
   N:[0,5,0,0,3,5,3,0],A:[0,5,1.5,0,3,5,2.29,3.37,.64,3.37],
   S:[3,.39,2.53,0,.6,0,0,.65,0,1.93,3,3.08,3,4.34,2.4,5,.5,5,0,4.51],
   F:[3,0,0,0,0,5,0,2.25,2.53,2.25],O:[.7,0,2.3,0,3,.85,3,4.15,2.3,5,.7,5,0,4.15,0,.85,.7,0],
   L:[0,0,0,5,3,5],E:[3,0,0,0,0,5,3,5,0,5,0,2.47,2.7,2.47]
  };
  function printWord(word,h,u){
   let widths=[...word].map(ch=>(ch==='I'?1:3)+1.81),a=-widths.reduce((a,b)=>a+b,0)/2+.91;
   for(let i=0;i<word.length;i++){
    let ch=word[i],l=alphabet[ch];
    let at=j=>[x+s*(a+l[j]-(ch==='I'?1:0))*u,y+h-l[j+1]*u,z+s*.104];
    if(l)for(let j=2;j<l.length;j+=2){
     let p=at(j-2),q=at(j),d=scale(unit(sub(q,p)),u*.386);
     beam(sub(p,d),add(q,d),.01,u*1.066,0xfff8de,18)
    }
    a+=widths[i]
   }
  }
  printWord('VIRGINIA',.164,.0228);printWord('IS FOR',.006,.0145);printWord('LOVERS',-.115,.0192)
 }
 for(let i=0;i<72;i++){
  let a=ring[i],b=ring[(i+1)%72],off=B.v.length/10;
  for(let [v,f] of [[a,1],[a,-1],[b,-1],[b,1]])B.vert([x+v[0],y+v[1],z+.083*f],up,0x763022,5);
  B.quad(off,off+1,off+2,off+3)
 }
}
