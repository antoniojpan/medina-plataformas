// pruebas.js — Pruebas automáticas del motor y de los niveles.
// Se ejecutan con `npm test` (esbuild + node).

import assert from 'node:assert/strict';
import {
  TILE,
  FILAS,
  FISICA,
  ENEMIGOS,
  nuevaPartida,
  iniciarNivel,
  siguienteNivel,
  cargarNivel,
  actualizar,
  solapan,
} from './motor.js';
import { NIVELES, ConstructorNivel } from './niveles.js';

const PASO = 1 / 60;

function simular(partida, input, segundos, alPaso) {
  const n = Math.round(segundos / PASO);
  const eventos = [];
  for (let i = 0; i < n; i++) {
    const ev = actualizar(partida, typeof input === 'function' ? input(i, partida) : input, PASO);
    eventos.push(...ev);
    if (alPaso) alPaso(i, partida, ev);
  }
  return eventos;
}

function nivelPrueba(ancho = 40, ajustes = () => {}) {
  const b = new ConstructorNivel({
    id: 50,
    nombre: 'Prueba',
    lugar: 'Prueba',
    tema: 'alameda',
    ancho,
  });
  b.suelo(0, ancho - 1);
  b.inicio(2, 13);
  b.meta(ancho - 3, 13, 8);
  b.sello(ancho - 6, 7);
  ajustes(b);
  return b.compilar();
}

function partidaPrueba(def, opciones = {}) {
  return nuevaPartida([def], { indice: 0, ...opciones });
}

function colocarJugador(partida, tx, filaPie = 13) {
  const j = partida.nivel.jugador;
  j.x = tx * TILE + (TILE - j.w) / 2;
  j.y = (filaPie + 1) * TILE - j.h;
  j.vx = 0;
  j.vy = 0;
  j.enSuelo = true;
  j.enPlataforma = null;
  j.prevBottom = j.y + j.h;
}

let comprobaciones = 0;
function ok(nombre) {
  comprobaciones++;
  console.log(`  ✓ ${nombre}`);
}

// ---------------------------------------------------------------- estructura de niveles

console.log('Estructura de los cinco niveles');
{
  assert.equal(NIVELES.length, 5);
  assert.deepEqual(
    NIVELES.map((n) => n.id),
    [1, 2, 3, 4, 5]
  );
  const permitidos = new Set(['.', '#', 'B', '?', '!', 'X', 'S', 'P', '=']);
  const solidos = new Set(['#', 'B', '?', '!', 'X', 'S', 'P']);
  for (const n of NIVELES) {
    const etiqueta = `Nivel ${n.id} (${n.nombre})`;
    assert.equal(n.filas, FILAS, etiqueta);
    assert.equal(n.mapa.length, FILAS, etiqueta);
    for (const fila of n.mapa) {
      assert.equal(fila.length, n.ancho, etiqueta);
      for (const c of fila) assert(permitidos.has(c), `${etiqueta}: carácter ${c}`);
    }
    assert(n.inicio, `${etiqueta}: falta inicio`);
    assert(n.meta, `${etiqueta}: falta meta`);
    // Apoyos del inicio, meta y checkpoint.
    for (const [tipo, p] of [
      ['inicio', n.inicio],
      ['meta', n.meta],
      ['checkpoint', n.checkpoint],
    ]) {
      if (!p) continue;
      const tx = Math.floor(p.x / TILE);
      const pie = p.y ?? p.baseY;
      const fila = Math.floor(pie / TILE);
      assert(
        solidos.has(n.mapa[fila]?.[tx]),
        `${etiqueta}: ${tipo} sin apoyo en (${tx},${fila})`
      );
    }
    assert(n.checkpoint, `${etiqueta}: falta checkpoint`);
    // Entidades.
    const sellos = n.entidades.filter((e) => e.tipo === 'sello');
    const esparragos = n.entidades.filter((e) => e.tipo === 'esparrago');
    const enemigos = n.entidades.filter((e) => ENEMIGOS[e.tipo]);
    assert.equal(sellos.length, 1, `${etiqueta}: debe tener un sello`);
    assert(esparragos.length >= 25, `${etiqueta}: pocos espárragos (${esparragos.length})`);
    assert(enemigos.length >= 4, `${etiqueta}: pocos enemigos (${enemigos.length})`);
    for (const e of n.entidades) {
      assert(e.tx >= 0 && e.tx < n.ancho && e.ty >= 0 && e.ty < n.filas, `${etiqueta}: entidad fuera (${e.tipo})`);
      const c = n.mapa[e.ty][e.tx];
      if (e.tipo === 'esparrago' || e.tipo === 'sello' || e.tipo === 'vencejo') {
        assert(!solidos.has(c), `${etiqueta}: ${e.tipo} dentro de sólido en (${e.tx},${e.ty})`);
      } else if (ENEMIGOS[e.tipo]) {
        const abajo = n.mapa[e.ty + 1]?.[e.tx];
        assert(
          solidos.has(abajo) || abajo === '=',
          `${etiqueta}: ${e.tipo} sin suelo en (${e.tx},${e.ty})`
        );
      }
    }
    for (const p of n.plataformas) {
      assert(p.x >= 0 && p.w > 0, `${etiqueta}: plataforma fuera`);
      assert(p.x + p.dx >= 0 && p.x + p.dx + p.w <= n.ancho * TILE, `${etiqueta}: plataforma sale por la derecha`);
      assert(p.y >= 0 && p.y + p.dy >= 0, `${etiqueta}: plataforma sale por arriba`);
    }
    // Debe haber bloques interrogación y al menos un bloque de alfajor.
    const texto = n.mapa.join('');
    assert(texto.includes('?'), `${etiqueta}: sin bloques ?`);
    assert(texto.includes('!'), `${etiqueta}: sin bloque !`);
  }
  ok('5 niveles rectangulares, con inicio, meta, sello, checkpoint y entidades apoyadas');
}

