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

  // Fila d'un entrenament fet
  function filaEntreno(e, hui) {
    const sp = Esports.info(e.tipus);
    const parts = [];
    if (e.dist) parts.push(F.t(T.entreno.km, { n: F.num(e.dist, 1) }));
    if (e.durada) parts.push(F.durada(e.durada));
    if (e.tipus === 'Running' && e.ritme) parts.push(F.ritme(e.ritme));
    if (e.fcMitja) parts.push(F.t(T.entreno.lpm, { n: F.num(e.fcMitja) }));
    if (e.desnivell) parts.push(F.t(T.entreno.desnivell, { n: F.num(e.desnivell) }));
    const quan = F.diaRelatiu(e.dia, hui) + ' ' + F.aLes(e.hora);
    return `<div class="entreno" style="--c:${sp.color}">
      <div class="ico" aria-hidden="true">${sp.icona}</div>
      <div><span class="t">${F.esc(sp.nom)}</span> <span class="d">· ${F.esc(quan)}</span></div>
      <div class="trimp">${e.trimp === null ? T.app.sense : F.num(e.trimp)}<small>${F.esc(T.entreno.trimp)}${e.estimat ? '*' : ''}</small></div>
      <div class="m">${F.esc(parts.join(' · '))}${e.estimat ? ' · <span title="' + F.esc(T.entreno.estimat) + '">* ' + F.esc(T.entreno.estimat) + '</span>' : ''}</div>
    </div>`;
  }

  function comEsCalcula(text) {
    return `<details class="com"><summary>${F.esc(T.app.comEsCalcula)}</summary><p>${F.esc(text)}</p></details>`;
  }

  return { ICONES, cap, esquelet, buit, filaEntreno, comEsCalcula };
})();
