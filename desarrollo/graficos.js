// graficos.js — Renderizado 2D con arte procedural (sin imágenes externas).
// Todo se dibuja en un lienzo interno de 480 × 272 que luego se escala con CSS.

import { TILE, ANCHO, ALTO, ENEMIGOS } from './motor.js';

// ---------------------------------------------------------------- paletas

export const PALETAS = {
  alameda: {
    cielo: ['#58b0e0', '#9fd8ef', '#f8e9c4'],
    astro: { x: 388, y: 54, r: 22, color: '#fff3c4', halo: 'rgba(255,246,200,.45)' },
    estrellas: false,
    nubes: '#ffffff',
    nubesSombra: '#d7ecf5',
    colina: '#86b889',
    colina2: '#5f9375',
    casas: ['#fbf4e4', '#f3e7d1', '#fff8ea'],
    tejados: ['#c96a4b', '#b4583d', '#d27e57'],
    ventanas: '#6f95aa',
    ventanasLuz: '#ffe6a0',
    luces: 0.04,
    suelo: { base: '#cbb088', oscuro: '#a68a62', claro: '#e6cfa6', junta: '#8c7250', borde: '#79b45a', bordeClaro: '#a3d47a', bordeOscuro: '#4f8140' },
    ladrillo: { base: '#c8674a', claro: '#e58d68', oscuro: '#8f402d', junta: '#6b2f22' },
    piedra: { base: '#dcd4c0', claro: '#f5efdf', oscuro: '#a59a82' },
    columna: { base: '#e8dfc9', claro: '#fcf6e7', oscuro: '#b5a98d' },
    toldo: { base: '#b85c3e', claro: '#e28b63', oscuro: '#7f3a27' },
    bloque: { base: '#e3a33d', claro: '#ffd77a', oscuro: '#9c6520', simbolo: '#7a4a17' },
    usado: { base: '#9a7b52', claro: '#bd9c6e', oscuro: '#6d5435' },
    arbusto: '#4f8f58',
  },
  sanjuan: {
    cielo: ['#ee9c5a', '#f7c47a', '#fde9c2'],
    astro: { x: 416, y: 76, r: 26, color: '#fff0b0', halo: 'rgba(255,214,140,.5)' },
    estrellas: false,
    nubes: '#fbe3c8',
    nubesSombra: '#e9bfa0',
    colina: '#c9906b',
    colina2: '#a56c58',
    casas: ['#fdf4e6', '#f6e6d0', '#fff8ec'],
    tejados: ['#b9563a', '#a34a34', '#c96b48'],
    ventanas: '#5a7d95',
    ventanasLuz: '#ffe29a',
    luces: 0.08,
    suelo: { base: '#b9b3ad', oscuro: '#928c88', claro: '#d9d3cb', junta: '#77716e', borde: '#4f86b8', bordeClaro: '#82b3d9', bordeOscuro: '#355d85' },
    ladrillo: { base: '#c26a48', claro: '#e39068', oscuro: '#8a442e', junta: '#693023' },
    piedra: { base: '#e2d8c3', claro: '#f8f0de', oscuro: '#ac9f88' },
    columna: { base: '#eadfc8', claro: '#fff7e6', oscuro: '#b2a385' },
    toldo: { base: '#3f7d6a', claro: '#68a892', oscuro: '#2a574a' },
    bloque: { base: '#e3a33d', claro: '#ffd77a', oscuro: '#9c6520', simbolo: '#7a4a17' },
    usado: { base: '#9a7b52', claro: '#bd9c6e', oscuro: '#6d5435' },
    arbusto: '#4c8c5c',
  },
  belen: {
    cielo: ['#1c2148', '#3c3a6e', '#b56a76'],
    astro: { x: 360, y: 50, r: 18, color: '#f6f1d8', halo: 'rgba(230,225,200,.25)' },
    estrellas: true,
    nubes: '#4a4a78',
    nubesSombra: '#33335c',
    colina: '#3a3f68',
    colina2: '#2a2e52',
    casas: ['#b9b2c9', '#a8a1bd', '#c7bfd4'],
    tejados: ['#7a4654', '#683a49', '#8a5261'],
    ventanas: '#3b3f63',
    ventanasLuz: '#ffcf70',
    luces: 0.55,
    suelo: { base: '#6d6480', oscuro: '#514966', claro: '#8b819e', junta: '#443c58', borde: '#9a7fae', bordeClaro: '#c0a6d0', bordeOscuro: '#5d4a70' },
    ladrillo: { base: '#9c5a5f', claro: '#c07a7c', oscuro: '#6d3b42', junta: '#4c2830' },
    piedra: { base: '#a9a2b8', claro: '#cbc4d8', oscuro: '#7b7490' },
    columna: { base: '#ae9fc0', claro: '#d4c7e3', oscuro: '#7f7196' },
    toldo: { base: '#7a5a8c', claro: '#a37ab5', oscuro: '#523a60' },
    bloque: { base: '#d99a3a', claro: '#ffd274', oscuro: '#8f5c1c', simbolo: '#6b3f12' },
    usado: { base: '#7d6c80', claro: '#9c8b9e', oscuro: '#584a5c' },
    arbusto: '#3f5a6e',
  },
  santamaria: {
    cielo: ['#6f8fd0', '#e79aa8', '#fbe0c0'],
    astro: { x: 120, y: 70, r: 24, color: '#ffe7c0', halo: 'rgba(255,220,190,.4)' },
    estrellas: false,
    nubes: '#fbe3e0',
    nubesSombra: '#e6bfc4',
    colina: '#b588a0',
    colina2: '#8f6a8b',
    casas: ['#fbf2e8', '#f5e4d8', '#fff7ef'],
    tejados: ['#b85f56', '#a44e49', '#c9786a'],
    ventanas: '#6d7fa3',
    ventanasLuz: '#ffe3a6',
    luces: 0.06,
    suelo: { base: '#d6c4b0', oscuro: '#ae9b88', claro: '#f0dfc9', junta: '#8f7d6c', borde: '#c98a86', bordeClaro: '#e7b3ac', bordeOscuro: '#965e5e' },
    ladrillo: { base: '#c9775e', claro: '#e99f83', oscuro: '#924d3e', junta: '#6e372e' },
    piedra: { base: '#e9ddca', claro: '#fdf4e4', oscuro: '#b3a48f' },
    columna: { base: '#efdfca', claro: '#fff6e8', oscuro: '#bfa98f' },
    toldo: { base: '#a85a6e', claro: '#d38596', oscuro: '#753c4d' },
    bloque: { base: '#e5a646', claro: '#ffd98a', oscuro: '#9f6924', simbolo: '#7c4c1a' },
    usado: { base: '#a08364', claro: '#c3a684', oscuro: '#735b43' },
    arbusto: '#5a8a6a',
  },
  castillo: {
    cielo: ['#3d2b5c', '#a8435c', '#f29a5c'],
    astro: { x: 334, y: 96, r: 30, color: '#ffd27a', halo: 'rgba(255,180,90,.45)' },
    estrellas: true,
    nubes: '#8f4f66',
    nubesSombra: '#6b3a55',
    colina: '#5a3a56',
    colina2: '#3e2a44',
    casas: ['#c8a99a', '#b8968c', '#d6b8a8'],
    tejados: ['#7c3f43', '#68343b', '#8e4c4c'],
    ventanas: '#4a3350',
    ventanasLuz: '#ffcf70',
    luces: 0.45,
    suelo: { base: '#7c6f78', oscuro: '#5b505c', claro: '#9b8e98', junta: '#4b414d', borde: '#c99a55', bordeClaro: '#ecbe74', bordeOscuro: '#8b6635' },
    ladrillo: { base: '#a65a4e', claro: '#c97c69', oscuro: '#733b37', junta: '#51282a' },
    piedra: { base: '#b3a7a3', claro: '#d8ccc6', oscuro: '#82766f' },
    columna: { base: '#b8a89f', claro: '#dccdc3', oscuro: '#87786f' },
    toldo: { base: '#8c4a3e', claro: '#b86a56', oscuro: '#5e2f2a' },
    bloque: { base: '#e2a03e', claro: '#ffd47a', oscuro: '#9a621e', simbolo: '#784813' },
    usado: { base: '#826f66', claro: '#a59085', oscuro: '#5e4e47' },
    arbusto: '#4a3f52',
  },
};

