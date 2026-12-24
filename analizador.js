/*
 * Todo lo que hace el marcador vive dentro de esta función: index.html la
 * convierte en un enlace "javascript:", así que no puede usar nada de fuera.
 *
 * Se ejecuta en instagram.com con la sesión que ya está abierta. Solo lee las
 * listas de seguidos y seguidores, y no envía nada a ningún otro sitio.
 *
 * pagina.js le pasa lo visual ya incrustado: la letra (woff2 en base64, puede
 * faltar), los personajes, como árboles [etiqueta, atributos, ...hijos], y los
 * textos del idioma elegido (ver textos.js).
 */
async function quienNoMeSigue({ fuente, dibujos, textos }) {
  const PANEL_ID = 'quien-no-me-sigue';
  const HOST = 'www.instagram.com';

  // Identificadores públicos que envía la propia web de Instagram. Si algún día
  // el análisis falla siempre con "respuesta inesperada", copia los valores
  // actuales desde DevTools > Red > cualquier petición a /api/v1/friendships/.
  const APP_ID = '936619743392459';
  const ASBD_ID = '359341';

  // Ritmo tranquilo para no activar los límites de Instagram.
  const PAUSA_MS = 1000;
  const PAGINAS_POR_TANDA = 15;
  const PAUSA_LARGA_MS = 10000;
  const REINTENTOS_MS = [30000, 60000];
  const USUARIOS_POR_PAGINA = 25; // Instagram devuelve unos 25, pidas los que pidas.

  if (location.hostname !== HOST) {
    location.href = 'https://' + HOST + '/';
    return;
  }
  if (document.getElementById(PANEL_ID)) return;

  const t = (clave, n) => textos[clave].replace('{n}', n);

  // ---------- Panel ----------

  const crear = (tag, props = {}, ...hijos) => {
    const el = Object.assign(document.createElement(tag), props);
    el.append(...hijos);
    return el;
  };

  // Los SVG se montan nodo a nodo: Instagram puede bloquear innerHTML.
  const dibujar = ([tag, atributos, ...hijos]) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
    el.append(...hijos.map(dibujar));
    return el;
  };

  // Sin letra propia (en el celular) se usa la del sistema, más gruesa.
  const grosor = fuente ? 400 : 800;
  if (fuente) {
    const bytes = Uint8Array.from(atob(fuente), (c) => c.charCodeAt(0));
    new FontFace('Titular QNMS', bytes).load().then((f) => document.fonts.add(f), () => {});
  }

  const host = crear('div', { id: PANEL_ID });
  const raiz = host.attachShadow({ mode: 'open' });
  const hoja = new CSSStyleSheet();
  hoja.replaceSync(`
    :host { all: initial; position: fixed; inset: 16px 16px 16px auto; width: min(440px, calc(100vw - 32px)); z-index: 2147483647; }
    * { box-sizing: border-box; min-width: 0; }
    [hidden] { display: none !important; }
    p, h2, ul { margin: 0; padding: 0; }
    section { --fondo: #f8b3a3; position: relative; height: 100%; display: flex; flex-direction: column; background: var(--fondo); color: #260a14; border-radius: 26px; overflow: hidden; box-shadow: 0 0 0 4px #260a14, 0 24px 70px #000a; font: 16px/1.45 "Segoe UI", system-ui, sans-serif; animation: entrar .5s cubic-bezier(.2, .9, .3, 1.15); transition: background .4s; }
    @keyframes entrar { from { transform: translateX(110%); } }
    .titular { font-family: "Titular QNMS", "Arial Rounded MT Bold", "Segoe UI Black", system-ui, sans-serif; font-weight: ${grosor}; line-height: 1; }
    button { font: inherit; color: inherit; cursor: pointer; }
    :focus-visible { outline: 3px solid #260a14; outline-offset: 2px; }

    header { flex: none; display: flex; align-items: center; justify-content: space-between; height: 64px; padding: 0 10px 0 20px; }
    h2 { display: flex; align-items: center; gap: 11px; font-size: 19px; }
    .marca { display: flex; gap: 2px; }
    .marca i { display: grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: #fff; }
    .marca i::before { content: ""; width: 13px; height: 13px; border-radius: 50%; background: #260a14; transform: translateX(4px); }
    .cerrar { width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: none; }
    .cerrar::before { content: ""; display: block; width: 18px; height: 18px; margin: auto; background: linear-gradient(#260a14, #260a14) center / 100% 3.5px no-repeat, linear-gradient(#260a14, #260a14) center / 3.5px 100% no-repeat; rotate: 45deg; }
    .cerrar:hover { background: #260a1420; }
    .pantalla { flex: 1; min-height: 0; display: flex; flex-direction: column; }

    .foto { position: relative; display: grid; place-items: center; overflow: hidden; font-size: 22px; }
    .foto img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }

    .muro { flex: 1 1 0; min-height: 73px; display: grid; grid-template-columns: repeat(6, 1fr); grid-auto-rows: max-content; align-content: start; overflow: hidden; }
    .muro .foto { aspect-ratio: 1; background: #260a1412; transition: opacity .5s, transform .5s cubic-bezier(.2, .9, .3, 1.2); }
    .muro .llena { animation: brota .4s cubic-bezier(.2, .9, .3, 1.3) backwards; }
    @keyframes brota { from { transform: scale(0); } }
    .muro .hallada { opacity: .16; transform: scale(.8); }
    .marcha { padding: 24px 24px 0; }
    .marcha .cifra { font-size: 84px; font-variant-numeric: tabular-nums; }
    .marcha .que { min-height: 2.6em; margin-top: 6px; font-size: 20px; line-height: 1.3; font-weight: 700; }
    .tramos { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 14px 0 12px; }
    .tramos i { height: 14px; border-radius: 7px; background: #260a1430; overflow: hidden; }
    .tramos i::before { content: ""; display: block; width: 100%; height: 100%; border-radius: 7px; background: #ffdb7d; transform: translateX(calc(var(--v, 0) * 100% - 100%)); transition: transform .5s; }
    .nota { min-height: 2.9em; font-size: 14px; }
    .publico { flex: none; display: flex; justify-content: center; height: 112px; margin: 10px -10px 0; }
    .publico svg { flex: 0 0 38%; height: 172px; margin-inline: -8px; }
    .publico .pupilas { animation: leer 1.5s infinite alternate cubic-bezier(.6, 0, .4, 1); }
    @keyframes leer { from { transform: translate(-2.4px, -2px); } to { transform: translate(2.4px, -2px); } }
    .ojos { transform-origin: 50px 46px; animation: parpadeo 5s infinite; }
    svg:nth-child(2) .ojos { animation-delay: -2s; }
    svg:nth-child(3) .ojos { animation-delay: -3.4s; }
    @keyframes parpadeo { 0%, 95%, 100% { transform: none; } 97.5% { transform: scaleY(.08); } }

    .portada { position: relative; flex: none; min-height: 178px; padding: 4px 44% 24px 24px; }
    .portada .cifra { font-size: 104px; margin-left: -3px; white-space: nowrap; }
    .portada .larga { font-size: 78px; }
    .portada .rotulo { margin: 4px 0 8px; font-size: 25px; }
    .portada svg { position: absolute; right: -4px; bottom: 0; width: 200px; height: 200px; animation: asoma .6s .1s cubic-bezier(.2, .9, .3, 1.2) backwards; }
    @keyframes asoma { from { transform: translateY(100%); } }
    .hoja { flex: 1; min-height: 0; display: flex; flex-direction: column; background: #fff; }
    .aviso { padding: 12px 24px; background: #f8d0d6; font-size: 14px; }
    .filtros { padding: 16px 16px 12px; }
    input { display: block; width: 100%; height: 48px; padding: 0 18px; border: 2px solid #260a14; border-radius: 16px; background: #fff; color: inherit; font: inherit; }
    input::placeholder { color: #6d4b56; opacity: 1; }
    input:focus-visible { outline: 3px solid #4f68d6; outline-offset: 1px; }
    .fichas { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .fichas button { min-height: 38px; padding: 0 14px; border: 0; border-radius: 12px; background: #fff1dc; font-size: 14px; font-weight: 600; }
    .fichas button:hover { background: #ffe2b8; }
    .fichas [aria-pressed=true] { background: #260a14; color: #fff; }
    ul { flex: 1; min-height: 0; overflow-y: auto; padding: 0 8px 12px; list-style: none; scrollbar-width: thin; scrollbar-color: #260a14 transparent; }
    li { content-visibility: auto; contain-intrinsic-size: auto 72px; }
    a { display: flex; align-items: center; gap: 14px; min-height: 72px; padding: 8px; border-radius: 18px; color: inherit; text-decoration: none; }
    a .foto { flex: none; width: 54px; height: 54px; border-radius: 50%; }
    a:hover { background: var(--color); }
    a:focus-visible { outline-offset: -3px; }
    .datos { flex: 1; }
    .datos div { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .usuario { font-weight: 700; }
    .nombre { font-size: 14px; color: #6d4b56; }
    a:hover .nombre { color: inherit; }
    .sello { display: inline-block; vertical-align: -3px; width: 16px; height: 16px; margin-left: 5px; }
    .ver { flex: none; padding: 7px 13px; border-radius: 11px; background: #ffdb7d; font-size: 14px; font-weight: 700; }
    a:hover .ver { background: #260a14; color: #fff; }
    .vista .ver { background: none; color: #6d4b56; }
    .vista .foto { opacity: .55; }
    .nadie { padding: 28px 24px; text-align: center; }
    .pie { flex: none; padding: 12px 16px; border-top: 2px solid #260a14; }
    .copiar { width: 100%; min-height: 46px; border: 0; border-radius: 14px; background: #fff1dc; font-weight: 700; }
    .copiar:hover { background: #ffe2b8; }

    .suceso { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: space-between; }
    .suceso > div { padding: 20px 24px; }
    .suceso .rotulo { font-size: 42px; margin-bottom: 16px; text-wrap: balance; }
    .suceso p { font-size: 18px; text-wrap: pretty; }
    .suceso svg { flex: 0 1 380px; min-height: 0; width: 100%; }
    .accion { min-height: 58px; margin-top: 26px; padding: 0 26px 2px; border: 0; border-radius: 19px; background: #ffdb7d; font-size: 20px; box-shadow: 0 6px 0 #260a14; }
    .accion:hover { transform: translateY(-2px); box-shadow: 0 8px 0 #260a14; }
    .accion:active { transform: translateY(4px); box-shadow: 0 2px 0 #260a14; }
    @media (max-height: 640px) {
      .publico { display: none; }
      .marcha { padding-bottom: 20px; }
      .portada { min-height: 0; padding-bottom: 14px; }
      .portada .cifra { font-size: 66px; }
      .portada svg { width: 150px; height: 150px; }
    }
    @media (max-width: 440px) {
      h2 { font-size: 17px; }
      .portada { padding-right: 132px; }
      .portada .cifra { font-size: 84px; }
      .portada .larga { font-size: 66px; }
      .portada svg { width: 132px; height: 132px; }
    }
    @media (prefers-reduced-motion: reduce) { *, *::before { animation: none !important; transition: none !important; } }
  `);
  raiz.adoptedStyleSheets = [hoja];

  const COLORES = ['#bfe0f1', '#ffdb7d', '#f8d0d6', '#f9b87f', '#fff1dc', '#98d2c6'];
  const colorDe = (u) => COLORES[[...u.username].reduce((n, c) => n + c.charCodeAt(0), 0) % COLORES.length];
  // La inicial queda debajo y solo se ve si la foto no carga.
  const foto = (u, clase = '') => {
    const el = crear('span', { className: 'foto titular ' + clase, textContent: u.username[0].toUpperCase() });
    el.style.background = colorDe(u);
    el.setAttribute('aria-hidden', 'true');
    if (u.profile_pic_url) {
      const img = crear('img', { alt: '', loading: 'lazy' });
      img.onerror = () => img.remove();
      img.src = u.profile_pic_url;
      el.append(img);
    }
    return el;
  };

  const cerrar = crear('button', { className: 'cerrar', type: 'button' });
  cerrar.setAttribute('aria-label', t('cerrar'));
  const pantalla = crear('div', { className: 'pantalla' });
  const panel = crear('section', { lang: textos.idioma },
    crear('header', {}, crear('h2', { className: 'titular' }, crear('span', { className: 'marca' }, crear('i'), crear('i')), t('nombre')), cerrar),
    pantalla);
  raiz.append(panel);
  document.documentElement.append(host);

  const mostrar = (fondo, ...contenido) => {
    panel.style.setProperty('--fondo', fondo);
    pantalla.replaceChildren(...contenido);
  };

  // Los personajes siguen el cursor con la mirada, salvo mientras leen.
  const mirar = (e) => {
    for (const p of pantalla.querySelectorAll('.pupilas')) {
      const c = p.ownerSVGElement.getBoundingClientRect();
      const dx = e.clientX - (c.left + c.width / 2);
      const dy = e.clientY - (c.top + c.height * 0.46);
      const lejos = Math.hypot(dx, dy) || 1;
      p.style.transform = `translate(${(dx / lejos) * 3}px, ${(dy / lejos) * 3}px)`;
    }
  };
  addEventListener('pointermove', mirar, { passive: true });

  const cancelar = new AbortController();
  cerrar.onclick = () => {
    cancelar.abort();
    removeEventListener('pointermove', mirar);
    host.remove();
  };

  // ---------- Peticiones ----------

  const cookie = (nombre) => {
    const par = document.cookie.split('; ').find((c) => c.startsWith(nombre + '='));
    return par ? decodeURIComponent(par.slice(nombre.length + 1)) : '';
  };

  // Error con un mensaje pensado para enseñarlo tal cual.
  const fallo = (mensaje) => Object.assign(new Error(mensaje), { visible: true });

  const esperar = (ms) =>
    new Promise((ok, ko) => {
      if (cancelar.signal.aborted) return ko(cancelar.signal.reason);
      const t = setTimeout(ok, ms);
      cancelar.signal.addEventListener('abort', () => {
        clearTimeout(t);
        ko(cancelar.signal.reason);
      }, { once: true });
    });

  let avisar = () => {};
  const pedir = async (ruta) => {
    for (let intento = 0; ; intento++) {
      let respuesta = null;
      try {
        respuesta = await fetch('https://' + HOST + ruta, {
          credentials: 'include',
          signal: cancelar.signal,
          headers: {
            'X-IG-App-ID': APP_ID,
            'X-ASBD-ID': ASBD_ID,
            'X-CSRFToken': cookie('csrftoken'),
            'X-IG-WWW-Claim': sessionStorage.getItem('www-claim-v2') || '0',
            'X-Requested-With': 'XMLHttpRequest',
          },
        });
      } catch (error) {
        if (cancelar.signal.aborted) throw error;
      }

      const temporal = !respuesta || respuesta.status === 429 || respuesta.status >= 500;
      if (temporal) {
        if (intento < REINTENTOS_MS.length) {
          avisar(t('pausa', REINTENTOS_MS[intento] / 1000));
          await esperar(REINTENTOS_MS[intento]);
          continue;
        }
        throw fallo(respuesta
          ? t('limite')
          : t('sinConexion'));
      }

      const datos = await respuesta.json().catch(() => null);
      if (respuesta.ok && datos && datos.status !== 'fail') return datos;

      console.warn('[Quién no me sigue]', ruta, respuesta.status, datos);
      const motivo = String((datos && datos.message) || '');
      if (/wait|spam|feedback/i.test(motivo)) {
        throw fallo(t('espera'));
      }
      if (/checkpoint|challenge|login/i.test(motivo) || respuesta.status === 401) {
        throw fallo(t('confirmar'));
      }
      throw fallo(t('inesperada'));
    }
  };

  let paginas = 0;
  const leerLista = async (miId, tipo, alAvanzar) => {
    const usuarios = new Map();
    const cursores = new Set();
    let cursor = '';
    do {
      if (paginas > 0) {
        await esperar(paginas % PAGINAS_POR_TANDA === 0 ? PAUSA_LARGA_MS : PAUSA_MS + Math.random() * 500);
      }
      paginas++;
      const datos = await pedir(
        `/api/v1/friendships/${miId}/${tipo}/?count=50&search_surface=follow_list_page` +
          (cursor ? '&max_id=' + encodeURIComponent(cursor) : ''),
      );
      // Sin esta comprobación, una respuesta rara contaría como "lista vacía"
      // y parecería que no te sigue nadie.
      if (!Array.isArray(datos.users)) throw fallo(t('sinLista'));
      for (const u of datos.users) usuarios.set(String(u.pk_id || u.pk || u.id), u);
      alAvanzar(usuarios);

      cursor = datos.next_max_id ? String(datos.next_max_id) : '';
      if (cursor && cursores.has(cursor)) throw fallo(t('cortada'));
      cursores.add(cursor);
    } while (cursor);
    return usuarios;
  };

  // ---------- Pantallas ----------

  const suceso = (fondo, dibujo, titulo, mensaje, ...extra) => {
    const texto = crear('div', {}, crear('p', { className: 'titular rotulo', textContent: titulo }), crear('p', { textContent: mensaje }), ...extra);
    texto.setAttribute('role', 'status');
    mostrar(fondo, crear('div', { className: 'suceso' }, texto, dibujar(dibujo)));
  };

  const mostrarError = (mensaje) => {
    const reintentar = crear('button', { className: 'accion titular', type: 'button', textContent: t('reintentar') });
    reintentar.onclick = analizar;
    suceso('#f9b87f', dibujos.sorpresa, t('noTerminado'), mensaje, reintentar);
  };

  const mostrarResultado = (lista, totalSeguidos, incompleto) => {
    if (!lista.length) {
      suceso('#bfe0f1', dibujos.risa,
        totalSeguidos ? t('todos') : t('nadieSeguido'),
        totalSeguidos
          ? (totalSeguidos === 1 ? t('todosUna') : t('todosVarias', totalSeguidos)) + (incompleto ? ' ' + t('incompleto') : '')
          : t('nadieSeguidoDetalle'));
      return;
    }

    const sello = ['svg', { viewBox: '0 0 24 24', class: 'sello', role: 'img', 'aria-label': t('verificada') },
      ['path', { d: 'M12 1l3 2.6 3.9-.4.8 3.9 3.3 2-1.6 3.6 1.6 3.6-3.3 2-.8 3.9-3.9-.4L12 24.400l-3-2.6-3.9.4-.8-3.9-3.3-2 1.6-3.600L1 9.100l3.3-2 .8-3.9 3.9.4Z', fill: '#4f68d6' }],
      ['path', { d: 'M7.5 12.700l3 3 6-6.4', fill: 'none', stroke: '#fff', 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }]];

    const filas = lista.map((u) => {
      const usuario = crear('div', { className: 'usuario' }, u.username);
      if (u.is_verified) usuario.append(dibujar(sello));
      const ver = crear('span', { className: 'ver', textContent: t('ver') });
      const enlace = crear('a', { href: 'https://' + HOST + '/' + encodeURIComponent(u.username) + '/', target: '_blank', rel: 'noopener' },
        foto(u), crear('div', { className: 'datos' }, usuario, crear('div', { className: 'nombre', textContent: u.full_name || '' })), ver);
      enlace.style.setProperty('--color', colorDe(u));
      // Para saber por dónde ibas al revisar una lista larga.
      enlace.onclick = enlace.onauxclick = (e) => {
        if (e.button > 1) return;
        enlace.classList.add('vista');
        ver.textContent = t('visto');
      };
      return { el: crear('li', {}, enlace), usuario: u.username, verificada: !!u.is_verified, texto: (u.username + ' ' + (u.full_name || '')).toLowerCase() };
    });

    const buscar = crear('input', { type: 'search', placeholder: t('buscar') });
    buscar.setAttribute('aria-label', t('buscar'));
    // Que Instagram no interprete lo que escribes como atajos de teclado.
    buscar.onkeydown = (e) => e.stopPropagation();

    const copiar = crear('button', { className: 'copiar', type: 'button' });
    const nadie = crear('p', { className: 'nadie', textContent: t('sinCoincidencias') });
    let filtro = () => true;
    let visibles = filas;
    const rotularCopia = () => {
      copiar.textContent = visibles.length === 1 ? t('copiarUno') : t('copiarVarios', visibles.length);
    };
    const filtrar = () => {
      const q = buscar.value.trim().toLowerCase().replace(/^@/, '');
      visibles = filas.filter((f) => filtro(f) && f.texto.includes(q));
      const dentro = new Set(visibles);
      for (const f of filas) f.el.hidden = !dentro.has(f);
      nadie.hidden = visibles.length > 0;
      copiar.disabled = !visibles.length;
      rotularCopia();
    };
    buscar.oninput = filtrar;
    copiar.onclick = async () => {
      try {
        await navigator.clipboard.writeText(visibles.map((f) => f.usuario).join('\n'));
        copiar.textContent = t('copiado');
      } catch {
        copiar.textContent = t('noCopiado');
      }
      setTimeout(rotularCopia, 2000);
    };

    const verificadas = filas.filter((f) => f.verificada).length;
    const fichas = crear('div', { className: 'fichas', hidden: !verificadas || verificadas === filas.length });
    for (const [nombre, cuantas, regla] of [
      ['filtroTodas', filas.length, () => true],
      ['filtroSin', filas.length - verificadas, (f) => !f.verificada],
      ['filtroVerificadas', verificadas, (f) => f.verificada],
    ]) {
      const ficha = crear('button', { type: 'button', textContent: t(nombre, cuantas) });
      ficha.setAttribute('aria-pressed', String(nombre === 'filtroTodas'));
      ficha.onclick = () => {
        for (const otra of fichas.children) otra.setAttribute('aria-pressed', String(otra === ficha));
        filtro = regla;
        filtrar();
      };
      fichas.append(ficha);
    }
    filtrar();

    const portada = crear('div', { className: 'portada' },
      crear('p', { className: 'titular cifra' + (filas.length > 999 ? ' larga' : ''), textContent: String(filas.length) }),
      crear('p', { className: 'titular rotulo', textContent: filas.length === 1 ? t('noSigue') : t('noSiguen') }),
      crear('p', { textContent: totalSeguidos === 1 ? t('deUna') : t('deVarias', totalSeguidos) }),
      dibujar(dibujos.espalda));
    portada.setAttribute('role', 'status');
    const hojaLista = crear('div', { className: 'hoja' });
    if (incompleto) hojaLista.append(crear('p', { className: 'aviso', textContent: t('incompleto') }));
    hojaLista.append(
      crear('div', { className: 'filtros' }, buscar, fichas), nadie,
      crear('ul', {}, ...filas.map((f) => f.el)),
      crear('div', { className: 'pie' }, copiar));
    mostrar('#ffdb7d', portada, hojaLista);
  };

  // Muro con las cuentas que sigues: se apagan las que aparecen entre tus seguidores.
  const mostrarMarcha = () => {
    const HUECOS = 60;
    const muro = crear('div', { className: 'muro' }, ...Array.from({ length: HUECOS }, () => crear('span', { className: 'foto' })));
    muro.setAttribute('aria-hidden', 'true');
    const cifra = crear('p', { className: 'titular cifra', textContent: '0' });
    const que = crear('p', { className: 'que' });
    que.setAttribute('role', 'status');
    const tramos = [crear('i'), crear('i')];
    const nota = crear('p', { className: 'nota' });
    mostrar('#f8b3a3', muro,
      crear('div', { className: 'marcha' }, cifra, que, crear('div', { className: 'tramos' }, ...tramos), nota),
      crear('div', { className: 'publico' }, ...dibujos.publico.map(dibujar)));

    const enMuro = new Map();
    const escribir = (el, texto) => { if (el.textContent !== texto) el.textContent = texto; };
    return {
      nota: (texto) => escribir(nota, texto),
      tramo: (i, v) => tramos[i].style.setProperty('--v', Math.min(1, v)),
      seguidos(usuarios) {
        let nuevas = 0;
        for (const [id, u] of usuarios) {
          if (enMuro.size >= HUECOS) break;
          if (enMuro.has(id)) continue;
          const casilla = foto(u, 'llena');
          casilla.style.animationDelay = nuevas++ * 35 + 'ms';
          muro.children[enMuro.size].replaceWith(casilla);
          enMuro.set(id, casilla);
        }
        cifra.textContent = usuarios.size;
        escribir(que, t('seguidas'));
      },
      seguidores(seguidos, usuarios) {
        let faltan = 0;
        for (const id of seguidos.keys()) {
          if (usuarios.has(id)) enMuro.get(id)?.classList.add('hallada');
          else faltan++;
        }
        cifra.textContent = faltan;
        escribir(que, t('faltan'));
      },
    };
  };

  // ---------- Análisis ----------

  async function analizar() {
    const miId = cookie('ds_user_id');
    if (!/^\d+$/.test(miId)) {
      mostrarError(t('sinSesion'));
      return;
    }

    const marcha = mostrarMarcha();
    marcha.nota(t('quedate'));
    avisar = marcha.nota;
    // En el celular la pantalla se apagaría a medias. No todos los navegadores lo permiten.
    const pantallaActiva = navigator.wakeLock?.request('screen').catch(() => null);

    try {
      paginas = 0;
      // Los totales solo sirven para la barra y para detectar listas cortadas:
      // si esta petición falla, el análisis sigue igual.
      let totales = null;
      try {
        const r = await fetch(`https://${HOST}/api/v1/users/${miId}/info/`, {
          credentials: 'include',
          signal: cancelar.signal,
          headers: { 'X-IG-App-ID': APP_ID, 'X-ASBD-ID': ASBD_ID },
        });
        const { user } = await r.json();
        if (Number.isFinite(user.following_count) && Number.isFinite(user.follower_count)) {
          totales = { seguidos: user.following_count, seguidores: user.follower_count };
        }
      } catch (error) {
        if (cancelar.signal.aborted) return;
      }

      const avance = (tramo, leidos, previos) => {
        if (!totales) {
          marcha.nota(t('quedate'));
          return;
        }
        marcha.tramo(tramo, leidos / Math.max(1, tramo ? totales.seguidores : totales.seguidos));
        const quedan = Math.max(0, totales.seguidos + totales.seguidores - previos - leidos) / USUARIOS_POR_PAGINA;
        const minutos = Math.ceil((quedan * 2.3) / 60);
        marcha.nota((minutos <= 1 ? t('unMinuto') : t('minutos', minutos)) + ' ' + t('quedate'));
      };

      const seguidos = await leerLista(miId, 'following', (usuarios) => {
        marcha.seguidos(usuarios);
        avance(0, usuarios.size, 0);
      });
      marcha.tramo(0, 1);
      const seguidores = await leerLista(miId, 'followers', (usuarios) => {
        marcha.seguidores(seguidos, usuarios);
        avance(1, usuarios.size, seguidos.size);
      });
      marcha.tramo(1, 1);

      if (cookie('ds_user_id') !== miId) throw fallo(t('otraCuenta'));

      // Margen pequeño: los totales de Instagram incluyen cuentas desactivadas.
      const falta = (leidos, total) => leidos < total * 0.97 - 3;
      const incompleto = !!totales && (falta(seguidos.size, totales.seguidos) || falta(seguidores.size, totales.seguidores));
      if (seguidores.size === 0 && seguidos.size > 0 && (!totales || totales.seguidores > 0)) {
        throw fallo(t('sinSeguidores'));
      }

      const lista = [...seguidos]
        .filter(([id]) => !seguidores.has(id))
        .map(([, u]) => u)
        .sort((a, b) => a.username.localeCompare(b.username));
      await esperar(900); // que se vea el muro terminado
      mostrarResultado(lista, seguidos.size, incompleto);
    } catch (error) {
      if (cancelar.signal.aborted) return;
      if (!error.visible) console.error('[Quién no me sigue]', error);
      mostrarError(error.visible ? error.message : t('fallo'));
    } finally {
      pantallaActiva?.then((l) => l?.release());
    }
  }

  await analizar();
}
