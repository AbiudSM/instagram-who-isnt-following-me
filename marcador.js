/*
 * Enlaces de iCloud del atajo de iPhone, uno por idioma. Se crean siguiendo
 * atajo.html desde un iPhone, iPad o Mac. Mientras falte el de un idioma, los
 * iPhone ven en ese idioma los pasos para guardarlo como marcador de Safari.
 */
const ATAJO_IPHONE = {
  es: '',
  en: '',
};

/*
 * Prepara el código que se ejecuta en Instagram. Lleva dentro todo, también la
 * letra y los personajes: Instagram bloquea los archivos externos y así el
 * panel no pide nada a terceros.
 */
const crearCodigo = (() => {
  const arbol = (el) => [el.tagName, Object.fromEntries([...el.attributes].map((a) => [a.name, a.value])), ...[...el.children].map(arbol)];
  const personaje = (i) => arbol(new DOMParser().parseFromString(dibujarPersona(MURO[i]), 'text/html').querySelector('svg'));
  const dibujos = { publico: [10, 6, 14].map(personaje), espalda: personaje(13), sorpresa: personaje(5), risa: personaje(6) };
  // Quita sangrías y líneas de comentario para que pese menos.
  const codigo = String(quienNoMeSigue).replace(/\n\s*\/\/.*(?=\n)/g, '').replace(/\n\s+/g, '\n');
  const llamada = (idioma, fuente) => `(${codigo})(${JSON.stringify({ fuente, dibujos, textos: TEXTOS[idioma].panel })})`;
  return {
    // En el celular va sin letra: hay que pegarlo a mano y cuanto más corto, mejor.
    marcador: (idioma, fuente = '') => 'javascript:' + encodeURIComponent('void ' + llamada(idioma, fuente)),
    // Atajos corta los programas largos: se avisa de que ha terminado nada más
    // empezar y el panel sigue por su cuenta en la página.
    atajo: (idioma) => llamada(idioma, '') + ';\ncompletion();',
  };
})();

const copiarTexto = async (texto) => {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Sin https (al probar en local) no existe navigator.clipboard.
    const caja = Object.assign(document.createElement('textarea'), { value: texto, readOnly: true });
    caja.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(caja);
    caja.select();
    const copiado = document.execCommand('copy');
    caja.remove();
    return copiado;
  }
};
