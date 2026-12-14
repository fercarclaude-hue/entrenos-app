// Arrencada i navegació de l'app: vinculació, pestanyes, dades (primer les guardades, després les noves),
// avisos (bandes) i botó Actualitza (llança la sincronització de GitHub i en segueix l'estat).
var App = (function () {
  const PESTANYES = ['inici', 'calendari', 'carreres', 'xat'];
  const VISTES = { inici: VistaInici, calendari: VistaCalendari, carreres: VistaCarreres, xat: VistaXat };
  const CADA_MS = 8000, MAX_SYNC_MS = 10 * 60 * 1000, REFRESC_MS = 5 * 60 * 1000;

  // Estat que reben les vistes
  //   P: paràmetres personals i zones · cal: calibració de la càrrega · serie: CTL/ATL/TSB per dia ·
  //   oPrep: dades per a calcular l'estat de preparació de qualsevol dia · prep: el de hui
  const e = { dades: null, rebut: null, hui: null, P: null, cal: null, serie: [], oPrep: null, prep: null, sincronitzant: false, errorCarrega: null };
  let paquet = null, vistaActual = null, bandes = [], carregant = false, darrerIntent = 0;

  const $ = (sel) => document.querySelector(sel);
  const esperar = (ms) => new Promise(r => setTimeout(r, ms));
  const vistaDeHash = () => { const h = location.hash.slice(1); return PESTANYES.indexOf(h) >= 0 ? h : 'inici'; };

  // ---------- dades ----------
  function aplicar(p) {
    paquet = p;
    e.dades = Model.preparar(p.dades);
    e.rebut = p.rebut;
    e.hui = Model.diaLocal(new Date());
    e.P = Model.parametres(e.dades.params, e.dades.carreres, e.dades.entrenos, e.dades.diari, e.hui);
    e.cal = Model.carregues(e.dades.entrenos, e.dades.rpe, e.P, e.hui); // càrrega nova de cada sessió (e.trimp)
    e.serie = Model.serieCarrega(e.dades.entrenos, e.dades.params, e.hui);
    e.oPrep = { diari: e.dades.diari, benestar: e.dades.benestar, serie: e.serie };
    e.prep = Model.preparacio(e.oPrep, e.hui);
    e.errorCarrega = null;
  }

  async function carregar() {
    if (carregant) return;
    carregant = true; darrerIntent = Date.now();
    try {
      aplicar(await Api.dadesNoves());
      treureBanda('xarxa');
    } catch (err) {
      gestionarError(err);
    } finally {
      carregant = false;
      if (Api.config()) render();
    }
  }

  function gestionarError(err) {
    console.warn('API:', err.tipus, err.message);
    if (err.tipus === 'clau') { Api.oblidar(); pantallaVincle(T.vincle.clauRebutjada); return; }
    const text = err.tipus === 'xarxa'
      ? (e.dades ? F.t(T.app.senseConnexio, { quan: F.quan(e.rebut) }) : T.app.errorConnexio)
      : F.t(T.sync.error, { msg: err.message });
    if (!e.dades) e.errorCarrega = text;
    posarBanda({ id: 'xarxa', tipus: e.dades && err.tipus === 'xarxa' ? 'info' : 'error', text,
                 accio: { text: T.app.tornaAProvar, fn: carregar } });
  }

  // Una acció de l'app ha canviat una taula al servidor (que torna la taula nova): es canvia
  // també ací, sense tornar a baixar-ho tot.
  function substituirTaula(clau, taula) {
    if (!paquet || !taula) return;
    paquet.dades[clau] = taula;
    Api.desarPaquet(paquet);
    aplicar(paquet);
    render();
  }
  function avisar(text, tipus) {
    posarBanda(tipus === 'error' ? { id: 'accio', tipus: 'error', text } : { id: 'accio', tipus: 'ok', auto: 4000, text });
  }

  // ---------- bandes (avisos a sobre de la barra de pestanyes) ----------
  function posarBanda(b) {
    bandes = bandes.filter(x => x.id !== b.id).concat([b]);
    if (b.auto) setTimeout(() => treureBanda(b.id, b), b.auto);
    pintarBandes();
  }
  function treureBanda(id, nomesAquesta) {
    bandes = bandes.filter(x => x.id !== id || (nomesAquesta && x !== nomesAquesta));
    pintarBandes();
  }
  function pintarBandes() {
    const cont = $('#bandes');
    if (!cont) return;
    cont.innerHTML = bandes.map((b, i) => `<div class="banda ${b.tipus}" role="${b.tipus === 'error' ? 'alert' : 'status'}">
      <span>${F.esc(b.text)}</span>
      ${b.accio ? `<button class="btn text" type="button" data-banda="${i}">${F.esc(b.accio.text)}</button>` : ''}
      ${b.tipus !== 'info' || b.tancable ? `<button class="tancar" type="button" data-tancar="${i}" aria-label="${F.esc(T.app.tancar)}">✕</button>` : ''}
    </div>`).join('');
    document.body.style.setProperty('--bandes-h', cont.offsetHeight ? cont.offsetHeight + 8 + 'px' : '0px');
  }

  // ---------- vistes ----------
  function render() {
    const cont = $('#vista');
    if (!cont) return;
    const nom = vistaDeHash();
    const canvi = nom !== vistaActual;
    vistaActual = nom;
    document.querySelectorAll('.pestanyes button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.p === nom)));
    document.title = T.pestanyes[nom] + ' · ' + T.app.nom;
    if (!e.dades) {
      cont.innerHTML = UI.cap(T.pestanyes[nom]) + (e.errorCarrega
        ? '<main>' + UI.buit(UI.ICONES.avis, T.app.senseDadesEncara) +
          `<p style="text-align:center"><button class="btn" type="button" id="btn-reintentar">${F.esc(T.app.tornaAProvar)}</button></p></main>`
        : UI.esquelet(4));
    } else {
      try {
        VISTES[nom].render(cont, e);
      } catch (err) {
        console.error(err);
        cont.innerHTML = UI.cap(T.pestanyes[nom]) + '<main>' + UI.buit(UI.ICONES.avis, T.app.errorVista) + '</main>';
      }
    }
    if (canvi) {
      cont.classList.remove('vista'); void cont.offsetWidth; cont.classList.add('vista');
      window.scrollTo(0, 0);
    }
  }

  function shell() {
    vistaActual = null;
    $('#app').innerHTML = '<div id="vista"></div><div id="bandes" class="bandes"></div>' +
      `<nav class="pestanyes" aria-label="${F.esc(T.app.seccions)}">` +
      PESTANYES.map(p => `<button type="button" data-p="${p}" aria-selected="false">${UI.ICONES[p]}<span>${F.esc(T.pestanyes[p])}</span></button>`).join('') +
      '</nav>';
    document.querySelectorAll('.pestanyes button').forEach(b => b.addEventListener('click', () => {
      if (vistaDeHash() === b.dataset.p) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      location.hash = b.dataset.p;
    }));
    $('#vista').addEventListener('click', (ev) => {
      const rpe = ev.target.closest('[data-rpe-entreno]');
      if (ev.target.closest('#btn-sync')) sincronitzar();
      else if (ev.target.closest('[data-obrir-benestar]')) Registre.benestar(e);
      else if (ev.target.closest('[data-obrir-params]')) Registre.params(e);
      else if (rpe) Registre.rpe(e, e.dades.entrenos.find(x => x.id === rpe.dataset.rpeEntreno));
      else if (ev.target.closest('#btn-reintentar')) { e.errorCarrega = null; render(); carregar(); }
      else if (ev.target.closest('#btn-desvincular') && confirm(T.vincle.confirmaDesvincular)) { Api.oblidar(); pantallaVincle(); }
    });
    $('#bandes').addEventListener('click', (ev) => {
      const a = ev.target.closest('[data-banda]'), t = ev.target.closest('[data-tancar]');
      if (a) { const b = bandes[Number(a.dataset.banda)]; treureBanda(b.id); b.accio.fn(); }
      if (t) treureBanda(bandes[Number(t.dataset.tancar)].id);
    });
    pintarBandes();
  }

  // ---------- vinculació ----------
  function pantallaVincle(error) {
    vistaActual = null; e.dades = null; paquet = null; bandes = [];
    document.title = T.vincle.titol + ' · ' + T.app.nom;
    $('#app').innerHTML = `<main class="vincle">
      <img class="logo" src="icones/icona-192.png" alt="" width="72" height="72">
      <h1>${F.esc(T.vincle.titol)}</h1>
      <p>${F.esc(T.vincle.intro)}</p>
      <ol><li>${F.esc(T.vincle.pas1)}</li><li>${F.esc(T.vincle.pas2)}</li><li>${F.esc(T.vincle.pas3)}</li></ol>
      <form id="f-vincle" novalidate>
        <label for="codi">${F.esc(T.vincle.etiqueta)}</label>
        <textarea id="codi" rows="4" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
          placeholder="${F.esc(T.vincle.placeholder)}"></textarea>
        <p class="error" id="v-error" role="alert">${F.esc(error || '')}</p>
        <button class="btn" type="submit" id="v-boto">${F.esc(T.vincle.boto)}</button>
      </form></main>`;
    $('#f-vincle').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const err = $('#v-error'), boto = $('#v-boto');
      const cfg = Api.llegirCodi($('#codi').value);
      if (!cfg) { err.textContent = T.vincle.codiInvalid; return; }
      boto.disabled = true; boto.textContent = T.vincle.comprovant; err.textContent = '';
      try {
        const j = await Api.cridar('dades', {}, cfg);
        Api.desarConfig(cfg);
        aplicar(Api.desarDades(j));
        shell(); render();
      } catch (x) {
        err.textContent = x.tipus === 'clau' ? T.vincle.clauRebutjada : x.tipus === 'xarxa' ? T.app.errorConnexio : F.t(T.sync.error, { msg: x.message });
        boto.disabled = false; boto.textContent = T.vincle.boto;
      }
    });
  }

  // ---------- botó Actualitza ----------
  async function sincronitzar() {
    if (e.sincronitzant) return;
    const acabar = (b) => { e.sincronitzant = false; posarBanda(Object.assign({ id: 'sync' }, b)); render(); };
    e.sincronitzant = true;
    posarBanda({ id: 'sync', tipus: 'info', text: T.sync.buscant });
    render();
    try {
      const r = await Api.cridar('actualitzar');
      if (r.estado === 'sin_token') return acabar({ tipus: 'error', text: T.sync.senseToken });
      if (r.estado === 'sin_zip') {
        await carregar(); // per si la sincronització de cada hora ja ha portat dades
        return acabar({ tipus: 'info', tancable: true, text: T.sync.senseZip + ' ' + T.sync.senseZipAjuda });
      }
      posarBanda({ id: 'sync', tipus: 'info', text: F.t(T.sync.processant, { zip: r.zip || '' }) });
      const previo = r.previo === undefined ? null : r.previo;
      const inici = Date.now();
      while (Date.now() - inici < MAX_SYNC_MS) {
        await esperar(CADA_MS);
        let s;
        try { s = await Api.cridar('estat_actualitzacio', { previo }); } catch (x) { if (x.tipus === 'xarxa') continue; throw x; }
        if (s.estado === 'hecho') {
          const abans = new Set(e.dades ? e.dades.entrenos.map(x => x.id) : []);
          await carregar();
          const nous = e.dades ? e.dades.entrenos.filter(x => !abans.has(x.id)).length : 0;
          return acabar({ tipus: 'ok', auto: 8000, text: T.sync.fet + (nous ? ' · ' + F.plural(T.sync.entrenosNous, nous) : '') });
        }
        if (s.estado === 'error') return acabar({ tipus: 'error', text: F.t(T.sync.errorGithub, { motiu: s.conclusion || '?' }) });
      }
      acabar({ tipus: 'info', tancable: true, text: T.sync.tardant });
    } catch (x) {
      if (x.tipus === 'clau') { e.sincronitzant = false; gestionarError(x); return; }
      acabar({ tipus: 'error', text: x.tipus === 'xarxa' ? T.app.errorConnexio : F.t(T.sync.error, { msg: x.message }) });
    }
  }

  // ---------- arrencada ----------
  function registrarSw() {
    if (Api.local || !('serviceWorker' in navigator)) return;
    const teniaControl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(err => console.warn('SW:', err));
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (teniaControl) posarBanda({ id: 'versio', tipus: 'info', tancable: true, text: T.app.versioNova,
                                     accio: { text: T.app.recarrega, fn: () => location.reload() } });
    });
  }

  function iniciar() {
    registrarSw();
    window.addEventListener('hashchange', render);
    window.addEventListener('online', () => { if (Api.config()) carregar(); });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || !Api.config() || !$('#vista')) return;
      if (paquet && Model.diaLocal(new Date()) !== e.hui) { aplicar(paquet); render(); } // ha canviat el dia
      if (Date.now() - darrerIntent > REFRESC_MS) carregar();
    });
    if (!Api.config()) { pantallaVincle(); return; }
    shell();
    const g = Api.dadesGuardades();
    if (g) {
      try { aplicar(g); } catch (err) { console.warn('Dades guardades no vàlides', err); }
    }
    render();
    carregar();
  }

  return { iniciar, substituirTaula, avisar, errorApi: gestionarError };
})();

App.iniciar();
