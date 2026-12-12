
'use strict';
const ITEMS=Object.freeze({
 saintblade:{name:'Espada da Última Prece',slot:'weapon',rarity:'Lendária',icon:'⚔',desc:'+75% dano; +15% custo de ataques.',mods:{damage:.75,cost:.15}},
 voidarmor:{name:'Manto das Memórias Perdidas',slot:'armor',rarity:'Lendária',icon:'▧',desc:'+30 vida máxima; -30% dano recebido.',mods:{hp:30,incoming:-.30}},
 kingcrown:{name:'Coroa do Rei Esquecido',slot:'relic',rarity:'Lendária',icon:'◈',desc:'+40% dano; +20 vigor máximo; +15% dano recebido.',mods:{damage:.4,sp:20,incoming:.15}},
 cryptblade:{name:'Lâmina do Ossuário',slot:'weapon',rarity:'Rara',icon:'⚔',desc:'+55% dano; +10% custo de ataques.',mods:{damage:.55,cost:.1}},
 boneplate:{name:'Couraça do Santo Oco',slot:'armor',rarity:'Rara',icon:'▧',desc:'+20 vida máxima; -25% dano recebido.',mods:{hp:20,incoming:-.25}},
 ashseal:{name:'Selo do Sacrifício',slot:'relic',rarity:'Amaldiçoada',icon:'◈',desc:'+45% dano; -20 vida máxima.',mods:{damage:.45,hp:-20}},
 rust:{name:'Espada do Exilado',slot:'weapon',rarity:'Comum',icon:'⚔',desc:'O aço comum não sussurra. Por enquanto.',mods:{}},
 pilgrim:{name:'Lâmina do Peregrino',slot:'weapon',rarity:'Incomum',icon:'⚔',desc:'+25% de dano.',mods:{damage:.25}},
 thorn:{name:'Ferro da Penitência',slot:'weapon',rarity:'Rara',icon:'†',desc:'+45% de dano; ataques custam 20% mais vigor.',mods:{damage:.45,cost:.2}},
 shroud:{name:'Manto de Cinzas',slot:'armor',rarity:'Comum',icon:'▧',desc:'Proteção inicial.',mods:{}},
 hide:{name:'Couro da Rastejante',slot:'armor',rarity:'Incomum',icon:'▧',desc:'-20% de dano recebido.',mods:{incoming:-.2}},
 veil:{name:'Véu da Falsa Madre',slot:'armor',rarity:'Rara',icon:'▧',desc:'+25 vida máxima; -15% de dano recebido.',mods:{hp:25,incoming:-.15}},
 bell:{name:'Fragmento do Sino',slot:'relic',rarity:'Incomum',icon:'◈',desc:'+20 vigor máximo.',mods:{sp:20}},
 marrow:{name:'Medalhão do Último Suspiro',slot:'relic',rarity:'Amaldiçoada',icon:'◈',desc:'+35% dano; -30 vida máxima. Equipar não recupera vida.',mods:{damage:.35,hp:-30}},
 eye:{name:'Olho do Observador',slot:'relic',rarity:'Amaldiçoada',icon:'◉',desc:'+50% regeneração de vigor; +20% dano recebido.',mods:{regen:.5,incoming:.2}},
 tonic:{name:'Frasco de Sangue Consagrado',slot:'consumable',rarity:'Comum',icon:'♜',desc:'Recupera até 35 pontos de vida. Não é consumido com vida cheia.',heal:35},
 salt:{name:'Sal de Sepultura',slot:'consumable',rarity:'Incomum',icon:'✦',desc:'Recupera até 50 pontos de vigor.',restore:50}
});
const RARITY={Lendária:'#d6ae61',Comum:'#b5afa1',Incomum:'#8db58d',Rara:'#83a6cf',Amaldiçoada:'#c77acb'};
const bag={items:{},gear:{weapon:'rust',armor:'shroud',relic:null},drops:[],selected:null,serial:0};
function resetInventory(){bag.items={rust:1,shroud:1,tonic:2};bag.gear={weapon:'rust',armor:'shroud',relic:null};bag.drops=[];bag.selected=null;bag.serial=0}
function gearStats(){const s={hp:100,sp:100,damage:1,incoming:1,cost:1,regen:1};for(const id of Object.values(bag.gear)){if(!id)continue;for(const [k,v] of Object.entries(ITEMS[id].mods||{}))s[k]+=v}s.damage+=(village.upgrades[bag.gear.weapon]||0)*.12;return s}
function addItem(id,n=1){if(!ITEMS[id]||!Number.isInteger(n)||n<1)return false;bag.items[id]=(bag.items[id]||0)+n;return true}
function dropItem(id,x,y,n=1){if(!ITEMS[id])return;const p=freeSpot(x,y);bag.drops.push({...p,id,n,uid:++bag.serial})}
function dropEnemyLoot(e){if(e.looted)return;e.looted=true;if(isGod(e)){dropItem(GODS[e.type].loot,e.x,e.y);dropItem('tonic',e.x+.3,e.y+.3,3);return}if(world.area!=='surface'){dropItem(e.type==='warden'?'ashseal':e.type==='sentinel'?'salt':'tonic',e.x,e.y);return}const id=e.type==='pilgrim'?(e.id===0?'pilgrim':'thorn'):e.type==='crawler'?(e.id===2?'hide':'salt'):e.type==='hanged'?'marrow':'veil';dropItem(id,e.x,e.y);if(e.type==='pilgrim'||e.type==='mother')dropItem('tonic',e.x+.35,e.y+.35)}
function siteReward(i){const id=['bell','salt','eye','tonic'][i];dropItem(id,sites[i].x,sites[i].y)}
function nearestLoot(){return bag.drops.filter(d=>dist(d,player)<=1.65&&clearLine(player,d)).sort((a,b)=>dist(a,player)-dist(b,player)||a.uid-b.uid)[0]}
function pickupLoot(){if(mode!=='play')return false;const d=nearestLoot();if(!d)return false;addItem(d.id,d.n);bag.drops=bag.drops.filter(x=>x.uid!==d.uid);notice='Recolhido: '+ITEMS[d.id].name+(d.n>1?' ×'+d.n:'');noticeTime=4;tone(260);combatHud();return true}
function applyGear(){const s=gearStats();combat.hp=Math.min(combat.hp,s.hp);combat.stamina=Math.min(combat.stamina,s.sp);combatHud();renderInventory()}
function equipItem(id){if(mode!=='inventory'||!bag.items[id]||!ITEMS[id]||ITEMS[id].slot==='consumable')return false;const slot=ITEMS[id].slot;bag.gear[slot]=id;applyGear();return true}
function unequipRelic(){if(mode!=='inventory'||!bag.gear.relic)return false;bag.gear.relic=null;applyGear();return true}
function useItem(id){if(!['play','inventory'].includes(mode)||!bag.items[id])return false;const it=ITEMS[id],s=gearStats();if(it.slot!=='consumable')return false;if(it.heal){if(combat.hp>=s.hp)return false;combat.hp=Math.min(s.hp,combat.hp+it.heal)}else if(it.restore){if(combat.stamina>=s.sp)return false;combat.stamina=Math.min(s.sp,combat.stamina+it.restore)}else return false;bag.items[id]--;if(!bag.items[id])delete bag.items[id];combatHud();if(mode==='inventory')renderInventory();else{notice=it.name+' utilizado.';noticeTime=3;tone(190)}return true}
function drawLoot(){for(const d of bag.drops){const p=project(d.x,d.y),c=RARITY[ITEMS[d.id].rarity];if(p.x<-30||p.x>W+30||p.y<-40||p.y>H+30)continue;ellipse(p.x,p.y,9,4,'#0e0c10');line(p.x,p.y-2,p.x,p.y-19,c,1.3);const y=p.y-16+Math.sin(clock*2+d.uid)*3;path([[p.x,y-5],[p.x+5,y],[p.x,y+5],[p.x-5,y]],c,'#302934');}}
function makeNode(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function renderInventory(){
 const s=gearStats();$('bagStats').textContent='Vida '+Math.ceil(combat.hp)+'/'+s.hp+' · Vigor '+Math.floor(combat.stamina)+'/'+s.sp+' · Dano '+Math.round(24*s.damage)+' / '+Math.round(48*s.damage)+' · Dano recebido '+Math.round(s.incoming*100)+'% · Regeneração '+Math.round(s.regen*100)+'%';
 const slots=$('bagSlots');slots.replaceChildren();for(const [slot,label] of [['weapon','Arma'],['armor','Armadura'],['relic','Relíquia']]){const id=bag.gear[slot],b=makeNode('button',label+': '+(id?ITEMS[id].name:'Vazia'),'slot');b.type='button';if(id)b.onclick=()=>{bag.selected=id;renderInventory()};else b.disabled=true;slots.append(b)}
 const list=$('bagList');list.replaceChildren();for(const [id,n] of Object.entries(bag.items)){const it=ITEMS[id];const b=makeNode('button',it.icon+' '+it.name+' ×'+n+(Object.values(bag.gear).includes(id)?' • equipada':''),'item');b.type='button';b.style.color=RARITY[it.rarity];b.setAttribute('aria-pressed',String(bag.selected===id));b.onclick=()=>{bag.selected=id;renderInventory()};list.append(b)}
 if(!bag.items[bag.selected])bag.selected=null;
 const panel=$('bagDetail');panel.replaceChildren();
 if(!bag.selected){panel.append(makeNode('p','Selecione um objeto. Nem toda dádiva é uma bênção.'));return}
 const id=bag.selected,it=ITEMS[id],title=makeNode('h3',it.name);title.style.color=RARITY[it.rarity];panel.append(title,makeNode('p',it.rarity),makeNode('p',it.desc));
 const equipped=Object.values(bag.gear).includes(id),btn=makeNode('button',it.slot==='consumable'?'Consumir':equipped?(it.slot==='relic'?'Remover relíquia':'Equipado'):'Equipar');btn.type='button';
 btn.disabled=(equipped&&it.slot!=='relic')||(it.heal&&combat.hp>=s.hp)||(it.restore&&combat.stamina>=s.sp);btn.onclick=()=>it.slot==='consumable'?useItem(id):equipped?unequipRelic():equipItem(id);panel.append(btn)
}
