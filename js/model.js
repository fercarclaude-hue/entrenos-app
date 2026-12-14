// Càlculs de l'app (funcions pures, sense pantalla): es poden provar amb node (tools/provar_model.js)
// i, més endavant, reutilitzar a Apps Script per al xat.
var Model = (function () {
  const DIA_MS = 86400000;

  // ---------- dates com a text 'yyyy-mm-dd' ----------
  function d(dia) { return new Date(dia + 'T00:00:00Z'); }
  function aDia(x) { return x.toISOString().slice(0, 10); }
  function sumarDies(dia, n) { const x = d(dia); x.setUTCDate(x.getUTCDate() + n); return aDia(x); }
  function diesEntre(a, b) { return Math.round((d(b) - d(a)) / DIA_MS); }
  function dilluns(dia) { return sumarDies(dia, -((d(dia).getUTCDay() + 6) % 7)); }
  // Dia local (zona horària del dispositiu) d'un Date
  function diaLocal(x) {
    x = x || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }

  // ---------- estadística ----------
  function mitjana(a) { return a.length ? a.reduce((s, v) => s + v, 0) / a.length : null; }
  function desviacio(a) {
    if (a.length < 2) return null;
    const m = mitjana(a);
    return Math.sqrt(a.reduce((s, v) => s + (v - m) * (v - m), 0) / (a.length - 1));
  }
  const num = (v) => (v === '' || v === null || v === undefined || v === false || isNaN(Number(v)) ? null : Number(v));

  // ---------- dades del servidor -> objectes ----------
  function objectes(t) {
    if (!t || !t.c) return [];
    return t.f.map(f => { const o = {}; t.c.forEach((c, i) => { o[c] = f[i]; }); return o; });
  }

  function preparar(raw) {
    const entrenos = objectes(raw.entrenos)
      .filter(e => e.fecha)
      .map(e => {
        const data = String(e.fecha);
        return {
          id: String(e.id || data + '|' + e.tipo),
          data: data, dia: data.slice(0, 10), hora: data.slice(11, 16),
          tipus: String(e.tipo || 'Other'),
          durada: num(e.duracion_min), dist: num(e.distancia_km), ritme: num(e.ritmo_min_km),
          fcMitja: num(e.fc_media), fcMax: num(e.fc_max), desnivell: num(e.desnivel_m),
          temp: num(e.temp_c), kcal: num(e.kcal), trimp: num(e.trimp),
          estimat: e.trimp_estimado === true || /^(s[ií]|true|1)$/i.test(String(e.trimp_estimado || '')),
          font: String(e.fuente || ''),
        };
      })
      .sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));

    const diari = {};
    objectes(raw.diari).forEach(x => {
      if (!x.fecha) return;
      diari[String(x.fecha).slice(0, 10)] = {
        fcRepos: num(x.fc_reposo), vfc: num(x.vfc_sdnn_ms), vo2: num(x.vo2max_apple),
        recup: num(x.recup_fc_1min), pes: num(x.peso_kg),
        son: num(x.sueno_h), sonProfund: num(x.sueno_profundo_h), sonRem: num(x.sueno_rem_h),
        // fase 2 (poden faltar en dades antigues: llavors són null)
        sonCore: num(x.sueno_core_h), despert: num(x.sueno_despierto_h),
        passos: num(x.pasos), passosFora: num(x.pasos_fuera_entreno), kcalActives: num(x.kcal_activas),
        minExercici: num(x.min_ejercicio), freqResp: num(x.frec_resp), tempCanell: num(x.temp_muneca_c),
      };
    });

    const carreres = objectes(raw.carreres)
      .filter(c => c.fecha)
      .map(c => ({
        id: String(c.id || ''), // buit en dades antigues o de prova: llavors no es pot editar
        nom: String(c.nombre || ''), dia: String(c.fecha).slice(0, 10), dist: num(c.distancia_km),
        objectiu: String(c.objetivo || ''), prioritat: String(c.prioridad || ''), marca: String(c.marca_anterior || ''),
        lloc: String(c.lugar || ''), notes: String(c.notas || ''),
      }))
      .sort((a, b) => (a.dia < b.dia ? -1 : 1));

    // Entrenaments planificats (fase 6): poden faltar en dades antigues
    const planificats = objectes(raw.planificats)
      .filter(p => p.fecha && p.id)
      .map(p => ({
        id: String(p.id), dia: String(p.fecha).slice(0, 10), esport: String(p.deporte || 'Other'),
        tipus: String(p.tipo || ''), durada: num(p.duracion_min), dist: num(p.distancia_km),
        intensitat: String(p.intensidad || ''), notes: String(p.notas || ''), origen: String(p.origen || ''),
      }))
      .sort((a, b) => (a.dia < b.dia ? -1 : a.dia > b.dia ? 1 : 0));

    // RPE de cada entrenament i qüestionari de benestar (Hooper): poden faltar en dades antigues
    const rpe = {};
    objectes(raw.rpe).forEach(x => { if (x.id_entreno && num(x.rpe) !== null) rpe[String(x.id_entreno)] = { rpe: num(x.rpe) }; });
    const benestar = {};
    objectes(raw.benestar).forEach(x => {
      if (!x.fecha) return;
      const b = { son: num(x.son), estres: num(x.estres), fatiga: num(x.fatiga), dolor: num(x.dolor) };
      if ([b.son, b.estres, b.fatiga, b.dolor].some(v => !(v >= 1 && v <= 7))) return;
      b.total = b.son + b.estres + b.fatiga + b.dolor;
      benestar[String(x.fecha).slice(0, 10)] = b;
    });

    return { entrenos, diari, carreres, planificats, rpe, benestar, params: raw.params || {}, sync: raw.sync || {}, generat: raw.generat || null };
  }

  // ---------- càrrega: Banister (CTL/ATL/TSB) + ràtio aguda:crònica EWMA ----------
  // Per a cada dia des del primer entrenament fins a `fins` (inclòs):
  //   ctl0/atl0/tsb = valors a l'INICI del dia (abans dels entrenaments del dia)
  //   ctl/atl       = valors al FINAL del dia
  //   acwr          = EWMA 7 d / EWMA 28 d (Williams et al. 2017), a partir del dia 28
  function serieCarrega(entrenos, params, fins) {
    const ctlN = params.ctl_dias || 42, atlN = params.atl_dias || 7;
    const kC = 1 - Math.exp(-1 / ctlN), kA = 1 - Math.exp(-1 / atlN);
    const lA = 2 / (7 + 1), lC = 2 / (28 + 1);
    const perDia = {};
    entrenos.forEach(e => { if (e.trimp > 0) perDia[e.dia] = (perDia[e.dia] || 0) + e.trimp; });
    const dies = Object.keys(perDia).sort();
    if (!dies.length) return [];
    // Fatiga abans i després de cada sessió: ATL al final del dia = ATL0 · (1 − kA) + kA · (suma del dia), així que
    // abans de la sessió = ATL0 · (1 − kA) + kA · (sessions anteriors del dia) i la sessió hi suma kA · càrrega.
    const sessions = {};
    entrenos.forEach(e => { if (e.dia <= fins) (sessions[e.dia] = sessions[e.dia] || []).push(e); });
    const out = [];
    let ctl = 0, atl = 0, ea = 0, ec = 0, i = 0;
    for (let dia = dies[0]; dia <= fins; dia = sumarDies(dia, 1), i++) {
      const t = perDia[dia] || 0;
      const ctl0 = ctl, atl0 = atl;
      let acum = atl0 * (1 - kA);
      (sessions[dia] || []).slice().sort((a, b) => (a.data < b.data ? -1 : 1)).forEach(e => {
        const c = e.trimp > 0 ? e.trimp : 0;
        e.atlAbans = acum; acum += kA * c; e.atlDespres = acum;
      });
      ctl += (t - ctl) * kC;
      atl += (t - atl) * kA;
      ea = lA * t + (1 - lA) * ea;
      ec = lC * t + (1 - lC) * ec;
      out.push({ dia, trimp: t, ctl0, atl0, tsb: ctl0 - atl0, ctl, atl, acwr: i >= 27 && ec > 0 ? ea / ec : null });
    }
    return out;
  }

  // La CTL (42 dies) necessita unes 6 setmanes d'historial per a ser fiable
  function fiabilitatCtl(serie) {
    const dies = serie.length;
    return { dies, fiable: dies >= 42 };
  }

  // ---------- consell del dia (davall de la gràfica de forma i fatiga) ----------
  // TOTS els llindars del consell estan ací (decisió de Carles, 10/12/2026). TSB = frescor a l'inici del dia.
  const CONSELL = {
    TSB_FRESC: 5,             // TSB > 5 → fresc: pots apretar
    TSB_EQUILIBRAT: -10,      // TSB > −10 → equilibrat: entrenament normal o de qualitat (com la regla de les sèries)
    TSB_MOLT_CARREGAT: -30,   // TSB ≤ −30 → fatiga molt alta: descansa; entre −30 i −10 → fatiga alta: recuperació
    DIES_POSADA_A_PUNT: 10,   // carrera d'ací a 3-10 dies → posada a punt
    DIES_ABANS_DESCANS: 2,    // carrera d'ací a 1-2 dies → descans o activació suau
    DIES_RECUPERACIO: 3,      // carrera fa 1-3 dies → recuperació
  };
  function estatTsb(tsb) {
    if (tsb === null || tsb === undefined) return null;
    if (tsb > CONSELL.TSB_FRESC) return 'fresc';
    if (tsb > CONSELL.TSB_EQUILIBRAT) return 'equilibrat';
    if (tsb > CONSELL.TSB_MOLT_CARREGAT) return 'carregat';
    return 'moltCarregat';
  }
  // o: { serie, carreres, entrenos, hui }. Torna { clau, tsb, atl, carrera, dies, dura } o null sense dades de càrrega.
  // Prioritat: dia de carrera → carrera d'ací a 1-2 dies → carrera fa 1-3 dies → posada a punt → frescor (TSB).
  // Si estàs fresc o equilibrat però has fet una sortida dura (FC mitjana ≥ 168) els 2 dies anteriors, el consell baixa
  // a entrenament normal (sense qualitat), igual que la regla de les sèries i el tempo.
  function consell(o) {
    const u = o.serie[o.serie.length - 1];
    if (!u || u.dia !== o.hui) return null;
    const base = { tsb: u.tsb, atl: u.atl };
    const futures = (o.carreres || []).filter(c => c.dia >= o.hui);
    const prox = futures.length ? futures[0] : null;
    const dies = prox ? diesEntre(o.hui, prox.dia) : null;
    const passades = (o.carreres || []).filter(c => c.dia < o.hui && diesEntre(c.dia, o.hui) <= CONSELL.DIES_RECUPERACIO);
    const recent = passades.length ? passades[passades.length - 1] : null;
    const amb = (clau, c) => Object.assign({ clau, carrera: c || null, dies: c ? diesEntre(o.hui, c.dia) : null }, base);
    if (prox && dies === 0) return amb('diaCarrera', prox);
    if (prox && dies <= CONSELL.DIES_ABANS_DESCANS) return amb('abansCarrera', prox);
    if (recent) return amb('recuperacioCarrera', recent);
    if (prox && dies <= CONSELL.DIES_POSADA_A_PUNT) return amb('posadaAPunt', prox);
    const estat = estatTsb(u.tsb);
    if (estat === 'moltCarregat') return amb('descansa');
    if (estat === 'carregat') return amb('recuperacio');
    const dura = [1, 2].map(n => sumarDies(o.hui, -n)).find(dia =>
      (o.entrenos || []).some(e => e.dia === dia && e.tipus === 'Running' && e.fcMitja >= FC_DURA));
    if (dura) return Object.assign(amb('normalSenseQualitat'), { dura });
    return amb(estat === 'fresc' ? 'apreta' : 'normal');
  }

  // ---------- activitat fora dels entrenaments (últim dia complet amb dades) ----------
  // Cada valor es compara amb la mitjana dels 28 dies anteriors (calen ≥ 10 dies amb dada).
  function activitat(diari, hui) {
    const te = (d, c) => diari[d] && diari[d][c] !== null && diari[d][c] !== undefined;
    let dia = null;
    for (let k = 1; k <= 4 && !dia; k++) { const d = sumarDies(hui, -k); if (te(d, 'passos') || te(d, 'kcalActives')) dia = d; }
    if (!dia) return null;
    const camp = (c) => {
      const a = [];
      for (let k = 1; k <= 28; k++) { const d = sumarDies(dia, -k); if (te(d, c)) a.push(diari[d][c]); }
      return { valor: te(dia, c) ? diari[dia][c] : null, base: a.length >= 10 ? mitjana(a) : null };
    };
    return { dia, passosFora: camp('passosFora'), kcalActives: camp('kcalActives'), minExercici: camp('minExercici') };
  }

  // ---------- setmanes (dilluns a diumenge) ----------
  function setmanes(entrenos, hui, n) {
    const llista = [];
    const dl = dilluns(hui);
    for (let k = n - 1; k >= 0; k--) {
      const inici = sumarDies(dl, -7 * k);
      llista.push({ inici, fi: sumarDies(inici, 6), sessions: 0, trimp: 0, kmCorrer: 0, perEsport: {} });
    }
    const idx = {};
    llista.forEach((s, i) => { idx[s.inici] = i; });
    entrenos.forEach(e => {
      const i = idx[dilluns(e.dia)];
      if (i === undefined) return;
      const s = llista[i];
      s.sessions++;
      s.trimp += e.trimp || 0;
      s.perEsport[e.tipus] = (s.perEsport[e.tipus] || 0) + (e.trimp || 0);
      if (e.tipus === 'Running') s.kmCorrer += e.dist || 0;
    });
    return llista;
  }

  // ---------- paràmetres personals i zones (MODELOS.md §1) ----------
  // Es guarden a la pestanya config i es poden canviar des de l'app. Un 0 (o buit) vol dir AUTOMÀTIC:
  //   fc_max: la FC més alta a què has arribat en almenys 2 sessions diferents dels últims 2 anys (sense natació),
  //           amb un límit de FC_MAX_TOPE (decisió de Carles, 04/12/2026); el límit no s'aplica a un valor posat a mà
  //   fc_reposo_ref: mediana de la FC en repòs d'Apple dels últims 60 dies (≥ 21 dades)
  //   lthr: FC mitjana d'una carrera de 50-70 min de l'últim any (Friel: en cursa, l'esforç d'una hora ≈ LTHR);
  //         si no n'hi ha, no mesurada
  //   ritme_llindar_s: s'estima amb Riegel a partir de la millor carrera
  //   metode_zones: 'karvonen' | 'lthr'
  // Si no hi ha dades per a l'automàtic: FC màx 203 i FC repòs 48 (els valors inicials), i es diu.
  const FC_MAX_DEFECTE = 203, FC_REPOS_DEFECTE = 48, FC_MAX_TOPE = 205;
  function fcMaxAuto(entrenos, hui) {
    const desde = sumarDies(hui, -730);
    const v = entrenos.filter(e => e.fcMax > 0 && e.dia >= desde && e.dia <= hui && FC_POC_FIABLE.indexOf(e.tipus) < 0)
      .sort((a, b) => b.fcMax - a.fcMax);
    if (v.length < 2) return null;
    const calculat = v[1].fcMax;
    return { valor: Math.min(calculat, FC_MAX_TOPE), calculat, tope: calculat > FC_MAX_TOPE ? FC_MAX_TOPE : null,
      dia: v[1].dia, primera: v[0].fcMax, diaPrimera: v[0].dia, n: v.length };
  }
  function fcReposAuto(diari, hui) {
    const a = [];
    for (let k = 0; k < 60; k++) { const x = diari[sumarDies(hui, -k)]; if (x && x.fcRepos > 0) a.push(x.fcRepos); }
    return a.length >= 21 ? { valor: Math.round(mediana(a)), n: a.length } : null;
  }
  function lthrAuto(carreres, entrenos, hui) {
    const desde = sumarDies(hui, -365);
    let millor = null;
    carreres.forEach(c => {
      if (c.dia < desde || c.dia > hui) return;
      const r = resultatCarrera(c, entrenos);
      if (!r || !(r.fcMitja > 0) || !(r.durada >= 50 && r.durada <= 70)) return;
      if (!millor || c.dia > millor.dia) millor = { valor: Math.round(r.fcMitja), dia: c.dia, nom: c.nom, durada: r.durada };
    });
    return millor;
  }
  function parametres(params, carreres, entrenos, diari, hui) {
    const p = params || {};
    hui = hui || diaLocal(new Date());
    const fonts = {};
    const triar = (clau, manual, auto, defecte) => {
      if (num(manual) > 0) { fonts[clau] = { tipus: 'manual' }; return num(manual); }
      if (auto) { fonts[clau] = Object.assign({ tipus: 'auto' }, auto); return auto.valor; }
      fonts[clau] = { tipus: defecte === null ? 'cap' : 'defecte' };
      return defecte;
    };
    const P = {
      fcMax: triar('fcMax', p.fc_max, fcMaxAuto(entrenos || [], hui), FC_MAX_DEFECTE),
      fcRepos: triar('fcRepos', p.fc_reposo_ref, fcReposAuto(diari || {}, hui), FC_REPOS_DEFECTE),
      lthr: null,
      ctlDies: num(p.ctl_dias) || 42, atlDies: num(p.atl_dias) || 7,
      // buit = 12 ppm; 0 vol dir sense ajust
      ajustAigua: num(p.ajust_fc_natacio) >= 0 && num(p.ajust_fc_natacio) !== null ? num(p.ajust_fc_natacio) : AJUST_AIGUA_DEFECTE,
      ritmeLlindar: null, fontRitme: null, fonts,
    };
    P.lthr = triar('lthr', p.lthr, lthrAuto(carreres || [], entrenos || [], hui), null);
    if (P.lthr && !(P.lthr < P.fcMax)) { P.lthr = null; fonts.lthr = { tipus: 'cap' }; }
    P.metodeZones = String(p.metode_zones || '') === 'lthr' && P.lthr ? 'lthr' : 'karvonen';
    if (num(p.ritme_llindar_s) > 0) { P.ritmeLlindar = num(p.ritme_llindar_s) / 60; P.fontRitme = { tipus: 'config' }; }
    else {
      const est = ritmeLlindarRiegel(carreres || [], entrenos || []);
      if (est) { P.ritmeLlindar = est.ritme; P.fontRitme = Object.assign({ tipus: 'riegel' }, est); }
    }
    P.zones = zonesFc(P);
    return P;
  }

  // Ritme de llindar estimat amb Riegel (1981): T2 = T1 · (D2/D1)^1,06, portant la millor carrera registrada
  // a 60 min (el ritme «funcional» de llindar és el que aguantes ~1 h). Torna { ritme (min/km), seg, dist, nom }.
  function ritmeLlindarRiegel(carreres, entrenos) {
    const cands = [];
    carreres.forEach(c => {
      if (!(c.dist >= 5)) return;
      const marca = tempsObjectiu(c.marca, c.dist);
      if (marca) cands.push({ seg: marca, dist: c.dist, nom: c.nom });
      const fet = resultatCarrera(c, entrenos);
      if (fet && fet.durada > 0) cands.push({ seg: fet.durada * 60, dist: fet.dist, nom: c.nom });
    });
    if (!cands.length) return null;
    const pred = cands.map(x => Object.assign({ ritme: 60 / (x.dist * Math.pow(3600 / x.seg, 1 / 1.06)) }, x));
    pred.sort((a, b) => a.ritme - b.ritme);
    return pred[0];
  }

  // Zones de FC (5). Karvonen (1957): repòs + % · (màx − repòs), trams del 10 % de la FC de reserva (50…100 %).
  // LTHR: zones de Friel per a córrer (< 85, 85-89, 90-94, 95-99, ≥ 100 % de l'LTHR).
  function zonesFc(P) {
    const lims = P.metodeZones === 'lthr'
      ? [null, 0.85, 0.90, 0.95, 1.00].map(x => (x === null ? null : x * P.lthr))
      : [0.5, 0.6, 0.7, 0.8, 0.9].map(x => P.fcRepos + x * (P.fcMax - P.fcRepos));
    return lims.map((min, i) => ({ z: i + 1, min: min === null ? null : Math.round(min),
      max: i < 4 ? Math.round(lims[i + 1]) - 1 : P.fcMax }));
  }
  // Model de 3 zones de Seiler: Z1-Z2 = suau, Z3 = moderada, Z4-Z5 = alta (aproximació per FC mitjana de la sessió)
  function intensitatFc(fc, P) {
    if (!(fc > 0)) return null;
    if (fc >= P.zones[3].min) return 'alta';
    if (fc >= P.zones[2].min) return 'moderada';
    return 'suau';
  }
  // RPE (CR-10 de Foster) → 3 zones (Seiler i Kjerland 2006; Sylta i col. 2014): ≤ 4 suau, 5-6 moderada, ≥ 7 alta
  function intensitatRpe(rpe) {
    if (rpe === null || rpe === undefined) return null;
    return rpe >= 7 ? 'alta' : rpe >= 5 ? 'moderada' : 'suau';
  }

  // ---------- càrrega de cada sessió (MODELOS.md §2) ----------
  // Unitat comuna: TRIMP de Banister. Ordre: FC fiable → rTSS (córrer sense FC) → sRPE de Foster → estimació.
  // rTSS i sRPE es passen a TRIMP amb una calibració PERSONAL (sessions que tenen les dues mesures).
  const ESPORTS_EQUIP = ['Basketball', 'Soccer', 'Handball', 'Volleyball', 'Rugby', 'AustralianFootball', 'AmericanFootball'];
  const FC_POC_FIABLE = ['Swimming']; // sensor òptic a l'aigua; i la FC és més baixa per al mateix esforç
  // A l'aigua la FC màxima és més baixa que corrent (Olstad i col. 2019: −7 ppm en nadadors d'elit; DiCarlo i col.
  // 1991: −12 ppm en nadadors de fitness). La càrrega de natació es calcula amb FC màx − ajust (paràmetre
  // ajust_fc_natacio, editable; 12 per defecte). Si la FC mitjana a l'aigua és tan baixa que seria gairebé de
  // repòs (FCr < 0,2), es considera un error del sensor i la càrrega s'estima sense FC.
  const AJUST_AIGUA_DEFECTE = 12, FCR_MIN_AIGUA = 0.2;
  const MIN_CAL = { tipus: 3, ritme: 10, rpe: 6, rpeValors: 3 };
  const SEMBLANTS = { Hiking: 'Walking', Walking: 'Hiking' };
  function mediana(a) {
    if (!a.length) return null;
    const v = a.slice().sort((x, y) => x - y), m = Math.floor(v.length / 2);
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }

  // Banister (1991), home: min · HRr · 0,64 · e^(1,92·HRr), HRr = (FC mitjana − FC repòs) / (FC màx − FC repòs) ∈ [0, 1]
  // ajust (ppm, opcional): es resta a la FC màx (natació)
  function fcr(fc, P, ajust) {
    return Math.max(0, Math.min(1, (fc - P.fcRepos) / (P.fcMax - (ajust || 0) - P.fcRepos)));
  }
  function trimpBanister(min, fc, P, ajust) {
    if (!(min > 0) || !(fc > 0)) return null;
    const hrr = fcr(fc, P, ajust);
    return min * hrr * 0.64 * Math.exp(1.92 * hrr);
  }
  // FC de la sessió que es pot fer servir per a la càrrega (a l'aigua, amb l'ajust i el filtre d'error del sensor)
  function esAigua(e) { return FC_POC_FIABLE.indexOf(e.tipus) >= 0; }
  function fcUtil(e, P) {
    if (!(e.fcMitja > 0)) return false;
    return !esAigua(e) || fcr(e.fcMitja, P, P.ajustAigua) >= FCR_MIN_AIGUA;
  }
  // Corba personal RPE → TRIMP/min: ln(TRIMP/min) = a + b · RPE, ajustada (mínims quadrats) amb les teues sessions
  // que tenen FC i RPE. Exponencial com Banister: cada punt d'RPE multiplica la càrrega per minut per e^b.
  function ajustarCorbaRpe(punts) {
    const n = punts.length;
    if (n < MIN_CAL.rpe || new Set(punts.map(p => p[0])).size < MIN_CAL.rpeValors) return null;
    const xs = punts.map(p => p[0]), ys = punts.map(p => Math.log(p[1]));
    const mx = mitjana(xs), my = mitjana(ys);
    const sxx = xs.reduce((s, x) => s + (x - mx) * (x - mx), 0);
    const b = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / sxx;
    const a = my - b * mx;
    const sst = ys.reduce((s, y) => s + (y - my) * (y - my), 0);
    const r2 = sst > 0 ? 1 - ys.reduce((s, y, i) => s + Math.pow(y - (a + b * xs[i]), 2), 0) / sst : null;
    return { a, b, n, r2, perMinut: (rpe) => Math.exp(a + b * rpe) };
  }
  // rTSS: hores · IF² · 100, IF = velocitat / velocitat de llindar = ritme de llindar / ritme (sense correcció de pendent)
  function rtss(min, ritme, P) {
    if (!(min > 0) || !(ritme > 0) || !P.ritmeLlindar) return null;
    const IF = P.ritmeLlindar / ritme;
    return (min / 60) * IF * IF * 100;
  }

  function calibrar(entrenos, rpe, P, hui) {
    const perTipus = {}, rRitme = [], pRpe = [], general = [];
    entrenos.forEach(e => {
      if (e.dia > hui || !fcUtil(e, P)) return;
      const aigua = esAigua(e);
      const t = trimpBanister(e.durada, e.fcMitja, P, aigua ? P.ajustAigua : 0);
      if (t === null) return;
      (perTipus[e.tipus] = perTipus[e.tipus] || []).push(t / e.durada);
      if (aigua) return; // la natació només dona la seua TRIMP/min típica
      if (e.dia >= sumarDies(hui, -365)) {
        general.push(t / e.durada);
        const r = e.tipus === 'Running' ? rtss(e.durada, e.ritme, P) : null;
        if (r > 0) rRitme.push(t / r);
      }
      const x = rpe[e.id];
      if (x && x.rpe > 0 && t > 0 && e.dia >= sumarDies(hui, -180)) pRpe.push([x.rpe, t / e.durada]);
    });
    const cal = { perTipus: {}, kRitme: null, corbaRpe: null, general: null, nRpe: pRpe.length, minRpe: MIN_CAL.rpe };
    Object.keys(perTipus).forEach(k => {
      if (perTipus[k].length >= MIN_CAL.tipus) cal.perTipus[k] = { valor: mediana(perTipus[k]), n: perTipus[k].length };
    });
    if (rRitme.length >= MIN_CAL.ritme) cal.kRitme = { valor: mediana(rRitme), n: rRitme.length };
    cal.corbaRpe = ajustarCorbaRpe(pRpe);
    if (general.length >= MIN_CAL.tipus) cal.general = { valor: mediana(general), n: general.length };
    cal.equip = cal.perTipus.Basketball || null;
    return cal;
  }

  // Afig a cada entrenament: carrega (TRIMP), metode, estimat, rpe, srpe, intensitat. e.trimp passa a ser la càrrega nova
  // (la del servidor queda a e.trimpServidor). rpe: { idEntreno: { rpe } }
  function carregues(entrenos, rpe, P, hui) {
    const cal = calibrar(entrenos, rpe || {}, P, hui);
    entrenos.forEach(e => {
      const x = (rpe || {})[e.id];
      e.rpe = x && x.rpe !== null && x.rpe !== undefined ? x.rpe : null;
      e.srpe = e.rpe !== null && e.durada > 0 ? e.rpe * e.durada : null;
      if (e.trimpServidor === undefined) e.trimpServidor = e.trimp;
      const aigua = esAigua(e);
      const tFc = fcUtil(e, P) ? trimpBanister(e.durada, e.fcMitja, P, aigua ? P.ajustAigua : 0) : null;
      const tR = e.tipus === 'Running' && tFc === null ? rtss(e.durada, e.ritme, P) : null;
      let c = null, m = null, font = null;
      // Ordre: FC (amb l'ajust a l'aigua) → ritme (córrer sense FC) → RPE (corba personal) → TRIMP/min típica de l'esport
      if (tFc !== null) { c = tFc; m = 'fc'; }
      else if (tR !== null && cal.kRitme) { c = tR * cal.kRitme.valor; m = 'ritme'; font = cal.kRitme; }
      else if (e.rpe !== null && e.durada > 0 && cal.corbaRpe) { c = e.durada * cal.corbaRpe.perMinut(e.rpe); m = 'rpe'; font = cal.corbaRpe; }
      else if (e.durada > 0) {
        const f = cal.perTipus[e.tipus] || cal.perTipus[SEMBLANTS[e.tipus]] || (ESPORTS_EQUIP.indexOf(e.tipus) >= 0 ? cal.equip : null) || cal.general;
        if (f) {
          c = f.valor * e.durada; font = f;
          m = cal.perTipus[e.tipus] === f ? 'tipus' : cal.perTipus[SEMBLANTS[e.tipus]] === f ? 'semblant' : f === cal.equip ? 'equip' : 'general';
        }
      }
      e.carrega = c === null ? null : Math.round(c * 10) / 10;
      e.metode = m; e.fontCarrega = font;
      e.estimat = m !== null && m !== 'fc';
      e.fcAigua = aigua && m === 'fc';                       // FC de natació amb l'ajust
      e.fcDescartada = aigua && e.fcMitja > 0 && m !== 'fc';  // FC a l'aigua massa baixa: error del sensor
      e.trimp = e.carrega;
      // A l'aigua, la FC es passa a la FC «equivalent en terra» amb la mateixa FCr (= zones amb la FC màx de natació)
      const fcZona = aigua && m === 'fc' ? P.fcRepos + fcr(e.fcMitja, P, P.ajustAigua) * (P.fcMax - P.fcRepos) : e.fcMitja;
      e.intensitat = intensitatRpe(e.rpe) || (m === 'fc' ? intensitatFc(fcZona, P) : null);
    });
    return cal;
  }

  // ---------- estat diari de preparació (readiness) (MODELOS.md §4) ----------
  // Cada marcador es compara amb la TEUA línia base; canvi mínim significatiu (SWC) = 0,5 DE de la base.
  //   FC en repòs i VFC: mitjana mòbil de 7 dies (≥ 4 dades) davant dels 60 dies anteriors (≥ 21 dades).
  //   Son: mitjana de les 3 últimes nits (≥ 2) davant dels 60 dies anteriors.
  //   TSB: el del dia davant del teu TSB dels 150 dies anteriors (≥ 90 dies). 150 dies (5 mesos) i no un any: un any
  //        barreja èpoques en què entrenaves diferent; un mes amagaria la fatiga acumulada d'un bloc de càrrega.
  //   Qüestionari Hooper (4 ítems d'1 a 7): davant dels teus 60 dies anteriors (≥ 10 respostes); un ítem ≥ 6 sempre compta.
  // Cada valor recent ha de ser de hui o d'ahir: si no, «sense dades» (no es dona cap número vell com si fóra d'ara).
  const SWC = 0.5;
  // El TSB negatiu és l'efecte buscat de l'entrenament: només compta una desviació GRAN (1,2 DE, escala de Hopkins 2009)
  const DESV_TSB = 1.2;
  const BASE_TSB = 150; // dies de la base del TSB (decisió de Carles, 04/12/2026)
  function marcadorDiari(diari, dia, camp, o) {
    const val = (d) => { const x = diari[d]; const v = x ? x[camp] : null; return v > 0 ? (o.ln ? Math.log(v) : v) : null; };
    const r = { disponible: false, pitjor: false, millor: false };
    if (val(dia) === null && val(sumarDies(dia, -1)) === null) return r;
    const recents = [];
    for (let k = 0; k < o.finestra; k++) { const v = val(sumarDies(dia, -k)); if (v !== null) recents.push(v); }
    const base = [];
    for (let k = o.finestra; k < o.finestra + 60; k++) { const v = val(sumarDies(dia, -k)); if (v !== null) base.push(v); }
    if (recents.length < o.min || base.length < 21) return r;
    const v = mitjana(recents), m = mitjana(base), sd = desviacio(base), swc = SWC * sd;
    Object.assign(r, {
      disponible: true, n: recents.length, nBase: base.length,
      valor: o.ln ? Math.exp(v) : v, base: o.ln ? Math.exp(m) : m,
      swc: o.ln ? (Math.exp(swc) - 1) * 100 : swc, // per a la VFC, en %
      dif: o.ln ? (Math.exp(v - m) - 1) * 100 : v - m,
      pitjor: o.sentit > 0 ? v - m > swc : m - v > swc,
      millor: o.sentit > 0 ? m - v > swc : v - m > swc,
    });
    return r;
  }
  function marcadorTsb(serie, idx, dia) {
    const r = { disponible: false, pitjor: false, millor: false };
    const i = idx[dia];
    if (i === undefined) return r;
    const base = serie.slice(Math.max(0, i - BASE_TSB), i).map(s => s.tsb);
    if (base.length < 90) return r;
    const m = mitjana(base), sd = desviacio(base), v = serie[i].tsb;
    return { disponible: true, valor: v, base: m, swc: DESV_TSB * sd, dif: v - m, ctl: serie[i].ctl0, atl: serie[i].atl0,
      pitjor: m - v > DESV_TSB * sd, millor: v - m > DESV_TSB * sd };
  }
  function marcadorHooper(benestar, dia) {
    const x = benestar[dia];
    if (!x || !(x.total > 0)) return null;
    const base = [];
    for (let k = 1; k <= 60; k++) { const b = benestar[sumarDies(dia, -k)]; if (b && b.total > 0) base.push(b.total); }
    const r = { valor: x.total, items: x, base: null, llindar: null, nBase: base.length,
      itemsAlts: ['son', 'estres', 'fatiga', 'dolor'].filter(k => x[k] >= 6) };
    if (base.length >= 10) {
      r.base = mitjana(base);
      r.llindar = r.base + Math.max(SWC * desviacio(base), 1); // 1 punt: la resolució de l'escala
    }
    r.pitjor = r.itemsAlts.length > 0 || (r.llindar !== null && x.total > r.llindar);
    return r;
  }

  // o: { diari, benestar, serie } · Torna { estat: 'bo'|'moderat'|'baix'|'insuficient', marcadors, hooper, senyals, … }
  // Regles (la VFC mai decideix sola):
  //   S = senyals objectius (FC repòs, son, TSB) + VFC si va acompanyada d'un altre senyal o del qüestionari
  //   Punts = S + 0,5 si el qüestionari ix pitjor (des del 04/12/2026 el qüestionari pesa la MEITAT d'un marcador
  //   objectiu, per decisió de Carles; Saw i col. 2016 hi donarien més pes, vegeu MODELOS.md §4)
  //   baix: punts ≥ 2 · moderat: punts ≥ 1 · bo: menys d'1 (el qüestionari sol no canvia l'estat)
  //   insuficient: menys de 2 marcadors objectius amb dades (el qüestionari sol no basta)
  const PES_QUESTIONARI = 0.5;
  function preparacio(o, dia) {
    const idx = o.idx || (o.idx = Object.fromEntries((o.serie || []).map((s, i) => [s.dia, i])));
    const M = {
      fcRepos: marcadorDiari(o.diari, dia, 'fcRepos', { finestra: 7, min: 4, sentit: +1 }),
      vfc: marcadorDiari(o.diari, dia, 'vfc', { finestra: 7, min: 4, sentit: -1, ln: true }),
      son: marcadorDiari(o.diari, dia, 'son', { finestra: 3, min: 2, sentit: -1 }),
      tsb: marcadorTsb(o.serie || [], idx, dia),
    };
    const H = marcadorHooper(o.benestar || {}, dia);
    const objectius = ['fcRepos', 'son', 'tsb'];
    const pitjors = objectius.filter(k => M[k].pitjor);
    const hP = !!(H && H.pitjor);
    const vfcCompta = M.vfc.pitjor && (hP || pitjors.length >= 1);
    const senyals = pitjors.concat(vfcCompta ? ['vfc'] : []);
    const S = senyals.length;
    const disponibles = objectius.filter(k => M[k].disponible).length;
    const punts = S + (hP ? PES_QUESTIONARI : 0);
    let estat;
    if (disponibles < 2) estat = 'insuficient';
    else if (punts >= 2) estat = 'baix';
    else if (punts >= 1) estat = 'moderat';
    else estat = 'bo';
    // Informatiu (no decideix): temperatura del canell i respiració molt fora del normal (≥ 2 DE)
    const avisMalaltia = ['tempCanell', 'freqResp'].some(c => {
      const x = marcadorDiari(o.diari, dia, c, { finestra: 1, min: 1, sentit: +1 });
      return x.disponible && x.dif > 2 * (x.swc / SWC);
    });
    return { dia, estat, marcadors: M, hooper: H, senyals: hP ? ['hooper'].concat(senyals) : senyals, punts,
      vfcSola: M.vfc.pitjor && !vfcCompta, questionariSol: hP && S === 0, disponibles, ambQuestionari: !!H, avisMalaltia };
  }

  // ---------- repartiment de la càrrega per tipus d'esport ----------
  // periode: '7' | '28' (dies, hui inclòs) | 'mes' (des de l'1 del mes)
  function iniciPeriode(periode, hui) {
    return periode === 'mes' ? hui.slice(0, 8) + '01' : sumarDies(hui, -(Number(periode) - 1));
  }
  function repartiment(entrenos, desde, fins) {
    const o = {};
    entrenos.forEach(e => {
      if (e.dia < desde || e.dia > fins || !(e.trimp > 0)) return;
      const x = (o[e.tipus] = o[e.tipus] || { trimp: 0, sessions: 0, min: 0, estimat: false });
      x.trimp += e.trimp; x.sessions++; x.min += e.durada || 0;
      if (e.estimat) x.estimat = true;
    });
    return o;
  }

  // ---------- objectiu de temps d'una carrera ----------
  // Llig el primer temps d'un text lliure: "1:45:00", "1h46:30", "1h46", "1 h 45 min", "45:00", "45'", "45 min".
  // "a:b" és ambigu (1:45 = 1 h 45 min; 45:00 = 45 min): es tria el que dona un ritme de cursa possible.
  // Torna segons, o null si no hi ha cap temps o el ritme que en resultaria no té sentit.
  const RITME_MIN_S = 150, RITME_MAX_S = 900; // 2:30 a 15:00 /km
  function tempsObjectiu(text, distKm) {
    const s = String(text || '').toLowerCase();
    const m = s.match(/(\d{1,2})\s*h\s*(\d{1,2})?(?:\s*[:'’]\s*(\d{1,2}))?|(\d{1,2}):(\d{2})(?::(\d{2}))?|(\d{1,3})\s*(?:min\b|['’])/);
    if (!m) return null;
    const possible = (seg) => !(distKm > 0) || (seg / distKm >= RITME_MIN_S && seg / distKm <= RITME_MAX_S);
    let seg;
    if (m[1] !== undefined) seg = (+m[1]) * 3600 + (+(m[2] || 0)) * 60 + (+(m[3] || 0));
    else if (m[6] !== undefined) seg = (+m[4]) * 3600 + (+m[5]) * 60 + (+m[6]);
    else if (m[4] !== undefined) {
      const a = +m[4], b = +m[5];
      if (b >= 60) return null;
      const comHores = a * 3600 + b * 60, comMinuts = a * 60 + b;
      seg = a < 10 && possible(comHores) ? comHores : comMinuts;
    } else seg = (+m[7]) * 60;
    if (!(seg > 0) || !possible(seg)) return null;
    return seg;
  }
  // min/km necessaris per a l'objectiu, o null
  function ritmeNecessari(c) {
    if (!(c.dist > 0)) return null;
    const seg = tempsObjectiu(c.objectiu, c.dist);
    return seg ? seg / 60 / c.dist : null;
  }
  // Entrenament de carrera a peu del dia de la carrera que sembla la carrera (≥ 90 % de la distància)
  function resultatCarrera(c, entrenos) {
    if (!(c.dist > 0)) return null;
    const fets = entrenos.filter(e => e.dia === c.dia && e.tipus === 'Running' && e.dist >= c.dist * 0.9);
    return fets.length ? fets.reduce((a, b) => (b.dist > a.dist ? b : a)) : null;
  }

  // ---------- predicció de temps de carrera (Riegel 1981: T2 = T1 · (D2/D1)^1,06; MODELOS.md §11) ----------
  // Base: el millor resultat de carrera de l'últim any (el que prediu el 10 km més ràpid). Si no n'hi ha cap,
  // la «marca» escrita en alguna carrera. Marge orientatiu: ±3 %, i ±5 % si la distància és més de 2,5 vegades
  // diferent de la base (Riegel perd precisió lluny de la distància de partida; en marató sol ser optimista).
  const DIST_PREDICCIO = [5, 10, 21.0975, 42.195];
  function prediccions(carreres, entrenos, hui) {
    const desde = sumarDies(hui, -365);
    let cands = [];
    (carreres || []).forEach(c => {
      if (!(c.dist >= 3) || c.dia > hui || c.dia < desde) return;
      const fet = resultatCarrera(c, entrenos || []);
      if (fet && fet.durada > 0) cands.push({ seg: fet.durada * 60, dist: fet.dist, nom: c.nom, dia: c.dia, font: 'resultat' });
    });
    if (!cands.length) {
      (carreres || []).forEach(c => {
        const m = c.dist >= 3 ? tempsObjectiu(c.marca, c.dist) : null;
        if (m) cands.push({ seg: m, dist: c.dist, nom: c.nom, dia: c.dia, font: 'marca' });
      });
    }
    if (!cands.length) return null;
    const a10 = (x) => x.seg * Math.pow(10 / x.dist, 1.06);
    cands = cands.sort((a, b) => a10(a) - a10(b));
    const base = cands[0];
    return { base, llista: DIST_PREDICCIO.map(dist => prediccio(base, dist)) };
  }
  function prediccio(base, dist) {
    const seg = base.seg * Math.pow(dist / base.dist, 1.06);
    const lluny = dist / base.dist > 2.5 || base.dist / dist > 2.5;
    const marge = lluny ? 0.05 : 0.03;
    return { dist, seg, min: seg * (1 - marge), max: seg * (1 + marge), ritme: seg / 60 / dist, lluny };
  }

  // ---------- resum de la setmana passada (dilluns a diumenge) contra l'anterior ----------
  // Només descriu: «més forta» si el TRIMP puja més d'un 30 %, «més suau» si baixa més d'un 30 % (llindars informatius).
  const CANVI_SETMANA = 0.30;
  function resumSetmana(entrenos, hui) {
    const [anterior, setmana] = setmanes(entrenos, sumarDies(dilluns(hui), -1), 2);
    const canvi = anterior.trimp > 0 ? (setmana.trimp - anterior.trimp) / anterior.trimp : null;
    const to = canvi === null ? 'sense' : canvi > CANVI_SETMANA ? 'mesForta' : canvi < -CANVI_SETMANA ? 'mesSuau' : 'semblant';
    return { setmana, anterior, canvi, to };
  }

  // ---------- calendari: hàbits, posada a punt i suggeriments (MODELOS.md §5 i §6) ----------
  const diaSetmana = (dia) => (d(dia).getUTCDay() + 6) % 7; // 0 = dilluns … 6 = diumenge
  const arrodonir5 = (x) => Math.round(x / 5) * 5;
  const entre = (x, a, b) => Math.max(a, Math.min(b, x));

  // Hàbits de les últimes 8 setmanes: quins dies de la setmana sols córrer, quins fas altres esports
  // de manera habitual (≥ 3 vegades) i quant duren els teus rodatges.
  function perfilHabits(entrenos, hui) {
    const desde = sumarDies(hui, -56);
    const recents = entrenos.filter(e => e.dia >= desde && e.dia < hui);
    const correr = recents.filter(e => e.tipus === 'Running');
    const perDia = [0, 0, 0, 0, 0, 0, 0];
    new Set(correr.map(e => e.dia)).forEach(dia => { perDia[diaSetmana(dia)]++; });
    const ordenats = (idx) => idx.filter(i => perDia[i] >= 2).sort((a, b) => perDia[b] - perDia[a] || a - b);
    const capDeSetmana = ordenats([5, 6]).slice(0, 1);
    let diesCorrer = capDeSetmana.concat(ordenats([0, 1, 2, 3, 4]).slice(0, 3));
    [0, 2, 5].forEach(i => { if (diesCorrer.length < 3 && diesCorrer.indexOf(i) < 0) diesCorrer.push(i); });
    diesCorrer.sort((a, b) => a - b);

    const altres = {}; // dia de la setmana -> esports habituals (que no són córrer)
    const comptes = {};
    recents.filter(e => e.tipus !== 'Running').forEach(e => {
      const k = diaSetmana(e.dia) + '|' + e.tipus;
      comptes[k] = (comptes[k] || 0) + 1;
    });
    Object.keys(comptes).forEach(k => {
      if (comptes[k] < 3) return;
      const p = k.split('|');
      (altres[p[0]] = altres[p[0]] || []).push(p[1]);
    });

    const durades = correr.filter(e => e.dia >= sumarDies(hui, -28) && e.durada > 0).map(e => e.durada).sort((a, b) => a - b);
    const med = durades.length ? durades[Math.floor(durades.length / 2)] : 40;
    const maxima = durades.length ? durades[durades.length - 1] : 60;

    // Dia de la tirada llarga: el de cap de setmana (o l'últim dia de córrer). Dia de qualitat: un altre dia
    // de córrer, millor si no és al costat de la tirada ni coincideix amb bàsquet o futbol.
    const llarga = capDeSetmana.length ? capDeSetmana[0] : diesCorrer[diesCorrer.length - 1];
    const intens = (i) => (altres[i] || []).some(t => ESPORTS_EQUIP.indexOf(t) >= 0);
    const lluny = (i) => Math.abs(i - llarga) > 1 && Math.abs(i - llarga) < 6;
    const candidats = diesCorrer.filter(i => i !== llarga);
    const qualitat = candidats.filter(i => lluny(i) && !intens(i))[0] ??
      candidats.filter(i => lluny(i))[0] ?? (candidats.length ? candidats[0] : null);

    return {
      diesCorrer, altres, perDia, llarga, qualitat, sessions8: correr.length,
      durSuau: entre(arrodonir5(med), 30, 60), durLlarga: entre(arrodonir5(maxima * 1.05), 50, 120),
    };
  }

  // Sessions que compten com a exigents (sessions de llindar o d'alta intensitat, model de Seiler)
  const EXIGENTS = ['series', 'tempo', 'ritmeCursa'];
  const INTENSITAT_SUGG = { suau: 'suau', suauCurt: 'suau', llarga: 'suau', activacio: 'suau', tempo: 'moderada', ritmeCursa: 'moderada', series: 'alta' };
  const esExigent = (int) => int === 'moderada' || int === 'alta';
  // Regla 6 dels suggeriments (decisió de Carles, 04/12/2026; MODELOS.md §5): sèries o tempo només si TSB > TSB_FRESC
  // i cap sortida dura (FC mitjana ≥ FC_DURA) els 2 dies d'abans. Són valors fixos: no depenen de la FC màx ni de les zones.
  const TSB_FRESC = -10, FC_DURA = 168;

  // Durada de la posada a punt (Bosquet i col. 2007: 8-14 dies): ≥ 30 km 14 d, ≥ 15 km (mitja) 10 d, la resta 8 d
  function diesTaper(c) { const x = c.dist; return !(x > 0) ? 10 : x >= 30 ? 14 : x >= 15 ? 10 : 8; }

  // Càrrega prevista d'una sessió de córrer: minuts × el teu TRIMP/min mitjà en sessions d'eixa intensitat (90 dies);
  // si no n'hi ha prou, Banister a la meitat de la zona (Z2 per a suau, Z4 per a exigent).
  function trimpPerMinut(entrenos, P, hui) {
    const desde = sumarDies(hui, -90), g = { suau: [], exigent: [] };
    entrenos.forEach(e => {
      if (e.tipus !== 'Running' || e.dia < desde || e.metode !== 'fc' || !(e.durada > 0) || !e.intensitat) return;
      (e.intensitat === 'suau' ? g.suau : g.exigent).push(e.carrega / e.durada);
    });
    const mig = (z) => trimpBanister(1, (P.zones[z].min + P.zones[z].max) / 2, P);
    return { suau: g.suau.length >= 3 ? mediana(g.suau) : mig(1), exigent: g.exigent.length >= 3 ? mediana(g.exigent) : mig(3) };
  }

  // Càrrega habitual dels altres esports per dia de la setmana (mediana de les últimes 8 setmanes)
  function carregaAltres(entrenos, perfil, hui) {
    const desde = sumarDies(hui, -56), out = {};
    Object.keys(perfil.altres).forEach(wd => {
      let total = 0;
      perfil.altres[wd].forEach(t => {
        const v = entrenos.filter(e => e.tipus === t && e.dia >= desde && e.dia < hui && diaSetmana(e.dia) === Number(wd) && e.carrega > 0).map(e => e.carrega);
        if (v.length) total += mediana(v);
      });
      out[wd] = total;
    });
    return out;
  }

  // TSB a l'inici del dia `fins`, partint de CTL/ATL a l'inici de hui i de la càrrega prevista per dia
  function projectarTsb(inici, carregaDia, hui, fins, P) {
    const kC = 1 - Math.exp(-1 / P.ctlDies), kA = 1 - Math.exp(-1 / P.atlDies);
    let ctl = inici.ctl, atl = inici.atl;
    for (let dia = hui; dia < fins; dia = sumarDies(dia, 1)) {
      const t = carregaDia[dia] || 0;
      ctl += (t - ctl) * kC; atl += (t - atl) * kA;
    }
    return ctl - atl;
  }

  // Posada a punt per a una carrera A o B (Bosquet i col. 2007; Mujika i Padilla 2003):
  //   volum de córrer del període = 50 % del de les 4 setmanes d'abans (fins al 60 % si cal per a arribar amb TSB > 0),
  //   reducció progressiva, es mantenen tots els dies habituals de córrer (freqüència) i una sessió curta a ritme de
  //   cursa cada ~4-5 dies (intensitat). El dia d'abans, activació.
  function plaTaper(o, ctx, c) {
    const n = diesTaper(c), inici = sumarDies(c.dia, -n), fi = sumarDies(c.dia, -1), hui = o.hui;
    if (hui > fi) return null;
    const correr = o.entrenos.filter(e => e.tipus === 'Running');
    const refMin = correr.filter(e => e.dia >= sumarDies(inici, -28) && e.dia < inici).reduce((s, e) => s + (e.durada || 0), 0);
    const ref = refMin / 28 * n;
    const fetMin = correr.filter(e => e.dia >= inici && e.dia <= hui && e.dia <= fi).reduce((s, e) => s + (e.durada || 0), 0);
    const plans = (o.planificats || []).filter(p => p.dia >= hui && p.dia <= fi);
    const planMin = plans.filter(p => p.esport === 'Running').reduce((s, p) => s + (p.durada || 0), 0);
    const ambPla = new Set(plans.map(p => p.dia));
    const corregutHui = correr.some(e => e.dia === hui);

    // Dies a omplir (des de hui, o demà si hui ja has corregut): els habituals de córrer i el dia d'abans
    const dies = [];
    for (let dia = hui; dia <= fi; dia = sumarDies(dia, 1)) {
      if (ambPla.has(dia) || (dia === hui && corregutHui) || dia < inici) continue;
      if (dia === fi) dies.push({ dia, clau: 'activacio', durada: 20 });
      else if (ctx.perfil.diesCorrer.indexOf(diaSetmana(dia)) >= 0) dies.push({ dia });
    }
    // La tirada llarga del primer cap de setmana del taper, si queda a ≥ 7 dies de la carrera
    const llarga = dies.find(s => !s.clau && diaSetmana(s.dia) === ctx.perfil.llarga && diesEntre(s.dia, c.dia) >= 7);
    if (llarga) llarga.clau = 'llarga';
    // Sessions de ritme: una entre D-9 i D-6 (si el taper és ≥ 10 dies) i una entre D-5 i D-3, mai al costat
    // d'una altra sessió de ritme ni de la tirada
    const finestres = n >= 10 ? [[9, 6], [5, 3]] : [[5, 3]];
    finestres.forEach(([a, b]) => {
      const x = dies.find(s => !s.clau && diesEntre(s.dia, c.dia) <= a && diesEntre(s.dia, c.dia) >= b &&
        !dies.some(t => (t.clau === 'ritmeCursa' || t.clau === 'llarga') && Math.abs(diesEntre(t.dia, s.dia)) <= 1));
      if (x) x.clau = 'ritmeCursa';
    });
    dies.forEach(s => { if (!s.clau) s.clau = 'suau'; });

    // Càrrega prevista de la resta de dies (planificats i altres esports habituals) per a la projecció del TSB
    const base = {};
    const posar = (dia, v) => { base[dia] = (base[dia] || 0) + v; };
    o.entrenos.filter(e => e.dia === hui && e.carrega > 0).forEach(e => posar(hui, e.carrega));
    plans.forEach(p => posar(p.dia, (p.durada || 0) * (esExigent(p.intensitat) ? ctx.tpm.exigent : ctx.tpm.suau)));
    for (let dia = hui; dia < c.dia; dia = sumarDies(dia, 1)) {
      if (dia === hui && o.entrenos.some(e => e.dia === hui && e.tipus !== 'Running')) continue;
      if (ambPla.has(dia)) continue;
      posar(dia, ctx.altres[diaSetmana(dia)] || 0);
    }

    // 20 min és el mínim pràctic d'una sessió. Si amb tots els dies a 20 min no s'arriba al 41 % de reducció,
    // es lleva algun rodatge suau (el més pròxim a la carrera): baixar la freqüència no empitjora el rendiment
    // (Bosquet i col. 2007), i el volum sí que s'ha de baixar.
    const traure = [];
    const volumMinim = () => fetMin + planMin + dies.length * 20;
    while (ref > 0 && 1 - volumMinim() / ref < 0.41) {
      const i = dies.map(s => s.clau).lastIndexOf('suau');
      if (i < 0) break;
      traure.push(dies[i].dia);
      dies.splice(i, 1);
    }

    const variables = dies.filter(s => s.clau !== 'activacio');
    let res = null;
    for (const reduccio of [0.5, 0.55, 0.6]) {
      const pressupost = ref * (1 - reduccio) - fetMin - planMin - (dies.length - variables.length) * 20;
      // pesos progressius: de 1 a 0,5 al llarg del taper; la tirada pesa 1,5 vegades
      const pes = variables.map((s, i) => (1 - 0.5 * (variables.length > 1 ? i / (variables.length - 1) : 0)) * (s.clau === 'llarga' ? 1.5 : 1));
      const sumaPes = pes.reduce((a, b) => a + b, 0) || 1;
      variables.forEach((s, i) => {
        const max = s.clau === 'llarga' ? ctx.perfil.durLlarga : ctx.perfil.durSuau + (s.clau === 'ritmeCursa' ? 10 : 0);
        s.durada = entre(arrodonir5(pressupost * pes[i] / sumaPes), 20, max);
        if (s.clau === 'llarga' && s.durada <= ctx.perfil.durSuau) s.clau = 'suau'; // tan curta no és una tirada
        else if (s.clau === 'suau' && s.durada > ctx.perfil.durSuau) s.durada = ctx.perfil.durSuau;
      });
      const carregaDia = Object.assign({}, base);
      dies.forEach(s => {
        carregaDia[s.dia] = (carregaDia[s.dia] || 0) + s.durada * (s.clau === 'ritmeCursa' ? (ctx.tpm.suau + ctx.tpm.exigent) / 2 : ctx.tpm.suau);
      });
      const volum = fetMin + planMin + dies.reduce((a, s) => a + s.durada, 0);
      // Escenari alternatiu: sense els altres esports habituals dels últims 6 dies abans de la carrera
      const senseAltres = Object.assign({}, carregaDia);
      for (let k = 1; k <= 6; k++) {
        const dia = sumarDies(c.dia, -k);
        if (dia >= hui && !ambPla.has(dia)) senseAltres[dia] = (senseAltres[dia] || 0) - (ctx.altres[diaSetmana(dia)] || 0);
      }
      res = { dies, traure, reduccio: ref > 0 ? 1 - volum / ref : null, ref, volum, n, inici,
        tsb: ctx.inici ? projectarTsb(ctx.inici, carregaDia, hui, c.dia, ctx.P) : null,
        tsbSenseAltres: ctx.inici ? projectarTsb(ctx.inici, senseAltres, hui, c.dia, ctx.P) : null };
      if (res.tsb === null || res.tsb > 0) break;
    }
    return res;
  }

  // Suggeriments de córrer per als pròxims nDies (a partir de hui). Torna codis, no text:
  //   { dia, clau, esport, durada, intensitat, motius: [{ clau, … valors }], acceptable, carrera? }
  // o: { hui, entrenos (amb carregues()), carreres, planificats, serie, P, prep (preparacio de hui) }
  // Regles, de més a menys prioritàries:
  //   1. Dies amb carrera, amb planificat o (hui) ja entrenats: res. Després d'una carrera, recuperació.
  //   2. Carreres A/B: posada a punt (plaTaper). Carreres C: activació el dia d'abans.
  //   3. La resta, la setmana tipus dels teus hàbits (tirada, una sessió de qualitat i rodatges suaus).
  //   4. Hui i demà, segons l'estat de preparació: baix → descans o rodatge molt suau; moderat → res exigent;
  //      i mai dues sessions exigents seguides si l'estat no és bo.
  //   5. Distribució polaritzada/piramidal (Seiler): com a màxim 2 sessions exigents cada 7 dies.
  //   6. Sèries o tempo només si estàs fresc (decisió de Carles, 04/12/2026): TSB > −10 a l'inici del dia (real hui,
  //      previst els altres dies) i cap sortida dura els 2 dies d'abans. Dura = córrer amb FC mitjana ≥ 168 ppm, o una
  //      sessió exigent planificada o suggerida. No toca les sessions a ritme de cursa de la posada a punt.
  function suggeriments(o, nDies) {
    const hui = o.hui, P = o.P, perfil = perfilHabits(o.entrenos, hui);
    const carreres = o.carreres.slice().sort((a, b) => (a.dia < b.dia ? -1 : 1));
    const fets = new Set(o.entrenos.map(e => e.dia));
    const planificats = o.planificats || [];
    const ambPla = new Set(planificats.map(p => p.dia));
    const ambCarrera = new Set(carreres.map(c => c.dia));
    const prep = o.prep || null, estat = prep ? prep.estat : 'insuficient';
    const ultima = o.serie && o.serie.length ? o.serie[o.serie.length - 1] : null;
    const ctx = { perfil, P, tpm: trimpPerMinut(o.entrenos, P, hui), altres: carregaAltres(o.entrenos, perfil, hui),
      inici: ultima && ultima.dia === hui ? { ctl: ultima.ctl0, atl: ultima.atl0 } : null };

    // Posades a punt de les carreres A/B que encara no han passat
    const tapers = {}, resumTapers = [];
    carreres.filter(c => c.dia > hui && c.prioritat !== 'C').forEach(c => {
      if (diesEntre(hui, c.dia) > diesTaper(c)) return;
      const t = plaTaper(o, ctx, c);
      if (!t) return;
      resumTapers.push(Object.assign({ carrera: c }, t));
      const motiu = { clau: 'taper', carrera: c, red: t.reduccio, tsb: t.tsb, tsbSenseAltres: t.tsbSenseAltres, ref: t.ref, volum: t.volum, dies: t.n };
      t.traure.forEach(dia => {
        if (!tapers[dia]) tapers[dia] = { clau: 'descans', motius: [Object.assign({}, motiu, { clau: 'taperDescans', n: diesEntre(dia, c.dia) })] };
      });
      t.dies.forEach(s => {
        if (tapers[s.dia]) return;
        tapers[s.dia] = { clau: s.clau, durada: s.durada, carrera: s.clau === 'ritmeCursa' ? c : undefined,
          motius: [{ clau: 'taper', carrera: c, n: diesEntre(s.dia, c.dia), red: t.reduccio, tsb: t.tsb, tsbSenseAltres: t.tsbSenseAltres, ref: t.ref, volum: t.volum, dies: t.n }] };
      });
    });

    // Sessions exigents (fetes, planificades i ja suggerides) per a les regles 4 i 5
    const exigentDia = {};
    o.entrenos.forEach(e => { if (esExigent(e.intensitat)) exigentDia[e.dia] = true; });
    planificats.forEach(p => { if (esExigent(p.intensitat)) exigentDia[p.dia] = true; });
    const exigents7 = (dia) => { let n = 0; for (let k = 1; k <= 6; k++) if (exigentDia[sumarDies(dia, -k)]) n++; return n; };

    // Sortides dures (regla 6): fetes amb FC mitjana ≥ FC_DURA, i sessions exigents de córrer planificades
    const duraDia = {};
    o.entrenos.forEach(e => {
      if (e.tipus === 'Running' && e.fcMitja >= FC_DURA && !(duraDia[e.dia] && duraDia[e.dia].fc >= e.fcMitja)) duraDia[e.dia] = { fc: e.fcMitja };
    });
    planificats.forEach(p => { if (p.esport === 'Running' && esExigent(p.intensitat) && !duraDia[p.dia]) duraDia[p.dia] = { pla: true }; });

    // TSB previst a l'inici de cada dia: CTL/ATL a l'inici de hui + la càrrega prevista de cada dia (el que ja has fet
    // hui, els planificats, el suggeriment, la carrera i els altres esports habituals d'eixe dia), igual que al taper.
    const proj = ctx.inici ? { ctl: ctx.inici.ctl, atl: ctx.inici.atl } : null;
    const kC = 1 - Math.exp(-1 / P.ctlDies), kA = 1 - Math.exp(-1 / P.atlDies);
    const tpmSugg = (clau) => (clau === 'series' || clau === 'tempo' ? ctx.tpm.exigent
      : clau === 'ritmeCursa' ? (ctx.tpm.suau + ctx.tpm.exigent) / 2 : ctx.tpm.suau);
    function carregaPrevista(dia, s) {
      let t = 0;
      if (dia === hui) o.entrenos.forEach(e => { if (e.dia === hui && e.carrega > 0) t += e.carrega; });
      const plansDia = planificats.filter(p => p.dia === dia);
      plansDia.forEach(p => { t += (p.durada || 0) * (esExigent(p.intensitat) ? ctx.tpm.exigent : ctx.tpm.suau); });
      const c = carreres.find(x => x.dia === dia);
      if (c && dia > hui) t += minutsCarrera(c, P) * ctx.tpm.exigent;
      if (s && s.durada) t += s.durada * tpmSugg(s.clau);
      const altresFetsHui = dia === hui && o.entrenos.some(e => e.dia === hui && e.tipus !== 'Running');
      if (!plansDia.length && !altresFetsHui) t += ctx.altres[diaSetmana(dia)] || 0;
      return t;
    }

    const out = [];
    for (let k = 0; k < (nDies || 14); k++) {
      const dia = sumarDies(hui, k);
      const tsbIni = proj ? proj.ctl - proj.atl : null;
      const s = suggerimentDia(k, dia, tsbIni);
      if (s) out.push(s);
      if (proj) {
        const t = carregaPrevista(dia, s && s.clau !== 'descans' ? s : null);
        proj.ctl += (t - proj.ctl) * kC; proj.atl += (t - proj.atl) * kA;
      }
    }
    return { llista: out, perfil, prep, tapers: resumTapers };

    function suggerimentDia(k, dia, tsbIni) {
      if (ambCarrera.has(dia) || ambPla.has(dia) || (dia === hui && fets.has(dia))) return null;
      const wd = diaSetmana(dia), diaCorrer = perfil.diesCorrer.indexOf(wd) >= 0;
      const propera = carreres.find(c => c.dia > dia) || null;
      const anterior = carreres.filter(c => c.dia < dia).pop() || null;
      const fins = propera ? diesEntre(dia, propera.dia) : null;
      const des = anterior ? diesEntre(anterior.dia, dia) : null;
      const diesRecup = anterior ? (anterior.dist >= 30 ? 5 : anterior.dist >= 15 ? 3 : 2) : 0;
      let s = null;

      if (des !== null && des <= diesRecup) {
        s = des === 1 ? { clau: 'descans' }
          : diaCorrer ? { clau: 'suauCurt', durada: entre(arrodonir5(perfil.durSuau * 0.6), 20, 30) } : null;
        if (s) s.motius = [{ clau: 'postCarrera', carrera: anterior }];
      } else if (tapers[dia]) {
        s = Object.assign({}, tapers[dia], { motius: tapers[dia].motius.slice() });
      } else if (fins === 1 && propera.prioritat === 'C') {
        s = { clau: 'activacio', durada: 20, motius: [{ clau: 'preCarrera1', carrera: propera }] };
      } else if (diaCorrer) {
        if (wd === perfil.llarga) s = { clau: 'llarga', durada: perfil.durLlarga };
        else if (wd === perfil.qualitat) s = { clau: Math.floor(diesEntre('2024-01-01', dia) / 7) % 2 ? 'tempo' : 'series', durada: entre(perfil.durSuau + 10, 45, 60) };
        else s = { clau: 'suau', durada: perfil.durSuau };
        s.motius = [{ clau: 'habit' }];
      }
      if (!s) return null;

      // Regla 4: estat de preparació (només hui i demà: més enllà no se sap com estaràs)
      if (k <= 1 && prep && s.clau !== 'descans') {
        if (estat === 'baix' && s.clau !== 'activacio') {
          s = diaCorrer || tapers[dia] ? { clau: 'suauCurt', durada: 25 } : { clau: 'descans' };
          s.motius = [{ clau: 'estatBaix', prep }];
        } else if (estat === 'moderat' && EXIGENTS.indexOf(s.clau) >= 0) {
          s = { clau: 'suau', durada: Math.min(s.durada, perfil.durSuau), motius: s.motius.concat([{ clau: 'estatModerat', prep }]) };
        } else if (estat === 'moderat' && s.clau === 'llarga') {
          s = { clau: 'suau', durada: perfil.durSuau, motius: s.motius.concat([{ clau: 'estatModerat', prep }]) };
        }
        if (EXIGENTS.indexOf(s.clau) >= 0 && estat !== 'bo' && exigentDia[sumarDies(dia, -1)]) {
          s = { clau: 'suau', durada: Math.min(s.durada, perfil.durSuau), motius: s.motius.concat([{ clau: 'duraAhir', estat }]) };
        }
      }
      // Regla 6: sèries o tempo només si estàs fresc
      if (s.clau === 'series' || s.clau === 'tempo') {
        const dura = [1, 2].map(n => sumarDies(dia, -n)).find(x => duraDia[x]);
        const suau = (m) => ({ clau: 'suau', durada: Math.min(s.durada, perfil.durSuau), motius: s.motius.concat([m]) });
        if (tsbIni !== null && !(tsbIni > TSB_FRESC)) s = suau({ clau: 'noFresc', tsb: tsbIni, llindar: TSB_FRESC, previst: k > 0 });
        else if (dura) s = suau(Object.assign({ clau: 'duraRecent', dia: dura, llindar: FC_DURA }, duraDia[dura]));
      }
      // Regla 5: distribució d'intensitat (en la posada a punt mana mantindre la intensitat, Bosquet 2007)
      if (EXIGENTS.indexOf(s.clau) >= 0 && !(tapers[dia] && s.clau === tapers[dia].clau)) {
        const n = exigents7(dia);
        if (n >= 2) s = { clau: 'suau', durada: Math.min(s.durada, perfil.durSuau), motius: s.motius.concat([{ clau: 'polaritzat', n }]) };
      }
      if (EXIGENTS.indexOf(s.clau) >= 0) {
        exigentDia[dia] = true;
        if (!duraDia[dia]) duraDia[dia] = { suggerida: true };
      }

      return Object.assign({
        dia, esport: s.clau === 'descans' ? null : 'Running', intensitat: INTENSITAT_SUGG[s.clau] || '',
        acceptable: s.clau !== 'descans', tsbPrevist: tsbIni,
      }, s);
    }
  }

  // Minuts previstos d'una carrera (per a la projecció del TSB): l'objectiu, la marca anterior o, si no, la distància
  // al ritme de llindar (és una cota baixa: en distàncies llargues aniràs més lent).
  function minutsCarrera(c, P) {
    const seg = tempsObjectiu(c.objectiu, c.dist) || tempsObjectiu(c.marca, c.dist);
    if (seg) return seg / 60;
    return c.dist > 0 && P.ritmeLlindar ? c.dist * P.ritmeLlindar : 0;
  }

  // Un planificat està fet si eixe dia hi ha un entrenament del mateix grup d'esport
  function planificatFet(p, entrenos, grup) {
    return entrenos.some(e => e.dia === p.dia && grup(e.tipus) === grup(p.esport));
  }

  function proximaCarrera(carreres, hui) {
    const c = carreres.find(x => x.dia >= hui);
    return c ? Object.assign({ dies: diesEntre(hui, c.dia) }, c) : null;
  }

  return { sumarDies, diesEntre, dilluns, diaLocal, mitjana, desviacio, preparar, serieCarrega, estatTsb, activitat, iniciPeriode, repartiment,
           setmanes, proximaCarrera, tempsObjectiu, ritmeNecessari, resultatCarrera, perfilHabits, suggeriments, planificatFet,
           parametres, zonesFc, intensitatFc, intensitatRpe, trimpBanister, rtss, ritmeLlindarRiegel, calibrar, carregues,
           preparacio, diesTaper, plaTaper, projectarTsb, fiabilitatCtl, mediana, consell, CONSELL, ajustarCorbaRpe,
           prediccions, prediccio, resumSetmana };
})();
if (typeof module !== 'undefined') module.exports = Model;
