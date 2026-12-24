// This find is separate from the 12 numbered treasures so older journals
// and completed theaters keep their progress. Never replace an existing find.
function plantSafe(){
 if(G.collect.safe)return;
 const fits=(x,y)=>abs(x)<XMAX-1&&y>10&&y<YMAX-1&&!nodes.has(idx(x,y))&&!floor.has(idx(x,y))&&
    !G.rooms.some(r=>abs(x-r.x)<r.slots+2&&y>r.y-ht(r)/TILE-1&&y<=r.y+1)&&
    !G.sites.some(a=>nearSite(a,x,y));
 let a=G.safeSpot;
 if(!a||!fits(a.x,a.y)){
   a=null;
   search:for(let d=0;d<235;d++){
     for(let i=-d;i<=d;i++){
       for(const sign of [-1,1]){
         const x=-6+i,y=17+sign*(d-abs(i));
         if(fits(x,y)){a={x,y};break search}
       }
     }
   }
 }
 if(a){G.safeSpot=a;nodes.set(idx(a.x,a.y),{...a,t:'safe'})}
 else collectItem('safe')
}
function safeEntry(){
 const icon='<button class="glintSafe" tabindex="-1" aria-label="'+ndName.safe+'" data-go="'+(G.collect.safe?'safe':'seek')+'">'+ic('safe')+'</button>';
 if(G.collect.safe)return '<div class="row specialFind">'+icon+'<div><h2>'+ndName.safe+'</h2><small>'+(G.safeOpen?'Unlocked':'Four little dials on the door.')+'</small></div>'+act(locateItem('safe')?'Visit':'Place','safe',true)+'</div>'+
   (G.safeOpen?'<div class="row">'+ic('paper')+'<div><h2>Little red journal</h2><small>Found inside the safe.</small></div>'+act(locateItem('diary')?'Visit':'Place','diary')+'</div>':'');
 const a=G.safeSpot;
 return '<div class="row specialFind">'+icon+'<div><h2>'+ndName.safe+'</h2><small>Something rattles '+(a.x===0?'under home':a.x<0?'west of home':'east of home')+' near depth '+a.y+'.</small></div>'+act('Follow clue','seek',true)+'</div>'
}
function seekSafe(){
 const spot=G.safeSpot;if(!spot)return;
 closePanel();tool();const {x,y}=spot,h=directHog(x,y);
 order(h,x,y);h.job.settle=true;follow=h.id;save();toast(names[h.id]+' is following a suspicious little clink.')
}
function brassSafe(open=false){
 const edge='#341e27',steel='#293648',lit='#8bafa6',gold='#ffbf47';
 for(let i of [-13,7]){box(i,-6,7,7,edge,1);b(i+1,-4,5,3,'#c88637')}
 box(-17,-32,35,30,edge,3);box(-16,-31,33,28,'#546670',2);
 b(-14,-31,29,2,lit);b(-15,-28,2,23,'#839590');b(15,-28,2,24,steel);
 box(-13,-29,27,24,edge,2);box(-12,-28,25,22,'#da8a3e',2);
 box(-11,-27,23,20,steel,1);
 for(let x of [-9,9])for(let y of [-25,-10]){b(x-1,y,2,2,edge);p(x-1,y,light)}
 if(open){
    b(-10,-26,21,18,'#20162b');b(-9,-10,19,2,gold);
    if(!locateItem('diary')){
       box(-6,-23,13,15,'#9e2035',1);b(-5,-22,10,2,white);b(-4,-20,9,10,'#db3941');
       star(0,-16,light,2)
    }
    box(-18,-28,7,22,edge,2);b(-17,-26,4,18,'#637681');b(-15,-26,1,17,gold)
 }else{
    e(-2,-17,8,8,edge);e(-2,-17,7,7,'#c3762a');e(-2,-17,6,6,gold);e(-2,-17,4,4,steel);
    for(let j=0;j<10;j++)p(-2+5*cos(j*.628),-17+5*sin(j*.628),edge);
    e(-2,-17,2,2,'#f7a938');b(-2,-20,1,4,white);p(-3,-18,white);
    box(7,-21,3,10,edge);b(7,-20,2,7,light);
    for(let y of [-25,-14]){box(-16,y,5,6,edge);b(-15,y+1,3,4,gold);b(-15,y+1,2,1,white)}
 }
}
function redBook(s){
 c.save();c.scale(s,s);
 box(-12,-30,25,31,ink,2);box(-11,-29,23,29,'#892038',2);b(-9,-28,20,4,'#fff0c5');b(5,-28,3,6,'#cf2834');
 box(-11,-25,23,26,'#5d1c32',2);box(-10,-24,21,23,'#c52b3c');b(-9,-23,2,21,'#f15a4e');b(-6,-24,1,22,'#86213a');
 b(-4,-22,13,19,'#ffc161');b(-3,-21,11,17,'#ad2238');b(-1,-10,7,1,'#ffb746');
 for(let d of [-1,1])e(2+2*d,-16,2,2,light);poly([-2,-15,6,-15,2,-12],light);
 c.restore()
}
function bookStand(t){
 board(-15,-6,31,6);at(0,-6,()=>redBook(1));star(12,-31+sin(t*2),light,2)
}
function openSafe(r,i){
 if(G.safeOpen){insideSafe(r,i);return}
 const wheels=Array.from({length:4},(_,j)=>{
   const label='digit '+(j+1);
   return '<div><button data-go="up'+j+'" aria-label="Increase '+label+'">+</button><select id="wheel'+j+'" aria-label="Password '+label+'">'+
   Array.from({length:10},(_,n)=>'<option value="'+n+'">'+n+'</option>').join('')+
   '</select><button data-go="dn'+j+'" aria-label="Decrease '+label+'">−</button></div>'
 }).join('');
 panel(ndName.safe,'<div class="item lockIntro">'+ic('safe')+'<div><h2>Locked</h2><small>Someone tucked a note under the handle.</small></div></div>'+
   '<div class="lockNote">The password is Kiki\'s birthday</div><div class="combination">'+wheels+'</div>'+
   '<div id="dialStatus" role="status">Choose four digits.</div>'+buttons(act('Unlock','unlock',true),act('Back','back')),k=>{
     if(k==='back'){inspectFind(r,i);return}
     if(k!=='unlock'){
       const el=$('wheel'+k[2]);el.value=String((+el.value+(k.startsWith('up')?1:9))%10);
       $('dialStatus').textContent='Choose four digits.';sfx('tap');return
     }
     const guess=[0,1,2,3].map(j=>$('wheel'+j).value).join('');
     if(guess!=='0616'){
       $('dialStatus').textContent='Clunk. Still locked. Try again.';sfx('dig');return
     }
     G.safeOpen=true;collectItem('diary');save();sfx('found');insideSafe(r,i,true)
   })
 for(let j=0;j<4;j++)$('wheel'+j).onchange=()=>{$('dialStatus').textContent='Choose four digits.';sfx('tap')}
}
function insideSafe(r,i,debut=false){
 const placed=locateItem('diary');
 const detail=placed?'On display in the '+roomName(placed.r)+'.':'A four-leaf clover marks a page in the middle.';
 panel(debut?'The lock clicks!':'Inside the safe','<div class="item">'+(placed?'':ic('paper'))+'<div><h2>Little red journal</h2>'+detail+'</div></div>'+
   (placed?'':'<small>Keep the journal on display anywhere in the burrow from Furnish → Finds.</small>')+
   buttons(act('Read','read',true),act(placed?'Visit journal':'Place journal','place'),act('Back','back')),k=>{
     if(k==='back'){inspectFind(r,i);return}
     if(k==='read'){redJournal(()=>insideSafe(r,i));return}
     placeFind('diary')
   })
}
const journalPoem=`We dug our bedroom twice as wide this year,
Warm lights and music fill the room.
The winter's warm when you draw near.
Your face against my neck since noon.

I shift an inch to reach my cup.
You give a little puzzled squeak,
And without so much as waking up,
You scoot until we’re cheek to cheek.

You roll over at some point in the night
And an inch of winter quickly fills the space.
I pull you closer, to close the gap tight.
And the dark can't hide the grin upon your face.

And fifty winters on, among these hills,
I hope an inch is too much distance still.`;
function redJournal(back){
 rememberParty('poem');
 const verses=journalPoem.split('\n\n').map(verse=>'<p><span>'+verse.replaceAll('\n','</span><span>')+'</span></p>').join('');
 panel('Little red journal','<article class="redPages">'+ic('paper')+'<h2>An Inch of Winter</h2>'+verses+'<div class="endMark" aria-hidden="true">♥</div></article>'+
   buttons(act('Close the book','back',true),act('Done','done')),k=>k==='back'?back():closePanel())
}


