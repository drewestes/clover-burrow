// A walk can be interrupted or retargeted without buying anything.
let drops=[],cardinalVisit=null,nextVisit=0,nextWarble=0;
function resetValley(){
  drops=[];cardinalVisit=null;nextVisit=3;nextWarble=1.35;orchardShow=null;
  if(G.jam){G.jam.began=time-1;G.jam.downbeat=time}
  // Keep the original three stops and move old landing visits to the riverbank.
  G.sights??=G.trail.filter(x=>[-32,36,-91,89].includes(x)).map(x=>x===89?BANK:x);
  for(const h of G.crew){
    if(h.out&&h.x>BANK)h.x=BANK;
    if(h.returnTo?.[1]===0)h.returnTo[0]=min(h.returnTo[0],BANK);
    if(!h.job)continue;
    if(h.job.origin?.[1]===0)h.job.origin[0]=min(h.job.origin[0],BANK);
    h.job.steps=h.job.steps.filter(([x,y])=>y!==0||x<=BANK);
    if(h.job.goal[1]===0)h.job.goal[0]=min(h.job.goal[0],BANK)
  }
}
const refreshments={
  36:['Buy an apple',2,'apple'],
  64:['Buy cornbread',3,'cornbread'],
  91:['Enter sauna',4,'sauna'],
  99:['Buy coffee',5,'coffee']
};
function takeWalk(stop){
  closePanel();
  let x=stop?stop[0]:0;
  const h=directHog(x,0);
  if(paused)pauseGame();
  order(h,x,stop?0:5);follow=h.id;
  h.job.scenic=true;
  if(stop)h.job.destination=x;
  tool();toast(names[h.id]+(stop?' is off to '+stop[1]+'.':' is heading home.'));save()
}
function arrivedAtStop(h,x){
  const stop=walks.find(a=>a[0]===x);
  if(follow===h.id){follow=-1;cam.x=h.x*TILE+(x===BANK?76:0);cam.y=originTop+game.height/2;camera()}
  save();
  if(stop&&h===selectedHog()&&mode==='dig'&&!lock)visitLandmark(stop,h)
}
function visitLandmark(stop,guest){
  const [x,name,story]=stop;
  let h=guest||selectedHog()||G.crew.find(a=>!a.job&&a.out&&a.y===0&&abs(a.x-x)<2)||worker(x,0);
  const here=!h.flight&&!h.job&&h.out&&h.y===0&&abs(h.x-x)<2;
  if(x===-117&&here&&!G.carRead){G.carRead=true;save()}
  let item=refreshments[x];
  const soaking=here&&item?.[2]==='sauna'&&h.activity==='sauna'&&h.sit>0;
  const cost=item?[item[1],0,0]:null;
  let html='<div class="item">'+ic('hog'+h.id)+'<div>'+(x===-117&&G.carParked?'A little silver car is waiting by the sign.':story)+'</div></div>';
  if(here&&item)html+=wallet()+'<p>For '+names[h.id]+'</p>';
  html+=buttons(here?(item?act(soaking?'Relaxing…':item[0]+pay(cost),'buy',true,soaking||!afford(cost)):''):act('Walk here with '+names[h.id],'go',true),
    act('Scenic walks','walks'),act('Walk home','home'),act('Back','exit'));
  panel(name,html,k=>{
    if(k==='walks'){walkMenu();return}
    if(k==='exit'){closePanel();return}
    focusId=h.id;
    if(k==='home'||k==='go'){takeWalk(k==='go'?stop:null);return}
    if(k!=='buy'||!here||!item||soaking||!afford(cost))return;
    closePanel();follow=-1;cancelJob(h);adjust(cost);tool();if(paused)pauseGame();
    if(item[2]==='coffee'){
      h.coffee=60;h.activity='mug';h.sit=h.duration=1.5;
      toast('One tiny cup. How strong could it be?',1.4)
    }else if(item[2]==='sauna'){
      h.activity='sauna';h.sit=h.duration=6;
      toast('Somewhere in the steam, '+names[h.id]+' lets out a very long sigh.')
    }else{
      beginActivity(h,{rest:item[2],origin:null});
      toast(item[2]==='cornbread'?(h.id===2?'Pip: “My favorite cornbread in the whole wide world!”':'Warm cornbread with a pat of honey butter.'):'Crisp, tart and fresh from Carter Mountain.',4)
    }
    syncSelection();sfx('reward');burst(x*TILE,-30,12,'#ffbf51');save()
  })
}
function landmarkAt(u,v){
 if(v>5||beyondHome(u))return;
 return walks.find(([x,n,q,f,w,h])=>!beyondHome(x*TILE)&&((abs(u-x*TILE)<=w&&v>=-h)||(x===BANK&&u>BANK*TILE&&v>-58)))
}
function valleyNeighbor(u,v){
 if(beyondHome(u))return;
 if(cardinalVisit&&Math.hypot(cardinalVisit.x-u-3,cardinalVisit.y-v-3)<14)return 'Cardinal';
 if(!G.jam&&abs(u+238)<20&&v>=-66&&v<=-30)return 'Veverka';
 return hilltop(u,v)
}
function hilltop(u,v){
 if(abs(u-182)<=33&&v>=-91&&v<-59)return 'Carter Mountain';
 if(u>=MONTICELLO_X-46&&u<=MONTICELLO_X+49&&v>=-81&&v<-40)return 'Monticello';
}
function inspectSurface(u,v){
 const who=valleyNeighbor(u,v),stop=landmarkAt(u,v);
 if(!who&&!beyondHome(u)&&yardClick(u,v))return true;
 if(who!=='Cardinal'&&stop){visitLandmark(stop);return true}
 if(!who)return false;
 if(who==='Cardinal'){rememberParty('cardinal');birdSong(true);toast('The cardinal is taking requests!');return true}
 if(who==='Carter Mountain'){
   if(night()>=.2){rememberParty('fireworks');lightOrchard()}
   return true
 }
 if(who==='Monticello'){toggleMonticello();return true}
 panel(who,'<p>“One acorn for every groundhog that passes my tree. Yes, even on the way back!”</p>'+buttons(act('Back','back')),closePanel);
 return true
}
function surfaceHint(x,y){
 if(beyondHome(x))return 'Walk into the mist';
 const hill=hilltop(x,y);
 if(hill==='Monticello')return 'Monticello · '+(G.flagRaised?'Lower':'Raise')+' the flag';
 if(hill)return hill;
 if(wildWing(x,y))return 'Butterfly · Tap to interact';
 if(selectedHog()&&y>=onTrail(x)-3)return 'Walk here';
 return valleyNeighbor(x,y)||yardHint(x,y)||landmarkAt(x,y)?.[1]||(signHit(x,y)?'Scenic walks':merchantHit(x,y)?'Visit Bramble':abs(x-42)<13&&y>-32?'Journal':abs(x+44)<15&&y>-34?'How to play':'Walk here')
}
// Small hand-painted landmarks, composed at native sprite resolution.
function plaque(x,y,msg,width,color='#275157'){
 at(x,y,()=>{
   box(-width/2-2,-8,width+4,17,ink,2);box(-width/2-1,-7,width+2,14,'#ffb34a',1);
   b(-width/2,-6,width,12,color);
   c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff2bd';c.font='10px Clover,monospace';c.fillText(msg,0,0,width-4)
 })
}
function shenandoah(extraPost=0){
 board(-3,-35,7,39+extraPost);plaque(3,-34,'To Shenandoah',84);
 poly([-53,-35,-38,-45,-38,-24],ink);
 poly([-51,-35,-39,-43,-39,-26],'#ffbc43');
 poly([-48,-35,-39,-41,-39,-29],'#275157');
 path([-41,-38,-45,-35,-41,-32],white,2);
 for(let i of [-1,1])leaf(i*3,1+extraPost,i)
}
function riverSign(){
 board(-31,-28,7,31);plaque(-29,-29,'Rivanna River',80,'#1b536c');
 for(let i of [-29,-21,2]){l(i,1,i-3,-11,'#3d6a2e',2);leaf(i,-3,1)}
}
function carterMountain(lo,hi){
 // A ridge of orchard rows, with the barn, green metal roofs and lookout deck.
 const X=182,Y=-61;
 for(let u=max(lo,60);u<min(hi,308);u++){
   const dx=u-X,h=round(-14-48*Math.exp(-((dx/72)**2))+sin(dx*.06));
   b(u,h,1,-h,'#477542');b(u,h,1,5,'#b4ce56');b(u,h+5,1,4,'#8ead40');
   if(h<-29)b(u,h+9,1,8,'#729f39')
 }
 at(X,Y,()=>{
   for(let j=0;j<3;j++)for(let i=-4;i<5;i++){
     let x=i*(10+j*2)+j%2*4,y=6+j*6+round(x*x*.004);
     b(x,y-4,1,6,'#83532d');e(x,y-4,5,4,'#376c36');e(x-1,y-6,4,3,j===0?'#9fbc33':'#84ae35');
     b(x+1,y-6,2,2,'#ca391c');p(x-3,y-5,'#ff5b23')
   }
   // White trim, sunlit red clapboard, shadowed doors and a long porch.
   let trim='#ffedbd',red='#bb4831',roof='#244947';
   b(-30,-11,59,12,'#803c30');b(-29,-10,57,9,red);
   for(let i=-27;i<=25;i+=6){b(i,-9,4,8,'#563a30');b(i,-9,4,1,'#ffcc79');b(i+4,-9,1,8,trim)}
   poly([-33,-10,-27,-17,23,-17,31,-10],roof);
   poly([-31,-11,-26,-16,22,-16,29,-11],'#367057');b(-32,-11,63,1,trim);
   for(let i=-22;i<=26;i+=4)l(i,-16,i+3,-12,'#55937b');
   b(-19,-16,21,16,red);poly([-20,-15,-9,-24,2,-15],'#cf5636');
   path([-22,-15,-9,-25,4,-15],roof,3);path([-21,-13,-9,-22,3,-13],trim);
   box(-11,-18,5,4,trim);b(-10,-17,3,2,roof);b(-16,-11,15,3,trim);
   for(let k=0;k<6;k++)b(-15+k*2,-10,1,1,'#ac4532');
   b(-15,-7,13,8,trim);b(-14,-6,11,7,'#653830');b(-9,-6,1,7,trim);
   b(-31,0,63,2,'#7c4835');b(-30,0,62,1,trim);
   for(let x=3;x<=31;x+=4)b(x,-4,1,8,'#ac7042');
   b(3,-4,29,1,trim);b(4,3,28,1,'#83523d')
 })
}


