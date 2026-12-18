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
    veureDetall: 'Veure el detall',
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
      huiToca: 'Hui toca',
      carrera: 'Hui és {nom}!',
      ritmeObjectiu: 'Ritme objectiu: {r}. Els primers quilòmetres, controlats: mai més ràpid que això.',
      senseRitme: 'Ix controlat els primers quilòmetres i ves de menys a més.',
      planificat: 'Tens planificat',
      jaFet: 'Ja has entrenat hui',
      avisIntens: "El teu estat de preparació de hui no és bo: millor canviar l'exigent per un rodatge suau.",
      resCorrer: 'Hui no toca córrer.',
      habituals: 'Este dia de la setmana sols fer: {esports}.',
      motius: 'Per què',
      dema: 'Demà',
      demaRes: 'Res previst',
      veureCalendari: 'Veure el calendari',
    },

    // Càrrega d'entrenament (CTL/ATL/TSB)
    carrega: "Càrrega d'entrenament",
    frescor: 'Frescor (TSB)',
    forma: 'Forma (CTL)',
    atl: 'Fatiga (ATL)',
    acwr: 'Ràtio aguda:crònica',
    acwrInfo: 'Ràtio aguda:crònica (EWMA 7/28 dies): {v}. Només informativa: no prediu lesions de manera fiable i no decideix res.',
    trimpHui: 'Càrrega de hui: {n} TRIMP',
    carregaHui: 'Càrrega de hui',
    tsbRelatiu: {
      pitjor: 'Molt més carregat del que és normal per a tu',
      millor: 'Més fresc del que és normal per a tu',
      normal: 'Dins del teu normal',
    },
    tsbBase: 'El teu TSB normal (últims 5 mesos): {b}',
    ctlPocFiable: 'Només hi ha {n} dies d\'historial: la forma (CTL, mitjana de 42 dies) encara no és fiable. Ho serà a partir de 6 setmanes.',
    metodesHui: '{n} de {total} sessions dels últims 28 dies tenen la càrrega estimada (sense FC): mira «Com es calcula?».',
    botoParams: 'Paràmetres i zones',
    explicaCarrega:
      "Totes les sessions es mesuren en la mateixa unitat, el TRIMP de Banister (1991): minuts × FCr × 0,64 × e^(1,92 × FCr), " +
      "on FCr = (FC mitjana − FC en repòs) / (FC màx − FC en repòs). Si una sessió no té FC fiable: córrer → rTSS " +
      "(hores × IF² × 100, IF = ritme de llindar / ritme), passat a TRIMP amb la teua relació mediana entre els dos en les " +
      "carreres de l'últim any que tenen FC; amb RPE → minuts × TRIMP per minut de la teua corba RPE (exponencial, com Banister: " +
      "ajustada amb les teues sessions que tenen FC i RPE; calen 6); si no hi ha res d'això → minuts × el teu TRIMP per minut mitjà " +
      "d'eixe esport (bàsquet i futbol no porten FC: s'estimen així o amb l'RPE). Natació: a l'aigua la FC màxima és uns 7-12 ppm " +
      "més baixa (Olstad i col. 2019; DiCarlo i col. 1991), així que es fa servir la FC amb la FC màx menys l'ajust de natació " +
      "(12 ppm, editable a Paràmetres); si la FC mitjana és tan baixa que seria gairebé de repòs, es pren com un error del sensor. " +
      "Les càrregues estimades porten *. La forma (CTL) és la mitjana exponencial de 42 dies i la fatiga (ATL) la de 7, " +
      "calculades per a cada dia del calendari (els dies sense entrenar compten 0, així que la fatiga baixa quan descanses). " +
      "Forma i fatiga es mostren com estan ara (amb el que has fet hui). La frescor (TSB) és CTL − ATL a l'inici del " +
      "dia. Per a l'estat de preparació no es jutja amb llindars fixos: es compara amb el teu TSB dels últims 150 dies i només es marca una baixada gran " +
      "(més de 1,2 desviacions, escala de Hopkins 2009). L'única excepció és la regla de les sèries i el tempo (TSB per damunt de −10, " +
      "decisió teua). Els paràmetres (FC màx, FC en repòs, LTHR) són automàtics si els deixes buits. La ràtio aguda:crònica és només informativa: la seua relació amb les " +
      "lesions no s'ha demostrat (Impellizzeri i col. 2020) i l'app no la fa servir per a decidir res.",

    // Estat de preparació (readiness)
    prep: {
      titol: 'Estat de preparació',
      estats: { bo: 'Bo', moderat: 'Moderat', baix: 'Baix', insuficient: 'Dades insuficients' },
      resum: {
        bo: 'Cap senyal de fatiga fora del teu normal: pots fer el que toca.',
        moderat: 'Un senyal fora del teu normal: hui, res exigent.',
        baix: 'Diversos senyals de fatiga alhora: prioritza recuperar.',
        insuficient: "Falten dades per a dir com estàs: calen almenys dos d'estos marcadors amb dades: FC en repòs, son i TSB. El qüestionari sol no basta.",
      },
      marcadors: { fcRepos: 'FC en repòs (7 dies)', vfc: 'VFC · SDNN (7 dies)', son: 'Son (3 nits)', tsb: 'Frescor (TSB)', hooper: 'Qüestionari del matí' },
      curts: { fcRepos: 'FC repòs', vfc: 'VFC', son: 'Son', tsb: 'Frescor', hooper: 'Qüestionari' },
      pendent: 'pendent',
      estatMarcador: { pitjor: 'pitjor que el teu normal', millor: 'millor que el teu normal', normal: 'dins del teu normal', sense: 'dades insuficients', compta: 'no compta sola' },
      detFcRepos: '{dif} ppm respecte a la teua base ({b} ppm) · compta si puja més de {m} ppm',
      detVfc: '{dif} % respecte a la teua base ({b} ms) · compta si baixa més d\'un {m} %',
      detSon: '{dif} respecte a la teua base ({b}) · compta si baixa més de {m}',
      detTsb: 'El teu normal (últims 5 mesos): {b} · compta si baixa més de {m}',
      senseDades: "Cal una dada de hui o d'ahir i unes 3 setmanes de base.",
      senseDadesTsb: "Cal un historial de càrrega d'almenys 90 dies.",
      hooperItems: 'Son {son} · estrès {estres} · fatiga {fatiga} · dolor {dolor}',
      hooperBase: 'la teua base: {b} · compta si passa de {l}',
      hooperSenseBase: 'Encara sense base (calen 10 dies; en portes {n}): de moment només compta un ítem a 6 o 7.',
      hooperAlt: 'Ítem alt: {llista}',
      hooperPendent: "Encara no l'has fet hui.",
      hooperFesLo: 'Fes-lo ara',
      notaVfc: "La VFC del rellotge (SDNN) es mesura a estones i no sempre en repòs: mai decideix sola, només compta si un altre senyal ho confirma.",
      vfcSola: "La VFC està baixa, però cap altre senyal ho confirma: no canvia l'estat.",
      questionariSol: "El qüestionari ix pitjor que el teu normal, però pesa mig punt: sol no canvia l'estat si cap marcador objectiu ho confirma.",
      explica:
        "Cada marcador es compara amb la TEUA base, no amb valors genèrics. Un canvi només compta si supera el canvi mínim " +
        "significatiu: 0,5 desviacions de la teua base (Plews i col. 2013; Buchheit 2014). FC en repòs i VFC: mitjana dels " +
        "últims 7 dies davant dels 60 anteriors (la VFC, en escala logarítmica). Son: mitjana de les 3 últimes nits davant dels " +
        "60 dies anteriors. TSB: davant dels teus últims 5 mesos (150 dies: un any barreja èpoques en què entrenaves diferent; " +
        "un mes amagaria la fatiga d'un bloc de càrrega); com que un TSB negatiu és l'efecte buscat d'entrenar, només compta " +
        "una baixada gran (1,2 desviacions). Qüestionari del matí (Hooper i Mackinnon 1995): suma de son, estrès, fatiga i dolor " +
        "(de 4 a 28) davant dels teus últims 60 dies (calen 10 respostes); un ítem a 6 o 7 compta sempre. Punts: cada marcador " +
        "objectiu pitjor que el teu normal suma 1 (FC en repòs, son, TSB, i la VFC si un altre senyal ho confirma); el qüestionari, " +
        "mig punt (decisió teua; Saw i col. 2016 hi donarien més pes). Baix: 2 punts o més. Moderat: 1 o 1,5. Bo: menys d'1. La VFC " +
        "del rellotge (SDNN, lectures soltes) no decideix mai sola. Si hi ha menys de dos marcadors objectius amb " +
        "dades, l'app diu «dades insuficients» en lloc d'inventar un estat. Respiració i temperatura del canell només avisen " +
        "(més de 2 desviacions). És una orientació, no un diagnòstic: si et trobes malament o tens dolor, mana el cos.",
    },
    dadesDe: 'Últimes dades: {data}',
    dadesAntigues: "Les últimes dades de salut són del {data}. Exporta-les de nou des de l'iPhone i toca Actualitza.",
    alertaMalaltia:
      "La respiració o la temperatura del canell d'anit estan clarament per damunt del teu normal. Sol passar quan el cos " +
      "està lluitant contra alguna cosa (un refredat, estrès, alcohol, calor…). Si et trobes malament, prioritza descansar.",
    fasesSon: 'Anit: profund {p} · REM {r} · essencial {c} · despert {d}',
    senseFase: 'sense fase (sol ser una migdiada) {o}',

    // Entrenaments sense RPE
    rpePendents: 'Com van anar?',
    rpePendentsAjuda:
      "Toca cada entrenament per a posar-li l'esforç percebut (RPE). Servix per a calcular la càrrega quan no hi ha FC " +
      '(bàsquet, futbol) i per a calibrar-la amb la teua FC.',
    rpeCalibracio: "Calibració de l'RPE: {n} de {min} sessions amb FC i RPE.",
    rpeCalibrat: "RPE calibrat amb {n} sessions: cada punt d'RPE multiplica la càrrega per minut per {f}.",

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
    donutEstimat: '* Inclou càrrega estimada (sense FC fiable).',
    donutDetall: '{sessions} · {temps}',
    explicaDonut:
      "Suma de la càrrega (TRIMP) de cada esport en el període triat (hui inclòs). Els esports que no arriben al 5 % del total " +
      "s'agrupen en «Altres». Les sessions sense FC fiable (bàsquet, futbol, natació…) tenen la càrrega estimada amb l'RPE o " +
      "amb el teu TRIMP per minut d'eixe esport: compara-les amb prudència. Toca un sector o una fila per a veure'n el detall.",

    graficCarrega: 'Forma i fatiga · 90 dies',
    graficFormaFrescor: 'Forma, fatiga i frescor · 90 dies',
    tendencies: 'Tendències',
    resumSetmana: {
      titol: 'La setmana passada',
      sessions: 'sessions', km: 'km corrent', trimp: 'TRIMP',
      frases: {
        mesForta: 'Has carregat bastant més que la setmana anterior ({p}).',
        mesSuau: 'Setmana més suau que l\'anterior ({p}).',
        semblant: 'Càrrega semblant a la setmana anterior ({p}).',
        sense: 'No hi ha entrenaments la setmana anterior per a comparar.',
      },
      explica: 'Compara el TRIMP de dilluns a diumenge de la setmana passada amb el de la setmana anterior. «Bastant més» o «més suau» vol dir un canvi de més d\'un 30 %. És només descriptiu: no és cap alarma.',
    },
    zonaNormal: "La franja clara és el teu TSB normal; a l'esquerra, més carregat; a la dreta, més fresc.",
    fatigaActual: 'Fatiga actual (hui)',
    fatigaActualDet: 'Forma {ctl} · hui {fet}',
    fatigaHuiFet: 'has entrenat {n} TRIMP',
    fatigaHuiRes: 'sense entrenar: la fatiga baixa',
    consell: {
      titol: 'Consell per a hui',
      textos: {
        descansa: 'Hauries de descansar hui.',
        recuperacio: 'Fes una sessió de recuperació: rodatge suau Z1-Z2 (fins a {z2} ppm), nadar suau o mobilitat.',
        normal: 'Pots fer un entrenament normal o de qualitat.',
        normalSenseQualitat: 'Pots fer un entrenament normal, però deixa la qualitat per a un altre dia.',
        apreta: 'Pots apretar: bon dia per a sèries o una tirada llarga.',
        posadaAPunt: 'Prioritza la posada a punt: baixa el volum i mantín una mica d\'intensitat (ritme de carrera curt).',
        abansCarrera: 'Descans o activació suau (15-20 min tranquils amb unes quantes acceleracions curtes), encara que estigues fresc.',
        diaCarrera: 'Hui és el dia de la carrera: escalfa bé i a gaudir-la.',
        recuperacioCarrera: 'Recuperació després de la carrera: descans o activitat molt suau.',
      },
      perque: 'Fatiga {atl} · frescor {tsb}',
      perqueCarrera: '{nom} {quan}',
      perqueDura: 'sortida dura el {data} ({fc} ppm)',
      quanFutur: "d'ací a {n} dies",
      quanFutur1: 'demà',
      quanHui: 'hui',
      quanPassat: 'fa {n} dies',
      quanPassat1: 'ahir',
      explica:
        "Consell automàtic segons la frescor (TSB a l'inici del dia) i el calendari de carreres. Ordre: dia de carrera → carrera " +
        "d'ací a 1-2 dies (descans o activació) → carrera fa 1-3 dies (recuperació) → carrera d'ací a 3-10 dies (posada a " +
        "punt) → frescor: TSB ≤ −30 descansa, de −30 a −10 recuperació, per damunt de −10 normal o de qualitat, per damunt " +
        "de +5 pots apretar. Si has fet una sortida a córrer amb FC mitjana ≥ 168 els 2 dies anteriors, no proposa qualitat. " +
        "Els llindars són decisió teua, no d'un estudi: Friel considera que entre −10 i −30 és el normal d'un bloc de càrrega.",
    },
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
    carregaDiaria: 'Càrrega de cada dia',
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
    ajudaIntensitat: 'Suau = Z1–Z2 (< {z3} ppm) o RPE ≤ 4 · Moderada = Z3 ({z3}–{z3max}) o RPE 5–6 · Alta = Z4–Z5 (≥ {z4}) o RPE ≥ 7',
    errors: {
      data: "Tria la data de l'entrenament.",
      tipusODurada: 'Posa almenys el tipus, la durada o la distància.',
      durada: 'La durada ha de ser un número de minuts.',
      dist: 'La distància ha de ser un número de quilòmetres.',
    },
    // Suggeriments: títol i detall de cada tipus
    sugg: {
      suau: { t: 'Rodatge suau', d: 'Z1–Z2: per davall de {z3} ppm. Has de poder parlar mentre corres.' },
      suauCurt: { t: 'Rodatge curt', d: 'Molt suau (per davall de {z3} ppm). Ha de deixar-te les cames millor que abans.' },
      llarga: { t: 'Tirada llarga', d: 'Tota a Z1–Z2 (per davall de {z3} ppm). Si et trobes bé, els últims 10 min una mica més alegres.' },
      series: { t: 'Sèries', d: '10 min suau + 5–6 × 1 km a Z4 ({z4}–{z4max} ppm) amb 2 min al trot + 10 min de tornada a la calma.' },
      tempo: { t: 'Tempo', d: '15 min suau + 20 min a la part alta de Z3 ({tempo}–{z3max} ppm) + 10 min suau.' },
      ritmeCursa: { t: 'Ritme de cursa', d: '15 min suau + 3 × 1 km a ritme de carrera ({r}) amb 2 min al trot + 10 min suau.',
                    curt: '10 min suau + 3 × 2 min a ritme de carrera ({r}) amb 1 min al trot + la resta suau.' },
      activacio: { t: 'Activació', d: '15 min molt suau + 4 rectes de 80 m progressives. Res més.' },
      descans: { t: 'Descans', d: 'Dia sense córrer. Si vols, caminar, estirar o nadar molt suau.' },
    },
    ritmeCursaGeneric: 'el que penses portar',
    motius: {
      habit: 'Segueix la teua setmana habitual (els dies que sols córrer i les teues durades de les últimes 8 setmanes).',
      taper: "Posada a punt per a {nom} ({falten}): en estos {dies} dies, {volum} min de córrer, un {red} % menys que el teu volum de les 4 setmanes d'abans ({ref} min), mantenint una mica de ritme (Bosquet i col. 2007).",
      taperSenseRef: 'Posada a punt per a {nom} ({falten}): sessions curtes i suaus, amb una mica de ritme.',
      taperTsb: ' TSB previst el dia de la carrera: {tsb}.',
      taperAltres: " Si l'última setmana no fas els altres esports habituals, hi arribaries amb {tsb2}.",
      taperDescans: 'Posada a punt per a {nom} ({falten}): este dia es descansa per a baixar el volum un {red} % sense tocar la intensitat; entrenar menys dies no empitjora el rendiment (Bosquet i col. 2007).',
      preCarrera1: 'Demà és {nom}: només cal activar les cames.',
      postCarrera: 'Recuperació després de {nom}.',
      estatBaix: 'Estat de preparació baix per {senyals}: millor descansar o, com a molt, un rodatge molt suau.',
      estatModerat: 'Estat de preparació moderat per {senyals}: hui, res exigent.',
      duraAhir: 'Ahir ja vas fer una sessió exigent i hui el teu estat no és bo: mai dues seguides.',
      polaritzat: "Ja portes {n} sessions exigents en els últims 6 dies: perquè la major part de l'entrenament siga suau (Seiler 2010), hui suau.",
      noFresc: 'Les sèries i el tempo, només si estàs fresc (TSB per damunt de {llindar}). Hui el teu TSB és {tsb}: rodatge suau.',
      noFrescPrevist: 'Les sèries i el tempo, només si estàs fresc (TSB per damunt de {llindar}). El TSB previst per a este dia és {tsb}: rodatge suau. Es torna a mirar cada dia amb el que hages fet de veritat.',
      duraFeta: 'El {data} vas córrer amb una FC mitjana de {fc} ppm (dura: {llindar} o més). Les sèries i el tempo, quan hagen passat 2 dies: rodatge suau.',
      duraPla: 'El {data} tens planificada una sessió exigent. Les sèries i el tempo, quan hagen passat 2 dies: rodatge suau.',
      duraSugg: 'El {data} ja hi ha suggerida una sessió exigent. Les sèries i el tempo, quan hagen passat 2 dies: rodatge suau.',
    },
    falten: { u: 'falta 1 dia', n: 'falten {n} dies' },
    senyals: {
      fcRepos: 'FC en repòs {dif} ppm sobre la teua base',
      vfc: 'VFC un {dif} % per davall de la teua base',
      son: 'només {v} de son de mitjana (la teua base: {b})',
      tsb: 'TSB {v}, quan el teu normal és {b}',
      hooper: 'qüestionari {v}/28 (la teua base: {b})',
      hooperItems: 'qüestionari amb {items}',
      i: ' i ',
    },
    explicaSuggeriments:
      "Els suggeriments són per als pròxims 14 dies i només per a córrer, amb regles explícites (MODELOS.md): " +
      "1) Els dies i les durades ixen dels teus hàbits de les últimes 8 setmanes (tirada llarga, una sessió de qualitat i rodatges suaus). " +
      "2) Abans d'una carrera A o B, posada a punt: 8–14 dies segons la distància (10 per a una mitja), un 41–60 % menys de volum " +
      "de córrer que en les 4 setmanes d'abans, reducció progressiva, i es manté la intensitat amb sessions curtes a ritme de cursa " +
      "(Bosquet i col. 2007; Mujika i Padilla 2003). Es comprova que el TSB previst el dia de la carrera siga positiu. " +
      "3) Hui i demà s'adapten al teu estat de preparació: baix → descans o rodatge molt suau; moderat → res exigent; i mai " +
      "dues sessions exigents seguides si l'estat no és bo. 4) Com a molt 2 sessions exigents cada 7 dies, perquè la major part " +
      "siga suau (distribució polaritzada o piramidal, Seiler 2010). 5) Sèries o tempo només si estàs fresc: TSB per damunt de " +
      "−10 a l'inici del dia (el real hui; per als altres dies, el previst amb la càrrega habitual) i cap sortida dura en els 2 dies " +
      "d'abans (córrer amb FC mitjana de 168 ppm o més, o una sessió exigent planificada o suggerida). Esta regla és una decisió " +
      "teua, no ix d'un estudi; no toca les sessions a ritme de cursa de la posada a punt. Cada suggeriment explica el seu perquè. No es proposa res " +
      "els dies amb carrera, amb un entrenament planificat o ja fet. Són orientacions: si et trobes malament o tens dolor, mana el cos.",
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
    queden: 'queden',
    dies: { u: 'dia', n: 'dies' },
    prediccio: 'Predicció de temps',
    curt: { objectiu: 'Objectiu', ritme: 'Ritme', prediccio: 'Predicció' },
    prediccioPer: 'Predicció per a esta carrera: {min} – {max}',
    prediccioBase: 'A partir de {nom} ({data}): {temps} en {km} km.',
    prediccioMarca: 'Encara no hi ha cap resultat de carrera de l\'últim any; es fa servir la marca escrita a {nom}: {temps}.',
    prediccioNota: "Fórmula de Riegel (1981). És orientativa: com més lluny de la distància de base, menys precisa; en marató sol ser optimista.",
    senseprediccio: 'Encara no es pot predir: cal el resultat d\'una carrera de 3 km o més de l\'últim any (o una marca escrita en una carrera).',
    resultatCurt: '{temps} · {ritme}',
    senseResultat: 'Sense resultat registrat',
    vsObjectiu: { millor: '{d} millor que l\'objectiu', pitjor: '{d} més que l\'objectiu', igual: 'Clavat a l\'objectiu' },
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
      temps: 'Gemini ha tardat massa a respondre. Torna-ho a provar.',
      generic: "No s'ha pogut obtindre resposta: {msg}",
    },
  },

  entreno: {
    trimp: 'TRIMP',
    estimat: 'estimada',
    metodes: {
      fc: '', ritme: 'càrrega estimada pel ritme', rpe: 'càrrega estimada per RPE', tipus: 'càrrega estimada per durada',
      semblant: 'càrrega estimada per durada', equip: 'càrrega estimada per durada', general: 'càrrega estimada per durada',
    },
    fcAigua: "FC amb l'ajust de natació",
    fcDescartada: "FC a l'aigua massa baixa (error del sensor): no es fa servir",
    detallCarrega: 'Càrrega: {c} TRIMP{m}',
    detallFatiga: 'Fatiga: {abans} abans → {despres} després (+{puja})',
    senseCarrega: 'sense càrrega (falta la durada)',
    rpe: 'RPE {n}',
    posaRpe: "Toca per a posar l'esforç percebut (RPE)",
    zona: 'Zona {z}',
    lpm: '{n} ppm',
    km: '{n} km',
    desnivell: '+{n} m',
    perKm: '{r} /km',
  },

  // Qüestionari del matí (Hooper i Mackinnon 1995): 1 = molt, molt bé … 7 = molt, molt malament
  benestar: {
    boto: 'Qüestionari del matí',
    titol: 'Com estàs hui?',
    intro: "Respon en alçar-te, abans d'entrenar. Tarda 10 segons. 1 = molt, molt bé · 7 = molt, molt malament.",
    items: {
      son: { t: "Qualitat del son d'anit", a: 'Molt, molt bona', b: 'Molt, molt dolenta' },
      estres: { t: 'Estrès', a: 'Molt, molt baix', b: 'Molt, molt alt' },
      fatiga: { t: 'Fatiga', a: 'Molt, molt baixa', b: 'Molt, molt alta' },
      dolor: { t: 'Dolor muscular (agulletes)', a: 'Molt, molt baix', b: 'Molt, molt alt' },
    },
    curts: { son: 'son', estres: 'estrès', fatiga: 'fatiga', dolor: 'dolor muscular' },
    jaFet: "Ja l'has fet hui ({total}/28): si vols, canvia'l.",
    falta: 'Respon les quatre preguntes.',
    desat: 'Qüestionari desat',
  },

  // Esforç percebut de la sessió (CR-10 de Foster i col. 2001)
  rpe: {
    titol: 'Esforç percebut (RPE)',
    pregunta: 'Com de dura ha sigut la sessió sencera?',
    ajuda: "Escala CR-10 de Foster. Contesta uns 30 minuts després d'acabar i pensa en tota la sessió, no només en el final.",
    escala: ['Repòs', 'Molt, molt fàcil', 'Fàcil', 'Moderada', 'Una mica dura', 'Dura', '', 'Molt dura', '', '', 'Màxima'],
    esborra: "Esborra l'RPE",
    falta: 'Tria un valor de 0 a 10.',
    desat: 'RPE desat',
    esborrat: 'RPE esborrat',
  },

  // Paràmetres personals i zones
  params: {
    titol: 'Paràmetres i zones',
    intro: "La càrrega i les zones es calculen amb estos valors. Deixa un camp buit perquè l'app el calcule sola amb les teues dades (s'actualitza cada vegada que n'arriben de noves). Posa-hi un número només si l'has mesurat: llavors mana el teu.",
    fcMax: 'FC màxima (ppm)',
    fcMaxAuto: "Buit = automàtica: {v} ppm, la més alta a què has arribat en almenys 2 sessions diferents dels últims 2 anys ({data}). Un sol pic pot ser un error del sensor: el màxim absolut és {max} ({dataMax}). La natació no compta.",
    fcMaxTope: "Buit = automàtica, amb un límit de {tope} ppm: ara {tope} ppm. Les teues dades en donarien {calc}, la més alta a què has arribat en almenys 2 sessions diferents dels últims 2 anys ({data}), però l'automàtica no passa mai de {tope}. La natació no compta. Si l'escrius a mà, el límit no s'aplica.",
    fcMaxSense: 'Buit = {v} ppm (valor inicial): no hi ha prou sessions amb FC dels últims 2 anys per a calcular-la.',
    fcRepos: 'FC en repòs de referència (ppm)',
    fcReposAuto: 'Buit = automàtica: {v} ppm, la mediana de la teua FC en repòs dels últims 60 dies ({n} dades).',
    fcReposSense: 'Buit = {v} ppm (valor inicial): no hi ha prou dades de FC en repòs dels últims 60 dies.',
    lthr: 'FC de llindar (LTHR, ppm)',
    lthrAuto: "Buit = automàtica: {v} ppm, la FC mitjana de {nom} ({data}, {min} min). Segons Friel, en cursa l'esforç d'una hora dona una FC mitjana ≈ LTHR.",
    lthrSense: "Buit = no mesurada: amb les dades que hi ha no es pot calcular bé. L'app la calcularà sola quan registres una carrera de 50 a 70 min. O fes la prova de Friel (30 min a tota, en solitari) i posa ací la FC mitjana dels últims 20 min.",
    araManual: 'Ara mana el valor que has posat a mà.',
    ritme: 'Ritme de llindar (min:s per km)',
    ritmeRiegel: 'Buit = estimat amb Riegel (1981) a partir de {nom} ({temps} en {dist} km): {r}.',
    ritmeSense: 'Buit = sense estimació. Afig una carrera amb la marca anterior o el resultat per a poder estimar-lo.',
    ajustAigua: 'Ajust de natació (ppm)',
    ajustAiguaAjuda: "A l'aigua la FC màxima és uns 7-12 ppm més baixa que corrent (Olstad i col. 2019; DiCarlo i col. 1991, nadadors de fitness: 12). La càrrega de natació es calcula amb FC màx − este ajust. Buit = 12; 0 = sense ajust.",
    metode: 'Zones de FC',
    metodes: { karvonen: 'FC de reserva (Karvonen)', lthr: "% de l'LTHR (Friel)" },
    metodeAjuda: "Per a fer servir les zones per LTHR cal una LTHR (posada a mà o calculada d'una carrera). Si no n'hi ha, l'app usa Karvonen.",
    zones: 'Zones amb estos valors',
    colZona: 'Zona',
    colFc: 'FC (ppm)',
    colRang: '% ',
    rangsKarvonen: ['50–60 % FCR', '60–70 % FCR', '70–80 % FCR', '80–90 % FCR', '90–100 % FCR'],
    rangsLthr: ['< 85 % LTHR', '85–89 %', '90–94 %', '95–99 %', '≥ 100 % LTHR'],
    errors: {
      fcMax: 'La FC màxima ha de ser un número de 150 a 230.',
      fcRepos: 'La FC en repòs ha de ser un número de 30 a 90.',
      ajustAigua: "L'ajust de natació ha de ser un número de 0 a 25.",
      lthr: "L'LTHR ha de ser un número de 120 a 220 i menor que la FC màxima.",
      ritme: 'Escriu el ritme com 4:30 (minuts:segons per km).',
      metode: "Per a fer servir les zones per LTHR cal una LTHR: posa-la a mà o registra una carrera de 50 a 70 min.",
    },
    desat: 'Paràmetres desats',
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
