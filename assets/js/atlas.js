import { createBlowupRenderer } from './atlas-webgl.js?v=graphite-1';

const G = window.AtlasGeometry;
const $ = id => document.getElementById(id);
const scene = $('scene'), canvas = $('surface'), ctx = canvas.getContext('2d');
const dialog = $('chart-dialog'), cameraButton = $('resolve-control'), sceneLabels = $('scene-labels');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const state = {progress:0, target:0, w:0, h:0, frame:0};
const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
let webgl = null, transition = null, opener = null, safetyReady = null;
try { webgl = createBlowupRenderer(scene, invalidate); }
catch(error) { console.warn('WebGL unavailable; showing the curve.',error); cameraButton.hidden=true; }

function affine(x,y) {
  const scale=state.w<650?state.w*.57:Math.min(state.w*.37,state.h*.62);
  return {x:state.w*(state.w<650?.70:.62)+x*scale,y:state.h*.5-y*scale};
}
function place(id,p,dx=0,dy=0,scale=1) {
  $(id).style.transform=`translate(${p.x+dx}px,${p.y+dy}px) translate(-50%,-50%) scale(${scale})`;
}
function drawLabels() {
  const originalUnit=affine(1,0).x-affine(0,0).x;
  const unit=webgl?Math.hypot(webgl.projectBase(1,0).x-webgl.projectBase(0,0).x,webgl.projectBase(1,0).y-webgl.projectBase(0,0).y):originalUnit;
  const scale=clamp(unit/originalUnit,.5,1);
  const about=webgl?webgl.projectSurface(0,-.62):affine(-.62,0);
  const l=G.lift(-.57),c=G.curve(-.57);
  const research=webgl?webgl.project(l.theta,l.r):affine(c.x,c.y);
  const origin=webgl?webgl.projectExceptional(0):affine(0,0);
  if(![scale,about.x,about.y,research.x,research.y,origin.x,origin.y].every(Number.isFinite)){
    sceneLabels.hidden=true;return;
  }
  place('about-patch',about,0,0,scale);
  place('research-label',research,45*scale,-30*scale,scale);
  $('singularity-label').style.transformOrigin='0 50%';
  $('singularity-label').style.transform=`translate(${origin.x+17*scale}px,${origin.y}px) translateY(-50%) scale(${scale})`;
  // Reveal all labels together only after their first positions are ready.
  if(sceneLabels.hidden)sceneLabels.hidden=false;
}
function drawFallback() {
  const colors = getComputedStyle(scene);
  ctx.clearRect(0,0,state.w,state.h);
  const unit=affine(1,0).x-affine(0,0).x,center=affine(0,0);
  ctx.strokeStyle=colors.getPropertyValue('--line').trim()+'88';ctx.lineWidth=1;
  for(let x=center.x%(unit/8);x<state.w;x+=unit/8){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,state.h);ctx.stroke();}
  for(let y=center.y%(unit/8);y<state.h;y+=unit/8){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(state.w,y);ctx.stroke();}
  ctx.beginPath();
  for(let i=0;i<=400;i++){const p=G.curve(-2+i/100),v=affine(p.x,p.y);i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y);}
  ctx.strokeStyle=colors.getPropertyValue('--red').trim();ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.arc(center.x,center.y,4,0,Math.PI*2);ctx.fillStyle=colors.getPropertyValue('--blue').trim();ctx.fill();
}
function draw(now){
  if(!(state.w>0&&state.h>0))return;
  if(transition){
    const {from,to,start,duration}=transition;
    const t=duration?clamp((now-start)/duration,0,1):1;
    state.progress=t===1?to:from+(to-from)*t;
    if(t===1)transition=null;
  }
  if(webgl)webgl.render(state.progress);else drawFallback();
  drawLabels();describeSafetyLink();
  if(transition)invalidate();
}
// Camera animation, resizing and pointer input share one draw per frame.
function invalidate(){if(!state.frame)state.frame=requestAnimationFrame(now=>{state.frame=0;draw(now);});}
function resize(){
  const {width,height}=scene.getBoundingClientRect();
  if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0){
    state.w=state.h=0;sceneLabels.hidden=true;return;
  }
  if(width===state.w&&height===state.h)return;
  state.w=width;state.h=height;
  if(webgl){canvas.hidden=true;webgl.resize(state.w,state.h);}
  else{const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(state.w*dpr);canvas.height=Math.round(state.h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);}
  invalidate();
}
window.addEventListener('site-theme-change', () => {
  webgl?.updatePalette();
  invalidate();
});
new ResizeObserver(resize).observe(scene);
function changePerspective(value){
  if(!webgl)return;
  state.target=value?1:0;describeSafetyLink();
  transition={from:state.progress,to:state.target,start:performance.now(),duration:reduced.matches?0:2800};
  const label=value?'Return to front view':'Change perspective';
  cameraButton.setAttribute('aria-pressed',String(value));cameraButton.setAttribute('aria-label',label);cameraButton.title=label;
  $('view-announcement').textContent=value?'Perspective view. Drag or use arrow keys to rotate. Control and scroll to zoom.':'Front view.';
  invalidate();
}
cameraButton.addEventListener('click',()=>changePerspective(!state.target));
const safetyLink=$('singularity-label');
function describeSafetyLink(){
  const ready=!webgl||(state.target===1&&state.progress===1);
  if(ready===safetyReady)return;
  safetyReady=ready;
  safetyLink.classList.toggle('is-link-ready',ready);
  safetyLink.setAttribute('aria-label',ready?'AI Safety (opens in a new tab)':'AI Safety (reveal the surface)');
  safetyLink.title=ready?'Open AI Safety in a new tab':'Reveal the surface, then click again to open AI Safety';
}
safetyLink.addEventListener('click',event=>{
  // Preserve native modified-click navigation and the no-WebGL fallback.
  if(!webgl||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(state.target!==1||state.progress<1){
    event.preventDefault();
    if(!state.target)changePerspective(true);
  }
});
describeSafetyLink();
const titles={about:'About',research:'Research',math:'Pure Math',safety:'AI Safety',slt:'Singular learning theory'};
function openContent(topic,source){
  if(!titles[topic])return;
  if(!dialog.open)opener=source||document.activeElement;
  $('chart-title').textContent=titles[topic];
  $('chart-content').replaceChildren($('content-'+topic).content.cloneNode(true));
  if(webgl)webgl.setSample(null);
  if(topic==='slt'){$('point-slider').addEventListener('input',updateCoordinates);updateCoordinates();}
  if(!dialog.open)dialog.showModal();dialog.scrollTop=0;$('close-chart').focus();invalidate();
}
function updateCoordinates(){
  const t=Number($('point-slider').value),c=G.charts(t),format=x=>(Math.abs(x)<.0005?0:x).toFixed(3);
  if(webgl)webgl.setSample(t);
  $('point-value').textContent=t.toFixed(2);$('coord-x-value').textContent=c.x.map(format).join(', ');$('coord-y-value').textContent=c.y.map(format).join(', ');$('base-value').textContent='('+c.base.map(format).join(', ')+')';invalidate();
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-open]');if(button)openContent(button.dataset.open,button);});
$('close-chart').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{if(webgl)webgl.setSample(null);if(opener?.isConnected)opener.focus();invalidate();});
resize();
