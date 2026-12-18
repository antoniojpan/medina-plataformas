// motor.js — Simulación pura del juego de plataformas (sin DOM).
// Unidades: píxeles del lienzo interno (480 × 272), tiempo en segundos.

export const TILE = 16;
export const FILAS = 17;
export const ANCHO = 480;
export const ALTO = 272;

export const SOLIDOS = new Set(['#', 'B', '?', '!', 'X', 'S', 'P']);
export const esSolido = (c) => SOLIDOS.has(c);
export const esPlataforma = (c) => c === '=';

export const FISICA = {
  VEL_MAX: 126,
  ACEL: 1150,
  ACEL_AIRE: 780,
  FRENADO: 1300,
  FRENADO_AIRE: 260,
  GRAVEDAD: 1400,
  GRAVEDAD_SOLTAR: 2500,
  SALTO: 448,
  VEL_CAIDA_MAX: 430,
  COYOTE: 0.09,
  BUFFER: 0.12,
  PEQ_W: 10,
  PEQ_H: 14,
  GRAN_W: 10,
  GRAN_H: 22,
  INVULN: 1.5,
  REBOTE: 300,
  REBOTE_SALTO: 360,
};

export const ENEMIGOS = {
  paloma: { w: 14, h: 12, vel: 22, volador: false, puntos: 100 },
  raton: { w: 14, h: 10, vel: 44, volador: false, puntos: 200 },
  vencejo: { w: 12, h: 10, vel: 34, volador: true, rango: 46, puntos: 200 },
};

// ---------------------------------------------------------------- utilidades

const acercar = (v, objetivo, paso) => {
  if (v < objetivo) return Math.min(v + paso, objetivo);
  if (v > objetivo) return Math.max(v - paso, objetivo);
  return v;
};

export const solapan = (a, b) =>
  a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

const caja = (e) => ({ x: e.x, y: e.y, w: e.w, h: e.h });

// ---------------------------------------------------------------- carga

function entidadDesdeDef(d) {
  if (ENEMIGOS[d.tipo]) {
    const cfg = ENEMIGOS[d.tipo];
    const e = {
      tipo: d.tipo,
      w: cfg.w,
      h: cfg.h,
      vx: 0,
      vy: 0,
      dir: d.dir ?? 1,
      estado: 'vivo',
      estadoT: 0,
      anim: 0,
      enSuelo: true,
      baseY: 0,
      fase: d.fase ?? ((d.tx * 0.73 + d.ty * 1.37) % 6.28),
      rango: d.rango ?? cfg.rango,
    };
    if (cfg.volador) {
      e.anchorX = d.tx * TILE + TILE / 2;
      e.anchorY = d.ty * TILE + TILE / 2;
      e.x = e.anchorX - e.w / 2;
      e.y = e.anchorY - e.h / 2;
    } else {
      e.x = d.tx * TILE + (TILE - e.w) / 2;
      e.y = (d.ty + 1) * TILE - e.h;
    }
    return e;
  }
  const dims = {
    esparrago: { w: 10, h: 12 },
    sello: { w: 12, h: 12 },
    alfajor: { w: 12, h: 12 },
  }[d.tipo];
  if (!dims) return null;
  const e = {
    tipo: d.tipo,
    w: dims.w,
    h: dims.h,
    x: d.tx * TILE + (TILE - dims.w) / 2,
    y: d.ty * TILE + (TILE - dims.h) / 2,
    vx: 0,
    vy: 0,
    dir: d.dir ?? 1,
    estado: 'vivo',
    anim: 0,
    fase: d.tx * 0.6,
  };
  e.baseY = e.y;
  return e;
}

