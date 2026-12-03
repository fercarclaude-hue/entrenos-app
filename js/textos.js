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
    cancela: 'Cancel·la',
    desa: 'Desa',
    desant: 'Desant…',
    esborrant: 'Esborrant…',
    calConnexio: 'Cal connexió a internet per a desar els canvis. Torna-ho a provar quan en tingues.',
    clauCaducada: "El codi de vinculació ja no val. Torna a vincular l'app.",
    errorDesar: "No s'ha pogut desar: {msg}",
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
    avui: {
      titol: 'Entrenament de hui',
      carrera: 'Hui és {nom}!',
      ritmeObjectiu: 'Ritme objectiu: {r}. Els primers quilòmetres, controlats: mai més ràpid que això.',
      senseRitme: 'Ix controlat els primers quilòmetres i ves de menys a més.',
      planificat: 'Tens planificat',
      jaFet: 'Ja has entrenat hui',
      avisIntens: "Les teues dades de hui aconsellen no fer res intens: millor un rodatge suau.",
      resCorrer: 'Hui no toca córrer.',
      habituals: 'Este dia de la setmana sols fer: {esports}.',
      motius: 'Per què',
      dema: 'Demà',
      demaRes: 'Res previst',
      veureCalendari: 'Veure el calendari',
    },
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

    fatiga: 'Fatiga i recuperació',
    dadesDe: 'Últimes dades: {data}',
    estatsFatiga: {
      recuperat: 'Ben recuperat',
      normal: 'Normal per a tu',
      moderada: 'Fatiga moderada',
      alta: 'Fatiga alta',
    },
    index: 'índex {n}',
    llegirIndex: '0 = el teu normal · per damunt, més fatiga que de costum',
    graficFatiga: 'Índex de fatiga · 60 dies',
    detallDia: 'Detall del {data}',
    tocaUnDia: 'Toca un dia de la gràfica per a veure què hi va influir.',
    senseIndex: "No hi ha prou dades per a calcular l'índex d'este dia (cal VFC o FC en repòs i almenys el 40 % dels factors).",
    senseDadesFactors: 'Sense dades: {llista}',
    dadesAntigues: "Les últimes dades de salut són del {data}. Exporta-les de nou des de l'iPhone i toca Actualitza.",
    alertaMalaltia:
      "La respiració o la temperatura del canell d'anit estan clarament per damunt del teu normal. Sol passar quan el cos " +
      "està lluitant contra alguna cosa (un refredat, estrès, alcohol, calor…). Si et trobes malament, prioritza descansar.",
    efecte: { mes: 'suma fatiga', menys: 'ajuda a recuperar', neutre: 'dins del normal' },
    base: 'base {valor}',
    factors: {
      vfc: 'VFC (mitjana 7 dies)',
      carrega: "Càrrega d'entrenament (ATL)",
      fcRepos: 'FC en repòs (mitjana 7 dies)',
      son: 'Son (3 nits, amb migdiades)',
      sonReparador: 'Son profund + REM (3 nits)',
      passos: "Passos fora d'entrenaments (3 dies)",
      freqResp: 'Respiració (anit)',
      tempCanell: 'Temperatura del canell (anit)',
    },
    fasesSon: 'Anit: profund {p} · REM {r} · essencial {c} · despert {d}',
    senseFase: 'sense fase (sol ser una migdiada) {o}',
    respMin: '{n} resp/min',
    sobreBase: '{n} °C respecte a la base',
    trimpDia: '{n} TRIMP/dia',
    explicaFatiga:
      "Cada dia, cada factor es compara amb la TEUA línia base, no amb valors genèrics: valor recent contra la mitjana i la " +
      "variació dels dies anteriors, expressat en desviacions (z). VFC i FC en repòs: mitjana de 7 dies contra els 28 anteriors " +
      "(Plews et al. 2013; Buchheit 2014). Son i son profund + REM: 3 últimes nits contra les 28 anteriors (Halson 2014; " +
      "Fullagar et al. 2015); la nit és el que acaba entre les 12:00 del dia anterior i les 12:00, migdiades incloses. " +
      "Càrrega: la fatiga d'entrenament (ATL, TRIMP de Banister) a l'inici del dia contra els 42 dies anteriors. " +
      "Passos fora d'entrenaments: 3 dies anteriors contra els 28 d'abans. Respiració i temperatura del canell: anit contra " +
      "les 28 nits anteriors; pujades clares solen acompanyar malalties (Mishra et al. 2020; Smarr et al. 2020). " +
      "L'índex és la mitjana ponderada dels factors amb dades: VFC 30 %, càrrega 25 %, FC en repòs 20 %, son 15 %, " +
      "son profund + REM 5 %, passos 5 %, respiració 2,5 % i temperatura 2,5 %. Cada factor es retalla a ±3 desviacions. " +
      "Per davall de −0,5: ben recuperat; fins a +0,5: normal; fins a +1: fatiga moderada; més: fatiga alta. " +
      "Els pesos són una decisió raonada segons la força de l'evidència, no un model validat: per això es mostra la " +
      "contribució de cada factor. Les fases del son del rellotge són menys fiables que la durada total. Si falten dades, " +
      "es calcula amb les que hi ha i s'avisa; sense VFC ni FC en repòs no es calcula. És una orientació, no un diagnòstic.",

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
    vista: 'Vista',
    mes: 'Mes',
    setmana: 'Setmana',
    anterior: 'Anterior',
    seguent: 'Següent',
    anarAHui: 'Hui',
    diesSetmana: ['Dl', 'Dt', 'Dc', 'Dj', 'Dv', 'Ds', 'Dg'],
    planificar: 'Planifica un entrenament',
    planificarDia: 'Planifica',
    res: 'Res previst',
    resumPlanificats: { u: '1 planificat', n: '{n} planificats' },
    llegenda: { fet: 'Fet', planificat: 'Planificat', suggerit: 'Suggeriment', carrera: 'Carrera' },
    estatFet: 'Fet ✓',
    planificat: 'Planificat',
    suggeriment: 'Suggeriment',
    accepta: 'Afig-lo',
    acceptat: 'Afegit al calendari',
    perQue: 'Per què?',
    veureCarrera: 'Veure la carrera',
    // Formulari d'entrenament planificat
    nou: 'Nou entrenament',
    editar: "Edita l'entrenament",
    esborra: "Esborra l'entrenament",
    confirmaEsborrar: 'Vols esborrar este entrenament planificat?',
    desat: 'Entrenament desat',
    esborrat: 'Entrenament esborrat',
    camps: { data: 'Data', esport: 'Esport', tipus: 'Tipus', durada: 'Durada (min)', dist: 'Distància (km)', intensitat: 'Intensitat', notes: 'Notes' },
    placeholders: { tipus: 'p. ex. Rodatge suau', durada: 'p. ex. 45', dist: 'p. ex. 8', notes: 'Ritmes, recorregut, sensacions esperades…' },
    esportsForm: ['Running', 'Basketball', 'Swimming', 'Soccer', 'Cycling', 'Walking', 'TraditionalStrengthTraining', 'Other'],
    tipusPerEsport: {
      Running: ['Rodatge suau', 'Tirada llarga', 'Sèries', 'Tempo', 'Fartlek', 'Ritme de cursa', 'Activació', 'Rodatge curt'],
      Basketball: ['Entrenament', 'Partit'], Swimming: ['Classe', 'Tècnica', 'Sèries'], Soccer: ['Entrenament', 'Partit'],
    },
    intensitats: { '': 'Cap', suau: 'Suau', moderada: 'Moderada', alta: 'Alta' },
    ajudaIntensitat: 'Suau = Z2 (< 152 ppm) · Moderada = Z3 (152–167) · Alta = Z4–Z5 (≥ 168)',
    errors: {
      data: "Tria la data de l'entrenament.",
      tipusODurada: 'Posa almenys el tipus, la durada o la distància.',
      durada: 'La durada ha de ser un número de minuts.',
      dist: 'La distància ha de ser un número de quilòmetres.',
    },
    // Suggeriments: títol i detall de cada tipus
    sugg: {
      suau: { t: 'Rodatge suau', d: 'Z2: per davall de 152 ppm. Has de poder parlar mentre corres.' },
      suauCurt: { t: 'Rodatge curt', d: 'Molt suau (Z1–Z2). Ha de deixar-te les cames millor que abans.' },
      llarga: { t: 'Tirada llarga', d: 'Tota a Z2 (< 152 ppm). Si et trobes bé, els últims 10 min una mica més alegres.' },
      series: { t: 'Sèries', d: "10 min suau + 5–6 × 1 km a Z4 (168–183 ppm) amb 2 min al trot + 10 min de tornada a la calma." },
      tempo: { t: 'Tempo', d: '15 min suau + 20 min a Z3 alta (160–167 ppm) + 10 min suau.' },
      ritmeCursa: { t: 'Ritme de cursa', d: '15 min suau + 3 × 1 km a ritme de carrera ({r}) amb 2 min al trot + 10 min suau.' },
      activacio: { t: 'Activació', d: '15–20 min molt suau + 4 rectes de 80 m progressives. Res més.' },
      descans: { t: 'Descans', d: 'Dia sense córrer. Si vols, caminar, estirar o nadar molt suau.' },
    },
    ritmeCursaGeneric: 'el que penses portar',
    motius: {
      habit: 'Segueix la teua setmana habitual (sols córrer estos dies).',
      taper2: 'Falten {n} dies per a {nom}: es baixa el volum (sobretot la tirada) per a arribar fresc sense perdre forma.',
      setmanaCarrera: "Setmana de {nom}: menys volum, però amb una mica de ritme perquè les cames no s'adormen.",
      preCarrera1: 'Demà és {nom}: només cal activar les cames.',
      preCarrera2: 'Falten 2 dies per a {nom}: descansar ara ajuda a arribar amb les cames fresques.',
      postCarrera: 'Recuperació després de {nom}.',
      fatigaAlta: 'El teu índex de fatiga està alt: millor descansar o córrer molt suau.',
      fatigaModerada: "Tens fatiga moderada: es canvia l'entrenament exigent per un de suau.",
      acwr: 'La càrrega dels últims 7 dies ha pujat molt respecte a la de les últimes 4 setmanes (ràtio > 1,5): es rebaixa un poc.',
      alertaTsb: 'Alarma: la teua frescor (TSB) és {v}. Per davall de −20 hi ha molta fatiga acumulada.',
      alertaVfc: "Alarma: la teua VFC més recent ({v} ms) està per davall del teu marge normal (mitjana de 28 dies menys una desviació: {b} ms).",
      alertaFcRepos: 'Alarma: la teua FC en repòs més recent ({v} ppm) està més de 5 ppm per damunt de la teua mitjana de 28 dies ({b} ppm).',
    },
    explicaSuggeriments:
      "Els suggeriments són per als pròxims 14 dies i només per a córrer. Els dies i les durades ixen dels teus hàbits de " +
      "les últimes 8 setmanes (els dies que més sols córrer; la durada habitual i la tirada més llarga del mes). Abans d'una " +
      "carrera A o B es baixa el volum de manera progressiva i es manté una mica d'intensitat (posada a punt o «taper»: " +
      "Bosquet i col. 2007 la situen al voltant del 40–60 % menys de volum en 2 setmanes). La fatiga, la ràtio aguda:crònica " +
      "i tres alarmes només canvien hui i demà. Les alarmes són: TSB per davall de −20, VFC per davall de la teua mitjana de 28 " +
      "dies menys una desviació i FC en repòs més de 5 ppm per damunt de la mitjana de 28 dies. Amb una alarma (o fatiga " +
      "moderada) no es proposa res intens; amb dues o més (o fatiga alta), descans o un rodatge molt curt. No es proposa res els dies amb carrera, amb un entrenament planificat o ja fet. Són " +
      "orientacions: si et trobes malament o tens dolor, mana el cos.",
  },

  carreres: {
    titol: 'Carreres',
    proximes: 'Pròximes',
    passades: 'Passades',
    senseCarreres: 'No tens cap carrera prevista.',
    objectiu: 'Objectiu: {obj}',
    marca: 'Marca anterior: {marca}',
    prioritat: 'Prioritat {p}',
    afegir: 'Afegir carrera',
    nova: 'Nova carrera',
    editar: 'Edita la carrera',
    tocaPerEditar: 'Toca una carrera per a editar-la o esborrar-la.',
    lloc: 'Lloc: {lloc}',
    ritmeNecessariVal: 'Ritme necessari: {r}',
    setmanes: '{n} setmanes',
    resultat: 'Eixe dia vas córrer {km} km en {temps} ({ritme})',
    camps: {
      nom: 'Nom', data: 'Data', dist: 'Distància (km)', objectiu: 'Objectiu de temps', lloc: 'Lloc',
      prioritat: 'Prioritat', notes: 'Notes',
    },
    placeholders: {
      nom: 'p. ex. 10K de València', dist: 'p. ex. 21,097', objectiu: 'p. ex. 1:45:00 o 45:00',
      lloc: 'p. ex. Alcoi', notes: 'Recorregut, avituallaments, plans…',
    },
    distancies: 'Distàncies habituals',
    dist: [{ km: 5, nom: '5K' }, { km: 10, nom: '10K' }, { km: 21.097, nom: 'Mitja' }, { km: 42.195, nom: 'Marató' }],
    prioritats: { '': 'Cap', A: 'A', B: 'B', C: 'C' },
    ajudaPrioritat: 'A = la carrera important de la temporada; B i C = carreres de preparació.',
    ajudaObjectiu: 'Escriu un temps i et calcule el ritme: 1:45:00, 1h45, 45:00…',
    objectiuNoReconegut: 'No trobe cap temps que encaixe amb la distància. Escriu-lo com 1:45:00 o 45:00 per a calcular el ritme.',
    calDist: 'Posa la distància per a calcular el ritme.',
    errors: {
      nom: 'Posa-li un nom a la carrera.',
      data: 'Tria la data de la carrera.',
      dist: 'La distància ha de ser un número de quilòmetres (p. ex. 21,097).',
    },
    esborra: 'Esborra la carrera',
    confirmaEsborrar: 'Vols esborrar «{nom}»? No es pot desfer.',
    desada: 'Carrera desada',
    esborrada: 'Carrera esborrada',
  },

  xat: {
    titol: 'Xat',
    sub: 'Amb Google Gemini · respon amb les teues dades',
    nova: 'Nova conversa',
    confirmaNova: 'Vols començar una conversa nova? Esta es perdrà.',
    intro: "Pregunta'm sobre els teus entrenaments, la fatiga, el son o les carreres. Només responc amb les dades de l'app; si no tinc una dada, t'ho diré.",
    suggerides: [
      'Com estic de fatiga hui?',
      'Què em toca entrenar demà?',
      'Com arribe a la pròxima carrera?',
      'Com he dormit esta setmana?',
      'Per què el meu TSB és negatiu?',
    ],
    preguntesSuggerides: 'Preguntes suggerides',
    placeholder: 'Escriu una pregunta…',
    envia: 'Envia',
    escrivint: 'escrivint…',
    tu: 'Tu',
    assistent: 'Assistent',
    tornaAProvar: 'Torna-ho a provar',
    tornaAComprovar: 'Ja ho he fet: torna-ho a comprovar',
    comprovant: 'Comprovant…',
    privacitat: {
      titol: 'Abans de començar',
      text: "Per a respondre, l'app envia a Google Gemini la teua pregunta i un resum de les teues dades d'entrenament i de salut " +
        "(càrrega, fatiga, son, FC, carreres…), sense el teu nom ni el correu. Com que es fa servir el pla gratuït, Google pot " +
        'guardar eixe contingut, usar-lo per a millorar els seus productes i que el revisen persones.',
      accepta: "D'acord, vull usar el xat",
    },
    activar: {
      titol: 'El xat encara no està activat',
      intro: "Falta la clau gratuïta de Gemini al servidor. Només cal fer-ho una vegada (millor des de l'ordinador):",
      passos: [
        'Entra a aistudio.google.com/apikey amb el teu compte de Google i toca «Create API key».',
        'Copia la clau (no la compartisques amb ningú).',
        "Obri el teu projecte a script.google.com → ⚙️ Configuració del projecte → Propietats del script → «Afig una propietat».",
        'Nom: GEMINI_API_KEY · Valor: la clau. Desa.',
        'Torna ací i toca el botó de baix.',
      ],
    },
    errors: {
      xat_sense_clau: "El xat encara no està activat: falta la clau de Gemini al servidor.",
      xat_clau_invalida: 'La clau de Gemini no és vàlida o no té permís. Revisa-la a les Propietats del script (GEMINI_API_KEY).',
      xat_limit: "Gemini ha arribat al límit del pla gratuït. Torna-ho a provar d'ací a un minut (o demà, si és el límit del dia).",
      xat_limit_diari: "Has arribat al límit de missatges d'avui que té l'app. Demà més!",
      xat_buida: "Gemini no ha donat cap resposta. Prova a preguntar-ho d'una altra manera.",
      xat_servei: "Gemini no respon ara mateix. Torna-ho a provar d'ací a un moment.",
      xat_peticio: "No s'ha pogut enviar la pregunta.",
      xarxa: 'Sense connexió: el xat necessita internet.',
      generic: "No s'ha pogut obtindre resposta: {msg}",
    },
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
