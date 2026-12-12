
'use strict';
const BESTIARY=Object.freeze({
 acolyte:{name:'Acólito de Ossos',hp:62,damage:16,speed:2.05,detect:5,range:1.2,reach:1.6,wind:.48,recover:.85,death:'Os ossos perderam sua voz.'},
 sentinel:{name:'Sentinela Profana',hp:112,damage:27,speed:1.35,detect:5,range:1.4,reach:1.9,wind:.86,recover:1.1,death:'A vigília terminou.'},
 warden:{name:'O Guardião do Sacrifício',hp:240,damage:34,speed:1.55,detect:9,range:1.5,reach:2,wind:.9,recover:1.2,death:'O Guardião caiu. A câmara está em silêncio.'},
 pilgrim:{name:'Peregrino Sem Rosto',hp:72,damage:20,speed:1.65,detect:4.8,range:1.15,reach:1.55,wind:.63,recover:.75,death:'O Peregrino caiu. O silêncio não voltou.'},
 crawler:{name:'A Rastejante',hp:48,damage:14,speed:2.45,detect:4.5,range:2,reach:1.05,wind:.43,recover:1.05,death:'A Rastejante finalmente parou de se mover.'},
 hanged:{name:'O Enforcado',hp:96,damage:30,speed:1.25,detect:2.5,range:1.35,reach:1.85,wind:1.05,recover:1.2,death:'A sombra pendurada já não se balança.'},
 mother:{name:'A Falsa Madre',hp:84,damage:24,speed:1.8,detect:2.8,range:1.45,reach:1.8,wind:.76,recover:.85,death:'A voz da Madre era apenas um eco.'}
});
const nightmare={observer:null,t:0,next:18,bell:0,captionTime:0,seen:0,events:0};
function freeSpot(x,y){if(!blocked(x,y))return{x,y};for(let r=.5;r<=3;r+=.5)for(let i=0;i<16;i++){const a=i*TAU/16,nx=x+Math.cos(a)*r,ny=y+Math.sin(a)*r;if(!blocked(nx,ny))return{x:nx,y:ny}}throw Error('No safe spawn')}
function spawnCreatures(){
 for(const [type,x,y] of [['pilgrim',12.5,17.2],['pilgrim',12.5,7.5],['crawler',5.5,12.5],['crawler',19.5,16.5],['hanged',8.5,6.5],['mother',17.5,9.5]]){
 const p=freeSpot(x,y),s=BESTIARY[type];enemies.push({...p,type,creature:true,id:enemies.length,hp:s.hp,maxHp:s.hp,state:'idle',time:0,step:0,fx:0,fy:1,hit:0,route:[],routeTime:0,revealed:type!=='mother'&&type!=='hanged',homeX:p.x,homeY:p.y,lungeHit:false})}}
