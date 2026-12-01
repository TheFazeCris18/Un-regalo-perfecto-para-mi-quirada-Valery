# Panel de administración y publicación

## Abrir el panel
Abre la web con `?admin=1` al final de la dirección. Ejemplo: `https://tu-sitio.netlify.app/?admin=1`.

## Qué permite esta versión
- Elegir cualquiera de los 24 días.
- Cambiar título y mensaje.
- Cambiar el saludo de Pomni y sus respuestas de cabeza, mano, cuerpo y pies.
- Guardar un borrador en el navegador donde abriste el panel.
- Previsualizar el día.
- Exportar los 24 regalos a un archivo JSON e importar ese JSON en otro navegador.

## Limitación importante de esta primera versión del panel
El borrador se guarda en `localStorage` del navegador administrador. **No se publica automáticamente para Valery ni se sincroniza con otros dispositivos.** El botón Exportar permite conservar y trasladar el contenido, pero no sustituye la publicación de la web.

## Para editar y publicar desde cualquier dispositivo en tiempo real
Se requiere completar una segunda fase de infraestructura:
1. Configurar Firebase Authentication con un usuario administrador real (no dejar escrituras anónimas abiertas).
2. Crear una colección Firestore para el contenido publicado y reglas que permitan escribir solo al administrador.
3. Añadir Firebase Storage para imágenes, audio y video; no conviene guardar archivos multimedia grandes directamente en Firestore.
4. Conectar el panel para guardar/publicar cambios y la página visitante para escuchar actualizaciones.
5. Probar que una edición no interrumpa una sorpresa que ya está abierta.

No se deben colocar contraseñas privadas ni claves de servidor en JavaScript público. La configuración Firebase web identifica el proyecto, pero los permisos reales se protegen con Authentication y Security Rules.