function sashWindow(x,y,w=10,h=13){
 b(x-3,y-1,w+6,h+2,'#283932');b(x-1,y-1,w+2,h+2,'#fff7d7');b(x,y,w,h,'#313645');
 b(x+1,y+1,w-2,h-2,'#df8135');b(x+1,y+1,w-2,h*.55,'#ffdf84');
 b(x+fl(w/2),y,1,h,'#7c492c');b(x,y+fl(h/2),w,1,'#785232')
}
function tavern(){
 // White clapboard, a long shaded porch, projecting dormers and a hanging sign.
 let roof='#454347',cream='#fff4ca';
 b(-73,-52,139,54,ink);b(-71,-50,135,51,'#dfcda8');
 for(let y=-48;y<0;y+=3)b(-71,y,135,2,cream);
 for(let x of [-69,49]){
   b(x,-72,12,42,'#693926');b(x+1,-70,10,38,'#a65735');
   for(let j=0;j<7;j++){b(x+2,-68+4*j,8,1,'#d58551');b(x+3+4*(j%2),-69+j*4,1,3,'#db8655')}
   b(x-2,-73,16,5,ink);b(x-1,-72,14,2,'#c06b47')
 }
 poly([-78,-48,-58,-68,52,-68,71,-48],ink);poly([-75,-49,-57,-67,51,-67,68,-49],roof);
 for(let i=0;i<5;i++)b(-55-i*4,-66+i*4,105+i*8,1,'#676164');
 for(let x of [-43,-3,37]){
   b(x-8,-61,17,13,cream);poly([x-12,-60,x,-70,x+12,-60],ink);
   poly([x-10,-60,x,-68,x+10,-60],cream);sashWindow(x-4,-60,8,10)
 }
 board(-76,-49,147,4);b(-76,-48,147,2,cream);
 for(let x of [-60,-34,-8,18,44])sashWindow(x,-43,10,12);
 b(-72,-28,136,29,'#a38a6c');
 for(let x of [-57,-32,17,41])sashWindow(x,-22,11,14);
 box(-11,-26,18,29,ink);b(-9,-24,14,26,'#803327');b(-8,-23,12,6,'#ffc569');b(-4,-23,2,6,ink);b(1,-13,2,2,honey);
 poly([-80,-23,-71,-32,66,-32,76,-23],ink);poly([-77,-24,-70,-31,66,-31,73,-24],roof);b(-79,-25,153,3,cream);
 for(let x=-72;x<=69;x+=20){b(x,-22,5,24,'#957656');b(x,-22,3,23,cream);b(x-2,-22,8,3,cream);b(x-1,-2,7,3,cream)}
 for(let s of [-1,1]){
   let x=s<0?-71:14;b(x,-8,53,3,'#e0c597');for(let j=1;j<53;j+=5)b(x+j,-7,2,9,cream)
 }
 b(-76,0,147,3,'#69503c');b(-76,0,147,1,cream);
 for(let k=0;k<3;k++)b(-17-k,2+k,27+2*k,1,k===1?'#93562c':cream);
 board(72,-52,6,56);board(39,-53,41,5);for(let x of [39,65])b(x,-49,2,9,ink);
 plaque(47,-37,'Michie Tavern',77,'#582a22');
 for(let j of [-63,64]){b(j-5,-9,11,9,'#ad572b');e(j,-9,7,4,'#406a31');for(let i of [-4,0,3])e(j+i,-11+sin(i),2,2,'#ff5845')}
}
function cafe(){
 let green='#15605d',acorn='#9d4026',cream='#ffe8a9';
 box(-49,-46,98,49,ink,3);b(-47,-43,94,46,'#b65a34');
 for(let j=0;j<8;j++){b(-46,-39+j*5,92,1,'#de8740');b(-46,-38+j*5,92,2,'#c66834')}
 for(let s of [-1,1])sashWindow(s*28-9,-27,18,20);
 box(-12,-31,25,34,ink,2);box(-10,-29,21,32,green);b(-8,-25,17,14,'#ffcd6a');b(-7,-23,15,11,'#a8d8bb');b(0,-24,1,13,green);b(-8,-17,17,1,green);b(5,-7,3,3,'#ffbd2e');
 for(let a of [-28,28]){board(a-14,-8,28,5);for(let i=-10;i<=10;i+=5){leaf(a+i,-7,1);e(a+i,-10,2,2,'#ea4030');p(a+i,-10,white)}}
 board(-51,-47,103,6);
 for(let j=-5;j<5;j++){
   let x=j*11,f=j%2?cream:green;
   e(x+5,-33,6,6,ink);e(x+5,-34,5,5,f);
   poly([x,-33,x+11,-33,(x+11)*.85,-43,x*.85,-43],f);
   b(x,-34,11,2,j%2?'#e6ad5f':'#114247')
 }
 plaque(0,-53,'Riversong Cafe',88,'#173f3f');
 at(0,-64,()=>{
   e(9,-5,5,5,ink);e(9,-5,3,3,cream);e(9,-5,2,2,acorn);
   box(-9,-11,18,14,ink,3);box(-8,-10,16,11,white,3);b(-7,-9,14,2,'#7b3518');b(-10,0,21,2,white);b(-2,-6,5,4,acorn)
 });
 board(-65,-16,17,4);board(-59,-13,5,16);
 for(let x of [-60,57]){box(x-4,-7,12,10,'#723428');e(x+2,-9,8,6,'#306a37');e(x+1,-13,5,4,'#80bb33')}
}
let riverBanks;
function paintRiverBanks(){
 const bends=[],ripples=[];
 const image=paint(canvas(258,105),()=>at(22,89,()=>{
   // The channel snakes out of a cleft in the far hills and opens off the edge.
   const land='#326543';
   for(let j=0;j<70;j++){
     const y=j-61,n=j/69;
     const center=125+sin(j*.144)*25+sin(j*.056+3)*14;
     let low=round(center-2-116*n**1.35-11*n),high=round(center+2+197*n**1.95);
     if(j>46)low=round(13+(low-13)*(69-j)/23);
     low=max(10,low);bends.push([low,high]);
     const edge=round(2+min(j*2.8,40*(1-n)+13));
     b(low-edge,y,high-low+2*edge,1,j<16?'#4d886b':j<37?land:'#397d42');
     b(low-min(5,j),y,high-low+min(j*2,12),1,j<29?'#90b460':'#acd251');
     b(low-2,y,high-low+5,1,'#e7c37a');
     b(low,y,high-low,1,j<12?'#9edee4':j<27?'#6cc6d9':j<38?'#45bacc':j<47?'#259cc1':j<59?'#198eb7':'#1a77a4');
     b(low,y,2+j/20,1,'#8dedd7');b(high-2,y,2,1,'#ccf5e8');
   }
   const r=rng(6421);
   for(let j=0;j<57;j+=2){
     let [a,d]=bends[j],rad=2+fl(j*.16);
     for(let k=0;k<3;k++){
       let x=(k%2||r()<.3)?a-8-r.n(3,24):d+11+r.n(3,25);
       if(x<12||x>233)continue;
       let y=j-61-rad+r.n(-2,1);
       if(j<16)e(x,y+rad+3,rad*2,rad+3,'#518372');
       e(x,y,rad*1.6,rad+2,j<20?'#43746c':'#366a43');
       e(x-1,y-2,rad,rad,r.pick(j<20?['#58866c','#578572']:['#53863c','#749a45']))
     }
   }
   for(let j=2;j<60;j+=3){
     let [a,d]=bends[j],sz=2+fl(j*.145);
     for(let x of [a-sz-7,d+sz+6]){
       if(x<16||x>225)continue;
       e(x,j-61-sz,sz+1,sz,land);e(x-1,j-63-sz,sz,sz-1,r.pick(['#70a536','#609c45','#589951']));b(x-2,j-61-2*sz,3,2,'#abcb51')
     }
   }
   for(let i=0;i<100;i++)ripples.push([r.n(1,68),r()*1.8])
 }));
 return {image,bends,ripples}
}
function river(){
 riverBanks??=paintRiverBanks();
 const {image,bends,ripples}=riverBanks;
 at(BANK*TILE,0,()=>{
   c.drawImage(image,-22,-89);
   for(let i=0;i<100;i++){
     const j=fl((ripples[i][0]+time*(i%2?3.5:5))%69),[a,d]=bends[j];
     const pos=(ripples[i][1]+time*.05)%1,len=1+fl(j/7);
     let x=a+3+(d-a-len-5)*pos;
     b(x,j-61,len,1,i%4===0?'#d9ffea':i%3?'#84d6d6':'#3286b6')
   }
   for(let x of [12,20,29,37]){
     let y=7-x*.13;e(x,y,8,4,'#2c3c3b');e(x,y-1,7,3,'#656d67');e(x-1,y-2,5,2,'#a9b39a')
   }
   for(let x of [10,15,20]){
     l(x,5,x-3,-11-x*.35,'#35522c',2);l(x,6,x+5,-6,'#9bb522',2);
     box(x-5,-19-x*.35,5,10,'#562e23');b(x-4,-18-x*.35,2,8,'#bc6a25')
   }
   at(102+sin(time*.33)*39,-9+sin(time*2.6),()=>{
      e(3,3,22,2,'#13688a');b(-20,3,36,1,'#73e6de');
      e(0,-1,12,6,ink);e(0,-2,11,5,white);e(3,-2,6,3,'#edb553');b(9,-6,5,3,white);
      e(-9,-8,6,6,ink);e(-9,-8,5,5,'#21634d');b(-16,-8,7,3,'#ffa637');b(-12,-10,2,2,white);
      box(-16,-15,15,3,ink);box(-13,-20,9,6,ink);b(-13,-17,9,2,'#f7ab21')
   },cos(time*.33)<0?1:-1)
 })
}


