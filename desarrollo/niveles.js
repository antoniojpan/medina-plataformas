// niveles.js — Los cinco niveles de Medina Sidonia · El salto de los cinco sellos.
// Cada nivel se construye con coordenadas de casilla (16 px) para evitar errores de alineación.
// Filas: 0 (arriba) a 16 (abajo). El suelo habitual empieza en la fila 14.

import { TILE, FILAS } from './motor.js';

export const TEMAS = ['alameda', 'sanjuan', 'belen', 'santamaria', 'castillo'];

const VALIDOS = new Set(['.', '#', 'B', '?', '!', 'X', 'S', 'P', '=']);

export class ConstructorNivel {
  constructor({ id, nombre, lugar, tema, ancho, filas = FILAS, pista = '' }) {
    this.id = id;
    this.nombre = nombre;
    this.lugar = lugar;
    this.tema = tema;
    this.ancho = ancho;
    this.filas = filas;
    this.pista = pista;
    this.rejilla = Array.from({ length: filas }, () => Array(ancho).fill('.'));
    this.entidades = [];
    this.plataformas = [];
    this.inicioDef = null;
    this.metaDef = null;
    this.checkpointDef = null;
  }

  suelo(x0, x1, arriba = 14) {
    for (let x = x0; x <= x1; x++) {
      for (let y = arriba; y < this.filas; y++) {
        if (x >= 0 && x < this.ancho) this.rejilla[y][x] = '#';
      }
    }
    return this;
  }

  pon(x, y, c) {
    if (x >= 0 && x < this.ancho && y >= 0 && y < this.filas) this.rejilla[y][x] = c;
    return this;
  }

  fila(x0, x1, y, c) {
    for (let x = x0; x <= x1; x++) this.pon(x, y, c);
    return this;
  }

  columna(x, y0, y1, c) {
    for (let y = y0; y <= y1; y++) this.pon(x, y, c);
    return this;
  }

  // Columna sólida de c de ancho w y altura h apoyada sobre la fila suelo.
  torre(x, ancho, alto, suelo = 14, c = 'P') {
    for (let i = 0; i < ancho; i++) this.columna(x + i, suelo - alto, suelo - 1, c);
    return this;
  }

  escalera(x, pasos, dir = 1, suelo = 14, c = 'S') {
    for (let i = 0; i < pasos; i++) {
      const cx = x + i * dir;
      for (let k = 0; k <= i; k++) this.pon(cx, suelo - 1 - k, c);
    }
    return this;
  }

  esparrago(tx, ty) {
    this.entidades.push({ tipo: 'esparrago', tx, ty });
    return this;
  }

  esparragos(lista) {
    for (const [tx, ty] of lista) this.esparrago(tx, ty);
    return this;
  }

  filaEsparragos(x0, x1, ty, paso = 1) {
    for (let x = x0; x <= x1; x += paso) this.esparrago(x, ty);
    return this;
  }

  sello(tx, ty) {
    this.entidades.push({ tipo: 'sello', tx, ty });
    return this;
  }

  enemigo(tipo, tx, ty, opts = {}) {
    this.entidades.push({ tipo, tx, ty, ...opts });
    return this;
  }

  inicio(tx, ty) {
    this.inicioDef = { x: tx * TILE + TILE / 2, y: (ty + 1) * TILE, tx, ty };
    return this;
  }

  meta(tx, ty, altura = 9) {
    this.metaDef = {
      x: tx * TILE + TILE / 2,
      baseY: (ty + 1) * TILE,
      topY: (ty + 1) * TILE - altura * TILE,
      altura,
      tx,
      ty,
    };
    return this;
  }

  checkpoint(tx, ty) {
    this.checkpointDef = { x: tx * TILE + TILE / 2, y: (ty + 1) * TILE, tx, ty };
    return this;
  }

  plataforma(tx, ty, anchoTiles, opts = {}) {
    const { dx = 0, dy = 0, vel = 1.5, fase = 0 } = opts;
    this.plataformas.push({
      x: tx * TILE,
      y: ty * TILE + 8,
      w: anchoTiles * TILE,
      h: 8,
      dx: dx * TILE,
      dy: dy * TILE,
      vel,
      fase,
    });
    return this;
  }

