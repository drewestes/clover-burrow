"""Bake Pip's turnaround for the 2D burrow from the mountain game's own GLB.
Use Python 3 with numpy and moderngl (EGL). Does not require opening Blender."""
from pathlib import Path
from math import sin,cos,pi,tau,radians
import os,numpy as np,struct,json,subprocess
os.environ.setdefault('LP_NUM_THREADS','3')
import moderngl as gl
asset=Path(__file__).resolve().parent
s=(asset/'Pip.glb').read_bytes()
n=struct.unpack_from("<I",s,12)[0];g=json.loads(s[20:20+n]);buf=s[28+n:]
def access(j):
 a=g['accessors'][j];v=g['bufferViews'][a['bufferView']]
 arr=np.frombuffer(buf,dtype={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']],offset=a.get('byteOffset',0)+v.get('byteOffset',0),count=a['count']*{'VEC3':3,'VEC4':4,'SCALAR':1}[a['type']]).reshape(a['count'],-1)
 return arr/np.iinfo(arr.dtype).max if a.get('normalized') else arr
def smooth(a,b,x):
 t=min(1,max(0,(x-a)/(b-a)))
 return t*t*(3-2*t)
def shift(x=0,y=0,z=0):
 m=np.eye(4);m[:3,3]=[x,y,z];return m
def scale(a,b=None,c=None):
 return np.diag([a,b if b!=None else a,c if c!=None else a,1.])
def ry(a):
 c,s=cos(a),sin(a)
 return np.array([[c,0,s,0],[0,1,0,0],[-s,0,c,0],[0,0,0,1.]])
def rx(a):
 c,s=cos(a),sin(a)
 return np.array([[1.,0,0,0],[0,c,-s,0],[0,s,c,0],[0,0,0,1.]])
def rz(a):
 c,s=cos(a),sin(a)
 return np.array([[c,-s,0,0],[s,c,0,0],[0,0,1.,0],[0,0,0,1.]])
ctx=gl.create_standalone_context(backend="egl")
prog=ctx.program(vertex_shader="""#version 330
uniform mat4 part;
uniform mat4 vp;
uniform int id;
uniform float hideFar;
in vec3 pos,nrm,color;
out vec3 col,n;
void main(){
 vec3 point=pos;
 // Recess the far eyelid into the coat in profile so it never rises
 // above the nose. It rolls into view as the head comes around.
 if(pos.x>0. && ((id>=16&&id<=19)||id==21)){
    point.z-=hideFar*(id==16?.26:.17);
    point.x-=hideFar*.087;
 }
 gl_Position=vp*part*vec4(point,1.);
 col=color;n=transpose(inverse(mat3(part)))*nrm;
}""",fragment_shader="""#version 330
in vec3 col,n;
uniform int id;
out vec4 pixels;
void main(){
 vec3 N=normalize(n);
 float key=dot(N,normalize(vec3(.32,.72,.62)));
 float edge=1.-max(0.,N.z);
 float facing=key*.55+N.y*.1+.19;
 vec3 l=vec3(.80,.62,.66)+clamp(facing,0.,1.)*vec3(.43,.55,.45);
 vec3 c=col*l;
 if(id==40)c=col*(.90+clamp(facing,0.,1.)*.25)*vec3(1.,.969,.88);
 if(id==15||id==40||id==14||id==54)c+=vec3(.35,.18,.033)*pow(max(0.,N.x*.65+N.y*.56+.12),3.)*edge;
 if(id==16||id==35||id==37||id==43||id==13||id==80||id==81||id==49)c=col;
 if(id==17||id==18||id==19||id==22)c*=.81;
 if(id==21||id==34)c*=.7;
 if(id==23||id==36||id==48||id==57)c=col*vec3(1.16,1.13,1.13)*(.87+.18*facing);
 pixels=vec4(c,float(id+1)/255.);
}""")
def addmesh(v,n,c,idx):
 a=np.column_stack((v,n,c)).astype('f4')
 vbo=ctx.buffer(a.tobytes());ibo=ctx.buffer(np.asarray(idx,dtype='u4').tobytes())
 return ctx.vertex_array(prog,[(vbo,'3f 3f 3f','pos','nrm','color')],ibo)
nodes=g["nodes"];geom={}
for i,m in enumerate(nodes):
 if 'mesh' not in m: continue
 p=g["meshes"][m["mesh"]]["primitives"][0];a=p['attributes']
 v=access(a['POSITION']).copy();n=access(a['NORMAL']);c=access(a['COLOR_0'])[:,:3]**.45455
 if i in (16,17,18,19):
  v[:,2]+=.009
  if i==16:v[:,1]=v[:,1]*1.11+.004;v[:,2]+=.003
 if i in (21,34,37):v[:,2]+=.008
 if i in (22,37,38):v[:,2]+=.032
 if i==35:v[:,1]=.204+(v[:,1]-.204)*1.03;v[:,2]+=.017
 if i in (41,42,47):v[:,2]+=.012
 if i==42:v[:,1]=v[:,1]*1.04-.01
 geom[i]=addmesh(v,n,c,access(p["indices"]))
def orb(rgb):
 a=[];b=[];count=16
 for j in range(13):
  y=cos(pi*j/12);r=sin(pi*j/12)
  for i in range(count):
   a.append([r*cos(i*tau/count),y,r*sin(i*tau/count)])
   if j>0:
    k=j*count+i;l=j*count+(i+1)%count
    b.extend([k,l,l-count,k,l-count,k-count])
 return addmesh(a,a,np.tile(np.array(rgb)/255.,(len(a),1)),b)
geom[80]=orb([59,27,28]);geom[81]=orb([255,224,141]);geom[82]=orb([197,107,39]);geom[83]=orb([255,175,56])
def draw(i,m):
 prog['part'].write(np.asarray(m.T,'f4').tobytes());prog['id'].value=i;geom[i].render()
size=112
sup=3
surface=ctx.texture((size*sup,size*sup),4,dtype='f1');depth=ctx.depth_texture(surface.size)
target=ctx.framebuffer([surface],depth)
target.use()
ctx.enable(gl.DEPTH_TEST)
quad="""#version 330
void main(){gl_Position=vec4(2.*vec2((gl_VertexID<<1)&2,gl_VertexID&2)-1.,0.,1.);}"""
# Quantize the 3D lighting to a compact, warm sprite palette. A silhouette and
# a few selective overlaps replace the continuous shading of the full game.
finish=ctx.program(vertex_shader=quad,fragment_shader="""#version 330
uniform sampler2D paint,zMap;
in vec2 uv;
out vec4 rgba;
int idx(vec4 p){return int(255.*p.w+.5)-1;}
vec4 at(ivec2 p){return texelFetch(paint,3*p+1,0);}
vec3 rgb(int hex){return vec3(hex>>16, (hex>>8)&255,hex&255)/255.;}
vec3 warm(vec3 c){
 const int pal[]=int[](0x29151c,0x491f20,0x683024,0x8b4027,0xab5124,0xc0652e,0xdb7c33,0xe88e36,0xfa9e3c,0xffb74e,0xffcc69,0xffdc83,0xffedab,0xfff4d4,0xfffcf2,0xb45c42,0xee8250,0xe08e4c,0x843429,0xe2a358,0x321b22);
 float d=10.;vec3 outcol;
 for(int i=0;i<pal.length();i++){
  vec3 u=rgb(pal[i]);float a=dot(c-u,c-u);
  if(a<d){outcol=u;d=a;}
 }
 return outcol;
}
void main(){
 ivec2 p=ivec2(gl_FragCoord.xy);p.y=111-p.y;
 vec4 cur=at(p);int id=idx(cur);
 int near=0;float slope=0.;
 const ivec2 deltas[4]=ivec2[](ivec2(1,0),ivec2(0,1),ivec2(-1,0),ivec2(0,-1));
 float z=texelFetch(zMap,3*p+1,0).r;
 bool edge=false;
 for(int i=0;i<4;i++){
  ivec2 x=p+deltas[i];int other=idx(at(x));
  if(other>=0&&other!=49){near++;float v=texelFetch(zMap,3*x+1,0).r;slope=max(slope,z-v);
    if(other!=id&&((id==15&&other!=57)||(id==40&&(other==14||other==27||other==31))||(id==57&&(other<12||other==14))||(id==14&&(other<12||other==40))))edge=true;
  }
 }
 if(id<0){rgba=near>0?vec4(rgb(0x361e22),1.):vec4(0.);return;}
 vec3 c=cur.rgb;
 bool green=id==14||id==51||id==52||id==43||id==44||id==45;
 if(green){
  float d=c.g*.85+c.r*.15;
  c=rgb(d<.30?0x293f24:d<.40?0x3d6229:d<.49?0x51812b:d<.596?0x70a42f:d<.718?0x8cc138:d<.84?0xb0d444:0xdef470);
 }else{
  c=warm(c);
  if(id==16||id==35)c=rgb(0xfffbe7);
  if(id==39)c=rgb(0xf3894a);
  if(id==42||id==41)c=rgb(0x572022);
  if(id==47)c=rgb(0xf68760);
  if(id==82)c=rgb(0xac4720);
  if(id==83)c=rgb(0xffae32);
  if(id==81)c=rgb(0xfff5a3);
  if(id==37)c=rgb(0xbd6854);
  if(id==17||id==18||id==19||id==38||id==80)c=rgb(0x291721);
  if(id==49)c=rgb(0xffcd80);
 }
 if((edge||slope>.026)&&id!=16&&id!=35&&id!=37&&id!=39&&id!=49&&id!=80&&id!=81&&id!=82&&id!=83&&id!=13&&id!=21&&id!=34){
  c=green?rgb(0x34411e):rgb(slope>.052?0x48201e:0x723421);
 }
 rgba=vec4(c,1.);
}""")
final=ctx.simple_framebuffer((size,size),components=4);post=ctx.vertex_array(finish,[])
finish['paint']=0;finish['zMap']=1;depth.compare_func=''
def frame(t):
 target.use();target.clear();ctx.enable(gl.DEPTH_TEST)
 u=lambda a,b:smooth(a,b,t)
 window=lambda a,b,c,d:u(a,b)*u(d,c)
 nibble=window(1.07,2.046,2.35,3.22)
 chomp=window(2.06,2.16,2.22,2.42)
 chew=window(2.31,2.46,2.95,3.26)*(.5-.5*cos(19*(t-2.26)))
 rise=window(4.74,5.61,5.67,6.58);relax=window(5.6,6.42,6.66,7.18)
 wipe=window(6.79,7.38,8.02,8.60);rub=window(7.21,7.44,8.01,8.22)
 eyes=1-window(4.091,4.22,4.309,4.44)-window(5.46,5.66,6.19,6.45)-u(7.0,7.28)
 # The first beat always faces the mountains. A small head dip and crumbs
 # land on the crunch. He doesn't glance back until his paw is down.
 swivel=u(3.26,4.82);lean=u(3.48,5.04)
 head=154-42*u(.76,1.84)-97*swivel+4*window(4.14,4.60,4.89,5.39)
 chest=158-29*u(1,1.98)-124*lean
 feet=159-154*u(3.51,5.07)
 a=radians(head);r=radians(chest)
 wave=sin(t*2.76)
 footphase=u(3.49,5.02)*3
 bounce=.059*(sin(pi*footphase)**2)
 grow=.009*wave+.034*rise-.014*relax-.012*chomp
 stretch=.013*wave+.027*rise-.023*relax
 root=shift(0,bounce,0)
 top=root@shift(.02*sin(t*3),.56+grow,0)@ry(r)@scale(1-stretch*.43,1+stretch,1-stretch*.45)
 tilt=.025+.114*u(5.46,6.9)-.07*rise+.031*relax+.108*nibble+.066*chomp+.046*chew+.031*wipe+.021*wave
 rot=.024*sin(1.82*t)+.076*window(3.2,4.1,4.23,5.1)-.046*u(5.21,6.4)
 skull=top@shift(0,.605-.016*chomp-.013*chew+.014*rise,.06)@ry(a-r)@rz(rot)@rx(tilt)
 vp=scale(.632,.632,.16)@shift(0,-1.295,0)@rx(.097-.065*u(3.11,6.53))@scale(1,1,-1)
 prog['hideFar'].value=smooth(34,65,head)
 prog['vp'].write(np.asarray(vp.T,'f4').tobytes())
 def children(j,m):
  for i in nodes[j]['children']:
   if i in geom:
    if i==49 and head>90:continue
    draw(i,m)
 children(58,top)
 children(56,top@shift(0,-.08,-.32)@ry(.18*sin(t*2.8)-.32*sin(pi*lean))@rx(.14*sin(t*2.6)))
 children(53,top@shift(-.415,.526,-.205)@ry(-.34*sin(pi*lean)+.093*sin(t*2))@rx(.11*sin(t*2.4)))
 children(50,skull)
 children(46,skull@shift(0,.945,-.01)@rz(.133*sin(2.8*t)+.24*sin(pi*swivel)+.077*chomp)@rx(.16*sin(3*t)))
 if eyes>.17:children(20,skull@shift(0,.485,.54)@scale(1,eyes,1))
 else:
  for j in [-1,1]:
   for k in range(7):
    q=k/3.-1
    draw(80,skull@shift(j*(.335+q*.109),.478+.031*q*q,.607-.059*q)@scale(.035,.026,.021))
 for j,ear,hip,leg,arm in [(1,29,64,62,5),(-1,33,70,68,11)]:
  children(ear,skull@shift(.49*j,.695,-.05)@rx(.15*sin(t*4.1)*.4)@rz(j*.205*window(2.95,3.23,3.29,3.57)))
  lift=max(0,j*sin(pi*footphase))
  foot=shift(0,.46+.097*lift,0)@ry(radians(feet)+.068*j)@shift(.246*j)@rx(-lift*.30)
  children(hip,foot);children(leg,foot@shift(0,-.303,.027))
  # Both paws have independently posed shoulders, wrists and small rounded elbows.
  held=nibble*(1 if j==-1 else .84)
  move=max(held,wipe)
  shoulder=np.array([j*.419,.34,.03])
  swing=.16*sin(pi*footphase)*j+.056*wave-.068*rise
  relaxarm=shift(*shoulder)@rz(j*(.04+rise*.14))@rx(swing)
  restp=(relaxarm@np.array([.13*j,-.32,.21,1]))[:3]
  snack=np.array([.19*j,.661-.063*chomp+.026*chew,.788])
  if j==-1:snack[0]-=.095;snack[2]+=.081
  eye=np.array([j*(.324+.046*rub*sin(15*t)),1.013+.06*rub*j*cos(15*t),.884])
  p=restp*(1-move)+(snack if held>0 else eye)*move
  p[2]+=.21*sin(pi*move)
  p[0]+=j*.091*sin(pi*move)
  pivot=shift(*p)@rz(-j*move*.33)@rx(swing*(1-move)-move*1.94)@shift(-.13*j,.32,-.21)
  if move<.001:pivot=relaxarm
  for i in nodes[arm]['children']:
   if i in [3,9]:continue
   draw(i,top@pivot)
  # Span from shoulder to wrist with the sleeve, preserving its neutral width.
  d=p-shoulder;length=np.linalg.norm(d);Y=d/length
  X=np.cross([0.,.28,1.],Y)
  if np.linalg.norm(X)<.001:X=np.array([1.,0.,0.])
  X=X/np.linalg.norm(X);Z=np.cross(X,Y)
  link=shift(*(shoulder+d*.49));link[:3,:3]=np.column_stack((X,Y,Z))
  draw(3 if j==1 else 9,top@link@scale(1,(length+.117)/.53,1)@rx(.56)@rz(-j*.27)@shift(-.071*j,.167,-.103))
  if j==-1 and t<2.30:
   show=u(.84,1.33)*u(2.30,2.15)
   if show>.02:
    crumb=(1-.265*chomp-.735*u(2.124,2.265))*show
    treat=top@shift(*p)@shift(-.1,.235-.061*chomp,.140-.104*chomp)@rz(-.13)@scale(crumb)
    draw(82,treat@scale(.214,.152,.175));draw(83,treat@shift(-.042,.061,-.055)@scale(.195,.124,.162))
    draw(81,treat@shift(-.129,.099,-.067)@scale(.093,.053,.084))
 final.use();ctx.disable(gl.DEPTH_TEST);surface.use(0);depth.use(1);post.render(vertices=3)
 return final.read(components=4,alignment=1)
def inspect():
 times=[.1,1.2,1.63,2.10,2.25,2.8,3.3,3.7,4.,4.21,4.44,4.6,4.87,5.11,5.60,5.96,6.36,6.72,7.07,7.69,8.04,8.33,8.61,8.97]
 frames=b''.join(frame(t) for t in times)
 Path('angles.rgba').write_bytes(frames)
 subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size','112x112','-i','angles.rgba','-vf','scale=182:182:flags=neighbor,tile=6x4','-frames:v','1','proof.png'],check=True)
def bake(path):
 # Thirty frames a second, including a few hold frames during the blink.
 # One RGBA texture stays under a 2048px maximum on either axis.
 frames=b''.join(frame(i/30) for i in range(18*16))
 subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size','112x112','-i','-','-vf','tile=18x16','-frames:v','1','-compression_level','9',str(path)],input=frames,check=True)
if __name__=='__main__':
 import sys
 if '--inspect' in sys.argv:inspect()
 else:bake(sys.argv[1] if len(sys.argv)>1 else asset.parent/'docs/media/pip-turn.png')
