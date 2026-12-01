# Entrega 06 — escenarios 3D ligeros y personaje móvil

## Incorporado
1. Pomni aparece dentro de cada escenario como personaje guía.
2. Se puede arrastrar con mouse o dedo por el área del escenario.
3. Al tocar al personaje, saluda con voz del navegador en español.
4. Se mantienen las interacciones de cabeza, mano, cuerpo y pies, con diálogos y voz opcional MP3.
5. Cada uno de los 24 días tiene un ritmo de órbita y movimiento diferenciado.
6. Los objetos flotantes responden al toque con mensajes contextuales.
7. Los escenarios incorporan suelo perspectivo, profundidad, órbitas y efectos de nieve/baile.
8. Se corrigió el fallback de imagen para que no borre los controles táctiles.

## Cómo probar
- Abre `index.html?preview=1` desde un servidor local o alojamiento HTTPS.
- Abre cualquiera de los 24 regalos.
- Arrastra a Pomni por el escenario y toca los objetos.
- En el panel inferior toca Cabeza, Mano, Cuerpo y Pies.
- Prueba las opciones de conversación para escuchar sus respuestas.

## Límites conocidos
- La profundidad es CSS 3D, no un modelo 3D esquelético.
- La ilustración sigue siendo provisional. Sustitúyela por un recurso propio o autorizado en `media/personajes/`.
- La voz depende de las voces disponibles en el navegador; se puede añadir MP3 por regalo.
- La prueba visual automatizada no pudo completarse en el entorno de construcción; sí se validó sintaxis JavaScript, estructura y contenido del ZIP.
- La edición remota desde la página requiere conectar un backend autenticado.
