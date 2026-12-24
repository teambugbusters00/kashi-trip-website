'use strict';
(()=>{const shell=document.createElement('aside');shell.id='journey-track';shell.className='journey-track';shell.setAttribute('aria-label','Scroll-linked 3D travel journey');shell.innerHTML='<div class="journey-top"><div><span class="journey-kicker">LIVE SCROLL JOURNEY</span><strong>Ride through Kashi</strong></div><button type="button" id="track-toggle" aria-expanded="true" aria-label="Minimise 3D track">−</button></div><div class="journey-body"><canvas id="scroll-cab" width="640" height="300" aria-label="A three-dimensional cab moves on a road according to scroll position"></canvas><div class="journey-progress"><div id="journey-fill"></div></div><div class="journey-labels"><span id="journey-stop">Start</span><span id="journey-percent">0%</span></div><p class="journey-hint">Scroll to drive · Route illustration</p></div>';document.body.append(shell);
const canvas=document.getElementById('scroll-cab'),ctx=canvas.getContext('2d');if(!ctx)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)');let p=0,last=0,target=0,frame=0,dragAngle=0,dragStart=0,drag=false;
const toggle=document.getElementById('track-toggle');toggle.onclick=()=>{const closed=shell.classList.toggle('minimised');toggle.textContent=closed?'+':'−';toggle.setAttribute('aria-expanded',String(!closed));toggle.setAttribute('aria-label',closed?'Expand 3D track':'Minimise 3D track');if(!closed)queue();};
const color='#ebbd72';const colorShift=(hex,f)=>{const x=parseInt(hex.slice(1),16),c=[x>>16,(x>>8)&255,x&255].map(v=>Math.max(0,Math.min(255,Math.round(v*f))));return 'rgb('+c.join(',')+')'};
const road=(q,w,h)=>({x:w*(.12+.76*q),y:h*(.73-.30*Math.sin(Math.PI*q)+.07*Math.sin(2*Math.PI*q))});
function draw(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const d=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#326150');bg.addColorStop(1,'#15362e');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
// The 3D car travels on a clearly visible serpentine road as the site scrolls.
for(let i=0;i<7;i++){ctx.beginPath();ctx.strokeStyle='#7294861c';ctx.moveTo(0,h*(.2+i*.13));ctx.lineTo(w,h*(.2+i*.13));ctx.stroke();}
const points=Array.from({length:81},(_,i)=>road(i/80,w,h));
function trace(){ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));}
ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=h*.19;ctx.strokeStyle='#c2b38c';trace();ctx.stroke();ctx.lineWidth=h*.15;ctx.strokeStyle='#465d54';trace();ctx.stroke();ctx.lineWidth=1.8;ctx.setLineDash([6,7]);ctx.strokeStyle='#f3dc9a';trace();ctx.stroke();ctx.setLineDash([]);
for(const q of [0,.25,.5,.75,1]){const t=road(q,w,h);ctx.fillStyle=q<=p?'#f2cf84':'#a1b5a5';ctx.beginPath();ctx.arc(t.x,t.y,h*.023,0,Math.PI*2);ctx.fill();}
const t=road(p,w,h),cx=t.x,cy=t.y-h*.095,scale=Math.min(w*.056,h*.14),yaw=-.9+Math.sin(p*Math.PI*2)*.45+dragAngle,pitch=.42;
ctx.beginPath();ctx.ellipse(cx,t.y,w*.095,h*.041,0,0,Math.PI*2);ctx.fillStyle='#0e241e99';ctx.fill();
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

ctx.font='600 '+Math.max(9,Math.min(13,w*.032))+'px system-ui';ctx.fillStyle='#f3e1b8';ctx.textAlign='left';ctx.fillText('START',w*.04,h*.95);ctx.textAlign='right';ctx.fillText('KASHI YATRA',w*.96,h*.95);
document.getElementById('journey-fill').style.width=Math.round(p*100)+'%';document.getElementById('journey-percent').textContent=Math.round(p*100)+'%';document.getElementById('journey-stop').textContent=p<.25?'Start the trip':p<.50?'Explore the sights':p<.75?'Choose your ride':'Ready for your yatra';}
function queue(){if(!frame)frame=requestAnimationFrame(tick)}
function tick(){frame=0;const diff=target-p;p=reduced.matches?target:p+diff*.16;if(Math.abs(target-p)<.001)p=target;draw();if(Math.abs(target-p)>.001)queue();}
function update(){target=Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)));shell.classList.toggle('journey-compact',scrollY>440||location.pathname!=='/'&&location.pathname!=='/index.html');queue();}
window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update,{passive:true});new ResizeObserver(queue).observe(canvas);
canvas.addEventListener('pointerdown',e=>{drag=true;dragStart=e.clientX;canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(drag){dragAngle+=(e.clientX-dragStart)*.01;dragStart=e.clientX;queue();}});for(const event of ['pointerup','pointercancel'])canvas.addEventListener(event,()=>drag=false);
update();
})();
