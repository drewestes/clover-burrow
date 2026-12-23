function appleBoard(){
 box(-45,-81,91,30,ink,3);box(-44,-80,89,27,'#ffbd5b',2);
 box(-42,-79,85,25,'#793324',2);
 c.save();c.textAlign='center';c.textBaseline='middle';
 c.font='15px Clover,monospace';c.fillStyle=light;c.fillText('Apples',0,-72,66);
 c.font='8px Rounded,sans-serif';c.fillStyle='#fff3c8';c.fillText('from Carter Mountain',0,-59,79);c.restore();
 for(let s of [-1,1]){let x=s*33;e(x,-71,4,4,'#4b2321');e(x,-71,3,3,'#ef4529');p(x-1,-72,white);leaf(x,-74,s)}
}
function sauna(){
 // Cedar staves, brass bands, a shingled cap and a glowing round window.
 b(28,-64,10,34,ink);b(30,-63,6,33,'#885141');box(26,-66,14,6,ink);b(27,-65,12,2,'#be8b67');
 box(-46,-39,93,43,ink,5);b(-44,-37,89,39,'#915136');
 for(let j=-43;j<=41;j+=6){b(j,-36,5,37,'#b66533');b(j,-35,1,36,'#de9247')}
 for(let y of [-33,-6]){b(-45,y,91,4,'#61322c');b(-45,y+1,91,1,'#f2ae56')}
 poly([-53,-37,-40,-52,0,-65,41,-52,52,-37],ink);
 poly([-49,-39,-38,-51,0,-62,38,-51,48,-39],'#275252');
 for(let j=-40;j<43;j+=7)l(j,-41,j*.77,-57+abs(j)*.2,'#45736b',2);
 b(-51,-40,102,4,ink);b(-48,-39,97,2,'#c7a45a');
 plaque(0,-46,'Sauna',46,'#7f4023');
 e(0,-23,15,15,ink);b(-15,-23,31,26,ink);b(-13,-24,27,26,'#74382b');
 e(0,-23,12,12,'#cd8048');e(0,-23,10,10,ink);e(0,-23,9,9,'#ea8f36');e(-2,-25,6,5,'#ffe188');b(7,-9,4,3,honey);
 for(let s of [-1,1]){
   let x=s*31;box(x-9,-29,18,19,ink,2);b(x-7,-27,14,15,'#ffda75');
   b(x-7,-22,14,2,'#ab5829');b(x-1,-27,2,15,'#ab5829');glow(x,-21,22,'#ffa82d52')
 }
 board(-20,-2,41,5);at(30,0,()=>{box(-10,-12,20,13,ink);b(-9,-11,18,10,'#bd7334');b(-8,-9,16,2,'#ffcc71');b(-6,-14,13,6,white);b(-5,-12,11,1,'#8ab4a1')})
}
function saunaGuest(h,x,y){
 at(91*TILE,-26,()=>{
   e(0,0,10,10,ink);e(0,0,9,9,'#f6b342');
   c.save();c.beginPath();c.arc(0,0,9,0,TAU);c.clip();
   at(0,14+sin(time*3),()=>{c.scale(.58,.58);hog(h.id,'idle',0,true,true,wearing(h))});
   c.restore();
   for(let i=0;i<3;i++){
     let n=(time*14+i*7)%22;
     e(i*5-5+2*sin(n*.4),-7-n,3,2,'#fff9d896')
   }
 })
}
function afterVisit(h,t){
 if(h.sweat>0){
   for(let j=0;j<3;j++){
     const v=(time*13+j*8)%21,u=(j%2?1:-1)*(13+2*sin(j+time*3));
     e(u,-31+v,2,3,'#2e6076');e(u,-31+v,1,2,'#7decff');p(u,-32+v,white)
   }
   if(!h.sit&&!h.job&&sin(time*2.4)>.12)for(let x of [-5,9]){b(x-3,-31,6,8,skins[h.id][2]);path([x-3,-28,x,-26,x+2,-28],ink,2)}
 }
 if(h.coffee>54&&h.activity!=='mug'){
   const faceShift=h.sit?0:2;
   for(let s of [-1,1]){
     const x=s*7+faceShift,y=-28+(h.sit?2:0);
     e(x,y,6,6,ink);e(x,y,5,5,white);e(x+round(sin(time*32)),y,2,3,h.spicy?'#197fff':ink);p(x-1,y-1,white)
   }
   for(let i of [-1,0,1])l(13*i,-44,16*i,-49+sin(31*time+i)*2,honey,2)
 }
}
function serveChicken(r){
 const x=fixtureX(r)/TILE,h=activityHog(x,r.y);if(!h){toast('Choose a resident first.');return}
 focusId=h.id;gotoRoom(r);if(paused)pauseGame();
 sendToActivity(h,x,r.y,'chicken');tool();save();toast('One rotisserie chicken. One sitting.')
}
function chickenDinner(h,t){
 const bites=fl(t/1.4),lift=max(0,sin((t%1.4)*TAU/1.4-.65));
 e(0,-5,16,5,ink);e(0,-6,15,4,'#f6edce');e(0,-6,12,3,'#62a9ba');
 for(let s of [-1,1]){leaf(8*s,-6,s);e(s*10,-7,2,2,'#ee5e22')}
 if(bites<6){
   const w=11-bites*1.5;
   e(0,-11,w,7,ink);e(0,-11,w-1,6,'#9d451d');e(0,-13,w-2,4,'#e99026');b(-w*.55,-15,w,2,'#ffd573');
   if(!bites){l(8,-12,12,-18,white,2);e(8,-12,4,5,'#b95d1d')}
   at(-11+6*lift,-12-7*lift,()=>{
     l(-4,2,3,-1,white,3);e(2,-2,4,4,'#b95d1e');e(3,-4,3,2,honey);paw(h.id,-6,4)
   });
   if(lift>.6)for(let i=0;i<4;i++)b(3+i*3,-19+((i+t*5)%4)*2,2,2,light)
 }else{heart(0,-45);paw(h.id,-10,-6)}
 paw(h.id,13,-7)
}

