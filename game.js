const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let W,H,dpr=1,keys={},started=false,last=0,timer=180,round=1,ground=false,gameOver=false;
const state={p:{x:-1.8,y:0,hp:100,st:100,side:1,anim:null,animT:0},e:{x:1.8,y:0,hp:100,st:100,side:-1,anim:null,animT:0}};
function resize(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
function lerp(a,b,t){return a+(b-a)*t}function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function groundMat(ctx,x,y){ctx.fillStyle='#090a0c';ctx.fillRect(0,0,W,H)}
function project(x,y,z=0){const horizon=H*.38,scale=Math.min(W/12,H/7)*(1+z*.08);return{x:W/2+x*scale,y:horizon+(y-z*.35)*scale,scale}}
function drawArena(){
 const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#151921');g.addColorStop(.55,'#282a2d');g.addColorStop(1,'#090a0c');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // cage and lights
 const hr=H*.38;ctx.fillStyle='rgba(255,255,255,.06)';ctx.fillRect(0,0,W,hr*.35);ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillRect(0,hr*.16,W,4);
 ctx.strokeStyle='#c8cbd0';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W*.02,hr*.2);ctx.lineTo(W*.02,H*.68);ctx.moveTo(W*.98,hr*.2);ctx.lineTo(W*.98,H*.68);ctx.stroke();
 ctx.lineWidth=.7;for(let i=0;i<18;i++){let x=i*W/17;ctx.beginPath();ctx.moveTo(x,hr*.2);ctx.lineTo(x*.55+W*.22,H*.68);ctx.stroke()}
 // octagon mat
 ctx.save();ctx.translate(W/2,H*.69);ctx.scale(1,.36);ctx.beginPath();for(let i=0;i<8;i++){let a=i*Math.PI/4-Math.PI/8,r=Math.min(W*.38,H*.64);let x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath();ctx.fillStyle='#5d6260';ctx.fill();ctx.strokeStyle='#e0ddd0';ctx.lineWidth=12;ctx.stroke();
 ctx.beginPath();ctx.arc(0,0,Math.min(W*.11,90),0,Math.PI*2);ctx.fillStyle='#202526';ctx.fill();ctx.strokeStyle='#b9b3a1';ctx.lineWidth=4;ctx.stroke();ctx.restore();
 // cage posts
 ctx.fillStyle='#090a0c';for(let x of [W*.02,W*.98]){ctx.fillRect(x-5,H*.18,10,H*.5);ctx.fillRect(x-8,H*.17,16,13)}
}
function drawFighter(f,isEnemy){
 const p=project(f.x,f.y,0),scale=p.scale*(ground?.54:.7);if(!ground){p.y-=scale*.05}
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(isEnemy?-1:1,1);
 let walk=(keys.w||keys.s||keys.a||keys.d)&&f===state.p?Math.sin(performance.now()/90)*.12:0,att=f.animT>0?Math.sin(f.animT*Math.PI)*.7:0;
 if(ground){ctx.translate(0,scale*.12);ctx.rotate(isEnemy?-0.18:0.18)}
 // shadow
 ctx.save();ctx.scale(1,.28);ctx.beginPath();ctx.arc(0,scale*.48,scale*.36,0,Math.PI*2);ctx.fillStyle='#0007';ctx.fill();ctx.restore();
 // legs
 ctx.strokeStyle='#14171a';ctx.lineCap='round';ctx.lineWidth=scale*.11;ctx.beginPath();ctx.moveTo(-scale*.12,-scale*.05);ctx.lineTo(-scale*.16,scale*.32+walk*scale);ctx.moveTo(scale*.12,-scale*.05);ctx.lineTo(scale*.15,scale*.32-walk*scale);ctx.stroke();
 ctx.strokeStyle='#c9a06b';ctx.lineWidth=scale*.055;ctx.beginPath();ctx.moveTo(-scale*.16,scale*.32);ctx.lineTo(-scale*.14,scale*.43);ctx.moveTo(scale*.15,scale*.32);ctx.lineTo(scale*.17,scale*.43);ctx.stroke();
 // shorts
 ctx.fillStyle=isEnemy?'#d9c56f':'#15191e';ctx.beginPath();ctx.moveTo(-scale*.23,-scale*.12);ctx.lineTo(scale*.23,-scale*.12);ctx.lineTo(scale*.19,scale*.12);ctx.lineTo(-scale*.19,scale*.12);ctx.closePath();ctx.fill();ctx.fillStyle='#d9d7ce';ctx.fillRect(-scale*.025,-scale*.12,scale*.05,scale*.24);
 // torso
 ctx.fillStyle=isEnemy?'#d6b47d':'#b98e63';ctx.beginPath();ctx.moveTo(-scale*.18,-scale*.11);ctx.lineTo(scale*.18,-scale*.11);ctx.lineTo(scale*.27,-scale*.42);ctx.lineTo(scale*.16,-scale*.58);ctx.quadraticCurveTo(0,-scale*.64,-scale*.16,-scale*.58);ctx.lineTo(-scale*.27,-scale*.42);ctx.closePath();ctx.fill();
 // arms
 ctx.strokeStyle=isEnemy?'#d6b47d':'#b98e63';ctx.lineWidth=scale*.095;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-scale*.18,-scale*.43);ctx.lineTo(-scale*.29,-scale*.25);ctx.moveTo(scale*.18,-scale*.43);ctx.lineTo(scale*(.29+att*.45),-scale*(.25-att*.35));ctx.stroke();
 // gloves
 ctx.fillStyle=isEnemy?'#b6b9bc':'#d5d8d7';ctx.beginPath();ctx.arc(-scale*.29,-scale*.25,scale*.09,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(scale*(.29+att*.45),-scale*(.25-att*.35),scale*.09,0,Math.PI*2);ctx.fill();
 // head
 ctx.fillStyle=isEnemy?'#c9a36f':'#a97d54';ctx.beginPath();ctx.arc(0,-scale*.72,scale*.17,0,Math.PI*2);ctx.fill();ctx.fillStyle='#17191b';ctx.beginPath();ctx.arc(0,-scale*.74,scale*.175,Math.PI,Math.PI*2);ctx.fill();
 ctx.restore()
}
function draw(){drawArena();drawFighter(state.p,false);drawFighter(state.e,true)}
const moves={jab:{dmg:5,range:1.8,st:7,mp:.35},hook:{dmg:9,range:1.6,st:11,mp:.55},back:{dmg:8,range:1.7,st:10,mp:.5},upper:{dmg:11,range:1.45,st:13,mp:.65},takedown:{dmg:3,range:1.35,st:16,mp:.75},ground:{dmg:7,range:1.2,st:12,mp:.6},getup:{dmg:0,range:99,st:8,mp:.45}};
function dist(){return Math.abs(state.p.x-state.e.x)}
function attack(move,who){if(gameOver)return;if(who.anim&&who.animT>0)return;let en=who===state.p?state.e:state.p,m=moves[move];if(who.st<m.st)return;if(who===state.e&&ground)return;if(move==='getup'){if(who===state.p&&ground){ground=false;notice('BACK ON FEET')}return}who.anim=move;who.animT=1;who.st-=m.st;if(move==='takedown'&&dist()<m.range&&Math.random()<.72){ground=true;en.hp-=m.dmg;notice('TAKEDOWN')}else if(move==='ground'){if(ground&&who===state.p){en.hp-=m.dmg;notice('GROUND & POUND')}else if(!ground&&dist()<m.range){en.hp-=m.dmg}}
else if(dist()<m.range){let block=move==='jab'?.85:.68;if(Math.random()<.78){en.hp-=m.dmg*block;notice(move==='jab'?'JAB':move==='hook'?'HOOK':move==='upper'?'UPPERCUT':move==='back'?'BACK HAND':move.toUpperCase())}}
 updateHud()}
function updateHud(){hp1.style.width=clamp(state.p.hp,0,100)+'%';hp2.style.width=clamp(state.e.hp,0,100)+'%';st1.style.width=clamp(state.p.st,0,100)+'%';st2.style.width=clamp(state.e.st,0,100)+'%'}
function notice(t){let n=document.getElementById('notice');n.textContent=t;n.classList.add('show');clearTimeout(notice.to);notice.to=setTimeout(()=>n.classList.remove('show'),650)}
function ai(dt){if(!started||gameOver)return;let f=state.e,p=state.p,d=dist();f.st=clamp(f.st+dt*5,0,100);if(Math.random()<dt*.6){if(d<1.3){let ms=['hook','jab','upper','back','ground'][Math.floor(Math.random()*5)];attack(ms,f)}else if(d>2.2){f.x-=.018}else if(Math.random()<.01)attack('takedown',f)} }
function movePlayer(dt){let f=state.p;let sp=(ground?1.1:2.1)*dt;if(keys.a||keys.arrowleft)f.x-=sp;if(keys.d||keys.arrowright)f.x+=sp;if(keys.w||keys.arrowup)f.y-=sp*.45;if(keys.s||keys.arrowdown)f.y+=sp*.45;f.x=clamp(f.x,-3.7,3.7);f.y=clamp(f.y,-1.1,1.4);f.st=clamp(f.st+dt*7,0,100)}
function step(t){let dt=Math.min((t-last)/1000,.04);last=t;if(started&&!gameOver){movePlayer(dt);ai(dt);timer-=dt;if(timer<=0){timer=0;endFight(state.p.hp>=state.e.hp?'TORRES WINS':'KANE WINS')}for(let f of [state.p,state.e]){if(f.animT>0)f.animT-=dt*2.2;if(f.animT<0)f.animT=0;if(f.hp<=0)endFight(f===state.p?'KANE WINS':'TORRES WINS')}document.getElementById('clock').textContent=Math.floor(timer/60)+':'+String(Math.floor(timer%60)).padStart(2,'0');document.getElementById('groundUI').classList.toggle('show',ground)}draw();requestAnimationFrame(step)}requestAnimationFrame(step);
function endFight(text){if(gameOver)return;gameOver=true;notice(text);setTimeout(()=>{let m=document.getElementById('menu');m.querySelector('.logo').innerHTML=text.includes('TORRES')?'VICTORY':'DEFEAT';m.querySelector('.logo').style.fontSize='clamp(42px,8vw,84px)';m.querySelector('.versus').textContent='FINAL RESULT';document.getElementById('start').textContent='FIGHT AGAIN';m.classList.remove('hidden')},900)}
addEventListener('keydown',e=>{let k=e.key.toLowerCase();keys[k]=true;if(e.key.startsWith('Arrow'))keys['arrow'+k.replace('arrow','')]=true;if(!e.repeat){if(k==='j')attack('jab',state.p);if(k==='k')attack('hook',state.p);if(k==='l')attack('upper',state.p);if(k==='i')attack('back',state.p);if(k==='t')attack('takedown',state.p);if(k==='g')attack('ground',state.p);if(k==='u')attack('getup',state.p)}});addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
document.querySelectorAll('[data-move]').forEach(b=>b.addEventListener('pointerdown',e=>{e.prevent.preventDefault?.();b.classList.add('active');attack(b.dataset.move,state.p)}));document.querySelectorAll('[data-move]').forEach(b=>b.addEventListener('pointerup',()=>b.classList.remove('active')));
const stick=document.getElementById('stick'),knob=document.getElementById('knob');let active=false,sx=0,sy=0;stick.addEventListener('pointerdown',e=>{active=true;stick.setPointerCapture(e.pointerId);let r=stick.getBoundingClientRect();sx=r.left+r.width/2;sy=r.top+r.height/2});stick.addEventListener('pointermove',e=>{if(!active)return;let dx=e.clientX-sx,dy=e.clientY-sy,l=Math.hypot(dx,dy),m=Math.min(l,34);let a=Math.atan2(dy,dx);dx=Math.cos(a)*m;dy=Math.sin(a)*m;knob.style.transform=`translate(${dx}px,${dy}px)`;keys.d=dx>10;keys.a=dx<-10;keys.s=dy>10;keys.w=dy<-10});function release(){active=false;knob.style.transform='';for(let k of ['w','a','s','d'])keys[k]=false}stick.addEventListener('pointerup',release);stick.addEventListener('pointercancel',release);
document.getElementById('start').addEventListener('click',()=>{if(gameOver){state.p.hp=state.e.hp=100;state.p.x=-1.8;state.e.x=1.8;timer=180;gameOver=false;ground=false;round=1;updateHud();document.querySelector('.logo').innerHTML='OCTAGON<span>COMBAT</span>';document.querySelector('.versus').textContent='M. TORRES VS D. KANE';document.getElementById('start').textContent='ENTER THE CAGE'}started=true;document.getElementById('menu').classList.add('hidden');notice('FIGHT')});
updateHud();