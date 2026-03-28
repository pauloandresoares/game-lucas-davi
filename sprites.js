const Sprites = {
    canvas: document.createElement('canvas'),
    ctx: null,
    images: {},
    ready: false,
    
    init: function() {
        if (this.ready) return;
        this.canvas.width = 1024;
        this.canvas.height = 1024;
        this.ctx = this.canvas.getContext('2d');
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.generatePlayer();
        this.generateDavi();
        // Player sheets occupy two 48px rows at the top of the atlas.
        this.nextSpriteRowY = 96;
        this.generateEnemies();
        this.generateTiles();
        this.generateDecorations();
        this.generateItems();
        
        this.ready = true;
    },
    
    drawStrMatrix: function(matrixStr, palette, startX, startY, scale=1) {
        for (let y = 0; y < matrixStr.length; y++) {
            let row = matrixStr[y];
            for (let x = 0; x < row.length; x++) {
                let col = row[x];
                if (col !== ' ' && col !== '0' && palette[col]) {
                    this.ctx.fillStyle = palette[col];
                    this.ctx.fillRect(startX + x * scale, startY + y * scale, scale, scale);
                }
            }
        }
    },

    extract: function(x, y, w, h, name) {
        try {
            let temp = document.createElement('canvas');
            temp.width = w; temp.height = h;
            let tCtx = temp.getContext('2d');
            tCtx.drawImage(this.canvas, x, y, w, h, 0, 0, w, h);
            
            let img = new Image();
            img.src = temp.toDataURL('image/png');
            this.images[name] = img;
            return img;
        } catch (e) {
            console.error("Sprite extraction failed for: " + name, e);
            return null;
        }
    },

    generatePlayer: function() {
        const pal = {
            '1': '#111111', '2': '#de435a', '3': '#ff5e75', '4': '#965a44',
            '5': '#ffdbac', '6': '#24375e', '7': '#3a66b8', '8': '#57331c',
            '9': '#a87242', 'A': '#e3ae3b', 'B': '#ffffff', 'H': '#222222' // Hair
        };
        
        // Lucas: Japanese style hair, red outfit
        const idle1 = [
            "         HHHHHHH        ",
            "        HHHHHHHHH       ",
            "       HHHHHHHHHHH      ",
            "      HHHHH1155115H     ",
            "      HHHH5BB55BB5H     ",
            "      HHHH55555555H     ",
            "       HH55555555H      ",
            "       112222222211     ",
            "      22217777771222    ",
            "      221177A77A1122    ",
            "      11 177A77A1 11    ",
            "         17777771       ",
            "         16666661       ",
            "         166AA661       ",
            "         16666661       ",
            "         18888881       ",
            "         18811881       ",
            "        1888118881      ",
            "        1111  1111      ",
            "                        "
        ];
        
        const walk1 = [
            "         HHHHHHH        ",
            "        HHHHHHHHH       ",
            "       HHHHHHHHHHH      ",
            "      HHHHH1155115H     ",
            "      HHHH5BB55BB5H     ",
            "      HHHH55555555H     ",
            "       HH55555555H      ",
            "       112222222211     ",
            "      22217777771222    ",
            "      221177A77A1122    ",
            "      11 177A77A1 11    ",
            "         17777771       ",
            "         16666661       ",
            "         166AA661       ",
            "        1666116661      ",
            "       18881  1881      ",
            "       1881   18881     ",
            "      18881    1111     ",
            "      1111              ",
            "                        "
        ];

        const jump = [
            "         HHHHHHH        ",
            "        HHHHHHHHH       ",
            "       HHHHHHHHHHH      ",
            "      HHHHH1155115H     ",
            "      HHHH5BB55BB5H     ",
            "      HHHH55555555H     ",
            "       HH55555555H      ",
            "       112222222211     ",
            "      22217777771222    ",
            "      221177A77A1122    ",
            "      11 177A77A1 11    ",
            "         17777771       ",
            "         16666661       ",
            "         166AA661       ",
            "         16666661       ",
            "         18888881       ",
            "        188118811       ",
            "        188118811       ",
            "        111  111        ",
            "                        "
        ];

        const punch1 = [
            "         HHHHHHH        ",
            "        HHHHHHHHH       ",
            "       HHHHHHHHHHH      ",
            "      HHHHH1155115H     ",
            "      HHHH5BB55BB5H     ",
            "      HHHH55555555H     ",
            "       HH55555555H      ",
            "        1122222222111   ",
            "       222177777712221  ",
            "       221177A77A112255 ",
            "       11 177A77A111555 ",
            "          17777771115   ",
            "          1666666111    ",
            "         166AA6661      ",
            "        1666116661      ",
            "       18881  1881      ",
            "       1881   18881     ",
            "      18881    1111     ",
            "      1111              ",
            "                        "
        ];

        const punch2 = [
            "         HHHHHHH        ",
            "        HHHHHHHHH       ",
            "       HHHHHHHHHHH      ",
            "      HHHHH1155115H     ",
            "      HHHH5BB55BB5H     ",
            "      HHHH55555555H     ",
            "       HH55555555H      ",
            "       11222222221155555",
            "      222177777712555555",
            "      221177A77A11255555",
            "      11 177A77A11155555",
            "         17777771115555 ",
            "         1666666111     ",
            "         166AA661       ",
            "         16666661       ",
            "        188811881       ",
            "        1881 18881      ",
            "       18881   1111     ",
            "       1111             ",
            "                        "
        ];

        const punch3 = [
            "         HHHHHHH        ",
            "        HHHHHHHHH       ",
            "       HHHHHHHHHHH      ",
            "      HHHHH1155115H     ",
            "      HHHH5BB55BB5H     ",
            "      HHHH55555555H     ",
            "       HH55555555H      ",
            "        112222222211555 ",
            "       2221777777125555 ",
            "       221177A77A112555 ",
            "       11 177A77A111155 ",
            "          17777771115   ",
            "          166666611     ",
            "         166AA661       ",
            "         16666661       ",
            "        188811881       ",
            "       18881 18881      ",
            "       18881   1111     ",
            "       1111             ",
            "                        "
        ];

        let index = 0;
        const addFrame = (matrix, name) => {
            let cx = (index % 10) * 48;
            let cy = Math.floor(index / 10) * 48;
            this.drawStrMatrix(matrix, pal, cx, cy, 2);
            this.extract(cx, cy, 48, 48, name);
            index++;
        };

        addFrame(idle1, 'player_idle1');
        addFrame(idle1, 'player_idle2');
        addFrame(idle1, 'player_idle3');
        addFrame(idle1, 'player_idle4');
        addFrame(walk1, 'player_walk1');
        addFrame(idle1, 'player_walk2');
        addFrame(walk1, 'player_walk3');
        addFrame(idle1, 'player_walk4');
        addFrame(walk1, 'player_walk5');
        addFrame(idle1, 'player_walk6');
        addFrame(walk1, 'player_walk7');
        addFrame(idle1, 'player_walk8');
        addFrame(jump, 'player_jump1');
        addFrame(jump, 'player_fall1');
        addFrame(punch1, 'player_punch1');
        addFrame(punch2, 'player_punch2');
        addFrame(punch3, 'player_punch3');
    },

    generateDavi: function() {
        const pal = {
            '1': '#111111', '2': '#24375e', '3': '#4a8bad', '4': '#965a44',
            '5': '#ffdbac', '6': '#24375e', '7': '#3a66b8', '8': '#57331c',
            '9': '#a87242', 'A': '#e3ae3b', 'B': '#ffffff', 'H': '#222222', 
            'C': '#1a3359' // Cap Blue
        };
        
        // Davi: Shorter (18 rows), Blue Cap, Blue outfit
        const idle1 = [
            "         CCCCCCC        ",
            "        CCCCCCCCCC      ",
            "       CCHHHHHHHHHH     ",
            "      CCHHH1155115H     ",
            "      CCHH5BB55BB5H     ",
            "      CCHH55555555H     ",
            "       HH55555555H      ",
            "       112222222211     ",
            "      22217777771222    ",
            "      221177A77A1122    ",
            "      11 177A77A1 11    ",
            "         17777771       ",
            "         16666661       ",
            "         166AA661       ",
            "         16666661       ",
            "         18888881       ",
            "         18811881       ",
            "        1111  1111      "
        ];
        
        const walk1 = [
            "         CCCCCCC        ",
            "        CCCCCCCCCC      ",
            "       CCHHHHHHHHHH     ",
            "      CCHHH1155115H     ",
            "      CCHH5BB55BB5H     ",
            "      CCHH55555555H     ",
            "       HH55555555H      ",
            "       112222222211     ",
            "      22217777771222    ",
            "      221177A77A1122    ",
            "      11 177A77A1 11    ",
            "         17777771       ",
            "         16666661       ",
            "         166AA661       ",
            "        1666116661      ",
            "       18881  1881      ",
            "       1881   18881     ",
            "      18881    1111     "
        ];

        const jump = [
            "         CCCCCCC        ",
            "        CCCCCCCCCC      ",
            "       CCHHHHHHHHHH     ",
            "      CCHHH1155115H     ",
            "      CCHH5BB55BB5H     ",
            "      CCHH55555555H     ",
            "       HH55555555H      ",
            "       112222222211     ",
            "      22217777771222    ",
            "      221177A77A1122    ",
            "      11 177A77A1 11    ",
            "         17777771       ",
            "         16666661       ",
            "         166AA661       ",
            "         16666661       ",
            "         18888881       ",
            "        188118811       ",
            "        111  111        "
        ];

        const punch1 = [
            "         CCCCCCC        ",
            "        CCCCCCCCCC      ",
            "       CCHHHHHHHHHH     ",
            "      CCHHH1155115H     ",
            "      CCHH5BB55BB5H     ",
            "      CCHH55555555H     ",
            "       HH55555555H      ",
            "        1122222222111   ",
            "       222177777712221  ",
            "       221177A77A112255 ",
            "       11 177A77A111555 ",
            "          17777771115   ",
            "          1666666111    ",
            "         166AA6661      ",
            "        1666116661      ",
            "       18881  1881      ",
            "       1881   18881     ",
            "      18881    1111     "
        ];

        const punch2 = [
            "         CCCCCCC        ",
            "        CCCCCCCCCC      ",
            "       CCHHHHHHHHHH     ",
            "      CCHHH1155115H     ",
            "      CCHH5BB55BB5H     ",
            "      CCHH55555555H     ",
            "       HH55555555H      ",
            "       11222222221155555",
            "      222177777712555555",
            "      221177A77A11255555",
            "      11 177A77A11155555",
            "         17777771115555 ",
            "         1666666111     ",
            "         166AA661       ",
            "         16666661       ",
            "        188811881       ",
            "        1881 18881      ",
            "       1111  111        "
        ];

        const punch3 = [
            "         CCCCCCC        ",
            "        CCCCCCCCCC      ",
            "       CCHHHHHHHHHH     ",
            "      CCHHH1155115H     ",
            "      CCHH5BB55BB5H     ",
            "      CCHH55555555H     ",
            "       HH55555555H      ",
            "        112222222211555 ",
            "       2221777777125555 ",
            "       221177A77A112555 ",
            "       11 177A77A111155 ",
            "          17777771115   ",
            "          166666611     ",
            "         166AA661       ",
            "         16666661       ",
            "        188811881       ",
            "       18881 18881      ",
            "       1111  111        "
        ];

        let index = 0;
        const addFrame = (matrix, name) => {
            let cx = 512 + (index % 10) * 48;
            let cy = Math.floor(index / 10) * 48;
            this.drawStrMatrix(matrix, pal, cx, cy, 2);
            this.extract(cx, cy, 48, 48, name);
            index++;
        };

        addFrame(idle1, 'davi_idle1');
        addFrame(idle1, 'davi_idle2');
        addFrame(idle1, 'davi_idle3');
        addFrame(idle1, 'davi_idle4');
        addFrame(walk1, 'davi_walk1');
        addFrame(idle1, 'davi_walk2');
        addFrame(walk1, 'davi_walk3');
        addFrame(idle1, 'davi_walk4');
        addFrame(walk1, 'davi_walk5');
        addFrame(idle1, 'davi_walk6');
        addFrame(walk1, 'davi_walk7');
        addFrame(idle1, 'davi_walk8');
        addFrame(jump, 'davi_jump1');
        addFrame(jump, 'davi_fall1');
        addFrame(punch1, 'davi_punch1');
        addFrame(punch2, 'davi_punch2');
        addFrame(punch3, 'davi_punch3');
    },

    generateEnemies: function() {
        const palSlime = {
            '1': '#111111', 
            '2': '#2f8f3b', 
            '3': '#4dc25b', 
            '4': '#7ff08d',
            '5': '#ffffff'
        };

        // 16x16 scale 2 = 32x32
        const s1 = [
            "                ",
            "                ",
            "                ",
            "                ",
            "                ",
            "      1111      ",
            "    11333311    ",
            "   1333333331   ",
            "  133151315131  ",
            "  133111311131  ",
            " 13333333333331 ",
            " 12223333332221 ",
            " 12222222222221 ",
            "  111111111111  ",
            "                ",
            "                "
        ];

        const s2 = [
            "                ",
            "                ",
            "                ",
            "                ",
            "                ",
            "                ",
            "      1111      ",
            "    11333311    ",
            "   1331513151   ",
            "  1333111311131 ",
            "  1333333333331 ",
            " 12223333332221 ",
            " 12222222222221 ",
            "  111111111111  ",
            "                ",
            "                "
        ];

        let sy = this.nextSpriteRowY;
        this.drawStrMatrix(s1, palSlime, 0, sy, 2); this.extract(0, sy, 32, 32, 'enemy_walk1');
        this.drawStrMatrix(s2, palSlime, 32, sy, 2); this.extract(32, sy, 32, 32, 'enemy_walk2');
        this.drawStrMatrix(s1, palSlime, 64, sy, 2); this.extract(64, sy, 32, 32, 'enemy_walk3');
        this.drawStrMatrix(s2, palSlime, 96, sy, 2); this.extract(96, sy, 32, 32, 'enemy_walk4');
        
        // Flyer: simple bat
        const palBat = { ...palSlime, '2': '#333333', '3':'#555555', '4':'#888888', '5':'#ff0044' };
        const f1 = [
            "                ",
            "    1      1    ",
            "   131    131   ",
            "  1331    1331  ",
            " 13331111113331 ",
            " 13333333333331 ",
            "  131513315131  ",
            "  131113311131  ",
            "   1333333331   ",
            "   1222222221   ",
            "    111  111    ",
            "                ",
            "                ",
            "                ",
            "                ",
            "                "
        ];
        const f2 = [
            "                ",
            "                ",
            "                ",
            "    11111111    ",
            "   1333333331   ",
            " 11315133151311 ",
            " 13311133111331 ",
            " 13333333333331 ",
            " 13322222222331 ",
            "  11111  11111  ",
            "                ",
            "                ",
            "                ",
            "                ",
            "                ",
            "                "
        ];
        this.drawStrMatrix(f1, palBat, 128, sy, 2); this.extract(128, sy, 32, 32, 'enemy_fly1');
        this.drawStrMatrix(f2, palBat, 160, sy, 2); this.extract(160, sy, 32, 32, 'enemy_fly2');

        this.nextSpriteRowY = sy + 32;
    },

    generateTiles: function() {
        // High quality pixel art vector style
        const pal = {
            'A': '#74e354', // grass top light
            'B': '#42ad24', // grass
            'C': '#256e10', // dark grass
            'D': '#735034', // light dirt
            'E': '#5c3e26', // dirt
            'F': '#3b2515', // dark dirt
            
            '1': '#ffcc66', // yellow brick light
            '2': '#d99421', // yellow brick
            '3': '#8a590c', // dark brick
            '4': '#543403', // deepest brick edge
        };

        const grassTop = [
            "AAAAAAAAAAAAAAAA",
            "BBBBBBBBBBBBBBBB",
            "BBBBBBBBBBBBBBBB",
            "BBBBBBBBBBBBBBBB",
            "CBBCCBBCBBCBBCCB",
            "DCCDCCDCCDCCDCCD",
            "EDDEDDEDDEDDEDDE",
            "EEDEEEEEDEEEEEDE",
            "EEEEEEEEEEEEEEEE",
            "EEEEFEEEEEFEEEEE",
            "EEEFFFEEEFFFEEEE",
            "EEEEFEEEEEFEEEEE",
            "EEEEEEEEEEEEEEEE",
            "EEFEEEEEEFEEEEEE",
            "EEFEEEEEEFEEEEEE",
            "EEEEEEEEEEEEEEEE"
        ];
        
        const dirt = [
            "EEEEEEEEEEEEEEEE",
            "EEEEFEEEEEFEEEEE",
            "EEEFFFEEEFFFEEEE",
            "EEEEFEEEEEFEEEEE",
            "EEEEEEEEEEEEEEEE",
            "EEFEEEEEEFEEEEEE",
            "EEFEEEEEEFEEEEEE",
            "EEEEEEEEEEEEEEEE",
            "EEEEEEEEEEEEEEEE",
            "EEEEFEEEEEFEEEEE",
            "EEEFFFEEEFFFEEEE",
            "EEEEFEEEEEFEEEEE",
            "EEEEEEEEEEEEEEEE",
            "EEFEEEEEEFEEEEEE",
            "EEFEEEEEEFEEEEEE",
            "EEEEEEEEEEEEEEEE"
        ];

        const brick = [
            "3333333333333333",
            "3111111431111114",
            "3122222431222224",
            "3122222431222224",
            "3122222431222224",
            "3122222431222224",
            "3444444434444444",
            "3333333333333333",
            "3333333333333333",
            "1114311111143111",
            "2224312222243122",
            "2224312222243122",
            "2224312222243122",
            "2224312222243122",
            "4444344444443444",
            "3333333333333333"
        ];

        let sy = this.nextSpriteRowY;
        this.drawStrMatrix(grassTop, pal, 0, sy, 2); this.extract(0, sy, 32, 32, 'tile_grass');
        this.drawStrMatrix(dirt, pal, 32, sy, 2); this.extract(32, sy, 32, 32, 'tile_dirt');
        this.drawStrMatrix(brick, pal, 64, sy, 2); this.extract(64, sy, 32, 32, 'tile_brick');
        this.drawStrMatrix(brick, pal, 96, sy, 2); this.extract(96, sy, 32, 32, 'tile_hard');
        this.nextSpriteRowY = sy + 32;
    },

    generateDecorations: function() {
        const pal = { '1': '#ffffff', '2': '#d1d1d1', '3': '#99ccff', '4': '#4a8bad' };
        
        const cloud = [
            "                ",
            "                ",
            "                ",
            "      1111      ",
            "     111111     ",
            "  111111111111  ",
            " 11111111111111 ",
            " 11111111111111 ",
            " 22222222222222 ",
            "                ",
            "                ",
            "                ",
            "                ",
            "                ",
            "                ",
            "                "
        ];
        
        const bush = [
            "                ",
            "                ",
            "                ",
            "                ",
            "                ",
            "      1111      ",
            "     111111     ",
            "  111111111111  ",
            " 11111111111111 ",
            " 11111111111111 ",
            " 22222222222222 ",
            "                ",
            "                ",
            "                ",
            "                ",
            "                "
        ];
        
        const bushp = { '1': '#42ad24', '2': '#256e10' };

        let sy = this.nextSpriteRowY;
        this.drawStrMatrix(cloud, pal, 0, sy, 4); this.extract(0, sy, 64, 64, 'dec_cloud'); 
        this.drawStrMatrix(bush, bushp, 64, sy, 3); this.extract(64, sy, 48, 48, 'dec_bush');
        this.nextSpriteRowY = sy + 64;
    },

    generateItems: function() {
        const pal = {
            '1': '#000000',
            '2': '#d9a01a',
            '3': '#ffea4d',
            '4': '#fcfcfc',
            '5': '#e83131',
            '6': '#a61717',
            '7': '#42ad24',
            '8': '#5e3818',
            '9': '#ff8c42',
            'A': '#2e8d34',
            'B': '#ffffff',
            'C': '#f0e0b8',
            'D': '#6a4326',
            'E': '#111111',
            'F': '#d96a20',
            'G': '#67d94e',
            'H': '#245f1d',
            'I': '#ffd4ad',
            'J': '#f7f4e8'
        };
        
        const c1 = [
            "                ",
            "      111       ",
            "     13331      ",
            "    1343221     ",
            "    1343221     ",
            "    1343221     ",
            "    1333221     ",
            "    1333221     ",
            "    1333221     ",
            "    1333221     ",
            "    1333221     ",
            "     13221      ",
            "      111       ",
            "                ",
            "                ",
            "                "
        ];
        
        const c2 = [
            "                ",
            "       11       ",
            "      1331      ",
            "      1421      ",
            "      1421      ",
            "      1421      ",
            "      1321      ",
            "      1321      ",
            "      1321      ",
            "      1321      ",
            "      1321      ",
            "      1321      ",
            "       11       ",
            "                ",
            "                ",
            "                "
        ];

        const c3 = [
            "                ",
            "       11       ",
            "      1321      ",
            "      1421      ",
            "      1421      ",
            "      1421      ",
            "      1321      ",
            "      1321      ",
            "      1321      ",
            "      1321      ",
            "      1321      ",
            "      1221      ",
            "       11       ",
            "                ",
            "                ",
            "                "
        ];

        const c4 = [
            "                ",
            "       11       ",
            "       11       ",
            "       21       ",
            "       21       ",
            "       21       ",
            "       21       ",
            "       21       ",
            "       21       ",
            "       21       ",
            "       21       ",
            "       11       ",
            "       11       ",
            "                ",
            "                ",
            "                "
        ];

        const powerup = [
            "                ",
            "       11       ",
            "      1771      ",
            "    1118111     ",
            "   155515551    ",
            "  155B5555551   ",
            "  15B55555561   ",
            " 1555555555661  ",
            " 1555555555661  ",
            " 1555555555661  ",
            " 1555555555661  ",
            "  16555555661   ",
            "  16666566661   ",
            "   116666611    ",
            "     11111      ",
            "                "
        ];

        const broccoli = [
            "                ",
            "      1GH1      ",
            "    1GGHGGH1    ",
            "   1GGGGGHGH1   ",
            "   1GHGGGGGGH1  ",
            "   1GGGGHGGGH1  ",
            "    1GGGGGG1    ",
            "      1GG1      ",
            "       17       ",
            "      1771      ",
            "      1771      ",
            "       71       ",
            "      1781      ",
            "       11       ",
            "                ",
            "                "
        ];

        const carrot = [
            "      AGA       ",
            "     AGGGA      ",
            "      1A1       ",
            "      191       ",
            "     19I91      ",
            "     19F91      ",
            "    19FF991     ",
            "    19FFF991    ",
            "     19FF91     ",
            "     19F91      ",
            "      19F1      ",
            "      191       ",
            "       91       ",
            "       1        ",
            "                ",
            "                "
        ];

        const meal = [
            "                ",
            "     111111     ",
            "   11JJJJJJ11   ",
            "  1JJ2222DDJJ1  ",
            " 1JJ22222DDDJJ1 ",
            " 1J222222D555J1 ",
            " 1J222222D555J1 ",
            " 1JJ22222DDDJJ1 ",
            "  1JJJJJJJJJ1   ",
            "   11J8E8J11    ",
            "     1EEEE1     ",
            "      1111      ",
            "                ",
            "                ",
            "                ",
            "                ",
            "                "
        ];

        const goalFlag1 = [
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK22222  ",
            "       KK233332 ",
            "       KK2344432",
            "       KK2344432",
            "       KK233332 ",
            "       KK22222  ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "      KKKK      ",
            "     K6666K     ",
            "     166661     ",
            "     166661     ",
            "     166661     ",
            "    16666661    ",
            "    11111111    ",
            "                ",
            "                ",
            "                "
        ];

        const goalFlag2 = [
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK 22222 ",
            "       KK2233332",
            "       KK2344442",
            "       KK2233332",
            "       KK 22222 ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "       KK       ",
            "      KKKK      ",
            "     K6666K     ",
            "     166661     ",
            "     166661     ",
            "     166661     ",
            "    16666661    ",
            "    11111111    ",
            "                ",
            "                ",
            "                "
        ];

        const rock = [
            "                ",
            "                ",
            "     111111     ",
            "   1122222211   ",
            "  122233332221  ",
            " 12333333333321 ",
            " 12333443333321 ",
            "1233334443333321",
            "1233333333333321",
            "1234433333344321",
            " 12333333333321 ",
            " 12233333333221 ",
            "  112222222211  ",
            "    11111111    ",
            "                ",
            "                "
        ];

        let sy = this.nextSpriteRowY;
        this.drawStrMatrix(c1, pal, 0, sy, 2); this.extract(0, sy, 32, 32, 'coin_1');
        this.drawStrMatrix(c2, pal, 32, sy, 2); this.extract(32, sy, 32, 32, 'coin_2');
        this.drawStrMatrix(c3, pal, 64, sy, 2); this.extract(64, sy, 32, 32, 'coin_3');
        this.drawStrMatrix(c4, pal, 96, sy, 2); this.extract(96, sy, 32, 32, 'coin_4');
        this.drawStrMatrix(c3, pal, 128, sy, 2); this.extract(128, sy, 32, 32, 'coin_5');
        this.drawStrMatrix(c2, pal, 160, sy, 2); this.extract(160, sy, 32, 32, 'coin_6');
        
        this.drawStrMatrix(powerup, pal, 192, sy, 2); this.extract(192, sy, 32, 32, 'powerup_1');
        this.drawStrMatrix(broccoli, pal, 224, sy, 2); this.extract(224, sy, 32, 32, 'heal_broccoli');
        this.drawStrMatrix(carrot, pal, 256, sy, 2); this.extract(256, sy, 32, 32, 'heal_carrot');
        this.drawStrMatrix(meal, pal, 288, sy, 2); this.extract(288, sy, 32, 32, 'heal_meal');
        this.drawStrMatrix(goalFlag1, pal, 320, sy, 2); this.extract(320, sy, 32, 64, 'goal_flag_1');
        this.drawStrMatrix(goalFlag2, pal, 352, sy, 2); this.extract(352, sy, 32, 64, 'goal_flag_2');
        this.drawStrMatrix(rock, pal, 384, sy, 2); this.extract(384, sy, 32, 32, 'rock_1');
    }
};

Sprites.init();
