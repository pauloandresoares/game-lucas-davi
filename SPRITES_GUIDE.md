# Guia de Criação de Sprites — Lucas & Davi Bros

## Como o sistema funciona hoje

O jogo gera todos os sprites **em tempo de execução**, sem arquivos de imagem externos. O fluxo é:

```
Matriz ASCII (texto)  →  drawStrMatrix()  →  Atlas 1024×1024  →  extract()  →  Sprites.images["nome"]
```

### O atlas de sprites

`Sprites.canvas` é um canvas de **1024×1024 px** onde tudo é pintado antes do jogo começar.

- **Lucas** ocupa a metade esquerda (cols 0–511), 2 linhas de 48px (96px de altura total)
- **Davi** ocupa a metade direita (cols 512–1023), mesma altura
- **Inimigos/tiles/itens** ficam abaixo de `nextSpriteRowY = 96`

Cada frame é colocado em slots de **48×48 px**, organizados em grade:

```
slot 0   = cx=0,   cy=0
slot 1   = cx=48,  cy=0
slot 2   = cx=96,  cy=0
...
slot 10  = cx=0,   cy=48   (começa 2ª linha)
```

---

## Método atual: matrizes ASCII

### Como funciona `drawStrMatrix()`

```js
drawStrMatrix(matrixStr, palette, startX, startY, scale=1)
```

- `matrixStr` — array de strings, cada char = 1 pixel
- `palette` — mapa de `char → cor hex`
- `scale=2` — cada char vira um bloco de 2×2 px no atlas

### A paleta de Lucas

| Char | Cor hex   | Onde aparece         |
|------|-----------|----------------------|
| `H`  | `#222222` | Cabelo preto         |
| `1`  | `#111111` | Contorno/outline     |
| `2`  | `#de435a` | Roupa vermelha escura|
| `3`  | `#ff5e75` | Roupa vermelha clara |
| `5`  | `#ffdbac` | Pele                 |
| `6`  | `#24375e` | Calça azul escura    |
| `7`  | `#3a66b8` | Jaqueta azul         |
| `8`  | `#57331c` | Bota marrom          |
| `A`  | `#e3ae3b` | Fivela dourada       |
| `B`  | `#ffffff` | Branco (olhos)       |
| ` ` ou `0` | transparente | vazio        |

### A paleta de Davi

Mesma estrutura, mas:
- `C` = `#1a3359` — aba do boné azul escuro
- `2` = `#24375e` — roupa azul escura
- `7` = `#3a66b8` — roupa azul

### Tamanho das matrizes

| Personagem | Largura | Altura | Resultado final |
|------------|---------|--------|-----------------|
| Lucas      | 24 chars | 20 linhas | 48×40 px (extraído como 48×48) |
| Davi       | 24 chars | 18 linhas | 48×36 px (extraído como 48×48) |

> **Importante:** todas as linhas de uma mesma matriz devem ter exatamente **24 caracteres**. Se uma linha tiver 23 ou 25, o sprite vai ficar torto.

### Como verificar o tamanho de uma linha

```js
"       112222222211     ".length  // deve ser 24
```

---

## Sistema de coordenadas visual

O sprite é desenhado com o **pé do personagem** como ponto de ancoragem (`ctx.translate` no centro-base do hitbox). O `spriteOffsetY` compensa a altura:

```js
// entities.js — Player.draw()
const spriteOffsetY = this.charType === 'lucas' ? -38 : -36;
ctx.drawImage(img, -24, spriteOffsetY);
```

Isso significa que o sprite de Lucas é posicionado **38 px acima** e **24 px à esquerda** do ponto de ancoragem.

---

## Frames disponíveis e seus nomes

### Lucas (`player_*`)

| Nome            | Uso no jogo                        |
|-----------------|------------------------------------|
| `player_idle1–4`  | Animação parada (loop)           |
| `player_walk1–8`  | Ciclo de caminhada (8 frames)    |
| `player_jump1`    | Subindo no pulo                  |
| `player_fall1`    | Caindo                           |
| `player_punch1`   | Soco — início                    |
| `player_punch2`   | Soco — extensão total            |
| `player_punch3`   | Soco — retorno                   |

### Davi (`davi_*`)

Mesmos nomes com prefixo `davi_`.

---

