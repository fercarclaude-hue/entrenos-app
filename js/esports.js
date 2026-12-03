// Esports: grup de color fix, icona i nom. L'ordre dels grups és el de la paleta validada.
var Esports = (function () {
  const GRUPS = ['running', 'basketball', 'swimming', 'soccer', 'cycling', 'walking', 'strength', 'altres'];
  const TIPUS = {
    Running: ['running', '🏃'], Basketball: ['basketball', '🏀'], Swimming: ['swimming', '🏊'],
    Soccer: ['soccer', '⚽'], Cycling: ['cycling', '🚴'], Walking: ['walking', '🚶'], Hiking: ['walking', '🥾'],
    TraditionalStrengthTraining: ['strength', '🏋️'], FunctionalStrengthTraining: ['strength', '🏋️'],
    HighIntensityIntervalTraining: ['strength', '🔥'], CoreTraining: ['strength', '🧘'], Yoga: ['strength', '🧘'],
  };
  function grup(tipus) { return (TIPUS[tipus] || ['altres'])[0]; }
  function color(g) { return 'var(--e-' + g + ')'; }
  function info(tipus) {
    const t = TIPUS[tipus] || ['altres', '🏅'];
    return { grup: t[0], color: color(t[0]), icona: t[1], nom: T.esports[tipus] || tipus };
  }
  function infoGrup(g) { return { grup: g, color: color(g), nom: T.grups[g] || g }; }
  function ordre(g) { const i = GRUPS.indexOf(g); return i < 0 ? 99 : i; }
  return { GRUPS, grup, info, infoGrup, ordre };
})();
if (typeof module !== 'undefined') module.exports = Esports;
