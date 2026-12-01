# Plantilla para añadir contenido a un día

Copia un objeto de ejemplo dentro de `window.ADVENT_CONTENT` en `content.js`. Mantén el orden: el primer objeto es el día 1, el segundo el día 2, etc.

```js
{
  title: "Título de la sorpresa",
  message: "Mensaje para Valery.",
  type: "letter",
  photos: [
    { src: "media/fotos/recuerdo-01.jpg", alt: "Descripción", caption: "Pie de foto" }
  ],
  videos: [
    { src: "media/videos/video-01.mp4", caption: "Un video especial" }
  ],
  audio: "media/musica/cancion-del-dia.mp3",
  voice: "media/voces/dialogo-del-dia.mp3",
  character: {
    name: "Pomni",
    image: "media/personajes/pomni.png",
    greeting: "¡Hola, Valery!",
    interactions: {
      head: "¡Oye! ¿Me estás tocando?",
      hand: "¡Choca esos cinco!",
      body: "¡Eso hace cosquillas!"
    }
  }
}
```

Las propiedades `photos`, `videos`, `audio`, `voice` y `character` son opcionales. Si no tienes el recurso todavía, déjalo vacío y continúa con otro día.
