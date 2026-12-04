# Día 4 — Carpa del centro: desfile del elenco

El 🎪 del centro ahora: levanta la carpa → entran uno a uno Caine, Pomni, Ragatha, Jax, Gangle, Zooble y Bubble (cada uno elogia a Valery y se acomoda abajo) → al final Kinger camina hacia el centro y dice el mensaje final. Termina con lluvia de corazones y el botón "Hasta más tarde ♥".

## Dónde se edita
`content.js` → día 4 → `effects.circusCast` (lista; **el último elemento es el final**, el de Kinger).
Cada personaje: `name`, `image`, `pitch`/`rate` (tono y velocidad de la voz del navegador), `lines` (frases, cada una es un globo de texto) y `audio`.

## Voz propia (opcional)
Si pones una ruta en `audio` (por ejemplo `"media/voces/kinger-final.mp3"`), se reproduce ese archivo en vez de la voz del navegador. Si falla, usa la voz del navegador. Un audio por frase no está soportado: usa un solo archivo por personaje (suena en cada una de sus frases), o deja `audio` vacío en los que tengan varias.

## Controles
🔊 silencia la voz · "Saltar ▸" pasa a la siguiente frase · ✕ Cerrar · Esc.

## Canción del día 4 (cuadro de música al final de la casilla)
- Archivo: `media/musica/enamorado-dia4.mp3`.
- Cuadro con ▶/❚❚, barra para adelantar y tiempo (código en `dia4.js`, estilos en `dia4.css`).
- Las frases y la pregunta final se editan en `content.js` → día 4 → `musicPlayer`:
  - `frases`: cada una con `t` (segundo de la canción; **negativo = segundos antes del final**, por ejemplo `-20`), `tipo` (`s` pequeña, `g` grande) y `texto`. Con `"fija": true` se queda en pantalla hasta el final.
  - `final`: la frase grande que aparece cuando la música termina (con corazones). `finalAntes`: cuántos segundos antes del final aparece (3.5).
- Al terminar la canción NO vuelve la música de fondo: se queda en silencio con la pregunta final. Vuelve al cerrar la casilla.
- Mientras suena, la música de fondo se pausa. Si se abre una escena con voz (carpa, Gangle), la canción se pausa sola.
