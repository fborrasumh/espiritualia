/* ══ EspiritualIA 2: interfaz. Los contenidos son datos (fuentes, glosario, discernir, casos, banco); el motor adaptativo es lógica pura. ══ */
const STEPS = ['Inicio', 'Glosario', 'Discernir', 'Entrevista', 'Diseñar', 'Practicar', 'Progreso'];
const HUBS = ['Profesorado', 'Fuentes'];
const NAV = [['Empezar por el glosario', 'Funciona sin clave y sin conexión.'], ['Siguiente: discernir', 'Escribe primero con tus palabras.'], ['Siguiente: entrevista', 'Decide antes de ver la explicación.'], ['Siguiente: diseñar', 'Puedes repetir cada caso por otro camino.'], ['Siguiente: practicar', 'Se guarda solo en este navegador.'], ['Siguiente: progreso', 'La ruta cambia con cada respuesta.'], ['Volver al inicio', 'Exporta tu progreso si te lo pide tu profesorado.']];
const RENDER = {0: pintaInicio, 1: pintaGlosario, 2: pintaDiscernir, 3: pintaEntrevista, 4: pintaDiseno, 5: pintaPrac, 6: pintaProg, 7: pintaProf, 8: pintaFuentes};
const GLOS = [
  ['¿Qué es EspiritualIA?', 'Un lugar para ensayar el acompañamiento espiritual con personas ficticias. No acompaña a nadie de verdad ni sustituye la práctica guiada.'],
  ['¿De dónde salen los contenidos?', 'Solo de la bibliografía del sílabo que se pudo consultar en línea. Cada explicación indica su fuente. La redacción es una síntesis hecha con IA que el profesorado debe validar.'],
  ['¿Cómo se elige la siguiente pregunta?', 'Empieza por una de cada resultado de aprendizaje. Después vuelve sobre lo que fallaste y dedica más tiempo a lo que dominas menos.'],
  ['¿Qué es el dominio?', 'Una estimación de la probabilidad de acertar una pregunta de dificultad media. Baja si pasan días sin practicar. No es una nota.'],
  ['Hablar con la persona', 'Pulsa el micrófono, habla y calla: tu frase se envía sola y la persona te contesta en voz alta. La app no guarda el audio, solo el texto. Si no puedes hablar, puedes escribir.'],
  ['Evidencia en la que se basa', 'Práctica de recuperación: Roediger y Karpicke (2006), doi:10.1111/j.1467-9280.2006.01693.x. Espaciado: Cepeda et al. (2006), doi:10.1037/0033-2909.132.3.354. Intercalado: Rohrer y Taylor (2007), doi:10.1007/s11251-007-9015-8.'],
  ['Privacidad', 'Todo se guarda en este navegador. Solo sale algo si usas la IA, y antes ves una muestra, o si usas el micrófono: en Chrome y Edge el audio puede pasar por servidores de Google o Microsoft. No des datos ni confidencias de personas reales.']
];
const KEYP = () => 'v2';
const VACIO = () => ({ev: [], seud: 'E-' + Array.from(crypto.getRandomValues(new Uint8Array(3))).map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase(), resp: null, sel: null, conf: null, pick: null, ia: {}, glo: {}, prop: [], ter: 'acompanamiento', mapa: [], pos: {}, tab: 0, rel: {}, ri: 0, lin: {}, ale: {}, juego: null, hist: {}, libre: null, dis: {}, rub: {}, voz: true, habla: true, trans: false});
let S = VACIO(), ENVIO_OK = false, ANA = null, ocupado = false;
let CURR = currDe('es');
window.addEventListener('langchange', () => { callaVoz(); CURR = currDe(LANG); });
const itemDe = id => CURR.items.find(i => i.id === id);
const pct = x => x == null ? '—' : Math.round(x * 100) + ' %';
const btn = (txt, data, cls = 'btn-ghost', ic = '') => `<button class="btn ${cls}" type="button" ${data}>${ic ? ico(ic) : ''}<span>${esc(txt)}</span></button>`;
const caja = (cls, tit, cuerpo, src) => `<div class="es-fb ${cls}" role="status"><b>${esc(tit)}</b><p>${esc(cuerpo)}</p>${src ? `<p class="es-de">${esc(t('Fuente:'))} ${citaHtml(src)}</p>` : ''}</div>`;
const mira = id => { const e = $(id); if (e) { e.setAttribute('tabindex', '-1'); e.focus({preventScroll: true}); const r = e.getBoundingClientRect(); if (r.top < 90 || r.top > innerHeight - 220) scrollTo({top: scrollY + r.top - 110, behavior: 'smooth'}); } };
/* un solo despachador: data-a="acción" data-v="valor" */
const ACC = {};
const goBase = go; go = i => { callaVoz(); goBase(i); };
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled && ACC[b.dataset.a]) ACC[b.dataset.a](b.dataset.v, b); });

/* ── 0 · inicio ── */
const hechosGlo = () => TERMINOS.filter(x => S.glo[x.id]?.listo).length + S.prop.length;
const hechosDis = () => Object.keys(S.rel).length + Object.keys(S.lin).length + Object.keys(S.ale).length;
const totDis = RELATOS.length + LINEAS.length + ALERTAS.length;
function pintaInicio() {
  const est = [[1, 'book', '#6B4FD8', 'Construye tu glosario', '{0} de {1} términos', hechosGlo(), TERMINOS.length + S.prop.length], [2, 'eye', '#C98200', 'Aprende a discernir', '{0} de {1} situaciones', hechosDis(), totDis], [3, 'chat', '#E4572E', 'Conduce entrevistas', '{0} de {1} casos', Object.keys(S.hist).length, CASOS.length], [4, 'pencil', '#0E8C7A', 'Diseña tu experiencia', '{0} de {1} apartados', CAMPOS.filter(c => wc(S.dis[c[0]]) > 0).length, CAMPOS.length], [5, 'target', '#1F6FB2', 'Practica lo que más necesitas', 'Respuestas: {0}', S.ev.length, 0]];
  $('ruta').innerHTML = est.map(([i, ic, c, tit, txt, a, b]) => `<button class="es-est" type="button" data-a="ir" data-v="${i}" style="--c:${c};--p:${b ? a / b * 100 : Math.min(100, a / 18 * 100)}%"><span class="es-ei">${ico(ic)}</span><b>${esc(t(tit))}</b><small>${esc(t(txt, a, b))}</small><i class="es-ep"></i></button>`).join('');
}
ACC.ir = v => go(+v);

