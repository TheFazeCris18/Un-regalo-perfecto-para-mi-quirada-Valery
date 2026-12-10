# Día 10 — Jardín de buganvilias bajo las estrellas (versión base)

Título del día: «Constelación de buenos deseos». Tipo: `stars` (los botones «Estrella 1…6» de la ventana siguen funcionando).

## Archivos
- `dia10.js` / `dia10.css` (nuevos). Van DESPUÉS de `dia9.js` en `index.html` (ya está así). Reutilizan `dia6.js`, `dia7.css` y `dia8.css`.
- `content.js` (día 10): `sceneName`, `sceneIntro`, `sceneItems`, `propEffects`, `coreEffect` y el bloque `effects` con todos los textos.

## Qué hace cada elemento
| Elemento | Qué es |
|---|---|
| 🔭 centro (`telescopio`) | Arrastras un telescopio por el cielo. Hay 4 constelaciones escondidas con nombre propio (la de la playa, la del cine, la de las risas, la del 4 de diciembre). Al quedarte cerca un segundo, un anillo se completa, la constelación se dibuja y cuenta un recuerdo. Al final, fuegos artificiales |
| 🌸 (`ramaFlorece`) | Rama desnuda que se dibuja sola. Al tocarla brotan 6 buganvilias; cada brote se abre con un mensaje y caen pétalos |
| 🌌 (`cielo4dic`) | Mapa del cielo de Lima el 4/12/2026 a las 20:00 (configurable). Posición de las estrellas calculada (no dibujada a ojo) y la luna de ese día. Botón «Unir las estrellas» dibuja Orión, Escorpio, la Cruz del Sur, etc. si están sobre el horizonte. Frase: «Así se veía el cielo cuando dijiste que sí» |
| 🌿 (`petalosFoto`) | La foto tapada por pétalos; se limpia pasando el dedo. Al llegar al 55 % se retiran solos y aparece el texto |
| 🎶 (`corazonCancion`) | Corazón de pétalos que late con los graves de la canción (con servidor http) o a `bpm` fijo (con archivo local). Una frase cada 8 latidos. Pieza final |
| Portada | La foto se pone de fondo de la escena del día 10 si el archivo existe |

## Qué falta poner tú (archivos)
1. Canción «Estoy enamorado» → `media/musica/estoy-enamorado-dia10.mp3` (si falta, suena `musica-suave.mp3`).
2. Foto de Valery con las buganvilias → `media/fotos/dia10-buganvilias.jpg` (mejor vertical 4:5). Si falta, se dibuja un jardín de ejemplo.
3. Los textos con `[PERSONAL: …]` (rama, flor 4 y texto bajo la foto) para tu recuerdo real.

## Cómo editar (content.js, día 10, `effects`)
`musica`, `musicaTitulo`, `bpm`, `foto`, `fotoNombre`, `cielo` (fecha, hora 24 h, minuto, utc, lat, lon, ciudad), `cieloFrase`, `cieloFinal`, `rama` (6) + `ramaFinal`, `telescopio` (4 × nombre+texto) + `telescopioFinal`, `petalosPista`, `petalosTexto`, `corazon` (5) + `corazonFinal`.

## Notas
- A las 20:00 del 4/12 en Lima la luna era menguante (~14 %) y salía de madrugada: se muestra en la esquina con «aún bajo el horizonte». Si cambias `hora` a 2 o más (y la fecha al 5/12), la verás sobre el mapa. La Cruz del Sur y Escorpio aún no habían salido a las 20:00; con `hora: 23` se ven.
- Versión base: sin probar en un móvil real.

## Pendiente (siguientes pasadas)
- [ ] Probar en móvil real (arrastre del telescopio, borrado de pétalos).
- [ ] Contraste de textos y retoques visuales.
- [ ] Más animación en la rama (viento) y en el corazón (pétalos que se desprenden con cada latido).
- [ ] Ajustar `bpm` real de la canción y poner las frases sincronizadas.
- [ ] Texto del día y mensajes `starMessages` con el mismo tono que los días 6 a 9.
