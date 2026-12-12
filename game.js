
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
function project(x,y,z=0){return {x:(x-y)*T/2-camera.x+W/2+shakeX,y:(x+y)*T/4-camera.y+H/2-z+shakeY}}
function targetCamera(){return {x:(player.x-player.y)*T/2,y:(player.x+player.y)*T/4-15}}
function reset(){resetMadness();resetJournal();resetWorld();resetVillage();resetInventory();resetCombat();resetNightmare();player.x=12.5;player.y=21.5;player.dir=0;player.walk=0;player.moving=false;visited.clear();notice='Encontre os quatro vestígios de Arcania.';noticeTime=6;elapsed=0;Object.assign(camera,targetCamera());updateHud()}
function setMode(m){mode=m;keys.clear();$('menu').hidden=m!=='menu';$('pause').hidden=m!=='pause';$('hud').hidden=m!=='play';$('death').hidden=m!=='dead';$('inventory').hidden=m!=='inventory';$('villagePanel').hidden=m!=='village';$('journal').hidden=m!=='journal';if(m==='journal')renderJournal();if(m==='menu')refreshContinue();if(m==='inventory')renderInventory();if(m!=='play')player.moving=false;if(audio){audio.master.gain.setTargetAtTime(m==='play'&&!muted?.14:0,audio.ac.currentTime,.18)}}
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
function interact(){if(mode!=='play')return;if(pickupLoot())return;if(interactVillage())return;if(readNearbyDocument())return;if(interactDungeon())return;if(world.area!=='surface')return;const n=nearest();if(n.d>1.65)return;const first=!visited.has(n.i);visited.add(n.i);if(first){discoverDocument('site'+n.i);siteReward(n.i);village.coins+=8;combatHud()}notice=n.s.text;noticeTime=9;tone(170+n.i*31);updateHud();if(visited.size===sites.length){notice+='  Os quatro vestígios foram revelados. Algo acordou.';noticeTime=13}}
function updateHud(){if(world.area!=='surface'){updateDungeonHud();return}$('bossHud').hidden=true;$('areaName').textContent=inRefuge(player)?'REFÚGIO DOS ESQUECIDOS':'A VILA SILENCIOSA';$('progress').textContent=visited.size+' / '+sites.length+' vestígios';$('objective').textContent=surfaceObjective()}
function blocked(x,y){if(world.area!=='surface')return !dungeonFloor(world.area,x,y);return x<.7||y<.7||x>N-.7||y>N-.7||props.some(p=>p.solid&&Math.hypot(p.x-x,p.y-y)<(p.type==='chapel'?.92:p.type==='house'?.8:.49))}
function update(dt){elapsed+=dt;tickCombat(dt);if(mode!=='play')return;tickMadness(dt);if(world.area!=='surface'){quietRefuge(dt);tickDungeon(dt);if(mode!=='play')return}else if(!inRefuge(player))tickNightmare(dt);else quietRefuge(dt);let sx=0,sy=0;
 if(keys.has('a')||keys.has('arrowleft'))sx--;if(keys.has('d')||keys.has('arrowright'))sx++;
 if(keys.has('w')||keys.has('arrowup'))sy--;if(keys.has('s')||keys.has('arrowdown'))sy++;
 player.moving=!!(sx||sy)&&!combat.attack&&!combat.dodge;if(player.moving){let dx=sx+sy,dy=sy-sx;const mag=Math.hypot(dx,dy);dx/=mag;dy/=mag;combat.face={x:dx,y:dy};const speed=keys.has('shift')&&combat.stamina>8?4:2.8;if(speed===4){combat.stamina=Math.max(0,combat.stamina-dt*13);combat.regenDelay=.65;}const nx=player.x+dx*speed*dt,ny=player.y+dy*speed*dt;if(!blocked(nx,player.y))player.x=nx;if(!blocked(player.x,ny))player.y=ny;player.dir=sx||player.dir;player.walk+=dt*(speed*3.6)}
 const target=targetCamera(),a=1-Math.exp(-dt*8);camera.x+=(target.x-camera.x)*a;camera.y+=(target.y-camera.y)*a;
 noticeTime=Math.max(0,noticeTime-dt);$('notice').textContent=noticeTime>0?notice:'';$('notice').hidden=noticeTime<=0;
 if(world.area!=='surface'){dungeonPrompt();return}const n=nearest(),loot=nearestLoot(),npc=nearVillager(),gate=nearGate();$('prompt').hidden=!loot&&!npc&&!gate&&n.d>1.65;$('prompt').textContent=loot?'[E] Recolher '+ITEMS[loot.id].name:npc?'[E] '+npc.name:gate&&visited.has(2)?'[E] '+gate.label:'[E] '+n.s.name+(visited.has(n.i)?' · investigado':'');$('areaName').textContent=inRefuge(player)?'REFÚGIO DOS ESQUECIDOS':'A VILA SILENCIOSA';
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
function render(){ctx.fillStyle='#0d100e';ctx.fillRect(0,0,W,H);tiles.forEach(world.area==='surface'?drawTile:drawDungeonTile);if(world.area==='surface')drawRefuge();else drawDungeonFloorFX();drawStains();drawLoot();
 const drawables=props.concat(world.area==='surface'?villagers:[],enemies,nightmare.observer?[nightmare.observer]:[],[{x:player.x,y:player.y,type:'player'}]).sort((a,b)=>(a.x+a.y)-(b.x+b.y));drawables.forEach(p=>p.type==='player'?drawFighter():p.type==='observer'?drawObserver(p):p.creature?drawCreature(p):p.type==='villager'?drawVillager(p):drawProp(p));
 drawCombatFX();drawHallucinations();drawDocuments();if(world.area==='surface'){drawAnomalies();sites.forEach((s,i)=>{if(visited.has(i))return;const p=project(s.x,s.y);if(Math.hypot(s.x-player.x,s.y-player.y)<5){ellipse(p.x,p.y-5+Math.sin(clock*2+i)*3,2,2,'#b79b70')}});}else drawDungeonObjects();
 sc.globalCompositeOperation='source-over';sc.clearRect(0,0,W,H);sc.fillStyle='rgba(5,7,12,.82)';sc.fillRect(0,0,W,H);sc.globalCompositeOperation='destination-out';
 const pp=project(player.x,player.y);light(pp.x,pp.y-19,lanternRadius(),.98,'rgba(143,86,35,.12)');lamps.forEach(l=>{const p=project(l.x,l.y);light(p.x,p.y-30,91+Math.sin(clock*7+l.x)*5,.83,'rgba(180,96,32,.10)')});sc.globalCompositeOperation='source-over';ctx.drawImage(shade,0,0);
 for(let i=0;i<12;i++){const x=((i*113+clock*(7+i%3))%(W+240))-120,y=80+(i*71)%430,r=90+i%4*36;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(123,135,123,.045)');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
 for(let i=0;i<35;i++){const x=(i*137.2+clock*(2+i%4))%W,y=(i*79.1+Math.sin(clock*.8+i)*14+H)%H;ellipse(x,y,.7+i%2*.4,.7,'rgba(184,170,135,.18)')}
 const v=ctx.createRadialGradient(W/2,H/2,100,W/2,H/2,520);v.addColorStop(0,'transparent');v.addColorStop(1,'rgba(0,0,0,.65)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);drawHurtOverlay();drawMadnessOverlay();
}
function frame(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;clock+=dt;if(mode==='play')update(dt);render();requestAnimationFrame(frame)}

const combat={hp:100,stamina:100,face:{x:-.707,y:-.707},attack:null,dodge:null,inv:0,hurt:0,shake:0,kills:0,regenDelay:0};
const enemies=[], sparks=[], stains=[];
let shakeX=0,shakeY=0;
const reduced=typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ATTACKS={light:{cost:12,wind:.10,total:.34,damage:24,range:1.8,arc:.05},heavy:{cost:28,wind:.28,total:.67,damage:48,range:2.1,arc:-.12}};
function resetCombat(){
 Object.assign(combat,{hp:100,stamina:100,face:{x:-.707,y:-.707},attack:null,dodge:null,inv:0,hurt:0,shake:0,kills:0,regenDelay:0});
 enemies.length=sparks.length=stains.length=0;shakeX=shakeY=0;
 spawnCreatures();
 combatHud();
}
function combatHud(){
 $('coinsHud').textContent=village.coins+' óbolos';const s=gearStats();$('hp').max=s.hp;$('sp').max=s.sp;$('hp').value=combat.hp;$('sp').value=combat.stamina;$('hpText').textContent=Math.ceil(combat.hp)+' / '+s.hp;$('spText').textContent=Math.floor(combat.stamina)+' / '+s.sp;$('gearHud').textContent=ITEMS[bag.gear.weapon].name+' · Q: '+(bag.items.tonic||0)+' frasco(s)';
 $('kills').textContent='Criaturas vencidas: '+enemies.filter(e=>e.hp===0).length+' / '+enemies.length;
}
function unit(x,y,fallback=combat.face){const m=Math.hypot(x,y);return m>.001?{x:x/m,y:y/m}:{...fallback}}
function inputDir(){const sx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),sy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));return unit(sx+sy,sy-sx)}
function spend(n){if(combat.stamina<n)return false;combat.stamina-=n;combat.regenDelay=.65;combatHud();return true}
function attack(kind,aim){if(mode!=='play'||inRefuge(player)||combat.attack||combat.dodge||!ATTACKS[kind])return false;const s=gearStats(),a={...ATTACKS[kind],damage:Math.round(ATTACKS[kind].damage*s.damage),cost:Math.ceil(ATTACKS[kind].cost*s.cost)};if(!spend(a.cost))return false;
 if(aim)combat.face=unit(aim.x,aim.y);else{const e=enemies.filter(e=>e.hp>0).sort((a,b)=>dist(a,player)-dist(b,player))[0];combat.face=e&&dist(e,player)<3?unit(e.x-player.x,e.y-player.y):inputDir()}
 combat.attack={...a,kind,t:0,landed:false,face:{...combat.face}};player.moving=false;tone(kind==='heavy'?85:230);return true}
