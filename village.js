
'use strict';
const SAVE_KEY='arcania.checkpoint.v1';
const BOUNTY={echoheart:200,saint:110,voidmother:130,king:170,acolyte:16,sentinel:28,warden:80,pilgrim:18,crawler:15,hanged:35,mother:30};
const PRICES={saintblade:120,voidarmor:140,kingcrown:150,cryptblade:70,boneplate:70,ashseal:85,tonic:12,salt:10,pilgrim:35,hide:30,bell:28,rust:10,shroud:10,thorn:55,veil:55,marrow:45,eye:45};
const SHOP=['tonic','salt','pilgrim','hide','bell'];
const village={coins:25,upgrades:{},talked:[],secret:false,active:null,status:''};
const villagers=[
 {type:'villager',id:'merchant',name:'Elias, o Mercador',x:10.5,y:21.5,role:'Comércio',color:'#756044',text:'O último dono desta espada jurava que voltaria. A sepultura dele fica logo ali.'},
 {type:'villager',id:'smith',name:'Irmão Brás, o Ferreiro',x:14.5,y:21.5,role:'Forja',color:'#665254',text:'O ferro tem memória. Quanto mais o aqueço, mais alto ele reclama.'},
 {type:'villager',id:'keeper',name:'A Guardiã das Cinzas',x:12.5,y:23.2,role:'Altar',color:'#8a8271',text:'Descanse. O altar se lembrará de você quando a vila esquecer.'},
 {type:'villager',id:'child',name:'O Esquecido',x:12.5,y:19.6,role:'Mistério',color:'#565663',text:'Há uma moeda sob as cinzas. Não pergunte de quem era.'}
];
function inRefuge(p){return world.area==='surface'&&p.y>=19}
function resetVillage(){Object.assign(village,{coins:25,upgrades:{},talked:[],secret:false,active:null,status:''})}
function nearVillager(){if(world.area!=='surface')return undefined;return villagers.filter(n=>dist(n,player)<=1.35&&clearLine(player,n)).sort((a,b)=>dist(a,player)-dist(b,player))[0]}
function interactVillage(){const n=nearVillager();if(!n||combat.attack||combat.dodge)return false;village.active=n.id;village.status='';if(!village.talked.includes(n.id))village.talked.push(n.id);if(n.id==='child')discoverDocument('child');setMode('village');renderVillage();return true}
function activeRole(id){return mode==='village'&&village.active===id}
function buy(id){if(!activeRole('merchant')||!SHOP.includes(id)||village.coins<PRICES[id]||(bag.items[id]||0)>=999)return false;village.coins-=PRICES[id];addItem(id);village.status='Adquirido: '+ITEMS[id].name;combatHud();renderVillage();return true}
function canSell(id){return Object.hasOwn(ITEMS,id)&&Object.hasOwn(PRICES,id)&&(bag.items[id]||0)>(Object.values(bag.gear).includes(id)?1:0)&&(!(village.upgrades[id]||0)||bag.items[id]>1)}
function sell(id){if(!activeRole('merchant')||!canSell(id))return false;village.coins+=Math.floor(PRICES[id]/2);if(--bag.items[id]===0)delete bag.items[id];village.status='Vendido: '+ITEMS[id].name;combatHud();renderVillage();return true}
function forge(){const id=bag.gear.weapon,lvl=village.upgrades[id]||0,cost=25+lvl*20;if(!activeRole('smith')||lvl>=2||village.coins<cost)return false;village.coins-=cost;village.upgrades[id]=lvl+1;village.status='O aço despertou. Reforço +'+(lvl+1);combatHud();renderVillage();return true}
function claimSecret(){if(!activeRole('child')||village.secret)return false;village.secret=true;village.coins+=15;addItem('salt');village.status='Sob as cinzas: 15 óbolos e Sal de Sepultura.';combatHud();renderVillage();return true}
function quietRefuge(dt){nightmare.observer=null;nightmare.bell=0;nightmare.captionTime=0;$('omen').hidden=true}
function storage(){try{return window.localStorage||null}catch(e){return null}}
function snapshot(){
 return {version:6,ritual:exportRitual(),madness:exportMadness(),journal:exportJournal(),dungeons:exportDungeons(),coins:village.coins,upgrades:{...village.upgrades},talked:[...village.talked],secret:village.secret,items:{...bag.items},gear:{...bag.gear},drops:bag.drops.map(d=>({...d})),serial:bag.serial,visited:[...visited],enemies:enemies.map(e=>({id:e.id,hp:e.hp,x:e.x,y:e.y,looted:!!e.looted})),hp:combat.hp,sp:combat.stamina}
}
const own=(o,k)=>Object.hasOwn(o,k),integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max,finite=(n,min,max)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
function validSave(s){
 if(!s||![1,2,3,4,5,6].includes(s.version)||!integer(s.coins,0,1000000)||typeof s.secret!=='boolean'||!s.items||!s.gear||!s.upgrades||Array.isArray(s.items)||Array.isArray(s.gear)||Array.isArray(s.upgrades))return false;
 if(!Object.entries(s.items).every(([id,n])=>own(ITEMS,id)&&integer(n,1,999)))return false;
 for(const slot of ['weapon','armor','relic']){const id=s.gear[slot];if(slot==='relic'&&id===null)continue;if(!own(ITEMS,id)||ITEMS[id].slot!==slot||!s.items[id])return false}
 if(Object.keys(s.gear).length!==3||!Object.entries(s.upgrades).every(([id,n])=>own(ITEMS,id)&&ITEMS[id].slot==='weapon'&&s.items[id]&&integer(n,1,2)))return false;
 if(!Array.isArray(s.talked)||!s.talked.every(id=>villagers.some(n=>n.id===id))||!Array.isArray(s.visited)||s.visited.length>4||new Set(s.visited).size!==s.visited.length||!s.visited.every(i=>integer(i,0,3)))return false;
 if(!Array.isArray(s.enemies)||s.enemies.length!==6||!s.enemies.every((e,i)=>e&&e.id===i&&integer(e.hp,0,[72,72,48,48,96,84][i])&&finite(e.x,.7,N-.7)&&finite(e.y,.7,N-.7)&&!surfaceBlocked(e.x,e.y)&&e.y<19&&typeof e.looted==='boolean'&&e.looted===(e.hp===0)))return false;
 if(!integer(s.serial,0,10000)||!Array.isArray(s.drops)||s.drops.length>100||new Set(s.drops.map(d=>d?.uid)).size!==s.drops.length||!s.drops.every(d=>d&&own(ITEMS,d.id)&&integer(d.n,1,999)&&integer(d.uid,1,s.serial)&&finite(d.x,.7,N-.7)&&finite(d.y,.7,N-.7)&&!surfaceBlocked(d.x,d.y)))return false;
 return finite(s.hp,1,130)&&finite(s.sp,0,120)&&(s.version===1||validDungeons(s.dungeons,s.serial))&&(s.version<3||validJournal(s.journal))&&(s.version<4||validMadness(s.madness))&&(s.version<6||validRitual(s.ritual,s))
}
function readSave(){try{const raw=storage()?.getItem(SAVE_KEY);if(!raw)return null;const s=JSON.parse(raw);return validSave(s)?s:null}catch(e){return null}}
function refreshContinue(){refreshEndingMenu();const s=readSave();$('continueGame').disabled=!s;$('saveStatus').textContent=s?'O altar guarda um despertar anterior.':'Nenhum repouso registrado.'}
function restAndSave(){if(!activeRole('keeper')||!inRefuge(player))return false;const stats=gearStats();combat.hp=stats.hp;combat.stamina=stats.sp;combat.inv=0;combat.hurt=0;changeSanity(100);clearHallucinations();combatHud();try{const st=storage();if(!st)throw Error('Storage unavailable');const s=snapshot();if(!validSave(s))throw Error('Checkpoint inválido');st.setItem(SAVE_KEY,JSON.stringify(s));village.status='Vida, vigor e lucidez restaurados. Repouso registrado neste navegador.'}catch(e){village.status='Vida, vigor e lucidez restaurados. Não foi possível gravar o progresso neste navegador.';renderVillage();return false}renderVillage();return true}
function loadGame(report=true){const s=readSave();if(!s){if(report)$('saveStatus').textContent='O registro está ausente ou inválido.';return false}reset();importDungeons(s.dungeons);village.coins=s.coins;village.upgrades={...s.upgrades};village.talked=[...s.talked];village.secret=s.secret;bag.items={...s.items};bag.gear={...s.gear};bag.drops=s.drops.map(d=>({...d}));bag.serial=s.serial;s.visited.forEach(i=>visited.add(i));s.enemies.forEach((e,i)=>{Object.assign(enemies[i],e,{state:e.hp?'idle':'dead',time:0,revealed:e.hp===0||!['hanged','mother'].includes(enemies[i].type)})});importJournal(s);importMadness(s.madness);importRitual(s.ritual);combat.kills=enemies.filter(e=>e.hp===0).length;const stats=gearStats();combat.hp=clamp(s.hp,1,stats.hp);combat.stamina=clamp(s.sp,0,stats.sp);const p=freeSpot(12.5,22.5);player.x=p.x;player.y=p.y;Object.assign(camera,targetCamera());updateHud();combatHud();notice='O altar se lembrou de você.';noticeTime=5;setMode('play');return true}
function renderVillage(){
 const n=villagers.find(n=>n.id===village.active);if(!n)return;$('villageName').textContent=n.name;$('villageRole').textContent=n.role;$('villageText').textContent=storyDialogue(n);$('villageMoney').textContent=village.coins+' óbolos';$('villageStatus').textContent=village.status;const list=$('villageActions');list.replaceChildren();
 function action(label,fn,disabled=false){const b=makeNode('button',label);b.type='button';b.disabled=disabled;b.onclick=fn;list.append(b)}
 if(n.id==='merchant'){list.append(makeNode('h3','Comprar'));for(const id of SHOP)action(ITEMS[id].name+' · '+PRICES[id]+' óbolos',()=>buy(id),village.coins<PRICES[id]);list.append(makeNode('h3','Vender'));for(const id of Object.keys(bag.items))if(canSell(id))action(ITEMS[id].name+' · +'+Math.floor(PRICES[id]/2),()=>sell(id));}
 else if(n.id==='smith'){const id=bag.gear.weapon,lvl=village.upgrades[id]||0,cost=25+lvl*20;list.append(makeNode('p',ITEMS[id].name+' · reforço +'+lvl+' / 2'),makeNode('p','Cada reforço acrescenta 12 pontos percentuais ao multiplicador de dano.'));action(lvl>=2?'Reforço máximo':'Temperar aço · '+cost+' óbolos',forge,lvl>=2||village.coins<cost)}
 else if(n.id==='keeper'){list.append(makeNode('p','Restaura vida, vigor e lucidez, e registra inventário, moeda, inimigos e vestígios. Substitui o repouso anterior.'));action('Repousar e gravar',restAndSave);for(const q of QUESTS)if(q.done()&&!journal.claimed.has(q.id))action('Relatar: '+q.name+' · +'+q.reward+' óbolos',()=>claimQuest(q.id))}
 else action(village.secret?'As cinzas estão vazias.':'Investigar as cinzas',claimSecret,village.secret)
}
function drawRefuge(){for(let x=0;x<N;x++){const p=project(x,19);if(p.x<-60||p.x>W+60||p.y<-30||p.y>H+30)continue;line(p.x,p.y,p.x+T/2,p.y+T/4,'#a8935377',2)}const p=project(12.5,22.5);ellipse(p.x,p.y,42,19,'#87724a22');}
function drawVillager(n){const p=project(n.x,n.y),x=p.x,y=p.y,b=Math.sin(clock*1.6+n.x)*1.3;ellipse(x,y,14,5,'#0a0909bb');path([[x-9,y-30+b],[x+9,y-30+b],[x+15,y-2],[x-15,y-2]],n.color,'#31282a');ellipse(x,y-37+b,6,8,'#a89983');path([[x-9,y-34+b],[x-7,y-46+b],[x,y-49+b],[x+8,y-40+b],[x+9,y-34+b]],'#3d3836','#6c6154');line(x-7,y-27+b,x-15,y-11,'#78675a',3);line(x+7,y-27+b,x+15,y-11,'#78675a',3);ellipse(x,y-58,2.5,2.5,'#d3bb81');if(n.id==='keeper'){ellipse(x+23,y,13,6,'#514332');path([[x+12,y],[x+12,y-13],[x+34,y-13],[x+34,y]],'#5f5546','#2b2825');ellipse(x+23,y-16,4,7,'#cba56b')}}