// The same crook of the oak is used for every pass, in both directions.
function dropAcorn(h){
  G.stock[0]++;
  drops.push({age:0,land:h.x*TILE,side:h.dir});
  if(onScreen(h.x*TILE,0,10))sfx('tap')
}
function veverka(){
 const bounce=drops.some(d=>d.age<.3)?-3:0;
 at(-238,-36+bounce,()=>{
    path([-21,-8,-9,0,13,0,20,-5],ink,5);
    path([-20,-8,-9,0,12,0,20,-5],'#b87130',3);
    leaf(20,-4,1);leaf(18,-3,-1);
    if(!G.jam)squirrel(false)
 })
}
function squirrel(drumming){
    // Rolled copper tail with a cream tip.
    const sway=round(sin(time*2.8)*2);
    at(-9,-12,()=>{
      e(-2,0,8,11,ink);e(-2,0,7,10,'#b8441e');
      e(sway-2,-8,9,8,ink);e(sway-2,-8,8,7,'#ed7426');
      e(sway-3,-9,6,5,'#ffb244');e(sway-4,-7,5,4,'#91351d');e(sway-3,-4,4,5,'#df6326');
      b(-5+sway,-12,5,2,'#ffe193');b(-8+sway,-10,2,4,'#ffdc82')
    });
    e(2,-7,7,9,ink);e(2,-7,6,8,'#c5541f');e(4,-6,4,6,'#ffe09b');
    for(let u of [0,9]){poly([u-2,-17,u-2,-25,u+4,-19],ink);b(u-1,-22,2,6,'#f47330')}
    e(5,-15,8,7,ink);e(5,-15,7,6,'#ef782d');e(9,-13,5,3,'#ffe4ac');
    if(time%3.7>.13){e(7,-16,2,2,ink);p(7,-17,white)}else b(5,-15,4,1,ink);
    b(12,-15,3,3,ink);e(2,-13,2,1,'#ffab57');
    box(-5,-2,8,3,ink);box(4,-2,7,3,ink);
    if(!drumming&&!drops.length)tinyNut(10,-7);
    e(6,-8,2,2,'#b6381e');b(5,-9,3,2,'#ffae4e')
}
function tinyNut(x,y){
 e(x,y,4,5,ink);e(x,y,3,4,'#e47326');b(x-2,y,2,2,'#ffe18d');
 box(x-5,y-5,11,5,ink);b(x-4,y-4,9,3,'#ac5629');b(x-2,y-4,5,1,'#ffc261');b(x-1,y-7,2,3,ink)
}
function drawValley(){
 drawYard();
 if(view.x+view.w>BANK*TILE-70&&view.y<10){river();at(BANK*TILE,-3,riverSign)}
 if(onScreen(-238,-40))veverka();
 for(const d of drops){
   const f=min(1,d.age/.6);let u=d.land+32*(1-f)+d.side*7*f;
   let v=-43+35*f*f-sin(f*Math.PI)*13;
   if(f===1)v-=abs(sin((d.age-.6)*9))*7;
   tinyNut(u,v)
 }
 if(cardinalVisit){
   const {x,y,age}=cardinalVisit;
   const flight=age<1.8||age>9;
   at(x,y,()=>{
     const singing=birdMouth(cardinalVisit);
     cardinal(0,0,singing);
     if(flight){
       let a=round(sin(age*24)*10);poly([-8,-1,-17,a-5,-6,a-4,0,-1],'#921b1f');l(-13,a-4,-5,-2,'#fa5433',2)
     }else if(singing){
       const p=(age*12)%17;musicNote(10+p*.36,-10-p,light)
     }
   })
 }
 if(onScreen(99*TILE,0,80))for(let i=0;i<3;i++){
   const q=(time*11+6*i)%16;
   b(99*TILE+i*5-5+2*sin(q*.51),-78-q,2,3,'#fff8d9ac')
 }
}
function valleyStep(dt){
 flagLift=clamp(flagLift+dt*(G.flagRaised ? .78 : -.89),0,1);
 yardStep(dt);
 for(let d of drops){
    const before=d.age;d.age+=dt;
    if(before<.6&&d.age>=.6){
      popup(d.land,-38,'Veverka  +1');burst(d.land,-10,5,'#ffd555');
      if(onScreen(d.land,-8,0))sfx('reward')
    }
 }
 drops=drops.filter(d=>d.age<.96);
 if(night()>.2){cardinalVisit=null;return}
 const outside=view.y<-15;
 if(!cardinalVisit&&outside&&(nextVisit-=dt)<=0){
    const perches=[[-174,-36],[-43,-37],[41,-34],[99,-31+gline(96)],[STALL,-75],[36*TILE-24,-90],[64*TILE+37,-79],[99*TILE+33,-70],[BANK*TILE-23,-46],[-117*TILE+6,-51]];
    const seen=perches.filter(([x,y])=>x>=view.x+16&&x<view.x+view.w-16&&y>view.y+10&&!beyondHome(x));
    if(seen.length){
      const [tx,ty]=seen[fl(Math.random()*seen.length)];
      cardinalVisit={tx,ty,x:tx-130,y:ty-60,age:0}
    }
    nextVisit=14+Math.random()*15
 }
 if(cardinalVisit){
    let a=cardinalVisit,before=a.age;a.age+=dt;
    let z=a.age<1.8?-((1-a.age/1.8)**1.3):a.age>9?(a.age-9)/1.7:0;
    a.x=a.tx+z*146;a.y=a.ty-abs(z)*72+sin(z*14)*4;
    if(onScreen(a.x,a.y,8)&&!beyondHome(a.x)&&((before<2.1&&a.age>=2.1)||(before<6.2&&a.age>=6.2)))birdSong(true);
    if(a.age>10.7)cardinalVisit=null
 }
 if(outside&&(nextWarble-=dt)<=0){
    if(!cardinalVisit&&view.x<horizon.right&&view.x+view.w>horizon.left)birdSong(false);
    nextWarble=8+Math.random()*12
 }
}
// Short slurred whistles, with slight pitch variation and a quiet overtone.
function birdSong(red){
 if(document.hidden||paused)return;
 const out=effectOutput();if(!out)return;
 const base=ac.currentTime+.015,shift=.96+Math.random()*.08;
 if(red){singCardinal();return}
 const phrase=(Math.random()>.45?[[0,.11,2900,3790,2760],[.15,.13,2580,3340,3000],[.39,.15,2720,3650,2830]]:[[0,.19,2170,2750,2440],[.27,.12,2720,3210,2890]]);
 for(let [delay,len,lo,hi,end] of phrase){
   const t=base+delay;
   for(let harmon of [1,2]){
     const osc=ac.createOscillator(),amp=ac.createGain(),v=.019*(harmon===1?1:.078);
     osc.frequency.setValueAtTime(lo*shift*harmon,t);
     osc.frequency.exponentialRampToValueAtTime(hi*shift*harmon,t+len*.57);
     osc.frequency.exponentialRampToValueAtTime(end*shift*harmon,t+len);
     amp.gain.setValueAtTime(.00001,t);amp.gain.linearRampToValueAtTime(v,t+len*.22);
     amp.gain.setValueAtTime(v*.8,t+len*.62);amp.gain.exponentialRampToValueAtTime(.00001,t+len);
     osc.connect(amp).connect(out);osc.start(t);osc.stop(t+len+.01);
     osc.onended=()=>{osc.disconnect();amp.disconnect()}
   }
 }
}