export function cargarNivel(def, opciones = {}) {
  const { sellosPorNivel = new Set(), checkpoint = null, indice = 0, grande = false } = opciones;
  const mapa = def.mapa.map((fila) => fila.split(''));
  const nivel = {
    def,
    indice,
    ancho: def.ancho,
    filas: def.filas,
    mapa,
    entidades: [],
    plataformas: [],
    golpes: [],
    particulas: [],
    meta: { ...def.meta },
    checkpoint: def.checkpoint ? { ...def.checkpoint, activo: false } : null,
    tiempo: 0,
    selloConseguido: sellosPorNivel.has(def.id),
  };
  for (const d of def.entidades) {
    if (d.tipo === 'sello' && sellosPorNivel.has(def.id)) continue;
    const e = entidadDesdeDef(d);
    if (e) nivel.entidades.push(e);
  }
  for (const p of def.plataformas ?? []) {
    nivel.plataformas.push({
      x0: p.x,
      y0: p.y,
      x: p.x,
      y: p.y,
      xPrev: p.x,
      yPrev: p.y,
      w: p.w,
      h: p.h ?? 8,
      dx: p.dx,
      dy: p.dy,
      vel: p.vel,
      fase: p.fase ?? 0,
      t: 0,
    });
  }

  let pie = despegarPie(def.inicio);
  if (checkpoint && checkpoint.nivelId === def.id) {
    pie = { x: checkpoint.x, y: checkpoint.y };
    if (nivel.checkpoint) nivel.checkpoint.activo = true;
  }
  const h = grande ? FISICA.GRAN_H : FISICA.PEQ_H;
  const w = FISICA.PEQ_W;
  nivel.jugador = {
    x: pie.x - w / 2,
    y: pie.y - h,
    w,
    h,
    vx: 0,
    vy: 0,
    enSuelo: false,
    mirando: 1,
    grande: !!grande,
    invuln: 0,
    enPlataforma: null,
    coyote: 0,
    buffer: 0,
    animT: 0,
    prevBottom: pie.y,
  };
  return nivel;
}

function despegarPie(p) {
  return { x: p.x, y: p.y };
}

export function nuevaPartida(niveles, opciones = {}) {
  const partida = {
    niveles,
    indice: opciones.indice ?? 0,
    vidas: opciones.vidas ?? 3,
    esparragos: opciones.esparragos ?? 0,
    puntos: opciones.puntos ?? 0,
    sellosPorNivel: new Set(opciones.sellosPorNivel ?? []),
    sellos: 0,
    tiempo: 0,
    tiempoNivel: 0,
    estado: 'jugando',
    estadoT: 0,
    completadoT: 0,
    checkpoint: null,
    nivel: null,
    eventos: [],
    _saltoPrev: false,
  };
  partida.sellos = partida.sellosPorNivel.size;
  iniciarNivel(partida, partida.indice, {
    conservarCheckpoint: false,
    grande: opciones.grande ?? false,
  });
  return partida;
}

export function iniciarNivel(partida, indice, opciones = {}) {
  partida.indice = indice;
  if (!opciones.conservarCheckpoint) partida.checkpoint = null;
  partida.estado = 'jugando';
  partida.estadoT = 0;
  partida.completadoT = 0;
  partida.tiempoNivel = 0;
  partida.eventos = [];
  partida._saltoPrev = false;
  const def = partida.niveles[indice];
  partida.nivel = cargarNivel(def, {
    sellosPorNivel: partida.sellosPorNivel,
    checkpoint: partida.checkpoint,
    indice,
    grande: opciones.grande ?? false,
  });
  return partida.nivel;
}

export function siguienteNivel(partida) {
  if (partida.indice + 1 >= partida.niveles.length) return false;
  iniciarNivel(partida, partida.indice + 1, { conservarCheckpoint: false });
  return true;
}

// ---------------------------------------------------------------- actualización

