// The entrance ladder is a separate route, never an excavation target.
function route(start,finish,out=start[1]===0){
 let [x,y]=start,[u,v]=finish,trail=[];
 function walk(a,b){
   while(x!==a||y!==b){
      x+=Math.sign(a-x);y+=Math.sign(b-y);trail.push([x,y,1])
   }
 }
 if(out){
   if(!v&&y===0){walk(u,0);return trail}
   if(x)walk(0,0);
   if(!v){walk(0,0);walk(u,0);return trail}
   walk(0,5);trail[trail.length-1]=[0,5];
   return trail.concat(underground([0,5],finish))
 }
 if(v>0)return underground(start,finish);
 trail=underground(start,[0,5]);x=0;y=5;walk(0,0);walk(u,0);return trail
}
function trailStep(h){
 if(h.x===-117&&!G.sights.includes(h.x))G.carRead=true; // First visit displays the sign's message.
 let x=h.x;G.trail??=[];
 if(!G.trail.includes(x)){
   G.trail.push(x);extendSkyline(x);reveal(x,0,4);
 }
 if(x===VEVERKA)dropAcorn(h);
 let stop=walks.find(a=>a[0]===x);
 if(stop&&!G.sights.includes(x)){
   G.sights.push(x);G.stock[2]+=2;popup(x*TILE,-52,'+2 gems');toast(stop[1]+'! '+stop[2],5);mapSound('found',x*TILE,-23);burst(x*TILE,-23,17,light)
 }
 if((abs(x)%10===5)&&x!==15&&x<=BANK&&x>=-115&&!G.harvested.includes(x)){
    G.harvested.push(x);G.stock[0]+=7;popup(x*TILE,-50,'Apple! +7');mapSound('reward',x*TILE,-9);burst(x*TILE,-9,9,'#fabe35')
 }
}
function surfaceWalk(u){
 const x=clamp(round(u/TILE),-XMAX,BANK),h=directHog(x,0);
 if(paused)pauseGame();order(h,x,0);tool();save()
}
function visitShop(section='pets'){
 let guest=G.crew.find(h=>(focusId<0||focusId===h.id)&&!h.flight&&h.y===0&&abs(h.x-CUSTOMER)<2&&!h.job);
 if(guest){selectHog(guest);follow=-1;cam.x=innerWidth<720?STALL-18:65;cam.y=originTop+game.height/2;camera();shopAtTree(guest,section);return}
 let h=focusId>=0?resident(focusId):G.crew.find(a=>a.job?.visit)||worker(0,0);
 if(h.job?.visit){h.job.visit=section;if(paused)pauseGame();locate(h);return}
 if(paused)pauseGame();
 tool();selectHog(h);order(h,CUSTOMER,0);h.job.visit=section;
 follow=h.id;
 toast(names[h.id]+' is on the way to Bramble’s shop.',2);save()
}
function arriveAtShop(h){
 h.dir=1;
 const tab=h.lastVisit||'pets';delete h.lastVisit;
 if(follow===h.id)follow=-1;
 save();sfx('reward');
 if(lock||mode!=='dig'||(selectedHog()&&selectedHog()!==h)){toast(names[h.id]+' is at the shop. Tap Shop to trade.');return}
 cam.x=innerWidth<720?STALL-18:65;cam.y=originTop+game.height/2;camera();
 shopAtTree(h,tab)
}
const friends={
 butterfly:['Steve',null,'Kiki named him. He likes to sleep between the pages of a field guide.'],
 worm:['Wiggles',[8,0,0],'A bookworm. Mostly interested in the glue.'],
 cicada:['Buzz',[12,0,1],'Has been rehearsing a solo for seventeen years.']
};
function petSprite(k,t,hue=0){
 if(k==='butterfly'){butterfly(0,-7,.54+.46*sin(t*12),hue);return}
 if(k==='worm'){
   for(let j=5;j>=0;j--){
     let x=6-j*(2.5+sin(t*7)*.44),y=-4-abs(sin(j*.64))*max(0,4*sin(t*7));
     e(x,y,j?3:4,j?3:4,'#501f2b');e(x,y,j?2:3,j?2:3,j%2?'#f27674':'#ff9a89');b(x-1,y-2,2,1,'#ffdbad')
   }
   b(5,-5,1,2,ink);b(8,-5,1,2,ink);p(7,-3,'#89342f');leaf(5,-7,-1)
 }else{
   let wing=abs(sin(t*25));
   l(-4,-3,-6,0,ink);l(0,-2,1,0,ink);l(3,-3,5,0,ink);
   e(-1,-5,7,4,ink);b(-6,-6,8,4,'#215459');
   for(let i=-5;i<2;i+=3)b(i,-6,1,4,'#fba22d');
   for(let j=0;j<2;j++){
     let v=-7-j*(3+wing*4);
     e(-5+j*3,v,7,3,'#4a3431');e(-5+j*3,v,6,2,'#99dbc3');b(-9+j*3,v-1,7,1,'#fff4bc')
   }
   e(4,-6,5,5,ink);e(4,-6,4,4,'#436a69');e(6,-7,3,3,ink);e(6,-7,2,2,'#ff783b');p(6,-8,white);p(7,-6,ink);
   l(5,-10,7,-13,ink);l(4,-10,2,-13,ink)
 }
}
function petAt(pet){
 let a=pet.steps[0]||[pet.x,pet.y],k=pet.pct;
 const wing=pet.k==='butterfly';
 const bob=pet.band&&G.jam?.playing?(pet.k==='worm'?6*abs(sin(time*6.6)):22+5*abs(sin(time*6.6))):0;
 return petApproach(pet,{x:(pet.x+(a[0]-pet.x)*k)*TILE+(wing?5*sin(time*2):0),y:(pet.y+(a[1]-pet.y)*k)*TILE-(wing?28+7*sin(time*3.8):pet.k==='cicada'?15+4*sin(time*4):1)-bob})
}
function updatePets(dt){
 for(let f of G.pets){
   if(f.k==='butterfly'&&G.greeting){
     f.pct+=G.greeting.pace*dt/speed;
     while(f.pct>=1&&f.steps.length){[f.x,f.y]=f.steps.shift();f.pct-=1}
     if(!f.steps.length)f.pct=0;
     greetStep(f,dt/speed);continue
   }
   if(f.band&&!f.steps.length)continue;
   if(f.wait>0){f.wait-=dt;continue}
   if(!f.steps.length){
      const r=G.rooms[fl(Math.random()*G.rooms.length)],x=r.x+fl(Math.random()*(2*r.slots-1))-r.slots+1;
      f.steps=underground([f.x,f.y],[x,r.y]).filter(q=>floor.has(idx(...q)));
      f.wait=.75+Math.random()*3;continue
   }
   f.pct+=dt*(f.band?f.tempo:f.k==='worm'?1.55:3.14);
   if(f.steps[0][0]!==f.x)f.dir=Math.sign(f.steps[0][0]-f.x);
   while(f.pct>=1&&f.steps.length){[f.x,f.y]=f.steps.shift();f.pct-=1;if(!f.steps.length){f.pct=0;f.wait=1+Math.random()*2}}
 }
}
function drawPets(){
 for(let pet of G.pets){
   let a=petAt(pet);
   if(!onScreen(a.x,a.y))continue;
   if(pet.k==='butterfly'&&G.greeting){steveFlurry(pet,a);continue}
   if(pet.band&&G.jam?.playing){
      at(a.x,a.y,()=>{
        petSprite(pet.k,time*1.8,pet.hue);
        if(pet.k==='worm'){b(-8,-6,5,4,ink);b(-7,-5,3,2,honey);b(-6,-4,1,5,'#ffa737')}
        musicNote(6+sin(time*5)*3,-16-(time*13)%11,light)
      },pet.x>G.jam.x?-1:1)
   }else at(a.x,a.y,()=>petSprite(pet.k,time,pet.hue),pet.dir);
   if(pet.love>G.t)heart(a.x,a.y-21+sin(time*3))
 }
}
function findPet(pet){
 closePanel();follow=-1;tool();
 const pos=petAt(pet);cam.x=pos.x;cam.y=pos.y-6;camera();
 if(!pet.band&&!(pet.k==='butterfly'&&G.greeting))pet.wait=2
}
function petMenu(pet){
 let [name,cost,desc]=friends[pet.k];
 const steve=pet.k==='butterfly',who=steve&&steveFriend(pet);
 const detail=steve?(pet.band?'Steve is playing with the band.':who?names[who.id]+' can give Steve a little scratch.':'Choose a friend in Family first.'):'';
 panel(name,'<div class="item">'+ic(pet.k)+'<div>'+desc+(detail?'<small>'+detail+'</small>':'')+'</div></div>'+
   buttons(act('Pet '+name,'pet',true,steve&&(!!pet.band||!who)),act('Walk here','walk'),act('Find '+name,'go'),act('Call home','home',false,!!pet.band)),cmd=>{
   if(cmd==='walk'){let [x,y]=pet.pct>=.5&&pet.steps.length?pet.steps[0]:[pet.x,pet.y];walkTo(x,y);return}
   if(steve&&cmd==='pet'){closePanel();tool();meetSteve(pet);return}
   if(cmd==='home'){closePanel();tool();if(steve)endGreeting();pet.steps=underground([pet.x,pet.y],[0,5]);pet.pct=0;pet.wait=0;home();toast(name+' is heading to the den.');return}
   findPet(pet);
   if(cmd==='pet'){pet.love=G.t+3;sfx(pet.k==='worm'?'reward':'chirp')}
 })
}
const clothing={
 arch:['Archaeologist Hat'],spicy:['Spicy eyes'],fig:['Fig leaf'],
 walrus:['Walrus suit'],
 scarf:['Favorite scarf',[0,0,0],'#b43838','#e65941'],
 hoops:['Hoos fan',[12,0,0],'#1d3760','#ff8839'],
 garden:['Orchard keeper',[16,3,0],'#337059','#a7cb39'],
 chef:['Pie chef',[18,0,1],'#e3c58f','#fffcea'],
 trainman:['Conductor',[16,4,1],'#24416f','#68aaca'],
 tartan:['Highland piper',[24,0,2],'#9e2533','#439078']
};
// Even the full suits leave room for separate shoes.
function rubySlipper(x,y,dir=1,small=false){
 at(x,y,()=>{
   if(small){
     box(-4,-5,9,6,ink,2);box(-3,-4,7,4,'#b71039');
     b(-2,-3,6,2,'#fc3250');star(1,-4,white,1);return
   }
   box(-5,-6,10,7,ink,2);box(-4,-5,11,6,ink,2);
   box(-4,-5,8,5,'#8c1238');box(-3,-4,9,4,'#bb1142');
   b(-3,-4,8,2,'#ec1943');b(-1,-3,7,2,'#fa4353');
   b(-1,-6,5,2,'#811332');b(0,-6,3,2,'#ed2347');
   b(4,-3,2,1,'#ffada1');b(-3,-1,4,1,'#951037');
   star(3,-4,'#ffca8c',1);p(-2,-3,white);
   if(sin(time*5+dir*2)>.91)star(5,-4,white,2)
 },dir)
}
const seal=['#313456','#525a7b','#7686a3','#a1b1c6','#d3dee0'];
function flipper(x,y,dir){
 at(x,y,()=>{
   poly([-4,-1,-2,-5,2,-5,6,0,7,5,3,6,0,4],ink);
   poly([-3,-1,-1,-4,2,-4,5,0,6,4,3,5,1,3],seal[1]);
   poly([-2,-1,-1,-3,1,-3,5,2,4,4],seal[2]);
   l(-1,-3,2,-1,seal[3]);l(1,1,3,4,seal[0]);l(3,1,5,3,seal[0])
 },dir)
}
function walrusHood(){
 e(0,-18,16,13,ink);e(0,-16,17,10,ink);e(0,-17,16,10,seal[0]);
 e(0,-19,15,11,seal[1]);e(0,-20,14,9,seal[2]);e(-1,-24,11,5,seal[3]);
 for(let s of [-1,1]){b(11*s-1,-24,2,2,seal[1]);p(13*s,-22,seal[0]);b(s*7,-26,2,1,seal[2])}
 // A little blue sailor cap perched above the hood.
 e(-2,-31,9,4,ink);e(-2,-32,8,2,white);b(-8,-32,13,3,'#d9d7bf');
 box(-9,-31,15,5,ink);b(-8,-30,13,3,'#324675');b(-3,-30,3,2,honey);p(-2,-29,white)
}
function walrusFace(id,turn,blink,spicy){
 walrusHood();
 e(turn,-18,13,7,seal[0]);e(turn,-18,12,6,skins[id][1]);e(turn,-18,11,5,skins[id][3]);
 for(const s of [-1,1]){
   const x=turn+s*7;
   if(blink)b(x-2,-18,5,2,ink);
   else if(spicy)spiceEye(x,-18);
   else{box(x-2,-21,5,6,ink);b(x-1,-21,2,2,white);p(x+1,-17,'#925447')}
   e(x,-14,3,1,'#f08a70');
   at(turn,-11,()=>{
     poly([3,-1,10,-1,9,6,7,10,5,11,5,6],ink);
     poly([5,0,9,0,8,6,6,9,6,5],'#d7b28e');
     poly([5,0,8,0,7,6,6,8],white);
     e(5,-1,6,4,seal[0]);e(5,-2,6,4,'#e6bd8b');e(4,-2,5,3,'#ffdea5');
     for(let i=0;i<4;i++)l(3+i*2,-2,4+i*2,i%2?1:2,'#b17f60');
     l(9,-3,15,-4,white);l(10,-1,16,0,white);l(10,0,14,3,'#f8d09c')
   },s)
 }
 box(turn-4,-17,9,5,ink,2);b(turn-1,-12,3,1,ink);b(turn-2,-16,4,1,'#895867')
}
function outfitBody(k){
 if(!k||k==='scarf'||k==='spicy'||k==='fig')return;
 if(k==='arch'){return}
 if(k==='walrus'){
   e(0,-11,12,10,ink);e(0,-11,11,9,seal[1]);e(0,-11,9,8,seal[2]);
   e(0,-11,7,7,seal[3]);b(-4,-6,9,1,seal[4]);b(-3,-4,7,1,seal[1]);return
 }
 let [,,base,trim]=clothing[k];
 e(0,-10,9,7,base);box(-8,-15,17,12,base,2);b(-8,-7,17,2,trim);b(-1,-14,2,8,trim);
 for(let j of [-11,-8])b(1,j,2,1,light);
 if(k==='garden'){b(-6,-11,12,7,'#28527b');for(let j of [-6,4]){b(j,-15,2,9,'#3f74a7');p(j,-11,honey)}}
 if(k==='tartan'){for(let j=-7;j<=7;j+=5)b(j,-14,2,10,trim);b(-7,-10,15,1,honey)}
 if(k==='chef'){for(let j of [-4,4])for(let v of [-12,-9])b(j,v,2,2,ink)}
}
function outfitHat(k){
 if(!k||k==='scarf'||k==='spicy'||k==='fig')return;
 if(k==='arch'){fieldHat();return}
 if(k==='walrus'){walrusHood();return}
 let [,,base,trim]=clothing[k];
 if(k==='hoops'||k==='trainman'){
   e(0,-28,12,7,ink);e(0,-28,10,6,base);b(-9,-29,19,3,trim);box(-3,-27,20,4,ink);b(-2,-26,18,1,trim);
   if(k==='hoops')path([-2,-33,0,-30,2,-33],white);else for(let j=-8;j<=8;j+=4)b(j,-32,1,4,trim)
 }else if(k==='garden'){
    box(-10,-35,21,10,ink,3);box(-9,-34,19,8,'#e2a140',3);b(-7,-34,13,2,'#ffd86d');b(-9,-30,19,3,base);
    e(0,-26,17,3,ink);e(0,-26,16,2,'#ffd35c');b(-14,-26,27,1,'#f8b844');leaf(-6,-29,-1);b(-8,-31,4,4,white);p(-6,-29,honey)
 }else if(k==='chef'){
    for(let u of [-8,8,0]){e(u,-34+(u?2:-2),7,6,ink);e(u,-34+(u?2:-2),6,5,trim)}
    b(-10,-31,21,6,ink);b(-9,-32,19,6,trim);b(-9,-28,19,2,base)
 }else{
    e(-2,-30,14,6,ink);e(-2,-30,12,5,base);
    for(let j=-10;j<8;j+=5)b(j,-33,2,6,trim);
    b(-13,-29,24,2,'#111d3b');b(-11,-27,23,1,honey);e(-2,-36,4,3,ink);e(-2,-36,3,2,'#ffb83e')
 }
}
// Each resident remembers their favorite separates while wearing a complete set.
const caps={arch:'Archaeologist Hat',hoops:'Hoos cap',garden:'Straw hat',chef:'Chef’s hat',trainman:'Railroad cap',tartan:'Piper’s bonnet'};
const isSuit=k=>k==='walrus'||!!caps[k]&&k!=='arch';
function unpackOutfit(h){
 if(h.outfit==='spicy'){h.spicy=true;h.outfit='scarf'}
 if(h.outfit==='arch'){h.hat='arch';h.outfit='scarf'}
 h.spicy??=false;h.hat??='';
 if(!isSuit(h.outfit))h.separates=h.outfit
}
function tryOn(h,k){
 if(k==='ruby'||k==='paws'){h.ruby=k==='ruby';return}
 if(k==='spicy'||k==='plain'){h.spicy=k==='spicy';return}
 if(k==='arch'||k.startsWith('cap_')){
   if(isSuit(h.outfit))h.outfit=h.separates||'scarf';
   h.hat=k==='arch'?k:k.slice(4);return
 }
 if(!isSuit(k))h.separates=k;
 h.outfit=k
}
function wearing(h){return {body:h.outfit,hat:isSuit(h.outfit)?h.outfit:h.hat,spicy:h.spicy,ruby:h.ruby}}
function fitting(id,k){
 const sample={...resident(id)};
 if(k)tryOn(sample,k);
 return wearing(sample)
}
function outfitMenu(h,top=0){
 const suit=isSuit(h.outfit);
 const choose=(k,label,on)=>'<button class="tile '+(on?'selected':'')+'" aria-pressed="'+!!on+'" data-go="'+k+'">'+ic('wear-'+h.id+'-'+k)+label+(k==='walrus'?'<small>I am the egg man.</small>':'')+'</button>';
 const row=(name,items)=>items.length?'<h2>'+name+'</h2><div class="shop fitting">'+items.join('')+'</div>':'';
 const clothes=['scarf',...G.wardrobe.filter(k=>k==='fig')],sets=G.wardrobe.filter(isSuit);
 const hats=G.wardrobe.filter(k=>caps[k]);
 const list=row('Clothing',clothes.map(k=>choose(k,clothing[k][0],k===h.outfit)))+
   (suit?'<small class="hatNote">'+clothing[h.outfit][0]+' includes its own '+(h.outfit==='walrus'?'hood':'hat')+'. Choose separate clothing above to switch hats.</small>':
     hats.length?row('Hats',[choose('cap_','No hat',!h.hat),...hats.map(k=>choose('cap_'+k,caps[k],h.hat===k))]):'')+
   (G.wardrobe.includes('spicy')?row('Eyes',[choose('plain','Natural eyes',!h.spicy),choose('spicy','Spicy eyes',h.spicy)]):'')+
   (G.wardrobe.includes('ruby')?row('Shoes',[choose('paws','Bare paws',!h.ruby),choose('ruby','Ruby red slippers',h.ruby)]):'')+
   row('Full outfits',sets.map(k=>choose(k,clothing[k][0],k===h.outfit)));
 panel(names[h.id]+'’s outfits',list+buttons(act('Done','done',true),act('Visit Bramble','buy'),act('Family','list')),k=>{
   if(k==='list'){family();return}
   if(k==='done'){closePanel();return}
   if(k==='buy'){closePanel();selectHog(h);visitShop('wear');return}
   const scroll=$('veil').querySelector('.sheet').scrollTop;
   tryOn(h,k);save();sfx('tap');outfitMenu(h,scroll)
 });
 $('veil').querySelector('.sheet').scrollTop=top
}
const blueprints={banjo:[12,3,0],pie:[10,4,0],train:[18,5,1],flies:[16,2,1]};
const trades=[[[10,0,0],[0,6,0]],[[0,5,0],[7,0,0]],[[12,2,0],[0,0,1]],[[0,0,1],[8,0,0]]];
function shopAtTree(h,tab='pets',note=''){
 const cats={pets:'Pets',wear:'Outfits',plans:'Furniture',food:'Food',swap:'Barter'};
 let html='<div class="welcome">'+ic('fox')+'<div><b>Bramble’s Trading Post</b><small>'+ (note||'“Good to see you, '+names[h.id]+'! Fresh in from the Downtown Mall.”')+'</small></div></div>'+wallet()+'<div class="choices marketTabs">'+Object.keys(cats).map(k=>act(cats[k],'cat-'+k,k===tab)).join('')+'</div>';
 function row(k,name,desc,cost,cmd,verb,owned=false){
   html+='<div class="row">'+ic(k)+'<div><h2>'+name+'</h2><small>'+desc+'</small></div>'+act(verb+(owned?'':pay(cost)),cmd,!owned&&afford(cost),!owned&&!afford(cost))+'</div>'
 }
 if(tab==='pets'){
   for(let [k,[name,cost,desc]] of Object.entries(friends)){
     if(!cost)continue;
     let got=G.pets.some(p=>p.k===k);row(k,name+' the '+k,desc,cost,k,got?'Find':'Adopt',got)
   }
   html+='<small>Pets roam the tunnels on their own. Find them again under Family.</small>'
 }
 if(tab==='wear'){
   html+='<small>Each outfit fits everyone. You can also wear its hat separately under Family.</small>';
   for(let [k,[name,cost]] of Object.entries(clothing))if(cost&&k!=='scarf'){
     let have=G.wardrobe.includes(k);row('wear-'+h.id+'-'+k,name,have?'In the wardrobe':'Includes a fitting for '+names[h.id]+'.',cost,k,have?'Wear':'Buy',have)
   }
 }
 if(tab==='plans'){
   html+='<small>Each plan comes with one finished piece. Make more under Furnish.</small>';
   for(let [k,cost] of Object.entries(blueprints)){let have=G.recipes.includes(k);row(k,GOODS[k][0],flavors[k],cost,k,have?'Furnish':'Unlock',have)}
 }
 if(tab==='food'){
   html+='<small>Still warm, fresh from Mi Casita down the road. '+names[h.id]+' will eat here under the oak.</small>';
   for(const [k,[name,price,desc]] of Object.entries(casita))row(k,name,desc,[price,0,0],k,'Buy')
 }
 if(tab==='swap'){
   trades.forEach(([from,to],j)=>{html+='<div class="row"><div>Give '+pay(from)+'</div><div>Get '+pay(to)+'</div>'+act('Trade','t'+j,true,!afford(from))+'</div>'})
 }
 html+=buttons(act('Walk home','home'),act('Leave shop','leave'));
 panel('Under the oak',html,k=>{
    if(k.startsWith('cat-')){shopAtTree(h,k.slice(4));return}
    if(k==='home'||k==='leave'){
      closePanel();follow=-1;tool();if(k==='home'){order(h,0,5);follow=h.id;save()}return
    }
    if(tab==='food'){
      if(!casita[k]||!afford([casita[k][1],0,0]))return;
      closePanel();cancelJob(h);adjust([casita[k][1],0,0]);focusId=h.id;
      if(paused)pauseGame();tool();beginActivity(h,{rest:k,origin:null});save();
      toast(names[h.id]+': “'+casita[k][3]+'”',3);return
    }
    if(tab==='swap'){
      let [cost,reward]=trades[+k.slice(1)];if(!afford(cost))return;
      adjust(cost);adjust(reward,1);save();sfx('reward');shopAtTree(h,tab,'“A fair trade. Shall we go again?”');return
    }
    if(tab==='pets'){
       let pet=G.pets.find(p=>p.k===k);
       if(!pet){
          if(!afford(friends[k][1]))return;adjust(friends[k][1]);
          pet={k,x:k==='worm'?-1:1,y:5,dir:1,steps:[],wait:4,pct:0,love:G.t+3};
          G.pets.push(pet);sfx('found')
       }
       closePanel();follow=-1;tool();let at=petAt(pet);cam.x=at.x;cam.y=at.y;camera();toast(friends[k][0]+' is in the burrow!');return
    }
    if(tab==='wear'){
       if(!G.wardrobe.includes(k)){if(!afford(clothing[k][1]))return;adjust(clothing[k][1]);G.wardrobe.push(k)}
       tryOn(h,k);sfx('reward');save();shopAtTree(h,tab,names[h.id]+' is wearing '+clothing[k][0]+'.');return
    }
    if(!G.recipes.includes(k)){if(!afford(blueprints[k]))return;adjust(blueprints[k]);G.recipes.push(k);storeItem(k);sfx('found')}
    closePanel();follow=-1;tool();home();shop(sectionFor(k))
 })
}


// Each pet takes the tunnel route to its own end of the stage.
function callBandPets(r,pets=G.pets){
 if(G.greeting&&pets.some(p=>p.k==='butterfly'))endGreeting();
 for(const pet of pets){
   const side=pet.k==='butterfly'?0:pet.k==='worm'?-1:1;
   pet.steps=underground([pet.x,pet.y],[r.x+side*(r.slots-1),r.y]).filter(a=>floor.has(idx(...a)));
   pet.pct=pet.wait=0;pet.band=true;pet.tempo=max(8*(pet.k==='worm'?1.55:3.14),pet.steps.length/1.7)
 }
}
function releaseBandPets(){
 for(let pet of G.pets)if(pet.band){delete pet.band;delete pet.tempo;pet.wait=.6}
}

