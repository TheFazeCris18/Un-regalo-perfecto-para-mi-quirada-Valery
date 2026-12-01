/*
 * SINCRONIZACIÓN EN NUBE (Firebase / Firestore)
 * Está preparada, pero desactivada hasta completar settings.js y las reglas.
 * Comparte únicamente los días abiertos; no guarda cartas ni datos personales.
 */
(() => {
  const cfg = window.ADVENT_SETTINGS?.cloud;
  const placeholder = !cfg || !cfg.enabled ||
    !cfg.apiKey || cfg.apiKey === "TU_API_KEY" ||
    !cfg.projectId || cfg.projectId === "TU_PROJECT_ID" ||
    !cfg.appId || cfg.appId === "TU_APP_ID";

  window.ValeryCloudSync = {
    ready: false,
    async connect({ onUpdate, onStatus } = {}) {
      if (placeholder) {
        onStatus?.("Progreso guardado en este dispositivo. La sincronización en nube está preparada, pero falta configurarla.");
        return;
      }
      if (!window.firebase) {
        onStatus?.("No se pudo cargar Firebase. Se conserva el guardado local.");
        return;
      }
      try {
        if (!firebase.apps.length) firebase.initializeApp(cfg);
        const auth = firebase.auth();
        const credential = await auth.signInAnonymously();
        const db = firebase.firestore();
        const ref = db.doc(cfg.sharedDocument || "calendario-valery/progreso");
        this.ready = true;
        const snapshot = await ref.get();
        if (snapshot.exists && Array.isArray(snapshot.data().openedDays)) {
          onUpdate?.(snapshot.data().openedDays);
        }
        this.unsubscribe = ref.onSnapshot(doc => {
          if (doc.exists && Array.isArray(doc.data().openedDays)) {
            onUpdate?.(doc.data().openedDays);
          }
        });
        this.save = async (days) => ref.set({
          openedDays: [...new Set(days.map(Number).filter(n => n >= 1 && n <= 24))],
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
        onStatus?.("Sincronización en nube conectada.");
      } catch (error) {
        this.ready = false;
        onStatus?.("No se pudo conectar a la nube. El progreso local sigue funcionando.");
        console.warn("Valery cloud sync:", error);
      }
    }
  };
})();
