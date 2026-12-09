# Día 9 — Piezas de una sorpresa (animaciones, fondos y frases)

## Archivos
- `dia9.js` / `dia9.css` (nuevos): efectos del día 9 en `window.ValeryFX`. Reutilizan `dia6.js` (`FX._d6`), clases de `dia7.css` y `.d8-bg`/`.d8-esc` de `dia8.css`, así que `dia9.js` va DESPUÉS de `dia6.js`, `dia7.js` y `dia8.js` (ya está así en `index.html`).
- `content.js` (día 9): `sceneName`, `sceneIntro`, `sceneItems`, `propEffects`, `coreEffect`, `guestEffect`, `effects` y el mensaje del día. El día sigue siendo de tipo `puzzle`.

## Qué hace cada elemento
| Elemento | Fondo | Efecto | Al tocar la pantalla |
|---|---|---|---|
| 🧩 centro (`rompecabezas`) | Salita navideña: papel tapiz, ventana nevada, árbol, guirnalda y mesa de madera | Rompecabezas de 9 piezas con pestañas reales. Se arrastran a su lugar (encajan solas si quedan cerca); cada pieza trae una frase. Botón «✨ Colocar una pieza» por si se complica. Al final se ve la imagen completa | Piecitas de rompecabezas de colores |
| 🎁 (`cajasSorpresa`) | Chimenea encendida, calcetines, luces desenfocadas y nieve | 5 cajas una dentro de otra: se desata el lazo, vuela la tapa y sale una caja más pequeña. Al final aparece un corazón | Lazos 🎀 y cintas |
| 💖 (`corazonOro`) | Cielo de ensueño rosa y morado | Un corazón en 6 pedazos flotando; cada toque devuelve uno a su lugar con una frase. Al final las grietas se llenan de oro (kintsugi) y el corazón late | Corazones |
| 🔍 (`piezasEscondidas`) | Salita acogedora llena de cosas (árbol, sillón, osito, regalos…) | 5 piezas doradas escondidas; cada una vuela a la bandeja de abajo con una frase. Si pasa un rato, una pieza brilla como pista. En computadora hay una lupa que sigue el ratón | Destellos dorados |
| 🧶 (`hiloRojo`) | Atardecer con montañas, lago y faroles que suben | 5 estrellas en orden: el hilo rojo va de la «C» a la «V» dibujando un corazón | Corazones rojos y faroles 🏮 |
| Pomni (invitada) | — | Frases bonitas y un poquito nerviosas, una por toque, con cascabeles y voz | — |

## Cómo editar (content.js, día 9, `effects`)
- Frases: `rompecabezas` (9) + `rompecabezasFinal`, `cajas` (5) + `cajasFinal`, `corazon` (6) + `corazonFinal`, `escondidas` (5) + `escondidasFinal`, `hilo` (5) + `hiloFinal`, `pomni`.
- `musica`: canción de fondo del día 9 (por ahora `media/musica/musica-suave.mp3`).
- `rompecabezasImagen.foto`: ruta de una foto de ustedes (mejor cuadrada, por ejemplo `media/fotos/dia9-rompecabezas.jpg`). Si queda vacía se dibuja a los dos bajo las estrellas. `rompecabezasImagen.nombre`: el texto de la imagen.
- `hiloIniciales`: las dos letras de los extremos del hilo rojo.

## Hecho en la entrega 40
- [x] Canción «Flores amarillas» (`media/musica/flores-amarillas-dia9.mp3`).
- [x] Foto de ustedes en el rompecabezas (`media/fotos/dia9-rompecabezas.jpg`).
- [x] Animaciones mejoradas: lazo que se desata y luz de la caja, corazón de cristal con estela y chispas de oro, cosas que se mueven en la salita, chispa que recorre el hilo rojo, brillo y marco de luces al completar el rompecabezas.

## Pendiente
- [ ] Probar en un móvil real el arrastre de piezas.
