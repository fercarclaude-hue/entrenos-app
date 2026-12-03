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
        nom: String(c.nombre || ''), dia: String(c.fecha).slice(0, 10), dist: num(c.distancia_km),
        objectiu: String(c.objetivo || ''), prioritat: String(c.prioridad || ''), marca: String(c.marca_anterior || ''),
      }))
      .sort((a, b) => (a.dia < b.dia ? -1 : 1));

    return { entrenos, diari, carreres, params: raw.params || {}, sync: raw.sync || {}, generat: raw.generat || null };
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
    const out = [];
    let ctl = 0, atl = 0, ea = 0, ec = 0, i = 0;
    for (let dia = dies[0]; dia <= fins; dia = sumarDies(dia, 1), i++) {
      const t = perDia[dia] || 0;
      const ctl0 = ctl, atl0 = atl;
      ctl += (t - ctl) * kC;
      atl += (t - atl) * kA;
      ea = lA * t + (1 - lA) * ea;
      ec = lC * t + (1 - lC) * ec;
      out.push({ dia, trimp: t, ctl0, atl0, tsb: ctl0 - atl0, ctl, atl, acwr: i >= 27 && ec > 0 ? ea / ec : null });
    }
    return out;
  }

  function estatTsb(tsb) {
    if (tsb === null || tsb === undefined) return null;
    if (tsb > 5) return 'fresc';
    if (tsb >= -10) return 'equilibrat';
    if (tsb >= -30) return 'carregat';
    return 'moltCarregat';
  }

  // ---------- marcadors de recuperació contra la línia base pròpia ----------
  // opcions: finestra (dies de la mitjana actual), base (dies de la línia base, just abans de la finestra),
  //          ln (usar logaritme, per a la VFC), sentit (+1: més alt és pitjor; −1: més baix és pitjor)
  function marcador(diari, camp, hui, o) {
    const finestra = o.finestra || 7, base = o.base || 28;
    // L'últim dia amb dada (com a molt 3 dies arrere) marca el final de la finestra
    let fi = null;
    for (let k = 0; k <= 3; k++) {
      const dia = sumarDies(hui, -k);
      if (diari[dia] && diari[dia][camp] !== null && diari[dia][camp] !== undefined) { fi = dia; break; }
    }
    if (!fi) return { estat: 'senseDades' };
    const valors = (ini, fin) => {
      const a = [];
      for (let dia = ini; dia <= fin; dia = sumarDies(dia, 1)) {
        const v = diari[dia] ? diari[dia][camp] : null;
        if (v !== null && v !== undefined && v > 0) a.push(o.ln ? Math.log(v) : v);
      }
      return a;
    };
    const ini = sumarDies(fi, -(finestra - 1));
    const actuals = valors(ini, fi);
    const bases = valors(sumarDies(ini, -base), sumarDies(ini, -1));
    const minActual = Math.min(finestra, 3);
    if (actuals.length < minActual || bases.length < Math.min(10, base)) {
      return { estat: 'senseDades', dia: fi };
    }
    const v = mitjana(actuals), m = mitjana(bases), sd = desviacio(bases);
    const z = sd > 0 ? (v - m) / sd : 0;
    const dolent = z * (o.sentit || 1);
    return {
      dia: fi,
      valor: o.ln ? Math.exp(v) : v,
      base: o.ln ? Math.exp(m) : m,
      z: z,
      estat: dolent > 0.5 ? 'pitjor' : dolent < -0.5 ? 'millor' : 'normal',
      n: actuals.length,
    };
  }

  function recuperacio(diari, hui) {
    return {
      vfc: marcador(diari, 'vfc', hui, { finestra: 7, base: 28, ln: true, sentit: -1 }),
      fcRepos: marcador(diari, 'fcRepos', hui, { finestra: 7, base: 28, sentit: +1 }),
      son: marcador(diari, 'son', hui, { finestra: 1, base: 28, sentit: -1 }),
      freqResp: marcador(diari, 'freqResp', hui, { finestra: 1, base: 28, sentit: +1 }),
      tempCanell: marcador(diari, 'tempCanell', hui, { finestra: 1, base: 28, sentit: +1 }),
    };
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

  function proximaCarrera(carreres, hui) {
    const c = carreres.find(x => x.dia >= hui);
    return c ? Object.assign({ dies: diesEntre(hui, c.dia) }, c) : null;
  }

  return { sumarDies, diesEntre, dilluns, diaLocal, mitjana, desviacio, preparar, serieCarrega, estatTsb, activitat, iniciPeriode, repartiment,
           marcador, recuperacio, setmanes, proximaCarrera };
})();
if (typeof module !== 'undefined') module.exports = Model;
