// Pestanyes Calendari (fase 1: entrenaments fets per setmanes), Carreres (llista, afegir, editar i esborrar)
// i Xat (pròximament).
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
  const TC = T.carreres;
  let estat = null; // l'últim estat rebut (per a obrir el formulari amb les dades del moment)

  function compte(dies) {
    return `<div class="compte"><div class="n">${dies}</div><div class="u">${dies === 1 ? 'dia' : 'dies'}</div></div>`;
  }

  function targeta(c, e) {
    const dies = Model.diesEntre(e.hui, c.dia);
    const futura = dies >= 0;
    const det = [F.dataLlarga(c.dia), c.dist ? F.num(c.dist, 3) + ' km' : '', futura && dies >= 14 ? F.t(TC.setmanes, { n: Math.floor(dies / 7) }) : '']
      .filter(Boolean).join(' · ');
    const ritme = Model.ritmeNecessari(c);
    const fet = futura ? null : Model.resultatCarrera(c, e.dades.entrenos);
    const linies = [
      c.lloc ? F.t(TC.lloc, { lloc: c.lloc }) : '',
      c.objectiu ? F.t(TC.objectiu, { obj: c.objectiu }) : '',
      c.marca ? F.t(TC.marca, { marca: c.marca }) : '',
    ].filter(Boolean).map(t => `<div class="muted">${F.esc(t)}</div>`).join('');
    const cos = `${futura ? compte(dies) : ''}
      <div class="info">
        <div class="nom">${F.esc(c.nom)}${c.prioritat ? ` <span class="prio" title="${F.esc(F.t(TC.prioritat, { p: c.prioritat }))}">${F.esc(c.prioritat)}</span>` : ''}</div>
        <div class="muted">${F.esc(det)}</div>${linies}
        ${ritme ? `<div class="ritme-obj">${F.esc(F.t(TC.ritmeNecessariVal, { r: F.ritme(ritme) }))}</div>` : ''}
        ${fet ? `<div class="muted">${F.esc(F.t(TC.resultat, { km: F.num(fet.dist, 2), temps: F.durada(fet.durada), ritme: F.ritme(fet.ritme) }))}</div>` : ''}
        ${c.notes ? `<div class="notes">${F.esc(c.notes)}</div>` : ''}
      </div>`;
    // Tota la targeta és un botó per a editar (si la carrera té id)
    return c.id
      ? `<button type="button" class="card carrera targeta-boto" data-carrera="${F.esc(c.id)}" aria-label="${F.esc(TC.editar + ': ' + c.nom)}">${cos}</button>`
      : `<section class="card carrera">${cos}</section>`;
  }

  function render(cont, e) {
    estat = e;
    const prox = e.dades.carreres.filter(c => c.dia >= e.hui);
    const pass = e.dades.carreres.filter(c => c.dia < e.hui).reverse();
    const boto = `<button class="btn-icona" type="button" id="btn-afegir-carrera" aria-label="${F.esc(TC.afegir)}">${UI.ICONES.afegir}</button>`;
    cont.innerHTML = UI.cap(TC.titol, '', boto) + '<main>' +
      `<h2 class="seccio">${F.esc(TC.proximes)}</h2>` +
      (prox.length ? prox.map(c => targeta(c, e)).join('')
        : UI.buit('🏁', TC.senseCarreres) + `<p style="text-align:center"><button class="btn" type="button" data-afegir>${F.esc(TC.afegir)}</button></p>`) +
      (pass.length ? `<h2 class="seccio">${F.esc(TC.passades)}</h2>` + pass.map(c => targeta(c, e)).join('') : '') +
      (e.dades.carreres.length ? `<p class="muted" style="text-align:center">${F.esc(TC.tocaPerEditar)}</p>` : '') + '</main>';
    cont.querySelector('#btn-afegir-carrera').addEventListener('click', () => obrir(null));
    const b = cont.querySelector('[data-afegir]');
    if (b) b.addEventListener('click', () => obrir(null));
    cont.querySelectorAll('[data-carrera]').forEach(x => x.addEventListener('click', () =>
      obrir(estat.dades.carreres.find(c => c.id === x.dataset.carrera) || null)));
  }

  // ---------- formulari ----------
  const nombre = (v) => Number(String(v).trim().replace(',', '.'));

  function camps(c) {
    const P = TC.placeholders, C = TC.camps;
    const v = (x) => F.esc(x === null || x === undefined ? '' : x);
    const prio = c ? c.prioritat : '';
    return `
      <label for="c-nom">${F.esc(C.nom)}</label>
      <input type="text" id="c-nom" name="nom" maxlength="120" autocomplete="off" required placeholder="${F.esc(P.nom)}" value="${v(c && c.nom)}">
      <label for="c-data">${F.esc(C.data)}</label>
      <input type="date" id="c-data" name="data" required value="${v(c && c.dia)}">
      <label for="c-dist">${F.esc(C.dist)}</label>
      <input type="text" id="c-dist" name="dist" inputmode="decimal" autocomplete="off" placeholder="${F.esc(P.dist)}"
        value="${c && c.dist ? v(String(c.dist).replace('.', ',')) : ''}">
      <div class="xips" role="group" aria-label="${F.esc(TC.distancies)}">
        ${TC.dist.map(d => `<button type="button" class="xip" data-km="${d.km}" aria-pressed="false">${F.esc(d.nom)}</button>`).join('')}
      </div>
      <label for="c-obj">${F.esc(C.objectiu)}</label>
      <input type="text" id="c-obj" name="obj" maxlength="200" autocomplete="off" placeholder="${F.esc(P.objectiu)}" value="${v(c && c.objectiu)}"
        aria-describedby="c-ritme">
      <p class="ajuda" id="c-ritme" aria-live="polite"></p>
      <label for="c-lloc">${F.esc(C.lloc)}</label>
      <input type="text" id="c-lloc" name="lloc" maxlength="120" autocomplete="off" placeholder="${F.esc(P.lloc)}" value="${v(c && c.lloc)}">
      <fieldset class="segmentat-camp">
        <legend>${F.esc(C.prioritat)}</legend>
        <div class="segmentat">
          ${Object.keys(TC.prioritats).map(k => `<label><input type="radio" name="prio" value="${k}"${k === prio ? ' checked' : ''}><span>${F.esc(TC.prioritats[k])}</span></label>`).join('')}
        </div>
        <p class="ajuda">${F.esc(TC.ajudaPrioritat)}</p>
      </fieldset>
      <label for="c-notes">${F.esc(C.notes)}</label>
      <textarea id="c-notes" name="notes" class="normal" rows="3" maxlength="1000" placeholder="${F.esc(P.notes)}">${v(c && c.notes)}</textarea>`;
  }

  function obrir(c) {
    const f = UI.formulari({
      titol: c ? TC.editar : TC.nova,
      cos: camps(c),
      enDesar: (form, ctl) => desar(form, ctl, c),
      esborrar: c ? { text: TC.esborra, enEsborrar: (ctl) => esborrar(ctl, c) } : null,
    });
    const form = f.form, dist = form.elements.dist, obj = form.elements.obj, ajuda = form.querySelector('#c-ritme');
    const xips = form.querySelectorAll('[data-km]');
    function actualitzar() {
      const km = nombre(dist.value);
      xips.forEach(x => x.setAttribute('aria-pressed', String(Math.abs(Number(x.dataset.km) - km) < 0.001)));
      ajuda.classList.remove('ok');
      if (!obj.value.trim()) { ajuda.textContent = TC.ajudaObjectiu; return; }
      if (!(km > 0)) { ajuda.textContent = TC.calDist; return; }
      const seg = Model.tempsObjectiu(obj.value, km);
      if (!seg) { ajuda.textContent = TC.objectiuNoReconegut; return; }
      ajuda.textContent = F.t(TC.ritmeNecessariVal, { r: F.ritme(seg / 60 / km) }) + ' · ' + F.temps(seg);
      ajuda.classList.add('ok');
    }
    xips.forEach(x => x.addEventListener('click', () => { dist.value = String(x.dataset.km).replace('.', ','); actualitzar(); }));
    dist.addEventListener('input', actualitzar);
    obj.addEventListener('input', actualitzar);
    actualitzar();
    if (!c) setTimeout(() => form.elements.nom.focus(), 50);
  }

  async function desar(form, ctl, c) {
    const el = form.elements;
    const nom = el.nom.value.trim(), data = el.data.value, distText = el.dist.value.trim();
    if (!nom) { ctl.error(TC.errors.nom); el.nom.focus(); return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) { ctl.error(TC.errors.data); el.data.focus(); return; }
    const km = distText ? nombre(distText) : null;
    if (distText && !(km > 0 && km <= 500)) { ctl.error(TC.errors.dist); el.dist.focus(); return; }
    const prio = form.querySelector('input[name="prio"]:checked');
    const carrera = {
      id: c ? c.id : '', nom, data, distancia_km: km === null ? '' : km,
      objectiu: el.obj.value.trim(), lloc: el.lloc.value.trim(), notes: el.notes.value.trim(), prioritat: prio ? prio.value : '',
    };
    try {
      const r = await Api.cridar('desar_carrera', { carrera });
      ctl.tancar();
      App.substituirTaula('carreres', r.carreres);
      App.avisar(TC.desada);
    } catch (err) {
      if (err.tipus === 'clau') { ctl.tancar(); App.errorApi(err); return; }
      ctl.error(UI.errorDesar(err));
    }
  }

  async function esborrar(ctl, c) {
    if (!confirm(F.t(TC.confirmaEsborrar, { nom: c.nom }))) return;
    try {
      const r = await Api.cridar('esborrar_carrera', { id: c.id });
      ctl.tancar();
      App.substituirTaula('carreres', r.carreres);
      App.avisar(TC.esborrada);
    } catch (err) {
      if (err.tipus === 'clau') { ctl.tancar(); App.errorApi(err); return; }
      ctl.error(UI.errorDesar(err));
    }
  }

  return { render };
})();

var VistaXat = (function () {
  function render(cont) {
    cont.innerHTML = UI.cap(T.xat.titol) + '<main>' + UI.buit('💬', T.xat.proximament) + '</main>';
  }
  return { render };
})();
