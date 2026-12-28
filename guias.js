// Guías y tutoriales: el avance se guarda en este navegador (localStorage).
// No se manda a ningún servidor. Sin JavaScript la página se lee igual.
(function () {
  "use strict";

  var CLAVE = "restia-guias-v1";
  var guias = Array.prototype.slice.call(document.querySelectorAll("[data-guia]"));
  if (!guias.length) return;

  function leer() {
    try {
      var v = JSON.parse(localStorage.getItem(CLAVE) || "{}");
      return v && typeof v === "object" ? v : {};
    } catch (e) {
      return {};
    }
  }

  function guardar(estado) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(estado));
    } catch (e) {
      /* modo privado o sin espacio: el avance solo dura esta visita */
    }
  }

  var estado = leer();

  function pintar() {
    var listos = 0;
    var siguiente = null;
    guias.forEach(function (g) {
      var hecho = !!estado[g.getAttribute("data-guia")];
      g.classList.toggle("guia-hecha", hecho);
      var caja = g.querySelector(".guia-listo input");
      if (caja) caja.checked = hecho;
      if (hecho) listos++;
      else if (!siguiente) siguiente = g;
    });

    var total = guias.length;
    var resumen = document.getElementById("guias-resumen");
    if (resumen) {
      resumen.textContent = listos === total
        ? "¡Terminaste la ruta! " + total + " de " + total + " tutoriales listos."
        : listos + " de " + total + " tutoriales listos";
    }
    var relleno = document.getElementById("guias-relleno");
    if (relleno) relleno.style.width = Math.round((listos / total) * 100) + "%";

    Array.prototype.forEach.call(document.querySelectorAll("[data-etapa]"), function (etapa) {
      var propias = etapa.querySelectorAll("[data-guia]");
      var hechas = etapa.querySelectorAll(".guia-hecha").length;
      var marca = etapa.querySelector("[data-avance-etapa]");
      if (marca) marca.textContent = hechas + "/" + propias.length;
      etapa.classList.toggle("guias-etapa-hecha", hechas === propias.length);
    });

    var boton = document.getElementById("guias-siguiente");
    if (boton) {
      if (siguiente) {
        boton.setAttribute("href", "#" + siguiente.id);
        boton.textContent = listos ? "Seguir donde me quedé" : "Empezar la ruta";
        boton.hidden = false;
      } else {
        boton.hidden = true;
      }
    }
  }

  guias.forEach(function (g) {
    if (!g.id) g.id = "guia-" + g.getAttribute("data-guia");
    var caja = g.querySelector(".guia-listo input");
    if (!caja) return;
    caja.addEventListener("change", function () {
      var id = g.getAttribute("data-guia");
      if (caja.checked) estado[id] = 1;
      else delete estado[id];
      guardar(estado);
      pintar();
      if (caja.checked) g.open = false;
    });
  });

  var boton = document.getElementById("guias-siguiente");
  if (boton) {
    boton.addEventListener("click", function () {
      var destino = document.querySelector(boton.getAttribute("href"));
      if (destino && destino.tagName === "DETAILS") destino.open = true;
    });
  }

  var reiniciar = document.getElementById("guias-reiniciar");
  if (reiniciar) {
    reiniciar.addEventListener("click", function () {
      if (!window.confirm("¿Borrar tu avance y empezar de cero?")) return;
      estado = {};
      guardar(estado);
      pintar();
    });
  }

  // Abrir el tutorial al que apunta la dirección (#guia-…).
  if (location.hash) {
    var objetivo = document.getElementById(location.hash.slice(1));
    if (objetivo && objetivo.tagName === "DETAILS") {
      objetivo.open = true;
      objetivo.scrollIntoView();
    }
  }

  pintar();
})();
