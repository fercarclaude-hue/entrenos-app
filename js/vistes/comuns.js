// Components reutilitzables de la interfície.
var UI = (function () {
  // Icones (traç de 2 px, 24×24). aria-hidden: el text de la pestanya ja les anomena.
  const s = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONES = {
    inici: s('<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>'),
    calendari: s('<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    carreres: s('<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>'),
    xat: s('<path d="M20 12.5a7.5 7.5 0 0 1-11 6.6L4 20.5l1.4-4.6A7.5 7.5 0 1 1 20 12.5Z"/>'),
    actualitza: s('<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>'),
    afegir: s('<path d="M12 5v14M5 12h14"/>'),
    envia: s('<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>'),
    nova: s('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    avis: s('<path d="M12 4 2.8 19.5h18.4Z"/><path d="M12 10v4.2M12 16.8v.2"/>'),
    ajustos: s('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    descans: s('<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>'),
    benestar: s('<rect x="5" y="4" width="14" height="17" rx="2.5"/><path d="M9 4V2.8h6V4"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>'),
  };

  function cap(titol, sub, accioHtml) {
    return `<header class="cap"><div><h1>${F.esc(titol)}</h1>${sub ? `<div class="sub">${sub}</div>` : ''}</div>${accioHtml || ''}</header>`;
  }

  function esquelet(n) {
    return '<main>' + Array.from({ length: n || 3 }, () => '<div class="esquelet" aria-hidden="true"></div>').join('') +
      `<p class="ocult-visual" role="status">${F.esc(T.app.carregant)}</p></main>`;
  }

  function buit(icona, text) {
    return `<div class="buit"><div class="ico" aria-hidden="true">${icona}</div><p>${F.esc(text)}</p></div>`;
  }

  // Fila d'un entrenament fet. És un botó: en tocar-lo s'obri el formulari de l'RPE (delegació a app.js).
  function filaEntreno(e, hui) {
    const sp = Esports.info(e.tipus);
    const parts = [];
    if (e.dist) parts.push(F.t(T.entreno.km, { n: F.num(e.dist, 1) }));
    if (e.durada) parts.push(F.durada(e.durada));
    if (e.tipus === 'Running' && e.ritme) parts.push(F.ritme(e.ritme));
    if (e.fcMitja) parts.push(F.t(T.entreno.lpm, { n: F.num(e.fcMitja) }));
    if (e.desnivell) parts.push(F.t(T.entreno.desnivell, { n: F.num(e.desnivell) }));
    if (e.rpe !== null && e.rpe !== undefined) parts.push(F.t(T.entreno.rpe, { n: e.rpe }));
    const metode = e.fcDescartada ? T.entreno.fcDescartada : e.fcAigua ? T.entreno.fcAigua
      : e.metode ? T.entreno.metodes[e.metode] : e.trimp === null ? T.entreno.senseCarrega : '';
    const quan = F.diaRelatiu(e.dia, hui) + ' ' + F.aLes(e.hora);
    return `<button type="button" class="entreno" style="--c:${sp.color}" data-rpe-entreno="${F.esc(e.id)}">
      <div class="ico" aria-hidden="true">${sp.icona}</div>
      <div><span class="t">${F.esc(sp.nom)}</span> <span class="d">· ${F.esc(quan)}</span></div>
      <div class="trimp">${e.trimp === null ? T.app.sense : F.num(e.trimp)}<small>${F.esc(T.entreno.trimp)}${e.estimat ? '*' : ''}</small></div>
      <div class="m">${F.esc(parts.join(' · '))}${metode ? (parts.length ? ' · ' : '') + '<span class="metode">' + (e.estimat ? '* ' : '') + F.esc(metode) + '</span>' : ''}
        <span class="ocult-visual">${F.esc(T.entreno.posaRpe)}</span></div>
    </button>`;
  }

  function comEsCalcula(text) {
    return `<details class="com"><summary>${F.esc(T.app.comEsCalcula)}</summary><p>${F.esc(text)}</p></details>`;
  }
  // Plegable amb HTML ja preparat (detall que no cal veure sempre)
  function plegable(titol, html) {
    return `<details class="com detall"><summary>${F.esc(titol)}</summary>${html}</details>`;
  }

  // Formulari a pantalla completa en un <dialog>. Va fora de #vista perquè no es perda el que s'ha
  // escrit si la vista es torna a pintar (p. ej. quan arriben dades noves).
  //   o.titol, o.cos (HTML dels camps), o.enDesar(form, ctl) async, o.esborrar { text, enEsborrar(ctl) async }
  //   ctl: { error(text), tancar() }
  function formulari(o) {
    const dlg = document.createElement('dialog');
    dlg.className = 'dialeg';
    dlg.setAttribute('aria-labelledby', 'dlg-titol');
    dlg.innerHTML = `<form novalidate>
      <header class="dlg-cap">
        <button type="button" class="btn text" data-cancela>${F.esc(T.app.cancela)}</button>
        <h2 id="dlg-titol">${F.esc(o.titol)}</h2><span></span>
      </header>
      <div class="dlg-cos">${o.cos}
        <p class="error" role="alert" data-error></p>
        <button class="btn ample" type="submit" data-desa>${F.esc(T.app.desa)}</button>
        ${o.esborrar ? `<button class="btn text perill ample" type="button" data-esborra>${F.esc(o.esborrar.text)}</button>` : ''}
      </div></form>`;
    document.body.appendChild(dlg);
    const form = dlg.querySelector('form');
    const botoDesa = dlg.querySelector('[data-desa]'), botoEsb = dlg.querySelector('[data-esborra]');
    const caixaError = dlg.querySelector('[data-error]');
    let ocupat = false;
    const ctl = {
      error(text) { caixaError.textContent = text || ''; },
      tancar() { if (dlg.open) dlg.close(); },
    };
    function posarOcupat(si, boto, text) {
      ocupat = si;
      [botoDesa, botoEsb].forEach(b => { if (b) b.disabled = si; });
      if (boto) boto.textContent = text;
    }
    async function executar(fn, boto, textOcupat, textNormal) {
      if (ocupat) return;
      ctl.error('');
      posarOcupat(true, boto, textOcupat);
      try { await fn(ctl); } finally { if (dlg.open) posarOcupat(false, boto, textNormal); }
    }
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      executar(() => o.enDesar(form, ctl), botoDesa, T.app.desant, T.app.desa);
    });
    if (botoEsb) botoEsb.addEventListener('click', () =>
      executar(() => o.esborrar.enEsborrar(ctl), botoEsb, T.app.esborrant, o.esborrar.text));
    dlg.querySelector('[data-cancela]').addEventListener('click', () => { if (!ocupat) ctl.tancar(); });
    dlg.addEventListener('cancel', (ev) => { if (ocupat) ev.preventDefault(); }); // tecla Esc
    dlg.addEventListener('close', () => { document.documentElement.classList.remove('amb-dialeg'); dlg.remove(); });
    document.documentElement.classList.add('amb-dialeg');
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    return { dlg, form, ctl };
  }

  // Missatge d'error d'una crida a l'API que escriu dades
  function errorDesar(err) {
    if (err && err.tipus === 'xarxa') return T.app.calConnexio;
    if (err && err.tipus === 'clau') return T.app.clauCaducada;
    return F.t(T.app.errorDesar, { msg: err && err.message || '?' });
  }

  return { ICONES, cap, esquelet, buit, filaEntreno, comEsCalcula, plegable, formulari, errorDesar };
})();