// ---------------------------------------------------------------- física

console.log('Física del jugador');
{
  const def = nivelPrueba();
  const p = partidaPrueba(def);
  simular(p, {}, 0.5);
  const j = p.nivel.jugador;
  assert.equal(j.enSuelo, true);
  assert.equal(j.y + j.h, 14 * TILE);
  ok('caída inicial y reposo sobre el suelo');

  const base = j.y;
  let minY = base;
  simular(p, { salto: true }, 0.8, (i, q) => {
    minY = Math.min(minY, q.nivel.jugador.y);
  });
  const altura = base - minY;
  assert(altura >= 64, `salto demasiado corto: ${altura}`);
  assert(altura <= 82, `salto demasiado alto: ${altura}`);
  assert.equal(p.nivel.jugador.enSuelo, true);
  ok(`salto sostenido de ${altura.toFixed(1)} px (${(altura / TILE).toFixed(2)} casillas)`);

  const p2 = partidaPrueba(def);
  simular(p2, {}, 0.2);
  let minCorto = p2.nivel.jugador.y;
  simular(p2, { salto: true }, 0.06, (i, q) => {
    minCorto = Math.min(minCorto, q.nivel.jugador.y);
  });
  simular(p2, {}, 0.7, (i, q) => {
    minCorto = Math.min(minCorto, q.nivel.jugador.y);
  });
  const corto = base - minCorto;
  assert(corto < altura - 8, `salto variable no funciona: ${corto} vs ${altura}`);
  ok(`salto corto al soltar (${corto.toFixed(1)} px)`);

  // Movimiento horizontal y muro.
  const defMuro = nivelPrueba(40, (b) => b.columna(8, 10, 13, 'S'));
  const p3 = partidaPrueba(defMuro);
  simular(p3, { derecha: true }, 1.6);
  const j3 = p3.nivel.jugador;
  assert(j3.x + j3.w <= 8 * TILE + 0.01, 'atraviesa el muro');
  assert(j3.x + j3.w >= 8 * TILE - 0.5, 'no llega al muro');
  assert.equal(j3.y + j3.h, 14 * TILE);
  ok('corre hasta el muro y se detiene sin atravesarlo');

  // Plataforma unidireccional.
  const defPlat = nivelPrueba(40, (b) => b.fila(8, 12, 10, '='));
  const p4 = partidaPrueba(defPlat);
  simular(p4, {}, 0.1);
  colocarJugador(p4, 10, 13);
  let atravesó = false;
  simular(p4, { salto: true }, 1.1, (i, q) => {
    const jj = q.nivel.jugador;
    if (jj.y + jj.h < 10 * TILE - 1) atravesó = true;
  });
  assert(atravesó, 'no atraviesa el toldo desde abajo');
  const j4 = p4.nivel.jugador;
  assert.equal(j4.enSuelo, true);
  assert.equal(j4.y + j4.h, 10 * TILE, 'no se queda de pie sobre el toldo');
  ok('toldo unidireccional: se atraviesa desde abajo y se aterriza encima');

  // Caída a un hueco: muerte y reaparición.
  const defHueco = new ConstructorNivel({ id: 51, nombre: 'Hueco', lugar: 'x', tema: 'alameda', ancho: 30 });
  defHueco.suelo(0, 10).suelo(14, 29).inicio(2, 13).meta(27, 13, 8).checkpoint(8, 13);
  const defH = defHueco.compilar();
  const p5 = partidaPrueba(defH);
  let evs = simular(p5, { derecha: true }, 2.5);
  assert(p5.estado === 'muriendo' || p5.estado === 'jugando', 'estado inesperado tras caer');
  assert.equal(p5.vidas, 2, 'no pierde vida al caer');
  assert(p5.checkpoint && p5.checkpoint.nivelId === 51, 'no activa el checkpoint');
  simular(p5, {}, 1.8);
  assert.equal(p5.estado, 'jugando');
  const j5 = p5.nivel.jugador;
  assert(Math.abs(j5.x + j5.w / 2 - (8 * TILE + 8)) < 2, 'no reaparece en el checkpoint');
  ok('hueco: pierde una vida, activa checkpoint y reaparece en él');

  // Tres muertes → game over.
  for (let intento = 0; intento < 2; intento++) {
    simular(p5, { derecha: true }, 2.2);
    simular(p5, {}, 2.2);
  }
  assert.equal(p5.vidas, 0, `vidas restantes: ${p5.vidas}`);
  assert.equal(p5.estado, 'gameover');
  ok('tercera muerte: estado game over con 0 vidas');
}

