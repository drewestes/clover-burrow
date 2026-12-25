const sun=unit([.235,.589,-1]),east=unit(cross(up,sun)),north=cross(sun,east);
const sunVP=mul([1/43,0,0,0,0,1/43,0,0,0,0,-1/74,0,0,0,0,1],view([0,0,0],east,north,sun));
const depth=program('layout(location=0) in vec3 p;uniform mat4 vp,model;void main(){gl_Position=vp*model*vec4(p,1.);}','void main(){}');
function depthTarget(size){
 let t=gl.createTexture(),f=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
 for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);
 gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 return {size,t,f}
}
const grove=depthTarget(2048),localDepth=depthTarget(512);
function castShadows(target,vp,fn){
 gl.useProgram(depth.p);active=depth;gl.bindFramebuffer(gl.FRAMEBUFFER,target.f);
 gl.viewport(0,0,target.size,target.size);gl.enable(gl.DEPTH_TEST);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.uniformMatrix4fv(depth.vp,false,vp);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.8,3);fn();gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindFramebuffer(gl.FRAMEBUFFER,null)
}
const lit=program(`
layout(location=0)in vec3 p;layout(location=1)in vec3 n;
layout(location=2)in vec3 c;layout(location=3)in float k;
uniform mat4 vp,model;uniform float time;
out vec3 world,norm,color,local;flat out int mat;
void main(){
 mat=int(k+.002);world=(model*vec4(p,1.)).xyz;local=p;
 if(mat==2||mat==8||mat==3||mat==20){
  float wave=sin(world.x*1.41+time*1.91)+.59*cos(world.z*1.19+time*1.41);
  float bend=fract(k)*(mat==2?.20:.136);
  world.x+=bend*wave;
  world.z+=bend*.47*cos(world.x*1.59+time*1.6);
  world.y+=bend*.21*wave;
 }
 if(mat==9)world.y+=.013*sin(world.z*7.+time*3.)+.012*sin(world.x*3.5+world.z*4.+time*3.6);
 norm=mat3(model)*n;color=c;gl_Position=vp*vec4(world,1.);
}`,`
uniform vec3 eye,sun,pip;uniform mat4 light,actor;uniform float time,jump,evening,showPip;
uniform highp sampler2DShadow trees,character;
uniform sampler2D wind,threshold;
in vec3 world,norm,color,local;flat in int mat;
out vec4 pixel;
float filterMap(highp sampler2DShadow s,vec3 uv,float e){
 if(any(greaterThan(abs(uv.xy-.5),vec2(.498))))return 1.;
 return .25*(texture(s,uv+vec3(-e,.33*e,0.))+texture(s,uv+vec3(.33*e,e,0.))+texture(s,uv+vec3(-.33*e,-e,0.))+texture(s,uv+vec3(e,-.33*e,0.)));
}
float N(vec2 p){return texture(wind,p).r;}
float grain(vec2 p){return texture(wind,p).b;}
void main(){
 vec3 V=eye-world;float dist=length(V);V/=dist;
 vec3 Nn=normalize(norm),base=color;
 bool pup=mat>=10&&mat<=15;
 float ndl=dot(Nn,sun),falloff=smoothstep(-.48,.955,ndl);
 float farLight=filterMap(trees,(light*vec4(world+Nn*.036,1.)).xyz*.5+vec3(.5,.5,.49968),.00062);
 float nearLight=1.;
 vec3 offset=world-pip;
 float d2=dot(offset,offset);
 if(d2<26.&&showPip>.5)nearLight=filterMap(character,(actor*vec4(world+Nn*.008,1.)).xyz*.5+vec3(.5,.5,.4994),.0018);
 float sunlit=farLight*nearLight;
 float edge=pow(max(0.,1.-max(dot(Nn,V),0.)),3.);
 float slide=min(evening,1.);
 vec3 rays=normalize(vec3(.136+slide*.052,.116-slide*(.107+.041*slide),-1.));
 float gold=pow(max(.0001,dot(-V,rays)),8.);
 float night=smoothstep(1.,2.,evening),after=smoothstep(.0,1.,evening);
 vec3 sunCol=mix(vec3(1.,.641,.218),vec3(1.,.48,.449),after);
 vec3 skyCol=mix(vec3(.636,.58,.728),vec3(.606,.498,.711),after);
 vec3 hemi=mix(vec3(.379,.274,.409),skyCol,.5+.5*Nn.y);
 vec3 shine=sunlit*falloff*sunCol;
 vec3 illum=hemi+shine*(.795-.32*after);
 vec3 glow=vec3(0.);
 float lamp=0.;
 if(pup){
  illum=mix(vec3(.615,.425,.445),vec3(1.07,.977,.946),.5+.5*dot(Nn,normalize(vec3(.41,.82,.64)+V*.42)));
  illum*=.86+.14*farLight;illum+=vec3(.404,.245,.099)*sunlit*falloff;illum*=.87+.13*nearLight;
  if(mat==10||mat==11){
   vec2 q=(local.xz+local.y*vec2(.72,.31))*1.73;
   float fibers=grain(q*.24)+grain(q*.409)-1.;
   base*=1.+fibers*.143;
   base+=vec3(.193,.132,.074)*edge*(.75+.41*fibers);
  }
  if(mat==13||mat==15||mat==12){
   float shine=pow(max(dot(Nn,normalize(vec3(-.42,.75,.59)+V)),0.),mat==13?72.:38.);
   base+=vec3(.25,.23,.20)*(shine+.19*edge);
  }
  glow+=(vec3(1.,.73,.282)*edge+vec3(.18,.121,.037)*gold)*max(0.,ndl)*sunlit;
  if(mat==14){lamp=1.;}
 }else if(mat==1){
  float v=N(world.xz*.12)+.66*N(world.xz*.72)+.29*grain(world.xz*.13);
  base*=.783+.23*v;
  float foot=exp(-dot(offset.xz,offset.xz)*2.6);
  illum*=1.-foot*.6/(1.+jump*2.)*showPip;
 }else if(mat==2||mat==8||mat==20){
  illum=mix(vec3(.56,.541,.657),vec3(1.125,.926,.678),sunlit*(.68+.32*falloff));
  if(mat==8)illum+=.169;
  glow+=sunCol*sunlit*(.078+gold*.12)*(.24+.76*max(0.,Nn.y));
 }else if(mat==3){
  float speck=N(world.xy*.62)+.43*N(world.zy*1.5);
  base*=.706+.405*speck;
  illum+=.12*farLight;
  glow+=sunCol*farLight*(.1+.32*gold)*max(0.,Nn.y+.16)*(.1+edge*.9);
 }else if(mat==4){
  vec2 q=world.xz*.121+world.y*vec2(.122,.243);
  float fleck=N(q)+.353*N(q*5.);
  base*=.69+.45*fleck+.088*grain(q);
  glow+=sunCol*shine*(.4*gold+.04)*smoothstep(.485,.86,fleck);
 }else if(mat==5){
  base*=.78+.32*N(local.xz*.49+local.y*.047)+.13*grain(local.xy*.126);
 }else if(mat==6){
  illum=.27+illum*.88;float shine=pow(max(dot(Nn,normalize(vec3(-.34,.7,.56)+V)),0.),24.);
  glow+=vec3(.79,.72,.42)*shine+vec3(.25,.20,.07)*edge;
 }else if(mat==7||mat==16){
  lamp=1.;
 }else if(mat==9){
  vec2 w=world.xz*vec2(.19,.73)+vec2(.0,time*.418);
  float rip=N(w)*.72+N(w.yx+time*vec2(.003,.08))*.28;
  float streak=smoothstep(.71,.815,rip);
  base=mix(base,vec3(.738,.818,.91),rip*.64+edge*.31);
  glow+=mix(vec3(1.,.89,.675),sunCol,gold)*(.15+.65*gold)*(.12+.88*farLight)*(.44+rip)+streak*.49;
  illum=vec3(.817,.867,.9);
 }else if(mat==17){
  vec2 w=world.xy*vec2(.86,.152)+vec2(.0,time*1.08);
  float streak=N(w);
  base=mix(base,vec3(1.,.94,.864),smoothstep(.152,.84,streak));
  glow+=vec3(.072,.138,.154);
  illum=vec3(.97,.983,1.);
 }else if(mat==18){
  illum=vec3(1.,.935,.78);lamp=.46;
 }else if(mat==19){illum+=.22;}
 vec3 col=base*illum+glow;
 col=mix(col,col*vec3(.927,.822,1.13)+vec3(.046,.011,.046),after);
 vec3 blue=mix(vec3(.23,.374,.775),vec3(.485,.632,.973),.5+.5*Nn.y);
 vec3 nightCol=(base*(.7*hemi+.36*falloff*sunlit)*blue+vec3(.027,.057,.136))+vec3(.315,.376,.61)*glow*.56;
 if(pup)nightCol=base*illum*vec3(.686,.651,.874)+glow*.55+vec3(.036,.036,.094);
 col=mix(col,nightCol,night);
 float mist=1.-exp(-.00072*pow(max(0.,dist-7.),2.));
 vec3 haze=mix(mix(vec3(.538,.529,.657),vec3(.717,.395,.532),after),vec3(.16,.169,.35),night);
 haze+=gold*sunCol*(.735-.622*night);
 col=mix(col,haze,mist*.733);
 col+=sunCol*(1.-night)*gold*(.041+dist*.0042);
 col=mix(col,base*vec3(1.16,1.06,.965),lamp);
 if(mat==21)col=color;
 if(mat==22)col=texture(threshold,color.xy).rgb*1.12+vec3(.08,.037,.007);
 pixel=vec4(col,1.);
}`);
function renderWorld(vp,eye,right,top,back,x,y,z,jump,fnHero,fnScenery,viewOnly=false,w=canvas.width,h=canvas.height){
 let p=[x,y,z],aVP=mul([1/3.45,0,0,0,0,1/3.45,0,0,0,0,-1/6,0,0,0,0,1],view([x,y+1,z],east,north,sun));
 if(!viewOnly)castShadows(localDepth,aVP,fnHero);
 gl.viewport(0,0,w,h);
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 paintSky(eye,right,top,back);
 gl.enable(gl.DEPTH_TEST);gl.useProgram(lit.p);active=lit;
 bindTex(lit.threshold,portalFrame?.tex||wisps,3);bindTex(lit.trees,grove.t,0);bindTex(lit.character,localDepth.t,1);bindTex(lit.wind,wisps,2);
 gl.uniformMatrix4fv(lit.vp,false,vp);gl.uniformMatrix4fv(lit.light,false,sunVP);gl.uniformMatrix4fv(lit.actor,false,aVP);
 gl.uniform3fv(lit.sun,sun);gl.uniform3fv(lit.eye,eye);gl.uniform3fv(lit.pip,p);gl.uniform1f(lit.time,clock);gl.uniform1f(lit.jump,jump);
 gl.uniform1f(lit.evening,evening);gl.uniform1f(lit.showPip,viewOnly?0:1);
 if(!viewOnly)fnHero();fnScenery();
}
