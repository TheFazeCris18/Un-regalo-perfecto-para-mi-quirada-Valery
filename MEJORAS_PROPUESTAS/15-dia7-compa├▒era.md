# Día 7 — Una compañera de aventuras (base de animaciones y dedicatorias)

Estado: **versión base**. Primero animaciones y frases; el contraste y los retoques van en la siguiente pasada.

## Archivos
- `dia7.js` / `dia7.css` (nuevos): efectos del día 7 en `window.ValeryFX`. Reutilizan las utilidades de `dia6.js` (`FX._d6`), así que `dia7.js` debe cargarse DESPUÉS de `dia6.js` (ya está así en `index.html`).
- `dia6.js`: solo se añadió una línea que exporta esas utilidades. El día 6 funciona igual.
- `content.js` (día 7): `sceneName`, `sceneIntro`, `sceneItems`, `propEffects`, `coreEffect`, `guestEffect`, `effects`. El día pasó de tipo `pet` a `gift` y se quitó `character` (evita el pingüino de relleno bajo la escena).

## Qué hace cada elemento
| Elemento | Efecto |
|---|---|
| 🐥 centro (`mascota`) | Chispa, criatura que te sigue con la mirada. Botones 🍪 🎵 🤗 🌙: cada uno cambia su ánimo (come, baila, se aprieta, duerme) y trae una dedicatoria. Al probar los cuatro sale el mensaje final. Atardecer con colinas y carpa |
| 🧭 (`mapa`) | Mapa con 5 lugares; Chispa salta al lugar tocado y se lee un plan para ustedes. Al visitar los 5, mensaje final |
| 🎈 (`globos`) | Globos que suben; al reventarlos sale una frase y corazones. Al leer las 6, mensaje final |
| 🥠 (`galleta`) | La galletita se rompe y sale un papelito; botón «Otra galletita» |
| 🧸 (`abrazo`) | Mantén presionado el osito: el anillo se llena y da un abrazo (3 abrazos, 3 frases). Ventana nevada |
| Caine | Presenta el «espectáculo» con una frase por toque (voz del navegador, silenciable) |

## Cómo editar
En `content.js`, día 7, `effects`: `mascota` (saludo, comer, bailar, abrazo, dormir, final), `mapa` (5 frases, una por lugar) + `mapaFinal`, `globos` + `globosFinal`, `galleta` + `galletaFinal`, `abrazo` (3 frases) + `abrazoFinal`, `caine`. Los lugares del mapa (🌄 🍦 🌊 🎡 ⭐) están en `dia7.js` > `FX.mapa` > `PIN`.

## Lo personal (marcado con [PERSONAL: ...])
Busca `[PERSONAL` con Ctrl+F en `content.js` (día 7 > effects). En pantalla esos textos salen con borde punteado ámbar para que no se te pasen.
- [ ] `mapa` (5 frases): cambia cada plan por un lugar real de ustedes. Los emojis de los lugares están en `dia7.js` > `FX.mapa` > `PIN`.
- [ ] `globos`: un globo con un recuerdo real de ustedes.
- [ ] `galleta`: un papelito con un recuerdo o promesa solo de ustedes.
- [ ] `caine`: un mensaje tuyo para que Caine se lo diga.
- [ ] `recuerdo`: foto de ustedes en `media/fotos/dia7-nosotros.jpg` y la frase del recuerdo.
- [ ] `caineAudio` (opcional): lista de audios tuyos, uno por frase de Caine, por ejemplo `["media/voces/caine1.mp3", ...]`. Si dejas la lista vacía, Caine usa la voz del navegador.

## Hecho en la entrega 29
- [x] Contraste: sol separado de Chispa, frase final sin tapar los botones, textos personales legibles.
- [x] Recuerdo con foto al final de Chispa y de la galleta.
- [x] Audios propios opcionales para Caine.

## Hecho en la entrega 30
- [x] Fondos con más capas en las 5 escenas.
- [x] Efectos grandes: ondas, destellos, lluvia de emojis, fuegos artificiales, disco, noche, globo dorado.
- [x] Contraste reforzado (viñeta, paneles de frase y pistas opacos).

## Canción del día 7
- Archivo: `media/musica/nuestra-cancion-dia7.mp3` (4:16). Configuración: `content.js` > día 7 > `musicPlayer`.
- `frases`: `t` = segundo de la canción (negativo = desde el final); `tipo` s pequeña, g grande, m mensaje largo.
- Si cambias la canción, ajusta los segundos `t` a su duración.

## Pendiente
- [ ] Probar en un móvil real (el abrazo usa mantener presionado).
- [ ] Revisar contraste de los textos en un móvil real.
