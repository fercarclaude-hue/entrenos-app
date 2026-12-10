// Resum de les dades per al xat (fase 7). És text pla compacte: només mètriques d'entrenament, sense nom,
// correu ni cap identificador. Les xifres són les mateixes que mostra l'app (Model).
var Context = (function () {
  const r1 = (v) => (v === null || v === undefined || !isFinite(v) ? '—' : String(Math.round(v * 10) / 10));
  const r0 = (v) => (v === null || v === undefined || !isFinite(v) ? '—' : String(Math.round(v)));
  const ritme = (minKm) => {
    if (!(minKm > 0)) return '—';
    const s = Math.round(minKm * 60);
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + '/km';
  };
  const nomEsport = (t) => T.esports[t] || t;
  const diaSetmana = (dia) => T.dates.dies[new Date(dia + 'T00:00:00Z').getUTCDay()];

  function construir(e) {
    const L = [];
    const hui = e.hui, d = e.dades, P = e.P;
    const ultimEntreno = d.entrenos.length ? d.entrenos[d.entrenos.length - 1].data : '—';
    const ultimDiari = Object.keys(d.diari).sort().pop() || '—';
    L.push('Hui: ' + hui + ' (' + diaSetmana(hui) + '). Últim entrenament registrat: ' + ultimEntreno +
      '. Últim dia amb dades diàries: ' + ultimDiari + '.');
    const zones = P.zones.map(z => 'Z' + z.z + ' ' + (z.min === null ? '<' + P.zones[1].min : z.min + '-' + z.max)).join(', ');
    const font = (f) => (!f ? '' : f.tipus === 'manual' ? ' (posada a mà)'
      : f.tipus === 'auto' && f.tope ? ' (automàtica amb límit de ' + f.tope + ': les teues dades en donarien ' + f.calculat + ')'
      : f.tipus === 'auto' ? ' (automàtica, de les teues dades)'
      : f.tipus === 'defecte' ? ' (valor inicial: no hi ha prou dades per a calcular-la)' : '');
    L.push('Paràmetres: FC màx ' + P.fcMax + ' ppm' + font(P.fonts.fcMax) + '; FC repòs de referència ' + P.fcRepos + ' ppm' + font(P.fonts.fcRepos) +
      '; LTHR ' + (P.lthr ? P.lthr + ' ppm' + (P.fonts.lthr.tipus === 'auto' ? ' (estimada amb la FC mitjana de ' + P.fonts.lthr.nom + ')' : font(P.fonts.lthr))
        : 'no mesurada (cal una prova de 30 min o una carrera de 50-70 min)') + '; ritme de llindar ' + (P.ritmeLlindar ? ritme(P.ritmeLlindar) +
      (P.fontRitme && P.fontRitme.tipus === 'riegel' ? ' (estimat amb Riegel a partir de ' + P.fontRitme.nom + ')' : ' (configurat)') : 'desconegut') +
      '. Zones FC (' + (P.metodeZones === 'lthr' ? '% LTHR, Friel' : 'Karvonen, FC de reserva') + '): ' + zones + '.');
    L.push("Càrrega de cada sessió = TRIMP de Banister amb FC (natació: FC màx − " + P.ajustAigua + " ppm, perquè a l'aigua la FC és més baixa; " +
      "si la FC a l'aigua és gairebé de repòs, es descarta com a error del sensor); si no hi ha FC fiable: córrer → rTSS calibrat a TRIMP; " +
      "amb RPE → minuts × TRIMP/min de la corba personal RPE (exponencial, ajustada amb les sessions amb FC i RPE); si no, minuts × " +
      "TRIMP/min mitjà d'eixe esport. Les sessions estimades es marquen.");

    // Càrrega
    const u = e.serie.length ? e.serie[e.serie.length - 1] : null;
    if (u) {
      const fi = Model.fiabilitatCtl(e.serie);
      L.push('', '# Càrrega hui');
      L.push('Ara (final de hui, amb el que ha fet hui): CTL (forma, 42 d) ' + r0(u.ctl) + '; ATL (fatiga actual, 7 d) ' + r0(u.atl) +
        '. A l\'inici del dia: CTL ' + r0(u.ctl0) + ', ATL ' + r0(u.atl0) + '; TSB (forma-fatiga, inici del dia) ' + r0(u.tsb) +
        '; ràtio aguda:crònica EWMA 7/28 ' + (u.acwr === null ? '—' : r1(u.acwr)) + " (només informativa, no s'usa per a decidir)." +
        (fi.fiable ? '' : ' Atenció: només ' + fi.dies + " dies d'historial, la CTL encara no és fiable."));
    }
    const cs = Model.consell({ serie: e.serie, carreres: d.carreres, entrenos: d.entrenos, hui });
    if (cs) {
      L.push("Consell de l'app per a hui (" + cs.clau + "): " + F.t(T.inici.consell.textos[cs.clau], { z2: P.zones[1] ? P.zones[1].max : '' }) +
        (cs.carrera ? ' Carrera: ' + cs.carrera.nom + ' (' + cs.carrera.dia + ').' : '') +
        " Llindars: TSB ≤ " + Model.CONSELL.TSB_MOLT_CARREGAT + ' descansa, ≤ ' + Model.CONSELL.TSB_EQUILIBRAT + ' recuperació, > ' +
        Model.CONSELL.TSB_FRESC + ' apretar; carrera en ≤ ' + Model.CONSELL.DIES_POSADA_A_PUNT + ' dies posada a punt.');
    }

    // Estat de preparació
    const pr = e.prep, M = pr.marcadors;
    L.push('', "# Estat de preparació de hui (cada marcador contra la base personal; canvi significatiu = 0,5 DE; TSB = 1,2 DE contra " +
      "els últims 150 dies. Punts: cada marcador objectiu pitjor 1, qüestionari 0,5; moderat ≥ 1, baix ≥ 2)");
    L.push('Estat: ' + (T.inici.prep.estats[pr.estat] || pr.estat) + (pr.senyals.length ? '. Senyals: ' + VistaCalendari.textSenyals(pr) : '. Cap senyal') + '.');
    const marc = (nom, m, u) => '- ' + nom + ': ' + (m.disponible
      ? 'valor ' + r1(m.valor) + u + ', base ' + r1(m.base) + u + ', canvi que compta ' + r1(m.swc) + (nom === 'VFC' ? ' %' : u) +
        (m.pitjor ? ' → PITJOR que el normal' : m.millor ? ' → millor que el normal' : ' → normal')
      : 'dades insuficients');
    L.push(marc('FC repòs (7 d)', M.fcRepos, ' ppm'), marc('VFC', M.vfc, ' ms'), marc('Son (3 nits)', M.son, ' h'), marc('TSB', M.tsb, ''));
    if (pr.vfcSola) L.push('La VFC està baixa però cap altre senyal ho confirma (no compta sola: és SDNN de lectures esporàdiques).');
    if (pr.questionariSol) L.push("El qüestionari ix pitjor, però sol (0,5 punts) no canvia l'estat.");
    const H = pr.hooper;
    L.push('- Qüestionari Hooper de hui (1-7, més alt = pitjor): ' + (H ? 'son ' + H.items.son + ', estrès ' + H.items.estres + ', fatiga ' +
      H.items.fatiga + ', dolor ' + H.items.dolor + ' = ' + H.valor + '/28' + (H.base !== null ? ' (base ' + r1(H.base) + ')' : ' (encara sense base)') +
      (H.pitjor ? ' → PITJOR' : '') : 'no respost'));
    const hist = [];
    for (let k = 13; k >= 0; k--) { const dia = Model.sumarDies(hui, -k); hist.push(dia.slice(5) + ' ' + Model.preparacio(e.oPrep, dia).estat); }
    L.push('Estat dels últims 14 dies: ' + hist.join(', ') + '.');

    // Diari
    L.push('', '# Dades diàries (últims 14 dies): dia | son h (profund/REM) | FC repòs | VFC ms | passos fora entrenaments');
    for (let k = 13; k >= 0; k--) {
      const dia = Model.sumarDies(hui, -k), x = d.diari[dia];
      if (!x) continue;
      L.push(dia.slice(5) + ' | ' + r1(x.son) + ' (' + r1(x.sonProfund) + '/' + r1(x.sonRem) + ') | ' + r0(x.fcRepos) + ' | ' +
        r0(x.vfc) + ' | ' + r0(x.passosFora));
    }
    const dies = Object.keys(d.diari).sort();
    const ultimVo2 = dies.filter(k => d.diari[k].vo2 !== null).pop();
    const ultimPes = dies.filter(k => d.diari[k].pes !== null).pop();
    if (ultimVo2) L.push('VO2màx (estimació Apple): ' + r1(d.diari[ultimVo2].vo2) + ' (' + ultimVo2 + ').');
    if (ultimPes) L.push('Pes: ' + r1(d.diari[ultimPes].pes) + ' kg (' + ultimPes + ').');

    // Entrenaments
    const desde = Model.sumarDies(hui, -28);
    L.push('', "# Entrenaments dels últims 28 dies: data hora | esport | min | km | ritme | FC mitjana/màx | càrrega (TRIMP) | RPE");
    d.entrenos.filter(x => x.dia >= desde).forEach(x => {
      L.push(x.dia + ' ' + x.hora + ' | ' + nomEsport(x.tipus) + ' | ' + r0(x.durada) + ' | ' + r1(x.dist) + ' | ' +
        (x.tipus === 'Running' ? ritme(x.ritme) : '—') + ' | ' + r0(x.fcMitja) + '/' + r0(x.fcMax) + ' | ' +
        r0(x.trimp) + (x.estimat ? ' (estimat: ' + x.metode + ')' : '') + (x.rpe !== null && x.rpe !== undefined ? ' | RPE ' + x.rpe : ''));
    });

    // Setmanes
    L.push('', '# Resum setmanal (12 setmanes; dilluns | sessions | TRIMP | km corrent)');
    Model.setmanes(d.entrenos, hui, 12).forEach(s => {
      L.push(s.inici + ' | ' + s.sessions + ' | ' + r0(s.trimp) + ' | ' + r1(s.kmCorrer));
    });
    const llargues = d.entrenos.filter(x => x.tipus === 'Running' && x.dia >= Model.sumarDies(hui, -90))
      .sort((a, b) => (b.dist || 0) - (a.dist || 0)).slice(0, 3);
    if (llargues.length) {
      L.push('Tirades més llargues (90 dies): ' + llargues.map(x => x.dia + ' ' + r1(x.dist) + ' km a ' + ritme(x.ritme) +
        ', FC ' + r0(x.fcMitja)).join('; ') + '.');
    }

    // Carreres
    const futures = d.carreres.filter(c => c.dia >= hui);
    const passades = d.carreres.filter(c => c.dia < hui).slice(-3);
    L.push('', '# Carreres');
    if (!futures.length && !passades.length) L.push('Cap carrera registrada.');
    futures.concat(passades).forEach(c => {
      const parts = [c.dia + ' ' + c.nom, c.dia >= hui ? 'falten ' + Model.diesEntre(hui, c.dia) + ' dies' : 'passada'];
      if (c.dist) parts.push(r1(c.dist) + ' km');
      if (c.lloc) parts.push('lloc: ' + c.lloc);
      if (c.prioritat) parts.push('prioritat ' + c.prioritat);
      if (c.objectiu) parts.push('objectiu: ' + c.objectiu);
      const rn = Model.ritmeNecessari(c);
      if (rn) parts.push('ritme necessari ' + ritme(rn));
      if (c.marca) parts.push('marca anterior: ' + c.marca);
      if (c.notes) parts.push('notes: ' + c.notes.replace(/\s+/g, ' '));
      const fet = c.dia < hui ? Model.resultatCarrera(c, d.entrenos) : null;
      if (fet) parts.push('registrat eixe dia: ' + r1(fet.dist) + ' km en ' + r0(fet.durada) + ' min (' + ritme(fet.ritme) + ')');
      L.push('- ' + parts.join('; '));
    });

    // Planificats i suggeriments
    const fins = Model.sumarDies(hui, 21);
    const plans = d.planificats.filter(x => x.dia >= hui && x.dia <= fins);
    L.push('', '# Entrenaments planificats per ell (21 dies)');
    if (!plans.length) L.push('Cap.');
    plans.forEach(x => L.push('- ' + x.dia + ' ' + nomEsport(x.esport) + ': ' + [x.tipus, x.durada ? r0(x.durada) + ' min' : '',
      x.dist ? r1(x.dist) + ' km' : '', x.intensitat, x.notes].filter(Boolean).join(', ')));
    const sg = Model.suggeriments({ hui, entrenos: d.entrenos, carreres: d.carreres, planificats: d.planificats,
      serie: e.serie, P, prep: e.prep }, 14);
    L.push('', "# Suggeriments de l'app (14 dies; regles: hàbits, posada a punt, estat de preparació, distribució polaritzada)");
    sg.llista.forEach(s => {
      L.push('- ' + s.dia + ' (' + diaSetmana(s.dia) + '): ' + T.calendari.sugg[s.clau].t + (s.durada ? ' ' + s.durada + ' min' : '') +
        '. Per què: ' + s.motius.map(VistaCalendari.textMotiu).join(' '));
    });
    const dsc = ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte', 'diumenge'];
    L.push("Dies habituals de córrer (8 setmanes): " + sg.perfil.diesCorrer.map(i => dsc[i]).join(', ') + '.');
    const altres = Object.keys(sg.perfil.altres).map(i => dsc[i] + ': ' + sg.perfil.altres[i].map(nomEsport).join(', '));
    if (altres.length) L.push('Altres esports habituals: ' + altres.join('; ') + '.');
    return L.join('\n');
  }

  return { construir };
})();
if (typeof module !== 'undefined') module.exports = Context;
