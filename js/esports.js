// Esports: grup de color fix, icona i nom. L'ordre dels grups és el de la paleta validada.
var Esports = (function () {
  const GRUPS = ['running', 'basketball', 'swimming', 'soccer', 'cycling', 'walking', 'strength', 'altres'];
  // Icones de línia (traç de 2 px, 24×24), el mateix estil que les de les pestanyes
  const s = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONES = {
    running: s('<circle cx="15" cy="4.5" r="2"/><path d="M7.5 21l3.2-6.2 3.3 2.7V21"/><path d="M10.7 14.8 12.6 8.5"/><path d="M5.5 11.5 9 8.5h5l2.5 3.5 3 .5"/>'),
    basketball: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18"/><path d="M5.7 5.7a9 9 0 0 1 0 12.6M18.3 5.7a9 9 0 0 0 0 12.6"/>'),
    swimming: s('<circle cx="16.5" cy="6" r="2"/><path d="M5 12.5 10 9l3.5 3"/><path d="M2.5 16.5c1.6 0 1.6-1.2 3.2-1.2s1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3 1.2"/><path d="M2.5 20.5c1.6 0 1.6-1.2 3.2-1.2s1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3.2 1.2 1.6-1.2 3.2-1.2 1.6 1.2 3 1.2"/>'),
    soccer: s('<circle cx="12" cy="12" r="9"/><path d="m12 8 3.8 2.8-1.5 4.4H9.7l-1.5-4.4z"/><path d="M12 3v5M15.8 10.8l4.6-1.6M14.3 15.2l2.8 4M9.7 15.2l-2.8 4M8.2 10.8 3.6 9.2"/>'),
    cycling: s('<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 9.5 9h6l3 8"/><path d="M9.5 9 8 6H6M15.5 9l-1-3h2.5"/>'),
    walking: s('<circle cx="13" cy="4.5" r="2"/><path d="M9.5 21l2.2-6.2 2.8 2.4V21"/><path d="M11.7 14.8l1-6.3L9.5 11v3"/><path d="M12.7 8.5 15 12l2.5.8"/>'),
    strength: s('<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>'),
    altres: s('<path d="M3 12h4l3-8 4 16 3-8h4"/>'),
  };
  const TIPUS = {
    Running: 'running', Basketball: 'basketball', Swimming: 'swimming',
    Soccer: 'soccer', Cycling: 'cycling', Walking: 'walking', Hiking: 'walking',
    TraditionalStrengthTraining: 'strength', FunctionalStrengthTraining: 'strength',
    HighIntensityIntervalTraining: 'strength', CoreTraining: 'strength', Yoga: 'strength',
  };
  function grup(tipus) { return TIPUS[tipus] || 'altres'; }
  function color(g) { return 'var(--e-' + g + ')'; }
  function info(tipus) {
    const g = grup(tipus);
    return { grup: g, color: color(g), icona: ICONES[g], nom: T.esports[tipus] || tipus };
  }
  function infoGrup(g) { return { grup: g, color: color(g), nom: T.grups[g] || g }; }
  function ordre(g) { const i = GRUPS.indexOf(g); return i < 0 ? 99 : i; }
  return { GRUPS, grup, info, infoGrup, ordre };
})();
if (typeof module !== 'undefined') module.exports = Esports;
