# ARCANIA: TERROR

V0.1 — O Despertar da Escuridão. Protótipo de RPG de ação isométrico e terror psicológico, em PT-BR. Sem dependências externas.

## Executar
Abra `index.html` após baixar o repositório, ou execute `python -m http.server 8000` na raiz e acesse `http://localhost:8000`.

## Controles
WASD / setas: mover; Shift: correr; E: investigar; Esc: pausar. Som ambiente opcional no menu de pausa. Encontre quatro vestígios na vila.

## Arquitetura
- `index.html`: interface e estados de tela.
- `style.css`: identidade visual responsiva.
- `game.js`: mapa determinístico, projeção isométrica, colisões, câmera, renderização, iluminação, áudio e interação.

## Limites da V0.1
Arte procedural provisória; combate, inimigos ativos, inventário e salvamento ainda não implementados. Teclado necessário. Não há acesso ao dispositivo, sustos externos ou coleta de dados.

Próximo bloco: V0.2 — A Carne e o Aço (combate, esquiva, primeiro inimigo).
