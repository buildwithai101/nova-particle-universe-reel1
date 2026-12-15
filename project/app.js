// NOVA — Particle Universe. Deterministic, fixed-timestep simulation (60 Hz).
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let W,H;function resize(){W=cv.width=innerWidth;H=cv.height=innerHeight}addEventListener('resize',resize);resize();
let seed=1337;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const S={mode:'galaxy',count:1800,speed:1,hue:260,trail:.12};
const mouse={x:W*.4,y:H*.5,on:false};let P=[];
function spawn(p,burst){const a=rnd()*6.283,r=burst?rnd()*10:60+rnd()*Math.min(W,H)*.45;
 p.x=(burst?mouse.x:W*.4)+Math.cos(a)*r;p.y=(burst?mouse.y:H*.5)+Math.sin(a)*r;
 const v=burst?2+rnd()*7:0;p.vx=Math.cos(a)*v;p.vy=Math.sin(a)*v;p.l=rnd();p.s=.6+rnd()*1.8;p.h=rnd()*60-30}
function fit(){while(P.length<S.count){const p={};spawn(p,false);P.push(p)}P.length=S.count}
function step(){
 const cx=W*.4,cy=H*.5;
 for(const p of P){
  const dx=(mouse.on||S.mode==='magnet'?mouse.x:cx)-p.x,dy=(mouse.on||S.mode==='magnet'?mouse.y:cy)-p.y;
  const d2=dx*dx+dy*dy+400,d=Math.sqrt(d2);
  if(S.mode==='galaxy'){const f=900/d2;p.vx+=dx/d*f*S.speed+(-dy/d)*0.045*S.speed;p.vy+=dy/d*f*S.speed+(dx/d)*0.045*S.speed}
  else if(S.mode==='vortex'){p.vx+=(-dy/d)*0.22*S.speed+dx/d*.03;p.vy+=(dx/d)*0.22*S.speed+dy/d*.03}
  else if(S.mode==='fireworks'){p.vy+=.045*S.speed;p.l-=.004;if(p.l<0)spawn(p,true)}
  else{p.vx+=dx/d*0.35*S.speed;p.vy+=dy/d*0.35*S.speed}
  p.vx*=.985;p.vy*=.985;p.x+=p.vx*S.speed;p.y+=p.vy*S.speed;
  if(S.mode!=='fireworks'&&(p.x<-50||p.x>W+50||p.y<-50||p.y>H+50))spawn(p,false);
 }
}
function draw(){
 ctx.globalCompositeOperation='source-over';ctx.fillStyle=`rgba(5,3,13,${S.trail})`;ctx.fillRect(0,0,W,H);
 ctx.globalCompositeOperation='lighter';
 for(const p of P){const sp=Math.min(1,Math.hypot(p.vx,p.vy)/6);
  ctx.fillStyle=`hsla(${S.hue+p.h+sp*50},90%,${55+sp*30}%,${.28+sp*.55})`;ctx.fillRect(p.x,p.y,p.s+sp*1.5,p.s+sp*1.5)}
}
const $=id=>document.getElementById(id);
function ui(){for(const k of['count','speed','hue','trail']){$(k).value=S[k];$('v-'+k).textContent=k==='speed'?(+S[k]).toFixed(1):S[k]}
 $('n').textContent=S.count+' live';document.querySelectorAll('#modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===S.mode))}
function setMode(m){S.mode=m;if(m==='fireworks')P.forEach(p=>spawn(p,true));ui()}
function setParam(k,v){S[k]=+v;if(k==='count')fit();ui()}
document.querySelectorAll('#modes button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
for(const k of['count','speed','hue','trail'])$(k).oninput=e=>setParam(k,e.target.value);
cv.addEventListener('pointermove',e=>{mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=true});
cv.addEventListener('pointerleave',()=>mouse.on=false);
fit();for(let i=0;i<120;i++)step();ui();
// Live mode (normal browser use):
let last=0,acc=0;function loop(t){if(!window.__manual){acc+=Math.min(50,t-last);while(acc>16.67){step();acc-=16.67}draw()}last=t;requestAnimationFrame(loop)}
requestAnimationFrame(loop);
// Hook used by the video renderer for frame-exact capture:
window.NOVA={step,draw,setMode,setParam,mouse,S,manual:()=>window.__manual=true};
