const TILE_SIZE = 32;

// Map codes:
//   : Empty
// g : Grass top
// d : Dirt
// b : Brick
// h : Hard block
// c : Coin
// w : Walking enemy
// f : Flying enemy
// m : Moving bridge platform
// F : Finish flag
// B : Broccoli heal
// C : Carrot heal
// R : Rice and beans heal
// o : Throwable rock
// # : Cloud decor
// * : Bush decor

const RAW_LEVEL_MAP = [
    "  #                 #                   #                                                #                           #                        ",
    "                                #                                         #                                #                                  ",
    "             #                                           #                                                                       #            ",
    "                                               #                                               #                                              ",
    "     #                #           #                                         #       #                                   #                     ",
    "                                                                #                                                                        h    ",
    "                                                                                                                                       hhh    ",
    "                                                  c c c         bbb                           f                                      hhhhh    ",
    "                                                                                                                                   hhhhhhh    ",
    "                      c                                                                                                          hhhhhhhhh    ",
    "     #               bbb                                      ggggggg                                     c    c               hhhhhhhhhhh    ",
    "                                             c   p      o     ddddddd       c                            bbbbBbbb            hhhhhhhhhhhhh    ",
    "                  bbb          c        c   bbb   b c b       ddddddd      bbb            w                 hhhhhh         hhhhhhhhhhhhhhh    ",
    "            c c  bb          bbbbb                 C c                     *       gggggggggggg       *     hhhhhh       hhhhhhhhhhhhhhhhh    ",
    " *   p  w   o     *                            w        bb             R    w      dddddddddddd     o       hhhhhh     hhhhhhhhhhhhhhhhhhh    ",
    "gggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggddddddddddddggggggggggggghhhhhhggggghhhhhhhhhhhhhhhhhhhgggg",
    "ddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddhhhhhhdddddhhhhhhhhhhhhhhhhhhhdddd",
    "ddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddhhhhhhdddddhhhhhhhhhhhhhhhhhhhdddd",
    "ddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddhhhhhhdddddhhhhhhhhhhhhhhhhhhhdddd",
    "ddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddhhhhhhdddddhhhhhhhhhhhhhhhhhhhdddd",
    "ddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddhhhhhhdddddhhhhhhhhhhhhhhhhhhhdddd"
];

const LEVEL_EXTENSION = [
    "",
    "",
    "",
    "",
    "",
    "",
    "",
    "                                                                                                                           ",
    "                                   c                           #                         c                               ",
    "                      #                    c                                        #                     c              ",
    "          mmmm                    mmmm                  mmmm                                                             ",
    "                                   c                                   c                                                 ",
    "                    bbbb                          bbbb                        bbbb         B                            ",
    "           c                              R                           c                           c         bbbb         ",
    "                                                               #                                      #               F  ",
    "gggggggggggggggggggggggggg      gggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggggg",
    "dddddddddddddddddddddddddd      dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
    "dddddddddddddddddddddddddd      dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
    "dddddddddddddddddddddddddd      dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
    "dddddddddddddddddddddddddd      dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd",
    "dddddddddddddddddddddddddd      dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd"
];

const LEVEL_MAP = RAW_LEVEL_MAP.map((row, index) => row.replace(/h/g, ' ') + (LEVEL_EXTENSION[index] || ''));
const LEVEL_WIDTH = Math.max(...LEVEL_MAP.map((row) => row.length));

class Level {
    constructor() {
        this.grid = [];
        this.width = LEVEL_WIDTH * TILE_SIZE;
        this.height = LEVEL_MAP.length * TILE_SIZE;
        this.entities = [];
        this.decorations = []; // Objects like bushes and clouds that are just drawn

        this.parseLevel();
    }

    parseLevel() {
        this.grid = [];
        for (let y = 0; y < LEVEL_MAP.length; y++) {
            let row = [];
            for (let x = 0; x < LEVEL_WIDTH; x++) {
                const char = LEVEL_MAP[y][x] || ' ';
                let tileType = ' ';

                let px = x * TILE_SIZE;
                let py = y * TILE_SIZE;

                if (['g', 'd', 'b', 'h'].includes(char)) {
                    tileType = char;
                } else if (char === 'm') {
                    let span = 1;
                    while ((LEVEL_MAP[y][x + span] || ' ') === 'm') span++;
                    this.entities.push({ type: 'moving_platform', x: px, y: py, width: span * TILE_SIZE });
                    for (let i = 0; i < span; i++) row.push(' ');
                    x += span - 1;
                    continue;
                } else if (char === 'F') {
                    this.entities.push({ type: 'goal', x: px, y: py });
                } else if (char === 'c') {
                    this.entities.push({ type: 'coin', x: px, y: py });
                } else if (char === 'w') {
                    this.entities.push({ type: 'enemy_walk', x: px, y: py });
                } else if (char === 'f') {
                    this.entities.push({ type: 'enemy_fly', x: px, y: py });
                } else if (char === 'p') {
                    this.entities.push({ type: 'powerup', x: px, y: py });
                } else if (char === 'B') {
                    this.entities.push({ type: 'heal_broccoli', x: px, y: py });
                } else if (char === 'C') {
                    this.entities.push({ type: 'heal_carrot', x: px, y: py });
                } else if (char === 'R') {
                    this.entities.push({ type: 'heal_meal', x: px, y: py });
                } else if (char === 'o') {
                    this.entities.push({ type: 'rock', x: px, y: py });
                } else if (char === '#') {
                    this.decorations.push({ type: 'dec_cloud', x: px, y: py, parallax: 0.3 });
                } else if (char === '*') {
                    this.decorations.push({ type: 'dec_bush', x: px, y: py, parallax: 1.0 });
                }

                row.push(tileType);
            }
            this.grid.push(row);
        }
    }

    getTile(tx, ty) {
        if (tx < 0 || tx >= this.grid[0].length || ty < 0 || ty >= this.grid.length) {
            return ' ';
        }
        return this.grid[ty][tx];
    }
}