const yardGoods={
 chimes:['Wind chimes',[9,4,1],-84,'A brass quartet for the breeze.','Ring'],
 bath:['Birdbath',[8,2,1],82,'A little splash under the dogwoods.','Splash'],
 box:['Flower box',[6,3,0],125,'Planted for the butterflies.','Change blooms']
};
function entranceMenu(){
 let rows='';
 for(let [k,[n,cost,x,desc,verb]] of Object.entries(yardGoods)){
   const owned=!!G.yard[k]?.owned,here=G.yard[k]?.placed;
   rows+='<div class="row">'+ic('yard-'+k)+'<div><h2>'+n+'</h2><small>'+desc+'</small></div>'+act(here?'Visit':owned?'Place':'Add'+pay(cost),k,!here,!owned&&!afford(cost))+'</div>'
 }
 panel('By the entrance',wallet()+'<small>Each piece has a spot outside the front door. You can put it away and bring it back for free.</small>'+rows+buttons(act('Furnish','back')),k=>{
   if(k==='back'){shop();return}
   const [name,cost,x]=yardGoods[k];
   if(!G.yard[k]?.owned){if(!afford(cost))return;adjust(cost);G.yard[k]={owned:true,v:0}}
   const present=G.yard[k].placed;G.yard[k].placed=true;
   closePanel();follow=-1;home();cam.x=x/2;camera();tool();
   if(present){yardMenu(k);return}
   if(paused)pauseGame();playYard(k);burst(x,-20,14,light);save();toast(name+' by the entrance!')
 })
}
function yardMenu(k){
 const [title,,x,desc,verb]=yardGoods[k];
 panel(title,'<div class="item">'+ic('yard-'+k)+'<div>'+desc+'</div></div>'+buttons(act(verb,'use',true),act('Walk here','walk'),act('Put away','store'),act('By the entrance','entrance')),a=>{
   if(a==='entrance'){entranceMenu();return}
   closePanel();
   if(a==='walk'){surfaceWalk(x);return}
   if(a==='store'){G.yard[k].placed=false;save();return}
   if(paused)pauseGame();playYard(k);save()
 })
}
function playYard(k){
 const f=G.yard[k];f.until=G.t+3;
 if(k==='chimes')chimeBreeze();
 else if(k==='box'){f.v=(f.v+1)%3;sfx('reward')}
 else sfx('chirp')
}
function chimeBreeze(){
 if(paused||document.hidden)return;
 const out=effectOutput();if(!out)return;
 for(let j=0;j<4;j++){
   const hz=[659.25,880,987.77,1318.51][(j+fl(time))%4],start=ac.currentTime+.18*j+Math.random()*.12;
   for(let m of [1,2.75]){
     const osc=ac.createOscillator(),gain=ac.createGain();osc.frequency.value=hz*m;
     gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(m===1?.04:.006,start+.008);
     gain.gain.exponentialRampToValueAtTime(.0001,start+(m===1?2.7:.72));
     osc.connect(gain).connect(out);osc.start(start);osc.stop(start+2.8)
   }
 }
}
function yardPiece(k,t=0,f={}){
 const active=f.until>G.t;
 if(k==='chimes'){
   board(-16,-41,5,43);board(-17,-43,31,5);leaf(-12,-43,1);
   path([-7,-32,2,-41,12,-32],ink,1);board(-9,-34,24,5);
   for(let j=0;j<5;j++){
     let x=-6+j*4,w=(active?4:1.25)*sin(t*(active?9:2)+j*.61),v=-14+cos(2*j)*3;
     l(x,-30,x+w,-26,ink);
     l(x+w-1,-25,x+w*1.6-1,v,ink,4);l(x+w,-25,x+w*1.6,v,'#eda231',2);l(x+w,-25,x+w*1.6,v-2,light)
   }
   const x=2+sin(5*t)*(active?9:3);l(2,-26,x,-6,ink);e(x,-7,3,3,ink);e(x,-7,2,2,'#fc6134')
 }else if(k==='bath'){
   box(-13,-4,27,5,ink);b(-12,-4,25,3,'#cab191');box(-6,-19,13,15,ink);b(-4,-19,9,14,'#bea686');b(-3,-16,3,11,'#ffeab7');
   e(0,-21,17,7,ink);e(0,-22,16,6,'#ddcda3');e(0,-24,14,3,'#41c2ce');b(-9,-25,10,1,white);
   if(active)for(let j=-3;j<=3;j++)e(j*4,-25-abs(sin(t*6+j))*12,1,2,'#c3fff6')
 }else{
   box(-18,-14,37,15,ink,2);b(-16,-12,33,11,'#944726');board(-18,-16,37,6);
   for(let j=-2;j<=2;j++){let x=j*7,y=-25+cos(j*3+t)*3;l(x,-16,x,y,'#457630',2);leaf(x,-18,j%2?1:-1);
    e(x,y,4,4,'#673833');e(x,y,4,3,['#fac032','#ff7899','#ffeed4'][(j+3+(f.v||0))%3]);e(x,y,1,1,'#994127')}
 }
}
function butterfly(x,y,flap,hue){
 const wide=round(2+4*flap);
 for(let s of [-1,1]){
   let u=x+s*wide*.66,v=y-2;
   e(u,v,wide*.64,4,ink);e(u,v,wide*.64-1,3,['#fea72b','#fc85ae','#56c6ff'][hue]);
   e(u,y+2,wide*.52,2,ink);e(u,y+2,wide*.45-1,1,light);p(u,v-1,white);l(x,y-2,x+s*2,y-5,ink)
 }
 b(x-1,y-2,2,6,ink)
}
function wingAt(i){
 const x=i===0?75:i*163+21;
 return [x+sin(time*.69+i)*29+cos(time*1.64+i)*5,-25+sin(time*1.65+i*3)*9+cos(time*.74+i)*7]
}
const butterfliesAwake=()=>!kikiFlight()&&night()<.2;
function wildWing(x,y){
 if(y>0||y< -94||!butterfliesAwake()||beyondHome(x))return null;
 // Use screen pixels for fingers, with a cap near the trail and other signs.
 let nearest=null,limit=clamp(24/S,16,50);
 for(let i=round(x/163)-1;i<=round(x/163)+1;i++){
   const [u,v]=wingAt(i),distance=Math.hypot(u-x,v-y);
   if(distance<limit&&!beyondHome(u)){limit=distance;nearest={x:u,y:v,hue:abs(i)%3,i}}
 }
 return nearest
}
const yardHit=(x,y)=>Object.keys(yardGoods).find(k=>G.yard[k]?.placed&&abs(x-yardGoods[k][2])<18&&y<0&&y>-(k==='chimes'?50:36));
function yardHint(u,v){return yardGoods[yardHit(u,v)]?.[0]||''}
function butterflyMenu(wing){
 const kiki=resident(3),pet=G.pets.find(p=>p.k==='butterfly');
 const story=pet?'Steve’s cousins are visiting the meadow.':kiki?'Kiki: “His name is Steve. He likes quiet books and loud socks.”':'A little visitor with stained-glass wings. Kiki would love this.';
 panel('Butterfly','<div class="item">'+ic('wing-'+wing.hue)+'<div>'+story+
   (pet?'':'<small>Adopt one butterfly for free. It will flutter around the burrow.</small>')+'</div></div>'+
   buttons(pet?act('Find Steve','find'):act('Adopt','adopt',true),act(kiki?'Call Kiki':'Invite Kiki','kiki',!!pet),act('Walk here','walk')),a=>{
     if(a==='kiki'){if(kiki)performTrick(kiki);else roommates();return}
     if(a==='find'){findPet(pet);return}
     closePanel();
     if(a==='walk'){surfaceWalk(wing.x);return}
     if(a!=='adopt'||G.pets.some(p=>p.k==='butterfly'))return;
     const steve={k:'butterfly',hue:wing.hue,x:1,y:5,dir:1,steps:[],wait:4,pct:0,love:G.t+4};
     G.pets.push(steve);
     if(G.jam){const room=G.rooms.find(r=>r.x===G.jam.x&&r.y===G.jam.y);if(room)callBandPets(room,[steve])}
     save();sfx('found');home();tool();burst(20,60,16,light);
     toast('Steve moved in! Find your butterfly under Family.',5)
   })
}
function yardClick(u,v){
 const wing=wildWing(u,v);
 if(wing){butterflyMenu(wing);return true}
 const k=yardHit(u,v);if(k){yardMenu(k);return true}
 return false
}
let nextChime=17;
function yardStep(dt){
 if(G.yard.chimes?.placed&&onScreen(-84,-25,0)&&(nextChime-=dt)<=0){
   nextChime=25+Math.random()*22;playYard('chimes')
 }
}
function drawYard(){
 for(const [k,f] of Object.entries(G.yard))if(f.placed){
   const x=yardGoods[k][2];if(onScreen(x,-14))at(x,-3,()=>yardPiece(k,time,f))
 }
 if(butterfliesAwake()){
   const q=hover&&mode==='dig'?coords(hover.x,hover.y):null;
   const hot=q&&!hogAt(q)&&wildWing(q.x,q.y);
   for(let i=fl(view.x/163)-1;i<=(view.x+view.w)/163+1;i++){
    let [x,y]=wingAt(i);if(beyondHome(x))continue;
    if(hot?.i===i){
       glow(x,y,19,'#fff6b3cf');
       for(let j=0;j<8;j++)e(x+12*cos(j*TAU/8+time),y+11*sin(j*TAU/8+time),1,1,white)
    }else if(!stevePet()&&sin(time*3+i)>.12){
       star(x+10,y-5+sin(time*3+i)*2,light,2)
    }
    butterfly(x,y,.51+.47*cos(time*11+i),abs(i)%3);
    let k=resident(3);if(k?.out&&abs(k.x*TILE-x)<23)heart(k.x*TILE,-51+2*sin(time*4))
   }
 }
 if(onScreen(91*TILE,0,86))for(let i=0;i<6;i++){
   let z=(i*6+time*13)%35;
   e(91*TILE+32+sin(z*.3)*4,-67-z,3+z*.12,4+z*.1,'#fff9dda0')
 }
}
