// Run with node test_progress.cjs. No browser profile or real save is used.
'use strict';
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const source = join(__dirname, 'src');
const hosted=join(__dirname,'docs/play.html');
const engine=existsSync(hosted)
  ? readFileSync(hosted,'utf8').split('<script id="engine">')[1]
  : JSON.parse(readFileSync(join(__dirname,'dist/index.html'),'utf8').split('id="game-code">')[1].split('</script>')[0]);
const code=engine.split('function pauseUI(){')[0];
assert.ok(code.includes('function requestFill('), 'Rebuild before running the tests');
const canvas = () => ({
  getContext: () => ({ fillRect(){}, clearRect(){} }),
  classList:{ contains(){return false}, remove(){}, add(){}, toggle(){} },
  setPointerCapture(){}, setAttribute(){}, style:{}, dataset:{}
});
const document = {getElementById: canvas,createElement:canvas,querySelectorAll:()=>[]};
const context = {assert,document,console,setTimeout,clearTimeout,innerWidth:375,innerHeight:750};
const controls=readFileSync(join(source,'main.js'),'utf8');
const gestures=controls.slice(controls.indexOf('let pointers='),controls.indexOf('const menuTarget'))+
 controls.slice(controls.indexOf('function pair()'),controls.indexOf('function moveMap('));
vm.runInNewContext(code+gestures+'\n('+tests.toString()+')()',context).catch(error=>{
  console.error(error);process.exitCode=1
});