// ---------------------------------------------------------------- bloques y objetos

console.log('Bloques, espárragos, sello y alfajores');
{
  const def = nivelPrueba(40, (b) => {
    b.pon(6, 10, '?');
    b.pon(9, 10, 'B');
    b.pon(12, 10, '!');
  });

  // Bloque ?
  let p = partidaPrueba(def);
  simular(p, {}, 0.2);
  colocarJugador(p, 6, 13);
  let eventos = [];
  simular(p, { salto: true }, 0.5, (i, q, ev) => eventos.push(...ev));
  assert.equal(p.nivel.mapa[10][6], 'X');
  assert.equal(p.esparragos, 1);
  assert.equal(p.puntos, 200);
  assert(eventos.includes('moneda'));
  ok('bloque ?: se convierte en X y suelta un espárrago (+200)');

  // Bloque B con jugador pequeño: solo bota.
  p = partidaPrueba(def);
  simular(p, {}, 0.2);
  colocarJugador(p, 9, 13);
  eventos = [];
  simular(p, { salto: true }, 0.5, (i, q, ev) => eventos.push(...ev));
  assert.equal(p.nivel.mapa[10][9], 'B');
  assert(eventos.includes('golpe'));
  ok('ladrillo con jugador pequeño: no se rompe');

  // Bloque B con jugador grande: se rompe.
  p = partidaPrueba(def, { grande: true });
  simular(p, {}, 0.2);
  colocarJugador(p, 9, 13);
  eventos = [];
  simular(p, { salto: true }, 0.6, (i, q, ev) => eventos.push(...ev));
  assert.equal(p.nivel.mapa[10][9], '.');
  assert(eventos.includes('romper'));
  ok('ladrillo con jugador grande: se rompe');

  // Bloque ! → aparece un alfajor y se puede recoger.
  p = partidaPrueba(def);
  simular(p, {}, 0.2);
  colocarJugador(p, 12, 13);
  eventos = [];
  simular(p, { salto: true }, 0.5, (i, q, ev) => eventos.push(...ev));
  assert.equal(p.nivel.mapa[10][12], 'X');
  assert(eventos.includes('aparezco'));
  let alfajor = p.nivel.entidades.find((e) => e.tipo === 'alfajor');
  assert(alfajor, 'no aparece el alfajor');
  assert.equal(alfajor.estado, 'saliendo');
  let alturaAlSalir = null;
  let xAlSalir = null;
  simular(p, {}, 0.9, (i, q) => {
    const a = q.nivel.entidades.find((e) => e.tipo === 'alfajor');
    if (a && a.estado === 'vivo' && alturaAlSalir === null) {
      alturaAlSalir = a.y;
      xAlSalir = a.x;
    }
  });
  assert(alturaAlSalir !== null, 'el alfajor no termina de salir');
  assert(Math.abs(alturaAlSalir - (10 * TILE - 12)) < 0.8, `altura del alfajor: ${alturaAlSalir}`);
  const xTrasCaminar = (() => {
    simular(p, {}, 0.35);
    const a = p.nivel.entidades.find((e) => e.tipo === 'alfajor');
    return a ? a.x : null;
  })();
  assert(xTrasCaminar === null || Math.abs(xTrasCaminar - xAlSalir) > 5, 'el alfajor no echa a andar');
  ok('bloque !: suelta un alfajor que sale del bloque y echa a andar');

  // Recoger alfajor: crece y gana una vida de resistencia (escudo).
  p = partidaPrueba(def);
  simular(p, {}, 0.2);
  p.nivel.entidades.push({
    tipo: 'alfajor',
    w: 12,
    h: 12,
    x: 10 * TILE,
    y: 13 * TILE + 2,
    yObjetivo: 13 * TILE + 2,
    vx: 0,
    vy: 0,
    dir: 1,
    estado: 'vivo',
    anim: 0,
    fase: 0,
  });
  eventos = simular(p, { derecha: true }, 1.6);
  const jg = p.nivel.jugador;
  assert.equal(jg.grande, true);
  assert.equal(jg.h, FISICA.GRAN_H);
  assert.equal(jg.y + jg.h, 14 * TILE, 'al crecer debe conservar los pies en el suelo');
  assert(eventos.includes('poder'));
  assert.equal(p.nivel.entidades.filter((e) => e.tipo === 'alfajor').length, 0);
  ok('alfajor: el jugador crece y conserva la altura de los pies');

  // Espárrago suelto y vida extra a los 100.
  const defEsp = nivelPrueba(40, (b) => b.esparrago(5, 13));
  p = partidaPrueba(defEsp);
  p.esparragos = 99;
  simular(p, {}, 0.1);
  eventos = simular(p, { derecha: true }, 1.2);
  assert.equal(p.esparragos, 100);
  assert.equal(p.vidas, 4);
  assert(eventos.includes('vida'));
  assert(eventos.includes('moneda'));
  ok('espárrago suelto: +1 y vida extra al llegar a 100');

  // Sello: se recoge y no reaparece al recargar.
  const defSello = nivelPrueba(40, (b) => b.sello(6, 13));
  p = partidaPrueba(defSello);
  simular(p, {}, 0.1);
  eventos = simular(p, { derecha: true }, 1.4);
  assert(eventos.includes('sello'));
  assert.equal(p.sellos, 1);
  assert(p.sellosPorNivel.has(50));
  assert.equal(p.puntos >= 5000, true);
  const recargado = cargarNivel(defSello, { sellosPorNivel: p.sellosPorNivel });
  assert.equal(recargado.entidades.filter((e) => e.tipo === 'sello').length, 0);
  ok('sello: +1, queda guardado en el conjunto y no reaparece');
}

