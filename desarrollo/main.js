// main.js — Arranque, interfaz, entrada y bucle principal.

import { ANCHO, ALTO, nuevaPartida, iniciarNivel, siguienteNivel, actualizar } from './motor.js';
import { NIVELES } from './niveles.js';
import { crearGraficos } from './graficos.js';
import { crearSonido } from './sonido.js';

const $ = (id) => document.getElementById(id);
const lienzo = $('lienzo');
const ctx = lienzo.getContext('2d');
const PASO = 1 / 60;
const CLAVE = 'medina.plataformas.1';
const PANTALLAS = ['titulo', 'pausa', 'superado', 'gameover', 'victoria'];

// ---------------------------------------------------------------- progreso

function cargarProgreso() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE) || '{}');
    const max = NIVELES.length;
    const desbloqueado = Math.min(max, Math.max(1, (Number(d.desbloqueado) | 0) || 1));
    const sellos = Array.isArray(d.sellos)
      ? [...new Set(d.sellos.filter((n) => Number.isInteger(n) && n >= 1 && n <= max))]
      : [];
    return { desbloqueado, sellos, sonido: d.sonido !== false };
  } catch {
    return { desbloqueado: 1, sellos: [], sonido: true };
  }
}

function guardarProgreso() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(progreso));
  } catch {
    /* almacenamiento no disponible */
  }
}

const progreso = cargarProgreso();
const sonido = crearSonido();
sonido.setActivo(progreso.sonido);
const graficos = crearGraficos();