async function tests(){
 const data=new Map();
 let fail='',notice='';
 globalThis.localStorage={
   getItem:key=>data.get(key)??null,
   setItem(key,value){if(key===fail)throw Error('Quota');data.set(key,value)},
   removeItem:key=>data.delete(key)
 };
 globalThis.pauseUI=()=>{};
 toast=message=>notice=message;
 routeCursor=()=>'';tool=home=miniMap=closePanel=earthHint=()=>{};
 loadGame(true);
 // The theater and jam use independent unlocks, including on migrated saves.
 for(const jam of [false,true])for(const movie of [false,true]){
   loadGame(false,{...starting(),songUnlocked:jam,theaterEarned:movie});
   const keys=[0,1,2,...(jam?[3]:[]),...(movie?[4]:[])];
   assert.deepEqual(radioKeys(),keys);
   for(let i=0;i<keys.length;i++)assert.equal(nextRecord(keys[i]),keys[(i+1)%keys.length]);
   G.song=4;
   const old=parseSave(serializeSave(datedSave())).world;
   loadGame(false,old);assert.equal(G.song,movie?4:0)
 }
 loadGame(false,{...starting(),primaryCompleted:true,song:4});
 assert.equal(G.song,4);
 loadGame(false,{...starting(),rooms:[...starting().rooms,{kind:'theater',x:22,y:34,slots:6,furn:[]}]});
 assert.equal(nextRecord(2),4);
 loadGame(true);
 assert.deepEqual(radioKeys(),[0,1,2]);
 console.log('Radio unlocks, older theater saves and track selection passed');
 // No audio hardware is required. A queued chime must fade, further cues
 // must stay silent, and an unrelated scout must still earn the acorns.
 const ramps=[];
 ac={state:'running',currentTime:5,createGain:()=>({
   connect(){},gain:{setValueAtTime(){},linearRampToValueAtTime(v,t){ramps.push([v,t])}}
 })};
 const room=G.rooms[0],oldBus=effectOutput();
 room.kind='music';G.music=false;
 order(resident(1),-7,2,null,true);
 startActivity(room);
 assert.deepEqual(ramps,[[0,5.012]]);
 assert.equal(effectOutput(),null);
 assert(!G.jam.ids.includes(1));
 G.jam.playing=true;
 const acorns=G.stock[0];
 acquire(-7,2,false,resident(1));
 assert(G.stock[0]>acorns&&resident(1).auto);
 assert.equal(effectOutput(),null);
 endJam();
 assert(fx&&G.audio&&effectOutput()&&effectOutput()!==oldBus);
 fx=G.audio=false;startActivity(room);endJam();
 assert(!fx&&!G.audio&&!effectOutput());
 ac=effectBus=null;
 loadGame(true);
 console.log('Jam Sesh effects, scout rewards and sound settings passed');
 G.t=12305;focusId=0;save();
 const initial=data.get(SAVE),pack=datedSave();
 assert.match(saveFileName(pack),/^Clover-Burrow-\d{4}-\d\d-\d\d-\d{6}-Day-42\.json$/);
 const raw=serializeSave(pack);
 assert.deepEqual(parseSave(raw),pack);
 for(const corrupt of [
   p=>p.version=99,p=>p.world.rooms[0].furn[0].k='<unknown>',
   p=>p.world.crew[0].job={},p=>p.world.crew[1].id=0,p=>p.world.paths=[],
   p=>p.world.paths[0][0]=10000,p=>p.world.paths.push(p.world.paths[0]),
   p=>p.world.yard=JSON.parse('{"__proto__":{}}'),p=>p.world.pets=[{k:'constructor'}]
 ]){
   const copy=JSON.parse(raw);corrupt(copy);
   assert.throws(()=>parseSave(JSON.stringify(copy)))
 }
 assert.throws(()=>parseSave('{'));
 let read=false;
 await readSave({size:saveLimit+1,text(){read=true}},()=>true);
 assert.equal(read,false);
 assert.equal(data.get(SAVE),initial);
 data.set(PREVIOUS,raw);
 for(const key of [PREVIOUS,SAVE]){
   fail=key;assert.equal(replaceBurrow(),false);
   assert.equal(data.get(SAVE),initial);assert.equal(data.get(PREVIOUS),raw)
 }
 fail='';assert(replaceBurrow());loadGame();
 assert.equal(gameDay(G),1);assert.equal(gameDay(previousSave().world),42);
 assert(replaceBurrow(previousSave()));loadGame();assert.equal(gameDay(G),42);
 assert.equal(gameDay(previousSave().world),1);
 console.log('Saves, validation, quota errors, new game and recovery passed');

 const end=idx(-2,10),middle=idx(-2,9),stock=G.stock.slice(),before=percent();
 assert.equal(fillProblem([middle]),homeLine);
 assert(fillProblem([idx(0,5)]));assert(fillProblem([idx(-7,6)]));
 assert.equal(fillProblem([end,middle]),'');
 order(G.crew[1],-2,10);assert.match(fillProblem([end]),/Homer/);cancelJob(G.crew[1]);
 G.pets=[{k:'worm',x:0,y:5,steps:[[-2,10]]}];
 assert.match(fillProblem([end]),/Wiggles/);G.pets=[];
 const tick=()=>{for(let i=0;i<150;i++)step(G.crew[0],1/60)};
 fillMode=true;
 sizing(true);
 function touch(type,row,id=1){
   const clientX=(-2*TILE-view.x)*screenW/view.w;
   const clientY=(row*TILE-14-view.y)*screenH/view.h;
   game['onpointer'+type]({button:0,clientX,clientY,pointerId:id,pointerType:'touch',timeStamp:100,type:'pointer'+type})
 }
 const hold=()=>new Promise(resolve=>setTimeout(resolve,310));
 touch('down',10);touch('up',10);
 assert(!G.crew[0].job.fill);assert.deepEqual(G.crew[0].job.goal,[-2,10]);cancelJob(G.crew[0]);
 touch('down',10);await hold();touch('down',7,2);touch('up',7,2);touch('up',10);
 assert(!G.crew[0].job&&!fillStroke);
 touch('down',10);await hold();touch('move',9);touch('up',9);
 assert.deepEqual(G.crew[0].job.fill,[end,middle]);tick();
 assert(!floor.has(end)&&!floor.has(middle));assert.equal(percent(),before);
 undoFill();assert(floor.has(end)&&floor.has(middle));
 assert(requestFill([end,middle]));tick();clearFillState();loadGame();
 assert(!floor.has(end)&&!floor.has(middle));assert.equal(percent(),before);
 assert.deepEqual(parseSave(serializeSave(datedSave())).world.filled,[end,middle]);
 order(G.crew[0],-2,9);tick();order(G.crew[0],-2,10);tick();
 assert.deepEqual(G.stock,stock);assert.equal(G.dug,0);
 assert.equal(G.filled.length,0);
 console.log('Touch gestures, safe routes, fill, undo, persistence and re-digging passed');
 const replacement=JSON.stringify({...G,saveId:'other-tab'});
 data.set(SAVE,replacement);save();
 assert.equal(data.get(SAVE),replacement);assert.match(notice,/another tab/)
}