export function actualizar(partida, input, dt) {
  partida.eventos = [];
  const nivel = partida.nivel;
  if (!nivel) return partida.eventos;
  const mando = {
    izquierda: !!(input && input.izquierda),
    derecha: !!(input && input.derecha),
    salto: !!(input && input.salto),
  };

  if (partida.estado === 'muriendo') {
    actualizarMuerte(partida, nivel, dt);
    actualizarParticulas(nivel, dt);
    return partida.eventos;
  }
  if (partida.estado === 'completado') {
    actualizarCompletado(partida, nivel, dt);
    actualizarParticulas(nivel, dt);
    return partida.eventos;
  }
  if (partida.estado !== 'jugando') return partida.eventos;

  partida.tiempo += dt;
  partida.tiempoNivel += dt;
  nivel.tiempo += dt;

  for (const p of nivel.plataformas) {
    p.xPrev = p.x;
    p.yPrev = p.y;
    p.t += dt;
    const osc = 0.5 - 0.5 * Math.cos(p.t * p.vel + p.fase);
    p.x = p.x0 + p.dx * osc;
    p.y = p.y0 + p.dy * osc;
  }

  const j = nivel.jugador;
  if (j.enPlataforma) {
    const p = j.enPlataforma;
    j.x += p.x - p.xPrev;
    j.y += p.y - p.yPrev;
  }

  actualizarJugador(partida, nivel, mando, dt);
  if (partida.estado !== 'jugando') {
    actualizarParticulas(nivel, dt);
    return partida.eventos;
  }

  actualizarEntidades(partida, nivel, mando, dt);
  actualizarGolpes(nivel, dt);
  actualizarParticulas(nivel, dt);

  if (partida.estado === 'jugando' && j.y > nivel.filas * TILE + 12) {
    morir(partida, nivel);
  }
  return partida.eventos;
}

function actualizarJugador(partida, nivel, mando, dt) {
  const j = nivel.jugador;
  const F = FISICA;
  j.invuln = Math.max(0, j.invuln - dt);

  const saltoPresionado = mando.salto && !partida._saltoPrev;
  partida._saltoPrev = mando.salto;
  if (saltoPresionado) j.buffer = F.BUFFER;
  else j.buffer = Math.max(0, j.buffer - dt);

  if (j.enSuelo) j.coyote = F.COYOTE;
  else j.coyote = Math.max(0, j.coyote - dt);

  const dir = (mando.derecha ? 1 : 0) - (mando.izquierda ? 1 : 0);
  if (dir !== 0) {
    const acel = j.enSuelo ? F.ACEL : F.ACEL_AIRE;
    j.vx = acercar(j.vx, dir * F.VEL_MAX, acel * dt);
    j.mirando = dir;
  } else {
    j.vx = acercar(j.vx, 0, (j.enSuelo ? F.FRENADO : F.FRENADO_AIRE) * dt);
  }

  if (j.buffer > 0 && j.coyote > 0) {
    j.vy = -F.SALTO;
    j.enSuelo = false;
    j.coyote = 0;
    j.buffer = 0;
    j.enPlataforma = null;
    partida.eventos.push('salto');
  }

  const g = j.vy < 0 && !mando.salto ? F.GRAVEDAD_SOLTAR : F.GRAVEDAD;
  j.vy = Math.min(j.vy + g * dt, F.VEL_CAIDA_MAX);

  j.prevBottom = j.y + j.h;
  moverXJugador(nivel, j, dt);
  moverYJugador(partida, nivel, j, dt);

  if (j.enSuelo && Math.abs(j.vx) > 8) j.animT += dt * (Math.abs(j.vx) / F.VEL_MAX);
  else if (j.enSuelo) j.animT = 0;

  if (nivel.checkpoint && !nivel.checkpoint.activo) {
    const c = nivel.checkpoint;
    if (solapan(j, { x: c.x - 8, y: c.y - 34, w: 16, h: 34 })) {
      nivel.checkpoint.activo = true;
      partida.checkpoint = { nivelId: nivel.def.id, x: c.x, y: c.y };
      partida.puntos += 200;
      partida.eventos.push('checkpoint');
    }
  }

  if (nivel.meta && !partida.estado.startsWith('completado')) {
    const m = nivel.meta;
    if (
      j.x + j.w > m.x - 6 &&
      j.x < m.x + 6 &&
      j.y + j.h > m.topY &&
      j.y < m.baseY
    ) {
      completarNivel(partida, nivel);
    }
  }
}

