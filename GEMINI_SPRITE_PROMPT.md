# Prompt para Gemini — Geração de Sprites

Este arquivo contém dois prompts prontos para usar com o Gemini:
- **Prompt A** → gera as matrizes de código JavaScript (cola direto no `sprites.js`)
- **Prompt B** → gera imagens PNG de pixel art (para usar via base64)

---

## PROMPT A — Geração de código (matrizes ASCII)

> Cole este prompt inteiro no Gemini. Substitua `[PERSONAGEM]` pelo nome desejado.

---

```
Você é um especialista em pixel art para jogos retro 2D (estilo SNES/Game Boy Advance).

Preciso que você gere sprites para o personagem [PERSONAGEM] de um jogo platformer
chamado "Lucas & Davi Bros", feito em JavaScript puro com HTML5 Canvas.

## Como o sistema funciona

Os sprites são gerados proceduralmente usando matrizes de caracteres ASCII.
Cada caractere representa um pixel, desenhado em escala 2x no canvas final.
O resultado é um sprite de 48×48 px (24 chars × 20 linhas × escala 2).

A função de renderização ignora espaços (' ') e zeros ('0') — eles são transparentes.
Qualquer outro char é mapeado para uma cor hex via paleta.

## Regras obrigatórias

1. Cada linha da matriz deve ter EXATAMENTE 24 caracteres (nem mais, nem menos)
2. O array deve ter EXATAMENTE 20 linhas (índices 0 a 19)
3. Só use os caracteres da paleta abaixo + espaço (transparente)
4. O personagem deve estar centralizado horizontalmente por volta da coluna 12
5. Os pés devem tocar a linha 17 ou 18 (base do sprite)
6. Deixe pelo menos 1 linha vazia (espaços) na linha 19 (última)
7. Use contorno preto ('1') ao redor de todas as formas coloridas

## Paleta de cores — Lucas (roupa vermelha)

| Char | Cor hex   | Uso                        |
|------|-----------|----------------------------|
| ' '  | transparente | vazio/fundo              |
| '1'  | #111111   | Contorno e outline         |
| '2'  | #de435a   | Roupa vermelha escura       |
| '3'  | #ff5e75   | Roupa vermelha clara (highlight) |
| '5'  | #ffdbac   | Pele (rosto, mãos)         |
| '6'  | #24375e   | Calça azul escura           |
| '7'  | #3a66b8   | Jaqueta azul                |
| '8'  | #57331c   | Bota marrom escura          |
| '9'  | #a87242   | Bota marrom clara (highlight) |
| 'A'  | #e3ae3b   | Dourado (fivela, detalhe)  |
| 'B'  | #ffffff   | Branco (olhos)              |
| 'H'  | #222222   | Cabelo preto                |

## Estrutura anatômica alvo

Proporção chibi: cabeça grande, corpo compacto. Divisão vertical:
- Linhas 0–6   → Cabeça (cabelo, rosto, olhos, nariz)
- Linhas 7–11  → Tronco (ombros, peito, braços, cinto)
- Linhas 12–14 → Quadril e início das pernas
- Linhas 15–18 → Pernas e botas
- Linha  19    → Vazia

Referência de largura (por linha):
- Cabeça: ~11 chars de largura, centrada em ~col 12
- Ombros: ~12 chars, centrados
- Quadril: ~8 chars
- Cada perna: ~4 chars

## Sprite de referência — Lucas idle1 (parado)

Use este frame como base para entender o estilo:

```js
const idle1 = [
    "         HHHHHHH        ",  // linha 0
    "        HHHHHHHHH       ",  // linha 1
    "       HHHHHHHHHHH      ",  // linha 2
    "      HHHHH1155115H     ",  // linha 3
    "      HHHH5BB55BB5H     ",  // linha 4
    "      HHHH55555555H     ",  // linha 5
    "       HH55555555H      ",  // linha 6
    "       112222222211     ",  // linha 7 - ombros
    "      22217777771222    ",  // linha 8 - tronco + braços
    "      221177A77A1122    ",  // linha 9 - tronco + fivela
    "      11 177A77A1 11    ",  // linha 10 - tronco inferior
    "         17777771       ",  // linha 11 - base jaqueta
    "         16666661       ",  // linha 12 - quadril
    "         166AA661       ",  // linha 13 - cinto com fivela
    "         16666661       ",  // linha 14 - quadril inferior
    "         18888881       ",  // linha 15 - botas superiores
    "         18811881       ",  // linha 16 - botas
    "        1888118881      ",  // linha 17 - botas inferiores
    "        1111  1111      ",  // linha 18 - solas
    "                        "   // linha 19 - vazia
];
```

## Frames que preciso que você gere

Gere cada frame como uma constante JavaScript com o nome indicado.
Para cada frame, descrevo o que deve mudar em relação ao idle1.

### FRAME 1: walk_A — perna direita à frente, braço esquerdo levantado

Mudanças em relação ao idle1:
- Linha 7: adicione 2 pixels de pele ('55') à esquerda da linha, posições 3-4,
  representando o punho/mão esquerda levantada
- Linha 8: braço esquerdo ('222') extendido mais para a esquerda (posições 3-5),
  braço direito recolhido (sem '222' em posições 17-19)
- Linha 9: braço esquerdo ainda visível, braço direito sumindo
- Linha 11: adicione '22' nas posições 21-22 (braço direito pendurado baixo)
- Linhas 13-18: use as pernas abertas/caminhando abaixo:

Pernas para walk_A (perna direita à frente = extendida para direita):
```
"        1666116661      ",  // linha 13 - quadril abrindo
"       18881  1881      ",  // linha 14 - coxas separadas
"       1881   18881     ",  // linha 15 - pernas abrindo
"      18881    1111     ",  // linha 16 - perna traseira, pé dianteiro plano
"      1111              ",  // linha 17 - pé traseiro no chão
"                        ",  // linha 18 - vazia
"                        "   // linha 19 - vazia
```

### FRAME 2: walk_B — fase de passagem (pernas juntas)

Mudanças em relação ao idle1:
- Braços nas posições neutras (igual ao idle)
- Pernas quase juntas, ambas visíveis, pé dianteiro levemente à frente

### FRAME 3: walk_C — perna esquerda à frente, braço direito levantado

Espelho do walk_A:
- Punho direito ('55') visível nas posições 21-22 da linha 7
- Braço direito ('222') extendido para a direita (posições 19-21)
- Braço esquerdo recolhido, depois pendurado baixo nas linhas 10-11
- Pernas: mesma abertura do walk_A (visualmente igual — os dois strides
  parecem iguais de lado para personagem simétrico)

### FRAME 4: walk_D — fase de passagem com leve inclinação para frente

Como walk_B mas com o tronco deslocado 1 char para a direita:
- Linhas 7-11: cada linha começa 1 espaço mais à direita que no idle
- Pernas: posição fechada/passagem

### FRAME 5: punch1 — preparação do soco (wind-up)

- Tronco levemente recuado (deslocado 1 char para esquerda nas linhas 7-10)
- Braço direito NÃO extendido — o punho ('55') aparece nas posições 17-18
  colado ao corpo (braço coiled/dobrado)
- Braço esquerdo normal ou levemente avançado
- Pernas neutras (igual idle)

### FRAME 6: punch2 — soco no impacto (full extension)

- Tronco levemente inclinado para frente (deslocado 1-2 chars para direita)
- Braço direito TOTALMENTE extendido — '555' (pele/punho) visível além
  da borda direita do corpo, posições 20-23
- '222' do braço extendido visível nas posições 17-19
- Pernas em leve posição de avanço (perna esquerda levemente à frente)

### FRAME 7: punch3 — recuperação do soco

- Tronco voltando para posição neutra
- Braço ainda parcialmente extendido, '55' nas posições 19-20
- Pernas voltando para posição neutra

## Formato de saída esperado

Para cada frame, gere exatamente neste formato JavaScript:

```js
const walk_A = [
    "                        ",  // 0  <- substitua pelo pixel art real
    "                        ",  // 1
    // ... 20 linhas total
    "                        "   // 19
];
```

Após todos os frames, gere também o bloco de registro:

```js
addFrame(idle1,  'player_idle1');
addFrame(idle1,  'player_idle2');
addFrame(idle1,  'player_idle3');
addFrame(idle1,  'player_idle4');
addFrame(walk_A, 'player_walk1');
addFrame(walk_B, 'player_walk2');
addFrame(walk_C, 'player_walk3');
addFrame(walk_D, 'player_walk4');
addFrame(walk_A, 'player_walk5');
addFrame(walk_B, 'player_walk6');
addFrame(walk_C, 'player_walk7');
addFrame(walk_D, 'player_walk8');
addFrame(jump,   'player_jump1');
addFrame(jump,   'player_fall1');
addFrame(punch1, 'player_punch1');
addFrame(punch2, 'player_punch2');
addFrame(punch3, 'player_punch3');
```

## Validação que você deve fazer antes de responder

Para cada frame gerado, verifique:
- [ ] Todas as 20 linhas existem
- [ ] Cada linha tem exatamente 24 caracteres
- [ ] Só há chars da paleta ou espaços
- [ ] O personagem está centralizado (corpo principal entre cols 6 e 18)
- [ ] Os pés estão na linha 17-18
- [ ] Há contorno '1' ao redor de todas as cores
```

