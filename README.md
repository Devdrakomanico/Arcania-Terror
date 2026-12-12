# ARCANIA: TERROR

V0.4 — Relíquias dos Condenados. Protótipo de RPG de ação isométrico e terror psicológico, em PT-BR. Sem dependências externas.

## Executar
Abra `index.html` após baixar o repositório, ou execute `python -m http.server 8000` na raiz e acesse `http://localhost:8000`.

## Controles
WASD / setas: mover; Shift: correr; E: investigar; Esc: pausar; J / clique esquerdo: ataque leve; K / clique direito: ataque pesado; Espaço: esquiva. Mouse aponta a direção do ataque. I: inventário (pausa o jogo); Q: usar frasco; E: recolher loot ou investigar. Som ambiente opcional no menu de pausa. Encontre quatro vestígios na vila.

## Arquitetura
- `index.html`: interface e estados de tela.
- `style.css`: identidade visual responsiva.
- `game.js`: mapa determinístico, projeção isométrica, colisões, câmera, renderização, iluminação, áudio e interação.

## Combate
Seis criaturas hostis de quatro tipos; ataques com custo de vigor, direção, preparação e recuperação; esquiva com invulnerabilidade breve; inimigos com perseguição, aviso de ataque e navegação por obstáculos; morte e reinício completo. O modo de pausa congela combate. Efeitos de câmera reduzidos com preferência de movimento reduzido.

## Bestiário e eventos V0.3
- `nightmares.js`: quatro arquétipos de IA, seis criaturas com spawns seguros, aparição não hostil do Observador, sino e presságios temporizados, áudio estéreo posicional com fallback mono.
- Rastejante investe após aviso; Enforcado desperta por proximidade; Falsa Madre revela sua natureza; Peregrinos perseguem.
- Observador desaparece por proximidade ou tempo, não conta como inimigo. Eventos atmosféricos não causam dano e só avançam em jogo.

## V0.4 — Inventário e loot
`inventory.js`: 11 tipos de itens, quatro raridades, arma/armadura/relíquia, dois consumíveis, loot garantido por inimigo e por primeira investigação de vestígio. Equipamentos modificam vida e vigor máximos, dano, custo, mitigação e regeneração. Troca de equipamento não cura. A bolsa pausa o mundo. Loot tem prioridade sobre investigação quando próximo e visível. Progresso reinicia na morte/nova partida.

## Limites da V0.4
Arte procedural provisória; classes e salvamento persistente ainda não implementados. Teclado necessário. Não há acesso ao dispositivo, sustos externos ou coleta de dados.

Próximo bloco: V0.5 — A Vila dos Esquecidos.
