/* Registro de confirmaciones: además de abrir WhatsApp, guarda cada confirmación
   en la hoja de Google "Confirmaciones web" (no cambia nada de lo que ve el invitado). */
(function () {
  var URL_REGISTRO = "https://script.google.com/macros/s/AKfycbxcOAiNZHZrkMETfp845ck4_4e2Kyr6evyF96W2ngq8IA_-b4oWVyjnPqwPBuGJjAnG/exec";
  var form = document.getElementById("formulario");
  if (!form) return;
  form.addEventListener("submit", function () {
    try {
      var inv = (window.UTIL && window.UTIL.invitado) || {};
      var g = Array.prototype.map.call(document.querySelectorAll("#form-invitados .inv"), function (c) {
        var r = c.querySelector("input[type=radio]:checked");
        return { nombre: c.querySelector("[name=nombre]").value.trim(), asiste: r ? r.value : "", restriccion: c.querySelector("[name=restriccion]").value.trim() };
      });
      var conNombre = g.filter(function (x) { return x.nombre; });
      /* solo si el formulario está completo (igual que la validación del sitio) */
      if (!conNombre.length || !g[0].nombre || !g[0].asiste || g.some(function (x) { return (x.nombre || x.asiste || x.restriccion) && (!x.nombre || !x.asiste); })) return;
      var codigo = location.search.replace(/^\?/, "").split("&").filter(function (x) { return x && !/^(embebido|f)=/.test(x); })[0] || "";
      var p = new URLSearchParams();
      p.append("codigo", decodeURIComponent(codigo));
      p.append("invitacion", inv.nombre || "");
      p.append("cupo", inv.invitados || "");
      p.append("asisten", conNombre.filter(function (x) { return x.asiste === "si"; }).length);
      p.append("detalle", conNombre.map(function (x) { return x.nombre + " - " + (x.asiste === "si" ? "Sí" : "No") + (x.restriccion ? " - " + x.restriccion : ""); }).join(" | "));
      if (navigator.sendBeacon) navigator.sendBeacon(URL_REGISTRO, p);
      else fetch(URL_REGISTRO, { method: "POST", mode: "no-cors", body: p });
    } catch (e) {}
  });
})();
