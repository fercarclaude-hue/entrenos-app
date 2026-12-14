// Pestanya Inici: entrenament de hui, càrrega, pròxima carrera, estat de preparació i gràfiques (els entrenaments, al calendari).
var VistaInici = (function () {
  // ---------- càrrega d'entrenament (CTL/ATL/TSB) ----------
  const COLOR_TSB = { pitjor: 'var(--critical)', millor: 'var(--good)', normal: 'var(--accent)' };

  // Mesurador semicircular del TSB (−40 a +30). Si hi ha base personal, es pinta la franja normal
  // (base ± canvi que compta): a l'esquerra, més carregat del normal; a la dreta, més fresc.
  function mesurador(tsb, mT) {
    const MIN = -40, MAX = 30, cx = 110, cy = 104, r = 86;
    const t = (v) => Math.min(1, Math.max(0, (v - MIN) / (MAX - MIN)));
    const p = (v) => { const a = Math.PI * (1 - t(v)); return [(cx + r * Math.cos(a)).toFixed(1), (cy - r * Math.sin(a)).toFixed(1)]; };
    const arc = (a, b) => { const [x1, y1] = p(a), [x2, y2] = p(b); return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`; };
    let zones = '';
    if (mT.disponible && mT.base !== null && mT.swc > 0) {
      const lo = mT.base - mT.swc, hi = mT.base + mT.swc;
      zones = `<path d="${arc(MIN, lo)}" class="m-zona m-pitjor"/><path d="${arc(lo, hi)}" class="m-zona m-normal"/><path d="${arc(hi, MAX)}" class="m-zona m-millor"/>`;
    }
    const [px, py] = p(tsb);
    const llarg = Math.max(0.1, r * Math.PI * t(tsb)).toFixed(1); // longitud real de l'arc, per a l'animació
    return `<figure class="mesurador" role="img" aria-label="${F.esc(T.inici.frescor + ': ' + F.signe(tsb, 0))}">
      <svg viewBox="0 0 220 120" aria-hidden="true">
        <path d="${arc(MIN, MAX)}" class="m-pista"/>${zones}
        <path d="${arc(MIN, tsb)}" class="m-valor" style="--l:${llarg}px;stroke-dasharray:${llarg} ${Number(llarg) + 20}"/>
        <circle cx="${px}" cy="${py}" r="7" class="m-punt"/>
      </svg>
      <figcaption><div class="hero">${F.signe(tsb, 0)}</div><div class="muted">${F.esc(T.inici.frescor)}</div></figcaption>
    </figure>`;
  }

  function targetaCarrega(e) {
    const u = e.serie[e.serie.length - 1];
    if (!u) return '';
    const TI = T.inici, mT = e.prep.marcadors.tsb;
    const rel = mT.disponible ? (mT.pitjor ? 'pitjor' : mT.millor ? 'millor' : 'normal') : null;
    const fi = Model.fiabilitatCtl(e.serie);
    const desde = Model.sumarDies(e.hui, -27);
    const recents = e.dades.entrenos.filter(x => x.dia >= desde && x.trimp > 0);
    const estimades = recents.filter(x => x.estimat).length;
    const notes = [];
    if (u.acwr !== null) notes.push(F.t(TI.acwrInfo, { v: F.fix(u.acwr, 2) }));
    if (estimades) notes.push(F.t(TI.metodesHui, { n: estimades, total: recents.length }));
    return `<section class="card" aria-labelledby="h-carrega">
      <h2 id="h-carrega">${F.esc(TI.carrega)}</h2>
      ${mesurador(u.tsb, mT)}
      ${rel ? `<div class="etiqueta-estat"><span class="punt" style="background:${COLOR_TSB[rel]}"></span>${F.esc(TI.tsbRelatiu[rel])}</div>` : ''}
      <div class="xifres">
        <div class="xifra"><div class="v">${F.num(u.ctl)}</div><div class="l">${F.esc(TI.forma)}</div></div>
        <div class="xifra"><div class="v">${F.num(u.atl)}</div><div class="l">${F.esc(TI.atl)}</div></div>
        <div class="xifra"><div class="v">${F.num(u.trimp)}</div><div class="l">${F.esc(TI.carregaHui)}</div></div>
      </div>
      ${fi.fiable ? '' : `<div class="avis" role="note"><span aria-hidden="true">${UI.ICONES.avis}</span>${F.esc(F.t(TI.ctlPocFiable, { n: fi.dies }))}</div>`}
      ${UI.plegable(T.app.veureDetall,
        (rel ? `<p>${F.esc(F.t(TI.tsbBase, { b: F.signe(mT.base, 0) }))}</p>` : '') +
        (rel ? `<p>${F.esc(TI.zonaNormal)}</p>` : '') +
        notes.map(n => `<p>${F.esc(n)}</p>`).join('') +
        `<p>${F.esc(TI.explicaCarrega)}</p>` +
        `<p><button class="btn text" type="button" data-obrir-params style="padding-left:0">${UI.ICONES.ajustos} ${F.esc(TI.botoParams)}</button></p>`)}
    </section>`;
  }

  // ---------- estat de preparació (readiness) ----------
  const COLOR_PREP = { bo: 'var(--good)', moderat: 'var(--warning)', baix: 'var(--critical)', insuficient: 'var(--ink-3)' };

  // "Anit: profund 1 h 31 · REM 1 h 48 · essencial 3 h 07 · despert 11 min · sense fase 1 h 43"
  function fasesSon(diari, dia) {
    const x = diari[dia];
    if (!x || !(x.sonProfund || x.sonRem || x.sonCore)) return '';
    const h = (v) => (v > 0 ? F.durada(v * 60) : T.app.sense);
    const fases = F.t(T.inici.fasesSon, { p: h(x.sonProfund), r: h(x.sonRem), c: h(x.sonCore), d: x.despert > 0 ? F.durada(x.despert * 60) : '0 min' });
    const sense = (x.son || 0) - (x.sonProfund || 0) - (x.sonRem || 0) - (x.sonCore || 0);
    return sense > 0.05 ? fases + ' · ' + F.t(T.inici.senseFase, { o: F.durada(sense * 60) }) : fases;
  }

  // Una fila per marcador: valor, estat respecte a la teua base i el detall (base i canvi que compta)
  function filaMarcador(nom, valor, estat, det, extra) {
    const TP = T.inici.prep;
    return `<div class="marcador">
      <div class="nom">${F.esc(nom)}</div><div class="val">${F.esc(valor)}</div>
      <div class="det"><span class="est-${estat === 'sense' ? 'normal' : estat === 'compta' ? 'normal' : estat}">${F.esc(TP.estatMarcador[estat])}</span>${det ? ' · ' + F.esc(det) : ''}</div>
      ${extra ? `<div class="det">${extra}</div>` : ''}
    </div>`;
  }
  const estatDe = (m) => (!m.disponible ? 'sense' : m.pitjor ? 'pitjor' : m.millor ? 'millor' : 'normal');

  function marcadorsHtml(e, p, esHui) {
    const TP = T.inici.prep, M = p.marcadors, H = p.hooper, files = [];
    const fc = M.fcRepos;
    files.push(filaMarcador(TP.marcadors.fcRepos, fc.disponible ? F.t(T.entreno.lpm, { n: F.num(fc.valor) }) : T.app.sense, estatDe(fc),
      fc.disponible ? F.t(TP.detFcRepos, { dif: F.signe(fc.dif, 1), b: F.num(fc.base, 1), m: F.num(fc.swc, 1) }) : TP.senseDades));
    const so = M.son;
    files.push(filaMarcador(TP.marcadors.son, so.disponible ? F.hores(so.valor) : T.app.sense, estatDe(so),
      so.disponible ? F.t(TP.detSon, { dif: F.signe(so.dif * 60, 0) + ' min', b: F.hores(so.base), m: F.num(so.swc * 60, 0) + ' min' }) : TP.senseDades,
      esHui ? F.esc(fasesSon(e.dades.diari, p.dia) || fasesSon(e.dades.diari, Model.sumarDies(p.dia, -1))) : ''));
    const ts = M.tsb;
    files.push(filaMarcador(TP.marcadors.tsb, ts.disponible ? F.signe(ts.valor, 0) : T.app.sense, estatDe(ts),
      ts.disponible ? F.t(TP.detTsb, { b: F.signe(ts.base, 0), m: F.num(ts.swc, 0) }) : TP.senseDadesTsb));
    const v = M.vfc;
    files.push(filaMarcador(TP.marcadors.vfc, v.disponible ? F.num(v.valor) + ' ms' : T.app.sense, p.vfcSola ? 'compta' : estatDe(v),
      v.disponible ? F.t(TP.detVfc, { dif: F.signe(v.dif, 0), b: F.num(v.base), m: F.num(v.swc, 0) }) : TP.senseDades,
      F.esc(p.vfcSola ? TP.vfcSola : TP.notaVfc)));
    // Qüestionari al final: des del 04/12/2026 pesa mig punt (MODELOS.md §4)
    if (H) {
      const det = F.t(TP.hooperItems, H.items) + ' · ' + (H.base !== null
        ? F.t(TP.hooperBase, { b: F.num(H.base, 1), l: F.num(H.llindar, 1) })
        : F.t(TP.hooperSenseBase, { n: H.nBase }));
      const alts = H.itemsAlts.length ? F.t(TP.hooperAlt, { llista: H.itemsAlts.map(i => T.benestar.curts[i] + ' ' + H.items[i] + '/7').join(', ') }) : '';
      const nota = [alts, p.questionariSol ? TP.questionariSol : ''].filter(Boolean).map(F.esc).join(' ');
      files.push(filaMarcador(TP.marcadors.hooper, H.valor + '/28', p.questionariSol ? 'compta' : H.pitjor ? 'pitjor' : 'normal', det, nota));
    } else {
      files.push(`<div class="marcador"><div class="nom">${F.esc(TP.marcadors.hooper)}</div>
        <div class="val">${esHui ? `<button class="btn secundari petit" type="button" data-obrir-benestar>${F.esc(TP.hooperFesLo)}</button>` : T.app.sense}</div>
        <div class="det">${F.esc(esHui ? TP.hooperPendent : TP.estatMarcador.sense)}</div></div>`);
    }
    return '<div class="marcadors">' + files.join('') + '</div>';
  }

  // Resum d'un colp d'ull: un xip per marcador (punt de color + valor)
  const COLOR_MARCADOR = { pitjor: 'var(--critical)', millor: 'var(--good)', normal: 'var(--good)', compta: 'var(--warning)', sense: 'var(--ink-3)' };
  function resumMarcadors(p) {
    const TP = T.inici.prep, M = p.marcadors, H = p.hooper;
    const xip = (nom, valor, estat) => `<div class="mr"><span class="punt" style="background:${COLOR_MARCADOR[estat]}"></span>
      <span class="n">${F.esc(nom)}</span><b>${F.esc(valor)}</b></div>`;
    return '<div class="marcadors-resum">' +
      xip(TP.curts.fcRepos, M.fcRepos.disponible ? F.t(T.entreno.lpm, { n: F.num(M.fcRepos.valor) }) : '—', estatDe(M.fcRepos)) +
      xip(TP.curts.son, M.son.disponible ? F.hores(M.son.valor) : '—', estatDe(M.son)) +
      xip(TP.curts.tsb, M.tsb.disponible ? F.signe(M.tsb.valor, 0) : '—', estatDe(M.tsb)) +
      xip(TP.curts.vfc, M.vfc.disponible ? F.num(M.vfc.valor) + ' ms' : '—', p.vfcSola ? 'compta' : estatDe(M.vfc)) +
      xip(TP.curts.hooper, H ? H.valor + '/28' : TP.pendent, H ? (p.questionariSol ? 'compta' : H.pitjor ? 'pitjor' : 'normal') : 'sense') +
      '</div>';
  }

  function etiquetaEstat(estat, gran) {
    return `<div class="etiqueta-estat${gran ? ' gran' : ''}"><span class="punt" style="background:${COLOR_PREP[estat]}"></span>${F.esc(T.inici.prep.estats[estat])}</div>`;
  }

  function targetaPreparacio(e) {
    const p = e.prep, TP = T.inici.prep;
    const diesDiari = Object.keys(e.dades.diari).sort();
    const ultimDia = diesDiari[diesDiari.length - 1];
    const avisos = [];
    if (ultimDia && Model.diesEntre(ultimDia, e.hui) >= 2) avisos.push(F.t(T.inici.dadesAntigues, { data: F.dataSenseDia(ultimDia) }));
    if (p.avisMalaltia) avisos.push(T.inici.alertaMalaltia);
    return `<section class="card" aria-labelledby="h-prep">
      <h2 id="h-prep">${F.esc(TP.titol)}${ultimDia ? `<span class="accio muted">${F.esc(F.t(T.inici.dadesDe, { data: F.diaRelatiu(ultimDia, e.hui) }))}</span>` : ''}</h2>
      <div class="hero-fatiga">${etiquetaEstat(p.estat, true)}<div class="muted">${F.esc(TP.resum[p.estat])}</div></div>
      ${avisos.map(a => `<div class="avis" role="note"><span aria-hidden="true">${UI.ICONES.avis}</span>${F.esc(a)}</div>`).join('')}
      ${resumMarcadors(p)}
      ${UI.plegable(T.app.veureDetall, marcadorsHtml(e, p, true) + `<p>${F.esc(TP.explica)}</p>`)}
    </section>`;
  }

  // ---------- entrenaments sense RPE (hui i ahir) ----------
  function targetaRpePendents(e) {
    const ahir = Model.sumarDies(e.hui, -1);
    const pendents = e.dades.entrenos.filter(x => x.dia >= ahir && x.dia <= e.hui && (x.rpe === null || x.rpe === undefined)).reverse();
    if (!pendents.length) return '';
    const TI = T.inici, c = e.cal;
    const cal = c.corbaRpe ? F.t(TI.rpeCalibrat, { n: c.corbaRpe.n, f: F.num(Math.exp(c.corbaRpe.b), 2) }) : F.t(TI.rpeCalibracio, { n: c.nRpe, min: c.minRpe });
    return `<section class="card" aria-labelledby="h-rpe">
      <h2 id="h-rpe">${F.esc(TI.rpePendents)}</h2>
      ${pendents.map(x => UI.filaEntreno(x, e.hui)).join('')}
      <p class="nota">${F.esc(TI.rpePendentsAjuda)} ${F.esc(cal)}</p>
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
      <div id="g-donut"></div>${UI.comEsCalcula(T.inici.explicaDonut)}</section>`;
  }

  function pintarDonut(e) {
    const cont = document.getElementById('g-donut');
    if (!cont) return;
    const card = cont.closest('.card');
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
    const pct = (s) => Math.round(100 * s.valor / total);
    cont.innerHTML = `<div class="total-esports"><span class="hero">${F.num(total)}</span> <span class="muted">${F.esc(T.inici.totalTrimp)}</span></div>
      <div class="barra-esports" role="img" aria-label="${F.esc(T.inici.donut + ': ' + segments.map(s => s.nom + ' ' + pct(s) + ' %').join(', '))}">
        ${segments.map(s => `<span style="flex:${s.valor};background:${s.color}"></span>`).join('')}</div>
      <ul class="llista-esports">${segments.map(s => `<li title="${F.esc(s.detall)}"><i style="background:${s.color}"></i>
        <span class="n">${F.esc(s.nom)}${s.estimat ? '*' : ''}</span><span class="v">${F.num(s.valor)}</span><span class="p">${pct(s)} %</span></li>`).join('')}</ul>`;
    const dia1 = /^(1|11)$/.test(String(Number(desde.slice(8))));
    const nota = [F.t(dia1 ? T.inici.desDeL : T.inici.desDe, { data: F.dataSenseDia(desde) })];
    if (segments.some(s => s.estimat)) nota.push(T.inici.donutEstimat);
    cont.insertAdjacentHTML('beforeend', `<p class="nota">${F.esc(nota.join(' · '))}</p>`);
  }

  function targetaResumSetmana(e) {
    const r = Model.resumSetmana(e.dades.entrenos, e.hui), s = r.setmana, TR = T.inici.resumSetmana;
    if (!s.sessions && !r.anterior.sessions) return '';
    const grups = {};
    Object.keys(s.perEsport).forEach(t => { const g = Esports.grup(t); grups[g] = (grups[g] || 0) + s.perEsport[t]; });
    const segs = Esports.GRUPS.filter(g => grups[g] > 0);
    const pct = r.canvi === null ? '' : (r.canvi >= 0 ? '+' : '−') + F.num(Math.abs(r.canvi) * 100) + ' %';
    const rang = F.dataCurta(s.inici).replace(/^\S+ /, '') + ' – ' + F.dataCurta(s.fi).replace(/^\S+ /, '');
    return `<section class="card" aria-labelledby="h-resum"><h2 id="h-resum">${F.esc(TR.titol)}<span class="accio">${F.esc(rang)}</span></h2>
      <div class="xifres" style="margin-top:0">
        <div class="xifra"><div class="v">${s.sessions}</div><div class="l">${F.esc(TR.sessions)}</div></div>
        <div class="xifra"><div class="v">${F.num(s.kmCorrer, 1)}</div><div class="l">${F.esc(TR.km)}</div></div>
        <div class="xifra"><div class="v">${F.num(s.trimp)}</div><div class="l">${F.esc(TR.trimp)}</div></div>
      </div>
      ${segs.length ? `<div class="barra-esports" style="margin-top:12px">${segs.map(g => `<span style="flex:${grups[g]};background:${Esports.infoGrup(g).color}" title="${F.esc(Esports.infoGrup(g).nom)}"></span>`).join('')}</div>` : ''}
      <p class="resum-frase">${F.esc(F.t(TR.frases[r.to], { p: pct }))}</p>
      ${UI.comEsCalcula(TR.explica)}</section>`;
  }

  function targetaFormaFatiga() {
    return `<section class="card" aria-labelledby="h-g1"><h2 id="h-g1">${F.esc(T.inici.graficFormaFrescor)}</h2>
        <div id="fatiga-actual"></div><div id="ll-carrega"></div><div id="g-carrega"></div>
        <h3 class="sub-h">${F.esc(T.inici.frescor)}</h3><div id="g-tsb"></div></section>`;
  }
  function targetesGrafics() {
    return `<section class="card" aria-labelledby="h-g3"><h2 id="h-g3">${F.esc(T.inici.graficSetmanal)}</h2>
        <div id="ll-setmanal"></div><div id="g-setmanal"></div><div id="t-setmanal"></div></section>`;
  }

  // Fatiga d'ara (final de hui, amb el que hages fet hui; si no has entrenat, ja ha baixat)
  function pintarFatigaActual(e) {
    const u = e.serie[e.serie.length - 1], TI = T.inici;
    if (!u || u.dia !== e.hui) return;
    const fet = u.trimp > 0 ? F.t(TI.fatigaHuiFet, { n: F.num(u.trimp) }) : TI.fatigaHuiRes;
    document.getElementById('fatiga-actual').innerHTML = `<div class="fatiga-actual">
      <div class="hero">${F.num(u.atl)}</div>
      <div><div class="t">${F.esc(TI.fatigaActual)}</div><div class="muted">${F.esc(F.t(TI.fatigaActualDet, { ctl: F.num(u.ctl), fet }))}</div></div></div>`;
  }

  // Consell per a hui segons la frescor i les carreres (llindars a Model.CONSELL)
  function pintarConsell(e) {
    const c = Model.consell({ serie: e.serie, carreres: e.dades.carreres, entrenos: e.dades.entrenos, hui: e.hui });
    const cont = document.getElementById('consell-hui');
    if (!cont) return;
    if (!c) { cont.hidden = true; return; }
    const TC = T.inici.consell;
    const z2 = e.P.zones[1] ? e.P.zones[1].max : '';
    const perque = [F.t(TC.perque, { atl: F.num(c.atl), tsb: F.signe(c.tsb, 0) })];
    if (c.carrera) {
      const n = Math.abs(c.dies);
      const quan = c.dies === 0 ? TC.quanHui : c.dies > 0 ? (n === 1 ? TC.quanFutur1 : F.t(TC.quanFutur, { n })) : (n === 1 ? TC.quanPassat1 : F.t(TC.quanPassat, { n }));
      perque.push(F.t(TC.perqueCarrera, { nom: c.carrera.nom, quan }));
    }
    if (c.dura) {
      const x = e.dades.entrenos.filter(s => s.dia === c.dura && s.tipus === 'Running').sort((a, b) => b.fcMitja - a.fcMitja)[0];
      perque.push(F.t(TC.perqueDura, { data: F.dataSenseDia(c.dura), fc: x ? F.num(x.fcMitja) : '' }));
    }
    cont.hidden = false;
    cont.innerHTML = `<div class="etq-consell">${F.esc(TC.titol)}</div>
      <p class="consell-text">${F.esc(F.t(TC.textos[c.clau], { z2 }))}</p>
      <p class="muted">${F.esc(perque.join(' · '))}</p>
      ${UI.comEsCalcula(TC.explica)}`;
  }

  function pintarGrafics(e) {
    const serie = e.serie.slice(-90);
    if (!serie.length) return;
    const etiquetes = serie.map(x => x.dia);
    pintarFatigaActual(e);
    pintarConsell(e);
    const forma = { nom: T.inici.forma, color: 'var(--c-forma)', valors: serie.map(x => x.ctl) };
    const fatiga = { nom: T.inici.atl, color: 'var(--c-fatiga)', valors: serie.map(x => x.atl) };
    document.getElementById('ll-carrega').innerHTML = G.llegenda([forma, fatiga]);
    G.linies(document.getElementById('g-carrega'), {
      etiquetes, series: [Object.assign({}, forma, { nom: 'CTL' }), Object.assign({}, fatiga, { nom: 'ATL' })],
      format: v => F.num(v), formatX: F.dataMinima, alt: 190, marcarUltim: [1],
      descripcio: T.inici.graficCarrega,
      tooltip: i => `<b>${F.esc(F.dataCurta(etiquetes[i]))}</b>
        <div><i style="background:${forma.color}"></i>${F.esc(forma.nom)}: <b>${F.num(serie[i].ctl)}</b></div>
        <div><i style="background:${fatiga.color}"></i>${F.esc(fatiga.nom)}: <b>${F.num(serie[i].atl)}</b></div>
        <div>TRIMP: <b>${F.num(serie[i].trimp)}</b></div>`,
    });
    G.linies(document.getElementById('g-tsb'), {
      etiquetes, series: [{ nom: 'TSB', color: 'var(--ink-2)', valors: serie.map(x => x.tsb) }],
      format: v => F.signe(v, 0), formatEix: v => F.num(v), formatX: F.dataMinima, alt: 130, ambZero: true,
      areaDivergent: true, etiquetaDirecta: false, descripcio: T.inici.graficTsb,
      tooltip: i => `<b>${F.esc(F.dataCurta(etiquetes[i]))}</b><div>${F.esc(T.inici.frescor)}: <b>${F.signe(serie[i].tsb, 0)}</b></div>`,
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

  // ---------- entrenament de hui ----------
  // Què toca hui (i demà): carrera, planificat, ja fet o el suggeriment de l'app, amb els motius a la vista.
  let suggsHui = [];
  function targetaAvui(e) {
    const TA = T.inici.avui, TC = T.calendari, d = e.dades, hui = e.hui, dema = Model.sumarDies(hui, 1);
    const sg = Model.suggeriments({ hui, entrenos: d.entrenos, carreres: d.carreres, planificats: d.planificats,
      serie: e.serie, P: e.P, prep: e.prep }, 2);
    suggsHui = sg.llista;
    const motius = (llista) => llista.length ? `<ul class="avui-motius" aria-label="${F.esc(TA.motius)}">` +
      llista.map(m => `<li>${F.esc(VistaCalendari.textMotiu(m))}</li>`).join('') + '</ul>' : '';
    const suggeriment = (s) => {
      const t = VistaCalendari.textSuggeriment(s, e.P);
      const det = [s.durada ? F.durada(s.durada) : '', s.intensitat ? TC.intensitats[s.intensitat] : ''].filter(Boolean).join(' · ');
      return `<div class="avui-principal"><span class="ico" aria-hidden="true">${s.esport ? Esports.info('Running').icona : UI.ICONES.descans}</span>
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
      cos = `<div class="avui-principal"><span class="ico" aria-hidden="true">${UI.ICONES.carreres}</span><div class="t">${F.esc(F.t(TA.carrera, { nom: carrera.nom }))}</div></div>
        <p>${F.esc(r ? F.t(TA.ritmeObjectiu, { r: F.ritme(r) }) : TA.senseRitme)}</p>`;
    } else if (plans.length) {
      const intens = plans.some(p => (p.intensitat === 'moderada' || p.intensitat === 'alta') && !Model.planificatFet(p, d.entrenos, Esports.grup));
      cos = `<div class="muted etq-avui">${F.esc(TA.planificat)}</div>` + plans.map(filaPlan).join('') +
        (intens && (e.prep.estat === 'baix' || e.prep.estat === 'moderat')
          ? `<div class="avis" role="note"><span aria-hidden="true">${UI.ICONES.avis}</span>${F.esc(TA.avisIntens)}</div>` +
            motius([{ clau: e.prep.estat === 'baix' ? 'estatBaix' : 'estatModerat', prep: e.prep }]) : '');
    } else if (fets.length) {
      cos = `<div class="muted etq-avui">${F.esc(TA.jaFet)}</div>` + fets.map(x => UI.filaEntreno(x, hui)).join('');
    } else if (sHui) {
      cos = suggeriment(sHui);
    } else {
      const altres = sg.perfil.altres[(new Date(hui + 'T00:00:00Z').getUTCDay() + 6) % 7] || [];
      cos = `<div class="avui-principal"><span class="ico" aria-hidden="true">${UI.ICONES.descans}</span><div class="t">${F.esc(TA.resCorrer)}</div></div>` +
        (altres.length ? `<p class="muted">${F.esc(F.t(TA.habituals, { esports: altres.map(t => T.esports[t] || t).join(', ') }))}</p>` : '');
    }

    // Demà, en una línia
    const cDema = d.carreres.find(c => c.dia === dema);
    const pDema = d.planificats.filter(p => p.dia === dema);
    const sDema = sg.llista.find(s => s.dia === dema);
    const textDema = cDema ? cDema.nom
      : pDema.length ? pDema.map(p => p.tipus || Esports.info(p.esport).nom).join(' + ') + ' (' + TC.planificat.toLowerCase() + ')'
      : sDema ? VistaCalendari.textSuggeriment(sDema, e.P).titol + (sDema.durada ? ' · ' + F.durada(sDema.durada) : '')
      : TA.demaRes;
    return `<section class="card avui" aria-labelledby="h-avui">
      <h2 id="h-avui" class="etq-hero"><span>${F.esc(TA.huiToca)}</span><a class="accio" href="#calendari">${F.esc(TA.veureCalendari)}</a></h2>
      ${cos}
      <div class="consell-hui" id="consell-hui" hidden></div>
      <p class="avui-dema"><b>${F.esc(TA.dema)}:</b> ${F.esc(textDema)}</p>
    </section>`;
  }

  function render(cont, e) {
    const sub = F.esc(F.dataLlarga(e.hui)) + (e.rebut ? ' · ' + F.esc(F.t(T.app.actualitzat, { quan: F.quan(e.rebut) })) : '');
    const fetHui = !!e.dades.benestar[e.hui];
    const botoBenestar = `<button class="btn-icona${fetHui ? '' : ' pendent'}" id="btn-benestar" type="button" data-obrir-benestar
      aria-label="${F.esc(T.benestar.boto + (fetHui ? '' : ' · ' + T.inici.prep.hooperPendent))}">${UI.ICONES.benestar}</button>`;
    const boto = `<button class="btn-icona${e.sincronitzant ? ' girant' : ''}" id="btn-sync" type="button" aria-label="${F.esc(T.sync.boto)}" ${e.sincronitzant ? 'disabled' : ''}>${UI.ICONES.actualitza}</button>`;
    cont.innerHTML = UI.cap(T.inici.hui, sub, `<div class="cap-accions">${botoBenestar}${boto}</div>`) + '<main>' +
      targetaAvui(e) + targetaRpePendents(e) + targetaCarrega(e) + targetaFormaFatiga() + targetaCarrera(e) + targetaPreparacio(e) + targetaDonut() +
      `<h2 class="seccio">${F.esc(T.inici.tendencies)}</h2>` + targetaResumSetmana(e) + targetaActivitat(e) + targetesGrafics() +
      `<p style="text-align:center"><button class="btn text" id="btn-desvincular" type="button">${F.esc(T.vincle.desvincular)}</button></p></main>`;
    pintarGrafics(e);
    pintarDonut(e);
    cont.querySelectorAll('[data-acceptar-hui]').forEach(b => b.addEventListener('click', () =>
      VistaCalendari.acceptar(suggsHui[Number(b.dataset.acceptarHui)], b, e.P)));
    cont.querySelectorAll('[data-periode]').forEach(b => b.addEventListener('click', () => { periodeDonut = b.dataset.periode; pintarDonut(e); }));
  }

  return { render };
})();