const casita={
 burrito:['Burrito',6,'Beans, rice and a heroic amount of guacamole.','I could live in this tortilla.'],
 plantains:['Platanos fritos',4,'Golden fried plantains with crisp caramel edges.','There’s a little sunshine in the middle!']
};
function plantain(x,y,j){
 at(x,y,()=>{
   e(0,0,5,3,ink);e(0,0,4,2,'#c46322');e(0,-1,4,2,'#e78923');
   path([-3,-1,0,-2,3,-2],'#ffdf68');b(-1,0,3,1,'#fead34');b(1,-1,2,1,'#984224');p(-2,0,'#a34b2e')
 },j%2?1:-1)
}
function wrapFood(n){
 const y=-12+n*4;
 box(-8,y,17,12-y,ink,4);box(-7,y+2,15,9-y,'#bd703d',3);box(-6,y+3,13,6-y,'#ffcf82',3);
 b(-4,y+4,2,max(1,4-y),'#fff0b2');
 e(0,y+2,8,4,ink);e(0,y+2,7,3,'#ffdfa2');e(0,y+2,6,2,'#86412a');
 b(-6,y,5,2,'#63843c');b(-2,y+1,4,3,'#8fbd32');b(-3,y+2,3,2,'#de452a');b(3,y+1,2,2,'#f86949');b(0,y,2,2,white);
 b(-5,y+3,2,1,honey);b(-4,y+1,2,1,'#d1e551');
 if(n<3){b(-2,y+7,3,2,'#d99156');p(4,y+5,'#d99156')}
 poly([-7,4,-3,6,7,3,6,10,4,11,-4,11,-7,9],'#adbfbd');
 b(-4,7,7,1,'#f1f1d8');b(4,5,2,5,'#768e99');p(-5,5,'#fffdda')
}
function casitaPlate(k,n=0){
 e(0,1,17,7,ink);e(0,0,16,6,'#55b0af');e(0,-1,15,5,white);e(0,-1,12,3,'#eac383');
 if(k==='burrito'){at(0,-11,()=>{c.rotate(.43);wrapFood(0)});return}
 for(let j=n;j<4;j++)plantain([1,-8,8,0][j],[-8,-5,-5,-2][j],j);
 at(11,-3,()=>leaf(0,0,1))
}
function eatCasita(h,t){
 const n=min(3,fl(t/1.5)),q=(t%1.5)/1.5,lift=clamp(min(q,1-q)*3.1,0,1);
 if(h.activity==='burrito'){
   const y=-6+round(4*sin(t*2))-lift*3;
   at(1,y,()=>wrapFood(n));for(let s of [-1,1])paw(h.id,s*8,y+3)
 }else{
   at(-3,-4,()=>casitaPlate('plantains',n+1));
   paw(h.id,-12,-4);const x=10-lift*8,y=-7-lift*11;
   plantain(x,y,n);paw(h.id,x+4,y+2)
 }
 if(lift>.9)for(let i=0;i<3;i++)b(-10+i*7,-18+(t*15+i*3)%8,2,1,'#ffe584')
}
function christmasTree(t,on){
 const shade='#16373b',fir='#1d6550',pine='#3a905c';
 box(-5,-13,11,12,ink);box(-3,-12,7,11,'#af5d25');
 if(on)glow(0,-26,34,'#ffb43c48');
 for(let [top,w] of [[-29,18],[-36,14],[-43,10]]){
   const base=top+21;
   poly([0,top,-w,base-3,-w,base+2,-w+5,base,0,base+4,w-5,base,w,base+2,w,base-3],ink);
   poly([0,top+2,-w+1,base-2,-w+1,base,-w+5,base-2,0,base+2,w-6,base-2,w-1,base,w-1,base-2],shade);
   poly([0,top+2,-w+2,base-4,-w+4,base-1,-w+7,base-3,0,base,w-4,base-4,w-2,base-3],fir);
   poly([0,top+2,-w+3,base-5,-w+7,base-4,-3,base-8,0,base-5,2,base-10],pine);
   path([-w+2,base-5,-w+6,base-3,-w+9,base-5],'#a5d478')
 }
 path([-4,-34,4,-30,6,-29,2,-26,-10,-22,-8,-20,10,-15,14,-15],'#be7e38');
 for(let [j,[x,y]] of [[1,-35],[-5,-29],[6,-27],[0,-23],[-10,-22],[9,-19],[-4,-16],[3,-13],[-13,-13],[13,-11]].entries()){
   const color=['#ffb729','#de3745','#78d7eb','#eb4b53','#fff9b1'][j%5],lit=on&&sin(t*3.9+2*j)>.02;
   e(x,y,2,2,ink);e(x,y,2,1,color);p(x-1,y-1,light);if(lit){glow(x,y,6,color+'b8');star(x,y,white,1)}
 }
 for(let d of [-1,1])at(d*10,-3,()=>{
    box(-6,-5,13,9,ink);b(-5,-4,11,7,d===1?'#c83243':'#459eb6');
    b(-5,-3,11,1,d===1?'#f66556':'#63d1d8');b(-1,-4,3,7,'#ffb131');
    l(0,-5,-3,-7,honey,2);l(0,-5,3,-7,light,2)
 });
 if(on)glow(0,-45,13,'#ffc54d98');
 poly([0,-51,2,-47,6,-46,3,-43,4,-39,0,-41,-4,-39,-3,-43,-6,-46,-2,-47],'#993e1b');
 poly([0,-50,1,-46,5,-46,2,-44,3,-41,0,-43,-3,-41,-2,-44,-5,-46,-1,-46],on?'#ffdc5a':'#d99840');
 if(on)star(0,-45,light,sin(t*3)>0?3:2)
}


