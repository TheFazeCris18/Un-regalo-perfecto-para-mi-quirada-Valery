/* Para que nada falle el gran día */
(function () {
  /* la pantalla no se apaga mientras ella mira */
  let candado;
  const despierta = async () => { try { if (navigator.wakeLock && document.visibilityState === "visible") candado = await navigator.wakeLock.request("screen"); } catch (e) {} };
  document.addEventListener("click", () => { if (!candado || candado.released) despierta(); }, true);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") despierta(); });
  /* celulares sencillos: menos capas de efectos */
  if ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4) document.documentElement.classList.add("ligero");
})();