// Syllable times and three changing whistle contours come from audio/cardinal.py.
// These short effects share the audio context but never replace the record.
const birdNotes=/*BEAK_TIMING*/[],birdCache=[];
let lastBird=-1,whistling=null,birdRequest=0;
function birdMouth(a){
 if(!a.song)return false;
 const ms=(a.age-a.song.start)*a.song.rate*1000;
 return birdNotes[a.song.i].some(([start,end])=>ms>=start&&ms<=end)
}
function singCardinal(){
 const a=cardinalVisit;if(!a||!birdNotes.length)return;
 const i=lastBird<0?0:(lastBird+1+fl(Math.random()*(birdNotes.length-1)))%birdNotes.length;
 lastBird=i;
 const request=++birdRequest;
 const start=sound=>{
   if(a!==cardinalVisit||request!==birdRequest||document.hidden||paused)return;
   const out=effectOutput();if(!out)return;
   const now=ac.currentTime,src=ac.createBufferSource(),amp=ac.createGain();
   if(whistling){
     whistling.amp.gain.setTargetAtTime(0,now,.007);
     whistling.src.stop(now+.04)
   }
   const rate=.981+.038*Math.random();
   a.song={start:a.age,i,rate};
   src.buffer=sound;src.playbackRate.value=rate;amp.gain.value=.055;
   src.connect(amp);
   const pan=ac.createStereoPanner?.();
   if(pan){pan.pan.value=clamp(((a.x-view.x)/view.w-.5)*1.2,-.65,.65);amp.connect(pan);pan.connect(out)}
   else amp.connect(out);
   whistling={src,amp};
   src.onended=()=>{src.disconnect();amp.disconnect();pan?.disconnect();if(whistling?.src===src)whistling=null};
   src.start(now)
 };
 if(birdCache[i])start(birdCache[i]);
 else {
   const bytes=Uint8Array.from(atob(radioTapes[11+i]),c=>c.charCodeAt(0));
   ac.decodeAudioData(bytes.buffer,sound=>{birdCache[i]=sound;start(sound)},()=>{})
 }
}

