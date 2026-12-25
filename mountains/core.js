'use strict';
const $=s=>document.getElementById(s), canvas=$('game');
const gl=canvas.getContext('webgl2',{alpha:false,antialias:!(typeof navigator!=='undefined'&&navigator.maxTouchPoints&&typeof devicePixelRatio!=='undefined'&&devicePixelRatio>=2),depth:true,powerPreference:'high-performance'});
if(!gl){$('error').hidden=false;$('loading').hidden=true;throw Error("WebGL 2 required")}
const {sin,cos,tan,max,min,sqrt,hypot,pow,abs,atan2,PI,exp,floor,round}=Math,TAU=2*PI;
const clamp=(v,l=0,h=1)=>min(h,max(l,v)),mix=(a,b,f)=>a+(b-a)*f,ease=f=>(f=clamp(f),f*f*(3-2*f)),smooth=(a,b,f)=>ease((f-a)/(b-a));
let seed=7326890;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const rand=(a,b)=>mix(a,b,rnd()),pick=a=>a[floor(rnd()*a.length)],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],scale=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],unit=a=>scale(a,1/(sqrt(dot(a,a))||1)),add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],lerp=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)],up=[0,1,0];
const rgb=c=>typeof c==='number'?[(c>>16)/255,((c>>8)&255)/255,(c&255)/255]:c, tint=(a,b,k)=>lerp(rgb(a),rgb(b),k),tone=(a,f)=>scale(rgb(a),f);
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mul(a,b){let o=new Float32Array(16);for(let i=0;i<16;i+=4)for(let j=0;j<4;j++)o[i+j]=a[j]*b[i]+a[j+4]*b[i+1]+a[j+8]*b[i+2]+a[j+12]*b[i+3];return o}
function trs([tx,ty,tz],[x,y,z,w],[a,b,c]){
 let f=2/(x*x+y*y+z*z+w*w||1);return [(1-f*(y*y+z*z))*a,f*(x*y+z*w)*a,f*(x*z-y*w)*a,0,f*(x*y-z*w)*b,(1-f*(x*x+z*z))*b,f*(y*z+x*w)*b,0,f*(x*z+y*w)*c,f*(y*z-x*w)*c,(1-f*(x*x+y*y))*c,0,tx,ty,tz,1]
}
function trans(x=0,y=0,z=0,a=0,s=1){let m=cos(a)*s,n=sin(a)*s;return [m,0,-n,0,0,s,0,0,n,0,m,0,x,y,z,1]}
function rotZ(a){let x=cos(a),y=sin(a);return [x,y,0,0,-y,x,0,0,0,0,1,0,0,0,0,1]}
function view(eye,right,top,back){return [right[0],top[0],back[0],0,right[1],top[1],back[1],0,right[2],top[2],back[2],0,-dot(eye,right),-dot(eye,top),-dot(eye,back),1]}
function perspective(fovy,aspect,near,far){let f=1/tan(fovy*.5);return [f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,2*far*near/(near-far),0]}
function program(v,f){
 const p=gl.createProgram();
 for(let [kind,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const s=gl.createShader(kind);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(p,s);
 }
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 let u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){let a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name)}
 return {p,...u}
}
class Batch{
 constructor(){this.v=[];this.i=[]}
 vert(p,n,c,k=0){this.v.push(...p,...n,...rgb(c),k);return this.v.length/10-1}
 tri(a,b,c){this.i.push(a,b,c)}
 quad(a,b,c,d){this.i.push(a,b,c,a,c,d)}
 done(){
  const vao=gl.createVertexArray();gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(this.v),gl.STATIC_DRAW);
  for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12)}
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(this.i),gl.STATIC_DRAW);
  let num=this.i.length;this.v=this.i=null;return {vao,num}
 }
}
function draw(buf,m=I){gl.uniformMatrix4fv(active.model,false,m);gl.bindVertexArray(buf.vao);gl.drawElements(gl.TRIANGLES,buf.num,gl.UNSIGNED_INT,0)}
// This compact GLB reader targets the named, rigid-part clips in Pip.glb.
function readPip(str){
 const bin=Uint8Array.from(atob(str),s=>s.charCodeAt(0)).buffer;
 let size=new DataView(bin).getUint32(12,true);
 const g=JSON.parse(new TextDecoder().decode(new Uint8Array(bin,20,size)));
 function acc(id){
  let a=g.accessors[id],v=g.bufferViews[a.bufferView],T=({5121:Uint8Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array})[a.componentType],len=a.count*({SCALAR:1,VEC3:3,VEC4:4})[a.type];
  let vals=new T(bin,28+size+(v.byteOffset||0)+(a.byteOffset||0),len);
  return a.normalized?Float32Array.from(vals,x=>x/(2**(T.BYTES_PER_ELEMENT*8)-1)):vals;
 }
 let nodes=g.nodes;
 for(let a of g.animations){
  for(let ch of a.channels){
   let tgt=ch.target,s=a.samplers[ch.sampler],n=nodes[tgt.node],frames=acc(s.input);
   (n[a.name]??={})[tgt.path]={values:acc(s.output),n:frames.length-1}
  }
 }
 for(let n of nodes)if(n.children){
  let buf=new Batch(),has=false;
  for(let i of n.children){
   let node=nodes[i];if(node.mesh==null)continue;
   for(let p of g.meshes[node.mesh].primitives){
    let {POSITION,NORMAL,COLOR_0}=p.attributes,pos=acc(POSITION),norm=acc(NORMAL),c=acc(COLOR_0),idx=acc(p.indices);
    const k=({Cashmere:10,Wool:11,Leaf:12,Eyes:13,Glimmer:14,Satin:15})[g.materials[p.material].name],off=buf.v.length/10;
    for(let j=0;j<pos.length;j+=3){
     let a=j/3*(c.length===pos.length?3:4);
     buf.v.push(pos[j],pos[j+1],pos[j+2],norm[j],norm[j+1],norm[j+2],pow(c[a],.45455),pow(c[a+1],.45455),pow(c[a+2],.45455),k)
    }
    for(let j=0;j<idx.length;j++)buf.i.push(idx[j]+off);has=true;
   }
  }
  n.children=n.children.filter(i=>nodes[i].mesh==null);
  if(has)n.geo=buf.done();
 }
 function sample(n,clip,key,t,fallback){
  let tr=n[clip]?.[key];if(!tr)return n[key]||fallback;
  let r=tr.n*t,a=floor(r),b=min(tr.n,a+1),q=tr.values,d=fallback.length,out=[];
  for(let j=0;j<d;j++)out.push(mix(q[d*a+j],q[d*b+j],r-a));
  return out;
 }
 function render(root,phase,pace,flying,hop,idle,awake=1,guest=null){
  function joint(n,base){
   if(guest&&!guest.writing&&n.name==='Sprout')return;
   function value(key,def){
    let a=sample(n,'Idle',key,idle,def),b=sample(n,'Run',key,phase,def),c=sample(n,'Hop',key,hop,def);
    return def.map((v,i)=>mix(mix(a[i],b[i],pace),c[i],flying))
   }
   let stretch=value('scale',[1,1,1]);
   if(n.name==='Blink')stretch[1]*=.04+.96*awake;
   let m=mul(base,trs(value('translation',[0,0,0]),value('rotation',[0,0,0,1]),stretch));
   if(guest&&n.name==='Head')m=mul(m,mul(trans(0,0,0,guest.turn),nod(guest.pitch)));
   if(guest?.lift&&n.name===guest.arm&&guest.lift>.025)return;
   if(guest?.writing&&n.name==='Arm.R')return;
   if(n.geo)draw(n.geo,m);
   if(guest&&n.name==='Head'&&guest.trim)draw(guest.trim,m);
   for(let i of n.children||[])joint(nodes[i],m)
  }
  joint(nodes[g.scenes[0].nodes[0]],root)
 }
 return render
}
