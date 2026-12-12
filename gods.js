
'use strict';
const GODS={
 echoheart:{loot:'salt',color:'#d6bacb',intro:'Você reconhece seu próprio rosto sob o véu.',attack:'Fratura da Memória'},
 saint:{loot:'saintblade',color:'#cfb076',intro:'A fé encontrou um corpo. O corpo perdeu o nome.',attack:'Litania dos Selos'},
 voidmother:{loot:'voidarmor',color:'#b590cb',intro:'Ela guarda todas as memórias que você perdeu.',attack:'Poços da Memória'},
 king:{loot:'kingcrown',color:'#db8291',intro:'O último decreto ainda aguarda quem o cumpra.',attack:'Decreto da Ruína'}
};
const GOD_MAPS={
 hollow:{name:'Santuário do Santo Oco',god:'saint',rooms:[[10,16,14,22],[5,4,19,17]],entry:{x:12.5,y:21.5},exit:{x:12.5,y:4.5},next:'voidhall',foes:[['saint',12.5,10.5]],chest:{x:18.5,y:6.5,id:'tonic',secret:false},trap:null,lamps:[[11.5,20.5],[6.5,6.5],[18.5,7.5],[6.5,15.5],[18.5,15.5]],palette:['#38352b','#302b24','#474035']},
 voidhall:{name:'Ventre do Vazio',god:'voidmother',rooms:[[10,16,14,22],[4,4,20,17]],entry:{x:12.5,y:21.5},exit:{x:12.5,y:4.5},next:'throne',foes:[['voidmother',12.5,10.5]],chest:{x:6.5,y:6.5,id:'tonic',secret:false},trap:null,lamps:[[11.5,20.5],[5.5,8.5],[19.5,8.5],[5.5,15.5],[19.5,15.5]],palette:['#332b3b','#292432','#413147']},
 throne:{name:'Trono dos Esquecidos',god:'king',rooms:[[10,16,14,22],[5,4,19,17]],entry:{x:12.5,y:21.5},exit:{x:12.5,y:4.5},next:'heart',foes:[['king',12.5,10.5]],chest:{x:18.5,y:6.5,id:'tonic',secret:false},trap:null,lamps:[[11.5,20.5],[6.5,6.5],[18.5,7.5],[6.5,15.5],[18.5,15.5]],palette:['#382930','#302329','#492e38']},
 heart:{name:'Coração do Altar',god:'echoheart',rooms:[[10,16,14,22],[4,3,20,17]],entry:{x:12.5,y:21.5},exit:null,next:null,foes:[['echoheart',12.5,10.5]],chest:{x:18.5,y:6.5,id:'tonic',secret:false},trap:null,lamps:[[11.5,20.5],[5.5,6.5],[19.5,6.5],[5.5,15.5],[19.5,15.5]],palette:['#39303c','#292531','#483341']}
};
function isGod(e){return !!e&&Object.hasOwn(GODS,e.type)}
function godPhase(e){return e.hp/e.maxHp<=.33?3:e.hp/e.maxHp<=.66?2:1}
function showGodIntro(e){notice=BESTIARY[e.type].name+' — '+GODS[e.type].intro;noticeTime=7;bossBanner(e);recordCreature(e.type);spatialTone(e,45,.4)}
function startGodSpecial(e){
 const phase=godPhase(e),target={x:player.x,y:player.y},dir=unit(target.x-e.x,target.y-e.y);
 const special={kind:e.type,phase,origin:{x:e.x,y:e.y},target,dir,radius:0,zones:[],length:7,width:.75+phase*.15};
 if(e.type==='echoheart'){prepareEchoSpecial(e,special)}
 if(e.type==='saint'){special.radius=1.75+phase*.25;special.zones=[{...target}];if(phase>=2)special.zones.push({x:e.x,y:e.y});if(phase===3)special.zones.push({x:target.x+dir.y*2,y:target.y-dir.x*2})}
 if(e.type==='voidmother'){special.radius=1.4+phase*.2;special.zones=[target];if(phase>=2)special.zones.push({x:target.x+dir.y*2,y:target.y-dir.x*2});if(phase===3)special.zones.push({x:target.x-dir.y*2,y:target.y+dir.x*2})}
 e.special=special;e.state='godwind';e.time=1.28-phase*.12;e.bossClock=0;notice=e.type==='echoheart'?(special.kind==='ring'?'Fratura da Memória: saia do anel!':'Memória partida: saia dos círculos!'):GODS[e.type].attack+'!';noticeTime=2;
}
function godSpecialHits(s,p){if(s.kind==='ring'){const d=dist(s.origin,p);return d>=s.inner&&d<=s.radius}if(s.kind==='king'){const dx=p.x-s.origin.x,dy=p.y-s.origin.y,along=dx*s.dir.x+dy*s.dir.y,side=Math.abs(dx*s.dir.y-dy*s.dir.x);return along>=-.35&&along<=s.length&&side<=s.width}return s.zones.some(z=>dist(z,p)<=s.radius)}
function resolveGodSpecial(e){const s=e.special;if(!s)return;const hit=godSpecialHits(s,player)&&clearLine(e,player);if(hit&&hurt((e.type==='echoheart'?30:e.type==='saint'?22:e.type==='voidmother'?25:29)+s.phase*4)&&['voidmother','echoheart'].includes(e.type))changeSanity(-8*s.phase);for(const z of s.zones.length?s.zones:[s.target])if(!blocked(z.x,z.y))burst(z.x,z.y,GODS[e.type].color,16);combatSound('pulse',e);e.special=null;e.state='recover';e.time=1.35}
function tickGod(e,dt){
 if(e.hp<=0)return false;
 const phase=godPhase(e);if(e.phase!==phase){if(e.phase){notice=BESTIARY[e.type].name+' — Fase '+phase;noticeTime=3;burst(e.x,e.y,GODS[e.type].color,18)}e.phase=phase}
 if(e.state==='godwind'){e.hit=Math.max(0,e.hit-dt);e.time-=dt;if(e.time<=0)resolveGodSpecial(e);return true}
 if(['chase','windup','recover'].includes(e.state))e.bossClock=(e.bossClock||0)+dt;if(e.state==='chase'&&e.bossClock>=4.8-phase*.65&&dist(e,player)<8&&clearLine(e,player)){startGodSpecial(e);return true}
 return false
}
function drawGodWarnings(){for(const e of enemies){const s=e.special;if(!isGod(e)||!e.hp||e.state!=='godwind'||!s)continue;ctx.save();ctx.strokeStyle=GODS[e.type].color;ctx.fillStyle=GODS[e.type].color+'33';ctx.lineWidth=2;
 if(s.kind==='ring'){drawEchoRing(s)}else if(s.kind==='king'){const a=s.origin,d=s.dir,w=s.width,l=s.length,pts=[{x:a.x-d.y*w,y:a.y+d.x*w},{x:a.x+d.y*w,y:a.y-d.x*w},{x:a.x+d.x*l+d.y*w,y:a.y+d.y*l-d.x*w},{x:a.x+d.x*l-d.y*w,y:a.y+d.y*l+d.x*w}].map(q=>project(q.x,q.y));path(pts.map(q=>[q.x,q.y]),GODS[e.type].color+'33',GODS[e.type].color,2)}
 else for(const z of s.zones){const pts=Array.from({length:32},(_,i)=>{const a=i*TAU/32,q=project(z.x+Math.cos(a)*s.radius,z.y+Math.sin(a)*s.radius);return[q.x,q.y]});path(pts,GODS[e.type].color+'33',GODS[e.type].color,2)}ctx.restore()}}
