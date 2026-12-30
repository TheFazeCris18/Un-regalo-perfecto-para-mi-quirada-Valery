/* Fondos: concierto en la portada y atardecer con cerezos en la carta */
window.fondoPortada = function (esc) {
  const az = (a, b) => a + Math.random() * (b - a);
  const luces = Array.from({ length: 70 }, () => `<i style="left:${az(0, 100)}%;top:${az(0, 100)}%;width:${az(2, 6)}px;animation-delay:-${az(0, 3)}s"></i>`).join("");
  esc.insertAdjacentHTML("afterbegin", `<div class="concierto"><img class="lejos" src="concierto.jpg" alt=""><img class="escenario" src="concierto.jpg" alt=""><b class="focos-ritmo"></b><b class="humo"></b><b class="humo dos"></b>${luces}<b class="sombra"></b></div>`);
};
window.fondoCarta = function (s) {
  const cv = document.createElement("canvas"); cv.className = "paisaje"; s.prepend(cv);
  const c = cv.getContext("2d"), TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a);
  const estrellas = Array.from({ length: 160 }, () => [Math.random(), Math.random() * .5, az(.4, 1.6), az(0, TAU)]);
  const flores = Array.from({ length: 520 }, (_, i) => ({ lado: i % 2, u: Math.random(), dx: az(-.07, .07), dy: az(-.07, .07), r: az(3, 9), col: ["#ffd1e3", "#ff9fc4", "#ff7bac", "#fff0f6"][i % 4] }));
  const petalos = Array.from({ length: 60 }, () => ({ x: Math.random(), y: Math.random(), v: az(.03, .08), f: az(0, TAU) }));
  let W, H, visto = false;
  requestAnimationFrame(function paso(ms) {
    if (!cv.isConnected) { if (visto) return; } else visto = true;
    const t = ms / 1000, d = Math.min(2, window.devicePixelRatio || 1);
    if (W !== cv.clientWidth || H !== cv.clientHeight) { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; }
    c.setTransform(d, 0, 0, d, 0, 0);
    const hz = H * .72, cielo = c.createLinearGradient(0, 0, 0, hz);
    ["#120a3a", "#45206e", "#a63a7e", "#ff7d7a", "#ffc48a"].forEach((col, i) => cielo.addColorStop([0, .3, .6, .85, 1][i], col)); c.fillStyle = cielo; c.fillRect(0, 0, W, hz);
    estrellas.forEach(([x, y, r, k]) => { c.fillStyle = `rgba(255,245,235,${.15 + .85 * Math.sin(t * 1.3 + k) ** 2})`; c.beginPath(); c.arc(x * W, y * H, r, 0, TAU); c.fill(); });
    const lx = W * .5, ly = H * .2, m = Math.min(W, H) * .11;
    const halo = c.createRadialGradient(lx, ly, m * .6, lx, ly, m * 4); halo.addColorStop(0, "#ffe6c877"); halo.addColorStop(1, "transparent"); c.fillStyle = halo; c.fillRect(0, 0, W, hz);
    c.fillStyle = "#fff1da"; c.beginPath(); c.arc(lx, ly, m, 0, TAU); c.fill();
    [["#7b2f74", .13, 2.1], ["#4c1c5c", .08, 4.4], ["#2a0f40", .045, 1]].forEach(([col, alto, k]) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, hz); for (let x = 0; x <= W + 10; x += 10) c.lineTo(x, hz - H * alto * (.6 + .4 * Math.sin(x / W * 9 + k)) - Math.sin(x / 37 + k) * 4); c.lineTo(W, hz); c.fill(); });
    const agua = c.createLinearGradient(0, hz, 0, H); agua.addColorStop(0, "#c4587e"); agua.addColorStop(.4, "#46195c"); agua.addColorStop(1, "#0d0524"); c.fillStyle = agua; c.fillRect(0, hz, W, H - hz);
    for (let i = 0; i < 34; i++) { const y = hz + (i + .5) / 34 * (H - hz), a = m * (1.5 - i / 34) * (.7 + .3 * Math.sin(t * 2 + i)); c.fillStyle = `rgba(255,228,190,${.6 - i / 70})`; c.fillRect(lx - a + Math.sin(t + i * 1.7) * 9, y, a * 2, 2); }
    /* ramas de cerezo desde las esquinas */
    [0, 1].forEach(l => {
      const p = u => { const x = u * W * .36, y = H * (.02 + .2 * u * u + .03 * Math.sin(u * 6)) + Math.sin(t * .8 + u * 3) * 4 * u; return [l ? W - x : x, y]; };
      c.strokeStyle = "#24081f"; c.lineCap = "round"; for (let i = 0; i < 20; i++) { c.lineWidth = 16 * (1 - i / 22); c.beginPath(); c.moveTo(...p(i / 20)); c.lineTo(...p((i + 1) / 20)); c.stroke(); }
    });
    flores.forEach(f => { const u = f.u, x = u * W * .36 + f.dx * W * .7, y = H * (.02 + .2 * u * u + .03 * Math.sin(u * 6) + f.dy) + Math.sin(t * .8 + u * 3) * 4 * u, px = f.lado ? W - x : x; c.fillStyle = f.col; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(px + Math.cos(j * 1.256) * f.r * .6, y + Math.sin(j * 1.256) * f.r * .6, f.r * .5, 0, TAU); c.fill(); } c.fillStyle = "#c2255c"; c.fillRect(px - 1, y - 1, 2, 2); });
    petalos.forEach(o => { c.fillStyle = "#ffb0cfdd"; c.beginPath(); c.ellipse((o.x * W + Math.sin(t + o.f) * 40 + W) % W, ((o.y + t * o.v) % 1) * H, 6, 3.5, t * 1.5 + o.f, 0, TAU); c.fill(); });
    requestAnimationFrame(paso);
  });
};

