/*
 * CONFIGURACIÓN RÁPIDA DEL CALENDARIO
 *
 * MÚSICA DE FONDO (elige UNA de estas dos opciones):
 *  A) Un MP3 propio: sube el archivo a media/musica/ y escribe su ruta.
 *       backgroundMusic: "media/musica/mi-corazon-encantado-piano.mp3"
 *  B) Un video de YouTube: pega el enlace completo.
 *       youtubeUrl: "https://www.youtube.com/watch?v=XXXXXXXXXXX"
 * Si dejas ambos vacíos, suena el video que ya tenía el calendario.
 *
 * autoStartMusic: true  -> la música empieza sola cuando Valery abre su primera casilla.
 * musicVolume: de 0 a 1 (solo para MP3). 0.35 es suave, ideal de fondo.
 */
window.ADVENT_SETTINGS = {
  backgroundMusic: "",
  youtubeUrl: "https://www.youtube.com/watch?v=uZKYPdn-dKY&list=RDuZKYPdn-dKY&start_radio=1",
  autoStartMusic: true,
  musicVolume: 0.35,
  cloud: {
    enabled: false,
    // Completa estos datos al crear tu proyecto Firebase. No publiques claves privadas.
    apiKey: "TU_API_KEY",
    authDomain: "TU_PROYECTO.firebaseapp.com",
    projectId: "TU_PROJECT_ID",
    appId: "TU_APP_ID",
    sharedDocument: "calendario-valery/progreso"
  }
};
