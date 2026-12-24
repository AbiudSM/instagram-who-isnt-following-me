/*
 * Personajes de la página, dibujados en SVG (lienzo de 100 x 100).
 * De frente: te siguen, y sus pupilas (.pupilas) se mueven con el cursor.
 * De espaldas: no te siguen.
 */
const CORTES = {
  corto: {
    frente: '<path d="M25 46C22 22 36 12 51 12s28 11 25 34c-4-9-9-14-15-16-10 4-24 4-30 1-3 4-5 9-6 15Z"/>',
    espalda: '<path d="M26 44C24 20 36 12 50 12s26 8 24 32c0 12-8 20-12 22-8-3-16-3-24 0-4-2-12-10-12-22Z"/>',
  },
  mono: {
    detras: '<circle cx="50" cy="10" r="10"/>',
    frente: '<path d="M26 45C25 22 37 14 50 14s25 8 24 31c-6-13-14-19-24-20-10 1-18 7-24 20Z"/>',
    espalda: '<path d="M26 44C24 20 36 12 50 12s26 8 24 32c0 12-8 20-12 22-8-3-16-3-24 0-4-2-12-10-12-22Z"/><circle cx="50" cy="14" r="12"/>',
  },
  afro: {
    detras: '<circle cx="50" cy="36" r="34"/>',
    frente: '<path d="M27 40c3-13 12-18 23-18s20 5 23 18c3-17-8-29-23-29S24 23 27 40Z"/>',
    espalda: '<circle cx="50" cy="36" r="34"/>',
  },
  larga: {
    detras: '<path d="M20 92C16 40 24 10 50 10s34 30 30 82Z"/>',
    frente: '<path d="M26 45C25 22 37 14 50 14s25 8 24 31c-6-13-14-19-24-20-10 1-18 7-24 20Z"/>',
    espalda: '<path d="M20 92C16 40 24 10 50 10s34 30 30 82c-20 5-40 5-60 0Z"/>',
  },
  melena: {
    detras: '<path d="M20 66C16 28 28 10 50 10s34 18 30 56c0 5-60 5-60 0Z"/>',
    frente: '<path d="M26 39C26 20 36 13 50 13s24 7 24 26c-14 4-34 4-48 0Z"/>',
    espalda: '<path d="M20 66C16 28 28 10 50 10s34 18 30 56c-8 6-52 6-60 0Z"/>',
  },
  rizos: {
    detras: '<circle cx="25" cy="38" r="9"/><circle cx="75" cy="38" r="9"/>',
    frente: '<circle cx="29" cy="28" r="9"/><circle cx="39" cy="19" r="10"/><circle cx="52" cy="16" r="11"/><circle cx="64" cy="20" r="10"/><circle cx="72" cy="29" r="8"/>',
    espalda: '<ellipse cx="50" cy="40" rx="25" ry="25"/><circle cx="27" cy="30" r="9"/><circle cx="37" cy="19" r="10"/><circle cx="52" cy="15" r="11"/><circle cx="65" cy="20" r="10"/><circle cx="74" cy="32" r="9"/><circle cx="74" cy="47" r="8"/><circle cx="26" cy="46" r="8"/><circle cx="34" cy="59" r="8"/><circle cx="50" cy="62" r="9"/><circle cx="66" cy="59" r="8"/>',
  },
  barba: {
    frente: '<path d="M27 50c0 19 11 26 23 26s23-7 23-26c-4 7-8 9-12 8-6-3-16-3-22 0-4 1-8-1-12-8Z"/>',
    espalda: '',
  },
  gorro: {
    frente: '',
    espalda: '<path d="M27 42c0 14 7 22 11 24 8-3 16-3 24 0 4-2 11-10 11-24Z"/>',
  },
};

