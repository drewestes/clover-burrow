const fs=require('fs');
global.window=global;
class FakeCanvas {
  constructor(){this.width=1200;this.height=740;this.style={};this.classList={add(){},remove(){},toggle(){},contains(){return false}};this.dataset={}}
  getContext(){return {}}; getBoundingClientRect(){return {width:1200,height:740,x:0,y:0}}; addEventListener(){};removeEventListener(){};setAttribute(){};querySelector(){return this};focus(){};blur(){};appendChild(){}
}
global.HTMLCanvasElement=FakeCanvas;
const div=new FakeCanvas();
global.document={getElementById(){return div},addEventListener(){},body:div,documentElement:div,querySelector(){return div},querySelectorAll(){return []}}
global.requestAnimationFrame=()=>{};global.addEventListener=()=>{};global.innerWidth=1200;global.innerHeight=740;global.devicePixelRatio=1;global.matchMedia=()=>({matches:false});global.location={search:'',hash:'',protocol:'file:'};global.parent=global;
const path=require('node:path');
const src=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
new Function(src('tests/recordGL.js'))();
const pipeline=src('sources.txt').trim().split(/\s+/);
const pip=fs.readFileSync(path.join(__dirname,'..','Pip.glb')).toString('base64');
const game=pipeline.map(n=>src(n+'.js')).join('\n').replace('__PIP__',pip);
new Function(game+'\n'+src('tests/motion.js'))();