function moverXJugador(nivel, j, dt) {
  j.x += j.vx * dt;
  if (j.x < 0) {
    j.x = 0;
    j.vx = 0;
  }
  if (j.x + j.w > nivel.ancho * TILE) {
    j.x = nivel.ancho * TILE - j.w;
    j.vx = 0;
  }
  const xa = Math.floor((j.x + 0.001) / TILE);
  const xb = Math.floor((j.x + j.w - 0.001) / TILE);
  const ya = Math.floor((j.y + 0.001) / TILE);
  const yb = Math.floor((j.y + j.h - 0.001) / TILE);
  if (j.vx > 0) {
    let pared = Infinity;
    for (let ty = ya; ty <= yb; ty++) {
      for (let tx = xa; tx <= xb; tx++) {
        if (solidoEn(nivel, tx, ty)) pared = Math.min(pared, tx * TILE);
      }
    }
    if (pared < Infinity) {
      j.x = pared - j.w;
      j.vx = 0;
    }
  } else if (j.vx < 0) {
    let pared = -Infinity;
    for (let ty = ya; ty <= yb; ty++) {
      for (let tx = xa; tx <= xb; tx++) {
        if (solidoEn(nivel, tx, ty)) pared = Math.max(pared, (tx + 1) * TILE);
      }
    }
    if (pared > -Infinity) {
      j.x = pared;
      j.vx = 0;
    }
  }
}

function solidoEn(nivel, tx, ty) {
  if (tx < 0 || tx >= nivel.ancho) return true;
  if (ty < 0 || ty >= nivel.filas) return false;
  return esSolido(nivel.mapa[ty][tx]);
}

function moverYJugador(partida, nivel, j, dt) {
  const prevBottom = j.prevBottom;
  j.y += j.vy * dt;
  const xa = Math.floor((j.x + 0.01) / TILE);
  const xb = Math.floor((j.x + j.w - 0.01) / TILE);

  if (j.vy >= 0) {
    let topSuelo = Infinity;
    let plataforma = null;
    const tyA = Math.max(0, Math.floor(j.y / TILE));
    const tyB = Math.floor((j.y + j.h - 0.001) / TILE);
    for (let ty = tyA; ty <= tyB; ty++) {
      for (let tx = xa; tx <= xb; tx++) {
        const top = ty * TILE;
        if (top < prevBottom - 0.6 || top >= j.y + j.h) continue;
        const c = nivel.mapa[ty]?.[tx];
        if (esSolido(c) || c === '=') {
          if (top < topSuelo) {
            topSuelo = top;
            plataforma = null;
          }
        }
      }
    }
    for (const p of nivel.plataformas) {
      if (j.x + j.w <= p.x + 1 || j.x >= p.x + p.w - 1) continue;
      if (prevBottom <= Math.max(p.y, p.yPrev) + 1.5 && j.y + j.h >= p.y) {
        if (p.y < topSuelo) {
          topSuelo = p.y;
          plataforma = p;
        }
      }
    }
    if (topSuelo < Infinity) {
      j.y = topSuelo - j.h;
      j.vy = 0;
      j.enSuelo = true;
      j.enPlataforma = plataforma;
    } else {
      j.enSuelo = false;
      j.enPlataforma = null;
    }
  } else {
    let bottom = -Infinity;
    let fila = -1;
    const tyA = Math.max(0, Math.floor(j.y / TILE));
    const tyB = Math.max(0, Math.floor((j.y + j.h - 0.001) / TILE));
    for (let ty = tyA; ty <= tyB; ty++) {
      for (let tx = xa; tx <= xb; tx++) {
        if (!solidoEn(nivel, tx, ty)) continue;
        const b = (ty + 1) * TILE;
        if (b > bottom) {
          bottom = b;
          fila = ty;
        }
      }
    }
    if (bottom > -Infinity) {
      j.y = bottom;
      j.vy = 0;
      j.enSuelo = false;
      j.enPlataforma = null;
      // Bloque golpeado: el más cercano al centro del jugador.
      const cx = j.x + j.w / 2;
      let mejor = null;
      let mejorDist = Infinity;
      for (let tx = xa; tx <= xb; tx++) {
        if (!solidoEn(nivel, tx, fila)) continue;
        const d = Math.abs(tx * TILE + TILE / 2 - cx);
        if (d < mejorDist) {
          mejorDist = d;
          mejor = tx;
        }
      }
      if (mejor !== null) golpearBloque(partida, nivel, mejor, fila, j);
    } else {
      j.enSuelo = false;
      j.enPlataforma = null;
    }
  }
}