function dodge(){if(mode!=='play'||combat.dodge||combat.attack||!spend(23))return false;combat.dodge={t:.26,face:inputDir()};combat.inv=.26;player.moving=false;tone(130);return true}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function clearLine(a,b){const d=dist(a,b),n=Math.ceil(d/.18);for(let i=1;i<n;i++)if(blocked(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true}
function moveEntity(e,dx,dy){const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/.16));for(let i=0;i<n;i++){if(!blocked(e.x+dx/n,e.y)&&(!e.creature||!inRefuge({x:e.x+dx/n,y:e.y})))e.x+=dx/n;if(!blocked(e.x,e.y+dy/n)&&(!e.creature||!inRefuge({x:e.x,y:e.y+dy/n})))e.y+=dy/n}}
function burst(x,y,color,n){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=.5+Math.random()*2.7;sparks.push({x,y,z:12+Math.random()*18,vx:Math.cos(a)*s,vy:Math.sin(a)*s,vz:15+Math.random()*30,life:.25+Math.random()*.5,color})}if(sparks.length>180)sparks.splice(0,sparks.length-180)}
function stain(x,y){stains.push({x,y,r:5+Math.random()*7});if(stains.length>60)stains.shift()}
function land(a){for(const e of enemies){if(e.hp<=0||inRefuge(player)||dist(e,player)>a.range||!clearLine(player,e))continue;const d=unit(e.x-player.x,e.y-player.y);if(d.x*a.face.x+d.y*a.face.y<a.arc)continue;
 e.hp=Math.max(0,e.hp-a.damage);e.hit=.2;e.state=e.hp?'stagger':'dead';e.revealed=true;e.time=e.hp?.24:0;moveEntity(e,d.x*.29,d.y*.29);burst(e.x,e.y,'#992d39',a.kind==='heavy'?22:12);stain(e.x,e.y);combat.shake=Math.max(combat.shake,a.kind==='heavy'?6:3);tone(e.hp?95:49);
 if(!e.hp){combat.kills++;recordCreature(e.type,true);village.coins+=BOUNTY[e.type];dropEnemyLoot(e);notice=BESTIARY[e.type].death;noticeTime=4;if(world.area!=='surface')updateDungeonHud()}
 }combatHud()}
