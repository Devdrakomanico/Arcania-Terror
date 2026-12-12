# ARCANIA: TERROR

V0.2 — A Carne e o Aço. Protótipo de RPG de ação isométrico e terror psicológico, em PT-BR. Sem dependências externas.

## Executar
Abra `index.html` após baixar o repositório, ou execute `python -m http.server 8000` na raiz e acesse `http://localhost:8000`.

## Controles
WASD / setas: mover; Shift: correr; E: investigar; Esc: pausar; J / clique esquerdo: ataque leve; K / clique direito: ataque pesado; Espaço: esquiva. Mouse aponta a direção do ataque. Som ambiente opcional no menu de pausa. Encontre quatro vestígios na vila.

## Arquitetura
- `index.html`: interface e estados de tela.
- `style.css`: identidade visual responsiva.
- `game.js`: mapa determinístico, projeção isométrica, colisões, câmera, renderização, iluminação, áudio e interação.

## Combate V0.2
Três Peregrinos Sem Rosto; ataques com custo de vigor, direção, preparação e recuperação; esquiva com invulnerabilidade breve; inimigos com perseguição, aviso de ataque e navegação por obstáculos; morte e reinício completo. O modo de pausa congela combate. Efeitos de câmera reduzidos com preferência de movimento reduzido.

## Limites da V0.2
Arte procedural provisória; inventário, classes e salvamento persistente ainda não implementados. Teclado necessário. Não há acesso ao dispositivo, sustos externos ou coleta de dados.

Próximo bloco: V0.3 — Os Habitantes do Pesadelo.
