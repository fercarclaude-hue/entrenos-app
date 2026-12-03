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

  // ---------- fatiga i recuperació ----------
  const COLOR_FATIGA = { recuperat: 'var(--good)', normal: 'var(--accent)', moderada: 'var(--warning)', alta: 'var(--critical)' };
  const DIES_GRAFIC_FATIGA = 60;

  function fmtFactor(clau, v, f) {
    switch (clau) {
      case 'vfc': return F.num(v) + ' ms';
      case 'carrega': return F.t(T.inici.trimpDia, { n: F.num(v) });
      case 'fcRepos': return F.t(T.entreno.lpm, { n: F.num(v) });
      case 'son': case 'sonReparador': return F.hores(v);
      case 'passos': return F.num(v);
      case 'freqResp': return F.t(T.inici.respMin, { n: F.num(v, 1) });
      case 'tempCanell': return f ? F.t(T.inici.sobreBase, { n: F.signe(v - f.base, 1) }) : F.num(v, 1) + ' °C';
      default: return F.num(v, 1);
    }
  }

  // "Anit: profund 1 h 31 · REM 1 h 48 · essencial 3 h 07 · despert 11 min · sense fase 1 h 43"
  function fasesSon(diari, dia) {
    const x = diari[dia];
    if (!x || !(x.sonProfund || x.sonRem || x.sonCore)) return '';
    const h = (v) => (v > 0 ? F.durada(v * 60) : T.app.sense);
    const fases = F.t(T.inici.fasesSon, { p: h(x.sonProfund), r: h(x.sonRem), c: h(x.sonCore), d: x.despert > 0 ? F.durada(x.despert * 60) : '0 min' });
    const sense = (x.son || 0) - (x.sonProfund || 0) - (x.sonRem || 0) - (x.sonCore || 0);
    return sense > 0.05 ? fases + ' · ' + F.t(T.inici.senseFase, { o: F.durada(sense * 60) }) : fases;
  }

  function filaFactor(f, diari, dia) {
    const nom = T.inici.factors[f.clau];
    const efecte = f.z > 0.5 ? 'mes' : f.z < -0.5 ? 'menys' : 'neutre';
    const amp = Math.min(50, Math.abs(f.contribucio || 0) / 0.6 * 50);
    const det = f.clau === 'tempCanell' ? fmtFactor(f.clau, f.valor, f) : fmtFactor(f.clau, f.valor) + ' · ' + F.t(T.inici.base, { valor: fmtFactor(f.clau, f.base) });
    const extra = f.clau === 'son' ? fasesSon(diari, dia) : '';
    return `<div class="factor">
      <div class="nom">${F.esc(nom)}</div>
      <div class="barra" aria-hidden="true">${amp > 0.5 ? `<i class="${f.contribucio > 0 ? 'mes' : 'menys'}" style="width:${amp.toFixed(1)}%"></i>` : ''}</div>
      <div class="det">${F.esc(det)}</div>
      <div class="efecte ef-${efecte}">${F.esc(T.inici.efecte[efecte])}</div>
      ${extra ? `<div class="det fases">${F.esc(extra)}</div>` : ''}
    </div>`;
  }

  function detallFatiga(e, d) {
    if (!d) return '';
    const cap = `<div class="detall-cap"><b>${F.esc(F.t(T.inici.detallDia, { data: F.dataLlarga(d.dia) }))}</b></div>`;
    const absents = d.factors.filter(f => !f.disponible).map(f => T.inici.factors[f.clau].replace(/ \(.*\)$/, ''));
    const nota = absents.length ? `<p class="nota">${F.esc(F.t(T.inici.senseDadesFactors, { llista: absents.join(', ') }))}</p>` : '';
    if (d.index === null) return cap + `<p class="buit-petit">${F.esc(T.inici.senseIndex)}</p>` + nota;
    const estat = `<div class="etiqueta-estat"><span class="punt" style="background:${COLOR_FATIGA[d.estat]}"></span>${F.esc(T.inici.estatsFatiga[d.estat])}
      <span class="muted" style="font-weight:400">· ${F.esc(F.t(T.inici.index, { n: F.signe(d.index, 2) }))}</span></div>`;
    return cap + estat + '<div class="factors">' + d.factors.filter(f => f.disponible).map(f => filaFactor(f, e.dades.diari, d.dia)).join('') + '</div>' + nota;
  }

  function targetaFatiga(e) {
    const f = e.fatiga || [];
    const avui = f[f.length - 1];
    const diesDiari = Object.keys(e.dades.diari).sort();
    const ultimDia = diesDiari[diesDiari.length - 1];
    const avisos = [];
    if (ultimDia && Model.diesEntre(ultimDia, e.hui) >= 2) avisos.push(F.t(T.inici.dadesAntigues, { data: F.dataSenseDia(ultimDia) }));
    if (avui && avui.factors.some(x => (x.clau === 'freqResp' || x.clau === 'tempCanell') && x.z >= 2)) avisos.push(T.inici.alertaMalaltia);
    const cap = avui && avui.index !== null
      ? `<div class="hero-fatiga"><div class="etiqueta-estat gran"><span class="punt" style="background:${COLOR_FATIGA[avui.estat]}"></span>${F.esc(T.inici.estatsFatiga[avui.estat])}</div>
         <div class="muted">${F.esc(F.t(T.inici.index, { n: F.signe(avui.index, 2) }))} · ${F.esc(T.inici.llegirIndex)}</div></div>`
      : `<p class="buit-petit">${F.esc(T.inici.senseIndex)}</p>`;
    return `<section class="card" aria-labelledby="h-fat">
      <h2 id="h-fat">${F.esc(T.inici.fatiga)}${ultimDia ? `<span class="accio muted">${F.esc(F.t(T.inici.dadesDe, { data: F.diaRelatiu(ultimDia, e.hui) }))}</span>` : ''}</h2>
      ${cap}
      ${avisos.map(a => `<div class="avis" role="note"><span aria-hidden="true">⚠️</span>${F.esc(a)}</div>`).join('')}
      <div id="g-fatiga" style="margin-top:12px"></div>
      <p class="nota">${F.esc(T.inici.tocaUnDia)}</p>
      <div id="detall-fatiga" class="detall-fatiga" aria-live="polite"></div>
      ${UI.comEsCalcula(T.inici.explicaFatiga)}
    </section>`;
  }

  function pintarFatiga(e) {
    const cont = document.getElementById('g-fatiga');
    if (!cont || !e.fatiga || !e.fatiga.length) return;
    const f = e.fatiga.slice(-DIES_GRAFIC_FATIGA);
    const detall = document.getElementById('detall-fatiga');
    const mostrar = (i) => { detall.innerHTML = detallFatiga(e, f[i]); };
    G.linies(cont, {
      etiquetes: f.map(x => x.dia),
      series: [{ nom: T.inici.fatiga, color: 'var(--ink-2)', valors: f.map(x => x.index) }],
      format: v => F.signe(v, 2), formatEix: v => F.num(v, 1), formatX: F.dataMinima, alt: 160,
      ambZero: true, areaDivergent: true, areaInvertida: true, etiquetaDirecta: false,
      descripcio: T.inici.graficFatiga,
      tooltip: i => `<b>${F.esc(F.dataCurta(f[i].dia))}</b>` + (f[i].index === null
        ? `<div>${F.esc(T.app.sense)}</div>`
        : `<div>${F.esc(T.inici.estatsFatiga[f[i].estat])}: <b>${F.signe(f[i].index, 2)}</b></div>`),
      alTocar: mostrar,
    });
    let i = f.length - 1;
    while (i > 0 && f[i].index === null) i--;
    mostrar(i);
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
    const det = [F.dataLlarga(c.dia), c.dist ? F.num(c.dist, 1) + ' km' : '', c.lloc].filter(Boolean).join(' · ');
    const ritme = Model.ritmeNecessari(c);
    return `<section class="card" aria-labelledby="h-car">
      <h2 id="h-car">${F.esc(T.inici.proximaCarrera)}</h2>
      <a class="carrera" href="#carreres" style="text-decoration:none;color:inherit" aria-label="${F.esc(c.nom + ', ' + falta)}">
        <div class="compte"><div class="n">${c.dies}</div><div class="u">${c.dies === 1 ? 'dia' : 'dies'}</div></div>
        <div><div class="nom">${F.esc(c.nom)}</div><div class="muted">${F.esc(det)}</div>
        ${c.objectiu ? `<div class="muted">${F.esc(F.t(T.carreres.objectiu, { obj: c.objectiu }))}</div>` : ''}
        ${ritme ? `<div class="ritme-obj">${F.esc(F.t(T.carreres.ritmeNecessariVal, { r: F.ritme(ritme) }))}</div>` : ''}</div>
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

  // ---------- entrenament de hui ----------
  // Què toca hui (i demà): carrera, planificat, ja fet o el suggeriment de l'app, amb els motius a la vista.
  let suggsHui = [];
  function targetaAvui(e) {
    const TA = T.inici.avui, TC = T.calendari, d = e.dades, hui = e.hui, dema = Model.sumarDies(hui, 1);
    const sg = Model.suggeriments({ hui, entrenos: d.entrenos, carreres: d.carreres, planificats: d.planificats,
      fatiga: e.fatiga, serie: e.serie, params: d.params, diari: d.diari }, 2);
    suggsHui = sg.llista;
    const motius = (llista) => llista.length ? `<ul class="avui-motius" aria-label="${F.esc(TA.motius)}">` +
      llista.map(m => `<li>${F.esc(VistaCalendari.textMotiu(m))}</li>`).join('') + '</ul>' : '';
    const suggeriment = (s) => {
      const t = VistaCalendari.textSuggeriment(s);
      const det = [s.durada ? F.durada(s.durada) : '', s.intensitat ? TC.intensitats[s.intensitat] : ''].filter(Boolean).join(' · ');
      return `<div class="avui-principal"><span class="ico" aria-hidden="true">${s.esport ? '🏃' : '😴'}</span>
          <div><div class="t">${F.esc(t.titol)}</div>${det ? `<div class="muted">${F.esc(det)}</div>` : ''}</div></div>
        <p>${F.esc(t.detall)}</p>${motius(s.motius)}
        ${s.acceptable ? `<button class="btn secundari" type="button" data-acceptar-hui="${suggsHui.indexOf(s)}">${F.esc(TC.accepta)}</button>` : ''}`;
    };
    const filaPlan = (p) => {
      const sp = Esports.info(p.esport), fet = Model.planificatFet(p, d.entrenos, Esports.grup);
      const det = [p.durada ? F.durada(p.durada) : '', p.dist ? F.t(T.entreno.km, { n: F.num(p.dist, 1) }) : '',
        p.intensitat ? TC.intensitats[p.intensitat] : ''].filter(Boolean).join(' · ');
      return `<div class="avui-principal"><span class="ico" aria-hidden="true">${sp.icona}</span>
        <div><div class="t">${F.esc(p.tipus || sp.nom)}${fet ? ` <span class="muted">· ${F.esc(TC.estatFet)}</span>` : ''}</div>
        ${det ? `<div class="muted">${F.esc(det)}</div>` : ''}</div></div>${p.notes ? `<p class="muted">${F.esc(p.notes)}</p>` : ''}`;
    };

    let cos = '';
    const carrera = d.carreres.find(c => c.dia === hui);
    const plans = d.planificats.filter(p => p.dia === hui);
    const fets = d.entrenos.filter(x => x.dia === hui);
    const sHui = sg.llista.find(s => s.dia === hui);
    if (carrera) {
      const r = Model.ritmeNecessari(carrera);
      cos = `<div class="avui-principal"><span class="ico" aria-hidden="true">🏁</span><div class="t">${F.esc(F.t(TA.carrera, { nom: carrera.nom }))}</div></div>
        <p>${F.esc(r ? F.t(TA.ritmeObjectiu, { r: F.ritme(r) }) : TA.senseRitme)}</p>`;
    } else if (plans.length) {
      const intens = plans.some(p => (p.intensitat === 'moderada' || p.intensitat === 'alta') && !Model.planificatFet(p, d.entrenos, Esports.grup));
      cos = `<div class="muted etq-avui">${F.esc(TA.planificat)}</div>` + plans.map(filaPlan).join('') +
        (intens && sg.nivell ? `<div class="avis" role="note"><span aria-hidden="true">⚠️</span>${F.esc(TA.avisIntens)}</div>` +
          motius([sg.fatiga && sg.fatiga.estat === 'alta' ? { clau: 'fatigaAlta' } : sg.fatiga && sg.fatiga.estat === 'moderada' ? { clau: 'fatigaModerada' } : null,
            sg.acwrAlt ? { clau: 'acwr' } : null].filter(Boolean).concat(sg.alertes)) : '');
    } else if (fets.length) {
      cos = `<div class="muted etq-avui">${F.esc(TA.jaFet)}</div>` + fets.map(x => UI.filaEntreno(x, hui)).join('');
    } else if (sHui) {
      cos = suggeriment(sHui);
    } else {
      const altres = sg.perfil.altres[(new Date(hui + 'T00:00:00Z').getUTCDay() + 6) % 7] || [];
      cos = `<div class="avui-principal"><span class="ico" aria-hidden="true">😌</span><div class="t">${F.esc(TA.resCorrer)}</div></div>` +
        (altres.length ? `<p class="muted">${F.esc(F.t(TA.habituals, { esports: altres.map(t => T.esports[t] || t).join(', ') }))}</p>` : '');
    }

    // Demà, en una línia
    const cDema = d.carreres.find(c => c.dia === dema);
    const pDema = d.planificats.filter(p => p.dia === dema);
    const sDema = sg.llista.find(s => s.dia === dema);
    const textDema = cDema ? '🏁 ' + cDema.nom
      : pDema.length ? pDema.map(p => p.tipus || Esports.info(p.esport).nom).join(' + ') + ' (' + TC.planificat.toLowerCase() + ')'
      : sDema ? VistaCalendari.textSuggeriment(sDema).titol + (sDema.durada ? ' · ' + F.durada(sDema.durada) : '')
      : TA.demaRes;
    return `<section class="card avui" aria-labelledby="h-avui">
      <h2 id="h-avui">${F.esc(TA.titol)}<a class="accio" href="#calendari">${F.esc(TA.veureCalendari)}</a></h2>
      ${cos}
      <p class="avui-dema"><b>${F.esc(TA.dema)}:</b> ${F.esc(textDema)}</p>
    </section>`;
  }

  function render(cont, e) {
    const sub = F.esc(F.dataLlarga(e.hui)) + (e.rebut ? ' · ' + F.esc(F.t(T.app.actualitzat, { quan: F.quan(e.rebut) })) : '');
    const boto = `<button class="btn-icona${e.sincronitzant ? ' girant' : ''}" id="btn-sync" type="button" aria-label="${F.esc(T.sync.boto)}" ${e.sincronitzant ? 'disabled' : ''}>${UI.ICONES.actualitza}</button>`;
    cont.innerHTML = UI.cap(T.inici.hui, sub, boto) + '<main>' +
      targetaAvui(e) + targetaEstat(e) + targetaFatiga(e) + targetaActivitat(e) + targetaCarrera(e) + targetaDonut() + targetesGrafics() + targetaDarrers(e) +
      `<p style="text-align:center"><button class="btn text" id="btn-desvincular" type="button">${F.esc(T.vincle.desvincular)}</button></p></main>`;
    pintarGrafics(e);
    pintarFatiga(e);
    pintarDonut(e);
    cont.querySelectorAll('[data-acceptar-hui]').forEach(b => b.addEventListener('click', () =>
      VistaCalendari.acceptar(suggsHui[Number(b.dataset.acceptarHui)], b)));
    cont.querySelectorAll('[data-periode]').forEach(b => b.addEventListener('click', () => { periodeDonut = b.dataset.periode; pintarDonut(e); }));
  }

  return { render };
})();
