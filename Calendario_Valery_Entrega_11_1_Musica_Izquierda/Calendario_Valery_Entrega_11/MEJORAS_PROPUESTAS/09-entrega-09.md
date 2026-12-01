# Entrega 09 — expresiones, movimiento y memoria conversacional

## Incorporado
1. Se amplió el rostro 3D con una boca articulada que cambia de forma en expresiones feliz, sorpresa, curiosidad, tímida y triste.
2. Se agregaron controles direccionales visibles para mover a Pomni por el escenario con clic o toque.
3. El escenario también acepta las flechas del teclado cuando tiene el foco.
4. Al desplazarse, Pomni activa la animación de caminar y una inclinación según la dirección.
5. Se incorporó memoria conversacional local: Pomni recuerda el último tema elegido y adapta algunos diálogos cuando la persona vuelve a elegirlo.
6. La memoria se guarda en el navegador mediante localStorage; por ahora no se comparte entre dispositivos ni navegadores.

## Cómo probar
1. Descomprime el ZIP y abre la carpeta `Calendario_Valery_Entrega_09` en VS Code.
2. Abre `index.html` y pulsa **Go Live**.
3. En Chrome agrega `?preview=1` a la dirección.
4. Abre una casilla que tenga a Pomni (por ejemplo, día 4, 11 o 17).
5. Arrastra a Pomni o usa los botones de flechas debajo del escenario. También puedes enfocar el escenario y usar las flechas del teclado.
6. En el panel inferior, elige una pregunta de conversación. Vuelve a abrir un regalo y elige el mismo tema para comprobar el recuerdo.

## Notas y límites
- Para probar la memoria en el mismo navegador, no borres los datos del sitio ni uses incógnito.
- La memoria es local al navegador y dispositivo. No es una memoria en la nube.
- Three.js se descarga desde jsDelivr, por lo que se necesita Internet. El sitio debe ejecutarse en localhost o HTTPS.
- Si el sistema tiene activada la opción de movimiento reducido, parte de la animación automática se limita por accesibilidad.
