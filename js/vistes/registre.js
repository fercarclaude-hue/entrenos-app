// Formularis per a registrar dades des de l'app (models fiables, 03/12/2026):
//   · benestar: qüestionari del matí tipus Hooper (son, estrès, fatiga, dolor muscular; 1-7)
//   · rpe: esforç percebut d'un entrenament (CR-10 de Foster, 0-10)
//   · params: paràmetres personals (FC màx, FC repòs, LTHR, ritme de llindar) i mètode de zones; buit = automàtic
// Els obri la delegació de clics d'app.js ([data-obrir-benestar], [data-rpe-entreno], [data-obrir-params]).
var Registre = (function () {
  const ITEMS = ['son', 'estres', 'fatiga', 'dolor'];

  async function enviar(ctl, accio, dades, clau, textOk) {
    try {
      const r = await Api.cridar(accio, dades);
      ctl.tancar();
      App.substituirTaula(clau, r[clau]);
      App.avisar(textOk);
    } catch (err) {
      if (err.tipus === 'clau') { ctl.tancar(); App.errorApi(err); return; }
      ctl.error(UI.errorDesar(err));
    }
  }

  // ---------- qüestionari del matí ----------
  function benestar(e) {
    const TB = T.benestar, hui = e.hui, ara = e.dades.benestar[hui] || null;
    const fila = (k) => {
      const it = TB.items[k];
      return `<fieldset class="escala7"><legend>${F.esc(it.t)}</legend>
        <div class="segmentat">${[1, 2, 3, 4, 5, 6, 7].map(v => `<label><input type="radio" name="${k}" value="${v}"${ara && ara[k] === v ? ' checked' : ''}><span>${v}</span></label>`).join('')}</div>
        <div class="extrems" aria-hidden="true"><span>${F.esc(it.a)}</span><span>${F.esc(it.b)}</span></div></fieldset>`;
    };
    UI.formulari({
      titol: TB.titol,
      cos: `<p class="ajuda">${F.esc(TB.intro)}</p>` +
        (ara ? `<p class="ajuda ok">${F.esc(F.t(TB.jaFet, { total: ara.total }))}</p>` : '') + ITEMS.map(fila).join(''),
      enDesar: async (form, ctl) => {
        const v = { data: hui };
        for (const k of ITEMS) {
          const x = form.querySelector(`input[name="${k}"]:checked`);
          if (!x) { ctl.error(TB.falta); return; }
          v[k] = Number(x.value);
        }
        await enviar(ctl, 'desar_benestar', { benestar: v }, 'benestar', TB.desat);
      },
    });
  }

  // ---------- detall d'un entrenament: càrrega i fatiga abans / després ----------
  function detallCarrega(x) {
    const TE = T.entreno;
    if (!(x.carrega > 0)) return '';
    const metode = x.fcDescartada ? TE.fcDescartada : x.fcAigua ? TE.fcAigua : x.metode && TE.metodes[x.metode] ? TE.metodes[x.metode] : '';
    const linies = [F.t(TE.detallCarrega, { c: F.num(x.carrega), m: metode ? ' · ' + metode : '' })];
    if (x.atlAbans !== undefined && x.atlDespres !== undefined) {
      linies.push(F.t(TE.detallFatiga, { abans: F.num(x.atlAbans, 1), despres: F.num(x.atlDespres, 1), puja: F.num(x.atlDespres - x.atlAbans, 1) }));
    }
    return `<div class="detall-sessio">${linies.map(l => `<p>${F.esc(l)}</p>`).join('')}</div>`;
  }

  // ---------- RPE d'un entrenament ----------
  function rpe(e, x) {
    if (!x) return;
    const TR = T.rpe, sp = Esports.info(x.tipus);
    const quan = [F.diaRelatiu(x.dia, e.hui) + ' ' + F.aLes(x.hora), x.durada ? F.durada(x.durada) : ''].filter(Boolean).join(' · ');
    UI.formulari({
      titol: TR.titol,
      cos: `<p class="rpe-sessio"><span aria-hidden="true">${sp.icona}</span> <b>${F.esc(sp.nom)}</b> · ${F.esc(quan)}</p>${detallCarrega(x)}
        <fieldset><legend>${F.esc(TR.pregunta)}</legend>
        <div class="llista-rpe">${TR.escala.map((t, v) => `<label><input type="radio" name="rpe" value="${v}"${x.rpe === v ? ' checked' : ''}>
          <span><b>${v}</b>${t ? F.esc(t) : ''}</span></label>`).join('')}</div>
        <p class="ajuda">${F.esc(TR.ajuda)}</p></fieldset>`,
      enDesar: async (form, ctl) => {
        const sel = form.querySelector('input[name="rpe"]:checked');
        if (!sel) { ctl.error(TR.falta); return; }
        await enviar(ctl, 'desar_rpe', { id: x.id, rpe: Number(sel.value) }, 'rpe', TR.desat);
      },
      esborrar: x.rpe !== null && x.rpe !== undefined
        ? { text: TR.esborra, enEsborrar: (ctl) => enviar(ctl, 'desar_rpe', { id: x.id, rpe: '' }, 'rpe', TR.esborrat) } : null,
    });
  }

  // ---------- paràmetres i zones ----------
  const mmss = (seg) => Math.floor(seg / 60) + ':' + String(Math.round(seg % 60)).padStart(2, '0');
  const num = (x) => (x === '' || x === null || x === undefined || isNaN(Number(x)) ? null : Number(x));
  function llegirRitme(text) {
    const m = String(text || '').trim().match(/^(\d{1,2})[:'.,](\d{2})$/);
    if (!m || +m[2] >= 60) return null;
    const s = (+m[1]) * 60 + (+m[2]);
    return s >= 150 && s <= 600 ? s : null;
  }

  function taulaZones(P) {
    const TP = T.params, rangs = P.metodeZones === 'lthr' ? TP.rangsLthr : TP.rangsKarvonen;
    return `<table class="taula"><thead><tr><th>${F.esc(TP.colZona)}</th><th>${F.esc(TP.colFc)}</th><th></th></tr></thead><tbody>` +
      P.zones.map((z, i) => `<tr><td>Z${z.z}</td><td>${z.min === null ? '< ' + (P.zones[1].min) : z.min + '–' + z.max}</td>` +
        `<td class="muted">${F.esc(rangs[i])}</td></tr>`).join('') + '</tbody></table>';
  }

  // Un camp buit = automàtic (es guarda 0): l'app el calcula amb les teues dades cada vegada que n'arriben de noves.
  function params(e) {
    const TP = T.params, p = e.dades.params || {}, P = e.P, hui = e.hui;
    // Valors automàtics (els que hi hauria amb tots els camps buits), per a l'ajuda i per a les zones en directe
    const A = Model.parametres({}, e.dades.carreres, e.dades.entrenos, e.dades.diari, hui), FA = A.fonts;
    const riegel = Model.ritmeLlindarRiegel(e.dades.carreres, e.dades.entrenos);
    const v = (x) => (num(x) > 0 ? String(num(x)) : '');
    const ajudaMax = FA.fcMax.tipus === 'auto' && FA.fcMax.tope
      ? F.t(TP.fcMaxTope, { tope: FA.fcMax.tope, calc: FA.fcMax.calculat, data: F.dataSenseDia(FA.fcMax.dia) })
      : FA.fcMax.tipus === 'auto'
      ? F.t(TP.fcMaxAuto, { v: FA.fcMax.valor, data: F.dataSenseDia(FA.fcMax.dia), max: FA.fcMax.primera, dataMax: F.dataSenseDia(FA.fcMax.diaPrimera) })
      : F.t(TP.fcMaxSense, { v: A.fcMax });
    const ajudaRep = FA.fcRepos.tipus === 'auto' ? F.t(TP.fcReposAuto, { v: FA.fcRepos.valor, n: FA.fcRepos.n }) : F.t(TP.fcReposSense, { v: A.fcRepos });
    const ajudaLthr = FA.lthr.tipus === 'auto'
      ? F.t(TP.lthrAuto, { v: FA.lthr.valor, nom: FA.lthr.nom, data: F.dataSenseDia(FA.lthr.dia), min: F.num(FA.lthr.durada) })
      : TP.lthrSense;
    const placeholder = (x) => (x ? String(x) : '');
    const cos = `<p class="ajuda">${F.esc(TP.intro)}</p>
      <div class="dos-camps">
        <div><label for="pr-max">${F.esc(TP.fcMax)}</label>
          <input type="text" id="pr-max" name="fc_max" inputmode="numeric" autocomplete="off" value="${v(p.fc_max)}" placeholder="${placeholder(A.fcMax)}"></div>
        <div><label for="pr-rep">${F.esc(TP.fcRepos)}</label>
          <input type="text" id="pr-rep" name="fc_reposo_ref" inputmode="numeric" autocomplete="off" value="${v(p.fc_reposo_ref)}" placeholder="${placeholder(A.fcRepos)}"></div>
      </div>
      <p class="ajuda">${F.esc(ajudaMax)}${P.fonts.fcMax.tipus === 'manual' ? ' ' + F.esc(TP.araManual) : ''}</p>
      <p class="ajuda">${F.esc(ajudaRep)}${P.fonts.fcRepos.tipus === 'manual' ? ' ' + F.esc(TP.araManual) : ''}</p>
      <label for="pr-lthr">${F.esc(TP.lthr)}</label>
      <input type="text" id="pr-lthr" name="lthr" inputmode="numeric" autocomplete="off" value="${v(p.lthr)}" placeholder="${placeholder(A.lthr)}">
      <p class="ajuda">${F.esc(ajudaLthr)}${P.fonts.lthr.tipus === 'manual' ? ' ' + F.esc(TP.araManual) : ''}</p>
      <label for="pr-ritme">${F.esc(TP.ritme)}</label>
      <input type="text" id="pr-ritme" name="ritme" inputmode="text" autocomplete="off" placeholder="${riegel ? F.esc(mmss(riegel.ritme * 60)) : '4:30'}"
        value="${p.ritme_llindar_s > 0 ? mmss(p.ritme_llindar_s) : ''}">
      <p class="ajuda">${F.esc(riegel ? F.t(TP.ritmeRiegel, { nom: riegel.nom, temps: F.temps(riegel.seg), dist: F.num(riegel.dist, 1), r: F.ritme(riegel.ritme) }) : TP.ritmeSense)}</p>
      <label for="pr-aigua">${F.esc(TP.ajustAigua)}</label>
      <input type="text" id="pr-aigua" name="ajust_fc_natacio" inputmode="numeric" autocomplete="off" placeholder="12"
        value="${p.ajust_fc_natacio !== undefined && p.ajust_fc_natacio !== '' && p.ajust_fc_natacio !== null ? F.esc(String(p.ajust_fc_natacio)) : ''}">
      <p class="ajuda">${F.esc(TP.ajustAiguaAjuda)}</p>
      <fieldset><legend>${F.esc(TP.metode)}</legend>
        <div class="segmentat">${['karvonen', 'lthr'].map(m => `<label><input type="radio" name="metode" value="${m}"${m === P.metodeZones ? ' checked' : ''}><span>${F.esc(TP.metodes[m])}</span></label>`).join('')}</div>
        <p class="ajuda">${F.esc(TP.metodeAjuda)}</p></fieldset>
      <h3 class="sub-h">${F.esc(TP.zones)}</h3><div data-zones></div>`;

    const f = UI.formulari({ titol: TP.titol, cos, enDesar: (form, ctl) => desarParams(form, ctl) });
    const el = f.form.elements, caixa = f.form.querySelector('[data-zones]');
    // Cada camp: el número escrit (manual) o, si està buit, el valor automàtic
    const camp = (nom, auto) => { const t = el[nom].value.trim(); return t ? { manual: true, valor: Number(t) } : { manual: false, valor: auto }; };
    const llegir = () => {
      const max = camp('fc_max', A.fcMax), rep = camp('fc_reposo_ref', A.fcRepos), lt = camp('lthr', A.lthr);
      const metode = (f.form.querySelector('input[name="metode"]:checked') || {}).value;
      return { max, rep, lt, fcMax: max.valor, fcRepos: rep.valor, lthr: lt.valor || null,
        metodeZones: metode === 'lthr' && lt.valor ? 'lthr' : 'karvonen', metode };
    };
    const pintar = () => {
      const x = llegir();
      if (!(x.fcMax >= 150 && x.fcMax <= 230 && x.fcRepos >= 30 && x.fcRepos <= 90)) { caixa.innerHTML = ''; return; }
      if (x.metodeZones === 'lthr' && !(x.lthr >= 120 && x.lthr < x.fcMax)) x.metodeZones = 'karvonen';
      caixa.innerHTML = taulaZones(Object.assign(x, { zones: Model.zonesFc(x) }));
    };
    f.form.addEventListener('input', pintar);
    f.form.addEventListener('change', pintar);
    pintar();

    async function desarParams(form, ctl) {
      const x = llegir(), E = TP.errors;
      if (x.max.manual && !(Number.isInteger(x.fcMax) && x.fcMax >= 150 && x.fcMax <= 230)) { ctl.error(E.fcMax); el.fc_max.focus(); return; }
      if (x.rep.manual && !(Number.isInteger(x.fcRepos) && x.fcRepos >= 30 && x.fcRepos <= 90)) { ctl.error(E.fcRepos); el.fc_reposo_ref.focus(); return; }
      if (x.lt.manual && !(Number.isInteger(x.lthr) && x.lthr >= 120 && x.lthr <= 220 && x.lthr < x.fcMax)) { ctl.error(E.lthr); el.lthr.focus(); return; }
      const textRitme = el.ritme.value.trim(), seg = textRitme ? llegirRitme(textRitme) : 0;
      if (seg === null) { ctl.error(E.ritme); el.ritme.focus(); return; }
      if (x.metode === 'lthr' && !x.lthr) { ctl.error(E.metode); return; }
      const textAigua = el.ajust_fc_natacio.value.trim(), aigua = textAigua === '' ? 12 : Number(textAigua);
      if (!(Number.isInteger(aigua) && aigua >= 0 && aigua <= 25)) { ctl.error(E.ajustAigua); el.ajust_fc_natacio.focus(); return; }
      await enviar(ctl, 'desar_params', { params: {
        fc_max: x.max.manual ? x.fcMax : 0, fc_reposo_ref: x.rep.manual ? x.fcRepos : 0, lthr: x.lt.manual ? x.lthr : 0,
        ritme_llindar_s: seg, metode_zones: x.metode || 'karvonen', ajust_fc_natacio: aigua,
      } }, 'params', TP.desat);
    }
  }

  return { benestar, rpe, params };
})();