const BOCAS = {
  sonrisa: '<path d="M42 58c3 6 13 6 16 0" fill="none" stroke="#260a14" stroke-width="2.4" stroke-linecap="round"/>',
  risa: '<path d="M41 57h18c0 12-18 12-18 0Z" fill="#260a14"/><path d="M45 64c3-3 7-3 10 0-3 3-7 3-10 0Z" fill="#ec8a7d"/>',
  media: '<path d="M44 60c4 2 9 1 12-2" fill="none" stroke="#260a14" stroke-width="2.4" stroke-linecap="round"/>',
  sorpresa: '<ellipse cx="50" cy="60" rx="3.6" ry="4.2" fill="#260a14"/>',
};

const GORRO = (color, y) =>
  `<g fill="${color}"><circle cx="50" cy="8" r="6"/><path d="M25 38C25 17 36 9 50 9s25 8 25 29Z"/></g>
   <rect x="22" y="${y}" width="56" height="10" rx="5" fill="${color}"/><rect x="22" y="${y}" width="56" height="10" rx="5" fill="#260a14" opacity=".18"/>`;

function dibujarPersona({ piel, pelo, corte, ropa, boca = 'sonrisa', gafas = false, espalda = false }) {
  const c = CORTES[corte];
  const cuerpo = `
    <path d="M42 56h16v20c0 6-16 6-16 0Z" fill="${piel}"/><path d="M42 62h16v7c-5 4-11 4-16 0Z" fill="#260a14" opacity=".16"/>
    <path d="M8 101c0-20 14-26 33-28 4 5 14 5 18 0 19 2 33 8 33 28Z" fill="${ropa}"/>
    <path d="M59 73c19 2 33 8 33 28H70c3-12-2-21-11-28Z" fill="#260a14" opacity=".12"/>`;
  const orejas = `<g fill="${piel}"><circle cx="27" cy="47" r="5.5"/><circle cx="73" cy="47" r="5.5"/></g>`;

  if (espalda) {
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${cuerpo}${orejas}
      <ellipse cx="50" cy="43" rx="24" ry="27" fill="${piel}"/>
      <g fill="${pelo}">${c.espalda}</g>
      ${corte === 'barba'
        ? '<path d="M41 61c6 3 12 3 18 0M43 66c5 2 9 2 14 0" fill="none" stroke="#260a14" stroke-opacity=".3" stroke-width="2" stroke-linecap="round"/>'
        : '<path d="M50 24c-2 11-3 22-2 34M38 27c-4 9-5 18-3 28M62 27c4 9 5 18 3 28" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="2" stroke-linecap="round"/>'}
      ${corte === 'gorro' ? GORRO(ropa, 36) : ''}</svg>`;
  }
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="${pelo}">${c.detras || ''}</g>${cuerpo}${orejas}
    <ellipse cx="50" cy="44" rx="24" ry="27" fill="${piel}"/>
    <path d="M56 18c12 3 18 14 18 26 0 15-9 27-21 27 12-10 14-36 3-53Z" fill="#260a14" opacity=".1"/>
    <g fill="${pelo}">${c.frente}</g>
    <g class="ojos"><g fill="#fff"><circle cx="41" cy="46" r="6.4"/><circle cx="59" cy="46" r="6.4"/></g>
    <g class="pupilas" fill="#260a14"><circle cx="41" cy="46" r="3.4"/><circle cx="59" cy="46" r="3.4"/></g></g>
    ${gafas ? '<g fill="none" stroke="#260a14" stroke-width="2.2"><circle cx="41" cy="46" r="8.4"/><circle cx="59" cy="46" r="8.4"/><path d="M32.6 45 27 43M67.4 45 73 43"/></g>' : ''}
    ${corte === 'barba' && boca !== 'risa' ? BOCAS[boca].replace('#260a14', '#fff1dc') : BOCAS[boca]}
    ${corte === 'gorro' ? GORRO(ropa, 29) : ''}</svg>`;
}

const PIEL = ['#f6c7a4', '#8a4b2d', '#e2a071', '#5e3222', '#ffd9bf', '#b9713f'];
const PELO = { tinta: '#260a14', castano: '#6b2f1c', cobre: '#b8623f', rubio: '#e6b867', cano: '#f1e6e2', rojo: '#c9566a' };
const ROPA = { rosa: '#f8d0d6', sol: '#ffdb7d', azul: '#4f68d6', crema: '#fff1dc', cielo: '#bfe0f1', naranja: '#f9b87f', verde: '#4fa593', coral: '#ec8a7d', tinta: '#260a14' };

// [fondo, piel, pelo, corte, ropa, boca, extra]. extra: g = gafas, x = de espaldas, 2 = casilla grande
const MURO = [
  ['cielo', 0, 'castano', 'corto', 'coral', 'sonrisa', ''],
  ['sol', 1, 'tinta', 'afro', 'azul', 'risa', ''],
  ['rosa', 4, 'cobre', 'larga', 'verde', 'media', ''],
  ['azul', 2, 'rubio', 'mono', 'sol', 'sonrisa', 'x', 'marta_enruta'],
  ['crema', 3, 'tinta', 'corto', 'naranja', 'sonrisa', 'g'],
  ['naranja', 4, 'tinta', 'melena', 'crema', 'sorpresa', ''],
  ['azul', 5, 'tinta', 'rizos', 'rosa', 'risa', '2'],
  ['crema', 0, 'cobre', 'barba', 'verde', 'sonrisa', ''],
  ['verde', 1, 'tinta', 'mono', 'sol', 'sonrisa', ''],
  ['rosa', 2, 'castano', 'corto', 'tinta', 'media', 'x', 'nico.fotos'],
  ['sol', 0, 'cano', 'mono', 'coral', 'sonrisa', 'g'],
  ['cielo', 3, 'tinta', 'larga', 'naranja', 'risa', ''],
  ['crema', 4, 'rubio', 'corto', 'azul', 'sonrisa', ''],
  ['sol', 4, 'rojo', 'larga', 'azul', 'media', 'x2', 'cafe.de.luna'],
  ['naranja', 1, 'tinta', 'gorro', 'verde', 'sonrisa', ''],
  ['rosa', 5, 'tinta', 'barba', 'azul', 'risa', 'g'],
  ['verde', 0, 'rubio', 'melena', 'rosa', 'sonrisa', ''],
  ['cielo', 1, 'tinta', 'afro', 'coral', 'media', 'x', 'taller_olivo'],
  ['azul', 4, 'cobre', 'rizos', 'crema', 'sorpresa', ''],
  ['crema', 2, 'castano', 'larga', 'coral', 'sonrisa', 'g'],
  ['naranja', 3, 'tinta', 'corto', 'cielo', 'risa', ''],
  ['rosa', 0, 'rojo', 'gorro', 'sol', 'sonrisa', 'x', 'leo.enbici'],
  ['sol', 5, 'tinta', 'mono', 'verde', 'media', ''],
  ['azul', 4, 'cano', 'corto', 'naranja', 'sonrisa', ''],
  ['cielo', 2, 'castano', 'rizos', 'sol', 'risa', 'g'],
  ['verde', 4, 'cobre', 'corto', 'crema', 'sonrisa', ''],
  ['rosa', 1, 'tinta', 'larga', 'azul', 'sonrisa', ''],
  ['crema', 5, 'tinta', 'melena', 'coral', 'media', ''],
  ['naranja', 0, 'castano', 'mono', 'azul', 'sonrisa', ''],
  ['cielo', 3, 'tinta', 'barba', 'sol', 'sonrisa', ''],
  ['sol', 2, 'cobre', 'corto', 'verde', 'risa', ''],
  ['azul', 0, 'rubio', 'larga', 'coral', 'sonrisa', 'x', 'pan.y.masa'],
  ['rosa', 3, 'tinta', 'rizos', 'naranja', 'sonrisa', ''],
  ['verde', 2, 'tinta', 'corto', 'sol', 'media', 'g'],
].map(([fondo, piel, pelo, corte, ropa, boca, extra, usuario]) => ({
  fondo: ROPA[fondo],
  piel: PIEL[piel],
  pelo: PELO[pelo],
  corte,
  ropa: ROPA[ropa],
  boca,
  gafas: extra.includes('g'),
  espalda: extra.includes('x'),
  grande: extra.includes('2'),
  usuario,
}));
