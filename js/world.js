/* ===========================================================
   world.js — as plantas do GFI HQ Unificado.

   Dois andares de verdade, cada um com a própria grade: o Térreo
   (BPO fiscal/contábil) e o 1º Andar (Software House). criarAndar()
   é uma fábrica — o mesmo desenho (paredes, piso, placas, portas)
   serve pros dois, só muda a planta (salas/portas/placas) que entra.
   app.js troca qual das duas instâncias está "no ar" (WORLD.ANDAR.WORLD).
   =========================================================== */
const WORLD = (() => {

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

  const FLOOR_OPS  = ['#f4f5f7', '#e8eaed'];
  const FLOOR_WARM = ['#f3eee4', '#e8e0cf'];
  const FLOOR_FORM = ['#f2f3f5', '#e6e8eb'];

  /* ===========================================================
     FÁBRICA — recebe a planta (W,H,ROOMS,DOORS,DEPT_IDS,SIGNS,SPAWN) e
     devolve um andar completo, com o mesmo motor de desenho de sempre.
     =========================================================== */
  function criarAndar(def) {
    const { W, H, ROOMS, DOORS, DEPT_IDS, SIGNS } = def;

    const kind   = new Uint8Array(W * H);
    const roomOf = new Array(W * H).fill(null);
    const blocked = new Uint8Array(W * H);

    const idx = (x, y) => y * W + x;
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

    function buildGrid() {
      kind.fill(FLOOR);
      for (let i = 0; i < W * H; i++) roomOf[i] = 'corredor';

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
      kind[idx(W - 1, def.SPAWN.y)] = WALL;   // elevador / entrada, no lobby leste
    }
    buildGrid();

    const kindAt  = (x, y) => inside(x, y) ? kind[idx(x, y)] : VOID;
    const roomAt  = (x, y) => inside(x, y) ? roomOf[idx(x, y)] : null;
    const isWall  = (x, y) => kindAt(x, y) === WALL;

    function walkable(x, y) {
      if (!inside(x, y)) return false;
      const k = kind[idx(x, y)];
      return (k === FLOOR || k === DOOR) && !blocked[idx(x, y)];
    }
    function setBlocked(x, y, v = 1) {
      if (inside(x, y)) blocked[idx(x, y)] = v;
    }

    const WALL_H = 108, PARAPET = 40;

    function wallOccludes(x, y) {
      const a = kindAt(x - 1, y), b = kindAt(x, y - 1);
      return a === FLOOR || a === DOOR || b === FLOOR || b === DOOR;
    }

    /* ---- superfície de parede em espaço "u × v" ---- */
    function wallFace(ctx, orient, x, y, lenTiles, topZ, fn) {
      const T = ISO.TW;
      let o, a, b;
      if (orient === 'n') {
        o = ISO.toScreen(x, y + 1, topZ);
        a =  ISO.HW / T; b =  ISO.HH / T;
      } else {
        o = ISO.toScreen(x + 1, y + lenTiles, topZ);
        a =  ISO.HW / T; b = -ISO.HH / T;
      }
      ctx.save();
      ctx.transform(a, b, 0, 1, o.x, o.y);
      fn(ctx, lenTiles * T);
      ctx.restore();
    }

    /* ---- chão (cacheado) ---- */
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
      c.save();
      c.globalAlpha = .6;
      for (const gy of def.ruasH || []) {
        for (let x = 1; x <= W - 2; x++)
          if (walkable(x, gy) && roomAt(x, gy) === 'corredor') ISO.tile(c, x, gy, ISO.rgba(C.guide, .5));
      }
      for (const gx of def.ruasV || []) {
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
        if (r.bw === undefined) continue;
        put(r, (r.x1 + r.x2) / 2, (r.y1 + r.y2) / 2 + 0.4);
      }
    }

    const cacheGrad = new Map();

    function drawWallTile(ctx, x, y, t, rgbOn, zoom) {
      const detalhe = (zoom === undefined || zoom > 0.7);
      const occ  = wallOccludes(x, y);
      const room = ROOMS[roomOf[idx(x, y)]] || ROOMS.corredor;
      const h    = occ ? PARAPET : WALL_H;

      const showLeft  = !isWall(x, y + 1);
      const showRight = !isWall(x + 1, y);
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
        const ck = x + ',' + y + ',' + f.o;
        let g = cacheGrad.get(ck);
        if (!g) {
          g = ctx.createLinearGradient(0, f.pts[0].y, 0, f.pts[2].y);
          g.addColorStop(0, ISO.shade(base, f.sh + 0.06));
          g.addColorStop(1, ISO.shade(base, f.sh - 0.28));
          cacheGrad.set(ck, g);
        }
        ISO.quad(ctx, f.pts, g);

        if (rgbOn) {
          const strip = [
            f.pts[3], f.pts[2],
            { x: f.pts[2].x, y: f.pts[2].y - 5 },
            { x: f.pts[3].x, y: f.pts[3].y - 5 }
          ];
          ISO.quad(ctx, strip, ISO.rgba(C.frame, .85));
        }
      }

      ISO.plane(ctx, x, y, 1, 1, h, occ ? ISO.rgba('#cfd2d8', .4) : C.wallTop);

      if (occ && detalhe) {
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

      if (rgbOn) {
        ISO.plane(ctx, x + .02, y + .02, .96, .96, WALL_H + 1.5, ISO.rgba(C.frame, .9));
      }

      drawSignTile(ctx, x, y, t, rgbOn);
    }

    function drawSignTile(ctx, x, y, t, rgbOn) {
      for (const s of SIGNS) {
        const cobre = s.o === 'n'
          ? (s.y === y && x >= s.x && x < s.x + s.len)
          : (s.x === x && y >= s.y && y < s.y + s.len);
        if (!cobre) continue;

        const T = ISO.TW;
        const off = s.o === 'n' ? (x - s.x) * T
                                : (s.y + s.len - 1 - y) * T;
        const cv = placaCanvas(s, t, rgbOn);
        wallFace(ctx, s.o, x, y, 1, WALL_H, (c) =>
          c.drawImage(cv, off, 0, T, WALL_H, 0, 0, T, WALL_H));
      }
    }

    function drawDoorTile(ctx, x, y, t) {
      const d = DOORS.find(d => d.x === x && d.y === y);
      if (!d) return;
      const P = ISO.toScreen;
      const h = 96;
      if (d.o === 'h') {
        ISO.quad(ctx, [P(x, y+1, h), P(x+1, y+1, h), P(x+1, y+1, h-4), P(x, y+1, h-4)], ISO.rgba(C.frame, .85));
      } else {
        ISO.quad(ctx, [P(x+1, y, h), P(x+1, y+1, h), P(x+1, y+1, h-4), P(x+1, y, h-4)], ISO.rgba(C.frame, .85));
      }
      void t;
    }

    function signDepth(s) {
      return s.o === 'n' ? (s.x + s.len / 2) + (s.y + 1)
                         : (s.x + 1) + (s.y + s.len / 2);
    }

    function pintaPlaca(c, s, len, t, rgbOn) {
      if (s.kind === 'nome') {
        const padY = 16, hgt = 62;
        c.fillStyle = 'rgba(23,24,28,.92)';
        ISO.rrect(c, 6, padY, len - 12, hgt, 8); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 1; c.stroke();
        signNome(c, len, padY, hgt, rgbOn, def.subtitulo);
      }
      else if (s.kind === 'equipe')  signEquipe(c, len, t, rgbOn, def);
      else if (s.kind === 'eventos') signEventos(c, len, rgbOn);
      else if (s.kind === 'quadro')  signQuadro(c, len);
    }

    const cachePlaca = new Map();
    function placaCanvas(s, t, rgbOn) {
      let c = cachePlaca.get(s);
      if (!c) {
        const cv = document.createElement('canvas');
        cv.width = Math.ceil(s.len * ISO.TW); cv.height = WALL_H;
        c = { cv, ctx: cv.getContext('2d'), t: -1e9, rgb: null };
        cachePlaca.set(s, c);
      }
      if (t - c.t > 0.16 || c.t > t || c.rgb !== rgbOn) {
        c.t = t; c.rgb = rgbOn;
        c.ctx.clearRect(0, 0, c.cv.width, c.cv.height);
        pintaPlaca(c.ctx, s, c.cv.width, t, rgbOn);
      }
      return c.cv;
    }

    function drawSigns(ctx, t, rgbOn, lista) {
      for (const s of (lista || SIGNS)) {
        const cv = placaCanvas(s, t, rgbOn);
        wallFace(ctx, s.o, s.x, s.y, s.len, WALL_H, (c) => c.drawImage(cv, 0, 0));
      }
    }

    function drawDecals(ctx, t) { /* piso liso: sem logo pintado */ }

    return {
      W, H, VOID, FLOOR, WALL, DOOR, C, DEPT_IDS, ROOMS, DOORS,
      SPAWN: def.SPAWN, WALL_H, PARAPET, SIGNS, signDepth,
      kindAt, roomAt, isWall, walkable, setBlocked, wallOccludes,
      drawFloor, drawWallTile, drawDoorTile, drawSigns, drawDecals, drawRoomLabels,
      wallFace
    };
  }

  /* ===========================================================
     PAINÉIS — função de cada "placa" na parede alta, genérica para
     qualquer andar (lê ROSTER inteiro, não é por andar).
     =========================================================== */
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
        c.strokeStyle = 'rgba(255,255,255,.07)';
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

  function signQuadro(c, len) {
    const ideias = (typeof QUADRO !== 'undefined') ? QUADRO.ideias() : [];
    const x0 = 10, y0 = 10, w = len - 20, h = 88;

    c.fillStyle = '#5b6377';
    ISO.rrect(c, x0 - 3, y0 - 3, w + 6, h + 6, 5); c.fill();
    const g = c.createLinearGradient(0, y0, 0, y0 + h);
    g.addColorStop(0, '#f6f8fb'); g.addColorStop(1, '#dde3ec');
    c.fillStyle = g;
    ISO.rrect(c, x0, y0, w, h, 3); c.fill();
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
    ['#d8342a', '#1f5fd0', '#1f8a4c'].forEach((cor, i) => {
      c.fillStyle = cor;
      ISO.rrect(c, x0 + w - 60 + i * 15, y0 + h - 8, 12, 4, 2); c.fill();
    });
  }

  function signNome(c, len, y0, h, rgbOn, subtitulo) {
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
    const sub = subtitulo || E.subtitulo;
    if (sub) {
      c.font = `500 ${Math.min(10, len / 22)}px 'Barlow Semi Condensed', sans-serif`;
      c.fillStyle = 'rgba(210,212,218,.75)'; c.letterSpacing = '2px';
      c.fillText(String(sub).toUpperCase().slice(0, 48), cx, cy + 16);
    }
    c.restore();
  }

  /* ===========================================================
     PLANTA — TÉRREO (BPO fiscal/contábil). Grade 108x63, 3x3 salas.
     =========================================================== */
  const DEPT_IDS_TERREO = ['fiscal', 'pessoal', 'societario', 'contabil', 'planejamento', 'relacionamento'];
  const ROOMS_TERREO = {
    diretoria: {
      id: 'diretoria', name: 'DIRETORIA', short: 'Diretoria',
      bx: 0, by: 0, bw: 30, bh: 19, x1: 1, y1: 1, x2: 28, y2: 17,
      accent: C.woodDk, floorA: FLOOR_WARM[0], floorB: FLOOR_WARM[1],
      desc: 'Sua sala. Piso de madeira, troféu, quadro de ideias e duas estações premium.'
    },
    fiscal: {
      id: 'fiscal', name: 'FISCAL & TRIBUTÁRIO', short: 'Fiscal',
      bx: 33, by: 0, bw: 30, bh: 19, x1: 34, y1: 1, x2: 61, y2: 17,
      accent: '#2b2d31', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Apuração de impostos, SPED e conferência de guias — o motor fiscal da GFI.'
    },
    planejamento: {
      id: 'planejamento', name: 'PLANEJAMENTO TRIBUTÁRIO & CONSULTORIA', short: 'Planejamento',
      bx: 66, by: 0, bw: 30, bh: 19, x1: 67, y1: 1, x2: 94, y2: 17,
      accent: '#44474c', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Regime tributário, recuperação de créditos e reforma CBS/IBS — onde a estratégia nasce.'
    },
    societario: {
      id: 'societario', name: 'SOCIETÁRIO & JURÍDICO', short: 'Societário',
      bx: 0, by: 22, bw: 30, bh: 19, x1: 1, y1: 23, x2: 28, y2: 39,
      accent: '#3b3e43', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Abertura, alteração e baixa de empresas, due diligence e resposta a fiscalização.'
    },
    pessoal: {
      id: 'pessoal', name: 'DEPARTAMENTO PESSOAL — RH & FOLHA', short: 'Pessoal',
      bx: 33, by: 22, bw: 30, bh: 19, x1: 34, y1: 23, x2: 61, y2: 39,
      accent: '#55585d', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Folha, admissão, férias, 13º e eSocial — quem cuida de cada colaborador do cliente.'
    },
    contabil: {
      id: 'contabil', name: 'CONTÁBIL & FECHAMENTO', short: 'Contábil',
      bx: 66, by: 22, bw: 30, bh: 19, x1: 67, y1: 23, x2: 94, y2: 39,
      accent: '#2b2d31', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Fechamento mensal, conciliações, balancete e plano de contas — o livro-caixa da casa.'
    },
    relacionamento: {
      id: 'relacionamento', name: 'RELACIONAMENTO, COBRANÇA & FINANCEIRO', short: 'Relacionamento',
      bx: 0, by: 44, bw: 30, bh: 19, x1: 1, y1: 45, x2: 28, y2: 61,
      accent: '#44474c', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Fluxo de caixa, cobrança de honorários e o relacionamento do dia a dia com o cliente.'
    },
    lounge: {
      id: 'lounge', name: 'DESCANSO & LOUNGE', short: 'Lounge',
      bx: 33, by: 44, bw: 30, bh: 19, x1: 34, y1: 45, x2: 61, y2: 61,
      accent: C.wood, floorA: FLOOR_WARM[0], floorB: FLOOR_WARM[1],
      desc: 'Sala fechada, separada da operação. Arcade, pebolim, sofás, TV e bar.'
    },
    reuniao: {
      id: 'reuniao', name: 'SALA DE REUNIÃO', short: 'Reunião',
      bx: 66, by: 44, bw: 30, bh: 19, x1: 67, y1: 45, x2: 94, y2: 61,
      accent: '#2b2d31', floorA: FLOOR_FORM[0], floorB: FLOOR_FORM[1],
      desc: 'Mesa de oito lugares e painel de vidro. É aqui que os agentes se reúnem.'
    },
    corredor: {
      id: 'corredor', name: 'RECEPÇÃO & CIRCULAÇÃO', short: 'Corredor',
      accent: '#6b6e73', floorA: '#eff0f2', floorB: '#e3e5e8',
      desc: 'Recepção, elevador e as ruas internas que ligam os departamentos deste andar.'
    }
  };
  const DOORS_TERREO = [
    { x: 14, y: 18, o: 'h' }, { x: 15, y: 18, o: 'h' },
    { x: 47, y: 18, o: 'h' }, { x: 48, y: 18, o: 'h' },
    { x: 80, y: 18, o: 'h' }, { x: 81, y: 18, o: 'h' },
    { x: 14, y: 22, o: 'h' }, { x: 15, y: 22, o: 'h' },
    { x: 47, y: 22, o: 'h' }, { x: 48, y: 22, o: 'h' },
    { x: 80, y: 22, o: 'h' }, { x: 81, y: 22, o: 'h' },
    { x: 14, y: 44, o: 'h' }, { x: 15, y: 44, o: 'h' },
    { x: 47, y: 44, o: 'h' }, { x: 48, y: 44, o: 'h' },
    { x: 80, y: 44, o: 'h' }, { x: 81, y: 44, o: 'h' }
  ];
  const SIGNS_TERREO = [
    { o: 'n', x: 36, y: 0, len: 10, kind: 'equipe'   },
    { o: 'n', x: 88, y: 0, len: 14, kind: 'nome'     },
    { o: 'n', x: 2,  y: 0, len: 9,  kind: 'eventos'  },
    { o: 'w', x: 0,  y: 3, len: 8,  kind: 'quadro'   }
  ];
  const DEF_TERREO = {
    nome: 'Térreo', subtitulo: '', andar: 'terreo',
    W: 108, H: 63, ROOMS: ROOMS_TERREO, DOORS: DOORS_TERREO,
    DEPT_IDS: DEPT_IDS_TERREO, SIGNS: SIGNS_TERREO,
    SPAWN: { x: 105, y: 31 },
    ruasH: [20, 42], ruasV: [31, 64]
  };

  /* ===========================================================
     PLANTA — 1º ANDAR (Software House). Grade compacta própria:
     3 colunas x 5 linhas (11 departamentos + a reunião e o lounge
     deste andar), bem mais curta que esticar o térreo pra baixo.
     =========================================================== */
  const DEPT_IDS_SH = [
    'sh-direcao', 'sh-marketing', 'sh-comercial', 'sh-discovery',
    'sh-produto', 'sh-engenharia', 'sh-qa', 'sh-plataforma',
    'sh-seguranca', 'sh-projetos', 'sh-cs'
  ];
  function salaSH(col, row, id, nome, curto, accent, desc) {
    const bx = [0, 33, 66][col], by = [0, 22, 44, 66, 88][row];
    return {
      id, name: nome, short: curto, bx, by, bw: 30, bh: 19,
      x1: bx + 1, y1: by + 1, x2: bx + 28, y2: by + 17,
      accent, floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1], desc
    };
  }
  const ROOMS_SH = {
    'sh-direcao':    salaSH(0, 0, 'sh-direcao',    'SOFTWARE HOUSE — DIREÇÃO',    'Direção',    '#c9960e', 'CEO, inteligência de estado e governança de dados.'),
    'sh-produto':    salaSH(1, 0, 'sh-produto',    'SOFTWARE HOUSE — PRODUTO',    'Produto',    '#a855f7', 'Product strategy, UX e IA embarcada nos produtos financeiros.'),
    'sh-seguranca':  salaSH(2, 0, 'sh-seguranca',  'SOFTWARE HOUSE — SEGURANÇA',  'Segurança',  '#ef4444', 'Criptografia, OAuth2, threat modeling e conformidade LGPD.'),
    'sh-marketing':  salaSH(0, 1, 'sh-marketing',  'SOFTWARE HOUSE — MARKETING',  'Marketing',  '#ec4899', 'GTM, inteligência de mercado, growth, pricing e pesquisa.'),
    'sh-engenharia': salaSH(1, 1, 'sh-engenharia', 'SOFTWARE HOUSE — ENGENHARIA', 'Engenharia', '#06b6d4', 'Backend, frontend, integrações, BI e plataforma SaaS do SGF.'),
    'sh-projetos':   salaSH(2, 1, 'sh-projetos',   'SOFTWARE HOUSE — PROJETOS',   'Projetos',   '#8b5cf6', 'Cronograma, capacidade, dependências e status de entregas.'),
    'sh-comercial':  salaSH(0, 2, 'sh-comercial',  'SOFTWARE HOUSE — COMERCIAL',  'Comercial',  '#f97316', 'Qualificação, demonstração, proposta e fechamento de contrato.'),
    'sh-qa':         salaSH(1, 2, 'sh-qa',         'SOFTWARE HOUSE — QA',         'QA',         '#22d3ee', 'Mutation testing, CI/CD e poder de veto sobre qualquer merge.'),
    'sh-cs':         salaSH(2, 2, 'sh-cs',         'SOFTWARE HOUSE — CS',         'CS',         '#10b981', 'Implantação, migração, treinamento e sucesso do cliente do SGF.'),
    'sh-discovery':  salaSH(0, 3, 'sh-discovery',  'SOFTWARE HOUSE — DISCOVERY',  'Discovery',  '#84cc16', 'Entrevistas, mapeamento de processos e requisitos antes de construir.'),
    'sh-plataforma': salaSH(1, 3, 'sh-plataforma', 'SOFTWARE HOUSE — PLATAFORMA', 'Plataforma', '#64748b', 'Deploy, VPS, Docker, monitoramento e resposta a incidentes.'),
    reuniao: {
      id: 'reuniao', name: 'SALA DE REUNIÃO', short: 'Reunião',
      bx: 66, by: 66, bw: 30, bh: 19, x1: 67, y1: 67, x2: 94, y2: 83,
      accent: '#2b2d31', floorA: FLOOR_FORM[0], floorB: FLOOR_FORM[1],
      desc: 'Mesa de reunião da Software House — daily, review e alinhamento com a direção.'
    },
    lounge: {
      id: 'lounge', name: 'DESCANSO & LOUNGE', short: 'Lounge',
      bx: 33, by: 88, bw: 30, bh: 19, x1: 34, y1: 89, x2: 61, y2: 105,
      accent: C.wood, floorA: FLOOR_WARM[0], floorB: FLOOR_WARM[1],
      desc: 'Sala de descanso da Software House. Sofás, TV e café.'
    },
    corredor: {
      id: 'corredor', name: 'RECEPÇÃO & CIRCULAÇÃO', short: 'Corredor',
      accent: '#6b6e73', floorA: '#eff0f2', floorB: '#e3e5e8',
      desc: 'Recepção, elevador e as ruas internas deste andar.'
    }
  };
  const DOORS_SH = [
    { x: 14, y: 18, o: 'h' }, { x: 15, y: 18, o: 'h' },   // sh-direcao  -> rua 19-21
    { x: 47, y: 18, o: 'h' }, { x: 48, y: 18, o: 'h' },   // sh-produto  -> rua 19-21
    { x: 80, y: 18, o: 'h' }, { x: 81, y: 18, o: 'h' },   // sh-seguranca-> rua 19-21

    { x: 14, y: 22, o: 'h' }, { x: 15, y: 22, o: 'h' },   // sh-marketing  -> rua 19-21
    { x: 47, y: 22, o: 'h' }, { x: 48, y: 22, o: 'h' },   // sh-engenharia -> rua 19-21
    { x: 80, y: 22, o: 'h' }, { x: 81, y: 22, o: 'h' },   // sh-projetos   -> rua 19-21

    { x: 14, y: 44, o: 'h' }, { x: 15, y: 44, o: 'h' },   // sh-comercial -> rua 41-43
    { x: 47, y: 44, o: 'h' }, { x: 48, y: 44, o: 'h' },   // sh-qa        -> rua 41-43
    { x: 80, y: 44, o: 'h' }, { x: 81, y: 44, o: 'h' },   // sh-cs        -> rua 41-43

    { x: 14, y: 66, o: 'h' }, { x: 15, y: 66, o: 'h' },   // sh-discovery  -> rua 63-65
    { x: 47, y: 66, o: 'h' }, { x: 48, y: 66, o: 'h' },   // sh-plataforma -> rua 63-65
    { x: 80, y: 66, o: 'h' }, { x: 81, y: 66, o: 'h' },   // reuniao       -> rua 63-65

    { x: 47, y: 88, o: 'h' }, { x: 48, y: 88, o: 'h' }    // lounge -> rua 85-87
  ];
  const SIGNS_SH = [
    { o: 'n', x: 2,  y: 0,  len: 9,  kind: 'equipe' },
    { o: 'n', x: 68, y: 0,  len: 16, kind: 'nome'   }
  ];
  const DEF_SH = {
    nome: 'Software House', subtitulo: 'quem constrói o SGF', andar: 'sh',
    W: 112, H: 108, ROOMS: ROOMS_SH, DOORS: DOORS_SH,
    DEPT_IDS: DEPT_IDS_SH, SIGNS: SIGNS_SH,
    SPAWN: { x: 109, y: 54 },
    ruasH: [20, 42, 64, 86], ruasV: [31, 64]
  };

  /* ===========================================================
     PLANTA — 2º ANDAR (Marketing). Grade compacta própria: 3 colunas
     x 6 linhas (16 departamentos dos squads do Xquads + reunião e
     lounge deste andar), no mesmo molde da Software House.
     =========================================================== */
  const DEPT_IDS_MKT = [
    'mkt-direcao', 'mkt-conselho', 'mkt-marketing', 'mkt-brand-estrategia', 'mkt-brand-identidade', 'mkt-design', 'mkt-copy-direct', 'mkt-copy-ofertas', 'mkt-copy-funis',
    'mkt-trafego-plataformas', 'mkt-trafego-performance', 'mkt-storytelling', 'mkt-hormozi-growth', 'mkt-hormozi-scale', 'mkt-dados', 'mkt-movimento'
  ];
  const ROOMS_MKT = {
    'mkt-direcao': { id: 'mkt-direcao', name: 'MARKETING — C-SUITE VIRTUAL', short: 'C-Suite',
      bx: 0, by: 0, bw: 30, bh: 19, x1: 1, y1: 1, x2: 28, y2: 17,
      accent: '#c9960e', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'CEO, COO, CMO, CTO, CIO e CAIO virtuais — visão, operação, marketing, tecnologia e IA sob um só teto.' },
    'mkt-conselho': { id: 'mkt-conselho', name: 'MARKETING — CONSELHO CONSULTIVO', short: 'Conselho',
      bx: 33, by: 0, bw: 30, bh: 19, x1: 34, y1: 1, x2: 61, y2: 17,
      accent: '#0ea5e9', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: '11 conselheiros lendários — Dalio, Munger, Naval, Thiel, Hoffman, Sinek, Brené Brown e mais.' },
    'mkt-marketing': { id: 'mkt-marketing', name: 'MARKETING SQUAD', short: 'Marketing',
      bx: 66, by: 0, bw: 30, bh: 19, x1: 67, y1: 1, x2: 94, y2: 17,
      accent: '#ec4899', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'O squad de elite ponta a ponta: mensagem, copy, criativo e tráfego pago, sob um orquestrador.' },
    'mkt-brand-estrategia': { id: 'mkt-brand-estrategia', name: 'BRAND — ESTRATÉGIA & POSICIONAMENTO', short: 'Brand Estratégia',
      bx: 0, by: 22, bw: 30, bh: 19, x1: 1, y1: 23, x2: 28, y2: 39,
      accent: '#a855f7', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Brand equity, positioning e as leis de Al Ries — onde a marca decide o que não vai fazer.' },
    'mkt-brand-identidade': { id: 'mkt-brand-identidade', name: 'BRAND — IDENTIDADE & VOZ', short: 'Brand Identidade',
      bx: 33, by: 22, bw: 30, bh: 19, x1: 34, y1: 23, x2: 61, y2: 39,
      accent: '#c084fc', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Identidade visual, naming, arquétipos e arquitetura de marca — a voz e a cara da marca.' },
    'mkt-design': { id: 'mkt-design', name: 'DESIGN SQUAD', short: 'Design',
      bx: 66, by: 22, bw: 30, bh: 19, x1: 67, y1: 23, x2: 94, y2: 39,
      accent: '#14b8a6', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Design systems, UX, UI e visual — de Brad Frost a Dan Mall, componente por componente.' },
    'mkt-copy-direct': { id: 'mkt-copy-direct', name: 'COPY — DIRECT RESPONSE', short: 'Copy Direct',
      bx: 0, by: 44, bw: 30, bh: 19, x1: 1, y1: 45, x2: 28, y2: 61,
      accent: '#ef4444', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Os lendários do direct response — Gary Halbert, Gary Bencivenga, Claude Hopkins, Clayton Makepeace.' },
    'mkt-copy-ofertas': { id: 'mkt-copy-ofertas', name: 'COPY — OFERTAS & PERSUASÃO', short: 'Copy Ofertas',
      bx: 33, by: 44, bw: 30, bh: 19, x1: 34, y1: 45, x2: 61, y2: 61,
      accent: '#f97316', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Sales pages, ofertas e ciência da persuasão — Cialdini, Chris Voss, David Ogilvy.' },
    'mkt-copy-funis': { id: 'mkt-copy-funis', name: 'COPY — FUNIS & CRESCIMENTO', short: 'Copy Funis',
      bx: 66, by: 44, bw: 30, bh: 19, x1: 67, y1: 45, x2: 94, y2: 61,
      accent: '#fb7185', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Funis, VSLs, e-mail e growth moderno — Russell Brunson, Dan Kennedy, Alex Hormozi.' },
    'mkt-trafego-plataformas': { id: 'mkt-trafego-plataformas', name: 'TRÁFEGO — PLATAFORMAS', short: 'Tráfego Plataformas',
      bx: 0, by: 66, bw: 30, bh: 19, x1: 1, y1: 67, x2: 28, y2: 83,
      accent: '#eab308', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Especialistas por plataforma — Meta, Google, YouTube — tráfego pago de ponta a ponta.' },
    'mkt-trafego-performance': { id: 'mkt-trafego-performance', name: 'TRÁFEGO — PERFORMANCE', short: 'Tráfego Performance',
      bx: 33, by: 66, bw: 30, bh: 19, x1: 34, y1: 67, x2: 61, y2: 83,
      accent: '#facc15', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Media buying, análise de criativo, tracking e scaling — a sala de máquinas do tráfego pago.' },
    'mkt-storytelling': { id: 'mkt-storytelling', name: 'STORYTELLING SQUAD', short: 'Storytelling',
      bx: 66, by: 66, bw: 30, bh: 19, x1: 67, y1: 67, x2: 94, y2: 83,
      accent: '#6366f1', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: '12 mestres da narrativa — mitologia, roteiro, narrativa pessoal e de negócios, improviso e pitch.' },
    'mkt-hormozi-growth': { id: 'mkt-hormozi-growth', name: 'HORMOZI — OFERTAS & AQUISIÇÃO', short: 'Hormozi Growth',
      bx: 0, by: 88, bw: 30, bh: 19, x1: 1, y1: 89, x2: 28, y2: 105,
      accent: '#22c55e', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Os frameworks de Alex Hormozi aplicados: ofertas, leads, preço, fechamento, anúncios e lançamento.' },
    'mkt-hormozi-scale': { id: 'mkt-hormozi-scale', name: 'HORMOZI — RETENÇÃO & ESCALA', short: 'Hormozi Scale',
      bx: 33, by: 88, bw: 30, bh: 19, x1: 34, y1: 89, x2: 61, y2: 105,
      accent: '#16a34a', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Auditoria, modelos de negócio, retenção e escala — a segunda metade do playbook Hormozi.' },
    'mkt-dados': { id: 'mkt-dados', name: 'DATA SQUAD', short: 'Dados',
      bx: 66, by: 88, bw: 30, bh: 19, x1: 67, y1: 89, x2: 94, y2: 105,
      accent: '#06b6d4', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Analytics, CLV, growth, comunidade e customer success — decisão orientada a dado.' },
    'mkt-movimento': { id: 'mkt-movimento', name: 'MOVEMENT SQUAD', short: 'Movimento',
      bx: 0, by: 110, bw: 30, bh: 19, x1: 1, y1: 111, x2: 28, y2: 127,
      accent: '#84cc16', floorA: FLOOR_OPS[0], floorB: FLOOR_OPS[1],
      desc: 'Fenomenologia, identidade, manifestos e ciclos de crescimento para construir movimentos.' },
    reuniao: { id: 'reuniao', name: 'SALA DE REUNIÃO', short: 'Reunião',
      bx: 33, by: 110, bw: 30, bh: 19, x1: 34, y1: 111, x2: 61, y2: 127,
      accent: '#2b2d31', floorA: FLOOR_FORM[0], floorB: FLOOR_FORM[1],
      desc: 'Mesa de reunião do Marketing — briefing de campanha e revisão de squad.' },
    lounge: { id: 'lounge', name: 'DESCANSO & LOUNGE', short: 'Lounge',
      bx: 66, by: 110, bw: 30, bh: 19, x1: 67, y1: 111, x2: 94, y2: 127,
      accent: C.wood, floorA: FLOOR_WARM[0], floorB: FLOOR_WARM[1],
      desc: 'Sala de descanso do andar de Marketing. Sofás, TV e café.' },
    corredor: { id: 'corredor', name: 'RECEPÇÃO & CIRCULAÇÃO', short: 'Corredor',
      accent: '#6b6e73', floorA: '#eff0f2', floorB: '#e3e5e8',
      desc: 'Recepção, elevador e as ruas internas deste andar.' }
  };
  const DOORS_MKT = [
    { x: 14, y: 18, o: 'h' }, { x: 15, y: 18, o: 'h' },
    { x: 14, y: 22, o: 'h' }, { x: 15, y: 22, o: 'h' },
    { x: 14, y: 40, o: 'h' }, { x: 15, y: 40, o: 'h' },
    { x: 14, y: 44, o: 'h' }, { x: 15, y: 44, o: 'h' },
    { x: 14, y: 62, o: 'h' }, { x: 15, y: 62, o: 'h' },
    { x: 14, y: 66, o: 'h' }, { x: 15, y: 66, o: 'h' },
    { x: 14, y: 84, o: 'h' }, { x: 15, y: 84, o: 'h' },
    { x: 14, y: 88, o: 'h' }, { x: 15, y: 88, o: 'h' },
    { x: 14, y: 106, o: 'h' }, { x: 15, y: 106, o: 'h' },
    { x: 14, y: 110, o: 'h' }, { x: 15, y: 110, o: 'h' },
    { x: 47, y: 18, o: 'h' }, { x: 48, y: 18, o: 'h' },
    { x: 47, y: 22, o: 'h' }, { x: 48, y: 22, o: 'h' },
    { x: 47, y: 40, o: 'h' }, { x: 48, y: 40, o: 'h' },
    { x: 47, y: 44, o: 'h' }, { x: 48, y: 44, o: 'h' },
    { x: 47, y: 62, o: 'h' }, { x: 48, y: 62, o: 'h' },
    { x: 47, y: 66, o: 'h' }, { x: 48, y: 66, o: 'h' },
    { x: 47, y: 84, o: 'h' }, { x: 48, y: 84, o: 'h' },
    { x: 47, y: 88, o: 'h' }, { x: 48, y: 88, o: 'h' },
    { x: 47, y: 106, o: 'h' }, { x: 48, y: 106, o: 'h' },
    { x: 47, y: 110, o: 'h' }, { x: 48, y: 110, o: 'h' },
    { x: 80, y: 18, o: 'h' }, { x: 81, y: 18, o: 'h' },
    { x: 80, y: 22, o: 'h' }, { x: 81, y: 22, o: 'h' },
    { x: 80, y: 40, o: 'h' }, { x: 81, y: 40, o: 'h' },
    { x: 80, y: 44, o: 'h' }, { x: 81, y: 44, o: 'h' },
    { x: 80, y: 62, o: 'h' }, { x: 81, y: 62, o: 'h' },
    { x: 80, y: 66, o: 'h' }, { x: 81, y: 66, o: 'h' },
    { x: 80, y: 84, o: 'h' }, { x: 81, y: 84, o: 'h' },
    { x: 80, y: 88, o: 'h' }, { x: 81, y: 88, o: 'h' },
    { x: 80, y: 106, o: 'h' }, { x: 81, y: 106, o: 'h' },
    { x: 80, y: 110, o: 'h' }, { x: 81, y: 110, o: 'h' }
  ];
  const SIGNS_MKT = [
    { o: 'n', x: 2,  y: 0,  len: 9,  kind: 'equipe' },
    { o: 'n', x: 68, y: 0,  len: 16, kind: 'nome'   }
  ];
  const DEF_MKT = {
    nome: 'Marketing', subtitulo: 'squads do Xquads', andar: 'mkt',
    W: 112, H: 130, ROOMS: ROOMS_MKT, DOORS: DOORS_MKT,
    DEPT_IDS: DEPT_IDS_MKT, SIGNS: SIGNS_MKT,
    SPAWN: { x: 109, y: 65 },
    ruasH: [20, 42, 64, 86, 108], ruasV: [31, 64]
  };

  const TERREO = criarAndar(DEF_TERREO);
  const SH = criarAndar(DEF_SH);
  const MKT = criarAndar(DEF_MKT);
  const ANDARES = { terreo: TERREO, sh: SH, mkt: MKT };

  /* O WORLD que o resto do app usa (js/furniture.js, js/app.js) continua
     um objeto "achatado" — WORLD.ROOMS, WORLD.W, WORLD.kindAt(...) — exatamente
     como sempre foi, pra não precisar mudar uma linha em quem já lê WORLD.x.
     Trocar de andar só copia por cima as propriedades do andar novo; quem
     já tinha WORLD guardado enxerga a mudança na hora, porque é o mesmo
     objeto.                                                                 */
  const WORLD_PUBLIC = Object.assign({}, TERREO, {
    ANDARES,
    andarId: 'terreo',
    TERREO_DEPTS: DEPT_IDS_TERREO,
    SH_DEPTS: DEPT_IDS_SH,
    MKT_DEPTS: DEPT_IDS_MKT,
    trocarAndar(id) {
      if (!ANDARES[id] || id === WORLD_PUBLIC.andarId) return false;
      Object.assign(WORLD_PUBLIC, ANDARES[id]);
      WORLD_PUBLIC.andarId = id;
      return true;
    }
  });
  return WORLD_PUBLIC;
})();
