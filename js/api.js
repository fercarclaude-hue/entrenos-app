// Comunicació amb Apps Script. La configuració (identificador de l'API + clau) es guarda en
// aquest dispositiu (localStorage) quan s'apega el codi de vinculació; no està al codi públic.
// En proves al portàtil (localhost) es crida a /api, i el servidor de proves hi afig la clau.
var Api = (function () {
  const CLAU_CFG = 'entrenaments.cfg';
  const CLAU_DADES = 'entrenaments.dades';
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

  function config() {
    if (local) return { local: true };
    try { return JSON.parse(localStorage.getItem(CLAU_CFG)) || null; } catch (e) { return null; }
  }
  function desarConfig(cfg) { localStorage.setItem(CLAU_CFG, JSON.stringify(cfg)); }
  function oblidar() { localStorage.removeItem(CLAU_CFG); localStorage.removeItem(CLAU_DADES); }

  // Codi de vinculació: base64url de {"a": id de l'API, "k": clau}
  function llegirCodi(codi) {
    try {
      const b64 = String(codi).trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
      const o = JSON.parse(atob(b64 + '==='.slice((b64.length + 3) % 4)));
      if (!/^AKfy[\w-]{20,}$/.test(o.a) || !/^[0-9a-f]{40,}$/.test(o.k)) return null;
      return { api: o.a, clau: o.k };
    } catch (e) { return null; }
  }

  class ErrorApi extends Error {
    constructor(missatge, tipus) { super(missatge); this.tipus = tipus; }
  }

  // ms: temps màxim d'espera (45 s per defecte; el xat en necessita més)
  async function cridar(accio, extra, cfg, ms) {
    cfg = cfg || config();
    if (!cfg) throw new ErrorApi('sense configuració', 'config');
    const url = cfg.local ? '/api' : 'https://script.google.com/macros/s/' + cfg.api + '/exec';
    const cos = Object.assign({ accio: accio }, extra || {});
    if (!cfg.local) cos.clau = cfg.clau;
    const ctrl = new AbortController();
    const temps = setTimeout(() => ctrl.abort(), ms || 45000);
    let r;
    try {
      // text/plain: així el navegador no fa la consulta prèvia CORS, que Apps Script no admet
      r = await fetch(url, { method: 'POST', body: JSON.stringify(cos), redirect: 'follow',
                             headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: ctrl.signal });
    } catch (e) {
      throw new ErrorApi(e.name === 'AbortError' ? 'temps esgotat' : 'xarxa', e.name === 'AbortError' ? 'temps' : 'xarxa');
    } finally {
      clearTimeout(temps);
    }
    let j;
    try { j = await r.json(); } catch (e) { throw new ErrorApi('resposta no vàlida (HTTP ' + r.status + ')', 'servidor'); }
    if (!j.ok) {
      const err = new ErrorApi(j.error || 'error', j.codi === 401 ? 'clau' : 'servidor');
      err.detall = j.detall || '';
      throw err;
    }
    return j;
  }

  // Dades: primer les guardades (per a obrir a l'instant i sense connexió), després les noves.
  function dadesGuardades() {
    try { return JSON.parse(localStorage.getItem(CLAU_DADES)) || null; } catch (e) { return null; }
  }
  function desarDades(j) {
    const paquet = { rebut: new Date().toISOString(), dades: j };
    try { localStorage.setItem(CLAU_DADES, JSON.stringify(paquet)); } catch (e) { /* sense espai: es continua */ }
    return paquet;
  }
  async function dadesNoves() { return desarDades(await cridar('dades')); }
  // Després d'un canvi fet des de l'app (p. ej. una carrera nova): es guarda el paquet modificat
  function desarPaquet(p) {
    try { localStorage.setItem(CLAU_DADES, JSON.stringify(p)); } catch (e) { /* sense espai: es continua */ }
  }

  return { local, config, desarConfig, oblidar, llegirCodi, cridar, dadesGuardades, desarDades, desarPaquet, dadesNoves, ErrorApi };
})();
