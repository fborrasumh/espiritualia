/* ══ Motor de práctica adaptativa: lógica pura, sin interfaz (se prueba en Node).
   Todo se deriva de la lista de eventos: mismos eventos y misma fecha → mismo estado y misma ruta (determinista).
   Modelo: Elo por resultado de aprendizaje (RA) con olvido por tiempo; dificultad inicial del ítem según su nivel de Bloom. ══ */
const BLOOM = ['recordar', 'comprender', 'aplicar', 'analizar', 'evaluar', 'crear'];
const BLOOM_B = {recordar: -1, comprender: -0.5, aplicar: 0, analizar: 0.5, evaluar: 1, crear: 1.2};
const MOTOR = {K0: 0.6, KMIN: 0.15, OLVIDO_DIA: 0.04, OLVIDO_MAX: 1, OBJETIVO: 0.7, DOMINADO: 0.85, DIA: 864e5};
const pElo = (th, b) => 1 / (1 + Math.exp(-(th - b)));
const bItem = it => BLOOM_B[it.bloom] ?? 0;

/* reconstruye el estado a partir de los eventos {t (ms), item, ok (bool), op (índice elegido)} */
function replay(curr, ev) {
  const items = new Map(curr.items.map(i => [i.id, i]));
  const ra = {}; curr.ra.forEach(r => { ra[r.id] = {th: 0, n: 0, ok: 0, last: null}; });
  const it = {}; curr.items.forEach(i => { it[i.id] = {n: 0, ok: 0, last: null, ultOk: null, pos: -1}; });
  (ev || []).forEach((e, k) => {
    const i = items.get(e.item); if (!i || !ra[i.ra]) return;
    const r = ra[i.ra], s = it[i.id], K = Math.max(MOTOR.KMIN, MOTOR.K0 / (1 + 0.15 * r.n));
    r.th += K * ((e.ok ? 1 : 0) - pElo(r.th, bItem(i))); r.n++; if (e.ok) r.ok++; r.last = e.t;
    s.n++; if (e.ok) s.ok++; s.last = e.t; s.ultOk = !!e.ok; s.pos = k;
  });
  return {ra, it};
}
/* dominio efectivo de un RA en la fecha «ahora»: el Elo con el olvido aplicado (0-1) */
function dominio(st, raId, ahora) {
  const r = st.ra[raId]; if (!r || !r.n) return null;
  const dias = r.last == null ? 0 : Math.max(0, (ahora - r.last) / MOTOR.DIA);
  return pElo(r.th - Math.min(MOTOR.OLVIDO_MAX, MOTOR.OLVIDO_DIA * dias), 0);
}
/* elige la siguiente actividad y devuelve el motivo (códigos que la interfaz redacta en el idioma de la persona) */
function siguiente(curr, ev, ahora) {
  ev = ev || []; const st = replay(curr, ev), N = ev.length;
  const porRA = id => curr.items.filter(i => i.ra === id);
  const reciente = id => st.it[id].pos >= 0 && N - 1 - st.it[id].pos < 3;
  /* 1. diagnóstico: un ítem (el más sencillo) de cada RA aún sin practicar */
  for (const r of curr.ra) {
    if (st.ra[r.id].n) continue;
    const c = porRA(r.id).sort((a, b) => bItem(a) - bItem(b) || cmpId(a, b))[0];
    if (c) return {item: c.id, ra: r.id, motivo: 'diagnostico'};
  }
  /* 2. práctica de recuperación espaciada: un error de hace al menos 2 actividades vuelve a salir */
  const errores = curr.items.filter(i => st.it[i.id].n && st.it[i.id].ultOk === false && st.it[i.id].n < 3 && N - 1 - st.it[i.id].pos >= 2).sort((a, b) => st.it[a.id].pos - st.it[b.id].pos);
  if (errores.length) return {item: errores[0].id, ra: errores[0].ra, motivo: 'repaso_error'};
  /* 3. el RA con más necesidad: poco dominio × peso en la evaluación; intercalado si los dos últimos fueron del mismo RA */
  const prio = curr.ra.filter(r => porRA(r.id).length).map(r => {
    const d = dominio(st, r.id, ahora) ?? 0.5, peso = Number(r.peso) || 0;
    return {id: r.id, d, p: (1 - d) * (0.5 + peso / 100)};
  }).sort((a, b) => b.p - a.p || cmpStr(a.id, b.id));
  if (!prio.length) return null;
  const ult = ev.slice(-2).map(e => (curr.items.find(i => i.id === e.item) || {}).ra);
  let elegido = prio[0], motivo = prio[0].d >= MOTOR.DOMINADO ? 'mantener' : 'ra_debil';
  if (prio.length > 1 && ult.length === 2 && ult[0] === ult[1] && ult[0] === prio[0].id) { elegido = prio[1]; motivo = 'intercalado'; }
  /* dentro del RA: el ítem con probabilidad de acierto más cercana al objetivo (≈70 %), evitando los 3 últimos */
  const th = st.ra[elegido.id].th;
  let cands = porRA(elegido.id).filter(i => !reciente(i.id)); if (!cands.length) cands = porRA(elegido.id);
  cands.sort((a, b) => Math.abs(pElo(th, bItem(a)) - MOTOR.OBJETIVO) - Math.abs(pElo(th, bItem(b)) - MOTOR.OBJETIVO) || st.it[a.id].n - st.it[b.id].n || cmpId(a, b));
  return {item: cands[0].id, ra: elegido.id, motivo, dominio: elegido.d};
}
function cmpStr(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
function cmpId(a, b) { return cmpStr(a.id, b.id); }

/* comprobación del currículo generado por la IA: el código decide qué se acepta (devuelve una lista de problemas, [] = válido) */
function validaCurriculo(curr) {
  const p = [], ids = new Set(), raIds = new Set();
  if (!curr || !Array.isArray(curr.ra) || !curr.ra.length) return ['sin_ra'];
  curr.ra.forEach(r => { if (!r.id || raIds.has(r.id)) p.push('ra_id:' + (r.id || '?')); raIds.add(r.id); if (!String(r.texto || '').trim()) p.push('ra_texto:' + r.id); });
  const suma = curr.ra.reduce((s, r) => s + (Number(r.peso) || 0), 0); if (suma > 100.5) p.push('pesos:' + suma);
  (curr.items || []).forEach(i => {
    if (!i.id || ids.has(i.id)) p.push('item_id:' + (i.id || '?')); ids.add(i.id);
    if (!raIds.has(i.ra)) p.push('item_ra:' + i.id);
    if (!BLOOM.includes(i.bloom)) p.push('item_bloom:' + i.id);
    const op = (i.opciones || []).map(o => String(o).trim().toLowerCase());
    if (op.length < 2 || op.length > 5) p.push('item_opciones:' + i.id);
    if (new Set(op).size !== op.length || op.some(o => !o)) p.push('item_repetidas:' + i.id);
    if (!Number.isInteger(i.correcta) || i.correcta < 0 || i.correcta >= op.length) p.push('item_correcta:' + i.id);
    if (!String(i.enunciado || '').trim()) p.push('item_enunciado:' + i.id);
  });
  curr.ra.forEach(r => { if (!(curr.items || []).some(i => i.ra === r.id)) p.push('ra_sin_items:' + r.id); });
  return p;
}

/* analítica de ítems a partir de varios ficheros exportados por el alumnado (cada uno: {seudonimo, ev:[…]}) */
function analitica(curr, exportes) {
  const al = exportes.map(x => {
    const ult = {}; (x.ev || []).forEach(e => { ult[e.item] = ult[e.item] || e; });   // primer intento de cada ítem
    const tot = Object.values(ult).filter(e => e.ok).length / Math.max(1, Object.keys(ult).length);
    return {ult, tot};
  });
  return curr.items.map(i => {
    const r = al.filter(a => a.ult[i.id]); const n = r.length;
    const x = r.map(a => a.ult[i.id].ok ? 1 : 0), y = r.map(a => a.tot);
    const p = n ? x.reduce((s, v) => s + v, 0) / n : null;
    let disc = null;
    if (n >= 5 && p > 0 && p < 1) {
      const my = y.reduce((s, v) => s + v, 0) / n, sy = Math.sqrt(y.reduce((s, v) => s + (v - my) ** 2, 0) / n);
      const m1 = y.filter((v, k) => x[k]).reduce((s, v) => s + v, 0) / x.filter(Boolean).length;
      const m0 = y.filter((v, k) => !x[k]).reduce((s, v) => s + v, 0) / x.filter(v => !v).length;
      disc = sy > 0 ? (m1 - m0) / sy * Math.sqrt(p * (1 - p)) : null;
    }
    const elegidas = (i.opciones || []).map((_, k) => r.filter(a => a.ult[i.id].op === k).length);
    const muertos = n >= 10 ? elegidas.map((c, k) => k !== i.correcta && c === 0 ? k : -1).filter(k => k >= 0) : [];
    const propuestas = [];
    if (n >= 10 && p > 0.95) propuestas.push('facil');
    if (n >= 10 && p < 0.3) propuestas.push('dificil');
    if (disc != null && disc < 0.15) propuestas.push('discrimina_poco');
    if (muertos.length) propuestas.push('distractor_muerto');
    return {id: i.id, ra: i.ra, n, p, disc, elegidas, muertos, propuestas};
  });
}

/* exportaciones del banco de ítems: Moodle XML y GIFT */
const xmlEsc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function moodleXML(curr) {
  const q = curr.items.map(i => `  <question type="multichoice">
    <name><text>${xmlEsc(i.id + ' · ' + i.ra)}</text></name>
    <questiontext format="plain_text"><text>${xmlEsc(i.enunciado)}</text></questiontext>
    <generalfeedback format="plain_text"><text>${xmlEsc(i.explicacion || '')}</text></generalfeedback>
    <single>true</single><shuffleanswers>true</shuffleanswers><answernumbering>abc</answernumbering>
${i.opciones.map((o, k) => `    <answer fraction="${k === i.correcta ? 100 : 0}" format="plain_text"><text>${xmlEsc(o)}</text></answer>`).join('\n')}
    <tags><tag><text>${xmlEsc(i.ra)}</text></tag><tag><text>${xmlEsc(i.bloom)}</text></tag></tags>
  </question>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<quiz>\n  <question type="category"><category><text>$course$/${xmlEsc((curr.asignatura && curr.asignatura.nombre) || 'Asignatura')}</text></category></question>\n${q}\n</quiz>\n`;
}
const giftEsc = s => String(s).replace(/([~=#{}:\\])/g, '\\$1');
function gift(curr) {
  return curr.items.map(i => `// ${i.ra} · ${i.bloom}\n::${giftEsc(i.id)}::${giftEsc(i.enunciado)} {\n${i.opciones.map((o, k) => (k === i.correcta ? '=' : '~') + giftEsc(o)).join('\n')}\n####${giftEsc(i.explicacion || '')}\n}`).join('\n\n') + '\n';
}
if (typeof module !== 'undefined') module.exports = {BLOOM, BLOOM_B, MOTOR, pElo, replay, dominio, siguiente, validaCurriculo, analitica, moodleXML, gift};
