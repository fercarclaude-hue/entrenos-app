// Tots els textos de l'app, en valencià normatiu (AVL). Corregeix-los ací: és l'únic lloc on estan.
// {n}, {data}, etc. són buits que l'app omple; no els esborres.
var T = {
  app: {
    nom: 'Entrenaments',
    carregant: 'Carregant les teues dades…',
    actualitzat: 'Actualitzat {quan}',
    senseConnexio: 'Sense connexió · dades de {quan}',
    errorConnexio: "No s'ha pogut connectar amb el servidor.",
    tornaAProvar: 'Torna-ho a provar',
    tancar: 'Tanca',
    comEsCalcula: 'Com es calcula?',
    veureTots: "Veure'ls tots",
    sense: '—',
    errorVista: "No s'ha pogut mostrar esta pantalla. Torna-ho a provar.",
    senseDadesEncara: "Encara no s'han pogut carregar les teues dades.",
    versioNova: "Hi ha una versió nova de l'app.",
    recarrega: 'Recarrega',
    seccions: 'Seccions',
  },

  pestanyes: { inici: 'Inici', calendari: 'Calendari', carreres: 'Carreres', xat: 'Xat' },

  vincle: {
    titol: "Vincula l'app",
    intro: "Per a veure les teues dades, l'app necessita un codi de vinculació. Només cal fer-ho una vegada.",
    pas1: "Obri el panell antic «Entrenos» (el de Google) i toca «Vincular l'app nova».",
    pas2: 'Copia el codi que apareix.',
    pas3: 'Torna ací, apega el codi i toca «Vincular».',
    etiqueta: 'Codi de vinculació',
    placeholder: 'Apega ací el codi',
    boto: 'Vincular',
    comprovant: 'Comprovant el codi…',
    codiInvalid: 'Este codi no és vàlid. Copia-lo sencer una altra vegada.',
    clauRebutjada: 'El servidor no accepta este codi. Genera un codi nou al panell antic.',
    desvincular: 'Desvincula este dispositiu',
    confirmaDesvincular: "Vols desvincular l'app d'este dispositiu? Hauràs d'apegar un codi nou.",
  },

  sync: {
    boto: 'Actualitza',
    buscant: 'Buscant una exportació nova a Drive…',
    senseZip: 'No hi ha cap exportació nova a Drive.',
    senseZipAjuda: "A l'iPhone: Salut → la teua foto → Exporta totes les dades de salut → Drive → carpeta «Exportaciones Salud». Quan acabe de pujar, torna a tocar Actualitza.",
    senseToken: "Falta la clau de GitHub. Configura-la des del panell antic (botó Actualizar).",
    processant: 'Processant {zip}… sol tardar uns 3 minuts. Deixa l\'app oberta.',
    fet: 'Dades actualitzades ✓',
    entrenosNous: { u: '1 entrenament nou', n: '{n} entrenaments nous' },
    tardant: 'Està tardant més del normal. Torna a obrir l\'app d\'ací a uns minuts.',
    errorGithub: 'La sincronització ha fallat a GitHub ({motiu}). Torna-ho a provar més tard.',
    error: 'Error: {msg}',
  },

  inici: {
    hui: 'Hui',
    estat: 'Estat de hui',
    frescor: 'Frescor (TSB)',
    forma: 'Forma (CTL)',
    fatiga: 'Fatiga (ATL)',
    acwr: 'Ràtio aguda:crònica',
    acwrAvis: 'Ràtio per damunt de {llindar}: has pujat la càrrega molt de pressa.',
    trimpHui: 'Càrrega de hui: {n} TRIMP',
    estatsTsb: {
      fresc: 'Fresc',
      equilibrat: 'Equilibrat',
      carregat: 'Carregat (entrenament productiu)',
      moltCarregat: 'Molt carregat',
    },
    explicaCarrega:
      "La càrrega de cada entrenament és el TRIMP de Banister: minuts × intensitat relativa de la FC, amb un pes que creix exponencialment amb la intensitat. " +
      "La forma (CTL) és la mitjana exponencial de 42 dies i la fatiga (ATL), la de 7 dies. La frescor (TSB) és forma − fatiga a l'inici del dia: " +
      "positiva vol dir descansat; entre −10 i −30, càrrega productiva; per davall de −30, risc de fatiga excessiva. " +
      "La ràtio aguda:crònica compara les mitjanes exponencials de 7 i 28 dies (Williams 2017). Pren-la com una orientació: la seua capacitat per a predir lesions és discutida (Impellizzeri 2020).",

    recuperacio: 'Recuperació',
    dadesDe: 'Últimes dades: {data}',
    vfc: 'VFC (mitjana 7 dies)',
    fcRepos: 'FC en repòs (mitjana 7 dies)',
    son: 'Son (nit + migdiades)',
    fasesSon: 'Profund {p} · REM {r} · Essencial {c} · Despert {d}',
    senseFase: 'Sense fase (sol ser una migdiada) {o}',
    freqResp: 'Respiració (anit)',
    respMin: '{n} resp/min',
    tempCanell: 'Temperatura del canell (anit)',
    graus: '{n} °C',
    respecteBase: '{n} °C respecte a la teua base',
    base: 'la teua base: {valor}',
    estatsMarcador: {
      millor: 'Millor que la teua base',
      normal: 'Dins del normal',
      pitjor: 'Pitjor que la teua base',
      senseDades: 'Sense prou dades',
    },
    explicaRecuperacio:
      "Cada marcador es compara amb la teua pròpia línia base, no amb valors genèrics. " +
      "VFC: mitjana dels últims 7 dies del logaritme de l'SDNN del rellotge, comparada amb els 28 dies anteriors; es considera normal dins de ±0,5 desviacions (Plews et al.). " +
      "FC en repòs: mitjana de 7 dies contra els 28 anteriors; pujar més de mitja desviació és senyal de fatiga o malaltia. " +
      "Son: tot el que has dormit entre les 12:00 d'ahir i les 12:00 de hui (la nit i les migdiades de la vesprada), " +
      "contra la mitjana dels 28 dies anteriors. Les fases (profund, REM, essencial) les dona el rellotge per a la nit. " +
      "Respiració i temperatura del canell: les mesura el rellotge mentre dorms; pujades clares sobre la teua base " +
      "solen acompanyar fatiga, malaltia o mala recuperació. La temperatura només hi és des de gener de 2026.",

    activitat: 'Activitat diària',
    passosFora: "Passos fora d'entrenaments",
    kcalActives: 'Calories actives (kcal)',
    minExercici: "Minuts d'exercici",
    mitjana28: 'mitjana: {v}',
    explicaActivitat:
      "Passos del dia sense comptar els que fas durant els entrenaments (eixos ja estan en el TRIMP). " +
      "Si l'iPhone i el rellotge compten els mateixos passos, es pren el valor més alt de cada franja de 5 minuts, " +
      "com fa l'app Salut, per a no comptar-los dues vegades. Calories actives i minuts d'exercici són els dels anells " +
      "del rellotge (calories i minuts de tot el dia, entrenaments inclosos). Es comparen amb la mitjana dels 28 dies anteriors.",

    proximaCarrera: 'Pròxima carrera',
    falten: { hui: 'És hui!', dema: 'És demà', n: 'Falten {n} dies' },

    donut: 'Càrrega per esport',
    periode: 'Període',
    periodes: { '7': '7 dies', '28': '28 dies', mes: 'Este mes' },
    desDe: 'Des del {data}',
    desDeL: "Des de l'{data}", // davant d'1 i 11
    totalTrimp: 'TRIMP en total',
    donutBuit: 'Cap entrenament en este període.',
    donutEstimat: '* Inclou càrrega estimada (sense FC).',
    donutDetall: '{sessions} · {temps}',
    explicaDonut:
      "Suma del TRIMP de cada esport en el període triat (hui inclòs). Els esports que no arriben al 5 % del total " +
      "s'agrupen en «Altres». El bàsquet i el futbol es registren sense FC: la seua càrrega s'estima per durada " +
      "({f} TRIMP per minut), així que compara'ls amb prudència. Toca un sector o una fila per a veure'n el detall.",

    graficCarrega: 'Forma i fatiga · 90 dies',
    graficTsb: 'Frescor (TSB) · 90 dies',
    graficSetmanal: 'Càrrega setmanal · 12 setmanes',
    taulaSetmanal: 'Veure la taula',
    colSetmana: 'Setmana',
    colKm: 'Km córrer',
    colTrimp: 'TRIMP',
    colSessions: 'Sessions',

    darrers: 'Darrers entrenaments',
    senseEntrenos: 'Encara no hi ha entrenaments.',
  },

  calendari: {
    titol: 'Calendari',
    estaSetmana: 'Esta setmana',
    setmanaPassada: 'La setmana passada',
    setmanaDel: 'Setmana {rang}',
    resumSetmana: '{sessions} · {trimp} TRIMP',
    kmCorrent: '{km} km corrent',
    sessions: { u: '1 sessió', n: '{n} sessions' },
    totsEsports: 'Tots',
    senseEntrenos: 'No hi ha entrenaments amb este filtre.',
    mesAntics: 'Mostra setmanes anteriors',
    proximament: 'Prompte: vista mensual i setmanal amb entrenaments suggerits i planificats.',
  },

  carreres: {
    titol: 'Carreres',
    proximes: 'Pròximes',
    passades: 'Passades',
    senseCarreres: 'No tens cap carrera prevista.',
    objectiu: 'Objectiu: {obj}',
    marca: 'Marca anterior: {marca}',
    prioritat: 'Prioritat {p}',
    proximament: 'Prompte podràs afegir, editar i esborrar carreres des d\'ací.',
  },

  xat: {
    titol: 'Xat',
    proximament: 'Prompte podràs preguntar coses sobre les teues dades: càrrega, fatiga, son, carreres…',
  },

  entreno: {
    trimp: 'TRIMP',
    estimat: 'estimat (sense FC)',
    zona: 'Zona {z}',
    lpm: '{n} ppm',
    km: '{n} km',
    desnivell: '+{n} m',
    perKm: '{r} /km',
  },

  esports: {
    Running: 'Córrer', Basketball: 'Bàsquet', Swimming: 'Natació', Soccer: 'Futbol', Cycling: 'Ciclisme',
    Walking: 'Caminar', Hiking: 'Senderisme', TraditionalStrengthTraining: 'Força',
    FunctionalStrengthTraining: 'Força funcional', HighIntensityIntervalTraining: 'HIIT', Yoga: 'Ioga',
    Tennis: 'Tennis', Padel: 'Pàdel', Other: 'Altres', Altres: 'Altres',
  },

  // Grups de colors (un color fix per grup a totes les gràfiques i al calendari)
  grups: {
    running: 'Córrer', basketball: 'Bàsquet', swimming: 'Natació', soccer: 'Futbol', cycling: 'Ciclisme',
    walking: 'Caminar i senderisme', strength: 'Força i gimnàs', altres: 'Altres',
  },

  dates: {
    dies: ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'],
    diesCurts: ['dg.', 'dl.', 'dt.', 'dc.', 'dj.', 'dv.', 'ds.'],
    mesos: ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'],
    mesosCurts: ['gen.', 'febr.', 'març', 'abr.', 'maig', 'juny', 'jul.', 'ag.', 'set.', 'oct.', 'nov.', 'des.'],
    hui: 'hui',
    ahir: 'ahir',
    dema: 'demà',
    faMinuts: 'fa {n} min',
    setmanaRang: { mateixMes: '{de}{d1} {a}{d2} {mes}', mesosDiferents: '{de}{d1} {mes1} {a}{d2} {mes2}' },
    faHores: 'fa {n} h',
  },
};
if (typeof module !== 'undefined') module.exports = T;
