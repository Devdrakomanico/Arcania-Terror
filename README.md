# ARCANIA: TERROR

V1.0 — O Pesadelo Está Vivo. RPG de RPG de ação isométrico e terror psicológico, em PT-BR. Sem dependências externas.

## Executar
Abra `index.html` após baixar o repositório, ou execute `python -m http.server 8000` na raiz e acesse `http://localhost:8000`.

## Controles
WASD / setas: mover; Shift: correr; E: investigar; Esc: pausar; J / clique esquerdo: ataque leve; K / clique direito: ataque pesado; Espaço: esquiva. Mouse aponta a direção do ataque. I: inventário (pausa o jogo); L: grimório (pausa o jogo); Q: usar frasco; E: recolher loot ou investigar. Som ambiente opcional no menu de pausa. Encontre quatro vestígios na vila.

## Arquitetura
- `index.html`: interface e estados de tela.
- `style.css`: identidade visual responsiva.
- `game.js`: mapa determinístico, projeção isométrica, colisões, câmera, renderização, iluminação, áudio e interação.

## Combate
Seis criaturas hostis de quatro tipos; ataques com custo de vigor, direção, preparação e recuperação; esquiva com invulnerabilidade breve; inimigos com perseguição, aviso de ataque e navegação por obstáculos; morte e retorno ao último repouso (ou reinício se não houver registro). O modo de pausa congela combate. Efeitos de câmera reduzidos com preferência de movimento reduzido.

## Bestiário e eventos V0.3
- `nightmares.js`: quatro arquétipos de IA, seis criaturas com spawns seguros, aparição não hostil do Observador, sino e presságios temporizados, áudio estéreo posicional com fallback mono.
- Rastejante investe após aviso; Enforcado desperta por proximidade; Falsa Madre revela sua natureza; Peregrinos perseguem.
- Observador desaparece por proximidade ou tempo, não conta como inimigo. Eventos atmosféricos não causam dano e só avançam em jogo.

## V0.4 — Inventário e loot
`inventory.js`: 11 tipos de itens, quatro raridades, arma/armadura/relíquia, dois consumíveis, loot garantido por inimigo e por primeira investigação de vestígio. Equipamentos modificam vida e vigor máximos, dano, custo, mitigação e regeneração. Troca de equipamento não cura. A bolsa pausa o mundo. Loot tem prioridade sobre investigação quando próximo e visível. Nova partida reinicia o progresso em memória; o último repouso gravado permanece até ser substituído no altar.

## V0.5 — Refúgio dos Esquecidos
`village.js`: zona segura ao sul (y >= 19), quatro NPCs, óbolos, compra/venda, reforço de armas até +2, segredo único e altar. Pressione E perto de um NPC. O altar cura e salva um checkpoint versionado em localStorage; o menu e a tela de morte restauram o último repouso. Progresso após o repouso pode ser perdido. O save é local ao navegador/origem, sem nuvem; se o armazenamento estiver bloqueado, o jogo informa a falha. Arquivos antigos não têm save para migrar.

## V0.6 — Masmorras
`dungeons.js`: três mapas conectados pela capela, após os quatro vestígios. E para atravessar portais, voltar ou investigar relicários. As duas primeiras passagens descendentes exigem eliminar os inimigos locais. Armadilhas cíclicas com aviso; Acólito, Sentinela e Guardião com ataque em área e segunda fase. Três novos equipamentos; relicários únicos. Retorne ao altar para gravar. Checkpoint v2 mantém inimigos mortos, relicários e loot de cada masmorra; inimigos vivos retornam com vida cheia após recarregar. Registros v1 continuam válidos.

## V0.7 — Narrativa e grimório
`journal.js`: quatro missões com progresso derivado do mundo, recompensa única na Guardiã, oito documentos (quatro vestígios, diálogo do Esquecido, três páginas subterrâneas), oito registros de bestiário por encontro ou derrota, diálogos reativos. L abre o diário; E lê páginas próximas. Checkpoint v3 preserva documentos, registros e recompensas; v1/v2 continuam válidos, com reconstrução das descobertas comprováveis. O grimório pausa o jogo. A narrativa sugere um ciclo de memórias e despertares, sem ainda encerrar a história.

