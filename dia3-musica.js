/*
 * DÍA 3 · MELODÍA DE PIANO CON LATIDO
 *
 * Reúne en un solo archivo:
 *  - la configuración del audio (antes "audioDia3"),
 *  - el controlador de ritmo (RitmoDia3Controller),
 *  - el reproductor con botón (activarReproductorDia3).
 *
 * Los datos (ruta del audio, título y tempo) se editan en content.js,
 * en el día 3, propiedad "musicPlayer". Aquí solo hay valores de respaldo.
 */
(() => {
  const RESPALDO = {
    src: "./media/musica/piano-dia3.webm",
    titulo: "Mi Corazón Encantado (Piano - Día 3)",
    bpm: 74
  };

  function leerConfig() {
    const dia3 = window.ADVENT_CONTENT && window.ADVENT_CONTENT[2];
    return Object.assign({}, RESPALDO, (dia3 && dia3.musicPlayer) || {});
  }

  const reducirMovimiento = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  class RitmoDia3Controller {
    constructor(cfg) {
      this.cfg = cfg;
      this.audioUrl = cfg.src;
      this.bpm = cfg.bpm;
      this._audio = null; // se crea al primer play: no descarga 3 MB al abrir la página
      this.ctx = null;
      this.timerId = null;
      this.paso = 0;
      this.pausoFondo = false;
    }

    get audio() {
      if (!this._audio) {
        this._audio = new Audio(this.audioUrl);
        this._audio.loop = true;
        this._audio.preload = "auto";
        this._audio.addEventListener("ended", () => this.emitirEstado());
      }
      return this._audio;
    }

    get sonando() {
      return !!this._audio && !this._audio.paused;
    }

    initAudioContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") this.ctx.resume();
    }

    pulsoTono(frecuencia, delaySeg, duracionSeg, volumen, tipo = "sine") {
      if (!this.ctx) return;
      const ahora = this.ctx.currentTime + delaySeg;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = tipo;
      osc.frequency.setValueAtTime(frecuencia, ahora);

      gain.gain.setValueAtTime(0.0001, ahora);
      gain.gain.exponentialRampToValueAtTime(volumen, ahora + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, ahora + duracionSeg);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(ahora);
      osc.stop(ahora + duracionSeg + 0.02);
    }

    dispararPulso() {
      this.initAudioContext();

      // Latido principal ("lub-dub"), muy suave para que el piano siga mandando.
      this.pulsoTono(64, 0, 0.14, 0.09, "sine");
      this.pulsoTono(52, 0.17, 0.12, 0.06, "sine");

      // Pequeña nota de contratiempo.
      const notasRitmoPiano = [261.63, 329.63, 392.0, 329.63];
      const nota = notasRitmoPiano[this.paso % notasRitmoPiano.length];
      this.pulsoTono(nota, 0.34, 0.18, 0.02, "triangle");

      this.paso += 1;

      document.dispatchEvent(
        new CustomEvent("dia3:pulso", {
          detail: { paso: this.paso, tiempo: this._audio ? this._audio.currentTime : 0 }
        })
      );
    }

    /* La música de fondo (MP3 o YouTube) se silencia mientras suena el piano del día 3. */
    silenciarFondo() {
      const fondo = document.getElementById("backgroundMusicPlayer");
      if (fondo && !fondo.paused) { fondo.pause(); this.pausoFondo = "audio"; return; }
      const frame = document.querySelector("#youtubePlayerSlot iframe");
      if (frame && frame.contentWindow) {
        frame.contentWindow.postMessage(JSON.stringify({ event: "command", func: "pauseVideo", args: "" }), "*");
        this.pausoFondo = "youtube";
      }
    }

    reanudarFondo() {
      if (this.pausoFondo === "audio") {
        const fondo = document.getElementById("backgroundMusicPlayer");
        if (fondo) fondo.play().catch(() => {});
      } else if (this.pausoFondo === "youtube") {
        const frame = document.querySelector("#youtubePlayerSlot iframe");
        if (frame && frame.contentWindow) {
          frame.contentWindow.postMessage(JSON.stringify({ event: "command", func: "playVideo", args: "" }), "*");
        }
      }
      this.pausoFondo = false;
    }

    emitirEstado(error, cargando) {
      document.dispatchEvent(new CustomEvent("dia3:estado", { detail: { sonando: this.sonando, error: error || null, cargando: !!cargando } }));
    }

    async play() {
      this.initAudioContext();
      this.emitirEstado(null, true);
      try {
        await this.audio.play();
      } catch (err) {
        this.emitirEstado(err);
        throw err;
      }
      this.silenciarFondo();
      this.stopTimer();

      const intervaloMs = (60 / this.bpm) * 1000;
      this.dispararPulso();
      this.timerId = setInterval(() => this.dispararPulso(), intervaloMs);
      document.body.classList.add("dia3-reproduciendo");
      this.emitirEstado();
    }

    pause() {
      if (this._audio) this._audio.pause();
      this.stopTimer();
      document.body.classList.remove("dia3-reproduciendo");
      this.reanudarFondo();
      this.emitirEstado();
    }

    async toggle() {
      if (!this.sonando) {
        await this.play();
        return true;
      }
      this.pause();
      return false;
    }

    stopTimer() {
      if (this.timerId) {
        clearInterval(this.timerId);
        this.timerId = null;
      }
    }
  }

  window.ritmoDia3 = new RitmoDia3Controller(leerConfig());

  // Cada latido hace "respirar" a los cuadritos y al objeto central del Día 3.
  // Se usa la Web Animations API sobre la propiedad `scale`: se suma al balanceo
  // que ya tienen los cuadritos y no pisa su animación CSS ni su posición 3D.
  const OBJETIVOS = ".scene-day-3 .scene-prop, .scene-day-3 .diorama-core, [data-dia3-ritmo]";
  document.addEventListener("dia3:pulso", () => {
    if (reducirMovimiento()) return;
    document.querySelectorAll(OBJETIVOS).forEach((el) => {
      el.classList.add("is-beat");
      if (el.animate) {
        el.animate(
          [{ scale: "1" }, { scale: "1.13", offset: 0.25 }, { scale: "0.97", offset: 0.55 }, { scale: "1" }],
          { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)", composite: "add" }
        ).onfinish = () => el.classList.remove("is-beat");
      }
    });
  });


  /* Frases que aparecen justo cuando suena una nota del piano (content.js > musicPlayer.frases).
   * Cada frase tiene un segundo "t" del audio y un tamaño: "s" (pequeña) o "g" (grande). */
  const Frases = {
    raf: 0, ultimo: -1, tPrev: 0, timers: [],
    caja() { return document.querySelector(".frases-dia3"); },
    limpiarTimers() { this.timers.forEach(clearTimeout); this.timers = []; },
    mostrar(f) {
      const caja = this.caja(); if (!caja) return;
      const txt = caja.querySelector(".frase-texto"), nota = caja.querySelector(".frase-nota");
      this.limpiarTimers();
      caja.classList.remove("is-out"); caja.dataset.tipo = f.tipo === "g" ? "g" : "s";
      txt.innerHTML = "";
      f.texto.split(" ").forEach((p, i) => {
        const w = document.createElement("span"); w.className = "fw"; w.textContent = p;
        w.style.transitionDelay = (i * (f.tipo === "g" ? 0.16 : 0.22)) + "s";
        txt.appendChild(w); txt.appendChild(document.createTextNode(" "));
      });
      nota.classList.remove("pop"); void nota.offsetWidth; nota.classList.add("pop");
      caja.classList.remove("is-in"); void caja.offsetWidth; caja.classList.add("is-in");
      const dur = f.tipo === "g" ? 5200 : 2800;
      this.timers.push(setTimeout(() => caja.classList.add("is-out"), dur));
    },
    tick() {
      const rd = window.ritmoDia3, fr = leerConfig().frases || [];
      if (!rd || !rd.sonando || !fr.length) return;
      const t = rd._audio.currentTime;
      if (t < this.tPrev - 1) this.ultimo = -1; // la canción volvió a empezar
      this.tPrev = t;
      let idx = -1;
      for (let i = 0; i < fr.length; i++) if (fr[i].t <= t) idx = i; else break;
      if (idx !== this.ultimo) {
        this.ultimo = idx;
        if (idx >= 0 && t - fr[idx].t < 1.0) this.mostrar(fr[idx]);
      }
      this.raf = requestAnimationFrame(() => this.tick());
    },
    iniciar() { cancelAnimationFrame(this.raf); this.tPrev = 0; this.ultimo = -1; this.tick(); },
    detener() {
      cancelAnimationFrame(this.raf); this.limpiarTimers();
      const c = this.caja(); if (c) { c.classList.remove("is-in"); c.classList.add("is-out"); }
    }
  };
  document.addEventListener("dia3:estado", (e) => {
    const d = e.detail || {};
    if (d.sonando && !d.cargando) Frases.iniciar(); else if (!d.sonando) Frases.detener();
  });


  /* Nota central del Día 3: órbitas de notas, aura y ondas (la animación está en dia3.css). */
  window.decorarNucleoDia3 = function decorarNucleoDia3(core) {
    if (!core || core.querySelector(".orbita")) return;
    [["o1", "♪"], ["o2", "♫"], ["o3", "✦"]].forEach(([cls, ch]) => {
      const o = document.createElement("span"); o.className = "orbita " + cls; o.setAttribute("aria-hidden", "true");
      o.innerHTML = "<i>" + ch + "</i>"; core.appendChild(o);
    });
  };
  // Cada latido lanza una notita que sube desde la nota central y se desvanece.
  const NOTITAS = ["♪", "♫", "♬", "♩"];
  let nNota = 0;
  document.addEventListener("dia3:pulso", () => {
    if (reducirMovimiento()) return;
    const core = document.querySelector(".scene-day-3 .diorama-core");
    const stage = core && core.parentElement;
    if (!stage || !stage.animate) return;
    const n = document.createElement("span"); n.className = "nota-vuela"; n.setAttribute("aria-hidden", "true");
    n.textContent = NOTITAS[nNota++ % NOTITAS.length];
    n.style.color = ["#e9d5ff", "#ffd6ee", "#fde68a", "#bae6fd"][nNota % 4];
    stage.appendChild(n);
    const dx = (Math.random() - 0.5) * 190, dy = -(70 + Math.random() * 70), giro = (Math.random() - 0.5) * 70;
    n.animate(
      [{ opacity: 0, transform: "translate(-50%,-50%) scale(.4)" },
       { opacity: 1, transform: `translate(calc(-50% + ${dx * 0.35}px), calc(-50% + ${dy * 0.4}px)) rotate(${giro * 0.4}deg) scale(1.1)`, offset: 0.25 },
       { opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${giro}deg) scale(.8)` }],
      { duration: 1700, easing: "ease-out" }
    ).onfinish = () => n.remove();
  });

  /* Reproductor del Día 3: botón + estado, dentro del contenedor que se le indique. */
  window.activarReproductorDia3 = function activarReproductorDia3(contenedor = ".mensaje-musical-dia3") {
    const box = typeof contenedor === "string" ? document.querySelector(contenedor) : contenedor;
    if (!box) return;
    const cfg = leerConfig();

    box.innerHTML = `
      <div class="frases-dia3" aria-live="polite"><span class="frase-nota" aria-hidden="true">♪</span><p class="frase-texto"></p></div>
      <p class="titulo-audio-dia3"></p>
      <button type="button" data-toggle-musica-dia3 class="btn-mensaje-musical activity-button" aria-pressed="false">
        🎵 Reproducir / Pausar melodía del Día 3
      </button>
      <p class="estado-audio-dia3" role="status" aria-live="polite">Pulsa el botón para escuchar el piano.</p>
    `;
    box.querySelector(".titulo-audio-dia3").textContent = "♫ " + cfg.titulo;

    const btn = box.querySelector("[data-toggle-musica-dia3]");
    const estado = box.querySelector(".estado-audio-dia3");
    const pintar = (e) => {
      const { sonando, error, cargando } = (e && e.detail) || { sonando: window.ritmoDia3.sonando };
      btn.setAttribute("aria-pressed", String(sonando && !cargando));
      btn.classList.toggle("is-playing", sonando && !cargando);
      estado.textContent = error
        ? "No se pudo reproducir el audio. Revisa que exista media/musica/piano-dia3.webm."
        : cargando ? "Cargando la melodía…"
        : sonando ? "Sonando… deja que el piano marque el latido." : "En pausa. Pulsa para continuar.";
    };
    // Evita acumular oyentes si el día 3 se abre varias veces.
    if (escuchaEstado) document.removeEventListener("dia3:estado", escuchaEstado);
    escuchaEstado = pintar;
    document.addEventListener("dia3:estado", pintar);
    pintar();
  };
  let escuchaEstado = null;

  // Un solo manejador para cualquier botón de mensaje musical del Día 3.
  document.addEventListener("click", async (event) => {
    const btn = event.target.closest("[data-toggle-musica-dia3], .btn-mensaje-musical");
    if (!btn) return;
    event.preventDefault();
    try {
      await window.ritmoDia3.toggle();
    } catch (err) {
      // el aviso ya se muestra con el evento "dia3:estado"
    }
  });
})();
