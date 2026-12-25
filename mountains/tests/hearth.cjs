// Run the built trail and HUD with a recording GL context and scripted inputs.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.resolve(__dirname,file),'utf8');
const elements=new Map(),handlers={},messages=[];
const noop=()=>{},gradient=()=>({addColorStop:noop});
const paint=new Proxy({createRadialGradient:gradient,createLinearGradient:gradient,
 getImageData:()=>({data:new Uint8ClampedArray(512*576*4)})},{get:(o,k)=>o[k]||noop});
class Element {
 constructor(){
  this.style={};this.dataset={};const classes=new Set();
  this.classList={add:s=>classes.add(s),remove:s=>classes.delete(s),contains:s=>classes.has(s),
   toggle:(s,on)=>on?classes.add(s):classes.delete(s)}
 }
 getContext(){return paint}
 getBoundingClientRect(){return {x:0,y:0,width:100,height:100}}
 querySelector(){return this}
 setPointerCapture(){} setAttribute(){} addEventListener(){} focus(){} appendChild(){} replaceChildren(){}
}
global.window=global;
Object.assign(global,{
 name:'clover-shenandoah',origin:'https://example.test',parent:{postMessage:(msg,site)=>messages.push([msg,site])},
 HTMLCanvasElement:Element,HTMLButtonElement:class extends Element{},
 document:{body:new Element(),createElement:()=>new Element(),addEventListener:noop,
  getElementById(id){if(!elements.has(id))elements.set(id,new Element());return elements.get(id)}},
 requestAnimationFrame:noop,matchMedia:()=>({matches:false}),innerWidth:1280,innerHeight:720,devicePixelRatio:1,
 addEventListener:(event,fn)=>(handlers[event]??=[]).push(fn)
});
if(!global.navigator)global.navigator={maxTouchPoints:0};
const fire=(event,e)=>{for(const handler of handlers[event]||[])handler(e)};
new Function(read('recordGL.js'))();
function tests(){
 const wait=t=>{for(let i=0;i<Math.round(t*90);i++)update(1/90)};
 const latestSky=()=>{
  const loc=cmd.findLast(row=>row[0]==='getUniformLocation'&&row[3]==='evening'&&
   cmd.some(r=>r[0]==='getUniformLocation'&&r[2]===row[2]&&r[3]==='observer'))[1];
  return cmd.findLast(row=>row[0]==='uniform1f'&&row[1]===loc)[2]
 };
 const sent=action=>messages.filter(([m])=>m.action===action).length;
 const key=code=>fire('keydown',{code,target:canvas,preventDefault(){}});
 const up=code=>fire('keyup',{code});
 const tap=id=>{
  const t=hits.find(h=>h.id===id&&h.x>0&&h.y>0&&h.x<width&&h.y<heightPx);
  assert.ok(t,'visible hit area for '+id);
  const e={clientX:t.x,clientY:t.y,pointerId:5,pointerType:'touch'};
  fire('pointerdown',e);canvas.onpointerdown(e);canvas.onpointerup(e)
 };
 size();world();landAt(0);ready=true;
 const packet={source:parent,origin:window.origin,data:{type:'clover-shenandoah',action:'reveal',skip:true,
  guests:[9,4,6,0,7,2,1,3,5,8,10,90,-1,'5',null],wing:2}};
 fire('message',{...packet,origin:'https://other.test'});fire('message',{...packet,source:{}});
 assert.ok(waitingForRide&&!guests.has(5));
 fire('message',packet);assert.ok(!waitingForRide);
 assert.equal(messages.at(-1)[0].action,'visible');assert.equal(messages.at(-1)[1],origin);
 fire('message',{...packet,data:{...packet.data,guests:[]}});
 assert.equal(guests.size,11);assert.equal(wingColor,2);
 assert.equal(house,null);
 [x,z]=doorSpot;camX=x;camZ=z;yaw=targetYaw=PI;start();wait(1);
 assert.equal(nearby,'knock');evening=skyTarget=.842;
 render();key('KeyF');wait(.6);render();
 assert.equal(sent('opening'),1);assert.equal(sent('hearth'),0);
 assert.ok(crossing&&openingAngle()>0&&openingAngle()<1&&portalFrame&&!indoors);
 key('KeyF');key('KeyW');wait(1.2);render();
 assert.ok(indoors&&!atSupper&&!paused&&z>8&&stairHeight(x,z)>1.28);
 assert.ok(evening>.842&&evening<.856);
 assert.equal($('brand').textContent,houseName);
 assert.equal(sent('hearth'),1);
 assert.ok(!cmd.some(r=>r[0]==='copyTexSubImage2D'));
 fire('message',{...packet,data:{...packet.data,action:'earned'}});
 assert.match($('message').textContent,/Hearth/);
 const cache=house,count=buffers.length;
 wait(1.44);assert.ok(welcome(0).lift>.94&&welcome(0).glance>.98);
 wait(4.12);assert.ok(welcome(0).lift===0&&welcome(6).glance===0&&z>11);
 key('KeyW');wait(2.24);up('KeyW');wait(.3);render();
 assert.ok(z<5.3&&z>4.9&&stairHeight(x,z)===0);
 assert.equal(nearby,'dine');key('KeyF');render();
 assert.ok(atSupper&&document.body.classList.contains('seated'));
 assert.equal(latestSky(),evening);
 key('Escape');const frozen=evening;wait(9);assert.equal(evening,frozen);key('Escape');
 key('KeyT');wait(2.6);render();assert.ok(evening>1&&skyMode===1);assert.equal(latestSky(),evening);
 key('KeyT');wait(4.4);render();assert.ok(evening>1.999&&skyMode===2);
 key('KeyE');wait(.45);up('KeyE');assert.ok(yaw>PI+.45);key('KeyR');wait(.9);
 assert.ok(abs(yaw-PI)<.02);key('KeyF');assert.ok(!atSupper&&z>4.9&&z<5.3);
 // Walk across the foot of the stairs and back, then climb the steps.
 key('KeyD');wait(1.31);up('KeyD');wait(.45);assert.ok(x>4&&z<5.4);
 key('KeyA');wait(1.31);up('KeyA');wait(.45);assert.ok(abs(x)<.05);
 key('KeyS');wait(2.37);up('KeyS');wait(.2);render();
 assert.equal(nearby,'outside');key('KeyF');wait(1);render();
 assert.ok(!indoors&&nearby==='knock'&&evening===2);
 assert.equal(sent('trail'),1);assert.equal(sent('leaving'),1);
 // Touch the actual projected doorway, drag the stick and tap a place setting.
 innerWidth=390;innerHeight=844;devicePixelRatio=3;size();tap('knock');wait(1.9);render();
 assert.ok(touch&&indoors&&house===cache&&buffers.length===count);
 $('stick').onpointerdown({pointerId:6,clientX:50,clientY:4});wait(1.23);
 $('stick').onpointerup({pointerId:6});wait(.3);render();assert.equal(nearby,'dine');
 tap('dine');render();assert.ok(atSupper&&latestSky()===2);
 $('act').onclick();assert.ok(!atSupper);targetYaw=PI;wait(.69);render();tap('outside');wait(1);
 assert.ok(!indoors&&!atSupper);key('KeyF');wait(1.9);render();
 assert.ok(indoors);tap('dine');assert.ok(atSupper);key('KeyM');assert.ok(paused);
 ride(3);wait(.3);render();assert.ok(!paused&&!indoors&&!atSupper&&at===3&&!nearby);
 assert.equal($('brand').textContent,'Shenandoah');
 assert.ok(!document.body.classList.contains('seated')&&buffers.length===count);
 assert.equal(sent('hearth'),3);assert.equal(sent('trail'),3);
 // Walk from the stairs along the green runner and through each doorway.
 [x,z]=doorSpot;camX=x;camZ=z;yaw=targetYaw=PI;start();wait(1);menu('knock');wait(1.6);
 const walk=(code,seconds)=>{key(code);wait(seconds);up(code);wait(.35)};
 walk('KeyW',1.49);walk('KeyD',1.42);walk('KeyW',3.12);
 assert.ok(abs(z-galleryZ)<.45);
 walk('KeyD',3.59);assert.ok(abs(x-bedX)<.49);
 const move=(code,d)=>walk(code,d/3.26);
 move('KeyW',4.1);assert.equal(nearby,'moon');
 key('KeyF');render();assert.equal(resting,0);assert.equal(nearby,'rise');
 key('KeyF');assert.equal(resting,-1);assert.equal(chamberAt(x,z),0);
 move('KeyS',8.21);assert.equal(nearby,'clover');
 $('act').onclick();render();assert.equal(resting,1);
 move('KeyW',4.12);assert.ok(!restingHere()&&abs(z-galleryZ)<.55);
 move('KeyD',7.54);assert.equal(nearby,'write');
 key('KeyF');render();assert.equal(resting,2);assert.equal($('journal').hidden,false);
 const text=$('writing').textContent;$('journal').onclick();assert.notEqual($('writing').textContent,text);
 key('KeyF');assert.ok($('journal').hidden);
 move('KeyA',19.1);assert.ok(x<6&&x>3.7);
 for(let i=0;i<3;i++){
   key('KeyM');visit(i+2);wait(.43);render();
   assert.equal(nearby,restAction(i));
   tap(nearby);render();assert.equal(resting,i);
   $('act').onclick();assert.ok(!restingHere());
 }
 key('KeyM');visit(1);wait(.4);render();assert.equal(nearby,'outside');
 key('KeyF');wait(.56);assert.ok(!indoors);assert.equal(sent('trail'),4);
 assert.equal(buffers.length,count);
 console.log('PASS • Toast, shared window shader, doors, bedroom and study routes, floor plan, rest, journal and music events')
 console.log('PASS • Door, stairs, seats, return to trail, map, clock, touch, keyboard and scene reuse')
}
const html=read('../../docs/shenandoah.html');
const code=html.split('<script>').at(-1).split('</script>')[0];
new Function('assert','fire','messages',code+'\n('+tests.toString()+')()')(assert,fire,messages);
