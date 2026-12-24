'use strict';
(() => {
const canvas=document.getElementById('route-cab');if(!canvas)return;
const ctx=canvas.getContext('2d');if(!ctx)return;
const media=window.matchMedia('(prefers-reduced-motion: reduce)');let paused=media.matches,dragging=false,dragStart=0,dragAngle=0,color='#ddb66b';
const controls=document.getElementById('pause-motion');controls.textContent=paused?'Play':'Pause';controls.setAttribute('aria-pressed',String(paused));
controls.onclick=()=>{paused=!paused;controls.textContent=paused?'Play':'Pause';controls.setAttribute('aria-pressed',String(paused));draw();};
document.querySelectorAll('[data-car-color]').forEach(b=>b.onclick=()=>{color=b.dataset.carColor;document.querySelectorAll('[data-car-color]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();});
const colorShift=(hex,f)=>{const x=parseInt(hex.slice(1),16),c=[x>>16,(x>>8)&255,x&255].map(v=>Math.max(0,Math.min(255,Math.round(v*f))));return 'rgb('+c.join(',')+')'};
function draw(){
const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const d=Math.min(2,window.devicePixelRatio||1);
if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}ctx.setTransform(d,0,0,d,0,0);
ctx.clearRect(0,0,w,h);
const rect=canvas.getBoundingClientRect(),scrollProgress=Math.max(-1,Math.min(1,(innerHeight*.55-rect.top-rect.height*.5)/Math.max(innerHeight*.7,1)));
const progress=paused?0:scrollProgress;
const yaw=-.63+progress*.95+dragAngle, pitch=.29;
const cx=w*.5+progress*w*.11,cy=h*.56,scale=Math.min(w*.162,h*.29);
const ground=ctx.createRadialGradient(cx,cy+h*.06,2,cx,cy+h*.06,w*.48);ground.addColorStop(0,'#80a78b36');ground.addColorStop(1,'#102e2800');ctx.fillStyle=ground;ctx.fillRect(0,0,w,h);
ctx.strokeStyle='#ccdea726';ctx.lineWidth=1;
for(let i=0;i<9;i++){const y=h*.56+i*h*.044;ctx.beginPath();ctx.moveTo(w*.03,y);ctx.lineTo(w*.97,y);ctx.stroke();}
for(let i=-5;i<=5;i++){ctx.beginPath();ctx.moveTo(w*.5+i*w*.04,h*.55);ctx.lineTo(w*.5+i*w*.18,h*.99);ctx.stroke();}
ctx.fillStyle='#09241f96';ctx.beginPath();ctx.ellipse(cx,h*.75,w*.27,h*.08,0,0,Math.PI*2);ctx.fill();
const faces=[];
function poly(v,c,line='rgba(19,39,32,.65)'){faces.push({v,c,line});}
function box(x0,x1,y0,y1,z0,z1,paint){
const v=[[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]];
const parts=[[0,1,2,3],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2],[4,7,6,5]];
parts.forEach((p,i)=>poly(p.map(j=>v[j]),colorShift(paint,[.54,.82,1,.7,.88,1.12][i])));
}
box(-1.76,1.76,.32,.91,-.76,.76,color);
box(-1.81,1.81,.27,.41,-.79,.79,'#3b5148');
box(-1.71,1.71,.88,1.04,-.72,.72,color);
const top=[[-1.27,1.06,-.66],[1.24,1.06,-.66],[1.24,1.06,.66],[-1.27,1.06,.66],[-.92,1.54,-.57],[.77,1.54,-.57],[.77,1.54,.57],[-.92,1.54,.57]];
[[0,1,5,4],[3,7,6,2],[0,4,7,3],[1,2,6,5],[4,5,6,7]].forEach((p,i)=>poly(p.map(j=>top[j]),colorShift(color,[.86,.94,.72,.82,1.15][i])));
for(const z of [-1,1]){
 const side=.675*z; const roof=.58*z;
 poly([[-1.12,1.12,side],[-.14,1.12,side],[-.14,1.46,roof],[-.87,1.46,roof]],'#3c6a65');
 poly([[.03,1.12,side],[1.09,1.12,side],[.73,1.46,roof],[.03,1.46,roof]],'#335c59');
 // Highlight, lower body crease, and integrated door handles.
 poly([[-1.50,.77,.768*z],[1.55,.77,.768*z],[1.55,.79,.768*z],[-1.50,.79,.768*z]],colorShift(color,1.15));
 poly([[-.24,.85,.772*z],[-.02,.85,.772*z],[-.02,.89,.772*z],[-.24,.89,.772*z]],'#e2e4d5');
 poly([[.65,.85,.772*z],[.87,.85,.772*z],[.87,.89,.772*z],[.65,.89,.772*z]],'#e2e4d5');
}
poly([[1.25,1.1,-.58],[1.25,1.1,.58],[.81,1.46,.50],[.81,1.46,-.50]],'#284d4a');
poly([[-1.28,1.1,.58],[-1.28,1.1,-.58],[-.96,1.46,-.5],[-.96,1.46,.5]],'#335b56');
box(1.78,1.81,.60,.79,-.66,-.38,'#f8e8b0');box(1.78,1.81,.60,.79,.38,.66,'#fff2bc');
box(1.78,1.83,.42,.59,-.34,.34,'#263e38');box(-1.81,-1.78,.6,.79,-.67,-.42,'#ca674a');box(-1.81,-1.78,.6,.79,.42,.67,'#ca674a');
function wheel(x,z){const radius=.39,centerY=.38,half=.18,n=16;
const a=[],b=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2;a.push([x+Math.cos(t)*radius,centerY+Math.sin(t)*radius,z-half]);b.push([x+Math.cos(t)*radius,centerY+Math.sin(t)*radius,z+half]);}
for(let i=0;i<n;i++){let j=(i+1)%n;poly([a[i],a[j],b[j],b[i]],i%2?'#22332e':'#293b34');}
poly(a,'#24352e');poly(b,'#24352e');
for(const zz of [z-half-.006,z+half+.006]){const rim=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2;rim.push([x+Math.cos(t)*.23,centerY+Math.sin(t)*.23,zz]);}poly(rim,'#a8b6ac');const hub=[];for(let i=0;i<8;i++){const t=i/8*Math.PI*2;hub.push([x+Math.cos(t)*.105,centerY+Math.sin(t)*.105,zz+(zz>z?.005:-.005)]);}poly(hub,'#46685c');}}
for(const x of [-1.18,1.13])for(const z of [-.77,.77])wheel(x,z);
function project(v){const [x,y,z]=v,xx=x*Math.cos(yaw)-z*Math.sin(yaw),zz=x*Math.sin(yaw)+z*Math.cos(yaw),yy=(y-.65)*Math.cos(pitch)-zz*Math.sin(pitch),depth=(y-.65)*Math.sin(pitch)+zz*Math.cos(pitch),perspective=7/(7-depth);return{x:cx+xx*scale*perspective,y:cy-yy*scale*perspective,z:depth};}
const order=faces.map(f=>({...f,p:f.v.map(project)})).sort((a,b)=>a.p.reduce((s,p)=>s+p.z,0)/a.p.length-b.p.reduce((s,p)=>s+p.z,0)/b.p.length);
order.forEach(f=>{ctx.beginPath();f.p.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=f.c;ctx.fill();ctx.strokeStyle=f.line;ctx.lineWidth=.55;ctx.stroke();});
ctx.strokeStyle='#dfb96a';ctx.lineWidth=2;ctx.setLineDash([5,7]);ctx.beginPath();ctx.moveTo(w*.09,h*.87);ctx.lineTo(w*.91,h*.87);ctx.stroke();ctx.setLineDash([]);
ctx.fillStyle='#e4ca86';ctx.beginPath();ctx.arc(w*.5+progress*w*.3,h*.87,5,0,2*Math.PI);ctx.fill();
ctx.font='600 10px system-ui';ctx.fillStyle='#c7dac4';ctx.textAlign='left';ctx.fillText('VARANASI',w*.09,h*.94);ctx.textAlign='right';ctx.fillText('YOUR NEXT STOP',w*.91,h*.94);
}
let scheduled=false;function queue(){if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;draw()})}
window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue,{passive:true});
canvas.addEventListener('pointerdown',e=>{dragging=true;dragStart=e.clientX;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(dragging){dragAngle+=(e.clientX-dragStart)*.01;dragStart=e.clientX;queue();}});
for(const type of ['pointerup','pointercancel'])canvas.addEventListener(type,()=>{dragging=false;});new ResizeObserver(queue).observe(canvas);draw();
})();
