// Layered ridgelines, a red-brick hilltop and a small market stall.
const STALL=258, CUSTOMER=11;
// The hill, house, lights and hover target share a single world position.
const MONTICELLO_X=-60;
function mountain(x0,x1){
  // Stagger the peaks behind the meadow. Leave a saddle around the dome.
  const hills=[
    [119,'#94b9d9','#c3d8e6'],[47,'#73a0c9','#a6cbe0'],[122,'#5088af','#78acc5'],
    [21,'#3b7492','#50959f'],[-12,'#306f6a','#3c896d']
  ];
  for(const [j,[shift,crest,foot]] of hills.entries()){
    const haze=grad(-88+j*9,35,[crest,foot]);
    for(let x=x0;x<x1;x++){
      const u=x+247*j-shift;
      let v=round(-63+j*8+sin(u*.023)*8+cos(u*.045)*3+sin(u*.013)*6+sin(u*.109)*1.6+sin(u*.27)*.7);
      if(j===0)v+=round(-3+9*Math.exp(-(((x-MONTICELLO_X)/36)**2))-13*Math.exp(-(((x+136)/36)**2)));
      b(x,v,1,-v+5,haze);
      // Long bands of mist and overlapping stands of trees on the nearer slopes.
      if(j<3){
        const y=v+6+sin(u*.065)*4+cos(u*.17)*1.5;
        b(x,y,1,20,'#d4e9ef24');
        if(sin(u*.18)+cos(u*.078)>.65)b(x,y-2,1,1,'#dbeff334')
      }else{
        const h=round(1.4+sin(u*1.82)*.65+cos(u*.55)*.7+sin(u*.23)*1.2);
        if(h>0)b(x,v-h,1,h,haze);
        b(x,v+3+sin(u*.12)*2,1,16,'#163d631c')
      }
    }
  }
  if(x0<310&&x1>0)carterMountain(x0,x1);
  // White portico and octagonal dome in the distance.
  for(let x=x0;x<x1;x++){
    let z=x-MONTICELLO_X,top=round(-13-32*Math.exp(-((z/121)**2))+sin(z*.08)*min(3,abs(z/26))*.5);
    b(x,top,1,50,'#577b3d');b(x,top,1,4,'#b5d35d');b(x,top+4,1,4,'#91bc4d');
    if(abs(z)<100)b(x,top+8,1,8,'#779e3f')
  }
  let r=rng(442);
  for(let i=0;i<102;i++){
    const z=r.n(-192,173),x=MONTICELLO_X+z;
    if(abs(z)<47)continue;
    let y=-10-31*Math.exp(-((z/121)**2))+r.n(-4,5);
    let f=r.pick(['#336b4d','#377751','#407f4a','#528b44']);
    e(x,y,6,6,f);e(x-1,y-4,4,4,r.pick(['#5a9348','#72a342','#99b848']))
  }
  at(MONTICELLO_X,-45,()=>{
    const cream='#fff0cd',gray='#515a69',d='#655045',brick='#b96545';
    for(let j of [-1,1])at(0,0,()=>{
      b(15,-12,27,13,d);b(16,-11,25,11,brick);
      b(21,-20,4,8,'#915047');b(20,-21,6,2,'#79453d');b(33,-18,4,6,'#975039');b(32,-19,6,2,'#77483b');
      poly([12,-16,33,-16,43,-12,12,-12],gray);b(13,-12,30,2,cream);
      for(let i of [19,27,35]){b(i,-9,4,8,cream);b(i+1,-8,2,6,'#39465b');b(i+1,-6,2,1,'#acbfcc')}
      b(15,0,29,2,'#f4e2bd')
    },j);
    e(0,-21,13,10,'#535664');e(-1,-21,11,9,'#88929e');b(-1,-32,3,2,'#495564');
    path([-6,-21,-5,-26,-2,-30],cream);path([5,-21,4,-27,1,-30],gray);
    b(-13,-24,27,7,'#9a563f');b(-14,-24,29,2,cream);
    for(let i of [-10,-2,6]){box(i,-22,5,5,cream);b(i+1,-21,3,3,'#434d5c')}
    b(-17,-15,35,16,'#894938');b(-14,-13,29,13,brick);
    for(let j of [-11,-3,6]){box(j,-10,6,11,cream);b(j+1,-9,4,10,'#4c4645')}
    for(let j of [-16,-7,5,14]){b(j,-13,4,15,'#d5b597');b(j,-13,3,14,'#fff6d8');b(j-1,-13,6,2,cream);b(j-1,0,6,1,cream)}
    poly([-20,-13,0,-22,20,-13],d);poly([-18,-13,0,-21,18,-13],cream);poly([-13,-14,0,-19,13,-14],'#bb7d61');
    b(-19,-14,39,2,cream);e(0,-16,2,2,cream);p(0,-16,d);
    for(let i=0;i<3;i++)b(-19-i,i*2+1,39+i*2,2,i===1?'#cfab84':cream);
    for(let i=0;i<6;i++)b(-6-i*2,7+i,9,1,'#eac575')
  });
  for(let i=0;i<24;i++){
    const u=MONTICELLO_X+r.n(-87,83);e(u,-25+r.n(-5,5),9,6,r.pick(['#558c30','#4b873d','#6fa334']))
  }
}
// The flag moves independently of the cached roof and the day/night wash.
// Keep the pole inside the hilltop's touch bounds and below the top HUD.
let flagLift=0;
function toggleMonticello(){
 G.flagRaised=!G.flagRaised;
 save()
}
function drawMonticelloFlag(dusk){
 if(!onScreen(MONTICELLO_X+30,-61,32))return;
 const raised=flagLift*flagLift*(3-2*flagLift);
 const mast=MONTICELLO_X+22;
 const reel=-45-30*raised;
 at(mast,0,()=>{
   b(-1,-76,3,33,dusk>.55?'#383146':'#635150');
   b(0,-76,1,33,dusk>.55?'#dfbd86':'#fff4cd');
   b(-2,-45,5,3,'#53424a');b(-2,-45,5,1,'#dcaa66');
   e(0,-77,2,2,'#66432d');e(0,-77,1,1,light);p(0,-78,white);
   if(raised<=0)return;
   const wind=time*3.1;
   const unfurl=min(1,raised*1.55);
   const width=round(25*unfurl);
   const height=min(13,round(30*raised));
   if(!width||!height)return;
   // Each column follows the halyard with a little delay. A second,
   // faster ripple curls the hem. The hoist stays fixed to the pole.
   for(let i=0;i<width;i++){
     const u=i/width,phase=wind-u*5.8;
     const y=round(reel+u*(1.85*sin(phase)+.78*sin(phase*1.8+.4)+1.4*(1-unfurl)));
     const x=i+1;
     const shade=cos(phase-.4)*.75+.25*sin(phase*1.9)-.64*dusk;
     const red=shade>.38?'#f45146':shade>-.45?'#cc293c':'#98243c';
     const cream=shade>.38?'#fff9df':shade>-.45?'#ffefd1':'#ddd2cf';
     b(x,y-1,1,height+2,'#4423389c');
     for(let j=0;j<height;j++){
       const row=fl(j*13/height);
       const canton=i<10&&row<7;
       const stars=row%2===1&&i%3===(row===3?2:1);
       p(x,y+j,canton?(stars?'#fffde6':shade>0?'#274e8a':'#1d3269'):row%2?cream:red)
     }
   }
   b(1,reel,1,height,'#fff3c55c')
 })
}
function ridgeWindows(x,w){
 // A few lit rooms up on the hill, aligned to the windowpanes.
 if(x<MONTICELLO_X+44&&x+w>MONTICELLO_X-44)at(MONTICELLO_X,0,()=>{
   for(const u of [-38,-30,20,36]){
     b(u,-53,2,2,'#ffbf71');b(u,-50,2,3,'#ffde88')
   }
   b(-9,-66,3,2,'#ffd076');b(7,-66,3,2,'#ffbf6b')
 });
 if(x<214&&x+w>150){
   b(172,-78,3,2,'#ffdf8a');
   for(const u of [155,185,191,203])b(u,-69,3,3,'#ffbd63')
 }
}
function dogwood(x,y,size){
 at(x,y,()=>{
  c.scale(size,size);
  const r=rng(seed(x,y));path([0,0,2,-16,-3,-28,-17,-45],dark,5);
  path([2,-17,10,-32,26,-40],dark,3);path([-3,-25,3,-43,9,-52],dark,3);path([3,-6,14,-15,20,-32],dark,3);
  for(let [u,v] of [[-15,-40],[8,-50],[25,-37],[0,-33],[18,-26],[-8,-52]]){
    bush(u,v,14,9,r,['#294f35','#44652e','#6a952f','#8bb943','#bacc54','#d7e980']);
    for(let i=0;i<17;i++){let j=u+r.n(-12,12),k=v+r.n(-10,5),f=r.pick(['#fff2dc','#ffb9b5','#fff4e1','#fff8ed']);b(j-2,k-1,5,3,'#bd7572');b(j-2,k-2,5,2,f);b(j-1,k-3,3,5,f);p(j,k-1,'#e89d29')}
  }
 })
}
function cardinal(x,y,singing=false){
 at(x,y,()=>{
   l(-9,2,-17,6,'#862d27',3);e(-4,-1,7,5,'#792521');e(-4,-2,6,4,'#e13c29');e(0,-6,4,5,'#d12320');
   poly([-4,-7,-5,-13,2,-8],'#df2f25');b(0,-8,4,5,ink);b(3,-7,4,2,honey);p(1,-7,white);e(-6,-2,4,2,'#ac2430');l(-7,-3,-4,-3,'#fe6748');
   if(singing){
     e(1,-3,3,3,'#e84226');b(1,-6,3,3,ink);
     b(3,-8,4,2,honey);b(4,-6,3,1,ink);b(3,-5,3,1,'#f08c1f')
   }
   b(-5,3,1,3,ink);b(-1,3,1,3,ink)
 })
}
function foxFace(blink=false){
 for(let s of [-1,1])at(0,0,()=>{
  poly([5,-5,13,-18,15,-17,14,1],ink);poly([7,-5,13,-15,12,0],'#f47827');poly([9,-4,12,-11,12,-2],'#943832')
 },s);
 e(0,0,15,11,ink);e(0,2,16,9,ink);e(0,0,14,10,'#e36321');e(0,-2,12,7,'#f57f28');
 for(let s of [-1,1])at(0,0,()=>{
   poly([0,7,5,5,14,0,16,3,13,4,15,5,8,10,0,11],'#fff1cf');
   if(!blink){box(4,-3,4,6,ink);b(5,-2,2,2,white)}else path([4,0,5,-1,7,0],ink,2);
   b(5,-6,4,1,'#914423');b(8,3,3,2,'#fa9d70')
 },s);
 e(0,7,6,4,'#fff1cf');path([-4,7,-3,8,-1,8,0,7,1,8,3,8,4,7],dark);
 box(-3,3,7,4,ink);b(-2,4,2,1,'#cc8c78');b(-1,8,3,1,'#db654d')
}
function bramble(x,y,t){
 at(x,y,()=>{
    let sw=round(3*sin(t*2.9));
    e(18,-13,11,9,ink);e(22,-18+sw,8,11,ink);e(18,-14,10,7,'#cc5020');e(22,-17+sw,6,10,'#f0791e');
    poly([17,-22+sw,17,-29+sw,29,-34+sw,30,-21+sw,25,-17+sw],ink);
    poly([19,-21+sw,19,-28+sw,28,-31+sw,28,-21+sw,25,-19+sw],white);
    box(-11,-22,23,22,ink,3);b(-8,-21,17,16,'#ec7026');b(-4,-19,9,14,white);
    box(-11,-19,8,14,'#227267');box(5,-19,7,14,'#165451');b(-8,-13,3,2,honey);b(6,-13,3,2,honey);
    let wave=sin(t*1.9)>.03?1:0;
    at(-14-wave*3,-13-wave*(6+2*sin(t*13)),()=>{e(0,0,4,5,ink);e(0,0,3,4,'#763623');b(-2,-3,4,2,'#e76a22')});
    e(11,-9,4,5,ink);e(11,-9,3,4,'#804128');
    at(0,-28+sin(t*3)*.8,()=>foxFace((t%3.7)>3.52));
    poly([-7,-18,-5,-12,0,-15,6,-12,7,-18,0,-16],'#61c3aa');b(-1,-17,3,3,honey)
 })
}
function stall(){
 at(STALL,0,()=>{
    e(2,-2,53,4,'#34262375');
    for(let s of [-1,1]){timber(s*38,-56,56);board(s*38-6,-59,14,6)}
    board(-42,-54,85,7);
    poly([-48,-48,-34,-63,34,-63,48,-48,48,-43,-48,-43],ink);
    for(let j=-5;j<5;j++){
       let a=j*9,d=j%2?'#207165':'#eaa742',f=j%2?'#38a895':'#fff0af';
       poly([round(j*6.6),-61,round((j+1)*6.6),-61,a+9,-49,a,-49],f);
       box(a,-50,10,10,ink,2);box(a+1,-50,8,8,d,2);b(a+1,-50,8,5,f);b(a+2,-49,5,1,j%2?'#70d6b4':white)
    }
    board(-22,-69,45,15);
    b(-19,-67,39,11,'#71391e');
    // Lettered sign with hand-painted block type
    sprite(-15,-65,['.ffff..ff..ff..ffff..fffff.','ff.....ff..ff.ff..ff.ff..ff','ff.....ff..ff.ff..ff.ff..ff','.ffff..ffffff.ff..ff.fffff.','....ff.ff..ff.ff..ff.ff....','....ff.ff..ff.ff..ff.ff....','fffff..ff..ff..ffff..ff....'],{f:light});
    leaf(-23,-65,-1);leaf(22,-65,1);
    lantern(-36,-46,7);
    at(-29,-4,()=>{c.scale(.69,.69);vegetableBox(0,0)});
    at(31,-2,()=>{c.scale(.69,.69);shard(4,-1,1,.2);shard(-1,0,.7,-.3)});
    board(-27,-10,51,11);board(-29,-13,54,5);jar(-20,-13,0);
    at(17,-14,()=>{c.scale(.71,.71);itemAcorn(0,-7)});
    heart(0,-6)
 })
}
function roadSign(){
 at(-161,1,()=>{
    b(-3,-28,6,29,ink);b(-2,-26,3,27,'#bf783b');
    board(-32,-31,65,16);b(-30,-28,61,10,'#3b6750');
    let glyphs=['.111.1.1...1.111.1....1....111.','1....1.1...1..1..1....1....1...','1......1...1..1..1....1....111.','1.......1.1...1..1....1....1...','.111.....1...111.1111.1111.111.'];
    at(-24,-27,()=>{c.scale(1.55,1.55);sprite(0,0,glyphs,{1:light})});
    leaf(5,-3,1)
 })
}
function surfaceArt(){
 roadSign();stall()
}
function onTrail(x){return -2+gline(x)}
function merchantHit(u,v){return abs(u-STALL)<48&&v<=7&&v>=-71}
function drawVisitors(){
 if(view.y>10)return;
 if(onScreen(STALL,0,85)){
    at(STALL-4,-2,()=>{bramble(0,0,time);board(-15,-11,31,7);b(-13,-4,26,4,'#9e5427');heart(0,-6)});
    glow(STALL-36,-27,23,'#ffae3236');
    if(sin(time*4.2)>.16)star(STALL+29,-18,white,2)
 }
 for(let x=-115;x<=BANK;x+=10){
    if(x===15||beyondHome(x*TILE)||G.harvested.includes(x)||!onScreen(x*TILE,0))continue;
    let u=x*TILE,v=onTrail(u)-6;
    e(u,v+1,6,6,ink);e(u,v+1,5,5,'#cc3225');e(u-2,v,3,4,'#ff5628');b(u-3,v-2,2,2,white);b(u-1,v-8,2,5,ink);leaf(u,v-6,1);if(sin(time*3+x)>.45)star(u+6,v-7,light,1)
 }
}


