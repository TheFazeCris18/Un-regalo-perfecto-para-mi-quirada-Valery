# Lista de mejoras y estado

## Base y personalización
- [x] Mantener los 24 días editables desde `content.js`.
- [x] Crear estructura de carpetas `media/`.
- [x] Añadir instrucciones de actualización incremental.
- [x] Mantener el desbloqueo diario y la vista previa `?preview=1`.

## Personajes y audio
- [x] Crear componente provisional de personaje.
- [x] Añadir botones táctiles/clic para zonas del personaje.
- [x] Añadir voz del navegador en español como fallback.
- [x] Añadir soporte para MP3 de voz.
- [x] Reparar e implementar el componente `addCharacter()` que faltaba.
- [x] Añadir zonas interactivas de cabeza, mano, cuerpo y pies en las 24 casillas.
- [x] Añadir opciones de conversación y respuestas habladas del personaje guía.
- [ ] Integrar ilustración/animación definitiva de Pomni proporcionada por el usuario.
- [ ] Añadir expresiones y animaciones de personaje por estado.
- [ ] Añadir biblioteca de respuestas y variaciones por número de toques.

## Música y efectos
- [x] Permitir configurar un MP3 de fondo.
- [ ] Añadir visualizador musical reactivo al audio.
- [ ] Añadir transiciones/fundidos entre pistas.
- [ ] Añadir efectos de sonido por interacción.

## Nube y rendimiento
- [x] Crear conector Firebase opcional.
- [x] Mantener fallback de almacenamiento local.
- [ ] Configurar proyecto Firebase real.
- [ ] Probar sincronización simultánea en celular y laptop.
- [ ] Revisar reglas de acceso y autorización.

## Experiencias
- [x] Crear una escena visual diferenciada para cada uno de los 24 regalos.
- [x] Añadir objetos flotantes seleccionables y perspectiva CSS 3D sensible al puntero.
- [ ] Carta con animación de papel.
- [ ] Fotos con revelado progresivo.
- [ ] Regalo 3D que se abre.
- [ ] Rompecabezas funcional.
- [ ] Cofre con acertijo.
- [ ] Mascota virtual.
- [ ] Escenario 3D auténtico con personajes articulados GLB/GLTF y Three.js.
- [ ] Minijuego de objetos escondidos.
- [ ] Gran final cinematográfico.

## Panel de edición
- [x] Panel de administración en la propia página mediante `?admin=1`.
- [x] Editar títulos, mensajes y diálogos de Pomni.
- [x] Guardar borradores locales, previsualizar, importar y exportar JSON.
- [ ] Publicación remota segura desde el panel con autenticación de administrador.
- [ ] Actualización en vivo del contenido para visitantes conectados.


## Entrega 03 — avances incorporados
- [x] Reparar la ejecución del panel al entrar con `?admin=1`.
- [x] Añadir contraseña local de administrador con derivación PBKDF2 y sal aleatoria.
- [x] Añadir vista general y acceso directo a la previsualización de los 24 días.
- [x] Mejorar controles de voz y reacciones de Pomni.
- [x] Incorporar un rompecabezas deslizante funcional (sin fotografía personal todavía).
- [x] Incorporar minijuego de búsqueda de objetos.
- [x] Añadir mascota virtual con respuestas por interacción.
- [x] Añadir primeras interacciones para baile, mundo navideño, carta, música, video y galería.
- [ ] Protección real del panel mediante autenticación de servidor; el acceso por contraseña actual solo protege la interfaz local.
- [ ] Terminar el escenario 3D explorable, animaciones avanzadas y secuencia cinematográfica del día 24.

## Entrega 04 — calendario consultable
- [x] Eliminar el estado deshabilitado de las casillas futuras.
- [x] Mostrar una cuenta regresiva individual al seleccionar cada día futuro.
- [x] Calcular la apertura a las 00:00 de la fecha correspondiente en `America/Lima`.
- [x] Habilitar automáticamente el regalo cuando el contador llegue a cero.


## Entrega 06 — personaje móvil y escenas vivas
- [x] Permitir arrastrar a Pomni por el escenario con mouse o pantalla táctil.
- [x] Añadir saludo hablado al tocar al personaje dentro de la escena.
- [x] Dar a cada uno de los 24 días un ritmo propio de animación y órbita.
- [x] Añadir profundidad CSS 3D, suelo perspectivo y órbitas animadas.
- [x] Hacer que los objetos respondan con mensajes contextuales al tocarlos.
- [x] Añadir animaciones especiales de nieve y baile al interactuar con sus escenarios.
- [x] Corregir el fallback de imagen para conservar los controles del personaje.
- [ ] Sustituir el personaje provisional por arte final autorizado de Pomni.
- [ ] Incorporar modelo 3D GLB/GLTF articulado y animaciones esqueléticas con Three.js.
- [ ] Añadir conversaciones con memoria persistente y más ramificaciones.