const JUGADOR = {
  piel: '#f2c79b',
  pielOsc: '#d6a274',
  pelo: '#5a3a26',
  gorra: '#c94f3d',
  gorraOsc: '#94372b',
  camisa: '#f6eedb',
  camisaSombra: '#d8cbb2',
  pantalon: '#2d4a6b',
  pantalonOsc: '#1f3550',
  zapato: '#3f2a1f',
  mochila: '#8b5e3c',
  mochilaOsc: '#684326',
  ojo: '#2a2020',
};

// ---------------------------------------------------------------- utilidades de dibujo

const cnv = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
};
const spr = (w, h, fn) => {
  const c = cnv(w, h);
  fn(c.getContext('2d'));
  return c;
};
const R = (g, x, y, w, h, c) => {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
};

function prng(semilla) {
  let a = semilla >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------- sprites del héroe

function claudioPequeno(g, frame) {
  const J = JUGADOR;
  // mochila
  R(g, 0, 6, 3, 6, J.mochila);
  R(g, 0, 9, 2, 2, J.mochilaOsc);
  // cabeza y gorra
  R(g, 4, 0, 5, 1, J.gorra);
  R(g, 2, 1, 8, 3, J.gorra);
  R(g, 9, 3, 3, 1, J.gorraOsc);
  R(g, 2, 4, 2, 2, J.pelo);
  R(g, 4, 4, 5, 3, J.piel);
  R(g, 7, 4, 1, 2, J.ojo);
  R(g, 4, 6, 2, 1, J.pielOsc);
  // torso
  R(g, 3, 7, 6, 4, J.camisa);
  R(g, 3, 10, 6, 1, J.camisaSombra);
  R(g, 3, 7, 1, 3, J.mochilaOsc);
  // brazo
  if (frame === 'salto') {
    R(g, 8, 6, 2, 2, J.camisa);
    R(g, 9, 4, 2, 2, J.piel);
  } else {
    R(g, 8, 7, 2, 2, J.camisa);
    R(g, 9, 9, 2, 1, J.piel);
  }
  // piernas y zapatos
  if (frame === 'corre0') {
    R(g, 6, 11, 3, 3, J.pantalon);
    R(g, 3, 11, 3, 2, J.pantalonOsc);
    R(g, 6, 14, 5, 2, J.zapato);
    R(g, 1, 13, 4, 2, J.zapato);
  } else if (frame === 'corre1') {
    R(g, 4, 11, 4, 3, J.pantalon);
    R(g, 3, 14, 6, 2, J.zapato);
  } else if (frame === 'corre2') {
    R(g, 3, 11, 3, 3, J.pantalon);
    R(g, 6, 11, 3, 2, J.pantalonOsc);
    R(g, 2, 14, 4, 2, J.zapato);
    R(g, 6, 13, 4, 2, J.zapato);
  } else if (frame === 'salto') {
    R(g, 4, 11, 3, 2, J.pantalon);
    R(g, 6, 11, 3, 2, J.pantalonOsc);
    R(g, 4, 13, 4, 2, J.zapato);
    R(g, 8, 13, 3, 1, J.zapato);
  } else if (frame === 'caida') {
    R(g, 2, 11, 3, 3, J.pantalon);
    R(g, 7, 11, 3, 3, J.pantalon);
    R(g, 1, 14, 4, 2, J.zapato);
    R(g, 7, 14, 4, 2, J.zapato);
  } else {
    R(g, 3, 11, 3, 3, J.pantalon);
    R(g, 6, 11, 3, 3, J.pantalon);
    R(g, 2, 14, 4, 2, J.zapato);
    R(g, 6, 14, 5, 2, J.zapato);
  }
}

function claudioGrande(g, frame) {
  const J = JUGADOR;
  R(g, 0, 9, 3, 9, J.mochila);
  R(g, 0, 14, 2, 3, J.mochilaOsc);
  R(g, 4, 0, 5, 2, J.gorra);
  R(g, 2, 2, 8, 4, J.gorra);
  R(g, 9, 4, 3, 2, J.gorraOsc);
  R(g, 2, 6, 2, 2, J.pelo);
  R(g, 4, 6, 5, 5, J.piel);
  R(g, 7, 7, 1, 2, J.ojo);
  R(g, 4, 9, 3, 1, J.pielOsc);
  R(g, 3, 11, 6, 8, J.camisa);
  R(g, 3, 17, 6, 2, J.camisaSombra);
  R(g, 1, 11, 2, 7, J.mochila);
  R(g, 3, 11, 1, 6, J.mochilaOsc);
  if (frame === 'salto') {
    R(g, 8, 10, 2, 3, J.camisa);
    R(g, 9, 8, 2, 2, J.piel);
  } else {
    R(g, 8, 11, 2, 3, J.camisa);
    R(g, 9, 14, 2, 2, J.piel);
  }
  if (frame === 'corre0') {
    R(g, 6, 19, 3, 4, J.pantalon);
    R(g, 3, 19, 3, 3, J.pantalonOsc);
    R(g, 6, 22, 5, 2, J.zapato);
    R(g, 1, 21, 4, 2, J.zapato);
  } else if (frame === 'corre1') {
    R(g, 4, 19, 4, 4, J.pantalon);
    R(g, 3, 22, 6, 2, J.zapato);
  } else if (frame === 'corre2') {
    R(g, 3, 19, 3, 4, J.pantalon);
    R(g, 6, 19, 3, 3, J.pantalonOsc);
    R(g, 2, 22, 4, 2, J.zapato);
    R(g, 6, 21, 4, 2, J.zapato);
  } else if (frame === 'salto') {
    R(g, 4, 19, 3, 3, J.pantalon);
    R(g, 6, 19, 3, 3, J.pantalonOsc);
    R(g, 4, 21, 4, 2, J.zapato);
    R(g, 8, 21, 3, 2, J.zapato);
  } else if (frame === 'caida') {
    R(g, 2, 19, 3, 4, J.pantalon);
    R(g, 7, 19, 3, 4, J.pantalon);
    R(g, 1, 22, 4, 2, J.zapato);
    R(g, 7, 22, 4, 2, J.zapato);
  } else {
    R(g, 3, 19, 3, 4, J.pantalon);
    R(g, 6, 19, 3, 4, J.pantalon);
    R(g, 2, 22, 4, 2, J.zapato);
    R(g, 6, 22, 5, 2, J.zapato);
  }
}

const FRAMES_JUGADOR = ['quieto', 'corre0', 'corre1', 'corre2', 'salto', 'caida'];

// ---------------------------------------------------------------- sprites de enemigos y objetos

function spritesEntidades() {
  const paloma = [
    spr(16, 14, (g) => {
      R(g, 2, 5, 10, 6, '#8b95a8');
      R(g, 4, 8, 7, 3, '#c3cbd8');
      R(g, 3, 6, 5, 3, '#6f7a90');
      R(g, 0, 5, 3, 2, '#6f7a90');
      R(g, 10, 2, 4, 4, '#7b869c');
      R(g, 9, 4, 2, 3, '#6f9b7a');
      R(g, 12, 3, 1, 1, '#1e232e');
      R(g, 13, 4, 2, 2, '#e6a23c');
      R(g, 5, 11, 1, 2, '#d97b3a');
      R(g, 9, 11, 1, 2, '#d97b3a');
    }),
    spr(16, 14, (g) => {
      R(g, 2, 5, 10, 6, '#8b95a8');
      R(g, 4, 8, 7, 3, '#c3cbd8');
      R(g, 3, 6, 5, 3, '#6f7a90');
      R(g, 0, 6, 3, 2, '#6f7a90');
      R(g, 10, 2, 4, 4, '#7b869c');
      R(g, 9, 4, 2, 3, '#6f9b7a');
      R(g, 12, 3, 1, 1, '#1e232e');
      R(g, 13, 4, 2, 2, '#e6a23c');
      R(g, 4, 11, 1, 2, '#d97b3a');
      R(g, 8, 11, 1, 2, '#d97b3a');
    }),
  ];
  const raton = [
    spr(16, 12, (g) => {
      R(g, 2, 5, 10, 5, '#8f7460');
      R(g, 4, 7, 6, 3, '#cbb59f');
      R(g, 10, 3, 4, 4, '#8f7460');
      R(g, 10, 1, 2, 2, '#c98f8f');
      R(g, 12, 4, 1, 1, '#1e1a18');
      R(g, 14, 5, 1, 1, '#d97b8a');
      R(g, 0, 5, 3, 1, '#c98f8f');
      R(g, 4, 10, 1, 1, '#6b5545');
      R(g, 9, 10, 1, 1, '#6b5545');
      R(g, 2, 4, 3, 2, '#7a6250');
    }),
    spr(16, 12, (g) => {
      R(g, 2, 5, 10, 5, '#8f7460');
      R(g, 4, 7, 6, 3, '#cbb59f');
      R(g, 10, 3, 4, 4, '#8f7460');
      R(g, 10, 1, 2, 2, '#c98f8f');
      R(g, 12, 4, 1, 1, '#1e1a18');
      R(g, 14, 5, 1, 1, '#d97b8a');
      R(g, 0, 4, 3, 1, '#c98f8f');
      R(g, 5, 10, 1, 1, '#6b5545');
      R(g, 10, 10, 1, 1, '#6b5545');
      R(g, 2, 4, 3, 2, '#7a6250');
    }),
  ];
  const vencejo = [
    spr(16, 12, (g) => {
      R(g, 4, 5, 7, 3, '#2d3347');
      R(g, 5, 7, 4, 1, '#e9e1cf');
      R(g, 10, 4, 3, 3, '#2d3347');
      R(g, 13, 5, 2, 1, '#d9a441');
      R(g, 1, 5, 3, 1, '#2d3347');
      R(g, 2, 1, 4, 3, '#3c435c');
      R(g, 9, 1, 4, 3, '#3c435c');
    }),
    spr(16, 12, (g) => {
      R(g, 4, 5, 7, 3, '#2d3347');
      R(g, 5, 7, 4, 1, '#e9e1cf');
      R(g, 10, 4, 3, 3, '#2d3347');
      R(g, 13, 5, 2, 1, '#d9a441');
      R(g, 1, 5, 3, 1, '#2d3347');
      R(g, 2, 8, 4, 3, '#3c435c');
      R(g, 9, 8, 4, 3, '#3c435c');
    }),
  ];
  const esparrago = spr(8, 14, (g) => {
    R(g, 3, 0, 2, 2, '#3f7a32');
    R(g, 2, 2, 4, 2, '#5a9a40');
    R(g, 1, 4, 6, 2, '#6fb34a');
    R(g, 2, 3, 1, 1, '#9bd06a');
    R(g, 3, 6, 2, 6, '#4f8f3a');
    R(g, 3, 6, 1, 4, '#7cc05a');
    R(g, 3, 12, 2, 2, '#ece5d2');
    R(g, 2, 13, 4, 1, '#c9c0a8');
  });
  const sello = spr(14, 14, (g) => {
    g.fillStyle = '#b67a22';
    g.beginPath();
    g.arc(7, 7, 6.3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#f2c14e';
    g.beginPath();
    g.arc(7, 7, 5.3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#ffe9a8';
    g.beginPath();
    g.arc(5.4, 5.2, 2.2, 0, Math.PI * 2);
    g.fill();
    // rombo verde
    R(g, 6, 3, 2, 1, '#2f9a5b');
    R(g, 5, 4, 4, 1, '#3cb36b');
    R(g, 4, 5, 6, 4, '#3cb36b');
    R(g, 5, 9, 4, 1, '#3cb36b');
    R(g, 6, 10, 2, 1, '#2f9a5b');
    R(g, 6, 5, 2, 3, '#9bf0b0');
  });
  const alfajor = spr(12, 12, (g) => {
    R(g, 1, 2, 10, 3, '#d99a4e');
    R(g, 2, 2, 8, 1, '#f0bd72');
    R(g, 1, 4, 10, 1, '#a86a2c');
    R(g, 2, 5, 8, 2, '#fff6e3');
    R(g, 2, 6, 8, 1, '#ead9b8');
    R(g, 1, 7, 10, 3, '#d99a4e');
    R(g, 1, 9, 10, 1, '#a86a2c');
    R(g, 3, 3, 1, 1, '#fff0c8');
    R(g, 8, 3, 1, 1, '#fff0c8');
    R(g, 4, 8, 1, 1, '#f0bd72');
    R(g, 7, 8, 1, 1, '#f0bd72');
  });
  return { paloma, raton, vencejo, esparrago, sello, alfajor };
}

// ---------------------------------------------------------------- sprites de casillas

function spritesCasillas(p) {
  const s = p.suelo;
  const int = (g) => {
    R(g, 0, 0, 16, 16, s.base);
    R(g, 0, 0, 16, 1, s.claro);
    R(g, 0, 7, 16, 1, s.junta);
    R(g, 0, 15, 16, 1, s.oscuro);
    R(g, 4, 1, 1, 6, s.junta);
    R(g, 12, 1, 1, 6, s.junta);
    R(g, 8, 8, 1, 7, s.junta);
    R(g, 0, 8, 1, 7, s.junta);
    R(g, 5, 1, 6, 1, s.claro);
    R(g, 9, 8, 6, 1, s.claro);
  };
  const top = (g) => {
    R(g, 0, 0, 16, 16, s.base);
    R(g, 0, 0, 16, 3, s.borde);
    R(g, 0, 0, 16, 1, s.bordeClaro);
    R(g, 0, 3, 16, 1, s.bordeOscuro);
    R(g, 0, 8, 16, 1, s.junta);
    R(g, 0, 15, 16, 1, s.oscuro);
    R(g, 4, 8, 1, 7, s.junta);
    R(g, 12, 8, 1, 7, s.junta);
    R(g, 0, 4, 16, 1, s.claro);
    // briznas
    R(g, 3, 0, 1, 2, s.bordeClaro);
    R(g, 10, 0, 1, 1, s.bordeOscuro);
  };
  const ladrillo = (g) => {
    const b = p.ladrillo;
    R(g, 0, 0, 16, 16, b.junta);
    for (let fy = 0; fy < 16; fy += 8) {
      for (let fx = 0; fx < 16; fx += 8) {
        const off = fy === 8 ? 4 : 0;
        const x = (fx + off) % 16;
        R(g, x + 1, fy + 1, 6, 6, b.base);
        R(g, x + 1, fy + 1, 6, 1, b.claro);
        R(g, x + 1, fy + 6, 6, 1, b.oscuro);
      }
    }
  };
  const bloque = (simbolo) => (g) => {
    const b = p.bloque;
    R(g, 0, 0, 16, 16, b.oscuro);
    R(g, 1, 1, 14, 14, b.base);
    R(g, 1, 1, 14, 2, b.claro);
    R(g, 1, 12, 14, 3, '#00000018');
    R(g, 1, 1, 2, 14, b.claro);
    R(g, 12, 3, 3, 12, b.oscuro);
    // remaches
    for (const [x, y] of [[3, 3], [11, 3], [3, 11], [11, 11]]) R(g, x, y, 2, 2, b.simbolo);
    if (simbolo === '?') {
      R(g, 6, 4, 5, 2, b.simbolo);
      R(g, 9, 5, 2, 2, b.simbolo);
      R(g, 7, 8, 3, 2, b.simbolo);
      R(g, 7, 11, 2, 2, b.simbolo);
    } else {
      R(g, 7, 4, 2, 6, b.simbolo);
      R(g, 7, 11, 2, 2, b.simbolo);
    }
  };
  const usado = (g) => {
    const u = p.usado;
    R(g, 0, 0, 16, 16, u.oscuro);
    R(g, 1, 1, 14, 14, u.base);
    R(g, 1, 1, 14, 2, u.claro);
    R(g, 1, 12, 14, 3, '#0000001c');
    R(g, 12, 3, 3, 12, u.oscuro);
    for (const [x, y] of [[3, 3], [11, 3], [3, 11], [11, 11]]) R(g, x, y, 2, 2, u.oscuro);
  };
  const piedra = (g) => {
    const d = p.piedra;
    R(g, 0, 0, 16, 16, d.oscuro);
    R(g, 1, 1, 14, 14, d.base);
    R(g, 1, 1, 14, 2, d.claro);
    R(g, 1, 1, 2, 14, d.claro);
    R(g, 11, 4, 3, 11, d.oscuro);
    R(g, 3, 11, 9, 3, d.oscuro);
    R(g, 1, 12, 14, 1, d.oscuro);
    R(g, 4, 4, 4, 4, d.base);
    R(g, 4, 4, 4, 1, d.claro);
  };
  const columnaTop = (g) => {
    const c = p.columna;
    R(g, 0, 0, 16, 16, c.oscuro);
    R(g, 0, 0, 16, 4, c.claro);
    R(g, 0, 0, 16, 1, '#ffffff');
    R(g, 0, 4, 16, 1, c.oscuro);
    R(g, 2, 5, 12, 11, c.base);
    R(g, 3, 5, 2, 11, c.claro);
    R(g, 7, 5, 2, 11, c.oscuro);
    R(g, 11, 5, 2, 11, c.claro);
    R(g, 0, 5, 1, 11, c.oscuro);
    R(g, 15, 5, 1, 11, c.oscuro);
  };
  const columnaMid = (g) => {
    const c = p.columna;
    R(g, 0, 0, 16, 16, c.oscuro);
    R(g, 2, 0, 12, 16, c.base);
    R(g, 3, 0, 2, 16, c.claro);
    R(g, 7, 0, 2, 16, c.oscuro);
    R(g, 11, 0, 2, 16, c.claro);
    R(g, 0, 0, 1, 16, c.oscuro);
    R(g, 15, 0, 1, 16, c.oscuro);
  };
  const toldo = (g) => {
    const t = p.toldo;
    R(g, 0, 0, 16, 1, '#ffffff55');
    R(g, 0, 1, 16, 4, t.base);
    R(g, 0, 1, 16, 1, t.claro);
    R(g, 0, 5, 16, 1, t.oscuro);
    for (let x = 1; x < 16; x += 4) R(g, x, 2, 2, 2, t.claro);
    R(g, 2, 6, 2, 4, t.oscuro);
    R(g, 12, 6, 2, 4, t.oscuro);
    R(g, 3, 6, 1, 2, t.base);
  };
  return {
    '#_top': spr(16, 16, top),
    '#_int': spr(16, 16, int),
    B: spr(16, 16, ladrillo),
    '?': spr(16, 16, bloque('?')),
    '!': spr(16, 16, bloque('!')),
    X: spr(16, 16, usado),
    S: spr(16, 16, piedra),
    P_top: spr(16, 16, columnaTop),
    P_mid: spr(16, 16, columnaMid),
    '=': spr(16, 16, toldo),
  };
}

// ---------------------------------------------------------------- fondos

const ANCHO_CAPA = 960;

function crearFondo(p, tema, indice) {
  const azar = prng(1009 + indice * 37);
  // Colinas con períodos divisores de 960 para que la repetición sea continua.
  const colinas = cnv(ANCHO_CAPA, ALTO);
  const gc = colinas.getContext('2d');
  const base = 218;
  const capaColina = (color, amp, desfase, freq) => {
    gc.fillStyle = color;
    gc.beginPath();
    gc.moveTo(0, ALTO);
    for (let x = 0; x <= ANCHO_CAPA; x += 4) {
      const t = (x / ANCHO_CAPA) * Math.PI * 2;
      const y = base - amp * (0.55 + 0.45 * Math.sin(t * freq + desfase)) - amp * 0.25 * Math.sin(t * (freq * 3) + desfase * 1.7);
      gc.lineTo(x, y);
    }
    gc.lineTo(ANCHO_CAPA, ALTO);
    gc.closePath();
    gc.fill();
  };
  capaColina(p.colina, 56, indice * 1.1, 2);
  capaColina(p.colina2, 34, 1.7 + indice * 0.6, 3);

  // Silueta del pueblo (se repite cada 960 px).
  const skyline = cnv(ANCHO_CAPA, ALTO);
  const gs = skyline.getContext('2d');
  const sueloY = 232;
  const dibujarCasa = (x, w, h, cuerpo, tejado, ventanasLuz) => {
    for (const rep of [0, -ANCHO_CAPA, ANCHO_CAPA]) {
      const rx = Math.round(x + rep);
      if (rx + w + 20 < 0 || rx - 20 > ANCHO_CAPA) continue;
      // cuerpo
      R(gs, rx, sueloY - h, w, h, cuerpo);
      R(gs, rx, sueloY - h, w, 2, '#ffffff55');
      R(gs, rx + w - 3, sueloY - h + 3, 3, h - 3, '#00000014');
      // tejado a dos aguas
      gs.fillStyle = tejado;
      gs.beginPath();
      gs.moveTo(rx - 3, sueloY - h);
      gs.lineTo(rx + Math.floor(w / 2), sueloY - h - Math.max(8, Math.floor(w * 0.28)));
      gs.lineTo(rx + w + 3, sueloY - h);
      gs.closePath();
      gs.fill();
      R(gs, rx - 2, sueloY - h - 1, w + 4, 2, '#00000022');
      // ventanas y puerta
      const columnas = Math.max(1, Math.floor((w - 6) / 11));
      const filas = Math.max(1, Math.floor((h - 10) / 13));
      for (let fy = 0; fy < filas; fy++) {
        for (let fx = 0; fx < columnas; fx++) {
          const vx = rx + 5 + fx * 11;
          const vy = sueloY - h + 7 + fy * 12;
          const luz = azar() < (p.luces ?? 0.05);
          R(gs, vx, vy, 5, 7, luz ? p.ventanasLuz : p.ventanas);
          R(gs, vx, vy, 5, 1, '#ffffff44');
          if (luz) R(gs, vx + 2, vy, 1, 7, '#00000022');
        }
      }
      const puertaX = rx + Math.floor(w / 2) - 3;
      R(gs, puertaX, sueloY - 11, 6, 11, '#6b4c36');
      R(gs, puertaX + 4, sueloY - 6, 1, 1, '#e6c37a');
      // balcón ocasional
      if (w > 34 && azar() < 0.4) {
        R(gs, rx + 6, sueloY - h + 16, w - 12, 2, '#00000030');
      }
    }
  };
  const dibujarTorre = (x, w, h, cuerpo, tejado) => {
    for (const rep of [0, -ANCHO_CAPA, ANCHO_CAPA]) {
      const rx = Math.round(x + rep);
      if (rx + w + 30 < 0 || rx - 30 > ANCHO_CAPA) continue;
      R(gs, rx, sueloY - h, w, h, cuerpo);
      R(gs, rx, sueloY - h, w, 2, '#ffffff55');
      R(gs, rx + w - 3, sueloY - h + 2, 3, h - 2, '#00000016');
      // campanario
      R(gs, rx - 2, sueloY - h - 4, w + 4, 4, tejado);
      gs.fillStyle = tejado;
      gs.beginPath();
      gs.moveTo(rx - 1, sueloY - h - 4);
      gs.lineTo(rx + Math.floor(w / 2), sueloY - h - 28);
      gs.lineTo(rx + w + 1, sueloY - h - 4);
      gs.closePath();
      gs.fill();
      R(gs, rx + Math.floor(w / 2) - 1, sueloY - h - 34, 2, 8, '#e2c073');
      R(gs, rx + Math.floor(w / 2) - 4, sueloY - h - 32, 8, 2, '#e2c073');
      // arco de campana
      const ax = rx + Math.floor(w / 2) - 3;
      const ay = sueloY - h + 8;
      R(gs, ax, ay, 6, 12, p.ventanas);
      R(gs, ax + 1, ay + 2, 4, 10, azar() < 0.5 ? p.ventanasLuz : '#2b2f4a');
      // ventanas bajas
      for (let fy = 0; fy < Math.floor((h - 30) / 16); fy++) {
        const vy = sueloY - h + 28 + fy * 16;
        R(gs, rx + 4, vy, 4, 8, azar() < 0.4 ? p.ventanasLuz : p.ventanas);
        R(gs, rx + w - 8, vy, 4, 8, azar() < 0.4 ? p.ventanasLuz : p.ventanas);
      }
    }
  };
  const dibujarArbol = (x, h, color) => {
    for (const rep of [0, -ANCHO_CAPA, ANCHO_CAPA]) {
      const rx = Math.round(x + rep);
      if (rx + 30 < 0 || rx - 30 > ANCHO_CAPA) continue;
      R(gs, rx - 1, sueloY - h * 0.5, 3, h * 0.5, '#5a4636');
      gs.fillStyle = color;
      gs.beginPath();
      gs.arc(rx, sueloY - h * 0.62, h * 0.3, 0, Math.PI * 2);
      gs.arc(rx - h * 0.18, sueloY - h * 0.5, h * 0.24, 0, Math.PI * 2);
      gs.arc(rx + h * 0.18, sueloY - h * 0.5, h * 0.24, 0, Math.PI * 2);
      gs.fill();
      R(gs, rx - h * 0.22, sueloY - h * 0.66, 4, 3, '#ffffff22');
    }
  };
  const dibujarCastillo = (x) => {
    for (const rep of [0, -ANCHO_CAPA, ANCHO_CAPA]) {
      const rx = Math.round(x + rep);
      if (rx + 150 < 0 || rx - 30 > ANCHO_CAPA) continue;
      const c = p.casas[1];
      const t = p.tejados[0];
      const baseH = 70;
      // muralla
      R(gs, rx, sueloY - baseH, 130, baseH, c);
      for (let i = 0; i < 130; i += 12) R(gs, rx + i, sueloY - baseH - 4, 7, 4, c);
      R(gs, rx, sueloY - baseH, 130, 2, '#ffffff44');
      // torres
      for (const [ox, w, h] of [[-6, 22, 110], [108, 24, 124]]) {
        R(gs, rx + ox, sueloY - h, w, h, c);
        R(gs, rx + ox, sueloY - h, w, 2, '#ffffff55');
        R(gs, rx + ox - 2, sueloY - h - 4, w + 4, 5, t);
        for (let i = 0; i < w + 4; i += 9) R(gs, rx + ox - 2 + i, sueloY - h - 8, 5, 4, t);
        // almenas de la torre
        for (let i = 0; i < w; i += 8) R(gs, rx + ox + i, sueloY - h - 4, 4, 4, c);
        // ventanas y bandera
        R(gs, rx + ox + Math.floor(w / 2) - 2, sueloY - h + 14, 4, 8, p.ventanas);
        R(gs, rx + ox + Math.floor(w / 2) - 2, sueloY - h + 34, 4, 8, azar() < 0.8 ? p.ventanasLuz : p.ventanas);
        R(gs, rx + ox + Math.floor(w / 2), sueloY - h - 22, 1, 14, '#d9c38a');
        R(gs, rx + ox + Math.floor(w / 2) + 1, sueloY - h - 22, 9, 6, '#c0433c');
      }
      // puerta
      R(gs, rx + 55, sueloY - 26, 20, 26, '#3a2a30');
      R(gs, rx + 58, sueloY - 22, 14, 22, '#543a3c');
      // ventanas de la muralla
      for (let i = 18; i < 110; i += 22) {
        if (i > 48 && i < 78) continue;
        R(gs, rx + i, sueloY - 44, 5, 9, azar() < 0.6 ? p.ventanasLuz : p.ventanas);
      }
    }
  };

  if (tema === 'castillo') {
    dibujarCastillo(300);
    let x = 20;
    while (x < ANCHO_CAPA - 40) {
      const w = 22 + Math.floor(azar() * 22);
      const h = 24 + Math.floor(azar() * 30);
      if (x + w > 250 && x < 440) {
        x += 30;
        continue;
      }
      const i = Math.floor(azar() * 3);
      dibujarCasa(x, w, h, p.casas[i], p.tejados[i], azar() < p.luces);
      x += w + 4 + Math.floor(azar() * 14);
    }
    dibujarArbol(500, 34, p.arbusto);
    dibujarArbol(760, 28, p.arbusto);
  } else {
    let x = 8;
    let n = 0;
    while (x < ANCHO_CAPA - 34) {
      const r = azar();
      if (r < 0.16) {
        dibujarTorre(x, 20 + Math.floor(azar() * 6), 82 + Math.floor(azar() * 26), p.casas[0], p.tejados[0]);
        x += 30;
      } else if (r < 0.28) {
        dibujarArbol(x + 8, 34 + Math.floor(azar() * 16), p.arbusto);
        x += 22 + Math.floor(azar() * 10);
      } else {
        const w = 28 + Math.floor(azar() * 26);
        const h = 34 + Math.floor(azar() * 46);
        const i = Math.floor(azar() * 3);
        dibujarCasa(x, w, h, p.casas[i], p.tejados[i]);
        x += w + 3 + Math.floor(azar() * 10);
      }
      n++;
      if (n > 60) break;
    }
    if (tema === 'santamaria') dibujarTorre(430, 26, 120, p.casas[2], p.tejados[0]);
  }
  // franja de suelo lejano
  R(gs, 0, sueloY, ANCHO_CAPA, ALTO - sueloY, p.colina2);

  // Nubes y estrellas
  const nubes = [];
  for (let i = 0; i < 8; i++) {
    nubes.push({
      x: azar() * ANCHO_CAPA,
      y: 22 + azar() * 96,
      w: 34 + azar() * 46,
      vel: 2 + azar() * 4,
    });
  }
  const estrellas = [];
  for (let i = 0; i < 70; i++) {
    estrellas.push({
      x: azar() * ANCHO_CAPA,
      y: 4 + azar() * 150,
      tam: azar() < 0.2 ? 2 : 1,
      fase: azar() * 6.28,
    });
  }
  return { colinas, skyline, nubes, estrellas };
}

// ---------------------------------------------------------------- renderizador

const mod = (v, m) => ((v % m) + m) % m;

export function crearGraficos() {
  const spritesEnt = spritesEntidades();
  const cacheCasillas = new Map();
  const cacheFondos = new Map();
  const jugadorSprites = {
    pequeno: Object.fromEntries(FRAMES_JUGADOR.map((f) => [f, spr(12, 16, (g) => claudioPequeno(g, f))])),
    grande: Object.fromEntries(FRAMES_JUGADOR.map((f) => [f, spr(12, 24, (g) => claudioGrande(g, f))])),
  };

  const casillasDe = (tema) => {
    if (!cacheCasillas.has(tema)) cacheCasillas.set(tema, spritesCasillas(PALETAS[tema] ?? PALETAS.alameda));
    return cacheCasillas.get(tema);
  };
  const fondoDe = (tema, indice) => {
    const clave = `${tema}-${indice}`;
    if (!cacheFondos.has(clave)) cacheFondos.set(clave, crearFondo(PALETAS[tema] ?? PALETAS.alameda, tema, indice));
    return cacheFondos.get(clave);
  };

  function dibujarFondo(ctx, p, fondo, camX, t) {
    const grad = ctx.createLinearGradient(0, 0, 0, ALTO);
    grad.addColorStop(0, p.cielo[0]);
    grad.addColorStop(0.55, p.cielo[1]);
    grad.addColorStop(1, p.cielo[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, ANCHO, ALTO);

    if (p.estrellas) {
      for (const e of fondo.estrellas) {
        const x = mod(e.x - camX * 0.02, ANCHO_CAPA);
        if (x > ANCHO + 4) continue;
        ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.5 + e.fase));
        R(ctx, Math.round(x), e.y, e.tam, e.tam, '#fff6da');
      }
      ctx.globalAlpha = 1;
    }

    // astro
    const a = p.astro;
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = a.halo;
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r * 1.9, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = a.color;
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    ctx.fill();

    // nubes
    for (const n of fondo.nubes) {
      const x = mod(n.x + t * n.vel - camX * 0.07, ANCHO_CAPA + 120) - 60;
      if (x > ANCHO + 60 || x + n.w < -40) continue;
      const y = Math.round(n.y);
      ctx.fillStyle = p.nubesSombra;
      R(ctx, Math.round(x), y + 6, Math.round(n.w), 7, p.nubesSombra);
      R(ctx, Math.round(x + 8), y + 2, Math.round(n.w * 0.55), 8, p.nubes);
      R(ctx, Math.round(x + n.w * 0.35), y - 2, Math.round(n.w * 0.38), 9, p.nubes);
      R(ctx, Math.round(x), y + 6, Math.round(n.w), 3, p.nubes);
    }

    // colinas
    let off = -mod(camX * 0.14, ANCHO_CAPA);
    for (; off < ANCHO; off += ANCHO_CAPA) ctx.drawImage(fondo.colinas, Math.round(off), 0);
    // skyline
    off = -mod(camX * 0.32, ANCHO_CAPA);
    for (; off < ANCHO; off += ANCHO_CAPA) ctx.drawImage(fondo.skyline, Math.round(off), 0);
  }

  function dibujarCasillas(ctx, nivel, tema, camX, t) {
    const sp = casillasDe(tema);
    const x0 = Math.max(0, Math.floor(camX / TILE));
    const x1 = Math.min(nivel.ancho - 1, Math.floor((camX + ANCHO) / TILE));
    for (let ty = 0; ty < nivel.filas; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const c = nivel.mapa[ty][tx];
        if (c === '.') continue;
        let img;
        if (c === '#') img = ty > 0 && nivel.mapa[ty - 1][tx] === '#' ? sp['#_int'] : sp['#_top'];
        else if (c === 'P') img = ty > 0 && nivel.mapa[ty - 1][tx] === 'P' ? sp.P_mid : sp.P_top;
        else img = sp[c];
        if (!img) continue;
        const px = Math.round(tx * TILE - camX);
        let py = ty * TILE;
        const golpe = nivel.golpes.find((g) => g.tx === tx && g.ty === ty);
        if (golpe) py -= Math.round(Math.sin((Math.PI * golpe.t) / 0.2) * 5);
        ctx.drawImage(img, px, py);
        if (c === '?' || c === '!') {
          const brillo = (Math.floor(t * 2 + tx * 0.7 + ty) % 5);
          if (brillo === 0) R(ctx, px + 4, py + 3, 2, 2, '#fff8d8');
        }
      }
    }
  }

  function dibujarMeta(ctx, partida, nivel, camX, t) {
    const m = nivel.meta;
    const x = Math.round(m.x - camX);
    if (x < -40 || x > ANCHO + 40) return;
    // pedestal
    R(ctx, x - 7, m.baseY - 5, 14, 5, '#6b5a4a');
    R(ctx, x - 5, m.baseY - 7, 10, 2, '#9b8a76');
    // mástil
    R(ctx, x - 2, m.topY, 4, m.baseY - m.topY, '#b9b7a8');
    R(ctx, x - 1, m.topY, 1, m.baseY - m.topY, '#f4f0dc');
    R(ctx, x + 1, m.topY, 1, m.baseY - m.topY, '#7f7d72');
    // remate: sello dorado
    ctx.drawImage(spritesEnt.sello, x - 7, m.topY - 12);
    // banderín
    let by = m.topY + 8;
    if (partida.estado === 'completado') {
      const p = Math.min(1, partida.completadoT / 0.9);
      by = m.topY + 8 + p * (m.baseY - m.topY - 46);
    }
    const onda = Math.round(Math.sin(t * 7) * 1.5);
    R(ctx, x - 2, by, 16 + onda, 9, '#c94a3d');
    R(ctx, x - 2, by, 16 + onda, 2, '#e87662');
    R(ctx, x - 2, by + 7, 16 + onda, 2, '#9c352e');
    R(ctx, x + 5, by + 2, 4, 5, '#ffd77a');
    R(ctx, x + 6, by + 3, 2, 3, '#3cb36b');
  }

  function dibujarCheckpoint(ctx, nivel, camX, t) {
    const c = nivel.checkpoint;
    if (!c) return;
    const x = Math.round(c.x - camX);
    if (x < -30 || x > ANCHO + 30) return;
    R(ctx, x - 1, c.y - 30, 2, 30, c.activo ? '#e8d9a8' : '#9aa2a8');
    const onda = c.activo ? Math.round(Math.sin(t * 8) * 1.5) : 0;
    R(ctx, x + 1, c.y - 29, 11 + onda, 7, c.activo ? '#ffcf70' : '#7f8a94');
    R(ctx, x + 1, c.y - 25, 11 + onda, 2, c.activo ? '#fff0c0' : '#9aa5ae');
    R(ctx, x + 4, c.y - 28, 2, 2, c.activo ? '#3cb36b' : '#5c666e');
  }

  function dibujarPlataformas(ctx, nivel, camX) {
    for (const p of nivel.plataformas) {
      const x = Math.round(p.x - camX);
      if (x + p.w < -10 || x > ANCHO + 10) continue;
      const y = Math.round(p.y);
      R(ctx, x, y, p.w, p.h, '#7a5a3e');
      R(ctx, x, y, p.w, 2, '#d6a86a');
      R(ctx, x, y + 2, p.w, 2, '#a97a4a');
      R(ctx, x, y + p.h - 1, p.w, 1, '#4a3324');
      for (let i = 4; i < p.w; i += 12) R(ctx, x + i, y + 4, 2, p.h - 4, '#5e432f');
      R(ctx, x + 2, y + 1, 2, 2, '#ffe0a0');
      R(ctx, x + p.w - 4, y + 1, 2, 2, '#ffe0a0');
    }
  }

  function dibujarEntidades(ctx, partida, nivel, camX, t) {
    for (const e of nivel.entidades) {
      if (e.eliminar) continue;
      const px = Math.round(e.x - camX + e.w / 2);
      if (px < -40 || px > ANCHO + 40) continue;
      if (e.tipo === 'esparrago') {
        const bob = Math.round(Math.sin(t * 4 + e.fase) * 1.5);
        ctx.drawImage(spritesEnt.esparrago, px - 4, Math.round(e.y + e.h / 2 - 7) + bob);
      } else if (e.tipo === 'sello') {
        const cx = px;
        const cy = Math.round(e.y + e.h / 2);
        const sx = Math.max(0.3, Math.abs(Math.cos(t * 2.6)));
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(sx, 1);
        ctx.drawImage(spritesEnt.sello, -7, -7);
        ctx.restore();
        const destello = Math.floor(t * 3) % 3;
        if (destello === 0) {
          R(ctx, cx - 11, cy - 11, 2, 2, '#fff6c8');
          R(ctx, cx + 10, cy + 4, 2, 2, '#fff6c8');
        }
      } else if (e.tipo === 'alfajor') {
        const bob = e.estado === 'vivo' ? Math.round(Math.sin(t * 5 + e.fase) * 1) : 0;
        ctx.drawImage(spritesEnt.alfajor, Math.round(e.x - camX), Math.round(e.y) + bob);
      } else if (e.tipo === 'paloma' || e.tipo === 'raton' || e.tipo === 'vencejo') {
        const frames = spritesEnt[e.tipo];
        const frame = frames[Math.floor(t * (e.tipo === 'raton' ? 9 : e.tipo === 'vencejo' ? 8 : 5) + e.fase) % 2];
        const sw = frame.width;
        const sh = frame.height;
        const dx = Math.round(e.x - camX + e.w / 2);
        const dy = Math.round(e.y + e.h / 2);
        ctx.save();
        ctx.translate(dx, dy);
        if (e.estado === 'muerto') {
          ctx.rotate(Math.min(1.6, (e.estadoT || 0) * 6));
          ctx.globalAlpha = Math.max(0, 1 - (e.estadoT || 0) * 0.8);
        }
        if (e.dir < 0) ctx.scale(-1, 1);
        ctx.drawImage(frame, -Math.floor(sw / 2), -Math.floor(sh / 2));
        ctx.restore();
      }
    }
  }

  function dibujarJugador(ctx, partida, nivel, camX, t) {
    const j = nivel.jugador;
    if (j.invuln > 0 && Math.floor(j.invuln * 20) % 2 === 0) return;
    let frame;
    if (partida.estado === 'muriendo') frame = 'caida';
    else if (!j.enSuelo) frame = j.vy < 0 ? 'salto' : 'caida';
    else if (Math.abs(j.vx) > 8) frame = ['corre0', 'corre1', 'corre2'][Math.floor(j.animT * 10) % 3];
    else frame = 'quieto';
    const img = jugadorSprites[j.grande ? 'grande' : 'pequeno'][frame];
    const cx = Math.round(j.x - camX + j.w / 2);
    const pie = Math.round(j.y + j.h);
    ctx.save();
    ctx.translate(cx, pie - (j.grande ? 12 : 8));
    if (j.mirando < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, -6, -(j.grande ? 12 : 8));
    ctx.restore();
  }

  function dibujarParticulas(ctx, nivel, camX) {
    for (const p of nivel.particulas) {
      const x = Math.round(p.x - camX);
      const y = Math.round(p.y);
      const a = Math.max(0, Math.min(1, p.vida / p.vidaMax));
      if (p.tipo === 'texto') {
        ctx.globalAlpha = a;
        ctx.font = 'bold 7px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#16222c';
        ctx.fillText(p.texto, x + 1, y + 1);
        ctx.fillStyle = p.color || '#fff7dc';
        ctx.fillText(p.texto, x, y);
        ctx.globalAlpha = 1;
      } else if (p.tipo === 'moneda') {
        ctx.globalAlpha = a;
        const r = 5;
        R(ctx, x - r, y - r, r * 2, r * 2, '#b67a22');
        R(ctx, x - r + 1, y - r + 1, r * 2 - 2, r * 2 - 2, '#f2c14e');
        R(ctx, x - 2, y - 3, 2, 6, '#ffe9a8');
        ctx.globalAlpha = 1;
      } else if (p.tipo === 'ladrillo') {
        ctx.globalAlpha = a;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((1 - a) * 5);
        R(ctx, -3, -2, 6, 4, '#c8674a');
        R(ctx, -3, -2, 6, 1, '#e58d68');
        ctx.restore();
        ctx.globalAlpha = 1;
      } else if (p.tipo === 'confeti') {
        ctx.globalAlpha = a;
        R(ctx, x, y, 3, 2, p.color);
        ctx.globalAlpha = 1;
      } else {
        ctx.globalAlpha = a;
        R(ctx, x - 1, y - 1, 3, 3, p.color || '#ffe27a');
        ctx.globalAlpha = 1;
      }
    }
  }

  function dibujarHud(ctx, partida, nivel) {
    const j = nivel.jugador;
    R(ctx, 0, 0, ANCHO, 17, 'rgba(10,22,30,.62)');
    R(ctx, 0, 17, ANCHO, 1, 'rgba(255,255,255,.12)');
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.font = 'bold 8px monospace';
    const nombre = `NIVEL ${nivel.def.id} · ${nivel.def.nombre.toUpperCase()}`;
    ctx.fillStyle = '#0a161e';
    ctx.fillText(nombre, 9, 10);
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(nombre, 8, 9);
    let x = 12 + Math.ceil(ctx.measureText(nombre).width);

    // vidas (corazones)
    const corazones = Math.min(partida.vidas, 5);
    for (let i = 0; i < corazones; i++) {
      dibujarCorazon(ctx, x + i * 9, 4, 7, 9, '#e2574c');
    }
    x += corazones * 9 + 3;
    if (partida.vidas > 5) {
      ctx.fillStyle = '#fff3cf';
      ctx.fillText(`x${partida.vidas}`, x, 9);
      x += 16;
    }
    x += 6;

    // espárragos
    ctx.drawImage(spritesEnt.esparrago, x, 2, 6, 11);
    x += 8;
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(`x${String(partida.esparragos).padStart(2, '0')}`, x, 9);
    x += 26;

    // sello del nivel
    ctx.drawImage(spritesEnt.sello, x - 1, 2, 11, 11);
    x += 12;
    ctx.fillStyle = nivel.selloConseguido ? '#8fe0a4' : '#fff3cf';
    ctx.fillText(nivel.selloConseguido ? '1/1' : '0/1', x, 9);

    // tiempo a la derecha
    const seg = Math.floor(partida.tiempoNivel);
    const texto = `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = '#0a161e';
    ctx.fillText(texto, ANCHO - 7, 10);
    ctx.fillStyle = '#ffcf70';
    ctx.fillText(texto, ANCHO - 8, 9);
    ctx.textAlign = 'left';
  }

  function dibujarCorazon(ctx, x, y, w, h, color) {
    R(ctx, x + 1, y + 1, 2, 2, color);
    R(ctx, x + 4, y + 1, 2, 2, color);
    R(ctx, x, y + 2, w, 3, color);
    R(ctx, x + 1, y + 5, w - 2, 2, color);
    R(ctx, x + 2, y + 7, w - 4, 1, color);
    R(ctx, x + 3, y + 8, 1, 1, color);
    R(ctx, x + 1, y + 2, 1, 1, '#ff9a90');
  }

  function dibujarBandaCompletado(ctx, partida, nivel) {
    if (partida.estado !== 'completado' || partida.completadoT < 0.45) return;
    const a = Math.min(1, (partida.completadoT - 0.45) / 0.25);
    ctx.globalAlpha = a * 0.86;
    const w = 190;
    const x = Math.round((ANCHO - w) / 2);
    R(ctx, x, 58, w, 42, '#102a34');
    R(ctx, x, 58, w, 2, '#ffcf70');
    R(ctx, x, 98, w, 2, '#ffcf70');
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillStyle = '#0a161e';
    ctx.fillText('¡NIVEL SUPERADO!', ANCHO / 2 + 1, 72);
    ctx.fillStyle = '#ffcf70';
    ctx.fillText('¡NIVEL SUPERADO!', ANCHO / 2, 71);
    ctx.font = 'bold 8px monospace';
    ctx.fillStyle = '#fff3cf';
    ctx.fillText(
      `Espárragos ${partida.esparragos} · Sello ${nivel.selloConseguido ? 'conseguido' : 'pendiente'}`,
      ANCHO / 2,
      88
    );
    ctx.textAlign = 'left';
  }

  function dibujar(ctx, partida, t) {
    const nivel = partida.nivel;
    if (!nivel) return;
    const tema = nivel.def.tema;
    const paleta = PALETAS[tema] ?? PALETAS.alameda;
    const fondo = fondoDe(tema, nivel.def.id);
    const j = nivel.jugador;
    const maxCam = Math.max(0, nivel.ancho * TILE - ANCHO);
    const camX = Math.max(0, Math.min(maxCam, Math.round(j.x + j.w / 2 - ANCHO * 0.38)));
    ctx.imageSmoothingEnabled = false;
    dibujarFondo(ctx, paleta, fondo, camX, t);
    dibujarCasillas(ctx, nivel, tema, camX, t);
    dibujarMeta(ctx, partida, nivel, camX, t);
    dibujarCheckpoint(ctx, nivel, camX, t);
    dibujarPlataformas(ctx, nivel, camX);
    dibujarEntidades(ctx, partida, nivel, camX, t);
    dibujarJugador(ctx, partida, nivel, camX, t);
    dibujarParticulas(ctx, nivel, camX);
    dibujarHud(ctx, partida, nivel);
    dibujarBandaCompletado(ctx, partida, nivel);
    if (partida.estado === 'muriendo') {
      ctx.globalAlpha = Math.min(0.45, partida.estadoT * 0.6);
      ctx.fillStyle = '#1a0c12';
      ctx.fillRect(0, 0, ANCHO, ALTO);
      ctx.globalAlpha = 1;
    }
  }

  return { dibujar };
}
