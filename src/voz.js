/* ══ Voz. Mismo sistema que FamilIA (github.com/fborrasumh/familia): el navegador transcribe lo que dices, se envía al callar
   y la persona responde en voz alta con las voces del sistema. ══ */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const VOZ = {lucia: 'f', mateo: 'm', rosa: 'f'};
let rec = null, escuchando = false;
function habla(txt, id, forzar = false) {
  if ((!forzar && !S.habla) || !window.speechSynthesis) return false;
  try {
    speechSynthesis.cancel();
    const loc = LOCALE[LANG], cod = v => (v.lang || '').replace('_', '-'), todas = speechSynthesis.getVoices(), vs = todas.filter(v => cod(v).toLowerCase().startsWith(LANG));
    if (todas.length && !vs.length) { toast(t('Tu dispositivo no tiene voz en este idioma. Lee la transcripción.'), 6000); return false; }
    const u = new SpeechSynthesisUtterance(txt), v = vs.find(v => cod(v) === loc) || vs[0]; u.lang = loc; if (v) u.voice = v;
    u.pitch = VOZ[id] === 'f' ? 1.15 : .85; u.rate = 1;
    const marca = on => document.querySelector('#entBox .es-cara')?.classList.toggle('habla', on);
    u.onstart = () => marca(true); u.onend = u.onerror = () => marca(false);
    speechSynthesis.speak(u); return true;
  } catch { return false; }
}
function pintaMic() {
  const b = $('btnMic'); if (!b) return;
  b.setAttribute('aria-pressed', String(escuchando)); b.classList.toggle('rec', escuchando); b.disabled = ocupado;
  b.querySelector('span').textContent = escuchando ? t('Escuchando… pulsa para parar') : t('Pulsa y habla');
}
const estadoVoz = x => { const e = $('vEst'); if (e) e.textContent = x; };
function callaVoz() { try { window.speechSynthesis && speechSynthesis.cancel(); } catch {} if (rec) { rec.onend = rec.onresult = rec.onerror = null; try { rec.abort(); } catch {} rec = null; } escuchando = false; }
/* escucha una intervención y, al terminar, llama a fin(texto) */
function oye(fin) {
  if (!SR) return toast(t('Tu navegador no transcribe la voz. Prueba con Chrome, Edge o Safari, o escribe.'), 7000);
  if (escuchando) { try { rec.stop(); } catch {} return; }
  callaVoz(); let dicho = '', fallo = false;
  rec = new SR(); rec.lang = LOCALE[LANG]; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
  rec.onresult = e => { let inter = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const r = e.results[i]; if (r.isFinal) dicho += r[0].transcript + ' '; else inter += r[0].transcript; } estadoVoz('«' + (dicho + inter).trim() + '»'); };
  rec.onerror = e => {
    const per = t('No hay permiso para usar el micrófono. Actívalo en el navegador o escribe.');
    const m = {'not-allowed': per, 'service-not-allowed': per, 'no-speech': t('No se ha oído nada. Vuelve a intentarlo.'), network: t('Transcribir la voz necesita conexión. Puedes escribir.'), 'audio-capture': t('No se encuentra ningún micrófono.'), 'language-not-supported': t('Tu navegador no transcribe este idioma. Puedes escribir.')}[e.error];
    if (m) { fallo = true; estadoVoz(m); }
  };
  rec.onend = () => { rec = null; escuchando = false; pintaMic(); if (dicho.trim()) fin(dicho.trim()); else if (!fallo) estadoVoz(t('No se ha oído nada. Vuelve a intentarlo.')); };
  try { rec.start(); escuchando = true; pintaMic(); estadoVoz(t('Habla ahora. Se envía cuando te callas.')); } catch { rec = null; escuchando = false; pintaMic(); }
}
/* en la entrevista guiada: ¿cuál de las respuestas ha dicho? −1 si no está claro */
function cualDice(dicho, ops) {
  const pal = s => new Set(norm(s).split(/[^\p{L}\p{N}]+/u).filter(w => w.length > 2)), d = pal(dicho);
  const p = ops.map((o, i) => { const w = pal(o); return [i, w.size ? [...w].filter(x => d.has(x)).length / w.size : 0]; }).sort((a, b) => b[1] - a[1]);
  return p[0][1] >= .34 && p[0][1] - (p[1]?.[1] || 0) >= .15 ? p[0][0] : -1;
}
const micHtml = accion => `<div class="es-voz"><button type="button" class="es-mic" id="btnMic" data-a="${accion}" aria-pressed="false">${ico('mic')}<span>${esc(t('Pulsa y habla'))}</span></button><p id="vEst" role="status"></p></div>`;
const hablaHtml = () => `<label class="fa-chk es-hab"><input type="checkbox" id="chkHabla" ${S.habla ? 'checked' : ''}><span>${esc(t('La persona habla en voz alta'))}</span></label>`;
const enlazaHabla = () => { const e = $('chkHabla'); if (e) e.onchange = () => { S.habla = e.checked; if (!S.habla) try { speechSynthesis.cancel(); } catch {} guarda(); }; };
const avisoVoz = () => `<p class="help">${esc(t('Tu navegador transcribe tu voz. En Chrome y Edge, el audio puede pasar por servidores de Google o Microsoft.'))}</p>`;
