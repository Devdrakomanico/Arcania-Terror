
'use strict';
const DOCUMENTS=[
 {id:'origin',name:'A primeira lembrança',where:'Coração do Altar',area:'heart',x:7.5,y:6.5,text:'Eu era o escriba do primeiro rito. Copiei os nomes dos mortos para o altar e, por fim, o meu próprio. O viajante que retorna não é o corpo original: é a lembrança que se recusou a desaparecer. O último guardião nasceu daquilo que deixei para trás.'},
 {id:'faith',name:'O primeiro juramento',where:'Santuário do Santo Oco',area:'hollow',x:7.5,y:7.5,text:'O santo não era um deus. Era o primeiro homem a entregar seu nome ao altar. A fé dos outros sustentou sua máscara.'},
 {id:'memory',name:'O ventre das lembranças',where:'Ventre do Vazio',area:'voidhall',x:17.5,y:7.5,text:'A Mãe recebeu as lembranças que ninguém queria carregar. Depois começou a desejar as que ainda pertenciam aos vivos.'},
 {id:'crown',name:'Decreto do rei sem nome',where:'Trono dos Esquecidos',area:'throne',x:7.5,y:7.5,text:'Ordenei que o altar me devolvesse à vida. Ele obedeceu, mas cada retorno deixou algo de mim para trás. O último decreto ordena que o ciclo termine. Não sei se fui eu quem o escreveu.'},
 {id:'site0',name:'A última badalada',where:'Sino da vila',text:'Registro do sineiro, dia 17. O sino tocou treze vezes. A décima terceira não veio da torre, mas debaixo da terra. Na manhã seguinte, os nomes dos sinos desapareceram dos livros.'},
 {id:'site1',name:'Livro dos sepultados',where:'Sepultura vazia',text:'Sete sepulturas, sete nomes riscados. A última inscrição é a minha, escrita com uma caligrafia que reconheço, embora não me lembre de fazê-la.'},
 {id:'site2',name:'O selo de Arcania',where:'Capela',text:'Os quatro testemunhos abrem o selo. Não rezem ao que responde do outro lado. Nós o chamamos de santo antes de descobrirmos que ele aprendia a imitar nossas vozes.'},
 {id:'site3',name:'Carta dos ausentes',where:'Casa abandonada',text:'Querido viajante, deixei a mesa pronta. Não sei seu rosto, mas sonhei que chegaria. Se encontrar esta carta, não aceite a primeira lembrança que lhe devolverem.'},
 {id:'child',name:'O desenho sem rosto',where:'O Esquecido',text:'Um desenho de quatro pessoas junto a um altar. A quinta figura foi desenhada sobre o espaço vazio. Usa o mesmo manto do viajante.'},
 {id:'bones',name:'Inventário dos ossos',where:'Catacumbas',area:'catacomb',x:9.5,y:8.5,text:'Os acólitos catalogavam ossos e nomes. Quando as caixas começaram a sussurrar, trocaram os nomes por números. Restou apenas um número sem caixa: o do peregrino que voltou.'},
 {id:'saints',name:'Confissão do falso santo',where:'Cripta',area:'crypt',x:6.5,y:6.5,text:'Não havia milagre. O rito fazia cópias de lembranças, e cada cópia exigia outra vida. O altar guardava o que o corpo esquecia. Foi assim que a vila aprendeu a sobreviver à própria morte.'},
 {id:'rite',name:'A página que não deveria existir',where:'Câmara do Sacrifício',area:'sacrifice',x:16.5,y:6.5,text:'O Guardião vigia a última porta. Aquele que desceu ontem deixou o mesmo nome que aquele que desceu hoje. Se você chegou até aqui, talvez não seja a primeira vez. A tinta ainda está fresca.'}
];
const CREATURE_LORE={
 echoheart:'A primeira cópia do escriba. Alterna anéis de memória e círculos marcados; os ataques em área também drenam lucidez.',
 saint:'Três fases. O Santo marca círculos no chão; afaste-se dos selos antes que sejam ativados.',
 voidmother:'Marca sua posição com poços de memória; o aviso fixa o alvo, permitindo sair da área. Atingido, você perde lucidez.',
 king:'O Rei traça um corredor de ataque. Saia lateralmente da faixa antes da investida.',
 pilgrim:'Uma promessa de peregrinação que sobreviveu ao rosto. Aproxima-se e prepara golpes de curta distância.',
 crawler:'O corpo desaprendeu a andar. Observe a preparação da investida e esquive para o lado.',
 hanged:'Aparentemente inerte, desperta ao perceber uma presença. Seus golpes são lentos e pesados.',
 mother:'Imita conforto e proteção. A transformação antecede a perseguição.',
 acolyte:'Fragmentos de ossos reunidos por um rito. Rápido e menos resistente que a sentinela.',
 sentinel:'Uma armadura que não conhece o fim da vigília. Espere sua recuperação para contra-atacar.',
 warden:'Protege o selo da câmara. Abaixo de metade da vida, seus pulsos em área tornam-se mais frequentes e perigosos.',
 observer:'Uma silhueta sem intenção de combate. Desaparece por proximidade ou após alguns segundos.'
};
const journal={docs:new Set(),seen:new Set(),slain:new Set(),claimed:new Set(),tab:'quests',selected:null};
function resetJournal(){journal.docs.clear();journal.seen.clear();journal.slain.clear();journal.claimed.clear();journal.tab='quests';journal.selected=null}
function discoverDocument(id){if(!DOCUMENTS.some(d=>d.id===id)||journal.docs.has(id))return false;journal.docs.add(id);return true}
function recordCreature(id,killed=false){if(!Object.hasOwn(CREATURE_LORE,id))return false;journal.seen.add(id);if(killed&&id!=='observer')journal.slain.add(id);return true}
function defeatedArea(id){const list=world.area===id?enemies:world.states[id]?.enemies;return !!list&&list.length>0&&list.every(e=>e.hp===0)}
const QUESTS=[
 {id:'lastRite',name:'O Último Ritual',desc:'Derrote a primeira lembrança e escolha o destino do altar.',progress:()=>ritual.choice?'Ritual concluído':defeatedArea('heart')?'Escolha pendente':'O Primeiro Despertar ainda vigia',done:()=>!!ritual.choice,reward:100},
 {id:'gods',name:'Os Deuses Apodrecidos',desc:'Derrote o Santo Oco, a Mãe do Vazio e o Rei Esquecido.',progress:()=>['hollow','voidhall','throne'].filter(defeatedArea).length+' / 3 deuses',done:()=>['hollow','voidhall','throne'].every(defeatedArea),reward:100},
 {id:'godpages',name:'Os nomes dos deuses',desc:'Encontre os três documentos dos novos santuários.',progress:()=>['faith','memory','crown'].filter(id=>journal.docs.has(id)).length+' / 3 documentos',done:()=>['faith','memory','crown'].every(id=>journal.docs.has(id)),reward:45},
 {id:'echo',name:'Ecos da vila',desc:'Investigue os quatro vestígios da superfície.',progress:()=>visited.size+' / 4 vestígios',done:()=>visited.size===4,reward:20},
 {id:'descent',name:'Os santos debaixo da terra',desc:'Rompa os selos das Catacumbas e da Cripta.',progress:()=>Number(defeatedArea('catacomb'))+Number(defeatedArea('crypt'))+' / 2 masmorras',done:()=>defeatedArea('catacomb')&&defeatedArea('crypt'),reward:35},
 {id:'guardian',name:'A vigília do Guardião',desc:'Derrote o Guardião do Sacrifício.',progress:()=>defeatedArea('sacrifice')?'Guardião derrotado':'Guardião ainda vigia',done:()=>defeatedArea('sacrifice'),reward:50},
 {id:'pages',name:'O Grimório dos Mortos',desc:'Reúna as oito páginas espalhadas por Arcania.',progress:()=>DOCUMENTS.filter(d=>!['faith','memory','crown','origin'].includes(d.id)&&journal.docs.has(d.id)).length+' / 8 documentos',done:()=>DOCUMENTS.filter(d=>!['faith','memory','crown','origin'].includes(d.id)).every(d=>journal.docs.has(d.id)),reward:30}
];
function claimQuest(id){const q=QUESTS.find(q=>q.id===id);if(!q||!activeRole('keeper')||!q.done()||journal.claimed.has(id))return false;journal.claimed.add(id);village.coins+=q.reward;village.status='Relato registrado: '+q.name+' · +'+q.reward+' óbolos';combatHud();renderVillage();return true}
function surfaceObjective(){if(visited.size<4)return 'Investigue os quatro vestígios.';if(!defeatedArea('sacrifice'))return 'Desça pela capela e investigue o selo.';if(!defeatedArea('throne'))return 'Explore os santuários além da Câmara do Sacrifício.';if(!ritual.choice)return 'Encontre o Coração do Altar e conclua o ritual.';if(QUESTS.some(q=>q.done()&&!journal.claimed.has(q.id)))return 'Relate suas descobertas à Guardiã.';return journal.docs.size<DOCUMENTS.length?'Procure as páginas que faltam.':'O grimório está completo. O selo ainda sussurra.'}
function storyDialogue(n){if(n.id==='keeper'){if(ritual.choice)return 'A última página foi escrita. O que resta agora é sua escolha.';if(defeatedArea('throne'))return 'Três coroas caíram, mas o altar ainda respira. Resta decidir o que faremos com o ciclo.';if(defeatedArea('sacrifice'))return 'Você voltou. A última vez que ouvi esse relato, sua voz era exatamente a mesma. O altar guarda mais que seu repouso.';if(visited.size===4)return 'Quatro testemunhos, uma porta. O que está sob a capela conhece o caminho de volta.'}
 if(n.id==='merchant'&&journal.docs.has('saints'))return 'Lembranças à venda? Não trabalho com esse tipo de mercadoria. Pelo menos, não mais.';if(n.id==='smith'&&defeatedArea('catacomb'))return 'Você trouxe o cheiro do ossuário. O aço pode cortar carne, mas lembranças são outra história.';if(n.id==='child'&&journal.docs.has('rite'))return 'Eu sabia que você voltaria. Só não sabia qual de vocês.';return n.text}