// ---------------------------------------------------------------- enemigos

console.log('Enemigos y daño');
{
  const def = nivelPrueba(40, (b) => b.enemigo('paloma', 9, 13));

  // Pisotón.
  let p = partidaPrueba(def);
  simular(p, {}, 0.1);
  const j = p.nivel.jugador;
  const enemigo = p.nivel.entidades.find((e) => e.tipo === 'paloma');
  j.x = enemigo.x + (enemigo.w - j.w) / 2;
  j.y = enemigo.y - j.h - 22;
  j.vy = 100;
  j.enSuelo = false;
  j.enPlataforma = null;
  let pisotón = false;
  let rebote = false;
  simular(p, {}, 0.6, (i, q, ev) => {
    if (ev.includes('pisotón')) pisotón = true;
    if (pisotón && q.nivel.jugador.vy < -150) rebote = true;
  });
  assert(pisotón, 'no pisa a la paloma');
  assert(rebote, 'no rebota tras el pisotón');
  assert.equal(p.puntos, 100);
  assert.equal(p.nivel.entidades.filter((e) => e.tipo === 'paloma' && e.estado === 'vivo').length, 0);
  ok('pisotón: elimina la paloma, rebota y suma 100 puntos');

  // Golpe lateral con jugador pequeño → muerte.
  p = partidaPrueba(def);
  simular(p, {}, 0.2);
  p.nivel.jugador.x = 100;
  p.nivel.jugador.y = 14 * TILE - FISICA.PEQ_H;
  const evs = simular(p, { derecha: true }, 2.0);
  assert(p.estado === 'muriendo' || p.estado === 'jugando');
  assert.equal(p.vidas, 2);
  assert(evs.includes('muerte') || p.vidas === 2);
  ok('golpe lateral con jugador pequeño: pierde una vida');

  // Golpe lateral con jugador grande → encoge y gana invulnerabilidad.
  p = partidaPrueba(def, { grande: true });
  simular(p, {}, 0.2);
  p.nivel.jugador.x = 100;
  p.nivel.jugador.y = 14 * TILE - FISICA.GRAN_H;
  let eventos = [];
  simular(p, { derecha: true }, 1.0, (i, q, ev) => eventos.push(...ev));
  const jh = p.nivel.jugador;
  assert(eventos.includes('daño'), 'no recibe daño');
  assert.equal(jh.grande, false);
  assert.equal(jh.h, FISICA.PEQ_H);
  assert(jh.invuln > 0);
  assert.equal(p.vidas, 3, 'no debe perder vida al encoger');
  // Durante la invulnerabilidad, otro contacto no hace daño.
  jh.invuln = 1.0;
  jh.x = 100;
  jh.y = 14 * TILE - FISICA.PEQ_H;
  jh.vx = 0;
  const p2 = p.nivel.entidades.find((e) => e.tipo === 'paloma' && e.estado === 'vivo');
  if (p2) {
    p2.x = 140;
    p2.y = 14 * TILE - p2.h;
    p2.dir = -1;
  }
  eventos = simular(p, { derecha: true }, 0.6);
  assert.equal(p.vidas, 3);
  ok('golpe con jugador grande: encoge, invulnerabilidad temporal y no pierde vida');

  // La paloma gira en el borde de una plataforma elevada.
  const defPlat = nivelPrueba(30, (b) => {
    b.fila(10, 15, 10, 'S');
    b.enemigo('paloma', 11, 9);
  });
  p = partidaPrueba(defPlat);
  const pal = p.nivel.entidades.find((e) => e.tipo === 'paloma');
  let giros = 0;
  let dirAnterior = pal.dir;
  let fuera = false;
  simular(p, {}, 9, (i, q) => {
    const e = q.nivel.entidades.find((x) => x.tipo === 'paloma');
    if (!e) return;
    if (e.dir !== dirAnterior) {
      giros++;
      dirAnterior = e.dir;
    }
    if (e.x < 10 * TILE - 0.5 || e.x + e.w > 16 * TILE + 0.5) fuera = true;
    if (Math.abs(e.y + e.h - 10 * TILE) > 0.5) fuera = true;
  });
  assert(!fuera, 'la paloma se cae de la plataforma');
  assert(giros >= 2, `giros insuficientes: ${giros}`);
  ok(`paloma: patrulla y gira en los bordes (${giros} giros en 9 s)`);

  // Vencejo: oscila alrededor de su ancla.
  const defV = nivelPrueba(40, (b) => b.enemigo('vencejo', 20, 7, { rango: 40 }));
  p = partidaPrueba(defV);
  const v = p.nivel.entidades.find((e) => e.tipo === 'vencejo');
  const anchor = v.anchorX;
  let minX = 1e9;
  let maxX = -1e9;
  let minY = 1e9;
  let maxY = -1e9;
  simular(p, {}, 4, (i, q) => {
    const e = q.nivel.entidades.find((x) => x.tipo === 'vencejo');
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;
    minX = Math.min(minX, cx);
    maxX = Math.max(maxX, cx);
    minY = Math.min(minY, cy);
    maxY = Math.max(maxY, cy);
  });
  assert(maxX - minX > 50, `apenas se mueve en horizontal: ${maxX - minX}`);
  assert(maxX - anchor <= 42 && anchor - minX <= 42, 'sale de su rango');
  assert(maxY - minY > 12, `apenas oscila en vertical: ${maxY - minY}`);
  ok('vencejo: vuela en vaivén sin salirse de su rango');
}

