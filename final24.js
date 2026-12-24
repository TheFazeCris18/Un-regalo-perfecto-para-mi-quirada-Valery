/* DÍA 24 · Parte 4: burbujas de deseos, carta con respuesta y Bubble */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el, rnd } = U;
  const lee = k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  const DESEOS = [
    "Que nunca te falten motivos para sonreír así de bonito, y que muchos de esos motivos me dejes dártelos yo.",
    "Que cuando tengas un día difícil te acuerdes de que aquí estoy, para escucharte, abrazarte y quedarme contigo.",
    "Que el próximo año nos regale más salidas, más películas, más postres compartidos y muchísimas risas juntos.",
    "Que todo eso que sueñas se te vaya cumpliendo, mi niña, y que yo pueda estar cerquita para celebrarlo contigo.",
    "Que sigamos cuidándonos con paciencia y con cariño, y que cada día nos queramos todavía más bonito."
  ];
  const CARTA = `Mi querida Valery:\n\nHoy es Nochebuena y quería que supieras, con calma y con todas mis palabras, lo mucho que significas para mí. Eres la razón de muchas de mis sonrisas diarias, y cuando no estoy a tu lado, pienso en ti y vuelve esa felicidad tan enorme.\n\nGracias por tu cariño, por tu compañía y por dejarme quererte. Hice este calendario poquito a poquito, pensando en tu carita al abrir cada ventana, porque tú te mereces que alguien se tome el tiempo de hacerte sentir especial.\n\nSabes que yo te seguiré queriendo como lo he estado haciendo hasta ahora, y lo haré mucho más.\n\nFeliz Nochebuena, mi bella niña… no sabes cuánto te quiero.`;
  FX.finalD24 = function (ov, cont, otra) {
    ov.classList.add("d24-fin");
    function burbujas() {
      const lista = DESEOS.slice(), deseo = lee("valery-d23-deseo");
      if (deseo) lista.push(null);
      let abiertas = 0;
      cont.innerHTML = `<p class="d24-txt" aria-live="polite">Bubble trajo mis deseos para ti 🫧<br><small>Revienta cada burbuja</small></p><div class="d24-bur"></div><button type="button" class="d20-btn d24-btn" hidden>Leer mi carta 💌</button>`;
      const t = cont.querySelector("p"), zona = cont.querySelector(".d24-bur"), b = cont.querySelector(".d24-btn");
      lista.forEach((d, i) => {
        const o = el("button", "d24-b", d === null ? "⭐" : "💗"); o.type = "button"; o.setAttribute("aria-label", "Burbuja " + (i + 1)); o.style.animationDelay = -rnd(0, 3) + "s"; zona.appendChild(o);
        o.onclick = () => { t.textContent = d === null ? "Tu deseo de ayer: «" + deseo + "»" : d; o.disabled = true; U.campanita(i); if (++abiertas === lista.length) b.hidden = false; };
      });
      b.onclick = carta;
    }
    function carta() {
      cont.innerHTML = `<div class="d24-carta d24-larga"></div><button type="button" class="d20-btn d24-btn">Mostrar toda la carta</button>`;
      const hoja = cont.querySelector(".d24-carta"), b = cont.querySelector("button");
      let i = 0, listo = false;
      const fin = () => { listo = true; clearInterval(iv); hoja.textContent = CARTA; b.textContent = "Responderte 💌"; };
      const iv = setInterval(() => { if (!hoja.isConnected) return clearInterval(iv); hoja.textContent = CARTA.slice(0, ++i); hoja.scrollTop = hoja.scrollHeight; if (i >= CARTA.length) fin(); }, 35);
      U.alCerrar(() => clearInterval(iv));
      b.onclick = () => { if (listo) responde(); else { fin(); hoja.scrollTop = 0; } };
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) fin();
    }
    function responde() {
      cont.innerHTML = `<p class="d24-txt">Ahora te toca a ti, mi niña. ¿Qué me quieres decir?</p><textarea class="d24-resp" rows="6" aria-label="Tu respuesta" placeholder="Escríbeme aquí…"></textarea><div class="d24-acc"><button type="button" data-a="w">Enviar por WhatsApp 💚</button><button type="button" data-a="s">Seguir ▸</button></div>`;
      const a = cont.querySelector("textarea"); a.value = lee("valery-d24-respuesta");
      a.oninput = () => { try { localStorage.setItem("valery-d24-respuesta", a.value); } catch (e) {} };
      cont.querySelector('[data-a="w"]').onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(a.value.trim() || "Ya abrí mi regalo de Nochebuena 💗"), "_blank", "noopener");
      cont.querySelector('[data-a="s"]').onclick = bubble;
    }
    function bubble() {
      U.arpegio();
      let n = 0;
      try { const d = JSON.parse(lee("valery-advent-opened-2026")) || []; n = (Array.isArray(d) ? d : Object.keys(d)).length; } catch (e) {}
      cont.innerHTML = `<div class="d24-pez">🫧🐠🫧</div><div class="d24-carta"><p>¡Ay, ay, ay, qué emoción, llegaste hasta aquí! ¡Estoy que reviento de burbujitas!</p><p>Ya, me calmo… Solo quería decirte bajito que alguien te quiere muchísimo y preparó todo esto pensando en ti.</p><p><b>Día 24 completo 🎄</b>${n ? `<br>Abriste ${n} ventanitas, y en todas había un pedacito de mi cariño.` : ""}</p><p>Mañana es Navidad, y todavía te espera algo más…</p></div><button type="button" class="d20-btn d24-btn">Volver a abrir el regalo 🎁</button>`;
      cont.querySelector(".d24-btn").onclick = () => { ov.classList.remove("d24-fin"); otra(); };
    }
    burbujas();
  };
})();
