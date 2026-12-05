/* Generador de links de invitados (generador.html). No es necesario editar. */
(function () {
  var U = window.UTIL;
  function $(id) { return document.getElementById(id); }
  function toast(t) { var x = $("toast"); x.textContent = t; x.classList.add("ver"); clearTimeout(x._t); x._t = setTimeout(function () { x.classList.remove("ver"); }, 1800); }
  function copiar(t, aviso) {
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast(aviso || "Copiado ✓"); }, function () { prompt("Copia:", t); });
    else prompt("Copia:", t);
  }

  /* dirección pública de la invitación */
  var base = $("base");
  var auto = location.protocol.indexOf("http") === 0 ? location.href.replace(/[^/]*([?#].*)?$/, "") : "";
  base.value = auto || "https://ecuagenera97.github.io/pepe_birthday/";
  $("aviso-local").hidden = !!auto;
  function raiz() { var b = base.value.trim(); return b && b.slice(-1) !== "/" ? b + "/" : b; }
  function link(codigo) { return raiz() + "?" + codigo; }

  var msj = $("mensaje");
  msj.value = "Estimado(a) {nombre}:\nCon mucho cariño le compartimos la invitación para celebrar los 60 años de Pepe Portilla. Ábrala aquí 👇\n{link}";
  function mensaje(nombre, l) { return msj.value.replace(/\{nombre\}/g, nombre).replace(/\{link\}/g, l); }

  /* "Sra. Betsy pORTILLA Y FAMILIA" -> "Sra. Betsy Portilla y Flia." */
  var chicas = { y: 1, e: 1, de: 1, del: 1, la: 1, las: 1, los: 1, familia: 1 };
  function ordenar(nombre) {
    return String(nombre || "").replace(/\s+/g, " ").trim().split(" ").map(function (p, i) {
      var l = p.toLowerCase();
      if (i > 0 && /^(familia|flia)\.?$/.test(l)) return "Flia.";      /* "familia" va abreviado */
      if (i > 0 && chicas[l.replace(/[.,]/g, "")]) return l;
      return l.charAt(0).toUpperCase() + l.slice(1);
    }).join(" ");
  }
  /* código corto: "Sr. José Portilla y Flia." -> "jose-portilla" */
  var titulos = /^(sr|sra|srta|sres|dr|dra|ing|arq|lcdo|lcda|lic|ab|abg|econ|mgs|msc|phd|don|dona|familia|flia)$/;
  function codigo(nombre, usados) {
    var partes = U.slug(nombre).split("-");
    var corte = partes.indexOf("y"); if (corte > 0) partes = partes.slice(0, corte);
    partes = partes.filter(function (p) { return p && !titulos.test(p); });
    var c = partes.join("-") || "invitado", final = c, n = 2;
    while (usados[final]) final = c + "-" + (n++);
    usados[final] = 1; return final;
  }

  function fila(tbody, g) {
    var l = link(g.codigo), tr = document.createElement("tr");
    tr.innerHTML = "<td></td><td class='num'></td><td class='link'></td><td class='acc'></td>";
    tr.children[0].textContent = g.nombre; tr.children[1].textContent = g.invitados; tr.children[2].textContent = l;
    var b1 = document.createElement("button"); b1.className = "btn sec"; b1.type = "button"; b1.textContent = "Copiar link";
    b1.onclick = function () { copiar(l, "Link copiado ✓"); };
    var b2 = document.createElement("a"); b2.className = "btn"; b2.textContent = "WhatsApp"; b2.target = "_blank"; b2.rel = "noopener";
    b2.href = "https://wa.me/?text=" + encodeURIComponent(mensaje(g.nombre, l));
    var b3 = document.createElement("a"); b3.className = "btn sec"; b3.textContent = "Ver"; b3.target = "_blank"; b3.rel = "noopener"; b3.href = l;
    tr.children[3].append(b1, " ", b2, " ", b3);
    tbody.appendChild(tr);
  }

  function pintarActual() {
    var tb = $("tabla-actual").tBodies[0]; tb.innerHTML = "";
    var lista = window.INVITADOS || [];
    lista.forEach(function (g) { fila(tb, { codigo: g.codigo, nombre: g.nombre, invitados: g.invitados }); });
    $("vacio").hidden = lista.length > 0; $("tabla-actual").hidden = !lista.length;
  }
  pintarActual();
  base.addEventListener("input", pintarActual); msj.addEventListener("input", pintarActual);

  var nuevos = [];
  $("armar").addEventListener("click", function () {
    var usados = {};
    nuevos = $("lista").value.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) {
      var partes = s.split(/\t|;|,(?=\s*\d+\s*$)/).map(function (x) { return x.trim(); });
      var nombre = ordenar(partes[0]), cant = parseInt(partes[1], 10);
      return { nombre: nombre, invitados: cant > 0 ? cant : 1, codigo: codigo(nombre, usados) };
    }).filter(function (g) { return g.nombre && !/^nombre/i.test(g.nombre); });
    if (!nuevos.length) { toast("Pega primero la lista de invitados"); return; }
    var js = "window.INVITADOS = [\n" + nuevos.map(function (g) {
      return '  { codigo: "' + g.codigo + '", nombre: "' + g.nombre.replace(/"/g, "'") + '", invitados: ' + g.invitados + " },";
    }).join("\n") + "\n];";
    $("salida-js").textContent = js; $("salida-js").hidden = false;
    $("copiar-js").hidden = false; $("csv").hidden = false;
    var tb = $("tabla-nueva").tBodies[0]; tb.innerHTML = ""; nuevos.forEach(function (g) { fila(tb, g); }); $("tabla-nueva").hidden = false;
    toast(nuevos.length + " invitados listos");
  });
  $("copiar-js").addEventListener("click", function () { copiar($("salida-js").textContent, "Lista copiada: pégala en invitados.js ✓"); });
  $("csv").addEventListener("click", function () {
    var csv = "﻿" + ["Invitado;Personas;Link;Mensaje WhatsApp"].concat(nuevos.map(function (g) {
      var l = link(g.codigo);
      return [g.nombre, g.invitados, l, mensaje(g.nombre, l).replace(/\n/g, " ")].map(function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; }).join(";");
    })).join("\r\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "links-invitados.csv";
    document.body.appendChild(a); a.click(); a.remove();
  });
})();
