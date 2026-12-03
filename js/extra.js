/* =====================================================================
   Hojas aparte: tamaño de la hoja, botón "Volver" y, según la página,
   el formulario de confirmación o los datos de la cuenta para copiar.
   ===================================================================== */
(function () {
  var U = window.UTIL, C = U.C;
  var embebido = /(^|[?&])embebido=1/.test(location.search);
  var hoja = document.getElementById("hoja");

  /* tamaño: hoja 9:16 que cabe en la pantalla */
  function medir() {
    var foco = document.activeElement;
    if (foco && /^(INPUT|TEXTAREA)$/.test(foco.tagName) && hoja.style.getPropertyValue("--lw")) return;  /* teclado abierto */
    var margenArriba = embebido ? 8 : 58, vw = window.innerWidth, vh = window.innerHeight;
    var h = Math.min(vh - margenArriba - 10, vw * 16 / 9);
    var w = Math.round(h * 9 / 16); h = Math.round(w * 16 / 9);
    hoja.style.setProperty("--lw", w + "px"); hoja.style.setProperty("--lh", h + "px");
    hoja.style.top = (margenArriba + (vh - margenArriba) / 2) + "px";
  }
  medir(); window.addEventListener("resize", medir);

  /* link de regreso a la invitación (mismo invitado, directo en la hoja de donde vino) */
  function linkInvitacion(pantalla) {
    var q = location.search.replace(/^\?/, "").split("&").filter(function (x) { return x && !/^(embebido|f)=/.test(x); }).join("&");
    return "index.html" + (q ? "?" + q : "") + "#pagina=" + pantalla;
  }
  var pantallaOrigen = document.body.getAttribute("data-vuelve") || "2";
  function volver() {
    if (embebido) { try { parent.postMessage("cerrar-extra", location.origin); return; } catch (e) {} }
    location.href = linkInvitacion(pantallaOrigen);
  }
  var btnVolver = document.getElementById("volver");
  if (btnVolver) {
    btnVolver.hidden = embebido;
    btnVolver.href = linkInvitacion(pantallaOrigen);
  }
  Array.prototype.forEach.call(document.querySelectorAll("[data-volver]"), function (b) {
    b.addEventListener("click", function (e) { e.preventDefault(); volver(); });
  });

  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt) x.textContent = txt; return x; }

  /* =================== Formulario de confirmación =================== */
  var form = document.getElementById("formulario");
  if (form) (function () {
    var cont = document.getElementById("form-invitados"), aviso = document.getElementById("form-aviso");
    var CC = C.confirmacion || {}, INV = U.invitado;
    var cant = INV.invitados || parseInt(CC.invitados, 10) || 2;
    cant = Math.max(1, Math.min(cant, CC.maxInvitados || 12));

    for (var k = 1; k <= cant; k++) {
      var c = el("div", "inv"); c.setAttribute("data-n", k);
      var t = el("p", "inv-tit", "Invitado " + k); if (k > 1) t.appendChild(el("em", "", "Opcional")); c.appendChild(t);
      var l1 = el("label", "campo", "Nombre y apellido" + (k === 1 ? " *" : ""));
      var i1 = el("input"); i1.type = "text"; i1.name = "nombre"; i1.autocomplete = k === 1 ? "name" : "off"; i1.setAttribute("autocapitalize", "words");
      l1.appendChild(i1); c.appendChild(l1);
      var d = el("div", "campo"); d.appendChild(el("span", "", "¿Asistirá a la celebración?" + (k === 1 ? " *" : "")));
      var op = el("div", "opciones");
      [["si", "Sí, allí estaré"], ["no", "No, no podré ir"]].forEach(function (o) {
        var lb = el("label"), r = el("input"); r.type = "radio"; r.name = "asiste" + k; r.value = o[0];
        lb.appendChild(r); lb.appendChild(document.createTextNode(o[1])); op.appendChild(lb);
      });
      d.appendChild(op); c.appendChild(d);
      var l3 = el("label", "campo", "¿Tiene alguna restricción alimentaria o alergia?");
      var i3 = el("input"); i3.type = "text"; i3.name = "restriccion"; i3.autocomplete = "off"; l3.appendChild(i3); c.appendChild(l3);
      cont.appendChild(c);
    }

    function leer() {
      return Array.prototype.map.call(cont.querySelectorAll(".inv"), function (c) {
        var r = c.querySelector('input[type="radio"]:checked');
        return { caja: c, nombre: c.querySelector('[name="nombre"]').value.trim(), asiste: r ? r.value : "", restriccion: c.querySelector('[name="restriccion"]').value.trim() };
      });
    }
    function limpiar(e) { var c = e.target.closest(".inv"); if (c) c.classList.remove("falta"); aviso.hidden = true; }
    cont.addEventListener("input", limpiar); cont.addEventListener("change", limpiar);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var datos = leer(), mal = null;
      datos.forEach(function (g, i) {
        var obligatorio = i === 0 || g.nombre || g.asiste || g.restriccion;
        if (obligatorio && (!g.nombre || !g.asiste)) { g.caja.classList.add("falta"); if (!mal) mal = g; }
      });
      if (mal) {
        aviso.textContent = !mal.nombre ? "Por favor escriba el nombre y apellido." : "Por favor indique si asistirá a la celebración.";
        aviso.hidden = false; mal.caja.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      var lineas = datos.filter(function (g) { return g.nombre; }).map(function (g, i) {
        return (i + 1) + ". " + g.nombre + " — " + (g.asiste === "si" ? "✅ Sí asistirá" : "❌ No podrá asistir") +
          (g.restriccion ? "\n   Restricción o alergia: " + g.restriccion : "");
      });
      var si = datos.filter(function (g) { return g.nombre && g.asiste === "si"; }).length;
      var texto = (CC.encabezado || "Hola ✨ confirmación de asistencia") +
        (INV.nombre ? "\nInvitación: " + INV.nombre + (INV.invitados ? " (" + INV.invitados + " personas)" : "") : "") +
        "\n\n" + lineas.join("\n") + "\n\nAsistirán: " + si + "\n¡Gracias!";
      var url = U.whatsapp(CC.whatsapp, texto);
      document.getElementById("form-wa").href = url;
      var listo = document.getElementById("form-listo"); listo.hidden = false;
      setTimeout(function () { listo.scrollIntoView({ behavior: "smooth", block: "end" }); }, 50);
      var w = null; try { w = window.open(url, "_blank"); } catch (er) {}
      if (w) { try { w.opener = null; } catch (er) {} } else { (embebido ? window.top : window).location.href = url; }
    });
  })();

  /* =================== Cuenta de una fundación =================== */
  var marcoAporte = document.getElementById("aporte");
  if (marcoAporte) (function () {
    var f = (location.search.match(/[?&]f=([a-z0-9-]+)/i) || [])[1] || "";
    var A = (C.aportes || {})[f] || (C.aportes || {}).esperanza;
    if (!A) return;
    document.title = A.titulo + " · Datos para su aporte";
    var img = document.getElementById("aporte-img"); img.src = A.imagen; img.alt = A.titulo + ": datos de la cuenta";
    var toast = document.getElementById("aviso-copia"), tTimer;
    function avisar(t) { toast.textContent = t; toast.classList.add("ver"); clearTimeout(tTimer); tTimer = setTimeout(function () { toast.classList.remove("ver"); }, 1800); }
    function copiar(texto, que, boton) {
      function ok() { avisar(que + " copiado ✓"); boton.classList.add("hecho"); setTimeout(function () { boton.classList.remove("hecho"); }, 900); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texto).then(ok, viejo); else viejo();
      function viejo() {
        var ta = el("textarea"); ta.value = texto; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) { avisar(texto); } ta.remove();
      }
    }
    (A.copiar || []).forEach(function (z) {
      var b = el("button", "copiar"); b.type = "button"; b.setAttribute("aria-label", "Copiar " + z.que.toLowerCase() + ": " + z.texto);
      b.style.left = z.left + "%"; b.style.top = z.top + "%"; b.style.width = z.width + "%"; b.style.height = z.height + "%";
      b.addEventListener("click", function () { copiar(z.texto, z.que, b); });
      marcoAporte.appendChild(b);
    });
  })();
})();
