# Publicar y editar Calendario Valery desde el navegador

## Recomendado: GitHub + Netlify (los cambios se publican solos)

Esta web es HTML, CSS y JavaScript estático. El proyecto incluye `netlify.toml` con el directorio de publicación `.` y no necesita un comando de compilación.

### Primera publicación

1. Descomprime `Calendario_Valery_Entrega_11.zip`.
2. Crea un repositorio en GitHub. Puedes elegir privado si quieres restringir quién ve el código.
3. Sube **el contenido** de la carpeta `Calendario_Valery_Entrega_11` a la raíz del repositorio. `index.html`, `app.js`, `content.js` y `style.css` deben quedar directamente en la raíz.
4. En Netlify, elige **Add new project → Import an existing project** y conecta ese repositorio de GitHub.
5. Deja el comando de compilación vacío. El directorio de publicación es `.` (ya está indicado en `netlify.toml`).
6. Pulsa **Publish**. Netlify te dará una dirección web.

Documentación oficial: [Publicar desde un repositorio en Netlify](https://docs.netlify.com/start/quickstarts/deploy-from-repository/) y [editar archivos en GitHub](https://docs.github.com/en/repositories/working-with-files/managing-files/editing-files).

### Editar la carta del primer día desde el navegador

1. Abre tu repositorio de GitHub.
2. Abre `content.js`.
3. Pulsa el lápiz **Edit**.
4. Busca `fullLetter` dentro del primer elemento de `window.ADVENT_CONTENT`.
5. Cambia el texto entre comillas, conservando las comillas y los saltos de línea escapados `\n\n`.
6. Pulsa **Commit changes**.
7. Netlify detectará el cambio y publicará la nueva versión automáticamente.

También puedes editar títulos, mensajes, personajes y medios de los demás días en `content.js`. Las fotografías, videos y audios propios se colocan en las carpetas correspondientes dentro de `media/`.

### Publicar rápido sin conexión Git

Puedes descomprimir el ZIP y arrastrar la carpeta del proyecto a [Netlify Drop](https://app.netlify.com/drop). Para actualizar después, tendrás que volver a subir la carpeta actualizada desde la sección Deploys. Para editar archivos desde el navegador y publicar automáticamente, utiliza la opción GitHub + Netlify.

### Importante sobre el panel de administración

El panel local `?admin=1` guarda borradores en el almacenamiento del navegador que lo abrió. No modifica por sí solo los archivos publicados ni sincroniza los cambios con otros visitantes. Para editar el contenido online, utiliza el repositorio conectado a Netlify. No guardes contraseñas ni claves privadas en `app.js`, `content.js` o `settings.js`.

### Probar antes de publicar

Abre el sitio con `?preview=1` para habilitar las 24 casillas durante las pruebas. Quita ese parámetro para comprobar el calendario en su modo normal.