const esTactil =
  (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
  'ontouchstart' in window ||
  (navigator.maxTouchPoints || 0) > 0;

let modo = 'titulo';
let partida = null;
let nivelElegido = 0;
let tiempoVisual = 0;
let ultimo = performance.now();
let acumulador = 0;
let yafondo = null;

const teclas = new Set();
const toque = { izquierda: false, derecha: false, salto: false };

// ---------------------------------------------------------------- interfaz

let tempoAviso = null;
function avisar(texto, ms = 1900) {
  const el = $('aviso');
  el.textContent = texto;
  el.hidden = false;
  clearTimeout(tempoAviso);
  tempoAviso = setTimeout(() => {
    el.hidden = true;
  }, ms);
}

function mostrarPantalla(nombre) {
  for (const p of PANTALLAS) {
    const el = $(`pantalla-${p}`);
    if (el) el.hidden = p !== nombre;
  }
  $('toque').hidden = !(esTactil && nombre === null && modo === 'juego');
}

function actualizarTitulo() {
  const max = Math.max(1, progreso.desbloqueado);
  nivelElegido = ((nivelElegido % max) + max) % max;
  const n = NIVELES[nivelElegido];
  $('nivel-elegido').textContent = `${n.id} · ${n.nombre}`;
  $('titulo-sellos').textContent = `Sellos conseguidos: ${progreso.sellos.length} de ${NIVELES.length}`;
  $('btn-sonido').innerHTML = `Sonido: ${progreso.sonido ? 'sí' : 'no'} <kbd>M</kbd>`;
  $('nivel-prev').disabled = max <= 1;
  $('nivel-next').disabled = max <= 1;
}

function cambiarSeleccion(delta) {
  const max = Math.max(1, progreso.desbloqueado);
  nivelElegido = (nivelElegido + delta + max) % max;
  actualizarTitulo();
}

function alternarSonido() {
  progreso.sonido = !progreso.sonido;
  sonido.setActivo(progreso.sonido);
  guardarProgreso();
  actualizarTitulo();
  avisar(progreso.sonido ? 'Sonido activado' : 'Sonido desactivado', 1100);
}

// ---------------------------------------------------------------- flujo de juego

function empezarNivel(indice) {
  indice = Math.max(0, Math.min(NIVELES.length - 1, indice));
  partida = nuevaPartida(NIVELES, { indice, sellosPorNivel: progreso.sellos });
  nivelElegido = indice;
  modo = 'juego';
  acumulador = 0;
  teclas.clear();
  toque.izquierda = toque.derecha = toque.salto = false;
  mostrarPantalla(null);
  sonido.despertar();
  sonido.musica(true);
  avisar(NIVELES[indice].pista, 3600);
}

function pausar() {
  if (modo !== 'juego' || !partida || partida.estado !== 'jugando') return;
  modo = 'pausa';
  teclas.clear();
  sonido.musica(false);
  mostrarPantalla('pausa');
}

function reanudar() {
  if (modo !== 'pausa') return;
  modo = 'juego';
  acumulador = 0;
  teclas.clear();
  sonido.musica(true);
  mostrarPantalla(null);
}

function reiniciarNivel() {
  if (!partida) return;
  iniciarNivel(partida, partida.indice, { conservarCheckpoint: false });
  modo = 'juego';
  acumulador = 0;
  teclas.clear();
  mostrarPantalla(null);
  sonido.musica(true);
  avisar('Nivel reiniciado', 1300);
}

function salirTitulo() {
  modo = 'titulo';
  partida = null;
  teclas.clear();
  sonido.musica(false);
  actualizarTitulo();
  mostrarPantalla('titulo');
}

function reintentar() {
  if (!partida) return;
  partida.vidas = 3;
  iniciarNivel(partida, partida.indice, { conservarCheckpoint: false });
  partida.eventos = [];
  modo = 'juego';
  acumulador = 0;
  teclas.clear();
  mostrarPantalla(null);
  sonido.musica(true);
  avisar('¡Otra oportunidad!', 1300);
}

function formatearTiempo(seg) {
  seg = Math.max(0, Math.floor(seg));
  return `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`;
}

function procesarEventos(eventos) {
  for (const ev of eventos) {
    if (ev === 'sello') {
      const id = partida.nivel.def.id;
      if (!progreso.sellos.includes(id)) {
        progreso.sellos.push(id);
        guardarProgreso();
      }
      avisar('¡Sello conseguido!', 1600);
    } else if (ev === 'checkpoint') {
      avisar('Punto de control guardado', 1200);
    } else if (ev === 'vida') {
      avisar('¡Vida extra!', 1300);
    }
    sonido.sfx(ev);
  }
}

function trasCompletar() {
  const def = partida.nivel.def;
  progreso.desbloqueado = Math.min(
    NIVELES.length,
    Math.max(progreso.desbloqueado, partida.indice + 2)
  );
  if (partida.sellosPorNivel.has(def.id) && !progreso.sellos.includes(def.id)) {
    progreso.sellos.push(def.id);
  }
  guardarProgreso();
  sonido.musica(false);
  const ultimo = partida.indice >= NIVELES.length - 1;
  if (ultimo) {
    modo = 'victoria';
    const total = progreso.sellos.length;
    const completo = total >= NIVELES.length;
    $('victoria-titulo').textContent = completo
      ? '¡Los cinco sellos son tuyos!'
      : '¡Has llegado al castillo!';
    $('victoria-texto').textContent = completo
      ? 'Has recorrido Medina Sidonia de la Alameda al castillo con los cinco sellos.'
      : `Te ${NIVELES.length - total === 1 ? 'queda 1 sello' : `quedan ${NIVELES.length - total} sellos`} por encontrar. Vuelve a los niveles que quieras para completar la colección.`;
    $('victoria-sellos').textContent = `${total}/${NIVELES.length}`;
    $('victoria-esparragos').textContent = String(partida.esparragos);
    $('victoria-puntos').textContent = String(partida.puntos);
    $('victoria-tiempo').textContent = `Tiempo total: ${formatearTiempo(partida.tiempo)}`;
    mostrarPantalla('victoria');
  } else {
    modo = 'superado';
    const sello = partida.nivel.selloConseguido;
    $('superado-sello').textContent = `Nivel ${def.id} superado`;
    $('superado-nombre').textContent = def.nombre;
    const insignia = $('superado-insignia');
    insignia.className = sello ? 'insignia' : 'insignia pendiente';
    insignia.textContent = sello
      ? `Sello de ${def.lugar} conseguido`
      : 'Sello pendiente: vuelve a por él cuando quieras';
    $('superado-esparragos').textContent = String(partida.esparragos);
    $('superado-puntos').textContent = String(partida.puntos);
    $('superado-tiempo').textContent = formatearTiempo(partida.tiempoNivel);
    mostrarPantalla('superado');
  }
}

function siguienteTrasSuperado() {
  if (modo !== 'superado' || !partida) return;
  if (!siguienteNivel(partida)) return;
  modo = 'juego';
  acumulador = 0;
  nivelElegido = partida.indice;
  teclas.clear();
  mostrarPantalla(null);
  sonido.musica(true);
  avisar(NIVELES[partida.indice].pista, 3600);
}

// ---------------------------------------------------------------- entrada

const TECLAS_JUEGO = new Set([
  'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space',
  'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyZ', 'KeyK',
  'Enter', 'KeyP', 'KeyR', 'KeyM', 'Escape',
]);

function leerInput() {
  return {
    izquierda: teclas.has('ArrowLeft') || teclas.has('KeyA') || toque.izquierda,
    derecha: teclas.has('ArrowRight') || teclas.has('KeyD') || toque.derecha,
    salto:
      teclas.has('Space') ||
      teclas.has('ArrowUp') ||
      teclas.has('KeyW') ||
      teclas.has('KeyZ') ||
      teclas.has('KeyK') ||
      toque.salto,
  };
}

window.addEventListener('keydown', (e) => {
  if (TECLAS_JUEGO.has(e.code)) e.preventDefault();
  teclas.add(e.code);
  if (e.repeat) return;
  if (e.code === 'KeyM') {
    alternarSonido();
    return;
  }
  if (modo === 'titulo') {
    if (e.code === 'Enter' || e.code === 'Space') empezarNivel(nivelElegido);
    else if (e.code === 'ArrowLeft' || e.code === 'KeyA') cambiarSeleccion(-1);
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') cambiarSeleccion(1);
    return;
  }
  if (modo === 'pausa') {
    if (e.code === 'KeyP' || e.code === 'Escape' || e.code === 'Enter') reanudar();
    else if (e.code === 'KeyR') reiniciarNivel();
    return;
  }
  if (modo === 'superado') {
    if (e.code === 'Enter' || e.code === 'Space') siguienteTrasSuperado();
    return;
  }
  if (modo === 'gameover') {
    if (e.code === 'Enter' || e.code === 'Space') reintentar();
    else if (e.code === 'Escape') salirTitulo();
    return;
  }
  if (modo === 'victoria') {
    if (e.code === 'Enter' || e.code === 'Space') empezarNivel(0);
    return;
  }
  if (modo === 'juego') {
    if (e.code === 'KeyP' || e.code === 'Escape') pausar();
    else if (e.code === 'KeyR') reiniciarNivel();
  }
});

window.addEventListener('keyup', (e) => {
  teclas.delete(e.code);
});
window.addEventListener('blur', () => teclas.clear());

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pausar();
});

