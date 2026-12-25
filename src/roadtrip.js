// A Friday drive in the foothills. Everything before the blink is painted at
// the same pixel scale as the burrow, using its groundhog, scarf and sign art.
function paintDrive(){
 const W=400,H=240;
 const ease=q=>{q=clamp(q,0,1);return q*q*(3-2*q)};
 const range=(a,b,t)=>ease((t-a)/(b-a));
 const maple=[
  ['#722638','#a1332e','#d65025','#ff8327','#ffbd46'],
  ['#71312a','#ae471d','#df731b','#ffa325','#ffdc56'],
  ['#561f36','#98263e','#c33728','#f0572c','#ff9039'],
  ['#1d3442','#1d5146','#377152','#709040','#b1ad3c']
 ];
 const plate=(w,h,fn)=>{const img=canvas(w,h);img.getContext('2d',{willReadFrequently:true});return paint(img,fn)};
 function leafBall(x,y,d,pal,r){
   e(x+1,y+1,d,d*.86,pal[0]);
   e(x-1,y-1,d*.93,d*.74,pal[2]);e(x-d*.18,y-d*.32,d*.72,d*.52,pal[3]);
   for(let i=0;i<2*d;i++){
     let a=r()*TAU,u=r()**.5,f=cos(a)*u,g=sin(a)*u;
     let v=y+d*g*.78,w=x+d*f;
     const n=clamp(round(2.1-g*2.22-f*.81+1.5*(r()-.5)),0,4);
     e(w,v,max(1,d*.207*r()),d*.133,pal[n]);b(w-2,v-2,r.n(1,3),1,pal[min(4,n+1)])
   }
 }
 function fir(x,y,h,shade){
   b(x-1,y-h*.64,2,h*.64,shade);
   for(let j=0;j<5;j++){
     let t=y-h+j*.126*h,r=h*(.075+.027*j);
     poly([x,t,x-r,t+h*.31,x,t+h*.26,x+r,t+h*.31],shade)
   }
 }
 function treeSide(x,y,s,pal,r){
  at(x,y,()=>{
   c.scale(s,s);
   let trunk='#432436';
   for(let v of [-1,1]){
     path([0,0,0,-61,v*37,-78,v*49,-94],trunk,10);
     path([2,-62,17*v,-92,36*v,-112],trunk,6);
     l(0,-24,v*9,0,trunk,7)
   }
   l(-4,-63,-4,-4,'#804137',3);
   for(let i=0;i<14;i++)leafBall(r.n(-69,69),r.n(-130,-88),r.n(18,35),pal,r)
  })
 }
 function vista(noSign=false){
  return plate(W,H,()=>{
   const r=rng(94523),sunX=267,sy=57;
   b(0,0,W,H,grad(0,128,['#739ede','#ffd2a0','#ffcf82','#f59866']));
   glow(sunX,sy,117,'#fff7a5ef');
   for(let i=0;i<72;i++){
    let x=r.n(-23,425),y=r.n(0,64),w=r.n(7,68);
    if(abs(x-sunX)<43)continue;
    b(x,y,w,1,'#fff4a68e');b(x+6,y-1,w*.67,1,'#ffda968c');
    if(i%4===0)b(x-23,y-3,w,2,'#a8547652')
   }
   c.save();c.globalAlpha=.62;cloud(73,41,.67);cloud(354,31,.55);c.restore()
   e(sunX,sy,18,18,'#ffe381');e(sunX,sy,16,16,'#ffffd1');
   b(sunX-33,sy+9,75,1,'#fff8b9');b(sunX-57,sy+13,70,1,'#fff6b6');
   const ridges=['#e78173','#bb6571','#995875','#744e70','#514266','#35375a','#282a48'];
   for(let j=0;j<7;j++){
    let amp=10+j*1.9;
    for(let x=0;x<W;x++){
     let h=69+j*14+amp*(.64*sin(x*.043+j*2)+.22*cos(x*.12-j)+.32*sin(x*.021+j*.83))+.9*sin(x*.39)+r()*2;
     h+=18*Math.exp(-((x-sunX)**2)/925);
     const color=ridges[j];
     b(x,h,1,240-h,color);
     if(j>1&&x%3===0)fir(x,h+4,r.n(4,j*2.16+3),color)
    }
    if(j!==6)b(0,78+j*14,400,44,grad(78+j*14,44,['#ffb49600','#f7a1879b','#ffdf9e42']))
   }
   glow(sunX,sy+24,87,'#ffb76585');
   const y=172;
   for(let i=0;i<35;i++){let x=r.n(0,400);if(abs(x-206)>128)fir(x,y+9,r.n(27,101),'#23273e')}
   for(let x=0;x<400;x++){
    let v=y-8+sin(x*.047)*4+r.n(0,3);
    b(x,v,1,240-v,'#596439');b(x,v,1,r.n(2,7),'#bda137');b(x,y+16,1,90,'#362337')
   }
   for(let j=0;j<57;j++)if(j<17||j>43)leafBall(j*7,y-13+r.n(0,9),r.n(7,15),r.pick(maple),r);
   b(0,y-3,400,39,grad(y-3,38,['#a05b31','#e4994f','#ffd16c','#b37739']));
   for(let i=0;i<330;i++)b(r.n(0,399),r.n(169,205),r.n(1,8),r.n(1,3),r.pick(['#be7443','#f9bc65','#ffcd77']));
   treeSide(5,170,1.18,maple[1],r);treeSide(385,167,1.2,maple[2],r);
   if(!noSign)at(90,170,()=>{c.scale(1.44,1.44);shenandoah()})
   for(let i=0;i<132;i++){
     let x=r.n(0,399),y=r.n(201,246),h=r.n(5,19);
     l(x,y,x+r.n(-7,6),y-h,r.pick(['#45532c','#7d772a','#c2941f','#fdb832']),r.n(1,3));
     if(i%4===1){e(x,y-h,3,2,r.pick(['#ffce3d','#fff7cd','#f98883']));p(x,y-h,honey)}
   }
   for(let i=0;i<24;i++)leafBall(i*18,244+r.n(2,9),r.n(10,22),r.pick(maple),r)
   if(noSign){
    c.globalCompositeOperation='destination-in';
    b(0,0,W,H,grad(0,64,['#fff0','#ffffff54','#ffffffff']))
   }
  })
 }
 const meadow=vista();let clearing;
 function air(t){
  for(let i=0;i<23;i++){
   let x=(i*83+9*t+9*sin(i+t))%404,y=(i*109+17*t)%241;
   if(i%3)e(x,y,1.8*cos(i+t*5)+1,1,i%2?'#ffb62f':'#ee682b');
   else if(sin(i*82+t*3)>.4)star(x,y,'#fff997',1)
  }
 }
 function launch(t,portrait=false){
  if(!portrait)c.drawImage(meadow,0,0);
  else{
   c.drawImage(clearing||(clearing=vista(true)),0,0,400,208,0,0,400,208);
   // Raised on a post so the gullwing clears the arrow even on a narrow phone.
   at(211,113,()=>{c.scale(.95,.95);shenandoah(61)});
   b(0,202,400,7,grad(202,7,['#5c223100','#5b222c']))
  }
  let jump=clamp((t-.61)/.979,0,1),fly=clamp((t-2.12)/1.152,0,1);
  let x=226-367*(fly**2.1),y=181+sin(t*42)*range(1.57,1.96,t);
  let door=range(.04,.63,t)*range(2,1.51,t);
  if(fly>.01)for(let j=0;j<2;j++){
    let len=213-x;
    b(x,j*6+173,len,6,'#ee472a');
    b(x,j*6+173,len,4,'#ff9814');b(x,j*6+176,len,2,'#fffda2');
    for(let i=0;i<42;i++){
     let f=i/42,a=x+f*len;
     let h=abs(sin(i+t*15))*12*(1-f)+3;
     b(a,173-h+j*5,len/34+1,h,i%2?'#ffab13':'#ffdf42');
     if(i%6===1)star(a,165-h*1.5+j*5,'#ffeb8f',1)
    }
  }
  if(t>1.68)for(let i=0;i<26;i++){
   let u=(i*.183+t*1.08)%1;
   c.save();c.globalAlpha=(1-u)*.83*range(3.9,3.02,t);
   e(276+u*60,176-u*(22+i%8*3),3+u*9,3+u*9,'#ffe6c9');c.restore()
  }
  e(x,184,59,6,'#5121348c');
  at(x,y,()=>{c.scale(1.814,1.814);toyCoupe(t,door,jump>=.95,t>1.67||t<.36,fly*19)});
  if(jump<.95){
   let px=340-29*range(.07,.61,t)-85*jump,py=182-82*sin(3.14*jump)-14*jump+5*range(.32,.54,t)*(1-jump);
   e(px,185,21-9*sin(3.14*jump),3,'#60273083');
   at(px,py,()=>{c.scale(-1.29+range(.69,1,jump)*.48,1.29-range(.69,1,jump)*.48);hog(2,t<.56?'walk':'hover',t*2.4,false,false,{body:'scarf'})})
  }
  if(t>1.83&&t<2.41){
    let q=range(1.83,2.41,t);
    for(let i=0;i<15;i++){let a=i*2.399;star(x+cos(a)*(45+55*q),162+sin(a)*(12+45*q),i%2?'#abfaff':white,1+fl(3*(1-q)))}
    glow(x-48,165,68,'#dcffffbe')
  }
  air(t)
 }
 function curve(y){return 200+74*sin(y*.0164+.47)+25*cos(y*.0258+1.74)}
 const bridgeY=564;
 function riverY(x){return bridgeY+10*sin((x-curve(bridgeY))*.031)}
 const overhead=plate(400,1130,()=>{
   const r=rng(98746);
   b(0,0,400,1130,'#878031');
   for(let j=0;j<6100;j++)b(r.n(0,400),r.n(0,1130),r.n(1,9),r.n(1,4),r.pick(['#967029','#b6902b','#715827','#506133']));
   for(let x=0;x<400;x++){
    let y=riverY(x),w=r.n(21,26);
    b(x,y-w-8,1,2*w+16,'#554743');b(x,y-w,1,w*2,'#5ba49b');b(x,y-w+4,1,2*w-10,'#367e87');
    if(r()<.4)b(x,y+r.n(-16,18),r.n(1,6),1,'#e5f6c3')
   }
   function row(y,w,col,offset=0){
    const x=curve(y),v=(curve(y+1)-curve(y-1))/2;
    let d=Math.sqrt(1+v*v);
    b(x+(offset-w)*d,y,2*w*d+1,1,col)
   }
   for(let y=0;y<1130;y++){
    const bridge=abs(y-bridgeY)<54;
    row(y,32,bridge?'#4a342d':'#b0743b');row(y,30,bridge?'#b37e54':'#e5aa5b');
    row(y,26,bridge?'#785146':'#5d4740');row(y,24,'#534955');
    row(y,18,'#60565a');
    for(let s of [-1,1]){
     row(y,.79,'#e1cdaa',s*21);row(y,.56,'#f0ba60',s*1.5);
     if(bridge&&y%7<3)row(y,2,'#ffdaa9',s*28)
    }
   }
   for(let i=0;i<2630;i++){
    let x=r.n(0,400),y=r.n(0,1130),d=r.n(2,17);
    if(abs(x-curve(y))<46+d||abs(y-riverY(x))<19)continue;
    e(x+5,y+7,d+4,d+5,'#4338338a')
   }
   for(let j=0;j<3;j++){
    for(let y=0;y<1148;y+=12){
     for(let x=-12;x<430;x+=r.n(13,29)){
      let u=x+r.n(-9,9),v=y+r.n(-5,7),d=r.n(6+j*3,15+j*4);
      if(abs(u-curve(v))<Math.sqrt(1+(curve(v+1)-curve(v))**2)*28+d*.71||abs(v-riverY(u))<21+d*.47)continue;
      e(u+4,v+6,d*1.12,d*1.03,'#43273470');
      leafBall(u,v,d,r.pick(maple),r)
     }
    }
   }
   for(let i=0;i<2250;i++){
    let y=r.n(0,1128),v=r.n(22,54)*(r()<.5?-1:1),x=curve(y)+v;
    if(abs(y-bridgeY)<50)continue;
    b(x,y,r.n(1,3),r.n(1,2),r.pick(['#ffbc47','#f58536','#98432e','#632935']))
   }
   for(let y=80;y<1114;y+=171){
    let x=curve(y)+(curve(y)>200?-1:1)*70;
    e(x,y+3,8,6,ink);e(x,y,6,5,'#ffe592');star(x,y,white,2)
   }
   b(0,0,W,1130,grad(0,1130,['#ffbf5847','#8940600d','#310e3341']))
 });
 function drive(t){
   const ratio=max(1,w/400,h/491),slice=w/ratio,fh=h/ratio;
   const yTop=fh*.567;
   const s=clamp(t/5.8,0,1),v=lerp(1123-fh+yTop,7+yTop,s),u=curve(v),d=(curve(v+1)-curve(v-1))/2;
   const left=clamp(lerp(200,u,.83)-slice*.5,0,400-slice);
   c.save();c.scale(ratio,ratio);c.translate(-round(left),round(yTop)-136);
   const a=-Math.atan(d),cx=u+8*cos(a),cy=v+8*sin(a);
   c.drawImage(overhead,0,round(136-v));
   at(cx,136+cy-v,()=>{
     c.rotate(a);
     for(let side of [-1,1])poly([6*side,-12,15*side,-61,-4*side,-61],'#ffffa646');
     box(-10,-17,22,39,'#2c1d2977',4);
     for(let s of [-1,1])for(let h of [-11,10])box(8*s-2,h-4,5,10,'#26182a',1);
     box(-9,-19,19,38,'#21192a',3);box(-8,-18,17,35,'#ced6d9',2);
     b(-8,-16,3,30,'#93a2b5');b(6,-16,2,30,'#f9e4b7');
     box(-7,-12,15,8,'#1c3552',1);b(-5,-11,2,5,'#76a6b7');l(0,-10,3,-7,'#fae4cc');
     b(-6,-4,13,9,'#f4e5d2');l(-6,1,6,1,'#7686a7');
     for(let i=0;i<4;i++)b(-6,6+i*2,13,1,'#24334d');
     b(-8,14,17,3,'#29243b');b(-2,15,5,2,light);
     for(let j of [-1,1]){b(6*j-2,14,5,2,'#ff4926');b(6*j-1,-18,3,2,white);glow(j*6,-19,9,'#ffefa87b')}
   });
   for(let i=0;i<3;i++){
     let x=(t*84+i*188)%576-114,y=210-t*40+38*i;
     path([x-9,y-2,x-5,y-3,x,y,x+4,y-4,x+8,y-5],'#31263a',1)
   }
   c.restore();
   c.save();c.translate(round(tall*(w/2-75)),round(38*tall));
   c.globalAlpha=range(.14,.61,t)*range(4.21,3.51,t);
   box(15,14,119,30,'#2e201e',3);box(16,15,117,28,'#fcd47e',3);box(18,17,113,24,'#215753',2);
   path([24,34,31,23,35,29,38,25,44,34],light,2);
   c.fillStyle=white;c.font='11px Clover,monospace';c.textBaseline='middle';c.textAlign='left';c.fillText('Skyline Drive',50,29,75);c.restore();
   glow(w-40,7,134,'#fff3794c')
 }
 // A different composition for each screen. The sun and Pip's eye line
 // are measured from the same frame as the opening camera in trek.js.
 let w=0,h=0,tall=0,lookout,orchard,fieldX=0,fieldY=0,fieldScale=1;
 const lerp=(a,d,m)=>a+(d-a)*m;
 function skyPlate(){
  return plate(w,h,()=>{
   const r=rng(1938),sx=w*.5+h*lerp(.153,.146,tall),sy=h*lerp(.264,.272,tall);
   const disk=h*lerp(.046,.032,tall);
   b(0,0,w,h,grad(0,h*.52,['#7c5487','#d06e88','#ff9a77','#ffcc78','#fda967','#e0776c']));
   glow(sx,sy,.57*h,'#ffcd77de');
   for(let i=0;i<w*.72;i++){
    let x=r.n(-42,w+7),y=r.n(0,h*.317),len=r.n(12,78);
    let color=r.pick(['#ffed9a7a','#ffb96e','#ac516457','#9c375831','#ffdf8b76']);
    b(x,y,len,1,color);b(x+len*.34,y-2,len*.55,1,color);
    if(r()<.33){b(x+4,y-1,len*.53,1,color);b(x-14,y+1,len*.48,2,color)}
   }
   glow(sx,sy,disk*5.5,'#ffff8ee3');glow(sx,sy,disk*2.2,'#fff993f9');
   e(sx,sy,disk+1,disk+1,'#fff5ac');e(sx,sy,disk,disk,'#ffffe3');
   b(sx-39,sy+disk*.72,71,1,'#fff3ab99');b(sx-19,sy+disk*.91,67,1,'#ffe8a2bb');
   const ridges=['#eb8c73','#d57474','#b45c76','#945673','#73466a','#554365','#383757','#222740'];
   const horizon=lerp(.362,.327,tall);
   for(let j=0;j<8;j++){
    let base=h*(horizon+j*lerp(.049,.033,tall));
    const amp=h*(.032+j*.003)*(1-.24*tall);
    for(let x=0;x<=w;x++){
     let z=x*240/h,alt=.62*sin(.056*z+3*j)+.26*sin(.114*z+j*1.31)+.16*sin(.193*z+j)+.20*cos(.037*z+j*1.49);
     let valley=Math.exp(-(((x-sx)/(.116*h))**2));
     let y=base+amp*(alt*(1-valley*.86)+valley*.28)+r()*1.8;
     b(x,y,1,h-y+2,ridges[j]);
     if(j>3&&x%3===0)fir(x,y+4,r.n(3,j*1.38),ridges[j])
    }
    if(j===5){
     for(let k=0;k<h*.1;k++){
      let x=w*.31-k*.76+sin(k*.244)*11;
      b(x,base+k,9+sin(k*.45)*3,1,r.pick(['#ffe39b','#ffad6c','#e49978']))
     }
    }
    if(j<7)b(0,base-amp,w,h*.108,grad(base-amp,h*.108,['#f3937600','#ffa27b70','#ffe29370']))
   }
   glow(sx,sy+24,h*.4,'#ffb05591');
   const ground=h*lerp(.675,.603,tall);
   for(let j=0;j<w/6;j++){
    const x=r.n(0,w);
    if(abs(x-w*.5)>w*.30)fir(x,ground+12,r.n(14,48),'#29243f')
   }
   b(0,ground,w,h-ground+2,grad(ground,h-ground,['#ffca72','#de8554','#a95d4c','#4c2944']));
   // Warm light on the rocks, a path and a ribbon of mountain laurel.
   for(let i=0;i<w*3;i++){
    let x=r.n(0,w),y=r.n(ground,h),length=r.n(1,6);
    b(x,y,length,1,r.pick(['#59293f8d','#ffb667b0','#ffdb858e','#c54d4854']));
    if(i%17===2)l(x,y,x+length*.6,y+4,'#54224361')
   }
   for(let j of [-1,1]){
    let a=j<0?0:w;
    if(!tall)treeSide(a+j*23,ground+11,.98,maple[j>0?2:1],r);
    else{
     for(let m=0;m<7;m++)leafBall(a-j*r.n(-14,17),r.n(-16,46),r.n(17,34),maple[j>0?2:1],r)
    }
    for(let i=0;i<w/9;i++){
     let x=a-j*r.n(0,w*.42);
     leafBall(x,ground+r.n(-4,6),r.n(7,16),r.pick([maple[0],maple[2],maple[3]]),r)
    }
    for(let i=0;i<260;i++){
     let y=r.n(ground-4,h+30),t=(y-ground)/(h-ground),x=a-j*r()*(.44-.30*t)*w;
     let d=r.n(3,22)*(1+.8*t);
     l(x,y,x+r.n(-5,7),y-d,r.pick(['#4e412e','#80712a','#b0a332','#f1d04c','#ff9641']),r.n(1,3));
     if(i%5===1){
      let size=t>.4?2:1;
      const petal=r.pick(['#fff2ab','#ff8470','#ffd456','#ffccde']);
      for(let k=0;k<5;k++)e(x+cos(k*1.257)*2.2*size,y-d+sin(k*1.257)*2.2*size,size,size,petal);
      e(x,y-d,size,size,'#ffd422')
     }
    }
   }
   b(0,h*.8,w,h*.2+2,grad(.8*h,.2*h,['#42112b00','#40223b72']))
  })
 }
 function portraitLaunch(){
  const r=rng(10892);
  return plate(w,h,()=>{
   const soil=fieldY+199*fieldScale;
   b(0,0,w,h,grad(min(fieldY*.35,0),max(65,fieldY+62*fieldScale),['#4c3a67','#a65078','#ed7c69','#ffce86']));
   for(let i=0;i<108;i++){
    let x=r.n(-15,w),y=r.n(0,fieldY+40);
    b(x,y,r.n(3,55),1,r.pick(['#ffcb935f','#fdefb476','#ffb18176']));b(x+13,y+2,r.n(6,25),1,'#ffc3734b')
   }
   b(0,soil,w,h-soil+2,grad(soil,h-soil,['#81472c','#432233','#26182b','#130f23']));
   for(let i=0;i<29;i++){
    let x=r.n(0,w),y=soil;
    for(let m=0;m<r.n(2,8);m++){
     let a=x+r.n(-10,9),v=y+r.n(5,20);
     l(x,y,a,v,'#371627',4);l(x,y,a,v,r.pick(['#72372d','#934031','#81422d']),1);
     x=a;y=v
    }
   }
   for(let i=0;i<530;i++)b(r.n(0,w),r.n(soil,h),r.n(2,7),r.n(1,4),r.pick(['#e48e3c27','#170e2226','#ffb75420']));
   for(let j of [-1,1]){
    const x=j===-1?0:w;
    for(let i=0;i<9;i++)leafBall(x-j*r.n(-5,19),fieldY+r.n(-45,58),r.n(16,27),maple[j<0?1:0],r);
    for(let i=0;i<6;i++)leafBall(x-j*r.n(-18,18),r.n(0,57),r.n(17,35),maple[1],r)
   }
   if(h-soil>63){
    at(.28*w,soil+47,()=>{glow(0,0,37,'#86d1fc3d');shard(0,3,1.19,-.19);shard(-10,4,.91,.21);shard(9,5,.75,-.1)});
    at(.73*w,soil+68,()=>{glow(0,0,40,'#fba73251');itemAcorn()})
   }
  })
 }
 function compose(el){
  w=el.width;h=el.height;
  tall=range(1.2,.46,w/h);
  fieldScale=max(min(.89,w/220),w/400);
  fieldX=clamp(w*.5-lerp(200,258,range(1.5,.56,w/h))*fieldScale,w-400*fieldScale,0);
  fieldY=(h*.58-134*fieldScale);
  fieldY=min(h-201*fieldScale,fieldY);
  lookout=skyPlate();
  if(w<355&&h>=240)orchard=portraitLaunch();else orchard=null
 }
 function takeoff(t){
  if(!orchard){
   let scale=max(w/400,h/240);
   c.save();c.translate(round(clamp(w/2-(200+43*range(1.67,1.04,w/h))*scale,w-400*scale,0)),round((h-240*scale)*.56));c.scale(scale,scale);
   launch(t);c.restore();return
  }
  c.drawImage(orchard,0,0);
  c.save();c.translate(round(fieldX),round(fieldY));c.scale(fieldScale,fieldScale);
  launch(t,true);c.restore()
 }
 function birds(t){
   for(let i=0;i<5;i++){
    let x=w*(.05+t*.054+i*.047),y=h*(.239+.035*sin(i*1.72+t*.7)),f=sin(t*3.5+i);
    path([x-5,y-2+f,x-3,y-2,x,y,x+2,y-2,x+5,y-2+f],'#59304c')
   }
 }
 // The same Pip.glb as the overlook, rendered as a small pixel sprite sheet.
 // Read it on confirmation only. Sampling by time keeps paw, bite and blink
 // together if a frame takes longer on a phone.
 const actor=new Image();
 actor.src=/*PIP_TURN*/null||'media/pip-turn.png';
 function overlook(t){
   c.drawImage(lookout,0,0);birds(t);
   const zoom=range(.29,6.86,t);
   const size=h*lerp(lerp(.396,.318,tall),lerp(.851,.597,tall),zoom);
   const px=w*.5-h*lerp(.044,.018,tall)+h*lerp(-.005,-.003,tall)*zoom;
   const py=h*lerp(lerp(.836,.718,tall),lerp(.953,.828,tall),zoom);
   const s=size/91;
   e(px-2*s,py-1,23*s,4*s,'#46202c52');e(px-3*s,py-1,17*s,3*s,'#3918336c');
   const k=clamp(round(t*30),0,287),d=round(112*s);
   const x0=round(px-d*.5),y0=round(py-d*102/112);
   c.drawImage(actor,k%18*112,fl(k/18)*112,112,112,x0,y0,d,d);
   // Crumbs start where the two paws meet, well before the first step.
   for(let j=0;j<5;j++){
     const f=(t-2.144-j*.041)/.53;
     if(f<=0||f>=1)continue;
     const x=x0+s*(85+(4+3*(j%3))*f),y=y0+s*(53-12*sin(f*2.54+j*.17)+26*f*f);
     b(x,y,2*s,2*s,'#a54b29');b(x,y,1.4*s,1.4*s,'#ffe083')
   }
   for(let j=0;j<19;j++){
    let x=(19*j*j+7*t+8*sin(j+t*.81))%w,y=(j*57+t*9+sin(j*8+t)*5)%h;
    if(y<h*.32||abs(x-px)<.24*size)continue;
    if(j%4===0)star(x,y,'#fff9a3',2);
    else e(x,y,1+sin(t*1.9+j),1,j%2?'#ffb457':'#ffe994')
   }
 }
 function renderCut(el,t){
   if(w!==el.width||h!==el.height)compose(el);
   paint(el,()=>{
    c.imageSmoothingEnabled=false;
    if(t<3.69)takeoff(t);
    else if(t<9.49)drive(t-3.69);
    else overlook(t-9.49);
    for(let cut of [3.69,9.49]){
     let fade=range(.385,0,abs(cut-t));
     if(fade>0){c.save();c.globalAlpha=fade;b(0,0,w,h,cut<5?'#ffeaab':'#ffdf89');c.restore()}
    }
    if(t>18.23){
     let z=range(18.23,18.80,t);
     for(let x=0;x<w;x++){
      let fall=round(h*(z*.51+.181*z*(1-z)*(x/w*2-1)**2));
      b(x,0,1,fall,'#190f21');b(x,h-fall,1,fall+1,'#190f21')
     }
    }
   })
 }
 renderCut.actor=actor;return renderCut
}
// The trail gets the same cast as movie night, plus Steve's wing color.
// No save, inventory, or active task is sent to the mountain frame.
function supperParty(){
 const guests=gathering(),steve=stevePet();
 if(steve){guests.push(10);return {guests,wing:steve.hue}}
 return {guests}
}
// Mount the destination only on confirmation. The normal landmark lock keeps
// the burrow paused for the entire drive.
function startDrive(){
 if(mountainRide||!lock||!G.carParked||(selectedHog()&&focusId!==2))return;
 const box=document.createElement('dialog'),frame=document.createElement('iframe');
 const road=canvas(400,240),scene=document.createElement('div'),skip=document.createElement('button');
 const back=document.createElement('button'),status=document.createElement('p'),speaker=document.createElement('button');
 // Local file URLs can serialize as file:// in the parent and null in srcdoc.
 const own=/^https?:$/.test(location.protocol)?location.origin:'*';
 const soundtrack=new Audio(mountainTrack);
 // Unlock playback on the ride tap, before the first cue. The music, bite and
 // breath remain separate so a quiet moment also works on phones with fixed volume.
 const sounds={motor:toyNoise,bite:/*PIP_BITE*/null||'media/pip-bite.mp3',sigh:/*PIP_SIGH*/null||'media/pip-sigh.mp3'};
 const samples={},playingCues=new Set();
 let musicGain=null,musicNode=null;
 function audioSetup(){
   try{
    if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();
    if(ac.state!=='running')ac.resume().catch(()=>{});
    if(location.protocol!=='file:'||mountainTrack.startsWith('data:')){
      musicGain=ac.createGain();musicGain.connect(ac.destination);
      musicNode=ac.createMediaElementSource(soundtrack);musicNode.connect(musicGain)
    }
    if(!skipped&&G.audio&&fx)for(const [name,url] of Object.entries(sounds)){
      fetch(url).then(r=>r.arrayBuffer()).then(bytes=>ac.decodeAudioData(bytes))
       .then(sample=>{if(!closed&&!skipped)samples[name]=sample}).catch(()=>{})
    }
   }catch{musicGain=null}
 }
 function cue(name,gain,offset=0){
   if(!G.audio||!fx||document.hidden)return;
   if(samples[name]&&ac.state==='running'){
     const source=ac.createBufferSource(),level=ac.createGain();
     source.buffer=samples[name];level.gain.value=gain;
     source.connect(level);level.connect(ac.destination);playingCues.add(source);
     source.onended=()=>{playingCues.delete(source);source.disconnect();level.disconnect()};
     source.start(0,offset)
   }else{
     const clip=new Audio(sounds[name]);clip.volume=gain;clip.currentTime=offset;
     playingCues.add(clip);clip.onended=()=>playingCues.delete(clip);
     clip.play().catch(()=>playingCues.delete(clip))
   }
 }
 function quiet(){
   for(const cue of playingCues){if(cue.pause)cue.pause();else cue.stop()}
   playingCues.clear()
 }
 let closed=false,ready=false,asked=false,inWorld=false,failed=false,skipped=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let elapsed=0,prev=0,raf=0,timeout,scoreActive=!!G.music&&G.volume>0,draw=null;
 let wanted=scoreActive,pausedByTab=false,atHearth=false,trailTime=0;
 mountainRide={exit};
 save();keys.clear();stopScore(.13);hushEffects();
 box.setAttribute('aria-label','Pip’s drive to Shenandoah');
 box.style.cssText='width:100%;height:100%;position:fixed;inset:0;max-width:none;max-height:none;border:0;padding:0;margin:0;overflow:hidden;color:#fff4d3;background:#1b1121';
 frame.title='Pip in Shenandoah';frame.name='clover-shenandoah';frame.allow='autoplay';
 frame.style.cssText='position:absolute;inset:0;border:0;height:100%;width:100%;display:block;background:#1b1121';
 scene.style.cssText='position:absolute;inset:0;display:grid;place-items:center;z-index:2;overflow:hidden;background:linear-gradient(#713a4f,#f7a766 36%,#49344c 62%,#241627);';
 road.setAttribute('aria-label','Pip jumps into the little silver car and follows Skyline Drive to a sunset overlook.');
 road.getContext('2d',{willReadFrequently:true});
 road.style.cssText='position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none';
 function fit(){
   const ratio=box.clientWidth/Math.max(1,box.clientHeight);
   if(!Number.isFinite(ratio)||ratio<.15||ratio>7)return;
   const h=max(240,round(192/ratio)),w=round(h*ratio);
   if(road.width!==w||road.height!==h){road.width=w;road.height=h}
 }
 let button='position:absolute;display:flex;align-items:center;justify-content:center;z-index:4;border-radius:25px;padding:10px 16px;background:#180e22a6;color:#fff4e5;border:1px solid #ffefc878;font:700 14px Rounded,system-ui;cursor:pointer;min-height:44px;transition:opacity .45s';
 skip.style.cssText=button+';right:max(14px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom))';
 back.style.cssText=button+';left:max(14px,env(safe-area-inset-left));bottom:max(16px,env(safe-area-inset-bottom))';
 speaker.style.cssText=button+';right:max(14px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top))';
 status.style.cssText='position:absolute;left:8%;right:8%;text-align:center;top:49%;font:700 18px Rounded,system-ui;color:#fff3cd;text-shadow:0 1px 4px #160c19;margin:0';
 status.setAttribute('role','status');status.hidden=true;
 skip.textContent='Skip drive  ›';back.textContent='Back';speaker.textContent=scoreActive?'Mute ♫':'Music off';
 box.append(frame,scene);scene.append(road,skip,back,status,speaker);
 document.body.appendChild(box);
 try{box.showModal()}catch{exit();toast('The mountain trail couldn’t open in this browser.');return}
 let quietView=false;
 function tripUI(dim){
   quietView=dim;
   for(const el of [back,skip,speaker]){
     el.style.opacity=dim?'0':'1';el.style.pointerEvents=dim?'none':'auto'
   }
 }
 scene.onpointerdown=e=>{if(e.target===scene&&quietView)tripUI(false)};
 scene.onfocusin=()=>tripUI(false);
 function post(action){
   if(!ready||closed)return;
   const packet={type:'clover-shenandoah',action,music:scoreActive,skip:skipped};
   if(action==='reveal')Object.assign(packet,supperParty());
   frame.contentWindow.postMessage(packet,own)
 }
 function refresh(){
   scoreActive=!soundtrack.paused&&!soundtrack.error&&!closed;
   speaker.textContent=scoreActive?'Mute ♫':'Play ♫';speaker.setAttribute('aria-pressed',String(scoreActive));post('sound')
 }
 function adjustMusic(){
   const p=clamp((elapsed-.15)/4.4,0,1);
   const swell=(a,b)=>clamp((elapsed-a)/(b-a),0,1);
   const duck=skipped||inWorld||!G.audio||!fx?1:
    1-.4*swell(11.09,11.51)*swell(12.6,11.94)-.16*swell(14.47,15.05)*swell(16.92,16.14);
   const level=clamp((G.volume||.46)*(.39+.67*(skipped||inWorld?1:p))*duck,.02,1);
   if(musicGain)musicGain.gain.setTargetAtTime(level,ac.currentTime,inWorld?.24:.025);
   else soundtrack.volume=level
 }
 function play(){
   if(ac&&ac.state!=='running')ac.resume().catch(()=>{});
   adjustMusic();
   soundtrack.play().then(()=>{if(closed)soundtrack.pause();else refresh()}).catch(refresh)
 }
 // Keep one gesture-authorized player for the whole trip, including iOS.
 // The preferred Burrow radio record is independent of these location cues.
 function changeScore(inside){
   if(!inWorld||inside===atHearth)return;
   atHearth=inside;
   if(inside){
     if(unlockHearth())post('earned');
     trailTime=soundtrack.currentTime||0
   }
   soundtrack.pause();
   soundtrack.src=inside?hearthTrack:mountainTrack;
   if(!inside&&trailTime>0)try{soundtrack.currentTime=trailTime}catch{}
   if(wanted&&!document.hidden)play();else refresh()
 }
 function toggleMusic(){
   if(closed)return;
   wanted=!scoreActive;
   if(wanted)play();else{soundtrack.pause();refresh()}
 }
 function tab(){
   prev=performance.now();
   if(document.hidden){
     clearTimeout(timeout);
     quiet();pausedByTab=wanted;if(!soundtrack.paused)soundtrack.pause();if(motorSound)motorSound.pause()
   }else{
     if(!ready||asked&&!inWorld){clearTimeout(timeout);timeout=setTimeout(fail,105000)}
     if(pausedByTab&&wanted){pausedByTab=false;play()}
   }
 }
 function exit(){
   if(closed)return;
   closed=true;cancelAnimationFrame(raf);clearTimeout(timeout);
   document.removeEventListener('visibilitychange',tab);
   window.removeEventListener('keydown',key,true);window.removeEventListener('message',receive);
   soundtrack.onpause=soundtrack.onplaying=soundtrack.onerror=null;
   quiet();musicNode?.disconnect();musicGain?.disconnect();
   soundtrack.pause();soundtrack.removeAttribute('src');soundtrack.load();
   if(motorSound)motorSound.pause();
   if(box.open)box.close();box.remove();mountainRide=null;keys.clear();
   closePanel();then=performance.now();wakeMusic()
 }
 function fail(){
   if(closed||failed)return;
   if(inWorld){exit();toast('The mountain view closed. Your burrow is safe.');return}
   clearTimeout(timeout);failed=true;cancelAnimationFrame(raf);
   quiet();tripUI(false);status.style.top='49%';status.hidden=false;skip.hidden=true;road.style.opacity='.31';
   status.textContent='The mountain view couldn’t load. Try again in a browser with WebGL 2.';
   back.textContent='Back to the sign';back.focus()
 }
 function reveal(){
   if(asked||closed||failed)return;
   if(!ready){status.hidden=false;status.textContent='Just over the ridge…';return}
   asked=true;status.hidden=true;skip.hidden=true;frame.focus();
   timeout=setTimeout(fail,45000);post('reveal')
 }
 // Re-open the same eyelids onto the first rendered frame, keeping the
 // mountain view and Pip's head fixed until the blink has finished.
 function openEyes(){
   frame.focus();scene.style.pointerEvents='none';scene.style.background='transparent';
   status.hidden=back.hidden=skip.hidden=speaker.hidden=true;
   const ctx=road.getContext('2d'),begin=performance.now();
   function lift(now){
     if(closed)return;
     let u=skipped?1:clamp((now-begin-105)/675,0,1);
     if(u===1){scene.remove();draw=null;frame.contentWindow.focus();return}
     const z=1-u*u*(3-2*u),w=road.width,h=road.height;
     ctx.clearRect(0,0,w,h);ctx.fillStyle='#190f21';
     for(let x=0;x<w;x++){
       const fall=round(h*(z*.51+.181*z*(1-z)*(x/w*2-1)**2));
       ctx.fillRect(x,0,1,fall);ctx.fillRect(x,h-fall,1,fall)
     }
     raf=requestAnimationFrame(lift)
   }
   lift(begin)
 }
 function receive(e){
   if(closed||failed||e.source!==frame.contentWindow||e.data?.type!=='clover-shenandoah')return;
   if(own!=='*'&&e.origin!==own)return;
   switch(e.data.action){
    case 'ready':clearTimeout(timeout);ready=true;if(skipped||elapsed>=18.95)reveal();break;
    case 'visible':
     if(!asked||inWorld)return;
     clearTimeout(timeout);inWorld=true;cancelAnimationFrame(raf);
     unlockSanctuary();openEyes();
     break;
    case 'opening':case 'leaving':
     if(inWorld&&musicGain)musicGain.gain.setTargetAtTime(0,ac.currentTime,atHearth?.075:.24);
     break;
    case 'hearth':changeScore(true);break;
    case 'trail':changeScore(false);break;
    case 'music':toggleMusic();break;
    case 'home':exit();break;
    case 'error':fail();break
   }
 }
 function quick(){
  if(failed||inWorld||skipped)return;
  skipped=true;cancelAnimationFrame(raf);road.style.opacity='.14';scene.style.background='#190f21';skip.hidden=true;
  quiet();adjustMusic();if(motorSound)motorSound.pause();reveal()
 }
 function key(e){
   if(closed)return;
   e.stopPropagation();
   if(e.key==='Escape'){e.preventDefault();exit()}
   if(!inWorld&&!failed&&e.key===' '&&e.target===box){e.preventDefault();quick()}
 }
 function animate(now){
   if(closed||failed||inWorld||skipped)return;
   let dt=prev?(now-prev)/1000:0;prev=now;
   if(!document.hidden){
    const last=elapsed;elapsed+=clamp(dt,0,.34);
    if(elapsed>=9.46&&!draw.actor.naturalWidth){
      // If the sprite file fails, the trip itself can still finish.
      if(draw.actor.complete){quick();return}
      elapsed=9.46
    }
    if(last<1.77&&elapsed>=1.77)cue('motor',.57,.27);
    if(last<11.52&&elapsed>=11.52)cue('bite',.54);
    if(last<15.04&&elapsed>=15.04)cue('sigh',.155);
    if(last<9.48&&elapsed>=9.48&&!quietView)tripUI(true);
    if(last<17.1)adjustMusic();fit();
    if(!ready&&elapsed>18.135){
      elapsed=18.135;
      if(status.hidden){
        tripUI(false);status.hidden=false;status.style.top='72%';
        status.textContent='Just over the ridge…'
      }
    }
    if(ready&&elapsed>=18.135)status.hidden=true;
    draw(road,elapsed);
    if(elapsed>=18.95){reveal();return}
   }
   raf=requestAnimationFrame(animate)
 }
 window.addEventListener('message',receive);window.addEventListener('keydown',key,true);
 document.addEventListener('visibilitychange',tab);
 back.onclick=exit;skip.onclick=quick;speaker.onclick=toggleMusic;
 box.oncancel=e=>{e.preventDefault();exit()};frame.onerror=fail;
 soundtrack.loop=true;soundtrack.onplaying=soundtrack.onpause=soundtrack.onerror=refresh;
 try{
   audioSetup();fit();if(motorSound)motorSound.pause();
   if(!skipped){draw=paintDrive();draw(road,0);raf=requestAnimationFrame(animate)}
   else{skip.hidden=true;road.style.opacity='0';reveal()}
   if(wanted)play();
   timeout=setTimeout(fail,105000);
   if(mountainDocument)frame.srcdoc=new TextDecoder().decode(Uint8Array.from(atob(mountainDocument),q=>q.charCodeAt(0)));
   else frame.src='./shenandoah.html'
 }catch(error){fail();console.warn(error)}
}
