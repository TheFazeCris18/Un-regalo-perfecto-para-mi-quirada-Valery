# Día 8 — Un secreto bajo el sello (base de animaciones y frases)

Estado: **versión base**. Primero animaciones y frases; el contraste (colores, legibilidad de textos sobre fondos) se afina en la siguiente pasada.

## Archivos
- `dia8.js` / `dia8.css` (nuevos): efectos del día 8 en `window.ValeryFX`. Reutilizan las utilidades de `dia6.js` (`FX._d6`) y algunas clases de `dia7.css` (`.d7-flota`, `.d7-onda`, `.d7-flash`, `.d7-cae`, `.d7-pers`), así que `dia8.js` debe cargarse DESPUÉS de `dia6.js` y `dia7.js` (ya está así en `index.html`).
- `content.js` (día 8): `sceneName`, `sceneIntro`, `sceneItems`, `propEffects`, `coreEffect`, `guestEffect`, `effects` y el mensaje del día. El día sigue siendo de tipo `secret` (el botón «Descubrir el secreto» del modal se conserva).

## Qué hace cada elemento
| Elemento | Efecto |
|---|---|
| 💌 centro (`sello`) | Sobre con sello de lacre en una salita con cortinas y velas. Al tocar el sello se rompe (trozos de cera, destello), se abre la solapa y la carta aparece y se escribe sola, línea a línea (toca la carta para acelerar). Al final: firma, lluvia de rosas y fuegos artificiales, y la frase de cierre |
| 🗝️ (`candados`) | Puente de noche con farolitos y reja. Cinco candados de corazón: cada uno se abre con una llave y trae una promesa. Al abrir los cinco, se abre el candado grande y salen luces |
| 🕊️ (`palomas`) | Amanecer con palomar. Cada toque suelta una paloma que cruza el cielo y deja caer un sobrecito; al tocarlo se lee el mensaje. Al leer los cinco, mensaje final |
| 🌹 (`rosa`) | Rosa bajo cúpula de cristal con rayo de luna. Cada toque suelta un pétalo y una razón (7). Al final la cúpula sube y la rosa florece |
| 📜 (`tinta`) | Pergamino oscuro con 5 frases en tinta invisible. Mueve la linterna (dedo o puntero) y mantenla sobre cada frase para fijarla. Al encontrar las 5, el pergamino brilla |
| Bubble (invitado) | Susurros, uno por toque, con burbujas que suben (voz del navegador, silenciable) |

## Cómo editar
En `content.js`, día 8, `effects`: `sello` (`carta` = lista de líneas, `firma`, `final`), `candados` + `candadosFinal`, `palomas` + `palomasFinal`, `rosa` + `rosaFinal`, `tinta` + `tintaFinal`, `bubble`. Los candados, las palomas y los escondites de tinta usan 5 frases; la rosa suelta un pétalo por frase.

## Lo personal (marcado con [PERSONAL: ...])
Busca `[PERSONAL` con Ctrl+F en `content.js` (día 8). En pantalla salen con borde punteado ámbar y no se leen en voz alta.
- [x] `sello.carta`: una línea tuya con un recuerdo real.
- [x] `rosa`: una razón real (la última de la lista).
- [x] `bubble`: un mensaje tuyo para que Bubble se lo susurre.
- [ ] Opcional: cambiar frases genéricas por recuerdos reales (como el mapa y el globo del día 7).

## Hecho en la pasada de contraste (entrega 35)
- [x] Sello sin sombra cuadrada; la carta sube al terminar para no chocar con la frase final.
- [x] Tinta invisible: letra más grande y con contorno oscuro; el pergamino se recoge al terminar para no quedar bajo la frase.
- [x] Sobres de las palomas caen más arriba (no quedan tras la frase).

## Hecho en la entrega 36
- [x] Música de fondo «Hecha pa mí» en las 5 animaciones (`media/musica/hecha-pa-mi-dia8.mp3`; cambiar con `effects.musica`).
- [x] Palomas dibujadas con aleteo real, palomar nuevo con 5 palomas posadas, plumitas, bandadas lejanas.
- [x] Fondos más ricos en sello, candados, palomas, rosa y tinta.

## Hecho en la entrega 38
- [x] Sobres de las palomas separados (cada uno en su lugar).
- [x] Animación al tocar la pantalla en cada cuadro: rosas rojas (sello), cohetes con fuegos (candados), rosas blancas (palomas), pétalos (rosa), estrellitas (tinta).

## Pendiente
- [ ] Probar en un móvil real (la tinta invisible usa arrastrar el dedo).
- [ ] Foto del recuerdo, si quieres añadirla como en los días 6 y 7.
