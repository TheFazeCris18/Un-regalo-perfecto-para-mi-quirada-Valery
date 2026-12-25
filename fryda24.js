/* DÍA 24 · Fryda, schnauzer en 3D (modelo y juegos mejorados) */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el } = U;
  const CDN = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
  const carga = () => window.THREE ? Promise.resolve() : new Promise((ok, mal) => { const s = document.createElement("script"); s.src = CDN; s.onload = ok; s.onerror = mal; document.head.appendChild(s); });
  const J = { /* botón, segundos, frase */
    llama: ["📣 ¡Fryda!", 4, "¡Te escuchó! Viene corriendo, moviendo la colita solo para ti."],
    sienta: ["🐕 Siéntate", 5, "Mírala qué obediente, sentadita y esperando tu cariño."],
    pata: ["🐾 Patita", 4, "Te da su patita, como diciendo que contigo se siente segura."],
    vuelta: ["🌀 Vuelta", 2.2, "¡Una vueltita para ti! Quiere verte sonreír."],
    pelota: ["🎾 Pelota", 4, "¡Allá va! Fryda te la trae porque quiere seguir jugando contigo."],
    premio: ["🦴 Premio", 3.5, "Un premio para la niña más engreída de esta Nochebuena."],
    ladra: ["🔊 ¡Habla!", 1.6, "¡Guau, guau! Creo que te dijo que te extraña."],
    duerme: ["💤 A dormir", 8, "Shhh… se quedó dormidita cerca de ti, que es donde está tranquila."],
    gorro: ["🎅 Gorrito", 1.5, "¡Fryda ya está lista para la Nochebuena!"]
  };
  function guau() {
    if (U.silencio()) return;
    try {
      const C = guau.c || (guau.c = new (window.AudioContext || window.webkitAudioContext)());
      C.resume(); [0, .32].forEach(d => { const o = C.createOscillator(), g = C.createGain(), f = C.createBiquadFilter(), t = C.currentTime + d; f.type = "bandpass"; f.frequency.value = 900; f.Q.value = 1.2; o.type = "square"; o.frequency.setValueAtTime(380, t); o.frequency.linearRampToValueAtTime(680, t + .04); o.frequency.exponentialRampToValueAtTime(230, t + .2); g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(.45, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(f); f.connect(g); g.connect(C.destination); o.start(t); o.stop(t + .24); });
    } catch (e) {}
  }
  FX.frydaD24 = function (ov, cont, seguir, navidad) {
    const nav = s => navidad ? s.replace(/Nochebuena/g, "Navidad") : s;
    let vivo = true, amor = 0; U.alCerrar(() => { vivo = false; });
    cont.innerHTML = `<p class="d24-txt" aria-live="polite">${navidad ? "¡Feliz Navidad, mi amor! Fryda se coló en nuestra película con muchas ganas de jugar contigo 🐾" : "Fryda te estaba esperando. Acaríciale la cabeza o el lomo 🐾"}</p><div class="d24-amor"><i></i></div><div class="d24-escena"></div><div class="d24-juegos">${Object.keys(J).map(k => `<button type="button" data-a="${k}">${J[k][0]}</button>`).join("")}<button type="button" data-a="voz">🎤 Llamar</button><button type="button" data-a="seguir">Seguir 💗</button></div>`;
    const txt = cont.querySelector("p"), caja = cont.querySelector(".d24-escena"), barra = cont.querySelector(".d24-amor i"), q = a => cont.querySelector(`[data-a="${a}"]`);
    q("seguir").onclick = () => { vivo = false; seguir(); };
    carga().then(monta).catch(() => { txt.textContent = "Fryda no pudo cargar. Revisa tu internet y vuelve a abrir el regalo."; });
    function monta() {
      if (!vivo || !caja.isConnected) return;
      const T = window.THREE, ren = new T.WebGLRenderer({ antialias: true, alpha: true });
      ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; caja.appendChild(ren.domElement);
      const esc = new T.Scene(), cam = new T.PerspectiveCamera(40, 1, .1, 60); cam.position.set(0, 2.8, 8.4); cam.lookAt(0, 1.3, 0);
      esc.add(new T.HemisphereLight(0xfff6ee, 0x44385e, .85));
      const sol = new T.DirectionalLight(0xffe8c0, .65); sol.position.set(3, 6, 4); sol.castShadow = true; esc.add(sol);
      const borde = new T.DirectionalLight(0xff9fd0, .55); borde.position.set(-4, 3, -5); esc.add(borde);
      const M = c => new T.MeshLambertMaterial({ color: c });
      const gris = M(0x7f8288), plata = M(0xa9abad), claro = M(0xdedad1), oscuro = M(0x52545b), negro = M(0x131116), rosa = M(0xff7f96), rojo = M(0xd63a63), oro = M(0xffd15c), blanco = M(0xffffff);
      const geo = new T.SphereGeometry(1, 20, 16), pelo = new T.ConeGeometry(1, 1, 5);
      const malla = (p, g, m, x, y, z) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
      const bola = (p, m, x, y, z, a, b, c) => { const o = malla(p, geo, m, x, y, z); o.scale.set(a, b || a, c || a); return o; };
      /* mechones de pelo sobre una forma */
      const felpa = (p, m, x, y, z, a, b, c, n, largo) => {
        const N = n * 4, im = new T.InstancedMesh(pelo, M(0xffffff), N), u = new T.Object3D(), col = new T.Color(), arriba = new T.Vector3(0, 1, 0);
        for (let i = 0; i < N; i++) {
          const v = 1 - 2 * (i + .5) / N, q = Math.sqrt(1 - v * v), f = i * 2.39996, d = new T.Vector3(Math.cos(f) * q, v, Math.sin(f) * q);
          u.position.set(x + d.x * a, y + d.y * b, z + d.z * c); u.scale.set(.024, largo * (.55 + Math.random() * .6), .024);
          u.quaternion.setFromUnitVectors(arriba, d.add(new T.Vector3((Math.random() - .5) * .4, -.9, -.5)).normalize()); u.updateMatrix();
          im.setMatrixAt(i, u.matrix); im.setColorAt(i, col.copy(m.color).multiplyScalar(.82 + Math.random() * .36));
        }
        p.add(im);
      };
      const G = (p, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); p.add(g); return g; };
      const suelo = malla(esc, new T.CircleGeometry(3.4, 48), M(0xe6edfb), 0, 0, 0); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true;
      const perra = G(esc, 0, 0, 0), torso = G(perra, 0, 1.15, 0);
      bola(torso, gris, 0, 0, -.35, .58, .58, .95); felpa(torso, gris, 0, 0, -.35, .56, .56, .92, 260, .2);
      bola(torso, plata, 0, .02, .3, .55, .62, .5); felpa(torso, claro, 0, -.12, .42, .4, .5, .38, 110, .22);
      const patas = [[-.32, .42], [.32, .42], [-.36, -.95], [.36, -.95]].map(([x, z]) => {
        const g = G(perra, x, 1.05, z); bola(g, gris, 0, -.2, 0, .2, .38, .22); bola(g, claro, 0, -.62, 0, .13, .36, .14); felpa(g, claro, 0, -.72, 0, .12, .24, .13, 40, .17);
        bola(g, claro, 0, -.96, .08, .19, .1, .24); [-.08, 0, .08].forEach(d => bola(g, plata, d, -.98, .29, .045)); return g;
      });
      const cola = G(torso, 0, .35, -1.2); bola(cola, oscuro, 0, .34, -.04, .11, .42, .11); felpa(cola, gris, 0, .4, -.04, .1, .34, .1, 40, .15);
      const cuello = G(torso, 0, .42, .55); bola(cuello, gris, 0, .18, 0, .34, .48, .34);
      const collar = malla(cuello, new T.TorusGeometry(.35, .06, 10, 32), rojo, 0, .2, .02); collar.rotation.x = Math.PI / 2 - .25;
      bola(cuello, oro, 0, .02, .39, .09, .09, .04);
      const cab = G(cuello, 0, .68, .1);
      bola(cab, gris, 0, .02, 0, .53, .5, .48); felpa(cab, gris, 0, .06, -.06, .5, .46, .44, 120, .15);
      bola(cab, plata, 0, -.16, .45, .29, .23, .36); bola(cab, negro, 0, -.03, .82, .13, .095, .09); bola(cab, blanco, -.04, .01, .9, .022);
      const boca = G(cab, 0, -.34, .42); bola(boca, oscuro, 0, -.04, .08, .17, .06, .22); felpa(boca, claro, 0, -.1, .12, .17, .1, .2, 45, .2);
      bola(cab, claro, 0, -.13, .6, .21, .16, .22); [-.05, .05].forEach(x => bola(cab, oscuro, x, -.05, .905, .024, .018, .012)); bola(cab, oscuro, 0, -.19, .815, .012, .07, .012);
      const lengua = bola(boca, rosa, 0, -.04, .28, .09, .03, .15);
      const ojos = [], orejas = [];
      [-1, 1].forEach(s => {
        bola(cab, claro, s * .19, -.25, .64, .19, .17, .2); felpa(cab, claro, s * .2, -.32, .62, .17, .2, .17, 55, .25);
        felpa(cab, claro, s * .23, .25, .42, .17, .06, .08, 30, .2);
        const ojo = G(cab, s * .22, .09, .45); bola(ojo, negro, 0, 0, 0, .085); bola(ojo, M(0x6b4326), 0, -.015, .045, .05); bola(ojo, negro, 0, -.015, .08, .03); bola(ojo, blanco, -.025, .03, .085, .02); ojos.push(ojo);
        const or = G(cab, s * .34, .4, 0); const base = malla(or, new T.ConeGeometry(.2, .3, 4), gris, s * .05, .1, 0); base.scale.z = .45; base.rotation.z = -s * .45; const solapa = malla(or, new T.ConeGeometry(.17, .38, 4), oscuro, s * .2, .06, .12); solapa.scale.z = .35; solapa.rotation.set(-.35, 0, Math.PI + s * .55); felpa(or, oscuro, s * .14, .14, .04, .14, .07, .07, 14, .08); orejas.push(or);
      });
      const gorro = G(cab, .12, .5, -.02); gorro.visible = false; gorro.rotation.z = -.3;
      malla(gorro, new T.ConeGeometry(.3, .6, 20), rojo, 0, .28, 0); bola(gorro, blanco, 0, 0, 0, .33, .09, .33); bola(gorro, blanco, 0, .6, 0, .1);
      const pelota = bola(esc, M(0xc8e83a), 0, .2, 0, .2), hueso = G(esc, 0, 0, 0);
      [-.2, .2].forEach(x => [-.06, .06].forEach(y => bola(hueso, claro, x, y, 0, .09))); bola(hueso, claro, 0, 0, 0, .22, .06, .06);
      let modo = "", t0 = 0, ahora = 0, mira = [0, 0];
      const di = s => { txt.textContent = nav(s); };
      const carino = () => {
        amor = Math.min(amor + 1, 6); barra.style.width = amor / 6 * 100 + "%";
        const c = el("i", "d24-cae", "💗"); c.style.left = 20 + Math.random() * 60 + "%"; ov.appendChild(c); setTimeout(() => c.remove(), 4000);
        if (amor === 6) { amor = 7; U.arpegio(); setTimeout(() => di("Llenaste su corazoncito. Fryda y yo coincidimos en algo: los dos te queremos muchísimo, mi niña."), 50); }
        if (amor > 6) amor = 6;
      };
      const haz = (m, frase) => {
        modo = m; t0 = ahora; di(frase || J[m][2]);
        if (m === "gorro") gorro.visible = !gorro.visible;
        if (m === "ladra") guau(); else if (m === "llama") setTimeout(() => { if (vivo) guau(); }, 1300); else U.campanita(3);
        carino();
      };
      Object.keys(J).forEach(k => { q(k).onclick = () => haz(k); });
      let escucha = null, sordo = 0;
      const calla = () => { const x = escucha; escucha = null; window.vozFryda = false; q("voz").textContent = "🎤 Llamar"; if (x) x.abort(); };
      U.alCerrar(calla); q("seguir").addEventListener("click", calla);
      q("voz").onclick = () => {
        if (escucha) { calla(); return di("Dejé de escuchar. Toca el micrófono cuando quieras volver a llamarla."); }
        const R = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!R) return di("Este navegador no me deja escucharte. Ábrelo en Chrome, o usa el botón ¡Fryda! 💗");
        try { (guau.c || (guau.c = new (window.AudioContext || window.webkitAudioContext)())).resume(); } catch (e) {}
        const x = new R(); x.lang = "es-PE"; x.continuous = true; x.interimResults = false;
        x.onresult = e => {
          for (let i = e.resultIndex; i < e.results.length; i++) {
            if (!e.results[i].isFinal || Date.now() < sordo) continue;
            sordo = Date.now() + 2600; const dicho = e.results[i][0].transcript.trim();
            haz("llama", /fr[iy]+da|fri[td]a/i.test(dicho) ? "¡Reconoció su nombre! Fryda corre hacia ti y te ladra feliz 🐶" : "Te escuchó: «" + dicho + "». Mira, se acerca y te responde con un guau 🐶");
          }
        };
        x.onerror = e => { if (/not-allowed|service-not-allowed|audio-capture|network/.test(e.error)) { calla(); di("No pude usar el micrófono. Dale permiso en el navegador, o usa el botón ¡Fryda! 💗"); } };
        x.onend = () => { if (escucha === x && vivo && caja.isConnected) setTimeout(() => { if (escucha === x) try { x.start(); } catch (e) {} }, 250); };
        escucha = x; window.vozFryda = true; q("voz").textContent = "🔴 Escuchando"; di("Te estoy escuchando… llámala: «¡Fryda, ven!»"); x.start();
      };
      const rayo = new T.Raycaster(), lienzo = ren.domElement;
      const punto = e => { const r = lienzo.getBoundingClientRect(); return new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
      lienzo.onpointermove = e => { const p = punto(e); mira = [p.x, p.y]; };
      lienzo.onpointerdown = e => {
        rayo.setFromCamera(punto(e), cam);
        const hit = rayo.intersectObject(perra, true)[0];
        if (!hit) return;
        let o = hit.object; while (o && o !== cab) o = o.parent;
        o ? haz("mimo", "Cierra los ojitos… le encanta que le acaricies la cabeza.") : haz("panza", "¡Cosquillas! Se mueve toda de la felicidad.");
      };
      const D = { mimo: 2.5, panza: 2 };
      let w = 0, h = 0, antes = 0;
      (function ciclo(ms) {
        if (!vivo || !caja.isConnected) { ren.dispose(); ren.forceContextLoss(); return; }
        requestAnimationFrame(ciclo); ahora = (ms || 0) / 1000;
        const dt = Math.min(ahora - antes, .05); antes = ahora;
        if (caja.clientWidth !== w || caja.clientHeight !== h) { w = caja.clientWidth; h = caja.clientHeight; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }
        const k = ahora - t0; if (modo && k > (D[modo] || J[modo][1])) modo = "";
        const va = (o, p, v) => { o[p] += (v - o[p]) * Math.min(dt * 9, 1); };
        const sent = modo === "sienta" || modo === "pata", dur = modo === "duerme", corre = modo === "llama" || modo === "pelota";
        const fase = corre ? Math.sin(Math.min(k / J[modo][1], 1) * Math.PI) : 0;
        va(torso.rotation, "x", sent ? -.45 : 0);
        va(torso.position, "y", dur ? .55 : sent ? .95 : 1.15 + Math.sin(ahora * 2.4) * .015);
        patas.forEach((p, i) => {
          const atras = i > 1;
          let rx = corre && !(modo === "llama" && k > 1.2) ? Math.sin(k * 15 + (i % 3 ? Math.PI : 0)) * .7 : 0;
          if (sent && atras) rx = -1.45; if (dur) rx = -1.5;
          if (modo === "pata" && i === 1) rx = -1.35 + Math.sin(k * 7) * .15;
          va(p.rotation, "x", rx); va(p.position, "y", dur ? .35 : sent ? (atras ? .32 : 1.12) : 1.05);
        });
        va(cuello.rotation, "x", dur ? .75 : sent ? .35 : modo === "premio" && k > 1.3 ? .25 + Math.sin(k * 14) * .12 : 0);
        va(cab.rotation, "y", dur || corre ? 0 : mira[0] * .45);
        va(cab.rotation, "x", dur ? .2 : modo === "ladra" ? -.25 : -mira[1] * .2);
        va(cab.rotation, "z", modo === "mimo" ? Math.sin(k * 4) * .3 : dur ? .25 : Math.sin(ahora * .7) * .07);
        const cierra = dur || modo === "mimo" || ahora % 3.7 < .13;
        ojos.forEach(o => va(o.scale, "y", cierra ? .1 : 1));
        orejas.forEach((o, i) => va(o.rotation, "z", (i ? 1 : -1) * (corre ? Math.sin(k * 15) * .3 : modo === "ladra" ? -.25 : 0)));
        cola.rotation.z = Math.sin(ahora * (dur ? 1.5 : modo ? 20 : 7)) * (dur ? .1 : .55);
        boca.rotation.x = modo === "ladra" || (modo === "llama" && k > 1.3 && k < 2.1) ? Math.abs(Math.sin(k * 12.5)) * .5 : 0;
        lengua.visible = !dur; lengua.position.z = .28 + Math.sin(ahora * 10) * .02;
        va(perra.position, "z", modo === "llama" ? 1.7 : 0);
        perra.position.x = modo === "pelota" ? fase * 1.3 : 0;
        perra.position.y = modo === "panza" ? Math.abs(Math.sin(k * 8)) * .25 : modo === "vuelta" ? Math.sin(Math.min(k / 2, 1) * Math.PI) * .4 : 0;
        perra.rotation.y = modo === "vuelta" ? Math.min(k / 2, 1) * Math.PI * 2 - .4 : modo === "pelota" ? (k < 2 ? 1.1 : -1.1) : modo === "panza" ? -.4 + Math.sin(k * 14) * .2 : sent ? -.6 : dur ? -.9 : -.4;
        pelota.visible = modo === "pelota"; hueso.visible = modo === "premio" && k < 1.3;
        if (pelota.visible) pelota.position.set(k < 2 ? -1 + k * 1.6 : perra.position.x - .7, k < 2 ? .2 + Math.abs(Math.sin(k * 5)) * (2 - k) * .7 : 1.2, 1.1);
        if (hueso.visible) hueso.position.set(-.3, Math.max(2.1, 3.8 - k * 2), 1.4);
        ren.render(esc, cam);
      })();
    }
  };
})();
