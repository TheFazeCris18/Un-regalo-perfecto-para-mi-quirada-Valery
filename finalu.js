/* Final único: nuestro universo */
window.finalUnico = function (ov, fotos) {
  "use strict";
  const TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a);
  const g = document.createElement("div"); g.className = "gf fu"; g.innerHTML = "<canvas></canvas>"; ov.appendChild(g);
  const cv = g.firstChild, c = cv.getContext("2d");
  const N = 1500, P = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, a: az(0, TAU), r: Math.sqrt(Math.random()), f: az(0, TAU), col: ["#fff", "#e0aaff", "#ff9be8", "#ffd98a"][i % 4], s: az(1, 2.6) }));
  const img = fotos.filter((_, i) => i % Math.max(1, Math.floor(fotos.length / 14)) === 0).slice(0, 14).map(r => { const i = new Image(); i.src = r; return i; });
  /* puntos que forman cada palabra */
  const molde = document.createElement("canvas"), m = molde.getContext("2d", { willReadFrequently: true });
  function puntos(texto, W, H) {
    molde.width = W; molde.height = H;
    let t = Math.min(W * .9 / texto.length * 1.6, H * .22);
    m.font = `900 ${t}px Arial`; t *= Math.min(1, W * .9 / m.measureText(texto).width); m.font = `900 ${t}px Arial`;
    m.textAlign = "center"; m.textBaseline = "middle"; m.fillStyle = "#fff"; m.fillText(texto, W / 2, H * .3);
    const d = m.getImageData(0, 0, W, H).data, pts = [];
    for (let y = 0; y < H; y += 3) for (let x = 0; x < W; x += 3) if (d[(y * W + x) * 4 + 3] > 128) pts.push([x, y]);
    return pts.sort(() => Math.random() - .5);
  }
  const GUION = [[2, "VALERY"], [6, "TE AMO"], [10, "∞"], [14.5, "2027"]];
  let W, H, paso = -1, meta = null, carta = false, fuerte = 0;
  const t0 = performance.now();
  (function dibuja(ms) {
    if (!g.isConnected) return;
    const t = Math.max(0, (ms - t0) / 1000);
    if (W !== cv.clientWidth || H !== cv.clientHeight) { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; paso = -1; P.forEach(p => { p.x = az(0, W); p.y = az(0, H); }); }
    let n = -1; GUION.forEach((e, i) => { if (t >= e[0]) n = i; });
    if (n !== paso) { paso = n; meta = n < 0 ? null : puntos(GUION[n][1], W, H); fuerte = 1; }
    c.globalCompositeOperation = "source-over"; c.fillStyle = "rgba(8,2,22,.35)"; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = "lighter";
    const neb = c.createRadialGradient(W / 2, H * .45, 0, W / 2, H * .45, Math.max(W, H) * .6); neb.addColorStop(0, "rgba(120,40,190,.07)"); neb.addColorStop(1, "transparent"); c.fillStyle = neb; c.fillRect(0, 0, W, H);
    fuerte *= .95;
    P.forEach((p, i) => {
      let x, y;
      if (meta && meta.length && i < N * .85) [x, y] = meta[i % meta.length];
      else { const a = p.a + t * (.5 - p.r * .35) + p.r * 5, R = p.r * Math.max(W, H) * .55; x = W / 2 + Math.cos(a) * R; y = H * .45 + Math.sin(a) * R * .45; }
      p.x += (x - p.x) * .065 + Math.sin(t * 3 + p.f) * .35; p.y += (y - p.y) * .065 + Math.cos(t * 3 + p.f) * .35;
      c.fillStyle = p.col; c.globalAlpha = .55 + .45 * Math.sin(t * 4 + p.f) ** 2; c.beginPath(); c.arc(p.x, p.y, p.s * (1 + fuerte), 0, TAU); c.fill();
    });
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    /* sus recuerdos orbitando como planetas */
    const entra = Math.min(1, Math.max(0, (t - 9) / 3));
    if (entra) img.map((im, i) => ({ im, a: i / img.length * TAU + t * .28 })).sort((a, b) => Math.sin(a.a) - Math.sin(b.a)).forEach(({ im, a }) => {
      if (!im.naturalWidth) return;
      const z = Math.sin(a), r = Math.min(W, H) * .065 * (1 + z * .45) * entra, x = W / 2 + Math.cos(a) * W * .42 * (2 - entra), y = H * .48 + z * H * .08 - Math.cos(a) * H * .03, l = Math.min(im.naturalWidth, im.naturalHeight);
      c.save(); c.shadowColor = "#e0aaff"; c.shadowBlur = 22; c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y, r + 2.5, 0, TAU); c.fill(); c.shadowBlur = 0; c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.globalAlpha = .75 + .25 * z; c.drawImage(im, (im.naturalWidth - l) / 2, (im.naturalHeight - l) / 2, l, l, x - r, y - r, r * 2, r * 2); c.restore();
    });
    if (t > 17 && !carta) { carta = true; pregunta(); }
    requestAnimationFrame(dibuja);
  })(t0);
  function pregunta() {
    g.insertAdjacentHTML("beforeend", '<div class="fu-carta"><h3>¿Pasas el 2027 conmigo?</h3><p>Entre todas las estrellas, mi corazón te eligió a ti. Gracias por mi 2026; déjame quererte bonito todo el año que viene.</p><button type="button" class="gf-b">Sí, quiero 💜</button></div>');
    g.querySelector(".gf-b").onclick = e => {
      e.target.textContent = "Te amo 💜"; GUION.push([0, "SÍ 💜"]); paso = -1;
      window.open("https://wa.me/?text=" + encodeURIComponent("Sí, quiero pasar el 2027 contigo 💜"), "_blank", "noopener");
    };
  }
};
