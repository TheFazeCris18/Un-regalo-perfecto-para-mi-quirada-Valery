# Registro de avances

| Fecha | Cambio realizado | Archivos |
|---|---|---|
| 30-11-2026 | Primera entrega incremental: estructura de 24 días, personaje provisional interactivo, voz navegador/MP3, configuración de música y conector Firebase pendiente de activar. | `content.js`, `app.js`, `style.css`, `settings.js`, `cloud-sync.js`, `index.html` |

Añade una nueva fila cada vez que se incorpore una mejora. Conserva los ZIP anteriores como copias de seguridad.
| 30-11-2026 | Segunda entrega: panel de administración local, exportación/importación JSON, actividades táctiles básicas para secretos/estrellas/deseos/cofre/corazón y soporte de MP3 de fondo configurable. | `app.js`, `style.css`, `MEJORAS_PROPUESTAS/05-panel-administracion-y-publicacion.md` |

| 30-11-2026 | Tercera entrega: corregida la inicialización del administrador; acceso local mediante contraseña (hash PBKDF2); vista general/previsualización de los 24 días; controles de voz de Pomni; minijuego de objetos, rompecabezas deslizante, mascota virtual y primeras escenas interactivas; correcciones de estructura JS/CSS. | `app.js`, `style.css`, `VERSION.txt`, `LEEME.txt`, `MEJORAS_PROPUESTAS/00-INDICE.md`, `MEJORAS_PROPUESTAS/02-lista-de-mejoras.md`, `MEJORAS_PROPUESTAS/06-entrega-03.md` |

| 30-11-2026 | Cuarta entrega: las 24 casillas futuras siguen siendo seleccionables y muestran una cuenta regresiva individual hasta su fecha de apertura; al llegar a cero, el regalo se habilita automáticamente. Se conserva vista previa y desbloqueo por hora de Lima. | `app.js`, `style.css`, `VERSION.txt`, `LEEME.txt` |
| 01-12-2026 | Entrega 05: se reparó la función addCharacter ausente; se añadió personaje guía en las 24 casillas, zonas interactivas cabeza/mano/cuerpo/pies, diálogos, voz navegador/MP3 y 24 escenarios diferenciados con objetos flotantes y profundidad CSS 3D. | `app.js`, `style.css`, `VERSION.txt` |

| 30-11-2026 | Entrega 06: se añadió un personaje guía arrastrable con mouse/táctil, saludo hablado en escena, cuatro zonas de interacción en el panel, objetos con respuestas contextuales, 24 ritmos de animación individuales, suelo y órbitas CSS 3D, efectos de nieve/baile y corrección del fallback de imagen. | `app.js`, `style.css`, `content.js`, `VERSION.txt`, `MEJORAS_PROPUESTAS/02-lista-de-mejoras.md` |

## 03-12-2026 — Día 3: piano con latido
- Nuevo `dia3-musica.js` (controlador de ritmo + reproductor) y `dia3.css` (cuadritos animados).
- `content.js` (día 3): propiedades `musicPlayer` (audio, título, bpm) y `cuadritos`.
- La música de fondo se pausa mientras suena el piano y se reanuda al pausar o cerrar.
- El efecto "ritmo del corazón" usa el piano del día 3 para detectar el compás.

## 03-12-2026 — Día 3: piano que toca solo y fondos propios
- Piano: título nuevo, letras grandes, cielo nocturno con árboles y luces; el botón toca un fragmento real de `piano-dia3.webm` (se edita en content.js > día 3 > effects > pianoSegment) y al terminar las letras vuelan, explotan en fuegos artificiales y aparece la frase `pianoFinalPhrase`.
- Fondos propios: ritmo (anochecer rosado con farolitos de corazón), notas (aurora boreal), estrellas (lago de los deseos con luna).

| 03-12-2026 | Día 4 (base): carpa, globos, máscaras, campana, reflectores y conversación con Gangle (3 preguntas con reacción). Archivos nuevos dia4.js y dia4.css. | `dia4.js`, `dia4.css`, `content.js`, `app.js`, `index.html`, `MEJORAS_PROPUESTAS/12-dia4-circo.md` |
| 03-12-2026 | Día 3: se integra la "nota saltarina" (al tocar la nota central, salta sobre el pentagrama al ritmo del piano y estalla en fuegos artificiales con una frase). | `effects.js`, `dia3.css`, `content.js` |

| 07-12-2026 | Día 8 (base): sello de lacre con carta que se escribe sola, puente de candados, palomas mensajeras, rosa bajo cristal, tinta invisible y susurros de Bubble. | `dia8.js`, `dia8.css`, `content.js`, `index.html`, `MEJORAS_PROPUESTAS/16-dia8-secreto.md` |
