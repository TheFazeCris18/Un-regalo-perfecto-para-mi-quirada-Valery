/* Día 25: tarjeta para guardar */
(function () {
  "use strict";
  const FOTO = "media/fotos/dia24-5.jpg";
  const FRASE = "Mi niña, quédate con este ratito: aquí no hay apuro, solo yo queriéndote bonito, hoy y con calma, todos los días que vengan.";
  function tarjeta(btn) {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 1080; c.height = 1500;
      g.fillStyle = "#fff8ee"; g.fillRect(0, 0, 1080, 1500);
      const k = Math.max(960 / img.width, 960 / img.height);
      g.save(); g.beginPath(); g.rect(60, 60, 960, 960); g.clip(); g.drawImage(img, 540 - img.width * k / 2, 540 - img.height * k / 2, img.width * k, img.height * k); g.restore();
      g.fillStyle = "#4a2438"; g.textAlign = "center"; g.font = "bold italic 58px Georgia"; g.fillText("Feliz Navidad, mi amor", 540, 1120);
      g.font = "italic 38px Georgia"; let linea = "", y = 1200;
      FRASE.split(" ").forEach(p => { if (g.measureText(linea + p).width > 920) { g.fillText(linea, 540, y); y += 56; linea = ""; } linea += p + " "; });
      g.fillText(linea, 540, y); g.fillText("❤", 540, y + 80);
      c.toBlob(b => {
        const f = new File([b], "nuestra-navidad.png", { type: "image/png" });
        const baja = () => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); };
        if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(e => { if (e.name !== "AbortError") baja(); }); else baja();
        btn.textContent = "Guardar otra vez 🖼️";
      });
    };
    img.src = FOTO;
  }
  const boton = (texto, alTocar) => { const b = document.createElement("button"); b.type = "button"; b.className = "d25-btn"; b.textContent = texto; b.onclick = () => alTocar(b); return b; };
  new MutationObserver(() => {
    const titulo = document.querySelector(".d25-cont > .d25-titulo"); if (!titulo || titulo.dataset.listo) return; titulo.dataset.listo = "1";
    const cont = titulo.parentNode, fila = document.createElement("div"); fila.className = "det-fila"; cont.appendChild(fila);
    fila.appendChild(boton("Guardar nuestra tarjeta 🖼️", tarjeta));
  }).observe(document.body, { childList: true, subtree: true });
})();
