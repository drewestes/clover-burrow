// Object actions never depend on whether a family member is already selected.
const fixtureName={music:'Piano',dining:'Dining table',pool:'Swimming pool',gym:'Weights',office:'Writing desk'};
const fixtureX=r=>r.kind==='pool'?r.x*TILE:floorX(r,fl((r.slots-1)/2));
function fixtureHit(r,u,v){
 const high={music:37,office:46,dining:31,gym:22,pool:22}[r.kind];
 if(!high)return false;
 const dx=u-fixtureX(r),dy=r.y*TILE-v;
 if(r.kind==='pool'&&abs(dx+(r.furn[0]?.k==='float'?-1:1)*((r.slots-2)*20-7))<9&&dy>0&&dy<32)return true;
 return abs(dx)<=(r.kind==='pool'?(r.slots-2)*20+5:20)&&dy>=3&&dy<=high
}
function petHit(u,v){
 return G.pets.find(pet=>{
   const a=petAt(pet);
   return abs(a.x-u)<12&&abs(a.y-(pet.k==='worm'?5:9)-v)<10
 })
}
function selectOccupant(h){
 return h?act((h===selectedHog()?'About ':'Select ')+names[h.id],'who'):''
}
function chooseOccupant(h){
 if(h===selectedHog())member(h);
 else {closePanel();selectHog(h)}
}
function walkTo(x,y){
 closePanel();follow=-1;
 const h=directHog(x,y);order(h,x,y);h.job.settle=true;tool();save()
}
function upright(){
 box(-18,-33,37,32,ink);b(-16,-31,33,16,'#773724');board(-19,-34,39,4);
 box(-14,-29,29,12,'#57211e');b(-13,-28,27,10,'#9b4a2a');
 box(-6,-28,13,10,ink);b(-5,-27,11,8,'#fff1b1');b(0,-27,1,8,'#b58053');
 for(let j of [-4,2]){b(j,-25,3,1,'#8c5237');b(j,-23,3,1,'#8c5237')}
 keyboardFront()
}
function keyboardFront(){
 b(-17,-18,35,17,ink);
 b(-16,-17,33,7,white);for(let i=0;i<10;i++){b(-14+i*3,-17,1,7,'#86615c');if(i%4!==2)b(-14+i*3,-17,2,4,ink)}
 b(-16,-9,33,2,'#c66833');b(-13,-7,27,6,'#643123');b(-2,-3,2,2,honey);b(2,-3,2,2,honey)
}
function fixtureMenu(r,h,u=fixtureX(r)){
 const piano=r.kind==='music',x=fixtureX(r)/TILE;
 const performer=G.crew.find(a=>a.sit&&a.activity==='piano'&&a.y===r.y&&a.x===x);
 const jam=piano&&!!G.jam;
 const desc=piano?(jam?'Veverka and the family are in the middle of a Jam Sesh.':performer?names[performer.id]+' is playing “'+soloTitles[soloIndex(performer)]+'”.':'Take a solo or invite the family. Veverka plays the acorn drums.'):styles[r.kind][1];
 panel(fixtureName[r.kind],'<div class="item">'+ic(piano?'piano':'room-'+r.kind)+'<div>'+desc+'</div></div>'+
    buttons(jam?act('End Jam Sesh','end',true):act(styles[r.kind][3],'use',true),
      piano&&!jam?act('Play solo','solo'):r.kind==='dining'?act('Rotisserie chicken','chicken'):'',performer?act('Stop solo','stop'):'')+
    buttons(act('Walk here','walk'),selectOccupant(h),act('Room options','room')),cmd=>{
       if(cmd==='who'){chooseOccupant(h);return}
       if(cmd==='walk'){walkTo(r.kind==='pool'?targetAt(u,r.y*TILE)[0]:x,r.y);return}
       if(cmd==='room'){roomDetails(r);return}
       if(cmd==='solo'){pianoPlayers(r);return}
       closePanel();tool();
       if(cmd==='end'){endJam();return}
       if(cmd==='chicken'){serveChicken(r);return}
       if(cmd==='stop'){endPianoSolo();tool();save();return}
       gotoRoom(r);startActivity(r)
    })
}
function pianoPlayers(r){
 if(G.jam){fixtureMenu(r);return}
 const chosen=selectedHog();
 const people=[...G.crew].sort((a,b)=>(b===chosen)-(a===chosen));
 const players=people.map(h=>{
   const index=soloIndex(h);
   return '<div class="row">'+ic('hog'+h.id)+'<div><h2>'+names[h.id]+'</h2><small>'+soloTitles[index]+
    '<br>'+['Euphemia Allen','Ludwig van Beethoven','Edvard Grieg','By Kiki','By Maple','By Jimothy'][index]+'</small></div>'+act('Play','s'+h.id,h===chosen)+'</div>'
 }).join('');
 panel('Piano solos',players+buttons(act('Back to piano','back')),key=>{
    if(key==='back'){fixtureMenu(r);return}
    const h=G.crew.find(a=>a.id===+key.slice(1));if(!h)return;
    closePanel();endPianoSolo();focusId=h.id;gotoRoom(r);
    if(paused)pauseGame();
    const seat=fixtureX(r)/TILE;
    // A previous player still on the bench can make room for the next soloist.
    for(const other of G.crew){
      if(other===h||other.job||other.sit||other.y!==r.y||other.x!==seat)continue;
      const vacant=freeSlots(r).map(i=>({x:floorX(r,i)/TILE,full:!!r.furn[i]}))
       .filter(({x})=>!G.crew.some(a=>a!==h&&a!==other&&a.y===r.y&&abs((a.job?.goal[0]??a.x)-x)<2))
       .sort((a,b)=>a.full-b.full||abs(a.x-seat)-abs(b.x-seat));
      if(vacant.length){
        order(other,vacant[0].x,r.y,null,false,true);
        other.job.settle=true
      }
    }
    sendToActivity(h,seat,r.y,'piano');
    tool();toast(names[h.id]+' is heading to the piano.');save()
 })
}
function endPianoSolo(){
 for(const h of G.crew)if(h.activity==='piano'||h.job?.rest==='piano')cancelJob(h);
 if(jukebox?.key>=records.length&&jukebox.key<11){stopScore();wakeMusic()}
}
function endJam(){
 if(!G.jam)return;
 for(const h of G.crew)if(G.jam.ids.includes(h.id))cancelJob(h);
 releaseBandPets();G.jam=null;tool();save();toast('A round of applause for the band!')
}
function drumSpot(){
 const s=G.jam;if(!s)return;
 const r=G.rooms.find(r=>r.x===s.x&&r.y===s.y);
 return {x:s.x*TILE+(r?.slots%2?20:0),y:s.y*TILE-38}
}
function drumHit(u,v){
 let pos=drumSpot();return pos&&abs(u-pos.x)<20&&abs(v-pos.y+12)<13
}
function drummerMenu(r){
 panel('Veverka','<p>“I only meant to crack an acorn. Then I found the beat.”</p>'+
   buttons(act('Keep playing','back',true),act('End Jam Sesh','end')),cmd=>{closePanel();if(cmd==='end')endJam()})
}
function drawDrummer(){
 const pos=drumSpot();if(!pos||!onScreen(pos.x,pos.y,45))return;
 const start=G.jam.began??time-1;
 const arrival=clamp((time-start)/.38,0,1);
 const t=G.jam.playing?max(0,time-(G.jam.downbeat??0)):0;
 const beat=t*TAU*1.5;
 at(pos.x,pos.y-24*(1-arrival)**2,()=>{
   board(-21,-1,43,5);
   at(0,-abs(sin(beat))*2,()=>squirrel(true));
   for(let side of [-1,1]){
     const x=side*10,up=(1+side*cos(beat))*.5;
     box(x-7,-8,15,10,ink);b(x-6,-6,13,6,'#c33724');b(x-4,-6,1,6,honey);b(x+3,-6,1,6,honey);
     e(x,-8,7,3,ink);e(x,-8,6,2,'#ffd58c');b(x-4,-9,7,1,white);
     const v=-9-up*10;
     l(side*5,-10,x+3*side,v,ink,3);l(side*5,-10,x+3*side,v,'#fed886',2);
     box(side*5-2,-11,6,5,ink);b(side*5-1,-10,4,3,'#f78c33');
     if(G.jam.playing&&up<.08)star(x+5*side,-12,white,2)
   }
   e(0,-4,8,8,ink);e(0,-4,7,7,'#ae4229');e(0,-4,6,6,'#fff1bd');tinyNut(0,-4);
   b(19,-16,2,17,ink);e(20,-15+sin(beat),6,2,ink);e(20,-16+sin(beat),6,1,honey)
 })
}


