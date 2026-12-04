# Día 4 — Carpa del centro: desfile del elenco

El 🎪 del centro ahora: levanta la carpa → entran uno a uno Caine, Pomni, Ragatha, Jax, Gangle, Zooble y Bubble (cada uno elogia a Valery y se acomoda abajo) → al final Kinger camina hacia el centro y dice el mensaje final. Termina con lluvia de corazones y el botón "Hasta más tarde ♥".

## Dónde se edita
`content.js` → día 4 → `effects.circusCast` (lista; **el último elemento es el final**, el de Kinger).
Cada personaje: `name`, `image`, `pitch`/`rate` (tono y velocidad de la voz del navegador), `lines` (frases, cada una es un globo de texto) y `audio`.

## Voz propia (opcional)
Si pones una ruta en `audio` (por ejemplo `"media/voces/kinger-final.mp3"`), se reproduce ese archivo en vez de la voz del navegador. Si falla, usa la voz del navegador. Un audio por frase no está soportado: usa un solo archivo por personaje (suena en cada una de sus frases), o deja `audio` vacío en los que tengan varias.

## Controles
🔊 silencia la voz · "Saltar ▸" pasa a la siguiente frase · ✕ Cerrar · Esc.
