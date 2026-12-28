/* Portada de RestIA — simulación de la tienda en línea (celular → tablet)
   y el enlace de ejemplo. Todo es local: no se envía ningún pedido. */
(() => {
  'use strict';

  /* ── Enlace de ejemplo: "Tacos Don Pepe" → tacos-don-pepe ── */
  const nombre = document.getElementById('tienda-nombre');
  const slug = document.getElementById('tienda-slug');
  if (nombre && slug) {
    nombre.addEventListener('input', () => {
      const s = nombre.value.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
      slug.textContent = s || 'tu-restaurante';
    });
  }

  const raiz = document.getElementById('prueba');
  if (!raiz) return;
  const $ = (sel) => raiz.querySelector(sel);
  const $$ = (sel) => [...raiz.querySelectorAll(sel)];

  raiz.classList.add('con-js');
  $('.prueba-escena').hidden = false;

  const CATEGORIAS = [
    { id: 'bebidas', nombre: 'Bebidas' },
    { id: 'comida', nombre: 'Desayunos' },
    { id: 'postres', nombre: 'Postres' },
  ];
  const CARTA = [
    { id: 1, cat: 'bebidas', icono: '☕', nombre: 'Latte', precio: 55, nota: 'Leche entera o de avena' },
    { id: 2, cat: 'bebidas', icono: '🥤', nombre: 'Frappé de moka', precio: 68, nota: 'El favorito de la casa' },
    { id: 3, cat: 'bebidas', icono: '🍵', nombre: 'Chai latte', precio: 58, nota: 'Especiado, caliente o frío' },
    { id: 4, cat: 'comida', icono: '🍳', nombre: 'Chilaquiles verdes', precio: 95, nota: 'Con huevo o pollo' },
    { id: 5, cat: 'comida', icono: '🥯', nombre: 'Bagel de salmón', precio: 110, nota: 'Queso crema y alcaparras' },
    { id: 6, cat: 'comida', icono: '🥪', nombre: 'Molletes', precio: 72, nota: 'Con pico de gallo' },
    { id: 7, cat: 'postres', icono: '🍰', nombre: 'Pastel de zanahoria', precio: 60, nota: 'Rebanada generosa' },
    { id: 8, cat: 'postres', icono: '🍪', nombre: 'Galleta de chispas', precio: 28, nota: 'Recién horneada' },
  ];
  const dinero = (n) => '$' + n.toLocaleString('es-MX');
  /* En pantallas angostas el celular y la tablet van uno sobre otro:
     lleva la vista a donde está pasando la acción. */
  const angosta = window.matchMedia('(max-width: 900px)');
  const mostrar = (sel) => {
    if (angosta.matches) $(sel).scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  let catActual = 'bebidas';
  let carrito = new Map(); // id → cantidad
  let vendido = 1865;
  let timbre = null;
  let reloj = null;
  let segundos = 0;

  const el = {
    cats: $('.prueba-cats'),
    platillos: $('.prueba-platillos'),
    carrito: $('.prueba-carrito'),
    carritoCuenta: $('.prueba-carrito-cuenta'),
    carritoTotal: $('.prueba-carrito-total'),
    lineas: $('.prueba-lineas'),
    total: $('.prueba-total b'),
    nombre: $('.prueba-campo input[type="text"]'),
    espera: $('.prueba-espera'),
    wa: $('.prueba-wa'),
    vacio: $('.prueba-tab-vacio'),
    alarma: $('.prueba-alarma'),
    alarmaQuien: $('.prueba-alarma-quien'),
    alarmaLineas: $('.prueba-alarma-lineas'),
    cocina: $('.prueba-cocina'),
    cocinaLineas: $('.prueba-cocina-lineas'),
    reloj: $('.prueba-reloj'),
    hecho: $('.prueba-hecho'),
    vendido: $('.prueba-vendido b'),
    fin: $('.prueba-fin'),
    flujo: $('.prueba-flujo'),
  };

  const nodo = (tag, props = {}, ...hijos) => {
    const n = Object.assign(document.createElement(tag), props);
    hijos.forEach((h) => n.append(h));
    return n;
  };

  function paso(n) {
    $$('.prueba-pasos li').forEach((li) => {
      const p = Number(li.dataset.paso);
      li.classList.toggle('hecho', p < n);
      li.classList.toggle('actual', p === n);
    });
  }

  function vista(nombreVista) {
    $$('.prueba-vista').forEach((v) => { v.hidden = v.dataset.vista !== nombreVista; });
  }

  const cuenta = () => [...carrito.values()].reduce((a, b) => a + b, 0);
  const total = () => [...carrito].reduce((a, [id, c]) => a + CARTA.find((p) => p.id === id).precio * c, 0);
  const renglones = () => [...carrito].map(([id, c]) => {
    const p = CARTA.find((x) => x.id === id);
    return { ...p, cantidad: c };
  });

  function pintarCats() {
    el.cats.replaceChildren(...CATEGORIAS.map((c) => {
      const b = nodo('button', { type: 'button', textContent: c.nombre, className: 'prueba-cat' });
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(c.id === catActual));
      b.addEventListener('click', () => { catActual = c.id; pintarCats(); pintarCarta(); });
      return b;
    }));
  }

  function pintarCarta() {
    el.platillos.replaceChildren(...CARTA.filter((p) => p.cat === catActual).map((p) => {
      const c = carrito.get(p.id) || 0;
      const boton = nodo('button', {
        type: 'button', className: 'prueba-mas',
        textContent: c ? `${c} ✓` : '+',
      });
      boton.setAttribute('aria-label', `Agregar ${p.nombre}`);
      if (c) boton.classList.add('con');
      boton.addEventListener('click', () => {
        carrito.set(p.id, c + 1);
        pintarCarta();
        pintarCarrito(true);
      });
      return nodo('li', {},
        nodo('span', { className: 'prueba-icono', textContent: p.icono }),
        nodo('span', { className: 'prueba-plat' },
          nodo('b', { textContent: p.nombre }),
          nodo('small', { textContent: p.nota }),
          nodo('span', { className: 'prueba-precio', textContent: dinero(p.precio) })),
        boton);
    }));
  }

  function pintarCarrito(rebote) {
    const n = cuenta();
    el.carrito.hidden = n === 0;
    el.carritoCuenta.textContent = n;
    el.carritoTotal.textContent = dinero(total());
    if (rebote) {
      el.carrito.classList.remove('rebote');
      void el.carrito.offsetWidth;
      el.carrito.classList.add('rebote');
    }
  }

  function pintarPago() {
    el.lineas.replaceChildren(...renglones().map((r) => {
      const menos = nodo('button', { type: 'button', textContent: '−', className: 'prueba-menos' });
      menos.setAttribute('aria-label', `Quitar un ${r.nombre}`);
      menos.addEventListener('click', () => {
        if (r.cantidad > 1) carrito.set(r.id, r.cantidad - 1); else carrito.delete(r.id);
        if (!carrito.size) { volverACarta(); return; }
        pintarPago();
      });
      return nodo('li', {}, menos, nodo('span', { textContent: `${r.cantidad}× ${r.nombre}` }),
        nodo('b', { textContent: dinero(r.precio * r.cantidad) }));
    }));
    el.total.textContent = dinero(total());
  }

  function volverACarta() {
    vista('carta');
    paso(1);
    pintarCarta();
    pintarCarrito(false);
  }

  /* Dos tonos cortos, solo tras un toque del visitante (no hay autoplay). */
  let audio = null;
  function tono() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      [0, 0.22].forEach((t) => {
        const o = audio.createOscillator();
        const g = audio.createGain();
        o.frequency.value = t ? 1046 : 784;
        g.gain.setValueAtTime(0.0001, audio.currentTime + t);
        g.gain.exponentialRampToValueAtTime(0.12, audio.currentTime + t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + t + 0.18);
        o.connect(g).connect(audio.destination);
        o.start(audio.currentTime + t);
        o.stop(audio.currentTime + t + 0.2);
      });
    } catch (_) { /* sin audio: la alarma visual basta */ }
  }

  function etapa(nombreEtapa) {
    const orden = ['recibido', 'preparando', 'listo'];
    const i = orden.indexOf(nombreEtapa);
    $$('.prueba-linea-tiempo li').forEach((li) => {
      const j = orden.indexOf(li.dataset.etapa);
      li.classList.toggle('hecho', j <= i);
    });
  }

  function hacerPedido() {
    const quien = (el.nombre.value.trim() || 'Ana').slice(0, 20);
    const enLinea = $('input[name="prueba-pago"]:checked').value === 'linea';
    vista('seguimiento');
    etapa('recibido');
    el.espera.textContent = 'Esperando a que el restaurante lo atienda…';
    el.wa.hidden = true;
    paso(3);

    el.flujo.classList.add('activo');
    setTimeout(() => {
      el.flujo.classList.remove('activo');
      el.vacio.hidden = true;
      el.alarma.hidden = false;
      el.alarmaQuien.textContent = `${quien} · para recoger · ${enLinea ? 'pagado en línea' : 'paga al recoger'} · ${dinero(total())}`;
      el.alarmaLineas.replaceChildren(...renglones().map((r) => nodo('li', { textContent: `${r.cantidad}× ${r.nombre}` })));
      tono();
      mostrar('.prueba-tab');
      let veces = 0;
      timbre = setInterval(() => { if (++veces > 4) clearInterval(timbre); else tono(); }, 2200);
    }, 900);
  }

  function atender() {
    clearInterval(timbre);
    el.alarma.hidden = true;
    el.cocina.hidden = false;
    el.cocinaLineas.replaceChildren(...renglones().map((r) => nodo('li', { textContent: `${r.cantidad}× ${r.nombre}` })));
    segundos = 0;
    el.reloj.textContent = '0:00';
    reloj = setInterval(() => {
      segundos += 1;
      el.reloj.textContent = `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
    }, 1000);
    etapa('preparando');
    el.espera.textContent = 'Listo en unos 10–15 min';
    paso(4);
  }

  function listo() {
    clearInterval(reloj);
    const quien = (el.nombre.value.trim() || 'Ana').slice(0, 20);
    el.cocina.hidden = true;
    el.hecho.hidden = false;
    vendido += total();
    el.vendido.textContent = dinero(vendido);
    el.vendido.classList.add('sube');
    etapa('listo');
    el.espera.textContent = 'Pasa por él cuando quieras.';
    el.wa.querySelector('p').textContent = `¡Hola, ${quien}! Tu pedido W-27 ya está listo para recoger 🛍️ ¡Gracias por pedir en Café La Esquina!`;
    el.wa.hidden = false;
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
    paso(5);
    el.fin.hidden = false;
    mostrar('.prueba-cel');
  }

  function reiniciar() {
    clearInterval(timbre);
    clearInterval(reloj);
    carrito = new Map();
    catActual = 'bebidas';
    el.alarma.hidden = true;
    el.cocina.hidden = true;
    el.hecho.hidden = true;
    el.vacio.hidden = false;
    el.fin.hidden = true;
    el.vendido.classList.remove('sube');
    pintarCats();
    volverACarta();
    $('.prueba-cel').scrollIntoView({ block: 'center', behavior: 'smooth' });
  }

  el.carrito.addEventListener('click', () => { vista('pago'); paso(2); pintarPago(); });
  $('.prueba-atras').addEventListener('click', volverACarta);
  $('.prueba-pedir').addEventListener('click', hacerPedido);
  $('.prueba-atender').addEventListener('click', atender);
  $('.prueba-listo').addEventListener('click', listo);
  $('.prueba-repetir').addEventListener('click', reiniciar);

  pintarCats();
  volverACarta();
})();

/* Tienda real en vivo: lee la carta pública de restia-prueba (mismo origen,
   la misma API que usa la tienda) y la muestra en un celular. Solo lectura:
   para pedir, el visitante abre la tienda real. Se carga al acercarse y se
   refresca cada minuto mientras está a la vista. */
(() => {
  'use strict';

  const raiz = document.getElementById('tienda-real');
  if (!raiz || !window.fetch) return;
  const LOCAL = 'restia-prueba';
  const URL_TIENDA = `https://restia.download/tienda/${LOCAL}`;
  const $ = (sel) => raiz.querySelector(sel);
  const el = {
    insignia: $('.vivo-insignia'),
    insigniaTexto: $('.vivo-estado-texto'),
    nombre: $('.vivo-nombre'),
    cabEstado: $('.vivo-cab-estado'),
    buscar: $('.vivo-buscar'),
    cats: $('.vivo-cats'),
    lista: $('.vivo-lista'),
    vacio: $('.vivo-vacio'),
    cuenta: $('.vivo-cuenta'),
    hora: $('.vivo-hora'),
  };

  // Mismos íconos que la tienda cuando el platillo no tiene foto.
  const ICONOS = [
    [/hamburg|burger/, '🍔'], [/pizza/, '🍕'], [/taco|quesadill|burrito|gringa/, '🌮'],
    [/alita|boneless|pollo|tender|nugget/, '🍗'], [/papa|frita|entrada|snack|nacho|botana/, '🍟'],
    [/ensalad|bowl|saludable|veggie/, '🥗'], [/desayun|huevo|chilaquil|hotcake/, '🍳'],
    [/cafe|capuch|latte|espresso|americano/, '☕'], [/\btes?\b|matcha|tisana/, '🍵'],
    [/bebida|refresco|agua|jugo|limonad|soda|malteada|smoothie|frappe|licuado|horchata/, '🥤'],
    [/postre|pastel|flan|helado|nieve|dulce|galleta|\bpan\b|brownie|churro/, '🍰'],
    [/combo|paquete|promo/, '🍱'], [/hot ?dog|jocho/, '🌭'], [/sandw|torta|baguette/, '🥪'],
  ];
  const normalizar = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const icono = (...textos) => {
    for (const t of textos) {
      const n = ` ${normalizar(t)} `;
      for (const [re, ic] of ICONOS) if (re.test(n)) return ic;
    }
    return '🍽️';
  };
  const dinero = (n) => '$' + Number(n).toLocaleString('es-MX', { maximumFractionDigits: 2 });
  const nodo = (tag, props = {}, ...hijos) => {
    const n = Object.assign(document.createElement(tag), props);
    hijos.forEach((h) => n.append(h));
    return n;
  };

  let platillos = [];
  let catActual = '';
  let temporizador = null;
  let visible = false;

  function estado(clase, texto, cabecera) {
    el.insignia.dataset.vivoEstado = clase;
    el.insigniaTexto.textContent = texto;
    el.cabEstado.textContent = cabecera;
  }

  function pintarHora() {
    el.hora.textContent = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
  }

  function pintarCats() {
    const cats = [...new Set(platillos.map((p) => p.categoria || 'Otros'))];
    const todas = [''].concat(cats);
    el.cats.replaceChildren(...todas.map((c) => {
      const b = nodo('button', { type: 'button', className: 'prueba-cat', textContent: c ? `${icono(c)} ${c}` : 'Todo' });
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(c === catActual));
      b.addEventListener('click', () => { catActual = c; pintarCats(); pintarLista(); });
      return b;
    }));
  }

  function pintarLista() {
    const q = normalizar(el.buscar.value.trim());
    const lista = platillos.filter((p) => (!catActual || (p.categoria || 'Otros') === catActual)
      && (!q || normalizar(`${p.nombre} ${p.descripcion} ${p.categoria}`).includes(q)));
    el.vacio.hidden = lista.length > 0 || !platillos.length;
    el.lista.replaceChildren(...lista.slice(0, 40).map((p) => {
      let imagen;
      if (typeof p.foto === 'string' && p.foto.startsWith('/tienda/')) {
        imagen = nodo('img', { src: p.foto, alt: '', loading: 'lazy', decoding: 'async', className: 'vivo-foto' });
      } else {
        imagen = nodo('span', { className: 'prueba-icono', textContent: icono(p.categoria, p.nombre) });
        imagen.setAttribute('aria-hidden', 'true');
      }
      const pedir = nodo('a', { href: URL_TIENDA, target: '_blank', rel: 'noopener', className: 'vivo-pedir', textContent: 'Pedir ↗' });
      pedir.setAttribute('aria-label', `Pedir ${p.nombre} en la tienda real`);
      return nodo('li', {}, imagen,
        nodo('span', { className: 'prueba-plat' },
          nodo('b', { textContent: p.nombre }),
          p.descripcion ? nodo('small', { textContent: p.descripcion }) : '',
          nodo('span', { className: 'prueba-precio', textContent: dinero(p.precio) })),
        pedir);
    }));
  }

  async function cargar() {
    pintarHora();
    try {
      const r = await fetch(`/tienda/api/${LOCAL}/carta`, { cache: 'no-store', credentials: 'omit' });
      if (!r.ok) throw new Error(String(r.status));
      const carta = await r.json();
      // Los platillos de prueba interna no le dicen nada a un visitante.
      platillos = (carta.platillos || []).filter((p) => p && p.nombre && !/\bprueba\b/i.test(p.nombre));
      if (carta.restaurante) el.nombre.textContent = carta.restaurante;
      if (carta.abierta && !carta.desconectada) {
        estado('abierta', 'En vivo · abierta ahora', '● Abierta · pide para recoger');
      } else if (carta.desconectada) {
        estado('cerrada', 'En vivo · cerrada ahora',
          'Cerrada ahora: la tablet del local está apagada, así que no acepta pedidos que nadie vería.');
      } else {
        estado('cerrada', 'En vivo · cerrada ahora', carta.mensaje || 'Cerrada en este momento.');
      }
      el.cuenta.textContent = platillos.length;
      if (catActual && !platillos.some((p) => (p.categoria || 'Otros') === catActual)) catActual = '';
      pintarCats();
      pintarLista();
    } catch (_) {
      estado('error', 'Sin conexión con la tienda', 'No pudimos cargar la carta en este momento.');
    }
  }

  function programar() {
    clearInterval(temporizador);
    temporizador = null;
    if (visible && !document.hidden) temporizador = setInterval(cargar, 60000);
  }

  el.buscar.addEventListener('input', pintarLista);
  document.addEventListener('visibilitychange', programar);

  let cargada = false;
  const alVer = (entradas) => {
    visible = entradas.some((e) => e.isIntersecting);
    if (visible && !cargada) { cargada = true; cargar(); }
    programar();
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(alVer, { rootMargin: '300px' }).observe(raiz);
  } else {
    alVer([{ isIntersecting: true }]);
  }
})();
