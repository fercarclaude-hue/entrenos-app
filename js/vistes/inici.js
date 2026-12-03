// Pestanya Inici: estat de hui, recuperació, pròxima carrera, càrrega i darrers entrenaments.
var VistaInici = (function () {
  const COLOR_ESTAT = { fresc: 'var(--good)', equilibrat: 'var(--accent)', carregat: 'var(--warning)', moltCarregat: 'var(--critical)' };

  function targetaEstat(e) {
    const u = e.serie[e.serie.length - 1];
    if (!u) return '';
    const est = Model.estatTsb(u.tsb);
    const acwrAlt = u.acwr !== null && u.acwr > (e.dades.params.acwr_aviso || 1.5);
    return `<section class="card" aria-labelledby="h-estat">
      <h2 id="h-estat">${F.esc(T.inici.estat)}</h2>
      <div class="hero">${F.signe(u.tsb, 0)}</div>
      <div class="muted">${F.esc(T.inici.frescor)}</div>
      <div class="etiqueta-estat"><span class="punt" style="background:${COLOR_ESTAT[est]}"></span>${F.esc(T.inici.estatsTsb[est])}</div>
      <div class="xifres">
        <div class="xifra"><div class="v">${F.num(u.ctl0)}</div><div class="l">${F.esc(T.inici.forma)}</div></div>
        <div class="xifra"><div class="v">${F.num(u.atl0)}</div><div class="l">${F.esc(T.inici.fatiga)}</div></div>
        <div class="xifra"><div class="v">${u.acwr === null ? T.app.sense : F.fix(u.acwr, 2)}</div><div class="l">${F.esc(T.inici.acwr)}</div></div>
      </div>
      ${u.trimp > 0 ? `<p class="muted">${F.esc(F.t(T.inici.trimpHui, { n: F.num(u.trimp) }))}</p>` : ''}
      ${acwrAlt ? `<div class="avis" role="note"><span aria-hidden="true">⚠️</span>${F.esc(F.t(T.inici.acwrAvis, { llindar: F.fix(e.dades.params.acwr_aviso || 1.5, 1) }))}</div>` : ''}
      ${UI.comEsCalcula(T.inici.explicaCarrega)}
    </section>`;
  }

  // fmtVal (opcional): com es mostra el valor gran (p. ex. la temperatura, com a diferència amb la base)
  function filaMarcador(nom, m, fmt, extra, fmtVal) {
    if (!m || m.estat === 'senseDades') {
      return `<div class="marcador"><div class="nom">${F.esc(nom)}</div><div class="val">${T.app.sense}</div>
        <div class="det est-normal">${F.esc(T.inici.estatsMarcador.senseDades)}</div></div>`;
    }
    const fletxa = m.z > 0.5 ? '▲' : m.z < -0.5 ? '▼' : '●';
    return `<div class="marcador"><div class="nom">${F.esc(nom)}</div><div class="val">${F.esc((fmtVal || fmt)(m.valor, m))}</div>
      <div class="det est-${m.estat}"><span aria-hidden="true">${fletxa}</span>${F.esc(T.inici.estatsMarcador[m.estat])}
      <span class="muted">· ${F.esc(F.t(T.inici.base, { valor: fmt(m.base) }))}</span></div>
      ${extra ? `<div class="det muted">${F.esc(extra)}</div>` : ''}</div>`;
  }

  // "Profund 1 h 02 · REM 1 h 40 · Essencial 4 h 10 · Despert 12 min" (si el rellotge ho ha registrat)
  function fasesSon(diari, dia) {
    const x = dia && diari[dia];
    if (!x || !(x.sonProfund || x.sonRem || x.sonCore)) return '';
    const h = (v) => (v > 0 ? F.durada(v * 60) : T.app.sense);
    const fases = F.t(T.inici.fasesSon, { p: h(x.sonProfund), r: h(x.sonRem), c: h(x.sonCore), d: x.despert > 0 ? F.durada(x.despert * 60) : '0 min' });
    const sense = (x.son || 0) - (x.sonProfund || 0) - (x.sonRem || 0) - (x.sonCore || 0);
    return sense > 0.05 ? fases + ' · ' + F.t(T.inici.senseFase, { o: F.durada(sense * 60) }) : fases;
  }

  function targetaRecuperacio(e) {
    const r = Model.recuperacio(e.dades.diari, e.hui);
    const dies = [r.vfc.dia, r.fcRepos.dia, r.son.dia, r.freqResp.dia, r.tempCanell.dia].filter(Boolean).sort();
    const ultim = dies[dies.length - 1];
    return `<section class="card" aria-labelledby="h-rec">
      <h2 id="h-rec">${F.esc(T.inici.recuperacio)}${ultim ? `<span class="accio muted">${F.esc(F.t(T.inici.dadesDe, { data: F.diaRelatiu(ultim, e.hui) }))}</span>` : ''}</h2>
      <div class="marcadors">
        ${filaMarcador(T.inici.vfc, r.vfc, v => F.num(v) + ' ms')}
        ${filaMarcador(T.inici.fcRepos, r.fcRepos, v => F.t(T.entreno.lpm, { n: F.num(v) }))}
        ${filaMarcador(T.inici.son, r.son, v => F.hores(v), fasesSon(e.dades.diari, r.son.dia))}
        ${filaMarcador(T.inici.freqResp, r.freqResp, v => F.t(T.inici.respMin, { n: F.num(v, 1) }))}
        ${filaMarcador(T.inici.tempCanell, r.tempCanell, v => F.t(T.inici.graus, { n: F.num(v, 1) }),
          '', (v, m) => F.t(T.inici.graus, { n: F.signe(v - m.base, 1) }))}
      </div>
      ${UI.comEsCalcula(T.inici.explicaRecuperacio)}
    </section>`;
  }

  function targetaActivitat(e) {
    const a = Model.activitat(e.dades.diari, e.hui);
    if (!a) return '';
    const xifra = (nom, x, fmt) => `<div class="xifra"><div class="v">${x.valor === null ? T.app.sense : F.esc(fmt(x.valor))}</div>
      <div class="l">${F.esc(nom)}</div>
      ${x.base !== null ? `<div class="l muted">${F.esc(F.t(T.inici.mitjana28, { v: fmt(x.base) }))}</div>` : ''}</div>`;
    return `<section class="card" aria-labelledby="h-act">
      <h2 id="h-act">${F.esc(T.inici.activitat)}<span class="accio muted">${F.esc(F.diaRelatiu(a.dia, e.hui))}</span></h2>
      <div class="xifres" style="margin-top:0">
        ${xifra(T.inici.passosFora, a.passosFora, v => F.num(v))}
        ${xifra(T.inici.kcalActives, a.kcalActives, v => F.num(v))}
        ${xifra(T.inici.minExercici, a.minExercici, v => F.num(v))}
      </div>
      ${UI.comEsCalcula(T.inici.explicaActivitat)}
    </section>`;
  }

  function targetaCarrera(e) {
    const c = Model.proximaCarrera(e.dades.carreres, e.hui);
    if (!c) return '';
    const falta = c.dies === 0 ? T.inici.falten.hui : c.dies === 1 ? T.inici.falten.dema : F.t(T.inici.falten.n, { n: c.dies });
    const det = [F.dataLlarga(c.dia), c.dist ? F.num(c.dist, 1) + ' km' : ''].filter(Boolean).join(' · ');
    return `<section class="card" aria-labelledby="h-car">
      <h2 id="h-car">${F.esc(T.inici.proximaCarrera)}</h2>
      <a class="carrera" href="#carreres" style="text-decoration:none;color:inherit" aria-label="${F.esc(c.nom + ', ' + falta)}">
        <div class="compte"><div class="n">${c.dies}</div><div class="u">${c.dies === 1 ? 'dia' : 'dies'}</div></div>
        <div><div class="nom">${F.esc(c.nom)}</div><div class="muted">${F.esc(det)}</div>
        ${c.objectiu ? `<div class="muted">${F.esc(F.t(T.carreres.objectiu, { obj: c.objectiu }))}</div>` : ''}</div>
      </a>
    </section>`;
  }

  // ---------- donut: càrrega per esport ----------
  const LLINDAR_ALTRES = 0.05;
  let periodeDonut = '28';

  function targetaDonut() {
    return `<section class="card" aria-labelledby="h-donut"><h2 id="h-donut">${F.esc(T.inici.donut)}</h2>
      <div class="xips" role="group" aria-label="${F.esc(T.inici.periode)}">
        ${Object.keys(T.inici.periodes).map(p => `<button class="xip" type="button" data-periode="${p}" aria-pressed="${p === periodeDonut}">${F.esc(T.inici.periodes[p])}</button>`).join('')}
      </div>
      <div id="g-donut"></div>${UI.comEsCalcula('')}</section>`;
  }

  function pintarDonut(e) {
    const cont = document.getElementById('g-donut');
    if (!cont) return;
    const card = cont.closest('.card');
    const p = card.querySelector('details.com p');
    if (p) p.textContent = F.t(T.inici.explicaDonut, { f: F.num(e.dades.params.trimp_min_sin_fc || 1.2, 1) });
    card.querySelectorAll('.xip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.periode === periodeDonut)));
    const desde = Model.iniciPeriode(periodeDonut, e.hui);
    const perTipus = Model.repartiment(e.dades.entrenos, desde, e.hui);
    // Per grup de color; els grups menuts (i els esports sense grup) van a «Altres»
    const grups = {};
    Object.keys(perTipus).forEach(t => {
      const k = Esports.grup(t), x = perTipus[t];
      const g = (grups[k] = grups[k] || { trimp: 0, sessions: 0, min: 0, estimat: false, noms: [] });
      g.trimp += x.trimp; g.sessions += x.sessions; g.min += x.min; g.estimat = g.estimat || x.estimat;
      g.noms.push(Esports.info(t).nom);
    });
    const total = Object.values(grups).reduce((s, g) => s + g.trimp, 0);
    if (!(total > 0)) { cont.innerHTML = `<p class="buit-petit" style="margin-top:12px">${F.esc(T.inici.donutBuit)}</p>`; return; }
    const segments = [], altres = { trimp: 0, sessions: 0, min: 0, estimat: false, noms: [] };
    // Només s'agrupa si hi ha almenys dos esports menuts (agrupar-ne un de sol no simplifica res)
    const menuts = Object.keys(grups).filter(k => k === 'altres' || grups[k].trimp / total < LLINDAR_ALTRES);
    const agrupar = (k) => k === 'altres' || (menuts.length >= 2 && menuts.indexOf(k) >= 0);
    Esports.GRUPS.forEach(k => {
      const g = grups[k];
      if (!g) return;
      if (agrupar(k)) {
        altres.trimp += g.trimp; altres.sessions += g.sessions; altres.min += g.min; altres.estimat = altres.estimat || g.estimat;
        altres.noms.push(k === 'altres' ? g.noms.join(', ') : Esports.infoGrup(k).nom);
      } else {
        segments.push(Object.assign({ nom: Esports.infoGrup(k).nom, color: Esports.infoGrup(k).color }, g));
      }
    });
    if (altres.trimp > 0) {
      segments.push(Object.assign({}, altres, { nom: T.grups.altres + ' (' + altres.noms.join(', ') + ')', color: Esports.infoGrup('altres').color }));
    }
    segments.forEach(s => {
      s.valor = s.trimp;
      s.detall = F.t(T.inici.donutDetall, { sessions: F.plural(T.calendari.sessions, s.sessions), temps: F.durada(s.min) });
    });
    G.donut(cont, {
      segments, total, format: v => F.num(v), unitat: 'TRIMP', etiquetaTotal: T.inici.totalTrimp,
      descripcio: T.inici.donut + ': ' + segments.map(s => s.nom + ' ' + Math.round(100 * s.valor / total) + ' %').join(', '),
    });
    const dia1 = /^(1|11)$/.test(String(Number(desde.slice(8))));
    const nota = [F.t(dia1 ? T.inici.desDeL : T.inici.desDe, { data: F.dataSenseDia(desde) })];
    if (segments.some(s => s.estimat)) nota.push(T.inici.donutEstimat);
    cont.insertAdjacentHTML('beforeend', `<p class="nota">${F.esc(nota.join(' · '))}</p>`);
  }

  function targetesGrafics() {
    return `<section class="card" aria-labelledby="h-g1"><h2 id="h-g1">${F.esc(T.inici.graficCarrega)}</h2>
        <div id="ll-carrega"></div><div id="g-carrega"></div></section>
      <section class="card" aria-labelledby="h-g2"><h2 id="h-g2">${F.esc(T.inici.graficTsb)}</h2><div id="g-tsb"></div></section>
      <section class="card" aria-labelledby="h-g3"><h2 id="h-g3">${F.esc(T.inici.graficSetmanal)}</h2>
        <div id="ll-setmanal"></div><div id="g-setmanal"></div><div id="t-setmanal"></div></section>`;
  }

  function pintarGrafics(e) {
    const serie = e.serie.slice(-90);
    if (!serie.length) return;
    const etiquetes = serie.map(x => x.dia);
    const forma = { nom: T.inici.forma, color: 'var(--e-running)', valors: serie.map(x => x.ctl) };
    const fatiga = { nom: T.inici.fatiga, color: 'var(--e-basketball)', valors: serie.map(x => x.atl) };
    document.getElementById('ll-carrega').innerHTML = G.llegenda([forma, fatiga]);
    G.linies(document.getElementById('g-carrega'), {
      etiquetes, series: [Object.assign({}, forma, { nom: 'CTL' }), Object.assign({}, fatiga, { nom: 'ATL' })],
      format: v => F.num(v), formatX: F.dataMinima, alt: 190,
      descripcio: T.inici.graficCarrega,
      tooltip: i => `<b>${F.esc(F.dataCurta(etiquetes[i]))}</b>
        <div><i style="background:${forma.color}"></i>${F.esc(forma.nom)}: <b>${F.num(serie[i].ctl)}</b></div>
        <div><i style="background:${fatiga.color}"></i>${F.esc(fatiga.nom)}: <b>${F.num(serie[i].atl)}</b></div>
        <div>TRIMP: <b>${F.num(serie[i].trimp)}</b></div>`,
    });
    G.linies(document.getElementById('g-tsb'), {
      etiquetes, series: [{ nom: 'TSB', color: 'var(--ink-2)', valors: serie.map(x => x.tsb) }],
      format: v => F.signe(v, 0), formatEix: v => F.num(v), formatX: F.dataMinima, alt: 160, ambZero: true,
      areaDivergent: true, etiquetaDirecta: false, descripcio: T.inici.graficTsb,
      tooltip: i => `<b>${F.esc(F.dataCurta(etiquetes[i]))}</b><div>${F.esc(T.inici.frescor)}: <b>${F.signe(serie[i].tsb, 0)}</b></div>
        <div>${F.esc(T.inici.estatsTsb[Model.estatTsb(serie[i].tsb)])}</div>`,
    });

    const setm = Model.setmanes(e.dades.entrenos, e.hui, 12);
    const presents = new Set();
    setm.forEach(s => Object.keys(s.perEsport).forEach(t => { if (s.perEsport[t] > 0) presents.add(Esports.grup(t)); }));
    const grups = Esports.GRUPS.filter(g => presents.has(g));
    const perGrup = (s) => { const o = {}; Object.keys(s.perEsport).forEach(t => { const g = Esports.grup(t); o[g] = (o[g] || 0) + s.perEsport[t]; }); return o; };
    document.getElementById('ll-setmanal').innerHTML = G.llegenda(grups.map(Esports.infoGrup));
    G.barresApilades(document.getElementById('g-setmanal'), {
      etiquetes: setm.map(s => s.inici), formatX: F.dataMinima, format: v => F.num(v), alt: 180,
      descripcio: T.inici.graficSetmanal,
      files: setm.map(s => { const pg = perGrup(s); return { segments: grups.map(g => ({ nom: g, color: Esports.infoGrup(g).color, valor: pg[g] || 0 })) }; }),
      tooltip: i => {
        const s = setm[i], pg = perGrup(s);
        return `<b>${F.esc(F.rangSetmana(s.inici, s.fi))}</b><div>${F.esc(T.inici.colTrimp)}: <b>${F.num(s.trimp)}</b> · ${F.num(s.kmCorrer, 1)} km</div>` +
          grups.filter(g => pg[g] > 0).map(g => `<div><i style="background:${Esports.infoGrup(g).color}"></i>${F.esc(Esports.infoGrup(g).nom)}: ${F.num(pg[g])}</div>`).join('');
      },
    });
    document.getElementById('t-setmanal').innerHTML = `<details class="com"><summary>${F.esc(T.inici.taulaSetmanal)}</summary>
      <table class="taula"><thead><tr><th>${F.esc(T.inici.colSetmana)}</th><th>${F.esc(T.inici.colKm)}</th><th>${F.esc(T.inici.colTrimp)}</th><th>${F.esc(T.inici.colSessions)}</th></tr></thead>
      <tbody>${setm.slice().reverse().map(s => `<tr><td>${F.esc(F.dataMinima(s.inici))}</td><td>${F.num(s.kmCorrer, 1)}</td><td>${F.num(s.trimp)}</td><td>${s.sessions}</td></tr>`).join('')}</tbody></table></details>`;
  }

  function targetaDarrers(e) {
    const ult = e.dades.entrenos.slice(-5).reverse();
    return `<section class="card" aria-labelledby="h-darr">
      <h2 id="h-darr">${F.esc(T.inici.darrers)}<a class="accio" href="#calendari">${F.esc(T.app.veureTots)}</a></h2>
      ${ult.length ? ult.map(x => UI.filaEntreno(x, e.hui)).join('') : `<p class="buit-petit">${F.esc(T.inici.senseEntrenos)}</p>`}
    </section>`;
  }

  function render(cont, e) {
    const sub = F.esc(F.dataLlarga(e.hui)) + (e.rebut ? ' · ' + F.esc(F.t(T.app.actualitzat, { quan: F.quan(e.rebut) })) : '');
    const boto = `<button class="btn-icona${e.sincronitzant ? ' girant' : ''}" id="btn-sync" type="button" aria-label="${F.esc(T.sync.boto)}" ${e.sincronitzant ? 'disabled' : ''}>${UI.ICONES.actualitza}</button>`;
    cont.innerHTML = UI.cap(T.inici.hui, sub, boto) + '<main>' +
      targetaEstat(e) + targetaRecuperacio(e) + targetaActivitat(e) + targetaCarrera(e) + targetaDonut() + targetesGrafics() + targetaDarrers(e) +
      `<p style="text-align:center"><button class="btn text" id="btn-desvincular" type="button">${F.esc(T.vincle.desvincular)}</button></p></main>`;
    pintarGrafics(e);
    pintarDonut(e);
    cont.querySelectorAll('[data-periode]').forEach(b => b.addEventListener('click', () => { periodeDonut = b.dataset.periode; pintarDonut(e); }));
  }

  return { render };
})();