  compilar() {
    if (!this.inicioDef) throw new Error(`Nivel ${this.id}: falta inicio`);
    if (!this.metaDef) throw new Error(`Nivel ${this.id}: falta meta`);
    for (let y = 0; y < this.filas; y++) {
      for (let x = 0; x < this.ancho; x++) {
        if (!VALIDOS.has(this.rejilla[y][x])) {
          throw new Error(`Nivel ${this.id}: carácter inválido ${this.rejilla[y][x]} en ${x},${y}`);
        }
      }
    }
    return {
      id: this.id,
      nombre: this.nombre,
      lugar: this.lugar,
      tema: this.tema,
      pista: this.pista,
      ancho: this.ancho,
      filas: this.filas,
      mapa: this.rejilla.map((f) => f.join('')),
      inicio: this.inicioDef,
      meta: this.metaDef,
      checkpoint: this.checkpointDef,
      entidades: this.entidades,
      plataformas: this.plataformas,
    };
  }
}

// ---------------------------------------------------------------- Nivel 1 · La Alameda

function nivelAlameda() {
  const n = new ConstructorNivel({
    id: 1,
    nombre: 'La Alameda',
    lugar: 'Alameda de la Constitución',
    tema: 'alameda',
    ancho: 156,
    pista: 'Empieza por la Alameda: salta los huecos y pisa a las palomas.',
  });
  n.suelo(0, 22)
    .suelo(25, 44)
    .suelo(48, 72)
    .suelo(76, 100)
    .suelo(104, 155);

  n.inicio(3, 13);
  n.meta(148, 13, 10);

  // Primeros bloques: B ? B y un bloque de alfajor.
  n.pon(8, 10, 'B').pon(9, 10, '?').pon(10, 10, 'B');
  n.pon(13, 10, '!').pon(14, 10, '?');
  n.esparragos([
    [5, 12],
    [6, 11],
    [12, 12],
    [17, 13],
    [18, 12],
    [22, 11],
    [23, 10],
    [24, 11],
  ]);
  n.enemigo('paloma', 16, 13);
  n.torre(19, 2, 2, 14, 'P');
  n.esparrago(19, 10).esparrago(20, 10);

  // Segunda zona: escalón de piedra y segunda paloma.
  n.pon(28, 11, '?').pon(31, 10, 'B').pon(32, 10, '?').pon(33, 10, 'B');
  n.esparragos([
    [28, 9],
    [29, 9],
    [30, 9],
    [31, 8],
    [32, 8],
    [33, 8],
    [41, 12],
    [42, 11],
    [43, 12],
  ]);
  n.enemigo('paloma', 35, 13);
  n.torre(39, 1, 2, 14, 'S');
  n.checkpoint(49, 13);

  // Tercera zona: tejado con el primer sello.
  n.fila(52, 56, 11, '=');
  n.esparragos([
    [53, 10],
    [54, 10],
    [55, 10],
  ]);
  n.enemigo('paloma', 55, 13);
  n.torre(60, 2, 3, 14, 'P');
  n.fila(63, 67, 8, '=');
  n.sello(65, 7);
  n.esparragos([
    [63, 7],
    [67, 7],
  ]);
  n.pon(69, 10, '?').pon(70, 10, 'B');
  n.esparragos([
    [69, 8],
    [73, 11],
    [74, 10],
    [75, 11],
  ]);

  // Cuarta zona: ladrillos, bloques y una paloma más.
  n.pon(80, 10, 'B').pon(81, 10, '?').pon(82, 10, 'B');
  n.fila(87, 90, 11, '=');
  n.esparragos([
    [87, 10],
    [88, 10],
    [89, 10],
    [90, 10],
  ]);
  n.enemigo('paloma', 92, 13);
  n.pon(95, 10, '?');
  n.esparragos([
    [101, 11],
    [102, 10],
    [103, 11],
    [108, 12],
    [109, 11],
    [110, 12],
  ]);
  n.enemigo('paloma', 113, 13);

  // Tramo final: escalinata y mástil del sello.
  n.pon(120, 10, '!');
  n.fila(124, 126, 11, '=');
  n.esparragos([
    [124, 10],
    [125, 10],
    [126, 10],
    [132, 12],
    [133, 11],
    [134, 12],
  ]);
  n.enemigo('paloma', 129, 13);
  n.escalera(136, 5, 1, 14, 'S');
  n.fila(141, 143, 9, 'S');
  n.esparrago(142, 8);
  n.torre(144, 1, 2, 14, 'S');
  return n.compilar();
}

