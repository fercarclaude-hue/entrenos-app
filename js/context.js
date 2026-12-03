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
    const hui = e.hui, d = e.dades, p = d.params || {};
    const ultimEntreno = d.entrenos.length ? d.entrenos[d.entrenos.length - 1].data : '—';
    const ultimDiari = Object.keys(d.diari).sort().pop() || '—';
    L.push('Hui: ' + hui + ' (' + diaSetmana(hui) + '). Últim entrenament registrat: ' + ultimEntreno +
      '. Últim dia amb dades diàries: ' + ultimDiari + '.');
    L.push('Paràmetres: FC màx ' + (p.fc_max || 203) + ' ppm; FC repòs de referència ' + (p.fc_reposo_ref || 48) +
      ' ppm; zones FC: Z2 <152, Z3 152-167, Z4 168-183, Z5 >183. Càrrega = TRIMP de Banister; per a esports sense FC ' +
      "(bàsquet, futbol) el TRIMP és estimat per durada.");

    // Càrrega
    const u = e.serie.length ? e.serie[e.serie.length - 1] : null;
    if (u) {
      L.push('', '# Càrrega hui');
      L.push('CTL (forma, 42 d) ' + r0(u.ctl0) + '; ATL (fatiga, 7 d) ' + r0(u.atl0) + '; TSB (forma-fatiga) ' + r0(u.tsb) +
        ' (' + (T.inici.estatsTsb[Model.estatTsb(u.tsb)] || '—') + '); ràtio aguda:crònica (EWMA 7/28) ' +
        (u.acwr === null ? '—' : r1(u.acwr)) + ' (avís si > ' + (p.acwr_aviso || 1.5) + ').');
    }

    // Fatiga
    const fats = e.fatiga.filter(f => f.index !== null);
    const fu = fats[fats.length - 1];
    if (fu) {
      L.push('', "# Índex integral de fatiga (z-scores respecte a la base personal; positiu = més fatiga)");
      L.push('Últim dia amb índex: ' + fu.dia + ': ' + r1(fu.index) + ' (' + (T.inici.estatsFatiga[fu.estat] || fu.estat) + ').');
      fu.factors.forEach(f => {
        L.push('- ' + (T.inici.factors[f.clau] || f.clau) + ': ' + (f.disponible
          ? 'valor ' + r1(f.valor) + ', base ' + r1(f.base) + ', z ' + r1(f.z)
          : 'sense dades'));
      });
      L.push('Índex dels últims 14 dies: ' + fats.filter(f => f.dia > Model.sumarDies(hui, -14))
        .map(f => f.dia.slice(5) + ' ' + r1(f.index)).join(', ') + '.');
    } else {
      L.push('', '# Índex de fatiga: no es pot calcular (falten VFC i FC en repòs).');
    }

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
    L.push('', "# Entrenaments dels últims 28 dies: data hora | esport | min | km | ritme | FC mitjana/màx | TRIMP");
    d.entrenos.filter(x => x.dia >= desde).forEach(x => {
      L.push(x.dia + ' ' + x.hora + ' | ' + nomEsport(x.tipus) + ' | ' + r0(x.durada) + ' | ' + r1(x.dist) + ' | ' +
        (x.tipus === 'Running' ? ritme(x.ritme) : '—') + ' | ' + r0(x.fcMitja) + '/' + r0(x.fcMax) + ' | ' +
        r0(x.trimp) + (x.estimat ? ' (estimat)' : ''));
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
      fatiga: e.fatiga, serie: e.serie, params: p, diari: d.diari }, 14);
    L.push('', "# Suggeriments de l'app (14 dies; regles: hàbits, posada a punt, fatiga)");
    sg.llista.forEach(s => {
      L.push('- ' + s.dia + ' (' + diaSetmana(s.dia) + '): ' + T.calendari.sugg[s.clau].t + (s.durada ? ' ' + s.durada + ' min' : '') +
        ' [' + s.motius.map(m => m.clau).join(', ') + ']');
    });
    L.push('Alarmes de recuperació de hui (TSB < −20; VFC < mitjana 28 d − 1 DE; FC repòs > mitjana 28 d + 5): ' +
      (sg.alertes.length ? sg.alertes.map(a => a.clau.replace('alerta', '') + ' ' + r0(a.v) + (a.b !== undefined ? ' (llindar/base ' + r0(a.b) + ')' : '')).join('; ') : 'cap') + '.');
    const dsc = ['dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte', 'diumenge'];
    L.push("Dies habituals de córrer (8 setmanes): " + sg.perfil.diesCorrer.map(i => dsc[i]).join(', ') + '.');
    const altres = Object.keys(sg.perfil.altres).map(i => dsc[i] + ': ' + sg.perfil.altres[i].map(nomEsport).join(', '));
    if (altres.length) L.push('Altres esports habituals: ' + altres.join('; ') + '.');
    return L.join('\n');
  }

  return { construir };
})();
if (typeof module !== 'undefined') module.exports = Context;