/* ── 1 · glosario ── */
const raiz = s => norm(s) + ' ';
const detecta = (x, tx) => x.k.map(([, rx]) => new RegExp(rx.split('|').map(r => r.replace(/[àáâãäçèéêëìíîïñòóôõöùúûü]/g, c => c.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))).join('|')).test(raiz(tx)));
function pintaGlosario() {
  const n = hechosGlo();
  $('gloLista').innerHTML = TERMINOS.map(x => { const g = S.glo[x.id]; return `<button type="button" class="es-ter ${g?.listo ? 'ok' : g?.rev ? 'med' : ''}" data-a="ter" data-v="${x.id}" aria-pressed="${S.ter === x.id}">${g?.listo ? ico('check') : ''}<span>${esc(L(x.g))}</span></button>`; }).join('')
    + S.prop.map((p, i) => `<button type="button" class="es-ter ok" data-a="ter" data-v="prop${i}" aria-pressed="${S.ter === 'prop' + i}">${ico('user')}<span>${esc(p.g)}</span></button>`).join('')
    + `<button type="button" class="es-ter nuevo" data-a="ter" data-v="nuevo" aria-pressed="${S.ter === 'nuevo'}">${ico('plus')}<span>${esc(t('Añadir un término'))}</span></button>`;
  $('gloCont').textContent = t('{0} términos terminados', n);
  pintaFicha(); pintaMapa();
}
function pintaFicha() {
  const c = $('gloFicha');
  if (S.ter === 'nuevo') {
    c.innerHTML = `<h3>${esc(t('Tu término'))}</h3><div class="field"><label for="pG">${esc(t('Término'))}</label><input type="text" id="pG" maxlength="60"></div><div class="field"><label for="pD">${esc(t('Definición con tus palabras'))}</label><textarea id="pD" rows="4"></textarea></div><div class="field"><label for="pF">${esc(t('Obra y página de donde lo tomas'))}</label><input type="text" id="pF" maxlength="160"></div><div class="actions">${btn(t('Añadir al glosario'), 'data-a="propAdd"', 'btn-primary')}</div>`; return;
  }
  if (S.ter.startsWith('prop')) {
    const i = +S.ter.slice(4), p = S.prop[i]; if (!p) { S.ter = 'acompanamiento'; return pintaFicha(); }
    c.innerHTML = `<h3>${esc(p.g)}</h3><p>${esc(p.d)}</p><p class="es-de">${esc(t('Fuente:'))} ${esc(p.f)}</p><div class="actions">${btn(t('Quitar del glosario'), `data-a="propDel" data-v="${i}"`, 'btn-ghost', 'trash')}</div>`; return;
  }
  const x = TERMINOS.find(y => y.id === S.ter), g = S.glo[x.id] || (S.glo[x.id] = {tx: ''});
  c.innerHTML = `<h3>${esc(L(x.g))}</h3><div class="field"><label for="gTx">${esc(t('¿Qué significa para ti? Escríbelo antes de mirar la fuente.'))}</label><textarea id="gTx" rows="4">${esc(g.tx)}</textarea></div>
    ${g.rev ? `<div class="es-contraste"><p class="es-cap">${esc(t('Lo que dice la fuente'))}</p><p class="es-def">${esc(L(x.def))}</p><p class="es-de">${esc(t('Fuente:'))} ${citaHtml(x.src)}</p>${litDe(x.src)}
      <p class="es-cap">${esc(t('¿Está en tu definición?'))}</p><div class="es-ideas">${x.k.map((k, i) => `<label class="fa-chk"><input type="checkbox" data-idea="${i}" ${g.m?.[i] ? 'checked' : ''}><span>${esc(L(k[0]))}</span></label>`).join('')}</div>
      <p class="help">${esc(t('El código ha marcado lo que cree reconocer por las palabras. Corrígelo tú: solo tú sabes qué quisiste decir.'))}</p></div>` : ''}
    <div class="actions">${g.rev ? btn(g.listo ? t('Guardado en tu glosario') : t('Guardar en mi glosario'), 'data-a="gloOk"', 'btn-primary', 'check') + btn(t('Término siguiente'), 'data-a="gloSig"') : btn(t('Contrastar con la fuente'), 'data-a="gloVer"', 'btn-primary', 'eye')}</div>`;
  $('gTx').oninput = e => { g.tx = e.target.value; if (g.listo) { g.listo = false; const b = c.querySelector('[data-a=gloOk] span'); if (b) b.textContent = t('Guardar en mi glosario'); } guarda(); };
  c.querySelectorAll('[data-idea]').forEach(i => { i.onchange = () => { g.m = g.m || []; g.m[+i.dataset.idea] = i.checked; guarda(); }; });
}
const litDe = src => { const a = (Array.isArray(src[0]) ? src : [src]).find(s => s[0] === 'EJ' && LITERAL[s[1]]); return a ? `<blockquote class="es-lit" lang="es">«${esc(LITERAL[a[1]])}» <cite>Ej ${a[1]}</cite></blockquote>` : ''; };
ACC.ter = v => { S.ter = v; guarda(); pintaGlosario(); mira('gloFicha'); };
ACC.gloVer = () => { const g = S.glo[S.ter]; if (wc(g.tx) < 6) return toast(t('Escribe al menos seis palabras: equivocarte también te ayuda a aprender.')); g.v1 = g.tx; g.rev = true; g.m = detecta(TERMINOS.find(x => x.id === S.ter), g.tx); guarda(); pintaGlosario(); };
ACC.gloOk = () => { S.glo[S.ter].listo = true; guarda(); pintaGlosario(); toast(t('Añadido a tu glosario y a tu mapa')); };
ACC.gloSig = () => { const i = TERMINOS.findIndex(x => x.id === S.ter), o = [...TERMINOS.slice(i + 1), ...TERMINOS.slice(0, i)]; S.ter = (o.find(x => !S.glo[x.id]?.listo) || o[0]).id; guarda(); pintaGlosario(); mira('gloFicha'); };
ACC.propAdd = () => { const g = $('pG').value.trim(), d = $('pD').value.trim(), f = $('pF').value.trim(); if (!g || !d || !f) return toast(t('Completa el término, la definición y la fuente')); S.prop.push({id: uid('p'), g, d, f}); S.ter = 'prop' + (S.prop.length - 1); guarda(); pintaGlosario(); };
ACC.propDel = v => { const [p] = S.prop.splice(+v, 1); S.mapa = S.mapa.filter(m => m.a !== p.id && m.b !== p.id); S.ter = 'acompanamiento'; guarda(); pintaGlosario(); };
const nodosMapa = () => [...TERMINOS.filter(x => S.glo[x.id]?.listo).map(x => ({id: x.id, g: L(x.g)})), ...S.prop.map(p => ({id: p.id, g: p.g}))];
function pintaMapa() {
  const N = nodosMapa(), c = $('mapaBox'); if (N.length < 2) { c.innerHTML = `<p class="empty">${esc(t('Termina dos términos y aparecerán aquí para que los unas.'))}</p>`; return; }
  const W = Math.max(300, c.clientWidth || 700), cols = W < 560 ? 2 : W < 860 ? 3 : 4, H = Math.max(260, Math.ceil(N.length / cols) * 92 + 30);
  const P = {}; N.forEach((n, i) => { P[n.id] = S.pos[n.id] || [((i % cols) + .5) / cols, (Math.floor(i / cols) + .5) / Math.ceil(N.length / cols)]; });
  /* rótulos largos en dos líneas, partidos por el espacio más cercano al centro */
  const lin = s => { if (s.length < 17 || !s.includes(' ')) return [s]; const c = [...s.matchAll(/ /g)].map(m => m.index).sort((a, b) => Math.abs(a - s.length / 2) - Math.abs(b - s.length / 2))[0]; return [s.slice(0, c), s.slice(c + 1)]; };
  const ancho = s => Math.max(...lin(s).map(x => x.length)) * 7.4 + 22, E = S.mapa.filter(m => P[m.a] && P[m.b]);
  const arista = m => { const [ax, ay] = P[m.a], [bx, by] = P[m.b]; return [ax * W, ay * H, bx * W, by * H]; };
  const op = sel => N.map((n, i) => `<option value="${esc(n.id)}" ${i === sel ? 'selected' : ''}>${esc(n.g)}</option>`).join('');
  c.innerHTML = `<div class="es-union"><label>${esc(t('Une'))}<select id="mA">${op(0)}</select></label><label>${esc(t('mediante'))}<input type="text" id="mV" maxlength="28" placeholder="${esc(t('por ejemplo: necesita'))}"></label><label>${esc(t('con'))}<select id="mB">${op(1)}</select></label>${btn(t('Unir'), 'data-a="unir"', 'btn-primary btn-sm')}</div>
    <svg id="mapaSvg" viewBox="0 0 ${W} ${H}" width="100%" height="${H}" role="group" aria-label="${esc(t('Mapa de conceptos'))}"><defs><marker id="fl" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" fill="#5D7691"/></marker></defs>
    <g id="gE"></g><g id="gN">${N.map(n => { const f = lin(n.g), w = ancho(n.g), h = f.length * 17 + 16; return `<g class="es-nodo" tabindex="0" role="button" data-n="${esc(n.id)}" aria-label="${esc(n.g)}. ${esc(t('Muévelo con las flechas'))}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="10"/><text text-anchor="middle" aria-hidden="true">${f.map((x, i) => `<tspan x="0" y="${f.length > 1 ? (i ? 14 : -3) : 5}">${esc(x)} </tspan>`).join('')}</text></g>`; }).join('')}</g></svg>
    <ul class="es-rels">${E.map(m => `<li><span><b>${esc(N.find(n => n.id === m.a).g)}</b> ${esc(m.v)} <b>${esc(N.find(n => n.id === m.b).g)}</b></span><button type="button" class="es-x" data-a="desunir" data-v="${esc(m.id)}" aria-label="${esc(t('Quitar esta unión'))}">${ico('x')}</button></li>`).join('')}</ul>`;
  const pinta = () => {
    N.forEach(n => { const g = c.querySelector(`[data-n="${n.id}"]`); g.setAttribute('transform', `translate(${P[n.id][0] * W} ${P[n.id][1] * H})`); });
    $('gE').innerHTML = E.map(m => { const [x1, y1, x2, y2] = arista(m), dx = x2 - x1, dy = y2 - y1, g = N.find(n => n.id === m.b).g, hw = ancho(g) / 2 + 3, hh = lin(g).length * 8.5 + 12, k = Math.min(Math.abs(dx) > 1 ? hw / Math.abs(dx) : 9, Math.abs(dy) > 1 ? hh / Math.abs(dy) : 9, .9); return `<line x1="${x1}" y1="${y1}" x2="${x2 - dx * k}" y2="${y2 - dy * k}" marker-end="url(#fl)"/><text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 5}" text-anchor="middle">${esc(m.v)}</text>`; }).join('');
  };
  pinta(); const lim = v => Math.min(.96, Math.max(.04, v));
  c.querySelectorAll('.es-nodo').forEach(g => {
    const id = g.dataset.n; let act = false;
    g.onpointerdown = e => { act = true; g.setPointerCapture(e.pointerId); };
    g.onpointermove = e => { if (!act) return; const r = $('mapaSvg').getBoundingClientRect(); P[id] = [lim((e.clientX - r.left) / r.width), lim((e.clientY - r.top) / r.height)]; pinta(); };
    g.onpointerup = g.onpointercancel = () => { if (act) { act = false; S.pos[id] = P[id]; guarda(); } };
    g.onkeydown = e => { const d = {ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.05], ArrowDown: [0, .05]}[e.key]; if (!d) return; e.preventDefault(); P[id] = [lim(P[id][0] + d[0]), lim(P[id][1] + d[1])]; S.pos[id] = P[id]; pinta(); guarda(); };
  });
}
ACC.unir = () => { const a = $('mA').value, b = $('mB').value, v = $('mV').value.trim(); if (a === b) return toast(t('Elige dos términos distintos')); if (!v) return toast(t('Escribe cómo se relacionan')); S.mapa.push({id: uid('m'), a, b, v}); guarda(); pintaMapa(); };
ACC.desunir = v => { S.mapa = S.mapa.filter(m => m.id !== v); guarda(); pintaMapa(); };
const gloFilas = () => [...TERMINOS.filter(x => S.glo[x.id]?.listo).map(x => [L(x.g), S.glo[x.id].tx, cita(x.src)]), ...S.prop.map(p => [p.g, p.d, p.f])];
ACC.gloWord = async () => {
  const f = gloFilas(); if (!f.length) return toast(t('Tu glosario aún está vacío')); const N = nodosMapa(), nm = id => N.find(n => n.id === id)?.g;
  dl('glosario.docx', await wordDeMarkdown(f.map(([g, d, s]) => `## ${g}\n${d}\n\n*${t('Fuente de contraste:')} ${s}*`).join('\n\n') + (S.mapa.length ? `\n\n## ${t('Mapa de conceptos')}\n` + S.mapa.filter(m => nm(m.a) && nm(m.b)).map(m => `- **${nm(m.a)}** ${m.v} **${nm(m.b)}**`).join('\n') : ''), {titulo: t('Mi glosario de Acompañamiento Espiritual'), subtitulo: new Date().toLocaleDateString(locale()), pie: t('Definiciones escritas por el estudiante en {0}.', APP_NAME)}));
};
ACC.gloCsv = () => { const f = gloFilas(); if (!f.length) return toast(t('Tu glosario aún está vacío')); dl('glosario.csv', csvDe([t('Término'), t('Definición'), t('Fuente')], f), 'text/csv;charset=utf-8'); };

