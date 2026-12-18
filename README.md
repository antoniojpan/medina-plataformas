# Medina Sidonia · El salto de los cinco sellos

Juego de plataformas 2D en el navegador, al estilo de los clásicos de saltos y fontaneros, ambientado en los cinco rincones con sello de Medina Sidonia: La Alameda, Calle San Juan, Arco de Belén, Santa María y El Castillo. Es el hermano 2D de [GTA Medina Sidonia · La ruta de los cinco sellos](https://antoniojpan.github.io/gta-medina/).

**Jugar en línea:** https://antoniojpan.github.io/medina-plataformas/

![Portada del juego](desarrollo/referencias/portada.png)

## Cómo se juega

- **Moverse:** flechas ← → o teclas A / D.
- **Saltar:** Espacio, ↑, W, Z o K. Mantén pulsado para saltar más alto.
- **Pausa:** P o Esc. **Reiniciar nivel:** R. **Sonido:** M.
- En móvil aparecen botones táctiles de dirección y salto.
- Pisa a palomas, ratones y vencejos para eliminarlos. Si te tocan de lado y llevas un alfajor encima, encoges y ganas unos segundos de invulnerabilidad.
- Golpea desde abajo los bloques **?** (espárragos) y **!** (alfajor). Los ladrillos solo se rompen si llevas el alfajor puesto.
- Cada nivel esconde **un sello** (cinco en total). Los toldos `=` son plataformas que se atraviesan desde abajo. Hay checkpoints a mitad de camino.
- Reúne 100 espárragos para ganar una vida extra. El progreso, los sellos y el nivel desbloqueado se guardan en el navegador.

## Niveles

| # | Nivel | Tema | Qué añade |
|---|---|---|---|
| 1 | La Alameda | Mañana luminosa | Bloques, palomas, primeros huecos y el primer sello |
| 2 | Calle San Juan | Atardecer dorado | Toldos unidireccionales, ratones y vencejos |
| 3 | Arco de Belén | Noche de luna | Plataformas móviles, ladrillos y pasillos nocturnos |
| 4 | Santa María | Amanecer | Subida por balcones y ascensor hasta el sello de la torre |
| 5 | El Castillo | Atardecer rojizo | Murallas, ascensores, más enemigos y el sello final |

![Nivel 1](desarrollo/referencias/nivel-1-alameda.png)
![Nivel 4](desarrollo/referencias/nivel-4-grande.png)

## Ficha técnica

- Un único archivo HTML autónomo (`index.html`, copia de `MedinaPlataformas.html`) que funciona sin conexión.
- Lienzo interno de 480 × 272 (30 × 17 casillas de 16 px) escalado con píxeles nítidos y soporte táctil.
- **Cero recursos externos:** los gráficos se dibujan por procedimiento en Canvas 2D y la música y los efectos se sintetizan con WebAudio.
- Cinco niveles construidos con un pequeño generador de mapas por coordenadas, física con *coyote time*, búfer de salto y salto variable, partículas, checkpoints, vidas extra y guardado con `localStorage`.
- 27 bloques de pruebas automáticas en Node, incluido un buscador de haz que demuestra que los cinco niveles se pueden completar y que los cinco sellos son alcanzables.

Para continuar el proyecto, consulta el [índice del proyecto](INDICE.md) y el [README de desarrollo](desarrollo/README.md). Más herramientas y juegos en [antoniojpan.github.io/tools](https://antoniojpan.github.io/tools/).

## Créditos

- Juego original inspirado en [GTA Medina Sidonia · La ruta de los cinco sellos](https://antoniojpan.github.io/gta-medina/), del mismo autor.
- Arte, música y efectos generados en el navegador sin recursos de terceros.
