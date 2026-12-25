// The theater goat has traded the curtain for a very good book.
const bookCritic=[-4.491,3.66];
function openBook(x,y,z,s,cover){
 for(let d of [-1,1]){
  box(x+d*.276*s,y+.021*s,z,.55*s,.042*s,.793*s,cover);
  box(x+d*.261*s,y+.078*s,z,.512*s,.089*s,.754*s,0xe7c588,19);
  soft(x+d*.243*s,y+.11*s,z,.277*s,.059*s,.379*s,0xffedc7,19,18,6);
  box(x+d*.271*s,y+.154*s,z-.249*s,.202*s,.019*s,.042*s,0x923930,0);
  for(let j=0;j<9;j++){
   const b=j*.048-.177;
   box(x+d*.241*s,y+(.169-b*b*.241)*s,z+b*s,(.309+.052*sin(3*j))*s,.008*s,.009*s,0x774a36,0)
  }
 }
 box(x+.056*s,y+.141*s,z+.238*s,.054*s,.015*s,.52*s,0xa12330,0)
}
function makeGoat(){
 const cream=0xffeac8,coat=0xe6c6a0,brown=0x9a5136,ink=0x3f2423;
 const root=trans(bookCritic[0],.008,bookCritic[1],.694,1.016);
 const body=stagePart(()=>{
  for(let s of [-1,1])for(let j of [-1,1]){
    log([s*.212,.159,j*.369-.12],[s*.243,.726,j*.302-.12],.084,.136,cream,16,12);
    soft(s*.212,.128,j*.369-.096,.112,.107,.151,ink,19)
  }
  soft(0,.717,-.143,.458,.461,.732,shade(coat,cream),16,20,12);
  for(let j=0;j<24;j++){
   const a=j*2.4,z=j*.047-.7,r=sqrt(max(0,1-(z+.15)**2/.48));
   soft(.358*r*sin(a),.727+.371*r*cos(a),z,.144,.136,.149,j===9||j===4||j===7?brown:cream,16,8,6)
  }
  log([0,.72,.169],[0,1.079,.377],.307,.237,cream,16,16);
  soft(0,.937,.34,.312,.149,.311,0x207363,16,16,7);
  dish(0,.646,.675,.111,.182,brass,6);ringH(0,.501,.675,.106,.024,brass,6,12);
  soft(0,.493,.672,.047,.049,.044,ink,6);
  openBook(0,.009,1.219,1.12,0x722935);
  for(let i=0;i<11;i++){
   const u=sin(i*5)*.762;
   soft(u,.034,.91+.061*i,.052,.034,.033,0xffdb92,19,5,3)
  }
 });
 const face=stagePart(()=>{
  soft(0,0,0,.424,.421,.373,cream,16,21,13);
  for(let s of [-1,1]){
   soft(s*.419,.115,-.058,.243,.103,.08,coat,16,13,7,s*.402);
   soft(s*.438,.118,.002,.151,.069,.04,0xe28a79,16,11,5,s*.402);
   let tip=[s*.201,.249,-.115];
   for(let j=0;j<6;j++){
    const end=[s*(.207+.024*j),.339+.059*j,-.13-.015*j*j];
    log(tip,end,.091-j*.013,.083-j*.013,j%2?0xc1834f:0xe3ad68,5,9);tip=end
   }
   soft(s*.225,-.122,.302,.074,.038,.043,0xff9990,16)
  }
  soft(-.195,.058,.253,.186,.217,.113,brown,16,14,9);
  for(let i=-1;i<=1;i++)soft(i*.125,.333,.202,.146,.135,.098,0xfff3da,16,9,7,i*.26);
  soft(0,-.172,.334,.251,.151,.188,0xffdcbc,16,15,9);
  for(let s of [-1,1])soft(s*.069,-.141,.502,.039,.026,.018,ink,0);
  soft(0,-.327,.316,.077,.141,.09,cream,16)
 });
 const eyes=stagePart(()=>buttonEyes(.168,.012,.337,.062));
 const jaw=stagePart(()=>soft(0,0,0,.137,.074,.093,0xffc69c,16));
 const tail=stagePart(()=>soft(0,.081,-.079,.095,.16,.133,cream,16));
 const scrap=stagePart(()=>{
  box(0,0,.104,.168,.014,.227,0xffefbc,19);
  box(.043,0,.225,.084,.014,.088,0xffefbc,19);
  for(let i=0;i<3;i++)box(.001,.009,.075+i*.039,.108,.007,.011,0x6f4323,0)
 });
 return function browse(){
  const t=clock%7.56,chewing=smooth(1.49,2.36,t)*smooth(7.26,5.83,t);
  draw(body,root);
  draw(tail,mul(root,mul(trans(0,.824,-.768),rotZ(.44*sin(7*clock)))));
  const chewingY=sin(14*clock)*.021;
  const head=mul(root,mul(trans(0,.728+.586*chewing,.689-.147*chewing,.328*chewing*sin(clock*2)),nod(.776-.627*chewing+.049*sin(5*t))));
  draw(face,head);
  const blink=trans();blink[5]=1-.966*smooth(.966,1,cos(2.33*t));
  draw(eyes,mul(head,blink));draw(jaw,mul(head,trans(0,-.261+chewingY,.414)));
  const size=smooth(.48,1.73,t)*smooth(5.93,3.23,t);
  if(size>.01)draw(scrap,mul(head,mul(trans(0,-.233+chewingY,.483,0,size),nod(.416+.166*sin(14*t)))))
 }
}
