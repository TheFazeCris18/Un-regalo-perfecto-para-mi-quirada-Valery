/* =========================================================
   BASE DE ANIMACIONES (animaciones.js + animaciones.css)
   - Entrada escalonada de la portada, de las casillas y de cada ventana.
   - Ondas al tocar botones/casillas.
   - API para los próximos días:  AnimBase.reveal(el, i, opciones)
     y atributo  data-anim="up|fade|zoom|left|right"  (aparece al entrar en pantalla).
   - Respeta "reducir movimiento" del dispositivo.
   No modifica la lógica de app.js: solo observa lo que ya se dibuja.
   ========================================================= */
(function () {
  "use strict";
  var REDUCED = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var EASE = "cubic-bezier(.16,1,.3,1)";
  var FROM = {
    up:    { translate: "0 22px" },
    fade:  { translate: "0 0" },
    zoom:  { translate: "0 0", scale: ".86" },
    left:  { translate: "-26px 0" },
    right: { translate: "26px 0" }
  };

  /* Entrada suave de un elemento. i = posición en la cadena (para el escalonado). */
  function reveal(el, i, o) {
    if (REDUCED || !el || !el.animate) return;
    o = o || {}; i = i || 0;
    var from = Object.assign({ opacity: 0, filter: "blur(6px)" }, FROM[o.tipo || "up"]);
    var to = { opacity: 1, filter: "blur(0px)", translate: "0 0", scale: "1" };
    try {
      el.animate([from, to], { duration: o.dur || 700, delay: (o.delay || 0) + i * (o.step || 90), easing: EASE, fill: "backwards" });
    } catch (e) { /* navegador antiguo: se muestra sin animar */ }
  }
  function stagger(list, o) { Array.prototype.forEach.call(list, function (el, i) { reveal(el, i, o); }); }

  /* ---- 1. Portada: título, textos y calendario ---- */
  function intro() {
    stagger(document.querySelectorAll(".intro > *"), { step: 110, dur: 800 });
    var poster = document.querySelector(".poster-wrap");
    if (poster) reveal(poster, 3, { tipo: "zoom", dur: 1000 });
    stagger(document.querySelectorAll(".door-grid .door"), { tipo: "zoom", step: 28, delay: 500, dur: 600 });
    var foot = document.querySelector(".footer-note"); if (foot) reveal(foot, 0, { delay: 1100 });
  }

  /* ---- 2. Ventana de cada día: cabecera → contenido → escena ---- */
  function abrirVentana() {
    var m = document.querySelector(".gift-modal"); if (!m) return;
    var cab = m.querySelectorAll(".modal-topline, .gift-number, #modalTitle, .unlock-message, .countdown-panel");
    stagger(cab, { step: 70, dur: 600 });
    var delay = 70 * cab.length + 80;
    var cont = document.getElementById("giftContent");
    if (cont) stagger(cont.children, { step: 120, delay: delay, dur: 750 });
    /* los objetos de la escena “saltan” uno tras otro */
    var props = m.querySelectorAll(".scene-prop");
    Array.prototype.forEach.call(props, function (p, k) {
      if (REDUCED || !p.animate) return;
      p.animate([{ opacity: 0, scale: ".2", rotate: "-25deg" }, { opacity: 1, scale: "1.18", rotate: "6deg", offset: .7 }, { opacity: 1, scale: "1", rotate: "0deg" }],
        { duration: 900, delay: delay + 250 + k * 130, easing: EASE, fill: "backwards" });
    });
    var core = m.querySelector(".diorama-core");
    if (core && core.animate && !REDUCED) core.animate([{ opacity: 0, scale: ".5" }, { opacity: 1, scale: "1" }], { duration: 900, delay: delay, easing: EASE, fill: "backwards" });
    var bottom = m.querySelector(".modal-bottom"); if (bottom) reveal(bottom, 0, { delay: delay + 500 });
  }
  var backdrop = document.getElementById("modalBackdrop");
  if (backdrop && window.MutationObserver) {
    var antes = false;
    new MutationObserver(function () {
      var ahora = backdrop.classList.contains("is-visible");
      if (ahora && !antes) abrirVentana();
      antes = ahora;
    }).observe(backdrop, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---- 3. Onda de luz al tocar botones y casillas ---- */
  document.addEventListener("pointerdown", function (e) {
    if (REDUCED) return;
    var t = e.target.closest && e.target.closest("button, .door, [role=button]"); if (!t) return;
    var r = document.createElement("span"); r.className = "anim-onda";
    r.style.left = e.clientX + "px"; r.style.top = e.clientY + "px";
    r.addEventListener("animationend", function () { r.remove(); });
    document.body.appendChild(r);
  }, { passive: true });

  /* ---- 4. Para los próximos días: cualquier elemento con data-anim aparece al verse ---- */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (items) {
    items.forEach(function (it) {
      if (!it.isIntersecting) return;
      var el = it.target; io.unobserve(el);
      reveal(el, Number(el.dataset.animI || 0), { tipo: el.dataset.anim || "up" });
    });
  }, { threshold: .15 }) : null;
  function vigilar(raiz) {
    if (!io) return;
    (raiz.querySelectorAll ? raiz.querySelectorAll("[data-anim]:not([data-anim-ok])") : []).forEach(function (el) { el.setAttribute("data-anim-ok", ""); io.observe(el); });
  }
  if (window.MutationObserver) new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { vigilar(n); if (n.hasAttribute && n.hasAttribute("data-anim") && !n.hasAttribute("data-anim-ok")) { n.setAttribute("data-anim-ok", ""); io && io.observe(n); } } }); }); }).observe(document.body, { childList: true, subtree: true });
  vigilar(document);

  window.AnimBase = { reveal: reveal, stagger: stagger, reducido: REDUCED };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(intro, 30); });
  else setTimeout(intro, 30);
})();
