// A second, device-resolution canvas sits behind the deliberately low-res game.
// It is visible only through the gaps left between the trees, hills and roofs.
let cosmos,skyFrame='',skyStars;
const skySeed=(()=>{
 const r=rng(413037);
 return Array.from({length:360},()=>[r(),r(),r()*TAU,r()**4,r.n(0,3)])
})();
function skyTextures(){
 if(cosmos)return cosmos;
 const load=src=>{const img=new Image();img.onload=()=>skyFrame='';img.src=src;return img};
 return cosmos={gas:load('IMAGE_dust'),ember:load('IMAGE_ember'),pearl:load('IMAGE_pearl')}
}
function skyBloom(g,x,y,r,core,outer){
 const f=g.createRadialGradient(x,y,0,x,y,r);
 f.addColorStop(0,core);f.addColorStop(1,outer);
 g.fillStyle=f;g.fillRect(x-r,y-r,r*2,r*2)
}
function skyStarArt(){
 return ['#fff9c9','#88edff','#ffd695','#dfb3ff'].map(col=>{
   const a=canvas(88,88),g=a.getContext('2d');
   skyBloom(g,44,44,44,col+'6c',col+'00');
   skyBloom(g,44,44,19,col+'88',col+'00');
   g.translate(44,44);
   for(let i=0;i<4;i++){
     g.rotate(Math.PI/2);g.beginPath();g.moveTo(-5,0);g.quadraticCurveTo(-1.6,-4,.1,i%2?-37:-25);g.quadraticCurveTo(2,-4,5,0);g.fillStyle=col+'c0';g.fill()
   }
   g.fillStyle='#fff';g.beginPath();g.arc(0,0,5,0,TAU);g.fill();return a
 })
}
function skyPoint(g,x,y,d,i=0){g.drawImage(skyStars[i],x-d,y-d,d*2,d*2)}
function drawConstellation(g,x,y,size,t){
 // The butterflies did come, after all.
 const k=g.globalAlpha*(easeSky((t-8)/5.3)*(1-easeSky((t-25)/4))+.75*easeSky((t-44)/5)*(1-easeSky((t-57)/4)));
 if(k<=0)return;
 const form=[[0,2],[11,-12],[28,-18],[26,-5],[17,4],[20,15],[12,21],[4,14],[0,2]];
 g.save();g.translate(x,y);g.rotate(-.22);g.scale(size,size);
 for(const s of [-1,1]){
   g.save();g.scale(s*(.9+.08*Math.cos(t*2)),1);g.lineWidth=.62;
   g.globalAlpha=.29*k;g.strokeStyle='#ffefa4';g.beginPath();g.moveTo(0,0);
   for(const [u,v] of form)g.lineTo(u,v);
   g.moveTo(0,2);g.lineTo(17,4);g.moveTo(0,0);g.lineTo(4,-9);g.lineTo(9,-15);g.stroke();
   for(let j=0;j<form.length;j++){
     const [u,v]=form[j];g.globalAlpha=k*(.66+.34*cos(3*t+j));skyPoint(g,u,v,j===2||j===6?9:5,s===1?0:2)
   }
   g.restore()
 }
 g.restore()
}
function meteors(g,w,t,drift){
 const streak=(a,x,y,length,hue,dir)=>{
   if(a<=0||a>=1)return;
   g.save();g.translate(x+length*dir*a,y+length*.48*a);g.scale(dir,1);g.rotate(.443);
   g.globalAlpha*=sin(a*Math.PI);
   const tail=g.createLinearGradient(-length*.68,0,0,0);
   tail.addColorStop(0,hue+'00');tail.addColorStop(.89,hue+'ac');tail.addColorStop(1,'#ffffed');
   g.fillStyle=tail;g.beginPath();g.moveTo(-length*.68,0);g.lineTo(0,-.86);g.lineTo(0,.86);g.fill();
   skyPoint(g,0,0,6,1);g.restore()
 };
 for(let j=0;j<4;j++){
   const period=8.3+j*3.2,lap=fl((t+j*6.9)/period),a=(t+j*6.9)%period;
   if(a>1.4)continue;
   const r=rng(seed(j,lap,660));const dir=r()>.78?1:-1;
   streak(a/(.8+r()*.6),w*(r()*.8+.1)-dir*40,37+r()*265+drift*.25,85+r()*128,j%2?'#9cfefa':'#ffbd60',dir)
 }
}
function ribbons(g,w,t,shift,alt,amount){
 // Fine, folded northern lights at the edge of the lower atmosphere.
 g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<2;i++){
   const f=g.createLinearGradient(0,0,0,-1);
   const color=i?'#74fce2':'#93b5ff';
   f.addColorStop(0,color+'00');f.addColorStop(.11,color+'4a');f.addColorStop(.32,color+'22');f.addColorStop(1,color+'00');
   const pitch=i?.018:.013;
   const step=max(1.5,w/365);
   for(let x=-4;x<w+5;x+=step){
     const phase=(x-shift)*pitch+t*.246+i;
     const z=405+alt*.37+44*sin(.6*phase)+11*sin(phase*1.94+t*.19)+8*sin(t*.5+phase*.23);
     const len=71+25*sin(phase*.7)+22*sin(phase*.37+t*.2)+5*cos(5*phase+sin(phase));
     g.globalAlpha=amount*(.25+.35*sin(phase*.8)**2+.26*sin(phase*13+.4*t)**2)*(.54+.46*cos(x/w*TAU));
     g.save();g.translate(x,z);g.transform(step+.2,0,19,len,0,0);
     g.fillStyle=f;g.fillRect(0,-1,1,1);g.restore()
   }
 }
 g.restore()
}
function skyPlanet(g,im,x,y,r,ice,t){
 if(!im.complete||!im.naturalWidth||x< -2.5*r||x>g.canvas.width+2.5*r||y< -r*1.6||y>500+r*1.6)return;
 g.save();g.translate(x,y);g.rotate(ice?.42:-.36);
 g.globalCompositeOperation='lighter';
 skyBloom(g,0,0,r*2.08,ice?'#55e7fe64':'#ff94614a',ice?'#55e7fe00':'#ff946100');
 g.globalCompositeOperation='source-over';g.drawImage(im,-2.4*r,-1.2*r,4.8*r,2.4*r);
 if(!ice){
   // A pinprick catches the rim and two tiny moons run their own slow orbits.
   g.globalCompositeOperation='lighter';skyPoint(g,-r*.74,-r*.656,r*(.27+.08*sin(t*1.44)),2);
   g.globalCompositeOperation='source-over';
   for(let i=0;i<2;i++){
     const a=t*(i?.042:.026)+i*3.4+.72,dx=(i?-1:1)*(1.17+.17*cos(a))*r,dy=r*(i?-.97:.76)+r*.38*sin(a),d=r*(i?.068:.102);
     const color=g.createRadialGradient(dx-d*.64,dy-d*.65,0,dx,dy,d*1.1);
     color.addColorStop(0,'#ffe3b5');color.addColorStop(.55,'#ed9d7b');color.addColorStop(.89,'#632e69');color.addColorStop(1,'#312059');
     g.fillStyle=color;g.beginPath();g.arc(dx,dy,d,0,TAU);g.fill()
   }
 }
 g.restore()
}
function cosmicView(g,w,t,f,high){
 const art=skyTextures();
 skyStars??=skyStarArt();
 const horizonOffset=-(cam.y+417),dx=f.start-cam.x;
 const sty=clamp(horizonOffset*.2,-102,102);
 // Mirror distant star clouds across the sky so even a long flight has no edge.
 const tileH=712,tileW=tileH*2,px=dx*.154,py=250+sty;
 const start=w*.5-tileW/2+px;
 g.globalAlpha=high;
 if(art.gas.complete&&art.gas.naturalWidth){
   for(let j=fl(-start/tileW);j<=(w-start)/tileW;j++){
     g.save();g.translate(start+j*tileW+(j%2?tileW:0),py);if(j%2)g.scale(-1,1);
     g.drawImage(art.gas,0,-tileH/2,tileW+.8,tileH);g.restore()
   }
 }
 g.save();g.globalCompositeOperation='lighter';
 const width=max(w,390),limit=round(min(skySeed.length,w*.4));
 for(let i=0;i<limit;i++){
   const [a,b,p,r,k]=skySeed[i],x=((a*width+dx*.23)%width+width)%width,y=((b*545+horizonOffset*.25)%545+545)%545;
   const z=.5+.5*sin(t*(.67+r*1.6)+p);
   g.globalAlpha=(.37+.62*z)*high;
   if(r>.47)skyPoint(g,x,y,2.15+(r-.43)*12*(.71+.51*z),k);
   else{g.fillStyle='#e6ecff';g.fillRect(x,y,.56+r,.65+r)}
 }
 g.restore();
 const track=max(w+265,620);
 for(let j=-2;j<=2;j++){
   const u=j*track;
   skyPlanet(g,art.ember,u+w*.778+dx*.34,132+horizonOffset*.41+4*sin(t*.17),min(62,w*.119),false,t);
   skyPlanet(g,art.pearl,u+w*.164+dx*.48,314+horizonOffset*.49+6*sin(t*.25),min(33,w*.066),true,t)
 }
 g.save();g.globalCompositeOperation='lighter';
 drawConstellation(g,w*.216+dx*.21,159+horizonOffset*.164,min(1.46,w/370+.17),t);
 meteors(g,w,t,horizonOffset);g.restore();
 const h=(-77-view.y)*500/view.h;
 if(h<870){
   const light=g.createLinearGradient(0,h-270,0,h);
   light.addColorStop(0,'#14195700');light.addColorStop(.63,'#5c428050');light.addColorStop(.91,'#9075b79a');light.addColorStop(1,'#81b4dcab');
   g.globalAlpha=high;g.fillStyle=light;g.fillRect(0,0,w,500)
 }
 if(high>.6&&-view.y>305)ribbons(g,w,t,dx*.47,horizonOffset,easeSky((high-.6)/.4))
}

