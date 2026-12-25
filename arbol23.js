/* Día 23: árbol en 3D que gira, con 13 luces y 13 frases */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, TAU = Math.PI * 2;
  const FR = ["Esta primera luz es por tu sonrisa, que me ilumina antes que cualquier árbol.", "Por tus ojitos, donde me quedaría a vivir un buen rato.", "Por tu voz, que me calma aunque solo me estés contando tu día.", "Por tus ocurrencias, que me sacan la risa cuando menos lo espero.", "Por tu corazón noble, que se preocupa bonito por los demás.", "Por la confianza de dejarme conocerte de cerquita.", "Por los enojitos que se nos pasan cuando conversamos con cariño.", "Por tus manos, que encajan con las mías como si ya se supieran el camino.", "Por las ganas que le pones a lo tuyo, que me llenan de orgullo.", "Por cada mensajito tuyo, que me cambia la cara al instante.", "Por lo tranquilo que me siento cuando apoyas tu cabeza en mí.", "Por todas las primeras veces que todavía nos faltan.", "Y esta última porque te amo, mi Valery, con todo lo que soy."];
  const COL = ["#ff4d6d", "#ffd23f", "#4de1a0", "#5cc8ff", "#d68bff"];
  FX.arbolD23 = function () {
    const ov = U.abrirCapa("dn", "El árbol de las luces"), cv = document.createElement("canvas"), t = document.createElement("p"), g = cv.getContext("2d");
    cv.className = "dn-lienzo"; t.className = "dn-frase"; t.textContent = "Está oscurito, mi niña. Toca las bolitas para encender nuestro árbol, y desliza para hacerlo girar 🎄"; ov.append(cv, t);
    const son = new Audio("media/musica/musica-dia-23.mp3"); son.loop = true; son.volume = .35; if (!U.silencio()) son.play().catch(() => {});
    let vivo = true, giro = 0, n = 0, W = 0, H = 0, ini = null, movio = 0; U.alCerrar(() => { vivo = false; son.pause(); });
    const hojas = Array.from({ length: 1100 }, (_, i) => { const y = Math.random(); return { y, a: i * 2.4, r: (1 - y) * (.75 + .25 * ((y * 4) % 1 < .5 ? 1.2 : .8)) * (.6 + Math.random() * .4), c: `hsl(${140 + Math.random() * 25} 60% ${20 + Math.random() * 22}%)` }; });
    const bolas = FR.map((_, i) => ({ y: .06 + i / 15, a: i * 2.25, on: false, c: COL[i % 5] }));
    const pos = (y, a, r) => { const R = Math.min(W * .42, H * .24), alto = Math.min(H * .52, W * 1.25), z = Math.sin(a + giro); return { x: W / 2 + Math.cos(a + giro) * r * R, y: H * .84 - y * alto + z * r * R * .22, z: z * r }; };
    cv.onpointerdown = e => { ini = { x: e.clientX, y: e.clientY }; movio = 0; cv.setPointerCapture(e.pointerId); };
    cv.onpointermove = e => { if (!ini) return; const d = e.clientX - ini.x; movio += Math.abs(d); giro -= d * .012; ini.x = e.clientX; };
    cv.onpointerup = e => {
      ini = null; if (movio > 12) return; const c = cv.getBoundingClientRect(); let mejor = null, md = 46;
      bolas.forEach(b => { if (b.on) return; const d = Math.hypot(b.p.x - (e.clientX - c.left), b.p.y - (e.clientY - c.top)); if (d < md) { md = d; mejor = b; } });
      if (!mejor) return; mejor.on = true; mejor.t = performance.now(); t.textContent = FR[n++]; U.campanita(n % 6); if (navigator.vibrate) navigator.vibrate(15);
      if (n === 13) { U.arpegio(); try { localStorage.setItem("valery-d23-arbol", "1"); } catch (_) {} }
    };
    const punto = (x, y, r, c, a) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; };
    (function ciclo(ms) {
      if (!vivo) return; requestAnimationFrame(ciclo); ms = ms || 0; son.muted = U.silencio();
      if (cv.clientWidth !== W || cv.clientHeight !== H) { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
      if (!ini) giro += n === 13 ? .012 : .004;
      const f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "#0a1240"); f.addColorStop(.6, n === 13 ? "#6a2f7a" : "#27336e"); f.addColorStop(1, "#b9d4f5"); g.fillStyle = f; g.fillRect(0, 0, W, H);
      punto(W / 2, H * .6, W * .5, "#ffd27a", n * .012);
      const cosas = hojas.map(h => ({ p: pos(h.y, h.a, h.r), r: 7 - h.y * 3, c: h.c }));
      for (let i = 0; i < 130; i++) { const y = i / 135, p = pos(y, i * .42, (1 - y) * 1.02); cosas.push({ p, r: 2.4, c: n === 13 || i / 10 < n ? COL[(i + Math.floor(ms / 300)) % 5] : "#c9a45c" }); }
      bolas.forEach(b => { b.p = pos(b.y, b.a, (1 - b.y) * 1.08); const salto = b.on ? Math.max(0, 1 - (ms - b.t) / 600) : 0; cosas.push({ p: b.p, r: 11 + salto * 9, c: b.on ? b.c : "#8b8fa8", bola: b }); });
      cosas.sort((a, b) => a.p.z - b.p.z).forEach(o => { if (o.bola && o.bola.on) punto(o.p.x, o.p.y, o.r * 2.3, o.c, .3); punto(o.p.x, o.p.y, o.r, o.c, 1); if (o.bola) punto(o.p.x - o.r * .3, o.p.y - o.r * .35, o.r * .25, "#fff", .9); });
      const top = pos(1.03, 0, 0); g.fillStyle = n === 13 ? "#ffe066" : "#77748c"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 9 : 22 + (n === 13 ? Math.sin(ms / 200) * 4 : 0); g.lineTo(top.x + Math.cos(a) * r, top.y + Math.sin(a) * r); } g.fill();
      g.font = "34px serif"; g.textAlign = "center"; ["🎁", "🎁", "🧸", "🎁"].forEach((s, i) => g.fillText(s, W / 2 + (i - 1.5) * 52, H * .9));
      for (let i = 0; i < 70; i++) punto((i * 83 + Math.sin(ms / 900 + i) * 20) % W, (i * 61 + ms * (.02 + (i % 4) * .008)) % H, 1 + (i % 3), "#fff", .7);
    })();
  };
})();