// A short show in world coordinates. Give the rockets a little headroom at
// the normal surface zoom. Panning or zooming hands the camera straight back.
let orchardShow=null;
function lightOrchard(){
 const old=orchardShow;
 const reach=clamp((view.h*.5-28)/130,.5,1);
 const skyTop=-86-76*reach-53/S;
 const lift=follow<0&&!kikiFlight()?min(max(0,view.y-skyTop),max(0,view.y-originTop+min(115,round(view.h*.28)))):0;
 const base=old?.frame?old.base:cam.y;
 const colors=['#ff7470','#84ffe2','#ffcd54','#b696ff','#ffa9d7'];
 const offset=fl(Math.random()*colors.length);
 const shells=[
   [0,-21,-29,17,0],[.48,18,-31,15,1],[1.14,-5,-45,23,2],
   [1.91,-32,-38,19,3],[2.09,28,-35,18,4],[2.82,0,-44,26,1]
 ].map(([at,x,y,size,i],j)=>({at,x:182+x*reach,y:-84+y*reach,size:1.12*size*reach,
   tint:colors[(i+offset)%colors.length],clover:j===5,seed:Math.random()*6}));
 orchardShow={age:0,base,last:cam.y,from:cam.y,top:cam.y-lift,frame:lift>0||!!old?.frame,zoom:cam.zoom,shells};
 tip()
}
function orchardStep(dt){
 const show=orchardShow;if(!show)return;
 const t=show.age+=dt;
 if(follow>=0||kikiFlight()||abs(cam.y-show.last)>.01||cam.zoom!==show.zoom||game.classList.contains('drag'))show.frame=false;
 if(show.frame){
   cam.y=show.last=mixSky(mixSky(show.from,show.top,easeSky(t/.65)),show.base,easeSky((t-4.15)/.82))
 }
 if(t>=5)orchardShow=null
}
function orchardFireworks(){
 const show=orchardShow;if(!show||!onScreen(182,-117,92))return;
 // The foreground is already painted onto transparent sky. Put every
 // streak behind the trees, even at the edges of the orchard.
 c.save();c.globalCompositeOperation='destination-over';
 for(const s of show.shells){
   const t=show.age-s.at;if(t<0||t>2)continue;
   const {x,y,size,tint,seed}=s;
   const climb=.6;
   for(let j=0;j<10;j++){
     const u=(t-j*.018)/climb;if(u<0||u>1)continue;
     const v=1-(1-u)**1.55,xx=mixSky(182+(x-182)*.36,x,v),yy=mixSky(-65,y,v);
     c.globalAlpha=1-j*.09;
     if(!j){star(xx,yy,white,1);glow(xx,yy,5,tint+'c8')}else p(xx+sin(j*7+t*30),yy,light)
   }
   const a=t-climb;if(a<0)continue;
   const fade=easeSky((1.36-a)/.93);
   if(a<.15){c.globalAlpha=1-a/.15;star(x,y,white,3);glow(x,y,15,'#fff1bfab')}
   const n=s.clover?68:26;
   for(let i=0;i<n;i++){
     const angle=i*TAU/n+(s.clover?0:seed);
     const radius=size*(s.clover?.11+.89*Math.sqrt(abs(sin(2*angle))):.84+.16*cos(i*7.3));
     const flicker=.77+.23*cos(a*18+i*3);
     for(let j=0;j<7;j++){
       const q=a-.041*j;if(q<0)break;
       const d=radius*(1-Math.exp(-q*3.8));
       const u=x+cos(angle)*d+q*q*2,v=y+sin(angle)*d+q*q*7;
       c.globalAlpha=fade*(1-j*.15)*(j?.78:flicker);
       if(!j&&i%5===0&&flicker>.82)star(u,v,tint,1);
       else b(u,v,!j&&i%3===0?2:1,1,j===0&&i%2===0?white:tint);
       if(!j&&!(i%3))glow(u,v,4,tint+'9b')
     }
   }
   c.globalAlpha=.37*fade;glow(x,y,size*1.38,tint+'d5')
 }
 c.restore()
}
