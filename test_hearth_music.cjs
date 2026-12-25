// Run the shipped parent, including the real drive and radio code. Use a
// controlled frame and a single simulated audio player, without a real save.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'docs/play.html'),'utf8');
const engine=html.split('<script id="engine">')[1].split('function pauseUI(){')[0];
const nil=()=>{},listeners={},events=[],players=[],levels=[],requests=[];
const origin='https://example.test';
const child={focus:nil,postMessage(packet,target){assert.equal(target,origin);events.push(packet)}};
const on=(e,f)=>listeners[e]=f,off=(e,f)=>{if(listeners[e]===f)delete listeners[e]};
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:nil})},{get:(o,k)=>o[k]||nil});
function element(){
 return {setAttribute:nil,focus:nil,style:{},append:nil,appendChild:nil,remove:nil,dataset:{},contentWindow:child,
  getContext:()=>ctx,classList:{toggle:nil,add:nil,remove:nil},showModal(){this.open=true},close(){this.open=false}}
}
const document={createElement:element,getElementById:element,body:element(),querySelectorAll:()=>[],
 hidden:false,addEventListener:on,removeEventListener:off};
class Track {
 constructor(src){this.src=src;this.currentTime=0;this.paused=true;this.plays=0;players.push(this)}
 play(){this.paused=false;this.plays++;this.onplaying?.();return Promise.resolve()}
 pause(){this.paused=true;this.onpause?.()}
 removeAttribute(){delete this.src} load(){}
}
const audio={state:'running',currentTime:0,destination:{},
 createMediaElementSource(){return {connect:nil,disconnect:nil}},
 createGain(){return {gain:{setTargetAtTime:v=>levels.push(v),setValueAtTime:nil,linearRampToValueAtTime:nil,cancelScheduledValues:nil},connect:nil,disconnect:nil}},
 createBufferSource(){return {connect:nil,start:nil,stop:nil}},
 decodeAudioData:async()=>({duration:179.68})};
const env={document,window:{addEventListener:on,removeEventListener:off},Audio:Track,audio,console,performance,
 requestAnimationFrame:()=>1,cancelAnimationFrame:nil,setTimeout:()=>1,clearTimeout:nil,
 fetch:async url=>{requests.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(20)}},
 location:{protocol:'https:',origin},localStorage:{setItem:nil,getItem:()=>null},matchMedia:()=>({matches:true}),
 innerWidth:900,innerHeight:550};
const run=code=>vm.runInNewContext(code,env);
const send=(action,source=child,site=origin)=>listeners.message({data:{type:'clover-shenandoah',action},source,origin:site});
const count=action=>events.filter(e=>e.action===action).length;
const wait=()=>new Promise(r=>setImmediate(r));
(async()=>{
 run(engine+'\nac=audio;toast=closePanel=()=>{};loadGame(true);G.carParked=true;focusId=2;lock=true;startDrive()');
 const t=players[0];assert.ok(t&&!t.paused&&t.loop&&t.src.endsWith('mountain-breeze.mp3'));
 send('hearth');assert.ok(!run('G.hearthUnlocked'));
 send('ready');send('visible');send('hearth',{});send('hearth',child,'https://other.test');
 assert.ok(run('G.sanctuaryUnlocked&&!G.hearthUnlocked'));
 send('opening');assert.equal(levels.at(-1),0);assert.ok(!run('G.hearthUnlocked'));
 t.currentTime=17.9;send('hearth');await wait();
 assert.ok(t.src.endsWith('homers-hearth.mp3')&&!t.paused&&levels.at(-1)>0);
 assert.equal(count('earned'),1);assert.equal(players.length,1);
 assert.ok(run('G.song===0&&G.music&&G.hearthUnlocked'));
 const plays=t.plays;send('hearth');assert.equal(t.plays,plays);
 document.hidden=true;listeners.visibilitychange();assert.ok(t.paused);
 document.hidden=false;listeners.visibilitychange();assert.ok(!t.paused);
 t.currentTime=5.4;send('leaving');send('trail');
 assert.ok(!t.paused&&t.src.endsWith('mountain-breeze.mp3'));assert.equal(t.currentTime,17.9);
 send('music');assert.ok(t.paused);send('hearth');assert.ok(t.paused);assert.equal(count('earned'),1);
 send('music');assert.ok(!t.paused);send('home');await wait();
 assert.ok(t.paused&&!t.src&&!listeners.message);
 run('loadGame(true);G.carParked=true;G.music=false;focusId=2;lock=true;startDrive()');
 send('ready');send('visible');send('hearth');await wait();
 assert.ok(players[1].paused&&run('G.hearthUnlocked&&!G.music'));assert.equal(count('earned'),2);
 send('home');run('lock=false;recordCover(canvas(44,44),hearthKey);cueRecord(hearthKey);wakeMusic()');
 await wait();
 assert.ok(requests.includes('media/homers-hearth.mp3'));
 assert.ok(run('jukebox?.key===hearthKey&&G.song===hearthKey&&G.music'));
 console.log('PASS • Door timing, trusted frame, mute, return position, tab interruption, unlock and radio playback')
})().catch(e=>{console.error(e);process.exitCode=1});
