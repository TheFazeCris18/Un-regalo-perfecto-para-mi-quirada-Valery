/* DÍA 21 · Palabras que quería compartir. PARTE 1: la carta en tinta invisible */
(function () {
  "use strict";
  const FX = window.ValeryFX, U = FX._d6, { el, rnd } = U;
  const MUSICA = "media/musica/musica-dia-21.mp3", CLAVE = "valery-d21-carta";
  const CARTA = [
    ["Mi queridísima Valery, mi hermosa niña:",
     "Me gustan tus ocurrencias, tu manera de hablar, tus expresiones y hasta esas pequeñas manías que quizás tú no notas, pero que para mí te hacen especial.",
     "Me gusta escucharte cuando me cuentas tus cosas y verte emocionada. No necesito que pase algo extraordinario, con tenerte conmigo ya soy feliz."],
    ["Gracias por ser parte de mi vida y por dejarme entrar a la tuya.",
     "Al principio fue algo difícil, porque yo te veía como algo inalcanzable, pero por primera vez decidí ser fuerte y tomar la decisión más importante hasta ahora: hablarte siendo yo mismo."],
    ["Tenía miedo de que me rechazaras por mi edad, por mi forma de ser o por cómo soy físicamente.",
     "Pero me demostraste que todo eso te gusta de mí, y muchas cosas más que tal vez yo no sepa. Y está bien, porque me inspira a ser cada vez una mejor versión de mí mismo.",
     "Eres mi inspiración más fuerte, mi amor."],
    ["Me gusta todo de ti: tu sonrisa, tu mirada, tus labios y tus abrazos, esos que me tranquilizan cuando mi mundo está alterado.",
     "Llegas y haces que todo se calme, que mis temores desaparezcan y que tenga más seguridad en mí mismo.",
     "Y haces muchas cosas más, mi amor, que pronto descubrirás cuáles son."],
    ["Así que quédate tranquilita: cuentas conmigo cuando lo necesites, y tu confianza la voy a cuidar siempre, porque no sería capaz de lastimar al amor que me brinda tanta felicidad.",
     "Te amo muchísimo, mi hermosa niña, mi queridísima Valery. Te amo mucho, mi amorrrrrr. ❤️",
     "— Cristhian"]
  ];
  const T = { inicio: "Parece una hoja en blanco, ¿no? La escribí con jugo de limón. Pasa la velita despacio y el calor hará aparecer mis palabras.", pista: "Mueve la vela por donde todavía está en blanco, mi niña.", fin: "Ahí está todo, mi niña. Algunas cosas solo se ven con un poquito de calor, como lo que siento cuando estás cerca." };
  function ambiente(ov) {
    const son = new Audio(MUSICA); son.loop = true; son.volume = .35;
    if (!U.silencio()) son.play().catch(() => {});
    const iv = setInterval(() => { son.muted = U.silencio(); if (!U.silencio() && son.paused) son.play().catch(() => {}); }, 500);
    U.alCerrar(() => { clearInterval(iv); son.pause(); });
    const fondo = el("div", "d21-fondo");
    for (let i = 0; i < 45; i++) { const s = el("i", i < 30 ? "est" : "burbuja"); s.style.cssText = `left:${rnd(0, 100)}%;top:${rnd(0, 100)}%;animation-delay:-${rnd(0, 8)}s`; fondo.appendChild(s); }
    fondo.insertAdjacentHTML("beforeend", '<b class="mesa">🧪 ⚗️ 🍋 🔬 🧫</b>');
    ov.prepend(fondo);
  }
  FX.tintaD21 = function () {
    const ov = U.abrirCapa("d21", "Carta en tinta invisible"), decir = U.narrador(ov);
    const pista = setInterval(() => { if (Date.now() - ult > 15000 && !fin) { decir(T.pista); ult = Date.now(); } }, 500);
    U.alCerrar(() => clearInterval(pista));
    ambiente(ov);
    const hoja = el("div", "d21-hoja"), vela = el("div", "d21-vela", "🕯️"), meta = el("p", "d21-meta"), todo = el("button", "d20-btn d21-todo", "✨ Revelar todo");
    let palabras = [], pag = 0;
    const sig = el("button", "d20-btn d21-sig"); sig.type = "button"; sig.hidden = true;
    function escribeHoja() {
      hoja.textContent = ""; palabras = [];
      CARTA[pag].forEach(t => { const p = el("p"); t.split(" ").forEach(w => { const s = el("span"); s.textContent = w; p.append(s, " "); palabras.push(s); }); hoja.appendChild(p); });
    }
    escribeHoja();
    todo.type = "button"; todo.hidden = true; ov.append(meta, hoja, vela, todo, sig);
    let n = 0, ult = Date.now(), fin = false;
    let reloj = setTimeout(() => { todo.hidden = fin; }, 15000);
    function revela(s) { if (s.classList.contains("ve")) return; s.classList.add("ve"); n++; meta.textContent = "🔥 Hoja " + (pag + 1) + " de " + CARTA.length + " · " + Math.round(n / palabras.length * 100) + " %"; }
    function termina() {
      if (fin) return; fin = true; palabras.forEach((s, i) => setTimeout(() => revela(s), i * 12));
      todo.hidden = true; vela.hidden = true; clearTimeout(reloj); U.campanita(4);
      const ultima = pag === CARTA.length - 1;
      sig.textContent = ultima ? "💌 Leer otra vez" : "Siguiente hoja ▸"; sig.hidden = false;
      if (!ultima) return;
      decir(T.fin); U.arpegio();
      for (let i = 0; i < 24; i++) { const c = el("i", "d21-cora", i % 3 ? "♥" : "✦"); c.style.cssText = `left:${rnd(0, 100)}%;animation-delay:${rnd(0, 2)}s`; ov.appendChild(c); setTimeout(() => c.remove(), 8000); }
      try { localStorage.setItem(CLAVE, "1"); } catch (_) {}
    }
    sig.onclick = () => {
      pag = (pag + 1) % CARTA.length; n = 0; fin = false; ult = Date.now(); sig.hidden = true; vela.hidden = false; escribeHoja(); decir("");
      meta.textContent = "🔥 Hoja " + (pag + 1) + " de " + CARTA.length; reloj = setTimeout(() => { todo.hidden = fin; }, 15000);
    };
    function calienta(e) {
      if (fin) return;
      vela.style.left = e.clientX + "px"; vela.style.top = e.clientY + "px"; ult = Date.now();
      let nuevas = 0;
      palabras.forEach(s => { const r = s.getBoundingClientRect(); if (Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY) < 58) { if (!s.classList.contains("ve")) nuevas++; revela(s); } });
      if (nuevas && Math.random() < .2) U.campanita(2);
      if (n > palabras.length * .85) termina();
    }
    hoja.onpointerdown = hoja.onpointermove = calienta;
    todo.onclick = termina;
    decir(T.inicio); meta.textContent = "🔥 Hoja 1 de " + CARTA.length;
  };
  /* PARTE 2 · el frasco de estrellitas: tres orgullos y cuatro cositas más, con sus palabras */
  const ESTRELLAS = [
    ["Me llenas de orgullo", "Me llena de orgullo que nunca te dejas caer ante las adversidades que se presentan. Ves la forma de salir de ahí victoriosamente, y haces que me inspire a ser como tú, mi amor."],
    ["Tu forma de ser", "Me encanta tu forma de ser, la manera en como planeas varias cosas a la vez, y cómo ves otras soluciones cuando un problema no se puede solucionar de una manera."],
    ["Que me quieras de verdad", "Que me quieras de verdad es algo que me llena de felicidad, mi amor. Gracias por ser parte de mi vida y por dejarme entrar a la tuya."],
    ["El día que me animé", "Al principio fue difícil porque yo te veía como algo inalcanzable, pero decidí por primera vez ser fuerte y tomar la decisión más importante hasta ahora: hablarte siendo yo mismo."],
    ["El miedo que tenía", "Tenía miedo de que me rechaces por mi edad, por mi forma de ser o por como soy físicamente, pero me demostraste que todo eso te gusta de mí, y muchas cosas más que tal vez yo no sepa, y está bien."],
    ["Tus abrazos", "Me gusta todo de ti: tu sonrisa, tu mirada, tus labios, tus abrazos, esos que me tranquilizan cuando mi mundo está alterado. Llegas y haces que todo se tranquilice."],
    ["Mi inspiración", "Haces que mis temores desaparezcan y que tenga más seguridad en mí. Eres mi inspiración más fuerte y me inspiras a ser cada vez mejor. Y haces muchas cosas más, mi amor, que pronto descubrirás."],
    ["Por ser tú", "Estoy orgulloso de ti por ser tú misma siempre. Cuenta con mi apoyo cuando lo necesites, y gracias por tenerme esa confianza que no quiero perder."],
    ["Tu fuerza de voluntad", "A pesar de los problemas, poco a poco los entiendes y los vas sobrellevando. Esa fuerza de voluntad le gana a la mía, aunque tú no lo creas."]
  ];
  FX.frascoD21 = function () {
    const ov = U.abrirCapa("d21", "Frasco de estrellitas"), decir = U.narrador(ov);
    ambiente(ov);
    const meta = el("p", "d21-meta"), frasco = el("div", "d21-frasco", '<i class="tapa"></i>');
    let vistas = []; try { vistas = JSON.parse(localStorage.getItem("valery-d21-frasco") || "[]"); } catch (_) {}
    const cuenta = () => { meta.textContent = "⭐ " + vistas.length + " / " + ESTRELLAS.length + " estrellitas"; };
    const lugares = [[24, 80], [52, 84], [78, 77], [35, 61], [67, 58], [23, 40], [58, 34], [78, 30], [42, 18]];
    ESTRELLAS.forEach(([titulo, texto], i) => {
      const b = el("button", "d21-estrella" + (vistas.includes(i) ? " vista" : ""), "★"); b.type = "button"; b.setAttribute("aria-label", "Estrellita " + (i + 1));
      b.style.cssText = `left:${lugares[i][0]}%;top:${lugares[i][1]}%;animation-delay:-${i * .6}s`;
      b.onclick = () => {
        const c = el("div", "d21-papel", "<div><h3></h3><p></p></div>"), x = el("button", "d20-btn", "Guardar en mi corazón 💗"); x.type = "button";
        c.querySelector("h3").textContent = titulo; c.querySelector("p").textContent = texto; c.firstChild.appendChild(x); ov.appendChild(c); U.campanita(4); decir("");
        x.onclick = () => {
          c.remove(); b.classList.add("vista");
          if (!vistas.includes(i)) { vistas.push(i); try { localStorage.setItem("valery-d21-frasco", JSON.stringify(vistas)); } catch (_) {} }
          cuenta();
          if (vistas.length === ESTRELLAS.length) { frasco.classList.add("lleno"); U.arpegio(); decir("Ya abriste todas, mi amor. Gracias por ser parte de mi vida. ♥"); }
        };
      };
      frasco.appendChild(b);
    });
    ov.append(meta, frasco); cuenta(); decir("En este frasquito guardé lo que a veces no me sale decirte. Toca una estrellita, mi amor.");
  };

  /* PARTE 3 · avioncitos: ella lanza cómo se siente y vuelve uno con la respuesta */
  const ANIMOS = [
    ["😮‍💨 Cansada", ["Descansa, mi niña. Lo que hiciste hoy ya vale muchísimo, y mañana seguimos con calma.", "Cierra los ojitos un ratito. Ojalá pudiera darte ese abrazo que tranquiliza."]],
    ["😟 Preocupada", ["No tienes que resolver todo hoy. Cuéntame, que yo estoy para escucharte, mi amor.", "Tú siempre encuentras otra salida. Y mientras la buscas, aquí estoy a tu lado."]],
    ["😊 Feliz", ["¡Qué bonito! Cuéntame todo, que verte emocionada me hace feliz a mí también.", "Guarda esa sonrisa, que es de las cosas que más me gustan de ti."]],
    ["🥱 Con sueño", ["A dormir, mi bella niña. Que sueñes lindo, y si apareces conmigo, mejor.", "Taparte bien y descansar. Mañana te quiero igualito, o un poquito más."]]
  ];
  FX.avionD21 = function () {
    const ov = U.abrirCapa("d21 d21-cielo", "Avioncitos de papel"), decir = U.narrador(ov);
    ambiente(ov);
    const cielo = el("div", "d21-atardecer", '<b class="sol"></b>');
    for (let i = 0; i < 7; i++) { const c = el("i", "nube"); c.style.cssText = `top:${rnd(8, 55)}%;scale:${rnd(.5, 1.3)};animation-duration:${rnd(28, 60)}s;animation-delay:-${rnd(0, 50)}s`; cielo.appendChild(c); }
    for (let i = 0; i < 4; i++) { const c = el("i", "ave", "︿"); c.style.cssText = `top:${rnd(14, 38)}%;animation-delay:-${rnd(0, 18)}s`; cielo.appendChild(c); }
    cielo.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 400 100" preserveAspectRatio="none"><path fill="#5a2f63" d="M0 55Q80 10 170 50T400 35V100H0Z"/><path fill="#2a1942" d="M0 80Q100 45 210 76T400 66V100H0Z"/></svg>');
    ov.querySelector(".d21-fondo").after(cielo);
    const meta = el("p", "d21-meta", "✈️ ¿Cómo te sientes hoy?"), panel = el("div", "d21-animos");
    const usados = [0, 0, 0, 0]; let volando = false, total = 0;
    const vuela = (cls) => { const a = el("i", "d21-avion " + cls, '<svg viewBox="0 0 60 40"><path fill="#fff8ea" d="M0 16L60 0 36 40 26 26Z"/><path fill="#e7c9a0" d="M26 26L60 0 22 34Z"/></svg>'); ov.appendChild(a); setTimeout(() => a.remove(), 1900); };
    ANIMOS.forEach(([nombre, frases], i) => {
      const b = el("button", "d20-btn", nombre); b.type = "button";
      b.onclick = () => {
        if (volando) return; volando = true; vuela("va"); decir("Ahí va tu avioncito…"); U.tono(500, 0, .5, "sine", .05, 1100);
        U.esperar(ov, () => { vuela("vuelve"); decir("Mira, ya viene uno de regreso."); }, 1900);
        U.esperar(ov, () => {
          const c = el("div", "d21-papel", "<div><h3>Para mi niña</h3><p></p></div>"), x = el("button", "d20-btn", "Guardar 💗"); x.type = "button";
          c.querySelector("p").textContent = frases[usados[i]++ % frases.length]; c.firstChild.appendChild(x); ov.appendChild(c); U.campanita(4); decir("");
          x.onclick = () => { c.remove(); volando = false; meta.textContent = "✈️ " + (++total) + (total === 1 ? " avioncito" : " avioncitos") + " de ida y vuelta"; if (total === 4) { U.arpegio(); decir("Sea como sea que te sientas, siempre te va a volver un avioncito mío. ❤️"); } };
        }, 3600);
      };
      panel.appendChild(b);
    });
    const secreto = el("button", "d21-globo", "🎈"); secreto.type = "button"; secreto.setAttribute("aria-label", "Un globo");
    secreto.onclick = () => { decir("Atrapaste el globito. Premio: te debo un abrazo de esos largos. 🤗"); U.campanita(5); secreto.remove(); };
    ov.append(meta, secreto, panel); decir("Elige cómo estás, mi amor, y lanza tu avioncito. Yo te mando uno de vuelta.");
  };

  /* PARTE 4 · la plantita paciente: se riega y crece etapa por etapa */
  const RIEGOS = [
    "Mira, ya salió un brotecito. Todo lo bonito empieza así, chiquito.",
    "No tienes que tener todo resuelto hoy, mi niña. Poco a poco también es avanzar.",
    "Has pasado días difíciles y aquí sigues. Eso es crecer, aunque no lo notes.",
    "Ten paciencia contigo, como la tienes con las personas que quieres.",
    "Si un día no puedes regarla, yo te ayudo. Para eso estoy, mi amor.",
    "Floreciste. Así te veo yo: hermosa, fuerte y siendo tú misma. ❤️"
  ];
  FX.plantaD21 = function () {
    const ov = U.abrirCapa("d21 d21-jar", "La plantita paciente"), decir = U.narrador(ov);
    ambiente(ov);
    const campo = el("div", "d21-campo", '<b class="solm"></b>');
    for (let i = 0; i < 8; i++) { const m = el("i", "mari", "🦋"); m.style.cssText = `left:${rnd(5, 90)}%;top:${rnd(12, 55)}%;animation-delay:-${rnd(0, 9)}s;font-size:${rnd(14, 26)}px`; if (i < 4) campo.appendChild(m); else { m.className = "petalo"; m.textContent = "🌸"; campo.appendChild(m); } }
    let flores = ""; for (let i = 0; i < 16; i++) flores += `<i class="flor" style="left:${i * 6.3 + rnd(0, 3)}%;bottom:${rnd(1, 9)}%;animation-delay:-${rnd(0, 3)}s">${["🌼", "🌷", "🌱"][i % 3]}</i>`;
    campo.insertAdjacentHTML("beforeend", '<svg class="lomas" viewBox="0 0 400 100" preserveAspectRatio="none"><path fill="#6fae6a" d="M0 45Q90 5 190 42T400 30V100H0Z"/><path fill="#3f7d52" d="M0 70Q110 40 230 68T400 58V100H0Z"/></svg>' + flores);
    ov.querySelector(".d21-fondo").after(campo);
    const hoja = (y, lado) => `<path fill="#4fbf6b" d="M100 ${y}q${lado * 45} -30 ${lado * 58} -4q${-lado * 25} 24 ${-lado * 58} 4Z"/>`;
    const petalos = [0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="100" cy="34" rx="13" ry="24" fill="#ff8fb3" transform="rotate(${a} 100 56)"/>`).join("");
    const planta = el("div", "d21-planta", `<svg viewBox="0 0 200 260"><g class="p p1"><path stroke="#3da35a" stroke-width="7" fill="none" d="M100 200V172"/>${hoja(174, 1)}${hoja(176, -1)}</g><g class="p p2"><path stroke="#3da35a" stroke-width="7" fill="none" d="M100 176V132"/>${hoja(142, 1)}</g><g class="p p3"><path stroke="#3da35a" stroke-width="7" fill="none" d="M100 134V96"/>${hoja(116, -1)}</g><g class="p p4"><path stroke="#3da35a" stroke-width="6" fill="none" d="M100 98V60"/>${hoja(88, 1)}</g><g class="p p5"><ellipse cx="100" cy="56" rx="14" ry="20" fill="#e96a95"/></g><g class="p p6">${petalos}<circle cx="100" cy="56" r="13" fill="#ffd45c"/></g><path fill="#c4673f" d="M52 200h96l-14 56H66Z"/><rect x="44" y="192" width="112" height="16" rx="6" fill="#dd7c4f"/></svg>`);
    const meta = el("p", "d21-meta"), regar = el("button", "d20-btn d21-regar", "💧 Regar");  regar.type = "button";
    let n = 0; try { n = Math.min(6, +localStorage.getItem("valery-d21-planta") || 0); } catch (_) {}
    const pinta = () => { planta.querySelectorAll(".p").forEach((g, i) => g.classList.toggle("on", i < n)); meta.textContent = "🌱 " + n + " de 6"; regar.textContent = n === 6 ? "🌰 Plantar de nuevo" : "💧 Regar"; };
    regar.onclick = () => {
      if (n === 6) { n = 0; pinta(); decir("Otra semillita. Vamos con calma, mi niña."); return; }
      regar.disabled = true;
      for (let i = 0; i < 14; i++) { const g = el("i", "d21-gota"); g.style.cssText = `left:${rnd(38, 62)}%;animation-delay:${i * .06}s`; ov.appendChild(g); setTimeout(() => g.remove(), 2000); }
      U.tono(700, 0, .3, "sine", .04, 300);
      U.esperar(ov, () => { n++; pinta(); decir(RIEGOS[n - 1]); U.campanita(3); regar.disabled = false; if (n === 6) U.arpegio(); try { localStorage.setItem("valery-d21-planta", n); } catch (_) {} }, 1100);
    };
    const bicho = el("button", "d21-mariquita", "🐞"); bicho.type = "button"; bicho.setAttribute("aria-label", "Una mariquita");
    bicho.onclick = () => { decir("Encontraste a la mariquita. Dicen que trae suerte, pero mi suerte fue encontrarte a ti. 🐞"); U.campanita(5); };
    ov.append(meta, planta, bicho, regar); pinta(); decir(n ? RIEGOS[n - 1] : "Esta semillita es como tú y yo, mi amor: crece con cariño y sin apuro. Riégala.");
  };

  /* PARTE 5 · el buzón para después: cartas «ábrela cuando…» */
  const BUZON = [
    ["📚", "antes de un examen", "Respira, mi niña. Tú has estudiado, y aunque algo no salga como esperas, tú siempre ves otra solución. Yo confío en ti con todo mi corazón. ¡Ánimos!"],
    ["🕊️", "si discutimos", "Mi amor, aunque estemos molestos, te sigo queriendo. Hablemos con calma cuando los dos queramos. No quiero ganar yo, quiero que estemos bien los dos."],
    ["🌙", "si no puedes dormir", "Deja los pendientes para mañana, mi bella niña. Piensa en algo bonito, como un abrazo de esos que tranquilizan, y descansa."],
    ["🫂", "si me extrañas", "Yo seguro también te estoy extrañando. Escríbeme sin pena, que saber de ti me alegra el día."],
    ["🌧️", "si tienes un mal día", "No tienes que ser fuerte todo el tiempo. Cuéntame o quédate calladita a mi lado, como te haga sentir mejor. Aquí estoy."]
  ];
  FX.buzonD21 = function () {
    const ov = U.abrirCapa("d21 d21-noche", "El buzón para después"), decir = U.narrador(ov);
    ambiente(ov);
    const cielo = el("div", "d21-luna", '<b class="lunab"></b><i class="fugaz"></i><b class="poste">📮</b>');
    for (let i = 0; i < 16; i++) { const l = el("i", "lucie"); l.style.cssText = `left:${rnd(0, 100)}%;top:${rnd(45, 95)}%;animation-delay:-${rnd(0, 6)}s`; cielo.appendChild(l); }
    ov.querySelector(".d21-fondo").after(cielo);
    let vistas = []; try { vistas = JSON.parse(localStorage.getItem("valery-d21-buzon") || "[]"); } catch (_) {}
    const meta = el("p", "d21-meta"), lista = el("div", "d21-sobres");
    const cuenta = () => { meta.textContent = "💌 " + vistas.length + " de " + BUZON.length + " cartas abiertas"; };
    BUZON.forEach(([icono, cuando, texto], i) => {
      const b = el("button", vistas.includes(i) ? "abierta" : "", `<span>${icono}</span> Ábrela ${cuando}`); b.type = "button"; b.style.animationDelay = i * .12 + "s";
      b.onclick = () => {
        const c = el("div", "d21-papel", "<div><h3></h3><p></p></div>"), x = el("button", "d20-btn", "Volver a guardarla 💗"); x.type = "button";
        c.querySelector("h3").textContent = icono + " Para " + (i === 1 ? "cuando discutamos" : "este momento"); c.querySelector("p").textContent = texto; c.firstChild.appendChild(x); ov.appendChild(c); U.campanita(4); decir("");
        x.onclick = () => {
          c.remove(); b.classList.add("abierta");
          if (!vistas.includes(i)) { vistas.push(i); try { localStorage.setItem("valery-d21-buzon", JSON.stringify(vistas)); } catch (_) {} }
          cuenta(); decir(vistas.length === BUZON.length ? "Ya las leíste todas, mi amor. Vuelve cuando las necesites, aquí se quedan. ❤️" : "La guardé otra vez para ti.");
        };
      };
      lista.appendChild(b);
    });
    const luna = el("button", "d21-tocaluna"); luna.type = "button"; luna.setAttribute("aria-label", "La luna");
    luna.onclick = () => { decir("Si miras la luna y yo también, estamos un poquito juntos. 🌙"); U.campanita(5); };
    ov.append(meta, luna, lista); cuenta(); decir("Estas cartas son para después, mi niña. Ábrela cuando la necesites.");
  };
  /* PARTE 6 · Kinger, despistado y tierno, y el cierre del día */
  const KINGER = ["¿Quién anda ahí? Ah, eres tú, Valery. ¡Qué bueno! …¿De qué estábamos hablando?", "Guardé algo importante y no recuerdo dónde. Ah, sí: en el corazón de Cristhian. Ahí estás tú.", "Yo me olvido de muchas cosas, pero cuando alguien quiere de verdad, eso no se olvida.", "Consejo de un rey: cuida a quien te tranquiliza cuando tu mundo está alterado. Y déjate cuidar también."];
  const VIS = "valery-d21-visitas", RINCONES = ["tintaD21", "frascoD21", "avionD21", "plantaD21", "buzonD21"];
  const visitas = () => { try { return JSON.parse(localStorage.getItem(VIS) || "[]"); } catch (_) { return []; } };
  RINCONES.forEach(k => { const f = FX[k]; FX[k] = function () { const v = visitas(); if (!v.includes(k)) { v.push(k); try { localStorage.setItem(VIS, JSON.stringify(v)); } catch (_) {} } return f.apply(this, arguments); }; });
  FX.kingerD21 = function () {
    const ov = U.abrirCapa("d21 d21-rey", "Kinger"), decir = U.narrador(ov);
    ambiente(ov);
    const sala = el("div", "d21-sala");
    for (let i = 0; i < 18; i++) { const p = el("i", "", ["♟️", "♜", "♛", "♥"][i % 4]); p.style.cssText = `left:${rnd(0, 94)}%;animation-delay:-${rnd(0, 12)}s;font-size:${rnd(18, 36)}px`; sala.appendChild(p); }
    ov.querySelector(".d21-fondo").after(sala);
    const n = visitas().length, rey = el("button", "d21-kinger", "♚<small>👀</small>"), meta = el("p", "d21-meta", "♟️ " + n + " de 5 rincones"), acc = el("div", "d21-acc");
    rey.type = "button"; rey.setAttribute("aria-label", "Kinger");
    let i = 0;
    const habla = () => { decir(KINGER[i++ % KINGER.length]); U.campanita(3); rey.classList.remove("salta"); void rey.offsetWidth; rey.classList.add("salta"); };
    rey.onclick = habla;
    const boton = (t, f) => { const b = el("button", "d20-btn", t); b.type = "button"; b.onclick = f; acc.appendChild(b); };
    boton("♚ Otra cosa, Kinger", habla);
    if (n >= 5) boton("✨ Ver el cierre", () => {
      const c = el("div", "d21-papel", '<div><img alt="" src="media/fotos/dia20-abrazo.jpg" onerror="this.remove()"><h3>Día 21 completo 💗</h3><p>Mi queridísima Valery, gracias por leer todo lo que quería compartir contigo. Estoy orgulloso de ti, me encanta que seas tú y te amo muchísimo, mi hermosa niña.</p></div>'), x = el("button", "d20-btn", "Guardar en mi corazón"); x.type = "button"; x.onclick = () => c.remove();
      c.firstChild.appendChild(x); ov.appendChild(c); U.arpegio(); decir("");
      for (let k = 0; k < 24; k++) { const h = el("i", "d21-cora", k % 3 ? "♥" : "✦"); h.style.cssText = `left:${rnd(0, 100)}%;animation-delay:${rnd(0, 2)}s`; ov.appendChild(h); setTimeout(() => h.remove(), 8000); }
    });
    ov.append(meta, rey, acc); habla();
  };
})();