function drawGodArena(){const m=WORLD_MAPS[world.area];if(!m.god)return;const col=GODS[m.god].color;for(let r=1;r<=3;r++){const pts=Array.from({length:32},(_,i)=>{const a=i*TAU/32,q=project(12.5+Math.cos(a)*r*1.5,10.5+Math.sin(a)*r*1.5);return[q.x,q.y]});path(pts,null,col+'38',1.5)}}
function drawGod(e){const q=project(e.x,e.y),x=q.x,y=q.y,col=GODS[e.type].color;ctx.save();ctx.translate(x,y);ctx.scale(1.8,1.8);ellipse(0,0,22,7,'#0b090e');if(!e.hp){path([[-28,0],[-12,-9],[16,-8],[27,4]],'#3b303a',col);ctx.restore();return}
 const body=e.hit?'#a76e75':e.type==='saint'?'#77705a':e.type==='voidmother'?'#65465e':'#45313e',phase=godPhase(e),sway=Math.sin(e.step)*3;
 line(-8,-17,-10+sway,0,'#55434a',5);line(8,-17,10-sway,0,'#55434a',5);
 path([[-15,-48],[15,-48],[25,-9],[0,-3],[-25,-9]],body,col,1);
 ellipse(0,-58,10,14,e.type==='king'?'#30222d':'#b0a191');
 if(e.type==='echoheart'){drawEchoFace(col,phase)}else if(e.type==='saint'){ctx.strokeStyle=col;ctx.beginPath();ctx.ellipse(0,-58,19,21,0,0,TAU);ctx.stroke();line(-9,-57,9,-57,'#332830',4);line(-14,-43,-27,-20,col,3);line(14,-43,27,-20,col,3)}
 else if(e.type==='voidmother'){path([[-10,-45],[-36,-65],[-32,-17],[-12,-27]],body,col);path([[10,-45],[36,-65],[32,-17],[12,-27]],body,col);ellipse(0,-56,5,8,'#251627');for(const dx of [-9,0,9])ellipse(dx,-26,3,4,col)}
 else{path([[-11,-66],[-16,-83],[-5,-73],[0,-86],[5,-73],[16,-83],[11,-66]],'#866e53',col);line(-7,-60,-2,-57,col,2);line(2,-57,7,-60,col,2);line(20,-25,35,-57,col,4)}
 if(phase>1){for(let i=0;i<phase;i++)ellipse((i-(phase-1)/2)*9,-12,2,3,col)}
 if(e.state==='windup'){ctx.strokeStyle=col;ctx.beginPath();ctx.ellipse(0,0,24,10,0,0,TAU);ctx.stroke()}ctx.restore()
}
