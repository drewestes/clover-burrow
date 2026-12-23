// The Beast of Briar Hollow • a Clover Burrow short in one 16:9 frame.
// The score, dialogue, camera and action use the same time in seconds.
// The last field identifies who's speaking so their lips follow the line.
const reelScript=[
 [13.7,16.91,'“Gorald, would you like to join us?”','guest'],
 [17.65,19.75,'“I work alone.”','gorald'],
 [21.05,23.72,'“I meant for dinner.”','guest'],
 [25.56,28.03,'“A beast! In Briar Hollow!”','mayor'],
 [28.23,30.94,'“Eight feet tall! Teeth like daggers!”','mayor'],
 [31.19,33.5,'“Eyes like burning coals!”','mayor'],
 [34.08,35.14,'“Hrrm.”','gorald'],
 [35.4,37.56,'“It’s taken Fern, our cook!”','mayor'],
 [37.76,39.26,'“Bring her back! Please!”','mayor'],
 [39.65,41.02,'“How much?”','gorald'],
 [41.16,43.5,'“Free soup for life.”','mayor'],
 [55.13,56.52,'“Hmmm.”','gorald'],
 [78.94,80.8,'“Fern?”','gorald'],
 [81.44,84.08,'“Oh, thank goodness!”','fern'],
 [84.66,86.88,'“Can you push?”','fern'],
 [89.22,92.21,'“That was my good rope.”','fern'],
 [93.02,94.3,'“Hrrm.”','gorald'],
 [105.04,106.32,'“Hnnng.”','gorald'],
 [139.49,141.78,'“Seconds.”','gorald']
];
const filmCaption=t=>reelScript.find(([a,b])=>t>=a&&t<b)?.[2]||'';
// Each landing moves the wagon 45 drawing units. The score reads these
// exact footfalls too. Hermite interpolation preserves speed between steps.
const cartBeats=[107.34,107.92,108.89,109.74,110.47,111.07,111.58,112,112.4,112.8,113.2,113.6,114,114.4,114.8,115.2,115.6,116,116.4,116.8,117.2,117.6,118];
function cartSteps(t){
 if(t<=cartBeats[0])return 0;
 const j=cartBeats.findIndex(b=>b>t);
 if(j<0)return cartBeats.length-1;
 const a=cartBeats[j-1],b=cartBeats[j],u=(t-a)/(b-a);
 const m0=j===1?0:2*(b-a)/(b-cartBeats[j-2]);
 const m1=cartBeats[j+1]?2*(b-a)/(cartBeats[j+1]-a):1;
 return j-1+u+u*(1-u)*((m0-1)*(1-u)+(1-m1)*u)
}
const briarMovie=(()=>{
 let g,W,H,t,ground,sc;
 const pi=Math.PI,E=(a,b)=>easeSky((t-a)/(b-a));
 const speak=name=>reelScript.some(([a,b,,actor])=>actor===name&&t>a&&t<(a+b)*.5+.22);
 const between=(a,b)=>t>=a&&t<b;
 const mix=(x,y,u)=>x+(y-x)*u;
 function lens(x,y,z){
   g.translate(W*.5,H*.5-ground);g.scale(z,z);g.translate(-x,-y)
 }
 function opacity(a,fn){if(a<=0)return;g.save();g.globalAlpha*=a;fn();g.restore()}
 function ring(x,y,r,color,w){
   g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()
 }
 function curve(x,y,cx,cy,ex,ey,col,width){
   g.strokeStyle=col;g.lineWidth=width;g.lineCap='round';
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(cx,cy,ex,ey);g.stroke()
 }
 function hash(j){let v=sin(j*643.597)*2386.044;return v-Math.floor(v)}
 function group(x,y,fn,scale=1,rot=0,flip=1){
   g.save();g.translate(x,y);if(rot)g.rotate(rot);g.scale(scale*flip,scale);fn();g.restore()
 }
 function rect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
 function oval(x,y,rx,ry,col,angle=0){
   g.beginPath();g.ellipse(x,y,rx,ry,angle,0,TAU);g.fillStyle=col;g.fill()
 }
 function line(points,col,width=1){
   g.strokeStyle=col;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';
   g.beginPath();g.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.stroke()
 }
 function polyV(points,col){
   g.beginPath();g.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);g.closePath();g.fillStyle=col;g.fill()
 }
 function bez(col,x,y,...pts){
   g.fillStyle=col;g.beginPath();g.moveTo(x,y);
   for(let j=0;j<pts.length;j+=6)g.bezierCurveTo(...pts.slice(j,j+6));
   g.fill()
 }
 function grad(y,z,...colors){
   const fill=g.createLinearGradient(0,y,0,z);
   colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v));return fill
 }
 function beam(x,y,r,col){
   const fill=g.createRadialGradient(x,y,0,x,y,r);
   fill.addColorStop(0,col);fill.addColorStop(1,col.slice(0,7)+'00');
   rect(x-r,y-r,r*2,r*2,fill)
 }
 function lightDot(x,y,s,col){
   group(x,y,()=>{polyV([0,-1,.14,-.15,.69,0,.14,.14,0,1,-.14,.14,-.69,0,-.14,-.15],col)},s)
 }
 function pine(x,y,h,col,r){
   const w=h*(.14+r()*.069);
   polyV([x-w*.09,y,x,y-h,x+w*.09,y],col);
   for(let j=0;j<8;j++){
     const z=j/8,tip=y-h+h*z*.86,dx=w*(.28+z*.8);
     for(const d of [-1,1]){
       const a=x+d*dx,b=tip+h*(.162+.067*r());
       bez(col,x,tip,x+d*dx*.34,tip+.08*h,x+d*dx*.56,b-.04*h,a,b,a-d*dx*.22,b,a-d*dx*.47,b-.015*h,x,b-.055*h)
     }
   }
 }
 function cottage(x,y,s,r,sun){
   group(x,y,()=>{
     const wall=grad(-52,0,sun?'#a85841':'#633451',sun?'#fcb862':'#b5654d');
     rect(-31,-39,66,41,wall);rect(18,-65,9,23,'#713854');rect(16,-66,13,4,'#311e3d');
     bez('#251c39',-45,-31,-14,-52,-10,-69,0,-78,12,-53,19,-49,45,-33,19,-36,-13,-33,-45,-31);
     bez(sun?'#ad4d39':'#483354',-41,-35,-14,-51,-10,-68,0,-75,13,-52,19,-48,42,-37,20,-38,-15,-38,-41,-35);
     for(let u of [-19,20]){
       rect(u-6,-28,12,14,'#401d39');rect(u-5,-27,10,12,'#ffc160');beam(u,-21,23,'#ffc85377');
       rect(u-1,-28,2,14,'#7e4439');rect(u-5,-22,10,1,'#7e4439')
     }
     oval(0,-16,8,10,'#3d293e');rect(-8,-16,16,18,'#3d293e');
     oval(0,-49,5,5,'#fcc372');beam(0,-49,17,'#ffb03d72');
     for(let j=0;j<7;j++)oval(24+sin(j*.6)*7,-72-j*5,3+j,4+j,'#d7ddf222')
   },s)
 }
 function vista(env,width){
   const r=rng(828+env),sun=env===3,woods=env===1||env===2;
   const y=-ground,h=H-ground;
   const palette=sun?['#187d91','#70c7ba','#ffdf8a','#ffe6aa']:woods?['#090c29','#20386a','#337789','#a4daca']:['#131733','#3b356e','#865b93','#ffb47b'];
   rect(-220,y,width,H,grad(y,-68,...palette));
   const moonX=W*(woods?.48:.68),moonY=y+ground*(sun?.46:.32);
   beam(moonX,moonY,196,sun?'#fff899ea':'#ffebb148');
   if(!sun)for(let i=0;i<width*ground/940;i++){
      let x=r()*width-220,v=r()*(ground-74)+y,sz=r();
      oval(x,v,sz*1.4,sz*1.4,'#f5eec899');
      if(sz>.976)lightDot(x,v,4,'#fffae3')
   }
   oval(moonX,moonY,37,37,'#fff2c1');beam(moonX,moonY,68,'#ffffbcaa');
   if(!sun)for(let i=0;i<17;i++){
     const a=r()*TAU,d=25*r();oval(moonX+d*cos(a),moonY+d*sin(a),r()*7,r()*5,'#d1a39944')
   }
   for(let i=0;i<14;i++){
     const x=r()*width-220,v=y+r()*ground*.48+46;
     oval(x,v,38+r()*124,2+r()*3,sun?'#fff0c444':'#ffeccd17')
   }
   for(let row=0;row<4;row++){
     const points=[-220,120],base=-ground*.46+row*ground*.093;
     const col=(sun?['#cc9482','#b98670','#787764','#235755']:woods?['#245473','#1b4864','#123b58','#10263c']:['#565082','#3d406d','#292d55','#1c203e'])[row];
     for(let x=-220;x<W+240;x+=4){
       const z=x+127*row,v=base+sin(z*.011)*28+cos(z*.026)*14+sin(z*.038)*6+r()*2;
       points.push(x,v);
       if(row>0&&r()>.46)pine(x,v+2,r()*22+6,col,r)
     }
     points.push(W+240,120);polyV(points,col)
   }
   if(!woods){
     for(let i=0;i<8;i++){
       const x=(i-3.5)*17+W*.22,h=18+56*(1-abs(i-3.5)*.24)+12*r();
       rect(x-8,-153-h,17,h+96,sun?'#90555b':'#2a2247');
       polyV([x-13,-151-h,x,-181-h,x+13,-151-h],sun?'#702f44':'#251f44');
       for(let j=0;j<3;j++)rect(x-1,-149-h+j*11,3,6,r()>.23?'#ffcd6c':'#4c3556')
     }
     for(let j=0;j<2;j++)for(let x=-160;x<W+180;x+=68+48*r())cottage(x,-82+36*j+sin(x*.016)*15,.68+r()*.5,r,sun)
   }else{
     for(let j=0;j<2;j++)for(let x=-205;x<W+217;x+=18+r()*47)pine(x,-44+j*28,58+r()*170,j?'#0f2b3d':'#164057',r);
     rect(-220,-220,width,220,grad(-220,-18,'#72f6ff00','#66d6ea35','#98f9db75'));
     for(let x=-197;x<W+214;x+=65+r()*114){
       const w=10+r()*20;
       if(env===2&&x>W*.4&&x<W*.9)continue;
       bez('#12223ac9',x-1.5*w,0,x+w,-80,x-w,-ground*.66,x-4,y,x+w*1.2,y,x+w,-70,x+w*1.6,0);
       line([x,-196,x-16,-224,x-42,-245,x-56,-272],'#142239',6);
       line([x,-266,x+28,-274,x+55,-318],'#142239',5)
     }
   }
   rect(-220,-49,width,h+49,grad(-49,h,...(sun?['#828144','#547042','#253c38','#112237']:['#183d49','#1b3148','#16253b','#0c1123'])));
   for(let i=0;i<width*1.44;i++){
     const x=r()*width-220,v=-48+r()*(h+50),s=r()*2;
     oval(x,v,s*12,s*.8,r()>.45?'#8cb2a322':'#010f2b33');
     if(r()>.81)line([x,v,x+s*2,v-3-s*4],sun?'#dabc6066':'#73c6ab55',1.7)
   }
   for(let i=0;i<width*.39;i++){
     const x=r()*width-220,v=-46+r()*21;
     line([x,v,x+r()*8-4,v-r()*21],sun?'#878b4b':'#163444',2.1);
     if(r()>.63)oval(x,v-9,2,2,r.pick(['#ffce8877','#d7fba3aa','#ffa28888']))
   }
 }
 function background(env,shift){
   const title='scene'+env;
   if(!screening.cache.has(title)){
     // Retain just the current painted vista at device resolution.
     screening.cache.clear();
     const sw=W+440,scale=min(2,sc),a=canvas(Math.ceil(sw*scale),Math.ceil(H*scale));
     const old=g;g=a.getContext('2d');g.scale(scale,scale);g.translate(220,ground);
     vista(env,sw);g=old;screening.cache.set(title,a)
   }
   g.drawImage(screening.cache.get(title),-220-shift,-ground,W+440,H);
   for(let j=0;j<29;j++){
     let x=W*(.5+.57*sin(j*41))+13*cos(t*.38+j)-shift*.64;
     let y=-68-(ground-125)*(.5+.5*sin(j*197))+8*sin(t*.5+j*3);
     if(sin(t*1.52+j*5.4)>.61)lightDot(x,y,j%4+1,'#fff7c687')
   }
 }
 const ink='#331e2c',honey='#ffcb64';
 function carrot(x,y,s,rot=0,bent=false){
   group(x,y,()=>{
     for(const a of [-.62,.12,.81])oval(10*sin(a),-34,5,14,'#71ad43',a);
     bez('#e95922',-12,-14,-15,-31,19,-31,12,-12,8,3,bent?15:2,5,bent?25:0,33,-5,31,-10,-1,-12,-14);
     bez('#ffae36',-10,-16,-10,-25,10,-26,9,-13,6,-5,-1,11,-2,13,-3,2,-11,-10,-10,-16);
     for(let i=0;i<3;i++)line([-10+i*2,-16+i*10,-4+i*2,-15+i*10],'#d85623',2)
   },s,rot)
 }
 function soupBowl(x,y,s,fill=1,tilt=0){
   group(x,y,()=>{
     bez('#153946',-29,-3,-26,33,26,33,29,-3);
     bez('#26818c',-27,-2,-24,29,24,29,27,-2);
     curve(-22,9,0,24,22,9,'#7dc3b4',2);
     const rim=9+4*(1-fill);
     oval(0,0,28,rim,'#ffdb86');oval(0,0,25,rim-2,'#c58851');oval(0,1,23,rim-3,'#fff0c3');
     if(fill>0){
       // The liquid recedes in the bowl and the last flecks vanish with it.
       const r=Math.sqrt(fill);
       oval(0,2*(1-fill),24.5*r,7*r,'#dc5726');
       if(fill>.1)for(let j=0;j<4;j++)oval(14*sin(j*4)*r,2*cos(j*1.7)*r+2*(1-fill),4*r,2*r,j%2?'#ffbf44':'#679341');
       for(let j=0;j<2;j++){
         const v=(.68*t+j/2)%1;
         opacity(fill*(1-v),()=>oval(j*15-7+4*sin(v*7+t),-12-25*v,3+v*6,6+v*4,'#fff4d68a'))
       }
     }else{
       curve(-10,3,-1,6,9,2,'#dfa45d',1.6);
       oval(14,0,1.8,1.3,'#b65027')
     }
   },s,tilt)
 }
 // The same bowl sits on the table, comes up to his lips twice, tips
 // toward us, then goes out for seconds. Store the grip in bowl space.
 function mealMotion(){
   const pick=E(130.1,131.1),sip=E(131.64,132.27)-E(134,135);
   const dip=E(132.65,132.94)-E(132.98,133.24);
   const drain=.44*E(132.36,132.78)+.56*E(133.26,133.83);
   const offer=E(139.08,139.78),settle=E(143.45,144.41);
   const x=563+4*pick-30*sip+9*dip+16*offer-19*settle;
   const y=-37-18*pick-43*sip+16*dip-22*offer+35*settle;
   const tip=-.23*sip+.14*dip+.125*(drain-offer);
   const fill=clamp(1-drain+E(142.66,143.25),0,1);
   return {x,y,tip,fill,gx:x+11*cos(tip)-17*sin(tip),gy:y+11*sin(tip)+17*cos(tip)}
 }
 function serveSupper(){
   const m=mealMotion(),reach=E(142.03,142.58)-E(143.35,144.12);
   // The mouse dips the ladle in the blue tureen and pours into
   // Gorald's outstretched bowl. Both paws follow their props.
   const pour=E(142.54,142.72)-E(143.16,143.38);
   const lx=663-76*reach,ly=-46-66*reach-11*sin(pi*reach);
   const handle=-.68+1.32*reach;
   const hx=lx+40*cos(handle),hy=ly+40*sin(handle);
   const rise=between(136,136.48)?15*sin(pi*E(136,136.48)):0;
   const sleeve=[638,-43-rise,620+11*reach,-29-rise-19*reach,hx,hy];
   line(sleeve,'#235658',24);line(sleeve,'#30827b',18);
   soupBowl(660,-45,1.47);
   line([lx,ly,hx,hy],ink,9);line([lx,ly,hx,hy],'#e7994a',5);
   oval(hx,hy,11,10,'#db8749');
   for(let j=-1;j<=1;j++)oval(hx-3+j*4,hy-3,2.6,4,'#ffca83');
   group(lx,ly,()=>{
     oval(0,1,15,10,ink);oval(0,0,13,8,'#cb7e36');oval(0,-2,13,6,honey);
     if(t<143.18)oval(0,-2,10,4,'#e66a25')
   },1,-1.13*pour);
   soupBowl(m.x,m.y,1.16,m.fill,m.tip);
   if(pour>0){
     const stream=E(142.57,142.69),end=E(143.14,143.27);
     curve(lx-7,ly+7+(m.y-ly-7)*end,lx-11,(ly+m.y)*.5+end*15,m.x,mix(ly+8,m.y,stream),'#e86825',7*pour+.1);
     if(stream>.6)for(let k of [-1,1])oval(m.x+k*9,m.y-7-abs(sin(25*t))*6,2.2,3.3,honey)
   }
   // His paw is drawn on top of the bowl, over the same wrist used by the arm.
   const grip=E(129.36,129.75);
   if(grip>0)opacity(grip,()=>group(m.gx,m.gy,()=>{
     oval(0,1,14,10,'#a85432');oval(0,-1,13,9,'#ed9e52');
     for(let j=-1;j<=1;j++)oval(j*6,-5+abs(j),3.6,5,'#ffe3a3')
   },1,m.tip));
   if(m.fill===0&&between(135,135.78))lightDot(m.x-16,m.y-8,9*sin(pi*E(135,135.78)),white);
   if(t>=143.25)lightDot(m.x-17,m.y-8,12*sin(pi*E(143.25,143.92)),honey)
 }
 function lamp(x,y,s,up){
   group(x,y,()=>{
     beam(0,0,135,'#ffaf358e');beam(0,0,58,'#ffbf43da');
     g.strokeStyle='#5f352d';g.lineWidth=4;g.beginPath();g.arc(0,-28,13,pi,TAU);g.stroke();
     polyV([-21,-22,21,-22,16,25,-15,25],ink);
     polyV([-17,-21,17,-21,12,21,-12,21],grad(-22,22,'#f49b27','#fff29c','#ec9d20'));
     oval(0,3,7+sin(11*t),14+sin(t*15)*2,'#fffece');
     rect(-20,22,40,6,'#804137');rect(-20,20,40,2,'#ffdb88');
     polyV([-23,-19,-10,-33,10,-33,23,-19],'#472c32');line([-16,-21,-10,-30,7,-30],'#e6903e',3);
     beam(0,0,49,up?'#fffb9aba':'#ffe58266')
   },s)
 }
 function eye(x,y,s,blink,look=0){
   group(x,y,()=>{
     if(blink){line([-9,-1,-5,2,3,3,9,-2],ink,3.3);return}
     oval(0,0,9,12,ink);oval(1+look,3,6,8,'#734333');oval(1+look,-1,6,8,'#151320');
     oval(-2+look,-5,3.2,3.2,'white');oval(4,4,1.4,1.4,'#fff0ab')
   },s)
 }

 // The first swing parts the mist. The second catches the line at the cart.
 const strikes=[65.11,69.26];
 function arcState(){
   const active=E(60.12,60.27)*(1-E(81.02,81.4));
   const draw=E(60.93,62.03)*(1-E(79.56,80.98));
   let swing=.29+.04*sin(3.7*t),lean=0,push=0;
   for(const [j,beat] of strikes.entries()){
     const u=t-beat;
     const prime=easeSky((u+.85)/.59),cut=easeSky((u+.25)/.51),release=easeSky((u-.28)/.64);
     swing+=-.89*(prime-release)+2.22*(cut-release);
     push+=(-9*(prime-release)+35*(cut-release));
     lean+=-.09*(prime-release)+.26*(cut-release)
   }
   let high=E(60.95,61.67)*(1-E(80.03,80.75)),z=E(61.64,62.52)*(1-E(79.61,80.1));
   const a=2.74+z*(swing-2.74),handX=-63-28*high+164*z+push*.39,handY=-205-58*high+160*z+9*sin(5*t)*z;
   return {active,draw,lean,push,z,handX,handY,a,swing}
 }
 function hilt(color){
   line([0,-12,0,24],'#271627',11);line([0,-6,0,22],'#763f37',7);
   for(let j=0;j<5;j++)line([-3,j*5-3,3,j*5],honey,1.6);
   oval(0,24,7,7,ink);oval(0,24,5.5,5.5,'#ffd88b');oval(0,24,3,3,color);
   line([-21,-14,-13,-9,13,-9,21,-14],ink,9);
   line([-21,-14,-13,-9,13,-9,21,-14],honey,5);
   polyV([-8,-9,0,-17,8,-9,0,1],ink);
   oval(0,-9,4,5,color);oval(-1,-11,1.6,1.3,'#fff8cc')
 }
 function scabbards(st){
   if(t>=118)return;
   group(-87,-155,()=>{
     line([0,-6,0,-164],ink,19);line([0,-6,0,-164],'#6e3941',13);
     for(const v of [-20,-31,-134,-158])line([-6,v,6,v],honey,5);
     hilt('#5ae0c7');
     bez('#e65935',-4,12,-22,21,-6,35,-25,47,-4,41,3,20,4,13)
   },1.05,2.39);
   group(-63,-205,()=>{
      line([0,-8,0,-185],ink,20);line([0,-8,0,-185],'#2b5365',14);
      line([4,-12,4,-182],'#60b2ae',2);
      for(const v of [-17,-26,-49,-161])line([-7,v,7,v],honey,5);
      if(!st.draw)hilt('#ee6140')
   },1,2.74)
 }
 function gleam(st){
   // The arc is a short-lived reflected streak. A single, continuous silhouette stays on the rock.
   for(const [j,beat] of strikes.entries()){
     const u=t-beat;
     if(u<-.19||u>.54)continue;
     const a=-.57;
     const edge=a+2.3*easeSky((u+.21)/.48);
     const root=a+2.3*easeSky((u+.02)/.56);
     const points=[];
     for(let i=0;i<=22;i++){
       const z=root+(edge-root)*i/22;
       points.push(66+144*sin(z),-93-144*cos(z))
     }
     for(let i=22;i>=0;i--){
       const z=root+(edge-root)*i/22,r=144-20*sin(pi*i/22);
       points.push(66+r*sin(z),-93-r*cos(z))
     }
     polyV(points,'#cbffff76');line(points.slice(0,46),'#e2fffdb6',3)
   }
 }
 function carried(st){
   group(st.handX,st.handY,()=>{
     const d=12+111*easeSky(st.draw*1.68);
     polyV([-10,-9,-8,-d+12,0,-d-14,8,-d+12,10,-9],ink);
     polyV([-7,-9,-5,-d+12,0,-d-10,5,-d+12,7,-9],'#a9e1ea');
     polyV([-7,-9,-5,-d+12,0,-d-9,0,-9],'#f8ffff');
     line([1,-22,1,-d+17],'#689dc0',1.75);
     hilt('#ee6140');
     if(st.draw>.42){
       const z=(.69*t)%1;
       lightDot(-5,-18-z*(d-26),10*sin(pi*z),'#fffbea')
     }
   },1,st.a)
 }
 function hunterArm(st){
   const reach=E(60.06,60.93)*(1-E(80.92,81.47));
   const v=st.handX,u=st.handY;
   const x=45+(v-45)*reach,y=-52+(u+52)*reach+sin(t*3)*2;
   const bent=[21,-79,(x+20)/2+18,(y-79)/2+18,x,y];
   line(bent,ink,28);line(bent,'#844433',21);
   line([x-4,y+8,x-1,y+4],honey,17);
   if(st.draw>0)carried(st);
   oval(x,y,14,12,'#653331');oval(x+1,y-2,12,10,'#db8b4e');
   for(let j=-1;j<=1;j++)oval(x+j*6,y-4,3.7,4,'#ffe198',.26)
 }


 // The regular in the red cap and the village reeve in his wet green hat.
 function mouse(x,y,s,mayor=false,flip=1,run=0,kit=false){
   const talk=!kit&&speak(mayor?'mayor':'guest'),alarm=mayor&&between(25.4,33.6);
   const surprise=between(136.15,140.12),d=t*16,open=between(130,136)||t>141.9;
   const jump=between(136,136.48)?15*sin(pi*E(136,136.48)):mayor?(E(26.1,26.42)-E(26.42,26.82))*26+sin(pi*E(28.3,29.1))*17:0;
   oval(x,y+2,45*s,7*s,'#130c2f7d');
   group(x,y-jump,()=>{
     const fur=kit?'#ddc2a5':mayor?'#a89192':'#dc914d',jacket=kit?'#833f6a':mayor?'#b84341':'#30827b';
     curve(22,-26,94,13,83,-22,'#572039',7);
     curve(22,-26,94,13,83,-22,'#e69e86',4.4);
     for(let k of [-1,1])oval(k*(16+sin(d)*run*10),-4-9*run*max(0,k*cos(d)),14,6,ink);
     group(0,1.65*sin(3.7*t+mayor)-run*abs(sin(d))*6,()=>{
       bez(jacket,-21,-64,-30,-53,-41,-9,-34,-8,-21,-4,13,-4,34,-7,37,-14,28,-57,22,-64);
       for(let j=0;j<3;j++)oval(-6,-45+11*j,3,3,'#ffc561');
       for(const k of [-1,1]){
         if(t>=118&&!mayor&&!kit&&k===-1)continue;
         const wave=kit?false:mayor?(alarm||talk||run||surprise):k<0&&(talk||between(123,125.5)||surprise);
         const v=wave?-73+13*sin(t*7.1+k):-34;
         line([16*k,-50,28*k,-40,40*k,v],jacket,16);
         oval(41*k,v,10,9,fur)
       }
       oval(1,-61,28,7,mayor?'#ffbf47':'#ffde76');
       if(mayor){curve(-23,-58,0,-21,21,-58,honey,3);oval(-2,-39,7,8,honey);oval(-2,-41,4,5,'#da6a30')}
       group(0,-92-5*surprise,()=>{
         for(let k of [-1,1]){
           oval(k*26,-18,18,20,ink);oval(k*26,-18,16,18,fur);oval(k*26,-18,11,13,'#fc9d82')
         }
         oval(0,0,36,32,ink);oval(0,0,34,30,fur);oval(-9,10,30,18,'#ffe6bd');
         oval(-24,7,7,5,ink);
         for(let k of [-1,1]){
           eye(k*14-7,-4,surprise?.86:.67,!surprise&&sin(2*t+mayor)>.995,-1.9);
           if(alarm||surprise)line([k*14-12,-14,k*14-6,-19,k*14-2,-18],ink,2.4)
         }
         if(talk||surprise)oval(-13,18,5,4+(talk?2.1*sin(t*23):1),ink);
         else if(open)line([-19,15,-13,19,-6,15],ink,2.5);
         else line([-17,19,-11,16,-7,18],ink,2.5);
         if(mayor){
           bez('#235742',-30,-22,-25,-63,27,-69,33,-19);
           oval(1,-23,39,8,'#153934');oval(1,-26,37,6,'#417454');
           line([-18,-32,-15,-38,14,-38,19,-30],'#ea823c',5);
           oval(29,-48,6,24,'#ffbe49',.52);line([17,-29,31,-52],'#9d432b',1.7)
         }else if(kit){
           for(let j=0;j<5;j++)oval(-18+sin(j*TAU/5)*7,-24+cos(j*TAU/5)*7,5,5,'#fcefb8');
           oval(-18,-24,5,5,'#ed994b')
         }else{
           bez('#ab3443',-31,-21,-28,-63,36,-48,37,-12,15,-23,0,-19,-31,-21);
           oval(29,-24,10,6,'#ffd174',-.4)
         }
       },1,.062*sin(3*t+mayor)+(between(20.5,23.9)?-.17:0))
     })
   },s,0,flip)
 }
 function tankard(x,y,s=1,tilt=0){
   group(x,y,()=>{
     ring(17,0,12,ink,8);ring(17,0,12,honey,4);
     rect(-19,-20,38,44,ink);rect(-16,-18,32,39,grad(-18,21,'#d77537','#893834'));
     for(let i=-2;i<3;i++)line([i*6,-17,i*6,17],'#70282b',1.7);
     for(let v of [-17,16])rect(-18,v,36,5,honey);
     for(let j=0;j<6;j++)oval(j*6-15,-18-sin(j*3.8)*2,5.6,6,'#fff6ca');
     oval(-10,-14,4,11,'#ffeeb3')
   },s,tilt)
 }
 function clasp(x,y,r){
   group(x,y,()=>{
     oval(0,0,13,13,ink);oval(0,-1,11,11,honey);oval(0,-1,9,9,'#14525b');
     for(let a=0;a<4;a++)oval(4*sin(a*pi/2),4*cos(a*pi/2)-1,3,3,'#ffdf86');
     lightDot(-8,-7,5,'#fffbba')
   },r)
 }
 function ranger(x,y,size,walk=0,pose='free',tilt=0,flip=1,tow=null){
   const st=arcState(),grim=t<77||between(89,97)||between(103,108)||between(136,142);
   const grunt=[17.66,34.1,39.6,42.95,55.15,93.03,105.06,106.3,139.32].some(a=>t>=a&&t<a+.43);
   const talk=speak('gorald'),lift=tilt;
   const cape=1-E(96.25,98.69);
   const gaze=between(136,139.2)?E(136,136.6)*-3:between(122.32,123.99)?-2:1.3;
   const drink=pose==='mug'?(E(12.27,13.76)-E(15.05,16.29)):0;
   const meal=pose==='soup'?mealMotion():null;
   const swallow=meal&&(between(132.33,132.74)||between(133.21,133.78));
   x+=size*st.push*flip;
   const d=tow?tow.steps*pi:t*8,step=sin(d)*walk;
   const bob=tow?7+5.2*step*step-4*tow.tug:abs(step)*7+sin(t*3)*1.15;
   const angle=tow?tow.lean:st.lean+(pose==='look'?.26:0);
   oval(x+4,y+2,75*size,9*size,'#090d1e77');
   group(x,y,()=>{
     // Tail and cape follow the stride with a beat of lag.
     oval(-52,-45+sin(d-.45)*3*walk,32,22,'#6b3736',.62);
     oval(-55,-49,24,10,'#9e5941',.54);
     for(const s of [-1,1]){
       let dx=s*(19+step*14+st.active*9)-st.push*.42,dy=-6-max(0,-s*cos(d))*10*walk,tip=0;
       if(tow){
         // On the stance half of the stride the paw stays planted in
         // road coordinates. Only the returning foot leaves the ground.
         const phase=(tow.steps+(s===1?0:1))%2,air=max(0,phase-1);
         dx=(phase<=1?.5-phase:easeSky(air)-.5)*45/size+s*3;
         dy=-9-11*sin(pi*air)**2;tip=.24*sin(TAU*air);
         line([s*9,-31,dx,dy-4],ink,21);
         line([s*9,-31,dx,dy-4],'#884330',16)
       }
       group(dx,dy,()=>{
         oval(0,-3,22,13,ink);oval(3,-4,18,9,'#74392d');oval(9,-8,7,3,'#c58148')
       },1,tip)
     }
     group(0,-bob+st.lean*39,()=>{
       scabbards(st);
       if(cape>0)group(0,-96,()=>{
         g.translate(0,96);
       bez('#133342',-36,-106,-58,-85,-70-13*walk,-25,-86-19*walk,-12+sin(t*5)*4,-32,1,34,-20,36,-46,39,-88,21,-111,-36,-106);
       bez('#24757b',-31,-102,-54,-67,-66,-14,-73-16*walk,-16,-45,-14,-20,-25,-2,-64);
         curve(-71-14*walk,-22,-56,-20,-39,-36,'#fabe58',2);
       },cape)
       oval(0,-62,51,54,ink);oval(0,-61,47,52,grad(-102,-16,'#763d37','#c27146','#814338'));
       const wobble=between(136,138.06)?sin(42*t)*3:0;
       oval(8,-60,35+wobble,44-wobble,grad(-105,-23,'#f6bb6c','#ffda8e'));
       line([-31,-96,31,-35],'#583129',11);line([-34,-91,28,-32],'#bb6a31',4);
       oval(-30,-48,20,19,'#8e4a30');oval(-30,-53,19,11,'#d17b3b');oval(-28,-47,4,4,honey);

       const unpin=E(95,96.4);
       let ax=43+step*16,ay=-50+abs(step)*4;
       if(pose==='mug'){ax=71-drink*45;ay=-57-drink*40}
       if(meal){
         const grip=E(128.99,129.45);
         ax=mix(ax,(meal.gx-x)/size,grip);ay=mix(ay,(meal.gy-y)/size+bob,grip)
       }
       if(pose==='line'){ax=71;ay=-52-24*E(87.4,88.7)+33*E(93.2,94.31)}
       if(tow){
         ax=-55;ay=-48+3*step;
         // Project the real paw through the body's tilt, bob and facing.
         tow.x=x+flip*size*(ax*cos(angle)-ay*sin(angle));
         tow.y=y+size*(ax*sin(angle)+ay*cos(angle)-bob);
       }
       if(pose==='cloak'){ax=mix(42,-5,unpin)+83*E(96.38,98.4);ay=-48-unpin*38+16*E(96.6,98.5)}
       if(pose==='look'){ax=67;ay=-48+18*E(52,53)}
       if(st.active===0){
         line([31,-79,(ax+28)*.5,-60,ax,ay],ink,24);
         line([31,-79,(ax+28)*.5,-60,ax,ay],'#b8643e',18);
         if(!tow&&(!meal||t<129.75))oval(ax,ay,14,11,'#ffbc70',-.19)
       }
       const pat=meal?E(135.97,136.52)-E(139.1,139.72):0;
       const px=-23+29*pat+pat*wobble,py=-64+10*pat+pat*3*sin(14*t);
       line([-35,-70,-33,-58,px,py],'#a75639',25);
       oval(px,py,14,11,'#e59a53');
       if(meal)for(let j=-1;j<=1;j++)oval(px+8,py+j*4,5,2.7,'#ffc97d',.13);
       if(cape>.02){
         oval(-1,-96,53*cape,17,'#113640');oval(-2,-97,52*cape,13,'#218c8c');
         if(unpin<.95)clasp(-5,-87,.88)
       }
       if(st.active>0&&st.z<.68)hunterArm(st);
       group(0,-135,()=>{
         for(const s of [-1,1]){
           oval(s*44,-31,19,21,ink);oval(s*44,-32,16,17,'#bd7046');oval(s*44,-29,11,12,'#893d39')
         }
         const hair=sin(3*t-.8)*4+walk*9;
         bez('#9b99b0',-14,-48,-86,-69,-52,0,-84-hair,12,-77,40,-37,38,-29,17);
         for(let j=0;j<3;j++)bez(j%2?'#cfdeeb':'#f8ffff',-20,-48,-55-j*9,-48,-60,-4,-80-hair+j*9,17,-45,10,-37,-12,-20,-48);
         oval(1,-2,61,51,ink);oval(1,-1,58,48,grad(-47,47,'#7a362f','#d47c43','#9a4835'));
         oval(11,14,49,30,'#f1a45a');oval(13,22,38,23,'#ffcf82');
         for(const s of [-1,1]){
           oval(s*37+10,14,10,5,'#ed7752');
           eye(s*23+11,-3,between(77.27,81)?.99:.88,(t+.36)%3.63<.137||grunt||swallow||between(107.35,107.87),gaze);
           if(grim)line([s*23+11-s*11,-14,s*23+11+s*10,-22-7*E(40.95,41.4)*(1-E(43,44))*(s>0)],'#542b26',5.3);
           else line([s*25+2,-21+4*lift,s*25+13,-23,s*25+19,-21],'#5a3029',3.4)
         }
         if(grunt)oval(16,28,7,3.4+1.4*sin(35*t),ink);
         else if(talk)oval(16,29,8,4+2*sin(21*t),ink);
         else if(grim||between(77,109)||between(118,124))line([5,27,16,25,28,27],ink,3.5);
         else{line([5,24,12,29,19,29,26,24],ink,3);rect(12,28,8,6,'#fffbdf')}
         for(const s of [-1,1])oval(16+s*9,18,13,9,'#ffe3ab');
         oval(16,10,11,7,ink);oval(14,8,4,2,'#ad6961');
         // Snow-white forelock and travel-braids, in three overlapping locks.
         bez('#97a7be',-59,1,-67,-61,-17,-83,34,-48,61,-31,56,-11,59,-6,33,-36,26,-22,22,-30,-1,-2,-36,-10,-59,1);
         bez('#f7ffff',-63,-8,-55,-63,-1,-73,34,-48,22,-22,-3,-19,-19,-14,-11,-22,-11,-26,-2,-32,-20,-20,-42,-21,-63,-8);
         bez('#ffffff',-51,-29,-38,-59,1,-62,22,-49,-3,-53,-15,-38,-51,-29);
         bez('#e9f8fb',24,-48,51,-42,60,-23,60,-9,53,-19,39,-21,24,-48);
         for(let j=0;j<5;j++)oval(-49+sin(j*1.9)*2+j,2+j*8,7,7,j%2?'#fbfffd':'#c1cce2',.3+j%2);
         oval(-44,37,7,3,'#388c98')
       },1,sin(t*2.4)*.025-.18*lift+(grunt?.1:0)+.09*drink+.24*pat);
       if(st.active>0){gleam(st);if(st.z>=.68)hunterArm(st)}
       if(pose==='mug'){
          tankard(ax,ay-3,.96,-drink*.41);
          oval(ax+12,ay+4,10,8,'#f1a458');
          for(let j=0;j<3;j++)oval(ax+7+j*5,ay+2,3.2,4,'#ffe29f')
       }
       if(pose==='cloak'&&unpin>.83){
         group(ax,ay,()=>{
           if(unpin>.95){
             bez('#166a74',0,0,-11,22,-4,60,-33,85,32,104,54,59,11,0);
             curve(-25,80,17,91,27,42,honey,3)
           }
           clasp(1,0,1);if(t<97.3)lightDot(5,-10,sin(pi*E(96.1,97.3))*25,'#fff8a8')
         },1)
       }
       if(between(107.46,118)){
         for(let j=0;j<9;j++)oval(-31+hash(j+8)*67,-18-hash(j+9)*46,2+hash(j)*4,4,'#653638')
       }
     },1,angle)
   },size,0,flip)
 }

 // Both Fern and the shape projected onto the rock share one rig.
 // Every tilt, ear flop and raised paw happens at the same instant.
 function fern(x,y,s,shadow=false,flip=1,hop=0,push=null){
   const talk=speak('fern'),wave=E(76.48,77.12)-E(80.1,80.92),startle=between(136,140);
   const strain=between(56,69.41)||between(104,107.4);
   const bob=strain?2*sin(t*5):1.8*sin(3*t);
   const fur=shadow?'#171428':'#f2d0a5',back=shadow?fur:'#fff6de',mitten=shadow?fur:'#e9b17d';
   if(startle)hop+=12*sin(pi*E(136.15,136.6));
   if(!shadow)oval(x,y+1,s*38,s*6,'#170e286e');
   group(x,y-hop,()=>{
     oval(-22,-8,15,9,fur);oval(20,-8,15,9,fur);oval(29,-28,15,15,back);
     oval(0,-39,30,36,fur);
     if(!shadow){
       bez('#fff9df',-19,-53,-17,-24,-30,-24,-25,-16,-11,-8,17,-8,24,-14,24,-20,16,-41,15,-51);
       oval(0,-54,31,9,'#b23139');oval(-5,-52,10,6,'#f9603f');
       for(let j=-2;j<=2;j++)oval(j*9,-16,2.2,2.2,'#e79b46');
       carrot(-2,-29,.25,.4)
     }
     group(0,-78+bob,()=>{
       for(let d of [-1,1])group(d*13,-17,()=>{
         oval(0,-22,12,36,fur);if(!shadow)oval(0,-23,6,26,'#f28e87')
       },1,d*(.24+.081*sin(t*2.3+d)+.08*(talk?1:0)+wave*.24*sin(t*6))+strain*.16);
       oval(0,0,39,33,fur);
       if(!shadow)oval(-3,8,35,19,'#fff9ec');
       if(!shadow&&t>=118){
          rect(-15,-43,28,18,'#fff0cd');
          for(let i=-1;i<=1;i++)oval(-1+12*i,-45+5*abs(i),11,12,'#fffcee');
          rect(-16,-29,31,4,'#e8bd87')
       }
       for(let d of [-1,1]){
         let u=d*16-3;
         if(!shadow){
           eye(u,-3,startle?.89:.73,(t+1.4)%3.91<.16||strain&&sin(t*5)>.45,-1);
           oval(d*22-4,10,7,4,'#ffb896');
           ring(u,-3,13.3,ink,3);line([u-8,-8,u-3,-13],'#fffded',2.3);
           if(d>0)line([-6,-4,0,-4],ink,2)
         }
         if(shadow||between(74,85)){
           const flicker=(shadow?.74+.21*sin(t*3):.63+.35*sin(t*3))*(1-.94*(E(77.28,77.67)-E(77.93,78.33)));
           opacity(flicker,()=>{
             beam(u,-3,shadow?23:14,'#ff9e28df');oval(u,-3,shadow?7:4,shadow?5:3,'#fff29c',-d*.4);
             if(!shadow)lightDot(u-5,-8,11,'#fffbd7')
           })
         }
       }
       if(!shadow){
         if(talk||startle||strain)oval(-4,16,5,3.4+sin(t*17)*1.45,ink);
         else if(between(87,94))line([-9,17,-4,14,1,16],ink,2);
         else line([-10,13,-5,16,0,16,4,12],'#9e524b',2);
         oval(-5,8,5,3,'#bc5e68')
       }
     },1,sin(1.71*t)*.047-.14*hop/20+strain*.16+wave*.095);
     for(let k of [-1,1]){
       let point=between(84.5,87)||between(89,92);
       let x1=k*19+(k===-1?-wave*(33+8*sin(t*10)):0),y1=-34-(k===-1?wave*51:0);
       if(point&&k===(t<87?1:-1)){x1=k*51;y1=-46}
       if(push){x1=(push.x-x)/s;y1=(push.y-y+hop)/s+7*k}
       else if(strain){x1=-43;y1=-47+2*bob}
       line([k*18,-42,x1,y1],fur,13);oval(x1,y1,8.5,10,mitten,k*.28)
     }
     if(!shadow&&t>=118){
       soupBowl(0,-43,.80);
       for(const k of [-1,1])oval(k*19,-34,7,8,mitten,k*.28)
     }
   },s,0,flip)
 }
 function letter(s,x,y,size,col,serif=false){
   g.font=(serif?'italic bold ':'')+size+(serif?'px Georgia,serif':'px Rounded,sans-serif');
   g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)
 }
 function title(ending){
   const width=min(W*.87,572),v=-ground*(H>760?.55:.58),sz=width*.128;
   rect(0,-ground,W,H,grad(-ground,0,'#100c1c36','#130629ab','#09062216'));
   group(W/2,v+6*sin(.75*t),()=>{
     g.shadowColor='#1a0e25';g.shadowBlur=5*sc;g.shadowOffsetY=2*sc;
     letter(ending?'A CLOVER BURROW PICTURE':'T H E   B E A S T   O F',0,-sz*.87,sz*.324,'#ffd783');
     letter(ending?'The End':'Briar Hollow',0,0,sz,'#fff4cf',true);
     g.shadowBlur=0;g.shadowOffsetY=0;
     for(let d of [-1,1]){
       line([d*18,sz*.85,d*width*.244,sz*.85],honey,1.4);
       for(let j=0;j<4;j++){
         const x=d*(width*.24-j*13);
         for(let k of [-1,1])oval(x,sz*.85+5*k,7,2.3,honey,d*k*.6)
       }
       lightDot(d*width*.281,sz*.85,5,'#fff4bc')
     }
     lightDot(0,sz*.85,10+sin(t*4)*2,'#fff4bc')
   })
 }

 // The Hare & Hearth. Keep the same geography across both visits.
 function arch(x,y,w,h,color){
   rect(x-w,y-h+w,w*2,h-w,color);oval(x,y-h+w,w,w,color)
 }
 function innWalls(){
   const r=rng(8273);
   rect(-90,-450,1140,710,grad(-408,154,'#28132b','#873b39','#e58043','#501d2b'));
   for(let i=-2;i<20;i++){
     const x=i*56;
     rect(x,-407,6,370,'#421c2d66');
     for(let j=0;j<5;j++)line([x+7+j*9,-400,x+6+j*10+r()*4,-260,x+8+j*9,-84],'#fca75926',1.5)
   }
   rect(-60,-61,1110,270,grad(-68,151,'#682c32','#ab5938','#512034'));
   for(let j=-3;j<18;j++)line([397+(j-7)*51,-60,339+(j-7)*102,190],'#33172c99',3);
   for(let j of [-53,-24,19,80,160])line([-80,j,1050,j],'#39172c99',3);
   for(let j=0;j<168;j++)oval(r()*1030,r()*231-55,r()*40+5,1.5,r.pick(['#5c222969','#ffd87126']));
   for(let x of [20,317,620,930]){
     rect(x-19,-389,38,326,'#35192b');rect(x-10,-380,17,305,'#672c2c');
     for(let d of [-1,1])line([x,-255,x+69*d,-350],'#341529',21);
     rect(x-23,-273,46,10,'#a44b30');rect(x-22,-91,44,8,'#391b27')
   }
   rect(-60,-352,1082,25,'#281929');rect(-60,-329,1082,4,'#a34434');
   // Moonlit window with diamond panes and candle bottles on the sill.
   arch(172,-109,111,198,'#391626');arch(172,-114,100,179,'#d08449');
   arch(172,-119,96,170,grad(-290,-119,'#263459','#535283','#fc9766'));
   oval(201,-229,29,29,'#fff9b0');beam(201,-229,68,'#fffab67a');
   for(let j=0;j<12;j++)pine(89+15*j,-120,r()*68+24,'#211f3b',r);
   for(let x of [112,172,232])rect(x-4,x===172?-290:-262,8,152,'#462336');
   for(let y of [-209,-159])rect(77,y,190,8,'#482439');
   rect(53,-115,234,14,'#421b2a');rect(53,-115,234,3,'#ffa958');
   for(let x of [83,100,128,212,243,256]){
     const h=13+r()*17;
     rect(x-3,-126-h,7,h+12,'#2d253a');oval(x,-114-h*.48,8,h*.58,'#30313b');
     rect(x-5,-128-h,10,4,'#ae6235');rect(x-4,-114-h*.73,2,8,'#fab45f')
   }
   arch(475,-61,115,263,'#2f1826');arch(475,-62,105,249,'#9b5334');
   arch(475,-64,98,240,grad(-302,-60,'#354369','#75aeaf','#2a314c'));
   for(let j=0;j<8;j++)pine(398+j*22,-63,r()*84+45,'#242440',r);
   // Fieldstone oven, iron crook, pots and a carved lintel.
   for(let j=0;j<9;j++)for(let k=0;k<4;k++){
     const x=643+k*68;
     rect(x,-310+j*27,65,25,r.pick(['#784148','#8b4948','#9a5946','#65333a']));
     rect(x+1,-310+j*27,61,3,'#feb56944')
   }
   arch(777,-63,103,163,'#4d202c');arch(777,-62,89,149,'#291528');
   beam(777,-89,158,'#ff92377a');
   rect(640,-252,282,28,'#512135');rect(634,-257,293,13,'#c36239');
   rect(635,-256,291,4,'#feb45b');
   for(let i=0;i<18;i++)oval(650+i*15,-237,3,3,'#b66136');
   for(let x of [682,723,774,860]){
     oval(x,-274,13,19,'#432138');rect(x-7,-300,14,32,'#401c27');
     oval(x,-298,10,3,'#ffd061');oval(x-8,-274,3,9,'#ffd57f7d')
   }
   for(let x of [9,307,614,942])for(let i=0;i<8;i++){
     const u=x+sin(i*2.6)*12;
     line([x,-320,u,-291+i*6],'#6f653a',3);
     oval(u,-291+i*6,5,11,i%2?'#657446':'#99a04e',.85*sin(i*4))
   }
   for(let i=0;i<3;i++){
     const l=i*318;
     curve(l,-368,l+159,-253,l+318,-368,'#1d1628',3);
     for(let j=1;j<10;j++){
       const u=j*.1,v=-368+230*u*(1-u),x=l+318*u;
       polyV([x-11,v-3,x+12,v+2,x+2,v+27],['#198385','#f4bc58','#cf4740'][j%3]);
       oval(x,v,3,3,'#fff2a5');beam(x,v,17,'#ffcf4a8b')
     }
   }
   for(let x of [53,288,637,904]){
     line([x,-388,x,-279],ink,3);lamp(x,-253,.74,true)
   }
 }
 function inn(){
   const key='hearth';
   if(!screening.cache.has(key)){
     screening.cache.clear();
     const px=min(2,sc*1.45),plate=canvas(Math.ceil(1100*px),Math.ceil(660*px));
     const old=g;g=plate.getContext('2d');g.scale(px,px);g.translate(70,430);
     innWalls();g=old;screening.cache.set(key,plate)
   }
   g.drawImage(screening.cache.get(key),-70,-430,1100,660);
   const wind=(E(24.58,24.85)-E(26.76,27.72))+(E(118,118.41)-E(119.2,120.01));
   if(wind>0){
     polyV([379,-62,572,-62,726,163,213,163],'#81c3fe5c');
     for(let j=0;j<31;j++){let x=392+hash(j)*174,v=-204+(t*275+hash(j*4)*134)%138;line([x,v,x-6,v+13],'#e4f8ff83',2)}
   }
   group(377,-63,()=>{
     g.scale(1-wind*.94,1);arch(98,0,97,239,'#341725');arch(98,-2,94,234,grad(-230,0,'#874130','#4d232d'));
     for(let j=1;j<=7;j++){
       const x=24*j;line([x,-142-Math.sqrt(93*93-(x-98)**2),x,-3],'#331522',4)
     }
     for(let y of [-142,-37]){
       rect(0,y,187,14,'#321a28');
       for(let j=0;j<6;j++)oval(14+j*30,y+7,3,3,'#d28b4a')
     }
     ring(158,-81,11,honey,4);oval(158,-81,4,4,'#ffdf76');
     carrot(99,-180,1,-.43);oval(99,-181,33,36,'#ffdb5d16')
   });
   for(let j=0;j<19;j++){
     const x=711+7.5*j,y=-95;
     oval(x,y,13,14+11*sin(t*6.1+j)+29*abs(sin(j*.9+t*5)),j%3?'#ea4b2a':'#ffa636',sin(j*.6+t*3)*.28);
     oval(x,y-2,9,16+9*sin(j+t*12),'#ffe979',.22*sin(t+j))
   }
   for(let j of [-1,1])line([724,-78+11*j,838,-78-11*j],ink,14);
   beam(774,-109,207+17*sin(11*t),'#fd9a305e');
   for(let j=0;j<34;j++){
     const x=703+hash(j)*142+10*sin(t*2+j),v=(hash(j*19)+t*.4)%1;
     oval(x,-85-v*129,1.65,2.5,'#ffee91ad')
   }
 }
 function candle(x,y,s){
   group(x,y,()=>{
     oval(0,0,20,5,'#412136');oval(0,-2,19,4,'#dea24d');
     rect(-9,-40,18,37,'#f2ba7b');rect(-8,-40,9,37,'#ffecae');oval(0,-40,9,4,'#fff3cc');
     oval(4,-39,3,9,'#fff3cc');line([0,-47,0,-41],ink,2);
     beam(1,-53,83+sin(t*8)*5,'#ffb12d82');
     oval(0,-53,6,12,'#ffb11e',.21*sin(t*5));oval(0,-50,4,8,'#ffffcc')
   },s)
 }
 function table(x,y,w){
   oval(x,y+140,w*.57,19,'#201329ac');
   for(let u of [x-w*.37,x+w*.37]){
     rect(u-16,y,33,138,'#371628');rect(u-11,y+2,21,126,'#873b30');
     for(let v of [80,92,124])rect(u-16,y+v,33,7,'#572028')
   }
   rect(x-w/2,y-6,w,36,ink);rect(x-w/2+3,y,w-6,26,grad(y,y+26,'#af5033','#67302d'));
   oval(x,y-5,w/2,14,'#e09455');oval(x,y-7,w/2-2,11,'#b66439');
   rect(x-w/2+1,y+5,w-2,3,'#ffa65a');
   for(let j=0;j<w-38;j+=24){
     const u=x-w/2+18+j;
     polyV([u-5,y+17,u,y+12,u+5,y+17,u,y+22],'#ffce7659')
   }
   for(let j of [-1,1]){
     let u=x+j*w*.31;
     rect(u-19,y+2,38,42,'#215b65');rect(u-16,y+2,32,39,'#34948a');rect(u-18,y+32,36,4,'#ffd576');
     lightDot(u,y+18,9,'#ffd576')
   }
 }
 function airMotes(){
   for(let i=0;i<51;i++){
     let x=974*hash(i)+23*sin(i*4+t*.61),y=-398+((hash(15*i)*430+700-t*8)%430);
     oval(x,y,1.6,1.5,'#ffe4a850')
   }
 }
 function chair(x,v,r){
   group(x,v,()=>{
     for(let d of [-1,1]){
       rect(44*d-8,-164,15,203,'#421b27');
       rect(44*d-5,-164,8,193,'#963b2e');
       oval(44*d,-165,12,12,ink);oval(44*d,-166,9,9,'#d07635')
     }
     rect(-51,-151,102,37,ink);rect(-48,-148,96,30,'#ae4e36');
     rect(-41,-113,82,91,'#602338');rect(-42,-113,84,71,grad(-115,-43,'#ad3837','#751731'));
     for(let j=0;j<3;j++)lightDot(30*j-30,-133,7,honey);
     for(let d of [-1,1])rect(39*d-6,0,12,79,ink);
     oval(0,-15,59,22,'#401934');oval(0,-18,58,16,'#c65737');oval(0,-23,56,13,'#ef9e4a')
   },r)
 }
 function supperClub(){
   const arrival=between(24.5,44),returning=t>=118,feast=t>=130;
   if(t<24.5)lens(mix(477,451,E(12,23)),mix(-106,-98,E(12,23)),1+E(12,23)*.21);
   else if(arrival){
     const price=E(38.72,39.51);
     lens(435-125*price,-108-15*price,1.08+E(25,38)*.22+price*.35)
   }else if(returning){
     const close=E(129.22,131.22),freeze=E(135.44,136.66)-E(141.31,142.04);
     lens(480+149*close-109*freeze,-113+24*close-17*freeze,1+.51*close+freeze*.48)
   }
   inn();
   // His little table is left where we first saw it, mug and all.
   chair(192,48,1.15);chair(666,34,.91);chair(846,34,.91);
   chair(494+11*(E(123.31,124.11)-E(128,129)),53,1.08);
   if(!returning)ranger(211,44,1.37,0,'mug',-.7*E(42.76,43.04)+.7*E(43.04,43.35));
   if(arrival){
     const m=E(24.75,26.47);
     opacity(E(24.73,24.9),()=>mouse(482-60*m,-61+111*m,.72+.69*m,true,1,(1-m)*1.7))
   }
   const slide=E(125.71,128.83),sit=E(128.59,129.62);
   if(returning){
     const stepIn=E(118.28,121.8),speed=sin(pi*stepIn)+sin(pi*slide);
     const x=469-161*stepIn+189*slide;
     const xdir=t<123.68?-1:1;
     const atTable=1.15+.21*sit;
     ranger(x,-34+63*stepIn+16*sit,atTable-.1*sin(pi*E(123.47,124.01)),speed,t>=128.99?'soup':'free',sin(t*3.4)*.23,xdir)
   }
   mouse(655,21,1.33);
   if(returning){
     fern(811,18,1.25,false,1,t>142?abs(sin((t-142)*5))*11:0);
     mouse(929,11,1.08,true)
   }else mouse(836,18,1.21,false,1,0,true)
   table(197,-4,302);candle(98,-18,.94);
   if(returning)tankard(261,-43,1.06);
   table(721,-6,526);
   candle(737,-21,.87);candle(896,-19,.82);
   if(returning){
     soupBowl(925,-36,.97);
     serveSupper()
   }else{
     tankard(689,-45,.81);tankard(820,-45,.87);
     if(!arrival){oval(523,-26,42,10,ink);oval(523,-31,37,15,'#e58b39');for(let m=-1;m<=1;m++)oval(523+m*18,-37,3,8,'#ffcf63',.72)}
   }
   airMotes();
   if(feast)rumble(383,-36,t-135.99,2.19,.81)
 }

 function thorn(x,y,s,d=1){
   group(x,y,()=>{
     bez('#10172d',-56,9,-21,-101,-62,-315,11,-555,-6,-337,11,-47,33,9);
     bez('#204056',-9,-420,-32,-295,-6,-197,8,-73,-19,-211,-44,-323,-9,-420);
     line([-10,-286,40,-309,57,-344,127,-364,147,-390],'#12172d',13);
     line([38,-308,94,-312,109,-338],'#12172d',5);
     for(let i=0;i<9;i++){
       const u=13*i,v=-306-i*8;
       oval(u,v,18,6,i%2?'#244559':'#162b42',.3+sin(i))
     }
     for(let j=0;j<4;j++){
       let p=[];
       for(let k=0;k<12;k++){
         const u=k*8-20+j*6,v=-k*7+sin(k*.7+j)*13-j*4;
         p.push(u,v);oval(u,v,13,4,j%2?'#15273e':'#111629',k*.27+j);
         if(k%4===0)polyV([u,v,u+3,v-24,u+7,v],'#11172a')
       }
       line(p,'#111629',4)
     }
   },s,0,d)
 }
 function mist(v,offset=0){
   for(let i=0;i<13;i++){
     const x=((i*137+t*14+offset)%1700)-180;
     oval(x,v-39*hash(i)+sin(i*9+t*.33)*8,127+hash(i+4)*130,8+hash(i)*15,'#b4e3fa0a')
   }
 }
 function breeze(x,v,age){
   for(let j=0;j<18;j++){
     const q=age/(.6+hash(j)*1.31);
     if(q<0||q>1)continue;
     opacity(sin(q*pi)**.45,()=>{
       const u=x+q*(hash(j+3)-.34)*410;
       const y=v+q*(.5-hash(j+6))*248+q*q*130;
       oval(u,y,11,3.9,['#b07437','#368974','#7aa597','#dfb451'][j%4],6*q+j*.49)
     })
   }
 }
 // The same curl of lettering follows a sound through three scenes.
 function rumble(x,y,age,span,s,dir=1){
   const u=age/span;
   if(u<=0||u>=1)return;
   const env=easeSky(u*5)*easeSky((1-u)*4);
   opacity(env,()=>group(x,y,()=>{
     const word='Grrrrr…';
     g.shadowColor='#231528';g.shadowBlur=5*sc;g.shadowOffsetY=2*sc;
     for(let j=0;j<word.length;j++){
       const q=easeSky(8*u-.28*j);
       if(q>0)letter(word[j],-61+22*j,-6*cos(j*.9)+3*sin(40*t+1.6*j),q*(50-j*4),'#ffdb91',true)
     }
     for(let j=0;j<3;j++){
       let x=dir*(88+11*j+4*cos(37*t));
       curve(x,-16-j*3,x+dir*11,0,x,14+j*3,'#ffd580',3.6)
     }
   },s*(.91+.05*sin(t*26)),-.086))
 }
 function trail(){
   const walk=E(44,50.7),peek=E(49.3,51.14);
   background(1,(walk-.5)*357);
   mist(-24,t*42);
   if(t<51.55){
     const x=126+308*walk;
     for(let j=0;j<10;j++){
        let u=800+j*51-290*walk;
        oval(u,-10+sin(j*3)*5,21,7,'#0b1931');
        oval(u,5+sin(j*3)*5,22,6,'#0c1428')
     }
     carrot(926-307*walk,-7,.82,1.32);
     ranger(x,9,1.17,1-peek,'free',-.8*peek);
     thorn(-21-748*walk,89,1.28);thorn(867-942*walk,75,1.25,-1);
     thorn(1660-850*walk,126,1.3,-1);mist(83,t*35);rumble(712,-159,t-49.4,2.15,1.32)
   }else if(t<54.22){
     // A top-down insert. Twin lines of mud with a distinctive tread.
     const u=E(51.55,54.22);
     rect(0,-383,960,540,grad(-383,157,'#1e3c50','#345865','#183749'));
     beam(495,-196,382,'#a4c9bf79');
     group(513-u*135,-147+u*22,()=>{
       const r=rng(1731);
       for(let j=0;j<120;j++)oval(r()*1421-703,r()*850-423,r()*26,r()*3,'#a2b48618',r());
       for(let y of [-118,99]){
         line([-860,y,860,y],'#40273263',63);line([-860,y+3,860,y+3],'#151d34a1',49);
         for(let j=-6;j<=6;j++){
           const x=j*128+24;
           oval(x,y,49,29,'#506269');oval(x,y-2,48,27,'#0e1c34');oval(x,y+4,42,18,'#293142');
           for(let k of [-1,0,1])oval(x+45,y+k*19,13,8,'#131c2d');
           for(let i=0;i<6;i++)oval(x+r()*88-44,y+r()*45-22,3,3,'#69808035')
         }
       }
       line([-231,16,-163,66,-139,69,-96,127],ink,13);
       line([-84,140,-15,171,91,160],ink,13);line([-81,138,-17,170],'#ac6948',3);
       line([-143,65,-156,4],ink,8);oval(-172,8,26,9,'#477e50',.42);
       carrot(142,-7,1.98,.87);
       // A paw stops alongside one of the seemingly enormous prints.
       group(-240,403-E(51.77,52.74)*309+E(53.6,54.22)*311,()=>{
         oval(0,76,45,131,'#8e4834');oval(0,2,45,41,'#dd8846');
         for(let i=-2;i<=2;i++)oval(i*15,-18+abs(i)*6,11,19,'#ffc776')
       },1,.3)
     },1,-.38)
   }else{
     lens(391,-75,1.58);
     background(1,102);mist(-34);
     const react=E(56.82,57.35);
     ranger(272,50,1.16,0,'look',-1.4+react*2.7);
     carrot(521,2,1.07,1.17);
     for(let j=0;j<5;j++)oval(427+j*61,19,18,6,'#101126');
     if(react>0)for(let i=0;i<5;i++){
       const q=E(56.94+i*.05,57.85+i*.05);
       polyV([544+135*q+56*i,-130-168*q+12*i,531+135*q+56*i,-144-168*q+12*i-11*sin(28*t),544+135*q+56*i,-140-168*q+12*i,557+135*q+56*i,-144-168*q+12*i-11*sin(t*28)],'#161229')
     }
   }
 }

 function wheel(x,y,r,a){
   group(x,y,()=>{
     for(let k=0;k<12;k++){
       const u=TAU*k/12;
       line([0,0,cos(u)*45,sin(u)*45],'#3f2330',9);
       line([0,0,cos(u)*44,sin(u)*44],k===0?'#ffe792':k===5?'#91401e':'#cc773d',k===0?7:4)
     }
     ring(0,0,42,'#1a1727',16);ring(0,0,42,'#945033',10);ring(0,0,40,'#dda04f',2.7);
     for(let k=0;k<12;k++)group(0,0,()=>{
       oval(0,44,2.6,2.6,honey);rect(-6,47,12,3,'#251d2b')
     },1,k*TAU/12);
     // A painted repair breaks the twelve-fold symmetry at small sizes.
     line([39,-15,43,-3,42,10],'#103b44',12);line([39,-15,43,-3,42,10],'#53d4c5',7);
     oval(42,-3,2.6,2.6,'#fff8c5');
     oval(0,0,14,14,ink);oval(0,0,11,11,'#e58941');oval(0,0,6,6,'#6c373b');
     line([-2,-1,2,-1],honey,2)
   },r/50,a)
 }
 function cauldron(x,y,s){
   group(x,y,()=>{
     for(let d of [-1,1])ring(d*69,-63,14,ink,8);
     bez(grad(-78,0,'#673c44','#332336','#181527'),-69,-68,-82,23,82,23,69,-68);
     curve(-59,-48,-56,-25,-32,-17,'#bb6553',6);
     oval(0,-69,73,21,ink);oval(0,-69,69,17,'#de954b');oval(0,-69,65,14,'#df5e26');
     for(let i=0;i<12;i++){
       oval(54*sin(i*6.73+.54*t),-69+7*cos(i*2.59+t*.5),7,2.7,i%3?'#ffcb56':'#90aa4b')
     }
     for(let j=0;j<6;j++){
       const v=(j/6+t*.51)%1;
       opacity(.28*(1-v),()=>oval(-20+50*hash(j)+11*sin(t*3+v*5),-82-v*76,11+v*10,16+5*v,'#fff5d8'))
     }
     line([33,-64,62,-133],'#723938',8);oval(62,-133,11,20,'#d58043',.42);
     line([-54,-55,54,-55],'#b2733c',3)
   },s)
 }
 function wagon(x,y,roll,heave=0){
   const tilt=heave*.045;
   oval(x,y+3,159,14,'#080a1e89');
   group(x,y,()=>{
     line([-171,-66,-112,-77,129,-77],ink,24);
     line([-171,-66,-111,-77,120,-77],'#ab5732',15);
     line([-158,-70,-111,-81,120,-81],'#e3a15b',3);
     ring(-170,-65,11,ink,7);ring(-170,-65,10,'#e3a55a',3);
     cauldron(2,-105,1.16);
     for(let j=0;j<4;j++)carrot(-112+j*16,-139+sin(j)*12,.96,j*.45-.65);
     for(let j=0;j<4;j++){
       rect(-135,-121+j*18,270,19,'#412031');
       rect(-131,-119+j*18,262,14,j%2?'#a94f32':'#bd6235');
       line([-131,-119+j*18,126,-119+j*18],'#f2a64f',2.3)
     }
     for(let u of [-124,-49,49,124]){
       rect(u-10,-129,19,81,'#502333');rect(u-6,-126,11,74,'#70423b');
       for(let v of [-118,-60])oval(u,v,3,3,'#fdb24e')
     }
     oval(0,-86,35,34,ink);oval(0,-86,32,31,'#ffeeaf');carrot(0,-84,.68,.6);
   },1,tilt);
   // The suspension rocks the box. The axles stay level.
   for(let u of [-93,93])wheel(x+u,y-48,48,roll)
 }
 function mud(x,y,s,pop=0){
   group(x,y,()=>{
     for(let i=0;i<11;i++){
       let u=26*i-130,v=sin(i*3)*5;
       oval(u,v,40,12+9*hash(i),'#291b29');
       oval(u,v-6,33,9+9*hash(i),'#734335');
       oval(u-8,v-12,13,3,'#ae7455')
     }
     for(let j=0;j<11;j++)oval(221*hash(j)-100,22+hash(3+j)*12,4,2,'#492335');
     if(pop>0&&pop<1){
       for(let j=0;j<21;j++)oval((hash(j*4)-.42)*pop*348,11-4*pop*(1-pop)*(38+173*hash(j+32)),6,9,j%2?'#995331':'#512c2d',j)
     }
   },s)
 }
 function rope(x,y,x2,y2,sag=0,d=7){
   const u=(x+x2)/2,v=(y+y2)/2+sag*2;
   curve(x,y,u,v,x2,y2,'#3d1c23',d+3.5);
   curve(x,y,u,v,x2,y2,'#bb6a39',d+1);
   curve(x,y-d*.25,u,v-d*.25,x2,y2-d*.25,'#ffdc7c',d*.5);
   g.setLineDash([2,d]);curve(x,y,u,v,x2,y2,'#a2422b9c',d-.7);g.setLineDash([])
 }
 function fray(x,y,d,s=1){
   group(x,y,()=>{
     for(let j=-2;j<=2;j++)curve(-4,0,3+abs(j)*2,-j*6,12+4*sin(j*13),j*4+6*sin(j*8),'#ffc276',2.85)
   },s,0,d)
 }
 function snapLine(){
   const cut=E(69.4,70.35),jump=sin(cut*pi);
   // One long tow line, then two falling ends.
   const splitX=558,leftX=splitX-54*cut,rightX=splitX+66*cut;
   const a=-47+cut*69-jump*35,b=-47+cut*70-jump*22;
   line([407,-80,411,21],ink,19);line([405,-78,409,19],'#703730',13);
   oval(405,-79,7,4,'#d99457');
   for(let k of [-1,0,1])line([398,-50+k*6,414,-48+k*6],'#edab58',4.5);
   rope(407,-49,leftX,a,1+15*cut);
   rope(rightX,b,1028,-46,7+4*cut);
   if(cut>0){
     fray(leftX,a,1);fray(rightX,b,-1);
     if(cut<1){
       lightDot(splitX,-47,22*(1-cut),'#ffeb9b');
       for(let j=0;j<18;j++){
         const x=splitX+cut*(hash(j)-.5)*205,y=-47-cut*(92*hash(j)+50)+162*cut*cut;
         line([x,y,x+6*sin(j),y-6*cos(j)],'#ffdd7b',2)
       }
     }
   }
 }

 function stone(){
   // A pale, high rock face framed by ivy. The visible shaft of
   // lamplight falls across it, always pointing back at the wagon.
   polyV([329,10,373,-156,380,-265,465,-357,692,-394,805,-311,843,-7],grad(-372,14,'#15223e','#52536a','#67908a','#343059'));
   polyV([371,-158,385,-260,462,-345,481,-308,433,-229,430,-117,340,-5],'#96919656');
   polyV([732,-354,797,-304,829,-33,791,-6,738,-142,779,-240],'#211e3e6e');
   for(let i=0;i<50;i++){
     const v=-299+281*hash(i*6+3),u=441+322*hash(i+11);
     line([u,v,u-10,v+17,u+3,v+13],'#26223910',8)
   }
   for(let k of [-1,1])group(585,-4,()=>{
     const stem=[279,-6,210,-119,227,-214,169,-302,58,-357];
     line(stem,'#10182c',20);line(stem,'#393143',9);
     for(let j=0;j<12;j++){
       const x=220-j-13*max(0,j-7),y=-69-23*j;
       line([x,y,x-25,y-12,x-51,y-8],'#1c1d33',5);
       oval(x-26,y-18,18,7,j%2?'#42757b':'#1d404d',j%2?.5:2.4);
       polyV([x-17,y-11,x-11,y+10,x-22,y-11],'#20192d')
     }
     for(let j=0;j<12;j++){
       const x=74+j*17,y=-7+sin(j*1.42)*8;
       oval(x,y,28,17,'#22233b');oval(x,y-7,24,9,'#335457')
     }
   },1,0,k)
 }
 function theBeast(){
   const wide=E(71.42,77.81),near=E(80.16,83.87);
   const lift=E(58.38,59.86),surge=E(62.1,64.91)-E(66.75,68.36);
   const lurch=E(68.55,69.4),recoil=E(69.42,71.9);
   const cameraX=mix(459-22*surge+23*lurch,734,wide)+near*191;
   const zoom=mix(1.23+.09*E(60,70),.722,wide)+near*1.02;
   const sh=4.2*sin((t-69.42)*71)*(1-E(69.4,70.16))*E(69.39,69.48);
   lens(cameraX+sh,mix(-120,-103,wide)+near*49,zoom);
   group(0,-115,()=>{g.translate(0,115);background(2,-133)},1.49);
   stone();
   const x=1196+sin(t*5)*2.4,y=18;
   const swing=sin(t*2.89)*8+22*sin(t*5)*(E(70,71)-E(76.5,78.47));
   const lx=x-172+swing,ly=26-abs(swing)*.11;
   const hop=17*sin(pi*E(76.58,77.16)),u=874+sin(t*5)*2,v=16;
   // The lantern, both paws and the base of the shadow are collinear.
   const factor=(lx-586)/(lx-u);
   // The face recedes from the camera. Foreshorten the projection.
   const h=clamp(.67*factor,1.82,2.04);
   const z=ly+(v-ly)*factor;
   // The wick sputters once. The cone, the silhouette and the highlights
   // on the lenses fall and rise with the same flame.
   const light=1-.94*(E(77.28,77.67)-E(77.93,78.33));
   opacity(light*.85*lift,()=>{
     const wash=g.createLinearGradient(399,-96,lx,-96);
     wash.addColorStop(0,'#fff9c400');wash.addColorStop(.35,'#ffdf8d4b');wash.addColorStop(.78,'#fff9908a');wash.addColorStop(.99,'#ffda62c8');
     polyV([lx,ly,549,-470,362,-103,363,18,lx,ly],wash);
     beam(584,-151,241,'#ffd690b0');
     beam(lx,ly,122,'#ffda75ab')
   });
   mist(-55);
   opacity(light*lift,()=>fern(586,z,h,true,1,hop*h));
   const creep=E(58,59.68);
   ranger(199+66*creep+14*surge+17*lurch-29*recoil,17,1.13,(1-creep)*.72,'free',.2+lift*.47-.72*wide);
   snapLine();
   breeze(488,-122,t-65.11);breeze(540,-62,t-69.4);
   // A foreground shadow masks the lamp until the camera travels.
   wagon(x,18,0,.65*sin(5*t));
   line([x-145,-86,x-168,-84,lx,ly-37],ink,7);
   lamp(lx,ly,1.31,true);
   opacity(1-light,()=>{oval(lx,ly,28,31,'#372536ee')});
   mud(x+4,12,.94);
   shadowMotes(lx,ly);
   fern(u,v,1.03,false,1,hop);
   if(wide<1){
     const q=E(71.5,76.92);
     opacity(1-q,()=>{
       thorn(869+q*127,146,1.63,-1);
       rect(870,-450,601,695,'#0e172b');
       const fade=g.createLinearGradient(762,0,905,0);
       fade.addColorStop(0,'#12122500');fade.addColorStop(1,'#101226');
       rect(762,-445,148,760,fade)
     })
   }
   thorn(54,108,1.29);mist(133,7)
 }
 function shadowMotes(x,y){
   for(let j=0;j<42;j++){
     const u=hash(j+28),a=(u*57+t)*.67;
     oval(x-u*562+sin(a)*23,y-u*365*hash(j)+12*sin(3*a),1.5,1.5,'#fff19b95')
   }
 }

 function cloth(x,y,x2,y2,slack,flare=0){
   const dx=x2-x,dy=y2-y,span=Math.hypot(dx,dy);
   group(x,y,()=>{
     // The same turquoise wool, yellow edging and clover as the cloak.
     const points=[],edge=[],fold=[];
     for(let i=0;i<=34;i++){
       const u=i/34,v=Math.sin(u*pi),swag=slack*v;
       const a=span*u,b=swag+v*flare*sin(t*4+u*8);
       points.push(a,b);edge.push(a,b+v*11+5);fold.push(a,b-v*5)
     }
     line(points,'#18283a',30+flare);line(points,'#12616e',25+flare);
     line(fold,'#36a998',12);line(edge,'#ffdb77',3);
     for(let u of [5,span-5]){
       oval(u,0,12,19,ink,-.37);oval(u,0,10,17,'#28938d',-.37);
       line([u-7,-11,u+6,11],honey,3)
     }
     clasp(span*.5,slack+flare*sin(t*4+4),1.35);
     if(t<103.8)lightDot(span*.5-13,slack-11,10+sin(t*6)*7,'#fff3ad')
   },1,Math.atan2(dy,dx))
 }
 function thePrice(){
   if(t<99){
     const tilt=E(92.32,93.04)-E(94.14,95.6);
     const q=E(92.11,95.1);
     const down=E(93.2,94.31);
     lens(458-q*128,-59-q*50,1.28+.27*q+.37*E(95,98.9));
     background(2,67);thorn(71,84,1.42);mist(-38);
     const lift=E(87.4,88.7);
     const a=301,b=-43-lift*36+down*63;
     rope(79,11,401,b,38);
     rope(401,b,480-28*down,b+16+down*42,6,9);
     fray(480-28*down,b+16+down*42,1,1.5);
     rope(557,8,1021,-41,23);fray(557,8,-1,1.58);
     ranger(a,22,1.37,0,t<94.4?'line':'cloak',-.65*tilt-.5*E(95,95.84));
     fern(674,13,1.53);
     for(let i=0;i<6;i++)oval(384+i*37,41+sin(i*22)*3,14,4,'#0f19287c');
   }else{
     // Match the clasp to a close view of the mend, then draw back.
     const q=E(99,101.9),tension=E(99.68,101.44);
     lens(474,-48,2.91-q*.68);
     background(2,103);mist(-56);
     const u=368-24*tension,v=579+21*tension,z=44-21*tension;
     rope(10,-36,u,-63,29-31*tension,11);rope(v,-63,922,-52,36-40*tension,11);
     fray(u,-58,1,1.3);fray(v,-59,-1,1.3);
     cloth(u,-63,v,-63,z,4);
     for(let d of [-1,1]){
       let x=(d===-1?u:v)+d*(11+90*E(100.69,101.82)),y=-68+131*E(100.7,101.9);
       group(x,y,()=>{
         line([d*64,113,d*27,66,0,12],ink,54);line([d*64,113,d*27,66,0,12],'#854736',43);
         oval(0,7,34,29,ink);oval(0,7,30,26,'#ce703f');
         for(let j=-1;j<=1;j++)oval(17*j,-2+abs(j)*2,10,15,'#ffcf87',.3*d);
         oval(-23*d,12,11,16,'#f8954b',.3*d)
       },1,-d*.31)
     }
   }
 }

 function convoy(x,y,s,steps,tug,jolt){
   group(x,y,()=>{
     const roll=-steps*45/48,go=clamp(steps,0,1);
     const heave=.15*sin(roll*3)*go-.42*tug,rock=heave*.045;
     const tow={steps,tug,lean:.07+.19*tug+.128*go};
     // The silt kicks up only at contact and stays behind on the path.
     const lift=steps-fl(steps);
     if(steps>=1&&lift<.44)opacity(.64*(1-lift/.44),()=>{
       for(let i=0;i<3;i++)oval(-489+lift*45+11*i,-2-lift*(23-i*7),3.4,1.9,t<112?'#dda350':'#ffe2a8')
     });
     ranger(-473,0,1.17,go,'tow',-.8*tug,-1,tow);
     // The patched line runs from the moving paw to the brass eye on
     // the rocking shaft. Take up the slack once, then hold tension.
     const {x:gx,y:gy}=tow;
     const ex=-170*cos(rock)+65*sin(rock),ey=-170*sin(rock)-65*cos(rock);
     const loose=1-clamp(tug+go,0,1),sag=1.6+loose*29;
     const along=u=>[mix(gx,ex,u),mix(gy,ey,u)+4*sag*u*(1-u)];
     const left=along(.23),right=along(.75);
     rope(gx,gy,...left,sag*.23**2);
     cloth(...left,...right,sag*.52**2,.45+loose*2);
     rope(...right,ex,ey,sag*.25**2);
     oval(gx,gy,15,13,ink);oval(gx,gy,13,10,'#e79b53');
     for(let j=-1;j<=1;j++)oval(gx+6*j,gy-4+abs(j),3.7,5,'#ffda90',-.23);
     wagon(0,0,roll,heave);
     const press={x:132*cos(rock)+66*sin(rock),y:132*sin(rock)-66*cos(rock)};
     fern(185,0,1.1,false,1,jolt*22+9*sin(steps*pi)**2*go,press)
   },s)
 }
 function rescue(){
   if(t<112){
     const wide=E(102.08,104.55),pull=E(104.71,105.53)-E(105.5,105.97)+E(106,106.98);
     const steps=cartSteps(t),free=clamp(steps,0,1),fly=steps/7;
     const jump=sin(pi*free),offset=1.93-1.07*wide;
     lens(430+118*wide-278*fly,-41-57*wide,offset);
     group(0,-113,()=>{g.translate(0,113);background(2,-33-100*fly)},1.23);
     thorn(102,42,1.19);thorn(1059,32,1.44,-1);mist(-32);
     convoy(738-steps*45*1.06,22-10*free,1.06,steps,pull*(1-free),jump);
     mud(688,22,1.04*(1-.22*free),E(107.37,108.47));
     rumble(499,-103,t-104.67,1.84,.92,1);
     if(free>.4)mist(89,89)
   }else{
     const steps=cartSteps(t),travel=(steps-7)*45*.86;
     const q=travel/(15*45*.86),pan=travel*.57;
     background(3,116-126*q);
     for(let i=0;i<15;i++){
       const x=i*87-350+pan;
       rect(x,-61,9,111,'#3c2432');oval(x+4,-61,9,8,'#7f4533')
     }
     rect(0,-45,960,13,'#6b3130');
     for(let j=-8;j<25;j++)polyV([j*43-76+pan,-22,j*43-35+pan,-22,j*54-71+pan,81,j*54-118+pan,81],j%2?'#9c5134':'#7d4136');
     convoy(793-travel+pan,18,.86,steps,0,0);
     // Two villagers run out to meet the cook.
     mouse(58+58*E(112,114)-122*E(115,117.9),23,.96,true,-1,.4);
     mouse(-32+74*E(112.21,114.3)-110*E(114.8,117.64),24,.91,false,-1,.7);
     for(let i=0;i<4;i++){
       const x=i*389-689+q*408;rect(x-9,61,18,119,ink);oval(x,62,15,11,'#522833');
       if(i%2===0)lamp(x,29,1.17,true)
     }
     rect(0,97,960,37,'#321d2a');rect(0,96,960,7,'#914637')
   }
 }

 return (f,w,h)=>{
   g=f.reel.getContext('2d');t=f.elapsed;
   W=960;H=540;sc=w/W;ground=383;
   const mid=W/2,low=H-ground;
   g.save();g.setTransform(sc,0,0,h/H,0,0);g.translate(0,ground);
   rect(0,-ground,W,H,'#111127');g.save();
   if(t<12||t>=145){
     const end=t>=145;
     background(end?3:0,(t-(end?146:8))*6);
     g.save();g.globalAlpha=end?1:E(6.49,7.52);title(end);g.restore();
     if(end){
       carrot(473,-97,.92,-.56);carrot(500,-95,.78,.54)
     }
   }else if(t<44||t>=118)supperClub();
   else if(t<58)trail();
   else if(t<87.5)theBeast();
   else if(t<102)thePrice();
   else rescue();
   g.restore();
   const vignette=g.createRadialGradient(mid,-ground*.39,min(W,H)*.28,mid,-ground*.39,Math.hypot(W,H)*.59);
   vignette.addColorStop(0,'#07061700');vignette.addColorStop(1,'#06041599');
   rect(0,-ground,W,H,vignette);
   rect(0,low*.13,W,low*.87,grad(low*.13,low,'#05041800','#05041869','#050418c8'));
   for(const cut of [12,44,58,118,145]){
     const fade=1-easeSky(abs(t-cut)/.41);
     if(fade>0){g.globalAlpha=fade;rect(0,-ground,W,H,'#0d0c22');g.globalAlpha=1}
   }
   g.restore()
 }
})();