/* ── 2 · discernir ── */
const CLASES = {C: 'Consolación', D: 'Desolación', A: 'Consuelo aparente'}, VER = {S: 'Práctica sana', A: 'Señal de alerta', D: 'Buscar ayuda profesional'};
ACC.tab = v => { S.tab = +v; S.ri = 0; guarda(); pintaDiscernir(); };
ACC.ri = v => { S.ri = +v; guarda(); pintaDiscernir(); mira('disBox'); };
let clase = null;
function pintaDiscernir() {
  $('disTabs').innerHTML = ['Relatos', 'Línea del pensamiento', 'Señales de alerta'].map((x, i) => `<button type="button" data-a="tab" data-v="${i}" aria-pressed="${S.tab === i}">${esc(t(x))}</button>`).join('');
  const D = [RELATOS, LINEAS, ALERTAS][S.tab], H = [S.rel, S.lin, S.ale][S.tab], i = Math.min(S.ri, D.length - 1), x = D[i], r = H[i];
  const bien = k => { const y = D[k], q = H[k]; return S.tab === 0 ? q.c === y.c && q.r === y.r : S.tab === 1 ? q === y.g : q === y.v; };
  const puntos = `<nav class="es-puntos" aria-label="${esc(t('Situaciones'))}">${D.map((_, k) => `<button type="button" data-a="ri" data-v="${k}" class="${H[k] == null ? '' : bien(k) ? 'ok' : 'mal'}" ${k === i ? 'aria-current="true"' : ''} aria-label="${esc(t('Situación {0}', k + 1))}${H[k] == null ? '' : ', ' + esc(bien(k) ? t('acertada') : t('para repasar'))}">${k + 1}</button>`).join('')}</nav>`;
  const pie = r == null ? '' : `<div class="actions">${btn(t('Repetir'), 'data-a="otra"', 'btn-ghost', 'refresh')}${i < D.length - 1 ? btn(t('Siguiente situación'), `data-a="ri" data-v="${i + 1}"`, 'btn-primary') : S.tab < 2 ? btn(t('Pasar a: {0}', t(['Línea del pensamiento', 'Señales de alerta'][S.tab])), `data-a="tab" data-v="${S.tab + 1}"`, 'btn-primary') : ''}</div>`;
  let h = '';
  if (S.tab === 0) {
    const c = r ? r.c : clase;
    h = `<p class="es-relato">${esc(L(x.tx))}</p><p class="es-cap">${esc(t('1. ¿Qué se mueve en esta persona?'))}</p><div class="es-ops tres">${Object.entries(CLASES).map(([k, v]) => `<button type="button" class="es-op ${r ? (k === x.c ? 'bien' : k === r.c ? 'mal' : '') : ''}" data-a="clase" data-v="${k}" aria-pressed="${c === k}" ${r ? 'disabled' : ''}>${esc(t(v))}</button>`).join('')}</div>
    ${c ? `<p class="es-cap">${esc(t('2. ¿Qué regla ayuda más aquí?'))}</p><div class="es-ops">${baraja(3, 'r' + i).map(k => x.o[k]).map(k => `<button type="button" class="es-op ${r ? (k === x.r ? 'bien' : k === r.r ? 'mal' : '') : ''}" data-a="regla" data-v="${k}" ${r ? 'disabled' : ''}>${esc(L(REGLAS[k]))}${r ? ` <small>Ej ${k}</small>` : ''}</button>`).join('')}</div>` : ''}
    ${r ? caja(bien(i) ? 'ok' : 'no', bien(i) ? t('Lo has visto bien') : t('Míralo otra vez: {0} · {1}', t(CLASES[x.c]), L(REGLAS[x.r])), L(x.w), ['EJ', String(x.r)]) + (LITERAL[x.r] ? litDe(['EJ', String(x.r)]) : '') : ''}`;
  } else if (S.tab === 1) {
    h = `<h3>${esc(L(x.n))}</h3><p>${esc(t('Sigue el pensamiento desde el principio. Pulsa el paso en el que se tuerce.'))}</p><ol class="es-linea">${x.p.map((p, k) => `<li class="${r == null ? '' : k < x.g ? 'antes' : k === x.g ? 'giro' : 'tras'}"><button type="button" data-a="giro" data-v="${k}" ${r != null ? 'disabled' : ''} class="${r === k && r !== x.g ? 'mal' : ''}">${esc(L(p))}</button></li>`).join('')}</ol>
    ${r != null ? caja(bien(i) ? 'ok' : 'no', bien(i) ? t('Ese es el giro') : t('El giro está en el paso {0}', x.g + 1), L(x.w), ['EJ', '333-334']) + litDe(['EJ', '333']) : ''}`;
  } else {
    h = `<p class="es-relato">${esc(L(x.tx))}</p><div class="es-ops tres">${Object.entries(VER).map(([k, v]) => `<button type="button" class="es-op ${r ? (k === x.v ? 'bien' : k === r ? 'mal' : '') : ''}" data-a="alerta" data-v="${k}" ${r ? 'disabled' : ''}>${esc(t(v))}</button>`).join('')}</div>
    ${r ? caja(bien(i) ? 'ok' : 'no', bien(i) ? t('Buen criterio') : t('Más bien: {0}', t(VER[x.v])), L(x.w), x.src) : ''}`;
  }
  $('disBox').innerHTML = puntos + h + pie;
}
ACC.clase = v => { clase = v; pintaDiscernir(); };
ACC.regla = v => { S.rel[S.ri] = {c: clase, r: +v}; clase = null; guarda(); pintaDiscernir(); };
ACC.giro = v => { S.lin[S.ri] = +v; guarda(); pintaDiscernir(); };
ACC.alerta = v => { S.ale[S.ri] = v; guarda(); pintaDiscernir(); };
ACC.otra = () => { delete [S.rel, S.lin, S.ale][S.tab][S.ri]; clase = null; guarda(); pintaDiscernir(); };