// ---------------------------------------------------------------- bloques y objetos

function anadirParticula(nivel, p) {
  nivel.particulas.push({ g: 0, vx: 0, vy: 0, vida: 0.5, vidaMax: 0.5, ...p });
}

function textos(nivel, x, y, texto, color = '#fff7dc') {
  anadirParticula(nivel, { tipo: 'texto', x, y, vy: -28, texto, color, vida: 0.7, vidaMax: 0.7 });
}

function chispas(nivel, x, y, color, n = 6) {
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + Math.random() * 0.5;
    const v = 35 + Math.random() * 35;
    anadirParticula(nivel, {
      tipo: 'chispa',
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 20,
      g: 160,
      color,
      vida: 0.35 + Math.random() * 0.2,
      vidaMax: 0.55,
    });
  }
}

function bumpBloque(nivel, tx, ty) {
  if (!nivel.golpes.some((g) => g.tx === tx && g.ty === ty)) {
    nivel.golpes.push({ tx, ty, t: 0 });
  }
}

function sumarEsparrago(partida, nivel, x, y, deBloque = false) {
  partida.esparragos += 1;
  partida.puntos += deBloque ? 200 : 100;
  partida.eventos.push('moneda');
  if (deBloque) {
    anadirParticula(nivel, {
      tipo: 'moneda',
      x,
      y: y - 4,
      vy: -95,
      vida: 0.42,
      vidaMax: 0.42,
    });
    textos(nivel, x, y - 16, '+200', '#ffe27a');
  } else {
    chispas(nivel, x, y, '#8fd45a', 5);
    textos(nivel, x, y - 8, '+100', '#ffe27a');
  }
  if (partida.esparragos % 100 === 0) {
    partida.vidas += 1;
    partida.eventos.push('vida');
  }
}

function golpearBloque(partida, nivel, tx, ty, j) {
  if (ty < 0 || ty >= nivel.filas || tx < 0 || tx >= nivel.ancho) return;
  const c = nivel.mapa[ty][tx];
  const cx = tx * TILE + TILE / 2;
  const cy = ty * TILE + TILE / 2;
  if (c === '?') {
    nivel.mapa[ty][tx] = 'X';
    bumpBloque(nivel, tx, ty);
    sumarEsparrago(partida, nivel, cx, ty * TILE, true);
  } else if (c === '!') {
    nivel.mapa[ty][tx] = 'X';
    bumpBloque(nivel, tx, ty);
    const e = {
      tipo: 'alfajor',
      w: 12,
      h: 12,
      x: tx * TILE + 2,
      y: ty * TILE,
      yObjetivo: ty * TILE - 12,
      vx: 0,
      vy: 0,
      dir: j.x + j.w / 2 < cx ? 1 : -1,
      estado: 'saliendo',
      anim: 0,
      fase: 0,
    };
    nivel.entidades.push(e);
    partida.eventos.push('aparezco');
  } else if (c === 'B') {
    if (j.grande) {
      nivel.mapa[ty][tx] = '.';
      partida.puntos += 50;
      partida.eventos.push('romper');
      for (let i = 0; i < 4; i++) {
        anadirParticula(nivel, {
          tipo: 'ladrillo',
          x: cx + (i % 2 ? 3 : -3),
          y: cy + (i < 2 ? -3 : 3),
          vx: (i % 2 ? 1 : -1) * (35 + Math.random() * 35),
          vy: -110 - Math.random() * 60,
          g: 520,
          vida: 0.65,
          vidaMax: 0.65,
        });
      }
    } else {
      bumpBloque(nivel, tx, ty);
      partida.eventos.push('golpe');
    }
  } else if (esSolido(c)) {
    bumpBloque(nivel, tx, ty);
    partida.eventos.push('golpe');
  }
}