// Touchable bounds follow the object, leaving the floor and empty wall for walking.
function pieceHit(k,dx,dy){
 const [w,top,bottom=4]=({
  preserves:[19,47],breadTin:[18,35],rootBins:[19,43],counter:[20,39],stove:[20,44],spices:[20,42],supper:[20,32],mat:[20,23],weights:[19,28],float:[19,37],towels:[19,40],safe:[19,36],diary:[18,37],christmas:[19,54],skyline:[20,46,17],quilt:[19,46,11],globe:[15,36],flowers:[16,36],lava:[12,41],
  clock:[15,48],sofa:[20,33],basket:[18,25],train:[19,40],mug:[19,34],mush:[18,29],
  bear:[14,26],wheel:[17,42],rocket:[15,39],xylo:[19,23],pot:[14,39],banjo:[17,40],guitar:[17,45],drums:[20,31],goat:[20,41],
  blocks:[18,33],bed:[20,29],light:[14,45],chair:[19,40]
 })[k]||[19,45];
 return abs(dx)<=w&&dy>=bottom&&dy<=top
}
function snackDrawer(r,i){
 panel('The snack drawer','<div class="item">'+ic('pie')+'<div>What sounds good? Everything is baked in small batches. Very small batches.</div></div>'+
   buttons(act('Apple pie','pie',true),act('Cornbread','cornbread'),act('Fresh apple','apple'),act('Rotisserie chicken','chicken'),act('Back','back')),k=>{
    if(k==='back'){inspect(r,i);return}
    const x=floorX(r,i)/TILE,h=activityHog(x,r.y);
    if(!h){toast('Choose a groundhog in Family first.');return}
    closePanel();if(paused)pauseGame();focusId=h.id;gotoRoom(r);sendToActivity(h,x,r.y,k);
    tool();sfx('tap');save()
 })
}
function viewPainting(r,i){
 const v=r.furn[i].v||0;
 panel('Skyline Drive','<canvas id="painting" width="222" height="133" aria-label="A winding ridge road under layers of blue mountains"></canvas><small>'+['October gold','Summer evening','The first stars'][v]+' · Oil on picnic basket</small>'+
   buttons(act('Change scene','season',true),act('Back','back'),act('Done','done')),k=>{
     if(k==='back'){inspect(r,i);return}
     if(k==='done'){closePanel();return}
     r.furn[i].v=(v+1)%3;sfx('tap');save();viewPainting(r,i)
   });
 paint($('painting'),()=>at(111,66,()=>ridgePainting(110,65,v)))
}
function ridgePainting(w,h,v){
 v=v%3;
 box(-w,-h,w*2+1,h*2+1,ink,2);b(1-w,1-h,w*2-1,h*2-1,'#d48232');
 b(2-w,2-h,w*2-3,h*2-3,'#ffcc66');
 const m=w>30?6:3,W=w-m,H=h-m;
 b(-W-1,-H-1,2*W+3,2*H+3,'#5d352e');
 b(-W,-H,2*W+1,H*2+1,grad(-H,H*1.25,[['#4f9ac6','#ffeab5'],['#bd6381','#ffce85'],['#182052','#7b8ac4']][v]));
 const r=rng(441);
 if(v===2)for(let i=0;i<W;i++)p(r.n(-W,W),r.n(-H,0),white);
 e(W*.44,-H*.5,H*.28,H*.28,v===2?'#ffeaa7':'#ffec99');
 const layers=[['#779cc1','#456c9e','#315478','#883e2b'],['#8e6f9a','#64567c','#494875','#234940'],['#495289','#343f70','#25305d','#1b2936']][v];
 for(let i=0;i<4;i++)for(let x=-W;x<=W;x++){
   let a=x/W;
   const y=round(H*(-.22+.23*i+.145*sin(a*4.6+i*3)+.072*cos(a*12+i*4)+.031*sin(a*29+i)));
   b(x,y,1,H-y+1,layers[i]);
   if(i===3&&x%2===0)b(x,y-H*.06,1,H*.12,layers[3])
 }
 const colors=[['#a3321c','#f07224','#ffd44a'],['#215033','#699d45','#b4bc45'],['#192542','#34506a','#567078']][v];
 for(let j=0;j<5;j++){
   const y=H*(.32+j*.145),sz=max(1,round(H*(.064+j*.017)));
   for(let x=-W+sz;x<W-sz;x+=max(1,sz)){
     let u=r.n(-sz,0);
     e(x,y+u,sz,sz,colors[r.n(0,1)]);e(x-1,y+u-sz*.45,sz*.65,sz*.54,colors[r.n(0,2)])
   }
 }
 for(let y=round(.12*H);y<=H;y++){
   const z=(y/H-.12)/.88,u=W*(.29*sin(z*6.2)+z*.3-.08),d=max(1,round(W*(.017+.105*z)));
   b(u-d-1,y,d*2+3,1,v===2?'#63889a':'#ffdf94');b(u-d,y,d*2+1,1,'#4b4250');
   if(y%max(2,round(H*.12))<max(1,H*.06))b(u,y,1,1,'#ffda7b')
 }
 if(w>30){
   for(let s of [-1,1])for(let j=0;j<4;j++){
      const x=s*(W-9-j*10),height=(37-j*8)+r.n(4,13);
      b(x-1,H-height,3,height,'#351e31');
      for(let k=0;k<4;k++){const a=H-height+6*k;poly([x-9,a+14,x,a-5,x+9,a+14],'#182c35')}
   }
   for(let j=0;j<3;j++){
     let x=-62+j*13,y=-36-5*sin(j*3);path([x-5,y-2,x,y,x+4,y-3],layers[2])
   }
 }
 b(2-w,2-h,w*2-4,1,'#ffeab0')
}
function teddy(){
 for(let s of [-1,1]){
   e(s*7,-18,4,4,ink);e(s*7,-18,3,3,'#cd763a');e(s*7,-18,2,2,'#f3a658');
   e(s*8,-8,4,4,ink);e(s*8,-8,3,3,'#c8854d')
 }
 e(0,-7,7,7,ink);e(0,-7,6,6,'#c67937');
 for(let s of [-1,1]){e(s*6,-3,4,3,ink);e(s*6,-3,3,2,'#eea761')}
 e(0,-14,9,8,ink);e(0,-14,8,7,'#d58640');
 for(let x of [-4,4]){
   box(x-4,-20,8,8,ink,2);box(x-3,-19,6,6,'#f9ce89',2);
   b(x-2,-17,3,3,ink);p(x-2,-17,white);b(x,-19,2,1,white)
 }
 b(-1,-17,2,1,ink);b(-9,-18,2,1,ink);b(7,-18,2,1,ink)
 e(0,-12,4,3,'#ffe0a4');b(-1,-14,3,2,ink);p(0,-12,ink);
 b(-5,-8,11,3,'#b32924');b(-2,-9,4,4,'#ef4334');b(-1,-8,2,2,white)
}
function decorSprite(k,v,t,use){
 const rim='#7e3826',cream='#ffe2a4',aqua='#45ded0';
 const palette=['#eb3e29','#ff9e28','#ffd844','#87c446','#39aea3','#2684cb','#9665bc','#e67181'];
 if(k==='pie'){
   box(-18,-42,37,43,ink,2);b(-16,-39,33,36,'#593121');board(-19,-43,39,5);
   for(let j=0;j<3;j++){
     let u=-10+10*j;e(u,-32,5,5,'#226f79');e(u,-32,4,4,white);e(u,-32,2,2,j%2?'#e7824a':'#80cac4')
   }
   board(-17,-28,35,4);
   e(-5,-18,10,3,'#c14227');b(-14,-21,19,3,'#feb950');
   for(let i=-11;i<=1;i+=4)l(i,-22,i+2,-19,cream);
   e(10,-20,5,5,ink);e(10,-20,4,4,'#e83721');leaf(10,-23,1);p(8,-21,white);
   board(-18,-17,37,5);b(-16,-12,33,10,'#83351f');
   for(let i of [-15,1]){
     box(i,-12,15,10,'#cc6e33');b(i+2,-10,11,6,'#ae4921');b(i+5,-9,5,2,honey)
   }
 }
 if(k==='sofa'){
   box(-17,-30,35,28,ink,4);box(-15,-28,31,20,'#167273',3);
   for(let s of [-1,1]){
     box(s*7-6,-27,13,13,'#259d96',2);b(s*7-4,-26,9,2,'#67c9a2');b(s*7-1,-21,2,2,'#126058');
     box(s*16-4,-18,9,17,ink,2);box(s*16-3,-17,7,13,'#218a83',2);b(s*16-2,-16,5,2,aqua);b(s*14-3,-3,6,4,ink)
   }
   box(-13,-13,27,10,ink);box(-12,-12,25,8,'#21a093');b(-11,-11,23,2,'#5cd3c2');
   poly([3,-15,6,-24,14,-21,11,-13],ink);poly([4,-15,7,-23,13,-21,10,-14],honey);b(8,-19,2,2,white)
 }
 if(k==='bear')teddy();
 if(k==='blocks'){
   const heights=[[3,2,1,2],[2,3,3,1],[1,2,2,3]][v];
   for(let i=0;i<4;i++)for(let j=0;j<heights[i];j++){
     const x=-18+9*i,y=-9-j*9,f=palette[(i*2+j+v)%8];
     box(x,y,10,10,ink);b(x+1,y+1,8,8,f);b(x+2,y+1,6,1,'#fff7c5aa');b(x+2,y+7,6,1,'#49201055');
     if(j===2)poly([x,y,x+4,y-5,x+9,y],honey);
     if((j+i+v)%2)star(x+5,y+5,cream,1)
   }
 }
 if(k==='rocket'){
   board(-14,-4,29,5);
   at(0,use?-8-abs(sin(t*3))*10:-3,()=>{
     if(use){
       poly([-6,-3,0,10+sin(t*25)*3,6,-3],'#f57226');poly([-4,-4,0,6,4,-4],honey)
     }
     poly([-13,0,-11,-11,0,-18,11,-11,13,0,0,-4],ink);
     poly([-11,-2,-9,-11,0,-15,9,-11,11,-2,0,-6],'#d52b23');
     box(-8,-26,17,24,ink,4);box(-6,-25,13,21,cream,3);b(-5,-22,3,16,white);
     poly([-9,-23,0,-36,9,-23],ink);poly([-7,-24,0,-34,7,-24],'#ed3922');b(0,-31,2,3,'#ff9050');
     e(0,-17,5,5,ink);e(0,-17,4,4,'#1a8bac');b(-2,-19,3,2,white);b(-6,-8,13,3,'#eb4026')
   })
 }
 if(k==='wheel'){
   board(-10,-5,21,6);board(-2,-28,5,25);
   for(let j=0;j<4;j++){
     let a=j*TAU/4+(use?t*8:v*.4);
     const pt=(n,r)=>[cos(a+n)*r,-26+sin(a+n)*r];
     poly([0,-26,...pt(.25,16),...pt(1,15),...pt(1.38,8)],ink);
     poly([0,-26,...pt(.33,15),...pt(1,14),...pt(1.28,7)],palette[j*2]);l(0,-26,...pt(.85,13),'#fff9d695')
   }
   e(0,-26,3,3,ink);e(0,-26,2,2,honey)
 }
 if(k==='xylo'){
   board(-18,-9,37,6);
   for(let j=0;j<8;j++){
     const x=j*4-16,y=-15+j-(use&&fl(t*7)%8===j?4:0);
     box(x-1,y-1,6,4-y,ink);b(x,y,4,1-y,palette[j]);b(x,y,3,1,white);p(x+1,y+3,ink)
   }
   for(let s of [-1,1]){l(s*4,-5,s*12,-19-(use?4*s*sin(t*19):0),ink,2);e(s*12,-19-(use?4*s*sin(t*19):0),3,3,ink);e(s*12,-19-(use?4*s*sin(t*19):0),2,2,cream)}
 }
 if(k==='skyline')at(0,-30,()=>ridgePainting(19,13,v));
 if(k==='quilt'){
   board(-18,-43,37,4);b(-16,-39,33,28,ink);b(-15,-38,31,26,cream);
   for(let i=0;i<5;i++)for(let j=0;j<4;j++){
     const x=-15+i*6,y=-38+j*6;
     b(x,y,6,6,palette[(v*2+((i+j)%2)*4+1)%8]);
     poly([x+3,y,x+6,y+3,x+3,y+6,x,y+3],(i+j)%2?white:palette[v*2])
   }
   for(let j=-15;j<16;j+=3)b(j,-12,1,3,cream)
 }
 if(k==='flowers'){
   box(-10,-18,21,18,ink,4);box(-8,-16,17,14,'#327c88',3);b(-7,-13,15,4,aqua);b(-5,-14,2,8,white);
   for(let i=-2;i<=2;i++){
     const x=i*6,y=-28+abs(i)*3;
     l(0,-16,x,y,'#396d2b',2);leaf(x,y+4,i<0?-1:1);
     e(x,y,5,5,ink);e(x,y,4,4,[white,'#ff94c2','#ffe248'][v]);e(x,y,2,2,['#f2a12d','#ae3a50','#bc4521'][v])
   }
 }
 if(k==='globe'){
   e(0,-20,15,15,ink);e(0,-20,13,13,'#428eb4');e(0,-18,11,10,'#235379');
   e(0,-13,10,4,white);b(-6,-19,13,6,rim);poly([-9,-18,0,-26,9,-18],white);b(-2,-17,5,4,honey);
   for(let j=0;j<(use?34:8);j++){
     const x=j*31%21-10,y=(j*37+t*(use?20:3))%21-10;if(x*x+y*y<146)p(x,-20+y,white)
   }
   b(-10,-26,2,5,'#adebff');board(-12,-8,25,8);b(-7,-5,15,2,honey)
 }
 if(k==='lava'){
   const color=['#ff7461','#86fbba','#ffdb61'][v];
   poly([-5,-37,-11,-11,11,-11,5,-37],ink);poly([-4,-36,-9,-12,9,-12,4,-36],['#85224e','#0d5357','#a2481b'][v]);
   for(let j=0;j<4;j++)e(sin(t+j*1.8)*3,-24+8*sin(t*1.05+j*1.6),2+j%2,3,color);
   glow(0,-23,20,color+'44');box(-6,-39,13,6,ink);b(-5,-38,11,3,'#b28c77');
   box(-10,-12,21,13,ink,2);b(-8,-10,17,9,'#775164');b(-7,-9,15,2,'#daa072');p(0,-5,color)
 }
}

