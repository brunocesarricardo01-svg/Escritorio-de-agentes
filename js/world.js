/* ===========================================================
   world.js — a planta do GFI HQ Unificado
   Grade 108 x 63.  Campus em grade 3x3 (9 salas fechadas) +
   corredores em cruz + lobby/recepção na faixa leste.
   =========================================================== */
const WORLD = (() => {

  const W = 108, H = 63;

  const VOID = 0, FLOOR = 1, WALL = 2, DOOR = 3;

  /* ---------- paleta ----------
     Escritório sóbrio: branco, preto e madeira — nada de neon. O "RGB" das
     paredes agora é sempre cinza/branco (ISO.hsl satura pouco de propósito);
     o contraste vem da estrutura preta contra parede e piso claros.        */
  const C = {
    wood:  '#8a6240', woodDk: '#6b4a30',
    frame: '#1c1d20', guide: '#d7d9dd',
    dark:  '#f5f6f8', wall: '#e4e6ea', wallTop: '#f2f3f5'
  };

  /** departamentos reais (cada um é a antiga "sala de serviço", repetida) */
  const DEPT_IDS = ['fiscal', 'pessoal', 'societario', 'contabil', 'planejamento', 'relacionamento'];

  /* ---------- salas ----------
     3 colunas (30 de largura cada) x 3 linhas (19 de altura cada),
     com ruas de 3 tiles entre elas — mesma proporção da planta original,
     só repetida numa grade maior. Colunas: col1 bx=0, col2 bx=33, col3 bx=66.
     Linhas: linha1 by=0, linha2 by=22, linha3 by=44.                       */
  const ROOMS = {
    diretoria: {
      id: 'diretoria', name: 'DIRETORIA', short: 'Diretoria',
      bx: 0, by: 0, bw: 30, bh: 19,
      x1: 1, y1: 1, x2: 28, y2: 17,
      accent: C.woodDk,
      floorA: '#f2ece0', floorB: '#e8ddc8',
      desc: 'Sua sala. Piso de madeira, troféu, quadro de ideias e duas estações premium.'
    },
    fiscal: {
      id: 'fiscal', name: 'FISCAL & TRIBUTÁRIO', short: 'Fiscal',
      bx: 33, by: 0, bw: 30, bh: 19,
      x1: 34, y1: 1, x2: 61, y2: 17,
      accent: '#2b2d31',
      floorA: '#f4f5f7', floorB: '#e8eaed',
      desc: 'Apuração de impostos, SPED e conferência de guias — o motor fiscal da GFI.'
    },
    planejamento: {
      id: 'planejamento', name: 'PLANEJAMENTO TRIBUTÁRIO & CONSULTORIA', short: 'Planejamento',
      bx: 66, by: 0, bw: 30, bh: 19,
      x1: 67, y1: 1, x2: 94, y2: 17,
      accent: '#44474c',
      floorA: '#f4f5f7', floorB: '#e8eaed',
      desc: 'Regime tributário, recuperação de créditos e reforma CBS/IBS — onde a estratégia nasce.'
    },
    societario: {
      id: 'societario', name: 'SOCIETÁRIO & JURÍDICO', short: 'Societário',
      bx: 0, by: 22, bw: 30, bh: 19,
      x1: 1, y1: 23, x2: 28, y2: 39,
      accent: '#3b3e43',
      floorA: '#f4f5f7', floorB: '#e8eaed',
      desc: 'Abertura, alteração e baixa de empresas, due diligence e resposta a fiscalização.'
    },
    pessoal: {
      id: 'pessoal', name: 'DEPARTAMENTO PESSOAL — RH & FOLHA', short: 'Pessoal',
      bx: 33, by: 22, bw: 30, bh: 19,
      x1: 34, y1: 23, x2: 61, y2: 39,
      accent: '#55585d',
      floorA: '#f4f5f7', floorB: '#e8eaed',
      desc: 'Folha, admissão, férias, 13º e eSocial — quem cuida de cada colaborador do cliente.'
    },
    contabil: {
      id: 'contabil', name: 'CONTÁBIL & FECHAMENTO', short: 'Contábil',
      bx: 66, by: 22, bw: 30, bh: 19,
      x1: 67, y1: 23, x2: 94, y2: 39,
      accent: '#2b2d31',
      floorA: '#f4f5f7', floorB: '#e8eaed',
      desc: 'Fechamento mensal, conciliações, balancete e plano de contas — o livro-caixa da casa.'
    },
    relacionamento: {
      id: 'relacionamento', name: 'RELACIONAMENTO, COBRANÇA & FINANCEIRO', short: 'Relacionamento',
      bx: 0, by: 44, bw: 30, bh: 19,
      x1: 1, y1: 45, x2: 28, y2: 61,
      accent: '#44474c',
      floorA: '#f4f5f7', floorB: '#e8eaed',
      desc: 'Fluxo de caixa, cobrança de honorários e o relacionamento do dia a dia com o cliente.'
    },
    lounge: {
      id: 'lounge', name: 'DESCANSO & LOUNGE', short: 'Lounge',
      bx: 33, by: 44, bw: 30, bh: 19,
      x1: 34, y1: 45, x2: 61, y2: 61,
      accent: C.wood,
      floorA: '#f3eee4', floorB: '#e8e0cf',
      desc: 'Sala fechada, separada da operação. Arcade, pebolim, sofás, TV e bar.'
    },
    reuniao: {
      id: 'reuniao', name: 'SALA DE REUNIÃO', short: 'Reunião',
      bx: 66, by: 44, bw: 30, bh: 19,
      x1: 67, y1: 45, x2: 94, y2: 61,
      accent: '#2b2d31',
      floorA: '#f2f3f5', floorB: '#e6e8eb',
      desc: 'Mesa de oito lugares e painel de vidro. É aqui que os agentes se reúnem.'
    },
    corredor: {
      id: 'corredor', name: 'RECEPÇÃO & CIRCULAÇÃO', short: 'Corredor',
      accent: '#6b6e73',
      floorA: '#eff0f2', floorB: '#e3e5e8',
      desc: 'Recepção, elevador e as ruas internas que ligam todos os departamentos.'
    }
  };

  /* ---------- portas (x, y, orientação) ----------
     Uma porta de 2 tiles por sala, ligando-a à rua horizontal mais próxima.
     As ruas (verticais em x30-32/x63-65, horizontais em y19-21/y41-43) já
     se cruzam entre si, então uma porta por sala basta para a malha toda
     ficar conectada — igual à sala de reunião da planta original, que só
     tinha porta para um lado.                                              */
  const DOORS = [
    { x: 14, y: 18, o: 'h' }, { x: 15, y: 18, o: 'h' },   // diretoria -> rua horizontal 1
    { x: 47, y: 18, o: 'h' }, { x: 48, y: 18, o: 'h' },   // fiscal    -> rua horizontal 1
    { x: 80, y: 18, o: 'h' }, { x: 81, y: 18, o: 'h' },   // planejamento -> rua horizontal 1

    { x: 14, y: 22, o: 'h' }, { x: 15, y: 22, o: 'h' },   // societario -> rua horizontal 1
    { x: 47, y: 22, o: 'h' }, { x: 48, y: 22, o: 'h' },   // pessoal    -> rua horizontal 1
    { x: 80, y: 22, o: 'h' }, { x: 81, y: 22, o: 'h' },   // contabil   -> rua horizontal 1

    { x: 14, y: 44, o: 'h' }, { x: 15, y: 44, o: 'h' },   // relacionamento -> rua horizontal 2
    { x: 47, y: 44, o: 'h' }, { x: 48, y: 44, o: 'h' },   // lounge         -> rua horizontal 2
    { x: 80, y: 44, o: 'h' }, { x: 81, y: 44, o: 'h' }    // reuniao        -> rua horizontal 2
  ];

  /* ---------- grade ---------- */
  const kind   = new Uint8Array(W * H);
  const roomOf = new Array(W * H).fill(null);
  const blocked = new Uint8Array(W * H);   // móveis ocupando o tile

  const idx = (x, y) => y * W + x;
  const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

  function buildGrid() {
    kind.fill(FLOOR);
    for (let i = 0; i < W * H; i++) roomOf[i] = 'corredor';

    // anel externo
    for (let x = 0; x < W; x++) { kind[idx(x, 0)] = WALL; kind[idx(x, H - 1)] = WALL; }
    for (let y = 0; y < H; y++) { kind[idx(0, y)] = WALL; kind[idx(W - 1, y)] = WALL; }

    for (const r of Object.values(ROOMS)) {
      if (r.bw === undefined) continue;
      const x0 = r.bx, y0 = r.by, x1 = r.bx + r.bw - 1, y1 = r.by + r.bh - 1;
      for (let x = x0; x <= x1; x++) {
        for (let y = y0; y <= y1; y++) {
          if (!inside(x, y)) continue;
          const borda = (x === x0 || x === x1 || y === y0 || y === y1);
          if (borda) { kind[idx(x, y)] = WALL; roomOf[idx(x, y)] = r.id; }
          else       { kind[idx(x, y)] = FLOOR; roomOf[idx(x, y)] = r.id; }
        }
      }
    }

    for (const d of DOORS) if (inside(d.x, d.y)) kind[idx(d.x, d.y)] = DOOR;

    // elevador / entrada na parede leste do lobby
    kind[idx(W - 1, 31)] = WALL;
  }
  buildGrid();

  const kindAt  = (x, y) => inside(x, y) ? kind[idx(x, y)] : VOID;
  const roomAt  = (x, y) => inside(x, y) ? roomOf[idx(x, y)] : null;
  const isWall  = (x, y) => kindAt(x, y) === WALL;

  /** o tile dá para pisar? (usado pelo A*) */
  function walkable(x, y) {
    if (!inside(x, y)) return false;
    const k = kind[idx(x, y)];
    return (k === FLOOR || k === DOOR) && !blocked[idx(x, y)];
  }
  function setBlocked(x, y, v = 1) {
    if (inside(x, y)) blocked[idx(x, y)] = v;
  }

  /* ---------- alturas de parede ----------
     Uma parede que tem chão ATRÁS dela (em x-1 ou y-1) taparia
     a visão: ela vira parapeito sólido + vidro fumê por cima.
     As demais sobem inteiras e viram painel de LED / logo.        */
  const WALL_H = 108, PARAPET = 40;

  function wallOccludes(x, y) {
    const a = kindAt(x - 1, y), b = kindAt(x, y - 1);
    return a === FLOOR || a === DOOR || b === FLOOR || b === DOOR;
  }

  /* ---------- painéis nas paredes altas ----------
     Todos na parede norte (y=0) ou oeste (x=0) externas — as únicas que
     ficam inteiras (as do sul/leste viram parapeito de vidro).            */
  const SIGNS = [
    { o: 'n', x: 36, y: 0,  len: 10, kind: 'equipe'   },  // fiscal: a equipe agora
    { o: 'n', x: 88, y: 0,  len: 14, kind: 'nome'     },  // planejamento/lobby: nome do escritório
    { o: 'n', x: 2,  y: 0,  len: 9,  kind: 'eventos'  },  // diretoria: próximos eventos
    { o: 'w', x: 0,  y: 3,  len: 8,  kind: 'quadro'   }   // diretoria: quadro branco
  ];

  /* ===========================================================
     DESENHO
     =========================================================== */

  /** superfície de parede em espaço "u (px ao longo) × v (px para baixo)" */
  function wallFace(ctx, orient, x, y, lenTiles, topZ, fn) {
    const T = ISO.TW;
    let o, a, b;
    if (orient === 'n') {                       // face virada para +y
      o = ISO.toScreen(x, y + 1, topZ);
      a =  ISO.HW / T; b =  ISO.HH / T;
    } else {                                    // 'w' — face virada para +x
      // começa na ponta de baixo e cresce subindo à direita;
      // pelo outro lado o texto sairia espelhado
      o = ISO.toScreen(x + 1, y + lenTiles, topZ);
      a =  ISO.HW / T; b = -ISO.HH / T;
    }
    ctx.save();
    ctx.transform(a, b, 0, 1, o.x, o.y);
    fn(ctx, lenTiles * T);
    ctx.restore();
  }

  /* ---- chão ----
     O piso é fixo: pintar losango por losango a cada quadro era desperdício
     puro. Ele é pintado uma vez num canvas próprio e depois só copiado; só o
     brilho RGB refletido continua sendo calculado a cada quadro.           */
  let pisoCache = null;
  function montaPiso() {
    const x0 = ISO.toScreen(0, H - 1).x - ISO.TW;
    const x1 = ISO.toScreen(W - 1, 0).x + ISO.TW;
    const y0 = ISO.toScreen(0, 0).y - 4;
    const y1 = ISO.toScreen(W - 1, H - 1).y + ISO.TH + 4;
    const cv = document.createElement('canvas');
    cv.width  = Math.ceil(x1 - x0);
    cv.height = Math.ceil(y1 - y0);
    const c = cv.getContext('2d');
    c.translate(-x0, -y0);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const k = kind[idx(x, y)];
        if (k !== FLOOR && k !== DOOR) continue;
        const r = ROOMS[roomOf[idx(x, y)]] || ROOMS.corredor;
        let col = ((x + y) & 1) ? r.floorA : r.floorB;
        if (k === DOOR) col = ISO.shade(r.accent, -0.62);
        ISO.tile(c, x, y, col, 'rgba(255,255,255,.028)');
      }
    }
    // faixas pintadas nas ruas internas (guia da recepção até os departamentos)
    c.save();
    c.globalAlpha = .6;
    for (const gy of [20, 42]) {
      for (let x = 1; x <= W - 2; x++)
        if (walkable(x, gy) && roomAt(x, gy) === 'corredor') ISO.tile(c, x, gy, ISO.rgba(C.guide, .5));
    }
    for (const gx of [31, 64]) {
      for (let y = 1; y <= H - 2; y++)
        if (walkable(gx, y) && roomAt(gx, y) === 'corredor') ISO.tile(c, gx, y, ISO.rgba(C.guide, .5));
    }
    c.restore();
    pisoCache = { cv, x: x0, y: y0 };
  }

  function drawFloor(ctx, t) {
    if (!pisoCache) montaPiso();
    ctx.drawImage(pisoCache.cv, pisoCache.x, pisoCache.y);
    void t;
  }

  /* ---- rótulo flutuante de cada sala ---- */
  function drawRoomLabels(ctx) {
    const put = (r, cx, cy) => {
      const p = ISO.toScreen(cx, cy, 0);
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '600 13px Barlow Semi Condensed, sans-serif';
      ctx.fillStyle = ISO.rgba(r.accent, .34);
      ctx.letterSpacing = '4px';
      ctx.fillText(r.name, p.x, p.y);
      ctx.restore();
    };
    for (const r of Object.values(ROOMS)) {
      if (r.bw === undefined) continue;   // corredor não tem um centro próprio
      put(r, (r.x1 + r.x2) / 2, (r.y1 + r.y2) / 2 + 0.4);
    }
  }

  const cacheGrad = new Map();

  /* ---- uma parede ---- */
  function drawWallTile(ctx, x, y, t, rgbOn, zoom) {
    // afastado, o vidro fumê da divisória some em menos de um pixel
    const detalhe = (zoom === undefined || zoom > 0.7);
    const occ  = wallOccludes(x, y);
    const room = ROOMS[roomOf[idx(x, y)]] || ROOMS.corredor;
    const h    = occ ? PARAPET : WALL_H;

    const showLeft  = !isWall(x, y + 1);   // face virada para +y
    const showRight = !isWall(x + 1, y);   // face virada para +x
    if (!showLeft && !showRight) {
      ISO.plane(ctx, x, y, 1, 1, WALL_H, C.wallTop);
      return;
    }

    const P = ISO.toScreen;
    const base = C.wall;

    const faces = [];
    if (showLeft)  faces.push({ o: 'n', pts: [P(x, y+1, h), P(x+1, y+1, h), P(x+1, y+1, 0), P(x, y+1, 0)], sh: -0.05 });
    if (showRight) faces.push({ o: 'w', pts: [P(x+1, y, h), P(x+1, y+1, h), P(x+1, y+1, 0), P(x+1, y, 0)], sh: -0.3  });

    for (const f of faces) {
      // corpo
      // as coordenadas da face são fixas em espaço de mundo, então o
      // gradiente pode ser criado uma vez só por tile
      const ck = x + ',' + y + ',' + f.o;
      let g = cacheGrad.get(ck);
      if (!g) {
        g = ctx.createLinearGradient(0, f.pts[0].y, 0, f.pts[2].y);
        g.addColorStop(0, ISO.shade(base, f.sh + 0.06));
        g.addColorStop(1, ISO.shade(base, f.sh - 0.28));
        cacheGrad.set(ck, g);
      }
      ISO.quad(ctx, f.pts, g);

      // rodapé preto — acabamento de alumínio escuro, não neon
      if (rgbOn) {
        const strip = [
          f.pts[3], f.pts[2],
          { x: f.pts[2].x, y: f.pts[2].y - 5 },
          { x: f.pts[3].x, y: f.pts[3].y - 5 }
        ];
        ISO.quad(ctx, strip, ISO.rgba(C.frame, .85));
      }
    }

    // topo
    ISO.plane(ctx, x, y, 1, 1, h, occ ? ISO.rgba('#cfd2d8', .4) : C.wallTop);

    if (occ && detalhe) {
      // vidro fumê (cinza neutro) acima do parapeito
      for (const f of faces) {
        const top = [
          P(f.o === 'n' ? x : x + 1, f.o === 'n' ? y + 1 : y,     WALL_H),
          P(x + 1, y + 1, WALL_H),
          P(x + 1, y + 1, h),
          P(f.o === 'n' ? x : x + 1, f.o === 'n' ? y + 1 : y,     h)
        ];
        ISO.quad(ctx, top, ISO.rgba('#d7dade', .16));
        ISO.quad(ctx, top, null, ISO.rgba(C.frame, .14));
      }
      ISO.plane(ctx, x, y, 1, 1, WALL_H, ISO.rgba(room.accent, rgbOn ? .10 : .05));
    }

    // moldura preta no topo da parede — vidro com caixilho escuro, não neon
    if (rgbOn) {
      ISO.plane(ctx, x + .02, y + .02, .96, .96, WALL_H + 1.5, ISO.rgba(C.frame, .9));
    }

    drawSignTile(ctx, x, y, t, rgbOn);
  }

  /**
   * Fatia da placa que pertence a este tile de parede.
   * Uma placa larga tem uma profundidade só; se ela fosse um item solto na
   * ordenação, os tiles de parede depois dela pintariam por cima e a placa
   * parecia enfiada dentro da parede. Recortando por tile, cada pedaço é
   * pintado junto com a sua própria parede.
   */
  function drawSignTile(ctx, x, y, t, rgbOn) {
    for (const s of SIGNS) {
      const cobre = s.o === 'n'
        ? (s.y === y && x >= s.x && x < s.x + s.len)
        : (s.x === x && y >= s.y && y < s.y + s.len);
      if (!cobre) continue;

      // recorte por clip custava caro; agora copia só a fatia da placa que
      // é deste tile, direto do canvas em cache
      const T = ISO.TW;
      const off = s.o === 'n' ? (x - s.x) * T
                              : (s.y + s.len - 1 - y) * T;
      const cv = placaCanvas(s, t, rgbOn);
      wallFace(ctx, s.o, x, y, 1, WALL_H, (c) =>
        c.drawImage(cv, off, 0, T, WALL_H, 0, 0, T, WALL_H));
    }
  }

  /* ---- porta ---- */
  function drawDoorTile(ctx, x, y, t) {
    const d = DOORS.find(d => d.x === x && d.y === y);
    if (!d) return;
    const P = ISO.toScreen;
    const h = 96;

    // batente preto — moldura de porta de vidro, sem neon
    if (d.o === 'h') {
      ISO.quad(ctx, [P(x, y+1, h), P(x+1, y+1, h), P(x+1, y+1, h-4), P(x, y+1, h-4)], ISO.rgba(C.frame, .85));
    } else {
      ISO.quad(ctx, [P(x+1, y, h), P(x+1, y+1, h), P(x+1, y+1, h-4), P(x+1, y, h-4)], ISO.rgba(C.frame, .85));
    }
    void t;
  }

  /** profundidade do painel, para ele entrar na ordenação junto com
      móveis e bonecos — senão ele seria pintado por cima de todo mundo */
  function signDepth(s) {
    return s.o === 'n' ? (s.x + s.len / 2) + (s.y + 1)
                       : (s.x + 1) + (s.y + s.len / 2);
  }

  /* ---- conteúdo de uma placa, em espaço plano de parede ---- */
  function pintaPlaca(c, s, len, t, rgbOn) {
    if (s.kind === 'nome') {
      const padY = 16, hgt = 62;
      c.fillStyle = 'rgba(23,24,28,.92)';
      ISO.rrect(c, 6, padY, len - 12, hgt, 8); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 1; c.stroke();
      signNome(c, len, padY, hgt, rgbOn);
    }
    else if (s.kind === 'equipe')  signEquipe(c, len, t, rgbOn);
    else if (s.kind === 'eventos') signEventos(c, len, rgbOn);
    else if (s.kind === 'quadro')  signQuadro(c, len);
  }

  /* Cada placa é pintada uma vez num canvas próprio e depois só é COPIADA
     para cada tile de parede. Antes ela era redesenhada inteira por tile —
     50 desenhos completos por quadro, vários com shadowBlur, e era daí que
     vinha quase toda a lentidão.                                          */
  const cachePlaca = new Map();
  function placaCanvas(s, t, rgbOn) {
    let c = cachePlaca.get(s);
    if (!c) {
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(s.len * ISO.TW); cv.height = WALL_H;
      c = { cv, ctx: cv.getContext('2d'), t: -1e9, rgb: null };
      cachePlaca.set(s, c);
    }
    // repinta no máximo ~6x por segundo; o olho não vê diferença
    if (t - c.t > 0.16 || c.t > t || c.rgb !== rgbOn) {
      c.t = t; c.rgb = rgbOn;
      c.ctx.clearRect(0, 0, c.cv.width, c.cv.height);
      pintaPlaca(c.ctx, s, c.cv.width, t, rgbOn);
    }
    return c.cv;
  }

  /* ---- logos e painéis nas paredes altas ---- */
  function drawSigns(ctx, t, rgbOn, lista) {
    for (const s of (lista || SIGNS)) {
      const cv = placaCanvas(s, t, rgbOn);
      wallFace(ctx, s.o, s.x, s.y, s.len, WALL_H, (c) => c.drawImage(cv, 0, 0));
    }
  }

  /* ---- painel da equipe: quem está trabalhando agora ---- */
  function signEquipe(c, len, t, rgbOn) {
    const x0 = 8, y0 = 12, w = len - 16, h = 84;
    c.fillStyle = 'rgba(255,255,255,.94)';
    ISO.rrect(c, x0, y0, w, h, 8); c.fill();
    c.strokeStyle = 'rgba(20,22,26,.18)'; c.lineWidth = 1.4; c.stroke();

    c.textBaseline = 'middle'; c.textAlign = 'left';
    c.font = "700 11px 'Barlow Semi Condensed', sans-serif";
    c.fillStyle = '#17181c'; c.letterSpacing = '2px';
    c.fillText('EQUIPE AGORA', x0 + 12, y0 + 12);
    c.letterSpacing = '0px';
    c.strokeStyle = 'rgba(20,22,26,.12)';
    c.beginPath(); c.moveTo(x0 + 10, y0 + 22); c.lineTo(x0 + w - 10, y0 + 22); c.stroke();

    const RO = (typeof ROSTER !== 'undefined') ? ROSTER : null;
    const SI = (typeof SISTEMAS !== 'undefined') ? SISTEMAS : null;
    const n = st => RO ? RO.count(st) : 0;
    const noAr = SI ? SI.todos().filter(s => s.estado === 'no ar' || s.estado === 'web').length : 0;
    const cels = [
      { r: 'TRABALHANDO', v: String(n('trabalhando') + n('reuniao')), cor: '#17181c' },
      { r: 'DESCANSO',    v: String(n('descanso')),                   cor: '#6b6e73' },
      { r: 'OFFLINE',     v: String(n('offline')),                    cor: '#a8abb0' },
      { r: 'SISTEMAS',    v: String(noAr),                            cor: '#17181c' }
    ];
    const cw = (w - 20) / cels.length;
    cels.forEach((cel, i) => {
      const cx = x0 + 10 + i * cw;
      if (i) {
        c.strokeStyle = 'rgba(20,22,26,.1)';
        c.beginPath(); c.moveTo(cx - 2, y0 + 28); c.lineTo(cx - 2, y0 + h - 8); c.stroke();
      }
      c.textAlign = 'left';
      c.font = "600 8.5px 'Barlow Semi Condensed', sans-serif";
      c.fillStyle = 'rgba(40,42,48,.6)';
      c.fillText(cel.r, cx + 8, y0 + 36);
      c.font = "700 20px 'Barlow', sans-serif";
      c.fillStyle = cel.cor;
      c.fillText(cel.v, cx + 8, y0 + 56);
      const amp = rgbOn ? (.45 + .55 * Math.abs(Math.sin(t * 1.1 + i))) : .7;
      c.fillStyle = ISO.rgba(cel.cor, .45);
      c.fillRect(cx + 8, y0 + 66, (cw - 24) * amp, 2.5);
    });
  }

  /* ---- agenda de eventos da diretoria ---- */
  function signEventos(c, len, rgbOn) {
    const evs = (typeof QUADRO !== 'undefined') ? QUADRO.eventos() : [];
    const x0 = 8, y0 = 12, w = len - 16, h = 84;

    c.fillStyle = 'rgba(255,255,255,.95)';
    ISO.rrect(c, x0, y0, w, h, 8); c.fill();
    c.strokeStyle = 'rgba(20,22,26,.18)'; c.lineWidth = 1.4; c.stroke();

    c.textBaseline = 'middle'; c.textAlign = 'left';
    c.font = "700 11px 'Barlow Semi Condensed', sans-serif";
    c.fillStyle = '#17181c'; c.letterSpacing = '2px';
    c.fillText('PRÓXIMOS EVENTOS', x0 + 12, y0 + 13);
    c.letterSpacing = '0px';
    c.strokeStyle = 'rgba(20,22,26,.12)';
    c.beginPath(); c.moveTo(x0 + 10, y0 + 23); c.lineTo(x0 + w - 10, y0 + 23); c.stroke();

    if (!evs.length) {
      c.font = "600 10px 'Barlow Semi Condensed', sans-serif";
      c.fillStyle = 'rgba(70,74,82,.6)';
      c.fillText('nenhum evento marcado', x0 + 14, y0 + 42);
      return;
    }
    evs.slice(0, 4).forEach((e, i) => {
      const ry = y0 + 36 + i * 15;
      c.font = "700 10px 'Barlow', sans-serif";
      c.fillStyle = '#17181c';
      c.fillText(e.data, x0 + 14, ry);
      c.font = "600 10px 'Barlow Semi Condensed', sans-serif";
      c.fillStyle = '#3a3d42';
      c.fillText(e.nome, x0 + 58, ry);
      c.textAlign = 'right';
      c.font = "600 8.5px 'Barlow Semi Condensed', sans-serif";
      c.fillStyle = 'rgba(40,42,48,.7)';
      c.fillText(e.tipo, x0 + w - 14, ry);
      c.textAlign = 'left';
    });
  }

  /* ---- quadro branco de ideias ---- */
  function signQuadro(c, len) {
    const ideias = (typeof QUADRO !== 'undefined') ? QUADRO.ideias() : [];
    const x0 = 10, y0 = 10, w = len - 20, h = 88;

    // moldura de alumínio
    c.fillStyle = '#5b6377';
    ISO.rrect(c, x0 - 3, y0 - 3, w + 6, h + 6, 5); c.fill();
    // superfície branca
    const g = c.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, '#f6f8fb'); g.addColorStop(1, '#dde3ec');
    c.fillStyle = g;
    ISO.rrect(c, x0, y0, w, h, 3); c.fill();
    // reflexo
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.beginPath();
    c.moveTo(x0 + w * .55, y0); c.lineTo(x0 + w, y0);
    c.lineTo(x0 + w, y0 + h * .5); c.closePath(); c.fill();

    c.textBaseline = 'middle'; c.textAlign = 'left';
    c.font = "700 11px 'Barlow Semi Condensed', sans-serif";
    c.fillStyle = '#17181c'; c.letterSpacing = '1.5px';
    c.fillText('IDEIAS', x0 + 12, y0 + 14);
    c.letterSpacing = '0px';
    c.font = "600 8px 'Barlow Semi Condensed', sans-serif";
    c.fillStyle = 'rgba(70,80,100,.7)';
    c.fillText('botão 📌 Quadro', x0 + 58, y0 + 14);
    c.strokeStyle = 'rgba(23,24,28,.35)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x0 + 12, y0 + 22); c.lineTo(x0 + w - 14, y0 + 22); c.stroke();

    const cores = ['#1f5fd0', '#1f8a4c', '#d8342a', '#7b3fc4', '#0f7f92', '#b8620a'];
    ideias.slice(0, 5).forEach((txt, i) => {
      const ry = y0 + 36 + i * 12.5;
      c.fillStyle = cores[i % cores.length];
      c.beginPath(); c.arc(x0 + 17, ry - 1, 2, 0, 7); c.fill();
      c.font = "600 10.5px 'Barlow Semi Condensed', sans-serif";
      c.fillText(txt, x0 + 25, ry);
    });
    if (!ideias.length) {
      c.font = "italic 600 10px 'Barlow Semi Condensed', sans-serif";
      c.fillStyle = 'rgba(70,80,100,.55)';
      c.fillText('quadro vazio', x0 + 25, y0 + 38);
    }
    // canetinhas na bandeja
    ['#d8342a', '#1f5fd0', '#1f8a4c'].forEach((cor, i) => {
      c.fillStyle = cor;
      ISO.rrect(c, x0 + w - 60 + i * 15, y0 + h - 8, 12, 4, 2); c.fill();
    });
  }

  /* ---- placa com o nome do escritório (data/config.json) ---- */
  function signNome(c, len, y0, h, rgbOn) {
    const E = window.ESCRITORIO || {};
    const nome = String(E.nome || 'Escritório de Agentes').toUpperCase();
    const cx = len / 2, cy = y0 + h / 2;
    c.save();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    let tam = 26;
    c.font = `700 ${tam}px 'Barlow', sans-serif`;
    while (tam > 10 && c.measureText(nome).width > len - 36) { tam--; c.font = `700 ${tam}px 'Barlow', sans-serif`; }
    c.fillStyle = '#ffffff';
    if (rgbOn) { c.shadowColor = 'rgba(255,255,255,.55)'; c.shadowBlur = 10; }
    c.fillText(nome, cx, cy - 6);
    c.shadowBlur = 0;
    if (E.subtitulo) {
      c.font = `500 ${Math.min(10, len / 22)}px 'Barlow Semi Condensed', sans-serif`;
      c.fillStyle = 'rgba(210,212,218,.75)'; c.letterSpacing = '2px';
      c.fillText(String(E.subtitulo).toUpperCase().slice(0, 48), cx, cy + 16);
    }
    c.restore();
  }


  /* ---- luminárias e detalhes de teto no chão (decalques) ---- */
  function drawDecals(ctx, t) { /* piso liso: sem logo pintado */ }

  /* ---------- pontos de interesse ---------- */
  const SPAWN = { x: W - 3, y: 31 };          // elevador / recepção, no lobby leste

  return {
    W, H, VOID, FLOOR, WALL, DOOR, C, DEPT_IDS,
    ROOMS, DOORS, SPAWN, WALL_H, PARAPET,
    SIGNS, signDepth,
    kindAt, roomAt, isWall, walkable, setBlocked, wallOccludes,
    drawFloor, drawWallTile, drawDoorTile, drawSigns, drawDecals, drawRoomLabels,
    wallFace
  };
})();
