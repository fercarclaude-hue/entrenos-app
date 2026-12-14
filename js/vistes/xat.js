// Pestanya Xat (fase 7): conversa amb Google Gemini a través d'Apps Script (la clau mai arriba a l'app).
// L'historial és de la sessió (sessionStorage): es perd en tancar l'app o amb «Nova conversa».
var VistaXat = (function () {
  const TX = T.xat;
  const CLAU_HIST = 'entrenaments.xat', CLAU_PRIV = 'entrenaments.xat.privacitat';
  let missatges = llegir();  // [{ rol: 'usuari' | 'model', text }]
  let esperant = false, error = null, actiu = null, comprovant = false, esborrany = '';
  let cont = null, estat = null;

  function llegir() { try { return JSON.parse(sessionStorage.getItem(CLAU_HIST)) || []; } catch (e) { return []; } }
  function desar() { try { sessionStorage.setItem(CLAU_HIST, JSON.stringify(missatges.slice(-40))); } catch (e) { /* res */ } }
  const privacitatAcceptada = () => localStorage.getItem(CLAU_PRIV) === '1';

  // ---------- render ----------
  // Si la vista ja està pintada (p. ej. arriben dades noves), només es repinta la conversa: així no es perd
  // el que s'està escrivint ni es tanca el teclat.
  function render(c, e) {
    estat = e;
    if (c === cont && c.querySelector('#xat-arrel')) { pintar(); return; }
    cont = c;
    const boto = `<button class="btn-icona" type="button" id="xat-nova" aria-label="${F.esc(TX.nova)}"${missatges.length ? '' : ' hidden'}>${UI.ICONES.nova}</button>`;
    if (!privacitatAcceptada()) {
      cont.innerHTML = UI.cap(TX.titol, F.esc(TX.sub)) + `<main id="xat-arrel"><section class="card">
        <h2>${F.esc(TX.privacitat.titol)}</h2><p>${F.esc(TX.privacitat.text)}</p>
        <button class="btn ample" type="button" id="xat-accepta">${F.esc(TX.privacitat.accepta)}</button></section></main>`;
      cont.querySelector('#xat-accepta').addEventListener('click', () => {
        localStorage.setItem(CLAU_PRIV, '1');
        cont = null; render(c, estat);
      });
      return;
    }
    cont.innerHTML = UI.cap(TX.titol, F.esc(TX.sub), boto) +
      `<main id="xat-arrel" class="xat"><div id="xat-llista" class="xat-llista" role="log" aria-live="polite"></div></main>
      <form id="xat-form" class="composer" novalidate>
        <label for="xat-text" class="ocult-visual">${F.esc(TX.placeholder)}</label>
        <textarea id="xat-text" rows="1" maxlength="2000" placeholder="${F.esc(TX.placeholder)}" enterkeyhint="send"></textarea>
        <button class="btn-icona envia" type="submit" aria-label="${F.esc(TX.envia)}">${UI.ICONES.envia}</button>
      </form>`;
    const text = cont.querySelector('#xat-text');
    text.value = esborrany;
    ajustar(text);
    text.addEventListener('input', () => { esborrany = text.value; ajustar(text); });
    text.addEventListener('keydown', (ev) => {
      // A l'ordinador, Retorn envia (Maj+Retorn fa un salt de línia). Al mòbil, Retorn és un salt de línia.
      if (ev.key === 'Enter' && !ev.shiftKey && !matchMedia('(pointer: coarse)').matches) { ev.preventDefault(); enviar(text.value); }
    });
    cont.querySelector('#xat-form').addEventListener('submit', (ev) => { ev.preventDefault(); enviar(text.value); });
    cont.querySelector('#xat-nova').addEventListener('click', () => {
      if (esperant || !confirm(TX.confirmaNova)) return;
      missatges = []; error = null; desar(); pintar();
    });
    cont.querySelector('#xat-llista').addEventListener('click', (ev) => {
      const p = ev.target.closest('[data-pregunta]');
      if (p) enviar(p.dataset.pregunta);
      if (ev.target.closest('[data-reintenta]')) { error = null; esperant = true; pintar(); preguntar(); }
      if (ev.target.closest('[data-comprova]')) comprovar(true);
    });
    pintar();
    if (actiu === null) comprovar(false);
  }

  function ajustar(t) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight, 132) + 'px'; }

  function pintar() {
    if (!cont) return;
    const llista = cont.querySelector('#xat-llista');
    if (!llista) return;
    const nova = cont.querySelector('#xat-nova');
    if (nova) nova.hidden = !missatges.length;
    let h = '';
    if (actiu === false) h += targetaActivar();
    if (!missatges.length) {
      h += bombolla('model', `<p>${F.esc(TX.intro)}</p>`) +
        `<div class="xat-suggerides" role="group" aria-label="${F.esc(TX.preguntesSuggerides)}">` +
        TX.suggerides.map(q => `<button type="button" class="xip" data-pregunta="${F.esc(q)}"${actiu === false ? ' disabled' : ''}>${F.esc(q)}</button>`).join('') + '</div>';
    }
    missatges.forEach(m => { h += bombolla(m.rol, m.rol === 'model' ? format(m.text) : `<p>${F.esc(m.text)}</p>`.replace(/\n/g, '<br>')); });
    if (esperant) {
      h += `<div class="bombolla model escrivint" role="status"><span class="ocult-visual">${F.esc(TX.escrivint)}</span>
        <span class="punts" aria-hidden="true"><i></i><i></i><i></i></span></div>`;
    }
    if (error) {
      h += `<div class="bombolla error" role="alert"><p>${F.esc(textError(error))}</p>
        ${error.message === 'xat_sense_clau' ? '' : `<button class="btn text" type="button" data-reintenta>${F.esc(TX.tornaAProvar)}</button>`}</div>`;
    }
    llista.innerHTML = h;
    const boto = cont.querySelector('.composer .envia'), text = cont.querySelector('#xat-text');
    if (boto) boto.disabled = esperant || actiu === false;
    if (text) text.disabled = actiu === false;
    // Amb la conversa buida i el xat sense activar, es mostra des de dalt (els passos per a activar-lo)
    const avall = !(actiu === false && !missatges.length);
    requestAnimationFrame(() => window.scrollTo(0, avall ? document.documentElement.scrollHeight : 0));
  }

  function bombolla(rol, html) {
    return `<div class="bombolla ${rol === 'usuari' ? 'usuari' : 'model'}"><span class="ocult-visual">${F.esc(rol === 'usuari' ? TX.tu : TX.assistent)}: </span>${html}</div>`;
  }

  function targetaActivar() {
    const A = TX.activar;
    return `<section class="card xat-activar"><h2>${F.esc(A.titol)}</h2><p>${F.esc(A.intro)}</p>
      <ol>${A.passos.map(p => `<li>${F.esc(p)}</li>`).join('')}</ol>
      <button class="btn secundari ample" type="button" data-comprova${comprovant ? ' disabled' : ''}>${F.esc(comprovant ? TX.comprovant : TX.tornaAComprovar)}</button></section>`;
  }

  function textError(err) {
    if (err.tipus === 'xarxa') return TX.errors.xarxa;
    if (err.tipus === 'temps') return TX.errors.temps;
    const base = TX.errors[err.message] || F.t(TX.errors.generic, { msg: err.message || '?' });
    // Amb la clau, el motiu de Google ajuda a saber què cal canviar (mai inclou la clau).
    return err.message === 'xat_clau_invalida' && err.detall ? base + ' (' + err.detall + ')' : base;
  }

  // Text de Gemini -> HTML segur: s'escapa tot i només s'interpreten **negreta** i llistes amb «- ».
  function format(text) {
    const linies = F.esc(text).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').split('\n');
    let html = '', para = [], items = [];
    const tancaPara = () => { if (para.length) html += '<p>' + para.join('<br>') + '</p>'; para = []; };
    const tancaLlista = () => { if (items.length) html += '<ul>' + items.map(i => '<li>' + i + '</li>').join('') + '</ul>'; items = []; };
    linies.forEach(l => {
      const m = l.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
      if (m) { tancaPara(); items.push(m[1]); } else if (!l.trim()) { tancaPara(); tancaLlista(); } else { tancaLlista(); para.push(l); }
    });
    tancaPara(); tancaLlista();
    return html;
  }

  // ---------- conversa ----------
  async function comprovar(forcar) {
    if (comprovant) return;
    comprovant = true; if (forcar) pintar();
    try {
      const r = await Api.cridar('estat_xat');
      actiu = !!r.actiu;
      if (actiu && error && error.message === 'xat_sense_clau') error = null;
    } catch (err) {
      if (err.tipus === 'clau') { App.errorApi(err); return; }
      // Sense connexió o servidor antic: es deixa provar igualment
    } finally {
      comprovant = false;
      pintar();
    }
  }

  function enviar(text) {
    text = String(text || '').trim();
    if (!text || esperant || actiu === false) return;
    missatges.push({ rol: 'usuari', text });
    desar();
    esborrany = '';
    const t = cont && cont.querySelector('#xat-text');
    if (t) { t.value = ''; ajustar(t); }
    error = null; esperant = true;
    pintar();
    preguntar();
  }

  async function preguntar() {
    try {
      const r = await Api.cridar('xat', {
        missatges: missatges.slice(-16).map(m => ({ rol: m.rol, text: m.text })),
        context: Context.construir(estat),
      }, null, 150000);
      missatges.push({ rol: 'model', text: String(r.text || '') });
      desar();
    } catch (err) {
      if (err.tipus === 'clau') { esperant = false; App.errorApi(err); return; }
      if (err.message === 'xat_sense_clau') actiu = false;
      error = err;
    } finally {
      esperant = false;
      pintar();
    }
  }

  return { render };
})();