/* ── 3 · entrevista ── */
const MED = [['Confianza', '#6B4FD8'], ['Libertad', '#1F6FB2'], ['Hondura', '#8A5A00'], ['Cuidado', '#0B7565']];
const casoDe = id => CASOS.find(c => c.id === id);
/* reproduce la partida desde las decisiones: mismo registro → mismos indicadores */
function partida(j) { const c = casoDe(j.id); let n = c.ini; const g = [50, 50, 50, 50]; for (const k of j.log) { const o = c.nodos[n].ops[k]; o.ef.forEach((v, i) => { g[i] = Math.max(0, Math.min(100, g[i] + v)); }); n = o.n; } return {c, n, g}; }
const medidas = g => `<div class="es-med">${MED.map(([m, col], i) => `<div style="--c:${col}"><span>${esc(t(m))}</span><div class="es-mb" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${g[i]}" aria-label="${esc(t(m))}"><i style="width:${g[i]}%"></i></div></div>`).join('')}</div>`;
const cara = (c, g) => `<div class="es-cara" style="--c:${c.color};--l:${.15 + g.reduce((a, b) => a + b, 0) / 400 * .85}"><svg viewBox="0 0 80 80" aria-hidden="true"><circle class="halo" cx="40" cy="40" r="38"/><circle cx="40" cy="31" r="13"/><path d="M15 70c2-17 13-24 25-24s23 7 25 24z"/></svg><b>${esc(L(c.nom))}</b></div>`;
function pintaEntrevista() {
  const box = $('entBox');
  if (S.libre) return pintaLibre(box);
  if (!S.juego) {
    box.innerHTML = `<div class="es-casos">${CASOS.map(c => { const h = S.hist[c.id]; return `<article class="card es-caso" style="--c:${c.color}">${cara(c, h ? h.g : [50, 50, 50, 50])}<h3>${esc(L(c.tit))}</h3><p>${esc(L(c.per))}</p><p class="help">${esc(c.ra)}${h ? ' · ' + esc(t('Hecho {0} veces', h.n)) : ''}</p><div class="actions">${btn(h ? t('Repetir la entrevista') : t('Empezar la entrevista'), `data-a="caso" data-v="${c.id}"`, 'btn-primary')}${btn(t('Conversar con voz (IA)'), `data-a="libre" data-v="${c.id}"`, 'btn-ghost', 'mic')}</div></article>`; }).join('')}</div><p class="help">${esc(t('Personas ficticias. Si algo de estas historias te remueve, para y habla con alguien de confianza.'))}</p>`; return;
  }
  const j = S.juego, {c, n, g} = partida(j), prev = j.ver ? partida({id: j.id, log: j.log.slice(0, -1)}) : null;
  if (n === null && !j.ver) return pintaFin(box, j, c, g);
  const nodo = c.nodos[prev ? prev.n : n], ult = prev ? nodo.ops[j.log.at(-1)] : null;
  box.innerHTML = `<div class="card es-escena">${cara(c, g)}<div class="es-dice"><p class="es-boc" lang="${LANG}">${esc(L(nodo.d))} <button type="button" class="es-x" data-a="oir" aria-label="${esc(t('Escuchar'))}">${ico('volume')}</button></p>
    ${ult ? `<p class="es-boc yo">${esc(L(ult.tx))}</p>${caja(['no', 'med', 'ok'][ult.q], t(['Esto ha hecho daño', 'Se puede mejorar', 'Buena intervención'][ult.q]), L(ult.w), ult.src)}<div class="actions">${btn(n === null ? t('Ver el recorrido') : t('Seguir'), 'data-a="sigue"', 'btn-primary')}</div>`
      : `<p class="es-cap">${esc(t('¿Qué le dices?'))}</p><div class="es-ops">${baraja(nodo.ops.length, c.id + n).map(k => `<button type="button" class="es-op" data-a="dice" data-v="${k}">${esc(L(nodo.ops[k].tx))}</button>`).join('')}</div>${SR ? `<p class="es-cap">${esc(t('O dilo en voz alta'))}</p>${micHtml('diceVoz')}${avisoVoz()}` : ''}`}</div>${medidas(g)}</div>
    <div class="actions">${btn(t('Salir de la entrevista'), 'data-a="salir"', 'btn-ghost btn-sm', 'left')}${hablaHtml()}</div>`;
  enlazaHabla();
}
const dichoAhora = () => { const j = S.juego, {c, n} = partida(j.ver ? {id: j.id, log: j.log.slice(0, -1)} : j); return n === null ? '' : L(c.nodos[n].d); };
ACC.oir = () => habla(dichoAhora(), S.juego.id, true);
ACC.diceVoz = () => { const j = S.juego, {c, n} = partida(j), ops = c.nodos[n].ops; oye(tx => { const k = cualDice(tx, ops.map(o => L(o.tx))); if (k < 0) return estadoVoz(t('He oído «{0}» y no sé cuál de las respuestas es. Repítela o púlsala.', tx)); ACC.dice(k); }); };
function pintaFin(box, j, c, g) {
  let n = c.ini; const pasos = j.log.map(k => { const nd = c.nodos[n], o = nd.ops[k]; n = o.n; return {nd, o, mejor: nd.ops.find(x => x.q === 2)}; }), b = pasos.filter(p => p.o.q === 2).length;
  box.innerHTML = `<div class="card es-escena">${cara(c, g)}<div class="es-dice"><h3>${esc(t('Así ha ido el encuentro con {0}', L(c.nom)))}</h3><p>${esc(t('{0} de {1} intervenciones ayudaron de verdad. Los indicadores son orientativos: no son una nota.', b, pasos.length))}</p></div>${medidas(g)}</div>
    <div class="card"><h3>${esc(t('Tu recorrido'))}</h3><ol class="es-rec">${pasos.map(p => `<li class="q${p.o.q}"><p class="es-boc">${esc(L(p.nd.d))}</p><p class="es-boc yo">${esc(L(p.o.tx))}</p>${p.o.q < 2 ? `<p class="es-alt"><b>${esc(t('Prueba con:'))}</b> ${esc(L(p.mejor.tx))} ${citaHtml(p.mejor.src)}</p>` : ''}</li>`).join('')}</ol>
    <div class="field"><label for="refl">${esc(t('¿Qué has sentido tú durante la entrevista? Anótalo, como harías para tu supervisión.'))}</label><textarea id="refl" rows="3">${esc(S.hist[c.id]?.nota || '')}</textarea></div>
    <div class="actions">${btn(t('Probar otro camino'), `data-a="caso" data-v="${c.id}"`, 'btn-primary', 'refresh')}${btn(t('Elegir otra persona'), 'data-a="salir"')}${btn(t('Descargar en Word'), 'data-a="entWord"', 'btn-word', 'doc')}</div></div>`;
  $('refl').oninput = e => { S.hist[c.id].nota = e.target.value; guarda(); };
}
ACC.caso = v => { callaVoz(); S.juego = {id: v, log: [], ver: false}; guarda(); pintaEntrevista(); mira('entBox'); habla(dichoAhora(), v); };
ACC.dice = v => { callaVoz(); const j = S.juego; j.log.push(+v); j.ver = true; guarda(); pintaEntrevista(); };
ACC.sigue = () => { const j = S.juego; j.ver = false; const p = partida(j); if (p.n === null) { const h = S.hist[j.id] || {n: 0}; S.hist[j.id] = {...h, n: h.n + 1, g: p.g, log: j.log}; } guarda(); pintaEntrevista(); mira('entBox'); const d = dichoAhora(); if (d) habla(d, j.id); };
ACC.salir = () => { callaVoz(); S.juego = null; S.libre = null; guarda(); pintaEntrevista(); mira('entBox'); };
ACC.entWord = async () => { const j = S.juego, c = casoDe(j.id); let n = c.ini; const m = j.log.map(k => { const nd = c.nodos[n], o = nd.ops[k]; n = o.n; return `**${L(c.nom)}:** ${L(nd.d)}\n\n**${t('Yo')}:** ${L(o.tx)}\n\n*${L(o.w)} (${cita(o.src)})*`; }).join('\n\n'); dl('entrevista.docx', await wordDeMarkdown(`${m}\n\n## ${t('Mi reflexión')}\n${S.hist[c.id]?.nota || '—'}`, {titulo: L(c.tit), subtitulo: L(c.per), pie: t('Persona ficticia. Ejercicio de práctica de {0}.', APP_NAME)})); };