---

## PROMPT B — Geração de imagens PNG (para Gemini com Imagen)

> Use este prompt quando quiser gerar imagens para depois converter em base64.
> Gere um frame por vez para melhor qualidade.

---

```
Crie uma imagem de pixel art no estilo retro 16-bit (SNES/Game Boy Advance) para um
jogo de plataforma 2D chamado "Lucas & Davi Bros".

## Especificações técnicas
- Tamanho: 48×48 pixels EXATOS (não redimensione)
- Estilo: pixel art pura, sem anti-aliasing, sem gradientes
- Fundo: transparente (PNG com canal alpha)
- Escala de visualização: renderize em 192×192 px (4x zoom) para ficar visível,
  mas salve como 48×48 px

## Personagem: Lucas

Descrição visual:
- Proporção chibi: cabeça grande (~1/3 da altura), corpo compacto
- Cabelo: preto, estilo espetado/Japanese anime, volumoso
- Rosto: pele clara (#ffdbac), olhos brancos com pupila preta, sem boca visível
- Roupa: jaqueta vermelha (#de435a) com detalhes azuis (#3a66b8) no centro do peito
- Cinto: azul escuro (#24375e) com fivela dourada (#e3ae3b)
- Calça: azul escura (#24375e)
- Botas: marrom escuro (#57331c), altura do joelho
- Contorno: preto sólido (#111111) de 1px ao redor de todas as formas
- Direção: virado para a DIREITA

## Frame a gerar: [NOME DO FRAME]

Escolha um dos abaixo:

**idle** — parado, posição neutra:
Pernas levemente afastadas, pés no chão, braços ao lado do corpo ligeiramente
afastados, corpo ereto, expressão neutra.

**walk_stride** — passo (perna direita à frente):
Perna direita extendida para frente e para baixo, perna esquerda para trás e acima
(joelho levantado levemente). Braço esquerdo levantado para frente (cotovelo dobrado,
punho visível). Braço direito para trás. Corpo levemente inclinado para frente.

**walk_pass** — passagem (pernas juntas):
Ambas as pernas próximas, pé direito levemente à frente. Braços em posição neutra,
levemente afastados do corpo. Corpo ereto.

**jump** — no ar:
Joelhos dobrados para cima (posição de encolhimento no ar), braços levantados
acima da cabeça ou abertos para os lados. Expressão determinada.

**punch_windup** — preparação do soco:
Corpo levemente inclinado para trás (lean back). Braço direito dobrado com punho
próximo ao peito (coiled). Braço esquerdo levemente à frente para equilíbrio.
Pernas em posição de luta (pé esquerdo levemente à frente).

**punch_impact** — soco no impacto:
Corpo inclinado para frente (lean forward). Braço direito TOTALMENTE extendido
para a direita, punho fechado. Braço esquerdo atrás para equilíbrio.
Perna esquerda mais à frente (passo de avanço).

**punch_recover** — recuperação:
Braço direito semi-recolhido (meio do caminho de volta). Corpo retornando
à posição neutra. Expressão de alerta.

## Regras de qualidade
- Pixel art PURA: cada pixel deve ser uma cor sólida, sem blur
- Outline preto de 1px em torno de todo o personagem e entre regiões de cor
- Cores exatas conforme a paleta acima (use conta-gotas mental)
- O personagem deve ocupar ~80% da altura do canvas (pés na base, cabeça no topo)
- Centralize horizontalmente
- Fundo 100% transparente
```

