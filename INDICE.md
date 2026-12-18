# Medina Sidonia · El salto de los cinco sellos · Índice para continuar

**Estado a 18 de diciembre de 2026 · Versión 0.1.0 (primer borrador publicado)**

Juego de plataformas 2D en el navegador, estilo Super Mario, hermano 2D de [GTA Medina Sidonia](../GTA%20Medina/). Se juega en línea en <https://antoniojpan.github.io/medina-plataformas/> o abriendo [index.html](index.html) (idéntico a [MedinaPlataformas.html](MedinaPlataformas.html)) con cualquier navegador moderno; funciona sin conexión.

El jugador recorre cinco niveles temáticos de Medina Sidonia, reúne espárragos, consigue un sello escondido en cada nivel, pisa enemigos, rompe ladrillos con el alfajor y llega al mástil final. Hay 3 vidas, checkpoints, vidas extra cada 100 espárragos y guardado del nivel desbloqueado y los sellos en `localStorage`.

## 1. Por dónde empezar

1. Lee [README.md](README.md) y [desarrollo/README.md](desarrollo/README.md). Abre [index.html](index.html) en el navegador y juega un nivel completo.
2. Si retomas sin un encargo concreto, las mejoras naturales del borrador están en la sección 5.
3. Trabaja en las fuentes de `desarrollo/` y ejecuta `npm test && npm run build` (desde `desarrollo/`). La compilación sobrescribe `index.html` y `MedinaPlataformas.html`.
4. Capturas de referencia del estado actual en [desarrollo/referencias/](desarrollo/referencias/): portada, los cinco niveles, jugador grande en Santa María, pantalla de nivel superado y vista móvil.

## 2. Qué archivo tocar

| Si necesitas cambiar… | Abre… | Busca… |
|---|---|---|
| Física, colisiones, bloques, enemigos, partículas, checkpoints, muerte y meta | [motor.js](desarrollo/motor.js) | `FISICA`, `ENEMIGOS`, `actualizar`, `moverXJugador`, `moverYJugador`, `golpearBloque`, `actualizarEntidades`, `completarNivel` |
| Niveles y coordenadas de bloques, enemigos, monedas, sellos, checkpoints y plataformas | [niveles.js](desarrollo/niveles.js) | `ConstructorNivel`, `nivelAlameda`, `nivelSanJuan`, `nivelBelen`, `nivelSantaMaria`, `nivelCastillo`, `NIVELES` |
| Paletas, fondos, sprites, casillas, HUD y pantallas del juego | [graficos.js](desarrollo/graficos.js) | `PALETAS`, `spritesCasillas`, `crearFondo`, `dibujarHud`, `crearGraficos` |
| Sonido y música sintetizados | [sonido.js](desarrollo/sonido.js) | `SFX`, `MELODIA`, `crearSonido` |
| Entrada, bucle, pantallas HTML, progreso, botones y controles táctiles | [main.js](desarrollo/main.js) y [page.html](desarrollo/page.html) | `empezarNivel`, `procesarEventos`, `trasCompletar`, `leerInput`, `bucle`, `PANTALLAS` |
| Pruebas automáticas | [pruebas.js](desarrollo/pruebas.js) | `simular`, `nivelPrueba`, `buscarRecorrido` |
| Compilación | [build.py](desarrollo/build.py) | Marcador `GAME_SCRIPT` en `page.html` |
| Créditos del README o del índice | [README.md](README.md) e [INDICE.md](INDICE.md) | — |

## 3. Cómo encajan motor, niveles y dibujo