// ---------------------------------------------------------------- Nivel 2 · Calle San Juan

function nivelSanJuan() {
  const n = new ConstructorNivel({
    id: 2,
    nombre: 'Calle San Juan',
    lugar: 'Calle San Juan y Plaza de Abastos',
    tema: 'sanjuan',
    ancho: 178,
    pista: 'Los toldos son plataformas: puedes saltar a través de ellos desde abajo.',
  });
  n.suelo(0, 20)
    .suelo(24, 38)
    .suelo(42, 68)
    .suelo(72, 96)
    .suelo(100, 128)
    .suelo(132, 177);

  n.inicio(3, 13);
  n.meta(169, 13, 10);

  // Inicio: toldo bajo y primer ratón.
  n.pon(8, 10, '?').pon(9, 10, '!').pon(10, 10, '?');
  n.esparragos([
    [5, 12],
    [8, 8],
    [9, 8],
    [10, 8],
    [14, 12],
  ]);
  n.enemigo('paloma', 13, 13);
  n.fila(16, 19, 11, '=');
  n.esparragos([
    [16, 10],
    [17, 10],
    [18, 10],
    [19, 10],
  ]);
  n.esparragos([
    [21, 11],
    [22, 10],
    [23, 11],
  ]);
  n.enemigo('raton', 29, 13);
  n.pon(27, 10, 'B').pon(28, 10, '?').pon(29, 10, 'B');
  n.torre(33, 2, 2, 14, 'P');
  n.esparragos([
    [33, 10],
    [34, 10],
    [39, 11],
    [40, 10],
    [41, 11],
    [42, 10],
  ]);
  n.checkpoint(36, 13);

  // Plaza de Abastos: doble toldo y sello en el tejado.
  n.fila(47, 52, 11, '=');
  n.esparragos([
    [48, 10],
    [49, 10],
    [50, 10],
    [51, 10],
  ]);
  n.enemigo('paloma', 49, 13);
  n.pon(55, 10, '?').pon(56, 10, 'B').pon(57, 10, '?');
  n.torre(60, 2, 3, 14, 'S');
  n.fila(59, 63, 8, '=');
  n.sello(61, 7);
  n.pon(65, 10, 'B').pon(66, 10, '?');
  n.esparragos([
    [60, 10],
    [61, 10],
    [62, 10],
    [69, 11],
    [70, 10],
    [71, 11],
  ]);

  // Calle estrecha: ladrillos, ratones y un vencejo.
  n.pon(76, 10, 'B').pon(77, 10, 'B').pon(78, 10, '?').pon(79, 10, 'B').pon(80, 10, 'B');
  n.esparragos([
    [76, 8],
    [77, 8],
    [78, 8],
    [79, 8],
    [80, 8],
  ]);
  n.enemigo('paloma', 83, 13);
  n.enemigo('raton', 88, 13);
  n.fila(84, 86, 11, '=');
  n.esparragos([
    [84, 10],
    [85, 10],
    [86, 10],
  ]);
  n.enemigo('vencejo', 91, 8, { rango: 40 });
  n.pon(93, 10, '?').pon(94, 10, 'B');
  n.esparragos([
    [97, 11],
    [98, 10],
    [99, 11],
    [100, 10],
  ]);

  // Segunda mitad: más toldos y una escalinata.
  n.fila(104, 108, 11, '=');
  n.esparragos([
    [104, 10],
    [105, 10],
    [106, 10],
    [107, 10],
    [108, 10],
  ]);
  n.enemigo('raton', 110, 13);
  n.pon(112, 10, '!');
  n.torre(115, 2, 3, 14, 'P');
  n.fila(118, 121, 8, '=');
  n.esparragos([
    [118, 7],
    [119, 7],
    [120, 7],
    [121, 7],
  ]);
  n.checkpoint(123, 13);
  n.enemigo('paloma', 120, 13);
  n.esparragos([
    [129, 11],
    [130, 10],
    [131, 11],
  ]);
  n.pon(135, 10, '?').pon(136, 10, 'B').pon(137, 10, '?');
  n.esparragos([
    [135, 8],
    [136, 8],
    [137, 8],
  ]);
  n.enemigo('raton', 141, 13);
  n.fila(144, 147, 11, '=');
  n.esparragos([
    [144, 10],
    [145, 10],
    [146, 10],
    [147, 10],
  ]);
  n.enemigo('paloma', 151, 13);
  n.escalera(154, 4, 1, 14, 'S');
  n.fila(159, 160, 10, 'S');
  n.esparrago(159, 9);
  n.torre(162, 1, 2, 14, 'S');
  return n.compilar();
}

