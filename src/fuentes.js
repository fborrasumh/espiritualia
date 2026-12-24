/* ══ Fuentes: solo obras de la bibliografía del sílabo que se han podido consultar en línea. Orden de los textos: [es, en, pt, eu]. ══ */
const IDX = {es: 0, en: 1, pt: 2, eu: 3};
const L = a => Array.isArray(a) ? (a[IDX[LANG]] ?? a[0]) : a;
const FUENTES = {
  EJ: {c: 'Ej', ref: 'Loyola, S. I. Ejercicios espirituales. Se cita por número de párrafo, igual en todas las ediciones.', url: 'https://loyola.global/es/descargas/send/2-textos/76-ejercicios-espirituales-de-san-ignacio-de-loyola'},
  GD11: {c: 'Domínguez, 2011', ref: 'Domínguez, L. M. (2011). El libro del discípulo: el acompañamiento espiritual. Sal Terrae y Mensajero. Consultadas solo las páginas abiertas.', url: 'https://repositorio.comillas.edu/rest/bitstreams/70241/retrieve'},
  GD18: {c: 'Domínguez, 2018', ref: 'Domínguez, L. M. (2018). Acompañar para discernir: claves para un acompañamiento espiritual sencillo y serio. La Revista Católica, 1199, 300-309.', url: 'http://hdl.handle.net/11531/32447'},
  RA97: {c: 'Rambla, 1997', ref: 'Rambla, J. (1997). No anticiparse al Espíritu. Variaciones sobre el acompañamiento espiritual. Páginas de la edición en PDF enlazada.', url: 'https://claret.org/download/4805/intro-es/128612/no-anticiparse-al-espiritu-sobre-el-acompanamiento'},
  MZ13: {c: 'Mazzini, 2013', ref: 'Mazzini, M. M. (2013). El acompañamiento espiritual como práctica eclesial. Teología, 50(111), 131-157.', url: 'https://repositorio.uca.edu.ar/handle/123456789/7621'},
  FT22: {c: 'Figueroa y Tombs, 2022', ref: 'Figueroa, R. y Tombs, D. (2022). El abuso espiritual de religiosas. Caso de estudio: Siervas del Plan de Dios. Teología y Vida, 63(3), 399-424.', url: 'https://doi.org/10.7764/TyV/633/5/399-424'},
  VA: {c: 'Valdés', ref: 'Valdés, L. Dirección espiritual en grupos y para el pueblo.', url: 'https://www.mercaba.org/ARTICULOS/D/direccion_espiritual_en_grupos_y.htm'},
  SDB: {c: 'Salesianos, 2019', ref: 'Acompañamiento juvenil salesiano (2019). Se cita por parágrafo (§), consultado en la edición portuguesa.', url: 'https://www.sdb.org/includes/books/106/book.pdf'},
  SYL: {c: 'Sílabo', ref: 'PUCE TEC (2026). Sílabo de Acompañamiento Espiritual, periodo 2026-02. Docente: Dolores Margarita Alvarez Solano.', url: ''}
};
/* cita breve: src = ['EJ','316'] o ['RA97','p. 5'] → «Ej 316» */
const cita = s => (Array.isArray(s[0]) ? s : [s]).map(([f, l]) => `${FUENTES[f].c}${f === 'EJ' ? ' ' : l ? ', ' : ''}${l || ''}`).join(' · ');
const citaHtml = s => (Array.isArray(s[0]) ? s : [s]).map(([f, l]) => { const x = esc(cita([f, l])); return FUENTES[f].url ? `<a class="es-src" href="${esc(FUENTES[f].url)}" target="_blank" rel="noopener">${x}</a>` : `<span class="es-src">${x}</span>`; }).join(' ');