---

## Como usar a imagem gerada no jogo

Depois de obter a imagem PNG do Gemini:

**1. Converta para base64 no terminal:**
```bash
base64 -w 0 lucas_walk.png | xclip -selection clipboard
# ou no Mac:
base64 -i lucas_walk.png | pbcopy
```

**2. No Node.js:**
```js
const fs = require('fs');
const b64 = fs.readFileSync('lucas_walk.png').toString('base64');
console.log(`data:image/png;base64,${b64}`);
```

**3. Cole no `sprites.js` dentro de `init()`:**
```js
// No início de Sprites.init(), depois de this.ctx = ...
const loadImg = (b64, name) => {
    const img = new Image();
    img.src = b64;
    this.images[name] = img;
};

loadImg('data:image/png;base64,iVBORw0KGgo...', 'player_walk1');
loadImg('data:image/png;base64,iVBORw0KGgo...', 'player_walk2');
// etc.
```

Os frames carregados via `loadImg` substituem os gerados proceduralmente.
Você pode migrar frame a frame — o que não tiver base64 continua usando a matriz ASCII.

---

## Dicas para melhores resultados com o Gemini

1. **Gere um frame por mensagem** — não peça todos de uma vez, a qualidade cai
2. **Itere**: se o frame ficou errado, descreva o problema ("o braço ficou muito grosso,
   reduza para 2px de largura") e peça para corrigir
3. **Use o Prompt A para código** quando quiser resultado mais controlado e direto,
   mesmo que precise de pequenos ajustes manuais nas matrizes
4. **Para Davi**: use os mesmos prompts mas troque a paleta: roupa azul marinho
   (`#24375e`/`#3a66b8`), boné azul escuro no lugar do cabelo espetado
5. **Valide o tamanho**: após baixar a imagem, confirme que é 48×48 px antes de usar
