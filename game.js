
'use strict';
const $=id=>document.getElementById(id);
const canvas=$('game'), ctx=canvas.getContext('2d'), shade=document.createElement('canvas'), sc=shade.getContext('2d');
const W=960,H=540,T=48,N=25, TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rand=(x,y)=>{const n=Math.sin(x*127.1+y*311.7+19.3)*43758.5453;return n-Math.floor(n)};
const keys=new Set();
let mode='menu', elapsed=0, clock=0, last=0, camera={x:0,y:0}, audio=null, muted=false, notice='', noticeTime=0, visited=new Set();
const player={x:12.5,y:21.5,dir:0,walk:0,moving:false};
const props=[], tiles=[];
const sites=[
 {x:12.5,y:15.5,name:'O sino sem corda',text:'O sino ainda toca. Ninguém se lembra de ter ouvido o primeiro toque.'},
 {x:6.5,y:10.5,name:'A sepultura vazia',text:'Na lápide: “Não enterrem quem ainda sonha.” A terra está quente.'},
 {x:12.5,y:4.5,name:'A porta da capela',text:'A madeira respira. Há três batidas do outro lado.'},
 {x:18.5,y:9.5,name:'A casa dos ausentes',text:'A mesa está posta para pessoas que nunca existiram.'}
];
const lamps=[{x:11.5,y:19.5},{x:13.5,y:12.5},{x:8.5,y:8.5},{x:15.5,y:5.5},{x:19.5,y:15.5}];
function tileKind(x,y){if(Math.abs(x-12)<=1||Math.abs(y-12)<=1|| (y>=3&&y<=7&&x>=9&&x<=15))return 'road';return rand(x,y)>.78?'mud':'grass'}
function generate(){
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  tiles.push({x,y,kind:tileKind(x,y),r:rand(x,y)});
  const safe=sites.some(s=>Math.hypot(s.x-x-.5,s.y-y-.5)<2.0)||lamps.some(s=>Math.hypot(s.x-x-.5,s.y-y-.5)<1.2)||Math.hypot(12.5-x-.5,21.5-y-.5)<3;
  const r=rand(x+100,y+200);
  if(!safe&&tileKind(x,y)!=='road'&&(r>.87||x===0||y===0||x===N-1||y===N-1))props.push({x:x+.5,y:y+.5,type:r>.95?'grave':'tree',r,solid:true});
  else if(!safe&&tileKind(x,y)!=='road'&&r<.10)props.push({x:x+.5,y:y+.5,type:'rubble',r,solid:false});
 }
 props.push({x:12.5,y:3.5,type:'chapel',r:0,solid:true},{x:18.5,y:8.5,type:'house',r:0,solid:true},{x:12.5,y:15.5,type:'bell',r:0,solid:false},{x:6.5,y:10.5,type:'grave',r:0,solid:false});
 lamps.forEach(p=>props.push({...p,type:'lamp',r:0,solid:false}));
}
generate();
function project(x,y,z=0){return {x:(x-y)*T/2-camera.x+W/2,y:(x+y)*T/4-camera.y+H/2-z}}
function targetCamera(){return {x:(player.x-player.y)*T/2,y:(player.x+player.y)*T/4-15}}
function reset(){player.x=12.5;player.y=21.5;player.dir=0;player.walk=0;player.moving=false;visited.clear();notice='Encontre os quatro vestígios de Arcania.';noticeTime=6;elapsed=0;Object.assign(camera,targetCamera());updateHud()}
function setMode(m){mode=m;keys.clear();$('menu').hidden=m!=='menu';$('pause').hidden=m!=='pause';$('hud').hidden=m!=='play';if(m!=='play')player.moving=false;if(audio){audio.master.gain.setTargetAtTime(m==='play'&&!muted?.14:0,audio.ac.currentTime,.18)}}
function start(){reset();setMode('play');soundStart()}
function soundStart(){try{
 if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;const ac=new AC(),master=ac.createGain();master.gain.value=0;master.connect(ac.destination);
  [41,55.3,82.1].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=i===1?'triangle':'sine';o.frequency.value=f;g.gain.value=.13/(i+1);o.connect(g).connect(master);o.start()});
  audio={ac,master};
 } audio.ac.resume().catch(()=>{});audio.master.gain.setTargetAtTime(muted?0:.14,audio.ac.currentTime,.3);
 }catch(e){console.warn('Áudio indisponível',e)}}
