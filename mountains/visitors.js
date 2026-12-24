// The meadow fawn has a separate neck pivot. The ears lift when Pip comes close.
let deerBody,deerNeck,bird,drift,wings,ripple,fly,glint;
const fawn=[-13.1,12.61];
function visitors(){
 B=new Batch();
 let fur=shade(0xba683a,0xe89046),socks=shade(0x493127,0xab5c32);
 let c=0xcd7233,cream=0xffefbc,hoof=0x321b20;
 ball([0,1.12,0],[.397,.456,.879],(y)=>tint(0xffebbf,0xbe5d2a,smooth(-.8,.35,y)),19,22,14);
 for(let j of [-1,1]){
  for(let l of [-1,1]){
   let x=.19*j,z=l*.52+.085*j,a=[x,1.21,z],k=[x,.521,z+.065*l],b=[x,.072,z+.024];
   ball([x,.982,z],[.157,.29,.198],fur,19,12,8);
   log(a,k,.151,.078,c,19);log(k,b,.081,.062,0x814224,19);
   ball(add(b,[0,0,.04]),[.082,.1,.116],hoof,0,10,6)
  }
  for(let i=0;i<12;i++){
   let y=rand(.04,.354),z=rand(-.65,.42),x=.397*sqrt(max(0,1-y*y/.456**2-z*z/.879**2)),s=rand(.026,.055);
   ball([j*x,1.12+y,z],[s*.72,s,s],cream,19,7,4)
  }
 }
 log([0,1.22,-.68],[0,1.615,-1.09],.14,.035,cream,19);
 ball([0,1.41,-.904],[.137,.089,.217],c,19,9,7);
 deerBody=B.done();B=new Batch();
 log([0,0,0],[0,.816,.39],.272,.169,0xcf7133,19,16);
 log([0,-.071,.175],[0,.696,.56],.113,.085,cream,19,11);
 ball([0,.831,.443],[.363,.361,.37],fur,19,22,15);
 ball([0,.727,.707],[.246,.193,.276],shade(0xffedc3,0xde9359),19,17,12);
 ball([0,.78,.951],[.144,.096,.083],hoof,0,15,11);
 for(let j of [-1,1]){
  ball([j*.266,.89,.664],[.094,.122,.105],0x301920,13,15,11);
  ball([j*.28,.931,.753],[.026,.032,.026],0xffffff,14,9,6);
  ball([j*.314,1.198,.358],[.112,.326,.128],shade(0xd88438,0x603624),19,13,10,-.731*j);
  ball([j*.326,1.21,.423],[.057,.241,.081],0xf8c591,19,11,8,-.731*j)
 }
 deerNeck=B.done();
 B=new Batch();
 let c0=0x3c2833;
 ball([0,0,0],[.114,.096,.424],c0,0,10,6);
 for(let j of [-1,1]){
  let start=B.v.length/10;
  for(let [x,y,z] of [[0,0,-.221],[.607,.164,-.169],[.943,.196,-.23],[1.55,.154,-.187],[1.1,.216,.151],[.57,.194,.219],[0,0,.146]])B.vert([j*x,y,z],up,c0);
  for(let i=1;i<=5;i++)B.tri(start,start+i,start+i+1)
 }
 bird=B.done();
 B=new Batch();
 for(let i=0;i<6;i++){
  let a=i*TAU/6;
  B.vert([cos(a)*.104,.029*cos(a*2.2),.059*sin(a)],up,0xfd9122,8)
 }
 B.quad(0,1,2,3);B.quad(0,3,4,5);drift=B.done();
 wings=[makeWing(0xff7313),makeWing(0x52b1ff)];
 B=new Batch();hoop(0,0,0,.71,.014,0xb6e8dd,9,true,28);ripple=B.done();
 B=new Batch();ball([0,0,0],[.031,.032,.033],0xffff93,16,7,4);fly=B.done();
 B=new Batch();ball([0,0,0],[.035,.062,.031],0xdfffee,9,6,4);glint=B.done();
 solids.push({x:fawn[0],z:fawn[1],r:.72,h:2.7})
}
function fawnDraw(x,z){
 let [a,b]=fawn,d=hypot(x-a,z-b),lift=smooth(5,2,d);
 let v=trans(a,groundY(a,b)-.027,b,2.138,.94);
 let theta=.072+(.735+.603*sin(clock*.925))*(1-lift);
 let dip=trs([0,1.255,.489],[sin(theta*.5),0,0,cos(theta*.5)],[1,1,1]);
 let head=trans(0,0,0,.354*sin(clock*1.25)+.46*lift);
 draw(deerBody,v);draw(deerNeck,mul(v,mul(dip,head)))
}
function wildMotion(x,z){
 fawnDraw(x,z);
 if(evening<1.59)for(let i=0;i<4;i++){
  let u=clock*.143+i*.13,v=trans(-15+sin(u)*19+.51*i,4.1+sin(u*1.4+i)+i*.54,-34+cos(u)*14-i*2.14,PI/2+u,(.46+i*.08)*smooth(1.6,1.2,evening));
  draw(bird,mul(v,rotZ(.336*sin(u*3.3+i*.32))))
 }
 if(evening<1.17)for(let i=0;i<8;i++){
  let h=clock*.731+i*2.43,bx=[-2.45,2.12,-13,-15,-14,-5,7.78,15.77][i]+.631*sin(h),bz=[2.24,5.59,14,11.08,16.7,18.4,12,9][i]+.68*cos(h*.8);
  let by=groundY(bx,bz)+1.291+.387*sin(1.42*h)+.11*cos(h*4.13);
  let pose=trans(bx,by,bz,cos(h)*1.8+.5,(i<2?.776:.92)*smooth(1.17,.73,evening));
  for(let side of [-1,1])draw(wings[i%2],mul(pose,mul(trans(0,0,0,side<0?PI:0),rotZ(.54+.7*sin(clock*13.4+i)))))
 }
 for(let i=0;i<54;i++){
  let u=(clock*.132+.39137*i)%1,t=clock*.936+i*7.71,a=21.4*sin(72.13*i)-1.64+sin(t)+3.28*u,b=11.83+11.41*cos(12.43*i)+sin(2*t)*.44;
  if(i<4){a=(i%2?-4.63:5.81)+sin(t)+u*1.4;b=3.24+sin(t*.47+i)}
  if(hypot(x-a,z-b)>16.2)continue;
  draw(drift,mul(trans(a,groundY(a,b)+6.27*(1-u),b,t,.91),rotZ(t*1.8)))
 }
 if(hypot(x-12,z-15)<16)for(let i=0;i<32;i++){
  let u=(clock*1.74+.382*i)%1,b=16.539-u*.69,a=stream(b)+sin(31.82*i)*1.26;
  draw(glint,trans(a,waterY(16.57)+.104+u*(1-u)*(1.67+sin(i*12.72)),b,i,1-u*.66))
 }
 if(!deck(x,z)&&abs(x-stream(z))<span(z)&&jump<.26)for(let i=0;i<2;i++){
  let f=(clock*.759+i/2)%1;draw(ripple,trans(x,waterY(z)+.021,z,0,.524+.69*f))
 }
}
function fireflies(){
 if(evening<.22)return;
 for(let a of spores){
  let t=clock*.801+a.t,xx=a.x+.714*sin(t),zz=a.z+.459*cos(t*1.46),yy=a.y+.43*sin(t*2.1);
  if(hypot(xx-x,zz-z)>13.3)continue;
  let s=(.32+.69*smooth(-1,.67,cos(3.415*t)))*smooth(.22,1.29,evening);
  if(s>.105)draw(fly,trans(xx,yy,zz,0,s*.87))
 }
}