// ---------------------------------------------------------------- plataformas y meta

console.log('Plataformas móviles y meta');
{
  const def = new ConstructorNivel({ id: 52, nombre: 'Móvil', lugar: 'x', tema: 'alameda', ancho: 30 });
  def.suelo(0, 29).inicio(12, 7).meta(27, 13, 8).plataforma(11, 8, 3, { dx: 3, vel: 1.5 });
  const df = def.compilar();
  const p = partidaPrueba(df);
  simular(p, {}, 0.4);
  const j = p.nivel.jugador;
  const plat = p.nivel.plataformas[0];
  assert(j.enPlataforma === plat, 'no se sube a la plataforma');
  let minJx = 1e9;
  let maxJx = -1e9;
  let siempreEncima = true;
  simular(p, {}, 4, (i, q) => {
    const jj = q.nivel.jugador;
    if (jj.enPlataforma) {
      minJx = Math.min(minJx, jj.x);
      maxJx = Math.max(maxJx, jj.x);
      if (Math.abs(jj.y + jj.h - q.nivel.plataformas[0].y) > 0.6) siempreEncima = false;
    } else {
      siempreEncima = false;
    }
  });
  assert(siempreEncima, 'el jugador se despega de la plataforma');
  assert(maxJx - minJx > 25, `la plataforma no transporta al jugador: ${maxJx - minJx}`);
  ok(`plataforma móvil: transporta al jugador (${(maxJx - minJx).toFixed(1)} px)`);

  // Meta y paso al siguiente nivel.
  const defA = nivelPrueba(30, (b) => b.inicio(24, 13));
  const defB = nivelPrueba(30, (b) => b.inicio(3, 13));
  const p2 = nuevaPartida([defA, defB], { indice: 0 });
  let eventos = [];
  simular(p2, { derecha: true }, 2.0, (i, q, ev) => eventos.push(...ev));
  assert(p2.estado === 'completado', `estado: ${p2.estado}`);
  assert(eventos.includes('meta'));
  assert(p2.puntos >= 2000);
  let piso = false;
  simular(p2, {}, 1.4, (i, q) => {
    const jj = q.nivel.jugador;
    if (Math.abs(jj.y + jj.h - 14 * TILE) < 0.6) piso = true;
  });
  assert(piso, 'no se desliza hasta el suelo');
  assert(siguienteNivel(p2) === true);
  assert.equal(p2.indice, 1);
  assert.equal(p2.estado, 'jugando');
  assert.equal(p2.nivel.def.id, 50);
  ok('meta: completa el nivel, se desliza por el mástil y pasa al siguiente');
}