function tone(f=180){if(!audio||muted)return;const {ac,master}=audio,o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f,ac.currentTime);o.frequency.exponentialRampToValueAtTime(f*.62,ac.currentTime+.65);g.gain.setValueAtTime(.45,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.8);o.connect(g).connect(master);o.start();o.stop(ac.currentTime+.85)}
function toggleSound(){muted=!muted;$('sound').textContent=muted?'Som: desligado':'Som: ligado';if(audio)audio.master.gain.setTargetAtTime(!muted&&mode==='play'?.14:0,audio.ac.currentTime,.15)}
function nearest(){return sites.map((s,i)=>({s,i,d:Math.hypot(s.x-player.x,s.y-player.y)})).sort((a,b)=>a.d-b.d)[0]}
function interact(){if(mode!=='play')return;const n=nearest();if(n.d>1.65)return;visited.add(n.i);notice=n.s.text;noticeTime=9;tone(170+n.i*31);updateHud();if(visited.size===sites.length){notice+='  Os quatro vestígios foram revelados. Algo acordou.';noticeTime=13}}
function updateHud(){$('progress').textContent=visited.size+' / '+sites.length+' vestígios';$('objective').textContent=visited.size===sites.length?'Você encontrou todos os vestígios.':'Investigue a vila silenciosa.'}
function blocked(x,y){return x<.7||y<.7||x>N-.7||y>N-.7||props.some(p=>p.solid&&Math.hypot(p.x-x,p.y-y)<(p.type==='chapel'?.92:p.type==='house'?.8:.49))}
function update(dt){elapsed+=dt;let sx=0,sy=0;
 if(keys.has('a')||keys.has('arrowleft'))sx--;if(keys.has('d')||keys.has('arrowright'))sx++;
 if(keys.has('w')||keys.has('arrowup'))sy--;if(keys.has('s')||keys.has('arrowdown'))sy++;
 player.moving=!!(sx||sy);if(player.moving){let dx=sx+sy,dy=sy-sx;const mag=Math.hypot(dx,dy);dx/=mag;dy/=mag;const speed=keys.has('shift')?4:2.8;const nx=player.x+dx*speed*dt,ny=player.y+dy*speed*dt;if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny;player.dir=sx||player.dir;player.walk+=dt*(speed*3.6)}
 const target=targetCamera(),a=1-Math.exp(-dt*8);camera.x+=(target.x-camera.x)*a;camera.y+=(target.y-camera.y)*a;
 noticeTime=Math.max(0,noticeTime-dt);$('notice').textContent=noticeTime>0?notice:'';$('notice').hidden=noticeTime<=0;
 const n=nearest();$('prompt').hidden=n.d>1.65;$('prompt').textContent='[E] '+n.s.name+(visited.has(n.i)?' · investigado':'');
}
function path(points,fill,stroke,width=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function line(x1,y1,x2,y2,color,w=1){ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
function ellipse(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill()}
function drawTile(t){const p=project(t.x,t.y),x=p.x,y=p.y;if(x<-55||x>W+55||y<-40||y>H+40)return;const c=t.kind==='road'?['#34302b','#302d29','#39342e']:t.kind==='mud'?['#28231e','#302923','#27221e']:['#242a23','#2b3026','#282c23'];path([[x,y],[x+24,y+12],[x,y+24],[x-24,y+12]],c[Math.floor(t.r*3)],'#151915',.5);
 for(let j=0;j<5;j++){const a=rand(t.x*7+j,t.y),b=rand(t.x,t.y*9+j),px=x+(a-b)*22,py=y+(a+b)*11;line(px,py,px+2,py-1,t.kind==='road'?'#4a4438':'#3b4030',.75)}
 if(t.kind==='road'&&t.r>.55)line(x-12,y+12,x+8,y+17,'#201e1c',.7);
}
function drawProp(p){const q=project(p.x,p.y),x=q.x,y=q.y;if(x<-120||x>W+120||y<-30||y>H+160)return;ellipse(x,y,20,7,'#11141199');
 switch(p.type){
 case 'tree':{const h=53+p.r*40;path([[x-8,y],[x-3,y-h*.7],[x+1,y-h],[x+6,y-h*.42],[x+9,y]],'#161613','#414035');line(x,y-h*.5,x-23,y-h*.76,'#25251e',5);line(x-23,y-h*.76,x-32,y-h*.9,'#25251e',2);line(x+2,y-h*.62,x+22,y-h*.89,'#2b2a21',4);line(x+22,y-h*.89,x+32,y-h*.93,'#2b2a21',2);line(x-1,y-h*.8,x-14,y-h-9,'#38352a',2);break}
 case 'grave':path([[x-12,y],[x-12,y-22],[x-6,y-31],[x+6,y-31],[x+12,y-22],[x+12,y]],'#4d4c43','#242722');line(x,y-26,x,y-9,'#242823',2);line(x-5,y-20,x+5,y-20,'#242823',2);break;
 case 'rubble':path([[x-11,y],[x-5,y-8],[x+5,y-10],[x+12,y-3],[x+7,y+2]],'#464139','#28251f');break;
 case 'lamp':line(x,y,x,y-39,'#3e3930',4);path([[x-6,y-43],[x+6,y-43],[x+4,y-30],[x-4,y-30]],'#8b5833','#261d16');ellipse(x,y-36,2.5,5+Math.sin(clock*8+p.x)*1.4,'#ffd497');break;
 case 'bell':line(x-18,y,x-18,y-43,'#55493c',5);line(x+18,y,x+18,y-43,'#55493c',5);line(x-21,y-44,x+21,y-44,'#665747',6);path([[x-7,y-39],[x+7,y-39],[x+11,y-22],[x-11,y-22]],'#73604a','#29241e');ellipse(x,y-21,3,4,'#8b6c4a');break;
 case 'house':case 'chapel':{const big=p.type==='chapel',a=big?55:39,h=big?69:43;path([[x-a,y-12],[x,y+12],[x+a,y-12],[x+a,y-h],[x,y-h-23],[x-a,y-h]],'#403d36','#1e201d');path([[x,y+12],[x+a,y-12],[x+a,y-h],[x,y-h+23]],'#292b28','#171b18');path([[x-a-8,y-h],[x,y-h-46],[x+a+8,y-h],[x,y-h+20]],'#352d2a','#171816');path([[x-12,y+6],[x-12,y-24],[x,y-36],[x+12,y-24],[x+12,y+6]],'#121312','#615344');if(big){line(x,y-h-46,x,y-h-71,'#706556',3);line(x-9,y-h-62,x+9,y-h-62,'#706556',3);ellipse(x,y-h-4,5,9,'#812a30')}else{path([[x+21,y-23],[x+29,y-27],[x+29,y-42],[x+21,y-38]],'#6b442c','#1b1a18')}break}
 }
}
function drawPlayer(){const q=project(player.x,player.y),x=q.x,y=q.y,step=player.moving?Math.sin(player.walk)*5:0;ellipse(x,y+1,13,5,'#10100dbb');line(x-4,y-14,x-5+step,y-2,'#302f2b',5);line(x+4,y-14,x+5-step,y-2,'#39352f',5);path([[x-7,y-29],[x+7,y-29],[x+13,y-8],[x-12,y-8]],'#4a3b37','#141414');path([[x-8,y-29],[x-7,y-39],[x,y-44],[x+7,y-39],[x+8,y-29],[x,y-26]],'#302d2b','#706358');ellipse(x,y-34,4,5,'#9c8970');line(x-2,y-34,x+2,y-34,'#211d1b',1.5);const d=player.dir<0?-1:1;line(x+d*7,y-27,x+d*13,y-16,'#685a4b',4);line(x+d*12,y-16,x+d*19,y-29,'#b9a78b',2);line(x-d*7,y-27,x-d*13,y-18,'#6f6251',4);ellipse(x-d*13,y-17,3,5,'#ffcb7c')}
function light(x,y,r,power,color){let g=sc.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(0,0,0,'+power+')');g.addColorStop(.45,'rgba(0,0,0,'+power*.72+')');g.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=g;sc.fillRect(x-r,y-r,r*2,r*2);if(color){ctx.globalCompositeOperation='screen';let cg=ctx.createRadialGradient(x,y,0,x,y,r*.75);cg.addColorStop(0,color);cg.addColorStop(1,'transparent');ctx.fillStyle=cg;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.globalCompositeOperation='source-over'}}
function render(){ctx.fillStyle='#0d100e';ctx.fillRect(0,0,W,H);tiles.forEach(drawTile);
 const drawables=props.concat([{x:player.x,y:player.y,type:'player'}]).sort((a,b)=>(a.x+a.y)-(b.x+b.y));drawables.forEach(p=>p.type==='player'?drawPlayer():drawProp(p));
 sites.forEach((s,i)=>{if(visited.has(i))return;const p=project(s.x,s.y);if(Math.hypot(s.x-player.x,s.y-player.y)<5){ellipse(p.x,p.y-5+Math.sin(clock*2+i)*3,2,2,'#b79b70')}});
 sc.globalCompositeOperation='source-over';sc.clearRect(0,0,W,H);sc.fillStyle='rgba(5,7,12,.82)';sc.fillRect(0,0,W,H);sc.globalCompositeOperation='destination-out';
 const pp=project(player.x,player.y);light(pp.x,pp.y-19,155+Math.sin(clock*4)*3,.98,'rgba(143,86,35,.12)');lamps.forEach(l=>{const p=project(l.x,l.y);light(p.x,p.y-30,91+Math.sin(clock*7+l.x)*5,.83,'rgba(180,96,32,.10)')});sc.globalCompositeOperation='source-over';ctx.drawImage(shade,0,0);
 for(let i=0;i<12;i++){const x=((i*113+clock*(7+i%3))%(W+240))-120,y=80+(i*71)%430,r=90+i%4*36;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(123,135,123,.045)');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
 for(let i=0;i<35;i++){const x=(i*137.2+clock*(2+i%4))%W,y=(i*79.1+Math.sin(clock*.8+i)*14+H)%H;ellipse(x,y,.7+i%2*.4,.7,'rgba(184,170,135,.18)')}
 const v=ctx.createRadialGradient(W/2,H/2,100,W/2,H/2,520);v.addColorStop(0,'transparent');v.addColorStop(1,'rgba(0,0,0,.65)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
}
function frame(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;clock+=dt;if(mode==='play')update(dt);render();requestAnimationFrame(frame)}
canvas.width=shade.width=W;canvas.height=shade.height=H;
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)&&mode==='play')e.preventDefault();if(k==='escape'&&!e.repeat){if(mode==='play')setMode('pause');else if(mode==='pause')setMode('play');return}if(k==='e'&&!e.repeat){interact();return}if(mode==='play')keys.add(k)});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();if(mode==='play')setMode('pause')});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')setMode('pause')});
$('start').onclick=start;$('resume').onclick=()=>setMode('play');$('quit').onclick=()=>setMode('menu');$('sound').onclick=toggleSound;$('pauseBtn').onclick=()=>setMode('pause');
reset();setMode('menu');requestAnimationFrame(frame);
