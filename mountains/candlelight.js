// Draw the actual ridge shader on each pane. This works with RGB, opaque
// and multisample canvases, with no copy from the browser's drawing buffer.
let doorLeaf=null,portalFrame=null;
function makeWindows(){
 const panes=stagePart(()=>{
  for(const [a,y,r,z] of [[0,3.5,.401,9.542],[-4.17,3.56,1.59,9.67],[4.17,3.56,1.59,9.67]]){
   log([a,y,z+foyer+.08],[a,y,z+foyer],r,r,0xffffff,23,64)
  }
 });
 const p=program(`
 layout(location=0) in vec3 p;
 uniform mat4 vp,model;
 out vec3 point;
 void main(){point=p;gl_Position=vp*model*vec4(p,1.);}`,`
 in vec3 point;
 uniform sampler2D ridge,wind;
 uniform vec3 outside,observer;
 uniform float time,evening;
 out vec4 pixel;
 ${skyGLSL}
 void main(){
  vec2 pos=vec2(-point.x*.088-.182,(point.y-3.395)*.19);
  pos+=vec2(observer.x,-observer.y+2.52)*.011;
  vec3 d=normalize(vec3(pos,-1.));
  vec3 c=skyColor(d,outside);
  // Near ranks of spruce and the yellow points of distant farm lights.
  for(int i=0;i<3;i++){
    float k=float(i),a=point.x*(4.7-k*.941)+observer.x*.081*k;
    float fir=abs(fract(a)-.5);
    float r=grain(vec2(floor(a)*.092,.382+k*.071));
    float top=-.173-.052*k+.105*abs(d.x)+.022*sin(a*.74)+(.043+.087*r)*(1.-fir*2.);
    top+=.004*cos(pos.y*421.+r*7.);
    c=mix(c,grade(vec3(.192,.207,.236),vec3(.116,.108,.184),vec3(.038,.068,.138))*(1.-.19*k),1.-smoothstep(top-.003,top,pos.y));
  }
  float gleam=sin(point.x*9.21+point.y*6.+observer.x*.52);
  c+=vec3(.99,.712,.386)*(.023+.032*pow(max(gleam,0.),16.));
  pixel=vec4(c,1.);
 }`);
 const outside=[-4.75,groundY(-4.75,20.85)+1.81,20.43];
 return function paintPanes(vp,eye){
  active=p;gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.vp,false,vp);gl.uniform3fv(p.outside,outside);gl.uniform3fv(p.observer,eye);
  gl.uniform1f(p.time,clock);gl.uniform1f(p.evening,evening);
  bindTex(p.ridge,profiles,0);bindTex(p.wind,wisps,1);draw(panes)
 }
}
// The door's miniature view has its own color and depth attachments.
function doorTarget(){
 const w=544,h=306,f=gl.createFramebuffer(),tex=pixels(w,h,null),depth=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,depth);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(let k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0);
 const ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return {f,tex,w,h,ready,stamp:-100}
}
function candleProgram(){
 return program(`
layout(location=0) in vec3 p;
layout(location=1) in vec3 n;
layout(location=2) in vec3 c;
layout(location=3) in float k;
uniform mat4 vp,model;
uniform float time;
out vec3 world,norm,color,local;
flat out int mat;
void main(){
 mat=int(k+.005);
 vec3 position=p;
 if(mat==7||mat==26){
   float a=time*8.+p.x*2.+p.z;
   float rise=fract(k);
   position.y+=rise*(.055*sin(a)+.027*sin(2.3*a))*(mat==26?3.5:1.);
   position.x+=rise*(sin(a*.72)+cos(a*1.4))*(mat==26?.066:.016);
 }
 local=p;world=(model*vec4(position,1.)).xyz;
 norm=mat3(model)*n;color=c;gl_Position=vp*vec4(world,1.);
}`,`
in vec3 world,norm,color,local;
flat in int mat;
out vec4 pixel;
uniform sampler2D wood,label;
uniform highp sampler2DShadow shadeMap;
uniform mat4 shadow;
uniform vec3 eye,pip,furry,scarf;
uniform float time,evening,opacity;
float N(vec2 p){return texture(wood,p).b;}
float hash(vec2 p){return fract(sin(dot(p,vec2(47.1,183.27)))*438.37);}

vec3 look,n;
float gleam=0.,aura=0.;
float candle(vec3 pos,float size,float power){
 vec3 a=pos-world;
 float d=dot(a,a);
 vec3 ray=a*inversesqrt(d+.0001);
 float att=power/(d+size);
 float diff=max(0.,dot(n,ray));
 float spec=max(dot(n,normalize(look+ray)),0.);
 spec*=spec;spec*=spec;spec*=spec;spec*=spec;
 gleam+=att*spec*spec;
 float r=clamp(dot(a,look),0.,distance(eye,world));
 vec3 delta=a-look*r;
 aura+=.028*power/(.076+dot(delta,delta))*step(.015,r);
 return att*(.20+.8*diff);
}
float occlusion(){
 vec3 p=(shadow*vec4(world+n*.027,1.)).xyz*.5+.5;
 if(any(greaterThan(abs(p.xy-.5),vec2(.485))))return 1.;
 vec2 r=vec2(.008,.004);float s=0.;
 for(int i=0;i<6;i++){
  s+=texture(shadeMap,vec3(p.xy+r,p.z-.008));
  r=mat2(-.737,.676,-.676,-.737)*r*1.26;
 }
 return .54+s*.0766;
}
vec3 tapestry(vec2 a){
 float r=length(a);
 float theta=atan(a.y,a.x);
 float border=smoothstep(.845,.86,r)*(1.-smoothstep(.985,.993,r));
 float motif=abs(cos(12.*theta));
 float thread=abs(r-.917)+.067*abs(sin(22.*theta));
 float vine=(1.-smoothstep(.049,.056,thread));
 float edge=step(abs(r-.866),.007)+step(abs(r-.973),.008)+step(abs(r-.792),.005);
 float flowers=step(length(vec2(r-.687,fract(theta*3.81972+.5)-.5)*vec2(1.,.18)),.034+.009*motif);
 vec3 wool=mix(vec3(.495,.126,.144),vec3(.144,.286,.272),border);
 return mix(wool,vec3(.94,.636,.267),clamp(.93*edge+vine*.89+flowers,0.,1.));
}
void main(){
 // Ease Pip out of view when the camera is up against a wall.
 if(opacity<1.&&hash(floor(gl_FragCoord.xy))>opacity)discard;
 look=normalize(eye-world);n=normalize(norm);
 vec3 base=color;
 float rim=1.-max(0.,dot(look,n));rim*=rim;
 float fleece=0.;
 float polish=.024;
 vec2 plane=abs(n.y)>.67?world.xz:(abs(n.x)>.74?world.zy:world.xy);
 float grain=N(plane*.5);
 float ao=1.;
 if(mat==1||mat==5||mat==2){
   vec2 board=mat==1?world.zx:(abs(n.y)>.65?world.xz:plane);
   // Long grain bends around knots. Fade the finest cuts at a distance.
   float wave=N(board*vec2(.026,.117))-.5;
   vec2 knot=fract(board*vec2(.232,.617)+.43)-.5;
   float curl=exp(-dot(knot,knot)*86.);
   float y=board.y+.115*wave+.043*sin(board.x*1.36)+.15*curl;
   float rings=sin(y*48.+sin(y*15.)*1.33);
   float cut=N(vec2(.052*board.x,.916*y));
   float vein=sin(y*241.+cut*6.)*(1.-smoothstep(2.,5.,fwidth(y)*241.));
   base*=.645+.355*cut+.19*grain+.067*rings+.049*vein-.24*curl;
   n=normalize(n+vec3(.53,-.65,.32)*(.028*rings+.037*vein+.069*(cut-.5)));
   polish=.055+.045*cut;
 }else if(mat==3){
   float mineral=N(plane*.046);
   float grit=N(plane*1.63)-.5;
   base*=.557+.27*mineral+.21*N(plane*.153)+.118*grain+.13*grit;
   n=normalize(n+vec3(.043,.084,-.119)*grit);
 }else if(mat==4||mat==27){
   if(mat==4)base=tapestry(world.xz/vec2(4.7,5.46));
   vec2 thread=sin(plane*vec2(211.,263.))*(1.-smoothstep(vec2(2.),vec2(5.),fwidth(plane)*240.));
   base*=.827+.24*grain+.088*N(plane*2.)+.046*(thread.x+thread.y)+rim*.125;
   polish=.007;
 }else if(mat==6){polish=.29;base+=vec3(.17,.10,.04)*rim;}
 else if(mat==10||mat==11||mat==16){
   if(mat==10)base*=furry;
   if(mat==11)base*=scarf;
   fleece=1.;
   base*=.91+.18*N((local.xy+local.z*.43)*.5);
 }else if(mat==13||mat==15||mat==19||mat==24||mat==25){
   polish=mat==19?.105:.46;
   if(mat==24)base+=vec3(.16,.18,.19)*rim;
   if(mat==25)base=texture(label,color.xy).rgb*vec3(.974,1.189,1.328);
 }
 float fire=1.+.064*sin(time*6.4)+.032*sin(time*13.9);
 float flutter=1.+.04*sin(time*5.8+world.z);
 float direct=0.;
 float across=abs(world.z+3.82);
 float sideZ=sign(world.z+3.82);
 float moon=0.;
 if(world.x>8.35){
  if(world.x>22.1){
   direct+=candle(vec3(27.624,2.86,-5.309),1.41,2.67)*flutter;
   direct+=candle(vec3(25.74,3.97,-2.08),2.35,3.12);
   direct+=candle(vec3(29.08,3.16,-1.66),2.22,2.16);
  }else if(across>2.335){
   direct+=candle(vec3(16.3+sideZ*2.398,1.89,-3.82+sideZ*9.455),.946,3.46);
   direct+=candle(vec3(16.3,3.49,-3.82+sideZ*5.74),3.1,2.13);
   if(sideZ<0.)moon=2.16/(1.3+length(world-vec3(16.3,3.66,-14.11)));
   else direct+=candle(vec3(16.3,3.9,4.47),2.36,1.48);
  }else{
   for(int i=0;i<3;i++)direct+=candle(vec3(11.427+float(i)*4.538,3.479,-3.82),1.23,2.76);
   direct+=candle(vec3(world.x<16.3?13.568:19.082,2.29,-3.82+2.098*sideZ),.944,1.67)*flutter;
  }
 }else{
 direct+=candle(vec3(-.85,2.46,2.31),.76,.99)*flutter;
 direct+=candle(vec3(.81,2.46,-1.97),.76,1.08)*flutter;
 direct+=candle(vec3(0.,4.68,-.14),3.12,4.9);
 direct+=candle(vec3(.0,1.15,-7.63),1.58,7.6)*fire;
 vec3 side=vec3(sign(world.x)*6.41,2.72,world.z<-.8?-4.87:3.42);
 direct+=candle(side,1.75,3.34)*flutter;
 direct+=candle(vec3(sign(world.x)*5.61,4.76,-8.18),1.89,2.01)*flutter;
 direct+=candle(vec3(sign(world.x)*1.98,3.61,11.688),1.25,2.34);
 }
 float hemi=clamp(n.y*.5+.5,.0,1.);
 float ceiling=1.-.47*smoothstep(4.4,7.76,world.y);
 vec3 indirect=mix(vec3(.201,.128,.148),vec3(.704,.603,.552),hemi)*ceiling;
 float blue=smoothstep(0.,2.,evening);
 vec3 windowLight=mix(vec3(1.,.69,.39),vec3(.48,.53,1.),blue);
 float glass=step(world.x,8.35)*max(0.,n.z)*smoothstep(2.,10.,world.z);
 vec3 light=indirect+direct*vec3(1.015,.657,.392)+glass*windowLight*.43+moon*vec3(.094,.23,.555);
 if(world.x>8.35&&world.y<.389){
   // Ground the beds, side tables, desk, and bookcases on the floor.
   if(world.x>22.1){
    vec2 edge=max(abs(vec2(world.x-26.98,across))-vec2(.996,2.118),0.);
    ao*=.43+.57*smoothstep(0.,1.17,length(edge));
    ao*=.48+.52*smoothstep(0.,.84,3.35-across);
   }else if(across>2.335){
    vec2 edge=max(abs(vec2(world.x-16.3,across-8.015))-vec2(1.42,1.926),0.);
    ao*=.36+.64*smoothstep(0.,.824,length(edge));
    ao*=.46+.54*smoothstep(.0,.927,min(3.8-abs(world.x-16.3),9.85-across));
   }
 }
 if(mat<10||mat==19||mat==24||mat==25)ao*=occlusion();
 if(world.y<1.75){
  vec2 feet=world.xz-pip.xz;
  if(abs(world.y-pip.y)<.32)ao*=1.-.65*exp(-dot(feet,feet)*3.7);
  ao*=.82+.18*smoothstep(.03,.95,world.y);
 }
 if(fleece>.5){
   light=mix(light,vec3(.963,.832,.762)+max(.0,n.y)*.27,.34);
   base+=vec3(.10,.067,.052)*rim;
 }
 if(mat==1||mat==4){
   vec2 hooves=(world.xz-vec2(-4.491,3.66))*vec2(1.133,.871);
   ao*=1.-.73*exp(-dot(hooves,hooves)*1.77);
   // Contact shade around the feet of the seats and the trestle.
   float sides=length(vec2(abs(world.x)-2.38,world.z-clamp(round(world.z/2.22),-1.,1.)*2.22));
   float ends=length(vec2(world.x,abs(world.z)-4.135));
   float d=min(sides,ends);
   ao*=.51+.49*smoothstep(.02,1.22,d);
 }
 vec3 col=base*light*ao;
 col+=vec3(1.,.791,.55)*(gleam*polish+rim*(.037+polish*.53));
 if(mat==7||mat==26)col=base*1.34;
 if(mat==14)col=base;
 if(mat==24){
   float streak=pow(abs(dot(n,normalize(vec3(.74,.12,.86)))),44.);
   col+=vec3(.69,.735,.72)*streak*.6;
 }
 col+=vec3(1.,.517,.141)*min(.42,aura)*.56;
 // Gently roll off hot highlights on the roast, fur and glass.
 vec3 hot=max(vec3(0.),col-.718);
 if(mat!=7&&mat!=26)col=min(col,.718)+hot/(1.+hot*3.28);
 float far=length(world-eye);
 col=mix(col,vec3(.37,.155,.086),min(.15,far*far*.0004));
 pixel=vec4(col,1.);
}`)
}