// ---------------------------------------------------------------- Nivel 3 · Arco de Belén

function nivelBelen() {
  const n = new ConstructorNivel({
    id: 3,
    nombre: 'Arco de Belén',
    lugar: 'Arco de Belén y calle Cilla',
    tema: 'belen',
    ancho: 188,
    pista: 'Cuidado con los vencejos y con las plataformas que se mueven.',
  });
  n.suelo(0, 18)
    .suelo(22, 36)
    .suelo(40, 62)
    .suelo(66, 88)
    .suelo(92, 114)
    .suelo(118, 144)
    .suelo(148, 187);

  n.inicio(3, 13);
  n.meta(179, 13, 10);

  n.pon(8, 10, 'B').pon(9, 10, '!').pon(10, 10, 'B');
  n.esparragos([
    [5, 12],
    [6, 11],
    [8, 8],
    [9, 8],
    [10, 8],
    [15, 12],
  ]);
  n.fila(4, 7, 8, 'B');
  n.esparragos([
    [19, 11],
    [20, 10],
    [21, 11],
  ]);
  n.enemigo('vencejo', 26, 8, { rango: 40 });
  n.pon(28, 10, '?').pon(29, 10, 'B').pon(30, 10, '?');
  n.fila(33, 35, 11, 'B');
  n.esparragos([
    [33, 10],
    [34, 10],
    [35, 10],
  ]);
  n.checkpoint(34, 13);

  // Plataforma móvil sobre el primer hueco ancho.
  n.plataforma(38, 12, 2, { dx: 3, vel: 1.6 });
  n.esparragos([
    [37, 10],
    [38, 9],
    [39, 8],
  ]);
  n.enemigo('paloma', 45, 13);
  n.fila(48, 51, 11, 'B');
  n.fila(53, 57, 8, 'B');
  n.esparragos([
    [48, 10],
    [49, 10],
    [50, 10],
    [51, 10],
    [53, 7],
    [54, 7],
    [56, 7],
    [57, 7],
  ]);
  n.sello(55, 7);
  n.pon(60, 10, '?');
  n.esparragos([
    [63, 11],
    [64, 10],
    [65, 11],
    [66, 10],
  ]);

  // Segundo tramo: pasillo de ladrillos y vencejos.
  n.fila(70, 74, 11, 'B');
  n.pon(72, 8, '?');
  n.esparragos([
    [70, 10],
    [71, 10],
    [73, 10],
    [74, 10],
    [72, 6],
  ]);
  n.enemigo('paloma', 77, 13);
  n.enemigo('vencejo', 80, 7, { rango: 44 });
  n.pon(79, 10, 'B').pon(80, 10, '?').pon(81, 10, 'B');
  n.checkpoint(85, 13);
  n.esparragos([
    [89, 11],
    [90, 10],
    [91, 11],
  ]);
  n.plataforma(90, 12, 2, { dx: 2, vel: 1.8, fase: 1.2 });
  n.fila(98, 102, 11, '=');
  n.pon(100, 8, '!');
  n.esparragos([
    [98, 10],
    [99, 10],
    [101, 10],
    [102, 10],
  ]);
  n.enemigo('vencejo', 107, 8, { rango: 44 });
  n.pon(106, 10, 'B').pon(107, 10, 'B').pon(108, 10, '?').pon(109, 10, 'B');
  n.fila(112, 114, 8, 'B');
  n.esparragos([
    [112, 7],
    [113, 7],
    [114, 7],
  ]);

  // Tercer tramo: subida y bajada.
  n.esparragos([
    [115, 11],
    [116, 10],
    [117, 11],
    [118, 10],
  ]);
  n.fila(121, 125, 11, 'B');
  n.fila(127, 130, 8, '=');
  n.esparragos([
    [127, 7],
    [128, 7],
    [129, 7],
    [130, 7],
  ]);
  n.enemigo('raton', 133, 13);
  n.enemigo('paloma', 136, 13);
  n.pon(136, 10, '?').pon(137, 10, 'B');
  n.checkpoint(141, 13);
  n.esparragos([
    [145, 11],
    [146, 10],
    [147, 11],
  ]);

  // Recta final.
  n.fila(151, 155, 11, '=');
  n.esparragos([
    [151, 10],
    [152, 10],
    [153, 10],
    [154, 10],
    [155, 10],
  ]);
  n.enemigo('vencejo', 160, 8, { rango: 42 });
  n.enemigo('raton', 164, 13);
  n.pon(165, 10, 'B').pon(166, 10, '?').pon(167, 10, 'B');
  n.pon(171, 10, '?');
  n.escalera(171, 4, 1, 14, 'S');
  n.fila(176, 177, 10, 'S');
  return n.compilar();
}