function hurt(n){if(mode!=='play'||inRefuge(player)||combat.inv>0||combat.hp<=0)return false;combat.hp=Math.max(0,combat.hp-Math.max(1,Math.round(n*gearStats().incoming)));changeSanity(-6);combat.inv=.65;combat.hurt=.34;combat.shake=5;combat.attack=null;burst(player.x,player.y,'#a63b42',14);tone(57);combatHud();if(!combat.hp){setMode('dead');$('deathSummary').textContent='Vestígios: '+visited.size+' / 4 · Criaturas vencidas: '+combat.kills+' / '+enemies.length}return true}
function routeTo(e,target){const size=N*2, ix=v=>clamp(Math.round(v*2),1,size-2),sx=ix(e.x),sy=ix(e.y),tx=ix(target.x),ty=ix(target.y),start=sy*size+sx,goal=ty*size+tx;const came=new Map([[start,-1]]),queue=[start];let best=start,bd=Infinity;
 for(let i=0;i<queue.length&&i<2200;i++){const id=queue[i],x=id%size,y=Math.floor(id/size),d=Math.hypot(tx-x,ty-y);if(d<bd){bd=d;best=id}if(id===goal)break;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=ny*size+nx;if(nx<1||ny<1||nx>=size-1||ny>=size-1||came.has(k)||blocked(nx/2,ny/2))continue;came.set(k,id);queue.push(k)}}
 const path=[];for(let cur=best;cur!==start&&cur!==-1;cur=came.get(cur))path.push({x:(cur%size)/2,y:Math.floor(cur/size)/2});return path.reverse()
}
function tickCombat(dt){
 combat.inv=Math.max(0,combat.inv-dt);combat.hurt=Math.max(0,combat.hurt-dt);combat.shake=Math.max(0,combat.shake-dt*22);shakeX=gentleEffects()?0:Math.sin(clock*73)*combat.shake;shakeY=gentleEffects()?0:Math.cos(clock*57)*combat.shake*.55;
 combat.regenDelay=Math.max(0,combat.regenDelay-dt);if(!combat.attack&&!combat.dodge&&!combat.regenDelay)combat.stamina=Math.min(gearStats().sp,combat.stamina+dt*24*gearStats().regen);
 if(combat.dodge){const d=combat.dodge;moveEntity(player,d.face.x*9*dt,d.face.y*9*dt);d.t-=dt;if(d.t<=0)combat.dodge=null}
 if(combat.attack){const a=combat.attack;a.t+=dt;if(a.t>=a.wind&&!a.landed){a.landed=true;land(a)}if(a.t>=a.total)combat.attack=null}
 for(const e of enemies){tickEnemy(e,dt);if(mode!=='play')break}
 for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z=Math.max(0,s.z+s.vz*dt);s.vz-=100*dt;if(s.life<=0)sparks.splice(i,1)}
 combatHud()
}
function drawStains(){for(const s of stains){const p=project(s.x,s.y);ellipse(p.x,p.y,s.r,s.r*.35,'#481b23aa')}}
function drawEnemy(e){const p=project(e.x,e.y),x=p.x,y=p.y;if(x<-100||x>W+100||y<-50||y>H+100)return;ellipse(x,y,15,6,'#09090bd0');
 if(e.hp<=0){path([[x-19,y+2],[x-13,y-7],[x+5,y-9],[x+18,y-3],[x+8,y+6]],'#272426','#151416');ellipse(x-14,y-4,5,4,'#8a8274');return}
 const sway=e.state==='chase'?Math.sin(e.step)*4:Math.sin(clock*1.8+e.id)*2,wind=e.state==='windup',h=wind?7:0;
 line(x-5,y-18,x-7+sway,y-1,'#403a37',4);line(x+5,y-18,x+7-sway,y-1,'#302b2c',4);
 path([[x-9,y-39+h],[x+7,y-39+h],[x+13,y-7],[x+3,y-12],[x-2,y-6],[x-14,y-8]],e.hit?'#914248':'#3b3338','#1c191e');
 line(x-8,y-34+h,x-18-sway,y-(wind?42:10),'#51453f',4);line(x+8,y-34+h,x+17+sway,y-(wind?38:8),'#665349',3);
 path([[x-9,y-40+h],[x-7,y-55+h],[x+3,y-58+h],[x+10,y-47+h],[x+7,y-38+h]],'#2c292c','#5f5751');
 ellipse(x+1,y-46+h,5,8,'#a59a86');line(x-1,y-43+h,x+4,y-43+h,'#76695b',.8);
 if(wind){ctx.strokeStyle='#b56d59';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,24,10,0,0,TAU);ctx.stroke()}
 if(e.state!=='idle'||e.hp<e.maxHp){ctx.fillStyle='#1c1317';ctx.fillRect(x-15,y-65,30,3);ctx.fillStyle='#98504d';ctx.fillRect(x-15,y-65,30*e.hp/e.maxHp,3)}
}
function drawFighter(){ctx.save();if(combat.inv>0&&combat.dodge)ctx.globalAlpha=.66;drawPlayer();ctx.restore();if(combat.attack){const a=combat.attack,p=project(player.x,player.y),q=project(player.x+a.face.x,player.y+a.face.y),angle=Math.atan2(q.y-p.y,q.x-p.x),phase=a.t/a.total;line(p.x,p.y-21,p.x+Math.cos(angle+phase*1.5-.75)*35,p.y-21+Math.sin(angle+phase*1.5-.75)*26,'#c5b498',3)}}
function drawCombatFX(){for(const s of sparks){const p=project(s.x,s.y,s.z);ctx.save();ctx.globalAlpha=clamp(s.life*2,0,1);ellipse(p.x,p.y,1.5,1.1,s.color);ctx.restore()}
 const a=combat.attack;if(a&&a.landed&&a.t<a.wind+.2){const p=project(player.x,player.y),q=project(player.x+a.face.x,player.y+a.face.y),angle=Math.atan2(q.y-p.y,q.x-p.x);ctx.save();ctx.globalAlpha=1-(a.t-a.wind)/.2;ctx.strokeStyle=a.kind==='heavy'?'#dbad78':'#c9bca7';ctx.lineWidth=a.kind==='heavy'?5:2.5;ctx.beginPath();ctx.ellipse(p.x,p.y-13,a.kind==='heavy'?46:38,25,0,angle-1.05,angle+1.05);ctx.stroke();ctx.restore()}}