// Neighbors along the hillside path.
const BANK=110,VEVERKA=-13;
const walks=[
 [-117,'To Shenandoah',"This way to the mountains... but it's too far to walk for these fluffy little legs. If only we had a car.",shenandoah,54,52],
 [-91,'Crozet depot','The conductor accepts acorns, but Pip prefers to drive – to feel the wind in his fur.',depot,68,70],
 [-32,'The Rotunda','Thomas would like a library card.',rotunda,67,85],
 [36,'Apple Stand','Fresh apples from Carter Mountain. Homer counted the apples. Twice.',appleStand,82,89],
 [64,'Michie Tavern','The cornbread is still warm. Pip knows the shortest route to the kitchen.',tavern,87,84],
 [91,'Acorn Sauna','A cedar hideaway by the river. Towels provided. Please leave all acorns outside.',sauna,57,77],
 [99,'Riversong Cafe','The barista serves one size. The cup is tiny. The beans have other ideas.',cafe,68,82],
 [BANK,'Rivanna River','The path ends at the riverbank. Pip spotted a duck in a very small hat.',riverSign,73,48]
];
const signHit=(x,y)=>abs(x+161)<33&&y>-51&&y<1;
const nearWalk=(x,d)=>x>BANK*TILE||walks.some(([u])=>abs(u*TILE-x)<d);
function walkMenu(){
  let list=walks.map(([x,name,quip],i)=>{
    const visited=G.sights.includes(x);
    return '<div class="row">'+ic(visited?'heart':'gem')+'<div><h2>'+name+'</h2><small>'+(visited?quip:abs(x)+' steps '+(x<0?'west':'east')+' of home')+'</small></div>'+act(visited?'Visit':'Walk','w'+i,!visited)+'</div>'
  }).join('');
  panel('Scenic walks','<p>Each new stop is worth two gems. Tap a landmark to revisit its story.</p>'+list+buttons(act('Walk home','home'),act('Visit Bramble','shop')),key=>{
     if(key==='shop'){closePanel();visitShop();return}
     if(key==='home'){takeWalk(null);return}
     const stop=walks[+key.slice(1)];
     if(G.sights.includes(stop[0]))visitLandmark(stop);
     else takeWalk(stop)
  })
}
function appleStand(){
 for(let s of [-1,1]){
   let a=s*61;box(a-4,-43,10,42,'#602e24');b(a-2,-40,4,40,'#a35629');
   for(let i of [-1,1,0]){
     let u=a+i*13,v=-44+abs(i)*8;
     e(u,v,17,18,'#344b24');e(u,v-2,15,16,'#53812b');e(u-2,v-7,13,12,'#76a92c');e(u,v-10,10,8,'#a1c432');
     for(let j=0;j<4;j++){let x=u+sin(i*4+j*16)*11,y=v+cos(j*5)*10;e(x,y,3,3,'#90251b');e(x,y-1,2,2,'#f14321');p(x-1,y-2,white)}
   }
   b(s*31-3,-46,6,45,ink);b(s*31-2,-45,3,45,'#c87b32')
 }
 for(let j=-4;j<4;j++){
   let u=10*j,cl=j%2?'#ce3520':'#fff3bb';
   poly([u,-36,u+10,-36,(u+10)*.8,-52,u*.8,-52],cl);
   e(u+5,-36,5,5,ink);e(u+5,-37,5,5,cl);b(u,-38,10,3,cl)
 }
 board(-34,-54,69,4);appleBoard();board(-36,-19,73);box(-34,-15,69,15,ink);b(-32,-14,65,13,'#964522');
 for(let j=-2;j<=2;j++){let x=j*13;for(let i=0;i<3;i++){
   e(x+4*i-5,-21-i%2*4,4,4,'#6d201c');e(x+4*i-5,-22-i%2*4,3,3,i===1?'#accc36':'#f44821');p(x+4*i-6,-24-i%2*4,white)
 }box(x-5,-13,12,11,'#c57237');b(x-5,-13,12,2,honey)}
}
function rotunda(){
  const f='#fff2d0';
  b(-69,-22,139,19,'#844036');b(-69,-24,139,3,f);
  for(let x=-66;x<67;x+=9){b(x,-21,3,17,f);b(x+4,-17,3,10,'#3a3844')}
  e(0,-46,33,27,'#543840');e(0,-45,32,26,'#dfd8c2');e(-6,-48,24,22,'#fcf3d8');
  for(let s of [-1,1])at(0,0,()=>{
    path([8,-69,16,-61,22,-46],'#a8a899',1);b(28,-39,6,33,'#853a27');
    b(30,-32,2,5,'#f5daaa');b(30,-19,2,5,'#f5daaa')
  },s);
  b(-8,-72,17,3,'#d1c3a3');b(-4,-74,9,2,f);b(-34,-49,69,4,'#ffefc9');
  b(-31,-45,63,40,'#a64b31');
  for(let j=-2;j<3;j++){
    let u=j*10;b(u-3,-27,6,19,'#532e30');b(u-2,-26,4,12,'#6b95a6');b(u-2,-21,4,1,f)
  }
  for(let u=-25;u<26;u+=10){box(u-2,-35,5,29,'#d2b69c');b(u-2,-35,4,29,f);box(u-3,-35,7,3,f);box(u-3,-10,7,3,f)}
  poly([-35,-37,0,-53,35,-37],ink);poly([-33,-37,0,-51,33,-37],f);poly([-24,-39,0,-49,24,-39],'#d8b894');
  b(-34,-37,69,3,f);e(0,-43,5,5,'#ca8d49');e(0,-43,3,3,f);l(0,-46,0,-43,dark);l(0,-43,2,-42,dark);
  for(let j=0;j<4;j++){b(-30-3*j,-8+2*j,61+6*j,3,'#bfa388');b(-30-3*j,-8+2*j,61+6*j,1,f)}
}
function depot(){
 box(-60,-42,120,42,ink);b(-58,-41,116,40,'#b34224');
 for(let y=-40;y<0;y+=4)b(-58,y,116,1,'#dc6538');
 for(let x of [-46,8,31]){
   box(x,-31,17,19,'#ffedbf');b(x+2,-29,13,15,'#274554');
   b(x+3,-29,11,6,'#6fb0c1');b(x+8,-30,1,18,white);b(x+1,-23,15,1,white)
 }
 b(-25,-30,24,30,white);b(-23,-28,20,28,'#654438');b(-21,-26,16,11,'#ffb740');p(-6,-10,light);
 poly([-69,-38,-53,-54,54,-54,69,-38],'#312633');
 for(let j=0;j<4;j++)b(-51-j*4,-53+j*3,103+j*8,2,'#46616a');
 board(-69,-39,138);
 box(-1,-64,18,23,ink);b(1,-63,14,20,'#c04922');b(4,-62,8,8,'#86372a');
 poly([-6,-62,8,-74,22,-62],ink);b(-4,-63,25,2,'#548696');
 e(8,-52,8,8,ink);e(8,-52,7,7,white);l(8,-57,8,-52,dark,1);l(8,-52,12,-51,dark,1);
 for(let j of [-1,1]){board(54*j-2,-39,5,38);lantern(37*j,-35,4)}
 board(-67,-4,134);at(65,-4,()=>{box(-10,-12,22,13,ink);b(-9,-11,20,11,'#bc7328');b(-5,-15,12,4,ink);b(-3,-14,8,2,light);b(-6,-11,3,11,honey);b(4,-11,3,11,honey)})
}
function walkSights(lo,hi){
 walks.forEach(([u,name,quip,draw])=>{let x=u*TILE;if(u!==BANK&&x>lo-115&&x<hi+115)at(x,-3,draw)})
}