## Método recomendado: Piskel + base64

Para sprites de qualidade, use uma ferramenta visual em vez de editar strings de texto.

### Passo a passo com Piskel (grátis, online)

**1. Acesse [piskelapp.com](https://www.piskelapp.com/)**

**2. Configure o canvas**
- `New Piskel` → defina **48×48 px** (ou **64×64** para mais detalhe)
- Ative a grade: `View → Show grid`

**3. Desenhe o sprite**
- Use a paleta de cores do personagem (copie os hexadecimais da tabela acima)
- Crie cada frame de animação como um "frame" separado no Piskel
- Para o ciclo de caminhada, crie 4 frames distintos

**4. Exporte como PNG**
- `Export → PNG` → marque "Download all frames as a spritesheet"
- OU exporte frame a frame: `Export → PNG` → `One PNG per frame`

**5. Converta para base64**

No terminal:
```bash
base64 -w 0 meu_sprite_idle.png
```

Ou no Node.js:
```js
const fs = require('fs');
const data = fs.readFileSync('meu_sprite_idle.png');
console.log('data:image/png;base64,' + data.toString('base64'));
```

**6. Carregue no jogo**

Em `sprites.js`, dentro de `init()`, adicione uma função como:

```js
loadExternalFrame: function(base64src, name) {
    const img = new Image();
    img.src = base64src;
    this.images[name] = img;
},
```

E chame:
```js
this.loadExternalFrame('data:image/png;base64,iVBOR...', 'player_idle1');
```

Isso sobrescreve o frame gerado proceduralmente com sua versão desenhada.

---

## Aumentar o tamanho dos sprites (recomendado)

O maior ganho visual vem de mudar de **48×48 → 64×64 px**. As mudanças necessárias seriam:

### Em `sprites.js`

```js
// Mudar escala de extração
this.extract(cx, cy, 64, 64, name);  // era 48, 48

// Slots de 64px em vez de 48px
let cx = (index % 8) * 64;           // era (index % 10) * 48
let cy = Math.floor(index / 8) * 64; // era Math.floor(index / 10) * 48

// Matrizes passam de 24×20 para 32×32 chars
// scale=2 ainda → 64×64 px no atlas
```

### Em `entities.js` — `Player.draw()`

```js
// Ajustar ancoragem para o novo tamanho
const spriteOffsetY = this.charType === 'lucas' ? -52 : -48; // era -38/-36
ctx.drawImage(img, -32, spriteOffsetY);                       // era -24
```

---

## Dicas para pixel art de personagens

### Proporções para estilo retro (chibi/16-bit)

```
Cabeça  : ~1/3 da altura total  → 10–11 px em 32px de altura
Tronco  : ~1/3                  → 10–11 px
Pernas  : ~1/3                  → 10–11 px
Largura : ~60–70% da altura     → 20–22 px para 32px de altura
```

### Ciclo de caminhada — 4 frames essenciais

```
Frame 1 — Contato   : perna direita toca o chão, braço esquerdo à frente
Frame 2 — Passagem  : pernas juntas, corpo no ponto mais alto
Frame 3 — Contato   : perna esquerda toca o chão, braço direito à frente
Frame 4 — Passagem  : pernas juntas, corpo no ponto mais baixo (leve agache)
```

### Regra geral de cores

Use pelo menos **3 tons por área** do corpo:
- Sombra (escuro)
- Tom base (médio)
- Highlight (claro) — apenas nas bordas superiores expostas à luz

### Contorno (outline)

Um contorno preto de 1px ao redor do personagem inteiro melhora muito a leitura em qualquer fundo. No sistema atual, o char `1` (`#111111`) cumpre esse papel.

---

## Adicionando um novo frame ao jogo

1. Crie a matriz (ou carregue via base64)
2. Registre com `addFrame(matriz, 'player_novoframe')` dentro de `generatePlayer()`
3. Use o nome em `entities.js` na função `Player.draw()` quando quiser exibir

Exemplo — adicionar frame de corrida (sprint):
```js
// sprites.js — dentro de generatePlayer()
const sprint1 = [ /* sua matriz 24×20 */ ];
addFrame(sprint1, 'player_sprint1');

// entities.js — dentro de Player.draw()
if (this.state === 'sprint') {
    spriteName = prefix + 'sprint1';
}
```