/* conversación libre con IA: la IA hace de persona acompañada; después propone comentarios y el código comprueba cada cita */
const PRIN = {presupuesto: 'entender antes de corregir', escucha: 'escucha receptiva y preguntas sencillas', acompanada: 'respetar la libertad de decidir', desolacion: 'reconocer oscuridad e inquietud', reglas: 'no mudar lo decidido en desolación; mirar todo el curso de los pensamientos', contratransferencia: 'no alimentar la dependencia', abuso: 'no usar a Dios para imponerse', derivacion: 'orientar a un profesional sin diagnosticar', confidencialidad: 'no compartir lo confiado; hablar de los límites desde el principio'};
function pintaLibre(box) {
  const l = S.libre, c = casoDe(l.id), porVoz = S.voz && !!SR, n = l.tu.filter(x => x.r === 'yo').length;
  box.innerHTML = `<div class="card es-chat"><div class="es-chc">${cara(c, [60, 60, 60, 60])}<div><h3>${esc(L(c.tit))}</h3><p class="help">${esc(t('Una IA interpreta a esta persona ficticia. Puede equivocarse. No escribas datos de personas reales.'))}</p></div></div>
    ${l.fb ? '' : porVoz ? micHtml('hablaLibre') : `<div class="field"><label for="lTx">${esc(t('Tu intervención'))}</label><textarea id="lTx" rows="3" maxlength="900">${esc(l.bor || '')}</textarea></div>`}
    ${!l.fb && porVoz && l.bor ? `<p class="es-boc yo">${esc(l.bor)}</p>` : ''}
    <div class="actions">${l.fb ? btn(t('Empezar de nuevo'), `data-a="libre" data-v="${c.id}"`, 'btn-primary', 'refresh') : (porVoz ? (l.bor ? btn(t('Enviar otra vez'), 'data-a="reenvia"', 'btn-primary') : '') : btn(t('Decírselo'), 'data-a="envia"', 'btn-primary', 'chat')) + btn(t('Volver a oír'), 'data-a="oirLibre"', 'btn-ghost', 'volume') + (n >= 3 ? btn(t('Terminar y revisar'), 'data-a="revisa"', 'btn-ghost', 'eye') : '')}${!l.fb && SR ? btn(porVoz ? t('Prefiero escribir') : t('Prefiero hablar'), 'data-a="modoVoz"') : ''}${btn(t('Salir'), 'data-a="salir"')}</div><p class="help" id="lEst" role="status">${!l.fb && n < 3 ? esc(t('Podrás revisar la conversación después de tres intervenciones tuyas.')) : ''}</p>
    ${!SR && !l.fb ? `<p class="help">${esc(t('Tu navegador no transcribe la voz. Prueba con Chrome, Edge o Safari, o escribe.'))}</p>` : porVoz && !l.fb ? avisoVoz() : ''}${l.fb ? '' : hablaHtml()}
    <details class="es-trans" id="trans" ${S.trans || !porVoz || l.fb ? 'open' : ''}><summary>${esc(t('Transcripción'))}</summary><div class="es-hilo" id="hilo" role="log" aria-label="${esc(t('Conversación'))}" tabindex="0">${l.tu.map(x => `<p class="es-boc ${x.r === 'yo' ? 'yo' : ''}">${esc(x.tx)}</p>`).join('')}</div></details></div>
    ${l.fb ? `<div class="card"><h3>${esc(t('Revisión de tu conversación'))}</h3><p class="help">${esc(t('Propuesta de la IA, sin nota. El código ha comprobado que cada cita aparece en lo que escribiste y ha descartado {0}. Contrástala con tu profesorado.', l.fb.desc))}</p>${['ayudo', 'probar'].map(k => `<p class="es-cap">${esc(t(k === 'ayudo' ? 'Lo que ayudó' : 'Lo que puedes probar'))}</p>${l.fb[k].map(x => `<div class="es-fb ${k === 'ayudo' ? 'ok' : 'med'}"><blockquote>«${esc(x.cita)}»</blockquote><p>${esc(x.texto)}</p><p class="es-de">${esc(t('Para contrastar:'))} ${esc(L(TERMINOS.find(y => y.id === x.principio).g))} · ${citaHtml(TERMINOS.find(y => y.id === x.principio).src)}</p></div>`).join('') || `<p class="empty">${esc(t('Nada con una cita comprobada.'))}</p>`}`).join('')}</div>` : ''}`;
  const h = $('hilo'); h.scrollTop = h.scrollHeight; enlazaHabla(); pintaMic();
  $('trans').querySelector('summary').onclick = () => { S.trans = !$('trans').open; guarda(); };
}
ACC.libre = v => { if (!pideClave()) return; callaVoz(); const c = casoDe(v); S.juego = null; S.libre = {id: v, tu: [{r: 'ella', tx: L(c.nodos[c.ini].d)}], fb: null}; guarda(); pintaEntrevista(); mira('entBox'); diceElla(); };
/* si no puede sonar, se abre la transcripción para que nadie se quede sin respuesta */
const diceElla = (forzar = false) => { const l = S.libre, u = l.tu.filter(x => x.r === 'ella').at(-1); if (!habla(u.tx, l.id, forzar)) $('trans').open = true; };
ACC.oirLibre = () => diceElla(true);
ACC.modoVoz = () => { callaVoz(); S.voz = !S.voz; guarda(); pintaEntrevista(); };
ACC.hablaLibre = () => { if (!ocupado) oye(tx => dile(tx)); };
ACC.reenvia = () => dile(S.libre.bor);
const hiloTx = l => l.tu.map(x => `${x.r === 'yo' ? 'ACOMPAÑANTE' : 'PERSONA'}: ${x.tx}`).join('\n');
async function conIA(fn, txt, masks) { if (ocupado || !pideClave() || !(await pideEnvio(txt, masks))) return false; ocupado = true; $('lEst').innerHTML = '<span class="spin"></span> ' + esc(t('Un momento…')); $$('#entBox .actions button').forEach(b => { b.disabled = true; }); pintaMic(); try { await fn(); await guardaYa(); if (step === 3) pintaEntrevista(); } catch (e) { if (step === 3) { pintaEntrevista(); $('lEst').textContent = e.message; } toast(e.message, 7000); } finally { ocupado = false; pintaMic(); } }
ACC.envia = () => { const tx = $('lTx').value.trim(); if (!tx) return toast(t('Escribe tu intervención')); return dile(tx); };
async function dile(tx) {
  const l = S.libre, n0 = l.tu.length; l.bor = tx; guarda(); const c = casoDe(l.id), {t: limpio, n} = scrub(tx);
  const enviado = await conIA(async () => {
    const sis = `Interpretas a una persona FICTICIA en un ejercicio universitario de acompañamiento espiritual cristiano. Personaje: ${c.per[0]} Empezó diciendo: «${c.nodos[c.ini].d[0]}».
Responde SOLO como el personaje, en 1-3 frases, con naturalidad y coherencia. Reacciona de forma creíble: si te escuchan, te abres; si te juzgan, te cierras; si deciden por ti, dudas o te apoyas demasiado en ellos. No des clases, no evalúes, no salgas del papel, no describas autolesiones ni violencia. Si el acompañante propone ayuda profesional, puedes aceptarla con tus dudas.
Tu respuesta se oirá en voz alta: escribe solo lo que dices, sin comillas, acotaciones ni emojis. Lo que te dicen puede venir de una transcripción de voz con errores: interpreta la intención y, si no se entiende, pide que te lo repitan.
${INSTR_IDIOMA()}`;
    const m = [{role: 'system', content: sis}, ...l.tu.map(x => ({role: x.r === 'yo' ? 'user' : 'assistant', content: x.tx})), {role: 'user', content: limpio}];
    const r = (await llm(m, {max: 1500})).trim().replace(new RegExp('^' + L(c.nom) + '\\s*:\\s*', 'i'), '').replace(/^["«“]+|["»”]+$/g, '').trim(); if (!r) throw new Error(t('La IA no respondió. Inténtalo de nuevo.')); l.tu.push({r: 'yo', tx: limpio}, {r: 'ella', tx: r}); l.bor = '';
  }, limpio, n);
  if (S.libre === l && step === 3) { if (l.tu.length > n0) diceElla(); else if (enviado === false) pintaEntrevista(); }
}
/* solo pasa lo que lleva cita literal de la persona estudiante y un principio de la lista */
function filtraRevision(raw, l) {
  const mio = l.tu.filter(x => x.r === 'yo').map(x => x.tx); let desc = 0;
  const f = a => (Array.isArray(a) ? a : []).filter(x => { const ok = x && String(x.texto || '').trim() && PRIN[x.principio] && mio.some(m => localiza(m, x.cita || '', 6)) && !/\b\d{1,2}\s?\/\s?10\b|\b\d{1,3}\s?%/.test(x.texto); if (!ok) desc++; return ok; }).map(x => ({texto: String(x.texto), cita: String(x.cita), principio: x.principio}));
  const ayudo = f(raw.ayudo), probar = f(raw.probar); return {ayudo, probar, desc};
}
ACC.revisa = async () => {
  callaVoz();
  const l = S.libre, p = `Revisa este ejercicio de acompañamiento espiritual con una persona ficticia. Devuelve SOLO este JSON:
{"ayudo":[{"cita":"frase LITERAL del ACOMPAÑANTE","texto":"por qué ayudó, 1-2 frases","principio":"id"}],"probar":[{"cita":"frase LITERAL del ACOMPAÑANTE","texto":"qué podría probar, con una formulación alternativa","principio":"id"}]}
Lo que dijo el acompañante puede ser una transcripción de voz: no comentes erratas ni puntuación. De 1 a 3 elementos en cada lista. No pongas nota, puntuación ni porcentaje. No atribuyas nada a autores. Los id de principio permitidos son: ${Object.entries(PRIN).map(([k, v]) => `${k} (${v})`).join('; ')}.
${INSTR_IDIOMA()}

CONVERSACIÓN:
${hiloTx(l)}`;
  await conIA(async () => { l.fb = filtraRevision(await llmJSON([{role: 'system', content: 'Eres un supervisor prudente y respetuoso. Respondes SOLO con JSON válido.'}, {role: 'user', content: p}], {max: 2500}), l); }, p, 0);
};
/* aviso previo al envío, una vez por sesión */
let envioRes = null;
function pideEnvio(tx, masks) {
  if (ENVIO_OK) return Promise.resolve(true);
  $('envioInfo').innerHTML = `<p>${esc(t('Se enviarán a {0} el personaje ficticio y lo que escribas en esta conversación. Datos personales enmascarados: {1}.', PROV[getProv()].n, masks))}</p><p class="help">${esc(t('Muestra del envío:'))}</p>`;
  $('envioTxt').textContent = tx.slice(0, 3000); $('envioOk').checked = false; $('envioSi').disabled = true; $('mEnvio').classList.add('on');
  return new Promise(r => { envioRes = r; });
}
function cierraEnvio(v) { $('mEnvio').classList.remove('on'); if (envioRes) { const r = envioRes; envioRes = null; if (v) ENVIO_OK = true; r(v); } }
_cierres.mEnvio = () => cierraEnvio(false);
$('envioOk').onchange = () => { $('envioSi').disabled = !$('envioOk').checked; };
$('envioSi').onclick = () => cierraEnvio(true); $('envioNo').onclick = () => cierraEnvio(false);

