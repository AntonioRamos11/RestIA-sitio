/* Contenido de ventas: rellena {nombre}, {ciudad}, {detalle} y {app} en los
   guiones con los datos del vendedor (guardados en este dispositivo) y añade
   un botón «Copiar» a cada guion. */
(() => {
  'use strict';

  const CLAVE = 'restia-contenido-datos';
  const VACIOS = {
    nombre: '[tu nombre]',
    ciudad: '[tu ciudad]',
    detalle: '[lo que viste de su negocio]',
    app: '[app de reparto]',
  };
  const campos = [...document.querySelectorAll('[data-campo]')];
  const guiones = [...document.querySelectorAll('.guion pre')];
  guiones.forEach((pre) => { pre.dataset.original = pre.textContent; });

  let guardado = {};
  try { guardado = JSON.parse(localStorage.getItem(CLAVE) || '{}') || {}; } catch (_) { guardado = {}; }
  campos.forEach((c) => {
    if (typeof guardado[c.dataset.campo] === 'string') c.value = guardado[c.dataset.campo];
  });

  function pintar() {
    const datos = {};
    campos.forEach((c) => { datos[c.dataset.campo] = c.value.trim(); });
    guiones.forEach((pre) => {
      pre.textContent = pre.dataset.original.replace(/\{(\w+)\}/g, (m, k) => datos[k] || VACIOS[k] || m);
    });
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (_) { /* modo privado */ }
  }

  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch (_) {
      // Navegadores sin portapapeles moderno: selección temporal.
      const area = Object.assign(document.createElement('textarea'), { value: texto, readOnly: true });
      area.className = 'con-oculto';
      document.body.append(area);
      area.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (_) { ok = false; }
      area.remove();
      return ok;
    }
  }

  guiones.forEach((pre) => {
    const boton = Object.assign(document.createElement('button'), {
      type: 'button', className: 'boton principal con-copiar', textContent: 'Copiar',
    });
    boton.addEventListener('click', async () => {
      const ok = await copiar(pre.textContent);
      boton.textContent = ok ? '¡Copiado! ✓' : 'Selecciona y copia';
      boton.classList.toggle('copiado', ok);
      setTimeout(() => { boton.textContent = 'Copiar'; boton.classList.remove('copiado'); }, 1800);
    });
    pre.closest('.guion').querySelector('figcaption').append(boton);
  });

  campos.forEach((c) => c.addEventListener('input', pintar));
  pintar();
})();
