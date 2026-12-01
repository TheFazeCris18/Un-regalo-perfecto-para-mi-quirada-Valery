# Entrega 07 — personaje 3D procedural

## Incorporado
1. Se integró Three.js r170 como módulo ES desde jsDelivr.
2. Se construyó un avatar de estilo bufón original con geometrías 3D: cabeza, gorro de dos puntas, torso, brazos, manos, piernas, zapatos y adorno flotante.
3. Las piezas principales se agrupan para permitir reacciones articuladas sin depender de una imagen plana.
4. Los controles de cabeza, mano, cuerpo y pies activan movimientos diferenciados.
5. El saludo del escenario mueve cabeza y brazo; caminar/baile anima extremidades.
6. El avatar 3D se monta tanto en el escenario como en el panel del personaje.
7. Se agregó pausa de render cuando el personaje no está visible y compatibilidad con `prefers-reduced-motion`.
8. Se conserva el SVG como respaldo cuando WebGL o la CDN no están disponibles.

## Requisitos
- Abrir por HTTPS o localhost.
- Se necesita conexión a Internet para descargar Three.js desde jsDelivr.
- El dispositivo debe tener WebGL habilitado.

## Límites conocidos
- Es un modelo 3D procedural con piezas articuladas por grupos, no un GLB/GLTF con esqueleto exportado desde Blender.
- La forma es un personaje de bufón original, no un modelo oficial del personaje de una serie.
- La prueba visual automatizada del navegador no pudo completarse en el entorno de construcción; se validó sintaxis JavaScript y estructura del ZIP.
