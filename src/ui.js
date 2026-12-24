let toastId,menuReturn,tipTimer,menuPress=null;
function placeMessage(){
 const el=$('toast');
 if(el.hidden||!el.getBoundingClientRect)return;
 if(flightHud){el.style.bottom='max(8vh, 20px)';return}
 // Fit above the controls in their current layout. Keep the skyline clear.
 const rect=el.getBoundingClientRect();
 let bottom=screenH-8;
 for(const id of ['dock','atlas','nav','track','hint']){
   const hud=$(id);if(hud.hidden)continue;
   const r=hud.getBoundingClientRect();
   if(r.bottom<screenH*.5||rect.left>=r.right+6||rect.right<=r.left-6)continue;
   bottom=min(bottom,r.top-11)
 }
 // Keep a find visible without covering the digger on short screens.
 const actor=el.classList.contains('treasureNotice')&&selectedHog();
 if(actor&&!actor.out&&view.h){
   const a=screenHog(actor),x=(a.x-view.x)*screenW/view.w,feet=(a.y-view.y)*screenH/view.h;
   const above=feet-50*a.scale*S-12;
   if(x>=rect.left-18*S&&x<=rect.right+18*S&&feet>bottom-rect.height-6&&above<bottom&&above-rect.height>110)bottom=above
 }
 el.style.bottom=round(screenH-bottom)+'px'
}
function toast(msg,sec=2.8){
 clearTimeout(toastId);
 const el=$(lock?'panelNote':'toast');$(lock?'panelText':'toastText').textContent=msg;el.hidden=false;
 if(!lock){el.classList.remove('appleNotice','treasureNotice','nightCall');placeMessage()}
 toastId=setTimeout(()=>el.hidden=true,sec*1000)
}
function tip(msg,x,y){
 const el=$('tip');if(!msg){el.hidden=true;return}
 if(!el.hidden&&el.textContent===msg&&el.pointerX===x&&el.pointerY===y)return;
 el.pointerX=x;el.pointerY=y;el.textContent=msg;el.hidden=false;el.style.left=clamp(x-el.offsetWidth/2,6,screenW-el.offsetWidth-6)+'px';
 el.style.top=(y+el.offsetHeight+24>screenH?y-el.offsetHeight-18:y+19)+'px'
}
document.querySelectorAll('[data-hint]').forEach(el=>{
 el.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){clearTimeout(tipTimer);tipTimer=setTimeout(()=>{if(!lock&&el.matches(':hover')&&el.offsetWidth)tip(el.dataset.hint,e.clientX,e.clientY)},550)}});
 el.addEventListener('pointerleave',()=>{clearTimeout(tipTimer);tip()})
});
function say(el,s){$(el).hidden=!s;$(el+'Text').textContent=s||''}
function dismissNotice(){
 clearTimeout(toastId);$('toast').hidden=true;$('panelNote').hidden=true
}
function dismissHint(){
 if(fillUndo&&mode==='dig'){clearTimeout(undoTimer);fillUndo=null;fillHint=false}
 if(fillMode)fillHint=false;
 $('hint').hidden=true;if(G.tips){G.tips=false;save()}placeMessage()
}
function tool(k='dig',opts=null){
 mode=k;plan=opts;if(k!=='dig')fillMode=false;earthButton();tip();$('toast').hidden=true;
 for(let id of ['dig','room','furnish','explore','family']){$(id).classList.toggle('on',id===k);$(id).setAttribute('aria-pressed',id===k)}
 syncSelection();
 earthHint();
 counters()
}
function deselect(){focusId=-1;follow=-1;tool();save()}
function clearSelection(){
 if(mode!=='dig'){tool();return}
 const h=selectedHog();
 deselect();
 if(h?.auto)toast(names[h.id]+' is still exploring. Choose Stop in Explore to end the search.',4)
}
function stopScout(h){
 cancelJob(h);if(follow===h.id)follow=-1;
 tool();save();toast(names[h.id]+' has stopped exploring.')
}
const paceLabel=h=>h.brisk?'Slow down':'Walk faster';
function changePace(){
 const h=selectedHog();
 if(!h||mode!=='dig'||h.flight)return;
 h.brisk=!h.brisk;
 syncSelection();save()
}
function toggleFollow(){
 const h=selectedHog();
 if(!h||mode!=='dig')return;
 if(follow===h.id)follow=-1;
 else{
   const q=screenHog(h);
   cam.x=q.x;cam.y=q.y-13;camera();
   follow=h.id
 }
 syncSelection()
}
function selectHog(h,recenter=false){
 focusId=h.id;follow=-1;G.tips=false;if(recenter){let {x,y}=screenHog(h);cam.x=x;cam.y=y-16;camera()}
 tool();sfx('tap');save()
}
function locate(h){selectHog(h,true);follow=h.id}
function hogAt(pos){
 let best,score=1;
 for(let h of G.crew){
   const {x,y,scale}=screenHog(h);
   const dx=(pos.x-x)/((h.id===5?18:15)*scale),dy=(pos.y-y+(h.id===5?16:22)*scale)/((h.id===5?15:18)*scale);
   const d=dx*dx+dy*dy;
   if(d<score){best=h;score=d}
 }
 return best
}
function pay(cost){return '<span class="price">'+cost.map((n,j)=>n?ic(['nut','wood','gem'][j])+'<span class="'+(n>G.stock[j]?'bad':'')+'">'+n+'</span>':'').join(' ')+'</span>'}
function wallet(){return '<div class="wallet">'+G.stock.map((v,j)=>ic(['nut','wood','gem'][j])+v).join('&nbsp; ' )+'</div>'}
const act=(name,key,primary=false,off=false)=>'<button class="action '+(primary?'primary':'')+'" data-go="'+key+'" '+(off?'disabled':'')+'>'+name+'</button>';
const buttons=(...list)=>'<div class="actions">'+list.join('')+'</div>';
function panel(name,html,handler){
 menuPainted=false;menuPress=null;
 if(typeof cancelMapGesture==='function')cancelMapGesture();
 tip();clearTimeout(tipTimer);keys.clear();hover=null;$('toast').hidden=true;
 $('panelNote').hidden=true;
 if(!lock)menuReturn=document.activeElement;
 $('heading').textContent=name;$('body').innerHTML=html;icons($('body'));$('body').onclick=e=>{let a=e.target.closest('button[data-go]');if(a){menuPainted=false;audioOn();handler(a.dataset.go)}};
 $('veil').hidden=false;$('veil').querySelector('.sheet').scrollTop=0;lock=true;
 refreshMenuScroll();$('close').focus({preventScroll:true})
}
function closePanel(){
 menuPress=null;if(typeof cancelMapGesture==='function')cancelMapGesture();
 if(mountainRide)return;
 if(screening)endScreening();
 if(concertPlayer)exitEncore();
 menuPainted=false;lock=false;$('panelNote').hidden=true;$('veil').hidden=true;$('body').onclick=null;
 if(menuReturn?.isConnected)menuReturn.focus({preventScroll:true});menuReturn=null;
 save()
}
// Categories are shortcuts. All indoor pieces fit any open furniture spot.
const sections={
 Den:['chair','bookcase','sofa','tv','light','fish'],
 Bedroom:['bed','quilt','bear','light','globe','lava'],
 Kitchen:['counter','stove','spices','preserves','breadTin','rootBins','pie','basket','mug'],
 Dining:['supper','mug','basket','pie','flowers','clock'],
 Office:['desk','bookcase','chair','light','clock','skyline'],
 Music:['banjo','record','xylo','drums','guitar','goat'],
 Gym:['weights','mat','mush'],
 Pool:['towels','float','fish'],
 Toys:['bear','blocks','rocket','wheel','train','xylo'],
 General:['pot','flowers','skyline','christmas','flies','globe','lava','clock','quilt']
};
const sectionFor=k=>Object.keys(sections).find(name=>sections[name].includes(k))||'General';
function furnishRoom(r){
 if(!r||r.kind==='cavern'&&!r.open)return;
 closePanel();tool();gotoRoom(r);
 const page={cavern:'General',blank:'General',kitchen:'Kitchen',dining:'Dining',gym:'Gym',pool:'Pool',office:'Office',music:'Music'}[r.kind]||['Den','Kitchen','Bedroom'][r.style]||'Den';
 shop(page,r)
}
function spaceForPiece(preferred){
 const available=furnishedSpaces().filter(r=>freeSlots(r).some(i=>!r.furn[i]));
 if(available.includes(preferred))return preferred;
 return available.find(r=>freeSlots(r).some(i=>!r.furn[i]&&onScreen(floorX(r,i),r.y*TILE-17,-20)))||available[0]
}
function startPlacing(k,r){
 closePanel();follow=-1;G.tips=false;
 const tv=k==='tv'&&!G.theaterEarned;
 const local=tv&&view.y<0&&abs(cam.x-aerial.x)<view.w/2+70;
 if(r&&!local&&!freeSlots(r).some(i=>!r.furn[i]&&onScreen(floorX(r,i),r.y*TILE-17,-20)))gotoRoom(r);
 if(tv&&view.y<0){
   // Keep the roof in reach beneath the top bar, including on a phone.
   cam.y=min(cam.y,view.h/2+aerial.y-(screenH<500?68:114)/S);
   camera()
 }
 tool('furnish',{k});sfx('pick')
}
function shop(page='Den',preferred){
 if(mode==='furnish'){tool();return}
 const tabs=Object.keys(sections).map(t=>act(t,'tab-'+t,t===page)).join('')+
   act('Finds','finds')+act('Entrance','yard');
 const tiles=sections[page].map(k=>{
   const locked=k in blueprints&&!G.recipes.includes(k);
   const cost=locked?'<span class="plans">'+ic('fox')+'Bramble</span>':G.attic[k]?'<span class="ok">Owned ×'+G.attic[k]+'</span>':pay(payFor(k));
   return '<button class="tile" data-go="'+k+'">'+ic(k)+'<span>'+GOODS[k][0]+'</span>'+cost+'</button>'
 }).join('');
 const html=wallet()+'<div class="choices furnishPages">'+tabs+'</div>'+
   '<small class="catalogNote">Indoor pieces fit any room or discovered cavern.</small>'+
   '<div class="shop catalog">'+tiles+'</div>'+buttons(act('Bramble’s plans','buy'))+'<small>Tap a placed piece to use, move or sell it.</small>';
 panel('Furnish',html,k=>{
   if(k==='yard'){entranceMenu();return}
   if(k==='finds'){findsMenu(preferred);return}
   if(k.startsWith('tab-')){shop(k.slice(4),preferred);return}
   if(k==='buy'||k in blueprints&&!G.recipes.includes(k)){closePanel();visitShop('plans');return}
   const special=k==='tv'&&!G.theaterEarned;
   if(!special&&!G.attic[k]&&!afford(payFor(k))){toast('Dig for more supplies. Red numbers show what you need.');return}
   const target=spaceForPiece(preferred);
   if(!target&&!special){toast('The rooms are full. Add a room or sell a piece first.');return}
   startPlacing(k,target)
 })
}
const flavors={
 drums:'Turn it up to 11 and get ready to chuck wood',
 guitar:'Freshly tuned by the Fret Doctor himself',
 goat:'Bring some pet sounds to your ensemble',
 christmas:'A star on top and one suspiciously burrito-shaped present underneath.',banjo:'Five strings and a respectable amount of twang.',pie:'A well-stocked cupboard with mismatched plates and a secret snack drawer.',train:'A wind-up toy train on a tiny wooden track. The only passengers are crumbs.',flies:'A little pocket of summer by the Rivanna.',chair:'The bookmark is a single blade of grass.',tv:'Local broadcasting, six feet under.',bookcase:'Every book is a mystery. Someone ate the covers.',pot:'Officially a member of the family.',fish:'The fish has named you Bubbles.',record:'Bramble sends a new record over whenever he remembers.',light:'A warm glow for cold evenings.',bed:'A duvet stuffed with dandelion fluff.',mug:'Acorn tea, steeped for exactly one small nap.',mush:'Grown locally. Very locally.',basket:'Carrots for now and carrots for later.',clock:'A bird with absolutely no sense of time.',sofa:'Springy cushions and a pocketful of lost change.',bear:'A very good listener. Terrible at keeping his stuffing in.',blocks:'A whole little town in a box.',rocket:'A wooden moon mission, powered by imagination.',wheel:'One puff is enough to get it spinning.',xylo:'Eight bright bars and two very enthusiastic mallets.',skyline:'Skyline Drive, painted from memory on the back of a picnic basket.',globe:'A snowy little cabin where the kettle is always on.',flowers:'Freshly picked along the path home.',quilt:'Every square was once a well-loved scarf.',lava:'The bubbles are on no particular schedule.'};