// ---------------------------------------------------------------- Nivel 4 · Santa María

function nivelSantaMaria() {
  const n = new ConstructorNivel({
    id: 4,
    nombre: 'Santa María',
    lugar: 'Iglesia de Santa María la Coronada',
    tema: 'santamaria',
    ancho: 198,
    pista: 'Sube por los balcones hasta la torre; el sello espera arriba.',
  });
  n.suelo(0, 16)
    .suelo(20, 34)
    .suelo(38, 58)
    .suelo(62, 82)
    .suelo(86, 112)
    .suelo(116, 140)
    .suelo(144, 168)
    .suelo(172, 197);

  n.inicio(3, 13);
  n.meta(188, 13, 10);

  n.pon(7, 10, '?').pon(8, 10, '!').pon(9, 10, 'B');
  n.esparragos([
    [5, 12],
    [7, 8],
    [8, 8],
    [12, 12],
    [17, 11],
    [18, 10],
    [19, 11],
  ]);
  n.fila(23, 26, 11, '=');
  n.esparragos([
    [23, 10],
    [24, 10],
    [25, 10],
    [26, 10],
  ]);
  n.enemigo('raton', 25, 13);
  n.pon(28, 10, 'B').pon(29, 10, '?').pon(30, 10, 'B');
  n.checkpoint(32, 13);
  n.esparragos([
    [35, 11],
    [36, 10],
    [37, 11],
  ]);

  // Primer ascenso: balcones '=' y una plataforma vertical.
  n.plataforma(40, 11, 2, { dy: -3, vel: 1.5 });
  n.fila(45, 48, 11, '=');
  n.esparragos([
    [45, 10],
    [46, 10],
    [47, 10],
    [48, 10],
  ]);
  n.fila(51, 55, 8, '=');
  n.sello(53, 7);
  n.enemigo('vencejo', 50, 9, { rango: 38 });
  n.esparragos([
    [51, 7],
    [52, 7],
    [54, 7],
    [55, 7],
  ]);
  n.enemigo('raton', 43, 13);
  n.pon(58, 10, '?');

  // Tramo medio con dos huecos y vencejos.
  n.enemigo('vencejo', 60, 8, { rango: 42 });
  n.esparragos([
    [59, 11],
    [60, 10],
    [61, 11],
  ]);
  n.fila(65, 69, 11, 'B');
  n.pon(67, 8, '?');
  n.esparragos([
    [65, 10],
    [66, 10],
    [68, 10],
    [69, 10],
    [67, 6],
  ]);
  n.enemigo('paloma', 73, 13);
  n.fila(75, 79, 8, '=');
  n.esparragos([
    [75, 7],
    [76, 7],
    [77, 7],
    [78, 7],
    [79, 7],
  ]);
  n.pon(82, 10, '!');
  n.esparragos([
    [83, 11],
    [84, 10],
    [85, 11],
        [86, 10],
        [87, 11],
  ]);
  n.checkpoint(89, 13);

  // Torre de Santa María: subida y bajada con balcones.
  n.fila(92, 95, 11, 'S');
  n.fila(97, 100, 8, '=');
  n.pon(100, 10, '?');
  n.fila(103, 107, 5, '=');
  n.esparragos([
    [97, 7],
    [98, 7],
    [99, 7],
    [103, 4],
    [104, 4],
    [106, 4],
    [107, 4],
  ]);
  n.enemigo('vencejo', 102, 7, { rango: 36 });
  n.fila(110, 112, 8, 'S');
  n.enemigo('raton', 93, 10);
  n.enemigo('paloma', 103, 13);
  n.esparragos([
    [113, 11],
    [114, 10],
    [115, 11],
    [116, 10],
  ]);

  // Bajada y recta final.
  n.fila(120, 124, 11, '=');
  n.esparragos([
    [120, 10],
    [121, 10],
    [122, 10],
    [123, 10],
    [124, 10],
  ]);
  n.enemigo('vencejo', 128, 8, { rango: 44 });
  n.enemigo('raton', 132, 13);
  n.pon(130, 10, 'B').pon(131, 10, '?').pon(132, 10, 'B');
  n.checkpoint(136, 13);
  n.esparragos([
    [141, 11],
    [142, 10],
    [143, 11],
  ]);
  n.fila(146, 150, 11, 'S');
  n.enemigo('paloma', 154, 13);
  n.pon(153, 10, '?').pon(154, 10, 'B').pon(155, 10, '?');
  n.fila(158, 161, 8, '=');
  n.esparragos([
    [158, 7],
    [159, 7],
    [160, 7],
    [161, 7],
  ]);
  n.enemigo('vencejo', 164, 8, { rango: 38 });
  n.esparragos([
    [169, 11],
    [170, 10],
    [171, 11],
  ]);
  n.escalera(176, 5, 1, 14, 'S');
  n.fila(181, 182, 9, 'S');
  n.esparrago(181, 8);
  n.torre(184, 1, 2, 14, 'S');
  return n.compilar();
}