function resetNightmare(){Object.assign(nightmare,{observer:null,t:0,next:18,bell:0,captionTime:0,seen:0,events:0});$('omen').hidden=true;$('omen').textContent=''}
function omen(text,seconds=5){nightmare.captionTime=seconds;$('omen').textContent=text;$('omen').hidden=false}
function spatialTone(source,f=72,volume=.33){
 if(!audio||muted||mode!=='play')return;
 try{const {ac,master}=audio,o=ac.createOscillator(),g=ac.createGain(),p=typeof ac.createStereoPanner==='function'?ac.createStereoPanner():null,d=dist(source,player);o.type='triangle';o.frequency.setValueAtTime(f,ac.currentTime);o.frequency.exponentialRampToValueAtTime(f*.68,ac.currentTime+.48);g.gain.setValueAtTime(Math.max(.001,volume/(1+d*.45)),ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.65);o.connect(g);if(p){p.pan.value=clamp(((source.x-player.x)-(source.y-player.y))/5,-1,1);g.connect(p).connect(master)}else g.connect(master);o.start();o.stop(ac.currentTime+.7)}catch(e){}
}
function tickEnemy(e,dt){
 if(e.type==='warden'&&tickWarden(e,dt))return;if(e.hp>0&&inRefuge(player)){e.state='idle';e.time=0;e.route=[];e.routeTime=0;return}const s=BESTIARY[e.type];e.hit=Math.max(0,e.hit-dt);if(e.hp<=0)return;e.time-=dt;const d=dist(e,player);
 if(e.state==='stagger'||e.state==='recover'){if(e.time<=0)e.state='chase';return}
 if(e.state==='awaken'){if(e.time<=0){e.revealed=true;e.state='chase'}return}
 if(e.state==='lunge'){moveEntity(e,e.fx*6.2*dt,e.fy*6.2*dt);if(!e.lungeHit&&dist(e,player)<s.reach&&clearLine(e,player)){e.lungeHit=true;hurt(s.damage)}if(e.time<=0){e.state='recover';e.time=s.recover}return}
 if(e.state==='windup'){if(e.time<=0){if(e.type==='crawler'){e.state='lunge';e.time=.30;e.lungeHit=false}else{const direction=unit(player.x-e.x,player.y-e.y);if(d<s.reach&&direction.x*e.fx+direction.y*e.fy>.10&&clearLine(e,player))hurt(s.damage);e.state='recover';e.time=s.recover}spatialTone(e,e.type==='hanged'?42:70)}return}
 if(e.state==='idle'){if(d>=s.detect||!clearLine(e,player))return;recordCreature(e.type);if(e.type==='mother'||e.type==='hanged'){e.state='awaken';e.time=e.type==='mother'?1.05:.75;omen(e.type==='mother'?'“Venha, filho. Aqui não dói.”':'Algo acima de você se moveu.');spatialTone(e,e.type==='mother'?165:48);return}e.state='chase';spatialTone(e,e.type==='crawler'?103:45)}
 if(d<s.range&&clearLine(e,player)){const f=unit(player.x-e.x,player.y-e.y);e.fx=f.x;e.fy=f.y;e.state='windup';e.time=s.wind;return}
 let target=player;if(!clearLine(e,player)){e.routeTime-=dt;if(e.routeTime<=0){e.route=routeTo(e,player);e.routeTime=.7}while(e.route.length&&dist(e,e.route[0])<.15)e.route.shift();if(e.route.length)target=e.route[0];else return}
 const f=unit(target.x-e.x,target.y-e.y,{x:0,y:0});e.fx=f.x;e.fy=f.y;let ax=0,ay=0;for(const other of enemies){if(other===e||other.hp<=0)continue;const dd=dist(e,other);if(dd>.001&&dd<.65){ax+=(e.x-other.x)/dd*(.65-dd);ay+=(e.y-other.y)/dd*(.65-dd)}}
 moveEntity(e,(f.x*s.speed+ax)*dt,(f.y*s.speed+ay)*dt);e.step+=dt*(e.type==='crawler'?15:9)
}
function spawnObserver(){for(let i=0;i<12;i++){const a=i*TAU/12+nightmare.events*.7,x=player.x+Math.cos(a)*4.6,y=player.y+Math.sin(a)*4.6;if(!blocked(x,y)&&clearLine(player,{x,y})){nightmare.observer={type:'observer',x,y,t:6};nightmare.seen++;changeSanity(-5);recordCreature('observer');spatialTone(nightmare.observer,58,.24);return true}}return false}
function tickNightmare(dt){
 nightmare.t+=dt;nightmare.captionTime=Math.max(0,nightmare.captionTime-dt);if(!nightmare.captionTime)$('omen').hidden=true;nightmare.bell=Math.max(0,nightmare.bell-dt);
 const o=nightmare.observer;if(o){o.t-=dt;if(o.t<=0||dist(o,player)<2.4){nightmare.observer=null;omen('Você tem certeza de que havia alguém ali?',4)}}
 if(nightmare.t<nightmare.next)return;nightmare.events++;nightmare.next=nightmare.t+24+Math.random()*22;
 if(nightmare.events%3===1&&spawnObserver())return;if(nightmare.events%3!==0){nightmare.bell=5;spatialTone(sites[0],83,.45);omen('O sino toca, mas não há vento.')}else{omen('Os passos cessam quando você para.');spatialTone(player,36,.17)}
}
function drawCreature(e){
 if(['acolyte','sentinel','warden'].includes(e.type)){drawDungeonEnemy(e);return}if(e.type==='pilgrim'){drawEnemy(e);return}
 const p=project(e.x,e.y),x=p.x,y=p.y;if(x<-110||x>W+110||y<-70||y>H+120)return;
 ellipse(x,y,e.type==='crawler'?20:15,6,'#0b0a0ccc');
 if(e.hp<=0){path([[x-20,y],[x-10,y-8],[x+14,y-6],[x+22,y+3]],'#403136','#1a161a');ellipse(x-12,y-3,6,4,'#81756b');return}
 const sway=Math.sin(e.step)*4,wind=e.state==='windup',skin=e.hit?'#a05b57':'#9d9180';
 if(e.type==='crawler'){const lift=wind?6:0;for(let i=0;i<4;i++){const a=i%2?1:-1,j=Math.floor(i/2);line(x+a*(5+j*6),y-13-lift,x+a*(16+j*4),y-7+sway*a,skin,3);line(x+a*(16+j*4),y-7+sway*a,x+a*(23+j*3),y+2,'#60514b',2)}path([[x-17,y-10],[x-10,y-22-lift],[x+12,y-21-lift],[x+20,y-9]],'#544248','#211d24');ellipse(x+16,y-19-lift,7,6,skin);line(x+12,y-18-lift,x+20,y-18-lift,'#25191d',2)}
 else if(e.type==='hanged'){const suspended=!e.revealed?27+Math.sin(clock*1.4+e.id)*3:0;if(suspended){line(x,y-104,x,y-65-suspended,'#756451',2);line(x,y-104,x+16,y-109,'#423b32',3)}const yy=y-suspended;line(x-6,yy-18,x-8+sway,yy,'#40373c',5);line(x+6,yy-18,x+8-sway,yy,'#40373c',5);path([[x-14,yy-47],[x+12,yy-47],[x+16,yy-12],[x-12,yy-8]],'#504548','#231d24');line(x-12,yy-40,x-23,yy-(wind?43:10),skin,4);line(x+12,yy-40,x+24,yy-(wind?43:10),skin,4);ellipse(x,yy-55,7,10,skin);line(x-5,yy-54,x+5,yy-53,'#30262a',2)}
 else{const revealed=e.revealed||e.state==='awaken'&&e.time<.45;path([[x-8,y-42],[x+8,y-42],[x+20,y-3],[x-20,y-3]],revealed?'#492e3a':'#777368','#24232a');path([[x-12,y-40],[x-12,y-54],[x,y-65],[x+12,y-54],[x+12,y-40]],'#28262d','#77716b');ellipse(x,y-49,revealed?8:5,revealed?12:8,skin);if(revealed){ellipse(x,y-46,4,7,'#20161d');line(x-11,y-35,x-25,y-(wind?40:9),skin,3);line(x+11,y-35,x+25,y-(wind?40:9),skin,3)}else{line(x-9,y-32,x,y-21,'#aea494',3);line(x+9,y-32,x,y-21,'#aea494',3)}}
 if(wind||e.state==='awaken'){ctx.strokeStyle=wind?'#c28561':'#9c8991';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(x,y,24,10,0,0,TAU);ctx.stroke()}
 if(e.revealed&&(e.state!=='idle'||e.hp<e.maxHp)){ctx.fillStyle='#20171b';ctx.fillRect(x-16,y-70,32,3);ctx.fillStyle='#98504d';ctx.fillRect(x-16,y-70,32*e.hp/e.maxHp,3)}
}
function drawObserver(o){const p=project(o.x,o.y),x=p.x,y=p.y;ctx.save();ctx.globalAlpha=Math.min(.85,o.t*.6);path([[x-9,y-51],[x-8,y-73],[x+6,y-74],[x+11,y-51],[x+18,y],[x-18,y]],'#15131c','#706575');ellipse(x-3,y-61,1.4,1.3,'#b5a7a1');ellipse(x+3,y-61,1.4,1.3,'#b5a7a1');ctx.restore()}
function drawAnomalies(){if(nightmare.bell>0){const p=project(sites[0].x,sites[0].y);ctx.save();ctx.strokeStyle='#90745b';ctx.globalAlpha=clamp(nightmare.bell/4,0,.6);ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(p.x,p.y,30+nightmare.bell*4,12+nightmare.bell*2,0,0,TAU);ctx.stroke();ctx.restore()}}