function inspect(r,i,occupant){
 const f=r.furn[i],k=f.k,g=GOODS[k],refund=payFor(k).map(v=>fl(v/2));
 if(k==='goat'){rememberParty('goat');bleat()}
 if(isFind(k)){inspectFind(r,i,occupant);return}
 let use=k==='breadTin'&&f.v?'Close the lid':k==='christmas'&&f.v?'Turn on lights':k==='light'&&f.v?'Turn on':k==='light'?'Turn off':g[5];
 panel(g[0],'<div class="item">'+ic(k)+'<div>'+flavors[k]+'<div>'+ic('heart')+' '+g[4]+' comfort</div></div></div>'+buttons(act(use,'use',true),act('Walk here','walk'),selectOccupant(occupant),act('Move item','move'),act('Sell','sell')),cmd=>{
   if(cmd==='walk'){walkTo(floorX(r,i)/TILE,r.y);return}
   if(cmd==='use'&&k==='pie'){snackDrawer(r,i);return}
   if(cmd==='use'&&k==='skyline'){viewPainting(r,i);return}
   if(cmd==='who'){chooseOccupant(occupant);return}
   if(cmd==='sell'){panel('Sell this piece?','<div class="item">'+ic(k)+'<div>Return the '+g[0].toLowerCase()+' for '+pay(refund)+'</div></div>'+buttons(act('Keep it','no'),act('Sell','yes',true)),key=>{
     if(key==='yes'){stopActivities(r);r.furn[i]=null;adjust(refund,1);sfx('sell');closePanel();tool()}else inspect(r,i)
   });return}
   closePanel();G.tips=false;follow=-1;
   if(cmd==='move'){stopActivities(r);tool('furnish',{k,from:r,i});return}
   f.until=G.t+4;let x=floorX(r,i),y=r.y*TILE;
   const captions={goat:'One more time, with bleating!',drums:'A little roll around the kit.',guitar:'A little picking on the porch.',preserves:'Sorted by how sticky the lids are.',rootBins:'The potatoes have been promoted.',breadTin:f.v?'Safe from Pip. For now.':'Still warm from the oven!',counter:'A little flour, a little elbow grease.',stove:'Just one more stir.',spices:'A… a… achoo!',supper:'Pass the cornbread!',desk:'Dear Mr. Postmaster…',weights:'One more rep!',mat:'Breathe in. Stretch out.',towels:'Fresh from the clothesline!',float:'Ready for a dip!',banjo:'Live from the Paramount!',pie:'Something smells good!',train:'Chugga chugga… toot toot!',flies:'An evening on the Rivanna.',chair:'One more chapter…',bookcase:'Let’s see what’s inside…',pot:'New leaf, who dis?',fish:'Bloop!',bed:'Zzz…',mug:'Tea for two!',mush:'Boing!',basket:'Crunch!',clock:'Cuckoo!',sofa:'Mind the springs!',bear:'A squeeze for a dear friend.',blocks:'New construction!',rocket:'Three, two, one…',wheel:'Whoosh!',xylo:'A little scale in C.',globe:'A snow day!',flowers:'A fresh bouquet!',quilt:'A new patchwork pattern.',lava:'Look at those bubbles!'};
   if(['blocks','flowers','quilt','lava','towels','float','rootBins','preserves'].includes(k))f.v=(f.v+1)%3;
   if(k==='tv')f.v=(f.v+1)%4;if(k==='light'||k==='christmas'||k==='breadTin')f.v=1-f.v;
   let msg=k==='christmas'?(f.v?'All is calm.':'All is bright!'):k==='tv'?['Blue Ridge Weather','Love in Belmont','Test pattern','TV off'][f.v]:k==='light'?(f.v?'Lights out':'Lights on'):captions[k];
   burst(x,y-25,6,light);
   if(paused)pauseGame();
   if(k==='record'){
     if(soloist())soloist().quiet=true;
     cueRecord(nextRecord(G.song));
     msg='Now playing '+records[G.song].name
   }else if(k==='xylo'){sfx('scale');f.until=G.t+1.2}
   else if(k==='goat'){bleat();f.until=G.t+speed}
   else if(!playedPiece(k))sfx(k==='clock'?'chirp':'reward');
   if(playedPiece(k)||additions[k]?.[6]||['chair','mug','basket','bed','mush','bookcase','banjo','pie','pot','fish','sofa','bear'].includes(k)){
     let h=activityHog(x/TILE,r.y);
     if(!h){toast('Everyone is busy. Use Family to stop a job first.');return}
     focusId=h.id;
     if(k==='fish'||k==='stove')workBeside(h,r,x/TILE,k);
     else sendToActivity(h,x/TILE,r.y,k);
     gotoRoom(r)
   }
   tool();toast(msg);save()
 })
}
function mapClick(u,v,fromRight=false,pressed=hogAt({x:u,y:v}),pet=petHit(u,v),wing=wildWing(u,v)){
 audioOn();if(lock)return;
 if(mode==='room'){
   let r=roomAt(u,v);
   const issue=placementIssue(r,null,v);
   if(issue){toast(issue[1],4);return}
   if(!afford(r.cost)){tool();toast('Collect more supplies first.');return}
   let h=directHog(r.x,r.y);order(h,r.x,r.y,r);tool();toast(names[h.id]+' is digging your new room.');save();return
 }
 let a=whichRoom(u,v);
 if(mode==='furnish'&&plan){
   if(carSlotHit(u,v)){parkToyCar();return}
   if(signalHit(u,v)){tuneTheater();return}
   if(!a){toast(plan.guided?'The car fits on the + just beside the sign.':'Tap a glowing + inside a room.');return}
   let i=slotPick(a,u);if(i===undefined){toast('This room is full. Try another one.');return}
   if(plan.k==='findCar'&&!validToyPlan()){tool();return}
   let item=fItem(plan.k);
   if(plan.from){item=plan.from.furn[plan.i];plan.from.furn[plan.i]=null}
   else if(G.attic[plan.k]){G.attic[plan.k]--;G.made++}
   else {if(!afford(payFor(plan.k))){toast('Dig for more supplies first.');return}adjust(payFor(plan.k));G.made++}
   a.furn[i]=item;
   for(let h of G.crew)if(h!==selectedHog()&&!h.job&&!h.sit&&h.y===a.y&&abs(h.x-floorX(a,i)/TILE)<2){
     let spot=openSpot(h.x,h.y,h);if(spot!==h.x)order(h,spot,h.y,null,false,true)
   }
   item.until=G.t+1.5;burst(floorX(a,i),a.y*TILE-20,18,'#ffce3a');tool();save();sfx('reward');return
 }
 if(mode==='dig'&&carAtSign(u,v)){rideQuestion();return}
 // A room is a walking surface. The pencil and secondary gesture own the editor.
 if(a?.kind==='theater'&&(fromRight||v<a.y*TILE-6&&!pressed&&!pet)){cinemaMenu(a);return}
 const discovery=!a&&siteAt(u,v);
 if(discovery){siteMenu(discovery);return}
 if(a&&(fromRight||pencilHit(a,u,v)||a.kind==='cavern'&&cavernLabel(a,u,v))){roomDetails(a);return}
 let h=pressed;
 if(!fromRight){
   if(!h&&hilltop(u,v)){inspectSurface(u,v);return}
   if(wing&&!h&&butterfliesAwake()){butterflyMenu(wing);return}
   if(pet){petMenu(pet);return}
   if(a){
     if(drumHit(u,v)){drummerMenu(a);return}
     const i=pieceAt(a,u,v);
     if(i!==-1){inspect(a,i,h);return}
     if(fixtureHit(a,u,v)){fixtureMenu(a,h,u);return}
   }
   if(h){if(focusId===h.id)member(h);else selectHog(h);return}
 }
 if(a?.kind==='cavern'){walkCavern(a,u);return}
 if(v<14){
   // Allow the fireflies to finish landing even if a last sky tap comes in.
   if(inFlightSky(v)){if(canSteer(v))steerTo(u,v);return}
   const bypass=fromRight||!!selectedHog()&&v>=onTrail(u)-3;
   if(!bypass&&inspectSurface(u,v))return;
   if(!bypass&&signHit(u,v))walkMenu();
   else if(!bypass&&merchantHit(u,v))visitShop();
   else if(!bypass&&abs(u-42)<13&&v>-32)journal();
   else if(!bypass&&abs(u+44)<15&&v>-34)help();
   else surfaceWalk(u);
   return
 }
 let {x,y,node}=groundGoal(u,v,a);
 if(fillMode&&!a&&!node){
   const tile=fillAt(u,v);
   if(tile!=null)[x,y]=decode(tile);
   if(!floor.has(idx(x,y))){toast('Hold a tunnel to fill it. Tap Fill to switch back to Dig.');return}
 }
 h=directHog(x,y);order(h,x,y);h.job.settle=true;tool();save()
}
function family(ex=false){
 let list=G.crew.map(h=>'<div class="row crewRow" role="group" aria-label="'+names[h.id]+'">'+ic('hog'+h.id)+'<div><h2>'+names[h.id]+'</h2><small>'+status(h)+(isReading(h)?' · '+titleLine(h):'')+'</small></div>'+act(ex?(h.auto?'Stop':'Explore'):'Select','s'+h.id,!h.job)+act('Details','d'+h.id)+'</div>').join('');
 if(!ex)list+=buttons(act('Outfits','wardrobe',true),act('Visit shop','market'))+'<h2>Pets</h2>'+(G.pets.map(p=>'<div class="row petRow">'+ic(p.k)+'<div>'+friends[p.k][0]+'<small>'+p.k+'</small></div>'+(p.k==='butterfly'?act('Pet Steve','greet',true,!!p.band||!steveFriend(p)):'')+act('Details','pet-'+p.k)+'</div>').join('')||'<small>Bramble has a worm and a cicada looking for a home.</small>');
 if(!ex)list=buttons(act(G.crew.length<6?'Add roommates':'Roommates','mates',true))+list;
 if(ex)list='<p>Choose a scout to dig for supplies. Tap <b>×</b> to deselect them while they keep exploring. Tap <b>Stop</b> here or beside their name to end the search.</p>'+list;
 else list='<small>Choose a resident to direct them. Your choice sticks until you switch or tap ×.</small>'+list;
 panel(ex?'Explore':'The family',list,key=>{
   if(key==='market'){closePanel();visitShop();return}
   if(key==='greet'){closePanel();tool();meetSteve(stevePet());return}
   if(key.startsWith('pet-')){petMenu(G.pets.find(p=>p.k===key.slice(4)));return}
   if(key==='wardrobe'){panel('Choose a resident',G.crew.map(h=>'<div class="row">'+ic('hog'+h.id)+'<div>'+names[h.id]+'</div>'+act('Outfits','w'+h.id)+'</div>').join(''),k=>outfitMenu(resident(+k.slice(1))));return}
   if(key==='mates'){roommates();return}
   let h=resident(+key.slice(1));if(!h)return;
   if(key[0]==='d'){member(h);return}
   closePanel();selectHog(h,true);
   if(ex){
     if(h.auto)stopScout(h);
     else{explore(h);follow=h.id;toast('Following '+names[h.id]+'. Drag to look elsewhere.')}
     save()
   }
 })
}
function member(h){
 const room=whichRoom(h.x*TILE,h.y*TILE),slot=room?.furn.findIndex((f,i)=>f&&abs(floorX(room,i)-h.x*TILE)<22);
 panel(names[h.id],'<div class="item">'+ic('hog'+h.id)+'<div><b>'+status(h)+'</b><br>'+(isReading(h)?titleLine(h)+'<br>':'')+['Loves a good novel. Eats the occasional page.','Claims the entire pantry is a single serving.','Collects rocks that look like other rocks.','She can name every butterfly in the meadow. Some of them are called Steve.','She paints the mountains from memory. They rarely sit still.','A little raccoon in a very big hurry. He has never seen the bottom of his pockets.'][h.id]+'</div></div>'+buttons(h.id>=3?act(tricks[h.id].name,'trick',true):'',act('Select','pick',h.id<3),h.auto?'':act('Explore','ex'),act('Outfits','wear'),act('Visit shop','visit'),act(h.auto?'Stop exploring':'Stop','stop',h.auto,!h.job&&!h.sit&&!h.auto),h.secondBreakfast?act('Second breakfast?','breakfast'):'' ,slot>=0?act('Use '+GOODS[room.furn[slot].k][0],'item'):''),cmd=>{
   if(cmd==='trick'){performTrick(h);return}
   if(cmd==='breakfast'){
     closePanel();locate(h);h.chatter=8;toast('Pip: “But what about second breakfast?”',5);save();return
   }
   if(cmd==='item'){selectHog(h);inspect(room,slot);return}
   if(cmd==='wear'){outfitMenu(h);return}
   if(cmd==='visit'){closePanel();selectHog(h);visitShop();return}
   if(cmd==='stop'&&h.flight){
     closePanel();focusId=follow=3;h.flight.controls=false;
     beginLanding(h);tool();if(paused)pauseGame();save();return
   }
   closePanel();selectHog(h,true);
   if(cmd==='stop'){if(h.auto){stopScout(h);return}cancelJob(h);tool()}if(cmd==='ex'){explore(h);follow=h.id}save()
 })
}
function bigMap(){
 panel('Burrow map','<canvas id="bigMap" width="241" height="129"></canvas><p>'+percent()+'% explored · '+G.dug+' tiles dug · '+G.found+' chests</p><small>'+bands[band(cam.y/TILE)]+' · Depth '+max(0,round(cam.y/TILE))+'</small><small>Tap the map to jump there. Dark soil hides undiscovered caches. Use Home to get back.</small>'+buttons(act('Home','home'),act('Journal','log')),k=>{if(k==='log')journal();else {closePanel();home()}});
 miniMap(true);$('bigMap').onclick=e=>{moveMap($('bigMap'),e);closePanel()}
}
function supplies(){
 panel('Your supplies',wallet()+'<p>'+ic('nut')+' <b>Acorns</b> buy furnishings and help roommates move in. Carrots and mushrooms are worth acorns too.</p><p>'+ic('wood')+' <b>Wood</b> builds rooms and furniture. Small rooms start at 7 acorns and 6 wood.</p><p>'+ic('gem')+' <b>Gems</b> power the fancier pieces. Look for sparkling clusters.</p><p>'+ic('heart')+' <b>'+comfort()+' comfort</b> comes from furniture. Aim for 80 to complete your cozy home.</p><small>Each new tunnel tile earns an acorn. You also earn wood every second tile and a gem every ninth tile.</small>'+buttons(act('Open journal','log')),journal)
}
function help(){
 save();
 panel('How to Play','<p>Help these groundhogs and their friends build their underground home. There’s no time limit.</p><p><b>Choose a groundhog.</b> Tap Follow to keep them in view, or drag the map to look elsewhere. Walk faster doubles that resident’s walking speed until you tap Slow down. Digging takes the same time.</p><p><b>Dig.</b> Tap soil, supplies or a treasure box marked with a question mark. A box opens when you step on its tile. A shovel means dig, paw prints mean walk. On touchscreens, press the ground to preview your move or drag to pan. Tap a groundhog or choose one in Family. The same one takes every order until you switch or tap ×. With no selection, your first move picks a helper. Tap an open spot to walk there. Tap an object or pet to choose Walk or an activity.</p><p><b>Fill.</b> Tap Dig to swap your shovel for a dump truck. Press and hold a tunnel, then release to fill one section or drag along it to fill several. A quick tap still walks and a quick swipe pans. Start at a dead end and leave a path home. Tap Undo to reopen the last stretch, or tap Fill to switch back to digging.</p><p><b>Room.</b> Choose a size, a room type and a finish, then tap clear soil. Tap a room’s pencil, hold in the room or right-click for activities, Jam Sesh and renovations. Build a Blank room for a clean slate. You can also find rooms under Room → Renovate.</p><p><b>Furnish.</b> Browse by room, then tap a glowing + in any room or discovered cavern. Caverns keep their natural walls. Finds holds things you dig up. Entrance has decorations for outdoors. Tap a piece to use it or rearrange the room. The piano offers a solo or a Jam Sesh. Each player has a favorite tune.</p><p><b>Above ground.</b> Tap grass or mist to walk. The mist lifts as you explore and stays gone on future visits. Tap a landmark to reread its story or order a snack. Hold on the surface to walk past an object. Tap the C’ville sign or open the journal for scenic walks or Shop to visit Bramble under the oak. Trade supplies for new furniture, pets or outfits. Watch for butterflies. Tap one to interact. You can adopt one for free and find it under Family.</p><p><b>Explore.</b> Pick a scout to search for supplies automatically. The × clears your selection while the scout keeps digging. Choose Stop in Explore or Stop exploring beside the scout’s name. Open Family and choose Add roommates to meet Kiki, Maple and Jimothy. Each needs one extra room.</p><p><b>Journal.</b> Follow the clues under Deep discoveries, then tap what you uncover. Each region has a little cavern to explore. Tap its sign to furnish it. Complete the journal to unlock more.</p><p><b>Look around.</b> Drag the ground or minimap. Pinch or scroll to zoom. The house takes you home.</p><small>WASD or arrow keys pan · 1–6 tools · N music · Space pauses · Esc cancels · Home centers · J journal · M map · H help</small><p><b>Saving.</b> Use the gear to export a dated save file, import it on another device, or start a new game. Keep a copy outside your browser before clearing site data.</p>'+buttons(act('Settings','settings'),act('Back to the burrow','back',true)),k=>k==='settings'?settingsMenu():closePanel())
}
function pieceAt(a,u,v){
 return a.furn.findIndex((f,i)=>{
   if(!f)return false;
   if(a.kind==='pool'&&f.k==='float'){
     const [x,y]=floatSpot(a,i);
     return abs(u-x)<=(twinTubes(a)?11:17)&&abs(v-y)<=10
   }
   return pieceHit(f.k,u-floorX(a,i),a.y*TILE-v)
 })
}
function atFeet(){
 let h=selectedHog();
 if(!h||h.job||h.out||h.activity==='steve'||mode!=='dig')return;
 let r=whichRoom(h.x*TILE,h.y*TILE);
 if(!r)return;
 let i=r.furn.findIndex((f,i)=>f&&abs(h.x*TILE-floorX(r,i))<=20);
 if(i>=0||r.kind==='theater'||styles[r.kind]?.[3])return {r,i}
}
function useAtFeet(){
 const a=atFeet();if(a)a.r.kind==='theater'?cinemaMenu(a.r):a.i<0?fixtureMenu(a.r):inspect(a.r,a.i)
}
function syncSelection(){
 skyControls();
 const h=selectedHog();
 const active=mode==='dig'&&h,scout=active&&h.auto;
 const label=mode==='room'?roomName(plan)+' · Cancel':mode==='furnish'?GOODS[plan.k][0]+' · Cancel':h?names[h.id]:'';
 const detail=active?status(h):'';
 $('track').hidden=!label;
 if($('trackLabel').textContent!==label)$('trackLabel').textContent=label;
 if($('trackStatus').textContent!==detail)$('trackStatus').textContent=detail;
 $('trackStatus').hidden=!detail;
 $('useHere').hidden=!!scout||!atFeet();
 $('trackStop').hidden=!scout;
 const task=$('trackAction'),clear=$('clearTrack'),camButton=$('trackFollow');
 const hint=!active?'Cancel placement':scout?'Deselect · keep exploring':h.job?'Deselect · keep walking':'Deselect';
 if(clear.dataset.hint!==hint){clear.dataset.hint=hint;clear.setAttribute('aria-label',hint)}
 task.hidden=!active||!!h.flight;
 camButton.hidden=!active;
 if(!active)return;
 const following=follow===h.id,verb=following?'Following':'Follow';
 if(camButton.textContent!==verb)camButton.textContent=verb;
 camButton.setAttribute('aria-pressed',String(following));
 camButton.dataset.hint=(following?'Stop following ':'Follow ')+names[h.id];
 if(task.textContent!==paceLabel(h))task.textContent=paceLabel(h);
 task.setAttribute('aria-pressed',String(!!h.brisk));
 task.dataset.hint=h.brisk?'Return to a stroll':'Double walking speed for '+names[h.id]
}
function pencilAt(r){if(r.kind==='cavern')return [r.x*TILE+75,r.y*TILE-81];return [r.x*TILE+half(r)-13,r.y*TILE-ht(r)+9]}
function pencilHit(r,u,v){
 let [x,y]=pencilAt(r);
 return abs(u-x)<=12&&abs(v-y)<=12
}
function roomPencil(r){
 if(r.kind==='theater')return;
 const [x,y]=pencilAt(r),q=hover&&coords(hover.x,hover.y);
 at(x,y,()=>{
   const warm=q&&pencilHit(r,q.x,q.y);
   box(-10,-10,21,22,ink,4);box(-9,-9,19,19,'#964a24',3);
   box(-8,-8,17,16,warm?'#fff8bb':'#ffc459',3);b(-5,-8,11,1,'#ffeeaf');
   poly([-6,6,-5,1,2,-6,6,-3,-1,5],ink);l(-3,2,2,-3,'#b44e22',2);
   l(-3,2,2,-3,white);b(3,-5,2,2,'#fc8561');b(-4,3,2,2,'#ffeebb');p(-5,5,ink)
 })
}
