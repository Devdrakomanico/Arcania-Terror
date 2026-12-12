
'use strict';
// A fictional resource; this does not infer or measure player mental health.
const FX_KEY='arcania.visualEffects.v1';
const madness={value:100,time:0,next:16,ghosts:[],message:'',messageTime:0,rareSeen:false,events:0};
let gentle=false;
const CURSED_SANITY={marrow:.28,eye:.45,ashseal:.35};
function gentleEffects(){return gentle||reduced}
function loadEffectsPreference(){try{gentle=window.localStorage?.getItem(FX_KEY)==='reduced'}catch(e){}syncEffectsButtons()}
function syncEffectsButtons(){const label=gentleEffects()?'Efeitos visuais: reduzidos':'Efeitos visuais: completos';for(const id of ['effects','menuEffects']){$(id).textContent=label;$(id).setAttribute('aria-pressed',String(gentleEffects()))}}
function toggleEffects(){gentle=!gentle;try{window.localStorage?.setItem(FX_KEY,gentle?'reduced':'full')}catch(e){}syncEffectsButtons();sanityHud()}
function sanityTier(v=madness.value){return v>=75?'Lúcido':v>=50?'Inquieto':v>=25?'Perturbado':'À beira do abismo'}
function sanityHud(){const value=Math.ceil(madness.value);$('sanity').value=value;$('sanityText').textContent=value+' / 100';$('sanityState').textContent=sanityTier();$('hud').className=!gentleEffects()&&madness.value<25?'corrupted':''}
function changeSanity(n){madness.value=clamp(madness.value+n,0,100);sanityHud()}
function clearHallucinations(){madness.ghosts=[];madness.message='';madness.messageTime=0;madness.next=madness.time+12;$('whisper').hidden=true;$('whisper').textContent=''}
function resetMadness(){Object.assign(madness,{value:100,time:0,next:16,ghosts:[],message:'',messageTime:0,rareSeen:false,events:0});clearHallucinations();sanityHud()}
function whisper(message,seconds=5){madness.message=message;madness.messageTime=seconds;$('whisper').textContent=message;$('whisper').hidden=false}
function nearbyThreat(){return enemies.some(e=>e.hp>0&&dist(e,player)<3&&clearLine(e,player))}
function nearLight(){return lamps.some(p=>dist(p,player)<1.8&&clearLine(player,p))}
function phantomSpot(){for(let i=0;i<16;i++){const a=i*TAU/16+madness.events*.67;const p={x:player.x+Math.cos(a)*3.1,y:player.y+Math.sin(a)*3.1};if(!blocked(p.x,p.y)&&clearLine(player,p)&&!enemies.some(e=>e.hp>0&&dist(e,p)<.8))return p}return null}
function triggerMadnessEvent(roll=Math.random()){
 if(mode!=='play'||inRefuge(player)||madness.value>=75)return false;
 madness.events++;
 if(madness.value<25&&roll<.08&&!madness.rareSeen){madness.rareSeen=true;whisper('O altar não trouxe você de volta. Trouxe outra lembrança.',8);const p=phantomSpot();if(p)madness.ghosts.push({...p,kind:'double',life:7,maxLife:7});spatialTone(player,47,.25);return true}
 if(roll<.52&&madness.value<50){const p=phantomSpot();if(p){madness.ghosts.push({...p,kind:roll<.26?'pilgrim':'shadow',life:5,maxLife:5});whisper('Uma presença. Ou apenas uma lembrança?',4);spatialTone(p,62,.18);return true}}
 const messages=['O caminho parece familiar demais.','A lanterna ilumina coisas que você não recorda.','Alguém sussurrou seu nome, mas ninguém está aqui.','As pedras lembram os seus passos.'];whisper(messages[madness.events%messages.length]);return true
}
function tickMadness(dt){
 if(mode!=='play')return;
 if(inRefuge(player)){changeSanity(12*dt);if(madness.ghosts.length||madness.messageTime>0)clearHallucinations();return}
 madness.time+=dt;
 const darkness=nearLight()?0:world.area==='surface'?.20:world.area==='catacomb'?.42:world.area==='crypt'?.55:.7;
 const pressure=nearbyThreat()?.38:0, curse=CURSED_SANITY[bag.gear.relic]||0;
 changeSanity((nearLight()?1.6:0)*dt-(darkness+pressure+curse)*dt);
 madness.messageTime=Math.max(0,madness.messageTime-dt);if(!madness.messageTime)$('whisper').hidden=true;
 madness.ghosts=madness.ghosts.filter(g=>{g.life-=dt;return g.life>0&&dist(player,g)>1.25});
 if(madness.time>=madness.next){madness.next=madness.time+(madness.value<25?11:madness.value<50?17:25)+Math.random()*8;triggerMadnessEvent()}
}
function lanternRadius(){const base=world.area==='surface'?155:130;if(gentleEffects()||inRefuge(player))return base;const tension=(100-madness.value)/100;return base-18*tension+Math.sin(clock*1.4)*3*tension}
function drawHallucinations(){if(gentleEffects())return;for(const g of madness.ghosts){const p=project(g.x,g.y),x=p.x,y=p.y;ctx.save();ctx.globalAlpha=.62*Math.min(1,g.life,Math.max(0,g.maxLife-g.life)*2);ellipse(x,y,13,5,'#141019');if(g.kind==='double'){path([[x-7,y-30],[x+7,y-30],[x+13,y-7],[x-12,y-7]],'#67505e','#a795a3');ellipse(x,y-36,6,9,'#a3968c');path([[x-8,y-31],[x-7,y-42],[x,y-47],[x+7,y-42],[x+8,y-31]],'#403440','#8b7a84')}else{path([[x-9,y-43],[x+8,y-43],[x+15,y-3],[x-15,y-3]],g.kind==='pilgrim'?'#55404a':'#241e2c','#7e697d');ellipse(x,y-47,5,9,g.kind==='pilgrim'?'#b8a99f':'#302335')}ctx.restore()}}
function drawMadnessOverlay(){if(gentleEffects()||inRefuge(player)||madness.value>=75||mode==='menu')return;const strength=(75-madness.value)/75;ctx.save();
 const g=ctx.createRadialGradient(W/2,H/2,170,W/2,H/2,535);g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(67,31,80,'+(.27*strength)+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 // Slow edge wisps, no flashes or rapid motion; center and HUD stay readable.
 if(madness.value<50){for(let i=0;i<6;i++){const x=i%2?W-10:10,y=45+i*83;const alpha=.10*strength;line(x,y,x+(i%2?-1:1)*(30+Math.sin(clock*.55+i)*9),y+36,'rgba(129,96,141,'+alpha+')',3)}}
 ctx.restore()
}
function exportMadness(){return {value:madness.value,rareSeen:madness.rareSeen}}
function validMadness(s){return !!s&&typeof s.value==='number'&&Number.isFinite(s.value)&&s.value>=0&&s.value<=100&&typeof s.rareSeen==='boolean'}
function importMadness(s){if(validMadness(s)){madness.value=s.value;madness.rareSeen=s.rareSeen}sanityHud()}
