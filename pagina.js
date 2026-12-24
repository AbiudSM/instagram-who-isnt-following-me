{
  const $ = (id) => document.getElementById(id);
  const boton = $('boton');
  const pista = $('pista');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Aparato ----------
  // El iPad se presenta como un Mac con pantalla táctil, y Chrome de Android en
  // modo "sitio de escritorio", como un Linux.
  const ua = navigator.userAgent;
  const tactil = navigator.maxTouchPoints > 0; // en un Mac es siempre 0
  const soloDedo = matchMedia('(hover: none) and (pointer: coarse)').matches;
  const aparato = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && tactil) ? 'iphone'
    : /Android/.test(ua) || (/Linux/.test(ua) && tactil && soloDedo) ? 'android' : 'pc';
  document.documentElement.dataset.aparato = aparato;

  // ---------- El marcador ----------
  let idioma = 'es';
  let fuente = '';
  const preparar = () => {
    if (aparato === 'pc') boton.href = crearCodigo.marcador(idioma, fuente);
  };
  // Solo las letras que usan los titulares. Si falla, el panel usa la del sistema.
  const LETRAS = 'abcdefghijklmnopqrstuvwxyzáéíóúñABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789¿?¡!.,_’ ';
  if (aparato === 'pc') fetch('https://fonts.googleapis.com/css2?family=Bagel+Fat+One&text=' + encodeURIComponent(LETRAS))
    .then((r) => r.text())
    .then((css) => fetch(css.match(/url\((https:[^)]+)\)/)[1]))
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
    .then((datos) => {
      fuente = btoa(Array.from(new Uint8Array(datos), (b) => String.fromCharCode(b)).join(''));
      preparar();
    })
    .catch((error) => console.warn('Sin letra propia en el panel:', error));

  boton.addEventListener('click', (e) => {
    e.preventDefault();
    pista.classList.remove('toca');
    void pista.offsetWidth; // reinicia la animación
    pista.classList.add('toca');
  });
  // Con setTimeout: Chrome cancela el arrastre si la página cambia dentro de dragstart.
  boton.addEventListener('dragstart', () => setTimeout(() => document.body.classList.add('arrastrando')));
  boton.addEventListener('dragend', () => {
    document.body.classList.remove('arrastrando');
    pista.hidden = true;
    $('despues').hidden = false;
  });

  // ---------- Dibujos ----------
  $('casillas').innerHTML = MURO.map((p, i) =>
    `<div class="casilla${p.grande ? ' grande' : ''}${p.espalda ? ' no' : ''}" style="background:${p.fondo};--d:${-(i * 1.7) % 6}s">
      ${dibujarPersona(p)}${p.usuario ? `<b>${p.usuario}</b>` : ''}</div>`).join('');

  const cara = (p) => `<span class="cara" style="background:${p.fondo}">${dibujarPersona(p)}</span>`;
  const amigo = MURO[1];
  $('publicacion').innerHTML = `<div class="quien">${cara(amigo)}iris.y.punto</div><div class="foto">${dibujarPersona({ ...MURO[6], boca: 'risa' })}</div>`;
  $('lista').innerHTML = MURO.filter((p) => p.espalda).slice(0, 4).map((p) => `<li>${cara(p)}${p.usuario}</li>`).join('');
  $('fila').innerHTML = [2, 14, 4, 6, 10, 15, 16, 11, 18, 24, 7].map((i) => `<span style="--d:${-(i * 1.3) % 6}s">${dibujarPersona(MURO[i])}</span>`).join('');

  // ---------- La mirada ----------
  // Sin cursor (al cargar o en el móvil) miran hacia el botón.
  const ojos = [...document.querySelectorAll('.casilla .ojos, .fila .ojos')].map((el) => ({ el, pupilas: el.querySelector('.pupilas') }));
  let objetivo = null;
  let pendiente = false;
  const mirar = () => {
    pendiente = false;
    let punto = objetivo;
    if (!punto) {
      const r = $('acciones').getBoundingClientRect();
      punto = { x: r.left + 120, y: r.top + 34 };
    }
    const cajas = ojos.map(({ el }) => el.ownerSVGElement.getBoundingClientRect());
    ojos.forEach(({ pupilas }, i) => {
      const c = cajas[i];
      if (c.bottom < 0 || c.top > innerHeight) return;
      const dx = punto.x - (c.left + c.width / 2);
      const dy = punto.y - (c.top + c.height * 0.46);
      const lejos = Math.hypot(dx, dy) || 1;
      const paso = Math.min(3, (lejos / c.width) * 6);
      pupilas.style.transform = `translate(${(dx / lejos) * paso}px, ${(dy / lejos) * paso}px)`;
    });
  };
  const pedirMirada = () => {
    if (!pendiente) requestAnimationFrame(mirar);
    pendiente = true;
  };
  const seguir = (e) => {
    objetivo = { x: e.clientX, y: e.clientY };
    pedirMirada();
  };
  if (!quieto) {
    addEventListener('pointermove', seguir, { passive: true });
    addEventListener('pointerdown', seguir, { passive: true });
    addEventListener('dragover', seguir); // durante el arrastre no hay pointermove
  }
  addEventListener('scroll', pedirMirada, { passive: true });
  addEventListener('resize', pedirMirada);
  mirar();

  // ---------- Ejemplo ----------
  const rotularEjemplo = () => {
    const activo = $('casillas').classList.contains('ejemplo');
    const w = TEXTOS[idioma].web;
    $('ejemplo').textContent = activo ? w.quitarEjemplo : w.verEjemplo;
    $('ejemplo').setAttribute('aria-pressed', activo);
    $('anuncio').textContent = activo ? w.anuncio : '';
  };
  $('ejemplo').addEventListener('click', () => {
    $('casillas').classList.toggle('ejemplo');
    rotularEjemplo();
  });

  // ---------- Pasos en el celular ----------
  const TRAZOS = {
    estrella: 'M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8Z',
    lupa: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13ZM15.500 15.500 21 21',
    libro: 'M12 6c-2-1.700-5-2-9-2v14c4 0 7 .3 9 2 2-1.700 5-2 9-2V4c-4 0-7 .3-9 2Zm0 0v14',
    compartir: 'M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2',
    atajo: 'M12 3l9 5-9 5-9-5ZM3 13l9 5 9-5',
    pagina: 'M4 5h16v7H4ZM4 16h16M4 20h9',
    pestanas: 'M9 9h11v11H9ZM5 15H4V4h11v1',
    atras: 'M15 5l-7 7 7 7',
  };
  const icono = (n) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${TRAZOS[n]}"/></svg>`;
  // Dibujo de lo que se ve en el teléfono; "aqui" marca lo que hay que tocar.
  const escena = ({ barra, antes, menu, filas, herramientas }) => `<div class="escena" aria-hidden="true"><div class="ventana">
    ${barra ? `<div class="direccion">${antes ? `<i class="aqui">${icono(antes)}</i>` : ''}<span>${barra}</span>${menu ? `<i class="${menu} aqui"></i>` : ''}</div>` : ''}
    ${(filas || []).map(({ icono: n, campo, texto, detalle, interruptor, aqui }) => `<div class="fila-tel${aqui ? ' aqui' : ''}${campo ? ' campo' : ''}">
      ${n ? icono(n) : ''}<div>${campo ? `<small>${campo}</small>` : ''}${texto}${detalle ? `<small>${detalle}</small>` : ''}</div>${interruptor ? '<b></b>' : ''}</div>`).join('')}
    ${herramientas ? `<div class="herramientas">${['atras', 'compartir', 'libro', 'pestanas'].map((n) => `<i${n === herramientas ? ' class="aqui"' : ''}>${icono(n)}</i>`).join('')}</div>` : ''}
  </div></div>`;
  const ponerPasos = () => {
    if (aparato === 'pc') return;
    const m = TEXTOS[idioma].movil;
    const enlace = aparato === 'iphone' && ATAJO_IPHONE[idioma];
    const guia = m[aparato === 'android' ? 'android' : enlace ? 'atajo' : 'safari'];
    $('compatible').textContent = guia.compatible;
    $('compatibleb').textContent = guia.actualizar;
    $('pasos-movil').innerHTML = guia.pasos.map((p, i) => `<li class="paso"><div><h2><span class="numero">${i + 1}</span>${p.titulo}</h2><p>${p.texto}</p>
      ${i ? '' : enlace ? `<a class="boton" href="${enlace}">${m.anadir}</a>` : `<button class="boton" type="button" id="copiar">${m.copiar}</button>`}</div>${p.escena ? escena(p.escena) : ''}</li>`).join('');
    if (enlace) return;
    const copiar = $('copiar');
    copiar.addEventListener('click', async () => {
      const bien = await copiarTexto(crearCodigo.marcador(idioma));
      copiar.textContent = $('anuncio').textContent = bien ? m.copiado : m.noCopiado;
      setTimeout(() => { copiar.textContent = m.copiar; }, 4000);
    });
  };

  // ---------- Idioma ----------
  // Manda lo que elija la persona; si no ha elegido, el navegador; si no usa
  // ninguno de los dos idiomas, inglés.
  const CLAVE = 'idioma';
  const traducibles = [...document.querySelectorAll('[data-t]')].map((el) => ({ el, es: el.innerHTML, en: WEB_EN[el.dataset.t] }));
  const guardado = () => {
    try { return localStorage.getItem(CLAVE); } catch { return null; }
  };
  const ponerIdioma = (nuevo) => {
    idioma = nuevo;
    const w = TEXTOS[idioma].web;
    for (const x of traducibles) x.el.innerHTML = x[idioma];
    document.documentElement.lang = idioma;
    document.title = w.titulo;
    document.querySelector('meta[name=description]').content = w.descripcion;
    $('muro').setAttribute('aria-label', w.muro);
    $('idiomas').setAttribute('aria-label', w.idioma);
    $('atajo').textContent = `${/Mac/.test(navigator.platform) ? '⌘' : 'Ctrl'} + ${w.mayus} + B`;
    for (const b of $('idiomas').children) b.setAttribute('aria-pressed', b.dataset.idioma === idioma);
    rotularEjemplo();
    preparar();
    ponerPasos();
    pedirMirada();
  };
  $('idiomas').addEventListener('click', (e) => {
    const elegido = e.target.dataset.idioma;
    if (!elegido) return;
    ponerIdioma(elegido);
    try { localStorage.setItem(CLAVE, elegido); } catch { /* sin almacenamiento: vale para esta visita */ }
  });
  const delNavegador = navigator.languages.map((l) => l.slice(0, 2).toLowerCase()).find((l) => l in TEXTOS);
  ponerIdioma(guardado() in TEXTOS ? guardado() : delNavegador || 'en');
}
