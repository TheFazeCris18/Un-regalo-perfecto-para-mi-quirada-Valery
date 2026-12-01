# Entrega 03 — correcciones y mejoras

## Corrección principal
En la entrega 02, el código definía `buildAdminPanel()`, pero no lo invocaba. En esta entrega se repara el arranque del panel cuando la URL contiene `?admin=1`.

## Acceso mediante contraseña
La primera vez que se abre el administrador se solicita crear una contraseña de al menos 10 caracteres y confirmarla. Se guarda una derivación PBKDF2-SHA-256 con sal aleatoria en el almacenamiento local del navegador; la contraseña en texto no se guarda.

**Límite de seguridad:** el calendario es una web estática. Esta contraseña protege la interfaz en ese navegador, pero no equivale a autenticación real del servidor: alguien con conocimientos técnicos puede inspeccionar o modificar el JavaScript. No usar este mecanismo para proteger datos privados ni para habilitar publicación remota. Para seguridad real se necesita backend/Firebase Authentication y reglas de acceso.

## Vista previa de 24 regalos
El administrador muestra los 24 días en una cuadrícula. Al seleccionar un día se cargan sus campos; el botón de vista previa abre el regalo seleccionado aunque esté bloqueado por la fecha del calendario público.

## Pomni y voces
Se mantienen las respuestas configuradas por cabeza, mano, cuerpo y pies. Se añaden controles visibles para volver a escuchar el saludo y detener la voz. Se conserva la voz del navegador como alternativa cuando el audio MP3 no está disponible.

## Actividades incorporadas
- Rompecabezas deslizante 3×3 de números, jugable sin necesitar una fotografía.
- Búsqueda de un objeto entre seis elementos.
- Mascota virtual que responde a cada toque.
- Primeras interacciones para baile, mundo navideño, carta, cuenta regresiva y regalos multimedia.

Estas son primeras versiones funcionales; no se presentan como un escenario 3D completo ni como animaciones cinematográficas finales.

## Cómo probar
1. Descomprime la carpeta completa.
2. Abre el proyecto mediante un servidor local o una dirección HTTPS.
3. Añade `?preview=1` para probar todos los días en la vista pública.
4. Añade `?admin=1` para entrar al administrador y configurar la contraseña local en el primer acceso.
5. En el panel, selecciona cualquier día, modifica el contenido, guarda el borrador y usa la vista previa.
6. Exporta el JSON para guardar una copia de los 24 regalos.

El borrador y la contraseña local pertenecen al navegador y perfil donde se configuraron. La publicación para otros visitantes sigue requiriendo exportar/incorporar los cambios al proyecto y volver a publicar la carpeta.
