/* Días 23 y 24: cuatro escenas nuevas, cada una con un gesto distinto */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, TAU = Math.PI * 2, az = (a, b) => a + Math.random() * (b - a);
  function escena(o) {
    return function () {
      const ov = U.abrirCapa("dn", o.titulo), cv = document.createElement("canvas"), t = document.createElement("p"), g = cv.getContext("2d");
      cv.className = "dn-lienzo"; t.className = "dn-frase"; t.setAttribute("aria-live", "polite"); t.textContent = o.intro; ov.append(cv, t);
      let W = 0, H = 0, vivo = true, n = 0, cosas = [], ini = null, antes = 0; U.alCerrar(() => { vivo = false; });
      const nueva = () => { U.campanita(n); t.textContent = n < o.frases.length ? o.frases[n] : o.fin; if (++n === o.frases.length) setTimeout(() => { if (vivo) FX.granFinal(ov, { e: o.e, titulo: o.titulo, texto: o.fin }); }, 4500); };
      const p = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
      cv.onpointerdown = e => { ini = p(e); cv.setPointerCapture(e.pointerId); };
      cv.onpointermove = e => { if (ini && o.arrastra) { const q = p(e); if (Math.hypot(q.x - ini.x, q.y - ini.y) > 70) { o.crea(cosas, q, ini, W, H); ini = q; nueva(); } } };
      cv.onpointerup = e => { if (!ini) return; const q = p(e); if (!o.arrastra) { if (o.mantiene && q.t - ini.t < 500) t.textContent = "Mantén tu dedito un ratito más, para que la linterna se encienda bien 🏮"; else { o.crea(cosas, q, ini, W, H); nueva(); } } ini = null; };
      function punto(x, y, r, c, a) { g.globalAlpha = Math.max(a, 0); g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.globalAlpha = 1; }
      (function ciclo(ms) {
        if (!vivo) return; requestAnimationFrame(ciclo);
        const dt = Math.min(((ms || 0) - antes) / 1000, .05) || 0; antes = ms || 0;
        if (cv.clientWidth !== W || cv.clientHeight !== H) { const d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }
        const f = g.createLinearGradient(0, 0, 0, H); o.cielo.forEach((c, i) => f.addColorStop(i / (o.cielo.length - 1), c)); g.fillStyle = f; g.fillRect(0, 0, W, H);
        for (let i = 0; i < 50; i++) punto((i * 97) % W, (i * 57) % H, 1.3, "#fff", .4 + .4 * Math.sin((ms || 0) / 600 + i));
        cosas.forEach(c => { c.edad = (c.edad || 0) + dt; o.pinta(g, c, dt, punto, W, H); });
        if (ini && o.mantiene) { const k = Math.min((performance.now() - ini.t) / 500, 1); punto(ini.x, ini.y, 14 + k * 30, "#ffb347", .25 + k * .5); }
      })();
    };
  }
  const F = (d, fin) => ({ frases: d, fin });
  FX.galletasD23 = escena(Object.assign({ titulo: "Linternas de deseos", e: ["🏮", "✨"], mantiene: true, cielo: ["#1b1454", "#4b2a78", "#d96a6f"],
    intro: "Mantén tu dedito sobre el cielo, mi amor, y suéltalo para dejar volar una linterna 🏮",
    crea: (L, q) => L.push({ x: q.x, y: q.y, v: az(22, 38), f: az(0, 6) }),
    pinta: (g, c, dt, punto) => { c.y -= c.v * dt; if (c.y < 130) c.y = 130; const x = c.x + Math.sin(c.edad + c.f) * 16; punto(x, c.y, 40, "#ffb347", .2); g.fillStyle = "#ff8c42"; g.beginPath(); g.moveTo(x - 17, c.y - 20); g.quadraticCurveTo(x, c.y - 30, x + 17, c.y - 20); g.lineTo(x + 11, c.y + 18); g.lineTo(x - 11, c.y + 18); g.fill(); punto(x, c.y + 8, 7, "#fff3b0", 1); } },
    F(["Deseo que nunca dudes de lo mucho que vales, porque yo lo veo hasta en tus gestos más pequeñitos.",
      "Deseo que tus preocupaciones pesen poquito, y que me dejes cargar contigo las que pesen más.",
      "Deseo verte cumplir tus sueños y estar en primera fila, aplaudiéndote con todo el orgullo del mundo.",
      "Deseo que mi abrazo se sienta siempre como casa, ese sitio donde puedes descansar tranquila.",
      "Deseo conocer cada versión tuya que venga con los años, y enamorarme de todas, una por una.",
      "Deseo seguir siendo la razón de alguna de tus sonrisas, así como tú lo eres de tantas mías."], "Mira nuestro cielo, mi Valery: cada luz lleva un deseo mío para ti.")));
  FX.nocheD23 = escena(Object.assign({ titulo: "Estrellas fugaces", e: ["🌠", "⭐"], arrastra: true, cielo: ["#04091f", "#14316b", "#3f6fa8"],
    intro: "Desliza tu dedo por el cielo, mi niña, y lanza estrellas fugaces 🌠",
    crea: (L, q, a) => { const d = Math.hypot(q.x - a.x, q.y - a.y) || 1; L.push({ x: a.x, y: a.y, dx: (q.x - a.x) / d, dy: (q.y - a.y) / d }); },
    pinta: (g, c, dt, punto, W, H) => { const v = 260 * dt; c.x = (c.x + c.dx * v + W) % W; c.y = (c.y + c.dy * v + H) % H; for (let i = 0; i < 18; i++) punto(c.x - c.dx * i * 7, c.y - c.dy * i * 7, 5 - i * .25, "#ffe9a8", 1 - i / 18); } },
    F(["Si el tiempo se pudiera detener, lo pararía en un momento donde estés riéndote conmigo.",
      "Me encanta pensar que, entre tanta gente en el mundo, mi corazón supo quedarse contigo.",
      "Tu nombre se me aparece en medio del día y, sin darme cuenta, ya estoy sonriendo solo.",
      "Quiero cuidarte sin apagar tu brillo, acompañarte y dejar que vueles tan alto como quieras.",
      "Hay cariños que hacen ruido, pero el que siento por ti también se queda calladito, firme y constante.",
      "No necesito pedirle nada grande a las estrellas: con que sigas a mi lado, ya me siento afortunado."], "Cuántas estrellas, mi amor, y ninguna brilla como tú.")));
  FX.luzD24 = escena(Object.assign({ titulo: "Fuegos de Nochebuena", e: ["🎆", "💖", "✨"], cielo: ["#070b2e", "#2a1b5c", "#6b2a6e"],
    intro: "Toca el cielo, mi vida, y enciende fuegos artificiales en forma de corazón 🎆",
    crea: (L, q) => L.push({ x: q.x, y: q.y, h: az(0, 360) }),
    pinta: (g, c, dt, punto, W, H) => { if (c.edad < .6) { const k = c.edad / .6; return punto(c.x, H - (H - c.y) * k, 4, "#fff", 1); } const e = c.edad - .6, r = Math.min(e * 2.2, 1) * Math.min(W, 420) / 90 + Math.sin(e * 2) * .2; for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; punto(c.x + r * 1 * 16 * Math.sin(a) ** 3, c.y - r * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) + e * 6, 3.2, `hsl(${c.h} 100% 70%)`, 1 - e / 7); } } },
    F(["Por ti aprendí que la felicidad también puede ser un mensaje que dice que llegaste bien.",
      "Gracias por esa manera tuya de estar, que vuelve más suaves hasta mis días complicados.",
      "Me gustas cuando te arreglas y cuando estás despeinada, porque lo que amo eres tú.",
      "Cada vez que te despides me quedan ganas de un ratito más, y eso no se me quita.",
      "Quiero que en mi cariño encuentres confianza, respeto y un montón de ternura para ti.",
      "Si pudieras mirarte como yo te miro, entenderías por qué se me llena el pecho al verte."], "Todo este cielo encendido, y aún no alcanza para mostrar lo que siento por ti.")));
  FX.galletaD24 = escena(Object.assign({ titulo: "Jardín de nieve", e: ["🌸", "❄️", "🌷"], arrastra: true, cielo: ["#0d4f73", "#3aa0b5", "#e8f6ff"],
    intro: "Pasea tu dedo, mi bella niña, y por donde pases irán creciendo flores para ti 🌸",
    crea: (L, q, a, W, H) => L.push({ x: q.x, y: Math.max(q.y, 170), h: az(290, 380), r: az(11, 18) }),
    pinta: (g, c, dt, punto, W, H) => { const k = Math.min(c.edad / 1.2, 1), x = c.x + Math.sin(c.edad * 1.5 + c.x) * 5 * k, y = H - (H - c.y) * k; g.strokeStyle = "#2f7d5b"; g.lineWidth = 3; g.beginPath(); g.moveTo(c.x, H); g.quadraticCurveTo(c.x + 20, (H + y) / 2, x, y); g.stroke(); for (let i = 0; i < 6; i++) { const a = i + c.edad * .3; punto(x + Math.cos(a) * c.r * k, y + Math.sin(a) * c.r * k, c.r * .72 * k, `hsl(${c.h % 360} 90% 76%)`, .95); } punto(x, y, c.r * .55 * k, "#ffe27a", 1); } },
    F(["Una flor por tu paciencia, esa con la que escuchas mis cosas aunque las cuente mil veces.",
      "Una flor por tu ternura, que aparece en detalles chiquitos y a mí me desarma entero.",
      "Una flor por tu fuerza, porque sigues adelante incluso en los días en que cuesta más.",
      "Una flor por tu risa, el sonido que más ganas tengo de volver a escuchar.",
      "Una flor por tus abrazos, donde se me acomoda todo lo que traía revuelto.",
      "Una flor por ser tú, mi querida Valery, la persona con la que quiero seguir creciendo."], "Tu jardín quedó precioso, y yo lo voy a seguir regando con mi cariño.")));
})();