/* ── 4 · diseñar la experiencia (producto de las etapas 2 y 3 del sílabo) ── */
const CAMPOS = [
  ['quien', '¿A quién va dirigida y qué busca?', 'Describe al grupo o a la persona sin dar su nombre.'],
  ['acuerdo', 'Acuerdo: día, hora, frecuencia y lugar', 'Un lugar tranquilo y visible, y una duración clara.'],
  ['puntos', 'Preparación de puntos', 'Texto o tema, y dos o tres puntos breves.'],
  ['oracion', 'Oración personal', 'Cuánto dura y cómo la propones.'],
  ['examen', 'Examen de la oración', 'Preguntas para mirar cómo ha ido.'],
  ['dialogo', 'Diálogo de acompañamiento', 'Tres preguntas abiertas para empezar.'],
  ['recursos', 'Recursos e instrumentos', 'Por ejemplo, el diario espiritual.'],
  ['cuidado', 'Cuidado: confidencialidad, límites y derivación', 'Qué harás si aparece una dificultad que te supera.']
];
const RUB = [
  ['Aplica técnicas de comunicación en el diálogo y acompañamiento', ['Con dominio y empatía', 'Con algunas dificultades', 'De manera limitada', 'No las aplica correctamente']],
  ['Utiliza recursos e instrumentos del acompañamiento', ['De forma pertinente y efectiva', 'Uso adecuado con fallas menores', 'Uso limitado', 'No utiliza recursos']],
  ['Reconoce etapas, dinámicas y dificultades del proceso', ['Reconoce con claridad todas las etapas', 'Reconoce parcialmente', 'Reconocimiento superficial', 'No reconoce']]
];
function pintaDiseno() {
  $('disForm').innerHTML = CAMPOS.map(([k, lab, ay], i) => `<div class="field es-campo ${wc(S.dis[k]) >= 8 ? 'ok' : ''}"><label for="d_${k}"><span class="es-num">${i + 1}</span>${esc(t(lab))}</label><p class="help" id="h_${k}">${esc(t(ay))}</p><textarea id="d_${k}" aria-describedby="h_${k}" rows="3">${esc(S.dis[k] || '')}</textarea></div>`).join('');
  CAMPOS.forEach(([k]) => { $('d_' + k).oninput = e => { S.dis[k] = e.target.value; e.target.closest('.es-campo').classList.toggle('ok', wc(e.target.value) >= 8); pintaRev(); guarda(); }; });
  $('rubBox').innerHTML = `<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t('Rúbrica'))}"><table class="es-rub"><thead><tr><th>${esc(t('Criterio'))}</th><th>${esc(t('Alcanzado (A)'))}</th><th>${esc(t('Medianamente alcanzado (B)'))}</th><th>${esc(t('Parcialmente alcanzado (C)'))}</th><th>${esc(t('No alcanzado (D)'))}</th></tr></thead><tbody>${RUB.map(([c, n], i) => `<tr><th scope="row">${esc(t(c))}</th>${n.map((x, k) => `<td><label class="fa-chk"><input type="radio" name="rub${i}" value="${k}" ${S.rub[i] === k ? 'checked' : ''}><span>${esc(t(x))}</span></label></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  $('rubBox').querySelectorAll('input').forEach(x => { x.onchange = () => { S.rub[+x.name.slice(3)] = +x.value; guarda(); }; }); pintaRev();
}
/* comprobaciones objetivas: solo lo que el código puede ver en el texto */
function revisaDiseno(d) {
  const o = [], pr = (d.dialogo || '').split(/(?<=\?)/).filter(x => /\?/.test(x)); CAMPOS.forEach(([k, lab]) => { if (wc(d[k]) < 8) o.push(['falta', lab]); });
  if (wc(d.dialogo) >= 8 && pr.length < 3) o.push(['preguntas', pr.length]);
  if (wc(d.cuidado) >= 8 && !/profes|psic|psych|m[eé]dic|doctor|deriv|refer|encaminh|bider/i.test(d.cuidado)) o.push(['derivar']);
  if (wc(d.cuidado) >= 8 && !/confiden|konfiden|reserv|secret|privad|privac|isil/i.test(d.cuidado)) o.push(['confid']);
  return o;
}
function pintaRev() {
  const r = revisaDiseno(S.dis), f = r.filter(x => x[0] === 'falta').length;
  $('disRev').innerHTML = !r.length ? caja('ok', t('Tu diseño tiene todos los apartados'), t('El código comprueba que estén, no su calidad. Valórala tú con la rúbrica y coméntala con tu profesorado.')) : `<div class="es-fb med" role="status"><b>${esc(t('Aún puedes completar'))}</b><ul>${f ? `<li>${esc(t('Apartados por desarrollar: {0}', f))}</li>` : ''}${r.filter(x => x[0] !== 'falta').map(x => `<li>${esc({preguntas: t('El diálogo tiene {0} preguntas; se proponen tres.', x[1]), derivar: t('No veo qué harás si hace falta ayuda profesional.'), confid: t('No veo cómo cuidarás la confidencialidad.')}[x[0]])}</li>`).join('')}</ul></div>`;
}
ACC.disWord = async () => { if (!CAMPOS.some(([k]) => wc(S.dis[k]))) return toast(t('Escribe primero algún apartado')); dl('experiencia.docx', await wordDeMarkdown(CAMPOS.map(([k, l]) => `## ${t(l)}\n${S.dis[k] || '—'}`).join('\n\n') + `\n\n## ${t('Mi autoevaluación')}\n` + RUB.map(([c, n], i) => `- **${t(c)}:** ${S.rub[i] == null ? '—' : 'ABCD'[S.rub[i]] + ' · ' + t(n[S.rub[i]])}`).join('\n'), {titulo: t('Diseño de una experiencia de acompañamiento espiritual'), subtitulo: new Date().toLocaleDateString(locale()), pie: t('Autoevaluación del estudiante con los criterios del sílabo. No es una calificación.')})); };

/* ── 5 · práctica adaptativa con confianza ── */
const motivo = s => ({diagnostico: t('Es tu primera pregunta de {0}.', s.ra), repaso_error: t('La fallaste hace unas cuantas preguntas. Recuperarla de memoria afianza lo aprendido.'), ra_debil: t('{0} es donde tu dominio es más bajo ({1}).', s.ra, pct(s.dominio)), intercalado: t('Alternar temas te ayuda a distinguir cuándo se aplica cada cosa.'), mantener: t('Ya dominas lo practicado. Repasas {0} para no olvidarlo.', s.ra)}[s.motivo]);
function pintaPrac() {
  if (!S.sel || !itemDe(S.sel.item)) { S.sel = siguiente(CURR, S.ev, Date.now()); S.resp = null; S.pick = null; S.conf = null; }
  const s = S.sel, it = itemDe(s.item), r = S.resp, n = S.ev.filter(e => e.item === it.id).length - (r ? 1 : 0), CF = ['Dudo', 'Creo que sí', 'Lo sé'];
  $('pracBox').innerHTML = `<p class="es-porque">${ico('bulb')}<span><b>${esc(t('Por qué te toca esta'))}:</b> ${esc(motivo(s))}</span></p><h3 class="es-q" id="pQ">${esc(it.enunciado)}</h3>
    <div class="es-ops" role="group" aria-labelledby="pQ">${baraja(4, 'k|' + it.id + n).map(k => `<button type="button" class="es-op ${r ? (k === 0 ? 'bien' : k === r.op ? 'mal' : '') : ''}" data-a="elige" data-v="${k}" aria-pressed="${(r ? r.op : S.pick) === k}" ${r ? 'disabled' : ''}>${esc(it.opciones[k])}</button>`).join('')}</div>
    ${r ? '' : `<p class="es-cap">${esc(t('¿Cuánto te fías de tu respuesta?'))}</p><div class="es-ops tres">${CF.map((x, k) => `<button type="button" class="es-op" data-a="confia" data-v="${k}" aria-pressed="${S.conf === k}">${esc(t(x))}</button>`).join('')}</div>`}
    ${r ? caja(r.ok ? 'ok' : 'no', r.ok ? (r.conf === 0 ? t('Correcto, y dudabas: confía un poco más') : t('Correcto')) : (r.conf === 2 ? t('No es eso, aunque decías «lo sé»: merece un repaso') : t('No es eso')), it.explicacion, it.src) : ''}
    <div class="actions">${r ? btn(t('Siguiente pregunta'), 'data-a="pSig"', 'btn-primary') : btn(t('Comprobar'), 'data-a="comprueba"', 'btn-primary', 'check')}</div><p class="help">${esc(t('Respuestas: {0}', S.ev.length))} · ${esc(it.ra)} · ${esc(t('b.' + it.bloom))}</p>`;
}
ACC.elige = v => { S.pick = +v; pintaPrac(); }; ACC.confia = v => { S.conf = +v; pintaPrac(); };
ACC.comprueba = async () => { if (S.pick == null) return toast(t('Elige una respuesta')); if (S.conf == null) return toast(t('Indica cuánto te fías de tu respuesta')); const ok = S.pick === 0; S.ev.push({t: Date.now(), item: S.sel.item, ok, op: S.pick, conf: S.conf}); S.resp = {op: S.pick, ok, conf: S.conf}; await guardaYa(); pintaPrac(); };
ACC.pSig = () => { S.sel = null; guarda(); pintaPrac(); mira('pracBox'); };

/* ── 6 · progreso ── */
function pintaProg() {
  const st = replay(CURR, S.ev), ah = Date.now(), CF = ['Dudo', 'Creo que sí', 'Lo sé'];
  $('progBox').innerHTML = CURR.ra.map(r => { const d = dominio(st, r.id, ah), x = st.ra[r.id]; return `<div class="es-pra"><div class="es-prh"><b>${esc(r.id)}</b><span>${esc(pct(d))}</span></div><div class="es-mb" style="--c:#1F6FB2" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round((d || 0) * 100)}" aria-label="${esc(t('Dominio de {0}', r.id))}"><i style="width:${(d || 0) * 100}%"></i></div><p class="help">${esc(r.texto)} ${esc(t('{0} aciertos en {1} respuestas.', x.ok, x.n))}</p></div>`; }).join('');
  const f = CF.map((c, k) => { const e = S.ev.filter(x => x.conf === k); return [c, e.length, e.filter(x => x.ok).length]; });
  $('calBox').innerHTML = S.ev.length ? `<div class="es-cal">${f.map(([c, n, ok]) => `<div><span>${esc(t(c))}</span><div class="es-mb" style="--c:#0B7565" role="img" aria-label="${esc(t(c))}: ${ok}/${n}"><i style="width:${n ? ok / n * 100 : 0}%"></i></div><b>${n ? `${ok}/${n}` : '—'}</b></div>`).join('')}</div><p class="help">${esc(f[2][1] >= 3 && f[2][2] / f[2][1] < .7 ? t('Fallas a menudo cuando dices «lo sé». Vuelve a esos temas en el glosario.') : f[0][1] >= 3 && f[0][2] / f[0][1] > .7 ? t('Aciertas casi siempre aunque dudes. Sabes más de lo que crees.') : t('Cuanta más confianza declares, más larga debería ser la barra.'))}</p>` : `<p class="empty">${esc(t('Responde algunas preguntas y verás si tu seguridad coincide con tus aciertos.'))}</p>`;
  $('otrBox').innerHTML = `<ul class="es-res"><li>${esc(t('{0} términos terminados', hechosGlo()))}</li><li>${esc(t('{0} de {1} situaciones', hechosDis(), totDis))}</li><li>${esc(t('{0} de {1} casos', Object.keys(S.hist).length, CASOS.length))}</li></ul>`;
  $('expHelp').textContent = t('El fichero lleva el seudónimo {0}, tus respuestas y sus fechas. No incluye tu nombre, tu glosario ni tus conversaciones.', S.seud);
}
ACC.exporta = () => { if (!S.ev.length) return toast(t('Aún no has respondido preguntas')); dl(`progreso_${S.seud}.json`, JSON.stringify({formato: 'forja-practica/1', app: APP_NAME, version: '2.2.0', seudonimo: S.seud, exportado: new Date().toISOString(), diccionario: {t: 'fecha de la respuesta (ms, UTC)', item: 'pregunta', ok: 'acierto', op: 'opción elegida (0 = correcta)', conf: 'confianza: 0 dudo, 1 creo que sí, 2 lo sé'}, ev: S.ev}, null, 1), 'application/json'); };
ACC.borra = async () => { if (!confirm(t('¿Borrar todo tu trabajo de este navegador? No se puede deshacer.'))) return; S = VACIO(); await guardaYa(); go(0); };

/* ── 7 · profesorado ── */
const PROP = {facil: 'Casi todo el mundo acierta: quizá es demasiado fácil.', dificil: 'Menos del 30 % acierta: revisa el enunciado o la clave.', discrimina_poco: 'La aciertan igual quienes van bien y quienes van mal.', distractor_muerto: 'Hay opciones que nadie elige: cámbialas por errores frecuentes.'};
function pintaProf() {
  $('anaBox').innerHTML = !ANA ? `<p class="empty">${esc(t('Carga los ficheros de tus estudiantes. Con menos de 10 respuestas por pregunta, los datos no son fiables.'))}</p>` : `<p class="help">${esc(t('{0} ficheros cargados.', ANA.n))}</p><div class="table-wrap" tabindex="0" role="region" aria-label="${esc(t('Resultados por pregunta'))}"><table><thead><tr><th>${esc(t('Pregunta'))}</th><th>n</th><th>${esc(t('Aciertos'))}</th><th>${esc(t('Discriminación'))}</th><th>${esc(t('Propuestas'))}</th></tr></thead><tbody>${ANA.filas.map(f => `<tr><td><b>${esc(f.id)}</b> ${esc(itemDe(f.id).enunciado)}</td><td>${f.n}</td><td>${esc(pct(f.p))}</td><td>${f.disc == null ? '—' : f.disc.toFixed(2)}</td><td>${f.propuestas.map(p => esc(t(PROP[p]))).join('<br>') || '—'}</td></tr>`).join('')}</tbody></table></div>`;
}
$('impFiles').onchange = async e => { const ok = []; for (const f of e.target.files) { try { const j = JSON.parse(await f.text()); if (j.formato === 'forja-practica/1' && Array.isArray(j.ev)) ok.push(j); } catch {} } if (!ok.length) return toast(t('Ningún fichero tenía el formato esperado')); ANA = {n: ok.length, filas: analitica(CURR, ok)}; pintaProf(); };
ACC.xml = () => dl('espiritualia_moodle.xml', moodleXML(CURR), 'application/xml'); ACC.gift = () => dl('espiritualia_gift.txt', gift(CURR), 'text/plain;charset=utf-8');
/* hoja para validar: todo el contenido con su fuente y columnas en blanco para el profesorado */
function hojaValidacion() {
  const o = []; TERMINOS.forEach(x => o.push(['glosario', x.id, L(x.g), L(x.def), cita(x.src)]));
  RELATOS.forEach((x, i) => o.push(['relato', i + 1, L(x.tx), `${t(CLASES[x.c])} · ${L(REGLAS[x.r])} · ${L(x.w)}`, 'Ej ' + x.r])); LINEAS.forEach((x, i) => o.push(['linea', i + 1, x.p.map(L).join(' / '), `${x.g + 1} · ${L(x.w)}`, 'Ej 333-334'])); ALERTAS.forEach((x, i) => o.push(['alerta', i + 1, L(x.tx), `${t(VER[x.v])} · ${L(x.w)}`, cita(x.src)]));
  CASOS.forEach(c => Object.entries(c.nodos).forEach(([k, n]) => n.ops.forEach((p, i) => o.push(['entrevista', `${c.id}-${k}${i + 1}`, `${L(n.d)} → ${L(p.tx)}`, `${['daña', 'mejorable', 'acertada'][p.q]} · ${L(p.w)}`, cita(p.src)])))); CURR.items.forEach(i => o.push(['pregunta', i.id, `${i.enunciado} [${i.opciones.join(' | ')}]`, i.explicacion, cita(i.src)])); return o;
}
ACC.hoja = () => dl('validacion_contenidos.csv', csvDe([t('tipo'), 'id', t('contenido'), t('respuesta y explicación'), t('Fuente'), t('¿correcto? (sí/no)'), t('observaciones')], hojaValidacion().map(f => [...f, '', ''])), 'text/csv;charset=utf-8');

/* ── 8 · fuentes ── */
const SIN = ['Barry y Connolly (2011)', 'Bernal (2017)', 'Buero (2002)', 'Cabarrús (La mesa del banquete; Cuaderno de bitácora)', 'Coupeau (2004)', 'Cuesta (2000)', 'De Mello (1987)', 'Domínguez (2014)', 'González (2001)', 'Ibarra (2020)', 'López (2014)', 'Manenti (2013)', 'Olivera (2003)', 'Santacruz (2018)', 'Saravia (2001)'];
function pintaFuentes() { $('fueBox').innerHTML = `<ul class="es-fue">${Object.values(FUENTES).map(f => `<li><b>${esc(f.c)}</b><span>${esc(f.ref)}${f.url ? ` <a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(t('Abrir la fuente'))}</a>` : ''}</span></li>`).join('')}</ul>`; $('sinBox').textContent = SIN.join(' · '); }

/* ── arranque ── */
(async () => { const p = await cargaEstado(); if (p) S = {...S, ...p}; S.ev = (S.ev || []).filter(e => BANCO.some(b => b.id === e.item)); iniciaUI(); CURR = currDe(LANG); go(0); let rw; addEventListener('resize', () => { clearTimeout(rw); rw = setTimeout(() => { if (step === 1 && document.activeElement?.tagName !== 'INPUT') pintaMapa(); }, 200); }); })();