function nearDocument(){return DOCUMENTS.find(d=>d.area===world.area&&!journal.docs.has(d.id)&&dist(player,d)<=1.3&&clearLine(player,d))}
function readNearbyDocument(){const d=nearDocument();if(!d||combat.attack||combat.dodge)return false;discoverDocument(d.id);journal.tab='docs';journal.selected=d.id;setMode('journal');return true}
function drawDocuments(){for(const d of DOCUMENTS){if(d.area!==world.area||journal.docs.has(d.id))continue;const p=project(d.x,d.y);if(p.x<-30||p.x>W+30||p.y<-30||p.y>H+30)continue;ellipse(p.x,p.y,8,4,'#0d0c12');path([[p.x-8,p.y-5],[p.x+3,p.y-10],[p.x+9,p.y-3],[p.x-2,p.y+3]],'#bdab85','#55443b');line(p.x-3,p.y-5,p.x+3,p.y-7,'#655447',1)}}
function exportJournal(){return {docs:[...journal.docs],seen:[...journal.seen],slain:[...journal.slain],claimed:[...journal.claimed]}}
function validJournal(s){if(!s||typeof s!=='object')return false;const allowed={docs:DOCUMENTS.map(d=>d.id),seen:Object.keys(CREATURE_LORE),slain:Object.keys(CREATURE_LORE).filter(k=>k!=='observer'),claimed:QUESTS.map(q=>q.id)};return Object.entries(allowed).every(([k,a])=>Array.isArray(s[k])&&s[k].length<=a.length&&new Set(s[k]).size===s[k].length&&s[k].every(v=>a.includes(v)))&&s.slain.every(id=>s.seen.includes(id))}
function importJournal(s){resetJournal();if(s.version>=3&&validJournal(s.journal))for(const [k,v] of Object.entries(s.journal)){if(['docs','seen','slain','claimed'].includes(k))v.forEach(id=>journal[k].add(id))}
 // Reconstruct known discoveries from older checkpoints, without giving unearned pages.
 for(const i of s.visited)discoverDocument('site'+i);if(s.talked.includes('child'))discoverDocument('child');
 for(const e of enemies)if(e.hp===0)recordCreature(e.type,true);for(const id of Object.keys(WORLD_MAPS))for(const e of world.states[id]?.enemies||[])if(e.hp===0)recordCreature(e.type,true)
}
function renderJournal(){
 $('journalCount').textContent=journal.docs.size+' / '+DOCUMENTS.length+' documentos · '+journal.seen.size+' / '+Object.keys(CREATURE_LORE).length+' criaturas registradas';
 const tabs=$('journalTabs'),list=$('journalList'),detail=$('journalDetail');tabs.replaceChildren();list.replaceChildren();detail.replaceChildren();
 for(const [id,label] of [['quests','Missões'],['docs','Documentos'],['beasts','Bestiário']]){const b=makeNode('button',label);b.type='button';b.setAttribute('aria-pressed',String(journal.tab===id));b.onclick=()=>{journal.tab=id;journal.selected=null;renderJournal()};tabs.append(b)}
 const entries=journal.tab==='quests'?QUESTS.map(q=>({id:q.id,name:q.name,status:journal.claimed.has(q.id)?'Relatada':q.done()?'Pronta para relatar':'Em andamento',desc:q.desc+' '+q.progress()+'. Recompensa: '+q.reward+' óbolos na Guardiã.'})):journal.tab==='docs'?DOCUMENTS.map(d=>({id:d.id,name:journal.docs.has(d.id)?d.name:'Página desconhecida',status:d.where,desc:journal.docs.has(d.id)?d.text:'Ainda não encontrada.',locked:!journal.docs.has(d.id)})):Object.entries(CREATURE_LORE).map(([id,desc])=>({id,name:journal.seen.has(id)?(BESTIARY[id]?.name||'O Observador'):'Criatura desconhecida',status:journal.slain.has(id)?'Derrotada':journal.seen.has(id)?'Avistada':'Não registrada',desc:journal.seen.has(id)?desc:'Aproxime-se ou enfrente a criatura para registrá-la.',locked:!journal.seen.has(id)}));
 if(!entries.some(e=>e.id===journal.selected))journal.selected=entries[0]?.id||null;
 for(const e of entries){const b=makeNode('button',e.name+' · '+e.status);b.type='button';b.setAttribute('aria-pressed',String(journal.selected===e.id));b.onclick=()=>{journal.selected=e.id;renderJournal()};list.append(b)}
 const e=entries.find(e=>e.id===journal.selected);if(e){detail.append(makeNode('h3',e.name),makeNode('p',e.status,'journalStatus'),makeNode('p',e.desc))}
}
