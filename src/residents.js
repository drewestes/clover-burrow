// Roommates can move in in any order. Their IDs never change with the roster.
const resident=id=>G?.crew?.find(h=>h.id===id);
const tricks={
 3:{name:'Call butterflies',action:'flutter',line:'Kiki: “Oh, look! Steve brought the whole family!”',bio:'She collects butterfly names and plays the gentlest waltz.'},
 4:{name:'Paint a landscape',action:'painting',line:'Maple: “Just one more shade of blue.”',bio:'She paints tiny mountain views and writes nocturnes.'},
 5:{name:'Check pockets',action:'pockets',line:'Jimothy: “Ah. So that’s where I put my other pocket.”',bio:'A pocket-sized raccoon with full-sized pockets. He plays ragtime.'}
};
function roommates(){
 const homes=G.rooms.filter(r=>r.kind!=='theater');
 const space=homes.length>G.crew.length,can=space&&afford(adoptCost),full=G.crew.length===6;
 let list=wallet()+'<p>'+(full?'Everyone has moved in. Choose a roommate to see what they like to do.':space?'A room is ready! Choose who moves in.':'Each roommate needs one extra room. Build a room of any kind, then come back here.')+'</p>';
 if(!full)list+='<div class="rent">Move-in supplies '+pay(adoptCost)+'</div>'+(!space?buttons(act('Build a room','build',true)):!can?'<small>Gather the supplies marked in red by digging or trading with Bramble.</small>':'');
 for(let id of [3,4,5]){
    const joined=resident(id);
    list+='<div class="row">'+ic('hog'+id)+'<div><h2>'+names[id]+'</h2><small>'+tricks[id].bio+'</small></div>'+act(joined?'Details':'Invite','i'+id,!joined&&can,!joined&&!can)+'</div>'
 }
 panel(full?'Roommates':'Add roommates',list+buttons(act('Family','back'),act('Get supplies','supplies')),k=>{
   if(k==='back'){family();return}
   if(k==='build'){roomDesigner(null,'blank',3);return}
   if(k==='supplies'){supplies();return}
   const id=+k.slice(1);
   if(resident(id)){member(resident(id));return}
   if(!can||!tricks[id])return;
   const r=homes[G.crew.length],h=newHog(id,openSpot(r.x,r.y),r.y,1);
   h.outfit='scarf';unpackOutfit(h);G.crew.push(h);adjust(adoptCost);closePanel();selectHog(h,true);sfx('found');
   toast(names[id]+' moved in! Try “'+tricks[id].name+'” under Family and Details.',5);
   save()
 })
}
function performTrick(h){
 const outdoor=h.id===3;
 const summon=outdoor&&night()>=.2;
 closePanel();selectHog(h,true);if(paused)pauseGame();
 if(h.flight){h.flight.controls=false;follow=3;skyControls();return}
 const r=whichRoom(h.x*TILE,h.y*TILE);
 const [x,y]=outdoor?[h.out&&h.y===0?h.x:3,0]:r?[h.x,h.y]:[0,5];
 sendToActivity(h,x,y,tricks[h.id].action);
 if(summon){
   h.job.lanterns=true;
   // Start decoding during the run to the meadow, ahead of the downbeat.
   if(G.music&&ac?.state==='running'&&!musicFailure&&jukebox&&!prepared)prepareTrack(flightCue)
 }
 follow=h.id;tool();save()
}
function drawTrick(h,t){
 if(h.id===3){
   for(let s of [-1,1])paw(3,s*11,-12-3*sin(t*4+s));
   if(butterfliesAwake())for(let i=0;i<6;i++){
     const a=t*1.9+i*1.047;
     butterfly(28*cos(a),-26+15*sin(a)+4*sin(2*a+t),.5+.45*cos(t*14+i),i%3)
   }
   if(sin(t*3)>.3)heart(10,-46+3*sin(t*3))
 }else if(h.id===4){
   for(let j of [-1,1])l(10,-25,10+j*10,0,ink,3);
   box(-4,-21,30,18,ink);b(-3,-20,28,16,'#efcd8b');
   b(-2,-19,26,14,'#fff4c7');
   c.save();c.beginPath();c.rect(-2,-19,min(26,fl(t*3.3)),14);c.clip();
   at(11,-12,()=>ridgePainting(16,10,1));c.restore();
   const x=min(23,t*3)-1,y=-13+sin(t*7)*5;
   l(x-7,y-1,x,y,ink,2);b(x,y,2,2,'#eb8080');paw(4,x-9,y+2);paw(4,20,-7)
 }else{
   const f=(t%2.65)/2.65;
   box(-11,-12,22,12,ink);b(-10,-10,20,9,'#a75328');b(-9,-9,18,2,honey);
   if(f<.76)at(0,-10-15*sin(f*4.13),()=>{c.scale(.64,.64);relic([0,7,10][min(2,fl(t/2.65))],time,false)});
   paw(5,9,-9);paw(5,-6,-10-10*max(0,sin(f*4.13)))
 }
}
function spiceEye(x,y){
 e(x,y,3,3,'#182e76');e(x,y,2,3,'#1677ff');b(x-1,y-1,3,3,'#49e6ff');p(x-1,y-2,white);
 glow(x,y,7,'#3285ff6f')
}
function fieldHat(){
 box(-11,-37,22,12,ink,3);box(-10,-36,20,11,'#855034',3);
 b(-8,-36,6,2,'#bf7844');b(-2,-36,5,3,'#663724');b(-9,-30,19,4,'#402627');
 e(0,-26,18,3,ink);e(0,-27,17,2,'#743e29');b(-12,-28,20,1,'#ce8245');
 b(4,-30,4,3,honey);b(5,-30,2,2,'#704022')
}
// Jimothy folds his little striped tail against his rump and runs on all fours.
// Keep an upright seated pose for the piano, meals and pocket rummaging.
function jimothy(mode,t,blink,front,wear,acting,hat,spicy,ruby){
 const walking=mode==='walk',dig=mode==='dig',sit=front||acting||dig;
 const phase=t*TAU,step=walking||dig?sin(phase):0,hop=walking?round(abs(step)*3):0;
 const lift=walking?4*cos(phase):0;
 const mask='#27212e',shade='#514558',mid='#797382',rim='#aba8a3',pale='#ffefd2';
 function limb(x,y,u,v){
   const k=(x+u)/2-1;
   path([x,y,k,v-4,u,v-1,u+3,v-1],mask,3);
   path([x+1,y,k+1,v-4,u+1,v-1],shade,1);b(u+2,v-1,3,1,'#c48874');
   if(ruby)rubySlipper(u+2,v+1,1,true)
 }
 if(!sit){
   for(let d of [-1,1])limb(d*7,-12-hop,d*7-step*6,-max(0,lift*d)-1)
 }
 at(0,-hop+(dig?round(1+step):0),()=>{
   const y=sit?-7:-14;
   // Close-cropped tail, high round back, no visible neck.
   if(wear!=='walrus')at(-13,y+2+sin(t*4),()=>{
     e(0,0,6,6,mask);e(-1,0,4,4,mid);
     l(-4,-2,-1,3,mask,2);l(-2,-4,2,2,rim,2);l(1,-4,4,1,shade,2)
   });
   const x=sit?-1:-3;
   e(x,y-2,13,sit?10:12,mask);e(x,y-2,12,sit?9:11,shade);
   e(x,y-4,11,sit?7:9,mid);e(x-2,y-7,7,4,rim);
   for(let j=0;j<12;j++)b(x-10+j*1.6,y-5-sin(j*2)*3,2,2,j%3===0?rim:mid);
   if(sit){
     for(let d of [-1,1]){
       if(ruby)rubySlipper(d*7,1,d);
       else{box(d*7-4,-4,9,6,mask,2);b(d*7-2,-2,5,2,shade)}
     }
     e(0,-8,8,7,'#dccab7');outfitBody(wear)
   }else{
     at(1,-4,()=>outfitBody(wear));
     for(let d of [-1,1])limb(d*8-3,-11,d*8-4+step*6,hop-max(0,-lift*d)-1)
   }
   if(wear==='fig')at(sit?0:-2,sit?-7:-9,figLeaf);
   at(sit?0:6,sit?-13:-15,()=>{
     box(-10,-2,20,6,mask,2);b(-9,0,18,3,'#6563bc');b(-8,0,12,1,'#9c9fff');
     poly([-6,1,-11,6,-4,5,-2,1],'#615bb7')
   });
   const fx=sit?0:6,fy=(sit?-21:-19)+round(sin(t*3.4)*.7);
   if(sit&&!acting&&wear==='walrus')for(const d of [-1,1])flipper(10*d,-9,d);
   at(fx,fy,()=>{
     if(wear==='walrus'){at(0,17,()=>walrusFace(5,sit?0:2,blink,spicy));return}
     for(let d of [-1,1]){
       e(d*8,-7,4,5,mask);e(d*8,-7,3,4,rim);e(d*8,-7,2,3,shade)
     }
     e(0,0,13,10,mask);e(0,-1,12,8,mid);e(0,2,12,6,'#e2d7c5');
     const turn=sit?0:3;
     for(let d of [-1,1]){
       const u=d*6+turn;
       e(u,-1,6,5,mask);l(u-d*4,-6,u+d*3,-7,pale,2);
       if(blink)b(u-2,-1,5,1,pale);
       else if(spicy)spiceEye(u,-1);
       else{e(u,-1,3,4,'#fff3d5');e(u+(sit?0:1),-1,2,3,'#1b1420');p(u,-3,white)}
       b(u-2,4,4,1,'#ea967b')
     }
     if(sit){
       e(0,4,6,4,pale);box(-3,1,7,4,mask,2);b(-1,2,2,1,mid);b(0,5,1,2,mask);p(1,6,mask)
     }else{
       poly([0,0,9,2,14,0,13,4,6,8,1,7],mask);
       poly([1,0,7,3,13,1,11,5,6,7,2,6],pale);
       box(11,-1,5,4,mask,2);p(12,0,rim);l(5,5,9,4,shade)
     }
     if(hat)at(0,17,()=>outfitHat(hat))
   });
   if(sit&&!acting&&wear!=='walrus')for(let d of [-1,1])paw(5,8*d+(dig?5:0),-7+(dig?step*d*2:0));
   if(dig){l(7,-10,22,-11+step*10,mask,3);l(8,-9,22,-10+step*10,honey);box(19,-13+step*10,9,6,'#acb9bc')}
 })
}