function boton(id, fn) {
  const el = $(id);
  if (!el) return;
  el.addEventListener('click', (e) => {
    fn(e);
    el.blur();
  });
}

boton('btn-jugar', () => empezarNivel(nivelElegido));
boton('nivel-prev', () => cambiarSeleccion(-1));
boton('nivel-next', () => cambiarSeleccion(1));
boton('btn-sonido', () => alternarSonido());
boton('btn-continuar', () => reanudar());
boton('btn-reiniciar', () => reiniciarNivel());
boton('btn-salir', () => salirTitulo());
boton('btn-siguiente', () => siguienteTrasSuperado());
boton('btn-titulo-superado', () => salirTitulo());
boton('btn-reintentar', () => reintentar());
boton('btn-titulo-gameover', () => salirTitulo());
boton('btn-otra-vez', () => empezarNivel(0));
boton('btn-titulo-victoria', () => salirTitulo());

function enlazarToque(id, prop) {
  const b = $(id);
  if (!b) return;
  const pulsar = (e) => {
    e.preventDefault();
    toque[prop] = true;
    try {
      b.setPointerCapture(e.pointerId);
    } catch {
      /* sin captura */
    }
  };
  const soltar = (e) => {
    e.preventDefault();
    toque[prop] = false;
  };
  b.addEventListener('pointerdown', pulsar);
  b.addEventListener('pointerup', soltar);
  b.addEventListener('pointercancel', soltar);
  b.addEventListener('lostpointercapture', soltar);
  b.addEventListener('contextmenu', (e) => e.preventDefault());
}
enlazarToque('btn-izq', 'izquierda');
enlazarToque('btn-der', 'derecha');
enlazarToque('btn-salto', 'salto');

window.addEventListener('resize', ajustar);
window.addEventListener('orientationchange', ajustar);

function ajustar() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const escala = Math.min(vw / ANCHO, vh / ALTO);
  const w = Math.max(1, Math.floor(ANCHO * escala));
  const h = Math.max(1, Math.floor(ALTO * escala));
  lienzo.style.width = `${w}px`;
  lienzo.style.height = `${h}px`;
}

// ---------------------------------------------------------------- bucle

function bucle(ahora) {
  const dt = Math.min(0.1, Math.max(0, (ahora - ultimo) / 1000));
  ultimo = ahora;
  tiempoVisual += dt;

  if (modo === 'juego' && partida) {
    acumulador += dt;
    let pasos = 0;
    while (acumulador >= PASO && pasos < 8) {
      actualizar(partida, leerInput(), PASO);
      procesarEventos(partida.eventos);
      acumulador -= PASO;
      pasos++;
      if (modo !== 'juego') break;
      if (partida.estado === 'gameover') {
        modo = 'gameover';
        sonido.musica(false);
        mostrarPantalla('gameover');
        break;
      }
      if (partida.estado === 'completado' && partida.completadoT >= 1.25) {
        trasCompletar();
        break;
      }
    }
    if (acumulador > PASO * 8) acumulador = 0;
  }

  if (!yafondo) yafondo = nuevaPartida(NIVELES, { indice: 0 });

  if (modo === 'titulo') {
    graficos.dibujar(ctx, yafondo, tiempoVisual);
  } else if (partida) {
    graficos.dibujar(ctx, partida, tiempoVisual);
  }
  requestAnimationFrame(bucle);
}

actualizarTitulo();
ajustar();
mostrarPantalla('titulo');
requestAnimationFrame(bucle);

// Gancho de depuración para pruebas y capturas.
window.__medina = {
  get modo() {
    return modo;
  },
  get partida() {
    return partida;
  },
  get progreso() {
    return progreso;
  },
  irANivel(indice, opciones = {}) {
    partida = nuevaPartida(NIVELES, { indice, sellosPorNivel: progreso.sellos, ...opciones });
    modo = 'juego';
    acumulador = 0;
    nivelElegido = indice;
    teclas.clear();
    mostrarPantalla(null);
    sonido.musica(true);
  },
  desbloquearTodo() {
    progreso.desbloqueado = NIVELES.length;
    guardarProgreso();
    actualizarTitulo();
  },
};
