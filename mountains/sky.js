// Ridgelines are periodic profiles at increasing distances from the player.
// Two channels store height and two carry details in the forested slopes.
let active;
function pixels(w,h,data,mip=false) {
 const a=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,a);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
 if(mip)gl.generateMipmap(gl.TEXTURE_2D);
 return a
}
function bindTex(uniform,tex,unit){
 gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(uniform,unit)
}
function ridges(){
 const W=4096,H=10,atlas=new Uint8Array(W*H*4);
 // The spurs overlap, leaving a low saddle in the direction of the sun.
 for(let j=0;j<H;j++){
  let line=new Float64Array(W),base=[.056,.03,.008,-.02,-.055,-.08,-.125,-.20,-.248,-.36][j];
  for(let n=16;n<=W;n*=2){
   let row=Array.from({length:n},()=>rand(-1,1));
   for(let i=0;i<W;i++){
    let x=i*n/W,k=floor(x);line[i]+=mix(row[k],row[(k+1)%n],ease(x-k))*.041*pow(16/n,.72);
   }
  }
  for(let i=0;i<W;i++){
   let a=(i/W-.5)*TAU,l=a-.12,r=exp(-l*l*3.2);
   let b=base+line[i]*(1+.055*j)+.021*sin(a*7+j*2.4)+.013*cos(a*21-j*1.69);
   b+=.033*sin(a*5+j*11.4)*(1-r);
   if(j===0)b=mix(b,.013+line[i]*.47,smooth(.19,0,abs(l)));
   if(j>2)b-=.014*j*r;
   if(j===4)b+=.077*exp(-((l+.42)**2)*19);
   if(j===5)b+=.111*exp(-((l-.51)**2)*14);
   if(j===6)b+=.092*exp(-((l+.66)**2)*13);
   if(j===7)b+=.11*exp(-((l-.70)**2)*21);
   if(j===8)b+=.14*exp(-((l+.62)**2)*15);
   if(j>5)b+=.07*max(0,sin(4*a+j*1.76));
   b+=rand(-1,1)*(.00048+.00046*j);
   let f=clamp((b+.79)/1.18)*255,t=(i+j*W)*4;
   atlas[t]=floor(f);atlas[t+1]=floor((f-floor(f))*255);
   atlas[t+2]=255*clamp(.5+(line[(i+4)%W]-line[(i+W-4)%W])*39);
   atlas[t+3]=255*clamp(.5+(line[(i+30)%W]-line[(i+W-30)%W])*17)
  }
 }
 return pixels(W,H,atlas)
}
function weather(){
 const w=512,out=new Uint8Array(w*w*4),grid=new Float32Array(w*w);
 for(let n=4;n<=w;n*=2){
  let vals=Float32Array.from({length:n*n},()=>rnd()-.5),a=pow(4/n,.71);
  for(let y=0;y<w;y++){
   const v=y*n/w,j=floor(v),m=ease(v-j),k=j*n,l=((j+1)%n)*n;
   for(let x=0;x<w;x++){
    let u=x*n/w,i=floor(u),q=ease(u-i),p=(i+1)%n;
    grid[y*w+x]+=a*mix(mix(vals[k+i],vals[k+p],q),mix(vals[l+i],vals[l+p],q),m)
   }
  }
 }
 for(let i=0;i<w*w;i++){
  let j=i*4;out[j]=255*clamp(.5+grid[i]*.71);out[j+1]=255*clamp(.5+grid[(i+81776)%(w*w)]*.71);out[j+2]=floor(rnd()*256);out[j+3]=floor(rnd()*256)
 }
 return pixels(w,w,out,true)
}
const profiles=ridges(),wisps=weather();
// One sky, one set of ridge profiles and one clock for the trail and the glass.
const skyGLSL=`
float N(vec2 p){return textureLod(wind,p,0.).r;}
float grain(vec2 p){return textureLod(wind,p,0.).b;}
float sat(float a){return clamp(a,0.,1.);}
vec3 grade(vec3 a,vec3 b,vec3 c){return mix(mix(a,b,smoothstep(0.,1.,evening)),c,smoothstep(1.,2.,evening));}
float star(vec2 q,float seed){
 vec2 p=floor(q);vec2 r=textureLod(wind,(p+.5)/512.,0.).ba;
 vec2 f=fract(q)-.22-.56*fract(r*98.);
 return step(seed,r.x)*(1.-smoothstep(.012,.037+.116*r.y*r.y,length(f)))*(.73+.27*sin(2.*time+654.*r.x));
}
vec3 skyColor(vec3 d,vec3 eye){
 float a=atan(d.x,-d.z),h=asin(clamp(d.y,-1.,1.)),u=a*.15915494+.5;
 float blush=smoothstep(0.,1.,evening),night=smoothstep(1.,2.,evening);
 float slide=min(1.,evening),azimuth=.136+slide*.052;
 vec3 sunDir=normalize(vec3(azimuth,.116-slide*(.107+.041*slide),-1.));
 float ds=distance(d,sunDir),hal=exp(-ds*4.15);
 float front=pow(max(.0,-d.z),3.);
 float horizon=exp(-abs(h-.04)*5.9);
 vec3 upper=grade(vec3(.16,.32,.60),vec3(.124,.118,.42),vec3(.033,.034,.133));
 vec3 middle=grade(vec3(.926,.48,.39),vec3(.817,.31,.54),vec3(.122,.167,.356));
 vec3 base=grade(vec3(1.,.759,.406),vec3(1.,.552,.349),vec3(.459,.343,.521));
 vec3 col=mix(upper,middle,exp(-max(.0,h-.105)*4.83));
 col=mix(col,base,exp(-max(.0,h-.047)*9.9));
 col=mix(col,grade(vec3(.363,.49,.742),vec3(.263,.229,.517),vec3(.052,.094,.238)),(.61-.25*horizon)*(1.-front));
 col+=vec3(1.,.721,.338)*hal*(.67-.24*blush)*(1.-night);
 float light=exp(-abs(a-azimuth)*3.8)*(1.-night);
 // A diagonal sweep of Milky Way dust and a waxing crescent.
 if(evening>.42&&h>-.05){
  float swath=dot(d,normalize(vec3(.82,-.61,.37)));
  vec2 nd=vec2(a*.28+h*.086,h*.48);
  float smoke=N(nd+N(nd*.83)*.054)*.92+.38*N(nd*3.6)+.18*grain(nd*1.37);
  float mw=exp(-16.*swath*swath)*smoothstep(-.06,.34,h);
  float sparkle=star(vec2(u*504.,h*86.),.969)+.8*star(vec2(u*1320.,h*207.),.965);
  col+=night*mw*(.24+.76*smoke)*vec3(.197,.137,.25);
  col+=vec3(.93,.93,1.)*(.76*sparkle*sat((evening-.42)*1.11)*smoothstep(.027,.23,h)+.20*night*mw*step(.91,grain(nd*1.61)));
  float md=distance(d,normalize(vec3(.255,.238,-1.)));
  float cut=distance(d,normalize(vec3(.24,.252,-1.)));
  col+=night*vec3(.98,.93,.74)*((1.-smoothstep(.032,.034,md))*smoothstep(.031,.033,cut)+.26*exp(-md*18.));
 }
 // Brushed bands of cirrus, with warm undersides along the setting sun.
 if(h>-.05){
  vec2 p=vec2(2.*u+time*.00046,h*1.33+.018*sin(a*6.));
  float sweep=N(p*.5+vec2(.56,.11));
  float clouds=N(p+vec2(sweep*.057,sweep*.124))*.67+.23*N(p*vec2(3.,2.3)+.43)+.1*N(p*vec2(8.,8.));
  float density=clouds+.033*sin(h*77.+10.*sweep)-.18*exp(-ds*8.);
  float fullness=smoothstep(.445,.565,density)*smoothstep(.003,.083,h);
  float line=N(vec2(u*4.-.001*time,h*5.+sweep*.19));
  float wispy=smoothstep(.53,.76,line)*smoothstep(.012,.13,h);
  vec3 shadow=grade(vec3(.616,.348,.461),vec3(.391,.207,.443),vec3(.08,.074,.197));
  vec3 lit=grade(vec3(1.,.662,.369),vec3(1.,.445,.409),vec3(.31,.24,.42));
  vec3 cloud=mix(lit,shadow,smoothstep(.48,.72,density)*.86);
  cloud+=vec3(1.,.787,.395)*(1.-night)*(.55*hal+.056*line);
  col=mix(col,cloud,fullness*(1.-.68*night));
  col=mix(col,lit+vec3(1.,.95,.53)*hal*(1.-night),.31*wispy*(1.-.68*night));
  col+=vec3(.17,.085,.014)*pow(1.-abs(clamp(density-.478,-1.,1.)),46.)*(1.-night);
  float solar=(1.-smoothstep(.0383,.0401,ds))*(1.-night);
  col=mix(col,vec3(1.,1.,.882),solar);
  col+=vec3(.18,.22,.21)*exp(-ds*15.)*(1.-night);
  col+=vec3(.084,.067,.05)*pow(1.-smoothstep(.0,.5,ds),2.)*(1.-night)*N(vec2(atan(a-azimuth,h-sunDir.y)*.96,.32));
 }
 if(h<.213){
   vec3 valley=grade(vec3(.932,.602,.479),vec3(.735,.422,.517),vec3(.295,.277,.474));
   vec3 afar=grade(vec3(.658,.42,.50),vec3(.567,.271,.473),vec3(.24,.203,.39));
   vec3 close=grade(vec3(.04,.144,.248),vec3(.063,.073,.192),vec3(.021,.043,.118));
   vec3 haze=grade(vec3(.535,.567,.743),vec3(.495,.396,.642),vec3(.147,.209,.395));
   float v=h+eye.y*.00051;float b=a+eye.x*.00045;
   vec2 field=vec2(b*2.05,v*12.);
   vec2 grad=textureLod(wind,field,0.).rg;
   for(int i=0;i<10;i++){
    float k=float(i)*.1111111;
    float invR=.00032+.0074*k*k*k;
    vec3 dw=normalize(d+vec3(eye.x,eye.y-3.,eye.z)*invR);
    float az=atan(dw.x,-dw.z);
    vec4 info=textureLod(ridge,vec2(.5+az*.15915494,(float(i)+.5)*.1),0.);
    float ridgeY=1.18*(info.x+info.y/255.)-.79;
    float alt=dw.y;
    float below=ridgeY-alt;
    if(below<-.0024)continue;
    float flank=smoothstep(0.,.72,k);
    vec3 peak=mix(afar,close,smoothstep(-.13,1.,k));
    float slope=N(vec2(az*.93+below*.40,float(i)*.072+alt*.56))*.54+.24*mix(info.a,info.b,0.31)+.22*N(vec2(az*8.+alt*3.,alt*4.));
    peak+=vec3(.091,.065,.055)*(slope-.45)*(1.-night);
    float f=smoothstep(.0,.124+.061*k,below);
    vec3 mist=mix(haze,valley,(1.-smoothstep(.04,.7,k))*.77+light*.167);
    peak=mix(peak,mist,.80*f*(1.-.58*k));
    peak+=vec3(1.,.565,.146)*light*pow(1.-k,.97)*.451;
    peak+=vec3(1.,.71,.51)*.045*smoothstep(.55,.87,slope)*(1.-night);
    peak+=.074*(N(vec2(az*2.,alt*10.))-.5)*vec3(.86,.94,1.);
    peak+=vec3(.077,.069,.058)*(grain(vec2(az,alt)*2.1)-.5)*(.08+.52*k);
    if(i==5){
     float delta=alt+.19;
     float plains=smoothstep(-.10,.0,-delta)*smoothstep(-.44,-.18,alt)*smoothstep(.0,.05,below);
     vec3 farms=mix(peak,mist,.35+.15*grad.x);
     farms+=vec3(1.,.82,.47)*(grad.x-.46)*.101;
     float river=-.185+.018*sin(az*16.+1.)+.041*sin(az*5.-.71)+.006*sin(az*22.+2.)+.002*sin(az*60.);
     float glitter=.86+.12*sin(alt*1068.+grain(field)*1.7+time*.83);
     float ww=(.0032+.0017*sin(az*18.)+.001*sin(az*65.))*smoothstep(.0,.22,1.11-abs(az));
     float w=abs(alt-river+grad.y*.0023);
     float tide=1.-smoothstep(ww,ww+.00156,w);
     farms=mix(farms,mix(mix(haze,vec3(1.,.87,.577),.13+.87*light)*(1.-.19*blush),vec3(.476,.54,.77),night)*glitter,tide);
     farms+=vec3(1.,.706,.30)*night*step(.965,grain(field*.431))*smoothstep(.24,.72,grad.x);
     peak=mix(peak,farms,plains);
    }
    if(i>=6)peak+=.116*night*vec3(.78,.751,.572)*step(.996,grain(field*.229));
    col=mix(col,peak,smoothstep(-.00085,.00074,below));
   }
 }
 col+=vec3(1.,.53,.235)*hal*.09*(1.-night);
 col+=(grain(gl_FragCoord.xy/512.)-.5)*.012;
 return col;
}`;
const sky=program(`
out vec2 uv;
void main(){uv=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(uv,.99999,1.);}
`,`
uniform vec3 eye,side,top,back;
uniform sampler2D ridge,wind;
uniform float time,evening;
in vec2 uv;out vec4 pixel;
${skyGLSL}
void main(){pixel=vec4(skyColor(normalize(side*uv.x+top*uv.y-back),eye),1.);}
`);
function paintSky(eye,right,top,back){
 gl.disable(gl.DEPTH_TEST);gl.useProgram(sky.p);
 gl.uniform3fv(sky.side,right);gl.uniform3fv(sky.top,top);gl.uniform3fv(sky.back,back);gl.uniform3fv(sky.eye,eye);
 gl.uniform1f(sky.time,clock);gl.uniform1f(sky.evening,evening);
 bindTex(sky.ridge,profiles,0);bindTex(sky.wind,wisps,1);
 gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)
}