// ---------------------------------------------------------------- Nivel 5 · El Castillo

function nivelCastillo() {
  const n = new ConstructorNivel({
    id: 5,
    nombre: 'El Castillo',
    lugar: 'Castillo de Medina Sidonia',
    tema: 'castillo',
    ancho: 214,
    pista: 'El último tramo: murallas, ascensores y el sello del castillo.',
  });
  n.suelo(0, 18)
    .suelo(22, 36)
    .suelo(40, 60)
    .suelo(64, 86)
    .suelo(90, 110)
    .suelo(114, 138)
    .suelo(142, 162)
    .suelo(166, 190)
    .suelo(194, 213);

  n.inicio(3, 13);
  n.meta(204, 13, 11);

  n.pon(7, 10, 'B').pon(8, 10, '!').pon(9, 10, '?');
  n.esparragos([
    [5, 12],
    [6, 11],
    [7, 8],
    [8, 8],
    [9, 8],
    [13, 12],
  ]);
  n.torre(15, 2, 2, 14, 'P');
  n.esparragos([
    [15, 10],
    [16, 10],
    [19, 11],
    [20, 10],
    [21, 11],
  ]);
  n.enemigo('vencejo', 27, 8, { rango: 42 });
  n.enemigo('raton', 24, 13);
  n.pon(27, 10, '?').pon(28, 10, 'B').pon(29, 10, '?');
  n.fila(32, 35, 11, 'B');
  n.esparragos([
    [32, 10],
    [33, 10],
    [34, 10],
    [35, 10],
  ]);
  n.checkpoint(34, 13);

  // Primer foso con ascensor.
  n.plataforma(37, 11, 2, { dy: -3, vel: 1.4, fase: 0.6 });
  n.esparragos([
    [37, 9],
    [38, 8],
    [39, 9],
  ]);
  n.enemigo('raton', 52, 13);
  n.fila(44, 48, 11, 'S');
  n.pon(46, 8, '?');
  n.esparragos([
    [44, 10],
    [45, 10],
    [47, 10],
    [48, 10],
    [46, 6],
  ]);
  n.enemigo('vencejo', 53, 5, { rango: 42 });
  n.fila(51, 55, 8, '=');
  n.fila(57, 60, 8, '=');
  n.sello(59, 7);
  n.esparragos([
    [51, 7],
    [52, 7],
    [53, 7],
    [54, 7],
    [55, 7],
    [57, 7],
    [58, 7],
    [60, 7],
  ]);
  n.esparragos([
    [62, 11],
    [63, 10],
    [64, 11],
  ]);

  // Plataforma móvil horizontal sobre un hueco de cuatro.
  n.plataforma(62, 12, 2, { dx: 3, vel: 1.7, fase: 0.4 });
  n.enemigo('raton', 70, 13);
  n.enemigo('paloma', 75, 13);
  n.pon(72, 10, 'B').pon(73, 10, '?').pon(74, 10, 'B');
  n.fila(77, 80, 11, 'S');
  n.esparragos([
    [77, 10],
    [78, 10],
    [79, 10],
    [80, 10],
  ]);
  n.enemigo('vencejo', 84, 8, { rango: 40 });
  n.checkpoint(85, 13);
  n.pon(86, 10, '!');

  // Muralla central.
  n.torre(94, 2, 3, 14, 'P');
  n.fila(98, 101, 10, '=');
  n.pon(100, 8, '?');
  n.esparragos([
    [98, 9],
    [99, 9],
    [101, 9],
        [100, 6],
  ]);
  n.enemigo('vencejo', 108, 7, { rango: 44 });
  n.pon(104, 10, 'B').pon(105, 10, 'B').pon(106, 10, '?').pon(107, 10, 'B').pon(108, 10, 'B');
  n.esparragos([
    [111, 11],
    [112, 10],
    [113, 11],
    [114, 10],
  ]);
  n.fila(119, 123, 11, 'S');
  n.fila(126, 129, 8, '=');
  n.esparragos([
    [119, 10],
    [120, 10],
    [121, 10],
    [122, 10],
    [123, 10],
    [126, 7],
    [127, 7],
    [128, 7],
    [129, 7],
  ]);
  n.enemigo('raton', 128, 13);
  n.checkpoint(133, 13);
  n.pon(131, 10, '?');
  n.esparragos([
    [139, 11],
    [140, 10],
    [141, 11],
  ]);

  // Segundo foso: ascensor y vencejos.
  n.plataforma(143, 11, 2, { dy: -3, vel: 1.6, fase: 1.1 });
  n.enemigo('vencejo', 147, 8, { rango: 40 });
  n.enemigo('vencejo', 155, 7, { rango: 42 });
  n.enemigo('raton', 152, 13);
  n.pon(151, 10, 'B').pon(152, 10, '?').pon(153, 10, 'B');
  n.fila(157, 160, 8, 'S');
  n.esparragos([
    [157, 7],
    [158, 7],
    [159, 7],
    [160, 7],
  ]);
  n.esparragos([
    [163, 11],
    [164, 10],
    [165, 11],
    [166, 10],
  ]);

  // Entrada al castillo: último hueco con plataforma.
  n.plataforma(164, 12, 2, { dx: 2, vel: 1.8, fase: 0.8 });
  n.enemigo('paloma', 172, 13);
  n.enemigo('raton', 178, 13);
  n.pon(174, 10, '?').pon(175, 10, 'B').pon(176, 10, '?');
  n.fila(181, 185, 11, 'S');
  n.esparragos([
    [181, 10],
    [182, 10],
    [183, 10],
    [184, 10],
    [185, 10],
  ]);
  n.enemigo('vencejo', 188, 8, { rango: 38 });
  n.checkpoint(190, 13);
  n.esparragos([
    [191, 11],
    [192, 10],
    [193, 11],
  ]);
  n.pon(196, 10, '!');
  n.escalera(197, 6, 1, 14, 'S');
  n.fila(203, 205, 8, 'S');
  n.esparrago(204, 7);
  return n.compilar();
}

export const NIVELES = [
  nivelAlameda(),
  nivelSanJuan(),
  nivelBelen(),
  nivelSantaMaria(),
  nivelCastillo(),
];

export function crearNivelPrueba(opciones = {}) {
  const n = new ConstructorNivel({
    id: opciones.id ?? 99,
    nombre: 'Prueba',
    lugar: 'Prueba',
    tema: 'alameda',
    ancho: opciones.ancho ?? 40,
  });
  n.suelo(0, (opciones.ancho ?? 40) - 1, opciones.suelo ?? 14);
  n.inicio(2, 13);
  n.meta((opciones.ancho ?? 40) - 3, 13, 8);
  n.sello(10, 8);
  return n;
}
