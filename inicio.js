/* Portada de RestIA. Todo corre en el navegador y no envía pedidos:
   - tipo de negocio (personaliza la simulación, beneficios y WhatsApp);
   - simulación de la tienda en línea (celular → tablet → cocina → aviso);
   - calculadora de comisiones;
   - «Arma tu tienda» (vista previa con el nombre y platillos del visitante);
   - tienda real en vivo (lee la carta pública de restia-prueba).
   Los botones de venta llevan a WhatsApp con un mensaje según lo que hizo. */
(() => {
  'use strict';

  /* ════════ Utilidades compartidas ════════ */
  const WA = 'https://wa.me/526184458972?text=';
  const normalizar = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const aSlug = (t) => normalizar(t).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  const dinero = (n) => '$' + Number(n).toLocaleString('es-MX', { maximumFractionDigits: 2 });
  const nodo = (tag, props = {}, ...hijos) => {
    const n = Object.assign(document.createElement(tag), props);
    hijos.forEach((h) => n.append(h));
    return n;
  };
  // "texto con **negritas**" → nodos (nunca innerHTML).
  const conNegritas = (texto) => texto.split(/\*\*(.+?)\*\*/).map((t, i) => (i % 2 ? nodo('b', { textContent: t }) : t));

  const ICONOS = [
    [/hamburg|burger|smash/, '🍔'], [/pizza/, '🍕'], [/taco|quesadill|burrito|gringa|volcan/, '🌮'],
    [/alita|boneless|pollo|tender|nugget/, '🍗'], [/papa|frita|entrada|snack|nacho|botana|aros/, '🍟'],
    [/ensalad|bowl|saludable|veggie|guacamole/, '🥗'], [/desayun|huevo|chilaquil|hotcake|mollete/, '🍳'],
    [/cafe|capuch|latte|espresso|americano/, '☕'], [/\btes?\b|matcha|tisana|chai/, '🍵'],
    [/bebida|refresco|agua|jugo|limonad|soda|malteada|smoothie|frappe|licuado|horchata|jamaica/, '🥤'],
    [/postre|pastel|flan|helado|nieve|dulce|galleta|\bpan\b|brownie|churro|concha/, '🍰'],
    [/combo|paquete|promo/, '🍱'], [/hot ?dog|jocho/, '🌭'], [/sandw|torta|baguette|bagel/, '🥪'],
    [/sopa|caldo|pozole|ramen/, '🍜'], [/arrachera|carne|bistec|steak/, '🥩'], [/pescado|camaron|mariscos/, '🐟'],
    [/enchilada|mole|chile/, '🌶️'], [/queso/, '🧀'],
  ];
  const icono = (...textos) => {
    for (const t of textos) {
      const n = ` ${normalizar(t)} `;
      for (const [re, ic] of ICONOS) if (re.test(n)) return ic;
    }
    return '🍽️';
  };

  /* ════════ Tipos de negocio ════════ */
  const TIPOS = {
    cafeteria: {
      nombre: 'cafetería', tienda: 'Café La Esquina', slug: 'la-esquina',
      beneficios: ['Cobra al pedir y la barra prepara: **modo cafetería**.', 'Tamaños, leches y extras con un toque.', 'Sellos de cliente frecuente: **el décimo café, gratis**.'],
      cats: [['bebidas', 'Bebidas'], ['comida', 'Desayunos'], ['postres', 'Postres']],
      carta: [
        ['bebidas', '☕', 'Latte', 55, 'Leche entera o de avena'], ['bebidas', '🥤', 'Frappé de moka', 68, 'El favorito de la casa'],
        ['bebidas', '🍵', 'Chai latte', 58, 'Especiado, caliente o frío'], ['comida', '🍳', 'Chilaquiles verdes', 95, 'Con huevo o pollo'],
        ['comida', '🥯', 'Bagel de salmón', 110, 'Queso crema y alcaparras'], ['comida', '🥪', 'Molletes', 72, 'Con pico de gallo'],
        ['postres', '🍰', 'Pastel de zanahoria', 60, 'Rebanada generosa'], ['postres', '🍪', 'Galleta de chispas', 28, 'Recién horneada'],
      ],
    },
    taqueria: {
      nombre: 'taquería', tienda: 'Taquería El Güero', slug: 'el-guero',
      beneficios: ['Pedidos por pieza con extras: **"sin cebolla", "con todo"**.', 'Para llevar y por WhatsApp: **el pedido llega directo a la plancha**.', 'Corte de caja que **cuadra al centavo**.'],
      cats: [['tacos', 'Tacos'], ['ordenes', 'Especialidades'], ['bebidas', 'Bebidas']],
      carta: [
        ['tacos', '🌮', 'Taco al pastor', 18, 'Con piña, cebolla y cilantro'], ['tacos', '🌮', 'Taco de bistec', 22, 'A la plancha'],
        ['tacos', '🌮', 'Taco de suadero', 20, 'Suavecito, con salsa verde'], ['ordenes', '🧀', 'Gringa', 45, 'Harina, pastor y queso'],
        ['ordenes', '🌮', 'Quesadilla', 35, 'Queso Oaxaca'], ['ordenes', '🌮', 'Volcán', 28, 'Tostada con queso y carne'],
        ['bebidas', '🥤', 'Agua de horchata', 30, 'Medio litro'], ['bebidas', '🥤', 'Refresco', 25, 'De vidrio'],
      ],
    },
    restaurante: {
      nombre: 'restaurante', tienda: 'La Cocina de Rosa', slug: 'la-cocina-de-rosa',
      beneficios: ['Mesas, **meseros con su teléfono** y cuentas divididas.', 'La cocina ve cada comanda **con su tiempo**.', 'Reservas con **recordatorio por WhatsApp**.'],
      cats: [['entradas', 'Entradas'], ['fuertes', 'Platos fuertes'], ['bebidas', 'Bebidas']],
      carta: [
        ['entradas', '🥗', 'Guacamole', 85, 'Con totopos recién hechos'], ['entradas', '🍜', 'Sopa de tortilla', 70, 'Con aguacate y chicharrón'],
        ['entradas', '🧀', 'Queso fundido', 95, 'Con chorizo'], ['fuertes', '🌶️', 'Enchiladas suizas', 135, 'Pollo, salsa verde y crema'],
        ['fuertes', '🥩', 'Arrachera', 210, 'Con frijoles y guacamole'], ['fuertes', '🐟', 'Pescado a la talla', 190, 'Con arroz y ensalada'],
        ['bebidas', '🥤', 'Limonada', 40, 'Natural o mineral'], ['bebidas', '🥤', 'Agua de jamaica', 30, 'Medio litro'],
      ],
    },
    darkkitchen: {
      nombre: 'dark kitchen', tienda: 'Smash Burger Lab', slug: 'smash-burger-lab',
      beneficios: ['**Modo dark kitchen**: solo domicilio y para recoger, sin mesas.', 'Tu tienda y el bot de WhatsApp **toman pedidos solos**.', 'Costo por receta: **sabes cuánto ganas en cada orden**.'],
      cats: [['burgers', 'Hamburguesas'], ['extras', 'Complementos'], ['bebidas', 'Bebidas']],
      carta: [
        ['burgers', '🍔', 'Smash clásica', 129, 'Doble carne, cheddar, pepinillos'], ['burgers', '🍔', 'Smash BBQ', 159, 'Tocino y aros de cebolla'],
        ['burgers', '🍔', 'Smash doble queso', 149, 'Doble cheddar fundido'], ['extras', '🍟', 'Papas sazonadas', 55, 'Con dip de la casa'],
        ['extras', '🍗', 'Boneless', 119, 'Búfalo o BBQ'], ['extras', '🍟', 'Aros de cebolla', 65, 'Crujientes'],
        ['bebidas', '🥤', 'Malteada', 75, 'Vainilla, fresa o chocolate'], ['bebidas', '🥤', 'Refresco', 25, 'Lata'],
      ],
    },
  };
  let tipo = 'cafeteria';

  /* ════════ WhatsApp con contexto ════════ */
  const contexto = { calculo: null, nombre: '', platillos: [] };
  const MENSAJES = {
    general: 'Hola, vi RestIA en restia.download y quiero una cotización para mi negocio.',
    prueba: 'Hola, probé la demo de la tienda en línea de RestIA y la quiero para mi negocio.',
    calculadora: 'Hola, hice la calculadora de RestIA y quiero mi tienda en línea.',
    tienda: 'Hola, quiero mi tienda en línea con RestIA.',
    siguiente: 'Hola, quiero que mi negocio sea el siguiente en usar RestIA.',
  };
  let tipoElegido = false;
  function actualizarWa() {
    document.querySelectorAll('a[data-wa]').forEach((a) => {
      const partes = [MENSAJES[a.dataset.wa] || MENSAJES.general];
      if (tipoElegido) partes.push(`Tengo una ${TIPOS[tipo].nombre}.`);
      if (contexto.nombre) partes.push(`Mi negocio se llama ${contexto.nombre}.`);
      if (a.dataset.wa === 'tienda' && contexto.platillos.length) {
        partes.push(`Algunos platillos: ${contexto.platillos.join(', ')}.`);
      }
      if (contexto.calculo && (a.dataset.wa === 'calculadora' || a.dataset.wa === 'general')) {
        const c = contexto.calculo;
        partes.push(`Vendo unos ${dinero(c.ventas)} al mes por apps de reparto (${c.comision}% de comisión).`);
      }
      partes.push('Me interesa el primer mes gratis.');
      a.href = WA + encodeURIComponent(partes.join(' '));
    });
  }

  /* ════════ Simulación: tienda en línea → tablet ════════ */
  const raiz = document.getElementById('prueba');
  let reiniciarSimulacion = () => {};
  if (raiz) {
    const $ = (sel) => raiz.querySelector(sel);
    const $$ = (sel) => [...raiz.querySelectorAll(sel)];
    raiz.classList.add('con-js');
    $('.prueba-escena').hidden = false;

    let carta = [];
    let catActual = '';
    let carrito = new Map(); // id → cantidad
    let vendido = 1865;
    let timbre = null;
    let reloj = null;
    let segundos = 0;

    const el = {
      cats: $('.prueba-cats'), platillos: $('.prueba-platillos'), carrito: $('.prueba-carrito'),
      carritoCuenta: $('.prueba-carrito-cuenta'), carritoTotal: $('.prueba-carrito-total'),
      lineas: $('.prueba-lineas'), total: $('.prueba-total b'), nombre: $('.prueba-campo input[type="text"]'),
      espera: $('.prueba-espera'), wa: $('.prueba-wa'), vacio: $('.prueba-tab-vacio'),
      alarma: $('.prueba-alarma'), alarmaQuien: $('.prueba-alarma-quien'), alarmaLineas: $('.prueba-alarma-lineas'),
      cocina: $('.prueba-cocina'), cocinaLineas: $('.prueba-cocina-lineas'), reloj: $('.prueba-reloj'),
      hecho: $('.prueba-hecho'), vendido: $('.prueba-vendido b'), fin: $('.prueba-fin'), flujo: $('.prueba-flujo'),
      tienda: $('.prueba-tienda-cab strong'), slug: $('.prueba-cel-barra b'), waDe: $('.prueba-wa-de'),
      beneficios: $('.tipo-beneficios'),
    };

    // En pantallas angostas el celular y la tablet van uno sobre otro:
    // lleva la vista a donde está pasando la acción.
    const angosta = window.matchMedia('(max-width: 900px)');
    const mostrar = (sel) => {
      if (angosta.matches) $(sel).scrollIntoView({ block: 'center', behavior: 'smooth' });
    };

    const paso = (n) => $$('.prueba-pasos li').forEach((li) => {
      const p = Number(li.dataset.paso);
      li.classList.toggle('hecho', p < n);
      li.classList.toggle('actual', p === n);
    });
    const vista = (nombre) => $$('.prueba-vista').forEach((v) => { v.hidden = v.dataset.vista !== nombre; });
    const cuenta = () => [...carrito.values()].reduce((a, b) => a + b, 0);
    const platillo = (id) => carta.find((p) => p.id === id);
    const total = () => [...carrito].reduce((a, [id, c]) => a + platillo(id).precio * c, 0);
    const renglones = () => [...carrito].map(([id, c]) => ({ ...platillo(id), cantidad: c }));
    const quien = () => (el.nombre.value.trim() || 'Ana').slice(0, 20);

    function pintarCats() {
      el.cats.replaceChildren(...TIPOS[tipo].cats.map(([id, nombre]) => {
        const b = nodo('button', { type: 'button', textContent: nombre, className: 'prueba-cat' });
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(id === catActual));
        b.addEventListener('click', () => { catActual = id; pintarCats(); pintarCarta(); });
        return b;
      }));
    }

    function pintarCarta() {
      el.platillos.replaceChildren(...carta.filter((p) => p.cat === catActual).map((p) => {
        const c = carrito.get(p.id) || 0;
        const boton = nodo('button', { type: 'button', className: 'prueba-mas', textContent: c ? `${c} ✓` : '+' });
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
      el.carrito.hidden = cuenta() === 0;
      el.carritoCuenta.textContent = cuenta();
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

    // Dos tonos cortos, solo tras un toque del visitante (no hay autoplay).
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

    function etapa(nombre) {
      const orden = ['recibido', 'preparando', 'listo'];
      const i = orden.indexOf(nombre);
      $$('.prueba-linea-tiempo li').forEach((li) => li.classList.toggle('hecho', orden.indexOf(li.dataset.etapa) <= i));
    }

    function hacerPedido() {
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
        el.alarmaQuien.textContent = `${quien()} · para recoger · ${enLinea ? 'pagado en línea' : 'paga al recoger'} · ${dinero(total())}`;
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
      el.cocina.hidden = true;
      el.hecho.hidden = false;
      vendido += total();
      el.vendido.textContent = dinero(vendido);
      el.vendido.classList.add('sube');
      etapa('listo');
      el.espera.textContent = 'Pasa por él cuando quieras.';
      el.wa.querySelector('p').textContent = `¡Hola, ${quien()}! Tu pedido W-27 ya está listo para recoger 🛍️ ¡Gracias por pedir en ${TIPOS[tipo].tienda}!`;
      el.wa.hidden = false;
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      paso(5);
      el.fin.hidden = false;
      mostrar('.prueba-cel');
    }

    reiniciarSimulacion = (desplazar) => {
      clearInterval(timbre);
      clearInterval(reloj);
      const t = TIPOS[tipo];
      carta = t.carta.map(([cat, ic, nombre, precio, nota], i) => ({ id: i + 1, cat, icono: ic, nombre, precio, nota }));
      catActual = t.cats[0][0];
      carrito = new Map();
      el.tienda.textContent = t.tienda;
      el.slug.textContent = t.slug;
      el.waDe.textContent = `WhatsApp · ${t.tienda}`;
      el.beneficios.replaceChildren(...t.beneficios.map((b) => nodo('li', {}, ...conNegritas(b))));
      el.alarma.hidden = true;
      el.cocina.hidden = true;
      el.hecho.hidden = true;
      el.vacio.hidden = false;
      el.fin.hidden = true;
      el.vendido.classList.remove('sube');
      pintarCats();
      volverACarta();
      if (desplazar) $('.prueba-cel').scrollIntoView({ block: 'center', behavior: 'smooth' });
    };

    el.carrito.addEventListener('click', () => { vista('pago'); paso(2); pintarPago(); });
    $('.prueba-atras').addEventListener('click', volverACarta);
    $('.prueba-pedir').addEventListener('click', hacerPedido);
    $('.prueba-atender').addEventListener('click', atender);
    $('.prueba-listo').addEventListener('click', listo);
    $('.prueba-repetir').addEventListener('click', () => reiniciarSimulacion(true));

    $$('.tipo-opcion').forEach((b) => b.addEventListener('click', () => {
      tipo = b.dataset.tipo;
      tipoElegido = true;
      $$('.tipo-opcion').forEach((o) => o.setAttribute('aria-checked', String(o === b)));
      reiniciarSimulacion(false);
      pintarArmar();
      actualizarWa();
    }));

    reiniciarSimulacion(false);
  }

  /* ════════ Calculadora de comisiones ════════ */
  const calc = {
    ventas: document.getElementById('calc-ventas'),
    comision: document.getElementById('calc-comision'),
    parte: document.getElementById('calc-parte'),
  };
  if (calc.ventas && calc.comision && calc.parte) {
    const txt = (id, v) => { document.getElementById(id).textContent = v; };
    let tocada = false;
    const calcular = () => {
      const ventas = Number(calc.ventas.value);
      const comision = Number(calc.comision.value);
      const parte = Number(calc.parte.value);
      const hoy = ventas * comision / 100;
      const mes = Math.round(hoy * parte / 100);
      txt('calc-ventas-txt', dinero(ventas));
      txt('calc-comision-txt', `${comision}%`);
      txt('calc-parte-txt', `${parte}%`);
      txt('calc-hoy', dinero(Math.round(hoy)));
      txt('calc-mes', dinero(mes));
      txt('calc-anio', dinero(mes * 12));
      if (tocada) contexto.calculo = { ventas, comision };
      actualizarWa();
    };
    Object.values(calc).forEach((i) => i.addEventListener('input', () => { tocada = true; calcular(); }));
    calcular();
  }

  /* ════════ Arma tu tienda ════════ */
  const armar = document.getElementById('armar');
  let pintarArmar = () => {};
  if (armar) {
    const nombre = document.getElementById('tienda-nombre');
    const filas = [...armar.querySelectorAll('.armar-fila')];
    const lista = armar.querySelector('.armar-lista');
    pintarArmar = () => {
      // Ejemplos del tipo de negocio elegido (uno de cada categoría).
      const ej = TIPOS[tipo].carta;
      nombre.placeholder = `Ej. ${TIPOS[tipo].tienda}`;
      [0, 3, 6].forEach((k, i) => {
        filas[i].querySelector('[data-armar-nombre]').placeholder = ej[k][2];
        filas[i].querySelector('[data-armar-precio]').placeholder = String(ej[k][3]);
      });
      const n = nombre.value.trim();
      const s = aSlug(n) || 'tu-restaurante';
      document.getElementById('tienda-slug').textContent = s;
      armar.querySelector('.armar-slug').textContent = s;
      armar.querySelector('.armar-nombre').textContent = n || 'Tu restaurante';
      contexto.nombre = n.slice(0, 40);
      const platillos = filas.map((f) => {
        const nom = f.querySelector('[data-armar-nombre]');
        const pre = f.querySelector('[data-armar-precio]');
        const propio = nom.value.trim();
        return {
          propio: Boolean(propio),
          nombre: propio || nom.placeholder,
          precio: Number(pre.value) > 0 ? Number(pre.value) : Number(pre.placeholder),
        };
      });
      contexto.platillos = platillos.filter((p) => p.propio).map((p) => `${p.nombre} ${dinero(p.precio)}`);
      lista.replaceChildren(...platillos.map((p) => nodo('li', { className: p.propio ? '' : 'ejemplo' },
        nodo('span', { className: 'prueba-icono', textContent: icono(p.nombre) }),
        nodo('span', { className: 'prueba-plat' },
          nodo('b', { textContent: p.nombre }),
          nodo('span', { className: 'prueba-precio', textContent: dinero(p.precio) })),
        nodo('span', { className: 'prueba-mas armar-mas', textContent: '+' }))));
      actualizarWa();
    };
    armar.addEventListener('input', pintarArmar);
    pintarArmar();
  }

  actualizarWa();

  /* ════════ Tienda real en vivo (restia-prueba) ════════
     Lee la carta pública (mismo origen, la misma API que usa la tienda).
     Solo lectura: para pedir, el visitante abre la tienda real. Se carga al
     acercarse y se refresca cada minuto mientras está a la vista. */
  const real = document.getElementById('tienda-real');
  if (real && window.fetch) {
    const LOCAL = 'restia-prueba';
    const URL_TIENDA = `https://restia.download/tienda/${LOCAL}`;
    const $ = (sel) => real.querySelector(sel);
    const el = {
      insignia: $('.vivo-insignia'), insigniaTexto: $('.vivo-estado-texto'), nombre: $('.vivo-nombre'),
      cabEstado: $('.vivo-cab-estado'), buscar: $('.vivo-buscar'), cats: $('.vivo-cats'), lista: $('.vivo-lista'),
      vacio: $('.vivo-vacio'), cuenta: $('.vivo-cuenta'), hora: $('.vivo-hora'),
    };
    let platillos = [];
    let catActual = '';
    let temporizador = null;
    let visible = false;

    const estado = (clase, texto, cabecera) => {
      el.insignia.dataset.vivoEstado = clase;
      el.insigniaTexto.textContent = texto;
      el.cabEstado.textContent = cabecera;
    };

    function pintarCats() {
      const cats = [...new Set(platillos.map((p) => p.categoria || 'Otros'))];
      el.cats.replaceChildren(...[''].concat(cats).map((c) => {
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
      el.hora.textContent = new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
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
    if ('IntersectionObserver' in window) new IntersectionObserver(alVer, { rootMargin: '300px' }).observe(real);
    else alVer([{ isIntersecting: true }]);
  }
})();