- **Separación limpia.** `motor.js` no toca el DOM: recibe `input` (`izquierda`, `derecha`, `salto`) y un `dt` fijo de 1/60 s, y devuelve eventos (`salto`, `moneda`, `sello`, `pisotón`, `daño`, `muerte`, `romper`, `golpe`, `aparezco`, `poder`, `meta`, `checkpoint`, `vida`, `reaparece`, `gameover`). `main.js` traduce eventos a sonido y avisos; `graficos.js` solo lee el estado.
- **Unidades.** Píxeles internos del lienzo (480 × 272), casillas de 16 px (`TILE`), 17 filas (`FILAS`). El suelo habitual empieza en la fila 14. El jugador pequeño mide 10 × 14 px y el grande 10 × 22 px.
- **Física.** Velocidad máxima 126 px/s, gravedad 1400 px/s² mientras se mantiene salto y 2500 al soltarlo, impulso de salto 448 px/s (unos 68 px de altura, 4,25 casillas), búfer de salto 0,12 s y *coyote time* 0,09 s. El rebote de pisotón es 300 px/s (360 si se mantiene salto). Cualquier ajuste de estos valores debe ir acompañado de `npm test`: el buscador de haz comprueba que los niveles siguen siendo completables.
- **Casillas.** `#` suelo, `B` ladrillo, `?` bloque de espárrago, `!` bloque de alfajor, `X` bloque gastado, `S` piedra, `P` columna (con capitel si arriba no hay otra `P`), `=` toldo unidireccional. Los bordes laterales del nivel son sólidos; por arriba y por debajo de la rejilla se puede salir.
- **Entidades.** `paloma` (22 px/s), `raton` (44 px/s) y `vencejo` (34 px/s, vuelo sinusoidal ±14 px en un radio de 46 px por defecto) patrullan y giran en bordes y paredes; los caminantes también giran si hay un toldo delante. `esparrago`, `sello` y `alfajor` son recogibles; el alfajor sale de los bloques `!`, echa a andar y cae por los bordes.
- **Niveles.** `niveles.js` usa `ConstructorNivel` con coordenadas de casilla: `suelo(x0, x1, fila)`, `pon`, `fila`, `columna`, `torre(x, ancho, alto)`, `escalera(x, pasos, dir)`, `esparrago`, `sello`, `enemigo`, `inicio`, `meta(tx, ty, altura)`, `checkpoint`, `plataforma(tx, ty, anchoTiles, { dx, dy, vel, fase })`. `compilar()` valida inicio, meta y caracteres prohibidos. Las pruebas validan además longitudes, apoyos, entidades dentro de casillas libres y plataformas dentro del nivel.
- **Temas y fondos.** Cinco paletas (`alameda`, `sanjuan`, `belen`, `santamaria`, `castillo`) con cielo, astro, nubes, dos capas de colinas y una silueta de pueblo generada con semilla fija y repetida cada 960 px. `castillo` dibuja además un castillo con torres y banderas. Cada tema pre-renderiza sus casillas y sprites.
- **Interfaz.** `page.html` contiene las cinco pantallas superpuestas (título, pausa, superado, game over, victoria), el aviso flotante y los botones táctiles. El HUD se dibuja en el lienzo: nombre del nivel, corazones, contador de espárragos, sello del nivel (0/1) y tiempo.
- **Guardado.** Clave `medina.plataformas.1`: `{ desbloqueado, sellos, sonido }`. Se guarda al completar nivel, al coger un sello y al cambiar el sonido. Los sellos ya conseguidos no reaparecen al volver a jugar un nivel.

## 4. Cómo reproducir y comprobar una versión

Desde la raíz, con Node.js 22+, npm y Python 3:

```bash
cd desarrollo
npm install
npm test && npm run build
```

- `npm test` ejecuta 27 bloques de prueba: estructura de los cinco niveles; física (reposo, salto sostenido y corto, muro, toldo unidireccional, hueco con checkpoint y game over); bloques y objetos; enemigos y daño; plataformas móviles y meta; y un **buscador de haz** que encuentra un recorrido válido hasta la meta y otro hasta el sello de cada nivel.
- `npm run build` compila `main.js` con esbuild y escribe dos copias idénticas: `index.html` y `MedinaPlataformas.html` (unos 67 KiB).
- El gancho `window.__medina` permite depurar desde la consola o con Playwright: `__medina.modo`, `__medina.partida`, `__medina.progreso`, `__medina.irANivel(i, { grande: true })` y `__medina.desbloquearTodo()`.

### Verificación de la versión 0.1.0 · 18 de diciembre de 2026

- `npm test`: 27 bloques superados, incluidos los 5 recorridos completos y los 5 sellos alcanzables (unos 6 s).
- `npm run build`: 67,2 KiB en `index.html` y `MedinaPlataformas.html`, idénticos.
- Prueba en Chromium real: portada, inicio de nivel, recogida del sello, mástil, pantalla de superado, pausa, game over, reintento, victoria, persistencia tras recargar y controles táctiles en vista móvil. Sin errores de consola.
- Capturas: [desarrollo/referencias/](desarrollo/referencias/).

## 5. Pendientes y mejoras sugeridas

- Sonido: revisar volumen y componer una melodía distinta por tema si apetece; ahora hay una sola melodía con efectos para todos.
- Jugabilidad: añadir una flor/objeto extra, enemigos que disparen o jefes finales; de momento el castillo termina con mástil y escalinata.
- Niveles: el buscador encuentra un recorrido de unos 20–26 s de juego hasta la meta de cada nivel; se pueden alargar o añadir secretos, pero conviene mantener `npm test` en verde.
- Mapas: si se cambia el ancho de un nivel, revisar `n.plataforma` (la oscilación no puede salirse) y los textos de `pista`.
- Accesibilidad: opción de rebajar velocidad o quitar música por separado; recordar que el sonido ya se alterna con M y se guarda.
- Gráficos: el arte es procedural; si se sustituye por sprites, mantener el lienzo interno 480 × 272 para no romper la cámara ni el HUD.

## 6. Créditos

- Juego original de Antonio J. Pan-Collantes, inspirado en su [GTA Medina Sidonia · La ruta de los cinco sellos](https://antoniojpan.github.io/gta-medina/).
- Sin recursos externos: arte, música y efectos se generan en el navegador.
