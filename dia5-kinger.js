/* =========================================================
   KINGER EN 3D (dia5-kinger.js + dia5-kinger.css)
   Cualquier invitado cuyo personaje sea Kinger (media/personajes/cameos/kinger.svg) deja de ser
   una “pastilla” plana: su cara sale de una placa con relieve, flota, se balancea en 3D,
   tiene un anillo de estrellitas que orbita, sombra en el suelo, sigue el puntero con
   perspectiva y, al tocarlo, da una vuelta doble con chispas (además de decir su frase).
   No cambia app.js: se engancha observando lo que ya se dibuja.
   ========================================================= */
(function () {
  "use strict";
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };

  function decorar(g) {
    if (g.hasAttribute("data-k3d")) return; g.setAttribute("data-k3d", "1"); g.classList.add("k3d");
    var img = g.querySelector(".scene-guest-avatar"), nombre = g.querySelector(".scene-guest-name");
    var tilt = el("span", "k3d-tilt"), fig = el("span", "k3d-fig"), av = el("span", "k3d-av"), placa = el("span", "k3d-placa"), orb = el("span", "k3d-orbita", '<i></i><i class="b"></i>');
    if (img) av.appendChild(img); if (nombre) placa.appendChild(nombre);
    fig.append(placa, orb, av); tilt.appendChild(fig);
    g.textContent = ""; g.append(el("span", "k3d-sombra"), tilt);
    // perspectiva: la figura mira hacia donde apuntas
    var st = g.closest(".diorama-stage");
    if (st) {
      st.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var r = g.getBoundingClientRect(), dx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * .28), dy = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * .3);
        dx = Math.max(-1, Math.min(1, dx)); dy = Math.max(-1, Math.min(1, dy));
        g.style.setProperty("--kx", (dx * 26).toFixed(1) + "deg"); g.style.setProperty("--ky", (-dy * 16).toFixed(1) + "deg");
      });
      st.addEventListener("pointerleave", function () { g.style.setProperty("--kx", "0deg"); g.style.setProperty("--ky", "0deg"); });
    }
    g.addEventListener("click", function () {
      fig.classList.remove("giro"); void fig.offsetWidth; fig.classList.add("giro");
      for (var i = 0; i < 12; i++) {
        var a = i / 12 * 6.283, d = 50 + Math.random() * 40, c = el("i", "k3d-chispa", i % 2 ? "✦" : "★");
        c.style.setProperty("--dx", Math.cos(a) * d + "px"); c.style.setProperty("--dy", Math.sin(a) * d * .8 - 10 + "px");
        c.addEventListener("animationend", function () { this.remove(); }); g.appendChild(c);
      }
    });
  }
  var pend = false;
  function buscar() {
    pend = false;
    Array.prototype.forEach.call(document.querySelectorAll(".scene-guest:not([data-k3d])"), function (g) {
      var img = g.querySelector(".scene-guest-avatar"); if (img && /kinger/i.test(img.getAttribute("src") || "")) decorar(g);
    });
  }
  function vigilar() { if (!pend) { pend = true; requestAnimationFrame(buscar); } }
  if (window.MutationObserver) new MutationObserver(vigilar).observe(document.body, { childList: true, subtree: true });
  vigilar();
})();
