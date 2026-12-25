(()=>{
 const real=HTMLCanvasElement.prototype.getContext;
 let id=0,num=0,out=window.cmd=[],buf=window.buffers=[],shaders={},progs={},uniforms={};
 const constants={COLOR_ATTACHMENT0:36064,NEAREST:9728,FRAMEBUFFER_COMPLETE:36053,ACTIVE_UNIFORMS:35718, ARRAY_BUFFER:34962,CLAMP_TO_EDGE:33071,COLOR_BUFFER_BIT:16384,COMPARE_REF_TO_TEXTURE:34894,COMPILE_STATUS:35713,DEPTH_ATTACHMENT:36096,DEPTH_BUFFER_BIT:256,DEPTH_COMPONENT:6402,DEPTH_COMPONENT24:33190,DEPTH_TEST:2929,ELEMENT_ARRAY_BUFFER:34963,FLOAT:5126,FRAGMENT_SHADER:35632,FRAMEBUFFER:36160,LEQUAL:515,LINEAR:9729,LINEAR_MIPMAP_LINEAR:9987,LINK_STATUS:35714,NONE:0,POLYGON_OFFSET_FILL:32823,RGBA:6408,STATIC_DRAW:35044,TEXTURE0:33984,TEXTURE1:33985,TEXTURE_2D:3553,TEXTURE_COMPARE_FUNC:34893,TEXTURE_COMPARE_MODE:34892,TEXTURE_MAG_FILTER:10240,TEXTURE_MIN_FILTER:10241,TEXTURE_WRAP_S:10242,TEXTURE_WRAP_T:10243,TRIANGLES:4,UNSIGNED_BYTE:5121,UNSIGNED_INT:5125,VERTEX_SHADER:35633};
 const gl=new Proxy(constants,{get(t,k){
 if(k in t)return t[k];
 return (...a)=>{
  if(k.startsWith('create')){let ref='gl'+(++id);out.push([k,ref,...a]);return ref}
  if(k==='shaderSource')shaders[a[0]]=a[1];
  if(k==='attachShader')(progs[a[0]]??=[]).push(a[1]);
  if(k==='linkProgram'){
   let text=progs[a[0]].map(s=>shaders[s]).join('\n');
   uniforms[a[0]]=[...new Set([...text.matchAll(/uniform\s+(?:highp\s+)?\w+\s+([^;]+);/g)].flatMap(m=>m[1].split(',').map(k=>k.trim())))];
  }
  if(k==='getProgramParameter')return a[1]===35718?uniforms[a[0]].length:1;
  if(k==='getShaderParameter')return 1;
  if(k==='getActiveUniform')return {name:uniforms[a[0]][a[1]]};
  if(k==='getUniformLocation'){let key='loc'+(++id);out.push([k,key,...a]);return key}
  if(k==='texImage2D'&&a.length===6){let c=a[5];window.skyBytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data;a[5]=null}
  if(k==='bufferData'){buf.push(new Uint8Array(a[1].buffer));a[1]=num++}
  if(k==='checkFramebufferStatus')return 36053;
  if(k==='getError')return 0;
  a=a.map(v=>ArrayBuffer.isView(v)?Array.from(v):v);
  out.push([k,...a]);
 }
 }});
 window.b64=(b)=>{let str='';for(let i=0;i<b.length;i+=16384)str+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(str)};
 HTMLCanvasElement.prototype.getContext=function(t,...args){if(t==='webgl2')return gl;return real.call(this,t,...args)};
 let req=window.requestAnimationFrame;window.requestAnimationFrame=f=>f.name==='tick'?0:req.call(window,f);
})()