console.log(`\n${comprobaciones} bloques de pruebas superados.`);

// ---------------------------------------------------------------- recorrido automático

console.log('Recorrido automático (buscador de haz)');

function clonarPartida(p) {
  const n = p.nivel;
  const plataformas = n.plataformas.map((x) => ({ ...x }));
  const idxPlat = n.jugador.enPlataforma ? n.plataformas.indexOf(n.jugador.enPlataforma) : -1;
  const jugador = { ...n.jugador, enPlataforma: idxPlat >= 0 ? plataformas[idxPlat] : null };
  const nivel = {
    def: n.def,
    indice: n.indice,
    ancho: n.ancho,
    filas: n.filas,
    mapa: n.mapa.map((fila) => fila.slice()),
    entidades: n.entidades.map((e) => ({ ...e })),
    plataformas,
    golpes: n.golpes.map((x) => ({ ...x })),
    particulas: n.particulas.map((x) => ({ ...x })),
    meta: { ...n.meta },
    checkpoint: n.checkpoint ? { ...n.checkpoint } : null,
    tiempo: n.tiempo,
    selloConseguido: n.selloConseguido,
    jugador,
  };
  return {
    niveles: p.niveles,
    indice: p.indice,
    vidas: p.vidas,
    esparragos: p.esparragos,
    puntos: p.puntos,
    sellosPorNivel: new Set(p.sellosPorNivel),
    sellos: p.sellos,
    tiempo: p.tiempo,
    tiempoNivel: p.tiempoNivel,
    estado: p.estado,
    estadoT: p.estadoT,
    completadoT: p.completadoT,
    checkpoint: p.checkpoint ? { ...p.checkpoint } : null,
    nivel,
    eventos: [],
    _saltoPrev: p._saltoPrev,
  };
}

