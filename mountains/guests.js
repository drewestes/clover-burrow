// Stable IDs shared with gathering() in the burrow. The trail never reads
// localStorage or infers unlocks from the number of animals in the party.
let guests=new Set([0,1,2,6,7]),wingColor=0;
const places=[
 [-2.38,2.22,1.24],[-2.38,0,1.33],[-2.38,-2.22,1.23],
 [2.38,2.22,-1.14],[2.38,0,-1.25],[2.38,-2.22,-1.25],
 [0,-4.12,0],[0,4.15,PI]
];
const seating=[1,0,3,5,7,4,6,2];
const natural=[1,1,1];
const coats=[[.92,.814,.865],[.65,.651,.80],natural,[.953,.87,1.26],[.76,.97,1.42]];
const scarves=[[1.74,.247,.846],[.27,.931,3.32],natural,[1.341,.43,3.37],[1.968,.889,.362]];
function stagePart(fn){
 const saved=B;B=new Batch();fn();const geo=B.done();B=saved;return geo
}
function stool(x,z,a,back){
 let t=cos(a),s=sin(a),h=.731;
 const pt=(u,y,v)=>[x+t*u+s*v,y,z-s*u+t*v];
 for(let u of [-1,1])for(let v of [-1,1]){
  let A=pt(u*.44,.047,v*.435),C=pt(u*.333,.674,v*.331);
  log(A,C,.065,.091,walnut,5,9);
  soft(...lerp(A,C,.18),.099,.085,.099,hazel,5,8,5);
  log(pt(u*.413,.258,v*.402),pt(-u*.413,.258,v*.402),.044,.044,hazel,5,8)
 }
 dish(x,h-.081,z,.65,.158,hazel,5,22);
 ringH(x,h-.053,z,.615,.039,honeyOak,5,22);
 soft(x,h+.027,z,.586,.091,.586,back?0x485c37:0x9a3732,0,21,8);
 if(back){
  for(let i of [-1,1]){
   log(pt(.44*i,h,-.451),pt(.44*i,1.617,-.601),.064,.082,hazel,5,9);
   soft(...pt(.44*i,1.656,-.601),.099,.105,.099,honeyOak,5,8,5)
  }
  for(let j=0;j<2;j++)beam(pt(-.435,1.206+j*.282,-.56),pt(.435,1.206+j*.282,-.56),.121,.194,hazel);
  soft(...pt(0,1.472,-.647),.098,.101,.096,brass,6)
 }
}
function moth(x,y,z,hue,s){
 for(let j of [-1,1]){
  soft(x+j*.106*s,y+.083*s,z,.088*s,.149*s,.035*s,0x422238,0,10,6,-j*.68);
  soft(x+j*.105*s,y+.085*s,z+.024*s,.063*s,.132*s,.016*s,hue,14,9,6,-j*.68);
  soft(x+j*.083*s,y-.019*s,z,.082*s,.092*s,.034*s,hue,19,10,5);
  soft(x+j*.137*s,y+.135*s,z+.044*s,.023*s,.028*s,.011*s,porcelain,14,7,4)
 }
 soft(x,y+.021*s,z+.02*s,.024*s,.108*s,.033*s,0x412327,0)
}
function guestTrim(id){
 if(id!==0&&id!==3&&id!==4)return null;
 return stagePart(()=>{
  if(id===0){
   for(let i=-1;i<=1;i++)soft(i*.081,.854,.151,.057,.125,.062,0x944624,16,8,6,-.161-i*.59)
  }else if(id===3)moth(-.483,.872,.279,0xee68ae,1.13);
  else{
    for(let j=0;j<7;j++){
     const a=j*TAU/7;
     soft(.46+.151*sin(a),.852+.129*cos(a),.333,.066,.108,.052,porcelain,19,9,6,-a)
    }
    soft(.46,.857,.384,.095,.097,.055,brass,6)
  }
 })
}
function buttonEyes(x,y,z,r){
 for(let s of [-1,1]){
  soft(x*s,y,z,r,r*1.159,r*.76,0x22151d,13,14,9);
  soft(x*s+.021,y+r*.403,z+r*.64,.299*r,.299*r,.261*r,0xfff6df,14,8,6)
 }
}
function raccoon(){
 const mask=0x302639,pale=0xffeed7,fur=0x8b8496;
 const body=stagePart(()=>{
  // Keep the tiny head, thin legs and ringed tail at finale scale. Only
  // the original spherical torso radii are reduced by forty percent.
  const torso=.60;
  soft(0,.794,-.12,.995*torso,.977*torso,1.021*torso,shade(0x554d61,0xb1a8bb),16,31,21);
  for(let i=0;i<4;i++){
   let u=i*.168-.268,v=sin(i*4.5)*.144-.066;
   let y=.788+.578*sqrt(max(0,1-u*u/.373-(v+.12)**2/.385));
   soft(u,y-.018,v,.087,.063,.091,0x9b92a6,16,9,5,-u-.419)
  }
  for(let s of [-1,1])for(let j of [-1,1]){
   let a=[s*.32,.621,j*.247-.117],b=[s*.388,.069,j*.411-.101];
   log(a,b,.067,.041,mask,16,10);
   soft(...add(b,[0,-.02,.051]),.088,.061,.131,0x2d2431,16);
   for(let v of [-1,1])soft(b[0]+v*.036,.054,b[2]+.157,.023,.021,.031,0xffcab4,19,7,4)
  }
  for(let j=0;j<6;j++){
   const a=[.044+j*.066,.656+j*.037,-.61-j*.087];
   soft(...a,.169-j*.007,.148,.121,j%2?mask:fur,16)
  }
  soft(0,.646,.398,.323,.217,.224,0x7453a6,16);
  soft(0,.48,.587,.079,.083,.057,brass,6)
 });
 const head=stagePart(()=>{
   soft(0,.025,0,.435,.331,.32,fur,16,24,16);
   for(let s of [-1,1]){
    soft(s*.308,.247,-.066,.133,.15,.086,pale,16,15,10,-s*.46);
    soft(s*.307,.244,-.01,.089,.108,.068,mask,16,12,9);
    soft(s*.198,-.046,.194,.243,.151,.126,pale,16,14,10,s*.19);
    soft(s*.185,.012,.248,.228,.135,.117,mask,16,18,9,-s*.34);
    soft(s*.139,.169,.231,.086,.041,.051,pale,16,11,7,s*.16);
    soft(s*.26,-.071,.338,.052,.026,.019,0xe8887d,16)
   }
   soft(0,-.048,.344,.165,.123,.121,pale,16,18,12);
   soft(0,-.038,.455,.096,.061,.06,0x221726,13);
   soft(.007,-.115,.437,.081,.031,.022,0x4b2123,0);
   soft(.046,-.147,.454,.043,.062,.021,0xfc8494,16,13,8,-.25)
 });
 return {body,head,eyes:stagePart(()=>buttonEyes(.157,.04,.353,.054)),neck:[0,.704,.422]}
}
function woodlandFriend(fox){
 const russet=fox?0xed6a23:0xc26a31,cream=0xffe2ac;
 const body=stagePart(()=>{
  soft(0,.615,0,.48,.59,.437,russet,16,18,14);
  soft(0,.514,.236,.344,.426,.26,cream,16);
  soft(0,.963,0,.528,.168,.454,fox?0x2e8879:0x82442c,16,17,9);
  for(let s of [-1,1]){
   soft(.389*s,.639,.232,.13,.291,.186,russet,16,14,9,-.33*s);
   soft(.317*s,.521,.432,.124,.13,.139,fox?0x542c24:0xa74a20,16);
   soft(.209*s,.13,.261,.189,.108,.297,0x713b2a,16)
  }
  if(fox){
   soft(-.436,.444,-.448,.378,.65,.283,russet,16,15,9,-.58);
   soft(-.274,.926,-.426,.257,.265,.242,cream,16)
  }else for(let j=0;j<13;j++){
   let a=j*.333,d=.323-.012*j;
   soft(.507+.379*sin(a),.67-.552*cos(a),-.507,d,d,.273,shade(0x894223,0xe88432),16,11,7);
   soft(.5+.374*sin(a),.658-.553*cos(a),-.744,d*.443,d*.531,.054,0xf9ae58,16,7,5)
  }
 });
 const head=stagePart(()=>{
  soft(0,.036,0,.612,.511,.511,russet,16,22,14);
  for(let s of [-1,1]){
    const base=[s*.344,.29,-.061],tip=[s*.566,.813,-.059];
    log(base,tip,.242,.037,russet,16,16);
    soft(s*.443,.473,.06,.102,.231,.057,0x844433,16,13,8,-s*.372);
    soft(s*.267,-.133,.27,.367,.206,.213,cream,16,16,9,s*.25);
    soft(s*.222,.227,.432,.109,.028,.049,0x743325,16,9,6,-s*.213);
    soft(s*.38,-.067,.46,.078,.038,.022,0xf88e78,16)
  }
  soft(0,-.105,.445,.243,.155,fox?.27:.157,cream,16,16,10);
  soft(0,-.056,fox?.65:.572,.101,.074,.101,0x37202a,13,12,8);
  soft(0,-.207,.532,.105,.055,.043,0x682122,16);
  if(!fox)for(let i of [-1,1])box(i*.034,-.201,.573,.06,.083,.041,porcelain,19)
 });
 return {body,head,eyes:stagePart(()=>buttonEyes(.222,.092,.465,.079)),neck:[0,1.334,.027]}
}
function tableCompanions(){
 const parts=[];
 if(guests.has(8))parts.push([8,stagePart(()=>{
  for(let i=0;i<7;i++)soft(-.34+.085*i,.09+max(0,i-3)*.089,.047*sin(i*1.9),.091,.092,.093,i%2?0xe36369:0xff9d86,16);
  soft(.158,.397,0,.141,.127,.131,0xff9885,16);
  for(let s of [-1,1])soft(.163+s*.061,.428,.12,.029,.035,.025,0x402034,13);
  soft(.217,.546,-.01,.104,.043,.072,0x97c54c,16,11,6,.512)
 })]);
 if(guests.has(9))parts.push([9,stagePart(()=>{
   soft(0,.191,0,.157,.222,.136,0x236273,16);
   for(let j of [-1,1]){
    soft(j*.16,.194,-.063,.128,.213,.041,0x9dcfbf,19,11,6,-j*.67);
    soft(j*.085,.278,.097,.056,.058,.045,0x311d22,13);
    soft(j*.089,.296,.128,.024,.024,.024,porcelain,14);
    log([j*.064,.348,0],[j*.126,.511,0],.014,.009,0x563323,0,6);
    soft(j*.126,.511,0,.025,.028,.022,brass,6,7,4)
   }
   ringH(0,.174,0,.147,.019,brass,6,12)
 })]);
 if(guests.has(10))parts.push([10,stagePart(()=>moth(0,0,0,[0xffb038,0xe37ad9,0x65cdea][wingColor]||0xf7b945,1))]);
 return parts
}
let toastAt=-100;
// Dinner continues even when the player stays on the landing.
function nod(a){
 const c=cos(a),s=sin(a);
 return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]
}
function welcome(i){
 const t=clock-toastAt-(i*5%7)*.086;
 return {glance:smooth(-.14,.45,t)*smooth(4.58,2.93,t),
         lift:smooth(.53,1.38,t)*smooth(3.36,2.33,t)}
}
function conversations(cast){
 // Pairs change at unhurried intervals. Only occupied seats can reply.
 const ring=cast.map(c=>c.place).sort((a,b)=>[0,1,2,6,5,4,3].indexOf(a)-[0,1,2,6,5,4,3].indexOf(b));
 return function talk(i,t){
  const n=ring.length,j=ring.indexOf(i);
  const direction=k=>((j+k)%2?1:-1);
  const partner=k=>ring[(j+direction(k)+n)%n];
  const beat=clock/7.8,turn=floor(beat);
  const a=places[partner(turn-1)],b=places[partner(turn)],p=smooth(0,.19,beat-turn);
  const spot=places[i];
  const facing=point=>{
   let r=atan2(point[0]-spot[0],point[1]-spot[1])-spot[2];
   return clamp(atan2(sin(r),cos(r)),-1.24,1.24)
  };
  const speak=.5+.5*direction(turn)*sin(clock*1.37);
  return {turn:mix(facing(a),facing(b),p)*.739+.076*sin(t*2.1),
   pitch:.046*sin(2.2*t)+.119*speak*sin(t*5.12),bob:speak*.022*sin(7*t)}
 }
}
function tableGlasses(){
 const mix=stagePart(()=>goblet(0,0,0,false)),red=stagePart(()=>goblet(0,0,0,true));
 const paw=stagePart(()=>soft(0,0,0,.104,.086,.095,0x935431,16));
 const arm=stagePart(()=>log([0,0,0],[0,0,1],.086,.078,0x9e5b32,16,9));
 const seats=places.map(([x,z],i)=>{
   const side=Math.sign(x)||1;
   const base=i<6?[side*1.114,1.334,z-side*.569]:[i===6?-.626:.626,1.361,i===6?-3.048:3.048];
   const held=i<6?[x-side*.706,1.974,z-side*.573]:[-.56,2.135,z+.645];
   const start=i<6?[x-side*.338,1.648,z-side*.342]:[-.373,1.653,z+.363];
   return {base,held,start,glass:i===1||i===6?red:mix}
 });
 return function glasses(){
  for(let i=0;i<seats.length;i++){
   const {base,held,start,glass}=seats[i],id=seating[i];
   const lift=i<7&&guests.has(id)&&id!==5?welcome(i).lift:0;
   const pt=lerp(base,held,smooth(0,.87,lift));
   pt[1]=base[1]+(held[1]-base[1])*lift+.08*sin(lift*PI);
   draw(glass,mul(trans(...pt),rotZ(lift*(i<3?-.068:.068))));
   if(lift>.01){
    const grip=add(pt,[0,.147,0]),v=sub(grip,start),k=smooth(0,.38,lift);
    const axis=unit(v),side=unit(cross(up,axis)),y=cross(axis,side);
    draw(arm,[...scale(side,k),0,...scale(y,k),0,...scale(v,k),0,...start,1]);
    draw(paw,trans(...lerp(start,grip,k),0,k))
   }
  }
 }
}
function makeGuests(){
 const cast=[];
 for(let i=0;i<7;i++){
  let id=seating[i];
  if(!guests.has(id))continue;
  const trim=id<5?guestTrim(id):null;
  const animal=id===5?raccoon():id>5?woodlandFriend(id===6):null;
  cast.push({id,place:i,spot:places[i],trim,animal})
 }
 const pets=tableCompanions(),talk=conversations(cast),glasses=tableGlasses(),goat=makeGoat();
 return function drawParty(){
  glasses();goat();
  for(const {id,spot,trim,animal,place} of cast){
   const [x,z,a]=spot,t=clock+.811*id,move=.039*sin(1.7*t),idle=(t*.21)%1;
   const blink=1-.97*smooth(.94,.983,cos(t*1.46+id));
   const {glance,lift}=welcome(place),chat=talk(place,t);
   const look=atan2(-x,7-z)-a;
   const lean=mix(chat.turn,clamp(atan2(sin(look),cos(look)),-.72,.72),glance);
   const turn=lean*.77,tilt=mix(chat.pitch,-.17-.057*lift,glance);
   const root=trans(x,.805+chat.bob*(1-glance),z,a+.274*lean,[.851,.88,1,.792,.817,1.06,1.02,.808][id]);
   if(animal){
    draw(animal.body,root);
    const head=mul(root,mul(trans(...add(animal.neck,[0,move+.062*lift,0]),turn),nod(tilt)));
    draw(animal.head,head);
    const eyes=trans(0,(id===5?.04:.092)*(1-blink));eyes[5]=blink;
    draw(animal.eyes,mul(head,eyes))
   }else{
    colorGuest(id);
    hero(root,0,0,0,0,idle,blink,{turn,trim,pitch:tilt,lift,arm:'Arm.R'});colorGuest(2)
   }
  }
  for(let [id,buf] of pets){
   const t=clock;
   const m=id===8?trans(-1.44,1.323,1.17,-.3+.16*sin(t*1.6)):
    id===9?trans(1.36,1.342+.022*sin(t*3),-1.4,-.746):
    trans(guests.has(3)?-2.05+.431*sin(t*.81):-2.03+.447*sin(t),2.962+.184*cos(t*2.6),guests.has(3)?-1.98+.44*cos(t):.59*cos(t),.721*sin(t));
   if(id===10)m[0]*=.72+.32*cos(13*t);
   draw(buf,m)
  }
 }
}
function colorGuest(id){
 gl.uniform3fv(active.furry,coats[id]);gl.uniform3fv(active.scarf,scarves[id])
}
