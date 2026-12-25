'use strict';
const path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'docs/play.html'),'utf8');
const code=html.split('<script id="engine">')[1].split('function pauseUI(){')[0];
const stub=()=>({getContext:()=>({fillRect(){},clearRect(){}}),dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},hidden:true});
const document={getElementById:stub,createElement:stub,querySelectorAll:()=>[],hidden:false};
function tests(){
 let prompt=null,action=null;
 const store=new Map();
 globalThis.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
 globalThis.pauseUI=()=>{};
 lock=false;
 toast=s=>{};routeCursor=()=>'';miniMap=home=earthHint=()=>{};
 tool=(k='dig',q=null)=>{mode=k;plan=q};
 panel=(name,html,fn)=>{prompt=html;action=fn;lock=true};
 closePanel=()=>{lock=false;prompt=action=null};
 audioOn=burst=icons=placeMessage=carMotor=sfx=()=>{};
 screenW=1100;screenH=700;game.width=600;game.height=375;cam.zoom=1;originTop=-105;
 loadGame(true);camera();
 assert.deepEqual(supperParty(),{guests:[6,0,7,2,1]});
 // A raccoon-only unlock must not implicitly invite Maple or Kiki.
 G.crew.push(newHog(5,0,5,1));G.pets.push({k:'worm'});
 assert.deepEqual(supperParty(),{guests:[6,0,7,2,1,5,8]});
 G.crew.push(newHog(4,0,5,1),newHog(3,0,5,1));
 G.pets.push({k:'cicada'},{k:'butterfly',hue:2});
 assert.deepEqual(supperParty(),{guests:[9,4,6,0,7,2,1,3,5,8,10],wing:2});
 assert.deepEqual(gathering(),[9,4,6,0,7,2,1,3,5,8]);
 loadGame(true);camera();
 console.log('PASS • Shared guest list, out-of-order unlocks, pets and butterfly colors')
 const validate=()=>parseSave(serializeSave(datedSave())).world;
 assert.equal(G.collect.findCar,undefined);
 const chests=[...nodes.values()].filter(n=>n.t==='chest');
 assert.ok(chests.length>=3);
 for(let i=0;i<3;i++){
   const a=chests[i];acquire(a.x,a.y);
   assert.ok(G.collect['find'+i]);assert.equal(!!G.collect.findCar,i>=2);
   acquire(a.x,a.y);assert.equal(G.found,i+1)
 }
 assert.equal(G.attic.findCar,1);
 assert.equal(GOODS.findCar[0],'Toy car');
 // Find first, without seeing the hint.
 placeFind('findCar');assert.equal(mode,'furnish');assert.equal(plan.guided,false);
 assert.ok(carSlotHit(carBayX,carBayY()-16));
 const r=G.rooms[0],i=r.furn.findIndex(f=>!f),x=floorX(r,i),y=r.y*TILE;
 mapClick(x,y-12,false,null,null,null);assert.equal(locateItem('findCar').r,r);
 assert.equal(G.attic.findCar,0);validate();
 // Look from a distance, visit the sign, and choose No from Finds.
 const stop=walks.find(a=>a[0]===-117);
 visitLandmark(stop,G.crew[2]);assert.ok(!G.carRead);closePanel();
 const p=G.crew[2],was=[p.x,p.y,p.out];
 p.x=-117;p.y=0;p.out=true;visitLandmark(stop,p);
 assert.equal(G.carRead,true);assert.ok(prompt.includes('If only we had a car'));closePanel();
 [p.x,p.y,p.out]=was;
 placeFind('findCar');assert.match(prompt,/Nice day/);action('no');
 assert.match(prompt,/Put away/);action('move');action('yes');
 assert.equal(plan.guided,true);tool();assert.ok(r.furn[i]?.k==='findCar');
 // Cancel is non-destructive. Park the very same display piece.
 placeFind('findCar');action('yes');assert.equal(plan.from,r);
 mapClick(carBayX,carBayY()-16,false,null,null,null);
 assert.ok(!G.sanctuaryUnlocked);
 assert.equal(G.carParked,true);assert.equal(r.furn[i],null);assert.equal(G.attic.findCar,0);
 let placed=validate();
 loadGame(false,placed);assert.ok(G.carParked&&G.carRead);
 mapClick(carBayX,carBayY()-16,false,null,null,null);assert.match(prompt,/mountains are calling/);
 action('later');assert.ok(G.carParked&&!lock);
 // Call Pip must be optional, select only Pip, and refund interrupted work once.
 focusId=1;
 const original=G.crew[1],stayed=[original.x,original.y,original.out],pip=resident(2);
 const saved=G.stock.slice();
 order(pip,0,10,{cost:[2,4,0]});
 const job=pip.job;
 mapClick(carBayX,carBayY()-16,false,null,null,null);
 assert.match(prompt,/Pip has the keys\.\.\./);assert.match(prompt,/Call Pip/);
 action('later');assert.equal(pip.job,job);assert.equal(focusId,1);
 assert.equal(G.stock[1],saved[1]-4);assert.ok(!mountainRide&&!G.sanctuaryUnlocked);
 rideQuestion();action('call');
 assert.ok(!pip.job&&pip.out&&pip.y===0&&abs(pip.x*TILE-carBayX)<70);
 assert.equal(focusId,2);assert.deepEqual(G.stock,saved);
 assert.deepEqual([original.x,original.y,original.out],stayed);
 assert.ok(!lock&&!mountainRide&&!G.sanctuaryUnlocked);
 assert.equal(validate().focusId,2);
 rideQuestion();assert.match(prompt,/mountains are calling/);action('later');
 assert.ok(G.carParked&&!G.attic.findCar);

 placeFind('findCar');action('store');assert.ok(!G.carParked&&G.attic.findCar===1);
 // Direct parking is valid, even before reading the sign, with all rooms full.
 G.carRead=false;G.trail=[];resetSkyline();G.rooms.forEach(q=>q.furn=q.furn.map(f=>f||fItem('chair')));
 placeFind('findCar');assert.equal(mode,'furnish');parkToyCar();assert.ok(G.carParked);
 assert.ok(!beyondHome(carStop*TILE));assert.ok(!G.carRead);
 assert.ok(beyondHome(-65*TILE),'parking leaves the middle of the ridge undiscovered');
 // Reject duplicate locations and verify pre-feature migration.
 const copy=validate();copy.attic.findCar=1;
 assert.throws(()=>portableWorld(copy));
 loadGame(false,{...starting(),found:8,sights:[-117],theaterEarned:true,encore:true});
 assert.equal(G.carRead,true);
 assert.equal(G.attic.findCar,1);assert.ok(G.theaterEarned&&G.encore);
 restoreCollection();assert.equal(G.attic.findCar,1);
 const legacy=validate();delete legacy.collect.findCar;delete legacy.attic.findCar;
 delete legacy.carRead;delete legacy.carParked;loadGame(false,portableWorld(legacy));
 assert.equal(G.attic.findCar,1);assert.ok(G.collect.findCar);
 loadGame(true);assert.ok(!G.carRead&&!G.carParked&&!G.collect.findCar);
 assert.deepEqual(radioKeys(),[0,1,2]);
 assert.equal(soloCue({activity:'piano',id:2}),5);
 assert.ok(![5,10,15,19].some(isRecord));
 for(const movie of [false,true])for(const jam of [false,true]){
   loadGame(false,{...starting(),theaterEarned:movie,songUnlocked:jam,song:2,music:false});
   const previous=radioKeys();
   assert.ok(!previous.includes(sanctuaryKey));
   unlockSanctuary();unlockSanctuary();
   assert.equal(G.song,2);assert.equal(G.music,false);
   assert.equal(JSON.parse(store.get(SAVE)).sanctuaryUnlocked,true);
   assert.deepEqual(radioKeys(),[...previous,sanctuaryKey]);
   assert.equal(nextRecord(previous[previous.length-1]),sanctuaryKey);
   assert.equal(nextRecord(sanctuaryKey),0);
   assert.equal(records[sanctuaryKey].name,'Sanctuary');
   assert.equal(records[sanctuaryKey].style,'For all who seek wonder.');
   G.song=sanctuaryKey;
   const pack=validate();loadGame(false,{...pack});
   assert.ok(G.sanctuaryUnlocked);assert.equal(G.song,sanctuaryKey);
   assert.throws(()=>portableWorld({...pack,song:5}));
   assert.throws(()=>portableWorld({...pack,sanctuaryUnlocked:'true'}));
   assert.equal(unlockHearth(),true);assert.equal(unlockHearth(),false);
   assert.equal(G.song,sanctuaryKey);assert.equal(G.music,false);
   assert.equal(JSON.parse(store.get(SAVE)).hearthUnlocked,true);
   assert.deepEqual(radioKeys(),[...previous,sanctuaryKey,hearthKey]);
   assert.equal(records[hearthKey].name,'Homer’s Hearth');
   assert.equal(nextRecord(sanctuaryKey),hearthKey);
   assert.equal(nextRecord(hearthKey),0);
   G.song=hearthKey;
   const hearthSave=validate();loadGame(false,hearthSave);
   assert.ok(G.hearthUnlocked);assert.equal(G.song,hearthKey);
   assert.throws(()=>portableWorld({...hearthSave,hearthUnlocked:'yes'}));
   loadGame(false,{...pack,song:hearthKey});
   assert.ok(!G.hearthUnlocked);assert.equal(G.song,0);
   delete pack.sanctuaryUnlocked;loadGame(false,pack);
   assert.ok(!G.sanctuaryUnlocked);assert.equal(G.song,0)
 }
 unlockSanctuary();unlockHearth();loadGame(true);assert.ok(!G.sanctuaryUnlocked&&!G.hearthUnlocked);
 // Monticello works both in sunlight and at night, and the saved state is portable.
 for(const t of [30,210]){
   G.t=t;assert.ok(!G.flagRaised);
   mapClick(MONTICELLO_X,-60,false,null,null,null);
   assert.ok(G.flagRaised);assert.equal(validate().flagRaised,true);
   flagLift=1;mapClick(MONTICELLO_X+46,-68,false,null,null,null);
   assert.equal(G.flagRaised,false);assert.equal(validate().flagRaised,false)
 }
 assert.throws(()=>portableWorld({...validate(),flagRaised:'yes'}));
 assert.equal(walks.find(a=>a[0]===-91)[2],'The conductor accepts acorns, but Pip prefers to drive – to feel the wind in his fur.');
 // Each resident has a walking pace, without changing independent digging time.
 for(let i=0;i<6;i++){
   const h=resident(i)||newHog(i,0,5,1);h.job={};h.brisk=false;
   const normal=travelCost(h,[0,0,1],false),dig=travelCost(h,[0,1],true);
   h.brisk=true;assert.equal(travelCost(h,[0,0,1],false),normal/2);
   assert.equal(travelCost(h,[0,1],true),dig);
   h.job.scenic=true;const fast=travelCost(h,[0,0,1],false);
   h.brisk=false;assert.equal(travelCost(h,[0,0,1],false),fast*2);
   h.job=null
 }
 resident(2).brisk=true;assert.equal(validate().crew[2].brisk,true);
 const scout=resident(1),volume=[],tips=[];
 sfx=(name,gain)=>volume.push([name,gain]);toast=msg=>tips.push(msg);
 screenW=390;screenH=844;scout.auto=true;popups=[];
 view={x:-200,y:0,w:400,h:390};
 const food=G.stock[0];
 acquire(-7,2,false,scout);
 assert.deepEqual(volume.pop(),['reward',1]);assert.ok(G.stock[0]>food);
 assert.ok(G.collect.samplenuts);assert.equal(popups.length,0);
 acquire(15,4,false,scout);assert.deepEqual(volume.pop(),['reward',.18]);
 assert.equal(popups.length,0);assert.equal(tips.length,0);
 G.found=12;acquire(2,10,false,scout);
 assert.equal(tips.length,0);assert.deepEqual(volume.pop(),['found',1]);
 scout.auto=false;acquire(-6,10,false,scout);assert.equal(popups.length,1);
 screenW=1100;screenH=700;scout.auto=true;acquire(7,2,false,scout);
 assert.equal(popups.length,2);
 console.log('PASS • Call Pip, refunds, flag, walking pace, mobile scouting and offscreen volume')
 console.log('PASS • Sanctuary and Homer’s Hearth unlocks, selection, prior music IDs, muted arrival, rotation and save round trip')
 console.log('PASS • treasure, clue, furniture, cancellation, traveling, uniqueness, old saves, reset')
}
vm.runInNewContext(code+'\n('+tests.toString()+')()',{document,assert,console,setTimeout,clearTimeout,innerWidth:1100,innerHeight:700})
