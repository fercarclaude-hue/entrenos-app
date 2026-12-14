// Pestanya Calendari (fase 6): vista de mes i de setmana amb quatre tipus d'element, cadascun amb el seu estil:
//   fet (entrenament registrat, farcit del color de l'esport), planificat (contorn del color de l'esport),
//   suggeriment (contorn discontinu gris; es pot afegir com a planificat) i carrera (bandera).
var VistaCalendari = (function () {
  const TC = T.calendari;
  let mode = 'mes';   // 'mes' | 'setmana'
  let focus = null;   // dia seleccionat 'yyyy-mm-dd'
  let estat = null, cont = null, perDia = {}, suggs = null;

  // ---------- dades per dia ----------
  function indexar(e) {
    suggs = Model.suggeriments({
      hui: e.hui, entrenos: e.dades.entrenos, carreres: e.dades.carreres, planificats: e.dades.planificats,
      serie: e.serie, P: e.P, prep: e.prep,
    }, 14);
    const idx = {};
    const de = (dia) => (idx[dia] = idx[dia] || { fets: [], plans: [], suggs: [], carreres: [] });
    e.dades.entrenos.forEach(x => de(x.dia).fets.push(x));
    e.dades.planificats.forEach(x => de(x.dia).plans.push(x));
    e.dades.carreres.forEach(x => de(x.dia).carreres.push(x));
    suggs.llista.forEach(x => de(x.dia).suggs.push(x));
    return idx;
  }
  const buitDia = { fets: [], plans: [], suggs: [], carreres: [] };
  const del = (dia) => perDia[dia] || buitDia;

  // ---------- render ----------
  function render(c, e) {
    cont = c; estat = e;
    if (!focus) focus = e.hui;
    perDia = indexar(e);
    const boto = `<button class="btn-icona" type="button" id="btn-planificar" aria-label="${F.esc(TC.planificar)}">${UI.ICONES.afegir}</button>`;
    const selector = `<div class="segmentat cal-mode" role="radiogroup" aria-label="${F.esc(TC.vista)}">
      ${['mes', 'setmana'].map(m => `<label><input type="radio" name="cal-mode" value="${m}"${m === mode ? ' checked' : ''}><span>${F.esc(TC[m])}</span></label>`).join('')}
    </div>`;
    cont.innerHTML = UI.cap(TC.titol, '', boto) + '<main>' + selector + (mode === 'mes' ? navegacio() : '') +
      (mode === 'mes' ? vistaMes() : vistaSetmana()) + '</main>';
    // La tira de la setmana es queda fixa just davall de la capçalera
    const cap = cont.querySelector('.cap');
    if (cap) document.documentElement.style.setProperty('--cap-h', cap.offsetHeight + 'px');
    lligar();
  }

  function navegacio() {
    let titol;
    if (mode === 'mes') {
      const x = new Date(focus + 'T00:00:00Z');
      titol = T.dates.mesos[x.getUTCMonth()] + ' ' + x.getUTCFullYear();
      titol = titol.charAt(0).toUpperCase() + titol.slice(1);
    } else {
      const dl = Model.dilluns(focus);
      titol = F.dataCurta(dl).replace(/^\S+ /, '') + ' – ' + F.dataCurta(Model.sumarDies(dl, 6)).replace(/^\S+ /, '');
    }
    const fletxa = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    return `<div class="cal-nav">
      <button class="btn-icona" type="button" data-nav="-1" aria-label="${F.esc(TC.anterior)}">${fletxa('M15 5l-7 7 7 7')}</button>
      <h2 class="cal-titol" aria-live="polite">${F.esc(titol)}</h2>
      <button class="btn-icona" type="button" data-nav="1" aria-label="${F.esc(TC.seguent)}">${fletxa('M9 5l7 7-7 7')}</button>
      <button class="btn text" type="button" data-hui${focus === estat.hui ? ' disabled' : ''}>${F.esc(TC.anarAHui)}</button>
    </div>`;
  }

  // ---------- vista de mes ----------
  function vistaMes() {
    const primer = focus.slice(0, 8) + '01';
    const x = new Date(primer + 'T00:00:00Z');
    const ultim = Model.sumarDies(new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 1)).toISOString().slice(0, 10), -1);
    const ini = Model.dilluns(primer), fi = Model.sumarDies(Model.dilluns(ultim), 6);
    let cel = '';
    for (let dia = ini; dia <= fi; dia = Model.sumarDies(dia, 1)) cel += cella(dia, dia.slice(0, 7) === focus.slice(0, 7));
    return `<section class="card cal-mes">
      <div class="cal-capdies" aria-hidden="true">${TC.diesSetmana.map(d => `<span>${d}</span>`).join('')}</div>
      <div class="cal-graella">${cel}</div>
      ${llegenda()}
    </section>
    <section class="card cal-detall" aria-live="polite">${detallDia(focus, true)}</section>` + explicacio();
  }

  function cella(dia, delMes) {
    const p = del(dia);
    const marques = [];
    p.carreres.forEach(() => marques.push('<i class="mq mq-carrera"></i>'));
    p.fets.forEach(f => marques.push(`<i class="mq mq-fet" style="--c:${Esports.info(f.tipus).color}"></i>`));
    p.plans.forEach(f => marques.push(`<i class="mq mq-plan" style="--c:${Esports.info(f.esport).color}"></i>`));
    p.suggs.forEach(() => marques.push('<i class="mq mq-sugg"></i>'));
    const parts = [];
    if (p.carreres.length) parts.push(p.carreres.map(c => c.nom).join(', '));
    if (p.fets.length) parts.push(F.plural(T.calendari.sessions, p.fets.length));
    if (p.plans.length) parts.push(F.plural(TC.resumPlanificats, p.plans.length));
    if (p.suggs.length) parts.push(TC.suggeriment);
    const etiqueta = F.dataLlarga(dia) + (parts.length ? ': ' + parts.join(', ') : '');
    const cls = ['cal-dia', delMes ? '' : 'fora', dia === estat.hui ? 'hui' : '', dia === focus ? 'sel' : '',
      p.carreres.length ? 'amb-carrera' : ''].filter(Boolean).join(' ');
    const n = Number(dia.slice(8));
    return `<button type="button" class="${cls}" data-dia="${dia}" aria-pressed="${dia === focus}" aria-label="${F.esc(etiqueta)}">
      <span class="n">${n}</span><span class="marques">${marques.slice(0, 4).join('')}${marques.length > 4 ? '<i class="mq-mes">+</i>' : ''}</span></button>`;
  }

  function llegenda() {
    const L = TC.llegenda;
    return `<div class="cal-llegenda" aria-label="Llegenda">
      <span><i class="mq mq-fet" style="--c:var(--e-running)"></i>${F.esc(L.fet)}</span>
      <span><i class="mq mq-plan" style="--c:var(--e-running)"></i>${F.esc(L.planificat)}</span>
      <span><i class="mq mq-sugg"></i>${F.esc(L.suggerit)}</span>
      <span><i class="mq mq-carrera"></i>${F.esc(L.carrera)}</span>
    </div>`;
  }

  // ---------- vista de setmana ----------
  function vistaSetmana() {
    const dl = Model.dilluns(focus);
    const dies = Array.from({ length: 7 }, (_, i) => Model.sumarDies(dl, i));
    const fets = [].concat(...dies.map(d => del(d).fets));
    const plans = [].concat(...dies.map(d => del(d).plans));
    const trimp = fets.reduce((s, x) => s + (x.trimp || 0), 0);
    const km = fets.filter(x => x.tipus === 'Running').reduce((s, x) => s + (x.dist || 0), 0);
    const resum = [F.t(T.calendari.resumSetmana, { sessions: F.plural(T.calendari.sessions, fets.length), trimp: F.num(trimp) }),
      km > 0 ? F.t(T.calendari.kmCorrent, { km: F.num(km, 1) }) : '', plans.length ? F.plural(TC.resumPlanificats, plans.length) : '']
      .filter(Boolean).join(' · ');
    const fletxa = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    const titol = F.dataCurta(dl).replace(/^\S+ /, '') + ' – ' + F.dataCurta(Model.sumarDies(dl, 6)).replace(/^\S+ /, '');
    const tira = dies.map((d, i) => {
      const p = del(d);
      const punts = p.carreres.map(() => '<i class="mq mq-carrera"></i>').concat(
        p.fets.map(f => `<i class="mq mq-fet" style="--c:${Esports.info(f.tipus).color}"></i>`),
        p.plans.map(f => `<i class="mq mq-plan" style="--c:${Esports.info(f.esport).color}"></i>`),
        p.suggs.map(() => '<i class="mq mq-sugg"></i>'));
      const cls = ['set-dia', d === estat.hui ? 'hui' : '', d === focus ? 'sel' : ''].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-sdia="${d}" aria-pressed="${d === focus}" aria-label="${F.esc(F.dataLlarga(d))}">
        <span class="ds">${TC.diesSetmana[i]}</span><span class="n">${Number(d.slice(8))}</span>
        <span class="marques">${punts.slice(0, 3).join('')}</span></button>`;
    }).join('');
    // Barres: càrrega feta de cada dia per esport; escala comuna (el dia més alt dels últims 84 dies)
    const desde = Model.sumarDies(estat.hui, -83);
    const perDiaTrimp = {};
    estat.dades.entrenos.forEach(x => { if (x.dia >= desde && x.dia <= estat.hui) perDiaTrimp[x.dia] = (perDiaTrimp[x.dia] || 0) + (x.trimp || 0); });
    const maxim = Math.max(1, trimp ? Math.max(...dies.map(d => del(d).fets.reduce((s, x) => s + (x.trimp || 0), 0))) : 0, ...Object.values(perDiaTrimp));
    const barres = dies.map(d => {
      const f = del(d).fets.filter(x => x.trimp > 0);
      const tot = f.reduce((s, x) => s + x.trimp, 0);
      return `<button type="button" class="set-barra${d === focus ? ' sel' : ''}" data-sdia="${d}" aria-label="${F.esc(F.dataLlarga(d) + (tot ? ': ' + F.num(tot) + ' TRIMP' : ''))}">
        <div class="pila" style="height:${Math.round(100 * tot / maxim)}%">${f.map(x => `<span style="flex:${x.trimp};background:${Esports.info(x.tipus).color}"></span>`).join('')}</div></button>`;
    }).join('');
    return `<div class="set-fix"><div class="set-cap"><h2 class="cal-titol" aria-live="polite">${F.esc(titol)}</h2>
        <button class="btn text" type="button" data-hui${Model.dilluns(estat.hui) === dl && focus === estat.hui ? ' disabled' : ''}>${F.esc(TC.anarAHui)}</button></div>
      <div class="set-tira">
        <button class="btn-icona" type="button" data-nav="-1" aria-label="${F.esc(TC.anterior)}">${fletxa('M15 5l-7 7 7 7')}</button>
        <div class="set-dies">${tira}</div>
        <button class="btn-icona" type="button" data-nav="1" aria-label="${F.esc(TC.seguent)}">${fletxa('M9 5l7 7-7 7')}</button>
      </div></div>
      <section class="card set-carrega" aria-label="${F.esc(TC.carregaDiaria)}">
        <h2>${F.esc(TC.carregaDiaria)}</h2><p class="muted set-resum">${F.esc(resum)}</p>
        <div class="set-barres">${barres}</div>
      </section>` + llegenda() +
      dies.map(d => `<section class="card cal-dia-card${d === estat.hui ? ' hui' : ''}${d === focus ? ' sel' : ''}" id="dia-${d}">${detallDia(d, false)}</section>`).join('') +
      explicacio();
  }
  function explicacio() { return '<div class="cal-explica">' + UI.comEsCalcula(TC.explicaSuggeriments) + '</div>'; }

  // ---------- llista d'elements d'un dia ----------
  function detallDia(dia, ambTitolLlarg) {
    const p = del(dia);
    const titol = (dia === estat.hui ? T.dates.hui.charAt(0).toUpperCase() + T.dates.hui.slice(1) + ' · ' : '') + F.dataLlarga(dia);
    const items = p.carreres.map(itemCarrera).join('') + p.fets.map(x => UI.filaEntreno(x, estat.hui)).join('') +
      p.plans.map(itemPlanificat).join('') + p.suggs.map(itemSuggeriment).join('');
    const boto = dia >= estat.hui
      ? `<button class="btn text" type="button" data-planificar="${dia}" aria-label="${F.esc(TC.planificar + ': ' + F.dataLlarga(dia))}">+ ${F.esc(TC.planificarDia)}</button>` : '';
    return `<div class="cal-dia-cap"><h3>${F.esc(titol)}</h3>${boto}</div>
      ${items || `<p class="buit-petit">${F.esc(TC.res)}</p>`}`;
  }

  function itemCarrera(c) {
    const r = Model.ritmeNecessari(c);
    const det = [c.dist ? F.num(c.dist, 1) + ' km' : '', c.lloc, r ? F.t(T.carreres.ritmeNecessariVal, { r: F.ritme(r) }) : ''].filter(Boolean).join(' · ');
    return `<a class="entreno item-carrera" href="#carreres" aria-label="${F.esc(TC.veureCarrera + ': ' + c.nom)}">
      <div class="ico" aria-hidden="true">${UI.ICONES.carreres}</div>
      <div><span class="t">${F.esc(c.nom)}</span></div>
      <div class="m">${F.esc(det || TC.llegenda.carrera)}</div></a>`;
  }

  function itemPlanificat(p) {
    const sp = Esports.info(p.esport);
    const fet = Model.planificatFet(p, estat.dades.entrenos, Esports.grup);
    const det = [p.durada ? F.durada(p.durada) : '', p.dist ? F.t(T.entreno.km, { n: F.num(p.dist, 1) }) : '',
      p.intensitat ? TC.intensitats[p.intensitat] : ''].filter(Boolean).join(' · ');
    return `<button type="button" class="entreno item-plan${fet ? ' complert' : ''}" style="--c:${sp.color}" data-planificat="${F.esc(p.id)}"
        aria-label="${F.esc(TC.editar + ': ' + (p.tipus || sp.nom))}">
      <div class="ico" aria-hidden="true">${sp.icona}</div>
      <div><span class="t">${F.esc(p.tipus || sp.nom)}</span> <span class="d">· ${F.esc(p.tipus ? sp.nom : TC.planificat)}</span></div>
      <div class="estat-plan">${F.esc(fet ? TC.estatFet : TC.planificat)}</div>
      <div class="m">${F.esc(det)}${p.notes ? `<span class="notes-linia">${F.esc(p.notes)}</span>` : ''}</div>
    </button>`;
  }

  // Valors de les zones de FC (personals, de Model.parametres) per a omplir els textos
  function varsZones(P) {
    const z = P.zones;
    return { z3: z[2].min, z3max: z[2].max, z4: z[3].min, z4max: z[3].max, tempo: Math.round((z[2].min + z[2].max) / 2) };
  }
  function textSuggeriment(s, P) {
    const t = TC.sugg[s.clau];
    const r = s.carrera ? Model.ritmeNecessari(s.carrera) : null;
    const plantilla = s.clau === 'ritmeCursa' && s.durada > 0 && s.durada < 35 ? t.curt : t.d;
    return { titol: t.t, detall: F.t(plantilla, Object.assign({ r: r ? F.ritme(r) : TC.ritmeCursaGeneric }, varsZones(P))) };
  }

  // «a, b i c»
  function llistaI(a) { return a.length <= 1 ? (a[0] || '') : a.slice(0, -1).join(', ') + TC.senyals.i + a[a.length - 1]; }
  // Els senyals que han fet baixar l'estat de preparació, amb els valors i la teua base
  function textSenyals(prep) {
    const S = TC.senyals, M = prep.marcadors, H = prep.hooper;
    return llistaI(prep.senyals.map(k => {
      if (k === 'hooper') {
        return H.llindar !== null && H.valor > H.llindar
          ? F.t(S.hooper, { v: H.valor, b: F.num(H.base, 1) })
          : F.t(S.hooperItems, { items: H.itemsAlts.map(i => T.benestar.curts[i] + ' ' + H.items[i] + '/7').join(', ') });
      }
      if (k === 'fcRepos') return F.t(S.fcRepos, { dif: F.signe(M.fcRepos.dif, 0) });
      if (k === 'vfc') return F.t(S.vfc, { dif: F.num(-M.vfc.dif, 0) });
      if (k === 'son') return F.t(S.son, { v: F.hores(M.son.valor), b: F.hores(M.son.base) });
      if (k === 'tsb') return F.t(S.tsb, { v: F.signe(M.tsb.valor, 0), b: F.signe(M.tsb.base, 0) });
      return k;
    }));
  }
  function textMotiu(m) {
    const M = TC.motius, nom = m.carrera ? m.carrera.nom : '';
    const falten = m.n > 0 ? F.plural(TC.falten, m.n) : '';
    switch (m.clau) {
      case 'taper': {
        if (m.red === null || m.red === undefined) return F.t(M.taperSenseRef, { nom, falten });
        let t = F.t(M.taper, { nom, falten, dies: m.dies, volum: F.num(m.volum), red: F.num(100 * m.red), ref: F.num(m.ref) });
        if (m.tsb !== null && m.tsb !== undefined) {
          t += F.t(M.taperTsb, { tsb: F.signe(m.tsb, 0) });
          if (m.tsb <= 0 && m.tsbSenseAltres !== null && m.tsbSenseAltres - m.tsb >= 3) t += F.t(M.taperAltres, { tsb2: F.signe(m.tsbSenseAltres, 0) });
        }
        return t;
      }
      case 'taperDescans': return F.t(M.taperDescans, { nom, falten, red: F.num(100 * (m.red || 0)) });
      case 'estatBaix': case 'estatModerat': return F.t(M[m.clau], { senyals: textSenyals(m.prep) });
      case 'noFresc': return F.t(m.previst ? M.noFrescPrevist : M.noFresc, { llindar: F.signe(m.llindar, 0), tsb: F.signe(m.tsb, 0) });
      case 'duraRecent': return F.t(m.fc ? M.duraFeta : m.pla ? M.duraPla : M.duraSugg,
        { data: F.dataSenseDia(m.dia), fc: m.fc ? F.num(m.fc) : '', llindar: m.llindar });
      default: return F.t(M[m.clau] || '', { nom, n: m.n === undefined ? '' : m.n });
    }
  }

  function itemSuggeriment(s) {
    const t = textSuggeriment(s, estat.P);
    const det = [s.durada ? F.durada(s.durada) : '', s.intensitat ? TC.intensitats[s.intensitat] : ''].filter(Boolean).join(' · ');
    const i = suggs.llista.indexOf(s);
    return `<div class="entreno item-sugg">
      <div class="ico" aria-hidden="true">${s.esport ? Esports.info('Running').icona : UI.ICONES.descans}</div>
      <div><span class="t">${F.esc(t.titol)}</span><span class="d etq">${F.esc([TC.suggeriment, det].filter(Boolean).join(' · '))}</span></div>
      ${s.acceptable ? `<button class="btn secundari petit" type="button" data-acceptar="${i}">${F.esc(TC.accepta)}</button>` : '<div></div>'}
      <div class="m">${F.esc(t.detall)}
        <details class="perque"><summary>${F.esc(TC.perQue)}</summary><p>${F.esc(s.motius.map(textMotiu).join(' '))}</p></details>
      </div>
    </div>`;
  }

  // ---------- esdeveniments ----------
  function lligar() {
    cont.querySelectorAll('input[name="cal-mode"]').forEach(r => r.addEventListener('change', () => { mode = r.value; render(cont, estat); }));
    cont.querySelectorAll('[data-nav]').forEach(b => b.addEventListener('click', () => {
      const pas = Number(b.dataset.nav);
      if (mode === 'setmana') focus = Model.sumarDies(focus, 7 * pas);
      else {
        const x = new Date(focus + 'T00:00:00Z');
        const m = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + pas, 1));
        focus = m.toISOString().slice(0, 7) === estat.hui.slice(0, 7) ? estat.hui : m.toISOString().slice(0, 10);
      }
      render(cont, estat);
    }));
    const hui = cont.querySelector('[data-hui]');
    if (hui) hui.addEventListener('click', () => { focus = estat.hui; render(cont, estat); });
    cont.querySelectorAll('.cal-dia').forEach(b => b.addEventListener('click', () => {
      focus = b.dataset.dia;
      render(cont, estat);
      const d = cont.querySelector('.cal-detall');
      if (d && d.getBoundingClientRect().top > window.innerHeight - 160) d.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));
    cont.querySelectorAll('[data-sdia]').forEach(b => b.addEventListener('click', () => {
      focus = b.dataset.sdia;
      render(cont, estat);
      const d = document.getElementById('dia-' + focus);
      if (d) {
        const fix = cont.querySelector('.set-fix');
        const dalt = fix ? fix.getBoundingClientRect().bottom + 8 : 0;
        window.scrollTo({ top: window.scrollY + d.getBoundingClientRect().top - dalt, behavior: 'smooth' });
      }
    }));
    cont.querySelector('#btn-planificar').addEventListener('click', () => obrir(null, focus));
    cont.querySelectorAll('[data-planificar]').forEach(b => b.addEventListener('click', () => obrir(null, b.dataset.planificar)));
    cont.querySelectorAll('[data-planificat]').forEach(b => b.addEventListener('click', () =>
      obrir(estat.dades.planificats.find(p => p.id === b.dataset.planificat) || null)));
    cont.querySelectorAll('[data-acceptar]').forEach(b => b.addEventListener('click', () => acceptar(suggs.llista[Number(b.dataset.acceptar)], b, estat.P)));
  }

  async function acceptar(s, boto, P) {
    if (!s) return;
    const t = textSuggeriment(s, P || estat.P);
    boto.disabled = true; boto.textContent = T.app.desant;
    try {
      const r = await Api.cridar('desar_planificat', { planificat: {
        data: s.dia, esport: s.esport, tipus: t.titol, durada: s.durada || '', distancia_km: '', intensitat: s.intensitat || '',
        notes: t.detall, origen: 'suggeriment',
      } });
      App.substituirTaula('planificats', r.planificats);
      App.avisar(TC.acceptat);
    } catch (err) {
      if (err.tipus === 'clau') { App.errorApi(err); return; }
      boto.disabled = false; boto.textContent = TC.accepta;
      App.avisar(UI.errorDesar(err), 'error');
    }
  }

  // ---------- formulari de planificat ----------
  const nombre = (v) => Number(String(v).trim().replace(',', '.'));

  function camps(p, dia) {
    const C = TC.camps, P = TC.placeholders;
    const v = (x) => F.esc(x === null || x === undefined ? '' : x);
    const esport = p ? p.esport : 'Running', intens = p ? p.intensitat : '';
    return `
      <label for="p-data">${F.esc(C.data)}</label>
      <input type="date" id="p-data" name="data" required value="${v(p ? p.dia : dia)}">
      <label for="p-esport">${F.esc(C.esport)}</label>
      <select id="p-esport" name="esport">
        ${TC.esportsForm.map(k => `<option value="${k}"${k === esport ? ' selected' : ''}>${F.esc(T.esports[k] || k)}</option>`).join('')}
      </select>
      <label for="p-tipus">${F.esc(C.tipus)}</label>
      <input type="text" id="p-tipus" name="tipus" list="p-tipus-llista" maxlength="60" autocomplete="off" placeholder="${F.esc(P.tipus)}" value="${v(p && p.tipus)}">
      <datalist id="p-tipus-llista"></datalist>
      <div class="dos-camps">
        <div><label for="p-durada">${F.esc(C.durada)}</label>
          <input type="text" id="p-durada" name="durada" inputmode="numeric" autocomplete="off" placeholder="${F.esc(P.durada)}" value="${v(p && p.durada)}"></div>
        <div><label for="p-dist">${F.esc(C.dist)}</label>
          <input type="text" id="p-dist" name="dist" inputmode="decimal" autocomplete="off" placeholder="${F.esc(P.dist)}" value="${p && p.dist ? v(String(p.dist).replace('.', ',')) : ''}"></div>
      </div>
      <fieldset>
        <legend>${F.esc(C.intensitat)}</legend>
        <div class="segmentat">
          ${Object.keys(TC.intensitats).map(k => `<label><input type="radio" name="intens" value="${k}"${k === intens ? ' checked' : ''}><span>${F.esc(TC.intensitats[k])}</span></label>`).join('')}
        </div>
        <p class="ajuda">${F.esc(F.t(TC.ajudaIntensitat, varsZones(estat.P)))}</p>
      </fieldset>
      <label for="p-notes">${F.esc(C.notes)}</label>
      <textarea id="p-notes" name="notes" class="normal" rows="3" maxlength="500" placeholder="${F.esc(P.notes)}">${v(p && p.notes)}</textarea>`;
  }

  function obrir(p, dia) {
    const f = UI.formulari({
      titol: p ? TC.editar : TC.nou,
      cos: camps(p, dia || estat.hui),
      enDesar: (form, ctl) => desar(form, ctl, p),
      esborrar: p ? { text: TC.esborra, enEsborrar: (ctl) => esborrar(ctl, p) } : null,
    });
    const esport = f.form.elements.esport, llista = f.form.querySelector('#p-tipus-llista');
    const omplir = () => { llista.innerHTML = (TC.tipusPerEsport[esport.value] || []).map(t => `<option value="${F.esc(t)}">`).join(''); };
    esport.addEventListener('change', omplir);
    omplir();
  }

  async function desar(form, ctl, p) {
    const el = form.elements;
    const data = el.data.value, tipus = el.tipus.value.trim(), durText = el.durada.value.trim(), distText = el.dist.value.trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) { ctl.error(TC.errors.data); el.data.focus(); return; }
    const durada = durText ? nombre(durText) : null, km = distText ? nombre(distText) : null;
    if (durText && !(durada > 0 && durada <= 600)) { ctl.error(TC.errors.durada); el.durada.focus(); return; }
    if (distText && !(km > 0 && km <= 300)) { ctl.error(TC.errors.dist); el.dist.focus(); return; }
    if (!tipus && !durText && !distText) { ctl.error(TC.errors.tipusODurada); el.tipus.focus(); return; }
    const intens = form.querySelector('input[name="intens"]:checked');
    const planificat = {
      id: p ? p.id : '', data, esport: el.esport.value, tipus, durada: durada === null ? '' : durada,
      distancia_km: km === null ? '' : km, intensitat: intens ? intens.value : '', notes: el.notes.value.trim(),
    };
    try {
      const r = await Api.cridar('desar_planificat', { planificat });
      ctl.tancar();
      focus = data;
      App.substituirTaula('planificats', r.planificats);
      App.avisar(TC.desat);
    } catch (err) {
      if (err.tipus === 'clau') { ctl.tancar(); App.errorApi(err); return; }
      ctl.error(UI.errorDesar(err));
    }
  }

  async function esborrar(ctl, p) {
    if (!confirm(TC.confirmaEsborrar)) return;
    try {
      const r = await Api.cridar('esborrar_planificat', { id: p.id });
      ctl.tancar();
      App.substituirTaula('planificats', r.planificats);
      App.avisar(TC.esborrat);
    } catch (err) {
      if (err.tipus === 'clau') { ctl.tancar(); App.errorApi(err); return; }
      ctl.error(UI.errorDesar(err));
    }
  }

  // També els fa servir la targeta «Entrenament de hui» d'Inici
  return { render, textSuggeriment, textMotiu, textSenyals, acceptar };
})();