/* el escenario late con la música de la portada */
(function () {
  let ctx, datos, ana, audio;
  const original = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function () {
    if (/musica-intro/.test(this.src) && location.protocol !== "file:") {
      try {
        if (audio !== this) { ctx = ctx || new AudioContext(); ana = ctx.createAnalyser(); ana.fftSize = 256; datos = new Uint8Array(ana.frequencyBinCount); ctx.createMediaElementSource(this).connect(ana); ana.connect(ctx.destination); audio = this; }
        ctx.resume();
      } catch (e) {}
    }
    return original.apply(this, arguments);
  };
  let media = 0, golpe = 0;
  requestAnimationFrame(function late(ms) {
    requestAnimationFrame(late);
    const esc = document.querySelector(".concierto"); if (!esc) return;
    if (audio && !audio.paused) {
      ana.getByteFrequencyData(datos);
      const grave = (datos[1] + datos[2] + datos[3] + datos[4]) / 1020;
      golpe = Math.max(golpe * .9, Math.min(1, Math.max(0, grave - media) * 5)); media += (grave - media) * .05;
    } else golpe = Math.pow(1 - (ms % 975) / 975, 4) * .7;          /* sin sonido: compás suave */
    esc.style.setProperty("--g", golpe.toFixed(3));
  });
})();

/* videoclip de YouTube como fondo: completo, en bucle y sin sonido */
(function () {
  const ID = "gJEADAGw4xY";
  const base = window.fondoPortada;
  let api;
  const cargar = () => api || (api = new Promise(ok => {
    window.onYouTubeIframeAPIReady = ok;
    const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
  }));
  window.fondoPortada = function (esc) {
    base(esc);
    const fondo = esc.querySelector(".concierto"), marco = document.createElement("div"), hueco = document.createElement("div");
    marco.className = "video"; marco.appendChild(hueco); fondo.querySelector(".escenario").after(marco);
    cargar().then(() => {
      if (!marco.isConnected) return;
      new YT.Player(hueco, {
        videoId: ID,
        playerVars: { autoplay: 1, mute: 1, controls: 0, loop: 1, playlist: ID, playsinline: 1, rel: 0, disablekb: 1, fs: 0 },
        events: {
          onReady: e => { e.target.mute(); e.target.playVideo(); document.addEventListener("click", () => { if (marco.isConnected) e.target.playVideo(); }, true); },
          onStateChange: e => { if (e.data === 1) esc.classList.add("convideo"); },
          onError: e => {                                                            /* queda la foto */
            marco.remove(); esc.classList.remove("convideo");
            if (/probar31/.test(location.search)) esc.insertAdjacentHTML("beforeend", `<p style="position:absolute;left:10px;bottom:4px;z-index:9;font:12px sans-serif;color:#fff">YouTube no permite este video (error ${e.data})</p>`);
          }
        }
      });
    });
  };
})();