// The ridge has its own visibility bounds, independent of the tunnels.
// The initial clearing includes both full tree crowns.
const clearing={left:-356,right:416};
const horizon={...clearing};
function resetSkyline(){
  flagLift=G.flagRaised?1:0;
  Object.assign(horizon,clearing);
  for(const x of G.trail)extendSkyline(x)
}
function extendSkyline(x){
  horizon.left=min(horizon.left,(x-6)*TILE);
  horizon.right=x>=BANK-1?R:max(horizon.right,(x+6)*TILE)
}
// A player can find the parking spot before walking west. Open a small
// clearing around it without crediting every stop along the route.
function roadsideEdge(){return G.carParked||placingCar()?carBayX+114:L}
function beyondHome(x){return (x<horizon.left&&(x<=L||x>roadsideEdge()))||x>horizon.right}
let ridgeVeil;
function makeRidgeVeil(){
 // Opaque illustrated mist blocks actual scenery, including the far skyline.
 const layer=canvas(R-L,215);
 paint(layer,()=>{
    c.translate(-L,205);
    b(L,-205,R-L,55,grad(-205,55,['#9fc3d600','#9fc3d62a','#9fc3d687','#9fc3d6']));
    b(L,-150,R-L,160,grad(-148,156,['#9fc3d6','#aabbd4','#8d95bd','#7876a0','#514762','#302238']));
    for(let n=0;n<4;n++){
      const r=rng(seed(421,n,33)),base=-95+n*28;
      const col=['#cbd7df4f','#d5daeb57','#b8bfdd48','#c5c5df30'][n];
      for(let i=L-55;i<R+65;i+=r.n(30,68)){
        let y=base+sin(i*.024+n)*9+r.n(-8,8);
        let f=r.n(17,61);
        e(i,y,f,r.n(2,6),col);e(i-6,y-3,fl(f*.4),r.n(3,8),col);
        if(r()<.6)b(i-4,y+7,r.n(17,36),1,col)
      }
    }
    for(let x=L;x<R;x++){
      let z=round(3*sin(x/42)+3*cos(x/16)+sin(x/7));
      b(x,-17+z,1,27-z,'#5048665a');b(x,-8+round(z*.75),1,18-round(z*.75),'#3b304e88');
      b(x,round(z*.5),1,10-round(z*.5),'#302238c9')
    }
    const r=rng(182);
    for(let j=0;j<350;j++){
      let x=r.n(L,R),y=r.n(-143,-11);
      b(x,y,r.n(1,3),1,'#e5e7ff77')
    }
 });
 return layer
}
function drawRidgeVeil(x,y,w){
 if(y>9||x>=horizon.left&&x+w<=horizon.right)return;
 ridgeVeil??=makeRidgeVeil();
 for(const dir of [-1,1]){
   const edge=dir<0?horizon.left:horizon.right;
   if(dir<0?x>=edge:x+w<=edge)continue;
   const far=dir<0?roadsideEdge():R;
   if(dir<0&&(far>=edge||x+w<far))continue;
   for(let j=0;j<5;j++){
     c.save();c.beginPath();
     const clearing=dir<0&&far>L;
     c.moveTo(clearing?far+j*8:far,-205);
     for(let row=-205;row<=12;row+=2){
       const drift=9+4*sin(row*.125+dir)+3*cos(row*.197)+sin(row*.32);
       c.lineTo(edge+dir*round(drift+j*13),row);
     }
     if(clearing){
       for(let row=12;row>=-205;row-=2)c.lineTo(far+j*8+round(5*sin(row*.13)+3*cos(row*.24)),row)
     }else c.lineTo(far,12);
     c.closePath();c.clip();c.globalAlpha=[.12,.23,.41,.66,1][j];
     c.drawImage(ridgeVeil,L,-205);c.restore()
   }
   // A fixed glint at the edge invites the next walk.
   let u=edge+dir*78;
   if(u>L+17&&u<R-17&&(dir>0||u>far+35)&&u>=x-15&&u<=x+w+15){
     at(u,-38+sin(time*1.3)*1.5,()=>{
       e(0,0,10,10,'#514971ad');e(0,-1,9,9,'#847eaaa6');
       sprite(-4,-7,['..11111..','.1111111.','.11...11.','......11.','.....111.','...1111..','...11....','...11....','.........','...11....','...11....'],{1:'#f4e6c6'})
     })
   }
 }
}

