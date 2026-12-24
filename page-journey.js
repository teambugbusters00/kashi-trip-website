'use strict';
(()=>{const mobile=matchMedia('(max-width:650px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');const route=document.createElementNS('http://www.w3.org/2000/svg','svg');route.id='page-travel-route';route.setAttribute('aria-hidden','true');route.innerHTML='<defs><linearGradient id="travel-route-gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9d68f"/><stop offset=".55" stop-color="#b67f35"/><stop offset="1" stop-color="#e1ae62"/></linearGradient></defs><path id="travel-road-edge"/><path id="travel-road-center"/>';document.body.append(route);
const shell=document.createElement('div');shell.id='page-travel-cab';shell.setAttribute('role','img');shell.setAttribute('aria-label','3D cab travels across the page as you scroll');shell.innerHTML='<canvas id="page-cab-canvas" aria-hidden="true"></canvas><span class="cab-mini-label" aria-hidden="true">SCROLL TO DRIVE</span>';document.body.append(shell);const canvas=document.getElementById('page-cab-canvas'),ctx=canvas.getContext('2d');if(!ctx)return;
const toggle=document.createElement('button');toggle.id='page-motion-toggle';toggle.type='button';toggle.className='page-motion-toggle';toggle.setAttribute('aria-label','Turn page cab animation off');toggle.setAttribute('aria-pressed','true');toggle.innerHTML='<span>✦</span> 3D ride';const menu=document.querySelector('.nav');if(menu)menu.append(toggle);
let enabled=!reduce.matches;let anchors=[],docH=0,width=0,scrollMax=0,start=0,end=0,target=0,frame=0,current=null;
function syncEnabled(){route.hidden=!enabled;shell.hidden=!enabled;toggle.setAttribute('aria-pressed',String(enabled));toggle.setAttribute('aria-label',enabled?'Turn page cab animation off':'Turn page cab animation on');toggle.innerHTML=enabled?'<span>✦</span> 3D ride':'<span>○</span> Motion off';if(enabled)request();}
toggle.onclick=()=>{enabled=!enabled;syncEnabled();};
const color='#efbe70';const colorShift=(hex,f)=>{const x=parseInt(hex.slice(1),16),c=[x>>16,(x>>8)&255,x&255].map(v=>Math.max(0,Math.min(255,Math.round(v*f))));return 'rgb('+c.join(',')+')'};
function rebuild(){width=document.documentElement.clientWidth;const viewH=innerHeight;const footer=document.querySelector('footer');docH=Math.max(viewH,footer?footer.getBoundingClientRect().bottom+scrollY:document.body.scrollHeight);scrollMax=Math.max(1,docH-viewH);const header=document.querySelector('.nav'),headerBottom=header?header.getBoundingClientRect().bottom+scrollY:120;start=Math.min(headerBottom+Math.max(20,viewH*.045),docH-60);end=Math.max(start+1,docH-Math.max(55,Math.min(125,viewH*.12)));anchors=[];
function add(y,x){if(y>end-10)return;if(anchors.length&&y<=anchors[anchors.length-1].y+12)return;const margin=mobile.matches?54:90;anchors.push({x:Math.max(margin,Math.min(width-margin,width*x)),y});}
add(start,.90);add(start+viewH*.20,.69);add(start+viewH*.44,.42);add(start+viewH*.68,.27);add(start+viewH*1.0,.37);add(start+viewH*1.32,.12);
const sections=[...document.querySelectorAll('main > section')];let side=1;for(const el of sections){const r=el.getBoundingClientRect();const top=r.top+scrollY,bottom=r.bottom+scrollY;const center=top+Math.min(r.height*.42,viewH*.6);if(center<=start+viewH*1.35||center>=end-40)continue;add(center,side%2?.80:.20);if(r.height>viewH*1.35)add(Math.min(center+viewH*.72,bottom-36),side%2?.27:.76);side++;}
if(anchors.length<2)add(start+(end-start)*.5,.36);anchors.push({x:Math.max(54,Math.min(width-54,width*.15)),y:end});
route.setAttribute('width',String(width));route.setAttribute('height',String(docH));route.setAttribute('viewBox','0 0 '+width+' '+docH);route.style.width=width+'px';route.style.height=docH+'px';
let d='M '+anchors[0].x+' '+anchors[0].y;for(let i=1;i<anchors.length;i++){const a=anchors[i-1],b=anchors[i],dy=b.y-a.y;d+=' C '+a.x+' '+(a.y+dy/3)+' '+b.x+' '+(b.y-dy/3)+' '+b.x+' '+b.y;}
document.getElementById('travel-road-edge').setAttribute('d',d);document.getElementById('travel-road-center').setAttribute('d',d);request();}
function onRoute(y){let i=0;while(i<anchors.length-2&&anchors[i+1].y<y)i++;const a=anchors[i],b=anchors[i+1],dy=Math.max(1,b.y-a.y),t=Math.max(0,Math.min(1,(y-a.y)/dy)),smooth=t*t*(3-2*t);return{x:a.x+(b.x-a.x)*smooth,slope:(b.x-a.x)*6*t*(1-t)/dy};}
function drawCar(slope){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const d=Math.min(2,devicePixelRatio||1);if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
const cx=w*.5,cy=h*.52,scale=Math.min(w*.205,h*.32),yaw=-.45+Math.atan(Math.max(-3,Math.min(3,slope)))*1.0,pitch=.43;ctx.beginPath();ctx.ellipse(cx,h*.77,w*.37,h*.087,0,0,Math.PI*2);ctx.fillStyle='#13251a70';ctx.fill();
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

}
function tick(){frame=0;if(!enabled||anchors.length<2)return;const p=Math.max(0,Math.min(1,scrollY/scrollMax));const worldY=start+(end-start)*p;const loc=onRoute(worldY);const viewY=Math.max(60,Math.min(innerHeight-65,worldY-scrollY));const proposed={x:loc.x,y:viewY,slope:loc.slope};if(!current||reduce.matches)current=proposed;else{current.x+=(proposed.x-current.x)*.22;current.y+=(proposed.y-current.y)*.22;current.slope+=(proposed.slope-current.slope)*.2;}shell.style.transform='translate3d('+current.x.toFixed(1)+'px,'+current.y.toFixed(1)+'px,0) translate(-50%,-50%)';shell.dataset.progress=String(Math.round(p*100));shell.dataset.x=current.x.toFixed(1);shell.dataset.y=current.y.toFixed(1);shell.classList.toggle('cab-moving',p>.025);drawCar(current.slope);if(Math.abs(current.x-proposed.x)+Math.abs(current.y-proposed.y)>.25)request();}
function request(){if(!frame&&enabled)frame=requestAnimationFrame(tick);}
let resizeId=0;function scheduleRebuild(){clearTimeout(resizeId);resizeId=setTimeout(rebuild,80);}
window.addEventListener('scroll',request,{passive:true});window.addEventListener('resize',scheduleRebuild,{passive:true});window.addEventListener('load',scheduleRebuild,{once:true});new ResizeObserver(scheduleRebuild).observe(document.querySelector('main'));syncEnabled();rebuild();
})();
