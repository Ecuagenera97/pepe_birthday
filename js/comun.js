/* Utilidades compartidas. No es necesario editar. */
(function () {
  var C = window.INVITACION || {};

  /* Quita tildes y símbolos: "Sr. José Portilla" -> "sr-jose-portilla" */
  function slug(t) {
    return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  /* Invitado según el link:
     1) link corto:  ?jose-portilla   o   ?c=jose-portilla   -> se busca en invitados.js
     2) link largo:  ?nombre=Sr.+Juan+Pérez+y+Sra&invitados=2
     Devuelve { codigo, nombre, invitados } (vacío si el link no trae invitado). */
  function invitado() {
    var r = { codigo: "", nombre: "", invitados: 0 };
    try {
      var q = location.search.replace(/^\?/, ""), p = new URLSearchParams(q);
      var cod = p.get("c") || p.get("codigo") || "";
      if (!cod) q.split("&").some(function (x) { if (x && x.indexOf("=") < 0) { cod = decodeURIComponent(x); return true; } });
      cod = slug(cod);
      if (cod) {
        var lista = window.INVITADOS || [];
        for (var i = 0; i < lista.length; i++) {
          if (slug(lista[i].codigo) === cod) {
            r = { codigo: cod, nombre: String(lista[i].nombre || "").trim(), invitados: parseInt(lista[i].invitados, 10) || 0 };
            break;
          }
        }
      }
      if (!r.nombre) r.nombre = (p.get("nombre") || p.get("n") || "").replace(/\s+/g, " ").trim().slice(0, 120);
      if (!r.invitados) r.invitados = parseInt(p.get("invitados") || p.get("i"), 10) || 0;
      if (!r.codigo && cod) r.codigo = cod;
    } catch (e) {}
    return r;
  }

  /* Parte del link que identifica al invitado (para pasarla a las hojas aparte) */
  function consulta() { return location.search || ""; }

  function whatsapp(numero, mensaje) {
    return "https://wa.me/" + String(numero || "").replace(/\D/g, "") +
      "?text=" + encodeURIComponent(mensaje || "");
  }

  function reducido() {
    return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  var inv = invitado();
  window.UTIL = {
    C: C, slug: slug, invitado: inv, consulta: consulta, whatsapp: whatsapp, reducido: reducido,
    nombre: function () { return inv.nombre; }
  };
})();