// One stable meadow population, generated in world coordinates.
// Stars live behind this layer, so only fireflies can drift over the leaves.
const meadowLife=(()=>{
 const r=rng(41085),m=[];
 for(let i=L;i<R;i+=32){
   m.push({x:i+r.n(1,29),y:-r.n(10,42),phase:r()*TAU,rate:.52+r()*.9,
           dx:r.n(6,17),dy:r.n(3,8),starX:i+r.n(0,30),starY:-r.n(72,145),moth:r()<.34})
 }
 return m
})();
function insectPosition(f,t){
 const a=f.phase+t*f.rate;
 return [round(f.x+f.dx*sin(a*.78)+5*cos(a*1.8)),round(f.y+f.dy*cos(a*1.2)+3*sin(a*2.3))]
}
function meadowLights(x,w,dusk){
 c.save();
 for(let f of meadowLife){
   if(f.x<x-42||f.x>x+w+42)continue;
   const [u,v]=insectPosition(f,time);
   if(beyondHome(u))continue;
   const pulse=.5+.5*sin(3*f.phase+time*(1.8+f.rate));
   if(f.moth&&dusk<1){
     c.globalAlpha=.92*(1-dusk);
     const a=1+fl(1.3+sin(time*12+f.phase));
     e(u-a,v-1,a,2,'#fffaaf');e(u+a,v-1,a,2,'#fff8e7');b(u,v-1,1,3,'#674236')
   }
   if(dusk>0){
      c.globalAlpha=dusk*(.15+.85*pulse*pulse);
      glow(u,v,7+6*pulse,'#d8ff4688');
      e(u,v,2,2,'#e5fa6b7d');b(u,v,2,2,'#f6ff82');p(u,v,white)
   }
 }
 c.restore()
}
