// Instruments fit the same 40-pixel furnishing slots as the rest of the burrow.
const playedPiece=k=>k==='guitar'||k==='drums';
let stringSprite;
function guitarBody(){
 // Rotate a single pixel-art sprite so the strings stay crisp at any zoom.
 stringSprite??=paint(canvas(48,23),()=>at(14,11,drawGuitar));
 c.imageSmoothingEnabled=false;c.drawImage(stringSprite,-14,-11)
}
function drawGuitar(){
 // Local origin at the sound hole, strings running out to the right.
 const shape=(pad,col)=>{
   e(-5,0,8+pad,9+pad,col);e(4,0,6+pad,7+pad,col);
   b(-5,-5-pad,10,11+2*pad,col)
 };
 shape(1,ink);shape(0,'#99422a');
 at(0,-1,()=>{shape(-1,'#ffda83');shape(-2,'#e87932')});
 e(-6,-2,5,5,'#ffa548');b(-9,-6,5,1,'#ffdf8d');
 e(3,3,3,2,'#872d23');
 e(0,-1,5,5,'#ffca69');e(0,-1,4,4,dark);e(0,-1,3,3,'#2e1721');
 box(6,-4,20,7,ink);b(7,-3,18,5,'#8c4826');
 for(let x=8;x<24;x+=3)b(x,-3,1,5,'#ce8751');
 box(24,-5,9,9,ink,2);b(25,-4,6,7,'#ad552d');b(26,-4,4,1,'#ffbf6a');
 for(let x of [25,28,31])for(let d of [-1,1]){box(x-1,-2+5*d,3,3,ink);p(x,-1+5*d,light)}
 b(-8,-5,3,9,dark);b(-7,-3,1,5,ink);
 b(-6,-2,30,1,'#ffd999');b(-6,0,30,1,'#fff0b3')
}
function guitarStand(){
 board(-13,-4,28,5);l(-4,-4,4,-27,ink,3);
 at(-5,-12,()=>{c.rotate(-1.20);guitarBody()});
 for(const x of [-11,1]){box(x,-7,5,5,ink);b(x+1,-6,3,3,'#ffaf47')}
}
function drumKit(t,id){
 const playing=id!=null&&t<7.05;
 const beat=playing?t*4:0,hit=beat%1;
 for(const d of [-1,1]){
   const x=11*d;
   l(x,-12,x+3*d,0,ink,2);l(x,-12,x+3*d,-1,'#c2b2a1');
   if(d===1){
     const height=-23+(playing&&hit<.24?1:0);
     b(15,-25,2,25,ink);b(15,-23,1,20,'#b6baca');
     e(14,height,6,2,ink);e(14,height,5,1,'#f9a425');b(11,height-1,7,1,'#fff391');
     b(14,height-3,2,2,ink)
   }
   const v=d===1?-12:-15;
   box(x-7,v,15,10,ink);b(x-5,v+1,11,7,'#992844');b(x-4,v+2,7,4,'#db4740');
   for(const j of [-4,4])b(x+j,v+1,1,6,'#ffc461');
   e(x,v,7,3,ink);e(x,v,6,2,'#ffcb86');b(x-4,v-1,9,2,'#fff9de')
 }
 e(0,-8,10,9,ink);e(0,-8,9,8,'#bf322c');e(0,-8,8,7,honey);e(0,-8,7,6,'#482332');
 for(let i=0;i<4;i++)e(2*cos(i*1.571+.78),-8+2*sin(i*1.571+.78),2,2,'#97d952');
 b(0,-8,1,5,'#b6e869');p(0,-8,white);
 if(!playing)return;
 for(let d of [-1,1]){
   const q=d===1?hit:((beat+2)%4)/4;
   const up=sin(q*Math.PI)**.65;
   const x=d===1?15:-12,y=(d===1?-23:-15)-round(up*(d===1?6:11));
   l(d*8,-10,x,y,ink,3);l(d*8+1,-9,x+1,y+1,'#ffc567',1);
   paw(id,d*9,-11-3*up);if(q<.09)star(x,y,light,1)
 }
}
function playPiece(h,t,k){
 if(k==='drums')drumKit(t,h.id);
 else{
   at(-8,-10,()=>{
     c.rotate(-.31);guitarBody();
     paw(h.id,t>=6?17:16+2*fl(t)%5,1);
     paw(h.id,-1,t>=6.3?1:-2+3*cos(t*TAU*2+.75))
   })
 }
 if(!h.waitJam){const v=t*14%21;musicNote(-16+sin(t*3)*3,-31-v,light)}
}
// The goat stays put. The curtain hem moves with his mouth, and springs
// back to the tie when he lets go. Outside a music room he chews the cud.
function littleGoat(t,singing,stage){
 const cream='#ffedc2',milk='#fffae1',wool='#d89e68',mocha='#9e5130',nose='#feaa8a';
 const beat=(t+(stage?.offset||0))%12.4;
 const nibble=singing?0:easeSky((beat-6.5)/1.2)*easeSky((10.8-beat)/.44);
 const chew=round(nibble*sin(t*15));
 const lift=singing?2:round(nibble*3)+chew;
 const nod=round(.58*sin(t*1.85));
 const hx=5+round(nibble*2),hy=-22+nod-lift;
 if(stage){
   // A little fold of the same red velvet hangs beside interior slots.
   if(!stage.edge){
     for(let j=0;j<3;j++){
       b(8+4*j,-49,5,22,j%2?'#892038':'#b7353f');b(8+4*j,-49,1,21,'#ec6a54');
     }
     b(7,-32,13,3,'#ffc74e')
   }
   const tx=stage.edge?8:13,tipX=round(mixSky(18,hx+7,nibble)),tipY=round(mixSky(-4,hy+7,nibble));
   poly([tx-3,-28,tx+3,-28,tipX+1,tipY,tipX-3,tipY+1,tx-1,-22],ink);
   poly([tx-2,-28,tx+2,-28,tipX,tipY-1,tipX-2,tipY,tx,-22],'#c23949');
   l(tx,-27,tipX,tipY-2,'#ff7763');b(tipX-3,tipY-1,5,2,honey)
 }
 // Hooves, wagging tuft and a warm cream coat.
 for(const x of [-11,-5,3,9]){
   box(x-2,-11,6,12,ink,1);b(x-1,-8,4,6,x===-5||x===9?wool:cream);b(x-1,-2,4,2,'#6d4033')
 }
 at(-13,-14+round(sin(t*4)),()=>{
   poly([-5,-5,1,-4,5,2,-1,3,-5,0],ink);poly([-4,-4,1,-3,3,1,0,2,-3,0],cream)
 });
 e(-3,-11,12,8,ink);e(-3,-11,11,7,wool);e(-3,-12,11,6,cream);
 e(-9,-13,5,5,mocha);e(-10,-15,3,2,'#c97940');e(-3,-15,3,3,milk);
 for(let j=-9;j<6;j+=4)b(j,-8,3,2,cream);
 box(0,-17,12,6,ink);b(1,-16,10,4,'#258871');b(2,-16,8,1,'#84e797');
 box(4,-12,6,6,ink,2);b(5,-11,4,4,honey);b(4,-8,6,1,light);p(6,-11,milk);
 // Horns, ears, a little fringe and a great deal of self-confidence.
 at(hx,hy,()=>{
   for(const d of [-1,1])at(0,0,()=>{
     poly([2,-6,4,-12,8,-15,10,-14,8,-10,8,-5],ink);
     poly([4,-7,5,-11,8,-14,7,-10,7,-6],'#db9452');
     b(5,-10,3,1,'#fff4bd');b(4,-8,3,1,'#895037');
     const tilt=round(sin(t*3)*.65);
     poly([7,-5,13,-6+tilt,13,-2+tilt,9,2,6,0],ink);
     poly([8,-4,12,-5+tilt,12,-2+tilt,9,0,7,-1],cream);
     b(9,-3+tilt,3,2,nose)
   },d);
   e(0,-1,10,9,ink);e(0,-1,9,8,wool);e(0,-2,9,7,cream);
   e(-5,-2,4,5,mocha);e(-5,-4,3,3,'#c27445');
   e(0,-7,4,3,cream);e(2,-8,2,2,milk);b(-1,-7,2,2,milk);
   for(const d of [-1,1]){
     const u=5*d;
     if(t%4.67>4.49||singing)path([u-2,-1,u,-3,u+2,-1],ink,1);
     else{e(u,-2,2,3,ink);b(u-1,-4,2,2,white);p(u+1,-1,'#af6739')}
     b(u-1,1,3,1,'#fa8768')
   }
   const jaw=singing?2+round(sin(t*24)):max(0,chew);
   at(2,6+jaw,()=>{
     poly([-4,-1,-2,5,0,4,2,6,4,0],ink);poly([-2,0,-1,3,0,2,2,4,2,0],milk)
   });
   e(2,4,6,4+jaw,ink);e(2,4+jaw,5,3,cream);
   if(jaw){e(2,5,3,1+jaw,ink);b(1,5+jaw,3,1,'#ff8e82')}
   else path([-1,5,2,6,5,5],dark);
   box(-3,1,10,4,mocha,1);box(-2,1,8,3,nose);p(-1,3,ink);p(4,3,ink);
   if(stage&&nibble>.72){
     path([5,5,7,6+chew,10,6+chew],ink,3);
     path([5,5,8,7+chew,11,7+chew],'#f45847',2);b(10,6+chew,2,3,honey)
   }
 });
 if(singing)musicNote(-11,-31-t*10%11,light)
}
function goatStage(r,i){
 return r.kind==='music'?{edge:i===0||i===r.slots-1,dir:i<r.slots/2?-1:1,offset:(i*4.3+r.y*.7)%12.4}:null
}
// The bleat is a short effect, so it can play while the menu is open.
// Recheck the effects bus after decoding in case Kiki has taken off.
let goatCall,goatVoice,goatRequest=0;
function bleat(){
 if(!ac||!fx||kikiFlight())return;
 const request=++goatRequest;
 function sing(sound){
   if(request!==goatRequest||document.hidden)return;
   const out=effectOutput();if(!out)return;
   if(goatVoice){
     goatVoice.volume.gain.setTargetAtTime(0,ac.currentTime,.01);
     goatVoice.source.stop(ac.currentTime+.045)
   }
   const source=ac.createBufferSource(),volume=ac.createGain();
   source.buffer=sound;source.playbackRate.value=.94+Math.random()*.15;
   volume.gain.value=.20;source.connect(volume).connect(out);
   goatVoice={source,volume};
   source.onended=()=>{source.disconnect();volume.disconnect();if(goatVoice?.source===source)goatVoice=null};
   source.start()
 }
 if(goatCall)sing(goatCall);
 else{
   const bytes=Uint8Array.from(atob(radioTapes[18]),v=>v.charCodeAt(0));
   ac.decodeAudioData(bytes.buffer,sound=>{goatCall=sound;sing(sound)},()=>{})
 }
}
