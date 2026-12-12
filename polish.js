
'use strict';
const DIFFICULTY_KEY='arcania.difficulty.v1';
const DIFFICULTIES={story:{name:'História',incoming:.65,regen:1.3},normal:{name:'Pesadelo',incoming:1,regen:1},hard:{name:'Condenado',incoming:1.25,regen:.85}};
let difficulty='normal';
const polish={numbers:[],banner:null};
function difficultyStats(){return DIFFICULTIES[difficulty]}
function setText(id,value){const n=$(id);if(n.textContent!==value)n.textContent=value}
function syncDifficulty(){const label='Dificuldade: '+difficultyStats().name;setText('menuDifficulty',label);setText('pauseDifficulty',label);setText('difficultyHud',difficultyStats().name)}
function loadDifficulty(){try{const d=window.localStorage?.getItem(DIFFICULTY_KEY);if(Object.hasOwn(DIFFICULTIES,d))difficulty=d}catch(e){}syncDifficulty()}
function cycleDifficulty(){if(!['menu','pause'].includes(mode))return;const ids=Object.keys(DIFFICULTIES);difficulty=ids[(ids.indexOf(difficulty)+1)%ids.length];try{window.localStorage?.setItem(DIFFICULTY_KEY,difficulty)}catch(e){}syncDifficulty()}
function bindPolishUI(){$('menuDifficulty').onclick=cycleDifficulty;$('pauseDifficulty').onclick=cycleDifficulty;$('guideBtn').onclick=()=>setMode('guide');$('guideClose').onclick=()=>setMode('menu')}
function clearPolishFX(){polish.numbers=[];polish.banner=null}
function resetPolish(){clearPolishFX()}
function tickPolish(dt){polish.numbers=polish.numbers.filter(n=>(n.life-=dt)>0);if(polish.banner&&(polish.banner.life-=dt)<=0)polish.banner=null}
function damageNumber(p,n,hurtPlayer){if(n<=0)return;polish.numbers.push({x:p.x,y:p.y,n,hurtPlayer,life:.8});if(polish.numbers.length>24)polish.numbers.shift()}
function drawDamageNumbers(){ctx.save();ctx.font='bold 15px Georgia';ctx.textAlign='center';ctx.lineWidth=3;for(const n of polish.numbers){const p=project(n.x,n.y),y=p.y-45-(gentleEffects()?0:(.8-n.life)*35);ctx.globalAlpha=gentleEffects()?1:Math.min(1,n.life*4);ctx.strokeStyle='#100d13';ctx.strokeText(String(n.n),p.x,y);ctx.fillStyle=n.hurtPlayer?'#f1a3a4':'#f2d8a5';ctx.fillText(String(n.n),p.x,y)}ctx.restore()}
function bossBanner(e){polish.banner={name:BESTIARY[e.type].name,life:3.5}}
function drawBossBanner(){if(!polish.banner)return;ctx.save();ctx.globalAlpha=gentleEffects()?1:Math.min(1,polish.banner.life*1.5);ctx.fillStyle='#110e15df';ctx.fillRect(W*.28,26,W*.44,55);ctx.strokeStyle='#9a7b80';ctx.strokeRect(W*.28,26,W*.44,55);ctx.textAlign='center';ctx.fillStyle='#cfb8a5';ctx.font='12px Georgia';ctx.fillText('A VIGÍLIA COMEÇA',W/2,44);ctx.fillStyle='#ead4c4';ctx.font='23px Georgia';ctx.fillText(polish.banner.name,W/2,68);ctx.restore()}
function drawReadableHazards(){for(const e of enemies){if(!e.hp||!['windup','pulse'].includes(e.state))continue;const center=e.state==='pulse'?{x:e.pulseX,y:e.pulseY}:e,r=e.state==='pulse'?2.7:BESTIARY[e.type].reach;const pts=Array.from({length:24},(_,i)=>{const a=i*TAU/24,p=project(center.x+Math.cos(a)*r,center.y+Math.sin(a)*r);return[p.x,p.y]});path(pts,null,'#d0a18c',1.5)}}
function drawTerrainDetails(){for(const t of tiles){if(t.kind==='wall'||t.r<.76)continue;const q=project(t.x+.5,t.y+.5);if(q.x< -20||q.x>W+20||q.y< -20||q.y>H+20)continue;const col=world.area==='surface'?'#534c3b':'#6d5e59';if(t.r>.9){line(q.x-7,q.y-2,q.x-2,q.y+1,col,1);line(q.x-2,q.y+1,q.x+5,q.y-3,col,1);line(q.x-2,q.y+1,q.x+1,q.y+5,col,1)}else ellipse(q.x,q.y,2.3,1.1,col)}}
function drawExile(){const q=project(player.x,player.y),x=q.x,y=q.y,step=player.moving?Math.sin(player.walk)*5:0,d=player.dir<0?-1:1,armor=bag.gear.armor,weapon=bag.gear.weapon,body=armor==='voidarmor'?'#65516e':armor==='boneplate'?'#827a66':armor==='veil'?'#6b545d':armor==='hide'?'#665345':'#4a3b37',blade=ITEMS[weapon].rarity==='Lendária'?'#e3c58a':ITEMS[weapon].rarity==='Rara'?'#b8c8cb':'#c2b098';
 ellipse(x,y+1,15,6,'#0a090cbb');
 if(combat.dodge&&!gentleEffects())for(let i=1;i<=2;i++){const p=project(player.x-combat.dodge.face.x*i*.35,player.y-combat.dodge.face.y*i*.35);path([[p.x-7,p.y-29],[p.x+7,p.y-29],[p.x+13,p.y-8],[p.x-12,p.y-8]],'#77677a33',null)}
 line(x-4,y-14,x-5+step,y-2,'#302f2b',5);line(x+4,y-14,x+5-step,y-2,'#39352f',5);
 path([[x-9,y-30],[x+9,y-30],[x+15,y-7],[x+2,y-4],[x-14,y-8]],body,'#141414');line(x-7,y-27,x-10,y-9,'#a28a7055',1);line(x+5,y-27,x+9,y-8,'#1c1923',2);line(x-10,y-15,x+11,y-15,'#2e2626',3);ellipse(x,y-15,2.8,2,'#a68a62');
 path([[x-9,y-29],[x-8,y-40],[x,y-46],[x+8,y-40],[x+9,y-29],[x,y-26]],'#302d2b','#706358');path([[x-5,y-36],[x,y-40],[x+5,y-36],[x+4,y-30],[x-4,y-30]],'#827466','#201b1c');line(x-3,y-34,x+3,y-34,'#211d1b',2);
 line(x+d*8,y-27,x+d*13,y-16,'#685a4b',4);line(x+d*10,y-17,x+d*16,y-13,'#a3875c',2);if(!combat.attack){line(x+d*13,y-16,x+d*21,y-34,blade,3);line(x+d*13,y-16,x+d*21,y-34,'#eee0c4',.7)}
 line(x-d*8,y-27,x-d*13,y-18,'#6f6251',4);path([[x-d*13-3,y-23],[x-d*13+3,y-23],[x-d*13+4,y-13],[x-d*13-4,y-13]],'#8c623d','#2d2322');ellipse(x-d*13,y-17,2.5,4,'#ffd498')
}