function drawHurtOverlay(){if(combat.hurt>0&&!gentleEffects()){const g=ctx.createRadialGradient(W/2,H/2,100,W/2,H/2,530);g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(130,15,27,'+combat.hurt*.9+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H)}}

canvas.width=shade.width=W;canvas.height=shade.height=H;
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)&&mode==='play')e.preventDefault();if(k==='escape'&&!e.repeat){if(mode==='play')setMode('pause');else if(mode==='pause'||mode==='inventory'||mode==='village'||mode==='journal')setMode('play');return}if(k==='l'&&!e.repeat){if(mode==='play'&&!combat.attack&&!combat.dodge)setMode('journal');else if(mode==='journal')setMode('play');return}if(k==='i'&&!e.repeat){if(mode==='play'&&!combat.attack&&!combat.dodge)setMode('inventory');else if(mode==='inventory')setMode('play');return}if(k==='q'&&!e.repeat&&mode==='play'){useItem('tonic');return}if(k==='e'&&!e.repeat){interact();return}if(mode==='play'&&!e.repeat){if(k==='j'){attack('light');return}if(k==='k'){attack('heavy');return}if(k===' '){dodge();return}}if(mode==='play')keys.add(k)});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>{keys.clear();if(mode==='play')setMode('pause')});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')setMode('pause')});
$('start').onclick=start;$('resume').onclick=()=>setMode('play');$('quit').onclick=()=>setMode('menu');$('sound').onclick=toggleSound;$('effects').onclick=toggleEffects;$('menuEffects').onclick=toggleEffects;$('pauseBtn').onclick=()=>setMode('pause');
$('bagBtn').onclick=()=>{if(mode==='play'&&!combat.attack&&!combat.dodge)setMode('inventory')};$('bagClose').onclick=()=>setMode('play');$('journalBtn').onclick=()=>{if(mode==='play'&&!combat.attack&&!combat.dodge)setMode('journal')};$('journalClose').onclick=()=>setMode('play');$('continueGame').onclick=()=>loadGame();$('villageClose').onclick=()=>setMode('play');$('retry').onclick=()=>{if(!loadGame(false))start()};$('deathQuit').onclick=()=>setMode('menu');canvas.addEventListener('pointerdown',e=>{if(mode!=='play'||![0,2].includes(e.button))return;const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dx=(e.clientX-r.left)*W/r.width-W/2+camera.x-shakeX,dy=(e.clientY-r.top)*H/r.height-H/2+camera.y-shakeY;const x=dx/T+dy/(T/2),y=dy/(T/2)-dx/T;attack(e.button===0?'light':'heavy',{x:x-player.x,y:y-player.y})});canvas.addEventListener('contextmenu',e=>e.preventDefault());
loadEffectsPreference();reset();setMode('menu');requestAnimationFrame(frame);