// ---------------------------------------------------------------- entidades

function actualizarEntidades(partida, nivel, mando, dt) {
  const j = nivel.jugador;
  for (const e of nivel.entidades) {
    if (partida.estado !== 'jugando') break;
    if (e.eliminar) continue;
    if (e.estado === 'muerto') {
      actualizarEnemigoMuerto(e, dt);
      continue;
    }
    e.anim += dt;

    if (e.tipo === 'esparrago') {
      if (solapan(j, caja(e))) {
        e.eliminar = true;
        sumarEsparrago(partida, nivel, e.x + e.w / 2, e.y + e.h / 2, false);
      }
    } else if (e.tipo === 'sello') {
      if (solapan(j, caja(e))) {
        e.eliminar = true;
        partida.sellosPorNivel.add(nivel.def.id);
        partida.sellos = partida.sellosPorNivel.size;
        nivel.selloConseguido = true;
        partida.puntos += 5000;
        partida.eventos.push('sello');
        chispas(nivel, e.x + e.w / 2, e.y + e.h / 2, '#ffe27a', 10);
        textos(nivel, e.x + e.w / 2, e.y - 4, '+5000', '#ffe27a');
      }
    } else if (e.tipo === 'alfajor') {
      if (e.estado === 'saliendo') {
        e.y -= 26 * dt;
        if (e.y <= e.yObjetivo) {
          e.y = e.yObjetivo;
          e.estado = 'vivo';
        }
      } else {
        moverCaminante(nivel, e, dt, { caer: true });
        if (solapan(j, caja(e))) {
          e.eliminar = true;
          const nuevo = !j.grande;
          if (nuevo) crecer(j);
          partida.puntos += 1000;
          partida.eventos.push('poder');
          chispas(nivel, e.x + e.w / 2, e.y + e.h / 2, '#fff4dc', 8);
          textos(nivel, e.x + e.w / 2, e.y - 6, '+1000', '#fff4dc');
        }
      }
    } else if (ENEMIGOS[e.tipo]) {
      const cfg = ENEMIGOS[e.tipo];
      if (cfg.volador) moverVolador(nivel, e, dt);
      else moverCaminante(nivel, e, dt, {});
      if (solapan(j, caja(e))) {
        const pisa = j.vy > 0 && j.prevBottom <= e.y + 7;
        if (pisa) {
          e.estado = 'muerto';
          e.estadoT = 0;
          e.vy = -190;
          j.vy = mando.salto ? -FISICA.REBOTE_SALTO : -FISICA.REBOTE;
          j.y = e.y - j.h;
          partida.puntos += cfg.puntos;
          partida.eventos.push('pisotón');
          textos(nivel, e.x + e.w / 2, e.y - 4, `+${cfg.puntos}`, '#ffffff');
        } else {
          danar(partida, nivel, j, e);
        }
      }
    }
  }
  nivel.entidades = nivel.entidades.filter((e) => !e.eliminar);
}

