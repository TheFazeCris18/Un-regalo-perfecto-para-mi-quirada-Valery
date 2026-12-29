/* Luz volumétrica, bokeh y color de cine por encima de todas las escenas */
(function () {
  const capa = document.createElement("div"); capa.className = "cine";
  const col = ["#ffd59a", "#ff8fc7", "#c99bff", "#fff1d0"], az = (a, b) => a + Math.random() * (b - a);
  capa.innerHTML = '<div class="rayos"></div><div class="rayos dos"></div>' +
    Array.from({ length: 22 }, (_, i) => `<i style="left:${az(0, 100)}%;top:${az(0, 100)}%;--s:${az(12, 70)}px;--c:${col[i % 4]};animation-duration:${az(6, 13)}s;animation-delay:-${az(0, 9)}s"></i>`).join("") +
    '<div class="color"></div><div class="grano"></div>';
  document.body.appendChild(capa);
})();
