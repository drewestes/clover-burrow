world();landAt(0);
function keyWalk(px,pz,key,steps){
 x=px;z=pz;vx=vz=angle=yaw=targetYaw=0;keys.clear();keys.add(key);
 let far=0,step=0;
 for(let i=0;i<steps;i++){
  let lx=x,lz=z,ly=vertical();update(1/90);
  far=max(far,hypot(x-lx,z-lz));step=max(step,abs(vertical()-ly));
 }
 console.log(px,pz,key,'->',...[x,z,vertical(),far,step].map(v=>v.toFixed(3)));
 if(far>.12||step>.18)throw Error('Sudden change in position or height')
}
keyWalk(17.2,21.48,'KeyA',179);if(x>9||vertical()<4)throw Error('upper right to left');
keyWalk(7,20.7,'KeyD',167);if(x<15||vertical()<4)throw Error('upper left to right');
keyWalk(12.2,21.2,'KeyW',99);if(z<19.14||vertical()<4)throw Error('lip');
keyWalk(12.1,14.05,'KeyS',102);if(z>16.27)throw Error('foot');
keyWalk(17.41,15.3,'KeyS',110);if(z<20)throw Error('climb');
console.log('Waterfall OK')

landAt(0);setSky(0);evening=0;
const waitTrail=seconds=>{for(let i=0;i<seconds*90;i++)update(1/90)};
arrivalStart=clock;waitTrail(3);
if(evening!==0)throw Error('Camera handoff advanced the sun');
arrivalStart=-100;waitTrail(90);
if(abs(evening-.5)>.005||skyMode!==0)throw Error('Golden hour should advance by itself');
const freeze=evening;
paused=true;waitTrail(10);paused=false;
if(evening!==freeze)throw Error('The sky moved while paused');
waitTrail(91);
if(skyMode!==1||abs(evening-1)>.02)throw Error('Missing afterglow');
waitTrail(96);
if(skyMode!==2||evening!==2)throw Error('No starlight');
waitTrail(30);
if(evening!==2)throw Error('Starlight should hold until reset');
setSky(0);waitTrail(4);
if(skyMode!==0||evening>.03)throw Error('Return to golden hour');
setSky(1);waitTrail(6);
if(skyMode!==1||evening<=1.03)throw Error('Time should resume after a jump');
console.log('Sunset, pause, starlight and sky resets OK');