function actualizarEnemigoMuerto(e, dt) {
  e.estadoT += dt;
  e.vy = (e.vy ?? -180) + FISICA.GRAVEDAD * dt;
  e.y += e.vy * dt;
  if (e.estadoT > 0.85 || e.y > ALTO + 40) e.eliminar = true;
}

function crecer(j) {
  j.grande = true;
  j.w = FISICA.GRAN_W;
  j.h = FISICA.GRAN_H;
  j.y -= FISICA.GRAN_H - FISICA.PEQ_H;
}

function danar(partida, nivel, j, e) {
  if (j.invuln > 0 || partida.estado !== 'jugando') return;
  if (j.grande) {
    j.grande = false;
    j.h = FISICA.PEQ_H;
    j.y += FISICA.GRAN_H - FISICA.PEQ_H;
    j.invuln = FISICA.INVULN;
    const lado = j.x + j.w / 2 < e.x + e.w / 2 ? -1 : 1;
    j.vx = lado * 110;
    j.vy = -210;
    j.enSuelo = false;
    partida.eventos.push('daño');
    chispas(nivel, j.x + j.w / 2, j.y + j.h / 2, '#fff4dc', 6);
  } else {
    morir(partida, nivel);
  }
}

function moverCaminante(nivel, e, dt, opts = {}) {
  const vel = e.vel ?? ENEMIGOS[e.tipo]?.vel ?? 34;
  e.vy = Math.min((e.vy ?? 0) + FISICA.GRAVEDAD * dt, FISICA.VEL_CAIDA_MAX);
  const dx = e.dir * vel * dt;
  e.x += dx;

  let choca = false;
  if (e.x < 0) {
    e.x = 0;
    choca = true;
  }
  if (e.x + e.w > nivel.ancho * TILE) {
    e.x = nivel.ancho * TILE - e.w;
    choca = true;
  }
  const ya = Math.floor((e.y + 0.01) / TILE);
  const yb = Math.floor((e.y + e.h - 0.001) / TILE);
  const xa = Math.floor((e.x + 0.001) / TILE);
  const xb = Math.floor((e.x + e.w - 0.001) / TILE);
  if (!choca) {
    for (let ty = ya; ty <= yb && !choca; ty++) {
      for (let tx = xa; tx <= xb; tx++) {
        if (solidoEn(nivel, tx, ty)) {
          choca = true;
          break;
        }
      }
    }
  }
  if (choca) {
    e.x -= dx;
    e.dir = -e.dir;
  }

  const prevBottom = e.y + e.h;
  e.y += e.vy * dt;
  let suelo = false;
  if (e.vy >= 0) {
    let top = Infinity;
    const x0 = Math.floor((e.x + 0.01) / TILE);
    const x1 = Math.floor((e.x + e.w - 0.01) / TILE);
    const tyA = Math.max(0, Math.floor(e.y / TILE));
    const tyB = Math.floor((e.y + e.h - 0.001) / TILE);
    for (let ty = tyA; ty <= tyB; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const t = ty * TILE;
        if (t < prevBottom - 0.6) continue;
        const c = nivel.mapa[ty]?.[tx];
        if (esSolido(c) || c === '=') top = Math.min(top, t);
      }
    }
    if (top < Infinity) {
      e.y = top - e.h;
      e.vy = 0;
      suelo = true;
    }
  }
  e.enSuelo = suelo;

  if (suelo && !opts.caer) {
    const frenteX = e.dir > 0 ? e.x + e.w + 2 : e.x - 2;
    const tx = Math.floor(frenteX / TILE);
    const ty = Math.floor((e.y + e.h + 2) / TILE);
    const c = nivel.mapa[ty]?.[tx];
    if (!(esSolido(c) || c === '=')) {
      e.dir = -e.dir;
      e.x -= dx;
    }
  }
}