// Five lobes, with a bent stem and gold-green veins.
function figLeaf(){
 const outline=[-1,-5,-4,-6,-4,-3,-8,-3,-7,0,-4,1,-6,4,-3,5,-1,4,1,7,3,4,6,3,5,1,8,-2,5,-4,3,-3,3,-6];
 poly(outline,'#263125');poly([-1,-4,-3,-5,-3,-2,-6,-2,-4,0,-2,0,-4,3,-1,3,1,5,2,3,5,3,3,0,6,-2,4,-3,1,-1,2,-5],'#469440');
 poly([-1,-3,-2,-4,-1,-1,-5,-2,-2,0,-3,2,1,3,0,-1,2,-4],'#9ac842');
 path([-4,-8,-1,-7,0,-4,1,4],'#314426',2);path([-4,-8,-1,-7,0,-4,1,4],'#d6ee65');
 for(const d of [-1,1]){l(0,-3,d*4,-1,'#c3ea56');l(1,0,d*3,2,'#b1df51')}
}
function appleSurprise(h){
 h.ateApple=true;
 const first=!G.wardrobe.includes('fig');
 if(first)G.wardrobe.push('fig');
 save();sfx('found');const atHog=screenHog(h);
 burst(atHog.x,atHog.y-15,19,'#c0ef5b');
 toast('',8);
 const el=$('toastText');
 $('toast').classList.add('appleNotice');
 const label=first?'Fig leaf unlocked!':'Fig leaf in the wardrobe';
 el.innerHTML=ic('wear-'+h.id+'-fig')+'<div><strong>'+names[h.id]+': “Oh no, I\'m naked!”</strong><small>'+label+'</small></div>'+
   (h.outfit!=='fig'?'<button class="action primary" aria-label="Wear fig leaf">Wear</button>':'');
 icons(el);placeMessage();
 const button=el.querySelector('button');
 if(button)button.onclick=()=>{
   tryOn(h,'fig');dismissNotice();save();sfx('reward');
   const pt=screenHog(h);burst(pt.x,pt.y-10,10,'#c0ef5b')
 }
}