// All the ordinary sky is in world coordinates. A late flight or a low glide
// can still see the same foothills and the same stars as someone on the trail.
let cloudBank;
function clouds(){
 if(!cloudBank)cloudBank=paint(canvas(R-L,82),()=>{
   c.translate(-L,125);
   // Frame the visible summits with three smaller clouds in the home clearing.
   cloud(-164,-80,.88);cloud(-16,-89,.7);cloud(116,-80,.65);
   for(let i=fl((L-100)/130);i<=(R+100)/130;i++){
     if(abs(i)<=1)continue;
     const t=rng(seed(i,2));cloud(i*130+t.n(-27,31),t.n(-89,-53),t.n(6,13)*.1)
   }
 });
 return cloudBank
}
const valleyStars=(()=>{
 const r=rng(8103);
 return Array.from({length:298},()=>[r()*608,-57-r()*255,r(),r()*TAU,r.pick(['#fff5d7','#d1eaff','#faf9ff','#c1cdff'])])
})();
function familiarSky(g,dusk,t,high){
 const {x,y,w,h}=view;
 const wash=(top,bot,cols,alpha)=>{
   const gradient=g.createLinearGradient(0,top,0,bot);
   cols.forEach((v,i)=>gradient.addColorStop(i/(cols.length-1),v));
   g.globalAlpha=alpha;g.fillStyle=gradient;g.fillRect(x,y,w,h)
 };
 wash(-282,-10,['#2577c7','#499fdb','#6ccbf1','#a8e4f4','#fff3c4'],1);
 if(dusk>0){
   const twilight=4*dusk*(1-dusk);
   if(twilight)wash(-218,-47,['#52619e','#9382c1','#ee9b98','#ffd68f'],twilight);
   wash(-256,-50,['#070f2d','#101d43','#1f3362','#405382','#89759c'],dusk);
   const left=cam.x*.23-w/2;
   for(let j=fl(left/608);j<=(left+w)/608;j++)for(const [sx,sy,r,a,color] of valleyStars){
     const xx=x+sx+608*j-left;
     if(sy<y-4||sy>y+h+4||xx<x-4||xx>x+w+4)continue;
     const pulse=.73+.27*cos(t*(.8+r*.95)+a),size=.42+r*r*.79;
     g.globalAlpha=dusk*(1-high)*pulse;g.fillStyle=color;
     g.fillRect(xx,sy,size,size);
     if(r>.948){g.globalAlpha*=.55;g.fillRect(xx-1.27,sy+.25,3.6,.53);g.fillRect(xx+.25,sy-1.27,.53,3.6)}
   }
   // In portrait, keep the crescent between the supplies and the clock.
   const mx=x+w*.5+(screenW<720&&screenH>screenW?3:64)-cam.x*.085,my=-102;
   g.save();g.globalAlpha=dusk*(1-high);
   skyBloom(g,mx,my,33,'#ffeaa848','#f7e6bb00');
   g.translate(mx,my);g.rotate(-.48);g.fillStyle='#fff4c9';
   g.beginPath();g.arc(0,0,8.5,.6,Math.PI*1.5);
   g.bezierCurveTo(-4,-3,-1,4,8.5*cos(.6),8.5*sin(.6));g.fill();g.restore()
 }
 if(y< -43&&y+h> -125){
   g.globalAlpha=1-.894*dusk;g.imageSmoothingEnabled=false;
   g.drawImage(clouds(),L,-125)
 }
 g.globalAlpha=1
}
function flightReveal(f){
 if(!f)return 0;
 // Both Kiki and the camera must be aloft. Looking down or returning to the
 // meadow gently brings the everyday sky back, even before the cue finishes.
 const climb=easeSky((-f.y-32)/235);
 const look=easeSky((-cam.y-12)/228);
 return climb*look*fullSky(f)
}
function skyWindow(dusk){
 const layer=$('heavens');if(!layer?.getContext)return;
 layer.hidden=false;
 const ratio=min(1.75,window.devicePixelRatio||1,Math.sqrt(2050000/(screenW*screenH)));
 const W=round(screenW*ratio),H=round(screenH*ratio);
 if(layer.width!==W||layer.height!==H){layer.width=W;layer.height=H;skyFrame=''}
 const f=kikiFlight(),t=f?.t??time,high=flightReveal(f);
 // Start loading while the fireflies gather, not when the planets appear.
 if(f&&typeof Image!=='undefined')skyTextures();
 const key=[view.x,view.y,view.w,view.h,fl(t*(f?30:dusk?13:0)),fl(dusk*100),fl(high*100),!!f].join(':');
 if(skyFrame===key)return;
 const g=layer.getContext('2d',{alpha:false});
 g.save();
 g.beginPath();g.rect(0,0,W,min(H,-view.y*H/view.h+3));g.clip();
 g.save();g.scale(W/view.w,H/view.h);g.translate(-view.x,-view.y);
 familiarSky(g,dusk,time,high);g.restore();
 if(high&&typeof Image!=='undefined'){
   g.setTransform(H/500,0,0,H/500,0,0);
   cosmicView(g,W/H*500,t,f,high)
 }
 g.restore();skyFrame=key
}
