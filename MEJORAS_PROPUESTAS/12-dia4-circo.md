# Día 4 — Una visita del circo (base de animaciones)

Estado: **versión base**. Primero las animaciones; el contraste (colores, legibilidad, textos sobre fondos) se afina en la siguiente pasada.

## Archivos
- `dia4.js` (nuevo): efectos del día 4, se registran en `window.ValeryFX` como los de los días 2 y 3. Solo lienzo 2D + DOM, sin Three.js.
- `dia4.css` (nuevo): animaciones en reposo de la escena, capa de efectos y panel de Gangle.
- `content.js` (día 4): `sceneItems`, `propEffects`, `coreEffect`, `guestEffect` y `effects` con todos los textos.
- `app.js`: una línea que llama a `decorarEscenaDia4(stage)` al crear la escena del día 4.
- `index.html`: enlaza `dia4.css` y `dia4.js` (después de `effects.js`).

## Qué hace cada elemento
| Elemento | Efecto |
|---|---|
| 🎪 centro | Carpa que se levanta, luces, reflectores, 3 salvas de confeti (se puede tocar para más confeti) |
| 🎈 | Globos que suben; se revientan al tocarlos; al terminar aparece la frase final |
| 🎭 | Telón que se abre, máscaras que se balancean; al tocar giran y sueltan estrellas |
| 🔔 | Campana que repica con ondas de luz y notas; al tocar vuelve a sonar |
| 🌟 | Tres reflectores convergen en una estrella que estalla en estrellitas |
| Gangle | Saludo, 3 preguntas con 3 respuestas cada una; cada respuesta provoca una reacción distinta (confeti, estrellas, corazones, globos) y una respuesta propia |

Las cuatro reacciones de Gangle (`mood`): `happy`, `calm`, `love`, `silly`.

## Cómo editar
En `content.js`, día 4, `effects`: frases de cada efecto y `gangle` (greeting, questions → options → label / mood / reply, farewell).

## Pendiente (siguiente pasada)
- [ ] Contraste y legibilidad de textos sobre los fondos animados.
- [ ] Voz propia para Gangle (hoy usa la voz del navegador, con botón para silenciar).
- [ ] Revisar con Valery's perspectiva en móvil real.
