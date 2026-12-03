// Pestanyes Calendari (fase 1: entrenaments fets per setmanes), Carreres (llista) i Xat (pròximament).
var VistaCalendari = (function () {
  let filtre = '', setmanesVisibles = 8;

  function render(cont, e) {
    const ents = e.dades.entrenos;
    const grups = Esports.GRUPS.filter(g => ents.some(x => Esports.grup(x.tipus) === g));
    const xips = `<div class="xips" role="group" aria-label="Filtre per esport">
      <button class="xip" type="button" data-f="" aria-pressed="${filtre === ''}">${F.esc(T.calendari.totsEsports)}</button>
      ${grups.map(g => { const i = Esports.infoGrup(g); return `<button class="xip" type="button" data-f="${g}" aria-pressed="${filtre === g}"><span class="punt" style="background:${i.color}"></span>${F.esc(i.nom)}</button>`; }).join('')}
    </div>`;
    const filtrats = filtre ? ents.filter(x => Esports.grup(x.tipus) === filtre) : ents;
    const dl = Model.dilluns(e.hui);
    let html = '';
    for (let k = 0; k < setmanesVisibles; k++) {
      const ini = Model.sumarDies(dl, -7 * k), fi = Model.sumarDies(ini, 6);
      const deLaSetmana = filtrats.filter(x => x.dia >= ini && x.dia <= fi).reverse();
      const titol = k === 0 ? T.calendari.estaSetmana : k === 1 ? T.calendari.setmanaPassada : F.t(T.calendari.setmanaDel, { rang: F.rangSetmana(ini, fi) });
      const trimp = deLaSetmana.reduce((s, x) => s + (x.trimp || 0), 0);
      const km = deLaSetmana.filter(x => x.tipus === 'Running').reduce((s, x) => s + (x.dist || 0), 0);
      const resum = F.t(T.calendari.resumSetmana, { sessions: F.plural(T.calendari.sessions, deLaSetmana.length), trimp: F.num(trimp) }) +
        (km > 0 ? ' · ' + F.t(T.calendari.kmCorrent, { km: F.num(km, 1) }) : '');
      html += `<section class="card"><div class="setmana-cap"><h2>${F.esc(titol)}</h2><div class="r">${F.esc(resum)}</div></div>
        ${deLaSetmana.length ? deLaSetmana.map(x => UI.filaEntreno(x, e.hui)).join('') : `<p class="buit-petit">${F.esc(T.calendari.senseEntrenos)}</p>`}</section>`;
    }
    cont.innerHTML = UI.cap(T.calendari.titol) + '<main>' + xips + html +
      `<p style="text-align:center"><button class="btn secundari" id="btn-mes" type="button">${F.esc(T.calendari.mesAntics)}</button></p>
       <p class="muted" style="text-align:center">${F.esc(T.calendari.proximament)}</p></main>`;
    cont.querySelectorAll('.xip').forEach(b => b.addEventListener('click', () => { filtre = b.dataset.f; render(cont, e); }));
    cont.querySelector('#btn-mes').addEventListener('click', () => { setmanesVisibles += 8; render(cont, e); });
  }
  return { render };
})();

var VistaCarreres = (function () {
  function targeta(c, hui) {
    const dies = Model.diesEntre(hui, c.dia);
    const det = [F.dataLlarga(c.dia), c.dist ? F.num(c.dist, 3) + ' km' : '', c.prioritat ? F.t(T.carreres.prioritat, { p: c.prioritat }) : '']
      .filter(Boolean).join(' · ');
    return `<section class="card"><div class="carrera">
      ${dies >= 0 ? `<div class="compte"><div class="n">${dies}</div><div class="u">${dies === 1 ? 'dia' : 'dies'}</div></div>` : ''}
      <div><div class="nom">${F.esc(c.nom)}</div><div class="muted">${F.esc(det)}</div>
      ${c.objectiu ? `<div class="muted">${F.esc(F.t(T.carreres.objectiu, { obj: c.objectiu }))}</div>` : ''}
      ${c.marca ? `<div class="muted">${F.esc(F.t(T.carreres.marca, { marca: c.marca }))}</div>` : ''}</div></div></section>`;
  }
  function render(cont, e) {
    const prox = e.dades.carreres.filter(c => c.dia >= e.hui);
    const pass = e.dades.carreres.filter(c => c.dia < e.hui).reverse();
    cont.innerHTML = UI.cap(T.carreres.titol) + '<main>' +
      `<h2 class="seccio">${F.esc(T.carreres.proximes)}</h2>` +
      (prox.length ? prox.map(c => targeta(c, e.hui)).join('') : UI.buit('🏁', T.carreres.senseCarreres)) +
      (pass.length ? `<h2 class="seccio">${F.esc(T.carreres.passades)}</h2>` + pass.map(c => targeta(c, e.hui)).join('') : '') +
      `<p class="muted" style="text-align:center">${F.esc(T.carreres.proximament)}</p></main>`;
  }
  return { render };
})();

var VistaXat = (function () {
  function render(cont) {
    cont.innerHTML = UI.cap(T.xat.titol) + '<main>' + UI.buit('💬', T.xat.proximament) + '</main>';
  }
  return { render };
})();
