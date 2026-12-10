// Gràfiques SVG pròpies (sense biblioteques: funcionen sense connexió).
// Regles: línies de 2 px, barres amb 2 px de separació i cantonada de 4 px, quadrícula discreta,
// llegenda + etiqueta directa, i un indicador amb el detall en tocar o passar per damunt.
var G = (function () {
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs, pare) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) e.setAttribute(k, attrs[k]);
    if (pare) pare.appendChild(e);
    return e;
  }
  function divisions(min, max, n) {
    if (min === max) { max = min + 1; }
    const pas0 = (max - min) / n;
    const mag = Math.pow(10, Math.floor(Math.log10(pas0)));
    const pas = [1, 2, 2.5, 5, 10].map(m => m * mag).find(p => p >= pas0) || pas0;
    const ini = Math.floor(min / pas) * pas, fi = Math.ceil(max / pas) * pas;
    const t = [];
    for (let v = ini; v <= fi + pas / 2; v += pas) t.push(Math.round(v * 1e6) / 1e6);
    return t;
  }

  // Marc comú: svg + escala Y + quadrícula. Torna {svg, x0, x1, y, alt, ample}
  function marc(cont, o, minV, maxV) {
    cont.innerHTML = '';
    cont.classList.add('grafic');
    const ample = Math.max(260, cont.clientWidth || 320);
    const alt = o.alt || 180;
    const esq = 34, dre = o.dreta || 10, dalt = 8, baix = 22;
    const ticks = divisions(minV, maxV, 4);
    const yMin = ticks[0], yMax = ticks[ticks.length - 1];
    const y = (v) => dalt + (alt - dalt - baix) * (1 - (v - yMin) / (yMax - yMin || 1));
    const svg = el('svg', { viewBox: `0 0 ${ample} ${alt}`, width: '100%', height: alt, role: 'img',
                            'aria-label': o.descripcio || '' }, cont);
    ticks.forEach(v => {
      el('line', { x1: esq, x2: ample - dre, y1: y(v), y2: y(v), class: v === 0 && yMin < 0 ? 'g-zero' : 'g-grid' }, svg);
      const t = el('text', { x: esq - 6, y: y(v) + 4, class: 'g-eix', 'text-anchor': 'end' }, svg);
      t.textContent = (o.formatEix || o.format || String)(v);
    });
    return { svg, x0: esq, x1: ample - dre, y, alt, ample, baix, yMin, yMax };
  }

  function etiquetesX(m, etiquetes, xs, format) {
    const n = etiquetes.length;
    const quantes = Math.min(n, Math.max(2, Math.floor((m.x1 - m.x0) / 70)));
    const usats = new Set();
    for (let k = 0; k < quantes; k++) usats.add(Math.round(k * (n - 1) / (quantes - 1 || 1)));
    usats.forEach(i => {
      const t = el('text', { x: xs(i), y: m.alt - 6, class: 'g-eix',
        'text-anchor': i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle' }, m.svg);
      t.textContent = format(etiquetes[i]);
    });
  }

  // Indicador (tooltip) en HTML dins del contenidor
  function indicador(cont) {
    let tip = cont.querySelector('.g-tip');
    if (!tip) { tip = document.createElement('div'); tip.className = 'g-tip'; tip.hidden = true; cont.appendChild(tip); }
    return tip;
  }
  function posarIndicador(cont, tip, x, html) {
    tip.innerHTML = html;
    tip.hidden = false;
    const w = tip.offsetWidth, ample = cont.clientWidth;
    tip.style.left = Math.max(0, Math.min(ample - w, x - w / 2)) + 'px';
  }
  function capa(m, n, xs, alMoure, alEixir) {
    const r = el('rect', { x: m.x0, y: 0, width: m.x1 - m.x0, height: m.alt - m.baix, class: 'g-capa' }, m.svg);
    const idx = (ev) => {
      const box = m.svg.getBoundingClientRect();
      const px = (ev.clientX - box.left) * (m.ample / box.width);
      let millor = 0, dist = Infinity;
      for (let i = 0; i < n; i++) { const dd = Math.abs(xs(i) - px); if (dd < dist) { dist = dd; millor = i; } }
      return millor;
    };
    r.addEventListener('pointermove', ev => alMoure(idx(ev)));
    r.addEventListener('pointerdown', ev => alMoure(idx(ev)));
    r.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') alEixir(); });
  }

  // ---- Línies temporals ----
  // o: {etiquetes, series:[{nom, color, valors}], format, formatX, alt, areaDivergent, etiquetaDirecta, tooltip(i)}
  function linies(cont, o) {
    const tots = [];
    o.series.forEach(s => s.valors.forEach(v => { if (v !== null && isFinite(v)) tots.push(v); }));
    if (!tots.length) { cont.innerHTML = '<p class="buit-petit">' + F.esc(T.app.sense) + '</p>'; return; }
    let minV = Math.min.apply(null, tots), maxV = Math.max.apply(null, tots);
    if (o.ambZero) { minV = Math.min(0, minV); maxV = Math.max(0, maxV); }
    const directa = o.etiquetaDirecta !== false && o.series.length <= 4;
    const m = marc(cont, Object.assign({ dreta: directa ? 56 : 10 }, o), minV, maxV);
    const n = o.etiquetes.length;
    const xs = (i) => m.x0 + (m.x1 - m.x0) * (n === 1 ? 0.5 : i / (n - 1));

    if (o.areaDivergent) {
      // Àrea respecte a zero: blau per damunt (fresc), roig per davall (carregat).
      // areaInvertida: al revés (per a la fatiga, on per damunt de zero és pitjor).
      const s = o.series[0];
      const id = 'c' + Math.random().toString(36).slice(2, 8);
      const defs = el('defs', {}, m.svg);
      const cpD = el('clipPath', { id: id + 'd' }, defs);
      el('rect', { x: m.x0, y: 0, width: m.x1 - m.x0, height: m.y(0) }, cpD);
      const cpB = el('clipPath', { id: id + 'b' }, defs);
      el('rect', { x: m.x0, y: m.y(0), width: m.x1 - m.x0, height: m.alt }, cpB);
      let dA = '';
      s.valors.forEach((v, i) => { if (v !== null) dA += (dA ? 'L' : 'M') + xs(i).toFixed(1) + ' ' + m.y(v).toFixed(1); });
      dA += 'L' + xs(n - 1).toFixed(1) + ' ' + m.y(0) + 'L' + xs(0).toFixed(1) + ' ' + m.y(0) + 'Z';
      const [dalt, baix] = o.areaInvertida ? ['g-area-neg', 'g-area-pos'] : ['g-area-pos', 'g-area-neg'];
      el('path', { d: dA, class: dalt, 'clip-path': `url(#${id}d)` }, m.svg);
      el('path', { d: dA, class: baix, 'clip-path': `url(#${id}b)` }, m.svg);
    }

    o.series.forEach(s => {
      let dd = '', obert = false;
      s.valors.forEach((v, i) => {
        if (v === null || !isFinite(v)) { obert = false; return; }
        dd += (obert ? 'L' : 'M') + xs(i).toFixed(1) + ' ' + m.y(v).toFixed(1);
        obert = true;
      });
      el('path', { d: dd, class: 'g-linia', style: `stroke:${s.color}` }, m.svg);
    });

    // marcarUltim: [índexs de sèrie] → punt fix a l'últim valor (p. ex. la fatiga de hui)
    (o.marcarUltim || []).forEach(k => {
      const s = o.series[k];
      if (!s) return;
      let i = s.valors.length - 1;
      while (i >= 0 && (s.valors[i] === null || !isFinite(s.valors[i]))) i--;
      if (i >= 0) el('circle', { cx: xs(i), cy: m.y(s.valors[i]), r: 5, class: 'g-punt-fix', style: `fill:${s.color}` }, m.svg);
    });

    if (directa) {
      const etis = o.series.map(s => {
        let i = s.valors.length - 1;
        while (i >= 0 && (s.valors[i] === null || !isFinite(s.valors[i]))) i--;
        return { s, y: i >= 0 ? m.y(s.valors[i]) : null };
      }).filter(e => e.y !== null).sort((a, b) => a.y - b.y);
      for (let k = 1; k < etis.length; k++) if (etis[k].y - etis[k - 1].y < 14) etis[k].y = etis[k - 1].y + 14;
      etis.forEach(e => {
        const t = el('text', { x: m.x1 + 6, y: e.y + 4, class: 'g-directa' }, m.svg);
        t.textContent = e.s.nom;
      });
    }
    etiquetesX(m, o.etiquetes, xs, o.formatX || String);

    // Indicador
    const tip = indicador(cont);
    const guia = el('line', { y1: 0, y2: m.alt - m.baix, class: 'g-guia', visibility: 'hidden' }, m.svg);
    const punts = o.series.map(s => el('circle', { r: 4, class: 'g-punt', style: `fill:${s.color}`, visibility: 'hidden' }, m.svg));
    capa(m, n, xs, (i) => {
      guia.setAttribute('x1', xs(i)); guia.setAttribute('x2', xs(i)); guia.setAttribute('visibility', 'visible');
      o.series.forEach((s, k) => {
        const v = s.valors[i];
        if (v === null || !isFinite(v)) { punts[k].setAttribute('visibility', 'hidden'); return; }
        punts[k].setAttribute('cx', xs(i)); punts[k].setAttribute('cy', m.y(v)); punts[k].setAttribute('visibility', 'visible');
      });
      const html = o.tooltip ? o.tooltip(i) : '<b>' + F.esc((o.formatX || String)(o.etiquetes[i])) + '</b>' +
        o.series.map(s => `<div><i style="background:${s.color}"></i>${F.esc(s.nom)}: <b>${F.esc((o.format || String)(s.valors[i]))}</b></div>`).join('');
      posarIndicador(cont, tip, xs(i) * (cont.clientWidth / m.ample), html);
      if (o.alTocar) o.alTocar(i);
    }, () => {
      tip.hidden = true; guia.setAttribute('visibility', 'hidden');
      punts.forEach(p => p.setAttribute('visibility', 'hidden'));
    });
  }

  // ---- Barres apilades ----
  // o: {etiquetes, files:[{segments:[{nom,color,valor}]}], format, formatX, alt, tooltip(i)}
  function barresApilades(cont, o) {
    const totals = o.files.map(f => f.segments.reduce((s, x) => s + (x.valor || 0), 0));
    const maxV = Math.max.apply(null, totals.concat([1]));
    const m = marc(cont, o, 0, maxV);
    const n = o.files.length;
    const pas = (m.x1 - m.x0) / n;
    const xs = (i) => m.x0 + pas * (i + 0.5);
    const amp = Math.max(2, pas - 2 - Math.max(0, pas - 34)); // barres primes: com a molt 32 px
    o.files.forEach((f, i) => {
      let acum = 0;
      const segs = f.segments.filter(s => s.valor > 0);
      segs.forEach((s, k) => {
        const yb = m.y(acum), yt = m.y(acum + s.valor);
        acum += s.valor;
        const top = k === segs.length - 1;
        const x = xs(i) - amp / 2;
        const h = Math.max(1, yb - yt - (k > 0 ? 2 : 0));
        const y0 = yb - (k > 0 ? 2 : 0) - h;
        if (top && h > 4) {
          const r = 4;
          el('path', { d: `M${x} ${y0 + h}V${y0 + r}Q${x} ${y0} ${x + r} ${y0}H${x + amp - r}Q${x + amp} ${y0} ${x + amp} ${y0 + r}V${y0 + h}Z`,
                       style: `fill:${s.color}` }, m.svg);
        } else {
          el('rect', { x, y: y0, width: amp, height: h, style: `fill:${s.color}` }, m.svg);
        }
      });
    });
    etiquetesX(m, o.etiquetes, xs, o.formatX || String);
    const tip = indicador(cont);
    const marca = el('rect', { y: 0, height: m.alt - m.baix, class: 'g-marca', visibility: 'hidden' }, m.svg);
    m.svg.insertBefore(marca, m.svg.firstChild.nextSibling);
    capa(m, n, xs, (i) => {
      marca.setAttribute('x', xs(i) - pas / 2); marca.setAttribute('width', pas); marca.setAttribute('visibility', 'visible');
      posarIndicador(cont, tip, xs(i) * (cont.clientWidth / m.ample), o.tooltip(i));
    }, () => { tip.hidden = true; marca.setAttribute('visibility', 'hidden'); });
  }

  // ---- Donut ----
  // o: {segments:[{nom, color, valor, estimat, detall}], total, format, unitat, etiquetaTotal, descripcio}
  // Es toca un sector o una fila de la llegenda per a veure'n el detall al centre; es torna a tocar per a llevar-lo.
  function arc(c, r, ri, a0, a1) {
    const p = (rad, a) => (c + rad * Math.cos(a)).toFixed(2) + ' ' + (c + rad * Math.sin(a)).toFixed(2);
    if (a1 - a0 >= 2 * Math.PI - 1e-6) { // anell sencer
      return `M${c + r} ${c}A${r} ${r} 0 1 1 ${c - r} ${c}A${r} ${r} 0 1 1 ${c + r} ${c}Z` +
             `M${c + ri} ${c}A${ri} ${ri} 0 1 0 ${c - ri} ${c}A${ri} ${ri} 0 1 0 ${c + ri} ${c}Z`;
    }
    const gran = a1 - a0 > Math.PI ? 1 : 0;
    return `M${p(r, a0)}A${r} ${r} 0 ${gran} 1 ${p(r, a1)}L${p(ri, a1)}A${ri} ${ri} 0 ${gran} 0 ${p(ri, a0)}Z`;
  }
  function donut(cont, o) {
    cont.innerHTML = '';
    const fmt = o.format || String;
    const pct = (v) => F.num(100 * v / o.total) + ' %';
    const wrap = document.createElement('div');
    wrap.className = 'donut';
    wrap.innerHTML = '<div class="donut-fig"><div class="donut-centre" aria-live="polite"></div></div><ul class="d-llegenda"></ul>';
    cont.appendChild(wrap);
    const fig = wrap.firstChild, centre = fig.firstChild, llista = wrap.lastChild;
    const svg = el('svg', { viewBox: '0 0 200 200', role: 'img', 'aria-label': o.descripcio || '' });
    fig.insertBefore(svg, centre);
    let a0 = -Math.PI / 2, sel = -1;
    const sectors = o.segments.map((s, i) => {
      const a1 = a0 + 2 * Math.PI * s.valor / o.total;
      const p = el('path', { d: arc(100, 96, 66, a0, a1), class: 'd-seg', style: `fill:${s.color}`, 'fill-rule': 'evenodd' }, svg);
      a0 = a1;
      p.addEventListener('click', () => triar(i));
      return p;
    });
    llista.innerHTML = o.segments.map((s, i) => `<li><button type="button" data-i="${i}" aria-pressed="false">
      <i style="background:${s.color}"></i><span class="n">${F.esc(s.nom)}${s.estimat ? '*' : ''}</span>
      <span class="v">${F.esc(fmt(s.valor))}</span><span class="p">${pct(s.valor)}</span></button></li>`).join('');
    const botons = llista.querySelectorAll('button');
    botons.forEach(b => b.addEventListener('click', () => triar(Number(b.dataset.i))));
    function pintarCentre() {
      if (sel < 0) {
        centre.innerHTML = `<div class="v">${F.esc(fmt(o.total))}</div><div class="l">${F.esc(o.etiquetaTotal || '')}</div>`;
      } else {
        const s = o.segments[sel];
        centre.innerHTML = `<div class="l">${F.esc(s.nom)}</div><div class="v">${pct(s.valor)}</div>
          <div class="l">${F.esc(fmt(s.valor))} ${F.esc(o.unitat || '')}</div>${s.detall ? `<div class="l">${F.esc(s.detall)}</div>` : ''}`;
      }
    }
    function triar(i) {
      sel = sel === i ? -1 : i;
      wrap.classList.toggle('sel', sel >= 0);
      sectors.forEach((p, k) => p.classList.toggle('actiu', k === sel));
      botons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === sel)));
      pintarCentre();
    }
    pintarCentre();
  }

  // Llegenda (HTML) per a sèries: [{nom, color}]
  function llegenda(items) {
    return '<div class="g-llegenda">' + items.map(it =>
      `<span><i style="background:${it.color}"></i>${F.esc(it.nom)}</span>`).join('') + '</div>';
  }

  // Tanca l'indicador obert si es toca fora de la gràfica
  document.addEventListener('pointerdown', ev => {
    document.querySelectorAll('.g-tip:not([hidden])').forEach(t => {
      if (!t.parentNode.contains(ev.target)) t.hidden = true;
    });
  });

  return { linies, barresApilades, donut, llegenda };
})();