function buscarRecorrido(def, { beam = 26, salto = 3, maxSeg = 70, objetivo = 'meta' } = {}) {
  let frontera = [{ partida: nuevaPartida([def], { indice: 0 }), ruta: [] }];
  const acciones = [
    { derecha: true, izquierda: false, salto: false },
    { derecha: true, izquierda: false, salto: true },
    { derecha: false, izquierda: false, salto: false },
  ];
  const pasos = Math.round(maxSeg / PASO / salto);
  const xSello = def.entidades.find((e) => e.tipo === 'sello').tx * TILE;
  for (let paso = 0; paso < pasos; paso++) {
    const siguientes = [];
    for (const nodo of frontera) {
      for (let ai = 0; ai < acciones.length; ai++) {
        const accion = acciones[ai];
        const copia = clonarPartida(nodo.partida);
        let valido = true;
        let gano = false;
        for (let k = 0; k < salto; k++) {
          const ev = actualizar(copia, accion, PASO);
          if (copia.estado === 'muriendo' || copia.estado === 'gameover') {
            valido = false;
            break;
          }
          if (objetivo === 'meta' && copia.estado === 'completado') {
            gano = true;
            break;
          }
          if (objetivo === 'sello' && (copia.sellos > 0 || ev.includes('sello'))) {
            gano = true;
            break;
          }
        }
        if (gano) return { ok: true, tiempo: ((paso + 1) * salto) / 60 };
        if (!valido) continue;
        const j = copia.nivel.jugador;
        const puntuacion =
          j.x +
          (copia.checkpoint ? 40 : 0) +
          (objetivo === 'sello' ? Math.max(0, 224 - j.y) * 0.9 - Math.abs(j.x - xSello) * 0.15 : 0);
        siguientes.push({ partida: copia, ruta: [...nodo.ruta, ai], puntuacion, x: j.x });
      }
    }
    if (!siguientes.length) return { ok: false };
    siguientes.sort((a, b) => b.x - a.x);
    const vistos = new Set();
    const nueva = [];
    for (const s of siguientes) {
      const j = s.partida.nivel.jugador;
      const clave = `${Math.floor(j.x / 6)},${Math.floor(j.y / 6)},${j.enSuelo ? 1 : 0},${j.vy < 0 ? 1 : 0}`;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      nueva.push(s);
      if (nueva.length >= beam) break;
    }
    frontera = nueva;
  }
  return { ok: false };
}

const t0 = Date.now();
for (const def of NIVELES) {
  const meta = buscarRecorrido(def, { beam: 24, salto: 3, maxSeg: 70, objetivo: 'meta' });
  assert(meta.ok, `Nivel ${def.id} (${def.nombre}): no se encuentra recorrido hasta la meta`);
  const sello = buscarRecorrido(def, { beam: 32, salto: 3, maxSeg: 50, objetivo: 'sello' });
  assert(sello.ok, `Nivel ${def.id} (${def.nombre}): el sello no parece alcanzable`);
  ok(
    `Nivel ${def.id} · ${def.nombre}: meta en ${meta.tiempo.toFixed(1)} s y sello en ${sello.tiempo.toFixed(1)} s`
  );
}
console.log(`  (recorridos calculados en ${((Date.now() - t0) / 1000).toFixed(1)} s)`);

console.log(`\n${comprobaciones} bloques de pruebas superados.`);
