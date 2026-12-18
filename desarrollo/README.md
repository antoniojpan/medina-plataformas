# Medina Sidonia · El salto de los cinco sellos · Desarrollo

Abre **index.html** (o **MedinaPlataformas.html**, que es una copia idéntica) en la carpeta superior con un navegador moderno. Funciona sin conexión y no necesita servidor. El [índice del proyecto](../INDICE.md) resume decisiones y verificaciones.

## Estructura

| Archivo | Responsabilidad |
|---|---|
| `motor.js` | Simulación pura sin DOM: física, colisiones, bloques, enemigos, objetos, partículas, checkpoints, muerte, meta y partículas. Exporta `nuevaPartida`, `iniciarNivel`, `siguienteNivel`, `cargarNivel`, `actualizar`, `TILE`, `FILAS`, `ANCHO`, `ALTO`, `FISICA`, `ENEMIGOS`, `esSolido`, `solapan`. |
| `niveles.js` | `ConstructorNivel` y los cinco niveles (`NIVELES`). Cada nivel es una rejilla de 17 filas por `ancho` casillas más listas de entidades y plataformas. |
| `graficos.js` | Renderizado Canvas 2D: paletas por tema, fondos con parallax, casillas, sprites procedurales, partículas y HUD. Exporta `PALETAS`, `crearGraficos` y `dibujar(ctx, partida, t)`. |
| `sonido.js` | WebAudio: efectos (`sfx(nombre)`) y melodía de fondo (`musica(on)`), silencio con `setActivo`. |
| `main.js` | Entrada de teclado y táctil, bucle fijo a 1/60 s, pantallas HTML, progreso en `localStorage`, avisos y gancho de depuración `window.__medina`. |
| `page.html` | Plantilla HTML/CSS con las pantallas superpuestas y el marcador `GAME_SCRIPT`. |
| `pruebas.js` | Pruebas automáticas de motor, niveles y recorrido con buscador de haz. |
| `build.py` / `test.sh` | Compilación a los dos HTML de la raíz y ejecución de pruebas. |
| `referencias/` | Capturas del estado publicado. |

## Cómo jugar (resumen)

Flechas o A/D para moverse; Espacio, ↑, W, Z o K para saltar (mantener para saltar más alto); P o Esc pausa; R reinicia el nivel; M alterna el sonido. En pantallas táctiles se muestran botones de dirección y salto.

Estados de `partida.estado`: `jugando`, `muriendo`, `completado`, `gameover`. El estado de pantalla de la interfaz (`modo`) vive en `main.js`: `titulo`, `juego`, `pausa`, `superado`, `gameover`, `victoria`.

## Cómo construir un nivel

Los niveles se escriben con coordenadas de casilla, no con cadenas ASCII:

```js
const n = new ConstructorNivel({
  id: 6, nombre: 'San Cristóbal', lugar: 'Monjas de Abajo', tema: 'sanjuan', ancho: 160,
});
n.suelo(0, 40).suelo(44, 159);
n.inicio(3, 13).checkpoint(35, 13).meta(150, 13, 10);
n.pon(8, 10, '?').pon(9, 10, '!').pon(10, 10, 'B');
n.fila(52, 56, 11, '=');          // toldo unidireccional
n.torre(60, 2, 3, 14, 'P');        // columna de 2×3
n.escalera(136, 5, 1, 14, 'S');    // escalinata de 5 peldaños
n.esparrago(12, 12).sello(65, 7);
n.enemigo('paloma', 16, 13);
n.enemigo('vencejo', 26, 8, { rango: 40 });
n.plataforma(38, 12, 2, { dx: 3, vel: 1.6, fase: 0 });
NIVELES.push(n.compilar());
```

- La fila 14 es el suelo habitual; las filas 0–1 quedan bajo el HUD. Los saltos máximos miden unos 68 px (4,25 casillas): hacia arriba se sube cómodamente 3 casillas y apurado 4; en horizontal se salvan 3 casillas con holgura y 4 muy justas (mejor usar toldos o plataformas).
- `esparrago`, `sello`, `paloma`, `raton`, `vencejo` y `checkpoint` se colocan en la casilla que ocupan (para los caminantes, la casilla de al lado del suelo que pisan). `inicio(tx, ty)` y `meta(tx, ty)` usan la casilla sobre la que se apoyan (normalmente `ty = 13`).
- `plataforma(tx, ty, anchoTiles, { dx, dy, vel, fase })`: `dx`/`dy` son el recorrido total en casillas desde la posición inicial (oscila entre 0 y ese desplazamiento con `0.5 - 0.5·cos(t·vel + fase)`). Debe quedar dentro del nivel.
- Al añadir un tema nuevo, añade su paleta en `PALETAS` de `graficos.js` y su nombre a `TEMAS` en `niveles.js`.

## Física y reglas

- Salto: 448 px/s, gravedad 1400 al mantener y 2500 al soltar, caída máxima 430, búfer 0,12 s, *coyote* 0,09 s, velocidad 126, aceleración 1150 en suelo y 780 en aire.
- Bloque `?`: se convierte en `X`, +1 espárrago, +200 puntos y partícula de moneda. Bloque `!`: suelta un alfajor. Ladrillo `B`: con jugador pequeño solo bota; con grande desaparece (+50). Cualquier otro sólido golpeado desde abajo suena y bota.
- Alfajor: da 1000 puntos y, si el jugador es pequeño, lo hace grande (10 × 22 px). Un golpe con el jugador grande lo encoge y da 1,5 s de invulnerabilidad; con el pequeño mata y resta una vida.
- Pisotón: si `vy > 0` y los pies venían por encima del enemigo, muere, rebota (300 o 360 si se mantiene salto) y suma los puntos del enemigo (100 paloma, 200 ratón/vencejo).
- 100 espárragos → vida extra. Caer a un hueco o morir resta una vida; con checkpoint se reaparece en él (las casillas, bloques y enemigos se regeneran, y el sello ya cogido no vuelve a aparecer). Con 0 vidas se pasa a `gameover`.
- La meta es una franja vertical alrededor del mástil: al tocarla el jugador se desliza hasta el suelo, salta confeti y, tras 1,25 s, `main.js` muestra la pantalla de superado o de victoria.

## Pruebas y compilación

```bash
cd desarrollo
npm install        # solo esbuild
npm test           # esbuild + node verify.cjs
npm run build      # esbuild + python3 build.py
```

`pruebas.js` sustituye partidas completas y simula a 1/60 s. El buscador de haz (`buscarRecorrido`) explora acciones mantenidas 3 fotogramas (derecha, derecha+salto, esperar), puntúa por avance y poda por rejilla; sirve para demostrar que la meta y el sello de cada nivel son alcanzables con la física real. Si cambias la física o un nivel y una prueba falla, ajusta el diseño o el nivel, no la prueba.

Para revisar el aspecto en un navegador real se puede usar Playwright/Chromium contra `index.html` y el gancho `window.__medina`:

```js
window.__medina.irANivel(3, { grande: true }); // nivel 4 con jugador grande
window.__medina.desbloquearTodo();
window.__medina.partida.nivel.jugador.x = 44 * 16; // teletransportar
```

## Créditos

- Juego original de Antonio J. Pan-Collantes, inspirado en [GTA Medina Sidonia · La ruta de los cinco sellos](https://antoniojpan.github.io/gta-medina/).
- Sin recursos externos: todo el arte y el sonido se generan en el navegador.
