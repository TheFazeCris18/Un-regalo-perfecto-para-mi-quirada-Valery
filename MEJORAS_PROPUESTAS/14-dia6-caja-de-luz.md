# Día 6 — La caja que guarda luz (base de animaciones y frases)

Estado: **versión base**. Primero animaciones y frases; el contraste (colores, legibilidad de textos sobre fondos) se afina en la siguiente pasada.

## Archivos
- `dia6.js` (nuevo): efectos del día 6, registrados en `window.ValeryFX`. Solo CSS 3D + lienzo 2D + DOM (sin Three.js, funciona sin conexión).
- `dia6.css` (nuevo): escena en reposo (cuadrito central que brilla) y capas a pantalla completa.
- `content.js` (día 6): `sceneName`, `sceneIntro`, `sceneItems`, `propEffects`, `coreEffect`, `guestEffect`, `effects` (todas las frases) y mensaje del día.
- `app.js`: una línea para que la escena use `sceneName` si existe.
- `index.html`: enlaza `dia6.css` y `dia6.js`.

## Qué hace cada elemento
| Elemento | Efecto |
|---|---|
| 🎁 centro (`cajaLuz`) | Caja 3D que giras con el dedo; al tocarla tiembla, vuela la tapa con el lazo, sale una columna de luz y 7 orbes de luz con frases; al abrirlos todos aparece el corazón de luz final |
| 🕯️ (`velas`) | 5 velitas que se encienden una a una (una frase por vela); al encender todas la sala se ilumina; se pueden soplar |
| 🎀 (`tarjetas`) | Mazo atado con lazo dorado: se desata, cada tarjeta se voltea con una frase y viaja a un arco superior; al final el mensaje de cierre |
| 🪄 (`luciernagas`) | Luciérnagas que siguen el dedo; al tocar forman un corazón y muestran una frase (6 luces) |
| 💎 (`prisma`) | Cristal que parte la luz en 7 colores; el abanico sigue el dedo; cada toque revela una frase; a la 5.ª sale un arcoíris |
| Zooble | Un piropo “a su manera” por toque (voz del navegador, silenciable con 🔊) |

## Cómo editar
En `content.js`, día 6, `effects`: `orbes`, `cajaFinal`, `velas`, `velasFinal`, `tarjetas`, `tarjetasFinal`, `luciernagas`, `luciernagasFinal`, `prisma`, `prismaFinal`, `zooble`. Cada lista puede tener los textos que quieras (las velas usan 5, el prisma 5).

## Pendiente (siguiente pasada)
- [ ] Contraste y legibilidad de textos.
- [ ] Revisar y personalizar las frases con recuerdos propios de ustedes.
- [ ] Voz propia para Zooble (hoy usa la del navegador).
- [ ] Probar en un móvil real.

## Entrega 26 · fondos y efectos
- `dia6-extra.js` / `dia6-extra.css`: fondo propio por animación + partículas extra (se cargan después de dia6.js; no cambian su lógica).
- Fondos: caja = aurora dorada; velas = salita con ventana, cortinas y luces (se ilumina con cada vela); tarjetas = salón vino y oro; luciérnagas = bosque-nocturno.jpg con luna, niebla y pasto; prisma = cueva de cristal.
- Frases: lo que terminaba en «Valery» ahora dice «mi querida Valery» o «mi bella niña» (content.js, día 6, y textos por defecto de dia6.js).
