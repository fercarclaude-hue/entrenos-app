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

  // ---------- índex integral de fatiga ----------
  // Cada factor es compara amb la línia base PRÒPIA: z = (valor recent − mitjana base) / desviació base,
  // amb el signe girat perquè positiu = més fatiga, i retallat a ±3. L'índex del dia és la mitjana
  // ponderada dels factors amb dades. Pesos: decisió raonada segons l'evidència (VFC i càrrega, la més
  // sòlida; passos, respiració i temperatura, la més feble), no un model validat: per això es mostra cada factor.
  //   finestra: dies del valor recent (acaba el dia D menys 'desfas'); base: dies de la línia base just abans;
  //   minSd: desviació mínima perquè un període molt estable no exagere les diferències.
  const FACTORS_FATIGA = [
    { clau: 'vfc', pes: 0.30, sentit: -1, finestra: 7, base: 28, ln: true, minSd: 0.05, camp: x => x.vfc },
    { clau: 'carrega', pes: 0.25, sentit: +1, finestra: 1, base: 42, minSd: 5 },
    { clau: 'fcRepos', pes: 0.20, sentit: +1, finestra: 7, base: 28, minSd: 1, camp: x => x.fcRepos },
    { clau: 'son', pes: 0.15, sentit: -1, finestra: 3, base: 28, minSd: 0.25, camp: x => x.son },
    { clau: 'sonReparador', pes: 0.05, sentit: -1, finestra: 3, base: 28, minSd: 0.15,
      camp: x => (x.sonProfund !== null || x.sonRem !== null ? (x.sonProfund || 0) + (x.sonRem || 0) : null) },
    // els passos de hui encara no estan complets: compten els 3 dies anteriors
    { clau: 'passos', pes: 0.05, sentit: +1, finestra: 3, base: 28, desfas: 1, minSd: 1000, camp: x => x.passosFora },
    { clau: 'freqResp', pes: 0.025, sentit: +1, finestra: 1, base: 28, minSd: 0.3, camp: x => x.freqResp },
    { clau: 'tempCanell', pes: 0.025, sentit: +1, finestra: 1, base: 28, minSd: 0.15, camp: x => x.tempCanell },
  ];
  const ESSENCIALS = ['vfc', 'fcRepos']; // sense cap d'estos dos no es calcula l'índex

  function estatFatiga(index) {
    if (index === null || index === undefined) return null;
    if (index < -0.5) return 'recuperat';
    if (index <= 0.5) return 'normal';
    if (index <= 1) return 'moderada';
    return 'alta';
  }

  // serie: la de serieCarrega (per a la càrrega: ATL a l'inici del dia). Torna un element per dia.
  function fatiga(diari, serie, fins, nDies) {
    const atl = {};
    serie.forEach(s => { atl[s.dia] = s.atl0; });
    const llegir = (f, dia) => {
      if (f.clau === 'carrega') return atl[dia] === undefined ? null : atl[dia];
      const x = diari[dia];
      const v = x ? f.camp(x) : null;
      return v === null || v === undefined || !(v > 0) ? null : (f.ln ? Math.log(v) : v);
    };
    const valors = (f, ini, fi) => {
      const a = [];
      for (let d = ini; d <= fi; d = sumarDies(d, 1)) { const v = llegir(f, d); if (v !== null) a.push(v); }
      return a;
    };
    const out = [];
    for (let k = nDies - 1; k >= 0; k--) {
      const dia = sumarDies(fins, -k);
      const factors = FACTORS_FATIGA.map(f => {
        const fi = sumarDies(dia, -(f.desfas || 0));
        const ini = sumarDies(fi, -(f.finestra - 1));
        const actuals = valors(f, ini, fi);
        const bases = valors(f, sumarDies(ini, -f.base), sumarDies(ini, -1));
        const r = { clau: f.clau, pes: f.pes, valor: null, base: null, z: null, disponible: false };
        if (actuals.length < Math.max(1, Math.ceil(f.finestra / 2)) || bases.length < Math.min(10, f.base)) return r;
        const v = mitjana(actuals), m = mitjana(bases);
        const sd = Math.max(desviacio(bases), f.clau === 'carrega' ? Math.max(f.minSd, 0.1 * m) : f.minSd);
        r.valor = f.ln ? Math.exp(v) : v;
        r.base = f.ln ? Math.exp(m) : m;
        r.z = Math.max(-3, Math.min(3, f.sentit * (v - m) / sd));
        r.disponible = true;
        return r;
      });
      const disp = factors.filter(f => f.disponible);
      const pesTotal = disp.reduce((s, f) => s + f.pes, 0);
      const valid = disp.some(f => ESSENCIALS.indexOf(f.clau) >= 0) && pesTotal >= 0.4;
      const index = valid ? disp.reduce((s, f) => s + f.pes * f.z, 0) / pesTotal : null;
      factors.forEach(f => { f.contribucio = valid && f.disponible ? f.pes * f.z / pesTotal : null; });
      out.push({ dia, index, estat: estatFatiga(index), cobertura: pesTotal, factors });
    }
    return out;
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

  function proximaCarrera(carreres, hui) {
    const c = carreres.find(x => x.dia >= hui);
    return c ? Object.assign({ dies: diesEntre(hui, c.dia) }, c) : null;
  }

  return { sumarDies, diesEntre, dilluns, diaLocal, mitjana, desviacio, preparar, serieCarrega, estatTsb, activitat, iniciPeriode, repartiment, fatiga, estatFatiga,
           setmanes, proximaCarrera, tempsObjectiu, ritmeNecessari, resultatCarrera };
})();
if (typeof module !== 'undefined') module.exports = Model;
