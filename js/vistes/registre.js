// Formularis per a registrar dades des de l'app (models fiables, 03/12/2026):
//   · benestar: qüestionari del matí tipus Hooper (son, estrès, fatiga, dolor muscular; 1-7)
//   · rpe: esforç percebut d'un entrenament (CR-10 de Foster, 0-10)
//   · params: paràmetres personals (FC màx, FC repòs, LTHR, ritme de llindar) i mètode de zones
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

  // ---------- RPE d'un entrenament ----------
  function rpe(e, x) {
    if (!x) return;
    const TR = T.rpe, sp = Esports.info(x.tipus);
    const quan = [F.diaRelatiu(x.dia, e.hui) + ' ' + F.aLes(x.hora), x.durada ? F.durada(x.durada) : ''].filter(Boolean).join(' · ');
    UI.formulari({
      titol: TR.titol,
      cos: `<p class="rpe-sessio"><span aria-hidden="true">${sp.icona}</span> <b>${F.esc(sp.nom)}</b> · ${F.esc(quan)}</p>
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

  function params(e) {
    const TP = T.params, p = e.dades.params || {}, P = e.P, hui = e.hui;
    const maxE = e.dades.entrenos.filter(x => x.fcMax > 0).reduce((a, b) => (!a || b.fcMax > a.fcMax ? b : a), null);
    const reps = [];
    for (let k = 0; k < 60; k++) { const x = e.dades.diari[Model.sumarDies(hui, -k)]; if (x && x.fcRepos > 0) reps.push(x.fcRepos); }
    const medRep = reps.length >= 21 ? Model.mediana(reps) : null;
    const riegel = Model.ritmeLlindarRiegel(e.dades.carreres, e.dades.entrenos);
    const v = (x) => (x > 0 ? String(x) : '');
    const cos = `<p class="ajuda">${F.esc(TP.intro)}</p>
      <div class="dos-camps">
        <div><label for="pr-max">${F.esc(TP.fcMax)}</label>
          <input type="text" id="pr-max" name="fc_max" inputmode="numeric" autocomplete="off" value="${v(P.fcMax)}"></div>
        <div><label for="pr-rep">${F.esc(TP.fcRepos)}</label>
          <input type="text" id="pr-rep" name="fc_reposo_ref" inputmode="numeric" autocomplete="off" value="${v(P.fcRepos)}"></div>
      </div>
      ${maxE ? `<p class="ajuda">${F.esc(F.t(TP.fcMaxAjuda, { v: F.num(maxE.fcMax), data: F.dataSenseDia(maxE.dia) }))}</p>` : ''}
      <p class="ajuda">${F.esc(medRep ? F.t(TP.fcReposAjuda, { v: F.num(medRep) }) : TP.fcReposSense)}</p>
      <label for="pr-lthr">${F.esc(TP.lthr)}</label>
      <input type="text" id="pr-lthr" name="lthr" inputmode="numeric" autocomplete="off" value="${v(P.lthr)}">
      <p class="ajuda">${F.esc(TP.lthrAjuda)}</p>
      <label for="pr-ritme">${F.esc(TP.ritme)}</label>
      <input type="text" id="pr-ritme" name="ritme" inputmode="text" autocomplete="off" placeholder="${riegel ? F.esc(mmss(riegel.ritme * 60)) : '4:30'}"
        value="${p.ritme_llindar_s > 0 ? mmss(p.ritme_llindar_s) : ''}">
      <p class="ajuda">${F.esc(riegel ? F.t(TP.ritmeRiegel, { nom: riegel.nom, temps: F.temps(riegel.seg), dist: F.num(riegel.dist, 1), r: F.ritme(riegel.ritme) }) : TP.ritmeSense)}</p>
      <fieldset><legend>${F.esc(TP.metode)}</legend>
        <div class="segmentat">${['karvonen', 'lthr'].map(m => `<label><input type="radio" name="metode" value="${m}"${m === P.metodeZones ? ' checked' : ''}><span>${F.esc(TP.metodes[m])}</span></label>`).join('')}</div>
        <p class="ajuda">${F.esc(TP.metodeAjuda)}</p></fieldset>
      <h3 class="sub-h">${F.esc(TP.zones)}</h3><div data-zones></div>`;

    const f = UI.formulari({ titol: TP.titol, cos, enDesar: (form, ctl) => desarParams(form, ctl) });
    const el = f.form.elements, caixa = f.form.querySelector('[data-zones]');
    const llegir = () => {
      const fcMax = Number(el.fc_max.value), fcRepos = Number(el.fc_reposo_ref.value), lthr = Number(el.lthr.value) || null;
      const metode = (f.form.querySelector('input[name="metode"]:checked') || {}).value;
      return { fcMax, fcRepos, lthr, metodeZones: metode === 'lthr' && lthr ? 'lthr' : 'karvonen', metode };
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
      if (!(Number.isInteger(x.fcMax) && x.fcMax >= 150 && x.fcMax <= 230)) { ctl.error(E.fcMax); el.fc_max.focus(); return; }
      if (!(Number.isInteger(x.fcRepos) && x.fcRepos >= 30 && x.fcRepos <= 90)) { ctl.error(E.fcRepos); el.fc_reposo_ref.focus(); return; }
      if (el.lthr.value.trim() && !(Number.isInteger(x.lthr) && x.lthr >= 120 && x.lthr <= 220 && x.lthr < x.fcMax)) { ctl.error(E.lthr); el.lthr.focus(); return; }
      const textRitme = el.ritme.value.trim(), seg = textRitme ? llegirRitme(textRitme) : 0;
      if (seg === null) { ctl.error(E.ritme); el.ritme.focus(); return; }
      if (x.metode === 'lthr' && !x.lthr) { ctl.error(E.metode); return; }
      await enviar(ctl, 'desar_params', { params: {
        fc_max: x.fcMax, fc_reposo_ref: x.fcRepos, lthr: x.lthr || 0, ritme_llindar_s: seg, metode_zones: x.metode || 'karvonen',
      } }, 'params', TP.desat);
    }
  }

  return { benestar, rpe, params };
})();
