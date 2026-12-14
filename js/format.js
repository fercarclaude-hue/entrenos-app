// Format de números, dates i durades en valencià. Usa els textos de textos.js (T).
var F = (function () {
  const cacheNf = {};
  function nf(min, max) {
    const k = min + '|' + max;
    if (!cacheNf[k]) cacheNf[k] = new Intl.NumberFormat('ca-ES', { minimumFractionDigits: min, maximumFractionDigits: max });
    return cacheNf[k];
  }
  // num(12.345, 1) -> "12,3"; null -> "—"
  function num(v, dec) {
    if (v === null || v === undefined || !isFinite(v)) return T.app.sense;
    return nf(0, dec || 0).format(v);
  }
  function fix(v, dec) {
    if (v === null || v === undefined || !isFinite(v)) return T.app.sense;
    return nf(dec, dec).format(v);
  }
  function signe(v, dec) {
    if (v === null || v === undefined || !isFinite(v)) return T.app.sense;
    const r = Number(v.toFixed(dec || 0));
    return (r > 0 ? '+' : r < 0 ? '−' : '') + num(Math.abs(r), dec);
  }
  // Omple {buits} d'una plantilla.
  function t(plantilla, vars) {
    return String(plantilla).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] !== undefined ? vars[k] : m));
  }
  function plural(obj, n) { return n === 1 ? obj.u : t(obj.n, { n: n }); }

  // 'yyyy-mm-dd' -> Date a migjanit UTC (per a fer aritmètica de dies sense problemes d'horari d'estiu)
  function d(dia) { return new Date(dia + 'T00:00:00Z'); }
  function deMes(i) { const m = T.dates.mesos[i]; return /^[aeiouàèéíòóú]/i.test(m) ? "d'" + m : 'de ' + m; }

  // "dijous, 3 de desembre"
  function dataLlarga(dia) {
    const x = d(dia);
    return T.dates.dies[x.getUTCDay()] + ', ' + x.getUTCDate() + ' ' + deMes(x.getUTCMonth());
  }
  // "3 de desembre"
  function dataSenseDia(dia) { const x = d(dia); return x.getUTCDate() + ' ' + deMes(x.getUTCMonth()); }
  // "dj. 3 des."
  function dataCurta(dia) {
    const x = d(dia);
    return T.dates.diesCurts[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + T.dates.mesosCurts[x.getUTCMonth()];
  }
  // "3/12"
  function dataMinima(dia) { const x = d(dia); return x.getUTCDate() + '/' + (x.getUTCMonth() + 1); }
  // "hui", "ahir" o "dl. 1 des."
  function diaRelatiu(dia, hui) {
    if (dia === hui) return T.dates.hui;
    if (dia === Model.sumarDies(hui, -1)) return T.dates.ahir;
    if (dia === Model.sumarDies(hui, 1)) return T.dates.dema;
    return dataCurta(dia);
  }
  function aLes(hhmm) {
    const h = Number(hhmm.slice(0, 2));
    return (h === 1 ? 'a la ' : 'a les ') + h + ':' + hhmm.slice(3, 5);
  }
  // Data-hora ISO -> "hui a les 14:05", "fa 5 min", "ahir a les 9:30"
  function quan(iso, ara) {
    if (!iso) return T.app.sense;
    const x = new Date(iso);
    if (isNaN(x)) return String(iso);
    ara = ara || new Date();
    const min = Math.round((ara - x) / 60000);
    if (min >= 0 && min < 60) return t(T.dates.faMinuts, { n: Math.max(1, min) });
    const dia = Model.diaLocal(x);
    const hhmm = String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0');
    return diaRelatiu(dia, Model.diaLocal(ara)) + ' ' + aLes(hhmm);
  }
  // 75.4 -> "1 h 15"; 42 -> "42 min"
  function durada(min) {
    if (!(min > 0)) return T.app.sense;
    const m = Math.round(min);
    return m >= 60 ? Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0') : m + ' min';
  }
  // 5.2 (min/km) -> "5:12 /km"
  // Segons → «1:44:30» o «25:30»
  function rellotge(seg) {
    const s = Math.round(seg), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    const dd = (x) => String(x).padStart(2, '0');
    return h ? h + ':' + dd(m) + ':' + dd(r) : m + ':' + dd(r);
  }
  function ritme(minKm) {
    if (!(minKm > 0)) return T.app.sense;
    const s = Math.round(minKm * 60);
    return t(T.entreno.perKm, { r: Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') });
  }
  // 6390 (s) -> "1:46:30"; 2700 -> "45:00"
  function temps(seg) {
    if (!(seg > 0)) return T.app.sense;
    const s = Math.round(seg), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0');
    return h ? h + ':' + String(m).padStart(2, '0') + ':' + x : m + ':' + x;
  }
  function hores(h) {
    if (!(h > 0)) return T.app.sense;
    const m = Math.round(h * 60);
    return Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
  }
  // "del 24 de novembre al 30 de novembre", "de l'1 al 7 de desembre"
  function rangSetmana(ini, fi) {
    const a = d(ini), b = d(fi);
    const de = (n) => (n === 1 || n === 11 ? "de l'" : 'del ');
    const al = (n) => (n === 1 || n === 11 ? "a l'" : 'al ');
    const v = { de: de(a.getUTCDate()), d1: a.getUTCDate(), a: al(b.getUTCDate()), d2: b.getUTCDate() };
    if (a.getUTCMonth() === b.getUTCMonth()) return t(T.dates.setmanaRang.mateixMes, Object.assign(v, { mes: deMes(b.getUTCMonth()) }));
    return t(T.dates.setmanaRang.mesosDiferents, Object.assign(v, { mes1: deMes(a.getUTCMonth()), mes2: deMes(b.getUTCMonth()) }));
  }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  return { rellotge, num, fix, signe, t, plural, dataLlarga, dataSenseDia, dataCurta, dataMinima, diaRelatiu, quan,
           durada, ritme, temps, hores, esc, aLes, rangSetmana };
})();
if (typeof module !== 'undefined') module.exports = F;
