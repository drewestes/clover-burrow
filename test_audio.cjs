// Exercise the shipped cover and radio without a real save, media URLs or audio hardware.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=file=>fs.readFileSync(require('node:path').join(__dirname,'docs',file+'.html'),'utf8');
const entry=html('index').split('<script>').pop().split('</script>')[0];
const engine=html('play').split('<script id="engine">')[1].split('</script>')[0];
const events=engine.slice(engine.indexOf('function recoverAudio()'),engine.indexOf("window.addEventListener('resize'"));
const boot=engine.match(/^if\(window\.frameElement.*audioOn\(\);$/m)[0];
const tick=()=>new Promise(r=>setImmediate(r));
const button=()=>({
 focus(){},remove(){},setAttribute(){},querySelector:()=>button(),getContext:()=>({fillRect(){},clearRect(){}}),
 style:{removeProperty(){}},classList:{add(){},remove(){},toggle(){},contains(){return false}},
 hidden:true,append(){},dataset:{}
});
class Audio {
 constructor(){this.state='suspended';this.currentTime=0;this.starts=[];this.count=0;this.destination={}}
 async resume(){this.count++;if(this.blocked)throw Error('Gesture needed');this.state='running'}
 async close(){this.state='closed'}
 async decodeAudioData(bytes){assert.equal(bytes.byteLength,24);this.decoded=true;return {duration:181}}
 createBufferSource(){
   const self=this;
   return {connect(){},disconnect(){},stop(){this.stopped=true},start(t,p){self.starts.push({node:this,p})}}
 }
 createGain(){return {connect(){},disconnect(){},gain:{cancelScheduledValues(){},setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(v){this.value=v}}}}
}
function cover(){
 const env={window:{AudioContext:Audio},location:{protocol:'file:'},matchMedia:()=>({matches:false,addEventListener(){}}),
 document:{getElementById:button,createElement:button,addEventListener(){}}};
 vm.runInNewContext(entry+'\nplay.onclick();globalThis.frame=player;globalThis.exit=cover',env);
 return env
}
async function game(frame,save,decoder,fetchTrack){
 const listeners={},on=(name,fn)=>listeners[name]=fn,document={getElementById:button,createElement:button,querySelectorAll:()=>[],hidden:false,addEventListener:on};
 const env={window:{AudioContext:Audio,OfflineAudioContext:decoder,frameElement:frame,addEventListener:on},document,
   performance,console,setTimeout,clearTimeout,innerWidth:390,innerHeight:844,localStorage:{getItem:()=>null,setItem(){}},
   prefs:save,fetch:fetchTrack|| (async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(24)}))};
 const run=code=>vm.runInNewContext(code,env);
 run(engine.split('function pauseUI(){')[0]+'\n'+events+
     '\nloadGame(false,prefs?{...starting(),...prefs}:null);toast=()=>{};'+boot);
 await tick();return {run,listeners,document}
}
(async()=>{
 const c=cover(),audio=c.frame.burrowAudio;
 assert.equal(c.frame.allow,'autoplay');assert.equal(audio.count,1);
 class Offline {async decodeAudioData(data){return {duration:181}}}
 const fresh=await game(c.frame,null,Offline);
 assert(fresh.run('G.music&&G.audio&&G.welcomePending&&G.song===0'));
 assert.equal(fresh.run('ac'),audio);assert.equal(audio.starts.length,1);
 assert.equal(audio.starts[0].node.loop,true);assert(fresh.run('jukebox.bus.gain.value>0'));
 fresh.run('delete G.welcomePending;audioOn();wakeMusic();wakeMusic()');
 assert.equal(audio.starts.length,1);
 audio.currentTime=4;fresh.document.hidden=true;fresh.listeners.visibilitychange();
 assert(audio.starts[0].node.stopped);audio.state='interrupted';fresh.document.hidden=false;
 fresh.listeners.visibilitychange();await tick();assert.equal(audio.state,'running');
 assert.equal(audio.starts.length,2);assert(Math.abs(audio.starts[1].p-4.144)<.001);
 fresh.run('G.music=false;wakeMusic()');audio.state='interrupted';fresh.listeners.pageshow();await tick();
 assert.equal(audio.starts.length,2);assert(fresh.run('!!effectOutput()'));
 c.exit();assert.equal(audio.state,'closed');
 console.log('PASS  Play now, welcome, single start, interruptions, resume position, mute and exit');
 const returning=cover();
 class Broken {async decodeAudioData(data){structuredClone(data,{transfer:[data]});throw Error('Unavailable')}}
 const old=await game(returning.frame,{audio:false,song:2},Broken);
 assert(old.run('G.music&&!fx&&jukebox.key===2&&ac.decoded'));
 class CallbackOnly {decodeAudioData(data,ok){setImmediate(()=>ok({duration:181}))}}
 const legacy=await game(cover().frame,{audio:true},CallbackOnly);
 await tick();assert(legacy.run('jukebox.key===0&&!ac.decoded'));
 for(const prefs of [{music:false,audio:true},{music:true,volume:0}]){
   const quiet=await game(cover().frame,prefs,Offline);
   assert(quiet.run('!jukebox||jukebox.amp===0'));
 }
 const locked=cover().frame;
 locked.burrowAudio.state='suspended';locked.burrowAudio.blocked=true;
 const phone=await game(locked,{music:true,audio:true},Offline);
 assert.equal(phone.run('jukebox'),null);locked.burrowAudio.blocked=false;
 phone.listeners.touchend();phone.listeners.pointerup();await tick();
 assert.equal(locked.burrowAudio.starts.length,1);
 const direct=await game(null,{audio:true},Offline);direct.listeners.keydown();await tick();
 assert(direct.run('jukebox&&ac.state==="running"'));
 console.log('PASS  Returning and legacy saves, separate effects, zero volume, rejected decode, blocked output, direct launch');
 let loads=0;
 const flaky=await game(cover().frame,{music:true},Offline,async()=>({ok:++loads===2,arrayBuffer:async()=>new ArrayBuffer(24)}));
 await new Promise(r=>setTimeout(r,720));assert.equal(loads,2);assert(flaky.run('!!jukebox&&!musicFailure'));
 let finish;
 const pending=await game(cover().frame,{music:true},Offline,async url=>url.includes('porch')?
  new Promise(resolve=>finish=resolve):{ok:true,arrayBuffer:async()=>new ArrayBuffer(24)});
 pending.run('cueRecord(1)');await tick();finish({ok:true,arrayBuffer:async()=>new ArrayBuffer(24)});await tick();
 assert(pending.run('jukebox.key===1&&ac.starts.length===1'));
 console.log('PASS  Transient network failure and late load after changing tracks');
})().catch(e=>{console.error(e);process.exitCode=1});