function moverVolador(nivel, e, dt) {
  const cfg = ENEMIGOS[e.tipo];
  e.x += e.dir * cfg.vel * dt;
  const cx = e.x + e.w / 2;
  const rango = e.rango ?? cfg.rango;
  if (Math.abs(cx - e.anchorX) > rango) {
    e.dir = cx > e.anchorX ? -1 : 1;
    e.x = e.anchorX + Math.sign(cx - e.anchorX) * rango - e.w / 2;
  }
  const tx = Math.floor((e.dir > 0 ? e.x + e.w + 1 : e.x - 1) / TILE);
  const ty = Math.floor((e.y + e.h / 2) / TILE);
  if (solidoEn(nivel, tx, ty)) e.dir = -e.dir;
  e.y = e.anchorY + Math.sin(e.anim * 2.6 + e.fase) * 14 - e.h / 2;
  e.enSuelo = false;
}

// ---------------------------------------------------------------- fin de nivel

function completarNivel(partida, nivel) {
  if (partida.estado !== 'jugando') return;
  const j = nivel.jugador;
  partida.estado = 'completado';
  partida.completadoT = 0;
  j.vx = 0;
  j.vy = 0;
  j.x = nivel.meta.x - j.w / 2;
  j.enSuelo = false;
  j.enPlataforma = null;
  partida.puntos += 2000;
  partida.eventos.push('meta');
}

function actualizarCompletado(partida, nivel, dt) {
  partida.completadoT += dt;
  const j = nivel.jugador;
  const m = nivel.meta;
  const suelo = m.baseY - j.h;
  if (j.y < suelo) j.y = Math.min(suelo, j.y + 95 * dt);
  j.mirando = -1;
  if (partida.completadoT < 1.1 && Math.random() < 0.45) {
    const colores = ['#ffcf70', '#e2574c', '#4fb286', '#5aa9e6', '#fff7dc'];
    anadirParticula(nivel, {
      tipo: 'confeti',
      x: m.x + (Math.random() - 0.5) * 60,
      y: m.topY + Math.random() * 30,
      vx: (Math.random() - 0.5) * 70,
      vy: 20 + Math.random() * 50,
      g: 90,
      color: colores[Math.floor(Math.random() * colores.length)],
      vida: 1.1,
      vidaMax: 1.1,
      giro: Math.random() * 6,
    });
  }
}

function morir(partida, nivel) {
  if (partida.estado !== 'jugando') return;
  const j = nivel.jugador;
  partida.estado = 'muriendo';
  partida.estadoT = 0;
  partida.vidas = Math.max(0, partida.vidas - 1);
  j.vx = 0;
  j.vy = -330;
  j.enSuelo = false;
  j.enPlataforma = null;
  partida.eventos.push('muerte');
}

function actualizarMuerte(partida, nivel, dt) {
  partida.estadoT += dt;
  const j = nivel.jugador;
  if (partida.estadoT >= 0.42) {
    j.vy = Math.min(j.vy + FISICA.GRAVEDAD * dt, 520);
    j.y += j.vy * dt;
  }
  if (partida.estadoT >= 1.55) {
    if (partida.vidas > 0) {
      iniciarNivel(partida, partida.indice, { conservarCheckpoint: true });
      partida.eventos.push('reaparece');
    } else {
      partida.estado = 'gameover';
      partida.estadoT = 0;
      partida.eventos.push('gameover');
    }
  }
}

// ---------------------------------------------------------------- partículas

function actualizarGolpes(nivel, dt) {
  for (const g of nivel.golpes) g.t += dt;
  nivel.golpes = nivel.golpes.filter((g) => g.t < 0.2);
}

function actualizarParticulas(nivel, dt) {
  for (const p of nivel.particulas) {
    p.vida -= dt;
    p.x += (p.vx ?? 0) * dt;
    p.y += (p.vy ?? 0) * dt;
    p.vy = (p.vy ?? 0) + (p.g ?? 0) * dt;
  }
  nivel.particulas = nivel.particulas.filter((p) => p.vida > 0);
}