## V0.8 — Lucidez e alucinações
`madness.js`: recurso fictício de lucidez de 0 a 100, quatro estados, desgaste por escuridão, ameaças próximas, dano, Observador e relíquias amaldiçoadas. Luz e refúgio recuperam lucidez; altar restaura totalmente. Aparições não causam dano, não entram no bestiário e não afetam colisão, loot ou controles. Um evento raro pode ocorrer abaixo de 25 de lucidez; sua ocorrência é registrada no save v4. Efeitos visuais reduzidos disponíveis no menu e pausa, respeitando a preferência de movimento reduzido do sistema. Mantém mensagens e mecânicas, remove fantasmas decorativos, variações novas de luz, vinheta e tremor de combate. Sem flashes rápidos ou interferência fora do jogo. Checkpoints v1–v3 continuam válidos.

## V0.9 — Áudio dinâmico
`audio.js`: trilha procedural original via Web Audio, sete perfis (refúgio, superfície, três masmorras, combate e chefe), texturas de coro sintetizado, ruído filtrado, sino, sussurros não verbais, passos dependentes de distância percorrida e superfície, batimentos abaixo de 55 de lucidez e efeitos de combate. Quatro volumes independentes e mute persistidos em localStorage à parte do checkpoint v4. Áudio inicia após gesto de jogo; pausa, menus e mute silenciam e encerram vozes. Limite de 48 vozes simultâneas, limpeza de nós após reprodução, ruído compartilhado e compressor de saída. Sem arquivos externos. Use volume confortável. Sons sintetizados não são gravações de vozes humanas.

### Revisão de estabilidade V0.9.1
A retomada após pausa ou interrupção do navegador reativa o contexto de áudio quando necessário, sem iniciar um segundo contexto enquanto o anterior estiver ativo. Se o contexto for fechado, ele é recriado no próximo gesto de entrada no jogo. O agendamento sonoro é interrompido enquanto o contexto não estiver em execução. A preferência de mute impede inicialização até o jogador reativar o som.

## V0.10 — Os Deuses Apodrecidos
`gods.js`: três santuários após o Guardião, três chefes com três fases (limiares 66% e 33%), selos circulares do Santo, poços que drenam lucidez da Mãe e faixa de ataque do Rei. Avisos no chão antecedem os especiais, que não são cancelados por golpes comuns. Introduções textuais e efeitos procedurais, três itens lendários, três documentos, duas missões novas e seis perfis sonoros (três ambientes e três chefes). A missão original das oito páginas continua separada. Checkpoint v5 registra os novos mapas e aceita v1–v4. Retorne ao altar para gravar. A derrota do Rei prepara o ritual final, ainda não implementado.

## V0.11 — O Último Ritual
`ritual.js`: Coração do Altar após o Rei, chefe O Primeiro Despertar (650 HP) com três fases, anéis e círculos alternados, revelação do escriba, três finais (dois livres e um secreto com os 12 documentos), epílogos em páginas e créditos. A galeria de finais é persistida separadamente em localStorage; a escolha da campanha é gravada no altar do refúgio no checkpoint v6. O retorno após os créditos é um epílogo jogável; a escolha não pode ser repetida no mesmo despertar salvo. Checkpoints v1–v5 continuam válidos. Pode revisitar áreas para coletar páginas antes de escolher. O documento de origem também é revelado ao examinar o altar original.

## V1.0 — O Pesadelo Está Vivo
Acabamento: aparência de equipamento, detalhes de terreno, rastros de esquiva, números de dano, avisos visíveis após iluminação, apresentação dos chefes, menu e HUD revistos, guia de controles e três dificuldades. História: dano recebido ×0,65, regeneração ×1,30; Pesadelo: ×1; Condenado: dano recebido ×1,25, regeneração ×0,85. A dificuldade é uma preferência local, não altera checkpoint v6. Validação antes de sobrescrever checkpoint, correção da invulnerabilidade e da contagem de morte. Compatibilidade v1–v6.

## Publicação
Jogo estático sem dependências; publique a raiz em host HTTP estático ou GitHub Pages (main, /). Prefira servidor HTTP local; armazenamento em file:// depende do navegador. Execute `node tests/smoke.cjs` para testes com DOM/Canvas simulados. Antes de divulgar, teste em Chrome/Firefox, incluindo áudio, desempenho e campanha manual.

## Limites da V1.0
Arte e áudio procedurais; sem classes separadas ou multiplayer. Testes manuais de navegador e dificuldade pendentes. Teclado necessário. Não há acesso ao dispositivo, sustos externos ou coleta de dados.

Campanha completa: 8 mapas, 5 chefes incluindo minichefe, 3 finais, 12 documentos e 7 missões. Drakomanico Games.
