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

  function filaMarcador(nom, m, fmt) {
    if (!m || m.estat === 'senseDades') {
      return `<div class="marcador"><div class="nom">${F.esc(nom)}</div><div class="val">${T.app.sense}</div>
        <div class="det est-normal">${F.esc(T.inici.estatsMarcador.senseDades)}</div></div>`;
    }
    const fletxa = m.z > 0.5 ? '▲' : m.z < -0.5 ? '▼' : '●';
    return `<div class="marcador"><div class="nom">${F.esc(nom)}</div><div class="val">${F.esc(fmt(m.valor))}</div>
      <div class="det est-${m.estat}"><span aria-hidden="true">${fletxa}</span>${F.esc(T.inici.estatsMarcador[m.estat])}
      <span class="muted">· ${F.esc(F.t(T.inici.base, { valor: fmt(m.base) }))}</span></div></div>`;
  }

  function targetaRecuperacio(e) {
    const r = Model.recuperacio(e.dades.diari, e.hui);
    const dies = [r.vfc.dia, r.fcRepos.dia, r.son.dia].filter(Boolean).sort();
    const ultim = dies[dies.length - 1];
    return `<section class="card" aria-labelledby="h-rec">
      <h2 id="h-rec">${F.esc(T.inici.recuperacio)}${ultim ? `<span class="accio muted">${F.esc(F.t(T.inici.dadesDe, { data: F.diaRelatiu(ultim, e.hui) }))}</span>` : ''}</h2>
      <div class="marcadors">
        ${filaMarcador(T.inici.vfc, r.vfc, v => F.num(v) + ' ms')}
        ${filaMarcador(T.inici.fcRepos, r.fcRepos, v => F.t(T.entreno.lpm, { n: F.num(v) }))}
        ${filaMarcador(T.inici.son, r.son, v => F.hores(v))}
      </div>
      ${UI.comEsCalcula(T.inici.explicaRecuperacio)}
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
      targetaEstat(e) + targetaRecuperacio(e) + targetaCarrera(e) + targetesGrafics() + targetaDarrers(e) +
      `<p style="text-align:center"><button class="btn text" id="btn-desvincular" type="button">${F.esc(T.vincle.desvincular)}</button></p></main>`;
    pintarGrafics(e);
  }

  return { render };
})();
