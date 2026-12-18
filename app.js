/* Missale Fidelium — application */
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  // Vitraux des mystères et des stations : vitraux médiévaux (JPEG, IA de Canva) quand ils existent, sinon l'ancien dessin SVG.
  const MYST_JPG = new Set(['joyeux-1', 'joyeux-2', 'joyeux-3', 'joyeux-4', 'douloureux-5', 'station-3']);
  function mystSrc(n) { return 'icons/myst/' + n + (MYST_JPG.has(n) ? '.jpg' : '.svg'); }
  const S = { cal: null, chants: null, ordo: null, chunks: {}, vchunks: {}, gab: {}, lang: 'both', vl: 'fr', titles: {}, date: null, variant: {}, renderId: 0 };
  // éditeur de l'application : à compléter quand le nom (entreprise, association…) sera connu
  const EDITEUR = { nom: '', forme: '', adresse: '', immatriculation: '', directeur: '', email: '' };
  const BUG_URL = 'https://github.com/GwidullLeJuste/Missel-1962/issues/new';
  const VL = { fr: 'Français', en: 'English', it: 'Italiano', es: 'Español', pt: 'Português', pl: 'Polski', nl: 'Nederlands' };
  const dataVl = () => S.vl;
  const vlAttr = () => S.vl;
  // noms des parties de la messe dans chaque langue
  const H = {
    fr: { introit: 'Introït', collect: 'Collecte', epistle: 'Épître', gradual: 'Graduel', alleluia: 'Alléluia', tract: 'Trait', gt: 'Graduel et Trait', sequence: 'Séquence', gospel: 'Évangile', offertory: 'Offertoire', secret: 'Secrète', preface: 'Préface', communion: 'Communion', postcommunion: 'Postcommunion', comm: 'Commémoraison', lesson: 'Leçon', prayer: 'Oraison', superpop: 'Oraison sur le peuple', sp: 'v. Prions.\nV. Humiliez vos têtes devant Dieu.', aspersion: 'Aspersion', before: 'Avant la messe', liturgy: 'Liturgie du jour', communio: 'Communion des fidèles' },
    en: { introit: 'Introit', collect: 'Collect', epistle: 'Epistle', gradual: 'Gradual', alleluia: 'Alleluia', tract: 'Tract', gt: 'Gradual and Tract', sequence: 'Sequence', gospel: 'Gospel', offertory: 'Offertory', secret: 'Secret', preface: 'Preface', communion: 'Communion', postcommunion: 'Postcommunion', comm: 'Commemoration', lesson: 'Lesson', prayer: 'Prayer', superpop: 'Prayer over the people', sp: 'v. Let us pray.\nV. Bow down your heads before God.', aspersion: 'Asperges', before: 'Before Mass', liturgy: 'Liturgy of the day', communio: 'Communion of the faithful' },
    it: { introit: 'Introito', collect: 'Colletta', epistle: 'Epistola', gradual: 'Graduale', alleluia: 'Alleluia', tract: 'Tratto', gt: 'Graduale e Tratto', sequence: 'Sequenza', gospel: 'Vangelo', offertory: 'Offertorio', secret: 'Secreta', preface: 'Prefazio', communion: 'Communio', postcommunion: 'Postcommunio', comm: 'Commemorazione', lesson: 'Lezione', prayer: 'Orazione', superpop: 'Orazione sul popolo', sp: 'v. Preghiamo.\nV. Chinate il capo davanti a Dio.', aspersion: 'Aspersione', before: 'Prima della Messa', liturgy: 'Liturgia del giorno', communio: 'Comunione dei fedeli' },
    es: { introit: 'Introito', collect: 'Colecta', epistle: 'Epístola', gradual: 'Gradual', alleluia: 'Aleluya', tract: 'Tracto', gt: 'Gradual y Tracto', sequence: 'Secuencia', gospel: 'Evangelio', offertory: 'Ofertorio', secret: 'Secreta', preface: 'Prefacio', communion: 'Comunión', postcommunion: 'Poscomunión', comm: 'Conmemoración', lesson: 'Lección', prayer: 'Oración', superpop: 'Oración sobre el pueblo', sp: 'v. Oremos.\nV. Inclinad vuestras cabezas ante Dios.', aspersion: 'Aspersión', before: 'Antes de la Misa', liturgy: 'Liturgia del día', communio: 'Comunión de los fieles' },
    pt: { introit: 'Intróito', collect: 'Coleta', epistle: 'Epístola', gradual: 'Gradual', alleluia: 'Aleluia', tract: 'Trato', gt: 'Gradual e Trato', sequence: 'Sequência', gospel: 'Evangelho', offertory: 'Ofertório', secret: 'Secreta', preface: 'Prefácio', communion: 'Comunhão', postcommunion: 'Pós-comunhão', comm: 'Comemoração', lesson: 'Lição', prayer: 'Oração', superpop: 'Oração sobre o povo', sp: 'v. Oremos.\nV. Inclinai as vossas cabeças diante de Deus.', aspersion: 'Aspersão', before: 'Antes da Missa', liturgy: 'Liturgia do dia', communio: 'Comunhão dos fiéis' },
    pl: { introit: 'Introit', collect: 'Kolekta', epistle: 'Lekcja', gradual: 'Graduał', alleluia: 'Alleluja', tract: 'Traktus', gt: 'Graduał i Traktus', sequence: 'Sekwencja', gospel: 'Ewangelia', offertory: 'Offertorium', secret: 'Sekreta', preface: 'Prefacja', communion: 'Komunia', postcommunion: 'Pokomunia', comm: 'Wspomnienie', lesson: 'Lekcja', prayer: 'Modlitwa', superpop: 'Modlitwa nad ludem', sp: 'v. Módlmy się.\nV. Pochylcie głowy przed Bogiem.', aspersion: 'Aspersja', before: 'Przed Mszą', liturgy: 'Liturgia dnia', communio: 'Komunia wiernych' },
    nl: { introit: 'Introïtus', collect: 'Collecta', epistle: 'Epistel', gradual: 'Graduale', alleluia: 'Alleluia', tract: 'Tractus', gt: 'Graduale en Tractus', sequence: 'Sequentie', gospel: 'Evangelie', offertory: 'Offertorium', secret: 'Secreta', preface: 'Prefatie', communion: 'Communio', postcommunion: 'Postcommunio', comm: 'Gedachtenis', lesson: 'Les', prayer: 'Gebed', superpop: 'Gebed over het volk', sp: 'v. Laat ons bidden.\nV. Buigt uw hoofden voor God.', aspersion: 'Besprenging', before: 'Voor de Mis', liturgy: 'Liturgie van de dag', communio: 'Communie van de gelovigen' },
  };
  const T = k => (H[S.vl] || H.fr)[k] || H.fr[k];
  const FR_DATE = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const FR_SHORT = new Intl.DateTimeFormat('fr-FR', { weekday: 'short' });
  const FR_MON = new Intl.DateTimeFormat('fr-FR', { month: 'short' });
  const COLOR_NAME = { or: 'Doré', blanc: 'Blanc', rouge: 'Rouge', vert: 'Vert', violet: 'Violet', rose: 'Rose', noir: 'Noir' };
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); if (window.__cloudSoon && k !== 'missel-cloud') window.__cloudSoon(); } catch (e) { return null; } }
  // à chaque lancement de l'appli, la messe s'ouvre en cartes, sans plein écran, à la première carte (Ludwig, 7 déc. 2026)
  function msReset() { try { localStorage.setItem('missel-msplein', '0'); } catch (e) {} }   // cartes ou défilement : le choix des Réglages est gardé (Ludwig, 8 déc. 2026)
  msReset();
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function fromIso(s) { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  async function getJSON(p) { const r = await fetch(p); if (!r.ok) throw new Error(p + ' : ' + r.status); return r.json(); }

  // messe = textes latins + traduction dans la langue choisie
  async function mass(rel, paschal) {
    if (paschal && S.cal.chunks[rel + 'P']) rel = rel + 'P';
    const c = S.cal.chunks[rel];
    if (!c) return null;
    const vl = dataVl();
    if (!S.chunks[c]) S.chunks[c] = getJSON('data/m_' + c + '.json');
    const vk = vl + '_' + c;
    if (!S.vchunks[vk]) S.vchunks[vk] = getJSON('data/v_' + vk + '.json');
    const [d, vd] = await Promise.all([S.chunks[c], S.vchunks[vk]]);
    const L = d[rel];
    if (!L) return null;
    const V = (vd && vd[rel]) || { t: '', s: {}, fb: [] };
    const m = Object.assign({}, L, { titleFr: V.t || '', fb: (V.fb || []).slice(), secs: {} });
    for (const k in L.secs) m.secs[k] = { la: L.secs[k], fr: V.s[k] || '' };
    if (L.base) {
      const b = await mass(L.base);
      if (b) { m.secs = Object.assign({}, b.secs, m.secs); m.fb = m.fb.concat(b.fb); }
    }
    return m;
  }
  async function gabc(id) {
    const b = Math.floor(id / S.chants.buckets);
    if (!S.gab[b]) S.gab[b] = getJSON('data/g_' + b + '.json');
    return (await S.gab[b])[id];
  }

  // ------------------------------------------------------------------ formatage du texte
  const P = () => S.ordo;
  function prayer(lang, key) { return ((P()[lang].prayers[key]) || (P().la.prayers[key]) || []).slice(); }

  function inline(t) {
    let s = esc(t.replace(/\/:\s*\(?([^:]+?)\)?\s*:\//g, '($1)'));
    s = s.replace(/\(([^()]{2,})\)/g, '<span class="rub">($1)</span>');
    s = s.replace(/\s\+\+?\s/g, ' <span class="cross">✠</span> ').replace(/(\S)\s\+\s?/g, '$1 <span class="cross">✠</span> ').replace(/\+(?=\w)/g, '<span class="cross">✠</span>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    return s;
  }
  // lignes Divinum Officium -> HTML
  // ------------------------------------------------------------------ nom du pape dans les prières (« N. » des livres)
  // Pape actuel connu à la publication ; l'app vérifie en ligne (Wikidata, données libres CC0) au plus une fois par jour
  // et suit tout seul un changement de pape. Sans pape (siège vacant), on laisse « N. ».
  const PAPE0 = { fr: 'Léon XIV', la: 'Leo XIV', since: '2025-05-08' };
  let PAPE = (() => { try { const v = JSON.parse(store('missel-pape') || 'null'); return v && v.fr ? v : PAPE0; } catch (e) { return PAPE0; } })();
  // nom latin à l'ablatif, sans le numéro (« una cum famulo tuo Papa nostro Leóne », « pro Pontífice nostro Leóne »)
  function papeAbl(la) {
    const name = (la || '').replace(/\s+[IVXLC]+$/, '').trim();
    const T = { Leo: 'Leóne', Pius: 'Pio', Benedictus: 'Benedícto', Franciscus: 'Francísco', Ioannes: 'Joánne', Joannes: 'Joánne', Iohannes: 'Joánne',
      Paulus: 'Paulo', Gregorius: 'Gregório', Clemens: 'Cleménte', Innocentius: 'Innocéntio', Urbanus: 'Urbáno', Martinus: 'Martíno', Stephanus: 'Stéphano',
      Adrianus: 'Adriáno', Hadrianus: 'Hadriáno', Alexander: 'Alexándro', Sixtus: 'Sixto', Marcellus: 'Marcéllo', Nicolaus: 'Nicoláo', Bonifatius: 'Bonifátio', Petrus: 'Petro' };
    return name.split(/\s+/).map(w => T[w] || w.replace(/us$/, 'o').replace(/o$/, 'o')).join(' ');
  }
  function papeSub(ln) {
    if (!PAPE || !PAPE.fr || ln.indexOf('N.') < 0) return ln.replace(/N\.[pb](?![a-z])/g, 'N.');
    const abl = papeAbl(PAPE.la);
    return ln
      .replace(/((?:Papa|Pontífice|Pontifice)\s+nostro)\s+N\.p?(?:\s*\.\s*\.\s*\.)?/g, '$1 ' + abl)
      .replace(/((?:[Nn]otre|le)\s+(?:très\s+saint\s+Père\s+le\s+)?(?:Souverain\s+Pontife|[Pp]ape))\s+N\.p?(?:…)?/g, '$1 ' + PAPE.fr)
      .replace(/N\.[pb](?![a-z])/g, 'N.');
  }
  async function papeCheck() {
    try {
      const last = +(store('missel-pape-at') || 0); if (Date.now() - last < 864e5 || !navigator.onLine) return;
      const q = 'SELECT ?fr ?la ?start WHERE { ?p p:P39 ?s . ?s ps:P39 wd:Q19546 ; pq:P580 ?start . FILTER NOT EXISTS { ?s pq:P582 ?e } ' +
        'OPTIONAL { ?p rdfs:label ?fr FILTER(LANG(?fr)="fr") } OPTIONAL { ?p rdfs:label ?la FILTER(LANG(?la)="la") } } ORDER BY DESC(?start) LIMIT 1';
      const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { Accept: 'application/sparql-results+json' } });
      if (!r.ok) return;
      const b = (await r.json()).results.bindings[0];
      store('missel-pape-at', String(Date.now()));
      const nv = b && b.fr ? { fr: b.fr.value, la: (b.la && b.la.value) || b.fr.value, since: (b.start.value || '').slice(0, 10) } : { fr: '', la: '', since: '' };  // siège vacant
      if (nv.fr === (PAPE && PAPE.fr)) return;
      PAPE = nv; store('missel-pape', JSON.stringify(nv));
      // nouveau pape : on redessine la page ouverte
      if (S.sect === 'messe' && S.ctx) showView(); else if (S.sect === 'prieres' && S.libSel.prieres) showLib('prieres');
    } catch (e) {}
  }
  setTimeout(papeCheck, 4000);
  // titres des lectures et petites rubriques restés en latin dans la traduction française (demande de Ludwig, 5 déc. 2026) :
  // « Sequéntia ++ sancti Evangélii secúndum Lucam » → « Suite ++ du saint Évangile selon saint Luc », etc.
  const FR_EV = { lucam: 'Luc', joannem: 'Jean', matthaeum: 'Matthieu', marcum: 'Marc' };
  const FR_AD = { romanos: 'Romains', ephesios: 'Éphésiens', hebraeos: 'Hébreux', corinthios: 'Corinthiens', philippenses: 'Philippiens', timotheum: 'Timothée',
    galatas: 'Galates', thessalonicenses: 'Thessaloniciens', colossenses: 'Colossiens', titum: 'Tite', philemonem: 'Philémon' };
  const FR_AP = { petri: 'Pierre', jacobi: 'Jacques', joannis: 'Jean', joanni: 'Jean', judae: 'Jude' };
  const FR_LIB = { sapientiae: 'de la Sagesse', genesis: 'de la Genèse', levitici: 'du Lévitique', regum: 'des Rois', exodi: 'de l’Exode', deuteronomii: 'du Deutéronome',
    judith: 'de Judith', numeri: 'des Nombres', machabaeorum: 'des Maccabées', esther: 'd’Esther', esdrae: 'd’Esdras', tobiae: 'de Tobie', ecclesiastici: 'de l’Ecclésiastique',
    proverbiorum: 'des Proverbes', ruth: 'de Ruth', josue: 'de Josué', judicum: 'des Juges', paralipomenon: 'des Chroniques', cantici: 'du Cantique des cantiques' };
  const FR_PR = { isaiae: 'Isaïe', danielis: 'Daniel', jeremiae: 'Jérémie', ezechielis: 'Ézéchiel', joelis: 'Joël', jonae: 'Jonas', amos: 'Amos', osee: 'Osée',
    michaeae: 'Michée', michaeae2: 'Michée', zachariae: 'Zacharie', malachiae: 'Malachie', aggaei: 'Aggée', sophoniae: 'Sophonie', baruch: 'Baruch', habacuc: 'Habacuc' };
  let RUBFR = {};
  fetch('data/t_rub_fr.json').then(r => r.ok ? r.json() : {}).then(j => { RUBFR = j || {}; try { if (S.vl === 'fr' && S.day && S.sect === 'messe') showView(); } catch (e) {} }).catch(() => {});
  function frRubric(ln) {
    const m0 = /^((?:§R[VM]§)?!?\s*)(.*?)(\s*)$/.exec(ln); if (!m0) return ln;
    const pre = m0[1], body = m0[2];
    const n = body.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/æ|ǽ/g, 'ae').replace(/Æ/g, 'Ae').toLowerCase().replace(/\.\s*\w?$/, '').trim();
    const cross = /\+\+?/.test(body) ? ' ++' : '';
    let m, t = null;
    if ((m = /^sequentia\s*(?:\+\+?\s*)*sancti evangel\w*\s+secundum\s+(\w+)/.exec(n)) && FR_EV[m[1]]) t = 'Suite' + cross + ' du saint Évangile selon saint ' + FR_EV[m[1]] + '.';
    else if ((m = /^initium\s*(?:\+\+?\s*)*sancti evangel\w*\s+secundum\s+(\w+)/.exec(n)) && FR_EV[m[1]]) t = 'Commencement' + cross + ' du saint Évangile selon saint ' + FR_EV[m[1]] + '.';
    else if ((m = /^lectio sancti evangel\w*\s+secundum\s+(\w+)/.exec(n)) && FR_EV[m[1]]) t = 'Lecture du saint Évangile selon saint ' + FR_EV[m[1]] + '.';
    else if ((m = /^passio domini nostri jesu christi secundum\s+(\w+)/.exec(n)) && FR_EV[m[1]]) t = 'La Passion de notre Seigneur Jésus-Christ selon saint ' + FR_EV[m[1]] + '.';
    else if ((m = /^lectio (?:prima )?epistolae (?:beati|sancti) pauli apostoli ad (\w+)/.exec(n)) && FR_AD[m[1]]) t = 'Lecture de l’Épître de saint Paul, Apôtre, aux ' + FR_AD[m[1]] + '.';
    else if ((m = /^lectio prima sancti pauli apostoli ad (\w+)/.exec(n)) && FR_AD[m[1]]) t = 'Lecture de la première Épître de saint Paul, Apôtre, aux ' + FR_AD[m[1]] + '.';
    else if ((m = /^lectio epistolae (?:beati|sancti) (\w+) apostoli/.exec(n)) && FR_AP[m[1]]) t = 'Lecture de l’Épître de saint ' + FR_AP[m[1]] + ', Apôtre.';
    else if (/^lectio actuum apostolorum/.test(n)) t = 'Lecture des Actes des Apôtres.';
    else if (/^lectio libri apocalypsis/.test(n)) t = 'Lecture du livre de l’Apocalypse de saint Jean, Apôtre.';
    else if ((m = /^lectio libri (\w+)/.exec(n)) && FR_LIB[m[1]]) t = 'Lecture du livre ' + FR_LIB[m[1]] + '.';
    else if ((m = /^lectio (\w+) prophetae/.exec(n)) && FR_PR[m[1]]) t = 'Lecture du prophète ' + FR_PR[m[1]] + '.';
    if (t) return pre + t + m0[3];
    // rubriques de la Semaine sainte traduites (data/t_rub_fr.json, traduction faite pour l'app)
    if (RUBFR[body]) return pre + RUBFR[body] + m0[3];
    if (RUBFR[ln.trim()]) return RUBFR[ln.trim()];
    return ln.replace('(Tunc, detecto Calice, dicit:)', '(Alors, ayant découvert le calice, il dit :)').replace(/\(Hic genuflectitur\)/g, '(Ici, on fait la génuflexion)').replace(/Hic genuflectitur, et pausatur aliquantulum\.?/g, 'Ici, on fait la génuflexion et l’on s’arrête un moment.')
      .replace(/^(R\.\s*)Leváte\.$/, '$1Levez-vous.').replace(/^(v\.|V\.)\s*Orémus\.?:?\s*$/, '$1 Prions.').replace(/^Flectámus génua\.?$/, 'Fléchissons les genoux.');
  }
  function fmt(lines, ctx) {
    if (typeof lines === 'string') lines = lines.split('\n');
    const out = [];
    let i = 0;
    const L = [];
    for (let ln of lines) {
      if (/^(§R[VM]§)?!x!/.test(ln)) continue;
      if (/^wait\d+/.test(ln.trim())) continue;
      ln = ln.replace(/\s*wait\d+\s*/g, ' ').replace(/<\/?(em|i)>/g, '*').replace(/<\/?[a-z][^>]*>/gi, '');
      ln = papeSub(ln);
      if (L.length && /~\s*$/.test(L[L.length - 1])) L[L.length - 1] = L[L.length - 1].replace(/~\s*$/, ' ') + ln.replace(/^§R[VM]§/, '').replace(/^!/, '');
      else L.push(ln);
    }
    for (let ln of L) {
      ln = ln.replace(/\s+$/, '');
      // indications restées en latin dans la traduction française
      if (S.vl === 'fr' && ctx && ctx.lang === 'fr') ln = frRubric(ln);
      if (S.vl === 'fr') ln = ln.replace('Et extendens ac jungens manus, clara voce dicit:', 'Puis, étendant et joignant les mains, il dit à haute voix :')
        .replace('Postea Sacerdos, junctis manibus, facit absolutionem, dicens:', 'Puis le prêtre, les mains jointes, donne l’absolution en disant :');
      if (!ln.trim()) continue;
      if (ln === '_' || /^_\s*$/.test(ln)) { out.push('<div class="sep"></div>'); continue; }
      if (/^&Gloria\s*$/.test(ln)) {
        if (ctx && ctx.noGloriaPatri) continue;
        const g = prayer(ctx && ctx.lang || 'la', 'Gloria');
        out.push(fmt(g, ctx));
        continue;
      }
      if (/^[&$]/.test(ln)) continue;
      let m;
      // indications restées en latin ou abîmées dans les données traduites
      if (/^(§R[VM]§)?!/.test(ln)) {
        ln = ln.replace(/\s*\*D\b.*$/, '');

      }
      if ((m = /^§RM§(.*)/.exec(ln))) {
        const t = m[1].replace(/^!\s*/, '').replace(/^\((.*)\)\s*$/, '$1').trim();
        if (t) out.push('<p class="rub rub-m' + (t.length > 90 ? ' long' : '') + '">' + inline(t) + '</p>');
        continue;
      }
      if ((m = /^§RV§(.*)/.exec(ln))) {
        const t = m[1].replace(/^!\s*/, '').replace(/^\((.*)\)\s*$/, '$1').trim();
        if (t) out.push('<p class="rub rub-v' + (t.length > 90 ? ' long' : '') + '">' + inline(t) + '</p>');
        continue;
      }
      if (ctx && ctx.dropInline) ln = ln.replace(/\s*\((?!\s*All[eé]l)[^()]{2,}\)\s*/g, ' ').replace(/\s{2,}/g, ' ');
      if ((m = /^!!!(.*)/.exec(ln))) { out.push('<p class="big">' + inline(m[1]) + '</p>'); continue; }
      if ((m = /^!!(.*)/.exec(ln))) { out.push('<p class="sub">' + inline(m[1]) + '</p>'); continue; }
      if ((m = /^!(.*)/.exec(ln))) {
        const t = m[1].trim();
        if (/^\*/.test(t)) continue;
        if (/^(Ps|Ps\.|[1-4]?\s?[A-Z][a-zæ]{1,9}\.?)\s*\d+[\s,:.]/.test(t) && t.length < 60) out.push('<span class="ref">' + esc(t) + '</span>');
        else out.push('<p class="rub' + (t.length > 90 ? ' long' : '') + '">' + inline(t) + '</p>');
        continue;
      }
      if ((m = /^#+\s*(.*)/.exec(ln))) { out.push('<p class="sub">' + esc(m[1]) + '</p>'); continue; }
      if ((m = /^\((.*)\)\s*$/.exec(ln))) { out.push('<p class="rub">' + inline(m[1]) + '</p>'); continue; }
      if ((m = /^v\.\s*(.*)/.exec(ln))) { out.push('<p>' + inline(m[1]) + '</p>'); continue; }
      if ((m = /^V\.\s*(.*)/.exec(ln))) { out.push('<p><span class="vr">℣.</span>' + inline(m[1]) + '</p>'); continue; }
      if ((m = /^r\.\s*(.*)/.exec(ln))) { out.push('<p>' + inline(m[1]) + '</p>'); continue; }
      if ((m = /^R\.\s*(.*)/.exec(ln))) { out.push('<p><span class="vr">℟.</span>' + inline(m[1]) + '</p>'); continue; }
      if ((m = /^(Le père|Tous|Un enfant)\s*:\s*(.*)/.exec(ln))) { out.push('<p class="fam-l"><span class="who-f">' + m[1] + '</span>' + inline(m[2]) + '</p>'); continue; }
      if ((m = /^([SMDOPC])\.\s+(.*)/.exec(ln))) { out.push('<p><span class="who">' + m[1] + '.</span>' + inline(m[2]) + '</p>'); continue; }
      if ((m = /^(Ant\.|Ps\.)\s*(.*)/.exec(ln))) { out.push('<p><span class="who">' + m[1] + '</span>' + inline(m[2]) + '</p>'); continue; }
      out.push('<p>' + inline(ln) + '</p>');
    }
    return out.join('');
  }
  // une indication (rubrique) sur sa propre ligne, et non une référence biblique
  const isRefTxt = t => /^(Ps|Ps\.|[1-4]?\s?[A-Z][a-zæ]{1,9}\.?)\s*\d+[\s,:.]/.test(t) && t.length < 60;
  function isRubLine(l) {
    const t = (l || '').trim();
    if (/^!x!/.test(t)) return false;
    if (/^![^!*]/.test(t)) return !isRefTxt(t.slice(1).trim());
    return /^\([^()]*\)$/.test(t);
  }
  // les indications latines sont remplacées par celles de la traduction (même ordre)
  function swapRubrics(la, fr) {
    const L = (Array.isArray(la) ? la : String(la || '').split('\n'));
    const F = (Array.isArray(fr) ? fr : String(fr || '').split('\n'));
    // une indication de la traduction peut tenir sur plusieurs lignes reliées par « ~ » : c'est une seule indication (Ludwig, 8 déc. 2026)
    const vr = [], gi = [];
    F.forEach((l, i) => { if (!isRubLine(l)) return; const g = vr.length && gi[i - 1] !== undefined && /~\s*$/.test(F[i - 1]) ? gi[i - 1] : vr.push([]) - 1; vr[g].push(l); gi[i] = g; });
    const one = g => g.map((l, i) => (i ? l.trim().replace(/^!\s*/, '') : l.trim()).replace(/\s*~\s*$/, '')).join(' ');
    let k = 0;
    const laOut = L.map(l => isRubLine(l) ? '§RV§' + (vr[k] ? one(vr[k++]) : '') : l);
    // côté traduction, on marque les indications recopiées au-dessus du latin
    const frOut = F.map((l, i) => (gi[i] !== undefined && gi[i] < k) ? '§RM§' + l : l);
    return [laOut, frOut];
  }
  function pair(la, fr, ctx) {
    const hasV = !!fr && (Array.isArray(fr) ? fr.join('\n') : String(fr)).trim() !== (Array.isArray(la) ? la.join('\n') : String(la || '')).trim();
    if (hasV) [la, fr] = swapRubrics(la, fr);
    // « &Gloria » (Gloire au Père) déplié en ses deux lignes, pour que chaque ligne latine ait sa traduction juste dessous (Ludwig, 8 déc. 2026)
    if (hasV) { const gx = (t, lg) => [].concat(...(Array.isArray(t) ? t : String(t || '').split('\n')).map(l => /^&Gloria\s*$/.test(l) ? (ctx && ctx.noGloriaPatri ? [] : [].concat(prayer(lg, 'Gloria') || []).join('\n').split('\n')) : [l]));
      la = gx(la, 'la'); fr = gx(fr, 'fr'); }
    const c1 = Object.assign({}, ctx, { lang: 'la', dropInline: hasV && S.lang !== 'la' }), c2 = Object.assign({}, ctx, { lang: 'fr' });
    // phrase par phrase : quand le latin et la traduction ont le même découpage, chaque verset latin
    // est suivi de sa traduction (téléphone) ou aligné en face (deux colonnes)
    // indications en rouge sur toute la largeur, puis le latin et sa traduction en face, morceau par morceau (Ludwig, 8 déc. 2026)
    if (hasV) {
      const LA = la.slice(), FR = fr.slice(), nR = LA.filter(l => /^§RV§/.test(l)).length;
      const contRM = (ls, i) => i > 0 && /^§RM§/.test(ls[i]) && /^§RM§/.test(ls[i - 1]) && /~\s*$/.test(ls[i - 1]);   // suite d'une indication sur plusieurs lignes
      if (S.lang === 'both' && nR && nR === FR.filter((l, i) => /^§RM§/.test(l) && !contRM(FR, i)).length) {
        const cut = (ls, re) => { const out = [{ r: null, t: [] }]; ls.forEach((l, i) => { if (contRM(ls, i)) return; if (re.test(l)) out.push({ r: l, t: [] }); else out[out.length - 1].t.push(l); }); return out; };
        const CA = cut(LA, /^§RV§/), CF = cut(FR, /^§RM§/);
        let h = '';
        CA.forEach((ch, k) => {
          if (ch.r) h += '<div class="il-rub">' + fmt([ch.r.replace(/^§RV§/, '')], c2) + '</div>';
          const A = textUnits(ch.t), F = textUnits(CF[k].t);
          if (!A.length && !F.length) return;
          if (A.length > 1 && A.length === F.length) h += A.map((u, i) => '<div class="il"><div class="la">' + fmt(u, c1) + '</div><div class="fr" lang="' + vlAttr() + '">' + fmt(F[i], c2) + '</div></div>').join('');
          else h += '<div class="il"><div class="la">' + fmt(ch.t, c1) + '</div><div class="fr" lang="' + vlAttr() + '">' + fmt(CF[k].t.length ? CF[k].t : ch.t, c2) + '</div></div>';
        });
        return '<div class="pair ilv">' + h + '</div>';
      }
    }
    if (hasV) {
      const A = textUnits(la), F = textUnits(fr);
      if (A.length > 1 && A.length === F.length)
        return '<div class="pair ilv">' + A.map((u, i) => '<div class="il"><div class="la">' + fmt(u, c1) + '</div><div class="fr" lang="' + vlAttr() + '">' + fmt(F[i], c2) + '</div></div>').join('') + '</div>';
    }
    return '<div class="pair"><div class="la">' + fmt(la || '', c1) + '</div><div class="fr" lang="' + vlAttr() + '">' + fmt(fr || la || '', c2) + '</div></div>';
  }
  // découpe un texte en versets (une ligne, ou plusieurs lignes reliées par « ~ ») ; ignore les lignes vides et les variantes « !x! »
  function textUnits(t) {
    const lines = (Array.isArray(t) ? t : String(t || '').split('\n')).filter(l => l.trim() && !/^(§R[VM]§)?!x!/.test(l) && !/^wait\d+\s*$/.test(l.trim()));
    const out = [];
    for (const l of lines) { const last = out[out.length - 1]; if (last && /~\s*$/.test(last[last.length - 1])) last.push(l); else out.push([l]); }
    return out;
  }

  // ------------------------------------------------------------------ contexte liturgique du jour
  function rule(m) { return (m && m.rule || []).join('\n'); }
  function hasLine(m, re) { return (m && m.rule || []).some(l => re.test(l.trim())); }

  function alleluiaFix(t, paschal) {
    if (!t) return t;
    return paschal ? t.replace(/\((\s*[Aa]ll[eé]l[uú][ij]a[^)]*)\)/g, '$1') : t.replace(/\s*\(\s*[Aa]ll[eé]l[uú][ij]a[^)]*\)/g, '');
  }

  function sec(m, name) { return m && m.secs[name]; }

  // ------------------------------------------------------------------ choix de l'ordinaire chanté
  // choix de l'ordinaire (remarque du directeur spirituel de Ludwig, déc. 2026) : la messe du Kyriale indiquée pour un jour
  // n'est qu'un CONSEIL. On peut choisir une autre messe entière (I à XVIII) et/ou chaque pièce (ad libitum compris).
  // Ordre : choix pour cette messe (missel-ky-jour[date]) > choix pour toutes les messes (missel-ky) > messe conseillée.
  // Chaque choix : { m: n° de messe (0 = I … 17 = XVIII), kyrie, gloria, credo, sanctus, agnus : id de partition }
  const KY_PARTS = [['kyrie', 'Kyrie'], ['gloria', 'Gloria'], ['credo', 'Credo'], ['sanctus', 'Sanctus'], ['agnus', 'Agnus Dei']];
  const kyGet = k => { try { return JSON.parse(store(k) || '{}') || {}; } catch (e) { return {}; } };
  const kyAll = () => kyGet('missel-ky');
  const kyDay = d => (kyGet('missel-ky-jour')[d] || {});
  function kyriale(day, m, ctx) {
    const rec = kyrialeRec(day, m, ctx), O = S.chants.ordinary;
    // le Credo : réglage habituel (Credo III de base), modifiable comme les autres pièces
    const credoDef = +(store('missel-credo') || 749), credoName = id => ((S.chants.credo.find(c => c[0] === id) || [])[1]) || 'Credo';
    const out = Object.assign({}, rec, { rec: rec.name || '', recNum: O.indexOf(rec), credo: [credoDef, credoName(credoDef)] });
    if (ctx.requiem) { out.requiem = true; return out; }   // messe des défunts : chants propres, pas de choix
    const A = kyAll(), D = kyDay(ctx.iso || iso(S.date));
    const mass = D.m != null ? D.m : A.m;
    if (mass != null && O[mass]) {
      const M = O[mass];
      ['kyrie', 'gloria', 'sanctus', 'agnus', 'benedicamus', 'ite'].forEach(k => { if (M[k]) out[k] = M[k]; });
      out.name = M.name; out.num = mass;
    }
    const nm = id => (S.chants.meta[id] || [])[1] || '';
    KY_PARTS.forEach(([k]) => { const id = D[k] != null ? D[k] : A[k]; if (id) out[k] = [+id, k === 'credo' ? credoName(+id) : nm(id)]; });
    out.custom = mass != null || KY_PARTS.some(([k]) => (D[k] != null ? D[k] : A[k]));
    return out;
  }
  const ROM = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII'][n] || String(n);
  const kyMassLabel = i => { const M = S.chants.ordinary[i]; return 'Messe ' + ROM(i + 1) + (M && M.name ? ' · ' + M.name : ''); };
  // petite ligne tout en haut de la messe : chants choisis, « conseillée » ou « votre choix », bouton Changer
  function kyChip(ky) {
    if (!ky || !ky.kyrie || ky.requiem || S.mode === 'texte') return '';
    const lbl = ky.num != null ? kyMassLabel(ky.num) : ky.recNum >= 0 && ky.recNum < 18 ? kyMassLabel(ky.recNum) : 'Messe du jour';
    return '<div class="kychip"><span class="kychip-t">Chants de l’ordinaire : <b>' + esc(lbl) + '</b> <i class="' + (ky.custom ? 'mine' : 'rec') + '">' + (ky.custom ? 'votre choix' : 'conseillée') + '</i></span>' +
      '<button type="button" class="btn kychip-b" data-ky-open="1">Changer</button></div>';
  }
  // fenêtre de choix : pour toutes les messes (de base) ou pour cette messe seulement
  function kyOptions(k, cur) {
    const O = S.chants.ordinary, meta = id => (S.chants.meta[id] || [])[1] || '';
    let h = '<option value="">' + (k === 'm' ? 'Conseillée selon le jour' : k === 'credo' ? 'Credo habituel (réglages)' : 'Celui de la messe choisie') + '</option>';
    if (k === 'm') return h + O.slice(0, 18).map((M, i) => '<option value="' + i + '"' + (String(cur) === String(i) ? ' selected' : '') + '>' + esc(kyMassLabel(i)) + '</option>').join('');
    if (k === 'credo') return h + S.chants.credo.map(([id, n]) => '<option value="' + id + '"' + (+cur === id ? ' selected' : '') + '>' + esc(n) + '</option>').join('');
    const ids = []; O.slice(0, 18).forEach((M, i) => { if (M[k] && !ids.includes(M[k][0])) ids.push(M[k][0]); });
    const opt = id => '<option value="' + id + '"' + (+cur === id ? ' selected' : '') + '>' + esc(meta(id)) + '</option>';
    return h + '<optgroup label="Kyriale">' + ids.map(opt).join('') + '</optgroup>' + '<optgroup label="Ad libitum">' + ((S.chants.adlib || {})[k] || []).map(opt).join('') + '</optgroup>';
  }
  function kyDlg(scope) {
    let d = $('#kyDlg');
    if (!d) { d = document.createElement('dialog'); d.id = 'kyDlg'; d.className = 'mcdlg offdlg kydlg'; d.setAttribute('aria-labelledby', 'kyTtl'); document.body.appendChild(d);
      d.addEventListener('click', e => {
        if (e.target === d || e.target.closest('[data-ky-close]')) { d.close(); return; }
        const sc = e.target.closest('[data-ky-scope]'); if (sc) { kyDlg(sc.dataset.kyScope); return; }
        if (e.target.closest('[data-ky-reset]')) { kySave(d.dataset.scope, {}); kyDlg(d.dataset.scope); }
      });
      d.addEventListener('change', e => { const sel = e.target.closest('[data-ky]'); if (!sel) return;
        const c = d.dataset.scope === 'jour' ? kyDay(kyIso()) : kyAll(); if (sel.value === '') delete c[sel.dataset.ky]; else c[sel.dataset.ky] = +sel.value;
        kySave(d.dataset.scope, c); kyDlg(d.dataset.scope); });
    }
    scope = scope || (Object.keys(kyDay(kyIso())).length ? 'jour' : 'tout'); d.dataset.scope = scope;
    const c = scope === 'jour' ? kyDay(kyIso()) : kyAll(), ky = S.ctx && S.ctx.kyriale;
    d.innerHTML = '<div class="os-body ky-body"><p class="os-k">Chants de l’ordinaire</p><div class="os-head"><h2 id="kyTtl">Choisir les chants</h2></div>' +
      '<p class="ky-note">La messe du Kyriale indiquée pour un jour est un <b>conseil</b> : on peut en prendre une autre, ou choisir chaque chant, y compris les chants <i>ad libitum</i>. Suivez l’usage de votre église.</p>' +
      '<div class="seg ky-scope" role="group" aria-label="Pour quelles messes"><button type="button" data-ky-scope="tout" aria-pressed="' + (scope === 'tout') + '">Toutes les messes</button><button type="button" data-ky-scope="jour" aria-pressed="' + (scope === 'jour') + '">Cette messe' + (S.date ? ' (' + esc(S.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })) + ')' : '') + '</button></div>' +
      (ky && ky.recNum >= 0 && ky.recNum < 18 ? '<p class="ky-rec">Conseillée ce jour : <b>' + esc(kyMassLabel(ky.recNum)) + '</b></p>' : '') +
      '<label class="ky-row"><span>Messe entière</span><select data-ky="m">' + kyOptions('m', c.m) + '</select></label>' +
      '<p class="ky-sub">Ou chaque chant :</p>' +
      KY_PARTS.map(([k, t]) => '<label class="ky-row"><span>' + t + '</span><select data-ky="' + k + '">' + kyOptions(k, c[k]) + '</select></label>').join('') +
      (scope === 'jour' ? '<p class="ky-note">Pour cette messe seulement, à la place du choix fait pour toutes les messes.</p>' : '') +
      '<div class="os-small ky-btns"><button type="button" class="os-close" data-ky-reset="1">' + (scope === 'jour' ? 'Comme les autres messes' : 'Revenir aux chants conseillés') + '</button><button type="button" class="os-close" data-ky-close="1">Fermer</button></div></div>';
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  }
  const kyIso = () => (S.ctx && S.ctx.iso) || iso(S.date || new Date());
  function kySave(scope, c) {
    Object.keys(c).forEach(k => { if (c[k] == null || c[k] === '') delete c[k]; });
    if (scope === 'jour') { const all = kyGet('missel-ky-jour'), k = kyIso(); if (Object.keys(c).length) all[k] = c; else delete all[k];
      // on ne garde que les choix des 2 derniers mois et de l'avenir
      const lim = iso(new Date(Date.now() - 60 * 864e5)); Object.keys(all).forEach(x => { if (x < lim) delete all[x]; });
      store('missel-ky-jour', JSON.stringify(all)); }
    else store('missel-ky', JSON.stringify(c));
    if (S.ctx && S.day) { S.ctx.kyriale = kyriale(S.day, S.ctx.m, S.ctx); try { showView(); } catch (e) {} }
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-ky-open]')) { e.preventDefault(); kyDlg(e.target.closest('[data-ky-open]').dataset.kyScope); } });
  function kyrialeRec(day, m, ctx) {
    const O = S.chants.ordinary;
    if (ctx.requiem) return O[20];
    if (ctx.paschal) return O[0];
    if (/Commune\/C10/.test(day.winner)) return O[9];
    if (day.sunday && /^Tempora\/(Adv|Quad)/.test(day.winner)) return O[16];
    if (/Mari/.test(day.title) && day.classe !== 'IV') return O[8];
    if (day.classe === 'I') return O[1];
    if (day.classe === 'II' && !/^Tempora/.test(day.winner)) return O[3];
    if (day.sunday) return /^(Adv|Quad)/.test(day.weekname) ? O[16] : O[10];
    if (/^Tempora\/(Adv|Quad|093)/.test(day.winner) || /Vigil|Quattuor/i.test(day.title)) return O[17];
    if (/^Nat/.test(day.weekname) || /^Sancti\/01-0[2-5]/.test(day.winner)) return O[14];
    if (day.classe === 'III') return O[11];
    return O[15];
  }

  // ------------------------------------------------------------------ partitions
  const PLAY_SVG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z"/></svg>';
  // boutons de lecture : juste le rond avec le triangle, sans texte (Ludwig, 7 déc. 2026) ; pendant la lecture, un carré pour arrêter
  const STOP_SVG = '<svg class="vxp-st" viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3.5" width="9" height="9" rx="1.5"/></svg>';
  // auto = partition affichée directement (propres) ; sinon bouton « Afficher la partition » (ordinaire)
  function chantBlock(ids, label, auto, force) {
    if (S.mode === 'texte' && !force && !(S.sect === 'messe' && msCards() && cardsOK()) && !(S.sect === 'chants' && mcOn())) return '';   // chants en cartes : partition au dos   // messe en cartes : la partition est au dos  // force : partitions demandées exprès (Angélus, Salve Regina chantés)
    auto = true;
    ids = (Array.isArray(ids) ? ids : [ids]).filter(Boolean);
    return ids.map(id => {
      const meta = S.chants.meta[id] || [];
      const mode = meta[2] && ROMAN[+meta[2]] ? ' · mode ' + ROMAN[+meta[2]] : '';
      return '<div class="chant" data-id="' + id + '" data-label="' + esc(label) + '"' + (auto ? ' data-auto="1"' : '') + '>' +
        '<div class="chant-bar">' +
        '<button class="play" data-act="play">' + PLAY_SVG + '<span>Jouer la partition</span></button>' +
        (auto ? '' : '<button class="showsc" data-act="score" aria-expanded="false">Afficher la partition</button>') +
        '<span class="chant-name">' + esc(meta[1] || '') + mode + '</span>' +
        '</div><div class="score"' + (auto ? '' : ' hidden') + '></div></div>';
    }).join('');
  }

  function cleanGabc(raw) {
    let body = raw.includes('%%') ? raw.slice(raw.indexOf('%%') + 2) : raw;
    body = body.replace(/^\s+/, '')
      .replace(/\\hspace\{[^}]*\}/g, '')
      .replace(/(?:\(Z\)\s*)?<alt>.*?<\/alt>/gi, '')
      .replace(/<v>.*?<\/v>/g, '')
      .replace(/\[[ou]ll:[01]?[{}][01]?\]/ig, '')
      // rappels sans notes (« R/. Parce. », « Repetitur : ») : on garde seulement le saut de ligne
      .replace(/[^()]*\(\s+Z(-?)\)/g, ' (Z$1)').replace(/<i>Repetitur:?<\/i>\(\)/g, '');
    const hd = {};
    raw.slice(0, raw.indexOf('%%') > 0 ? raw.indexOf('%%') : 0).split('\n').forEach(l => {
      const i = l.indexOf(':'); if (i > 0) hd[l.slice(0, i).trim().toLowerCase()] = l.slice(i + 1).trim().replace(/;$/, '');
    });
    return { body, hd };
  }
  const ABBR = { introitus: 'Ant.', graduale: 'Resp.', alleluia: 'Alleluia', tractus: 'Tract.', offertorium: 'Off.', communio: 'Comm.', sequentia: 'Seq.', kyriale: '' };

  // couleurs réelles (pas de currentColor : Safari le perd dans les glyphes)
  function scoreColors(print) {
    if (print) return { ink: '#000000', neg: '#ffffff' };
    const cs = getComputedStyle(document.documentElement);
    return { ink: cs.getPropertyValue('--ink').trim() || '#1d1b1a', neg: cs.getPropertyValue('--sheet').trim() || '#ffffff' };
  }
  function paintSvg(svg, col) {
    svg.querySelectorAll('[fill]').forEach(e => { const v = e.getAttribute('fill'); if (v === 'currentColor' || /^#(000|000000)$/i.test(v)) e.setAttribute('fill', col.ink); else if (/exsurge-negative|^#fff(fff)?$/i.test(v)) e.setAttribute('fill', col.neg); });
    svg.querySelectorAll('[stroke]').forEach(e => { if (e.getAttribute('stroke') === 'currentColor') e.setAttribute('stroke', col.ink); });
    svg.querySelectorAll('defs .glyph, defs g').forEach(e => { if (!e.hasAttribute('fill')) e.removeAttribute('fill'); });
    svg.setAttribute('color', col.ink); svg.style.color = col.ink;
    svg.setAttribute('fill', col.ink);
    svg.querySelectorAll('use, text, path, rect, polygon, circle, ellipse').forEach(e => { if (!e.closest('defs') && !e.hasAttribute('fill') && !(e.getAttribute('style') || '').includes('fill')) e.setAttribute('fill', col.ink); });
  }
  function makeCtxt(col, print) {
    col = col || scoreColors();
    const ctxt = new exsurge.ChantContext(exsurge.TextMeasuringStrategy.Canvas);
    try { ctxt.lineBreaking = 'optimal'; } catch (e) {}
    ctxt.condenseLineAmount = 1;
    ctxt.setGlyphScaling(1 / 16);
    ctxt.textColor = col.ink;
    ctxt.staffLineColor = ctxt.neumeLineColor = ctxt.dividerLineColor = col.ink;
    ctxt.negativeFillColor = col.neg;
    ctxt.setFont("'Crimson Text', 'EB Garamond', Georgia, serif", 18);
    ctxt.spaceBetweenSystems = 0;
    if (ctxt.textStyles && ctxt.textStyles.dropCap) ctxt.textStyles.dropCap.size = 52;
    if (ctxt.textStyles && ctxt.textStyles.annotation) ctxt.textStyles.annotation.size = 12;
    ctxt.specialCharProperties['font-family'] = "'EB Garamond', Georgia, serif";
    ctxt.specialCharProperties['font-weight'] = '400';
    if (print) {
      // PDF : la police est mesurée et dessinée à l'identique (elle est intégrée dans l'image)
      ctxt.setFont("'MisselPrint', serif", 18);
      if (ctxt.textStyles.dropCap) ctxt.textStyles.dropCap.size = 52;
      if (ctxt.textStyles.annotation) ctxt.textStyles.annotation.size = 12;
      ctxt.specialCharProperties['font-family'] = "'MisselPrint', serif";
      ctxt.rubricColor = PDF_ACC;
      ctxt.specialCharProperties.fill = PDF_ACC;
      try { ctxt.defIdPrefix = 'p-'; } catch (e) {}
    }
    return ctxt;
  }

  async function renderScore(box) {
    const el = box.querySelector('.score');
    if (box._score) return box._score;
    el.hidden = false;
    el.innerHTML = '<div class="score-msg">Gravure de la partition…</div>';
    const id = +box.dataset.id;
    const raw = box.dataset.gabc || await gabc(id);   // leçons de grégorien : petite partition écrite dans la page
    if (!raw) { el.innerHTML = '<div class="score-msg">Partition indisponible.</div>'; return null; }
    const { body, hd } = cleanGabc(raw);
    try {
      const col = scoreColors(!!box.dataset.print);
      const ctxt = makeCtxt(col, !!box.dataset.print);
      const mappings = exsurge.Gabc.createMappingsFromSource(ctxt, body);
      const score = new exsurge.ChantScore(ctxt, mappings, !/kyriale/i.test(hd['office-part'] || ''));
      const part = (hd['office-part'] || '').toLowerCase();
      const ab = ABBR[part] !== undefined ? ABBR[part] : '';
      const md = ROMAN[+hd.mode] || '';
      try {
        if (ab && md) score.annotation = new exsurge.Annotations(ctxt, '%' + ab + '%', '%' + md + '%');
        else if (md) score.annotation = new exsurge.Annotations(ctxt, '%' + md + '%');
      } catch (e) {}
      const st = { score, ctxt, width: 0, col };
      box._score = st;
      layoutScore(box, true);
      return st;
    } catch (e) {
      console.error(e);
      el.innerHTML = '<div class="score-msg">Cette partition n’a pas pu être gravée.</div>';
      return null;
    }
  }
  function layoutScore(box, force) {
    const st = box._score; if (!st) return;
    const el = box.querySelector('.score');
    const w = Math.max(box.closest('.pcard') ? 120 : 260, Math.floor(el.clientWidth || box.clientWidth || 600));   // sur les cartes, partition agrandie (--scz) : moins de notes par ligne
    if (!force && Math.abs(w - st.width) < 8) return;
    st.width = w;
    st.ctxt.width = w;
    st.score.performLayout(st.ctxt);
    st.score.layoutChantLines(st.ctxt, w);
    const svg = st.score.createSvgNode(st.ctxt);
    paintSvg(svg, st.col);
    el.innerHTML = '';
    el.appendChild(svg);
  }
  // nouveau thème : regraver les partitions dans la bonne couleur
  function recolorScores() {
    document.querySelectorAll('.chant').forEach(b => {
      if (!b._score || b.dataset.print || Player.box === b) return;
      b._score = null;
      renderScore(b);
    });
  }
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => setTimeout(recolorScores, 50)); } catch (e) {}
  let rsz;
  window.addEventListener('resize', () => {
    clearTimeout(rsz);
    rsz = setTimeout(() => document.querySelectorAll('.chant').forEach(b => { if (b._score && !b.querySelector('.score').hidden && !(Player.box === b)) layoutScore(b); }), 250);
  });

  // ------------------------------------------------------------------ lecteur audio
  // La mélodie est calculée hors ligne (OfflineAudioContext) en fichier WAV, puis jouée par un
  // élément <audio> : il sonne même en mode silencieux sur iPhone et dans les applications.
  const SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAIlYAAESsAAACABAAZGF0YQAAAAA=';
  function wavBlob(buf) {
    const ch = buf.getChannelData(0), n = ch.length, sr = buf.sampleRate;
    const ab = new ArrayBuffer(44 + n * 2), v = new DataView(ab);
    const w = (o, str) => { for (let i = 0; i < str.length; i++) v.setUint8(o + i, str.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
    let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(ch[i]));
    const g = peak > 0 ? 0.89 / peak : 1;
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, ch[i] * g)) * 0x7fff, true);
    return new Blob([ab], { type: 'audio/wav' });
  }
  const Player = {
    audio: null, box: null, events: [], key: 0, tempo: 160, unit: 60 / 160, offT: 0, idx: 0, raf: 0, url: null, cur: null, gen: 0,
    unlock() {
      // à appeler pendant le toucher : débloque le lecteur sur iPhone/Android
      try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
      if (!this.audio) {
        const a = this.audio = new Audio();
        a.setAttribute('playsinline', ''); a.preload = 'auto';
        a.addEventListener('ended', () => this.stop());
      }
      if (!this.unlocked) { this.audio.src = SILENT_WAV; const pr = this.audio.play(); if (pr && pr.catch) pr.catch(() => {}); this.unlocked = true; }
    },
    build(score) {
      const pitches = score.getPlaybackPitches();
      const flat = [];
      score.notations.forEach(n => { if (n.notes && n.notes.length) n.notes.forEach(x => flat.push(x)); else flat.push(n); });
      const isNote = x => x instanceof exsurge.Note && pitches.has(x);
      const vals = Array.from(pitches.values());
      if (!vals.length) return [];
      const lo = Math.min(...vals), hi = Math.max(...vals);
      const base = 57 - Math.round((lo + hi) / 2); // centre de la tessiture vers la3
      const evs = [];
      let t = 0;
      flat.forEach((x, i) => {
        if (isNote(x)) {
          let d = 1;
          const next = flat[i + 1] && isNote(flat[i + 1]) ? flat[i + 1] : null;
          if (x.morae && x.morae.length) d = 2;
          else if (next && (next.morae && next.morae.length > 1 || next.shape === exsurge.NoteShape.Quilisma)) d = 1.8;
          else if (x.episemata && x.episemata.length) d = 1.5;
          evs.push({ t, d, midi: pitches.get(x) + base, el: x.svgNode || null });
          t += d;
        } else if (exsurge.FullBar && (x instanceof exsurge.FullBar || x instanceof exsurge.DoubleBar)) t += 1.6;
        else if (exsurge.HalfBar && x instanceof exsurge.HalfBar) t += 0.8;
        else if (exsurge.QuarterBar && x instanceof exsurge.QuarterBar) t += 0.25;
      });
      return evs;
    },
    // synthèse directe des échantillons (rapide, même pour un Credo entier)
    async renderFrom(idx) {
      const unit = 60 / this.tempo, off = this.events[idx].t;
      const last = this.events[this.events.length - 1];
      const sr = 22050;
      const n = Math.ceil(((last.t + last.d - off) * unit + 2.5) * sr);
      const x = new Float32Array(n);
      const A = Math.floor(0.045 * sr), Rl = Math.floor(0.14 * sr);
      for (let i = idx; i < this.events.length; i++) {
        const e = this.events[i];
        const f = 440 * Math.pow(2, (e.midi + this.key - 69) / 12), inc = f / sr;
        const s0 = Math.floor(((e.t - off) * unit + 0.05) * sr), len = Math.floor(e.d * unit * 0.98 * sr);
        let ph = 0;
        for (let k = 0; k < len + Rl && s0 + k < n; k++) {
          const env = k < A ? k / A : k < len ? 1 : Math.exp(-6 * (k - len) / Rl);
          const tri = 4 * Math.abs(ph - Math.floor(ph + 0.5)) - 1;
          const p2 = ph * 2;
          x[s0 + k] += env * (0.55 * tri + 0.16 * Math.sin(2 * Math.PI * p2) + 0.12 * Math.sin(2 * Math.PI * ph));
          ph += inc; if (ph >= 1) ph -= 1;
        }
        if (i % 60 === 59) await new Promise(r => setTimeout(r, 0));
      }
      // adoucissement (passe-bas) puis réverbération (peignes + passe-tout)
      let lp = 0; for (let i = 0; i < n; i++) { lp += 0.35 * (x[i] - lp); x[i] = lp; }
      const sc = sr / 44100, combs = [1116, 1188, 1277, 1356].map(d => ({ b: new Float32Array(Math.floor(d * sc)), i: 0, f: 0 }));
      const aps = [556, 441].map(d => ({ b: new Float32Array(Math.floor(d * sc)), i: 0 }));
      const y = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const inp = x[i] * 0.2; let o = 0;
        for (const c of combs) { const v = c.b[c.i]; c.f = v * 0.6 + c.f * 0.4; c.b[c.i] = inp + c.f * 0.82; if (++c.i >= c.b.length) c.i = 0; o += v; }
        for (const a of aps) { const v = a.b[a.i]; const w = o + v * 0.5; a.b[a.i] = w; o = v - w * 0.5; if (++a.i >= a.b.length) a.i = 0; }
        y[i] = x[i] * 0.8 + o * 0.5;
      }
      return { blob: wavBlob({ getChannelData: () => y, sampleRate: sr }), unit, off };
    },
    // partitions à plusieurs voix : notes en secondes, la voix choisie devant, les autres doucement
    async renderPoly() {
      const { piece, voice } = this.poly, sp = this.tempo / 160, sr = 22050;
      const evs = [];
      piece.voices.forEach((v, i) => { const g = voice < 0 ? 0.75 : i === voice ? 1 : 0.16; v.n.forEach(([t, d, m]) => evs.push([t / sp, d / sp, m, g])); });
      const end = Math.max(...evs.map(e => e[0] + e[1]));
      const n = Math.ceil((end + 2.5) * sr), x = new Float32Array(n);
      const A = Math.floor(0.03 * sr), Rl = Math.floor(0.12 * sr);
      for (let i = 0; i < evs.length; i++) {
        const [t, d, m, g] = evs[i];
        const inc = 440 * Math.pow(2, (m + this.key - 69) / 12) / sr;
        const s0 = Math.floor((t + 0.05) * sr), len = Math.floor(d * 0.97 * sr);
        let ph = 0;
        for (let k = 0; k < len + Rl && s0 + k < n; k++) {
          const env = (k < A ? k / A : k < len ? 1 - 0.25 * (k / Math.max(len, 1)) : 0.75 * Math.exp(-6 * (k - len) / Rl)) * g;
          const tri = 4 * Math.abs(ph - Math.floor(ph + 0.5)) - 1;
          x[s0 + k] += env * (0.5 * tri + 0.16 * Math.sin(4 * Math.PI * ph) + 0.12 * Math.sin(2 * Math.PI * ph));
          ph += inc; if (ph >= 1) ph -= 1;
        }
        if (i % 80 === 79) await new Promise(res => setTimeout(res, 0));
      }
      let lp = 0; for (let i = 0; i < n; i++) { lp += 0.35 * (x[i] - lp); x[i] = lp; }
      const sc = sr / 44100, combs = [1116, 1188, 1277, 1356].map(dl => ({ b: new Float32Array(Math.floor(dl * sc)), i: 0, f: 0 }));
      const aps = [556, 441].map(dl => ({ b: new Float32Array(Math.floor(dl * sc)), i: 0 }));
      const y = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        const inp = x[i] * 0.2; let o = 0;
        for (const c of combs) { const v = c.b[c.i]; c.f = v * 0.6 + c.f * 0.4; c.b[c.i] = inp + c.f * 0.82; if (++c.i >= c.b.length) c.i = 0; o += v; }
        for (const a of aps) { const v = a.b[a.i]; const w = o + v * 0.5; a.b[a.i] = w; o = v - w * 0.5; if (++a.i >= a.b.length) a.i = 0; }
        y[i] = x[i] * 0.8 + o * 0.5;
      }
      return wavBlob({ getChannelData: () => y, sampleRate: sr });
    },
    async startPoly() {
      const gen = ++this.gen;
      $('#plTitle').textContent = 'Préparation du son…';
      let blob;
      try { blob = await this.renderPoly(); } catch (e) { console.error(e); this.fail('Le son n’a pas pu être préparé sur cet appareil.'); return; }
      if (gen !== this.gen || !this.box) return;
      if (this.url) URL.revokeObjectURL(this.url);
      this.url = URL.createObjectURL(blob);
      this.audio.src = this.url;
      try { await this.audio.play(); } catch (e) { this.fail('Le téléphone a bloqué le son. Touchez « Reprendre » pour lancer la lecture.'); this.paused = true; $('#plPause').textContent = 'Reprendre'; return; }
      this.paused = false;
      $('#plTitle').textContent = this.title;
      $('#plPause').textContent = 'Pause';
    },
    playPoly(box, piece, voice) {
      this.unlock();
      this.stop();
      this.box = box; this.events = []; this.poly = { piece, voice };
      this.title = piece.voices.length === 1 ? piece.t : piece.t + ' — ' + (voice < 0 ? 'toutes les voix' : piece.voices[voice].name);
      $('#player').hidden = false;
      const pb = box.querySelector('[data-act=play]');
      pb.classList.add('playing'); pb.lastChild.textContent = 'Arrêter';
      pb.querySelector('path').setAttribute('d', 'M3.5 3.5h9v9h-9z');
      this.startPoly();
    },
    async startAt(idx) {
      const gen = ++this.gen;
      cancelAnimationFrame(this.raf);
      $('#plTitle').textContent = 'Préparation du son…';
      let r;
      try { r = await this.renderFrom(idx); } catch (e) { console.error(e); this.fail('Le son n’a pas pu être préparé sur cet appareil.'); return; }
      if (gen !== this.gen || !this.box) return;
      if (this.url) URL.revokeObjectURL(this.url);
      this.url = URL.createObjectURL(r.blob);
      this.unit = r.unit; this.offT = r.off - 0.05 / r.unit; this.idx = idx;
      const a = this.audio;
      a.src = this.url;
      try { await a.play(); } catch (e) { console.warn(e); this.fail('Le téléphone a bloqué le son. Touchez « Reprendre » pour lancer la lecture.'); this.paused = true; $('#plPause').textContent = 'Reprendre'; return; }
      this.paused = false;
      $('#plTitle').textContent = this.title;
      $('#plPause').textContent = 'Pause';
      this.loop();
    },
    loop() {
      cancelAnimationFrame(this.raf);
      const tick = () => {
        if (!this.box || !this.audio) return;
        const tt = this.audio.currentTime / this.unit + this.offT;
        let k = this.idx;
        while (k + 1 < this.events.length && this.events[k + 1].t <= tt) k++;
        while (k > 0 && this.events[k].t > tt) k--;
        this.highlight(k); this.idx = k;
        this.raf = requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    },
    fail(msg) { $('#plTitle').textContent = msg; },
    async play(box) {
      this.unlock();          // tout de suite, pendant le toucher
      this.stop();
      const st = await renderScore(box);
      if (!st) return;
      box.querySelector('.score').hidden = false;
      this.box = box;
      this.events = this.build(st.score);
      if (!this.events.length) { this.box = null; return; }
      this.title = box.dataset.label + (S.chants.meta[box.dataset.id] ? ' — ' + S.chants.meta[box.dataset.id][1] : '');
      $('#player').hidden = false;
      const pb = box.querySelector('[data-act=play]');
      pb.classList.add('playing'); pb.lastChild.textContent = 'Arrêter';
      pb.querySelector('path').setAttribute('d', 'M3.5 3.5h9v9h-9z');
      this.startAt(0);
    },
    highlight(k) {
      const e = this.events[k];
      if (!e || e.el === this.cur) return;
      if (this.cur) this.cur.classList.remove('on');
      this.cur = e.el;
      if (this.cur) {
        this.cur.classList.add('on');
        const r = this.cur.getBoundingClientRect();
        if (r.top < 120 || r.bottom > window.innerHeight - 140) window.scrollBy({ top: r.top - window.innerHeight / 2.5, behavior: 'smooth' });
      }
    },
    pause() {
      if (!this.box || !this.audio) return;
      this.unlock();
      if (this.paused) {
        const pr = this.audio.play();
        if (pr && pr.then) pr.then(() => { this.paused = false; $('#plTitle').textContent = this.title; $('#plPause').textContent = 'Pause'; this.loop(); }, () => this.fail('Le son est bloqué : vérifiez le volume du téléphone.'));
      } else { this.paused = true; this.audio.pause(); cancelAnimationFrame(this.raf); $('#plPause').textContent = 'Reprendre'; }
    },
    restart() {
      if (!this.box) return;
      clearTimeout(this._rt);
      this._rt = setTimeout(() => { if (this.box) { this.audio.pause(); if (this.poly) this.startPoly(); else this.startAt(this.idx); } }, 300);
    },
    stop() {
      this.gen++;
      cancelAnimationFrame(this.raf);
      if (this.audio) { try { this.audio.pause(); } catch (e) {} }
      if (this.url) { URL.revokeObjectURL(this.url); this.url = null; }
      if (this.cur) this.cur.classList.remove('on');
      this.cur = null;
      if (this.box) {
        const b = this.box.querySelector('[data-act=play]');
        b.classList.remove('playing'); b.lastChild.textContent = 'Jouer la partition';
        b.querySelector('path').setAttribute('d', 'M4 2.5v11l9-5.5z');
      }
      this.box = null; this.paused = false; this.poly = null;
      $('#player').hidden = !(typeof Fold !== 'undefined' && Fold.mode === 'tabletop');
      $('#plTitle').textContent = 'Touchez « Jouer la partition » sur un chant';
    }
  };

  // ------------------------------------------------------------------ construction de la messe
  // règle d'une messe : conditions « (rubrica 1960 …) » résolues, renvois « @… » suivis
  function cond1960(c) {
    c = c.toLowerCase();
    if (/\bnon\b/.test(c)) return !/196|1955/.test(c);
    if (/196|1955/.test(c)) return true;
    return false;
  }
  function ruleOf(rel, depth) {
    const rk = S.cal.ranks[rel]; if (!rk) return [];
    const out = [];
    for (let l of (rk[3] || [])) {
      l = String(l).trim();
      const mc = /^\(([^)]*)\)\s*(.*)$/.exec(l);
      if (mc) { if (!mc[2] || !cond1960(mc[1])) continue; l = mc[2].trim(); }
      const at = /^@([\w\/-]+)/.exec(l);
      if (at && (depth || 0) < 3) { const ref = at[1].includes('/') ? at[1] : 'Tempora/' + at[1]; out.push(...ruleOf(ref, (depth || 0) + 1)); continue; }
      out.push(l);
    }
    return out;
  }
  function communeRule(rel, paschal) {
    const rk = S.cal.ranks[rel]; const c = rk && rk[4]; if (!c) return [];
    // Divinum Officium n'utilise la règle du commun que pour « ex … » (pas « vide … »)
    if (!/^ex\b/i.test(String((rk[0] || [])[3] || ''))) return [];
    const cr = S.cal.crules || {};
    const lines = (paschal && cr[c + 'p']) || cr[c] || [];
    return lines.map(l => String(l).trim()).filter(l => !/^\(/.test(l) || cond1960(l.slice(1, l.indexOf(')'))));
  }

  async function buildMass(day, num) {
    let rel = day.winner;
    const variants = [1, 2, 3].map(i => rel + 'm' + i).filter(r => S.cal.chunks[r]);
    if (variants.length) rel = variants[Math.min(num || (/12-25|Quad6-4/.test(rel) ? variants.length : 1), variants.length) - 1];
    let m = await mass(rel, day.paschal);
    // du 7 au 12 janvier, après le dimanche de la Sainte Famille : messe du 1er dimanche après l'Épiphanie
    if (/^Sancti\/01-(0[7-9]|1[0-2])$/.test(rel) && /^Epi1/.test(day.weekname) && !day.sunday && S.cal.chunks['Tempora/Epi1-0a']) {
      const e = await mass('Tempora/Epi1-0a');
      if (e) m = Object.assign({}, m, { secs: e.secs, fb: e.fb });
    }
    const comms = [];
    for (const c of day.commemorations) { const cm = await mass(c, day.paschal); if (cm) comms.push(cm); }
    const requiem = /Defunctorum/i.test(day.title) || /11-02/.test(rel);
    const passio = day.season === 'Passionis';
    const paschal = day.paschal;
    const lent = /Septuagesimae|Quadragesimae|Passionis/.test(day.season);
    const ferial = !day.sunday && /^Tempora\//.test(rel) && !/Quattuor/.test(m.title) && day.classe !== 'I';
    // Gloria, Credo, préface : mêmes règles que Divinum Officium (missa/propers.pl, rubriques de 1960)
    const rule = ruleOf(day.winner), crule = communeRule(day.winner, paschal);
    const has = (arr, re) => arr.some(l => re.test(l));
    const rkw = (S.cal.ranks[day.winner] || [])[0] || [];
    const rankTxt = [rkw[0], rkw[1]].join(' '), rankNum = +rkw[2] || 0;
    const dn = day.weekname || '', dow = day.date.getDay(), mo = day.date.getMonth() + 1, dd = day.date.getDate();
    const isSancti = /^Sancti\//.test(day.winner);
    let gloria = dow === 0;
    if (has(rule, /^no Gloria/i) || (has(crule, /^no Gloria/i) && !has(rule, /Gloria/i))) gloria = false;
    else if (has(rule, /Gloria/) || has(crule, /Gloria/i)) gloria = true;
    else if (requiem) gloria = false;
    else if (isSancti) gloria = true;
    else if (/Adv|Quad/i.test(dn)) gloria = false;
    else if (/Pasc/.test(dn)) gloria = true;
    if (requiem) gloria = false;
    const rankAll = rankTxt + ' ' + (day.title || '');
    let credo = dow === 0 || (rankNum >= 5 && isSancti && !/Vigil/i.test(rankAll)) || (/Octav/i.test(rankAll) && !/post Octavam/i.test(rankAll) && !/Simplex/i.test(rankAll));
    if (has(rule, /no Credo/i) || (has(crule, /no Credo/i) && !has(rule, /Credo/i))) credo = false;
    else if (has(rule, /Credo/i) || has(crule, /Credo/i)) credo = true;
    if (has(rule, /CredoDA/i)) credo = false;
    if (requiem) credo = false;
    if (/Quad6-[46]/.test(day.winner)) gloria = true;  // Jeudi saint (messe du soir) et Samedi saint (Vigile pascale) : Gloria
    // préface : règle de la messe, du commun ou d'une commémoraison ; puis le temps ; seulement les 15 préfaces de 1962
    const P1962 = ['Communis', 'Trinitate', 'Nat', 'Epi', 'Quad', 'Quad5', 'Pasch', 'Asc', 'Spiritu', 'Maria', 'Joseph', 'Apostolis', 'Defunctorum', 'Cord', 'Regis'];
    const prefRule = arr => { const l = arr.find(x => /^Prefatio=/i.test(x)); const mm = l && /^Prefatio=([A-Za-z0-9]+)(?:=([^;]*))?/i.exec(l); return mm ? [mm[1], (mm[2] || '').trim()] : null; };
    let pr = null;
    const p60 = rule.find(x => /^Prefatio1960=/i.test(x));
    if (p60) pr = [p60.split('=')[1].replace(/;.*$/, '').trim(), ''];
    else pr = prefRule(rule) || prefRule(crule);
    if (!pr && !has(crule, /Prefatio/i)) for (const c of day.commemorations) { const x = prefRule(ruleOf(c)); if (x) { pr = x; break; } }
    let pref = pr ? pr[0] : '', prefParam = pr ? pr[1] : '';
    if (pref === 'Sacramento') pref = 'Nat';  // Fête-Dieu : préface de Noël (pas de préface du Saint-Sacrement en 1962)
    if (pref && !P1962.includes(pref)) { pref = ''; prefParam = ''; }
    if (!pref) {
      pref = requiem ? 'Defunctorum'
        : ((mo === 12 && dd > 24) || (mo === 1 && dd === 1)) ? 'Nat'
        : (mo === 1 && dd > 5 && dd < 14) ? 'Epi'
        : /^Quad[1-4]/.test(dn) ? 'Quad' : /^Quad[56]/.test(dn) ? 'Quad5'
        : (/^Pasc[0-4]/.test(dn) || (/^Pasc5/.test(dn) && dow < 4)) ? 'Pasch'
        : ((/^Pasc5/.test(dn) && dow > 3) || /^Pasc6/.test(dn)) ? 'Asc'
        : /^Pasc7/.test(dn) ? 'Spiritu'
        : /Beata.*?Maria.*?Virg|Beatæ.*?Mariæ.*?Virg/i.test(rankTxt + ' ' + day.title) ? 'Maria'
        : /^Commune\/C10/.test(rel) ? 'Maria'
        : /^Commune\/C1$/.test((S.cal.ranks[day.winner] || [])[4] || '') || /^Commune\/C[234]b/.test((S.cal.ranks[day.winner] || [])[4] || '') ? 'Apostolis'
        : dow === 0 ? 'Trinitate' : 'Communis';
      if (/^Commune\/C10/.test(rel)) prefParam = 'Veneratióne';
    }
    return { rel, m, comms, variants, requiem, passio, paschal, lent, ferial, gloria, credo, pref, prefParam, special: /Quad6-[56]/.test(rel) };
  }

  // dialogues du prêtre et des fidèles de l'Ordo Missae de 1962 qui manquaient au changement de carte (Ludwig, 15 déc. 2026)
  const PER_OMNIA = { la: 'Per ómnia sǽcula sæculórum.', fr: 'Dans tous les siècles des siècles.', en: 'World without end.', it: 'Per tutti i secoli dei secoli.', es: 'Por todos los siglos de los siglos.', pt: 'Por todos os séculos dos séculos.', pl: 'Przez wszystkie wieki wieków.', nl: 'Door alle eeuwen der eeuwen.' };
  const dlg = (lang, key, n) => prayer(lang, key).slice(0, n || 9).join('\n');
  // « Sequéntia / Inítium sancti Evangélii… » puis « R. Glória tibi, Dómine »
  const evAnnounce = t => /^\s*(Sequ[eé]ntia|In[ií]tium)\b/i.test(t || '');
  const evGloria = (t, lang) => { const L = String(t || '').split('\n'); L.splice(1, 0, dlg(lang, 'Gloria tibi')); return L.join('\n'); };
  function properHTML(ctx, name) {
    const { m, paschal } = ctx;
    const cm = S.chants.map[ctx.rel] || {};
    const g = (s, lang) => alleluiaFix((sec(m, s) || {})[lang] || '', paschal);
    const tctx = { noGloriaPatri: ctx.passio || ctx.requiem };
    const fbTag = n => m.fb && m.fb.includes(n) && S.vl !== 'en' ? 'traduction anglaise' : '';
    const head = (title, alt, tag) => '<div class="ph"><h3>' + title + '</h3>' + (alt ? '<span class="alt">' + alt + '</span>' : '') + (tag ? '<span class="tag">' + tag + '</span>' : '') + '</div>';
    // chant : partition d'abord, traduction dessous, texte latin complet repliable
    const block = (title, alt, la, fr, chants, tag, pre) => {
      pre = pre || '';
      if (!chants) return '<section class="part" data-toc="' + esc(title) + '">' + head(title, alt, tag) + pre + pair(la, fr, tctx) + '</section>';
      // texte sous la partition : chaque ligne latine, sa traduction en gris dessous, comme partout ailleurs (Ludwig, 8 déc. 2026)
      return '<section class="part" data-toc="' + esc(title) + '">' + head(title, alt, tag) + pre + chants + pair(la, fr, tctx) + '</section>';
    };
    const comms = (secName) => ctx.comms.map(c => {
      const s = (c.secs[secName] || c.secs['Oratio' === secName ? 'Oratio' : secName]);
      if (!s) return '';
      return '<div class="comm-h">' + T('comm') + ' · ' + esc(c.titleFr || c.title) + '</div>' + pair(s.la, s.fr, tctx);
    }).join('');
    const own = (secName) => { const s = sec(m, 'Commemoratio ' + secName); return s ? '<div class="comm-h">' + T('comm') + '</div>' + pair(s.la, s.fr, tctx) : ''; };
    switch (name) {
      case 'introitus':
        return block(T('introit'), 'Introitus', g('Introitus', 'la'), g('Introitus', 'fr'), chantBlock(cm.in, T('introit')), fbTag('Introitus'), ctx.requiem ? '' : geste('introit'));
      case 'collect': {
        const OR = (lang, t) => dlg(lang, 'Oremus') + '\n' + t;
        let h = '<section class="part" data-toc="' + T('collect') + '"><div class="ph"><h3>' + T('collect') + '</h3><span class="alt">Oratio</span></div>';
        if (sec(m, 'LectioL1')) {
          // Quatre-Temps et féries à plusieurs leçons (Ordo de 1962) : « Orémus. Flectámus génua. Leváte. » avant l'oraison du jour et
          // les oraisons qui suivent les leçons ; la dernière, juste avant l'épître, est précédée de « Dóminus vobíscum. Orémus. »
          // (Ludwig, 15 déc. 2026). Pas de génuflexion au temps pascal (Quatre-Temps de la Pentecôte).
          const FL = lang => ctx.paschal ? '' : dlg(lang, 'Flectamus') + '\n';
          let last = 0; for (let k = 1; k <= 5 && sec(m, 'LectioL' + k); k++) if (sec(m, 'OratioL' + k)) last = k;
          h += pair(dlg('la', 'Oremus') + '\n' + FL('la') + g('Oratio', 'la'), dlg('fr', 'Oremus') + '\n' + FL('fr') + g('Oratio', 'fr'), tctx);
          for (let k = 1; k <= 5; k++) {
            if (!sec(m, 'LectioL' + k)) break;
            h += '<div class="comm-h">' + T('lesson') + ' ' + k + '</div>' + pair(g('LectioL' + k, 'la'), g('LectioL' + k, 'fr'), tctx);
            if (sec(m, 'GradualeL' + k)) h += '<div class="comm-h">' + T('gradual') + '</div>' + pair(g('GradualeL' + k, 'la'), g('GradualeL' + k, 'fr'), tctx);
            if (sec(m, 'OratioL' + k)) {
              const pre = lang => k === last ? dlg(lang, 'Dominus vobiscum') + '\n' + dlg(lang, 'Oremus') + '\n' : dlg(lang, 'Oremus') + '\n' + FL(lang);
              h += '<div class="comm-h">' + T('prayer') + '</div>' + pair(pre('la') + g('OratioL' + k, 'la'), pre('fr') + g('OratioL' + k, 'fr'), tctx);
            }
          }
        } else h += pair(OR('la', g('Oratio', 'la')), OR('fr', g('Oratio', 'fr')), tctx);
        return h + own('Oratio') + comms('Oratio') + '</section>';
      }
      case 'lectio':
        return block(T('epistle'), 'Lectio', g('Lectio', 'la') + '\n' + dlg('la', 'Deo gratias'), g('Lectio', 'fr') + '\n' + dlg('fr', 'Deo gratias'), '', fbTag('Lectio'));
      case 'graduale': {
        // une carte par chant (Ludwig, 8 déc. 2026) : Graduel, puis Alléluia (ou Trait), puis Séquence
        const AL2 = /\s*(All[eé]l[uú][ij]a,\s*all[eé]l[uú][ij]a)\s*[,.]?\s*$/i;
        const lines = t => String(t || '').split('\n');
        // coupe un texte au « Alléluia, alléluia » qui finit le verset du graduel : [graduel, alléluia] ; sinon [texte, '']
        const cutAl = t => { const L = lines(t), i = L.findIndex(l => AL2.test(l)); if (i < 0) return [L.join('\n'), ''];
          const m = L[i].match(AL2), a = L.slice(0, i + 1); a[i] = L[i].replace(AL2, '');
          return [a.join('\n'), [m[1].charAt(0).toUpperCase() + m[1].slice(1) + '.'].concat(L.slice(i + 1)).join('\n')]; };
        // coupe au repère « Tractus » / « Trait » : [avant, trait]
        const cutTr = t => { const L = lines(t), i = L.findIndex(l => /^!?\s*(Tractus|Trait)\b/i.test(l)); return i < 0 ? [L.join('\n'), ''] : [L.slice(0, i).join('\n'), L.slice(i + 1).join('\n')]; };
        let h = '';
        const useF = ctx.ferial && sec(m, 'GradualeF') && !paschal;
        if (paschal && sec(m, 'GradualeP')) {
          h = block(T('alleluia'), 'Allelúja', g('GradualeP', 'la'), g('GradualeP', 'fr'), chantBlock(cm.alP || cm.al, T('alleluia')), fbTag('Graduale'));
        } else if (useF) {
          h = block(T('gradual'), 'Graduale', g('GradualeF', 'la'), g('GradualeF', 'fr'), chantBlock(cm.gr, T('gradual')), fbTag('Graduale'));
        } else if (ctx.lent && sec(m, 'Tractus')) {
          const GL = cutAl(cutTr(g('Graduale', 'la'))[0])[0], GF = cutAl(cutTr(g('Graduale', 'fr'))[0])[0];
          h = block(T('gradual'), 'Graduale', GL, GF, chantBlock(cm.gr, T('gradual')), fbTag('Graduale')) +
            block(T('tract'), 'Tractus', g('Tractus', 'la'), g('Tractus', 'fr'), chantBlock(cm.tr, T('tract')));
        } else {
          const [la0, trL] = cutTr(g('Graduale', 'la')), [fr0, trF] = cutTr(g('Graduale', 'fr'));
          const [grL, alL] = cutAl(la0), [grF, alF] = cutAl(fr0);
          const hasTx = t => lines(t).some(l => l.trim() && !/^!/.test(l));
          // temps pascal : pas de graduel, seulement le grand alléluia (deux versets) → une seule carte Alléluia
          if (!hasTx(grL)) h = block(T('alleluia'), 'Allelúja', la0, fr0, chantBlock(cm.gr, T('alleluia')) + chantBlock(cm.al, T('alleluia')), fbTag('Graduale'));
          else { h = block(T('gradual'), 'Graduale', grL, grF, chantBlock(cm.gr, T('gradual')), fbTag('Graduale'));
            if (alL) h += block(T('alleluia'), 'Allelúja', alL, alF || alL, chantBlock(cm.al, T('alleluia'))); }
          if (trL) h += block(T('tract'), 'Tractus', trL, trF || trL, cm.tr ? chantBlock(cm.tr, T('tract')) : '');
        }
        if (sec(m, 'Sequentia')) h += block(T('sequence'), 'Sequentia', g('Sequentia', 'la'), g('Sequentia', 'fr'), chantBlock(cm.seq, T('sequence')));
        return h;
      }
      case 'evangelium': {
        let la = g('Evangelium', 'la'), fr = g('Evangelium', 'fr');
        if (evAnnounce(la)) {
          // R. Glória tibi, Dómine après l'annonce ; à la fin R. Laus tibi, Christe (et « Per evangélica dicta », sauf messe des défunts)
          la = evGloria(la, 'la') + '\n' + dlg('la', 'Laus tibi', ctx.requiem ? 1 : 2);
          fr = evGloria(fr, 'fr') + '\n' + dlg('fr', 'Laus tibi', ctx.requiem ? 1 : 2);
        }
        return block(T('gospel'), 'Evangelium', la, fr, '', fbTag('Evangelium'), geste('gospel'));
      }
      case 'offertorium':
        return block(T('offertory'), 'Offertorium', g('Offertorium', 'la'), g('Offertorium', 'fr'), chantBlock(cm.of, T('offertory')), fbTag('Offertorium'));
      case 'secreta':
        return '<section class="part" data-toc="' + T('secret') + '"><div class="ph"><h3>' + T('secret') + '</h3><span class="alt">Secreta</span></div>' + pair(g('Secreta', 'la'), g('Secreta', 'fr'), tctx) + own('Secreta') + comms('Secreta') + '</section>';
      case 'prefatio': {
        const pl = (P().la.prefaces[ctx.pref] || P().la.prefaces.Communis || []).join('\n');
        const pf = (P().fr.prefaces[ctx.pref] || P().la.prefaces[ctx.pref] || P().fr.prefaces.Communis || []).join('\n');
        const sub = (t, w) => w ? t.replace(/\*[^*]+\*/, w) : t.replace(/\*([^*]+)\*/, '$1');
        const tone = (S.day && (S.day.sunday || S.day.classe === 'I' || S.day.classe === 'II')) ? S.chants.extra.prefSol : S.chants.extra.prefFer;
        return '<section class="part" data-toc="' + T('preface') + '"><div class="ph"><h3>' + T('preface') + '</h3><span class="alt">Præfatio</span></div>' + chantBlock(tone, T('preface')) + pair(sub(pl, ctx.prefParam), sub(pf, ''), tctx) + '</section>';
      }
      case 'communio':
        return block(T('communion'), 'Communio', g('Communio', 'la'), g('Communio', 'fr'), chantBlock(cm.co, T('communion')), fbTag('Communio'));
      case 'postcommunio': {
        let h = '<section class="part" data-toc="' + T('postcommunion') + '"><div class="ph"><h3>' + T('postcommunion') + '</h3><span class="alt">Postcommunio</span></div>' + pair(dlg('la', 'Oremus') + '\n' + g('Postcommunio', 'la'), dlg('fr', 'Oremus') + '\n' + g('Postcommunio', 'fr'), tctx) + own('Postcommunio') + comms('Postcommunio');
        if (sec(m, 'Super populum')) h += '<div class="comm-h">' + T('superpop') + '</div>' + pair('v. Orémus.\nV. Humiliáte cápita vestra Deo.\n' + g('Super populum', 'la'), T('sp') + '\n' + g('Super populum', 'fr'), tctx);
        return h + '</section>';
      }
    }
    return '';
  }

  function hookHTML(ctx, day, hook) {
    switch (hook) {
      case 'introitus': case 'collect': case 'lectio': case 'graduale': case 'evangelium':
      case 'offertorium': case 'secreta': case 'prefatio': case 'communio': case 'postcommunio':
        return properHTML(ctx, hook);
      case 'DominusVobiscum':
        if (sec(ctx.m, 'LectioL1')) return '';   // Quatre-Temps : dit avant l'oraison du jour, après les leçons (voir properHTML 'collect')
        return pair(prayer('la', 'Dominus vobiscum'), prayer('fr', 'Dominus vobiscum'));
      case 'Gloria':
        return (ctx.passio || ctx.requiem) ? '' : pair(prayer('la', 'Gloria'), prayer('fr', 'Gloria'));
      case 'communicantes': {
        const own = sec(ctx.m, 'Communicantes');
        if (own) return pair(own.la, own.fr);
        const d = day.date, md = (d.getMonth() + 1) * 100 + d.getDate();
        const key = (md >= 1225 || md === 101) ? 'C-Nat1962' : md === 106 ? 'C-Epi1962' : /^Pasc0/.test(day.weekname) ? 'C-Pasc1962'
          : /Pasc5-4/.test(day.winner) ? 'C-Asc1962' : /^Pasc7/.test(day.weekname) ? 'C-Pent1962' : 'C-common1962';
        return pair(P().la.prefaces[key] || P().la.prefaces['C-common'], P().fr.prefaces[key] || P().fr.prefaces['C-common']);
      }
      case 'hancigitur':
        return (/^Pasc[07]/.test(day.weekname) && P().la.prefaces['H-Pent']) ? pair(P().la.prefaces['H-Pent'], P().fr.prefaces['H-Pent']) : '';
      case 'itemissaest': {
        const pick = (lang) => {
          const l = prayer(lang, 'IteMissa');
          if (ctx.requiem) return l.slice(6, 8);
          if (/^Pasc0/.test(day.weekname)) return l.slice(2, 4);
          if (hasLine(ctx.m, /^Benedicamus Domino/i)) return l.slice(4, 6);
          return l.slice(0, 2);
        };
        const ky = ctx.kyriale;
        let ch = '';
        if (!ctx.requiem && ky) {
          const ite = (/^Pasc0/.test(day.weekname)) ? 2988 : (ky.ite || S.chants.ordinary[14].ite)[0];
          ch = chantBlock(ite, 'Ite, missa est · Deo gratias', false);
        }
        return pair(pick('la'), pick('fr')) + ch;
      }
      case 'Ultimaev': {
        // R. Glória tibi, Dómine après « Inítium… » ; R. Deo grátias à la fin
        const ue = lang => { const L = prayer(lang, 'Ultima Evangelium'); L.splice(1, 0, ...prayer(lang, 'Gloria tibi')); return L.concat(prayer(lang, 'Deo gratias')); };
        return pair(ue('la'), ue('fr'));
      }
      case 'Communio_Populi': {
        const cut = (ls, re) => { const i = ls.findIndex(l => re.test(l)); return i > 0 ? ls.slice(i - 1) : ls; };
        const la = cut(P().la.communio, /Ecce Agnus/), fr = (P().fr.communio || []).length ? cut(P().fr.communio, /Agneau|Agnus|Lamb|Agnello|Cordero|Cordeiro|Baranek|Lam Gods/) : la;
        // sa propre carte, avec le geste : se frapper la poitrine aux trois « Domine, non sum dignus » (Ludwig, 8 déc. 2026)
        ordoHTML.ab = true;
        return '<section class="part" data-toc="Communion des fidèles"><div class="ph"><h3>Communion des fidèles</h3><span class="alt">Ecce Agnus Dei · Dómine, non sum dignus</span></div>' + geste('nonsum') + pair(la, fr) + '</section>';
      }
      case 'Vidiaquam': {
        if (!day.sunday || ctx.requiem) return '';
        const k = ctx.paschal ? 'Vidi aquam' : 'Asperges me';
        const ch = chantBlock(ctx.paschal ? S.chants.extra.vidi : S.chants.extra.asperges, T('aspersion'));
        const la = prayer('la', k), fr = prayer('fr', k);
        return '<section class="part" data-toc="' + T('aspersion') + '"><div class="ph"><h3>' + T('aspersion') + '</h3><span class="alt">' + (ctx.paschal ? 'Vidi aquam' : 'Asperges me') + '</span><span class="tag">grand-messe du dimanche</span></div>' +
          ch + pair(la, fr) + '</section>';
      }
    }
    return '';
  }

  function checkHook(ctx, name) {
    switch (name) {
      case 'Introibo': return !ctx.passio && !ctx.requiem;
      case 'GloriaM': return ctx.gloria && !ctx.requiem;
      case 'Credo': return ctx.credo;
      case 'CheckQuiDixisti': return !ctx.requiem && !hasLine(ctx.m, /^no Qui dixisti/i);
      case 'CheckPax': return false;
      case 'CheckBlessing': return !ctx.requiem && !hasLine(ctx.m, /^no Benedictio/i);
      case 'CheckUltimaEv': return !hasLine(ctx.m, /^no Ultima Evangelium/i);
      default: return true;
    }
  }
  function checkMark(ctx, mark) {
    switch (mark) {
      case 'D': return ctx.requiem;
      case 'nD': return !ctx.requiem;
      case 'S': case 'SnD': return false;
      case 'R': return true;
      case 'RnD': return !ctx.requiem;
      default: return true;
    }
  }

  // découpe un paragraphe de l'ordinaire en segments : texte / titre / crochet
  function segments(lines) {
    const segs = []; let buf = [];
    const flush = () => { if (buf.length) { segs.push({ t: 'text', lines: buf }); buf = []; } };
    for (const l of lines) {
      let m;
      if ((m = /^#\s*(.*)/.exec(l))) { flush(); segs.push({ t: 'head', text: m[1].trim() }); }
      else if ((m = /^&(\w+)\s*$/.exec(l.trim()))) { flush(); segs.push({ t: 'hook', name: m[1] }); }
      else buf.push(l);
    }
    flush();
    return segs;
  }

  const ORD_CHANT = [
    { test: (p, i, la) => /^S\. Kýrie, eléison/m.test(la), part: 'kyrie', label: 'Kyrie' },
    { test: (p, i, la, mark) => mark === '&GloriaM', part: 'gloria', label: 'Gloria' },
    { test: (p, i, la, mark) => mark === '&Credo', part: 'credo', label: 'Credo' },
    { test: (p, i, la) => /Sanctus, Sanctus, Sanctus/.test(la), part: 'sanctus', label: 'Sanctus' },
    { test: (p, i, la) => /^v\. Agnus Dei, qui tollis peccáta mundi: miserére nobis/m.test(la) || /dona eis réquiem sempitérnam/.test(la), part: 'agnus', label: 'Agnus Dei' },
  ];

  function ordoHTML(ctx, day) {
    const LA = P().la.ordo, FR = P().fr.ordo; ordoHTML.ag = ordoHTML.ab = false;
    let html = '';
    let curHead = null;
    for (let i = 0; i < LA.length; i++) {
      let la = LA[i].filter(l => !/^!&\w+\s*$/.test(l) && !/^!\s*$/.test(l)), fr = (FR[i] || []).filter(l => !/^!&\w+\s*$/.test(l) && !/^!\s*$/.test(l));   // crochets internes (« !&AgnusHook ») jamais affichés
      if (la.some(l => /^#\s*Orationes Leonis/.test(l))) continue;   // prières de Léon XIII retirées de la messe (Ludwig, 6 déc. 2026)
      let mark = null;
      const ci = la.slice(0, 3).findIndex(l => /^!\*\s*\S+/.test(l));
      if (ci >= 0) {
        mark = /^!\*\s*(\S+)/.exec(la[ci])[1];
        const ok = mark[0] === '&' ? checkHook(ctx, mark.slice(1)) : checkMark(ctx, mark);
        if (!ok) continue;
        la.splice(ci, 1);
        const fi = fr.slice(0, 3).findIndex(l => /^!\*/.test(l));
        if (fi >= 0) fr.splice(fi, 1);
      }
      // Préface : « V. Per ómnia sǽcula sæculórum. R. Amen. » avant « Dóminus vobíscum » (fin de la secrète dite à voix haute)
      if (la.some(l => /^&prefatio\s*$/.test(l.trim()))) {
        const po = (ls, lang) => { const k = ls.findIndex(l => /^V\./.test(l)); if (k >= 0) ls.splice(k, 0, 'V. ' + (PER_OMNIA[lang] || PER_OMNIA.la).replace(/^V\.\s*/, ''), prayer(lang === 'la' ? 'la' : 'fr', 'Per Dominum').slice(-1)[0] || 'R. Amen.'); };
        po(la, 'la'); po(fr, S.vl);
      }
      let sl = segments(la), sf = segments(fr);
      const PROPER = /^(introitus|collect|lectio|graduale|evangelium|offertorium|secreta|prefatio|communio|postcommunio)$/;
      const hasProper = sl.some(s => s.t === 'hook' && PROPER.test(s.name));
      if (hasProper) { sl = sl.filter(s => s.t !== 'head'); sf = sf.filter(s => s.t !== 'head'); }
      // « Dominus vobiscum » (et Munda cor…) dits juste avant une partie propre : au début de sa carte, pas à la fin de la précédente (Ludwig, 8 déc. 2026)
      const into = h => h.replace(/(<div class="ph">[\s\S]*?<\/div>)/, '$1' + part);
      const aligned = sl.length === sf.length && sl.every((s, k) => s.t === sf[k].t);
      let part = '';
      const flushText = (a, b) => { if (a.length || b.length) part += pair(a, b); };
      if (aligned) {
        sl.forEach((s, k) => {
          if (s.t === 'head') {
            if (part) { html += wrapOrdo(curHead, part); part = ''; }
            curHead = { la: s.text, fr: sf[k].text };
          } else if (s.t === 'hook') {
            const h0 = PROPER.test(s.name) ? hookHTML(ctx, day, s.name) : '';
            if (part && hasProper && /^<section/.test(h0)) { html += into(h0); part = ''; curHead = null; return; }
            if (part) { html += wrapOrdo(curHead, part); part = ''; curHead = null; }
            const h = h0 || hookHTML(ctx, day, s.name);
            if (/^<section/.test(h)) { html += h; curHead = null; }
            else part += h;
          } else flushText(s.lines, sf[k].lines);
        });
      } else {
        // découpage par points d'insertion seulement (les titres peuvent différer d'une langue à l'autre)
        const isHook = l => /^&\w+\s*$/.test(l.trim());
        const split = ls => { const out = [[]]; const hooks = []; ls.forEach(l => { if (isHook(l)) { hooks.push(l.trim().slice(1)); out.push([]); } else if (!/^#/.test(l)) out[out.length - 1].push(l); }); return { out, hooks }; };
        const A = split(la), B = split(fr);
        const same = A.hooks.length === B.hooks.length;
        const head = la.find(l => /^#/.test(l)), headF = fr.find(l => /^#/.test(l));
        if (head && !sl.some(x => x.t === 'hook' && /^(introitus|collect|lectio|graduale|evangelium|offertorium|secreta|prefatio|communio|postcommunio)$/.test(x.name))) {
          curHead = { la: head.replace(/^#+\s*/, ''), fr: (headF || head).replace(/^#+\s*/, '') };
        }
        A.out.forEach((chunk, k) => {
          flushText(chunk, same ? B.out[k] : (k === 0 ? B.out.flat() : []));
          if (k < A.hooks.length) {
            const h = hookHTML(ctx, day, A.hooks[k]);
            if (/^<section/.test(h) && part && hasProper && PROPER.test(A.hooks[k])) { html += into(h); part = ''; curHead = null; }
            else if (/^<section/.test(h)) { if (part) { html += wrapOrdo(curHead, part); part = ''; curHead = null; } html += h; }
            else part += h;
          }
        });
      }
      // ordinaire chanté
      const laTxt = la.join('\n');
      for (const oc of ORD_CHANT) {
        if (oc.test(null, i, laTxt, mark)) {
          let id;
          if (oc.part === 'credo') id = ctx.kyriale && ctx.kyriale.credo ? ctx.kyriale.credo[0] : +(store('missel-credo') || 749);
          else if (ctx.kyriale && ctx.kyriale[oc.part]) id = ctx.kyriale[oc.part][0];
          if (oc.part === 'gloria' && !ctx.gloria) id = null;
          if (id) part += chantBlock(id, oc.label, false);
        }
      }
      // Sanctus et Agnus Dei : chacun sa carte ; après l'Agnus, les prières avant la communion (Ludwig, 8 déc. 2026)
      if (part && !curHead) {
        if (/Sanctus, Sanctus, Sanctus/.test(laTxt)) curHead = { la: 'Sanctus', fr: 'Sanctus' };
        else if (/Agnus Dei, qui tollis/.test(laTxt)) { curHead = { la: 'Agnus Dei', fr: 'Agnus Dei' }; ordoHTML.ag = true; }
        else if (ordoHTML.ag) { curHead = { la: 'Ante Communionem', fr: 'Prières avant la communion' }; ordoHTML.ag = false; }
        else if (ordoHTML.ab) { curHead = { la: 'Ablutiones', fr: 'Ablutions' }; ordoHTML.ab = false; }
      } else if (curHead) ordoHTML.ag = ordoHTML.ab = false;
      if (part) {
        const gs = ORD_GESTES.filter(([re, k]) => re.test(laTxt) && !(ctx.requiem && (k === 'agnus' || k === 'blessing'))).map(([, k]) => k);
        if (gs.length) part = geste(...gs) + part;
        html += wrapOrdo(curHead, part); curHead = null;
      }
    }
    return html;
  }
  function wrapOrdo(head, inner) {
    // « Profession de foi » : on dit simplement Credo
    if (head && /profession de foi/i.test(head.fr || '')) head = { la: 'Credo', fr: 'Credo' };
    const h = head ? '<div class="ph"><h3>' + esc(head.fr || head.la) + '</h3>' + (head.la && head.la !== head.fr ? '<span class="alt">' + esc(head.la) + '</span>' : '') + '</div>' : '';
    return '<section class="part ordo"' + (head ? ' data-toc="' + esc(head.fr || head.la) + '"' : '') + '>' + h + inner + '</section>';
  }


  // ------------------------------------------------------------------ gestes des fidèles (signes de croix, etc.)
  // positions et gestes des fidèles : ce sont des USAGES (habitudes qui changent selon les pays et les communautés), pas des rubriques
  // (remarque du directeur spirituel de Ludwig, déc. 2026) ; réglage « Positions et gestes des fidèles » pour les masquer (missel-gestes = '0')
  const GL = { fr: 'Usage des fidèles', en: 'Custom of the faithful', it: 'Uso dei fedeli', es: 'Costumbre de los fieles', pt: 'Costume dos fiéis', pl: 'Zwyczaj wiernych', nl: 'Gebruik der gelovigen' };
  const gestesOn = () => store('missel-gestes') !== '0';
  const GESTES = {
    sign: { fr: 'Signe de croix.', en: 'Sign of the cross.', it: 'Segno della croce.', es: 'Señal de la cruz.', pt: 'Sinal da cruz.', pl: 'Znak krzyża.', nl: 'Kruisteken.' },
    introit: { fr: 'Signe de croix au début de l’Introït.', en: 'Sign of the cross at the beginning of the Introit.', it: 'Segno della croce all’inizio dell’Introito.', es: 'Señal de la cruz al comienzo del Introito.', pt: 'Sinal da cruz no início do Intróito.', pl: 'Znak krzyża na początku Introitu.', nl: 'Kruisteken bij het begin van de Introïtus.' },
    confiteor: { fr: 'On se frappe trois fois la poitrine à « mea culpa, mea culpa, mea máxima culpa ».', en: 'Strike the breast three times at “mea culpa, mea culpa, mea máxima culpa”.', it: 'Ci si batte il petto tre volte a «mea culpa, mea culpa, mea máxima culpa».', es: 'Se golpea el pecho tres veces en «mea culpa, mea culpa, mea máxima culpa».', pt: 'Bate-se três vezes no peito em «mea culpa, mea culpa, mea máxima culpa».', pl: 'Uderzamy się trzy razy w piersi przy „mea culpa, mea culpa, mea máxima culpa”.', nl: 'Klop drie keer op de borst bij “mea culpa, mea culpa, mea máxima culpa”.' },
    gloria: { fr: 'On incline la tête à « Adorámus te », « Grátias ágimus tibi », « Jesu Christe » et « Súscipe deprecatiónem nostram » ; signe de croix à la fin, à « Cum Sancto Spíritu ».', en: 'Bow the head at “Adorámus te”, “Grátias ágimus tibi”, “Jesu Christe” and “Súscipe deprecatiónem nostram”; sign of the cross at the end, at “Cum Sancto Spíritu”.', it: 'Si china il capo a «Adorámus te», «Grátias ágimus tibi», «Jesu Christe» e «Súscipe deprecatiónem nostram»; segno della croce alla fine, a «Cum Sancto Spíritu».', es: 'Se inclina la cabeza en «Adorámus te», «Grátias ágimus tibi», «Jesu Christe» y «Súscipe deprecatiónem nostram»; señal de la cruz al final, en «Cum Sancto Spíritu».', pt: 'Inclina-se a cabeça em «Adorámus te», «Grátias ágimus tibi», «Jesu Christe» e «Súscipe deprecatiónem nostram»; sinal da cruz no fim, em «Cum Sancto Spíritu».', pl: 'Pochylamy głowę przy „Adorámus te”, „Grátias ágimus tibi”, „Jesu Christe” i „Súscipe deprecatiónem nostram”; znak krzyża na końcu, przy „Cum Sancto Spíritu”.', nl: 'Buig het hoofd bij “Adorámus te”, “Grátias ágimus tibi”, “Jesu Christe” en “Súscipe deprecatiónem nostram”; kruisteken aan het einde, bij “Cum Sancto Spíritu”.' },
    gospel: { fr: 'Debout. Petit signe de croix sur le front, les lèvres et la poitrine quand le prêtre annonce l’Évangile (« Sequéntia sancti Evangélii »).', en: 'Stand. Small sign of the cross on the forehead, lips and breast when the priest announces the Gospel (“Sequéntia sancti Evangélii”).', it: 'In piedi. Piccolo segno della croce sulla fronte, sulle labbra e sul petto quando il sacerdote annuncia il Vangelo («Sequéntia sancti Evangélii»).', es: 'De pie. Pequeña señal de la cruz en la frente, los labios y el pecho cuando el sacerdote anuncia el Evangelio («Sequéntia sancti Evangélii»).', pt: 'De pé. Pequeno sinal da cruz na fronte, nos lábios e no peito quando o sacerdote anuncia o Evangelho («Sequéntia sancti Evangélii»).', pl: 'Stojąc. Mały znak krzyża na czole, ustach i piersi, gdy kapłan zapowiada Ewangelię („Sequéntia sancti Evangélii”).', nl: 'Staan. Klein kruisteken op voorhoofd, lippen en borst wanneer de priester het Evangelie aankondigt (“Sequéntia sancti Evangélii”).' },
    credo: { fr: 'On incline la tête à « Deum », « Jesum Christum » et « simul adorátur » ; on fléchit le genou à « Et incarnátus est… et homo factus est » ; signe de croix à la fin, à « et vitam ventúri sǽculi ».', en: 'Bow the head at “Deum”, “Jesum Christum” and “simul adorátur”; genuflect at “Et incarnátus est… et homo factus est”; sign of the cross at the end, at “et vitam ventúri sǽculi”.', it: 'Si china il capo a «Deum», «Jesum Christum» e «simul adorátur»; si genuflette a «Et incarnátus est… et homo factus est»; segno della croce alla fine, a «et vitam ventúri sǽculi».', es: 'Se inclina la cabeza en «Deum», «Jesum Christum» y «simul adorátur»; se hace genuflexión en «Et incarnátus est… et homo factus est»; señal de la cruz al final, en «et vitam ventúri sǽculi».', pt: 'Inclina-se a cabeça em «Deum», «Jesum Christum» e «simul adorátur»; faz-se genuflexão em «Et incarnátus est… et homo factus est»; sinal da cruz no fim, em «et vitam ventúri sǽculi».', pl: 'Pochylamy głowę przy „Deum”, „Jesum Christum” i „simul adorátur”; przyklękamy przy „Et incarnátus est… et homo factus est”; znak krzyża na końcu, przy „et vitam ventúri sǽculi”.', nl: 'Buig het hoofd bij “Deum”, “Jesum Christum” en “simul adorátur”; kniel bij “Et incarnátus est… et homo factus est”; kruisteken aan het einde, bij “et vitam ventúri sǽculi”.' },
    sanctus: { fr: 'Signe de croix à « Benedíctus qui venit in nómine Dómini ». Aux messes basses, on reste à genoux jusqu’à la communion.', en: 'Sign of the cross at “Benedíctus qui venit in nómine Dómini”. At Low Mass, remain kneeling until Communion.', it: 'Segno della croce a «Benedíctus qui venit in nómine Dómini». Alla Messa letta si resta in ginocchio fino alla Comunione.', es: 'Señal de la cruz en «Benedíctus qui venit in nómine Dómini». En la Misa rezada se permanece de rodillas hasta la Comunión.', pt: 'Sinal da cruz em «Benedíctus qui venit in nómine Dómini». Na Missa rezada, permanece-se de joelhos até à Comunhão.', pl: 'Znak krzyża przy „Benedíctus qui venit in nómine Dómini”. Na Mszy cichej klęczymy aż do Komunii.', nl: 'Kruisteken bij “Benedíctus qui venit in nómine Dómini”. Bij de stille Mis blijft men geknield tot de Communie.' },
    supplices: { fr: 'Signe de croix quand le prêtre dit « omni benedictióne cælésti et grátia repleámur ».', en: 'Sign of the cross when the priest says “omni benedictióne cælésti et grátia repleámur”.', it: 'Segno della croce quando il sacerdote dice «omni benedictióne cælésti et grátia repleámur».', es: 'Señal de la cruz cuando el sacerdote dice «omni benedictióne cælésti et grátia repleámur».', pt: 'Sinal da cruz quando o sacerdote diz «omni benedictióne cælésti et grátia repleámur».', pl: 'Znak krzyża, gdy kapłan mówi „omni benedictióne cælésti et grátia repleámur”.', nl: 'Kruisteken wanneer de priester zegt “omni benedictióne cælésti et grátia repleámur”.' },
    elevation: { fr: 'À l’élévation, on regarde l’hostie puis le calice (« Mon Seigneur et mon Dieu »), et on s’incline quand le prêtre fait la génuflexion.', en: 'At the elevation, look at the Host and then the Chalice (“My Lord and my God”), and bow when the priest genuflects.', it: 'All’elevazione si guarda l’ostia e poi il calice («Mio Signore e mio Dio») e ci si inchina quando il sacerdote genuflette.', es: 'En la elevación se mira la hostia y luego el cáliz («Señor mío y Dios mío») y se inclina cuando el sacerdote hace la genuflexión.', pt: 'Na elevação, olha-se para a hóstia e depois para o cálice («Meu Senhor e meu Deus») e inclina-se quando o sacerdote faz a genuflexão.', pl: 'Przy podniesieniu patrzymy na Hostię, a potem na kielich („Pan mój i Bóg mój”), i pochylamy się, gdy kapłan przyklęka.', nl: 'Bij de elevatie kijkt men naar de Hostie en daarna naar de kelk (“Mijn Heer en mijn God”) en buigt men wanneer de priester knielt.' },
    agnus: { fr: 'On se frappe la poitrine à chaque invocation (« miserére nobis », « dona nobis pacem »).', en: 'Strike the breast at each invocation (“miserére nobis”, “dona nobis pacem”).', it: 'Ci si batte il petto a ogni invocazione («miserére nobis», «dona nobis pacem»).', es: 'Se golpea el pecho en cada invocación («miserére nobis», «dona nobis pacem»).', pt: 'Bate-se no peito em cada invocação («miserére nobis», «dona nobis pacem»).', pl: 'Uderzamy się w piersi przy każdym wezwaniu („miserére nobis”, „dona nobis pacem”).', nl: 'Klop op de borst bij elke aanroeping (“miserére nobis”, “dona nobis pacem”).' },
    nonsum: { fr: 'On se frappe la poitrine à chacun des trois « Dómine, non sum dignus ».', en: 'Strike the breast at each of the three “Dómine, non sum dignus”.', it: 'Ci si batte il petto a ciascuno dei tre «Dómine, non sum dignus».', es: 'Se golpea el pecho en cada uno de los tres «Dómine, non sum dignus».', pt: 'Bate-se no peito em cada um dos três «Dómine, non sum dignus».', pl: 'Uderzamy się w piersi przy każdym z trzech „Dómine, non sum dignus”.', nl: 'Klop op de borst bij elk van de drie “Dómine, non sum dignus”.' },
    blessing: { fr: 'À genoux, signe de croix à la bénédiction du prêtre.', en: 'Kneeling, make the sign of the cross at the priest’s blessing.', it: 'In ginocchio, segno della croce alla benedizione del sacerdote.', es: 'De rodillas, señal de la cruz en la bendición del sacerdote.', pt: 'De joelhos, sinal da cruz na bênção do sacerdote.', pl: 'Klęcząc, znak krzyża przy błogosławieństwie kapłana.', nl: 'Geknield, kruisteken bij de zegen van de priester.' },
    lastgospel: { fr: 'Debout. Petit signe de croix sur le front, les lèvres et la poitrine au début ; on fléchit le genou à « Et Verbum caro factum est ».', en: 'Stand. Small sign of the cross on the forehead, lips and breast at the beginning; genuflect at “Et Verbum caro factum est”.', it: 'In piedi. Piccolo segno della croce sulla fronte, sulle labbra e sul petto all’inizio; si genuflette a «Et Verbum caro factum est».', es: 'De pie. Pequeña señal de la cruz en la frente, los labios y el pecho al comienzo; genuflexión en «Et Verbum caro factum est».', pt: 'De pé. Pequeno sinal da cruz na fronte, nos lábios e no peito no início; genuflexão em «Et Verbum caro factum est».', pl: 'Stojąc. Mały znak krzyża na czole, ustach i piersi na początku; przyklękamy przy „Et Verbum caro factum est”.', nl: 'Staan. Klein kruisteken op voorhoofd, lippen en borst aan het begin; kniel bij “Et Verbum caro factum est”.' },
  };
  function geste(...keys) {
    if (!gestesOn()) return '';
    return keys.filter(k => GESTES[k]).map(k => '<div class="geste" role="note"><svg class="geste-i" viewBox="0 0 14 20" aria-hidden="true"><path d="M5.6 0h2.8v5.2H14V8H8.4v12H5.6V8H0V5.2h5.6z"/></svg><p><b>' + (GL[S.vl] || GL.fr) + '</b> · ' + esc(GESTES[k][S.vl] || GESTES[k].fr) + '</p></div>').join('');
  }
  // repères dans l'ordinaire latin : geste à afficher avant le paragraphe
  const ORD_GESTES = [
    [/In nómine Patris, \+ et Fílii/, 'sign'],
    [/Adjutórium nostrum \+/, 'sign'],
    [/^M\. Confíteor Deo omnipoténti/m, 'confiteor'],
    [/^S\. Indulgéntiam/m, 'sign'],
    [/Glória in excélsis Deo\. Et in terra pax/, 'gloria'],
    [/Credo in unum Deum, Patrem omnipoténtem/, 'credo'],
    [/Sanctus, Sanctus, Sanctus/, 'sanctus'],
    [/Súpplices te rogámus/, 'supplices'],
    [/HOC EST ENIM CORPUS MEUM/, 'elevation'],
    [/Agnus Dei, qui tollis peccáta mundi: miserére nobis/, 'agnus'],
    [/^V\. Dómine, non sum dignus/m, 'nonsum'],
    [/Benedícat vos omnípotens Deus/, 'blessing'],
    [/&Ultimaev/, 'lastgospel'],
  ];

  // ------------------------------------------------------------------ écran « Mise à jour installée »
  // affiché après le rechargement automatique d'une nouvelle version (voir build_standalone.py)
  window.showUpdateDone = function () {
    if (document.querySelector('.upd-scrim')) return;
    if (window.tourAbort) window.tourAbort(); // les nouveautés s'ouvriront après cette fenêtre
    const d = document.createElement('div');
    d.className = 'upd-scrim';
    d.innerHTML = '<div class="upd-card" role="alertdialog" aria-modal="true" aria-labelledby="updT">' +
      '<div class="upd-ic"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>' +
      '<h2 id="updT">Mise à jour installée</h2><p>Missale Fidelium a été mis à jour avec succès.</p>' +
      '<button type="button" class="upd-ok">Continuer</button></div>';
    const close = () => { window.missel_upd = false; d.classList.add('out'); setTimeout(() => { d.remove(); if (window.maybeTour) window.maybeTour(); }, 240); document.removeEventListener('keydown', esc); };
    const esc = e => { if (e.key === 'Escape' || e.key === 'Enter') close(); };
    d.querySelector('.upd-ok').addEventListener('click', close);
    document.addEventListener('keydown', esc);
    document.body.appendChild(d);
  };

  // ------------------------------------------------------------------ indulgences plénières liées à la messe du jour
  // Source : Enchiridion Indulgentiarum, 4e éd. 1999 (Pénitencerie apostolique) ; texte reformulé.
  // Actes liés à la messe du jour, et (choix de Ludwig) ceux hors messe : défunts, saints Pierre et Paul,
  // visites d'églises, semaine de l'unité, Urbi et Orbi, dimanche de la Miséricorde (décret de 2002).
  const IND_COND = [
    'Se confesser, quelques jours avant ou après (une seule confession peut servir pour plusieurs indulgences).',
    'Communier, de préférence le jour même.',
    'Prier aux intentions du Pape : un Notre Père et un Je vous salue Marie suffisent.',
    'Rejeter tout attachement au péché, même véniel. Sinon l’indulgence n’est que partielle.',
  ];
  const VENI = 'Assister avec piété au chant ou à la récitation du Veni Creator';
  const PC = ', et y réciter un Notre Père et le Credo.';
  const URBI = 'Recevoir avec piété la bénédiction « Urbi et Orbi » du Pape, sur place ou en direct à la télévision ou à la radio.';
  // journées mondiales fixées par l'Église (conc. 5) ; dates du calendrier actuel de l'Église universelle
  function journeeMondiale(dt) {
    const y = dt.getFullYear(), m = dt.getMonth() + 1, d = dt.getDate(), sun = dt.getDay() === 0;
    const same = (a) => a.getMonth() === dt.getMonth() && a.getDate() === d;
    if (m === 1 && d === 1) return 'Journée mondiale de la paix';
    if (m === 2 && d === 11) return 'Journée mondiale du malade';
    if (!sun) return '';
    const e = Calendar1962.easter(y), paq = new Date(y, e[1] - 1, e[0]);
    if (same(new Date(y, paq.getMonth(), paq.getDate() + 21))) return 'Journée mondiale de prière pour les vocations';
    if (m === 7 && d >= 22 && d <= 28) return 'Journée mondiale des grands-parents et des personnes âgées';
    if (m === 9 && d >= 24) return 'Journée mondiale du migrant et du réfugié';
    if (m === 10 && d >= 18 && d <= 24) return 'Journée missionnaire mondiale';
    const av = new Date(y, 11, 3); av.setDate(3 - av.getDay()); // 1er dimanche de l'Avent
    if (same(new Date(y, av.getMonth(), av.getDate() - 14))) return 'Journée mondiale des pauvres';
    if (same(new Date(y, av.getMonth(), av.getDate() - 7))) return 'Journée mondiale de la jeunesse (dans les diocèses)';
    return '';
  }
  // ------------------------------------------------------------------ obligations du jour (page Aujourd'hui)
  // Droit de l'Église (Code de 1983, can. 1246-1253) et règles des évêques de France :
  // messe le dimanche et aux quatre fêtes d'obligation en France (Noël, Ascension, Assomption, Toussaint) ;
  // abstinence de viande le vendredi (dès 14 ans ; en France, hors Carême, on peut la remplacer par une autre pénitence),
  // sauf si le vendredi est une solennité ; jeûne et abstinence le mercredi des Cendres et le Vendredi saint (de 18 à 59 ans).
  // La discipline traditionnelle (avant 1966 : jeûne en semaine de Carême, Quatre-Temps, vigiles) est rappelée à titre facultatif.
  function holyDayFR(day) {
    const dt = day.date, m = dt.getMonth() + 1, d = dt.getDate(), t = (day.title || '') + ' ' + (day.winner || '');
    if (m === 12 && d === 25) return 'Noël';
    if (m === 8 && d === 15) return 'l’Assomption';
    if (m === 11 && d === 1) return 'la Toussaint';
    if (/Ascensione|Pasc5-4/.test(t)) return 'l’Ascension';
    return '';
  }
  function holyDayUniv(day) {
    const dt = day.date, m = dt.getMonth() + 1, d = dt.getDate(), t = (day.title || '') + ' ' + (day.winner || '');
    if (m === 1 && d === 1) return 'l’Octave de Noël'; if (m === 1 && d === 6) return 'l’Épiphanie'; if (m === 3 && d === 19 && !/Quad6/.test(day.weekname || '')) return 'la Saint-Joseph';
    if (m === 6 && d === 29) return 'la Saint-Pierre et Saint-Paul'; if (m === 12 && d === 8) return 'l’Immaculée Conception';
    if (/Corporis Christi|Pent01-4/.test(t)) return 'la Fête-Dieu';
    return '';
  }
  function obligations(day) {
    const r = [], dt = day.date, dow = dt.getDay(), w = day.weekname || '', s = day.season || '', t = day.title || '';
    const goodFriday = /^Quad6/.test(w) && dow === 5, ashWed = w === 'Quadp3' && dow === 3;
    const lent = w === 'Quadp3' || /Quadragesimae|Passionis/.test(s);
    const hd = holyDayFR(day);
    if (dow === 0) r.push([hd ? 'Messe du dimanche — ' + hd : 'Messe du dimanche', 'Le dimanche, on assiste à la messe et l’on s’abstient des travaux qui empêchent de sanctifier le jour du Seigneur.']);
    else if (hd) r.push(['Fête d’obligation : ' + hd, 'Messe obligatoire, comme un dimanche.']);
    else { const u = holyDayUniv(day); if (u) r.push(['Fête de ' + u, 'Fête d’obligation dans le droit universel ; en France, la messe n’est pas obligatoire ce jour-là (beaucoup y vont par dévotion).']); }
    if (dow === 0 || hd) r.push(['Jeûne eucharistique', 'Pour communier : ne rien manger ni boire, sauf de l’eau, pendant une heure avant la communion. Selon la règle de Pie XII (1957), souvent gardée dans les communautés traditionnelles : trois heures pour la nourriture, une heure pour les boissons.']);
    if (ashWed || goodFriday) r.push(['Jeûne et abstinence', (goodFriday ? 'Vendredi saint' : 'Mercredi des Cendres') + ' : un seul vrai repas dans la journée (de 18 à 59 ans) et pas de viande (dès 14 ans). Les malades et les personnes fragiles en sont dispensés.']);
    else if (dow === 5) {
      const solemn = day.classe === 'I' && !lent;
      if (solemn) r.push(['Pas d’abstinence aujourd’hui', 'Ce vendredi est une solennité : l’abstinence de viande ne s’applique pas.']);
      else r.push(['Abstinence de viande', lent ? 'Vendredi de Carême : pas de viande (dès 14 ans).' : 'Le vendredi, en souvenir de la Passion : pas de viande (dès 14 ans). En France, hors Carême, on peut la remplacer par une autre pénitence (prière, privation, aumône).']);
    }
    if (lent && !ashWed && !goodFriday && dow !== 0) r.push(['Carême', 'Selon la discipline traditionnelle, jeûne les jours de semaine du Carême (facultatif aujourd’hui, mais recommandé).']);
    if (/Quattuor Temporum/.test(t)) r.push(['Quatre-Temps', 'Jours de prière et de pénitence ; selon la discipline traditionnelle, jeûne' + (dow === 5 ? ' et abstinence' : '') + ' (facultatif aujourd’hui).']);
    // la veille d'une fête d'obligation en semaine : on prévient
    const tm = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate() + 1);
    try { const n = Calendar1962.computeDay(tm), h2 = holyDayFR(n); if (h2 && tm.getDay() !== 0) r.push(['Demain : ' + h2, 'Fête d’obligation : messe obligatoire demain.']); } catch (e) {}
    return r;
  }
  function indulgence(day) {
    const w = day.winner || '', dt = day.date, m = dt.getMonth() + 1, d = dt.getDate(), r = [];
    if (/Quad6-4/.test(w)) r.push('Après la messe du soir, pendant la procession au reposoir, réciter ou chanter avec piété le Tantum ergo.');
    if (/Quad6-5/.test(w)) r.push('Assister avec piété à l’adoration de la Croix, pendant l’office solennel de l’après-midi.');
    if (/Quad6-6/.test(w)) r.push('Pendant la Vigile pascale, renouveler les promesses du baptême avec l’assemblée.');
    if (/Pasc0-0/.test(w) || (m === 12 && d === 25)) r.push(URBI);
    if (/Pasc1-0/.test(w)) r.push('Dimanche de la Divine Miséricorde : dans une église ou une chapelle, prendre part aux prières en l’honneur de la Divine Miséricorde ; ou bien, devant le Saint-Sacrement (exposé ou au tabernacle), réciter un Notre Père et le Credo, puis une prière à Jésus miséricordieux (par exemple : « Jésus miséricordieux, j’ai confiance en vous »).');
    if (/Pasc7-0/.test(w)) r.push(VENI + '.');
    if (/Pent01-4/.test(w)) r.push('Participer avec piété à la procession solennelle du Saint-Sacrement, dans l’église ou dehors.');
    if (/Pent02-5/.test(w)) r.push('Réciter publiquement (à l’église, avec d’autres fidèles) l’acte de réparation au Sacré-Cœur « Jesu dulcissime ».');
    if (/10-DU/.test(w)) r.push('Réciter publiquement (à l’église, avec d’autres fidèles) l’acte de consécration du genre humain au Christ-Roi « Jesu dulcissime, Redemptor ».');
    if (m === 1 && d === 1) r.push(VENI + ', pour demander l’aide de Dieu pour toute l’année.');
    if (m === 12 && d === 31) r.push('Assister avec piété au chant ou à la récitation du Te Deum, pour remercier Dieu des grâces de l’année.');
    if (dt.getDay() === 5 && !/Quad6-5/.test(w) && (/Quadp3-5/.test(w) || /^(Quadragesimae|Passionis)$/.test(day.season))) r.push('Après la communion, réciter avec piété devant un crucifix la prière « En ego, o bone et dulcissime Jesu » (onglet Prières).');
    if (m === 1 && d >= 18 && d <= 25) r.push('Semaine de prière pour l’unité des chrétiens (18–25 janvier) : participer à quelques-unes de ses célébrations pendant la semaine, puis assister à sa clôture. L’indulgence se gagne une seule fois, à la clôture.');
    const jm = journeeMondiale(dt);
    if (jm) r.push(jm + ' : assister avec piété à une célébration organisée pour cette journée.');
    if (m === 2 && d === 22) r.push('Chaire de saint Pierre : visiter avec piété la cathédrale' + PC);
    if (m === 6 && d === 29) {
      r.push('Se servir avec piété d’un objet de piété (chapelet, croix, médaille…) béni par le Pape ou par un évêque, et faire une profession de foi (le Credo).');
      r.push('Visiter avec piété la cathédrale ou une basilique mineure' + PC);
    }
    if (m === 8 && d === 2) r.push('Indulgence de la Portioncule : visiter avec piété son église paroissiale (ou la cathédrale, ou une basilique mineure)' + PC);
    if (m === 11 && d >= 1 && d <= 8) r.push('Visiter avec piété un cimetière et prier pour les défunts, même seulement en pensée.');
    if (m === 11 && d === 2) r.push('Visiter avec piété une église ou un oratoire' + PC + ' Selon la décision de l’évêque, cette visite peut aussi se faire le dimanche d’avant ou d’après, ou à la Toussaint.');
    if (m === 11 && d === 9) r.push('Dédicace de Saint-Jean-de-Latran : visiter avec piété la cathédrale' + PC);
    return r;
  }
  function indulgenceHTML(day) {
    const a = indulgence(day); if (!a.length) return '';
    const dt = day.date, purg = dt.getMonth() === 10 && dt.getDate() <= 8;
    const acts = a.length === 1 ? '<p class="ind-a"><b>À faire :</b> ' + esc(a[0]) + '</p>'
      : '<p class="ind-a"><b>À faire, au choix :</b></p><ul>' + a.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
    return '<details class="indulg"><summary>Indulgence plénière aujourd’hui</summary>' + acts +
      '<p class="ind-h">Et aux conditions habituelles :</p><ul>' + IND_COND.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul>' +
      '<p class="ind-n">' + (purg ? 'Une seule indulgence plénière par jour. Celle-ci ne peut être offerte que pour les âmes du purgatoire.'
        : 'Une seule indulgence plénière par jour. On peut la gagner pour soi ou l’offrir pour un défunt.') + '</p></details>';
  }

  // ------------------------------------------------------------------ rendu
  const classLbl = c => c === 'IV' ? 'IVe classe' : c + (c === 'I' ? 're' : 'e') + ' classe';
  // « Calendrier » (vue avenir) : calendrier du mois (couleur liturgique de chaque jour), détail du jour choisi, fêtes du mois
  const FR_MONTH = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' });
  // titres français manquants dans Divinum Officium
  const TITLE_FR = {
    'Sancti/10-DUr': 'Notre-Seigneur Jésus-Christ Roi', 'Sancti/05-11r': 'Sts Philippe et Jacques, Apôtres',
    'Sancti/12-28r': 'Sts Innocents, Martyrs', 'Sancti/12-13r': 'Ste Lucie, Vierge et Martyre',
    'Commune/C10b': 'Bienheureuse Vierge Marie le samedi', 'Commune/C10c': 'Bienheureuse Vierge Marie le samedi', 'Commune/C10Pasc': 'Bienheureuse Vierge Marie le samedi',
    'Tempora/Nat02': '2 janvier, férie du temps de Noël', 'Tempora/Nat03': '3 janvier, férie du temps de Noël',
    'Tempora/Nat04': '4 janvier, férie du temps de Noël', 'Tempora/Nat05': '5 janvier, férie du temps de Noël',
  };
  // derniers dimanches après la Pentecôte : on donne le vrai numéro (comme les programmes de l'ICRSP)
  function sundayAfterPentecost(day) {
    const w = day.winner || '', mm = /^Tempora\/(PentEpi(\d)|Pent24)-0/.exec(w);
    if (!mm || S.vl !== 'fr') return '';
    const e = Calendar1962.easter(day.date.getFullYear()), pent = new Date(e[2], e[1] - 1, e[0] + 49);
    const n = Math.round((day.date - pent) / 864e5 / 7);
    return mm[2] ? n + 'e dimanche après la Pentecôte (messe du ' + mm[2] + 'e dimanche après l’Épiphanie)' : n + 'e et dernier dimanche après la Pentecôte';
  }
  function vTitle(day, m) {
    return sundayAfterPentecost(day) || (m && m.titleFr) || S.titles[day.winner] || (S.vl === 'fr' && TITLE_FR[day.winner]) || '';
  }
  // petit vitrail de la carte du jour (débloqué avec les couronnes) : symbole selon la fête, deviné d'après son titre latin et français
  function vitSym(r) { const t = ((r.title || '') + ' ' + dayTitle(r)).toLowerCase();
    if (/mari(ae|e)\b|b\. ?m\. ?v|notre-dame|vierge marie|immacul|assumpt|annuntiat|purificat/.test(t)) return 'marie';
    if (/pentecost|spiritus sanct|saint-esprit/.test(t)) return 'colombe';
    if (/angel|ange|michael|michel|gabriel|raphael/.test(t)) return 'ange';
    if (/apostol|apôtre|evangelist|évangéliste/.test(t)) return 'cles';
    if (/virgin|vierge/.test(t)) return 'lys';
    if (/martyr/.test(t)) return 'palme';
    if (/doctor|docteur/.test(t)) return 'livre';
    if (/episcop|évêque|pap(ae|e)\b|pontific/.test(t)) return 'mitre';
    if (/domini|dominica|christi|jesu|nativitas|epiphan|pascha|resurrect|ascensio|corporis|cordis|trinit|transfig|dimanche|seigneur/.test(t)) return 'chrisme';
    return 'croix'; }
  const VIT_SYM = {
    croix: '<path d="M27 26h6v12h10v6H33v20h-6V44H17v-6h10z"/>',
    chrisme: '<path d="M18 32l24 28M42 32L18 60" stroke-width="4"/><path d="M30 24v42M30 24h7a7 7 0 010 14h-7" stroke-width="4" fill="none"/>',
    marie: '<path d="M18 36l4-10 5 7 3-9 3 9 5-7 4 10z"/><path d="M19 64V44l11 12 11-12v20" stroke-width="4" fill="none"/>',
    colombe: '<path d="M14 46c8-2 12-8 16-14 2 6 6 8 10 9l8-3-4 6c-4 6-12 10-22 9l-6 6 1-8z"/>',
    ange: '<path d="M30 30l3 9h9l-7 6 3 9-8-6-8 6 3-9-7-6h9z"/><path d="M14 58c6-4 10-4 16 0 6-4 10-4 16 0" stroke-width="3" fill="none"/>',
    cles: '<circle cx="21" cy="34" r="5" fill="none" stroke-width="3"/><circle cx="39" cy="34" r="5" fill="none" stroke-width="3"/><path d="M24 38l18 24M36 38L18 62M38 58l4-3M22 58l-4-3" stroke-width="3.5"/>',
    lys: '<path d="M30 24c-5 8-5 16 0 24 5-8 5-16 0-24zM29 48c-6-2-12-8-12-14 6 0 10 6 12 14zM31 48c6-2 12-8 12-14-6 0-10 6-12 14z"/><path d="M30 48v18" stroke-width="3"/>',
    palme: '<path d="M22 66C26 52 30 40 40 26" stroke-width="3" fill="none"/><path d="M38 30l-10-2M35 36l-11-1M32 42l-10 0M29 49l-9 1M36 31l2-10M33 38l5-9M30 45l6-8M27 52l7-6" stroke-width="2.4"/>',
    mitre: '<path d="M20 64V40l10-14 10 14v24z"/><path d="M30 40v16M24 47h12" stroke="#f3dc8c" stroke-width="2.6"/>',
    livre: '<path d="M14 40c6-2 11-2 16 2 5-4 10-4 16-2v22c-6-2-11-2-16 2-5-4-10-4-16-2z"/><path d="M30 42v22" stroke="#2b2118" stroke-width="1.6"/><path d="M40 24l-8 16" stroke-width="2.4"/>' };
  function vitSaintHTML(r) { let k = 'croix'; try { k = vitSym(r); } catch (e) {}
    return '<svg class="tc-vit" viewBox="0 0 60 80" aria-hidden="true"><defs><clipPath id="tcv"><path d="M4 78V30Q4 6 30 2q26 4 26 28v48z"/></clipPath></defs><g clip-path="url(#tcv)">' +
      '<rect width="60" height="80" fill="var(--c)"/><path d="M0 0h30v40H0z" fill="#2f5a9a" opacity=".75"/><path d="M30 40h30v40H30z" fill="#2f5a9a" opacity=".75"/><path d="M30 0h30v40H30zM0 40h30v40H0z" fill="#e0b84a" opacity=".35"/>' +
      '<g fill="#f3dc8c" stroke="#f3dc8c" stroke-linecap="round" stroke-linejoin="round">' + VIT_SYM[k] + '</g><path d="M30 0v80M0 40h60" stroke="#2b2118" stroke-width="1.2" opacity=".6"/></g>' +
      '<path d="M4 78V30Q4 6 30 2q26 4 26 28v48z" fill="none" stroke="#c9a64a" stroke-width="3"/></svg>'; }
  function dayTitle(r) { return vTitle(r).replace(/\s+/g, ' ') || r.title; }
  // calendrier affiché : 1962 (par défaut) ou moderne (Réglages ; la messe reste celle de 1962)
  function calModern() { return store('missel-cal') === 'moderne' && !!window.CalendarModern; }
  function upcomingHTML() {
    if (!S.calSel) S.calSel = new Date(S.date);
    if (!S.calMonth) S.calMonth = new Date(S.calSel.getFullYear(), S.calSel.getMonth(), 1);
    const CM = calModern(), cd = dt => CM ? CalendarModern.computeDay(dt) : Calendar1962.computeDay(dt), tT = r => r.modern ? r.title : dayTitle(r), tC = r => r.modern ? r.rank : classLbl(r.classe), tI = r => r.modern ? [] : indulgence(r);
    const m0 = S.calMonth, y = m0.getFullYear(), mo = m0.getMonth();
    const todayIso = iso(new Date()), selIso = iso(S.calSel);
    const first = new Date(y, mo, 1), lead = (first.getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
    let grid = '';
    for (let i = 0; i < lead; i++) grid += '<span class="cal-x"></span>';
    const feasts = [];
    for (let d = 1; d <= days; d++) {
      const dt = new Date(y, mo, d), r = cd(dt), id = iso(dt);
      const big = r.modern ? r.big || r.rank === 'Fête' : r.classe === 'I' || r.classe === 'II';
      if (r.sunday || (r.modern ? r.rank === 'Solennité' : r.classe === 'I')) feasts.push([dt, r]);
      grid += '<button class="cal-d' + (r.sunday ? ' sun' : '') + (big ? ' cbig' : '') + (id === todayIso ? ' today' : '') + (id === selIso ? ' sel' : '') + (tI(r).length ? ' ind' : '') + '" data-cal="' + id + '" style="--c: var(--lit-' + r.color + ')" aria-label="' + esc(cap(FR_DATE.format(dt)) + ' : ' + dayTitle(r)) + '"><b>' + d + '</b><i></i></button>';
    }
    const rs = cd(S.calSel);
    const list = feasts.map(([dt, r]) => '<li><button data-cal="' + iso(dt) + '" style="--c: var(--lit-' + r.color + ')"><span class="d">' + cap(FR_SHORT.format(dt).replace('.', '')) + '<b>' + dt.getDate() + '</b></span><span class="t">' + esc(tT(r)) + '<small>' + tC(r) + ' · ' + COLOR_NAME[r.color].toLowerCase() + '</small></span></button></li>').join('');
    // en haut : tout le détail du jour choisi (aujourd'hui au départ), date en grand
    const isToday = selIso === todayIso;
    const topCard = '<section class="part today-card" style="--c: var(--lit-' + rs.color + ')">' +
      '<div class="tdc-l">' + (isToday ? 'Aujourd’hui' : 'Jour choisi') + '</div>' +
      '<div class="tdc-d">' + esc(cap(FR_DATE.format(S.calSel))) + '</div>' +
      '<div class="tdc-t">' + esc(tT(rs)) + '</div>' + (rs.modern ? (rs.sub ? '<div class="tdc-la">' + esc(rs.sub) + '</div>' : '') + '<div class="tdc-la">Messe de 1962 : ' + esc(dayTitle(Calendar1962.computeDay(S.calSel))) + '</div>' : dayTitle(rs) !== rs.title ? '<div class="tdc-la">' + esc(rs.title) + '</div>' : '') +
      '<div class="cal-sel-m"><span class="chip"><i class="dot"></i>' + COLOR_NAME[rs.color] + '</span><span class="chip">' + tC(rs) + '</span>' + (rs.modern ? '<span class="chip">Année ' + rs.cycle + ' · ' + rs.wcycle + '</span>' : '') + (tI(rs).length ? '<span class="chip ind">Indulgence plénière</span>' : '') + '</div>' +
      '<div class="tdc-btns"><button class="btn cal-open" data-date="' + selIso + '">' + (isToday ? 'Voir la messe du jour' : 'Voir la messe') + '</button>' +
      '<button class="hm-pdf" data-pdf-day="' + selIso + '" aria-label="PDF de la messe du ' + esc(FR_DATE.format(S.calSel)) + ' (télécharger, partager, imprimer)" title="PDF de la messe"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1h7l3 3v11H3zM9 2v3h3M5 8h6M5 10.5h6M5 13h4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button>' +
      (isToday ? '' : '<button class="btn tdc-go" data-today-mass="1">Retour à aujourd’hui</button>') + '</div></section>';
    return topCard + '<section class="part calendar" data-toc="Calendrier">' +
      '<div class="cal-head"><button class="ib" data-calnav="-1" aria-label="Mois précédent">‹</button><h3>' + cap(FR_MONTH.format(m0)) + '</h3><button class="ib" data-calnav="1" aria-label="Mois suivant">›</button></div>' +
      '<div class="cal-grid"><span class="cal-w">L</span><span class="cal-w">M</span><span class="cal-w">M</span><span class="cal-w">J</span><span class="cal-w">V</span><span class="cal-w">S</span><span class="cal-w sun">D</span>' + grid + '</div>' + (/ ind[ "]/.test(grid) ? '<p class="cal-leg"><i></i>Indulgence plénière possible (voir la messe du jour)</p>' : '') + (grid.includes(' mine"') ? '<p class="cal-leg mine"><i></i>Mes messes (grand-messe et messes basses choisies)</p>' : '') +
      '</section>' +
      '<section class="part"><div class="ph"><h3>Dimanches et grandes fêtes du mois</h3></div><ul class="upc cal-list">' + list + '</ul></section>';
  }

  // les lieux de messe, la carte, « Mes messes » et « Trouver une messe » ont été retirés (Ludwig, 8 déc. 2026)
  try { ['missel-fav', 'missel-fav-main', 'missel-lieux', 'missel-fm-com', 'missel-fm-view'].forEach(k => localStorage.removeItem(k)); } catch (e) {}
  // notifications du téléphone (app des stores, Capacitor) ; son débloqué avec les couronnes
  const LN = () => { const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications; if (!P) return P;
    let snd = ''; try { snd = deco('cloche'); } catch (e) {} if (!snd) return P;
    return new Proxy(P, { get: (t, k) => k === 'schedule' ? (o => { (o && o.notifications || []).forEach(n => { if (!n.sound) { n.sound = snd + '.wav'; n.channelId = n.channelId || 'missel-' + snd; } }); return t.schedule(o); }) : t[k] }); };
  // textes de l'ordinaire tirés de l'Ordo (latin + langue choisie, même paragraphe)
  function ordText(kind) {
    const LA = P().la.ordo, FR = P().fr.ordo;
    const find = test => LA.findIndex(p => test(p.join('\n')));
    const keep = (ls, re) => ls.filter(l => re.test(l));
    let i;
    switch (kind) {
      case 'kyrie': i = find(t => /^# Kyrie/m.test(t)); return i < 0 ? null : { la: keep(LA[i], /^[SM]\.\s/), fr: keep(FR[i] || [], /^[SMPO]\.\s/) };
      case 'gloria': i = find(t => /!\*&GloriaM/.test(t)); return i < 0 ? null : { la: keep(LA[i], /^[^!#&]/), fr: keep(FR[i] || [], /^[^!#&]/) };
      case 'credo': i = find(t => /!\*&Credo/.test(t)); return i < 0 ? null : { la: keep(LA[i], /^[^!#&]/), fr: keep(FR[i] || [], /^[^!#&]/) };
      case 'sanctus': {
        i = find(t => /Sanctus, Sanctus, Sanctus/.test(t)); if (i < 0) return null;
        const vf = keep(FR[i] || [], /^v\.\s/);
        return { la: keep(LA[i], /Sanctus, Sanctus/), fr: vf.slice(-1) };
      }
      case 'agnus': {
        const req = !!(S.ctx && S.ctx.requiem);
        i = find(t => req ? /dona eis réquiem sempitérnam/.test(t) : /^v\. Agnus Dei, qui tollis peccáta mundi: miserére nobis/m.test(t));
        return i < 0 ? null : { la: keep(LA[i], /^v\.\s/), fr: keep(FR[i] || [], /^v\.\s/) };
      }
    }
    return null;
  }
  function ordSection(title, alt, id, txt, pre) {
    pre = pre || '';
    const la = txt ? txt.la.join('\n') : '', fr = txt ? txt.fr.join('\n') : '';
    const ch = chantBlock(id, title);
    if (!ch) return '<section class="part" data-toc="' + esc(title) + '"><div class="ph"><h3>' + esc(title) + '</h3><span class="alt">' + esc(alt) + '</span></div>' + pre + pair(la, fr) + '</section>';
    const showLa = S.lang === 'la';
    return '<section class="part" data-toc="' + esc(title) + '"><div class="ph"><h3>' + esc(title) + '</h3><span class="alt">' + esc(alt) + '</span></div>' + pre + ch +
      (la || fr ? '<div class="trans"' + (showLa ? '' : ' lang="' + vlAttr() + '"') + '><div class="trans-l">' + (showLa ? 'Texte latin' : 'Traduction · ' + VL[S.vl]) + '</div>' + fmt(showLa ? la : (fr || la), { lang: showLa ? 'la' : 'fr' }) + '</div>' +
        (showLa ? '' : '<details class="more"><summary>Texte latin complet</summary>' + fmt(la, { lang: 'la' }) + '</details>') : '') + '</section>';
  }
  function propreHTML(ctx, day) {
    let h = '';
    const ky = ctx.kyriale || {};
    const X = S.chants.extra;
    if (sec(ctx.m, 'Prelude')) h += '<section class="part" data-toc="' + T('before') + '"><div class="ph"><h3>' + T('before') + '</h3></div><details class="more"><summary>Afficher la cérémonie</summary>' + pair(sec(ctx.m, 'Prelude').la, sec(ctx.m, 'Prelude').fr) + '</details></section>';
    if (day.sunday && !ctx.requiem) {
      const k = ctx.paschal ? 'Vidi aquam' : 'Asperges me';
      h += ordSection(T('aspersion'), k, ctx.paschal ? X.vidi : X.asperges, { la: prayer('la', k), fr: prayer('fr', k) });
    }
    h += properHTML(ctx, 'introitus');
    const kyName = ky.name ? ' · ' + ky.name : '';
    h += ordSection('Kyrie', 'Kyrie eléison' + kyName, ky.kyrie && ky.kyrie[0], ordText('kyrie'));
    if (ctx.gloria && ky.gloria) h += ordSection('Gloria', 'Glória in excélsis', ky.gloria[0], ordText('gloria'), geste('gloria'));
    ['collect', 'lectio', 'graduale', 'evangelium'].forEach(k => { h += properHTML(ctx, k); });
    if (ctx.credo) h += ordSection('Credo', 'Credo in unum Deum', ky.credo ? ky.credo[0] : +(store('missel-credo') || 749), ordText('credo'), geste('credo'));
    ['offertorium', 'secreta', 'prefatio'].forEach(k => { h += properHTML(ctx, k); });
    if (ky.sanctus) h += ordSection('Sanctus', 'Sanctus, Sanctus, Sanctus', ky.sanctus[0], ordText('sanctus'), geste('sanctus'));
    if (ky.agnus) h += ordSection('Agnus Dei', 'Agnus Dei', ky.agnus[0], ordText('agnus'), ctx.requiem ? '' : geste('agnus'));
    ['communio', 'postcommunio'].forEach(k => { h += properHTML(ctx, k); });
    // renvoi
    const il = prayer('la', 'IteMissa'), iv = prayer('fr', 'IteMissa');
    const pick = l => ctx.requiem ? l.slice(6, 8) : /^Pasc0/.test(day.weekname) ? l.slice(2, 4) : hasLine(ctx.m, /^Benedicamus Domino/i) ? l.slice(4, 6) : l.slice(0, 2);
    const iteId = ctx.requiem ? (ky.benedicamus && ky.benedicamus[0]) : (/^Pasc0/.test(day.weekname)) ? 2988 : ((ky.ite || S.chants.ordinary[14].ite) || [])[0];
    const bene = hasLine(ctx.m, /^Benedicamus Domino/i);
    h += ordSection(ctx.requiem ? 'Requiescant in pace' : bene ? 'Benedicamus Domino' : 'Ite, missa est', ctx.requiem ? '℟. Amen' : '℟. Deo gratias' + (/^Pasc0/.test(day.weekname) ? ', alleluia, alleluia' : ''), iteId, { la: pick(il), fr: pick(iv) }, ctx.requiem ? '' : geste('blessing', 'lastgospel'));
    return h;
  }

  let spy = null, lazy = null;
  function afterView() {
    // partitions gravées quand elles approchent de l'écran
    if (lazy) lazy.disconnect();
    lazy = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) { lazy.unobserve(en.target); renderScore(en.target); } }), { rootMargin: '600px 0px' });
    document.querySelectorAll('.chant[data-auto]').forEach(b => lazy.observe(b));
    // Prières et Chants : le menu déroulant donne les catégories (Ludwig, 8 déc. 2026), plus de boutons de catégories dans la page
    if (S.sect === 'prieres' || S.sect === 'chants') { if (spy) spy.disconnect(); libDD(); setHeadH(); return; }
    // sommaire
    const secs = [...document.querySelectorAll('#view section[data-toc]')];
    const toc = $('#toc');
    const seen = {};
    toc.innerHTML = secs.map((sct, i) => {
      sct.id = 'r' + i;
      const lbl = sct.dataset.toc;
      if (seen[lbl]) return '';
      seen[lbl] = 1;
      return '<a href="#r' + i + '" data-r="r' + i + '">' + esc(lbl) + '</a>';
    }).join('');
    $('#ddBtn').hidden = !secs.length;
    $('#ddLbl').textContent = secs.length ? secs[0].dataset.toc : 'Parties';
    closeDD();
    const side = $('#tocSide'); if (side) side.innerHTML = toc.innerHTML;
    setHeadH();
    if (spy) spy.disconnect();
    spy = new IntersectionObserver(ents => {
      ents.forEach(en => {
        if (!en.isIntersecting) return;
        const a = toc.querySelector('[data-r="' + en.target.id + '"]');
        if (!a) return;
        document.querySelectorAll('#toc .cur, #tocSide .cur').forEach(x => x.classList.remove('cur'));
        a.classList.add('cur');
        const sa = document.querySelector('#tocSide [data-r="' + en.target.id + '"]'); if (sa) sa.classList.add('cur');
        $('#ddLbl').textContent = a.textContent;
      });
    }, { rootMargin: '-60px 0px -60% 0px' });
    if (document.body.classList.contains('ms-deck')) { const box = document.querySelector('#view .mc-deck'); if (box && box._dk) deckLay(box); } else secs.forEach(x => spy.observe(x));
  }
  function libDD() {
    const kind = S.sect, L = S.libCats && S.libCats[kind], toc = $('#toc'), b = $('#ddBtn'), side = $('#tocSide');
    if (!L || !L.length) { b.hidden = true; toc.innerHTML = ''; if (side) side.innerHTML = ''; return; }
    const sel = S.libSel[kind] && S.libItems && S.libItems[kind] ? S.libItems[kind].find(x => x.key === S.libSel[kind]) : null, cur = S.libCat[kind] === FAV ? FAV : sel ? sel.grp : S.libCat[kind];
    toc.innerHTML = L.map(x => (x.h ? '<span class="ddh">' + esc(x.h) + '</span>' : '') + '<a href="#" data-lib-dd="' + esc(x.c) + '"' + (x.c === cur ? ' class="cur"' : '') + '><span>' + esc(x.c) + '</span>' + (x.n != null ? '<small>' + x.n + '</small>' : '') + '</a>').join('');
    toc.setAttribute('aria-label', kind === 'chants' ? 'Catégories de chants' : 'Catégories de prières');
    b.hidden = false; $('#ddLbl').textContent = cur || 'Catégories'; closeDD();
    if (side) side.innerHTML = toc.innerHTML;
  }
  function setHeadH() { document.documentElement.style.setProperty('--head-h', document.querySelector('.top').offsetHeight + 'px'); }

  // couleur liturgique de toute la page (bandeau, boutons, lueurs du fond)
  function setLit(c) {
    const rs = document.documentElement.style;
    rs.setProperty('--lit', 'var(--lit-' + c + ')');
    rs.setProperty('--acc', 'var(--acc-' + c + ', var(--lit-' + c + '))');
    rs.setProperty('--acc-soft', 'var(--soft-' + c + ')');
    if (COLOR_NAME[c]) rs.setProperty('--chas', 'url("icons/chas/' + c + '.svg")');   // fond des cartes : la chasuble de la couleur du jour
  }
  function showView() {
    // toujours la messe entière : le choix « Propre / Messe entière » a été retiré (Ludwig, 8 déc. 2026)
    if (S.view === 'propre') S.view = 'messe';
    const v = S.view;
    // « À venir » : la page prend la couleur du jour choisi dans le calendrier ; ailleurs, celle de la messe affichée
    if (S.day) setLit(S.sect === 'messe' && v === 'avenir' && S.calSel ? Calendar1962.computeDay(S.calSel).color : S.day.color);
    document.querySelectorAll('.vseg button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.view === v)));
    $('#calBtn').setAttribute('aria-pressed', String(S.sect === 'messe' && v === 'avenir'));
    document.body.dataset.view = v;
    if (S.sect === 'chants') { showChants(); return; }
    if (S.sect === 'prieres') { showPrieres(); return; }
    const ctx = S.ctx, day = S.day;
    if (!ctx) return;
    let body = '';
    if (S.sect === 'messe') $('#sectTtl').textContent = v === 'avenir' ? 'Calendrier' : 'Messe';
    if (v === 'avenir') { body = upcomingHTML(); setLit(Calendar1962.computeDay(S.calSel).color); }
    else if (ctx.special) body = '<section class="part" data-toc="' + T('liturgy') + '"><div class="ph"><h3>' + T('liturgy') + '</h3></div>' + pair((sec(ctx.m, 'Prelude') || {}).la, (sec(ctx.m, 'Prelude') || {}).fr) + '</section>';
    else if (v === 'messe') {
      if (sec(ctx.m, 'Prelude')) body += '<section class="part" data-toc="' + T('before') + '"><div class="ph"><h3>' + T('before') + '</h3></div><details class="more"><summary>Afficher la cérémonie</summary>' + pair(sec(ctx.m, 'Prelude').la, sec(ctx.m, 'Prelude').fr) + '</details></section>';
      body += ordoHTML(ctx, day);
    } else body = propreHTML(ctx, day);
    // chants de l'ordinaire choisis : tout en haut de la messe (demande de Ludwig, 5 déc. 2026), Propre et messe entière
    if (v !== 'avenir' && !ctx.special) body = kyChip(ctx.kyriale).replace('class="kychip"', 'class="kychip kychip-top"') + body;
    Player.stop();
    $('#view').innerHTML = body;
    if (S.sect === 'messe' && v === 'messe' && !ctx.special) msExtras(ctx);
    const deck = S.sect === 'messe' && v !== 'avenir' && msCards() && cardsOK();
    document.body.classList.toggle('ms-deck', deck); msFullSync(deck, v); if (S.sect === 'messe' && !$('#msBarBtn')) { const b = document.createElement('button'); b.id = 'msBarBtn'; b.className = 'ib'; b.setAttribute('aria-label', 'Quitter le plein écran'); b.title = 'Quitter le plein écran'; b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
      b.addEventListener('click', () => msFullSet(false)); document.body.appendChild(b); } { const sb = $('#chScBtn'); if (sb) { sb.disabled = deck; sb.style.display = deck ? 'none' : ''; sb.title = 'Partitions'; } }   // messe en cartes : le bouton partition disparaît, les partitions sont au dos (Ludwig, 8 déc. 2026)
    document.documentElement.classList.toggle('ms-lock', deck && S.sect === 'messe');
    S.deckP = deck ? msDeck() : null; msWake();
    if (S.sect === 'messe') { if (!deck) cfsAdd($('#day'), 'ms'); }
    afterView();
    { const qj = !!S.qJump; S.qJump = false;
      if (($('#q').value || '').trim().length >= 2) { if (S.deckP) S.deckP.then(() => runSearch(qj)); else runSearch(qj); } }

  }

  async function render() {
    const id = ++S.renderId;
    Player.stop();
    const day = Calendar1962.computeDay(S.date);
    $('#datePick').value = iso(S.date);
    $('#dateLbl').textContent = cap(new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }).format(S.date).replace(/\./g, ''));
    setLit(day.color);
    const dIn = $('#day .day-in');
    dIn.innerHTML = '<div class="loading">Chargement de la messe…</div>';
    if (S.view !== 'avenir') $('#view').innerHTML = '';
    let ctx;
    try {
      ctx = await buildMass(day, S.variant[iso(S.date)]);
    } catch (e) {
      console.error(e);
      dIn.innerHTML = '<div class="err">Impossible de charger cette messe. Vérifiez la connexion puis rechargez la page.</div>';
      return;
    }
    if (id !== S.renderId) return;
    ctx.iso = iso(S.date); ctx.kyriale = kyriale(day, ctx.m, ctx);
    // Credo : prescrit par les rubriques (dimanches, fêtes de Ire classe…) ; les autres jours, on peut l'ajouter soi-même (Ludwig, 8 déc. 2026)
    ctx.credoRub = ctx.credo; if (!ctx.credo && !ctx.requiem && credoJour()[ctx.iso]) ctx.credo = true;
    S.ctx = ctx; S.day = day;
    const m = ctx.m;
    const titleLa = m.title || day.title;
    const titleV = vTitle(day, m);
    let h = '<div class="day-date">' + cap(FR_DATE.format(S.date)) + (iso(S.date) === iso(new Date()) ? ' · aujourd’hui' : '') + '</div>' +
      (titleV && titleV !== titleLa ? '<h1 class="day-title' + ((titleV || '').length > 34 ? ' long' : '') + '" lang="' + vlAttr() + '">' + esc(titleV) + '</h1><p class="day-la">' + esc(titleLa) + '</p>' : '<h1 class="day-title' + (titleLa.length > 34 ? ' long' : '') + '">' + esc(titleLa) + '</h1>') +
      '<div class="chips"><span class="chip"><i class="dot"></i>' + COLOR_NAME[day.color] + '</span><span class="chip">' + classLbl(day.classe) + '</span>' +
      (ctx.gloria ? '<span class="chip">Gloria</span>' : '') + (ctx.credo ? '<span class="chip">Credo</span>' : '') +
      '<span class="chip">Préface ' + esc(prefName(ctx.pref)) + '</span></div>';
    if (calModern()) { const n = CalendarModern.computeDay(S.date); h += '<p class="comm"><b>Calendrier moderne :</b> ' + esc(n.title) + ' (' + esc(n.rank.toLowerCase()) + ', année ' + n.cycle + '). La messe ci-dessous est celle du missel de 1962.</p>'; }
    if (ctx.comms.length) h += '<p class="comm"><b>' + T('comm') + '</b> ' + ctx.comms.map(c => esc(c.titleFr || c.title)).join(' · ') + '</p>';
    if (ctx.variants.length) {
      const names = /12-25/.test(day.winner) ? ['Messe de minuit', 'Messe de l’aurore', 'Messe du jour'] : /Quad6-4/.test(day.winner) ? ['Messe chrismale', 'Messe du soir'] : ['1re messe', '2e messe', '3e messe'];
      h += '<div class="variants" role="group" aria-label="Choix de la messe">' + ctx.variants.map((r, k) => '<button class="btn' + (r === ctx.rel ? ' primary' : '') + '" data-variant="' + (k + 1) + '">' + names[k] + '</button>').join('') + '</div>';
    }
    h += indulgenceHTML(day);
    h += '<div class="actions"><button class="pdfbtn" id="pdfBtn"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1h7l3 3v11H3zM9 2v3h3M5 8h6M5 10.5h6M5 13h4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg><span>PDF<span class="lg"> de la messe</span></span></button>' + credoPick(ctx) + credoTg(ctx) + '</div>';
    dIn.innerHTML = h;
    showView();
  }
  function credoJour() { try { return JSON.parse(store('missel-credo-jour') || '{}') || {}; } catch (e) { return {}; } }
  function credoTg(ctx) {
    if (ctx.credoRub || ctx.requiem || ctx.special || /Quad6-[3-6]/.test(ctx.rel || '')) return '';   // pas au Triduum ni le mercredi saint
    const on = !!ctx.credo;
    return '<button class="pdfbtn credo-tg" data-credo-tg aria-pressed="' + on + '" title="Le Credo n’est pas prévu par les rubriques ce jour-là ; vous pouvez l’ajouter si votre prêtre le dit">' +
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + (on ? 'M3 8h10' : 'M8 3v10M3 8h10') + '" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>' + (on ? 'Retirer le Credo' : 'Ajouter le Credo') + '</span></button>';
  }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-credo-tg]'); if (!b || !S.ctx) return;
    const J = credoJour(), k = S.ctx.iso; if (J[k]) delete J[k]; else J[k] = 1; store('missel-credo-jour', JSON.stringify(J));
    const bx = document.querySelector('#view .mc-deck'); msDeck.keep = bx && bx._dk ? bx._dk.i : 0; render(); });
  // choix du Credo chanté, à côté du PDF, quand la messe a un Credo (Ludwig, 8 déc. 2026)
  function credoPick(ctx) {
    if (!ctx.credo || ctx.requiem || !S.chants || !S.chants.credo) return '';
    const cur = ctx.kyriale && ctx.kyriale.credo ? ctx.kyriale.credo[0] : +(store('missel-credo') || 749);
    return '<label class="pdfbtn credopick"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 12V4l12-2v8M2 12a2 2 0 1 0 0 .1M14 10a2 2 0 1 0 0 .1" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>' +
      '<select id="credoPick" aria-label="Choisir le Credo chanté">' + S.chants.credo.map(([id, n]) => '<option value="' + id + '"' + (+cur === id ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label>';
  }
  // la carte « Le jour » est une copie : on met aussi l'attribut selected pour qu'elle garde le choix
  const credoSync = v => document.querySelectorAll('#credoPick option, .credo-sel option').forEach(o => { o.toggleAttribute('selected', o.value === String(v)); if (o.value === String(v)) o.parentNode.value = o.value; });
  document.addEventListener('change', e => {
    if (e.target.id !== 'credoPick' && !e.target.classList.contains('credo-sel')) return;
    const onCard = e.target.classList.contains('credo-sel');
    const v = e.target.value; store('missel-credo', v); if ($('#optCredo')) $('#optCredo').value = v;
    credoSync(v);
    // le choix vaut pour toutes les messes : on enlève un Credo choisi avant dans « Changer »
    const A = kyAll(); if (A.credo != null) { delete A.credo; store('missel-ky', JSON.stringify(A)); }
    const D = kyGet('missel-ky-jour'), k = kyIso(); if (D[k] && D[k].credo != null) { delete D[k].credo; if (!Object.keys(D[k]).length) delete D[k]; store('missel-ky-jour', JSON.stringify(D)); }
    if (S.ctx && S.day) S.ctx.kyriale = kyriale(S.day, S.ctx.m, S.ctx);
    if (homeChx.cr) homeChx.cr.ky = false;
    msRedraw(onCard);   // choisi au dos de la carte Credo : on reste sur cette carte, côté partition
  });
  // ------------------------------------------------------------------ compléments de la messe (Ludwig, 8 déc. 2026)
  // après l'évangile : notes de sermon ; carte Credo : choix du Credo chanté (au dos, avec la partition) ;
  // après « Ite, missa est » : antienne à la Vierge et chant de sortie au choix, avec leurs partitions, puis l'action de grâces
  function msRedraw(flipped) {
    if (S.sect !== 'messe') { homeChx(); return; }   // choix faits depuis la bulle d'Aujourd'hui
    const bx = document.querySelector('#view .mc-deck'), i = bx && bx._dk ? bx._dk.i : 0; if (bx) msDeck.keep = i;
    const y = window.scrollY; showView(); window.scrollTo(0, y);
    if (flipped) deckReflip(i);
  }
  // remet la carte n° i côté partition après une reconstruction des cartes (choix du Credo, plein écran, rotation)
  function deckReflip(i) { if (S.deckP) S.deckP.then(() => { const c = document.querySelectorAll('#view .mc-deck .dk-stack > .dk-card')[i];
      if (c && c.classList.contains('pc-two') && !c.classList.contains('flip')) { c.classList.add('flip'); c.querySelector('.pc-fr').setAttribute('aria-hidden', 'true'); c.querySelector('.pc-la').setAttribute('aria-hidden', 'false'); } }); }
  const deckFlipped = () => { const bx = document.querySelector('#view .mc-deck'); if (!bx || !bx._dk) return -1; const c = bx.querySelectorAll('.dk-stack > .dk-card')[bx._dk.i]; return c && c.classList.contains('flip') ? bx._dk.i : -1; };
  function msLib() {
    if (S.libData) return S.libData;
    if (!msLib.p) msLib.p = Promise.all([S.chantLib || (S.chantLib = getJSON('data/chants_lib.json')), S.polyData || getJSON('data/poly.json').catch(() => ({}))])
      .then(([lib, poly]) => { S.libData = lib; if (!S.polyData) S.polyData = poly; if (S.sect === 'messe' && S.view === 'messe' && !document.querySelector('#view .ms-fin')) msRedraw(); })
      .catch(() => { msLib.p = null; });
    return null;
  }
  const sermAll = () => { try { return JSON.parse(store('missel-sermons') || '{}') || {}; } catch (e) { return {}; } };
  const dateFr = d => { const x = fromIso(d); return x ? x.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : d; };
  function sermHTML() {
    const A = sermAll(), k = kyIso(), cur = A[k] ? A[k].t : '', old = Object.keys(A).filter(d => d !== k && A[d] && A[d].t).sort().reverse().slice(0, 8);
    return '<section class="part ms-xt ms-serm" data-toc="Sermon"><div class="ph"><h3>Sermon</h3><span class="alt">Mes notes</span></div>' +
      '<p class="ms-xt-help">Après l’évangile, le prêtre prêche souvent. Notez ici ce que vous voulez retenir : c’est enregistré tout seul, sur votre téléphone.</p>' +
      '<textarea class="serm-ta" rows="6" placeholder="Une idée, une phrase, une résolution…" aria-label="Mes notes du sermon">' + esc(cur) + '</textarea><p class="serm-ok" aria-live="polite"></p>' +
      (old.length ? '<button type="button" class="btn serm-all" data-sn-open="1">Mes notes de sermons (' + Object.keys(A).filter(d => A[d] && A[d].t).length + ')</button>' : '') + '</section>';
  }
  // Mes notes de sermons (Ludwig, 8 déc. 2026) : une bulle par messe, la plus récente en haut ; dans Prières, à côté du carnet. Seulement sur le téléphone.
  function snShow() { const el = $('#sermons'); if (!el) return; const A = sermAll(), L = Object.keys(A).filter(d => A[d] && A[d].t).sort().reverse();
    el.querySelector('.cf-in').innerHTML = L.length ? L.map(d => '<section class="part sn-o" data-sn-d="' + esc(d) + '"><div class="sn-h"><b>' + esc(dateFr(d)) + '</b>' + (A[d].n ? '<span>' + esc(A[d].n) + '</span>' : '') + '</div><p>' + esc(A[d].t).replace(/\n/g, '<br>') + '</p>' +
      '<button type="button" class="btn sn-del" data-sn-del="' + esc(d) + '">Effacer cette note</button></section>').join('')
      : '<p class="sn-empty">Aucune note pour l’instant. Pendant la messe, après l’évangile, la carte « Sermon » permet de noter ce que vous voulez retenir.</p>'; }
  function snOpen() { let el = $('#sermons');
    if (!el) { el = document.createElement('section'); el.id = 'sermons'; el.className = 'spage cf of sn'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Mes notes de sermons'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-sn="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Mes notes de sermons</h2></div><div class="spage-body"><div class="sheet-in cf-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { const b = e.target.closest('[data-sn], [data-sn-del]'); if (!b) return;
        if (b.dataset.snDel) { if (b.dataset.ok !== '1') { b.dataset.ok = '1'; b.textContent = 'Toucher encore pour effacer'; setTimeout(() => { if (b.isConnected) { b.dataset.ok = ''; b.textContent = 'Effacer cette note'; } }, 3000); return; }
          const A = sermAll(); delete A[b.dataset.snDel]; store('missel-sermons', JSON.stringify(A)); const x = b.closest('.sn-o');
          if (x && x.animate && !document.body.classList.contains('eco')) x.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-30px)' }], { duration: 280, easing: 'ease-in' }).onfinish = snShow; else snShow(); return; }
        snClose(); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') snClose(); }); }
    snShow(); el.querySelector('.spage-body').scrollTop = 0; el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll'); }
  function snClose() { const el = $('#sermons'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-sn-open]'); if (!b) return; e.preventDefault(); e.stopPropagation(); snOpen(); }, true);
  document.addEventListener('input', e => { const ta = e.target.closest && e.target.closest('.serm-ta'); if (!ta) return; clearTimeout(sermHTML.t);
    sermHTML.t = setTimeout(() => { const A = sermAll(), k = kyIso(), v = ta.value.trim(), dt = document.querySelector('#day .day-title');
      if (v) A[k] = { t: ta.value, n: dt ? dt.textContent.trim() : '' }; else delete A[k];
      store('missel-sermons', JSON.stringify(A)); const ok = ta.parentNode.querySelector('.serm-ok'); if (ok) { ok.textContent = v ? 'Enregistré' : ''; ok.classList.remove('on'); void ok.offsetWidth; ok.classList.add('on'); } }, 450); });
  const finGet = () => { try { return JSON.parse(store('missel-fin') || '{}') || {}; } catch (e) { return {}; } };
  // choix d'un chant de fin : 'ant' (antienne à la Vierge), 'sortie' (1er chant de sortie), 'sortie2' (2e chant de sortie, facultatif : souvent il y en a deux, Ludwig, 8 déc. 2026)
  function finPick(kind, short) {
    const lib = S.libData; if (!lib) return null;
    const all = lib.flatMap(g => g.items.map(it => Object.assign({ grp: g.sec }, it))), seas = chantSeasons(S.date || new Date()), nm = x => x.kind === 'greg' ? x.lt : x.t;
    const autoKey = kind === 'ant' ? (seas.has('alma') ? 'alma' : seas.has('avereg') ? 'avereg' : seas.has('regina') ? 'reginacaeli' : 'salve')
      : kind === 'sortie2' ? '' : ((all.find(x => x.kind === 'cant' && x.season && seas.has(x.season)) || all.find(x => x.season && seas.has(x.season) && !/Vierge/.test(x.grp)) || {}).k || '');
    const v = finGet()[kind] || 'auto', key = v === 'auto' ? autoKey : v === 'none' ? '' : v, it = all.find(x => x.k === key), au = all.find(x => x.k === autoKey);
    const groups = kind === 'ant' ? lib.filter(g => /Vierge/.test(g.sec)) : lib;
    const opts = '<option value="auto"' + (v === 'auto' ? ' selected' : '') + '>' + (kind === 'sortie2' ? (short ? '+ chant' : 'Pas d’autre chant') : short ? (au ? esc(nm(au)) : 'Aucun') : 'Selon le temps' + (au ? ' : ' + esc(nm(au)) : ' (aucun)')) + '</option>' +
      groups.map(g => '<optgroup label="' + esc(g.sec) + '">' + g.items.map(x => '<option value="' + x.k + '"' + (v === x.k ? ' selected' : '') + '>' + esc(nm(x)) + '</option>').join('') + '</optgroup>').join('') +
      (kind === 'sortie2' ? '' : '<option value="none"' + (v === 'none' ? ' selected' : '') + '>Aucun</option>');
    return { it, nm, opts, au };
  }
  function finHTML(kind) {
    const P = finPick(kind); if (!P) return ''; const { it, nm, opts } = P;
    if (kind === 'sortie2' && !it) return '';
    // première carte : la ligne « 1er » (clé sortie2) est chantée d'abord, la ligne « 2e » (clé sortie, selon le temps) ensuite (Ludwig, 6 déc. 2026)
    const has1 = false;   // un seul chant de sortie désormais (Ludwig, 6 déc. 2026)
    const title = kind === 'ant' ? 'Antienne à la Vierge' : has1 ? '2e chant de sortie' : 'Chant de sortie';
    const sel = '<label class="ms-pick fin-pk"><span>' + (kind === 'ant' ? 'Antienne chantée' : title) + '</span><select class="fin-sel" data-fin="' + kind + '" aria-label="Choisir : ' + title + '">' + opts + '</select></label>';
    let inner = '<p class="ms-xt-help">Aucun chant choisi : touchez le menu ci-dessus pour en choisir un.</p>';
    if (it) { const tmp = document.createElement('div'); tmp.innerHTML = it.kind === 'greg' ? gregHTML(it) : cantHTML(it); const sc = tmp.firstElementChild, ph = sc && sc.querySelector('.ph'); if (ph) ph.remove();
      inner = sc ? '<div class="fin-body">' + sc.innerHTML + '</div>' : ''; }
    return '<section class="part ms-xt ms-fin" data-toc="' + title + '"><div class="ph"><h3>' + title + '</h3>' + (it ? '<span class="alt">' + esc(nm(it)) + '</span>' : '') + '</div>' +
      (has1 ? '' : '<p class="ms-xt-help">' + (kind === 'ant' ? 'Après la messe, on chante souvent l’antienne à la Vierge du temps liturgique.' : 'Puis un chant de sortie, pendant que le prêtre regagne la sacristie. Les chants se choisissent sur la première carte de la messe.') + '</p>') + sel + inner + '</section>';
  }
  // choix d'un chant en deux menus : d'abord la catégorie, puis le chant de cette catégorie (Ludwig, 6 déc. 2026)
  function finCats(kind) {
    const lib = S.libData; if (!lib) return null;
    const P = finPick(kind, true), v = finGet()[kind] || 'auto', g = lib.find(x => x.items.some(it => it.k === v)), cat = finCats.pend && finCats.pend[kind] != null ? finCats.pend[kind] : finGet()[kind + '_t'] ? 'auto' : g ? g.sec : v;
    const first = kind === 'sortie2' ? 'Aucun' : 'Selon le temps';
    const c = '<option value="auto"' + (cat === 'auto' ? ' selected' : '') + '>' + first + '</option>' + lib.map(x => '<option value="' + esc(x.sec) + '"' + (cat === x.sec ? ' selected' : '') + '>' + esc(x.sec) + '</option>').join('') +
      (kind === 'sortie2' ? '' : '<option value="none"' + (cat === 'none' ? ' selected' : '') + '>Aucun</option>');
    const gg = lib.find(x => x.sec === cat);
    const it = gg ? '<option value=""' + (gg.items.some(x => x.k === v) ? '' : ' selected') + ' disabled>Choisir un chant…</option>' + gg.items.map(x => '<option value="' + x.k + '"' + (v === x.k ? ' selected' : '') + '>' + esc(P.nm(x)) + '</option>').join('') : '';
    let auto = '';
    // « Selon le temps » : plusieurs chants conviennent en ce moment → second menu avec ces chants (Ludwig, 6 déc. 2026)
    if (!gg && cat === 'auto' && kind !== 'sortie2') { const seas = chantSeasons(S.date || new Date()), all = lib.flatMap(x => x.items), au = P.au;
      const sl = all.filter(x => x.season && seas.has(x.season) && (!au || x.k !== au.k));
      auto = au ? (sl.length ? '<label class="pdfbtn srpick"><select class="fin-sel" data-fin="' + kind + '" data-t="1" aria-label="Chant du temps">' + '<option value="auto"' + (v === 'auto' ? ' selected' : '') + '>' + esc(P.nm(au)) + '</option>' + sl.map(x => '<option value="' + x.k + '"' + (v === x.k ? ' selected' : '') + '>' + esc(P.nm(x)) + '</option>').join('') + '</select></label>' : '<span class="sr-auto">' + esc(P.nm(au)) + '</span>') : ''; }
    return { c, it, auto };
  }
  function finTwo(kind, label) { const F = finCats(kind); if (!F) return '';
    return '<div class="sr-two" data-fin-two="' + kind + '"><span class="sr-n">' + label + '</span><label class="pdfbtn srpick"><select class="fin-cat" data-fin="' + kind + '" aria-label="' + label + ' : catégorie">' + F.c + '</select></label>' +
      (F.it ? '<label class="pdfbtn srpick"><select class="fin-sel" data-fin="' + kind + '" aria-label="' + label + ' : chant">' + F.it + '</select></label>' : F.auto) +
      (() => { const P = finPick(kind); return P ? tonSel(P.it) : ''; })() + '</div>'; }   // ton simple / solennel aussi dans le choix des chants de la messe (Ludwig, 12 déc. 2026)
  // bulle « messe du jour » d'Aujourd'hui : petit bouton qui déplie le choix du Credo, de l'antienne et du chant de sortie (Ludwig, 6 déc. 2026)
  function homeChx() {
    const box = document.querySelector('#view .hm-chx-in'); if (!box || S.sect !== 'accueil') return;
    if (!msLib()) { if (msLib.p) msLib.p.then(homeChx); return; }
    const td = new Date(), k = iso(td), cr = homeChx.cr && homeChx.cr.iso === k ? homeChx.cr : null;
    if (!cr && !homeChx.busy && S.chants && S.chants.credo) { homeChx.busy = 1; const day = Calendar1962.computeDay(td);
      buildMass(day, S.variant[k]).then(ctx => { ctx.kyriale = kyriale(day, ctx.m, ctx); homeChx.cr = { iso: k, on: !!ctx.credo && !ctx.requiem, ky: !!(ctx.kyriale && ctx.kyriale.credo), cur: ctx.kyriale && ctx.kyriale.credo ? ctx.kyriale.credo[0] : 0 }; homeChx.busy = 0; homeChx(); }).catch(() => { homeChx.busy = 0; }); }
    const keep = S.date; S.date = td;
    let h = '';
    try {
      if (cr && cr.on) { const cur = cr.ky ? cr.cur : +(store('missel-credo') || 749);
        h += '<div class="sr-two"><span class="sr-n">Credo</span><label class="pdfbtn srpick"><select class="credo-sel" aria-label="Choisir le Credo chanté">' + S.chants.credo.map(([id, n]) => '<option value="' + id + '"' + (+cur === id ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label></div>'; }
      h += finAnt() + finTwo('sortie', 'Sortie');
    } finally { S.date = keep; }
    box.innerHTML = '<div class="sortie-row">' + h + '</div>';
  }
  // antienne à la Vierge : un seul menu, pas de double liste (Ludwig, 6 déc. 2026)
  function finAnt() { const P = finPick('ant', true); if (!P) return '';
    return '<div class="sr-two sr-ant"><span class="sr-n">Antienne</span><label class="pdfbtn srpick"><select class="fin-sel" data-fin="ant" aria-label="Antienne à la Vierge">' + P.opts + '</select></label>' + tonSel(P.it) + '</div>'; }
  // première carte (bulle du jour) : les chants de sortie se choisissent dès le début (Ludwig, 8 déc. 2026)
  function sortieRow() {
    const di = $('#day .day-in'); if (!di) return; const old = di.querySelector('.sortie-row'); if (old) old.remove();
    if (!finPick('sortie', true)) return;
    di.insertAdjacentHTML('beforeend', '<div class="sortie-row"><span class="sr-l">Après la messe</span>' + finAnt() + finTwo('sortie', 'Sortie') + '</div>');
  }
  document.addEventListener('change', e => { const s = e.target.closest && e.target.closest('.fin-cat'); if (!s) return; const k = s.dataset.fin, F = finGet();
    if (s.value === 'auto' || s.value === 'none') { if (finCats.pend) delete finCats.pend[k]; F[k] = s.value; delete F[k + '_t']; store('missel-fin', JSON.stringify(F)); msRedraw(); return; }
    (finCats.pend = finCats.pend || {})[k] = s.value;   // catégorie choisie : on attend le choix du chant
    const box = s.closest('[data-fin-two]'), lb = box.querySelector('.sr-n').textContent; const tmp = document.createElement('div'); tmp.innerHTML = finTwo(k, lb); const nb = tmp.firstElementChild;
    nb.classList.add('sr-new'); box.replaceWith(nb); const ns = nb.querySelector('.fin-sel'); if (ns) { try { ns.focus({ preventScroll: true }); ns.showPicker && ns.showPicker(); } catch (er) {} } });
  document.addEventListener('change', e => { const s = e.target.closest && e.target.closest('.fin-sel'); if (!s) return; const F = finGet(); if (!s.value) return; if (finCats.pend) delete finCats.pend[s.dataset.fin]; if (s.dataset.t) F[s.dataset.fin + '_t'] = 1; else delete F[s.dataset.fin + '_t']; F[s.dataset.fin] = s.value; store('missel-fin', JSON.stringify(F)); msRedraw(); });
  function msExtras(ctx) {
    const v = $('#view'), secs = [...v.querySelectorAll(':scope > section.part')]; if (!secs.length) return;
    const gos = secs.find(x => x.dataset.toc === T('gospel')); if (gos) gos.insertAdjacentHTML('afterend', sermHTML());
    const ch = v.querySelector('.chant[data-label="Credo"]');
    if (ch && S.chants && S.chants.credo) ch.insertAdjacentHTML('beforebegin', '<label class="ms-pick sc-side credo-pk"><span>Credo chanté</span><select class="credo-sel" aria-label="Choisir le Credo chanté">' +
      S.chants.credo.map(([id, n]) => '<option value="' + id + '"' + (+ch.dataset.id === id ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label>');
    if (ctx.requiem) return;
    if (msLib()) { v.insertAdjacentHTML('beforeend', finHTML('ant') + finHTML('sortie')); sortieRow(); }
  }
  function prefName(k) {
    return ({ Communis: 'commune', Trinitate: 'de la Trinité', Adv_: 'de l’Avent', Nat: 'de Noël', Epi: 'de l’Épiphanie', Quad: 'du Carême', Quad5: 'de la Croix', Pasch: 'de Pâques', Asc: 'de l’Ascension', Spiritu: 'du Saint-Esprit', Maria: 'de la Vierge', Joseph: 'de saint Joseph', Apostolis: 'des Apôtres', Defunctorum: 'des défunts', Sacramento: 'du Saint-Sacrement', Cord: 'du Sacré-Cœur', Regis: 'du Christ-Roi', Sanctis: 'des saints', Dedicatio: 'de la Dédicace', Baptista: 'de saint Jean-Baptiste', Chrismatis: 'du saint chrême' })[k] || k;
  }

  function go(d) {
    S.date = d;
    const h = '#' + iso(d);
    if (location.hash !== h) history.replaceState(null, '', h);
    window.scrollTo({ top: 0 });
    render();
  }
  async function loadVernacular(vl) {
    const dv = vl;
    const [o, t] = await Promise.all([getJSON('data/o_' + dv + '.json'), getJSON('data/t_' + dv + '.json')]);
    S.ordo.fr = o; S.titles = t;
  }
  // langue du téléphone : première langue préférée disponible
  function autoVl() {
    const ls = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'fr']);
    for (const l of ls) { const k = (l || '').slice(0, 2).toLowerCase(); if (VL[k]) return k; }
    return 'fr';
  }
  async function setVl(choice) {
    if (choice !== 'auto' && !VL[choice]) choice = 'auto';
    store('missel-vl', choice);
    $('#vlang').value = choice;
    const vl = choice === 'auto' ? autoVl() : choice;
    if (vl === S.vl) return;
    S.vl = vl;
    if (S.ordo) { await loadVernacular(vl); render(); }
  }
  function setMode(m, rerender) {
    S.mode = m === 'texte' ? 'texte' : 'chant';
    store('missel-mode', S.mode);
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === S.mode)));
    { const sb = $('#chScBtn'); if (sb) { sb.setAttribute('aria-pressed', String(S.mode === 'chant')); sb.setAttribute('aria-label', S.mode === 'chant' ? 'Masquer les partitions' : 'Afficher les partitions'); } }
    if (rerender && S.ctx) { const y = window.scrollY; showView(); window.scrollTo(0, Math.min(y, document.body.scrollHeight)); }
  }
  function setLang(l, rerender) {
    S.lang = l;
    document.body.classList.remove('lang-la', 'lang-fr', 'lang-both');
    document.body.classList.add('lang-' + l);
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    store('missel-lang', l);
    if (rerender && S.ctx) showView();
  }


  // ------------------------------------------------------------------ export PDF
  // couleurs foncées pour l'impression : contraste ≥ 7:1, gris foncé en noir et blanc
  const PDF_COL = { or: '#6e5210', violet: '#5b2c83', blanc: '#5e5137', rouge: '#9a1c1c', vert: '#1d5c35', rose: '#9c2f5a', noir: '#222222' };
  let RED = '#b0201f'; // remplacé par la couleur liturgique du jour à chaque export
  function loadScript(src) { return new Promise((ok, ko) => { const sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = () => ko(new Error(src)); document.head.appendChild(sc); }); }
  function b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  let pdfReady = null;
  function ensurePdf() {
    if (pdfReady) return pdfReady;
    pdfReady = (async () => {
      if (!window.pdfMake) await loadScript('pdf/pdfmake.min.js');
      const files = { 'ebg-r.ttf': 0, 'ebg-i.ttf': 0, 'ebg-b.ttf': 0, 'ebg-bi.ttf': 0 };
      const vfs = {};
      const bufs = {};
      await Promise.all(Object.keys(files).map(async f => { const r = await fetch('pdf/' + f); if (!r.ok) throw new Error(f); bufs[f] = await r.arrayBuffer(); vfs[f] = b64(bufs[f]); }));
      // même police pour mesurer les paroles des partitions et pour les dessiner dans le PDF
      const faces = [['ebg-r.ttf', { style: 'normal', weight: '400' }], ['ebg-i.ttf', { style: 'italic', weight: '400' }], ['ebg-b.ttf', { style: 'normal', weight: '700' }]];
      for (const [f, d] of faces) { const ff = new FontFace('MisselPrint', bufs[f].slice(0), d); await ff.load(); document.fonts.add(ff); }
      PRINT_FONT_CSS = faces.map(([f, d]) => "@font-face{font-family:'MisselPrint';font-style:" + d.style + ';font-weight:' + d.weight + ";src:url(data:font/ttf;base64," + vfs[f] + ") format('truetype')}").join('');
      pdfMake.vfs = vfs;
      pdfMake.fonts = { Garamond: { normal: 'ebg-r.ttf', italics: 'ebg-i.ttf', bold: 'ebg-b.ttf', bolditalics: 'ebg-bi.ttf' } };
    })();
    pdfReady.catch(() => { pdfReady = null; });
    return pdfReady;
  }
  // partition (SVG) -> image PNG
  let PDF_ACC = '#b0201f', PRINT_FONT_CSS = '';
  function svgToPng(svg) {
    return new Promise((ok, ko) => {
      const c = svg.cloneNode(true);
      // glyphes référencés par <use> mais définis ailleurs dans la page
      const ids = new Set();
      c.querySelectorAll('use').forEach(u => { const h = (u.getAttribute('href') || u.getAttribute('xlink:href') || ''); if (h[0] === '#') ids.add(h.slice(1)); });
      const have = new Set([...c.querySelectorAll('[id]')].map(e => e.id));
      const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
      ids.forEach(id => { if (!have.has(id)) { const e = document.getElementById(id); if (e) defs.appendChild(e.cloneNode(true)); } });
      if (defs.childNodes.length) c.insertBefore(defs, c.firstChild);
      c.querySelectorAll('.on').forEach(e => e.classList.remove('on'));
      const vb = (c.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
      const w = vb.length === 4 ? vb[2] : svg.getBoundingClientRect().width, h = vb.length === 4 ? vb[3] : svg.getBoundingClientRect().height;
      c.setAttribute('width', w); c.setAttribute('height', h);
      c.setAttribute('color', '#000'); c.style.color = '#000';
      if (PRINT_FONT_CSS) {
        const stl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
        stl.textContent = PRINT_FONT_CSS;
        c.insertBefore(stl, c.firstChild);
      }
      let xml = new XMLSerializer().serializeToString(c).replace(/currentColor/g, '#000')
        .replace(/#d00\b|#dd0000|#b0201f|#e0675e|rgb\(221,\s*0,\s*0\)/gi, PDF_ACC);
      if (!/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(xml)) xml = xml.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      const img = new Image();
      img.onload = () => {
        const k = 2.2, cv = document.createElement('canvas');
        cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
        const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(img, 0, 0, cv.width, cv.height);
        ok({ data: cv.toDataURL('image/png'), w, h });
      };
      img.onerror = () => ko(new Error('svg'));
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
    });
  }
  // texte en ligne -> morceaux pdfmake
  function runs(node, st) {
    st = st || {};
    const out = [];
    node.childNodes.forEach(n => {
      if (n.nodeType === 3) { const t = n.textContent.replace(/\s+/g, ' '); if (t) out.push(Object.assign({ text: t.replace(/✠/g, '+') }, st)); return; }
      if (n.nodeType !== 1) return;
      const cl = n.classList;
      if (cl.contains('cross')) out.push(Object.assign({}, st, { text: '+', color: RED, bold: true }));
      else if (cl.contains('vr')) out.push(Object.assign({}, st, { text: n.textContent + ' ', color: RED, bold: true }));
      else if (cl.contains('who')) out.push(Object.assign({}, st, { text: n.textContent + ' ', color: RED, fontSize: 8.5 }));
      else if (cl.contains('rub')) out.push(...runs(n, Object.assign({}, st, { color: RED, italics: true })));
      else if (n.tagName === 'EM') out.push(...runs(n, Object.assign({}, st, { italics: true })));
      else out.push(...runs(n, st));
    });
    return out;
  }
  function blocks(el, acc, imgs) {
    const out = [];
    el.childNodes.forEach(n => {
      if (n.nodeType !== 1) return;
      const cl = n.classList, tag = n.tagName;
      if (cl.contains('ph')) {
        const h3 = n.querySelector('h3'), alt = n.querySelector('.alt');
        out.push({ text: [{ text: (h3 ? h3.textContent : '').toUpperCase(), color: acc, bold: true, characterSpacing: 1 }, alt ? { text: '   ' + alt.textContent, color: '#777', fontSize: 9, characterSpacing: .6 } : ''], fontSize: 11.5, margin: [0, 10, 0, 4], headlineLevel: 1 });
      } else if (cl.contains('pair')) {
        // mode ligne à ligne (.il) : on rassemble le latin et le français de chaque ligne (sinon la partie sortait vide dans le PDF)
        const ils = n.querySelectorAll(':scope > .il, :scope > .il-rub');
        let L, F;
        if (ils.length) {
          L = []; F = [];
          ils.forEach(r => {
            if (r.classList.contains('il-rub')) { const R = blocks(r, acc, imgs); L.push(...R); if (S.lang === 'fr') F.push(...R); return; }
            const a = r.querySelector(':scope > .la'), f = r.querySelector(':scope > .fr');
            if (a) L.push(...blocks(a, acc, imgs)); if (f) F.push(...blocks(f, acc, imgs));
          });
        } else {
          const la = n.querySelector(':scope > .la'), fr = n.querySelector(':scope > .fr');
          L = la ? blocks(la, acc, imgs) : []; F = fr ? blocks(fr, acc, imgs) : [];
        }
        if (S.lang === 'la') out.push({ stack: L });
        else if (S.lang === 'fr') out.push({ stack: F.length ? F : L });
        else out.push({
          // deux colonnes séparées par un trait vertical dans la couleur du jour
          table: { widths: ['*', '*'], body: [[{ stack: L }, { stack: F, color: '#3d3d3d', italics: true }]] },   // traduction : gris foncé et italique, bien distincte du latin (Ludwig, 12 déc. 2026)
          layout: {
            hLineWidth: () => 0, vLineWidth: i => (i === 1 ? 2.2 : 0), vLineColor: () => acc,
            paddingLeft: i => (i === 1 ? 13 : 0), paddingRight: i => (i === 0 ? 13 : 0),
            paddingTop: () => 2, paddingBottom: () => 3,
          },
        });
      } else if (cl.contains('chant')) {
        const im = imgs.get(n);
        if (im) out.push({ image: im.data, width: Math.min(515, im.w * 0.72), margin: [0, 4, 0, 6], unbreakable: true });
        const nm = n.querySelector('.chant-name');
        if (nm && nm.textContent) out.push({ text: n.dataset.label + ' · ' + nm.textContent, fontSize: 8.5, color: '#777', margin: [0, 0, 0, 4] });
      } else if (cl.contains('geste')) {
        out.push({ text: [{ text: '+  ', bold: true }, { text: n.querySelector('p').textContent }], color: acc, fontSize: 9.5, margin: [0, 3, 0, 5] });
      } else if (cl.contains('comm-h')) out.push({ text: n.textContent.toUpperCase(), color: acc, fontSize: 9, characterSpacing: .6, margin: [0, 6, 0, 2], headlineLevel: 1 });
      else if (cl.contains('sep')) out.push({ text: ' ', fontSize: 4 });
      else if (cl.contains('ref')) out.push({ text: n.textContent, color: RED, fontSize: 8.5, margin: [0, 2, 0, 1] });
      else if (tag === 'P' && cl.contains('big')) out.push({ text: runs(n), bold: true, alignment: 'center', margin: [0, 4, 0, 4] });
      else if (tag === 'P' && cl.contains('sub')) out.push({ text: n.textContent, color: RED, fontSize: 9.5, characterSpacing: .5, margin: [0, 4, 0, 2] });
      else if (tag === 'P' && cl.contains('rub-v') && S.lang !== 'la') return;
      else if (tag === 'P' && cl.contains('rub')) out.push({ text: runs(n), color: RED, italics: true, fontSize: 9.5, margin: [0, 0, 0, 3] });
      else if (tag === 'P') out.push({ text: runs(n), margin: [0, 0, 0, 3] });
      else if (tag === 'SUMMARY' || cl.contains('chant-bar') || cl.contains('trans-l') || cl.contains('tag')) return;
      else out.push(...blocks(n, acc, imgs));
    });
    return out;
  }

  async function exportPDF(ui) {
    // ui : boutons de la page Aujourd'hui (icône PDF) ; sinon ceux de l'en-tête de la messe
    const btn = ui.btn, msg = ui.msg;
    const say = t => { if (msg) msg.textContent = t; };
    if (!S.ctx) return;
    const downloads = window.claude && window.claude.use ? await window.claude.use('downloads').catch(() => null) : null;
    btn.disabled = true;
    const off = document.createElement('div');
    off.className = 'offscreen lang-both';
    try {
      say('Préparation…');
      await ensurePdf();
      const ctx = S.ctx, day = S.day, acc = PDF_COL[day.color] || '#b0201f';
      RED = acc; PDF_ACC = acc;
      // la messe entière, partitions comprises
      const html = ctx.special
        ? '<section class="part"><div class="ph"><h3>' + T('liturgy') + '</h3></div>' + pair((sec(ctx.m, 'Prelude') || {}).la, (sec(ctx.m, 'Prelude') || {}).fr) + '</section>'
        : (sec(ctx.m, 'Prelude') ? '<section class="part"><div class="ph"><h3>' + T('before') + '</h3></div>' + pair(sec(ctx.m, 'Prelude').la, sec(ctx.m, 'Prelude').fr) + '</section>' : '') + ordoHTML(ctx, day);
      off.innerHTML = html;
      document.body.appendChild(off);
      if (S.mode === 'texte') { const keep = S.mode; S.mode = 'chant'; off.innerHTML = ctx.special ? html : ((sec(ctx.m, 'Prelude') ? '<section class="part"><div class="ph"><h3>' + T('before') + '</h3></div>' + pair(sec(ctx.m, 'Prelude').la, sec(ctx.m, 'Prelude').fr) + '</section>' : '') + ordoHTML(ctx, day)); S.mode = keep; }
      // antienne à la Vierge et chant de sortie choisis, avec leurs partitions (Ludwig, 6 déc. 2026)
      if (!ctx.special && !ctx.requiem) { if (!msLib() && msLib.p) await msLib.p.catch(() => {});
        if (S.libData) { const km = S.mode; S.mode = 'chant'; try { off.insertAdjacentHTML('beforeend', finHTML('ant') + finHTML('sortie')); } finally { S.mode = km; } off.querySelectorAll('.ms-fin .ms-pick, .ms-fin .ms-xt-help').forEach(x => x.remove()); } }
      // chant d'abord : remettre latin et traduction côte à côte
      off.querySelectorAll('section').forEach(secEl => {
        const tr = secEl.querySelector(':scope > .trans'), det = secEl.querySelector(':scope > details.more');
        if (tr && det) {
          const p = document.createElement('div'); p.className = 'pair';
          const la = document.createElement('div'); la.className = 'la'; [...det.childNodes].forEach(x => { if (x.tagName !== 'SUMMARY') la.appendChild(x); });
          const fr = document.createElement('div'); fr.className = 'fr'; [...tr.childNodes].forEach(x => { if (!(x.classList && x.classList.contains('trans-l'))) fr.appendChild(x); });
          p.append(la, fr); tr.replaceWith(p); det.remove();
        }
      });
      const boxes = [...off.querySelectorAll('.chant')];
      const imgs = new Map();
      for (let i = 0; i < boxes.length; i++) {
        say('Gravure des partitions ' + (i + 1) + '/' + boxes.length + '…');
        const b = boxes[i];
        b.dataset.print = '1';
        b.querySelector('.score').hidden = false;
        try { const st = await renderScore(b); const svg = b.querySelector('.score svg'); if (st && svg) imgs.set(b, await svgToPng(svg)); } catch (e) { console.warn(e); }
        await new Promise(r => setTimeout(r, 0));
      }
      say('Mise en page…');
      const m = ctx.m;
      const titleLa = m.title || day.title, titleV = vTitle(day, m);
      const dateTxt = cap(FR_DATE.format(S.date));
      const info = [COLOR_NAME[day.color], classLbl(day.classe), ctx.gloria ? 'Gloria' : '', ctx.credo ? 'Credo' : '', 'Préface ' + prefName(ctx.pref)].filter(Boolean).join(' · ');
      const content = [
        { canvas: [{ type: 'rect', x: 0, y: 0, w: 515, h: 5, color: acc }] },
        { text: dateTxt, fontSize: 10, color: '#666', characterSpacing: .6, margin: [0, 10, 0, 2] },
        { text: titleV && titleV !== titleLa ? titleV : titleLa, fontSize: 22, bold: true, margin: [0, 0, 0, 2] },
        titleV && titleV !== titleLa ? { text: titleLa, fontSize: 13, italics: true, color: '#555' } : '',
        { text: info, fontSize: 9.5, color: acc, margin: [0, 6, 0, 0] },
        ctx.comms.length ? { text: T('comm') + ' : ' + ctx.comms.map(c => c.titleFr || c.title).join(' · '), fontSize: 9.5, color: '#555', margin: [0, 2, 0, 0] } : '',
        { canvas: [{ type: 'line', x1: 0, y1: 0, x2: 515, y2: 0, lineWidth: .5, lineColor: '#ccc' }], margin: [0, 10, 0, 4] },
      ].filter(Boolean);
      off.querySelectorAll(':scope > section').forEach(secEl => content.push(...blocks(secEl, acc, imgs)));
      const doc = {
        pageSize: 'A4', pageMargins: [40, 44, 40, 48],
        info: { title: (titleV || titleLa) + ' — ' + dateTxt, author: 'Missale Fidelium' },
        defaultStyle: { font: 'Garamond', fontSize: 10.5, lineHeight: 1.18 },
        content,
        footer: (cur, tot) => ({ columns: [{ text: (titleV || titleLa) + ' · ' + dateTxt, fontSize: 8, color: '#888' }, { text: cur + ' / ' + tot, alignment: 'right', fontSize: 8, color: '#888' }], margin: [40, 16, 40, 0] }),
        pageBreakBefore: (node, after) => node.headlineLevel === 1 && after.length < 2,
      };
      const blob = await new Promise((ok, ko) => { try { pdfMake.createPdf(doc).getBlob(ok); } catch (e) { ko(e); } });
      window.__lastPdf = blob;
      // nom de fichier simple (sans accents ni apostrophe typographique, que certains navigateurs refusent)
      const safe = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[æÆ]/g, 'ae').replace(/[œŒ]/g, 'oe')
        .replace(/[^A-Za-z0-9 _-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 70).trim();
      const fname = 'Messe ' + iso(S.date) + ' - ' + safe(titleV || titleLa) + '.pdf';
      // le PDF est prêt : on propose Télécharger / Partager / Imprimer
      S.pdf = { blob, fname, downloads, msg };
      const file = typeof File === 'function' ? new File([blob], fname, { type: 'application/pdf' }) : null;
      const canShare = !downloads && !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
      const canPrint = !downloads;
      say('PDF prêt (' + Math.round(blob.size / 1024) + ' Ko).');
      const box = ui.box;
      box.innerHTML = '<button class="pdfopt" data-pdf="dl">Télécharger</button>' + (canShare ? '<button class="pdfopt" data-pdf="share">Partager</button>' : '') + (canPrint ? '<button class="pdfopt" data-pdf="print">Imprimer</button>' : '');
      box.hidden = false;
    } catch (e) {
      console.error(e);
      say('Le PDF n’a pas pu être créé. Réessayez.');
    } finally {
      off.remove();
      btn.disabled = false;
      { const sp = msg && msg.parentNode && msg.parentNode.querySelector('.pdf-spin'); if (sp) sp.remove(); }
    }
  }

  // thème : auto (celui du téléphone / de Claude), clair ou sombre
  const hostTheme = document.documentElement.getAttribute('data-theme');
  // style « verre » (par défaut) ou « classique »
  // traductions : seulement dans les réglages (plus d'interrupteur en bas des pages)
  // « Messe : afficher la traduction » (sous les chants de la messe) et « Prières et chants : afficher la traduction »
  function applyTr() {
    const ms = store('missel-mtr') !== '0', pr = store('missel-prtr') === '1', ch = store('missel-chtr') !== '0';
    document.body.classList.toggle('no-mtr', !ms); document.body.classList.toggle('pr-la', pr); document.body.classList.toggle('ch-tr', ch);
    const a = $('#optMsTr'), b = $('#optPrTr'), c = $('#optChTr'); if (a) a.checked = ms; if (b) b.checked = pr; if (c) c.checked = ch;
    const tb = $('#chTrBtn'); if (tb) { tb.setAttribute('aria-pressed', String(ch)); tb.setAttribute('aria-label', ch ? 'Masquer les traductions' : 'Afficher les traductions'); }
  }
  // ancien réglage : on garde le choix « latin des prières » s'il existait
  // les réglages « Prières / Chants : afficher la traduction » ont été retirés (Ludwig, 12 déc. 2026) : la traduction se fait sur la carte (bouton LA/FR)
  if (store('missel-prtr') === '1' && !store('missel-tr-mig')) store('missel-prtr', '0');
  store('missel-tr-mig', '1');
  document.addEventListener('change', e => {
    const k = { optMsTr: 'missel-mtr', optPrTr: 'missel-prtr', optChTr: 'missel-chtr' }[e.target.id];
    if (k) { store(k, e.target.checked ? '1' : '0'); applyTr(); }
  });
  // bulle « traductions » en haut de la page Chants : même réglage que « Prières et chants : afficher la traduction » des chants
  { const tb = $('#chTrBtn'); if (tb) tb.onclick = () => { store('missel-chtr', store('missel-chtr') !== '0' ? '0' : '1'); applyTr(); }; }
  // bulle « partitions » en haut de la page Chants : même réglage que Partitions / Texte seul
  { const sb = $('#chScBtn'); if (sb) sb.onclick = () => setMode(S.mode === 'chant' ? 'texte' : 'chant', true); }
  function setStyle(v) {
    v = v === 'classic' ? 'classic' : 'glass';
    store('missel-style', v);
    document.body.classList.toggle('classic', v === 'classic');
    document.querySelectorAll('[data-style-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.styleSet === v)));
    if (typeof applyCS === 'function') applyCS();   // cartes en Automatique : suivent le style
  }
  setStyle(store('missel-style') || 'classic');   // style Normal (classique, par défaut) ou Verre, remis au choix dans Réglages › Affichage (Ludwig, 8 déc. 2026)
  applyTr();
  // fond d'écran du style verre : image réduite (JPEG) gardée sur le téléphone
  const WP_KEY = 'missel-wallpaper', WP_COST = 120;   // sa propre photo en fond : débloquée à 120 couronnes (une photo déjà mise reste)
  function applyWallpaper() {
    const d = store(WP_KEY);
    if (d) document.documentElement.style.setProperty('--wp', 'url("' + d + '")'); else document.documentElement.style.removeProperty('--wp');
    document.body.classList.toggle('has-wp', !!d);
    $('#wpDel').hidden = !d;
    const c = crownsNow(), ok = !!d || c >= WP_COST, lb = $('#wpLbl').closest('label');
    $('#wpLbl').textContent = ok ? (d ? 'Changer d’image' : 'Choisir une image') : 'À ' + WP_COST + ' couronnes'; $('#wpFile').disabled = !ok; if (lb) lb.classList.toggle('locked', !ok);
  }
  async function loadWallpaper(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; });
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      let data = c.toDataURL('image/jpeg', 0.8);
      if (data.length > 1500000) data = c.toDataURL('image/jpeg', 0.6);
      store(WP_KEY, data);
      if (store(WP_KEY) !== data) { alert('Cette image n’a pas pu être gardée sur le téléphone (stockage plein ou bloqué).'); return; }
      applyWallpaper();
    } catch (e) { alert('Cette image n’a pas pu être ouverte.'); }
    finally { URL.revokeObjectURL(url); }
  }
  $('#wpFile').addEventListener('change', e => { const f = e.target.files && e.target.files[0]; if (f) loadWallpaper(f); e.target.value = ''; });
  $('#wpDel').addEventListener('click', () => { try { localStorage.removeItem(WP_KEY); } catch (e) {} applyWallpaper(); });
  applyWallpaper();
  // mode église (Réglages › Messe) : pendant la messe, écran sombre et adouci pour ne pas éblouir ses voisins (Ludwig, 7 déc. 2026)
  function egliseMode() { const on = store('missel-modeeglise') === '1' && S.sect === 'messe', el = document.documentElement;
    if (on) { el.setAttribute('data-theme', 'dark'); el.classList.add('eglise-mode'); }
    else if (el.classList.contains('eglise-mode')) { el.classList.remove('eglise-mode'); setTheme(store('missel-theme') || 'auto'); }
    const o = $('#optEglise'); if (o) o.checked = store('missel-modeeglise') === '1'; const b = $('#optMsBas'); if (b) b.checked = store('missel-msbas') === '1'; }
  document.addEventListener('change', e => { if (e.target.id === 'optEglise') { store('missel-modeeglise', e.target.checked ? '1' : '0'); egliseMode(); } if (e.target.id === 'optMsBas') store('missel-msbas', e.target.checked ? '1' : '0'); });
  function setTheme(t) {
    if (!['auto', 'light', 'dark'].includes(t)) t = 'auto';
    store('missel-theme', t);
    const el = document.documentElement;
    if (t === 'auto') { if (hostTheme) el.setAttribute('data-theme', hostTheme); else el.removeAttribute('data-theme'); }
    else el.setAttribute('data-theme', t);
    document.querySelectorAll('[data-theme-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeSet === t)));
    if (typeof recolorScores === 'function') recolorScores();
  }
  setTheme(store('missel-theme') || 'auto');

  // pop-up du PDF (demande de Ludwig) : s'ouvre quand on touche « PDF », montre la préparation puis Télécharger / Partager / Imprimer
  function pdfDlg(btn, d0) {
    let d = $('#pdfDlg');
    if (!d) { d = document.createElement('dialog'); d.id = 'pdfDlg'; d.className = 'mcdlg offdlg pdfdlg'; d.setAttribute('aria-labelledby', 'pdfTtl');
      d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-pdf-close]')) d.close(); }); document.body.appendChild(d); }
    const day = Calendar1962.computeDay(d0 || S.date);
    d.innerHTML = '<div class="os-body pdf-body"><p class="os-k">PDF de la messe</p><div class="os-head"><h2 id="pdfTtl">' + esc(dayTitle(day)) + '</h2></div>' +
      '<p class="os-a">' + esc(cap(FR_DATE.format(d0 || S.date))) + '</p>' +
      '<div class="pdf-stw"><span class="pdf-spin" aria-hidden="true"></span><p class="pdfmsg pdf-st" role="status">Préparation…</p></div><div class="pdfchoice" hidden></div>' +
      '<div class="os-small"><button type="button" class="os-close" data-pdf-close="1">Fermer</button></div></div>';
    if (!d.open) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
    return { btn, msg: d.querySelector('.pdf-st'), box: d.querySelector('.pdfchoice') };
  }
  // PDF de la messe d'un jour (aujourd'hui depuis la page Aujourd'hui, ou le jour choisi dans le calendrier) sans quitter la page
  async function homePdf(btn, d) {
    const td = d || new Date();
    const ui = pdfDlg(btn, td);
    if (S.ctx && S.day && S.ctx.iso === iso(td) && iso(S.date) === iso(td)) return exportPDF(ui);
    // la messe affichée est d'un autre jour : on prépare celle d'aujourd'hui sans toucher à la page Messe
    const keep = { ctx: S.ctx, day: S.day, date: S.date };
    try {
      btn.disabled = true; ui.msg.textContent = 'Préparation…';
      const day = Calendar1962.computeDay(td), ctx = await buildMass(day, S.variant[iso(td)]);
      ctx.iso = iso(td); ctx.kyriale = kyriale(day, ctx.m, ctx);
      S.ctx = ctx; S.day = day; S.date = td;
      await exportPDF(ui);
    } catch (e) { console.error(e); ui.msg.textContent = 'Le PDF n’a pas pu être créé. Réessayez.'; }
    finally { S.ctx = keep.ctx; S.day = keep.day; S.date = keep.date; btn.disabled = false; }
  }
  async function pdfAction(kind) {
    const P = S.pdf; if (!P) return;
    const msg = P.msg;
    const say = t => { if (msg) msg.textContent = t; };
    if (kind === 'dl') {
      if (P.downloads) {
        try { await P.downloads.save({ filename: P.fname, data: P.blob }); say('PDF enregistré.'); }
        catch (e) {
          const c = e && e.code;
          say(c === 'declined' ? 'Enregistrement annulé.' : c === 'host_unavailable' ? 'Cette application ne peut pas enregistrer de fichier. Ouvrez la page dans un navigateur.' : c === 'rate_limited' ? 'Une demande est déjà en cours, réessayez dans un instant.' : 'L’enregistrement a échoué.');
        }
        return;
      }
      const url = URL.createObjectURL(P.blob), a = document.createElement('a');
      a.href = url; a.download = P.fname; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 120000);
      say('PDF téléchargé : retrouvez-le dans vos Téléchargements ou vos Fichiers.');
    } else if (kind === 'share') {
      try { await navigator.share({ files: [new File([P.blob], P.fname, { type: 'application/pdf' })], title: P.fname }); say('PDF partagé.'); }
      catch (e) { if (!(e && e.name === 'AbortError')) say('Le partage n’a pas fonctionné sur cet appareil : utilisez Télécharger.'); }
    } else if (kind === 'print') {
      const url = URL.createObjectURL(P.blob);
      const fr = document.createElement('iframe');
      fr.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0';
      fr.src = url;
      let done = false;
      const fallback = () => { if (done) return; done = true; window.open(url, '_blank') || (location.href = url); say('Le PDF s’ouvre : imprimez-le depuis le menu de partage ou d’impression.'); };
      fr.onload = () => {
        try { fr.contentWindow.focus(); fr.contentWindow.print(); done = true; say('Fenêtre d’impression ouverte.'); }
        catch (e) { fallback(); }
      };
      document.body.appendChild(fr);
      setTimeout(() => { if (!done) fallback(); }, 2500);
      setTimeout(() => { fr.remove(); URL.revokeObjectURL(url); }, 120000);
    }
  }

  // ------------------------------------------------------------------ menu déroulant des parties
  function closeDD() { const l = $('#toc'); if (l) l.hidden = true; const b = $('#ddBtn'); if (b) b.setAttribute('aria-expanded', 'false'); }

  // ------------------------------------------------------------------ recherche dans la messe
  // sans tenir compte des accents ni des majuscules (æ = ae, œ = oe)
  const Q = { hits: [], i: -1 };
  function normCh(c) { return c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace('æ', 'ae').replace('œ', 'oe').replace('ǽ', 'ae'); }
  function clearSearch() {
    document.querySelectorAll('#view mark.hit').forEach(m => { const t = document.createTextNode(m.textContent); m.replaceWith(t); t.parentNode && t.parentNode.normalize(); });
    Q.hits = []; Q.i = -1;
  }
  function runSearch(jump) {
    if (S.sect === 'chants' || S.sect === 'prieres') { if (jump) { S.libSel[S.sect] = null; showLib(S.sect); } return; }
    clearSearch();
    const raw = ($('#q').value || '').trim();
    const qn = $('#qn');
    const show = n => { $('#qPrev').hidden = $('#qNext').hidden = n < 2; };
    if (raw.length < 2) { qn.textContent = ''; show(0); if ($('#qAlt')) $('#qAlt').hidden = true; return; }
    const needle = [...raw].map(normCh).join('');
    const walker = document.createTreeWalker($('#view'), NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('svg, button, .chant-bar, summary, script, style') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; let nd; while ((nd = walker.nextNode())) nodes.push(nd);
    for (const node of nodes) {
      const txt = node.nodeValue; let norm = '', map = [];
      for (let k = 0; k < txt.length; k++) { const n = normCh(txt[k]); for (let j = 0; j < n.length; j++) { norm += n[j]; map.push(k); } }
      const found = []; let from = 0, at;
      while ((at = norm.indexOf(needle, from)) >= 0) { found.push([map[at], map[at + needle.length - 1] + 1]); from = at + needle.length; }
      if (!found.length) continue;
      const frag = document.createDocumentFragment(); let last = 0;
      for (const [a, b] of found) {
        if (a > last) frag.appendChild(document.createTextNode(txt.slice(last, a)));
        const m = document.createElement('mark'); m.className = 'hit'; m.textContent = txt.slice(a, b); frag.appendChild(m); Q.hits.push(m); last = b;
      }
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      node.replaceWith(frag);
    }
    show(Q.hits.length);
    // mot absent du Propre (Confiteor, Credo…) : on passe à la messe entière, qui contient l'ordinaire (Ludwig, 7 déc. 2026)
    if (!Q.hits.length && jump && S.sect === 'messe' && S.view === 'propre' && !(S.ctx && S.ctx.special)) { S.view = 'messe'; S.qJump = true; showView(); return; }
    { const qa = $('#qAlt'); if (qa) qa.hidden = !!Q.hits.length || S.sect !== 'messe' || raw.length < 2; }
    if (!Q.hits.length) { qn.textContent = 'Aucun résultat'; return; }
    Q.i = -1;
    if (jump) stepSearch(1); else qn.textContent = Q.hits.length + ' résultat' + (Q.hits.length > 1 ? 's' : '');
  }
  // recherche partout (Ludwig, 7 déc. 2026) : mot absent de la messe → le chercher dans les prières ou les chants
  document.addEventListener('click', e => { const b = e.target.closest('[data-q-in]'); if (!b) return; const w = ($('#q').value || '').trim(), sec = b.dataset.qIn;
    $('#qAlt').hidden = true; setSect(sec); S.libSel[sec] = null; S.libCat[sec] = null; $('#q').value = w; showLib(sec); });
  function stepSearch(d) {
    if (!Q.hits.length) return;
    if (Q.i >= 0 && Q.hits[Q.i]) Q.hits[Q.i].classList.remove('now');
    Q.i = (Q.i + d + Q.hits.length) % Q.hits.length;
    const m = Q.hits[Q.i];
    m.classList.add('now');
    const det = m.closest('details'); if (det && !det.open) det.open = true;
    $('#qn').textContent = (Q.i + 1) + '/' + Q.hits.length;
    // messe en cartes (Ludwig, 7 déc. 2026) : la page ne défile pas, on va à la carte du mot trouvé, côté texte, et on fait défiler le texte dans la carte
    const card = m.closest('.dk-card'), box = card && card.closest('.deck');
    if (box && box._dk) {
      const cards = [...box.querySelectorAll('.dk-stack > .dk-card')], j = cards.indexOf(card);
      if (j >= 0 && j !== box._dk.i) { box._dk.i = j; deckLay(box); }
      const face = m.closest('.pc-face'), onBack = face && face.classList.contains('pc-la');
      if (card.classList.contains('flip') !== !!onBack) pcFlip(card);
      const put = () => { if (!face) return; let y = 0, e = m; while (e && e !== face && face.contains(e)) { y += e.offsetTop; e = e.offsetParent; }
        if (e !== face) y = m.getBoundingClientRect().top - face.getBoundingClientRect().top + face.scrollTop;
        face.scrollTo({ top: Math.max(0, y - face.clientHeight / 3), behavior: 'smooth' }); };
      requestAnimationFrame(put); setTimeout(put, 500);
      return;
    }
    Head.lock(1800);
    // les partitions se dessinent pendant le défilement et poussent le texte : on recale tant que le mot n'est pas à l'écran
    const go = (sm) => { const r = m.getBoundingClientRect(); if (!sm && r.top >= 60 && r.bottom <= innerHeight - 40) return; window.scrollTo({ top: Math.max(0, r.top + window.scrollY - innerHeight / 3), behavior: sm ? 'smooth' : 'auto' }); };
    go(true); let stop = false; const halt = () => { stop = true; }; ['wheel', 'touchstart'].forEach(t => addEventListener(t, halt, { once: true, passive: true }));
    [250, 500, 800, 1100, 1600, 2400].forEach(t => setTimeout(() => { if (!stop && Q.hits[Q.i] === m) go(false); }, t));
    $('#qn').textContent = (Q.i + 1) + '/' + Q.hits.length;
  }
  let qT;
  document.addEventListener('input', e => { if (e.target.id === 'q') { clearTimeout(qT); qT = setTimeout(() => runSearch(true), 300); } });
  document.addEventListener('keydown', e => {
    if (e.target.id === 'q' && e.key === 'Enter') { e.preventDefault(); clearTimeout(qT); if (Q.hits.length && ($('#q').value || '').trim()) stepSearch(e.shiftKey ? -1 : 1); else runSearch(true); }
    if (e.key === 'Escape') closeDD();
  });

  // ------------------------------------------------------------------ la barre du bas reste au-dessus du lecteur audio
  (function () {
    const pl = $('#player');
    const upd = () => document.documentElement.style.setProperty('--pl-h', pl.hidden ? '0px' : pl.offsetHeight + 'px');
    new MutationObserver(upd).observe(pl, { attributes: true, attributeFilter: ['hidden'] });
    if (window.ResizeObserver) new ResizeObserver(upd).observe(pl);
    upd();
  })();

  // ------------------------------------------------------------------ sections du bas : Chants | Messe | Prières
  S.sect = 'messe';
  const SECTS = {
    apprendre: { a: 'À vous : touchez une rubrique.', t: 'Apprendre' },
    moi: { a: 'À vous : touchez « Mon carnet de prière ».', t: 'Moi' },
    accueil: { a: 'À vous : touchez « Voir la messe du jour ».', t: 'Aujourd’hui' },
    chants: { a: 'À vous : touchez « En ce moment » ou une catégorie.', t: 'Chants', h: 'Cantiques et chants de sortie', p: 'Bientôt ici : les cantiques et les chants de sortie, avec leurs paroles.', icon: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>' },
    prieres: { a: 'À vous : touchez « En ce moment » ou une catégorie.', t: 'Prières', h: 'Prières usuelles', p: 'Bientôt ici : les prières usuelles, et les prières avant et après la communion.', icon: '<path d="M12 2.8c1.7 2 1.7 3.6 0 4.7-1.7-1.1-1.7-2.7 0-4.7zM12 7.5V10"/><rect x="8.5" y="10" width="7" height="11" rx="1.5"/><path d="M6 21h12"/>' },
  };
  // les blocs de la page qui glissent ensemble (carte du jour, Partitions/Texte, contenu)
  const slideEls = () => [document.querySelector('.top'), $('#day'), $('#view')].filter(Boolean);
  function animView(dir) {
    const c = dir > 0 ? 'vin-r' : dir < 0 ? 'vin-l' : 'vin';
    slideEls().forEach(v => { v.classList.remove('vin', 'vin-r', 'vin-l'); void v.offsetWidth; v.classList.add(c); });
  }
  // ------------------------------------------------------------------ économie d'énergie
  // Auto : activée si le téléphone semble ancien ou lent (peu de mémoire ou de processeurs — Android seulement —,
  // images par seconde mesurées au démarrage trop basses), batterie faible qui ne charge pas (Android),
  // mode « économie de données » ou « réduire les animations ». Oui / Non : choix de l'utilisateur.
  const Eco = { auto: false, why: '' };
  function ecoPref() { const v = store('missel-eco'); return v === 'on' || v === 'off' ? v : 'auto'; }
  function applyEco() {
    const pref = ecoPref(), on = pref === 'on' || (pref === 'auto' && Eco.auto);
    document.body.classList.toggle('eco', on);
    document.querySelectorAll('[data-eco-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ecoSet === pref)));
    const n = $('#ecoNote');
    if (n) n.textContent = pref === 'auto'
      ? (Eco.auto ? 'Activée automatiquement : ' + Eco.why + '. Sans animations ni verre flouté, la batterie dure plus longtemps.' : 'Désactivée : ce téléphone est assez rapide. Elle s’active toute seule sur un téléphone ancien ou lent, ou si la batterie est faible.')
      : on ? 'Activée : sans animations ni effet de verre flouté, la batterie dure plus longtemps.' : 'Désactivée : toutes les animations sont affichées.';
  }
  function ecoDetect() {
    const why = [];
    const mem = navigator.deviceMemory, cpu = navigator.hardwareConcurrency;
    if ((mem && mem <= 2) || (cpu && cpu <= 2) || (mem && mem <= 3 && cpu && cpu <= 4)) why.push('téléphone ancien');
    try { if (navigator.connection && navigator.connection.saveData) why.push('économie de données'); } catch (e) {}
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) why.push('animations réduites dans les réglages du téléphone');
    const done = () => { Eco.auto = why.length > 0; Eco.why = why.join(', '); applyEco(); };
    done();
    // batterie faible qui ne charge pas (Android ; l'iPhone ne donne pas cette information)
    try { if (navigator.getBattery) navigator.getBattery().then(bt => { const chk = () => { const low = bt.level <= 0.2 && !bt.charging, i = why.indexOf('batterie faible'); if (low && i < 0) why.push('batterie faible'); if (!low && i >= 0) why.splice(i, 1); done(); }; chk(); bt.addEventListener('levelchange', chk); bt.addEventListener('chargingchange', chk); }).catch(() => {}); } catch (e) {}
    // fluidité mesurée pendant deux secondes, une fois la page dessinée : moins de 40 images par seconde = téléphone lent
    setTimeout(() => {
      if (document.hidden) return;
      let n = 0; const t0 = performance.now();
      const tick = t => { n++; if (t - t0 < 2000) requestAnimationFrame(tick); else { const fps = n * 1000 / (t - t0); if (fps < 24 && !why.includes('téléphone lent')) { why.push('téléphone lent'); done(); } } };
      requestAnimationFrame(tick);
    }, 7000);   // mesuré une fois l'appli chargée, et seuil à 24 images/s : un iPhone en mode économie tourne à 30 images/s et anime très bien (Ludwig, 6 déc. 2026 : plus d'animations)
  }
  // style des cartes (Ludwig, 8 déc. 2026) : parchemin (par défaut), chasuble du jour, parchemin teinté de la couleur du jour
  // Automatique (par défaut, Ludwig, 8 déc. 2026) : cartes unies en style Normal, en verre en style Verre
  function applyCS(anim) { const v = ['parch', 'chas', 'teint'].includes(store('missel-cs')) ? store('missel-cs') : 'auto', de = document.documentElement;
    if (v === 'parch') delete de.dataset.cs; else de.dataset.cs = v === 'auto' ? (document.body.classList.contains('classic') ? 'neutre' : 'verre') : v;
    document.querySelectorAll('[data-cs-set]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.csSet === v)));
    { const se = document.getElementById('csSel'); if (se) se.value = v; }
    if (anim && !document.body.classList.contains('eco')) document.querySelectorAll('.pc-face, .pc-in').forEach(c => c.animate && c.animate([{ opacity: .55, filter: 'brightness(1.08)' }, { opacity: 1, filter: 'none' }], { duration: 420, easing: 'ease-out' })); }
  applyCS();
  document.addEventListener('click', e => { const b = e.target.closest('[data-cs-set]'); if (!b) return; store('missel-cs', b.dataset.csSet); applyCS(true); });
  document.addEventListener('change', e => { if (e.target.id !== 'csSel') return; store('missel-cs', e.target.value); applyCS(true); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-eco-set]'); if (!b) return; store('missel-eco', b.dataset.ecoSet); applyEco(); });
  ecoDetect();
  // ------------------------------------------------------------------ icône de l'application (Classique, Sombre, Verre, Verre teinté)
  // Dans l'application installée depuis l'App Store ou le Play Store : extension Capacitor « app-icon » (licence MIT).
  // Sur le site web, l'icône d'une page installée ne peut pas changer : le choix est gardé pour l'application.
  const ICON_NAMES = { classique: 'Classique', sombre: 'Sombre', verre: 'Verre', teinte: 'Verre teinté', vert: 'Vert', jaune: 'Jaune', rose: 'Rose', violet: 'Violet', bleu: 'Bleu', rouge: 'Rouge' };
  const ICONS = Object.keys(ICON_NAMES);
  // icônes débloquées avec les couronnes (demande de Ludwig) : Classique, Sombre et Verre teinté (variantes du téléphone) restent libres
  const ICON_COST = { verre: 40, vert: 70, bleu: 100, violet: 130, rouge: 170, jaune: 210, rose: 260 };
  function crownsNow() { try { return dnCrowns().n; } catch (e) { return 0; } }   // 0 tant que les couronnes ne sont pas prêtes au démarrage
  { const box = document.querySelector('.iconpick'); if (box) box.innerHTML = ICONS.map(k => '<button role="radio" data-icon-set="' + k + '" aria-checked="false"><img src="icons/alt/' + k + '-180.png" alt="" loading="lazy"><b>' + ICON_NAMES[k] + '</b></button>').join(''); }
  function iconPlugin() { try { return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AppIcon; } catch (e) { return null; } }
  function showIcon() {
    const cur = ICONS.includes(store('missel-icon')) ? store('missel-icon') : 'classique';
    const c = crownsNow();
    document.querySelectorAll('[data-icon-set]').forEach(b => { const t = ICON_COST[b.dataset.iconSet] || 0, off = c < t && b.dataset.iconSet !== cur; b.setAttribute('aria-checked', String(b.dataset.iconSet === cur)); b.classList.toggle('locked', off); b.setAttribute('aria-disabled', String(off));
      let sm = b.querySelector('small'); if (off) { if (!sm) { sm = document.createElement('small'); b.appendChild(sm); } sm.textContent = t + ' couronnes'; } else if (sm) sm.remove(); });
    const n = $('#iconNote'); if (!n) return;
    n.textContent = iconPlugin()
      ? 'L’icône change sur l’écran d’accueil. Le mode sombre de l’écran d’accueil peut aussi l’adapter tout seul.'
      : 'Le changement d’icône se fait dans l’application installée depuis l’App Store ou le Play Store ; votre choix est gardé.';
  }
  async function setIcon(name) {
    if (!ICONS.includes(name)) return;
    if (crownsNow() < (ICON_COST[name] || 0) && store('missel-icon') !== name) { const n = $('#iconNote'); if (n) n.textContent = 'Cette icône se débloque à ' + ICON_COST[name] + ' couronnes (vous en avez ' + crownsNow() + '). Voir « Mes couronnes ».'; return; }
    store('missel-icon', name); showIcon();
    const P = iconPlugin(); if (!P) return;
    try {
      if (name === 'classique') await P.reset({ suppressNotification: false, disable: ICONS.filter(k => k !== 'classique') });
      else await P.change({ name, suppressNotification: false, disable: ICONS.filter(k => k !== name && k !== 'classique') });
    } catch (e) { const n = $('#iconNote'); if (n) n.textContent = 'L’icône n’a pas pu être changée sur ce téléphone.'; }
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-icon-set]'); if (b) setIcon(b.dataset.iconSet); });
  showIcon();
  const SECT_ORDER = { accueil: 0, messe: 1, prieres: 2, chants: 3, apprendre: 4, moi: 5 }; // 5 onglets (15 déc. 2026) : Aujourd'hui, Messe, Prier (Prières | Chants), Apprendre, Moi
  // copie figée de chaque page quand on la quitte : sert d'aperçu sous le doigt quand on glisse vers elle
  const SNAP = {};
  S.pos = {}; S.ui = {}; S.anchor = {};
  // ce qui était ouvert dans la page (« Texte latin complet », etc.), pour le retrouver tel quel en revenant
  function uiState() { const v = document.querySelector('main #view'), d = v ? [...v.querySelectorAll('details')] : []; return { n: d.length, open: d.map((x, i) => x.open ? i : -1).filter(i => i >= 0) }; }
  function applyUI(u) { if (!u) return; const v = document.querySelector('main #view'), d = v ? [...v.querySelectorAll('details')] : []; if (d.length !== u.n) return; d.forEach((x, i) => { x.open = u.open.includes(i); }); }
  // remet la page à l'endroit voulu, une fois la page dessinée (et encore un peu après : Safari ignore parfois la demande pendant un geste)
  function restoreScroll(y, anchor) {
    // si on connaît le passage qui était en haut de l'écran, on se recale sur lui (les partitions se dessinent après et changent la hauteur)
    const go = () => {
      let t = y;
      if (anchor) { const v = document.querySelector('main #view'), el = v && v.querySelectorAll(ANCH)[anchor.i]; if (el) t = el.getBoundingClientRect().top + window.scrollY - anchor.off; }
      const m = Math.max(0, document.documentElement.scrollHeight - window.innerHeight); t = Math.min(Math.max(0, t), m);
      if (Math.abs(window.scrollY - t) > 2) window.scrollTo(0, t);
    };
    go(); requestAnimationFrame(go); [120, 400, 900, 1600].forEach(ms => setTimeout(go, ms));
  }
  // le passage affiché en haut de l'écran (et sa position) : point de repère pour revenir au même endroit
  // repères fins (lignes de texte, titres) : les partitions se dessinent seulement près de l'écran, la hauteur des passages change
  const ANCH = 'p, h2, h3, h4, li, summary, .il, .geste, .sub, .big';
  function scrollAnchor() {
    const v = document.querySelector('main #view'); if (!v || !window.scrollY) return null;
    const els = [...v.querySelectorAll(ANCH)], i = els.findIndex(p => p.getBoundingClientRect().bottom > 80);
    return i < 0 ? null : { i, off: els[i].getBoundingClientRect().top };
  }
  function takeSnap(sect) {
    try { SNAP[sect] = [$('#day'), $('#view')].filter(el => el && el.offsetParent !== null).map(el => { const c = el.cloneNode(true); c.dataset.disp = getComputedStyle(el).display; c.style.transform = ''; c.style.transition = 'none'; c.classList.remove('vin', 'vin-r', 'vin-l'); return c; }); } catch (e) { delete SNAP[sect]; }
  }
  // calque fixe qui montre des copies de page à la position voulue (top = position du haut de la page dans l'écran)
  function swLayer(nodes, top, x) {
    const main = document.querySelector('main'), mr = main.getBoundingClientRect();
    const layer = document.createElement('div'); layer.className = 'swghost'; layer.setAttribute('aria-hidden', 'true');
    const inner = main.cloneNode(false); inner.removeAttribute('id');
    inner.style.cssText = 'position:absolute;margin:0;left:' + mr.left + 'px;top:' + top + 'px;width:' + mr.width + 'px;transform:translateX(' + x + 'px)';
    // l'affichage est forcé : la page d'origine (ex. la carte du jour de la Messe) serait sinon cachée par les règles de la page actuelle
    nodes.forEach(n => { const c = n.cloneNode(true); if (n.dataset.disp) c.style.setProperty('display', n.dataset.disp, 'important'); inner.appendChild(c); });
    layer.appendChild(inner); document.body.appendChild(layer);
    return { layer, inner, move(px, ease) { inner.style.transition = ease || 'none'; inner.style.transform = 'translateX(' + px + 'px)'; }, remove() { layer.remove(); } };
  }
  // glisser l'écran vers la gauche ou la droite pour changer de section (le contenu suit le doigt)
  (function () {
    const SECTS_SEQ = ['accueil', 'messe', 'prieres', 'chants', 'apprendre', 'moi'];
    const main = document.querySelector('main'), view = $('#view');
    let sw = null;
    // seul le contenu suit le doigt (la bulle du haut reste en place) ; pas de fondu : jamais d'écran vide entre deux pages
    const pageEls = () => [$('#day'), $('#view')].filter(Boolean);
    const css = (k, v) => pageEls().forEach(el => { el.style[k] = v; });
    // on remet la position sans transition, puis on rend la transition du CSS
    // (sinon la barre du haut, qui a « transition: transform », revient en glissant : petit à-coup)
    const reset = () => { css('transition', 'none'); css('transform', ''); css('opacity', ''); pageEls().forEach(el => void el.offsetWidth); css('transition', ''); };
    // événements tactiles (et non « pointeur ») : sur iPhone, Safari annule les événements pointeur dès qu'il croit
    // à un défilement ; ici, une fois le geste reconnu comme horizontal, on l'empêche de défiler (preventDefault)
    const X = t => t.clientX, Y = t => t.clientY;
    document.addEventListener('touchstart', e => {
      if (e.touches.length !== 1) { sw = null; return; }
      if (window.tourAllowsSwipe && !window.tourAllowsSwipe()) { sw = null; return; }
      if (document.body.classList.contains('wv-open') || e.target.closest('input, select, textarea, .poly-v, .ddlist, .player, dialog, .spage, .top, .tabs, .tocside, .webview, .lmap, .rosary, .pcard, .deck')) { sw = null; return; }
      const t = e.touches[0];
      sw = { x: X(t), y: Y(t), t: performance.now(), dx: 0, mode: null };
    }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (!sw || e.touches.length !== 1) return;
      const t = e.touches[0], dx = X(t) - sw.x, dy = Y(t) - sw.y;
      if (!sw.mode) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          sw.mode = 'h'; pageEls().forEach(el => el.classList.remove('vin', 'vin-r', 'vin-l')); css('transition', 'none');
          sw.x = X(t); // pas de saut au début du geste
        } else if (Math.abs(dy) > 10) { sw = null; return; } else return;
      }
      if (e.cancelable) e.preventDefault();
      // défilement en boucle (choix de Ludwig) : après Chants on revient à Aujourd'hui, et inversement
      const n = SECTS_SEQ.length, d = X(t) - sw.x, i = SECT_ORDER[S.sect], target = ((d < 0 ? i + 1 : i - 1) + n) % n;
      sw.ok = true; sw.target = target;
      sw.dx = d;
      css('transform', 'translateX(' + sw.dx + 'px)');
      // la page d'à côté arrive déjà sous le doigt (copie gardée de la dernière visite)
      const w = window.innerWidth, ts = SECTS_SEQ[target];
      if (sw.prevSect !== ts && !document.body.classList.contains('eco')) {
        if (sw.prev) sw.prev.remove();
        sw.prev = null; sw.prevSect = ts;
        if (SNAP[ts]) {
          const top0 = main.getBoundingClientRect().top + window.scrollY - (S.pos[ts] || 0);
          sw.prev = swLayer(SNAP[ts], top0, 0);
          // recalage sur le passage qui était en haut de l'écran quand on a quitté cette page
          const a = S.anchor[ts], cv = sw.prev.inner.querySelector('#view'), el = a && cv && cv.querySelectorAll(ANCH)[a.i];
          if (el) sw.prev.inner.style.top = (top0 + a.off - el.getBoundingClientRect().top) + 'px';
        }
      }
      if (sw.prev) sw.prev.move(d < 0 ? w + d : -w + d);
    }, { passive: false });
    const end = e => {
      if (!sw) return;
      const g = sw; sw = null;
      if (g.mode !== 'h') return;
      const dt = Math.max(1, performance.now() - g.t), v = Math.abs(g.dx) / dt, w = window.innerWidth;
      if (e.type !== 'touchcancel' && g.ok && (Math.abs(g.dx) > w * 0.22 || (v > 0.35 && Math.abs(g.dx) > 35))) {
        // économie d'énergie : on change de page directement, sans copie ni animation
        if (document.body.classList.contains('eco')) { if (g.prev) g.prev.remove(); reset(); S.swipeDir = g.dx < 0 ? 1 : -1; setSect(SECTS_SEQ[g.target]); S.swipeDir = 0; return; }
        // comme un carrousel : une copie figée de la page quitte l'écran pendant que la nouvelle page arrive collée à elle
        const dir = g.dx < 0 ? 1 : -1, from = S.sect, top = main.getBoundingClientRect().top;
        takeSnap(from);
        const ghost = swLayer(SNAP[from], top, g.dx);
        reset(); S.swipeAnim = true; S.swipeDir = dir; setSect(SECTS_SEQ[g.target]); S.swipeDir = 0; S.swipeAnim = false;
        const start = dir > 0 ? w + g.dx : -w + g.dx, ms = Math.round(Math.min(320, Math.max(180, (w - Math.abs(g.dx)) / Math.max(v, 1.2))));
        css('transition', 'none'); css('transform', 'translateX(' + start + 'px)'); pageEls().forEach(el => void el.offsetWidth);
        if (g.prev) g.prev.remove(); // la vraie page prend la place de l'aperçu, au même endroit
        const ease = 'transform ' + ms + 'ms cubic-bezier(.32,.72,0,1)';
        requestAnimationFrame(() => { ghost.move(dir > 0 ? -w : w, ease); css('transition', ease); css('transform', 'translateX(0)'); });
        setTimeout(() => { ghost.remove(); reset(); }, ms + 60);
      } else {
        css('transition', 'transform .5s var(--pop)');
        css('transform', 'translateX(0)');
        if (g.prev) { const pv = g.prev; pv.move(g.dx < 0 ? w : -w, 'transform .45s var(--bounce)'); setTimeout(() => pv.remove(), 470); }
        setTimeout(reset, 460);
      }
    };
    document.addEventListener('touchend', end);
    document.addEventListener('touchcancel', end);
  })();
  // la bulle du haut n'a pas la même hauteur selon la page (Messe : plus de lignes) : elle s'agrandit ou rétrécit en douceur
  function animTopH(h0) {
    const top = document.querySelector('.top'); if (!top || !h0 || document.body.classList.contains('eco')) return;
    if (top._hAnim) { clearTimeout(top._hAnim); top.style.height = ''; }
    const h1 = top.offsetHeight; if (Math.abs(h1 - h0) < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    top.classList.add('top-anim'); top.style.height = h0 + 'px'; void top.offsetHeight;
    top.style.height = h1 + 'px';
    top._hAnim = setTimeout(() => { top.style.height = ''; top.classList.remove('top-anim'); top._hAnim = 0; setHeadH(); }, 340);
  }
  // avant de jouer une partition (demande de Ludwig, 7 déc. 2026) : « Êtes-vous dans une église ? », pour que le son ne parte pas d'un coup pendant la messe
  function egliseOK(go) {
    try { if (localStorage.getItem('missel-eglise') === 'non') return go(); } catch (e) {}
    if (document.querySelector('.eg-scrim')) return;
    const el = document.createElement('div'); el.className = 'sugg-scrim ms-scrim eg-scrim'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="sugg upd-card ms-card"><div class="ms-ic" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M10 20l8-6v-6h12v6l8 6"/><path d="M14 18v22h20V18"/><path d="M24 2v8M20 5h8"/><path d="M21 40v-8a3 3 0 0 1 6 0v8"/></svg></div>' +
      '<p class="sugg-t">Êtes-vous dans une église ?</p><p class="sugg-p">La partition va être <b>jouée à voix haute</b>. Si vous êtes à l’église ou pendant la messe, mettez des <b>écouteurs</b> ou baissez le son avant de jouer.</p>' +
      '<div class="sugg-b"><button data-eg="non">Ne plus demander</button><button data-eg="x">Annuler</button><button class="upd-ok" data-eg="ok">Jouer</button></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-eg]'); if (!b && e.target !== el) return; const a = b ? b.dataset.eg : 'x';
      if (a === 'non') try { localStorage.setItem('missel-eglise', 'non'); } catch (x) {}
      el.classList.add('out'); setTimeout(() => el.remove(), 300); if (a !== 'x') go(); });
  }
  // avant la messe : rappel de couper le téléphone (mode avion, notifications, son)
  function messeAvis() {
    try { if (localStorage.getItem('missel-messe-avis') === 'non') return; } catch (e) {}
    if (document.querySelector('.tour, .qz, .sugg-scrim')) return;
    const el = document.createElement('div'); el.className = 'sugg-scrim ms-scrim'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="sugg upd-card ms-card"><div class="ms-ic" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="15" y="5" width="18" height="34" rx="3.5"/><path d="M21 34h6"/><path class="ms-x" d="M8 43L40 9"/></svg></div>' +
      '<p class="sugg-t">Avant la messe</p><p class="sugg-p">N’oubliez pas de mettre votre téléphone en <b>mode avion</b>, de couper les <b>notifications</b> et le <b>son</b>, pour ne pas troubler le déroulement de la messe.</p>' +
      '<div class="sugg-b"><button data-ms="non">Ne plus me le rappeler</button><button class="upd-ok" data-ms="ok">C’est fait</button></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-ms]'); if (!b && e.target !== el) return;
      if (b && b.dataset.ms === 'non') try { localStorage.setItem('missel-messe-avis', 'non'); } catch (x) {}
      el.classList.add('out'); setTimeout(() => el.remove(), 300); });
  }
  document.addEventListener('click', e => { const t = e.target.closest('.tabs button[data-sect="messe"]'); if (!t || S.sect === 'messe') return;
    setTimeout(messeAvis, 350); }, true);
  // texte indicatif de la recherche : le long (« Rechercher une prière… ») seulement s'il tient dans le champ, sinon « Rechercher… » (petit téléphone, 18 déc. 2026)
  function qPh() {
    const q = $('#q'); if (!q) return;
    const s = S.sect, long = s === 'chants' ? 'Rechercher un chant…' : s === 'prieres' ? 'Rechercher une prière…' : 'Rechercher…';
    q.placeholder = long;
    requestAnimationFrame(() => { const w = q.clientWidth; if (w && w < 185) q.placeholder = w < 100 ? 'Chercher…' : 'Rechercher…'; });
  }
  addEventListener('resize', () => setTimeout(qPh, 200));
  function setSect(s) {
    const same = s === S.sect, dir = S.swipeDir || (SECT_ORDER[s] || 0) - (SECT_ORDER[S.sect] || 0);
    if (!same && !S.swipeAnim && S.sect && $('#view') && $('#view').childElementCount) takeSnap(S.sect);
    if (!same) { const bySwipe = !!S.swipeDir; setTimeout(() => document.dispatchEvent(new CustomEvent('missel:sect', { detail: { sect: s, swipe: bySwipe } })), 0); }
    // chaque page garde l'endroit où on en était : en y revenant (onglet ou glissement), on retrouve le même endroit
    // messe en cartes : on garde aussi la carte où l'on était (Ludwig, 8 déc. 2026)
    if (!same && S.sect === 'messe') { const bx = document.querySelector('#view .mc-deck'); S.deckPos = bx && bx._dk ? { d: iso(S.date), i: bx._dk.i } : null; }
    if (!same && S.sect) { S.pos[S.sect] = window.scrollY; S.ui[S.sect] = uiState(); S.anchor[S.sect] = scrollAnchor(); }
    // Aujourd'hui : toujours en haut quand on y revient (Ludwig, 12 déc. 2026)
    if (!same && S.sect === 'accueil') { S.pos.accueil = 0; S.anchor.accueil = null; }
    const back = same ? 0 : (S.pos[s] || 0), topH0 = same ? 0 : document.querySelector('.top').offsetHeight;
    // messe terminée (dernière carte, ou bas de la page) : en y revenant, cartes, sans plein écran, à la première carte (Ludwig, 7 déc. 2026)
    // en quittant une page, les cartes reviennent à leur taille de base : pas de plein écran en revenant (Ludwig, 7 déc. 2026)
    if (!same && S.sect === 'messe') store('missel-msplein', '0');
    if (!same) document.body.classList.remove('pc-full');
    if (!same && S.sect === 'messe' && S.msEnd) { S.msEnd = false; msReset(); S.pos.messe = 0; S.anchor.messe = null; S.ui.messe = null; S.deckPos = null; }
    if (!same) calClose(true);
    S.sect = s;
    document.body.dataset.sect = s; if (s !== 'messe') document.documentElement.classList.remove('ms-lock'); if (s !== 'messe') { document.body.classList.remove('ms-deck'); msWake(); } egliseMode(); pcFix(false);
    $('#calBtn').setAttribute('aria-pressed', String(s === 'messe' && S.view === 'avenir'));
    document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.sect === s || (s === 'chants' && b.dataset.sect === 'prieres'))));
    window.scrollTo({ top: 0, behavior: same ? 'smooth' : 'auto' });
    // une fois la page dessinée (fin de setSect) : on rouvre ce qui était ouvert, puis on revient au même endroit
    if (!same) queueMicrotask(() => { animTopH(topH0); applyUI(S.ui[s]); if (back) restoreScroll(back, S.anchor[s]); });
    Head.show();
    if (same) { if (s !== 'messe' && (S.libSel[s] || S.libCat[s])) { S.libSel[s] = null; S.libCat[s] = null; $('#q').value = ''; showLib(s); animView(); } return; }
    if (!S.swipeAnim) animView(dir);
    closeDD();
    clearSearch(); $('#q').value = ''; $('#qn').textContent = ''; $('#qPrev').hidden = $('#qNext').hidden = true;
    qPh();
    if (!same) [0, 120, 400, 900].forEach(ms => setTimeout(() => { if (S.sect === s && window.barCheck) barCheck(); }, ms));
    if (s === 'messe') { if (S.deckPos && S.deckPos.d === iso(S.date)) msDeck.keep = S.deckPos.i; showView(); setHeadH(); return; }
    Player.stop();
    const d = SECTS[s];
    $('#sectTtl').textContent = d.t;
    if (s === 'accueil') { showAccueil(); return; }
    if (s === 'prieres') { showPrieres(); return; }
    if (s === 'chants') { showChants(); return; }
    if (s === 'apprendre') { showApprendre(); return; }
    if (s === 'moi') { showMoi(); return; }
    $('#view').innerHTML = '<div class="soon"><svg viewBox="0 0 24 24" aria-hidden="true">' + d.icon + '</svg><h2>' + d.h + '</h2><p>' + d.p + '</p></div>';
    afterView();
    setHeadH();
  }
  // ------------------------------------------------------------------ onglets « Apprendre » et « Moi » (15 déc. 2026, retours : « on se perd dans l'appli »)
  // chaque fonction n'a plus qu'une place, nommée ; plus d'icônes sans texte en haut de l'écran
  const row = (at, t, d, ic) => '<button ' + at + (ic ? ' style="--ic-c:' + ic + '"' : '') + '><b>' + t + '</b><span>' + d + '</span></button>';
  function showApprendre() {
    let open = new Set(); const v = $('#view'); if (v) v.querySelectorAll('details[open][data-cqg]').forEach(d => open.add(d.dataset.cqg));
    let h = '<h2 class="libgrp">Lire chaque jour</h2><div class="libfeat">' +
      row('data-lx-open="1" class="lr-lx"', 'Lectures de l’année', 'La Bible en un an, l’Imitation, les grands livres spirituels') +
      row('data-ps-open="1" class="lr-ps"', 'Mes passages', 'Les versets et passages que vous avez enregistrés') +
      '</div><h2 class="libgrp">Catéchèse</h2><div class="cq-in ap-cq">' + cqHTML(open) + '</div>';
    $('#view').innerHTML = h; afterView(); setHeadH();
  }
  function showMoi() {
    const P = profil() || {};
    let bar = ''; try { bar = dnBarHTML(); } catch (e) {}
    let h = '<section class="part moi-hd"><p class="hm-k">Mon espace</p><p class="hm-t">' + (P.nom ? esc(P.nom) : 'Mes prières et mes notes') + '</p>' + bar +
      '<p class="hm-s moi-priv">Tout ce qui est ici reste sur votre téléphone.</p></section>' +
      '<h2 class="libgrp">Ma vie de prière</h2><div class="libfeat">' +
      row('data-cn-open="1"', 'Mon carnet de prière', 'Journal, intentions, défunts, saints patrons, examen') +
      row('data-sn-open="1"', 'Mes notes de sermons', 'Ce que vous avez noté, messe après messe') +
      row('data-dn-open="1" class="lr-dn"', 'Mes couronnes', 'Niveau, hauts faits, prières cochées') +
      row('data-qz-open="1" class="lr-qz"', 'Mon guide de prière', 'Vos souhaits et vos moments : le programme d’Aujourd’hui') +
      '</div><h2 class="libgrp">L’application</h2><div class="libfeat">' +
      row('data-moi="set" class="lr-set"', 'Réglages', 'Affichage, textes et langues, messe, notifications, voix') +
      row('data-moi="tour" class="lr-tour"', 'Voir le tutoriel', 'La visite guidée de l’application') +
      row('data-moi="news" class="lr-news"', 'Quoi de neuf', 'Les nouveautés des dernières mises à jour') +
      '</div>';
    $('#view').innerHTML = h; afterView(); setHeadH();
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-sect-go]'); if (g) { e.preventDefault(); if (g.dataset.sectGo !== S.sect) { S.swipeDir = g.dataset.sectGo === 'chants' ? 1 : -1; setSect(g.dataset.sectGo); S.swipeDir = 0; } return; }
    const m = e.target.closest('#view [data-moi]'); if (m) { e.preventDefault(); const k = m.dataset.moi;
      if (k === 'set') { const b = $('#gear'); if (b) b.click(); } else if (k === 'tour') { const b = $('#tourOpen'); if (b) b.click(); } else if (k === 'news') { const b = $('#newsOpen'); if (b) b.click(); } return; }
    const q = e.target.closest('#view [data-cq="guide"]'); if (q) { e.preventDefault(); cqVu('guide', 0, 1); openGuide(false); }
  });
  // en revenant d'une page (leçon, quiz, livre…), l'avancement de l'onglet Apprendre est remis à jour
  document.addEventListener('click', e => { if (S.sect === 'apprendre' && e.target.closest('.spage-back, [data-cq="close"]')) setTimeout(() => { if (S.sect === 'apprendre' && !document.querySelector('.spage.open')) showApprendre(); }, 450); });
  document.body.dataset.sect = 'messe';
  // en rouvrant l'appli sur Aujourd'hui : retour en haut de la page
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.sect === 'accueil') window.scrollTo({ top: 0, behavior: 'auto' }); });

  // ------------------------------------------------------------------ page des prières (langue de l'application, latin en option)
  const pick = o => (o && (o[S.vl] || (S.vl !== 'fr' && o.en) || o.fr)) || '';
  function setPrLa(on) {
    document.body.classList.toggle('pr-la', on);
    store('missel-prla', on ? '1' : '0');
    const c = $('#prLa'); if (c) c.checked = on;
  }
  // ------------------------------------------------------------------ chemin de croix pas à pas : une station par écran
  // étape 0 = prière préparatoire, 1 à 14 = stations, 15 = prière finale
  function vcHTML(it) {
    const v = it.vc, n = v.st.length, k = Math.max(0, Math.min(n + 1, S.vcStep || 0));
    const lines = a => a.map(x => '<p>' + esc(x) + '</p>').join('');
    const ador = '<div class="vc-ador"><p class="vc-la">' + esc(v.adoramus[0]) + '</p><p>' + esc(v.adoramus[1]) + '</p><p class="vc-gen">On fait la génuflexion.</p></div>';
    let body;
    if (k === 0) body = '<p class="vc-k">Pour commencer</p><h3 class="vc-t">' + esc(v.intro.t) + '</h3>' + lines(v.intro.fr) + '<p class="vc-note">' + esc(v.intro.note) + '</p>';
    else if (k === n + 1) body = '<p class="vc-k">Pour finir</p><h3 class="vc-t">' + esc(v.fin.t) + '</h3>' + lines(v.fin.fr);
    else { const s = v.st[k - 1];
      body = '<p class="vc-k">Station ' + s.n + ' sur ' + n + '</p><h3 class="vc-t">' + esc(s.t) + '</h3><p class="vc-tla">' + esc(s.la) + '</p>' + ador +
        '<p class="vc-m">' + esc(s.m) + '</p><p class="vc-pr">Notre Père, Je vous salue Marie, Gloire au Père.</p>' +
        '<div class="vc-stabat"><p class="vc-la">' + esc(s.stabat[0]) + '</p><p>' + esc(s.stabat[1]) + '</p></div>'; }
    const dots = Array.from({ length: n + 2 }, (_, i) => '<b class="' + (i === k ? 'on' : i < k ? 'done' : '') + '"></b>').join('');
    return '<section class="part prayer vc" data-toc="Chemin de croix"><div class="ph"><h3>Chemin de croix</h3></div>' +
      '<div class="vc-dots" aria-hidden="true">' + dots + '</div><div class="vc-body">' + body + '</div>' +
      '<div class="vc-nav"><button class="btn" data-vc="prev"' + (k === 0 ? ' disabled' : '') + '>‹ ' + (k === 1 ? 'Prière préparatoire' : 'Précédente') + '</button>' +
      '<button class="btn primary" data-vc="next"' + (k === n + 1 ? ' disabled' : '') + '>' + (k === 0 ? 'Première station ›' : k === n ? 'Prière finale ›' : 'Station suivante ›') + '</button></div></section>';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-vc]'); if (!b || b.disabled) return;
    S.vcStep = (S.vcStep || 0) + (b.dataset.vc === 'next' ? 1 : -1);
    showLib('prieres'); window.scrollTo(0, 0); Head.show();
  });
  // litanies : chaque invocation sur sa ligne, la réponse à la ligne en dessous (règle de Ludwig)
  function litHTML(blocks) {
    return blocks.map(b => b.p != null ? fmt([b.p], {}) : '<div class="lit-g">' + b.l.map(([inv, r]) =>
      '<p class="lit-l"><span class="lit-i">' + esc(inv) + (r ? ',' : '.') + '</span>' + (r ? '<span class="lit-r">' + esc(r) + '.</span>' : '') + '</p>').join('') + '</div>').join('');
  }
  // Angélus chanté (demande de Ludwig, 5 déc. 2026) : petite option « Chanter avec les partitions ». Versets, répons et oraison
  // recto tono (tools/angelus_chant.py, ids 90001-90004), Ave Maria grégorien (1860, Liber Usualis) ; au temps pascal, Regina cæli (2290).
  const angChant = () => store('missel-ang-chant') === '1';
  function angSungHTML() {
    const on = angChant(), btn = '<button class="btn ang-tg" data-ang-chant="1" aria-pressed="' + on + '">' + PLAY_SVG + '<span>' + (on ? 'Masquer les partitions' : 'Chanter l’Angélus avec les partitions') + '</span></button>';
    if (!on) return btn;
    let pas = false; try { pas = !!Calendar1962.computeDay(new Date()).paschal; } catch (e) {}
    const note = t => '<p class="ang-n">' + t + '</p>';
    const body = pas
      ? note('Au temps pascal, on chante le Regina cæli à la place de l’Angélus.') + chantBlock(2290, 'Regina cæli', 0, 1)
      : chantBlock(90001, 'Angélus', 0, 1) + note('Puis on chante l’Ave Maria :') + chantBlock(1860, 'Ave Maria', 0, 1) +
        chantBlock(90002, 'Angélus', 0, 1) + note('Ave Maria, comme ci-dessus.') + chantBlock(90003, 'Angélus', 0, 1) + note('Ave Maria, comme ci-dessus.') +
        chantBlock(90004, 'Angélus', 0, 1);
    return btn + '<section class="part prayer ang-sung" data-toc="Angélus chanté"><div class="ph"><h3>' + (pas ? 'Regina cæli chanté' : 'Angélus chanté') + '</h3><span class="alt">' + (pas ? 'ton simple' : 'versets recto tono') + '</span></div>' + body + '</section>';
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-ang-chant]'); if (!b) return;
    store('missel-ang-chant', angChant() ? '0' : '1'); const y = window.scrollY; Promise.resolve(showLib(S.sect)).then(() => window.scrollTo(0, y)); });
  var IMG_BTN = '<button class="img-sh" data-img-share="prayer" aria-label="Partager en image" title="Partager en image"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M21 16l-5-5-8 8"/></svg></button>';
  function prayerHTML(it) {
    if (it.vc) return '<button class="btn primary ro-go" data-vc-open="1">Prier le chemin de croix (stations à l’écran)</button>' + vcHTML(it);
    if (it.k === 'chapelet' || /^myst-/.test(it.k)) { const set = { 'myst-joyeux': 'joyeux', 'myst-douloureux': 'douloureux', 'myst-glorieux': 'glorieux' }[it.k] || '1';
      return '<button class="btn primary ro-go" data-ro-open="' + set + '">Prier le chapelet pas à pas</button>' + prayerHTML(Object.assign({}, it, { k: '_' + it.k })); }
    // chaque prière est une carte de prière (demande de Ludwig, 5 déc. 2026) : recto en français, verso en latin ;
    // toucher la carte la retourne (animation 3D), comme une image pieuse
    const lit = it.lit && it.lit.fr && it.lit.fr.length && S.vl === 'fr';
    const vid = { pater: 'p_pater', ave: 'p_ave', credo: 'p_credo', gloria: 'p_gloria', signe: 'p_signe', angelus: 'ang', reginacaeli: 'reg' }[it.k];
    const t = pick(it.t), fr = lit ? litHTML(it.lit.fr) : fmt(pick(it.tr), { lang: 'fr' });
    const la = lit ? (it.lit.la && it.lit.la.length ? litHTML(it.lit.la) : '') : (it.la ? fmt(it.la, { lang: 'la' }) : '');
    const short = !lit && String(pick(it.tr) || '').length < 700;
    const face = (cls, title, body, lg, hint) => '<div class="pc-face ' + cls + '"><div class="ph"><h3>' + esc(title) + '</h3>' + (cls === 'pc-fr' ? (vid ? voixBtn(vid, it.k === 'angelus' ? { tts: () => ttsDeHTML(body) } : {}) : '') + IMG_BTN : IMG_BTN) + '</div><span class="pc-rule" aria-hidden="true"></span>' +
      '<div class="' + (cls === 'pc-fr' ? 'prv' : 'prl') + '" lang="' + lg + '">' + body + '</div>' + (hint ? '<p class="pc-hint">' + hint + '</p>' : '') + '</div>';
    return (it.k === 'angelus' ? angSungHTML() : '') + '<section class="part prayer pcard' + (lit ? ' lit' : '') + (short ? ' pc-short' : '') + (la ? ' pc-two' : '') + '" data-toc="' + esc(t) + '"><div class="pc-in">' +
      face('pc-fr', t, fr, lit ? 'fr' : vlAttr(), la ? '<span class="pc-flip">↻</span> Bouton « Latin » en bas' : '') +
      (la ? face('pc-la', it.lt || t, la, 'la', '<span class="pc-flip">↻</span> Bouton « Français » en bas') : '') + '</div></section>';
  }
  // carte de prière en plein écran, tirée du paquet comme une carte d'un jeu (demande de Ludwig, 5 déc. 2026) :
  // elle prend toute la hauteur libre (au-dessus de la barre d'onglets) ; on voit derrière le bord du paquet
  // même entrée que les pages « Se confesser », « Catéchèse »… : l'écran descend du haut, avec le même rebond (demande de Ludwig)
  function pgDown() { const v = $('#view'); if (!v || !v.animate || document.body.classList.contains('eco')) return;
    const spring = getComputedStyle(document.documentElement).getPropertyValue('--spring').trim() || 'cubic-bezier(.32,.72,0,1)';
    v.animate([{ transform: 'translateY(-105vh)' }, { transform: 'none' }], { duration: 450, easing: spring }); }
  // hauteur occupée en bas de l'écran (barre des onglets, bulle en paysage, petite flèche) : calculée sur la place FINALE des barres
  // (pas sur leur position pendant l'animation), pour que la carte s'agrandisse en même temps que la barre descend (Ludwig, 6 déc. 2026)
  function lowEdge() { const B = document.body, off = B.classList.contains('bar-off'), tm = B.classList.contains('bar-tabs'), R = getComputedStyle(document.documentElement);
    const bar = q => { const e = document.querySelector(q); if (!e) return 0; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.position !== 'fixed' || e.classList.contains('hide')) return 0;
      if (off && (q === '.tabs' ? tm : !tm)) return 0; const b = parseFloat(cs.bottom); return isNaN(b) || b > innerHeight / 2 || !e.offsetHeight ? 0 : b + e.offsetHeight; };
    let low = Math.max(bar('.tabs'), bar('.top'));
    if (B.classList.contains('has-dock')) low = Math.max(low, (parseFloat(R.getPropertyValue('--dock-sp')) || 0) - 2);   // barre de carte : place réservée par la barre (rien quand elle est sur le côté ou en plein écran, 15 déc. 2026)
    const g = document.getElementById('tabGrip'); if (g && !g.hidden && getComputedStyle(g).display !== 'none') low = Math.max(low, off ? 20 + (parseFloat(R.paddingBottom) || 0) : (parseFloat(R.getPropertyValue('--grip-b')) || 0) + g.offsetHeight);
    return low; }
  window.pcDealNow = () => pcDeal(false); window.lowEdgeNow = () => lowEdge();
  function pcDeal(anim = true) {
    const cards = [...document.querySelectorAll('#view .pcard')]; if (!cards.length) return;
    const tabs = document.querySelector('.tabs'), tr = tabs && getComputedStyle(tabs).display !== 'none' ? tabs.getBoundingClientRect() : null;
    // comme la messe : la carte va jusqu'au-dessus de ce qui est en bas de l'écran (onglets en portrait, toute la bulle en paysage), 10 px de marge
    const low = lowEdge();
    const sb = parseFloat(getComputedStyle(document.documentElement).paddingBottom) || 0;   // barre du bas du téléphone (marge de sécurité de :root)
    const ft = document.querySelector('#view .pr-foot'), bottom = innerHeight - Math.max(low, sb) - 8 - (document.body.classList.contains('pc-fix') ? 4 : 0) - (ft ? ft.offsetHeight + 4 : 0), top0 = cards[0].getBoundingClientRect().top + (document.body.classList.contains('pc-fix') ? 0 : window.scrollY);
    cards.forEach((c, j) => c.style.setProperty('--pc-h', Math.max(150, bottom - (j ? 80 : top0)) + 'px'));
    if (anim === 'down') { if (!document.body.classList.contains('eco')) pgDown(); return; }
    if (!anim || !mcOn() || document.body.classList.contains('eco') || !cards[0].animate) return;
    if (anim === 'dk') { cards[0].animate([{ transform: 'translateY(16px) scale(.94)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.3,.7,.2,1)' }); return; }
    cards.slice(0, 3).forEach((c, j) => c.animate([{ transform: 'translate(40px, 60vh) rotate(' + (10 + j * 4) + 'deg)', opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }],
      { duration: 650, delay: j * 90, easing: 'cubic-bezier(.25,.8,.25,1)', fill: 'backwards' }));
  }
  // passer à la prière suivante / précédente : la carte est jetée de côté (ou repart dans le paquet), la suivante sort du paquet
  document.addEventListener('click', e => { const b = e.target.closest('[data-prgo]'); if (b && !b.disabled) prGo(+b.dataset.prgo); });
  function prGo(d) {
    const kd = S.sect === 'chants' ? 'chants' : 'prieres', L = (kd === 'chants' ? S.chSib : S.prSib) || [], k = L.indexOf(S.libSel[kd]), j = k + d; if (k < 0 || j < 0 || j >= L.length) return;
    const c = document.querySelector('#view .pcard:not(.pc-peek)'), go = () => { S.prDir = d; S.libSel[kd] = L[j]; window.scrollTo(0, 0); showLib(kd); };
    if (!c || document.body.classList.contains('eco') || !c.animate) return go();
    const cur = getComputedStyle(c).transform, to = d > 0 ? 'translate(-118%, -30px) rotate(-13deg)' : 'translate(118%, -30px) rotate(13deg)';
    { const pk = document.querySelector('#view .pc-peek') || pcPeek(c, d); if (pk && pk.animate) pk.animate([{ transform: pk.style.transform || 'translateY(9px) scale(.965)' }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }); }   // la carte d'à côté, dessous, monte à sa place
    c.animate([{ transform: cur === 'none' ? 'none' : cur }, { transform: to, opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' }).onfinish = go;
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-pr-go]'); if (b) prGo(+b.dataset.prGo); });
  addEventListener('resize', () => { clearTimeout(pcDeal.t); pcDeal.t = setTimeout(() => pcDeal(false), 150); });
  // messe en cartes : toucher le bas de la carte (dernier quart) = carte suivante, au lieu de viser une petite zone (Ludwig, 7 déc. 2026 ; Réglages › Messe)
  document.addEventListener('click', e => { if (store('missel-msbas') !== '1') return; const c = e.target.closest('#view .mc-deck .dk-card.dk-cur'); if (!c || e.target.closest('button, a, input, select, textarea, label, audio, summary, details')) return;
    const r = c.getBoundingClientRect(); if (e.clientY < r.bottom - r.height / 4) return;
    e.stopPropagation(); deckGo(c.closest('.deck'), 1); }, true);
  // retourner la carte (sauf en touchant un bouton, un lien, ou en sélectionnant du texte)
  // toucher la carte ne la retourne plus (Ludwig, 15 déc. 2026) : seulement le bouton Partition / Latin de la barre des cartes (ou .cpl)
  // retournement façon jeu de cartes : la carte se soulève, tourne en 3D avec un reflet doré, puis se repose
  function pcFlip(c) {
    const pin = c.querySelector('.pc-in'), was = c.classList.contains('flip'), a0 = was ? 180 : 0, a1 = was ? 360 : 180;
    c.classList.toggle('flip'); const f = !was; { const t = c.querySelector(':scope > .cpl-tr .cpl-l'); if (t) t.textContent = f ? 'LA' : 'FR'; } { const sb = c.querySelector(':scope > .cpl-sc'); if (sb) { const l = f ? 'Revenir au texte' : 'Voir la partition'; sb.setAttribute('aria-label', l); sb.title = l; } } { const k = +(store('missel-flip-n') || 0); if (k < 9) store('missel-flip-n', String(k + 1)); }
    c.querySelector('.pc-fr').setAttribute('aria-hidden', f); c.querySelector('.pc-la').setAttribute('aria-hidden', !f);
    if (!pin || !pin.animate || document.body.classList.contains('eco')) return;
    c.classList.add('pc-anim'); pin.style.transition = 'none';
    const an = pin.animate([
      { transform: 'translateZ(0) rotateY(' + a0 + 'deg) scale(1)' },
      { transform: 'translateY(-14px) rotateY(' + (a0 + 70) + 'deg) rotateZ(-2deg) scale(1.1)', offset: .35 },
      { transform: 'translateY(-14px) rotateY(' + (a0 + 150) + 'deg) rotateZ(1deg) scale(1.1)', offset: .7 },
      { transform: 'translateZ(0) rotateY(' + a1 + 'deg) scale(1)' }], { duration: 720, easing: 'cubic-bezier(.35,.1,.25,1)' });
    // les faces : c'est nous qui montrons l'une ou l'autre au passage des 90° (Safari ignore parfois backface-visibility sur un texte qui défile → dos en miroir, Ludwig, 8 déc. 2026)
    const oldF = c.querySelector(was ? '.pc-la' : '.pc-fr'), newF = c.querySelector(was ? '.pc-fr' : '.pc-la');
    if (oldF && newF) { oldF.style.visibility = 'visible'; newF.style.visibility = 'hidden';
      const tick = () => { if (!c.classList.contains('pc-anim')) return; const m = new DOMMatrixReadOnly(getComputedStyle(pin).transform), past = was ? m.m11 > 0 : m.m11 < 0;
        if (past) { oldF.style.visibility = 'hidden'; newF.style.visibility = 'visible'; return; } requestAnimationFrame(tick); };
      requestAnimationFrame(tick); }
    // les boutons et le bas de la carte tournent avec elle : un quart de tour, puis ils reviennent de l'autre côté, à leur place (Ludwig, 8 déc. 2026)
    const cr = c.getBoundingClientRect(), kids = [...c.children].filter(x => x !== pin && !x.classList.contains('pc-shine-w') && x.getClientRects().length);
    kids.forEach(x => { const r = x.getBoundingClientRect(); x.style.transformOrigin = (cr.left + cr.width / 2 - r.left) + 'px ' + (cr.top + cr.height / 2 - r.top) + 'px';
      x.animate([
        { transform: 'translateZ(0) rotateY(0deg) scale(1)', offset: 0 },
        { transform: 'translateY(-14px) rotateY(70deg) rotateZ(-2deg) scale(1.1)', offset: .35 },
        { transform: 'translateY(-14px) rotateY(90deg) rotateZ(-1.2deg) scale(1.1)', offset: .4375 },
        { transform: 'translateY(-14px) rotateY(-90deg) rotateZ(-1.2deg) scale(1.1)', offset: .4376 },
        { transform: 'translateY(-14px) rotateY(-30deg) rotateZ(1deg) scale(1.1)', offset: .7 },
        { transform: 'translateZ(0) rotateY(0deg) scale(1)', offset: 1 }], { duration: 720, easing: 'cubic-bezier(.35,.1,.25,1)' }).onfinish = () => { x.style.transformOrigin = ''; }; });
    const done = () => { pin.style.transition = ''; c.classList.remove('pc-anim'); if (oldF) oldF.style.visibility = ''; if (newF) newF.style.visibility = ''; };
    an.onfinish = () => { done(); cardShine(c, 22, pin); }; an.oncancel = done;
  }
  // reflet doré après le retournement : posé DANS la carte une fois retombée à plat, pour qu'il ne soit jamais décalé (Ludwig, 8 déc. 2026)
  function cardShine(card, r, ref) { if (!card.animate || document.body.classList.contains('eco')) return;
    const w = document.createElement('i'); w.className = 'pc-shine-w'; w.style.borderRadius = (r || 22) + 'px'; if (getComputedStyle(card).position === 'static') card.style.position = 'relative';
    if (ref && ref !== card) { const a = card.getBoundingClientRect(), b = ref.getBoundingClientRect(); Object.assign(w.style, { inset: 'auto', top: (b.top - a.top) + 'px', left: (b.left - a.left) + 'px', width: b.width + 'px', height: b.height + 'px' }); }
    const sh = document.createElement('i'); sh.className = 'pc-shine'; w.appendChild(sh); card.appendChild(w);
    sh.animate([{ opacity: 0, transform: 'translateX(-70%)' }, { opacity: .9, offset: .5 }, { opacity: 0, transform: 'translateX(70%)' }], { duration: 520, easing: 'ease-out' }).onfinish = () => w.remove(); }
  // gestes des cartes (demande de Ludwig, 6 déc. 2026), pour TOUTES les cartes (messe, Office, prières) :
  // glisser vers la gauche = carte suivante, vers la droite = carte précédente, toucher = retourner ; rien vers le haut ou le bas
  // prières et chants : pendant le glisser, la carte du dessous montre déjà la prière (le chant) d'à côté (Ludwig, 6 déc. 2026)
  function pcFront(it) { const tmp = document.createElement('div'); tmp.innerHTML = it.html(); const fr = tmp.querySelector('.pcard .pc-fr'); if (fr) return fr.innerHTML;
    const sec = tmp.querySelector('section.part'); if (!sec) return ''; const ph = sec.querySelector(':scope > .ph'); if (ph) ph.remove();
    sec.querySelectorAll('.chant, .poly, .chant-wrap, button').forEach(x => x.remove());
    return (ph ? ph.outerHTML : '') + '<span class="pc-rule" aria-hidden="true"></span><div class="ch-body">' + sec.innerHTML + '</div>'; }
  function pcPeek(c, d) {
    const old = document.querySelector('#view .pc-peek'); if (old) old.remove(); if (!d) return null;
    const kd = S.sect === 'chants' ? 'chants' : 'prieres', L = (kd === 'chants' ? S.chSib : S.prSib) || [], i = L.indexOf(S.libSel[kd]), key = L[i + d];
    const it = key && S.libItems && (S.libItems[kd] || []).find(x => x.key === key); if (!it) return null;
    const pk = c.cloneNode(true); pk.classList.remove('flip'); pk.classList.add('pc-peek'); pk.setAttribute('aria-hidden', 'true'); pk.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    pk.querySelectorAll(':scope > .pc-foot, :scope > .cfs, :scope > .cpl').forEach(x => x.remove());
    const fr = pk.querySelector('.pc-fr'); if (fr) { fr.innerHTML = pcFront(it); fr.scrollTop = 0; fr.removeAttribute('aria-hidden'); }
    const la = pk.querySelector('.pc-la'); if (la) la.remove();
    Object.assign(pk.style, { position: 'absolute', margin: '0', top: c.offsetTop + 'px', left: c.offsetLeft + 'px', width: c.offsetWidth + 'px', height: c.offsetHeight + 'px', zIndex: '0', pointerEvents: 'none', transition: 'none', transform: 'translateY(9px) scale(.965)' });
    c.style.position = c.style.position || ''; c.parentNode.insertBefore(pk, c); return pk; }
  (() => {
    let g = null;
    const target = el => { const d = el.closest('.deck .dk-card.dk-cur'); if (d) return { c: d, box: d.closest('.deck') };
      // prières et chants : glisser à gauche ou à droite passe à la carte d'à côté (Ludwig, 6 déc. 2026, revient sur le 7 déc.) ; pas sur une partition, qui défile de côté
      const p = document.body.classList.contains('pc-fix') && (S.sect === 'prieres' || S.sect === 'chants') && !el.closest('.score, .poly, .chant') ? el.closest('#view .pcard') : null; return p ? { c: p, box: null } : null; };
    document.addEventListener('touchstart', e => {
      if (e.touches.length > 1 && g) { g.c.style.transition = ''; g.c.style.transform = ''; if (g.box) deckLay(g.box); g = null; return; }   // deuxième doigt : pincement, pas de glisser
      const T = e.touches.length === 1 && target(e.target);
      if (!T || e.target.closest('button, a, input, select, label, audio') || (e.target.closest('textarea') && !e.target.closest('.serm-ta'))) { g = null; return; }   // zone du sermon : on peut glisser d'une carte à l'autre (Ludwig, 6 déc. 2026)
      const t = e.touches[0]; g = Object.assign(T, { x: t.clientX, y: t.clientY, t: performance.now(), dx: 0, mode: null });
    }, { passive: true });
    document.addEventListener('touchmove', e => {
      if (!g || e.touches.length !== 1) return;
      const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
      if (!g.mode) { if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) { g.mode = 'h'; g.x = t.clientX; g.c.style.transition = 'none'; if (!g.box && g.c.getAnimations) g.c.getAnimations().forEach(a => { if (a.playState === 'finished' || (a.effect && a.effect.getTiming && /forwards|both/.test(a.effect.getTiming().fill))) a.cancel(); }); } else if (Math.abs(dy) > 10) { g = null; return; } else return; }
      if (e.cancelable) e.preventDefault();
      g.dx = t.clientX - g.x; g.c.style.transform = 'translateX(' + g.dx + 'px) rotate(' + g.dx * .035 + 'deg)';
      if (!g.box) { const d = g.dx < 0 ? 1 : -1; if (d !== g.pd) { g.pd = d; g.pk = pcPeek(g.c, d); }
        if (g.pk) { const p = Math.min(1, Math.abs(g.dx) / g.c.offsetWidth); g.pk.style.transform = 'translateY(' + (9 * (1 - p)) + 'px) scale(' + (.965 + .035 * p) + ')'; } }
    }, { passive: false });
    const end = () => {
      if (!g) return; const k = g; g = null; if (k.mode !== 'h') return;
      const v = Math.abs(k.dx) / Math.max(1, performance.now() - k.t), go = Math.abs(k.dx) > 70 || (v > .4 && Math.abs(k.dx) > 30), d = k.dx < 0 ? 1 : -1;
      k.c.style.transition = '';
      if (k.box) { if (go) deckGo(k.box, d); else deckLay(k.box); return; }
      const kd = S.sect === 'chants' ? 'chants' : 'prieres', L = (kd === 'chants' ? S.chSib : S.prSib) || [], i = L.indexOf(S.libSel[kd]);
      if (go && i >= 0 && i + d >= 0 && i + d < L.length) prGo(d);
      else { k.c.style.transition = 'transform .35s cubic-bezier(.3,.7,.2,1)'; k.c.style.transform = ''; if (k.pk) { k.pk.style.transition = 'transform .35s'; k.pk.style.transform = 'translateY(9px) scale(.965)'; setTimeout(() => k.pk.remove(), 360); } setTimeout(() => { k.c.style.transition = ''; }, 380); }
    };
    document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
  })();
  // pincer une carte grossit ou réduit le texte de toutes les cartes (Ludwig, 7 déc. 2026) ; gardé sur le téléphone (missel-pcz)
  (() => { const set = z => { z = Math.max(.8, Math.min(1.8, Math.round(z * 100) / 100)); document.documentElement.style.setProperty('--pcz', z); return z; };
    let z = set(+store('missel-pcz') || 1), P = null;
    // partitions : leur propre taille (--scz), pincée sur la partition ; plus grandes de base (Ludwig, 8 déc. 2026)
    const setS = v => { v = Math.max(.8, Math.min(2.4, Math.round(v * 100) / 100)); document.documentElement.style.setProperty('--scz', v); return v; };
    let zs = setS(+store('missel-scz') || 1.3);
    const relay = () => { const all = [...document.querySelectorAll('.pcard .chant')].filter(b => b._score && Player.box !== b);
      const cur = all.filter(b => b.closest('.dk-cur, body.pc-fix .pcard, .of-in .dk-cur')); cur.forEach(b => layoutScore(b, true));
      let i = 0; const rest = all.filter(b => !cur.includes(b)), step = () => { rest.slice(i, i + 4).forEach(b => layoutScore(b, true)); i += 4; if (i < rest.length) setTimeout(step, 30); }; setTimeout(step, 30); };
    window.scoreRelay = relay;
    const dist = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    document.addEventListener('touchstart', e => { if (e.touches.length !== 2) return; const sc = e.target.closest('.pcard .chant, .pcard .poly, .pcard .mcph');
      if (sc) P = { d: dist(e), z: zs, s: true }; else if (e.target.closest('.pcard .pc-face')) P = { d: dist(e), z }; }, { passive: true });
    document.addEventListener('touchmove', e => { if (!P || e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); const k = dist(e) / Math.max(1, P.d); if (P.s) zs = setS(P.z * k); else z = set(P.z * k); }, { passive: false });
    const end = e => { if (!P || e.touches.length >= 2) return; const s = P.s; P = null; if (s) store('missel-scz', String(zs)); else store('missel-pcz', String(z)); relay(); };
    document.addEventListener('touchend', end); document.addEventListener('touchcancel', end);
    ['gesturestart', 'gesturechange'].forEach(t => document.addEventListener(t, e => { if (e.target.closest && e.target.closest('.pcard')) e.preventDefault(); }, { passive: false }));
  })();
  const showPrieres = () => showLib('prieres');
  // ------------------------------------------------------------------ écran « Aujourd'hui » (accueil)
  // ------------------------------------------------------------------ petite phrase sous « Bonjour » (Ludwig, 7 déc. 2026)
  // Tirée au hasard à chaque ouverture de l'application : soit un rappel selon le moment (chapelet, Angélus, examen, neuvaine…),
  // soit un verset d'encouragement. Les versets sont copiés tels quels de la Bible Crampon 1923 de l'application (data/bible),
  // avec leur référence : aucun texte religieux n'est inventé.
  const MOT_VERSETS = [
    ['Venez à moi, vous tous qui êtes fatigués et ployez sous le fardeau, et je vous soulagerai.', 'Mt 11, 28'],
    ['Je vous laisse la paix, je vous donne ma paix ; je ne la donne pas comme la donne le monde. Que votre cœur ne se trouble point et ne s’effraye point.', 'Jn 14, 27'],
    ['Réjouissez-vous dans le Seigneur en tout temps ; je le répète, réjouissez-vous.', 'Ph 4, 4'],
    ['Je puis tout en celui qui me fortifie.', 'Ph 4, 13'],
    ['Nous savons d’ailleurs que toutes choses concourent au bien de ceux qui aiment Dieu.', 'Rm 8, 28'],
    ['Ne crains point, car, je suis avec toi ; ne regarde pas avec inquiétude, car je suis ton Dieu.', 'Is 41, 10'],
    ['Voici que je suis avec vous tous les jours jusqu’à la fin du monde.', 'Mt 28, 20'],
    ['Rien ne sera impossible à Dieu.', 'Lc 1, 37'],
    ['Soyez toujours joyeux. Priez sans cesse.', '1 Th 5, 16-17'],
    ['Je suis la vigne, vous êtes les sarments. Celui qui demeure en moi, et en qui je demeure, porte beaucoup de fruits.', 'Jn 15, 5'],
    ['Ma grâce te suffit, car c’est dans la faiblesse que ma puissance se montre tout entière.', '2 Co 12, 9'],
    ['Déchargez-vous sur lui de toutes vos sollicitudes, car lui-même prend soin de vous.', '1 P 5, 7'],
    ['Approchez-vous de Dieu, et il s’approchera de vous.', 'Jc 4, 8'],
    ['Demandez, et l’on vous donnera ; cherchez et vous trouverez ; frappez et l’on vous ouvrira.', 'Mt 7, 7'],
    ['Vous avez des tribulations dans le monde ; mais prenez confiance, j’ai vaincu le monde.', 'Jn 16, 33'],
    ['Dieu est amour ; et celui qui demeure dans l’amour demeure en Dieu, et Dieu demeure en lui.', '1 Jn 4, 16'],
    ['Heureux ceux qui ont le cœur pur, car ils verront Dieu !', 'Mt 5, 8'],
    ['N’ayez donc point de souci du lendemain, le lendemain aura souci de lui-même. À chaque jour suffit sa peine.', 'Mt 6, 34'],
    ['Je suis la lumière du monde. Celui qui me suit ne marchera pas dans les ténèbres, mais il aura la lumière de la vie.', 'Jn 8, 12'],
    ['Aie foi en Dieu, et il te relèvera ; rends tes voies droites, et espère en lui.', 'Si 2, 6'],
    ['Jésus-Christ est le même hier et aujourd’hui ; il le sera éternellement.', 'He 13, 8'],
    ['Si Dieu est pour nous, qui sera contre nous ?', 'Rm 8, 31'],
    ['Soyez pleins de la joie que donne l’espérance, patients dans l’affliction, assidus à la prière.', 'Rm 12, 12']
  ];
  let MOT = null;
  function motDuJour() {
    if (MOT) return MOT;
    const now = new Date(), h = now.getHours() + now.getMinutes() / 60, wd = now.getDay(), P = profil(), it = P ? qzPlan(P) : [], has = a => it.some(x => x[2] === a), fait = a => it.some(x => x[2] === a && dnHas(dnKey(x)));
    const rap = [];
    if (h < 10) rap.push(['Avez-vous offert votre journée à Dieu ce matin ?', 'data-home-open="prieres|matin"', 'Prière du matin']);
    if (h >= 11.5 && h < 13.5) rap.push(['C’est l’heure de l’Angélus de midi.', 'data-home-open="prieres|angelus"', 'L’Angélus']);
    if (h >= 12 && h < 21 && has('ro') && !fait('ro')) rap.push(['Avez-vous pensé à votre chapelet aujourd’hui ?', 'data-ro-open="1"', 'Le chapelet']);
    if (h >= 9 && h < 19 && !dnHas('ev')) rap.push(['Avez-vous lu l’évangile du jour ?', 'data-lc-open="ev"', 'L’évangile']);
    if (wd === 5) rap.push(['C’est vendredi, jour de la Passion : pensez au chemin de croix.', 'data-vc-open="1"', 'Le chemin de croix']);
    if (wd === 6) rap.push(['Le samedi est traditionnellement consacré à la Vierge Marie.', '', '']);
    if (wd === 0) rap.push(['C’est dimanche, le jour du Seigneur.', 'data-home="messe"', 'La messe du jour']);
    if (h >= 20) rap.push(['Avant de dormir, un petit examen de conscience ?', 'data-home-open="prieres|examen"', 'Examen de conscience']);
    try { for (const [n, , j] of nvActive()) rap.push(['Jour ' + j + ' de votre neuvaine : ' + n.t.replace(/^Neuvaine /, '') + '.', 'data-nv-open="' + n.k + '"', 'La neuvaine']); } catch (e) {}
    const der = store('missel-mot') || '', tire = L => { const ok = L.filter(x => x[0] !== der); const p = ok.length ? ok : L; return p[Math.floor(Math.random() * p.length)]; };
    const rappel = rap.some(x => x[0] !== der) && Math.random() < .5;   // jamais deux fois de suite la même phrase
    const x = rappel ? tire(rap) : tire(MOT_VERSETS);
    store('missel-mot', x[0]);
    MOT = rappel ? { t: x[0], a: x[1], b: x[2] } : { t: x[0], ref: x[1] };
    return MOT;
  }
  // une « ouverture » : le chargement de l'application, ou son retour après plus de 30 minutes en arrière-plan
  { let cache = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) cache = Date.now(); else if (cache && Date.now() - cache > 30 * 60 * 1000) { MOT = null; if (S.sect === 'accueil') showAccueil(); } }); }
  function motHTML() { const m = motDuJour();
    return '<p class="hm-mot">' + (m.ref ? '<span class="hm-mot-v">« ' + esc(m.t) + ' »</span><small>' + esc(m.ref) + '</small>' : esc(m.t) + (m.a ? ' <button type="button" class="hm-mot-go" ' + m.a + '>' + esc(m.b) + ' ›</button>' : '')) + '</p>'; }
  async function showAccueil() {
    const td = new Date(), r = Calendar1962.computeDay(td), ind = indulgence(r);
    setLit(r.color); $('#sectTtl').textContent = 'Aujourd’hui';
    const FR_DAY = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    // « Mon programme du jour » tout en haut d'Aujourd'hui (Ludwig, 7 déc. 2026)
    let planH = '';
    { const P = profil(); if (P) { const it = qzPlan(P); if (it.length) planH += '<section class="part hm-plan"><p class="hm-k">Mon programme du jour</p>' + dnBarHTML() + qzPlanHTML(P) + '<div class="hm-row"><button data-qz-open="1">Modifier</button><button data-dn-open="1">Mes couronnes</button></div></section>'; }
      else planH += '<section class="part hm-plan"><p class="hm-k">Mon guide de prière</p><p class="hm-s">Répondez à quelques questions pour recevoir chaque jour un programme de prière qui vous ressemble.</p><div class="hm-row"><button data-qz-open="1">Composer mon guide</button></div></section>'; }
    let h = '<div class="home">' +
      ((profil() || {}).nom ? '<p class="hm-hello">' + (td.getHours() < 18 ? 'Bonjour' : 'Bonsoir') + ', ' + esc(profil().nom) + '</p>' : '') + motHTML() +
      planH +
      (calModern() ? (() => { const n = CalendarModern.computeDay(td); return '<section class="part today-card" style="--c: var(--lit-' + n.color + ')"><p class="hm-k">' + esc(cap(FR_DATE.format(td))) + '</p><p class="hm-t">' + esc(n.title) + '</p>' +
        (n.sub ? '<p class="hm-s">' + esc(n.sub) + '</p>' : '') + '<p class="hm-s"><i>Messe de 1962 : ' + esc(dayTitle(r)) + '</i></p>' +
        '<div class="cal-sel-m"><span class="chip"><i class="dot"></i>' + COLOR_NAME[n.color] + '</span><span class="chip">' + n.rank + '</span><span class="chip">Année ' + n.cycle + ' · ' + n.wcycle + '</span></div>'; })() :
      '<section class="part today-card" style="--c: var(--lit-' + r.color + ')">' + vitSaintHTML(r) + '<p class="hm-k">' + esc(cap(FR_DATE.format(td))) + '</p><p class="hm-t">' + esc(dayTitle(r)) + '</p>' +
      (dayTitle(r) !== r.title ? '<p class="hm-s"><i>' + esc(r.title) + '</i></p>' : '') +
      '<div class="cal-sel-m"><span class="chip"><i class="dot"></i>' + COLOR_NAME[r.color] + '</span><span class="chip">' + classLbl(r.classe) + '</span></div>') +
      '<div class="hm-gorow"><button class="btn primary hm-go" data-home="messe">Voir la messe du jour</button>' +
      '<button class="hm-pdf" id="hmPdf" aria-label="PDF de la messe du jour (télécharger, partager, imprimer)" title="PDF de la messe du jour"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1h7l3 3v11H3zM9 2v3h3M5 8h6M5 10.5h6M5 13h4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg></button>' + '</div>' +
      moisHTML(td) + '</section>';
    h += '<div class="hm-cn-slot"></div><div class="hm-st-slot"></div>';
    { const ob = obligations(r); if (ob.length) h += '<section class="part hm-ob"><p class="hm-k">Aujourd’hui, l’Église demande</p><ul class="hm-obl">' +
        ob.map(([k, s]) => '<li><b>' + esc(k) + '</b><span>' + esc(s) + '</span></li>').join('') + '</ul><div class="hm-row"><button data-rg-open="1">Les règles</button></div></section>'; }
    // lectures du jour : épître et évangile de la messe du jour (références chargées ensuite)
    h += '<section class="part hm-lc" style="--c: var(--lit-' + r.color + ')"><p class="hm-k">Lectures du jour</p><ul class="hm-obl hm-lc-l dn-l"><li' + (dnHas('ep') ? ' class="dn-on"' : '') + '><button class="qz-go" data-lc-open="ep"><b>Épître</b><span class="hm-lc-ep">…</span></button>' + dnCk('ep', 'Épître lue') + '</li><li' + (dnHas('ev') ? ' class="dn-on"' : '') + '><button class="qz-go" data-lc-open="ev"><b>Évangile</b><span class="hm-lc-ev">…</span></button>' + dnCk('ev', 'Évangile lu') + '</li></ul></section>';
    if (ind.length) h += '<section class="part hm-ind"><p class="hm-k">Indulgence plénière aujourd’hui</p>' + (ind.length > 1 ? '<ul class="hm-obl">' + ind.map(x => '<li><span>' + esc(x) + '</span></li>').join('') + '</ul>' : '<p class="hm-s">' + esc(ind[0]) + '</p>') + '<div class="hm-row"><button data-home="messe">Les conditions</button></div></section>';
    if (!nvHome()) { const act = nvActive(); for (const [n, x, j] of act) h += '<section class="part hm-vc"><p class="hm-k">Neuvaine · jour ' + j + ' sur 9</p><p class="hm-t">' + esc(n.t) + '</p><p class="hm-s">' + esc(n.i[j - 1]) + '</p><div class="hm-row"><button data-nv-open="' + n.k + '">' + ((x.done || []).includes(j) ? 'Prière du jour faite ✓' : 'Prier le jour ' + j) + '</button></div></section>';
    }
    { const rg = rogToday(); if (rg) h += '<section class="part hm-vc"><p class="hm-k">Rogations · litanies ' + rg + '</p><p class="hm-s">' +
      (rg === 'majeures' ? 'Aujourd’hui, les grandes litanies : l’Église prie pour les récoltes et pour être préservée des fléaux. On chante les litanies des saints, en procession.'
        : 'Les trois jours avant l’Ascension, l’Église demande la bénédiction de Dieu sur les champs et le travail des hommes. On chante les litanies des saints, en procession.') +
      '</p><div class="hm-row"><button data-home-open="prieres|lit-saints">Prier les litanies des saints</button></div></section>'; }
    { const vc = vcToday(); if (vc) h += '<section class="part hm-vc"><p class="hm-k">Le chemin de croix · ' + vc + '</p><p class="hm-s">' +
      (vc === 'Vendredi saint' ? 'Aujourd’hui, jour de la mort du Seigneur, on fait le chemin de croix, en union avec sa Passion.' : 'Chaque vendredi de Carême, on suit Jésus sur le chemin du Calvaire, station par station.') +
      '</p><div class="hm-row"><button data-home-vc="1">Prier le chemin de croix</button></div></section>'; }
    const next = []; for (let k = 1; k <= 7; k++) { const d = new Date(td.getFullYear(), td.getMonth(), td.getDate() + k); next.push([d, Calendar1962.computeDay(d)]); }
    // « Les prochains jours » : retiré d'Aujourd'hui (15 déc. 2026, ils sont dans le Calendrier de la Messe)
    $('#view').innerHTML = h; afterView(); setHeadH();
    lcRefs(td).then(R => { const a = document.querySelector('.hm-lc-ep'), b = document.querySelector('.hm-lc-ev');
      if (a) a.textContent = R.ep || 'Voir la messe du jour'; if (b) b.textContent = R.ev || 'Voir la messe du jour'; }).catch(() => {});
    homeChx();
    cnHome(td).then(x => { const sl = document.querySelector('.hm-cn-slot'); if (sl) sl.outerHTML = x; }).catch(() => {});
    stGet(td).then(x => { const sl = document.querySelector('.hm-st-slot'); if (!sl || !x) return;
      sl.outerHTML = '<section class="part hm-st" style="--c: var(--lit-' + r.color + ')"><p class="hm-k">' + (x.saint ? 'La vie du saint' : 'L’histoire de la fête') + '</p><p class="hm-t">' + esc(x.t) + '</p>' +
        '<p class="hm-s hm-st-x">' + esc(x.fr[0].length > 230 ? x.fr[0].slice(0, 230).replace(/\s+\S*$/, '') + '…' : x.fr[0]) + '</p><div class="hm-row"><button data-st-open="' + iso(td) + '">Lire la suite</button></div></section>'; }).catch(() => {});
    // écouter l'épître puis l'évangile à la suite (si les voix de ces lectures sont téléchargées)
    // pas de bouton lecture sur la bulle des lectures (Ludwig) : il reste dans l'épître et l'évangile ouverts
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-home], [data-home-date], [data-home-open], [data-home-cal]'); if (!t) return;
    if (t.dataset.homeCal) { if (t.matches('section') && e.target.closest('a, button')) return; openCalAt(fromIso(t.dataset.homeCal)); return; }
    if (t.dataset.home === 'messe') { S.view = 'messe'; setSect('messe'); go(new Date()); return; }
    if (t.dataset.homeDate) { S.view = 'messe'; setSect('messe'); go(fromIso(t.dataset.homeDate)); return; }
    if (t.dataset.homeOpen) { const cn = $('#carnet'); if (cn && !cn.hidden) cnClose(); const [sect, key] = t.dataset.homeOpen.split('|'); setSect(sect); setTimeout(() => openLib(key, 'accueil'), 50); }
  });

  // ------------------------------------------------------------------ page des chants (chants grégoriens + cantiques français)
  function easterOf(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      n = h + l - 7 * m + 114;
    return new Date(y, Math.floor(n / 31) - 1, (n % 31) + 1);
  }
  // temps de l'année pour signaler les chants du moment (antienne à la Vierge, Avent, Noël, Carême, Pâques, Pentecôte)
  function chantSeasons(date) {
    const dt = new Date(date.getFullYear(), date.getMonth(), date.getDate()), y = dt.getFullYear();
    const dfe = Math.round((dt - easterOf(y)) / 864e5);
    const adv = new Date(y, 10, 27); adv.setDate(27 + (7 - adv.getDay()) % 7);
    const mo = dt.getMonth(), da = dt.getDate(), set = new Set();
    if (dt >= adv || mo === 0 || (mo === 1 && da < 2)) set.add('alma');
    else if (dfe < -3) set.add('avereg');
    else if (dfe >= -1 && dfe <= 55) set.add('regina');
    else if (dfe >= 56) set.add('salve');
    if (dt >= adv && (mo < 11 || da < 25)) set.add('adv');
    if ((mo === 11 && da >= 25) || (mo === 0 && da <= 13)) set.add('nat');
    if (dfe >= -46 && dfe < 0) set.add('quad');
    if (dfe >= 0 && dfe <= 48) set.add('pasch');
    if (dfe >= 49 && dfe <= 55) set.add('pent');
    return set;
  }
  // les chants en cartes (demande de Ludwig, 7 déc. 2026), comme les prières : recto = le texte (latin + traduction, ou refrain + couplets),
  // verso = la partition (toucher la carte la retourne) ; glisser à gauche / à droite = chant suivant / précédent de la même catégorie
  // carte fixe (prières, chants) : la page ne défile plus, seul le texte de la carte défile
  function pcFull(on) { const was = document.body.classList.contains('pc-full'); document.body.classList.toggle('pc-full', !!on);
    const b = document.querySelector('#view .pc-fsbtn'); if (b) b.setAttribute('aria-pressed', String(!!on));
    cfsSync(); if (was === !!on) return; pcDeal(false);
    const c = document.querySelector('#view .pcard:not(.pc-peek)'); if (c && c.animate && !document.body.classList.contains('eco'))
      c.animate(on ? [{ transform: 'scale(.94)', opacity: .6 }, { transform: 'none', opacity: 1 }] : [{ transform: 'scale(1.03)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)' }); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-pc-fs]'); if (!b) return; e.preventDefault(); e.stopPropagation(); pcFull(b.dataset.pcFs === '1'); }, true);
  window.pcFull = pcFull;
  // plein écran : un seul bouton rond, en haut à droite de la carte, qui agrandit puis rétrécit (Ludwig, 8 déc. 2026) ; plus dans la barre du haut
  const CFS_IN = '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', CFS_OUT = '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>';
  const cfsOn = a => a === 'ms' ? document.body.classList.contains('ms-full') : a === 'nv' ? !!($('#neuv') && $('#neuv').classList.contains('nv-full')) : a === 'pc' ? document.body.classList.contains('pc-full') : !!($('#office') && $('#office').classList.contains('of-full'));
  function cfsHTML(a) { return '<button type="button" class="cfs" data-cfs="' + a + '"><svg viewBox="0 0 24 24" aria-hidden="true"></svg></button>'; }
  function cfsSync() { document.querySelectorAll('.cfs').forEach(b => { const on = cfsOn(b.dataset.cfs), l = on ? 'Rétrécir (quitter le plein écran)' : 'Agrandir en plein écran';
    if (b.dataset.st === String(on)) return; b.dataset.st = String(on); b.querySelector('svg').innerHTML = on ? CFS_OUT : CFS_IN; b.setAttribute('aria-label', l); b.title = l; b.setAttribute('aria-pressed', String(on));
    if (b.animate && !document.body.classList.contains('eco') && b.dataset.seen) b.animate([{ transform: 'scale(.7) rotate(-90deg)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.7,.2,1)' }); b.dataset.seen = '1'; }); }
  function cfsAdd(host, a) { if (!host || host.querySelector(':scope > .cfs')) return; host.insertAdjacentHTML('beforeend', cfsHTML(a)); cfsSync(); }
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cfs]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const a = b.dataset.cfs, on = !cfsOn(a);
    if (a === 'ms') msFullSet(on); else if (a === 'pc') pcFull(on); else if (a === 'nv') nvFull(on); else ofFull(on, true); cfsSync(); }, true);
  // bouton plein écran posé sur chaque carte du paquet (messe, bréviaire) : il part avec la carte quand on glisse (Ludwig, 8 déc. 2026)
  function cfsScan() { document.querySelectorAll('.mc-deck:not(.mc-meas) .dk-stack > .pcard:not([data-cfs-ok]), #office .of-in.deck .dk-stack > .pcard:not([data-cfs-ok])').forEach(c => { c.dataset.cfsOk = '1'; cfsAdd(c, c.closest('#office') ? 'of' : 'ms'); }); }
  // raccourci en haut à gauche de la carte (Ludwig, 8 déc. 2026) : retourne la carte et joue la partition ; seulement si le dos a une partition à jouer
  // motifs dorés des cartes (volutes en haut et en bas) recolorés à la couleur liturgique du jour (Ludwig, 8 déc. 2026)
  // motifs (ornements) des cartes : toujours dorés ; seuls le cadre et les boutons prennent la couleur du jour (Ludwig, 6 déc. 2026)
  function cplScan() { document.querySelectorAll('.pcard.pc-two:not([data-cpl-ok])').forEach(c => { c.dataset.cplOk = '1';
    const fr = c.querySelector(':scope > .pc-in > .pc-fr'), la = c.querySelector(':scope > .pc-in > .pc-la'); if (!fr || !la || c.closest('.mc-meas')) return;
    // partition au dos : icône partition ; sinon (prières, bréviaire) : icône traduction (Ludwig, 8 déc. 2026). Même bouton : il retourne la carte.
    const sc = !!la.querySelector('.play, .poly, .mcph, .chant'), lb = sc ? 'Voir la partition' : 'Voir la traduction';
    const ic = sc ? '<path d="M3 6h18M3 10h18M3 14h18"/><path d="M9.5 17.5V5.5l8-1.5v12"/><ellipse cx="7.6" cy="17.6" rx="2" ry="1.6"/><ellipse cx="15.6" cy="16.1" rx="2" ry="1.6"/>'
      : '<path d="M3.5 5.5h9M8 3.5v2M10.5 5.5c-.8 3.6-3.4 6.6-7 8M5.8 8.6c1.3 2.2 3.3 3.9 5.6 4.9"/><path d="M12.5 20.5l4-9.5 4 9.5M14 17h5"/>';
    // côté partition, le même bouton montre une icône « texte » pour revenir au texte (Ludwig, 8 déc. 2026)
    const tx = '<path d="M5 6h14M5 10h14M5 14h14M5 18h9"/>';
    c.classList.add('has-cpl'); c.insertAdjacentHTML('beforeend', '<button type="button" class="cpl' + (sc ? ' cpl-sc' : ' cpl-tr') + '" data-cpl="1" aria-label="' + lb + '" title="' + lb + '">' + (sc ? '<svg class="cpl-i-sc" viewBox="0 0 24 24" aria-hidden="true">' + ic + '</svg><svg class="cpl-i-tx" viewBox="0 0 24 24" aria-hidden="true">' + tx + '</svg>' : '<b class="cpl-l">' + (c.classList.contains('flip') ? 'LA' : 'FR') + '</b>') + '</button>'); }); }
  new MutationObserver(() => { cplScan(); cfsScan(); }).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button[data-cpl]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    const c = b.closest('.pcard'); if (c) pcFlip(c); }, true);   // partition ⇄ texte, FR ⇄ LA : dans les deux sens   // retourne seulement la carte côté partition (Ludwig, 8 déc. 2026)
  function pcFix(on) { document.body.classList.toggle('pc-fix', !!on); document.documentElement.classList.toggle('pc-lock', !!on); if (on) window.scrollTo(0, 0); }
  function chCard() {
    const sec = document.querySelector('#view > section.part'); if (!sec) return;
    const ph = sec.querySelector(':scope > .ph'), sc = [...sec.querySelectorAll(':scope > .ton-pk, :scope > .chant, :scope > .poly, :scope > .chant-wrap')];   // le choix du ton va avec la partition
    if (sc.length && sc.every(x => x.classList.contains('ton-pk'))) { sc.forEach(x => x.remove()); sc.length = 0; }
    const card = document.createElement('section'); card.className = sec.className + ' pcard ch-card' + (sc.length ? ' pc-two' : '');   // garde « chantlib » : le bouton traduction (afficher / masquer) marche aussi sur la carte card.dataset.toc = sec.dataset.toc || '';
    const face = (cls, hint) => { const f = document.createElement('div'); f.className = 'pc-face ' + cls; if (ph) f.appendChild(ph.cloneNode(true)); f.insertAdjacentHTML('beforeend', '<span class="pc-rule" aria-hidden="true"></span>');
      const b = document.createElement('div'); b.className = 'ch-body'; f.appendChild(b); if (hint) f.insertAdjacentHTML('beforeend', '<p class="pc-hint"><span class="pc-flip">↻</span> ' + hint + '</p>'); return [f, b]; };
    const [fr, fb] = face('pc-fr', sc.length ? 'Bouton « Partition » en bas' : ''), inn = document.createElement('div'); inn.className = 'pc-in'; inn.appendChild(fr);
    if (ph) ph.remove(); sc.forEach(x => x.remove()); [...sec.childNodes].forEach(x => fb.appendChild(x));
    if (sc.length) { const [la, lb] = face('pc-la', 'Bouton « Texte » en bas'); la.setAttribute('aria-hidden', 'true'); sc.forEach(x => lb.appendChild(x)); inn.appendChild(la); }
    card.appendChild(inn); sec.replaceWith(card);
    // latin et traduction : un bouton LA / FR, comme sur les cartes de prière (Ludwig, 7 déc. 2026)
    if (fb.querySelector('.chla') && fb.querySelector('.chfr')) { card.classList.add('ch-two');
      card.insertAdjacentHTML('beforeend', '<button type="button" class="cpl cpl-ch" data-chtr="1" aria-label="Voir la traduction française" title="Voir la traduction française"><b class="cpl-l">LA</b></button>'); }
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-chtr]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    const c = b.closest('.ch-card'), body = c && c.querySelector('.pc-fr .ch-body'); if (!body) return;
    body.querySelectorAll('.chfr, .chla').forEach(x => x._maeFin && x._maeFin());   // un texte encore en train de s'écrire est fini d'un coup
    const go = () => { const fr = c.classList.toggle('ch-fr'); b.querySelector('.cpl-l').textContent = fr ? 'FR' : 'LA';
      const lb = fr ? 'Revenir au latin' : 'Voir la traduction française'; b.setAttribute('aria-label', lb); b.title = lb; };
    if (document.body.classList.contains('eco') || !body.animate) { go(); return; }
    b.animate([{ transform: 'none' }, { transform: 'rotateY(90deg)' }, { transform: 'none' }], { duration: 360, easing: 'ease-in-out' });
    body.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-in' }).onfinish = () => {
      go(); const el = body.querySelector(c.classList.contains('ch-fr') ? '.chfr' : '.chla'); if (el) machineAEcrire(el); };
  }, true);
  // le texte arrive lettre par lettre, comme à la machine à écrire (Ludwig, 7 déc. 2026) ; un nouveau toucher l'affiche en entier
  function machineAEcrire(el) {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; let n; while ((n = w.nextNode())) if (n.nodeValue.trim()) nodes.push([n, n.nodeValue]);
    const tot = nodes.reduce((a, [, t]) => a + t.length, 0); if (!tot) return;
    const id = el._mae = (el._mae || 0) + 1, dur = Math.min(2600, Math.max(700, tot * 14)), t0 = performance.now();
    nodes.forEach(([x]) => { x.nodeValue = ''; });
    const fin = () => nodes.forEach(([x, t]) => { x.nodeValue = t; });
    const stop = () => { el._mae++; fin(); el._maeFin = null; el.removeEventListener('pointerdown', stop, true); }; el._maeFin = stop;
    el.addEventListener('pointerdown', stop, true);
    const step = now => { if (el._mae !== id || !el.isConnected) return;
      let k = Math.round(tot * Math.min(1, (now - t0) / dur));
      for (const [x, t] of nodes) { const m = Math.min(k, t.length); x.nodeValue = t.slice(0, m); k -= m; }
      if (now - t0 < dur) requestAnimationFrame(step); else stop(); };
    requestAnimationFrame(step);
  }
  function cantHTML(it, mine, badge) {
    return '<section class="part cantique' + (mine ? ' mine' : '') + '" data-toc="' + esc(it.t) + '"><div class="ph"><h3>' + esc(it.t) + '</h3></div>' +
      (it.when || badge ? '<div class="libwhen">' + esc(it.when || '') + (badge || '') + '</div>' : '') +
      (it.r && it.r.length ? '<div class="refrain"><span class="rlab">Refrain</span>' + it.r.map(esc).join('<br>') + '</div>' : '') +
      polyHTML(it.poly) + (mine ? mcPhHTML(it) : '') + (it.c && it.c.length ? '<ol class="couplets">' + it.c.map(v => '<li>' + v.map(esc).join('<br>') + '</li>').join('') + '</ol>' : '') +
      (it.src ? '<p class="cantsrc">' + esc(it.src) + '</p>' : '') +
      (mine ? '<div class="mcact"><button data-mc-edit="' + it.id + '">Modifier</button><button class="del" data-mc-del="' + it.id + '">Supprimer</button></div>' : '') + '</section>';
  }
  // plusieurs mélodies pour un même chant (ton simple / ton solennel) : on en montre une, au choix, retenue pour chaque chant (Ludwig, 12 déc. 2026)
  const tonAll = () => { try { return JSON.parse(store('missel-ton') || '{}') || {}; } catch (e) { return {}; } };
  const tonI = it => { const i = +tonAll()[it.k]; return it.ids && i > 0 && i < it.ids.length ? i : 0; };
  const tonIds = it => it.ids && it.ids.length > 1 ? [it.ids[tonI(it)]] : it.ids;
  const tonName = id => { const n = ((S.chants && S.chants.meta[id]) || [])[1] || ''; const t = n.split(' · ')[1] || ''; return t ? t[0].toUpperCase() + t.slice(1) : 'Mélodie ' + id; };
  function tonPick(it) { if (!it.ids || it.ids.length < 2) return ''; const c = tonI(it);
    return '<div class="ton-pk" role="group" aria-label="Mélodie">' + it.ids.map((id, i) => '<button type="button" class="ton-b" data-ton="' + esc(it.k) + '" data-ton-i="' + i + '" aria-pressed="' + (i === c) + '">' + esc(tonName(id)) + '</button>').join('') + '</div>'; }
  // version courte (menu) pour la ligne « Après la messe » de la première carte
  function tonSel(it) { if (!it || it.kind !== 'greg' || !it.ids || it.ids.length < 2) return ''; const c = tonI(it);
    return '<label class="pdfbtn srpick sr-ton"><select data-ton-sel="' + esc(it.k) + '" aria-label="Mélodie">' + it.ids.map((id, i) => '<option value="' + i + '"' + (i === c ? ' selected' : '') + '>' + esc(tonName(id).replace(/^Ton /, '').replace(/^./, m => m.toUpperCase())) + '</option>').join('') + '</select></label>'; }
  document.addEventListener('change', e => { const s = e.target.closest && e.target.closest('[data-ton-sel]'); if (!s) return; tonSet(s.dataset.tonSel, +s.value); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-ton]'); if (!b) return; e.preventDefault(); e.stopPropagation(); tonSet(b.dataset.ton, +b.dataset.tonI); }, true);
  async function tonSet(k, i) { const A = tonAll(); if ((+A[k] || 0) === i) return; A[k] = i; store('missel-ton', JSON.stringify(A));
    let lib = S.libData; if (!lib) try { lib = await S.chantLib; } catch (er) {} const it = (lib || []).flatMap(g => g.items || []).find(x => x.k === k); if (!it) return;
    document.querySelectorAll('[data-ton="' + k + '"]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.tonI === i))); document.querySelectorAll('[data-ton-sel="' + k + '"]').forEach(x => { x.value = String(i); });
    document.querySelectorAll('.chant').forEach(ch => { if (!it.ids.includes(+ch.dataset.id)) return;
      const tmp = document.createElement('div'); tmp.innerHTML = chantBlock([it.ids[i]], ch.dataset.label || it.lt); const n = tmp.firstElementChild; if (!n) return;
      ch.replaceWith(n); renderScore(n);
      if (n.animate && !document.body.classList.contains('eco')) n.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' }); });
  }
  function gregHTML(it, badge) {
    return '<section class="part chantlib" data-toc="' + esc(it.lt) + '"><div class="ph"><h3>' + esc(it.lt) + '</h3><span class="alt">' + esc(it.t) + '</span></div>' +
      '<div class="libwhen">' + esc(it.when) + (badge || '') + '</div>' + tonPick(it) + chantBlock(tonIds(it), it.lt) + polyHTML(it.poly) +
      '<div class="chla"' + (it.lang === 'oc' ? ' lang="oc" data-oc="1"' : '') + '>' + fmt(it.la, { lang: it.lang || 'la' }) + '</div><div class="chfr" lang="fr"><div class="chfr-t">Traduction</div>' + fmt(it.fr, { lang: 'fr' }) + '</div>' +
      (it.src ? '<p class="cantsrc">' + esc(it.src) + '</p>' : '') + '</section>';
  }
  const showChants = () => showLib('chants');
  // partition à plusieurs voix : choix de la voix, lecture, image gravée
  function polyHTML(keys) {
    if (!keys || !keys.length || !S.polyData) return '';
    return keys.map(k => {
      const pc = S.polyData[k]; if (!pc) return '';
      const sel = S.polyVoice[k] !== undefined ? S.polyVoice[k] : -1;
      const one = pc.voices.length === 1;
      return '<div class="poly" data-poly="' + esc(k) + '"><div class="poly-h">' + (one ? 'Partition' : 'Plusieurs voix') + ' · ' + esc(pc.t) + '</div>' +
        (one ? '' : '<div class="poly-v" role="group" aria-label="Voix">' + ['Toutes'].concat(pc.voices.map(v => v.name)).map((n, i) => '<button data-pvoice="' + (i - 1) + '" aria-pressed="' + (sel === i - 1) + '">' + esc(n) + '</button>').join('') + '</div>') +
        '<div class="chant-bar"><button class="play" data-act="play">' + PLAY_SVG + '<span>Jouer la partition</span></button><span class="chant-name">' + (one ? 'Mélodie seule' : sel < 0 ? 'Toutes les voix' : esc(pc.voices[sel].name) + ' en avant, les autres doucement') + '</span></div>' +
        '<img class="poly-img" src="' + esc(pc.svg) + '" alt="Partition : ' + esc(pc.t) + '" loading="lazy">' +
        '<p class="cantsrc">' + esc(pc.credit) + '</p></div>';
    }).join('');
  }
  S.polyVoice = {};

  // ------------------------------------------------------------------ Chants et Prières : une liste de titres à chercher, puis un seul texte à la fois
  S.libSel = { chants: null, prieres: null };
  S.libCat = { chants: null, prieres: null };
  const normQ = t => [...String(t || '')].map(normCh).join('');
  const flat = v => Array.isArray(v) ? v.map(flat).join(' ') : String(v || '');
  // si le téléphone a encore l'ancienne liste de prières (sans « mom ») : on range quand même chaque rubrique
  const PR_MOM = { 'Le chapelet': 'messe', 'Avant la communion': 'messe', 'Après la communion': 'messe', 'Prières de chaque jour': 'maison', 'À la Vierge et aux saints': 'maison' };
  // ------------------------------------------------------------------ chapelet interactif
  // Les grains en cercle : toucher l'écran = grain suivant ; faire tourner le cercle du doigt = avancer ou revenir.
  // Vibration à chaque grain (plus forte à chaque dizaine), écran gardé allumé, mode nuit, reprise là où on s'était arrêté.
  // Mystères du jour selon l'usage traditionnel ; mystères lumineux (Jean-Paul II, 2002) seulement si l'option est choisie.
  const RO = { d: null, i: 0, set: 'joyeux', steps: [], rot: 0, lock: null };
  const RO_DEF = { full: true, la: false, fatima: true, vib: true, night: false, ann: true, skin: 'jour' };
  const roOpt = () => { try { return Object.assign({}, RO_DEF, JSON.parse(store('missel-ro-opt') || '{}')); } catch (e) { return Object.assign({}, RO_DEF); } };
  const roSaveOpt = o => store('missel-ro-opt', JSON.stringify(o));
  function roDaySet(d = new Date()) {
    // lundi et samedi joyeux, mardi et vendredi douloureux, mercredi et dimanche glorieux, jeudi lumineux
    return ['glorieux', 'joyeux', 'douloureux', 'glorieux', 'lumineux', 'douloureux', 'joyeux'][d.getDay()];
  }
  // la suite des étapes : chaque étape est posée sur un grain (b) — croix, pendentif, médaille ou boucle (L0…L53)
  function roSteps() {
    const s = [{ b: 'cross', k: 'debut' }, { b: 'pb0', k: 'pater', intro: 1 }, { b: 'ps0', k: 'ave', v: 0 }, { b: 'ps1', k: 'ave', v: 1 }, { b: 'ps2', k: 'ave', v: 2 }, { b: 'pb1', k: 'gloria', intro: 1 }];
    for (let d = 0; d < 5; d++) {
      s.push({ b: d === 0 ? 'pb1' : 'L' + (d * 11 - 1), k: 'myst', d });
      for (let n = 0; n < 10; n++) s.push({ b: 'L' + (d * 11 + n), k: 'ave', d, n });
      s.push({ b: d < 4 ? 'L' + (d * 11 + 10) : 'medal', k: 'gloria', d });
    }
    s.push({ b: 'medal', k: 'salve' }, { b: 'cross', k: 'fin' });
    return s;
  }
  // géométrie : boucle de 54 grains (5 dizaines, 4 gros grains), médaille en bas, pendentif vers le bas
  const RO_R = 195, RO_CY = -40; // grands rayons et gros grains (demande de Ludwig : grains plus gros)
  const RO_DEFS = '<defs><radialGradient id="roBead" cx="35%" cy="30%" r="75%"><stop offset="0" style="stop-color: var(--bead-hi)"/><stop offset=".55" style="stop-color: var(--bead)"/><stop offset="1" style="stop-color: var(--bead-lo)"/></radialGradient><radialGradient id="roBeadBig" cx="35%" cy="30%" r="75%"><stop offset="0" style="stop-color: var(--bead-big-hi)"/><stop offset=".55" style="stop-color: var(--bead-big)"/><stop offset="1" style="stop-color: var(--bead-big-lo)"/></radialGradient></defs>';
  // pendentif : distance de chaque grain sous la médaille (la croix : son centre)
  const RO_PEND = { medal: 0, pb1: 46, ps2: 76, ps1: 96, ps0: 116, pb0: 146, cross: 196 };
  // place des grains sur la boucle selon leur taille : les gros grains (losanges, ~1,7 fois les ronds) prennent plus de place
  const RO_PEND_FOCUS = -200, RO_LOOP_FOCUS = -158; // dizaines : grain en cours plus bas, le centre de la roue juste au-dessus de l'écran // hauteur du grain en cours dans le pendentif (les grains suivants restent visibles au-dessus)
  const RO_BIG = 26, RO_SMALL = 8; // côté du losange, rayon des petits grains
  const RO_ANG = (() => { const w = i => (i % 11 === 10 ? RO_BIG * 1.42 : RO_SMALL * 2) + 3.5, gap = 26, out = [0];
    for (let i = 1; i < 54; i++) out.push(out[i - 1] + (w(i - 1) + w(i)) / 2);
    const k = (360 - gap) / out[53]; return out.map(x => 90 + gap / 2 + x * k); })();
  // boucle parcourue vers la droite (1re dizaine à droite de la médaille) : le chapelet tourne dans le sens des aiguilles d'une montre
  function roBeadPos(i) { const a = (180 - RO_ANG[i]) * Math.PI / 180; return [RO_R * Math.cos(a), RO_CY + RO_R * Math.sin(a), a]; }
  function roSVG() {
    // on ne montre que le haut du chapelet, en grand : le grain en cours y est toujours amené (dizaines comme pendentif)
    let h = '<svg class="ro-svg" viewBox="-150 -290 300 230" preserveAspectRatio="xMidYMin meet" aria-hidden="true">' + RO_DEFS + '<g class="ro-rot">';
    const pts = []; for (let i = 0; i < 54; i++) pts.push(roBeadPos(i));
    const my = RO_CY + RO_R;
    h += '<path class="ro-cord" d="M0 ' + my + ' ' + pts.map(p => 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + ' Z M0 ' + my + ' L0 ' + (my + 176) + '"/>';
    // gros grains (Notre Père) : losange arrondi, bien différent des petits grains ronds (demande de Ludwig)
    const H = RO_BIG / 2, bigB = (b, x, y, rot) => '<rect class="ro-b big" data-b="' + b + '" x="' + (x - H).toFixed(1) + '" y="' + (y - H).toFixed(1) + '" width="' + RO_BIG + '" height="' + RO_BIG + '" rx="5" transform="rotate(' + rot.toFixed(1) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"/>';
    pts.forEach((p, i) => { h += i % 11 === 10 ? bigB('L' + i, p[0], p[1], p[2] * 180 / Math.PI + 45) : '<circle class="ro-b" data-b="L' + i + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="8"/>'; });
    const PD = RO_PEND;
    h += '<g class="ro-pend"><ellipse class="ro-b medal" data-b="medal" cx="0" cy="' + my + '" rx="13" ry="16"/>' +
      bigB('pb1', 0, my + PD.pb1, 45) +
      '<circle class="ro-b" data-b="ps2" cx="0" cy="' + (my + PD.ps2) + '" r="8"/><circle class="ro-b" data-b="ps1" cx="0" cy="' + (my + PD.ps1) + '" r="8"/><circle class="ro-b" data-b="ps0" cx="0" cy="' + (my + PD.ps0) + '" r="8"/>' +
      bigB('pb0', 0, my + PD.pb0, 45) +
      '<path class="ro-b cross" data-b="cross" d="M-6 ' + (my + 176) + 'h12v17h14v12h-14v36h-12v-36h-14v-12h14z"/></g>';
    return h + '</g></svg>';
  }
  try { localStorage.removeItem('missel-ro'); localStorage.removeItem('missel-vx'); } catch (e) {}
  function roOpen(set) {
    const o = roOpt();
    let el = $('#rosary');
    if (!el) {
      el = document.createElement('section'); el.id = 'rosary'; el.className = 'rosary'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Chapelet');
      el.innerHTML = '<div class="ro-head"><button class="ro-x" aria-label="Retour" data-ro="close"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Chapelet</h2><button class="ro-gear" data-ro="opts" aria-label="Options du chapelet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg></button></div>' +
        '<div class="ro-sets" role="group" aria-label="Mystères"></div>' +
        '<div class="ro-main"><div class="ro-stage"><img class="ro-bg" alt="" hidden>' + roSVG() + '<div class="ro-ctr"><b class="ro-n"></b><span class="ro-sub"></span></div></div>' +
        '<div class="ro-side"><button class="ro-grip" data-ro="full" aria-label="Agrandir le texte en plein écran (ou glisser vers le haut)"><svg viewBox="0 0 22 14" aria-hidden="true"><path d="M3 11l8-7 8 7"/></svg><i></i></button><div class="ro-card"><button type="button" class="cfs ro-fx" data-ro="full" aria-label="Plein écran"><svg class="fx-in" viewBox="0 0 24 24" aria-hidden="true">' + CFS_IN + '</svg><svg class="fx-out" viewBox="0 0 24 24" aria-hidden="true">' + CFS_OUT + '</svg></button><div class="dk-foot ro-cfoot"><button class="dk-arr" data-roc="prev" aria-label="Grain précédent">‹</button><span class="dk-n"></span><button class="dk-arr" data-roc="next" aria-label="Grain suivant">›</button></div><button type="button" class="cpl cpl-tr ro-tr" data-ro="lang" aria-label="Voir la traduction (latin ou français)"><b class="cpl-l">FR</b></button><div class="ro-text" aria-live="polite"></div></div>' +
        '<div class="ro-nav"><button class="btn" data-ro="prev" aria-label="Grain précédent">‹</button><button class="btn primary" data-ro="next">Grain suivant</button></div>' +
        '<p class="ro-hint">Touchez à droite pour le grain suivant, à gauche pour revenir, ou faites tourner les grains du doigt.</p></div></div>' +
        '<div class="ro-opts" hidden></div>';
      document.body.appendChild(el);
      roBind(el);
    }
    RO.steps = roSteps();
    // toujours depuis le début (demande de Ludwig : en quittant le chapelet, on ne garde pas l'endroit où l'on était)
    RO.set = set || roDaySet(); RO.i = 0;
    roReset(el);
    // page déjà prête : on la remet au début AVANT l'animation d'ouverture (sinon l'ancienne page se voyait en s'ouvrant)
    if (RO.d) { roSets(); roShow(true); }
    el.hidden = false; document.documentElement.classList.add('noscroll'); document.body.classList.add('ro-open');
    el.classList.toggle('ro-night', !!o.night); slideIn(el);
    roWake(true);
    if (!RO.d) getJSON('data/chapelet.json').then(d => { RO.d = d; roSets(); roShow(true); });
  }
  // remise à zéro de l'écran : grande image du mystère ou de la station, options, texte défilé
  function roReset(el) {
    const ov = el.querySelector('.ro-intro'); if (ov) { ov.hidden = true; ov.classList.remove('in', 'out'); }
    const op = el.querySelector('.ro-opts'); if (op) op.hidden = true;
    el.querySelectorAll('.ro-text, .ro-side, .ro-main').forEach(x => { x.scrollTop = 0; });
    // à chaque ouverture, la carte revient à sa taille de base, jamais en plein écran (Ludwig, 7 déc. 2026)
    el.classList.remove('ro-full'); if (typeof RO !== 'undefined') RO.fullBefore = null; const g = el.querySelector('.ro-grip'); if (g) g.setAttribute('aria-label', 'Agrandir le texte en plein écran');
  }
  function roClose() { const el = $('#rosary'); if (!el) return; voixStop(); RO.i = 0; roReset(el); slideOut(el); document.body.classList.remove('ro-open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll'); roWake(false); }
  async function roWake(on) {
    try { if (on && 'wakeLock' in navigator) { RO.lock = await navigator.wakeLock.request('screen'); } else if (!on && RO.lock) { await RO.lock.release(); RO.lock = null; } } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && $('#rosary') && !$('#rosary').hidden) roWake(true); });
  function roVib(strong) {
    if (!roOpt().vib) return;
    try { const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics; if (H) { H.impact({ style: strong ? 'HEAVY' : 'LIGHT' }); return; } } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(strong ? [35, 40, 35] : 18); } catch (e) {}
  }
  function roSets() {
    const o = roOpt(), day = roDaySet();
    $('#rosary .ro-sets').innerHTML = Object.entries(RO.d.sets).map(([k, v]) =>
      '<button data-ro-set="' + k + '" aria-pressed="' + (k === RO.set) + '">' + esc(v.t.replace('Mystères ', '')) + (k === day ? ' <small>du jour</small>' : '') + '</button>').join('');
  }
  const RO_CROSS = '<svg class="ro-cross" viewBox="0 0 24 36" aria-label="croix"><path d="M10 0h4v9h8v4h-8v23h-4V13H2V9h8z"/></svg>';
  // styles du chapelet : couleur liturgique du jour (de base), couleur des mystères, pierres et matières
  const RO_SKINS = [
    ['jour', 'Couleur du jour', null], ['myst', 'Selon les mystères', null],
    ['rose', 'Quartz rose', ['#f7d4dc', '#e59bb0', '#b8607a']], ['rubis', 'Rubis', ['#f28b8b', '#c0283a', '#7a0f1e']], ['or', 'Or', ['#fff1b8', '#e0b84a', '#9a7420']],
    ['argent', 'Argent', ['#ffffff', '#c9ccd2', '#7d828c']], ['perle', 'Perle', ['#ffffff', '#efe8dc', '#b9ad98']], ['saphir', 'Saphir', ['#a9c8ff', '#2f5fc4', '#162f6e']],
    ['emeraude', 'Émeraude', ['#a7e8c2', '#1f9a5c', '#0d5232']], ['amethyste', 'Améthyste', ['#d9c2f2', '#8a5ac2', '#4b2a78']], ['lapis', 'Lapis-lazuli', ['#7fa3e8', '#24408f', '#0f1f52'], '#e0b84a'],
    ['bois', 'Bois d’olivier', ['#d8b98c', '#9b6b3c', '#5a3a1c']], ['onyx', 'Onyx', ['#6a6a70', '#222226', '#000000']], ['cristal', 'Cristal', ['#ffffff', '#dff0fb', '#9cc4dc']],
    ['corail', 'Corail', ['#ffc2a8', '#f0704a', '#a83a1c']], ['grenat', 'Grenat', ['#d77a86', '#7d1a2c', '#3c0812']], ['turquoise', 'Turquoise', ['#bdf2ee', '#33b8b0', '#16706a']],
    // débloqués avec les couronnes (RO_COST)
    ['nacre', 'Nacre', ['#ffffff', '#e8eef2', '#b8c4d8']], ['ambre', 'Ambre', ['#ffe0a0', '#d98e1e', '#7a4608']], ['jade', 'Jade', ['#d8f2d0', '#5aa070', '#245a34']],
    ['cedre', 'Cèdre du Liban', ['#e8c49a', '#a0623a', '#4a2a14']], ['vermeil', 'Vermeil', ['#fff4c8', '#e8b24a', '#a0601c'], '#c0283a'],
  ];
  const RO_COST = { nacre: 60, ambre: 110, jade: 160, cedre: 200, vermeil: 260 };
  const RO_LIT = { blanc: ['#ffffff', '#efe6cf', '#b9a675'], rouge: ['#f28b8b', '#c0283a', '#7a0f1e'], vert: ['#a7e8c2', '#2f8a56', '#14502e'], violet: ['#d9c2f2', '#7a4ab0', '#3e1f6a'], rose: ['#f7d4dc', '#e59bb0', '#b8607a'], noir: ['#6a6a70', '#26262a', '#000000'] };
  const RO_SET = { joyeux: ['#e6f0fb', '#7aa6dc', '#2f5a9a'], lumineux: ['#fff6cf', '#f0d067', '#a7801c'], douloureux: ['#e8b9c0', '#8e2b3d', '#4a0f1c'], glorieux: ['#fff1b8', '#e0b84a', '#9a7420'] };
  function roSkinColors(skin, set) {
    if (skin === 'myst') return RO_SET[set] || RO_SET.joyeux;
    if (skin === 'jour' || !skin) { let c = 'blanc'; try { c = Calendar1962.computeDay(new Date()).color; } catch (e) {} return RO_LIT[c] || RO_LIT.blanc; }
    const s = RO_SKINS.find(x => x[0] === skin); return (s && s[2]) || RO_LIT.blanc;
  }
  function roApplySkin(el, set) {
    const o = el.id === 'viacrucis' ? vxOpt() : roOpt(), c = roSkinColors(o.skin, set);
    el.style.setProperty('--bead-hi', c[0]); el.style.setProperty('--bead', c[1]); el.style.setProperty('--bead-lo', c[2]);
  }
  function roSkinsHTML(cur) {
    return '<div class="ro-skins-t">Style du chapelet</div><div class="ro-skins">' + RO_SKINS.map(([k, t, c]) => { const col = c || (k === 'jour' ? roSkinColors('jour') : RO_SET.glorieux);
      const lk = crownsNow() < (RO_COST[k] || 0) && k !== cur;
      return '<button class="ro-skin" data-ro-skin="' + k + '" aria-pressed="' + (k === (cur || 'jour')) + '"' + (lk ? ' disabled aria-label="' + t + ' : ' + RO_COST[k] + ' couronnes"' : '') + '><i style="background: radial-gradient(circle at 35% 30%, ' + col[0] + ', ' + col[1] + ' 55%, ' + col[2] + ')"></i><span>' + t + (lk ? '<small class="ro-lk">' + RO_COST[k] + ' couronnes</small>' : '') + '</span></button>'; }).join('') + '</div>';
  }
  const RO_ORD = ['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième'];
  // bulle latin / français en haut (demande de Ludwig) : FR = prières en français, LA = en latin
  function roLangBtn(el, la) { { const t = el.querySelector('.ro-tr .cpl-l'); if (t) t.textContent = la ? 'LA' : 'FR'; }   // bouton rond : la langue affichée (Ludwig, 8 déc. 2026)
    const b = el.querySelector('.ro-lang'); if (!b) return; b.textContent = la ? 'LA' : 'FR'; b.classList.toggle('la', !!la);
    b.setAttribute('aria-label', 'Langue des prières : ' + (la ? 'latin (toucher pour le français)' : 'français (toucher pour le latin)')); }
  function roShow(first) {
    const el = $('#rosary'), o = roOpt(), st = RO.steps[RO.i], P = RO.d.pr, S0 = RO.d.sets[RO.set], L = o.la ? 1 : 0;
    if (VP.btn && VP.chain === 'ro') voixStop();   // on a avancé à la main pendant la lecture
    // grains : faits, en cours, à venir
    roLangBtn(el, o.la);
    const cur = st.b, doneB = new Set(RO.steps.slice(0, RO.i).map(x => x.b));
    el.querySelectorAll('.ro-b').forEach(c => { const b = c.dataset.b; c.classList.toggle('on', b === cur); c.classList.toggle('done', doneB.has(b) && b !== cur); });
    // le cercle tourne pour amener le grain en cours en haut (dans la boucle) ; sinon position de repos
    // pendentif (prières du début, Salve Regina, fin) : le chapelet reste à l'endroit, la croix en bas (demande de Ludwig :
    // jamais la croix à l'envers) ; on monte de la croix vers la médaille, le grain en cours amené un peu sous le haut de l'écran
    // dans les dizaines (demande de Ludwig, 5 déc. 2026) : le chapelet tourne doucement sur le centre de sa boucle, toujours dans le
    // même sens (celui des aiguilles d'une montre : les grains arrivent par la droite), comme une roue :
    // le grain en cours est amené en bas de la boucle, à l'endroit du grain en cours du pendentif ; à chaque grain la boucle tourne
    // d'un cran (un tour complet pour les 5 dizaines), sans jamais se retourner d'un coup au passage pendentif → 1re dizaine.
    let target = 0, ty = RO_PEND_FOCUS - (RO_CY + RO_R + (RO_PEND[cur] || 0));
    if (/^L\d+$/.test(cur)) { const a = roBeadPos(+cur.slice(1))[2] * 180 / Math.PI; target = 90 - a; ty = RO_LOOP_FOCUS - (RO_CY + RO_R); }
    // chaque pas est petit : on prend le chemin le plus court, ce qui garde un sens de rotation constant
    while (target - RO.rot > 180) target -= 360; while (target - RO.rot < -180) target += 360;
    RO.dir = 0; RO.rot = target; RO.ty = ty;
    el.querySelector('.ro-svg').classList.toggle('in-loop', /^L\d+$/.test(cur));  // dans les dizaines, le pendentif s'efface un peu
    const g = el.querySelector('.ro-rot'); g.style.transition = first ? 'none' : ''; g.style.transformOrigin = '0px ' + RO_CY + 'px'; g.style.transform = 'translate(0px, ' + (RO.ty || 0) + 'px) rotate(' + RO.rot + 'deg)';
    roApplySkin(el, RO.set);
    // le vitrail du mystère en cours en fond (pendant sa dizaine)
    { const bg = el.querySelector('.ro-bg'), src = st.d != null ? mystSrc(RO.set + '-' + (st.d + 1)) : '';
      if (src) { if (bg.getAttribute('src') !== src) bg.src = src; bg.hidden = false; } else bg.hidden = true;
      // hors des dizaines : 1er mystère avant, 5e après ; jamais le vitrail générique sur ces cartes (Ludwig, 8 déc. 2026)
      const cs = src || mystSrc(RO.set + '-' + (RO.steps.slice(0, RO.i).some(x => x.d != null) ? 5 : 1));
      el.style.setProperty('--ro-img', 'url("' + cs + '")'); }   // fond de la carte = vitrail du mystère (Ludwig, 6 déc. 2026)
    // compteur au centre
    const dz = st.d != null ? st.d : -1;
    { const nv = st.k === 'ave' && st.d != null ? (st.n + 1) : st.k === 'ave' ? (st.v + 1) : dz >= 0 ? (dz + 1) : null; el.querySelector('.ro-n').innerHTML = nv == null ? RO_CROSS : nv; }
    el.querySelector('.ro-sub').textContent = st.k === 'ave' && st.d != null ? (dz ? (dz + 1) + 'e' : '1re') + ' dizaine' : st.k === 'ave' ? 'sur 3' : dz >= 0 ? (dz ? (dz + 1) + 'e' : '1re') + ' dizaine' : st.k === 'salve' || st.k === 'fin' ? 'Pour finir' : 'Pour commencer';
    // texte de l'étape
    const tx = k => '<p class="ro-pr">' + esc(P[k][L]) + '</p>';
    let t = '', body = '';
    if (st.k === 'debut') { t = 'Signe de croix et Credo'; body = tx('signe') + tx('credo'); }
    else if (st.k === 'pater') { t = 'Notre Père'; body = tx('pater'); }
    else if (st.k === 'ave') { t = 'Je vous salue Marie · ' + (st.d != null ? (st.n + 1) + '/10' : (st.v + 1) + '/3');
      body = (st.d == null ? '<p class="ro-note">Pour demander ' + esc(RO.d.vertus[st.v]) + '.</p>' : '<p class="ro-note">En méditant : ' + esc(S0.my[st.d].n) + '.</p>') + tx('ave'); }
    else if (st.k === 'gloria') { t = 'Gloire au Père' + (o.fatima && !st.intro ? ' et « Ô mon Jésus »' : ''); body = tx('gloria') + (o.fatima && !st.intro ? tx('fatima') : ''); }
    else if (st.k === 'myst') { const m = S0.my[st.d];
      t = RO_ORD[st.d] + ' mystère ' + S0.t.replace('Mystères ', '');
      body = '<div class="ro-myst"><b>' + esc(m.n) + '</b><span class="ro-la">' + esc(m.la) + ' · ' + esc(m.r) + '</span><p>' + esc(m.med) + '</p><p class="ro-fruit">Fruit du mystère : ' + esc(m.f) + '</p></div>' +
        (o.full ? '<p class="ro-note">Puis, sur le gros grain :</p>' + tx('pater') : '<p class="ro-note">Notre Père</p>'); }
    else if (st.k === 'salve') { t = 'Salve Regina'; body = tx('salve') + tx('vr') + tx('oraison'); }
    else { t = 'Fin du chapelet'; body = tx('signe') + '<p class="ro-note">On peut ajouter :</p><div class="ro-more"><button data-ro-pr="lit-lorette">Litanies de la Sainte Vierge</button><button data-ro-pr="michel">Prière à saint Michel</button><button data-ro="restart">Recommencer</button></div>'; }
    // Salve Regina chanté (demande de Ludwig, 5 déc. 2026) : petite option avec la partition grégorienne (ton simple, jgabc 2435)
    let sung = '';
    if (st.k === 'salve') { const on = store('missel-salve-chant') === '1';
      sung = '<button class="btn ang-tg" data-salve-chant="1" aria-pressed="' + on + '">' + PLAY_SVG + '<span>' + (on ? 'Masquer la partition' : 'Chanter le Salve Regina avec la partition') + '</span></button>' + (on ? chantBlock(2435, 'Salve Regina', 0, 1) : ''); }
    const vids = { debut: ['pr_signe', 'pr_credo'], pater: ['pr_pater'], ave: ['pr_ave'], gloria: ['pr_gloria'].concat(o.fatima && !st.intro ? ['pr_fatima'] : []),
      myst: ['my_' + RO.set + '_' + st.d, 'pr_pater'], salve: ['pr_salve', 'pr_vr', 'pr_oraison'], fin: ['pr_signe'] }[st.k];
    // face latine de la carte : titre en latin aussi (demande de Ludwig)
    if (L) t = t.replace('Signe de croix et Credo', 'Signum crucis et Credo').replace('Notre Père', 'Pater noster').replace('Je vous salue Marie', 'Ave Maria')
      .replace('Gloire au Père', 'Gloria Patri').replace('« Ô mon Jésus »', '« O mi Iesu »').replace(' et ', ' et ').replace('Fin du chapelet', 'Finis Rosarii');
    el.querySelector('.ro-text').innerHTML = '<p class="ro-k">' + esc(S0.t) + '</p><h3 class="ro-t">' + esc(t) + '</h3>' + voixBtn(vids, { l: L ? 'la' : 'fr', tts: () => ttsDeHTML(st.k === 'myst' && !o.full ? body.replace('<p class="ro-note">Notre Père</p>', tx('pater')) : body) }) + sung + (o.full || st.k === 'myst' || st.k === 'fin' ? body : '');
    el.querySelectorAll('.ro-text .chant').forEach(b => renderScore(b));
    // la partition du Salve Regina s'ouvre en plein écran pour être lisible en entier ; on revient à l'affichage d'avant en quittant l'étape
    if (st.k === 'salve' && sung.includes('class="chant"')) { if (RO.fullBefore == null) RO.fullBefore = el.classList.contains('ro-full'); roFull(el, true); }
    else if (RO.fullBefore != null) { roFull(el, RO.fullBefore); RO.fullBefore = null; }
    el.classList.toggle('ro-short', !o.full);
    el.querySelector('[data-ro="prev"]').disabled = RO.i === 0;
    const nx = el.querySelector('[data-ro="next"]'); nx.disabled = RO.i === RO.steps.length - 1; rocSync(el, 'ro');
    nx.textContent = RO.i === RO.steps.length - 1 ? 'Terminé' : st.k === 'gloria' && st.d === 4 ? 'Salve Regina ›' : 'Grain suivant ›';
  }
  // à chaque nouvelle dizaine / station : l'annonce plein écran avec le vitrail, puis retour au chapelet en touchant
  function roIntro(el, img, k, title, sub, fruit) {
    let ov = el.querySelector('.ro-intro');
    if (!ov) { ov = document.createElement('div'); ov.className = 'ro-intro'; el.appendChild(ov);
      ov.addEventListener('click', e => { e.stopPropagation(); ov.classList.add('out'); setTimeout(() => { ov.hidden = true; ov.classList.remove('out'); }, 300); }); }
    ov.innerHTML = '<div class="ri-glow"></div><img class="ri-img" src="' + img + '" alt=""><p class="ri-k">' + esc(k) + '</p><h2 class="ri-t">' + esc(title) + '</h2>' +
      (sub ? '<p class="ri-s">' + esc(sub) + '</p>' : '') + (fruit ? '<p class="ri-f">' + esc(fruit) + '</p>' : '') + '<p class="ri-go">Touchez pour continuer</p>';
    ov.hidden = false; ov.classList.remove('in'); void ov.offsetWidth; ov.classList.add('in');
  }
  function roGo(n) {
    const j = Math.max(0, Math.min(RO.steps.length - 1, RO.i + n)); if (j === RO.i) return;
    RO.i = j; RO.dir = n > 0 ? 1 : -1; const st = RO.steps[j];
    roVib(st.k === 'myst' || st.k === 'gloria' || st.k === 'salve'); roShow();
    if (st.k === 'myst' && n > 0 && roOpt().ann) { const S0 = RO.d.sets[RO.set], m = S0.my[st.d];
      roIntro($('#rosary'), mystSrc(RO.set + '-' + (st.d + 1)), RO_ORD[st.d] + ' mystère ' + S0.t.replace('Mystères ', ''), m.n, m.la + ' · ' + m.r, 'Fruit du mystère : ' + m.f); }
  }
  // options du chapelet / du chemin de croix : le bouton réglages ouvre ET ferme (Ludwig, 7 déc. 2026) ; toucher le fond sombre ferme aussi.
  // Chaque choix est enregistré dès qu'on le touche : fermer garde tout. Le panneau monte et redescend.
  function optsTg(op, html) { if (!op) return; const calm = document.body.classList.contains('eco'), inn = () => op.querySelector('.ro-opts-in');
    if (op.hidden) { op.innerHTML = html(); op.hidden = false; const p = inn();
      if (!calm && p && p.animate) { p.animate([{ transform: 'translateY(110%)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.32,.72,0,1)' }); op.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 }); } return; }
    const p = inn(); if (calm || !p || !p.animate || op._closing) { op.hidden = true; return; }
    op._closing = true; op.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'forwards' });
    p.animate([{ transform: 'none' }, { transform: 'translateY(110%)' }], { duration: 280, easing: 'cubic-bezier(.5,0,.75,0)' }).onfinish = () => { op.hidden = true; op._closing = false; op.getAnimations().forEach(a => a.cancel()); }; }
  document.addEventListener('click', e => { const op = e.target.classList && e.target.classList.contains('ro-opts') ? e.target : null; if (op && !op.hidden) optsTg(op); });
  function roOptsHTML() {
    const o = roOpt(), sw = (k, t, sub) => '<label class="ck"><input type="checkbox" data-ro-opt="' + k + '"' + (o[k] ? ' checked' : '') + '><span>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</span></label>';
    return '<div class="ro-opts-in"><h3>Options du chapelet</h3>' +
      sw('full', 'Texte des prières', 'Décochez pour n’avoir que le nom de la prière (« juste les grains »).') +
      sw('la', 'En latin', 'Les prières en latin au lieu du français.') +
      sw('fatima', 'Prière de Fatima', '« Ô mon Jésus » après chaque Gloire au Père.') +
      // l'annonce plein écran de chaque mystère peut être enlevée (Ludwig, 7 déc. 2026)
      sw('ann', 'Annonce de chaque mystère', 'Le vitrail plein écran avec le mystère, à chaque nouvelle dizaine.') +
      sw('vib', 'Vibration à chaque grain', 'Plus forte à chaque dizaine (selon le téléphone).') +
      sw('night', 'Affichage de nuit', 'Très sombre, pour prier le soir.') +
      '<div class="ro-skins-t">Notification du chapelet</div><div class="nt-row"><label class="nt-sw"><input type="checkbox" data-nt-on="chapelet"' + (notifCfg().chapelet.on ? ' checked' : '') + '><span>Chaque jour à</span></label><input type="time" class="nt-h" data-nt-h="chapelet" value="' + notifCfg().chapelet.h + '"' + (notifCfg().chapelet.on ? '' : ' disabled') + '></div>' +
      roSkinsHTML(o.skin) +
      '<div class="ro-more"><button data-ro="restart">Recommencer au début</button><button class="btn primary" data-ro="opts">Fermer</button></div></div>';
  }
  // sur téléphone, le texte est par-dessus les grains : le toucher (sans le faire défiler) avance aussi
  // texte du chapelet en plein écran : glisser la partie basse vers le haut (et vers le bas pour revenir), ou toucher la poignée
  function roFull(el, on) { const was = el.classList.contains('ro-full'); el.classList.toggle('ro-full', !!on); requestAnimationFrame(() => roPile(el));
    // la carte de prière sort du paquet quand on agrandit le texte
    if (!was && on && !document.body.classList.contains('eco')) { const tx = el.querySelector('.ro-text'); if (tx && tx.animate) tx.animate([{ transform: 'translateY(45%) rotate(4deg) scale(.92)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.25,.8,.25,1)' }); }
    if (was !== !!on) setTimeout(() => el.querySelectorAll('.ro-text .chant').forEach(b => { b._score = null; renderScore(b); }), 480); const g = el.querySelector('.ro-grip'); if (g) g.setAttribute('aria-label', on ? 'Réduire le texte' : 'Agrandir le texte en plein écran'); }
  // retourner la carte du chapelet / du chemin de croix : demi-tour, l'autre langue, puis l'autre demi-tour (demande de Ludwig)
  // chapelet / chemin de croix en carte : flèches ‹ › sur la carte, comme à la messe (Ludwig, 6 déc. 2026) ; elles appuient sur les vrais boutons du bas
  function rocSync(el, d) { setTimeout(() => el.querySelectorAll('[data-roc]').forEach(b => { const r = el.querySelector('.ro-nav [data-' + d + '="' + b.dataset.roc + '"]'); if (r) b.disabled = r.disabled; }), 0); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-roc]'); if (!b || b.disabled) return; const el = b.closest('.rosary'), r = el && el.querySelector('.ro-nav [data-ro="' + b.dataset.roc + '"], .ro-nav [data-vx="' + b.dataset.roc + '"]'); if (!r || r.disabled) return;
    if (el.classList.contains('ro-full') && (b.dataset.roc === 'next' || b.dataset.roc === 'prev')) roDeal(el, b.dataset.roc === 'next' ? 1 : -1); else r.click(); });
  function roFlip(el, dir = -1, fromDrag) {
    const tx = el.querySelector('.ro-text'), lang = el.querySelector('[data-ro="lang"], [data-vx="lang"]'); if (!lang) return;
    if (!tx.animate || document.body.classList.contains('eco')) { tx.style.transform = ''; lang.dataset.flip = '1'; lang.click(); return; }
    // plein écran : c'est toute la carte qui se retourne, comme les cartes de la messe (Ludwig, 8 déc. 2026)
    const cd = el.classList.contains('ro-full') && el.querySelector('.ro-card');
    if (cd) { if (cd._fl) return; cd._fl = 1; tx.style.transform = ''; cd.style.transition = 'none';
      const P = 'perspective(1600px) ';
      cd.animate([{ transform: P + 'translateY(0) rotateY(0deg) scale(1)' }, { transform: P + 'translateY(-14px) rotateY(' + (dir * 50) + 'deg) rotateZ(-2deg) scale(1.06)', offset: .6 },
        { transform: P + 'translateY(-14px) rotateY(' + (dir * 90) + 'deg) rotateZ(-1deg) scale(1.08)' }], { duration: 330, easing: 'cubic-bezier(.4,.1,.6,1)', fill: 'forwards' }).onfinish = () => {
        lang.dataset.flip = '1'; lang.click(); const c2 = el.querySelector('.ro-card'); cd.getAnimations().forEach(x => x.cancel());
        const an = c2.animate([{ transform: P + 'translateY(-14px) rotateY(' + (-dir * 90) + 'deg) rotateZ(1deg) scale(1.08)' }, { transform: P + 'translateY(-8px) rotateY(' + (-dir * 30) + 'deg) scale(1.04)', offset: .45 },
          { transform: P + 'translateY(0) rotateY(0deg) scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,.7,.3,1)' });
        an.oncancel = () => { cd._fl = 0; c2._fl = 0; cd.style.transition = ''; };
        an.onfinish = () => { an.oncancel(); cardShine(c2, 16); }; };
      return; }
    const cur = fromDrag ? tx.style.transform || 'perspective(1400px) rotateY(0deg)' : 'perspective(1400px) rotateY(0deg)';
    tx.style.transition = 'none';
    tx.animate([{ transform: cur }, { transform: 'perspective(1400px) rotateY(' + (dir * 90) + 'deg)' }], { duration: 230, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
      lang.dataset.flip = '1'; lang.click(); const t2 = el.querySelector('.ro-text'); t2.style.transform = '';
      t2.getAnimations().forEach(a => a.cancel());
      t2.animate([{ transform: 'perspective(1400px) rotateY(' + (-dir * 90) + 'deg)' }, { transform: 'perspective(1400px) rotateY(0deg)' }], { duration: 300, easing: 'cubic-bezier(.2,.7,.3,1)' }); };
  }
  // chapelet / chemin de croix en plein écran : un vrai paquet de cartes (Ludwig, 6 déc. 2026). La carte du dessus, avec son vitrail,
  // part sur le côté ; la suivante monte du paquet. Deux cartes dessous (.ro-pile) suivent la taille de la carte.
  const roCan = (el, d) => el.id === 'rosary' ? RO.i + d >= 0 && RO.i + d < RO.steps.length : VX.i + d >= 0 && VX.i + d <= VX.it.vc.st.length + 1;
  function roPile(el) { const c = el.querySelector('.ro-card'), side = el.querySelector('.ro-side'); if (!c || !side) return;
    let p = side.querySelector(':scope > .ro-pile'); if (!p) { p = document.createElement('div'); p.className = 'ro-pile'; p.setAttribute('aria-hidden', 'true'); p.innerHTML = '<i></i><i></i>'; side.insertBefore(p, c);
      if (window.ResizeObserver) { const ro = new ResizeObserver(() => roPile(el)); ro.observe(c); } }
    if (!el.classList.contains('ro-full')) return; Object.assign(p.style, { top: c.offsetTop + 'px', left: c.offsetLeft + 'px', width: c.offsetWidth + 'px', height: c.offsetHeight + 'px' }); }
  // la carte du dessus est une copie (fantôme) qui part sur le côté ; la vraie carte, dessous, montre déjà la prière d'à côté (Ludwig, 6 déc. 2026)
  const roIdx = el => el.id === 'rosary' ? RO.i : VX.i;
  function roRender(el, i) { if (el.id === 'rosary') { RO.i = i; roShow(); } else { VX.i = i; vxShow(); } }
  function roGhost(el) { const c = el.querySelector('.ro-card'), g = c.cloneNode(true); g.classList.add('ro-ghost'); g.setAttribute('aria-hidden', 'true'); g.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    g.style.cssText = 'position:absolute;margin:0;pointer-events:none;z-index:4;top:' + c.offsetTop + 'px;left:' + c.offsetLeft + 'px;width:' + c.offsetWidth + 'px;height:' + c.offsetHeight + 'px';
    g.style.setProperty('--ro-img', getComputedStyle(el).getPropertyValue('--ro-img')); c.parentNode.appendChild(g);
    const a = c.querySelector('.ro-text'), b = g.querySelector('.ro-text'); if (a && b) b.scrollTop = a.scrollTop; return g; }
  const roUnder = (c, p) => { c.style.transition = 'none'; c.style.transform = 'translateY(' + (9 * (1 - p)) + 'px) scale(' + (.965 + .035 * p) + ')'; };
  // fin du geste ou flèche : le fantôme s'envole (vers la gauche pour la suivante, la droite pour la précédente), la vraie carte prend sa place
  function roFly(el, g, d, from) {
    const c = el.querySelector('.ro-card'), W = c.offsetWidth, ez = 'cubic-bezier(.2,.8,.3,1)', calm = document.body.classList.contains('eco') || !g.animate;
    const cur = c.style.transform || 'translateY(9px) scale(.965)'; c.style.transform = '';
    if (calm) { g.remove(); return; }
    c.animate([{ transform: cur }, { transform: 'none' }], { duration: 300, easing: ez });
    g.animate([{ transform: from || 'none' }, { transform: 'translateX(' + (d > 0 ? -W * 1.25 : W * 1.25) + 'px) rotate(' + (d > 0 ? -16 : 16) + 'deg)' }], { duration: 280, easing: 'ease-in', fill: 'forwards' }).onfinish = () => g.remove();
  }
  function roDeal(el, d) {
    const go = el.id === 'rosary' ? roGo : vxGo; if (!roCan(el, d)) return;
    if (!el.classList.contains('ro-full') || document.body.classList.contains('eco') || !Element.prototype.animate) { go(d); return; }
    el.querySelectorAll('.ro-ghost').forEach(x => x.remove()); const g = roGhost(el), c = el.querySelector('.ro-card'); go(d); roUnder(c, 0); requestAnimationFrame(() => roFly(el, g, d));
  }
  function roSwipe(el, go = roGo) {
    const side = el.querySelector('.ro-side'), tx = el.querySelector('.ro-text'); let t0 = null;
    roPile(el);
    // les événements suivants sont écoutés sur l'élément touché lui-même : son texte peut être remplacé pendant le geste (la carte d'à côté), et le
    // téléphone continue d'envoyer le geste à cet élément sorti de la page, sans le faire remonter jusqu'au document
    side.addEventListener('touchstart', e => { if (e.target.closest('.ro-nav')) return; const t = e.touches[0]; t0 = { y: t.clientY, x: t.clientX, s: tx.scrollTop };
      const tg = e.target; tg.addEventListener('touchmove', mv, { passive: false }); tg.addEventListener('touchend', end, { passive: true }); tg.addEventListener('touchcancel', end, { passive: true });
      t0.tg = tg; }, { passive: true });
    // glisser = seulement changer de prière (Ludwig, 6 déc. 2026) ; le plein écran a son bouton
    // carte agrandie : on voit déjà, dessous, la prière suivante (ou précédente) pendant qu'on glisse
    const mv = e => { if (!t0) return; const t = e.touches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y, full = el.classList.contains('ro-full');   // sur le document : le texte touché est remplacé pendant le geste
      if (!t0.h) { if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.3) { t0.h = 1; t0.i0 = roIdx(el); t0.dir = 0; } else return; }
      if (e.cancelable) e.preventDefault();
      if (!full) { tx.style.transition = 'none'; tx.style.transform = 'translateX(' + dx + 'px) rotate(' + dx * .035 + 'deg)'; return; }
      const c = el.querySelector('.ro-card'), d = dx < 0 ? 1 : -1;
      if (d !== t0.dir && roCan(el, d)) { if (!t0.g) t0.g = roGhost(el); roRender(el, t0.i0 + d); t0.dir = d; }
      else if (d !== t0.dir && t0.g && roIdx(el) !== t0.i0) { roRender(el, t0.i0); t0.dir = 0; }
      if (t0.g) { t0.g.style.transform = 'translateX(' + dx + 'px) rotate(' + dx * .035 + 'deg)'; roUnder(c, t0.dir ? Math.min(1, Math.abs(dx) / c.offsetWidth) : 0); }
      else { c.style.transition = 'none'; c.style.transform = 'translateX(' + dx * .3 + 'px)'; } };
    const end = e => { if (!t0) return; const t = e.changedTouches ? e.changedTouches[0] : null, dx = t ? t.clientX - t0.x : 0, full = el.classList.contains('ro-full'), k = t0; t0 = null;
      if (k.tg) { k.tg.removeEventListener('touchmove', mv); k.tg.removeEventListener('touchend', end); k.tg.removeEventListener('touchcancel', end); }
      if (!k.h) return;
      if (!full) { if (Math.abs(dx) > 60 && roCan(el, dx < 0 ? 1 : -1)) { tx.style.transition = ''; tx.style.transform = ''; go(dx < 0 ? 1 : -1); }
        else { tx.style.transition = 'transform .3s'; tx.style.transform = ''; setTimeout(() => { tx.style.transition = ''; }, 320); } return; }
      const c = el.querySelector('.ro-card'), d = dx < 0 ? 1 : -1;
      if (k.g && k.dir === d && Math.abs(dx) > 60) {   // on passe à la carte d'à côté : état remis puis vraie avance (vibration, annonce du mystère)
        if (el.id === 'rosary') RO.i = k.i0; else VX.i = k.i0; const keep = c.style.transform; go(d); c.style.transform = keep; roFly(el, k.g, d, k.g.style.transform); return; }
      if (k.g) { const g = k.g; if (roIdx(el) !== k.i0) roRender(el, k.i0); c.style.transform = ''; if (g.animate) g.animate([{ transform: g.style.transform }, { transform: 'none' }], { duration: 250, easing: 'ease-out' }).onfinish = () => g.remove(); else g.remove(); return; }
      c.style.transition = 'transform .3s'; c.style.transform = ''; setTimeout(() => { c.style.transition = ''; }, 320); };
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-salve-chant]'); if (!b) return;
    store('missel-salve-chant', store('missel-salve-chant') === '1' ? '0' : '1'); roShow(); });
  function roTapText(el, next, flip) {
    const tx = el.querySelector('.ro-text'); let t0 = null;
    tx.addEventListener('pointerdown', e => { t0 = { x: e.clientX, y: e.clientY, s: tx.scrollTop }; });
    tx.addEventListener('pointerup', e => { if (!t0 || e.target.closest('button, a, input, .chant')) { t0 = null; return; }
      if (Math.hypot(e.clientX - t0.x, e.clientY - t0.y) < 10 && Math.abs(tx.scrollTop - t0.s) < 4) { if (flip || el.classList.contains('ro-full')) return; else { const r = tx.getBoundingClientRect(); next(e.clientX < r.left + r.width / 2 ? -1 : 1); } } t0 = null; });   // à droite : suivant, à gauche : précédent (Ludwig, 7 déc. 2026)
  }
  function roBind(el) {
    el.addEventListener('click', e => {
      const sk = e.target.closest('[data-ro-skin]'); if (sk) { const o = roOpt(); o.skin = sk.dataset.roSkin; roSaveOpt(o); el.querySelector('.ro-opts').innerHTML = roOptsHTML(); roShow(); return; }
      const b = e.target.closest('[data-ro], [data-ro-set], [data-ro-pr]');
      if (!b) return;
      e.stopPropagation();
      const a = b.dataset.ro;
      if (a === 'close') roClose();
      else if (a === 'next') roGo(1);
      else if (a === 'prev') roGo(-1);
      else if (a === 'restart') { RO.i = 0; el.querySelector('.ro-opts').hidden = true; roShow(); }
      else if (a === 'full') { roFull(el, !el.classList.contains('ro-full')); RO.fullBefore = null; }
      else if (a === 'opts') optsTg(el.querySelector('.ro-opts'), roOptsHTML);
      else if (a === 'lang' && el.classList.contains('ro-full') && !b.dataset.flip) roFlip(el);
      else if (a === 'lang') { delete b.dataset.flip; const o = roOpt(); o.la = !o.la; roSaveOpt(o); const op = el.querySelector('.ro-opts'); if (!op.hidden) op.innerHTML = roOptsHTML(); roShow(); }
      else if (b.dataset.roSet) { RO.set = b.dataset.roSet; RO.i = 0; roSets(); roShow(); }
      else if (b.dataset.roPr) { const k = b.dataset.roPr; roClose(); setSect('prieres'); setTimeout(() => openLib(k), 60); }
    });
    el.addEventListener('change', e => {
      const c = e.target.closest('[data-ro-opt]'); if (!c) return;
      const o = roOpt(); o[c.dataset.roOpt] = c.checked; roSaveOpt(o);
      el.classList.toggle('ro-night', !!o.night);
      roShow();
    });
    // toucher les grains : grain suivant ; faire tourner le cercle du doigt : un grain par cran
    roTapText(el, d => roGo(d));
    roSwipe(el);
    const stage = el.querySelector('.ro-stage'); let drag = null;
    const ang = ev => { const r = stage.querySelector('svg').getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + (RO_CY + (RO.ty || 0) + 290) * Math.min(r.width / 300, r.height / 230); return Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI; };
    stage.addEventListener('pointerdown', ev => { drag = { a: ang(ev), x: ev.clientX, y: ev.clientY, acc: 0, moved: false }; try { stage.setPointerCapture(ev.pointerId); } catch (e) {} });
    stage.addEventListener('pointermove', ev => {
      if (!drag) return; if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 12) drag.moved = true; if (!drag.moved) return;
      let a = ang(ev), d = a - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360; drag.a = a; drag.acc += d;
      const STEP = 14; // degrés de rotation du doigt pour un grain
      while (drag.acc >= STEP) { drag.acc -= STEP; roGo(1); }   // le doigt tourne comme le chapelet (sens des aiguilles d'une montre) : grain suivant
      while (drag.acc <= -STEP) { drag.acc += STEP; roGo(-1); }
    });
    // toucher à droite : grain suivant ; à gauche : grain précédent (Ludwig, 7 déc. 2026)
    const cote = ev => { const r = stage.getBoundingClientRect(); return ev.clientX < r.left + r.width / 2 ? -1 : 1; };
    stage.addEventListener('pointerup', ev => { if (drag && !drag.moved) roGo(cote(ev)); drag = null; });
    stage.addEventListener('pointercancel', () => { drag = null; });
    document.addEventListener('keydown', e => { if (el.hidden) return; if (e.key === 'Escape') roClose(); else if (e.key === 'ArrowRight' || (e.key === ' ' && !e.target.closest('button'))) { e.preventDefault(); roGo(1); } else if (e.key === 'ArrowLeft') roGo(-1); });
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-ro-open]'); if (!b) return; e.preventDefault(); roOpen(b.dataset.roOpen && b.dataset.roOpen !== '1' ? b.dataset.roOpen : null); });
  // ------------------------------------------------------------------ chemin de croix interactif (même principe que le chapelet)
  // Les 14 stations en cercle (une petite croix chacune), la station en cours en haut ; toucher = station suivante,
  // faire tourner le cercle du doigt = avancer ou revenir. Vibration, écran allumé, affichage de nuit, reprise.
  const VX = { it: null, i: 0, rot: 0 };
  const VX_DEF = { full: true, la: false, stabat: true, vib: true, night: false, ann: true, skin: 'jour' };
  const vxOpt = () => { try { return Object.assign({}, VX_DEF, JSON.parse(store('missel-vx-opt') || '{}')); } catch (e) { return Object.assign({}, VX_DEF); } };
  function vxPos(i) { const gap = 40, a = (90 + gap / 2 + i * (360 - gap) / 13) * Math.PI / 180; return [RO_R * Math.cos(a), RO_CY + RO_R * Math.sin(a), a]; }
  function vxSVG() {
    let h = '<svg class="ro-svg" viewBox="-200 -215 400 420" aria-hidden="true">' + RO_DEFS + '<g class="ro-rot">';
    const pts = []; for (let i = 0; i < 14; i++) pts.push(vxPos(i));
    const by = RO_CY + RO_R;
    h += '<path class="ro-cord vx-path" d="M0 ' + by + ' ' + pts.map(p => 'L' + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ') + ' Z"/>';
    // départ et arrivée en bas : une petite colline (le Calvaire)
    h += '<path class="ro-b vx-hill" data-b="S" d="M-22 ' + (by + 12) + ' Q0 ' + (by - 14) + ' 22 ' + (by + 12) + ' Z"/>';
    pts.forEach((p, i) => { const x = p[0], y = p[1];
      h += '<g class="vx-st" data-b="' + (i + 1) + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')"><circle class="ro-b" r="13"/><path class="vx-cr" d="M-1.6 -8h3.2v4.4h4.4v3.2h-4.4v9.4h-3.2v-9.4h-4.4v-3.2h4.4z"/><text class="vx-num" y="25">' + (i + 1) + '</text></g>'; });
    return h + '</g></svg>';
  }
  function vxOpen(fresh) {
    let el = $('#viacrucis');
    if (!el) {
      el = document.createElement('section'); el.id = 'viacrucis'; el.className = 'rosary vx'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Chemin de croix');
      el.innerHTML = '<div class="ro-head"><button class="ro-x" aria-label="Retour" data-vx="close"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Chemin de croix</h2><button class="ro-gear" data-vx="opts" aria-label="Options du chemin de croix"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg></button></div>' +
        '<div class="ro-main"><div class="ro-stage"><img class="ro-bg" alt="" hidden>' + vxSVG() + '<div class="ro-ctr"><b class="ro-n"></b><span class="ro-sub"></span></div></div>' +
        '<div class="ro-side"><button class="ro-grip" data-vx="full" aria-label="Agrandir le texte en plein écran (ou glisser vers le haut)"><svg viewBox="0 0 22 14" aria-hidden="true"><path d="M3 11l8-7 8 7"/></svg><i></i></button><div class="ro-card"><button type="button" class="cfs ro-fx" data-vx="full" aria-label="Plein écran"><svg class="fx-in" viewBox="0 0 24 24" aria-hidden="true">' + CFS_IN + '</svg><svg class="fx-out" viewBox="0 0 24 24" aria-hidden="true">' + CFS_OUT + '</svg></button><div class="dk-foot ro-cfoot"><button class="dk-arr" data-roc="prev" aria-label="Station précédente">‹</button><span class="dk-n"></span><button class="dk-arr" data-roc="next" aria-label="Station suivante">›</button></div><button type="button" class="cpl cpl-tr ro-tr" data-vx="lang" aria-label="Voir la traduction (latin ou français)"><b class="cpl-l">FR</b></button><div class="ro-text" aria-live="polite"></div></div>' +
        '<div class="ro-nav"><button class="btn" data-vx="prev" aria-label="Station précédente">‹</button><button class="btn primary" data-vx="next">Station suivante ›</button></div>' +
        '<p class="ro-hint">Touchez à droite du cercle pour la station suivante, à gauche pour revenir, ou faites-le tourner du doigt. Bouton « Latin » / « Français » en bas pour l’autre langue.</p></div></div><div class="ro-opts" hidden></div>';
      document.body.appendChild(el); vxBind(el);
    }
    // toujours depuis le début (demande de Ludwig : en quittant le chemin de croix, on ne garde pas la station où l'on était)
    VX.i = 0;
    roReset(el);
    if (VX.it) vxShow(true); // remis à la première page avant l'animation d'ouverture
    el.hidden = false; document.documentElement.classList.add('noscroll'); document.body.classList.add('ro-open');
    el.classList.toggle('ro-night', !!vxOpt().night); slideIn(el);
    roWake(true);
    if (!VX.it) (S.prieres || (S.prieres = getJSON('data/prieres.json'))).then(d => { VX.it = d.flatMap(g => g.items).find(x => x.k === 'cheminacroix'); vxShow(true); });
  }
  function vxClose() { const el = $('#viacrucis'); if (!el) return; voixStop(); VX.i = 0; roReset(el); slideOut(el); document.body.classList.remove('ro-open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll'); roWake(false); }
  function vxShow(first) {
    const el = $('#viacrucis'), o = vxOpt(); roLangBtn(el, o.la);
    if (VP.btn && VP.chain === 'vx') voixStop(); const v = VX.it.vc, n = v.st.length, k = Math.max(0, Math.min(n + 1, VX.i));
    el.querySelectorAll('.vx-st').forEach(g => { const b = +g.dataset.b; g.classList.toggle('on', b === k); g.classList.toggle('done', b < k); });
    el.querySelector('.vx-hill').classList.toggle('on', k === 0 || k === n + 1);
    let target = 0; if (k >= 1 && k <= n) target = -90 - vxPos(k - 1)[2] * 180 / Math.PI;
    while (target - VX.rot > 180) target -= 360; while (target - VX.rot < -180) target += 360; VX.rot = target;
    const g = el.querySelector('.ro-rot'); g.style.transition = first ? 'none' : ''; g.style.transformOrigin = '0px ' + RO_CY + 'px'; g.style.transform = 'rotate(' + VX.rot + 'deg)';
    // les numéros restent droits malgré la rotation du cercle
    el.querySelectorAll('.vx-st').forEach(st => { const i = +st.dataset.b - 1, p = vxPos(i); st.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ') rotate(' + (-VX.rot) + ')'); });
    el.querySelector('.ro-svg').classList.toggle('in-loop', k >= 1 && k <= n);
    roApplySkin(el);
    { const bg = el.querySelector('.ro-bg'); if (k >= 1 && k <= n) { const src = mystSrc('station-' + k); if (bg.getAttribute('src') !== src) bg.src = src; bg.hidden = false; el.style.setProperty('--ro-img', 'url("' + src + '")'); } else { bg.hidden = true; el.style.setProperty('--ro-img', 'url("' + mystSrc('station-' + (k === 0 ? 1 : n)) + '")'); } }   // fond de la carte = image de la station
    el.querySelector('.ro-n').innerHTML = k === 0 || k === n + 1 ? RO_CROSS : k;
    el.querySelector('.ro-sub').textContent = k === 0 ? 'Pour commencer' : k === n + 1 ? 'Pour finir' : 'station sur ' + n;
    const p = a => a.map(x => '<p class="ro-pr">' + esc(x) + '</p>').join(''), la = o.la;
    let t, body;
    if (k === 0) { t = v.intro.t; body = p(la && v.intro.la ? v.intro.la : v.intro.fr) + '<p class="ro-note">' + esc(v.intro.note) + '</p>'; }
    else if (k === n + 1) { t = v.fin.t; body = p(la && v.fin.la ? v.fin.la : v.fin.fr) + '<div class="ro-more"><button data-vx-pr="stabat">Stabat Mater (chant)</button><button data-vx="restart">Recommencer</button></div>'; }
    else { const s = v.st[k - 1];
      t = s.n + '. ' + s.t;
      body = '<p class="ro-note vx-la">' + esc(s.la) + '</p>' +
        '<div class="vx-ador"><p>' + esc(v.adoramus[la ? 0 : 1]) + '</p><p class="vx-gen">On fait la génuflexion.</p></div>' +
        '<div class="ro-myst"><p>' + esc(s.m) + '</p></div>' +
        '<p class="ro-note">Notre Père, Je vous salue Marie, Gloire au Père.</p>' +
        (o.stabat ? '<div class="vx-stabat"><p>' + esc(s.stabat[la ? 0 : 1]) + '</p></div>' : ''); }
    el.querySelector('.ro-text').innerHTML = '<p class="ro-k">' + (k >= 1 && k <= n ? 'Station ' + k + ' sur ' + n : 'Chemin de croix') + '</p><h3 class="ro-t">' + esc(t) + '</h3>' + voixBtn('vc_' + k, { l: la ? 'la' : 'fr', tts: () => ttsDeHTML(body) }) + (o.full || k === 0 || k === n + 1 ? body : '');
    el.classList.toggle('ro-short', !o.full);
    el.querySelector('[data-vx="prev"]').disabled = k === 0;
    const nx = el.querySelector('[data-vx="next"]'); nx.disabled = k === n + 1; rocSync(el, 'vx');
    nx.textContent = k === 0 ? 'Première station ›' : k === n ? 'Prière finale ›' : k === n + 1 ? 'Terminé' : 'Station suivante ›';
  }
  function vxGo(d) {
    const n = VX.it.vc.st.length, j = Math.max(0, Math.min(n + 1, VX.i + d)); if (j === VX.i) return; VX.i = j;
    if (vxOpt().vib) roVib(j === n + 1); vxShow();
    if (d > 0 && j >= 1 && j <= n && vxOpt().ann) { const s = VX.it.vc.st[j - 1]; roIntro($('#viacrucis'), mystSrc('station-' + j), 'Station ' + j + ' sur ' + n, s.t, s.la, ''); }
  }
  function vxOptsHTML() {
    const o = vxOpt(), sw = (k, t, sub) => '<label class="ck"><input type="checkbox" data-vx-opt="' + k + '"' + (o[k] ? ' checked' : '') + '><span>' + t + (sub ? '<small>' + sub + '</small>' : '') + '</span></label>';
    return '<div class="ro-opts-in"><h3>Options du chemin de croix</h3>' +
      sw('full', 'Texte complet', 'Décochez pour n’avoir que le titre de chaque station.') +
      sw('la', 'En latin', '« Adorámus te, Christe » et le Stabat Mater en latin.') +
      sw('stabat', 'Strophe du Stabat Mater', 'Entre les stations.') +
      sw('ann', 'Annonce de chaque station', 'Le vitrail plein écran avec la station, à chaque nouvelle station.') +
      sw('vib', 'Vibration à chaque station', 'Selon le téléphone.') +
      sw('night', 'Affichage de nuit', 'Très sombre.') + roSkinsHTML(o.skin).replace('Style du chapelet', 'Couleur des stations') +
      '<div class="ro-more"><button data-vx="restart">Recommencer au début</button><button class="btn primary" data-vx="opts">Fermer</button></div></div>';
  }
  function vxBind(el) {
    el.addEventListener('click', e => {
      const sk = e.target.closest('[data-ro-skin]'); if (sk) { const o = vxOpt(); o.skin = sk.dataset.roSkin; store('missel-vx-opt', JSON.stringify(o)); el.querySelector('.ro-opts').innerHTML = vxOptsHTML(); vxShow(); return; }
      const b = e.target.closest('[data-vx], [data-vx-pr]'); if (!b) return; e.stopPropagation();
      const a = b.dataset.vx;
      if (a === 'close') vxClose(); else if (a === 'next') vxGo(1); else if (a === 'prev') vxGo(-1);
      else if (a === 'restart') { VX.i = 0; el.querySelector('.ro-opts').hidden = true; vxShow(); }
      else if (a === 'full') roFull(el, !el.classList.contains('ro-full'));
      else if (a === 'opts') optsTg(el.querySelector('.ro-opts'), vxOptsHTML);
      else if (a === 'lang' && !b.dataset.flip) roFlip(el);
      else if (a === 'lang') { delete b.dataset.flip; const o = vxOpt(); o.la = !o.la; store('missel-vx-opt', JSON.stringify(o)); const op = el.querySelector('.ro-opts'); if (!op.hidden) op.innerHTML = vxOptsHTML(); vxShow(); }
      else if (b.dataset.vxPr) { vxClose(); setSect('chants'); setTimeout(() => openLib('stabat'), 60); }
    });
    el.addEventListener('change', e => {
      const c = e.target.closest('[data-vx-opt]'); if (!c) return;
      const o = vxOpt(); o[c.dataset.vxOpt] = c.checked; store('missel-vx-opt', JSON.stringify(o));
      el.classList.toggle('ro-night', !!o.night); vxShow();
    });
    // chemin de croix (Ludwig, 7 déc. 2026) : toucher la carte, petite ou agrandie, la retourne et change la langue ; on avance avec les boutons, le cercle ou en glissant
    roTapText(el, d => vxGo(d), true);
    if (el.querySelector('.ro-side')) roSwipe(el, vxGo);
    const stage = el.querySelector('.ro-stage'); let drag = null;
    const ang = ev => { const r = stage.querySelector('svg').getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * ((RO_CY + 215) / 420); return Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI; };
    stage.addEventListener('pointerdown', ev => { drag = { a: ang(ev), x: ev.clientX, y: ev.clientY, acc: 0, moved: false }; try { stage.setPointerCapture(ev.pointerId); } catch (e) {} });
    stage.addEventListener('pointermove', ev => {
      if (!drag) return; if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) > 12) drag.moved = true; if (!drag.moved) return;
      let a = ang(ev), d = a - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360; drag.a = a; drag.acc += d;
      const STEP = 24; // une station tous les 24° (les stations sont plus espacées que les grains)
      while (drag.acc <= -STEP) { drag.acc += STEP; vxGo(1); }
      while (drag.acc >= STEP) { drag.acc -= STEP; vxGo(-1); }
    });
    // toucher à droite : station suivante ; à gauche : station précédente (Ludwig, 7 déc. 2026)
    const cote = ev => { const r = stage.getBoundingClientRect(); return ev.clientX < r.left + r.width / 2 ? -1 : 1; };
    stage.addEventListener('pointerup', ev => { if (drag && !drag.moved) vxGo(cote(ev)); drag = null; });
    stage.addEventListener('pointercancel', () => { drag = null; });
    document.addEventListener('keydown', e => { if (el.hidden) return; if (e.key === 'Escape') vxClose(); else if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); vxGo(1); } else if (e.key === 'ArrowLeft') vxGo(-1); });
  }

  // ------------------------------------------------------------------ « Mon guide de prière » : questionnaire au premier lancement
  // Quelques questions (prénom facultatif, rapport à la messe traditionnelle, souhaits, moments de prière, langue du texte) ;
  // les réponses restent sur le téléphone (missel-profil) et servent à composer « Mon programme du jour » sur la page Aujourd'hui.
  // les livres des « Lectures de l'année » : [id, titre, auteur, nombre de chapitres, couleur de la couverture, unité, titre court]
  var LV = [
    ['bi', 'La Bible en un an', 'Traduction Crampon', 365, '#7a2f2f', 'Jour', 'La Bible'],
    ['im', 'L’Imitation de Jésus-Christ', 'Thomas a Kempis', 114, '#2f4a6a', 'Chapitre', 'L’Imitation'],
    ['vd', 'Introduction à la vie dévote', 'Saint François de Sales', 121, '#4e6a3a', 'Chapitre', 'La vie dévote'],
  ['cs', 'Le Combat spirituel', 'Laurent Scupoli', 81, '#5a3a5e', 'Chapitre', 'Le Combat spirituel'],
    ['th', 'Histoire d’une âme', 'Sainte Thérèse de l’Enfant-Jésus', 144, '#9a5b6f', 'Lecture', 'Histoire d’une âme'],
    ['ag', 'Les Confessions', 'Saint Augustin', 274, '#6a4a2a', 'Lecture', 'Les Confessions'],
    ['ab', 'L’Abandon à la Providence divine', 'Le P. de Caussade', 125, '#3a5a6a', 'Lecture', 'L’Abandon'],
    ['td', 'Traité de l’amour de Dieu', 'Saint François de Sales', 203, '#7a3a4a', 'Lecture', 'Traité de l’amour de Dieu'],
    ['pc', 'Catéchisme de saint Pie X', 'Saint Pie X', 88, '#8a6a2a', 'Leçon', 'Le Catéchisme'],
    ['st', 'Somme théologique', 'Saint Thomas d’Aquin', 2998, '#3a4a6e', 'Article', 'La Somme'],
  ];
  const QZ = [
    { k: 'nom', type: 'text', t: 'Bienvenue', p: 'Quelques questions pour composer votre guide de prière. Tout reste sur votre téléphone.', q: 'Votre prénom (facultatif)', ph: 'Pour vous saluer' },
    { k: 'niveau', type: 'one', t: 'Vous et la messe traditionnelle', o: [['decouvre', 'Je la découvre'], ['parfois', 'J’y vais de temps en temps'], ['habitue', 'J’y vais régulièrement']] },
    { k: 'buts', type: 'many', t: 'Que souhaitez-vous ?', p: 'Plusieurs choix possibles.', o: [['messe', 'Suivre la messe'], ['comprendre', 'Mieux comprendre la liturgie'], ['quotidien', 'Prier chaque jour'], ['chapelet', 'Dire le chapelet'], ['chants', 'Apprendre les chants'], ['croix', 'Le chemin de croix en Carême']] },
    { k: 'livres', type: 'many', t: 'Quel livre lire ?', p: 'Un chapitre par jour, avec un rappel le soir si ce n’est pas fait. Quand un livre est fini, on vous propose le suivant. Aucun si vous ne le souhaitez pas.', o: LV.map(B => [B[0], B[1] + ' (' + B[2] + ')']) },
    { k: 'moments', type: 'many', t: 'Quand priez-vous ?', p: 'Nous vous proposerons les prières du moment.', o: [['matin', 'Le matin'], ['soir', 'Le soir'], ['repas', 'Aux repas']] },
    { k: 'angelus', type: 'many', t: 'L’Angélus', p: 'On le dit traditionnellement trois fois par jour. Lesquels voulez-vous dire ? Les trois, un seul ou aucun.', o: [['matin', 'Le matin (vers 7 h)'], ['midi', 'À midi'], ['soir', 'Le soir (vers 19 h)']] },
    { k: 'heures', type: 'many', t: 'La liturgie des heures', p: 'Souhaitez-vous prier l’office divin (bréviaire) ? Choisissez les heures que vous voulez dire ; aucune si vous ne le souhaitez pas.', o: [['matines', 'Matines'], ['laudes', 'Laudes (le matin)'], ['prime', 'Prime'], ['tierce', 'Tierce'], ['sexte', 'Sexte (midi)'], ['none', 'None'], ['vepres', 'Vêpres (le soir)'], ['complies', 'Complies (avant de dormir)']] },
    { k: 'texte', type: 'one', t: 'Comment lire les textes ?', o: [['both', 'Latin et français'], ['fr', 'Surtout en français'], ['la', 'En latin']] },
  ];
  // les Angélus choisis (matin, midi, soir) ; anciens profils : « midi » dans les moments = les trois
  const angSet = P => Array.isArray(P && P.angelus) ? P.angelus : ((P && P.moments) || []).includes('midi') ? ['matin', 'midi', 'soir'] : [];
  const profil = () => { try { return JSON.parse(store('missel-profil') || 'null'); } catch (e) { return null; } };
  function qzOpen(fromSettings) {
    if (document.querySelector('.qz')) return;
    const P = Object.assign({ nom: '', niveau: '', buts: [], moments: [], heures: [], texte: store('missel-lang') || 'both' }, profil() || {}); P.livres = myBooks(P).slice();
    P.angelus = angSet(P).slice(); P.moments = P.moments.filter(x => x !== 'midi');
    const el = document.createElement('div'); el.className = 'qz'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="qz-card upd-card"><div class="tour-dots qz-dots" aria-hidden="true">' + QZ.map(() => '<b></b>').concat('<b></b>').join('') + '</div><div class="qz-body"></div>' +
      '<div class="tour-btns"><button class="tour-skip" data-qz="skip">Plus tard</button><button class="tour-prev" data-qz="prev" aria-label="Question précédente">‹</button><button class="upd-ok tour-next" data-qz="next">Suivant</button></div></div>';
    document.body.appendChild(el); document.documentElement.classList.add('noscroll');
    let i = 0;
    const show = () => {
      el.querySelectorAll('.qz-dots b').forEach((b, k) => b.classList.toggle('on', k === i));
      el.querySelector('[data-qz="prev"]').hidden = i === 0;
      el.querySelector('[data-qz="skip"]').hidden = i === QZ.length;
      const nx = el.querySelector('[data-qz="next"]'), body = el.querySelector('.qz-body');
      body.classList.remove('qz-in'); void body.offsetWidth; body.classList.add('qz-in');
      if (i === QZ.length) { nx.textContent = fromSettings ? 'Enregistrer' : 'Commencer'; body.innerHTML = '<h2>' + (P.nom ? esc(P.nom) + ', voici' : 'Voici') + ' votre guide</h2>' + qzPlanHTML(P, true) + '<p class="qz-p">Il apparaît chaque jour sur la page Aujourd’hui. Vous pourrez le changer dans les réglages.</p>'; return; }
      const q = QZ[i]; nx.textContent = 'Suivant';
      let h = '<h2>' + esc(q.t) + '</h2>' + (q.p ? '<p class="qz-p">' + esc(q.p) + '</p>' : '');
      if (q.type === 'text') h += '<label class="qz-lbl">' + esc(q.q) + '<input class="qz-in-t" type="text" autocomplete="given-name" maxlength="30" placeholder="' + esc(q.ph) + '" value="' + esc(P[q.k] || '') + '"></label>';
      else h += '<div class="qz-opts">' + q.o.map(([v, t]) => { const on = q.type === 'one' ? P[q.k] === v : (P[q.k] || []).includes(v); return '<button class="qz-o" data-v="' + v + '" aria-pressed="' + on + '">' + esc(t) + '</button>'; }).join('') + '</div>';
      body.innerHTML = h;
      const inp = body.querySelector('.qz-in-t'); if (inp) { inp.addEventListener('input', () => { P.nom = inp.value.trim(); }); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); i++; show(); } }); }
    };
    const close = save => {
      if (save) { P.at = Date.now();
        if (P.notif) [['angm', 'matin'], ['midi', 'midi'], ['angs', 'soir']].forEach(([k, v]) => { if (P.notif[k]) P.notif[k].on = P.angelus.includes(v); }); if (P.notif) OF_HOURS.forEach(([k]) => { if (P.notif['of_' + k]) P.notif['of_' + k].on = (P.heures || []).includes(k); }); store('missel-profil', JSON.stringify(P)); prayerReminders(P); if (P.texte && P.texte !== (store('missel-lang') || 'both')) setLang(P.texte, true);
        if (P.niveau === 'decouvre' && $('#optRub')) { $('#optRub').checked = true; document.body.classList.remove('no-rub'); store('missel-rub', '1'); } }
      else store('missel-profil-later', String(Date.now()));
      el.classList.add('out'); setTimeout(() => { el.remove(); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll'); if (S.sect === 'accueil') showAccueil(); if (!fromSettings && window.maybeTour) window.maybeTour(); }, 240);
    };
    el.addEventListener('click', e => {
      const o = e.target.closest('.qz-o'); if (o) { const q = QZ[i];
        if (q.type === 'one') { P[q.k] = o.dataset.v; el.querySelectorAll('.qz-o').forEach(b => b.setAttribute('aria-pressed', String(b === o))); setTimeout(() => { i++; show(); }, 220); }
        else { const a = P[q.k] || (P[q.k] = []), k = a.indexOf(o.dataset.v); if (k < 0) a.push(o.dataset.v); else a.splice(k, 1); o.setAttribute('aria-pressed', String(k < 0)); }
        return; }
      const b = e.target.closest('[data-qz]'); if (!b) return;
      if (b.dataset.qz === 'next') { if (i === QZ.length) close(true); else { i++; show(); } }
      else if (b.dataset.qz === 'prev') { i = Math.max(0, i - 1); show(); }
      else close(false);
    });
    show();
  }
  // le programme du jour, composé avec les réponses ; chaque élément : [titre, sous-titre, action, créneaux en minutes [[de, à]…]]
  // (demande de Ludwig, 5 déc. 2026) : la prière du moment est mise en valeur (« En ce moment ») ; la messe seulement si une de
  // « Lire l'évangile du jour » ; chemin de croix les vendredis et en Carême ;
  // l'Angélus trois fois (matin, midi, soir) ; les heures de l'office choisies dans le questionnaire ; plus de guide ici (il est dans les réglages)
  function qzPlan(P, d = new Date()) {
    const b = P.buts || [], m = P.moments || [], it = [];
    const pasc = (() => { try { return !!Calendar1962.computeDay(d).paschal; } catch (e) { return false; } })();
    const ang = pasc ? 'Regina cæli (temps pascal)' : 'L’Angélus';
    const hm = t => { const [h, mi] = t.split(':').map(Number); return h * 60 + mi; };
    if (m.includes('matin')) it.push(['Le matin', 'Prière du matin et offrande de la journée', 'prieres|matin', [[240, 450]]]);
    const A = angSet(P);
    if (A.includes('matin')) it.push(['L’Angélus du matin', ang + ' · vers 7 h', 'prieres|angelus', [[420, 570]]]);
    if (A.includes('midi')) it.push(['L’Angélus de midi', ang, 'prieres|angelus', [[690, 780]]]);
    if (m.includes('repas')) it.push(['Aux repas', 'Bénédicité et grâces', 'prieres|benedicite', [[780, 810], [1170, 1230]]]);
    it.push(['L’évangile du jour', 'Lire l’épître et l’évangile de la messe du jour', 'ev', [[540, 1080]]]);
    const vc = vcSuggest(d); if (vc) it.push(['Le chemin de croix', vc === 'Vendredi' ? 'Le vendredi, en union avec la Passion' : vc, 'vc', [[840, 960]]]);
    if (b.includes('chapelet')) it.push(['Le chapelet', 'Une dizaine ou un chapelet entier, avec les mystères du jour', 'ro', [[1020, 1170]]]);
    if (A.includes('soir')) it.push(['L’Angélus du soir', ang + ' · vers 19 h', 'prieres|angelus', [[1110, 1200]]]);
    if (m.includes('soir')) it.push(['Le soir', 'Prière du soir et confiance à la Vierge', 'prieres|soir', [[1230, 1440], [0, 120]]]);
    // l'examen de conscience : chaque soir, pour tous (même sans avoir choisi « le soir »)
    it.push(['Examen de conscience', 'Chaque soir, quelques minutes devant Dieu', 'prieres|examen', [[1260, 1440]]]);
    // les heures de l'office choisies dans le questionnaire, à leur place dans la journée
    const OFW = { matines: [[0, 300]], laudes: [[300, 480]], prime: [[480, 540]], tierce: [[540, 720]], sexte: [[720, 840]], none: [[840, 1020]], vepres: [[1020, 1200]], complies: [[1200, 1440]] };
    (P.heures || []).forEach(k => { const h = OF_HOURS.find(x => x[0] === k); if (h) it.push([h[1], 'Liturgie des heures', 'of|' + k, OFW[k]]); });
    // la neuvaine (souhait « La neuvaine du moment ») : celle commencée, sinon celle du moment (demande de Ludwig)
    if (b.includes('neuvaine')) { const act = nvActive(d), L = act.map(([n, , j]) => [n, j]).concat(nvMoment(d).filter(([n]) => !act.some(a => a[0] === n)));
      for (const [n, j] of L) it.push(['La neuvaine', n.t.replace(/^Neuvaine /, '') + ' · jour ' + j + ' sur 9', 'nv|' + n.k, [[1080, 1260]]]); }
    // les livres choisis (Lectures de l'année) ; « bi » et « im » gardent leurs anciennes clés (cases cochées déjà enregistrées)
    myBooks(P).forEach(id => { const B = lvBook(id); it.push([B[1], lvLabel(id, lvToday(id)), id === 'bi' || id === 'im' ? id : 'lv|' + id, null]); });
    if (b.includes('chants')) it.push(['Un chant', 'Apprendre un chant du moment, avec sa partition', 'chants', null]);
    if (b.includes('quotidien') && !m.length) it.push(['Chaque jour', 'Ma journée de prière', 'jour', null]);
    // dans l'ordre de la journée (les éléments sans heure à la fin)
    const st = x => x[3] ? Math.min(...x[3].map(w => w[0] < 200 && x[3].length > 1 ? 1e4 : w[0])) : 2e4;
    return it.sort((x, y) => st(x) - st(y));
  }
  // l'élément du moment : celui dont le créneau contient l'heure (le plus précis s'il y en a plusieurs) ; sinon le prochain
  function qzNow(it, d = new Date()) {
    const n = d.getHours() * 60 + d.getMinutes();
    let cur = -1, best = 1e9;
    it.forEach((x, i) => (x[3] || []).forEach(([f, t]) => { if (n >= f && n < t && t - f < best) { best = t - f; cur = i; } }));
    if (cur >= 0) return [cur, 'En ce moment'];
    let nx = -1, soon = 1e9;
    it.forEach((x, i) => (x[3] || []).forEach(([f]) => { if (f > n && f - n < soon) { soon = f - n; nx = i; } }));
    return nx >= 0 ? [nx, 'Ensuite'] : [-1, ''];
  }
  function qzPlanHTML(P, preview) {
    const it = qzPlan(P);
    if (!it.length) return '<p class="qz-p">Choisissez au moins un souhait ou un moment pour composer votre programme.</p>';
    const [cur, lab] = preview ? [-1, ''] : qzNow(it);
    // programme compact (demande de Ludwig : « il prend toute la place ») : une ligne par prière, le détail seulement pour celle du moment,
    // et seulement 4 lignes à partir du moment présent ; « Tout le programme » montre le reste (choix gardé dans missel-plan-all)
    const st = Math.max(0, Math.min(cur < 0 ? 0 : cur, it.length - 4)), more = i => !preview && (i < st || i >= st + 4);
    const all = store('missel-plan-all') === '1', nMore = it.filter((_, i) => more(i)).length;
    return '<ul class="hm-obl qz-plan' + (preview ? '' : ' dn-l qz-c' + (all ? ' all' : '')) + '">' + it.map(([k, s, a], i) => '<li class="' + (i === cur ? 'qz-now' + (lab === 'Ensuite' ? ' qz-next' : '') : '') + (more(i) ? ' qz-more' : '') + (!preview && dnHas(dnKey(it[i])) ? ' dn-on' : '') + '">' +
      (preview ? '<b>' + esc(k) + '</b><span>' + esc(s) + '</span>' : '<button class="qz-go" data-qz-go="' + a + '">' + (i === cur ? '<em class="qz-badge">' + lab + '</em>' : '') + '<b>' + esc(k) + '</b><span>' + esc(s) + '</span></button>' + dnCk(dnKey(it[i]), k)) + '</li>').join('') + '</ul>' +
      (nMore ? '<button class="qz-all" data-plan-all="1" aria-expanded="' + all + '">' + (all ? 'Réduire' : 'Tout le programme (' + it.length + ')') + '</button>' : '');
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-plan-all]'); if (!b) return; const ul = b.previousElementSibling, on = !ul.classList.contains('all');
    store('missel-plan-all', on ? '1' : '0'); b.setAttribute('aria-expanded', on);
    b.textContent = on ? 'Réduire' : 'Tout le programme (' + ul.children.length + ')';
    // glissement doux en ouvrant et en fermant (demande de Ludwig : jamais de changement sans animation)
    const calm = document.body.classList.contains('eco') || matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calm || !ul.animate) { ul.classList.toggle('all', on); return; }
    if (ul._an) { ul._an.cancel(); ul._an = null; }
    const h0 = ul.offsetHeight; ul.classList.add('all'); const hAll = ul.offsetHeight; ul.classList.remove('all'); const hMin = ul.offsetHeight; ul.classList.add('all');
    const extra = [...ul.querySelectorAll('li.qz-more')], ease = 'cubic-bezier(.3,.7,.2,1)', T = 420;
    ul.style.overflow = 'hidden';
    const an = ul._an = ul.animate([{ height: h0 + 'px' }, { height: (on ? hAll : hMin) + 'px' }], { duration: T, easing: ease });
    extra.forEach((li, i) => li.animate(on ? [{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }] : [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }],
      { duration: on ? 300 : 220, delay: on ? 60 + i * 35 : 0, easing: ease, fill: 'both' }));
    an.onfinish = () => { ul._an = null; ul.style.overflow = ''; ul.classList.toggle('all', on); extra.forEach(li => li.getAnimations().forEach(x => x.cancel())); };
  });
  // ------------------------------------------------------------------ prières faites et couronnes (demande de Ludwig, 5 déc. 2026)
  // Une case à cocher sur chaque élément du programme du jour et sur l'épître et l'évangile ; tout reste sur le téléphone
  // (localStorage « missel-done » : { 'AAAA-MM-JJ': [clés faites] }, « * » = programme complet ce jour-là).
  const DN_K = 'missel-done';
  const dnAll = () => { try { return JSON.parse(store(DN_K) || '{}') || {}; } catch (e) { return {}; } };
  const dnHas = (key, d = new Date()) => (dnAll()[iso(d)] || []).includes(key);
  const dnKey = it => it[2] === 'prieres|angelus' ? 'ang|' + it[0] : it[2];
  const dnCk = (key, label, d) => { const on = dnHas(key, d || new Date());
    return '<button type="button" class="dn-ck' + (on ? ' on' : '') + '" data-done="' + esc(key) + '"' + (d ? ' data-done-d="' + iso(d) + '"' : '') + ' aria-pressed="' + on + '" aria-label="' + esc(label) + (on ? ' : fait' : ' : à faire') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></button>'; };
  function dnStats(A = dnAll()) {
    const s = { total: 0, ev: 0, ep: 0, ang: 0, ro: 0, of: 0, vc: 0, ex: 0, messe: 0, full: 0, days: 0, streak: 0, best: 0, qz: 0, qzf: 0, qzp: 0, wk: 0 };
    try { const Q = JSON.parse(store('missel-cq') || '{}') || {}; Object.keys(Q).forEach(k => { if (k.startsWith('qz-')) { s.qz += (Q[k].p || []).length; if (Q[k].f) { if (/^qz-pcc?-/.test(k)) s.qzp++; else s.qzf++; } } }); } catch (e) {}
    const days = Object.keys(A).filter(k => (A[k] || []).some(x => x !== '*')).sort();
    s.days = days.length;
    days.forEach(k => A[k].forEach(x => { if (x === '*') { s.full++; return; } s.total++;
      if (x === 'ev') s.ev++; else if (x === 'ep') s.ep++; else if (x.startsWith('ang|')) s.ang++; else if (x === 'ro') s.ro++; else if (x.startsWith('of|')) s.of++;
      else if (x === 'vc') s.vc++; else if (x === 'prieres|examen') s.ex++; else if (x === 'messe') s.messe++; }));
    // séries : jours de suite avec au moins une prière cochée (la meilleure reste acquise)
    let run = 0, prev = null;
    days.forEach(k => { const t = new Date(k + 'T12:00:00'); run = prev && Math.round((t - prev) / 864e5) === 1 ? run + 1 : 1; prev = t; s.best = Math.max(s.best, run); if (run % 7 === 0) s.wk++; });
    const td = new Date(), y = new Date(td); y.setDate(y.getDate() - 1);
    s.streak = prev && (iso(prev) === iso(td) || iso(prev) === iso(y)) ? run : 0;
    return s;
  }
  // [id, icône, titre, description, valeur, objectif]
  const DN_ACH = [
    ['first', '✦', 'Premier pas', 'Cocher une première prière', s => s.total, 1],
    ['ev1', '✠', 'À l’écoute de la Parole', 'Lire l’évangile du jour', s => s.ev, 1],
    ['ev7', '✠', 'Disciple', 'Lire 7 évangiles du jour', s => s.ev, 7],
    ['ev30', '✠', 'Nourri de la Parole', 'Lire 30 évangiles du jour', s => s.ev, 30],
    ['ep7', '✎', 'Avec les Apôtres', 'Lire 7 épîtres du jour', s => s.ep, 7],
    ['plan1', '✺', 'Journée offerte', 'Faire tout son programme du jour', s => s.full, 1],
    ['plan7', '✺', 'Semaine offerte', 'Faire tout son programme 7 jours', s => s.full, 7],
    ['st3', '✧', 'Persévérance', 'Prier 3 jours de suite', s => s.best, 3],
    ['st7', '✧', 'Une semaine avec Dieu', 'Prier 7 jours de suite', s => s.best, 7],
    ['st30', '✧', 'Un mois de fidélité', 'Prier 30 jours de suite', s => s.best, 30],
    ['st100', '✧', 'Cent jours', 'Prier 100 jours de suite', s => s.best, 100],
    ['ang21', '❀', 'Ami de l’Angélus', 'Dire 21 Angélus', s => s.ang, 21],
    ['ro10', '✿', 'Couronne de roses', 'Prier 10 chapelets', s => s.ro, 10],
    ['of20', '♫', 'Louange des heures', 'Prier 20 heures de l’office', s => s.of, 20],
    ['vc1', '✠', 'Sur le chemin du Calvaire', 'Faire un chemin de croix', s => s.vc, 1],
    ['ex7', '☾', 'Cœur éclairé', 'Faire 7 examens de conscience', s => s.ex, 7],
    ['m4', '✠', 'Au pied de l’autel', 'Préparer 4 messes avec le Propre', s => s.messe, 4],
    ['t100', '★', 'Cent prières', 'Cocher 100 prières', s => s.total, 100],
    ['t365', '★', 'Une année de prière', 'Cocher 365 prières', s => s.total, 365],
    ['qz1', '✎', 'Premier quiz', 'Terminer un quiz de la Catéchèse', s => s.qzf, 1],
    ['qz3', '✎', 'Bon élève', 'Terminer les trois quiz de la Catéchèse', s => s.qzf, 3],
    ['qzp', '✎', 'Fidèle au catéchisme', 'Terminer dix quiz du catéchisme de saint Pie X', s => s.qzp, 10],
    ['qzall', '✎', 'Bien instruit', 'Réussir toutes les questions des quiz de la Catéchèse', s => s.qz, 24]];  // 24 = nombre de questions de CZ (à changer si on en ajoute)
  const DN_LV = [[0, 'Catéchumène'], [10, 'Novice'], [30, 'Fidèle'], [60, 'Fervent'], [110, 'Pieux'], [180, 'Dévot'], [300, 'Zélé'], [480, 'Contemplatif'], [750, 'Pilier de prière'], [1100, 'Âme d’oraison']];
  // ------------------------------------------------------------------ les couronnes (demande de Ludwig, 6 déc. 2026) : tout ce qu'on fait en rapporte
  // 1 par prière cochée ; 1 par bonne réponse aux quiz (chaque jour où l'on refait un quiz, son meilleur score du jour compte : missel-cq-log
  // { 'AAAA-MM-JJ': { rubrique: bonnes réponses } }) ; 1 par chapitre ou leçon lu dans les livres ; régularité : 1 par jour de prière,
  // 2 de plus par programme complet, 5 par semaine de suite ; 10 par haut fait. On ne dépense rien : passer un seuil débloque des ornements.
  const DN_LOG = 'missel-cq-log';
  const dnLog = () => { try { return JSON.parse(store(DN_LOG) || '{}') || {}; } catch (e) { return {}; } };
  function dnLogQuiz(g, ok) { const L = dnLog(), d = iso(new Date()); L[d] = L[d] || {}; L[d][g] = Math.max(L[d][g] || 0, ok); store(DN_LOG, JSON.stringify(L)); }
  function dnCrowns(s = dnStats()) {
    let qz = 0; if (store(DN_LOG) == null && s.qz) store(DN_LOG, JSON.stringify({ '0000-00-00': { avant: s.qz } })); const L = dnLog(); Object.values(L).forEach(o => Object.values(o || {}).forEach(n => { qz += +n || 0; }));
    let lu = 0; LV.forEach(B => { try { lu += (lvGet(B[0]).lu || []).length; } catch (e) {} });
    const reg = s.days + 2 * s.full + 5 * s.wk, ach = 10 * dnGot(s).length;
    return { n: s.total + qz + lu + reg + ach, pr: s.total, qz, lu, reg, ach };
  }
  // ce que les couronnes débloquent : seulement des ornements (jamais une prière ni un texte) — choix gardés dans missel-deco
  // [id, seuil, titre, description, [[valeur, libellé]]] ; la première valeur est celle de départ
  const DECO = [
    ['parch', 20, 'Parchemins du lecteur', 'Changez la couleur des pages des livres.', [['', 'Ordinaire'], ['velin', 'Vélin'], ['rose', 'Ivoire rosé'], ['gris', 'Pierre']]],
    ['ruban', 50, 'Couleur du signet', 'Le ruban qui marque la page dans les livres.', [['', 'Celle du livre'], ['#9a2a2a', 'Rouge'], ['#2f5a9a', 'Bleu marial'], ['#3a6a3a', 'Vert'], ['#5a3a7a', 'Violet'], ['#a8842c', 'Or']]],
    ['lettrine', 90, 'Lettrines enluminées', 'La première lettre de chaque chapitre, dorée sur fond de couleur, comme dans les manuscrits.', [['', 'Simples'], ['1', 'Enluminées']]],
    ['orn', 150, 'Ornements des pages', 'Le petit ornement sous le titre de chaque chapitre.', [['', '❦'], ['✠', '✠'], ['✿', '✿'], ['☙', '☙'], ['⁂', '⁂']]],
    ['nuit', 220, 'Parchemin bleu nuit', 'Des pages bleu nuit et une écriture claire, douces pour lire le soir.', [['', 'Non'], ['1', 'Oui']]],
    ['sceau', 320, 'Sceau d’or', 'Le sceau « J’ai lu » en cire dorée.', [['', 'Cire du livre'], ['1', 'Cire dorée']]],
    // options avec un 3e élément = seuil propre à cette option (débloquées une à une)
    ['icone', 0, 'Icône de l’appli', 'L’icône sur l’écran d’accueil du téléphone (dans l’application des stores).', ICONS.map(k => [k, ICON_NAMES[k], ICON_COST[k] || 0])],
    ['fond', 40, 'Fonds d’écran vitraux', 'Un autre vitrail en haut du fond de l’appli.', [['', 'Vitrail', 0], ['joyeux-1', 'Annonciation', 40], ['joyeux-3', 'Nativité', 80], ['glorieux-1', 'Résurrection', 140], ['glorieux-3', 'Pentecôte', 200], ['glorieux-5', 'Couronnement de Marie', 280]]],
    ['photo', WP_COST, 'Votre photo en fond d’écran', 'Une image de votre téléphone en fond de l’appli. Elle reste seulement sur ce téléphone.', []],
    ['couleur', 30, 'Couleur de l’appli', 'La couleur des boutons et des onglets. Par défaut, elle suit la couleur liturgique du jour.', [['', 'Couleur du jour', 0], ['bleu', 'Bleu marial', 30], ['rouge', 'Rouge', 60], ['vert', 'Vert', 90], ['or', 'Or', 120], ['violet', 'Violet', 150], ['rose', 'Rose', 180]]],
  ];
  const ACC_COL = { bleu: ['#2f5a9a', '#8fb0ea'], rouge: ['#b0201f', '#e0675e'], vert: ['#2f7a4b', '#6cc08c'], or: ['#9a7424', '#d8b45e'], violet: ['#6a3d8f', '#b494d6'], rose: ['#b94c78', '#eb9dbd'] };
  DECO.push(
    ['coins', 70, 'Coins enluminés', 'Des ornements dorés aux quatre coins de la carte du jour.', [['', 'Sans'], ['1', 'Avec']]],
    ['chapelet', 0, 'Grains du chapelet', 'De nouveaux grains pour le chapelet et le chemin de croix.', RO_SKINS.filter(x => RO_COST[x[0]]).map(x => [x[0], x[1], RO_COST[x[0]]])],
    ['cloche', 40, 'Son des notifications', 'Une cloche pour les rappels de prière (dans l’application des stores). Touchez pour écouter.', [['', 'Son du téléphone', 0], ['cloche', 'Cloche', 40], ['clochette', 'Clochette d’autel', 90], ['angelus', 'Angélus (trois coups)', 150], ['carillon', 'Carillon', 230]]],
    ['vitsaint', 100, 'Vitrail du jour', 'Un petit vitrail sur la carte du jour, avec le symbole de la fête : palme des martyrs, lys des vierges, mitre des évêques, livre des docteurs, clés des apôtres, couronne de Marie, chrisme du Christ.', [['', 'Sans'], ['1', 'Avec']]],
    ['titre', 0, 'Titre auprès de vos amis', 'Le titre que vos amis voient à côté de votre prénom : votre niveau ou un haut fait obtenu.', []],
    ['messe', 140, 'Signet et sceau de la messe', 'Un ruban de soie et un sceau de cire sur les cartes de la messe.', [['', 'Sans'], ['#9a2a2a', 'Ruban rouge'], ['#a8842c', 'Ruban d’or'], ['#2f5a9a', 'Ruban bleu'], ['#3a6a3a', 'Ruban vert'], ['#5a3a7a', 'Ruban violet']]]);
  function titreOpts() { const s = dnStats(), lv = dnLevel(dnCrowns(s).n), got = new Set(dnGot(s));
    return [['', 'Mon niveau (' + lv.name + ')']].concat(DN_LV.slice(0, lv.i).map(x => [x[1], x[1]]), DN_ACH.filter(a => got.has(a[0])).map(a => [a[2], a[2]])); }
  function myTitre() { const v = decoAll().titre || '', o = titreOpts(); return o.some(x => x[0] === v) && v ? v : dnLevel(dnCrowns().n).name; }
  // couleur, coins, vitrail, signet de la messe : appliqués à toute l'appli
  function applyLook() { let c = 0; try { c = dnCrowns().n; } catch (e) { return; } const dk = id => deco(id, c), R = document.documentElement, B = document.body;
    const col = ACC_COL[dk('couleur')]; R.classList.toggle('acc-custom', !!col); if (col) { R.style.setProperty('--accl', col[0]); R.style.setProperty('--accd', col[1]); }
    B.classList.toggle('hm-coins', !!dk('coins')); B.classList.toggle('has-vitsaint', !!dk('vitsaint'));
    const mr = dk('messe'); B.classList.toggle('mc-rib', !!mr); if (mr) R.style.setProperty('--mcrib', mr); }
  const decoOpt = (u, o) => o[2] || 0;
  function decoCur(id) { if (id === 'chapelet') return roOpt().skin || 'jour'; if (id === 'icone') return ICONS.includes(store('missel-icon')) ? store('missel-icon') : 'classique'; return decoAll()[id] || ''; }
  function applyVit() { let c = 0; try { c = dnCrowns().n; } catch (e) {} const v = decoAll().fond || '', u = DECO.find(x => x[0] === 'fond'), o = u[4].find(x => x[0] === v);
    if (v && o && c >= o[2]) document.documentElement.style.setProperty('--vit', 'url("' + mystSrc(v) + '")'); else document.documentElement.style.removeProperty('--vit'); }
  const decoAll = () => { try { return JSON.parse(store('missel-deco') || '{}') || {}; } catch (e) { return {}; } };
  function deco(id, c) { const u = DECO.find(x => x[0] === id); if ((c === undefined ? dnCrowns().n : c) < u[1]) return ''; const v = decoAll()[id] || ''; return u[4].some(o => o[0] === v) ? v : ''; }
  // après une action : haut fait, ornement débloqué ou nouveau niveau → petit écran
  function dnAfter(before, delay = 350, c0 = dnCrowns(before).n) {
    if (deoGratias.t && Date.now() - deoGratias.t < 2600) delay = Math.max(delay, 2900 - (Date.now() - deoGratias.t));   // après le grand « Deo gratias »
    const s = dnStats(), c = dnCrowns(s).n, got0 = new Set(dnGot(before)), lv0 = dnLevel(c0).i, lv = dnLevel(c).i;
    const fresh = DN_ACH.filter(a => a[4](s) >= a[5] && !got0.has(a[0])), un = [];
    DECO.forEach(u => { if (u[1] > 0 && c0 < u[1] && c >= u[1]) un.push([u[0], 0, u[2], u[3]]); u[4].forEach(o => { const t = decoOpt(u, o); if (t > u[1] && c0 < t && c >= t) un.push([u[0], t, u[2] + ' : ' + o[1], u[0] === 'icone' ? 'Une nouvelle icône pour l’appli.' : 'Un nouveau fond d’écran.']); }); });
    dnBarUpd(); showIcon(); applyWallpaper(); applyLook(); if ($('#trophees') && !$('#trophees').hidden) dnShow();
    if (fresh.length) setTimeout(() => dnPop(fresh[0], s), delay);
    else if (un.length) setTimeout(() => dnPop(null, s, un[0]), delay);
    else if (lv > lv0) setTimeout(() => dnPop(null, s), delay);
    return c - c0;
  }
  function dnLevel(n) { let i = 0; DN_LV.forEach(([t], j) => { if (n >= t) i = j; });
    const nx = DN_LV[i + 1]; return { i, name: DN_LV[i][1], next: nx ? nx[1] : '', from: DN_LV[i][0], to: nx ? nx[0] : DN_LV[i][0], pct: nx ? Math.round(100 * (n - DN_LV[i][0]) / (nx[0] - DN_LV[i][0])) : 100 }; }
  const dnGot = s => DN_ACH.filter(a => a[4](s) >= a[5]).map(a => a[0]);
  applyVit(); showIcon(); applyWallpaper(); applyLook();   // maintenant que les couronnes peuvent se compter
  // programme du jour : combien sont faits
  function dnToday() { const P = profil(); if (!P) return null; const it = qzPlan(P); if (!it.length) return null;
    const k = new Set(dnAll()[iso(new Date())] || []); const n = it.filter(x => k.has(dnKey(x))).length; return { n, t: it.length }; }
  // petit « Deo gratias » qui monte de la bougie, avec la couronne gagnée (Ludwig, 6 déc. 2026)
  function deoPop(b) { const r = b.getBoundingClientRect(), t = document.createElement('div'); t.className = 'deo-pop'; t.setAttribute('aria-hidden', 'true');
    t.innerHTML = '<b>Deo gratias</b><span><svg viewBox="0 0 24 16"><path d="M2 14h20L20 4l-5 5-3-7-3 7-5-5z"/></svg>+ 1</span>'; t.style.left = (r.left + r.width / 2) + 'px'; t.style.top = r.top + 'px';
    document.body.appendChild(t); setTimeout(() => t.remove(), document.body.classList.contains('eco') ? 1600 : 2000); }
  function dnToggle(key, d = new Date()) {
    const A = dnAll(), k = iso(d), before = dnStats(A);
    const l = new Set(A[k] || []); const on = !l.has(key); on ? l.add(key) : l.delete(key);
    // programme complet ce jour-là ?
    if (k === iso(new Date())) { const P = profil(), it = P ? qzPlan(P) : []; l.delete('*'); if (it.length && it.every(x => l.has(dnKey(x)))) l.add('*'); }
    if (l.size) A[k] = [...l]; else delete A[k];
    store(DN_K, JSON.stringify(A));
    document.querySelectorAll('[data-done="' + key.replace(/"/g, '\\"') + '"]').forEach(b => { if ((b.dataset.doneD || iso(new Date())) !== k) return;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/ : (fait|à faire)$/, on ? ' : fait' : ' : à faire'));
      if (on) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (b.classList.contains('pr-candle')) deoGratias(b.dataset.dgS || '', b.dataset.dgK || 'Prière faite'); } const li = b.closest('li'); if (li) li.classList.toggle('dn-on', on); });
    if (on && navigator.vibrate) try { navigator.vibrate(12); } catch (e) {}
    if (on) dnAfter(before); else { dnBarUpd(); if ($('#trophees') && !$('#trophees').hidden) dnShow(); }
  }
  function dnBarHTML() { const t = dnToday(), s = dnStats(), c = dnCrowns(s).n, lv = dnLevel(c);
    return '<button type="button" class="dn-bar" data-dn-open="1" aria-label="Mes couronnes">' +
      '<span class="dn-bar-t"><b>' + (t ? t.n + '/' + t.t + ' aujourd’hui' : c + ' couronne' + (c > 1 ? 's' : '')) + '</b><span>' + esc(lv.name) + (t ? ' · ' + c + ' couronne' + (c > 1 ? 's' : '') : '') + (s.streak > 1 ? ' · ' + s.streak + ' jours de suite' : '') + ' ›</span></span>' +
      '<span class="dn-prog"><i style="width:' + (t ? Math.round(100 * t.n / t.t) : lv.pct) + '%"></i></span></button>'; }
  function dnBarUpd() { document.querySelectorAll('.dn-bar').forEach(b => { b.outerHTML = dnBarHTML(); }); }
  // petit écran quand un haut fait est obtenu (ou un nouveau niveau)
  function dnPop(a, s, u) {
    if (document.querySelector('.dn-scrim')) return;
    const c = dnCrowns(s).n, lv = dnLevel(c), el = document.createElement('div'); el.className = 'sugg-scrim dn-scrim'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="sugg upd-card dn-card"><div class="dn-rays" aria-hidden="true"></div><div class="dn-big">' + (a ? a[1] : u ? '❦' : '✦') + '</div>' +
      '<p class="dn-k">' + (a ? 'Haut fait · + 10 couronnes' : u ? 'Débloqué avec vos couronnes' : 'Nouveau niveau') + '</p><p class="sugg-t">' + esc(a ? a[2] : u ? u[2] : lv.name) + '</p><p class="sugg-p">' + esc(a ? a[3] + '.' : u ? u[3] + ' Choisissez-le dans « Mes couronnes ».' : 'Vous avez ' + c + ' couronnes. Continuez : « Priez sans cesse » (1 Th 5, 17).') + '</p>' +
      '<div class="dn-lv"><span>' + esc(lv.name) + '</span><span class="dn-prog"><i style="width:' + lv.pct + '%"></i></span><small>' + (lv.next ? c + ' / ' + lv.to + ' couronnes vers « ' + esc(lv.next) + ' »' : 'Niveau le plus haut') + '</small></div>' +
      '<div class="sugg-b"><button data-dnp="no">Continuer</button><button class="upd-ok" data-dnp="all">Mes couronnes</button></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-dnp]') || (e.target === el ? { dataset: { dnp: 'no' } } : null); if (!b) return;
      el.classList.add('out'); setTimeout(() => el.remove(), 300); if (b.dataset.dnp === 'all') dnOpen(); });
  }
  function dnShow() {
    const el = $('#trophees'); if (!el) return;
    const s = dnStats(), C = dnCrowns(s), c = C.n, lv = dnLevel(c), t = dnToday(), got = new Set(dnGot(s)), D = decoAll();
    el.querySelector('.dn-in').innerHTML =
      '<div class="dn-head"><div class="dn-big">' + c + '<small> couronne' + (c > 1 ? 's' : '') + '</small></div><div><p class="dn-k">Niveau ' + (lv.i + 1) + '</p><p class="dn-lvn">' + esc(lv.name) + '</p></div></div>' +
      '<div class="dn-lv"><span class="dn-prog"><i style="width:' + lv.pct + '%"></i></span><small>' + (lv.next ? c + ' / ' + lv.to + ' couronnes vers « ' + esc(lv.next) + ' »' : c + ' couronnes · niveau le plus haut') + '</small></div>' +
      '<div class="dn-nums"><div><b>' + (t ? t.n + '/' + t.t : '–') + '</b><span>aujourd’hui</span></div><div><b>' + s.streak + '</b><span>jours de suite</span></div><div><b>' + s.best + '</b><span>meilleure série</span></div><div><b>' + s.total + '</b><span>prières</span></div></div>' +
      '<p class="dn-k dn-sec">D’où viennent vos couronnes</p><ul class="dn-src">' + [['Prières cochées', C.pr], ['Quiz et exercices de chant', C.qz], ['Chapitres et leçons lus', C.lu], ['Régularité', C.reg], ['Hauts faits (' + DN_ACH.filter(a => got.has(a[0])).length + ' sur ' + DN_ACH.length + ')', C.ach]].map(([k, v]) => '<li><span>' + k + '</span><b>' + v + '</b></li>').join('') + '</ul>' +
      '<p class="dn-k dn-sec">Ce que vos couronnes débloquent</p><ul class="dn-deco">' + DECO.map(u => { if (u[0] === 'titre') u = u.slice(0, 4).concat([titreOpts()]); const ok = c >= u[1], v = D[u[0]] || '';
        const cur = decoCur(u[0]), lock = '<svg class="dn-lock" viewBox="0 0 16 18" aria-hidden="true"><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M5 8V5a3 3 0 016 0v3"/></svg>';
        return '<li class="' + (ok ? 'ok' : '') + '"><b>' + esc(u[2]) + '</b><span>' + esc(u[3]) + '</span>' + (ok ? (u[0] === 'photo' ? '<div class="dn-ch"><button data-deco="photo|1">' + (store(WP_KEY) ? 'Changer la photo' : 'Choisir une photo') + '</button></div>' : '<div class="dn-ch' + (u[0] === 'icone' ? ' dn-ic-ch' : '') + '">' + u[4].map(o => { const [x, l] = o, t = decoOpt(u, o), op = c >= t;
          return '<button data-deco="' + u[0] + '|' + esc(x) + '" aria-pressed="' + (op && (x === cur || (!u[4].some(q => q[0] === cur) && x === ''))) + '"' + (op ? '' : ' disabled aria-label="' + esc(l) + ' : ' + t + ' couronnes"') + (u[0] === 'ruban' && x ? ' style="--sw:' + x + '"' : u[0] === 'couleur' && x ? ' style="--sw:' + ACC_COL[x][0] + '"' : '') + '>' + (u[0] === 'icone' ? '<img src="icons/alt/' + x + '-180.png" alt="" loading="lazy">' : '') + '<span>' + esc(l) + '</span>' + (op ? '' : '<small>' + lock + t + '</small>') + '</button>'; }).join('') + '</div>')
          : '<span class="dn-prog sm"><i style="width:' + Math.round(100 * c / u[1]) + '%"></i></span><small><svg class="dn-lock" viewBox="0 0 16 18" aria-hidden="true"><rect x="2" y="8" width="12" height="9" rx="2"/><path d="M5 8V5a3 3 0 016 0v3"/></svg>' + c + ' / ' + u[1] + ' couronnes</small>') + '</li>'; }).join('') + '</ul>' +
      amHTML() +
      '<p class="dn-k dn-sec">Hauts faits</p><ul class="dn-grid">' + DN_ACH.map(a => { const v = Math.min(a[4](s), a[5]), ok = got.has(a[0]);
        return '<li class="' + (ok ? 'ok' : '') + '"><span class="dn-ic" aria-hidden="true">' + a[1] + '</span><b>' + esc(a[2]) + '</b><span>' + esc(a[3]) + '</span>' +
          (ok ? '<em>Obtenu</em>' : '<span class="dn-prog sm"><i style="width:' + Math.round(100 * v / a[5]) + '%"></i></span><small>' + v + ' / ' + a[5] + '</small>') + '</li>'; }).join('') + '</ul>' +
      '<p class="of-src">Chaque prière cochée, chaque bonne réponse aux quiz (une fois par jour pour chaque quiz) et chaque chapitre lu donne une couronne ; la régularité en donne d’autres : une par jour de prière, deux de plus quand tout le programme est fait, cinq par semaine de suite, et dix par haut fait. Tout reste sur votre téléphone, sauf ce que vous envoyez à vos amis.</p>';
  }
  function dnOpen() {
    let el = $('#trophees');
    if (!el) {
      el = document.createElement('section'); el.id = 'trophees'; el.className = 'spage dn'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Mes couronnes'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-dn="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Mes couronnes</h2></div>' +
        '<div class="spage-body"><div class="sheet-in dn-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target.closest('[data-dn="close"]')) dnClose(); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') dnClose(); });
    }
    dnShow(); el.querySelector('.spage-body').scrollTop = 0;
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function dnClose() { const el = $('#trophees'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.dnOpen = dnOpen;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-done]'); if (b) { e.preventDefault(); e.stopPropagation(); dnToggle(b.dataset.done, b.dataset.doneD ? new Date(b.dataset.doneD + 'T12:00:00') : new Date()); return; }
    if (e.target.closest('[data-dn-open]')) { e.preventDefault(); dnOpen(); }
    const dc = e.target.closest('[data-deco]'); if (dc) { if (dc.disabled) return; const [id, v] = dc.dataset.deco.split('|');
      if (id === 'photo') { $('#wpFile').click(); return; }
      if (id === 'chapelet') { const o = roOpt(); o.skin = v; roSaveOpt(o); dc.parentNode.querySelectorAll('[data-deco]').forEach(x => x.setAttribute('aria-pressed', String(x === dc))); return; }
      if (id === 'cloche' && v) { try { const a = new Audio('sons/' + v + '.wav'); a.play().catch(() => {}); } catch (er) {} }
      if (id === 'icone') { setIcon(v); dc.parentNode.querySelectorAll('[data-deco]').forEach(x => x.setAttribute('aria-pressed', String(x === dc))); return; }
      const D = decoAll(); if (v) D[id] = v; else delete D[id]; store('missel-deco', JSON.stringify(D)); applyLook();
      if (id === 'fond') { const bg = $('#bgfix'), calm = document.body.classList.contains('eco') || matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (bg && bg.animate && !calm) bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: 'forwards' }).onfinish = () => { applyVit(); bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380 }).onfinish = () => bg.getAnimations().forEach(a => a.cancel()); };
        else applyVit(); }
      dc.parentNode.querySelectorAll('[data-deco]').forEach(x => x.setAttribute('aria-pressed', String(x === dc))); if ($('#livre') && !$('#livre').hidden) lvShow(); }
  }, true);
  // ------------------------------------------------------------------ amis (demande de Ludwig, 5 déc. 2026) : sans serveur.
  // On envoie à un ami un lien (…/?ami=CODE) qui contient un résumé de ses couronnes ; l'ami l'ouvre (ou colle le lien
  // dans « Ajouter un ami ») et vous voit dans « Mes amis ». Rien d'autre ne quitte le téléphone ; renvoyer le lien met à jour.
  const AM_K = 'missel-amis';
  const amAll = () => { try { return JSON.parse(store(AM_K) || '{}') || {}; } catch (e) { return {}; } };
  const amSave = A => store(AM_K, JSON.stringify(A));
  const amMyId = () => { let i = store('missel-me-id'); if (!i) { i = Math.random().toString(36).slice(2, 10); store('missel-me-id', i); } return i; };
  const amMyName = () => ((profil() || {}).nom || store('missel-me-nom') || '').trim();
  const b64e = s => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const b64d = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  function amCode() {
    const s = dnStats(), got = new Set(dnGot(s));
    return b64e(JSON.stringify({ v: 1, i: amMyId(), n: amMyName().slice(0, 30), t: dnCrowns(s).n, ti: myTitre().slice(0, 40), s: s.streak, b: s.best, a: DN_ACH.filter(a => got.has(a[0])).map(a => a[0]), d: iso(new Date()) }));
  }
  function amParse(txt) {
    const m = /[?&#]ami=([A-Za-z0-9_-]+)/.exec(txt || '') || /^\s*([A-Za-z0-9_-]{20,})\s*$/.exec(txt || ''); if (!m) return null;
    try { const o = JSON.parse(b64d(m[1])); if (!o || o.v !== 1 || !o.i || typeof o.t !== 'number') return null;
      return { i: String(o.i).slice(0, 12), n: String(o.n || 'Un ami').slice(0, 30), t: +o.t || 0, ti: String(o.ti || '').slice(0, 40), s: +o.s || 0, b: +o.b || 0, a: (Array.isArray(o.a) ? o.a : []).filter(x => DN_ACH.some(a => a[0] === x)), d: String(o.d || '').slice(0, 10) }; } catch (e) { return null; } }
  function amName(cb) {
    if (amMyName()) return cb();
    const el = document.createElement('div'); el.className = 'sugg-scrim'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="sugg upd-card"><p class="sugg-t">Votre prénom</p><p class="sugg-p">Vos amis verront ce prénom à côté de vos couronnes.</p><input class="qz-in-t am-in" type="text" maxlength="30" autocomplete="given-name" placeholder="Prénom">' +
      '<div class="sugg-b"><button data-am="no">Annuler</button><button class="upd-ok" data-am="ok">Continuer</button></div></div>';
    document.body.appendChild(el); const inp = el.querySelector('input'); setTimeout(() => inp.focus(), 300);
    const done = ok => { const v = inp.value.trim(); if (ok && !v) { inp.focus(); return; } el.classList.add('out'); setTimeout(() => el.remove(), 300);
      if (ok) { const P = profil(); if (P) { P.nom = v; store('missel-profil', JSON.stringify(P)); } else store('missel-me-nom', v); cb(); } };
    el.addEventListener('click', e => { const b = e.target.closest('[data-am]'); if (b) done(b.dataset.am === 'ok'); else if (e.target === el) done(false); });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); done(true); } });
  }
  function amShare() { amName(async () => {
    const url = APP_URL + '?ami=' + amCode(), s = dnStats(), lv = dnLevel(dnCrowns(s).n);
    const data = { title: 'Mes couronnes · Missale Fidelium', text: amMyName() + ' vous invite à prier ensemble (' + lv.name + (s.streak > 1 ? ', ' + s.streak + ' jours de suite' : '') + '). Ouvrez le lien pour m’ajouter à vos amis :', url };
    const Sh = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
    try { if (Sh) { await Sh.share(Object.assign({ dialogTitle: 'Envoyer mes couronnes' }, data)); return; } if (navigator.share) { await navigator.share(data); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(data.text + ' ' + url); toast('Lien copié : collez-le dans un message.'); } catch (e) { prompt('Copiez ce lien :', url); }
  }); }
  function amAsk(f) {
    if (!f || f.i === amMyId()) return;
    const A = amAll(), known = A[f.i], el = document.createElement('div'); el.className = 'sugg-scrim'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    const lv = dnLevel(f.t);
    el.innerHTML = '<div class="sugg upd-card dn-card"><div class="dn-big">✦</div><p class="dn-k">' + (known ? 'Mise à jour d’un ami' : 'Nouvel ami') + '</p><p class="sugg-t">' + esc(f.n) + '</p>' +
      '<p class="sugg-p">' + esc(f.ti || lv.name) + ' · ' + f.t + ' couronnes · ' + f.a.length + ' hauts faits' + (f.s > 1 ? ' · ' + f.s + ' jours de suite' : '') + '</p>' +
      '<div class="sugg-b"><button data-am="no">' + (known ? 'Fermer' : 'Non merci') + '</button><button class="upd-ok" data-am="ok">' + (known ? 'Mettre à jour' : 'Ajouter à mes amis') + '</button></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-am]') || (e.target === el ? { dataset: { am: 'no' } } : null); if (!b) return;
      el.classList.add('out'); setTimeout(() => el.remove(), 300);
      if (b.dataset.am === 'ok') { const A2 = amAll(); A2[f.i] = Object.assign(f, { at: Date.now() }); amSave(A2);
        if ($('#trophees') && !$('#trophees').hidden) dnShow();
        if (!known) setTimeout(() => amBack(f), 350); } });
  }
  // après l'ajout : proposer d'envoyer ses propres couronnes en retour
  function amBack(f) {
    const el = document.createElement('div'); el.className = 'sugg-scrim'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="sugg upd-card"><p class="sugg-t">' + esc(f.n) + ' fait partie de vos amis</p><p class="sugg-p">Envoyez-lui aussi votre lien, pour qu’il ou elle voie vos couronnes.</p>' +
      '<div class="sugg-b"><button data-am="no">Plus tard</button><button class="upd-ok" data-am="ok">Envoyer mon lien</button></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-am]') || (e.target === el ? { dataset: { am: 'no' } } : null); if (!b) return;
      el.classList.add('out'); setTimeout(() => el.remove(), 300); if (b.dataset.am === 'ok') amShare(); });
  }
  // dans l'application installée, le lien s'ouvre dans le navigateur : on peut le coller ici
  function amPaste() {
    const el = document.createElement('div'); el.className = 'sugg-scrim'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="sugg upd-card"><p class="sugg-t">Ajouter un ami</p><p class="sugg-p">Collez ici le lien reçu de votre ami.</p><input class="qz-in-t am-in" type="url" placeholder="https://…?ami=…" autocomplete="off">' +
      '<p class="am-err" hidden>Ce lien n’est pas un lien d’ami de Missale Fidelium.</p><div class="sugg-b"><button data-am="no">Annuler</button><button class="upd-ok" data-am="ok">Ajouter</button></div></div>';
    document.body.appendChild(el); const inp = el.querySelector('input'); setTimeout(() => inp.focus(), 300);
    const go = () => { const f = amParse(inp.value); if (!f || f.i === amMyId()) { el.querySelector('.am-err').hidden = false; return; } el.remove(); amAsk(f); };
    el.addEventListener('click', e => { const b = e.target.closest('[data-am]'); if (b) { if (b.dataset.am === 'ok') go(); else { el.classList.add('out'); setTimeout(() => el.remove(), 300); } } else if (e.target === el) { el.classList.add('out'); setTimeout(() => el.remove(), 300); } });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go(); } });
  }
  function amHTML() {
    const A = Object.values(amAll()).sort((x, y) => y.s - x.s || y.t - x.t), ago = d => { const n = Math.round((Date.now() - new Date(d + 'T12:00:00')) / 864e5); return n <= 0 ? 'aujourd’hui' : n === 1 ? 'hier' : 'il y a ' + n + ' jours'; };
    return '<p class="dn-k dn-sec">Mes amis</p>' +
      (A.length ? '<ul class="am-list">' + A.map(f => { const lv = dnLevel(f.t), got = new Set(f.a);
        return '<li><details><summary><span class="am-av" aria-hidden="true">' + esc((f.n || '?').charAt(0).toUpperCase()) + '</span><span class="am-tx"><b>' + esc(f.n) + '</b><span>' + esc(f.ti || lv.name) + ' · ' + f.t + ' couronnes · ' + f.a.length + ' hauts faits' + (f.s > 1 ? ' · ' + f.s + ' j. de suite' : '') + '</span><small>Mis à jour ' + ago(f.d) + '</small></span></summary>' +
          '<div class="am-ach">' + DN_ACH.map(a => '<span class="' + (got.has(a[0]) ? 'ok' : '') + '" title="' + esc(a[2]) + '">' + a[1] + '</span>').join('') + '</div>' +
          '<p class="am-got">' + (f.a.length ? DN_ACH.filter(a => got.has(a[0])).map(a => esc(a[2])).join(' · ') : 'Pas encore de haut fait.') + '</p>' +
          '<button class="am-rm" data-am-rm="' + esc(f.i) + '">Retirer de mes amis</button></details></li>'; }).join('') + '</ul>'
        : '<p class="am-none">Invitez des amis à prier avec vous : ils verront vos couronnes, et vous les leurs.</p>') +
      '<div class="am-btns"><button class="btn primary" data-am-share="1">Envoyer mes couronnes</button><button class="btn" data-am-add="1">Ajouter un ami</button></div>' +
      '<p class="of-src">Seuls les amis à qui vous envoyez votre lien voient vos résultats (votre prénom, votre niveau, vos séries et vos couronnes), tels qu’ils sont au moment de l’envoi : renvoyez le lien de temps en temps pour qu’ils voient vos progrès. Aucun serveur : tout passe par vos messages.</p>';
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-am-share]')) amShare();
    else if (e.target.closest('[data-am-add]')) amPaste();
    else { const b = e.target.closest('[data-am-rm]'); if (b) { const A = amAll(), f = A[b.dataset.amRm]; if (f && confirm('Retirer ' + f.n + ' de vos amis ?')) { delete A[b.dataset.amRm]; amSave(A); dnShow(); } } }
  });
  // raccourcis de l'icône (appui long : Messe du jour, Bréviaire, Chapelet) (Ludwig, 7 déc. 2026)
  setTimeout(() => { try { const g = new URLSearchParams(location.search).get('go'); if (!g) return;
    history.replaceState(null, '', location.pathname + location.hash); if (window.tourAbort) tourAbort();
    if (g === 'messe') { S.view = 'messe'; setSect('messe'); } else if (g === 'office') ofOpen(); else if (g === 'chapelet') roOpen(); } catch (e) {} }, 900);
  // ouverture d'un lien d'ami (…/?ami=CODE) : on propose l'ajout, puis on nettoie l'adresse
  setTimeout(() => { try { const f = amParse(location.search); if (!f) return;
    history.replaceState(null, '', location.pathname + location.hash); if (window.tourAbort && document.querySelector('.tour')) tourAbort(); amAsk(f); } catch (e) {} }, 1600);
  // à la réouverture : une petite bulle propose d'ajouter un moment de prière (au plus une fois par jour ;
  // « Plus tard » ne repropose pas ce moment avant une semaine)
  const SUGG = [['matin', 'Et si vous commenciez la journée avec Dieu ?', 'Une prière du matin et l’offrande de la journée : deux minutes au réveil.', 'Ajouter le matin'],
    ['soir', 'Et le soir, avant de dormir ?', 'La prière du soir et se confier à la Vierge Marie.', 'Ajouter le soir'],
    ['midi', 'L’Angélus à midi ?', 'Une minute pour saluer la Vierge Marie au milieu de la journée.', 'Ajouter midi'],
    ['repas', 'Prier aux repas ?', 'Le bénédicité avant, les grâces après.', 'Ajouter les repas']];
  function suggPick(P) {
    const m = P.moments || [], now = Date.now();
    return SUGG.find(([k]) => !(k === 'midi' ? angSet(P).length : m.includes(k)) && now - +(store('missel-sugg-no-' + k) || 0) > 7 * 864e5);
  }
  window.maybeSugg = function () {
    if (document.querySelector('.tour, .qz, .upd-scrim, .sugg-scrim') || document.querySelector('dialog[open]')) return;
    const P = profil(); if (maybeAsk(P) || !P) return;
    // au hasard, une à deux fois par semaine au plus : 3 jours d'écart au moins, 2 sur 7 jours au plus, et un tirage au sort
    const now = Date.now(), log = (() => { try { return JSON.parse(store('missel-sugg-log') || '[]').filter(t => now - t < 7 * 864e5); } catch (e) { return []; } })();
    if (log.length >= 2 || (log.length && now - Math.max(...log) < 3 * 864e5) || (!window.__suggForce && Math.random() > .3)) return;
    const s = suggPick(P); if (!s) return;
    store('missel-sugg-log', JSON.stringify(log.concat(now)));
    const el = document.createElement('div'); el.className = 'sugg-scrim'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="sugg upd-card"><p class="sugg-t">' + (P.nom ? esc(P.nom) + ', ' + s[1].charAt(0).toLowerCase() + s[1].slice(1) : esc(s[1])) + '</p><p class="sugg-p">' + esc(s[2]) + '</p>' +
      '<div class="sugg-b"><button data-sugg="no">Plus tard</button><button class="upd-ok" data-sugg="yes">' + esc(s[3]) + '</button></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-sugg]') || (e.target === el ? { dataset: { sugg: 'no' } } : null); if (!b) return;
      if (b.dataset.sugg === 'yes') { if (s[0] === 'midi') P.angelus = ['midi']; else P.moments = (P.moments || []).concat(s[0]); store('missel-profil', JSON.stringify(P)); prayerReminders(P); if (S.sect === 'accueil') showAccueil(); }
      else store('missel-sugg-no-' + s[0], String(Date.now()));
      el.classList.add('out'); setTimeout(() => el.remove(), 300); });
  };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(() => window.maybeSugg && window.maybeSugg(), 1200); });
  // ------------------------------------------------------------------ pop-ups « Partager l'application » et « Donner mon avis »
  // (demande de Ludwig) : au centre de l'écran, comme la suggestion de prière ; jamais le même jour qu'une autre bulle.
  // Partager : après 4 jours d'utilisation ; Avis : après 10 jours, et au moins 7 jours après la bulle Partager.
  // « Plus tard » : redemandé 30 jours après (3 fois au plus) ; « Partager » / « Donner mon avis » : plus jamais.
  // Les jours d'utilisation sont comptés dans le téléphone (missel-use-days), rien n'est envoyé.
  // grande annonce « Deo grátias » (lecture faite, résolution tenue, neuvaine finie…) : plein écran, rayons dorés, croix qui grandit ; toucher ou 2,6 s pour fermer
  function deoGratias(sub, k) { deoGratias.t = Date.now();
    document.querySelectorAll('.dg').forEach(x => x.remove());
    const el = document.createElement('div'); el.className = 'dg'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="dg-glow" aria-hidden="true"></div><div class="dg-cross" aria-hidden="true"><svg viewBox="0 0 40 60"><path d="M20 3v54M7 19h26"/></svg></div>' + (k ? '<p class="dg-k">' + esc(k) + '</p>' : '') +
      '<p class="dg-t" lang="la">Deo grátias</p>' + (sub ? '<p class="dg-s">' + esc(sub) + '</p>' : '') + '<p class="dg-go">Touchez pour continuer</p>';
    document.body.appendChild(el);
    try { if (navigator.vibrate) navigator.vibrate([30, 40, 30]); } catch (e) {}
    let done = false; const close = () => { if (done) return; done = true; el.classList.add('out'); setTimeout(() => el.remove(), 320); };
    el.addEventListener('click', close); setTimeout(close, 2600);
  }
  function toast(msg) { const t = document.createElement('div'); t.className = 'app-toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 2800); }
  const APP_URL = 'https://gwidulllejuste.github.io/Missel-1962/';
  // À REMPLIR à la publication : identifiant App Store (nombre) et nom du paquet Android
  const STORE = { ios: '', android: '' };
  const storeUrl = () => { const ua = navigator.userAgent, ios = /iPhone|iPad|iPod|Macintosh/.test(ua) && 'ontouchend' in document, and = /Android/.test(ua);
    if (ios && STORE.ios) return 'https://apps.apple.com/app/id' + STORE.ios + '?action=write-review';
    if (and && STORE.android) return 'https://play.google.com/store/apps/details?id=' + STORE.android;
    return STORE.ios ? 'https://apps.apple.com/app/id' + STORE.ios : STORE.android ? 'https://play.google.com/store/apps/details?id=' + STORE.android : ''; };
  const canRate = () => !!(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.InAppReview) || !!storeUrl();
  function useDays() {
    const t = new Date().toISOString().slice(0, 10); let d = [];
    try { d = JSON.parse(store('missel-use-days') || '[]'); } catch (e) {}
    if (!d.includes(t)) { d.push(t); if (d.length > 60) d = d.slice(-60); store('missel-use-days', JSON.stringify(d)); }
    return d.length;
  }
  async function appShare() {
    const data = { title: 'Missale Fidelium', text: 'Le missel de la messe tridentine (1962) : la messe du jour en latin et en français, les chants grégoriens, le chapelet et le chemin de croix.', url: storeUrl() || APP_URL };
    const Sh = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Share;
    try { if (Sh) { await Sh.share(Object.assign({ dialogTitle: 'Partager Missale Fidelium' }, data)); return true; }
      if (navigator.share) { await navigator.share(data); return true; } } catch (e) { return false; }
    try { await navigator.clipboard.writeText(data.text + ' ' + data.url); toast('Lien copié : collez-le dans un message.'); return true; } catch (e) { toast(data.url); return false; }
  }
  async function appRate() {
    const R = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.InAppReview;
    try { if (R) { await R.requestReview(); return true; } } catch (e) {}
    const u = storeUrl(); if (u) { window.open(u, '_blank', 'noopener'); return true; }
    toast('Les avis seront possibles dès que l’application sera sur l’App Store et le Play Store.'); return false;
  }
  function askPopup(kind, P) {
    const share = kind === 'share', nom = P && P.nom ? esc(P.nom) + ', ' : '';
    const el = document.createElement('div'); el.className = 'sugg-scrim'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="sugg upd-card ask"><div class="ask-ic" aria-hidden="true">' + (share
        ? '<svg viewBox="0 0 24 24"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>'
        : '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>') + '</div>' +
      '<p class="sugg-t">' + (share ? nom + (nom ? 'n’hésitez' : 'N’hésitez') + ' pas à partager l’application à vos amis' : nom + (nom ? 'l’application' : 'L’application') + ' vous plaît ?') + '</p>' +
      '<p class="sugg-p">' + (share ? 'Missale Fidelium est fait pour aider les fidèles à suivre la messe de toujours. Faites-le connaître autour de vous, à vos amis et à votre paroisse.'
        : 'Un petit avis sur ' + (/Android/.test(navigator.userAgent) ? 'le Play Store' : /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent) ? 'l’App Store' : 'l’App Store ou le Play Store') + ' aide d’autres fidèles à trouver l’application. Merci !') + '</p>' +
      '<div class="sugg-b"><button data-ask="no">Plus tard</button><button class="upd-ok" data-ask="yes">' + (share ? 'Partager' : 'Donner mon avis') + '</button></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-ask]') || (e.target === el ? { dataset: { ask: 'no' } } : null); if (!b) return;
      const k = 'missel-ask-' + kind;
      if (b.dataset.ask === 'yes') { store(k, 'done'); share ? appShare() : appRate(); }
      else { const n = +(String(store(k) || '0|0').split('|')[1] || 0) + 1; store(k, n >= 3 ? 'done' : Date.now() + '|' + n); }
      el.classList.add('out'); setTimeout(() => el.remove(), 300); });
  }
  // renvoie true si une bulle a été montrée (la suggestion de prière attend alors un autre jour)
  function maybeAsk(P) {
    const days = useDays(), now = Date.now(), today = new Date().toISOString().slice(0, 10);
    if (store('missel-ask-last') === today && !window.__askForce) return true;
    const due = kind => { const v = store('missel-ask-' + kind); if (v === 'done') return false; if (!v) return true; return now - +v.split('|')[0] > 30 * 864e5; };
    const lastShare = +(store('missel-ask-share-at') || 0);
    let kind = null;
    if (window.__askForce) kind = window.__askForce;
    else if (days >= 4 && due('share')) kind = 'share';
    else if (days >= 10 && canRate() && due('rate') && now - lastShare > 7 * 864e5) kind = 'rate';
    if (!kind) return false;
    store('missel-ask-last', today); if (kind === 'share') store('missel-ask-share-at', String(now));
    askPopup(kind, P); return true;
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-app-share]')) appShare(); else if (e.target.closest('[data-app-rate]')) appRate(); });
  // rappels de prière sur le téléphone (application installée : extension Capacitor LocalNotifications, licence MIT) :
  // aux moments choisis, et chaque soir pour l'examen de conscience
  // notifications de prière (app installée : extension Capacitor LocalNotifications, MIT ; programmées par le téléphone, sans serveur,
  // sans toucher à l'application Rappels ni à l'agenda). Heures au choix dans les réglages (« Notifications de prière »).
  const NOTIF = [['matin', 'Prière du matin', '07:30', 'Offrez votre journée à Dieu.', 'prieres|matin'], ['midi', 'L’Angélus de midi', '12:00', 'L’ange du Seigneur annonça à Marie…', 'prieres|angelus'],
    ['repas', 'Bénédicité', '12:25', 'Bénissez-nous, Seigneur, et ce repas…', 'prieres|benedicite'], ['chapelet', 'Le chapelet', '20:30', 'C’est l’heure du chapelet.', 'ro'],
    ['soir', 'Prière du soir', '21:00', 'Confiez votre nuit à Dieu et à la Vierge Marie.', 'prieres|soir'], ['examen', 'Examen de conscience', '21:30', 'Quelques minutes pour relire votre journée devant Dieu.', 'prieres|examen'],
    // l'Angélus se dit trois fois par jour (ajoutés en fin de liste pour garder les numéros des notifications déjà programmées)
    ['angm', 'L’Angélus du matin', '07:00', 'L’ange du Seigneur annonça à Marie…', 'prieres|angelus'], ['angs', 'L’Angélus du soir', '19:00', 'L’ange du Seigneur annonça à Marie…', 'prieres|angelus'],
    // pour tout le programme du jour (demande de Ludwig, 5 déc. 2026) : lectures, chemin de croix le vendredi, heures de l'office, avant mes messes
    ['ev', 'L’évangile du jour', '08:15', 'L’épître et l’évangile de la messe du jour vous attendent.', 'ev'],
    ['vc', 'Le chemin de croix (vendredi)', '15:00', 'À l’heure de la mort du Seigneur, suivez-le jusqu’au Calvaire.', 'vc', 6],
    ['messe', 'Avant mes messes', '', '', 'messe'],   // retiré (lieux de messe supprimés), gardé pour ne pas décaler les numéros des notifications
    ['of_matines', 'Matines', '06:00', 'L’office de Matines.', 'of|matines'], ['of_laudes', 'Laudes', '06:45', 'L’office de Laudes : louez le Seigneur dès l’aurore.', 'of|laudes'],
    ['of_prime', 'Prime', '08:00', 'L’office de Prime.', 'of|prime'], ['of_tierce', 'Tierce', '09:00', 'L’office de Tierce.', 'of|tierce'],
    ['of_sexte', 'Sexte', '12:15', 'L’office de Sexte.', 'of|sexte'], ['of_none', 'None', '15:15', 'L’office de None.', 'of|none'],
    ['of_vepres', 'Vêpres', '18:00', 'L’office des Vêpres.', 'of|vepres'], ['of_complies', 'Complies', '21:15', 'L’office de Complies, avant la nuit.', 'of|complies'],
    // programmés à part (penReminders) : la veille des jeûnes et fêtes d'obligation, le jeudi soir pour le vendredi, le 1er du mois (demande de Ludwig, 5 déc. 2026)
    ['veille', 'La veille des jeûnes et des fêtes d’obligation', '20:00', '', 'regles'], ['vendredi', 'L’abstinence du vendredi (le jeudi soir)', '20:00', '', 'regles'],
    ['mois', 'Le mois du moment (le 1er du mois)', '09:00', '', 'mois'],
    ['lect', 'Ma lecture du jour (si elle n’est pas faite)', '20:30', '', 'lect'],
    // rappel de confession (Ludwig, 7 déc. 2026) : le samedi, jour habituel des confessions ; désactivé par défaut
    ['confession', 'Rappel de confession (le samedi)', '10:00', 'Pensez à vous confesser : le guide de la confession vous aide à vous préparer.', 'confess', 7],
    // prière pour les prêtres (Ludwig, 6 déc. 2026) : le jeudi, jour du sacerdoce ; désactivé par défaut
    ['pretres', 'Prier pour les prêtres (le jeudi)', '20:00', 'Le jeudi, jour du sacerdoce : une prière pour les prêtres et les vocations.', 'prieres|pretres', 5]];
  const NOTIF_SP = ['veille', 'vendredi', 'mois', 'lect'];
  function notifCfg(P) {
    P = P || profil() || {}; const c = Object.assign({}, P.notif || {});
    NOTIF.forEach(([k, , h]) => { if (!c[k]) c[k] = { on: k === 'examen' || (k === 'midi' || k === 'angm' || k === 'angs' ? angSet(P).includes({ midi: 'midi', angm: 'matin', angs: 'soir' }[k]) : (P.moments || []).includes(k)) || (k === 'chapelet' && (P.buts || []).includes('chapelet')) || k === 'ev' || k === 'vc' || (k.startsWith('of_') && (P.heures || []).includes(k.slice(3))) || NOTIF_SP.includes(k), h }; });
    return c;
  }
  async function prayerReminders(P) {
    const N = LN(); P = P || profil(); if (!N || !P) return;
    nvAnnounce();
    try {
      const c = notifCfg(P);
      await N.cancel({ notifications: NOTIF.map((_, i) => ({ id: 3000 + i })) }).catch(() => {});
      // les lieux de messe ont été retirés (Ludwig, 8 déc. 2026) : on annule les anciens rappels « avant mes messes »
      await N.cancel({ notifications: Array.from({ length: 300 }, (_, i) => ({ id: 1000 + i })) }).catch(() => {});
      penReminders(c);
      const want = NOTIF.map((n, i) => [n, i]).filter(([[k]]) => c[k].on && k !== 'messe' && !NOTIF_SP.includes(k)); if (!want.length) return;
      const perm = await N.requestPermissions(); if (perm && perm.display !== 'granted') return;
      if (want.length) await N.schedule({ notifications: want.map(([[k, title, , body, open, wd], i]) => { const [h, m] = c[k].h.split(':').map(Number);
        let b = body; if (k === 'chapelet') { try { b = 'Les mystères ' + roDaySet().replace('x', 'x') + ' du jour vous attendent.'; } catch (e) {} }
        const on = { hour: h, minute: m }; if (wd) on.weekday = wd;   // Capacitor : 1 = dimanche … 6 = vendredi
        return { id: 3000 + i, title, body: b, schedule: { on, repeats: true, allowWhileIdle: true }, extra: { open } }; }) });
    } catch (e) {}
  }
  // toucher la notification ouvre directement la prière, le chapelet…
  try { const N = LN(); if (N && N.addListener) N.addListener('localNotificationActionPerformed', a => { const o = a && a.notification && a.notification.extra && a.notification.extra.open; if (!o) return;
    setTimeout(() => { if (o === 'ro') roOpen(); else if (o === 'ev') lcOpen('ev'); else if (o === 'vc') vxOpen(); else if (o.startsWith('of|')) ofOpen(o.slice(3)); else if (o === 'im') imOpen(); else if (o === 'bi') biOpen(); else if (o === 'regles') rgOpen(); else if (o === 'confess') cfOpen(); else if (o === 'lect') lxOpen(); else if (o === 'mois') setSect('accueil'); else if (o.startsWith('nv|')) nvOpen(o.slice(3)); else if (o.startsWith('pat|')) stOpen(null, o.slice(4)); else if (o.startsWith('cn|')) cnOpen(o.slice(3));
      else if (o === 'messe') { S.view = 'messe'; setSect('messe'); } else if (o.startsWith('prieres|')) { setSect('prieres'); setTimeout(() => openLib(o.split('|')[1]), 60); } }, 400); }); } catch (e) {}
  // à chaque ouverture de l'app installée : les rappels sont reprogrammés (messes favorites changées, heures de l'office…)
  setTimeout(() => { try { if (LN() && profil()) prayerReminders(); } catch (e) {} }, 2500);
  function notifHTML() {
    const c = notifCfg(), native = !!LN();
    const H = (profil() || {}).heures || [];
    // les heures de l'office : seulement celles choisies dans le questionnaire (ou déjà activées)
    return '<div class="nt-list">' + NOTIF.filter(([k]) => k !== 'messe').filter(([k]) => !k.startsWith('of_') || c[k].on || H.includes(k.slice(3))).sort((x, y) => (c[x[0]].h || '').localeCompare(c[y[0]].h || '')).map(([k, t]) => '<div class="nt-row"><label class="nt-sw"><input type="checkbox" data-nt-on="' + k + '"' + (c[k].on ? ' checked' : '') + '><span>' + esc(t) + (k === 'messe' ? '<small class="nt-sub">La veille à 20 h, le matin et 30 min avant</small>' : '') + '</span></label>' +
      (k === 'messe' ? '' : '<input type="time" class="nt-h" data-nt-h="' + k + '" value="' + c[k].h + '"' + (c[k].on ? '' : ' disabled') + ' aria-label="Heure : ' + esc(t) + '">') + '</div>').join('') + '</div>' +
      '<p class="wpnote">' + (native ? 'Les notifications arrivent sur votre téléphone aux heures choisies ; toucher une notification ouvre la prière.' : 'Les notifications arrivent dans l’application installée depuis l’App Store ou le Play Store ; vos heures sont déjà gardées.') + '</p>';
  }
  function notifSave(k, field, v) {
    const P = profil() || { moments: [], buts: [] }, c = notifCfg(P); c[k] = Object.assign({}, c[k], { [field]: v }); P.notif = c;
    store('missel-profil', JSON.stringify(P)); prayerReminders(P);
    const box = $('#notifBox'); if (box) box.innerHTML = notifHTML();
  }
  document.addEventListener('change', e => {
    const on = e.target.closest('[data-nt-on]'), h = e.target.closest('[data-nt-h]');
    if (on) notifSave(on.dataset.ntOn, 'on', on.checked); else if (h && h.value) notifSave(h.dataset.ntH, 'h', h.value);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-qz-go], [data-qz-open]'); if (!b) return;
    if (b.dataset.qzOpen) { if (!$('#settings').hidden) closeSettings(); qzOpen(true); return; }
    const a = b.dataset.qzGo;
    if (a === 'ro') roOpen(); else if (a === 'vc') vxOpen(); else if (a === 'guide') openGuide(false);
    else if (a === 'ev') lcOpen('ev'); else if (a.startsWith('of|')) ofOpen(a.slice(3)); else if (a === 'im') imOpen(); else if (a === 'bi') biOpen(); else if (a.startsWith('lv|')) lvOpen(a.slice(3)); else if (a.startsWith('nv|')) nvOpen(a.slice(3));
    else if (a === 'messe') { S.view = 'messe'; setSect('messe'); }
    else if (a === 'chants') setSect('chants'); else if (a === 'jour') { setSect('prieres'); setTimeout(() => setLibCat(JOUR), 60); }
    else if (a.startsWith('prieres|')) { setSect('prieres'); setTimeout(() => openLib(a.split('|')[1], 'accueil'), 60); }
  });
  // ------------------------------------------------------------------ guide de la confession (demande de Ludwig, 3 déc. 2026)
  // Règles traditionnelles (catéchisme, Rituel romain). Textes rédigés pour l'app ; formules du Rituel romain (latin, domaine public).
  // Les péchés cochés restent SEULEMENT dans ce téléphone (missel-conf), jamais envoyés ; effacés après la confession ou au bout de 30 jours.
  const CF_EXAM = [
    ['Envers Dieu', [
      ['1er commandement : un seul Dieu tu adoreras', [
        ['c1a', 'Ai-je négligé mes prières du matin et du soir ?', 'J’ai négligé mes prières'],
        ['c1b', 'Ai-je douté volontairement de la foi, ou l’ai-je reniée ?', 'J’ai douté volontairement de la foi'],
        ['c1c', 'Ai-je eu honte de ma foi, ou l’ai-je cachée par respect humain ?', 'J’ai eu honte de ma foi'],
        ['c1d', 'Ai-je pratiqué la superstition, la divination, l’horoscope, le spiritisme ?', 'J’ai pratiqué la superstition ou la divination'],
        ['c1e', 'Ai-je reçu un sacrement en état de péché mortel (sacrilège) ?', 'J’ai reçu un sacrement en état de péché mortel'],
        ['c1f', 'Ai-je caché volontairement un péché grave en confession ?', 'J’ai caché un péché grave dans une confession'],
        ['c1g', 'Ai-je désespéré de la miséricorde de Dieu, ou au contraire péché en comptant sur elle (présomption) ?', 'J’ai désespéré de Dieu ou abusé de sa miséricorde'],
      ]],
      ['2e commandement : Dieu en vain tu ne jureras', [
        ['c2a', 'Ai-je prononcé le nom de Dieu sans respect, par colère ou par habitude ?', 'J’ai prononcé le nom de Dieu sans respect'],
        ['c2b', 'Ai-je blasphémé contre Dieu, la Sainte Vierge, les saints ou l’Église ?', 'J’ai blasphémé'],
        ['c2c', 'Ai-je juré faussement, ou sans nécessité ?', 'J’ai juré faussement ou sans nécessité'],
        ['c2d', 'Ai-je manqué à un vœu ou à une promesse faite à Dieu ?', 'J’ai manqué à un vœu ou à une promesse faite à Dieu'],
      ]],
      ['3e commandement : les dimanches tu garderas', [
        ['c3a', 'Ai-je manqué la messe le dimanche ou un jour de fête d’obligation, sans raison grave ?', 'J’ai manqué la messe le dimanche ou un jour d’obligation'],
        ['c3b', 'Suis-je arrivé volontairement en retard à la messe, ou parti avant la fin ?', 'Je suis arrivé en retard ou parti avant la fin de la messe'],
        ['c3c', 'Ai-je été volontairement distrait ou irrespectueux à l’église ?', 'J’ai été irrespectueux à l’église'],
        ['c3d', 'Ai-je fait sans nécessité des travaux serviles le dimanche ?', 'J’ai travaillé sans nécessité le dimanche'],
      ]],
    ]],
    ['Envers le prochain', [
      ['4e commandement : tes père et mère honoreras', [
        ['c4a', 'Ai-je désobéi à mes parents ou à mes supérieurs légitimes ?', 'J’ai désobéi à mes parents ou à mes supérieurs'],
        ['c4b', 'Ai-je manqué de respect ou d’affection envers mes parents ? Les ai-je aidés dans leurs besoins ?', 'J’ai manqué de respect envers mes parents'],
        ['c4c', 'Parents : ai-je négligé l’éducation chrétienne de mes enfants, leur prière, leur instruction religieuse, leur exemple ?', 'J’ai négligé l’éducation chrétienne de mes enfants'],
        ['c4d', 'Ai-je manqué à mes devoirs envers mon conjoint ?', 'J’ai manqué à mes devoirs envers mon conjoint'],
      ]],
      ['5e commandement : homicide point ne seras', [
        ['c5a', 'Me suis-je mis en colère ? Ai-je frappé, blessé, menacé quelqu’un ?', 'Je me suis mis en colère contre le prochain'],
        ['c5b', 'Ai-je gardé de la haine, de la rancune ; ai-je refusé de pardonner ?', 'J’ai gardé de la rancune et refusé de pardonner'],
        ['c5c', 'Ai-je souhaité du mal à quelqu’un, ou sa mort ?', 'J’ai souhaité du mal au prochain'],
        ['c5d', 'Ai-je procuré, conseillé ou aidé un avortement ?', 'J’ai participé à un avortement'],
        ['c5e', 'Ai-je mis ma vie ou celle des autres en danger (alcool, drogue, conduite imprudente) ?', 'J’ai mis ma vie ou celle des autres en danger'],
        ['c5f', 'Ai-je donné le scandale, entraîné quelqu’un au péché ?', 'J’ai donné le scandale, entraîné au péché'],
      ]],
      ['6e et 9e commandements : la pureté', [
        ['c6a', 'Me suis-je arrêté volontairement à des pensées ou des désirs impurs ?', 'J’ai consenti à des pensées ou des désirs impurs'],
        ['c6b', 'Ai-je regardé des images, des films ou des sites impurs ?', 'J’ai regardé des images ou des films impurs'],
        ['c6c', 'Ai-je eu des paroles ou des conversations impures ?', 'J’ai eu des paroles impures'],
        ['c6d', 'Ai-je commis des actes impurs, seul ou avec d’autres ?', 'J’ai commis des actes impurs'],
        ['c6e', 'Marié : ai-je manqué à la fidélité, ou à la sainteté du mariage ?', 'J’ai manqué à la fidélité ou à la sainteté du mariage'],
        ['c6f', 'Ai-je négligé de fuir les occasions de péché (lieux, personnes, écrans) ?', 'J’ai négligé de fuir les occasions de péché'],
      ]],
      ['7e et 10e commandements : le bien d’autrui', [
        ['c7a', 'Ai-je volé, ou gardé un objet trouvé ou emprunté ?', 'J’ai volé ou gardé le bien d’autrui'],
        ['c7b', 'Ai-je triché, fraudé, causé du tort au prochain dans ses biens ?', 'J’ai triché ou fait du tort au prochain dans ses biens'],
        ['c7c', 'Ai-je réparé les torts faits et rendu ce qui n’était pas à moi ?', 'Je n’ai pas réparé le tort que j’ai fait'],
        ['c7d', 'Ai-je mal fait mon travail, gaspillé le temps ou les biens de mon employeur ?', 'J’ai mal fait mon travail'],
        ['c7e', 'Ai-je envié le bien des autres, désiré injustement ce qui est à eux ?', 'J’ai envié le bien des autres'],
        ['c7f', 'Ai-je été dur envers les pauvres, refusé l’aumône que je pouvais faire ?', 'J’ai manqué de charité envers les pauvres'],
      ]],
      ['8e commandement : faux témoignage ne diras', [
        ['c8a', 'Ai-je menti ?', 'J’ai menti'],
        ['c8b', 'Ai-je dit du mal des autres sans nécessité (médisance) ?', 'J’ai médit du prochain'],
        ['c8c', 'Ai-je accusé faussement quelqu’un (calomnie) ?', 'J’ai calomnié le prochain'],
        ['c8d', 'Ai-je jugé témérairement, soupçonné sans raison ?', 'J’ai jugé témérairement le prochain'],
        ['c8e', 'Ai-je révélé un secret confié ?', 'J’ai révélé un secret'],
      ]],
    ]],
    ['Les commandements de l’Église', [
      ['Les six commandements de l’Église', [
        ['e1', 'Ai-je manqué la messe les dimanches et les fêtes d’obligation ?', 'J’ai manqué la messe un jour d’obligation'],
        ['e2', 'Ai-je négligé de me confesser au moins une fois par an ?', 'J’ai passé plus d’un an sans me confesser'],
        ['e3', 'Ai-je négligé de communier au temps de Pâques ?', 'Je n’ai pas fait mes Pâques'],
        ['e4', 'Ai-je mangé de la viande le vendredi ou un autre jour d’abstinence ?', 'Je n’ai pas observé l’abstinence'],
        ['e5', 'Ai-je négligé le jeûne aux jours prescrits (mercredi des Cendres, vendredi saint…) ?', 'Je n’ai pas observé le jeûne prescrit'],
        ['e6', 'Ai-je communié sans respecter le jeûne eucharistique ?', 'J’ai communié sans respecter le jeûne eucharistique'],
      ]],
    ]],
    ['Les péchés capitaux', [
      ['Les sept péchés capitaux', [
        ['p1', 'Orgueil : me suis-je vanté, cru meilleur que les autres, ai-je méprisé quelqu’un ?', 'J’ai péché par orgueil'],
        ['p2', 'Avarice : suis-je trop attaché à l’argent, aux biens ?', 'J’ai été trop attaché à l’argent'],
        ['p3', 'Envie : me suis-je attristé du bien des autres, réjoui de leur mal ?', 'J’ai été envieux'],
        ['p4', 'Colère : me suis-je emporté, ai-je été impatient ?', 'J’ai été impatient et coléreux'],
        ['p5', 'Gourmandise : ai-je mangé ou bu avec excès, me suis-je enivré ?', 'J’ai péché par gourmandise'],
        ['p6', 'Paresse : ai-je négligé mes devoirs, mes prières, mon travail ?', 'J’ai été paresseux dans mes devoirs'],
      ]],
    ]],
  ];
  const CF_STEPS = ['Se préparer', 'Examen', 'Contrition', 'Au confessionnal', 'Après'];
  const CF = { i: 0 };
  function cfData() {
    let d = {}; try { d = JSON.parse(store('missel-conf') || '{}'); } catch (e) {}
    if (d.t && Date.now() - d.t > 30 * 864e5) { d = {}; try { localStorage.removeItem('missel-conf'); } catch (e) {} }
    d.c = d.c || {}; return d;
  }
  function cfSave(d) { d.t = Date.now(); store('missel-conf', JSON.stringify(d)); }
  function cfSince() {
    const l = store('missel-conf-last'); if (!l) return '';
    const n = Math.round((Date.now() - new Date(l + 'T12:00').getTime()) / 864e5);
    if (n < 1) return 'aujourd’hui'; if (n < 14) return n + ' jour' + (n > 1 ? 's' : '');
    if (n < 60) return Math.round(n / 7) + ' semaines'; if (n < 730) return Math.round(n / 30.4) + ' mois';
    return Math.round(n / 365) + ' ans';
  }
  const cfP = a => a.map(x => '<p>' + x + '</p>').join('');
  const cfPr = (t, la, fr) => '<div class="cf-pr"><h4>' + t + '</h4>' + (la ? '<p class="cf-la">' + la + '</p>' : '') + '<p>' + fr + '</p></div>';
  function cfList(d) {
    const out = [];
    CF_EXAM.forEach(([, gs]) => gs.forEach(([, qs]) => qs.forEach(([id, , acc]) => { if (d.c[id]) out.push(acc + (d.c[id] > 1 ? ' (environ ' + d.c[id] + ' fois)' : '')); })));
    if (d.note && d.note.trim()) out.push(esc(d.note.trim()));
    return out;
  }
  function cfStep(i) {
    const d = cfData(), since = cfSince();
    if (i === 0) return '<h3 class="cf-h">Se préparer</h3>' +
      '<p class="cf-lead">La confession est le sacrement où Jésus-Christ lui-même, par le prêtre, pardonne les péchés commis après le baptême. Pour bien se confesser, le catéchisme demande <b>cinq choses</b> :</p>' +
      '<ol class="cf-ol"><li><b>Examiner sa conscience</b> : rechercher ses péchés depuis la dernière bonne confession.</li><li><b>Avoir la contrition</b> : regretter ses péchés parce qu’ils offensent Dieu.</li><li><b>Prendre la ferme résolution</b> de ne plus les commettre et d’en fuir les occasions.</li><li><b>Les accuser au prêtre</b>, humblement et sincèrement.</li><li><b>Faire la pénitence</b> donnée par le prêtre.</li></ol>' +
      '<div class="cf-box"><h4>Ce qu’il faut dire</h4>' + cfP([
        'Tous les <b>péchés mortels</b> dont on se souvient, avec leur <b>espèce</b> (ce qu’on a fait) et leur <b>nombre</b> (au moins à peu près), et les circonstances qui changent la nature du péché.',
        'Un péché est <b>mortel</b> quand il y a à la fois : une matière grave, la pleine connaissance, et le plein consentement.',
        'Les <b>péchés véniels</b> n’obligent pas, mais il est très bon de les confesser.',
        'Cacher volontairement un péché mortel rend la confession sacrilège. Un péché <b>oublié de bonne foi</b> est pardonné avec les autres ; on le dira à la confession suivante.',
        'L’Église demande de se confesser <b>au moins une fois par an</b>, et avant de communier si l’on a un péché mortel sur la conscience.']) + '</div>' +
      '<div class="cf-last"><label>Ma dernière confession <input type="date" data-cf-last value="' + (store('missel-conf-last') || '') + '"></label>' + (since ? '<span>il y a ' + since + '</span>' : '') + '</div>' +
      cfPr('Prière avant l’examen', 'Veni, Sancte Spíritus, reple tuórum corda fidélium, et tui amóris in eis ignem accénde.', 'Venez, Esprit-Saint, remplissez les cœurs de vos fidèles, et allumez en eux le feu de votre amour.<br><br>Esprit-Saint, lumière des cœurs, éclairez-moi : faites-moi connaître mes péchés comme vous les voyez, donnez-moi le regret de vous avoir offensé et la force de m’en corriger. Vierge Marie, refuge des pécheurs, priez pour moi. Ainsi soit-il.');
    if (i === 1) {
      let h = '<h3 class="cf-h">Examen de conscience</h3><p class="cf-lead">Lisez les questions lentement, devant Dieu. Cochez ce que vous avez à confesser ; vous pouvez noter le nombre de fois.</p>' +
        '<p class="cf-priv">Ce que vous cochez reste uniquement dans ce téléphone : rien n’est envoyé, personne d’autre n’y a accès. Tout est effacé quand vous touchez « Ma confession est faite », ou de lui-même au bout de 30 jours.</p>';
      CF_EXAM.forEach(([g, gs]) => { h += '<h4 class="cf-g">' + g + '</h4>';
        gs.forEach(([t, qs]) => { const n = qs.filter(q => d.c[q[0]]).length;
          h += '<details class="cf-cmd"' + (n ? ' open' : '') + '><summary>' + t + (n ? ' <b class="cf-n">' + n + '</b>' : '') + '</summary>' +
            qs.map(([id, q]) => '<div class="cf-q"><label><input type="checkbox" data-cf-q="' + id + '"' + (d.c[id] ? ' checked' : '') + '><span>' + q + '</span></label>' +
              (d.c[id] ? '<input type="number" min="1" inputmode="numeric" class="cf-cnt" data-cf-n="' + id + '" value="' + (d.c[id] > 1 ? d.c[id] : '') + '" placeholder="fois" aria-label="Nombre de fois">' : '') + '</div>').join('') + '</details>'; }); });
      h += '<label class="cf-note"><span>Autre chose à dire (gardé seulement dans ce téléphone)</span><textarea data-cf-note rows="3">' + esc(d.note || '') + '</textarea></label>';
      return h;
    }
    if (i === 2) return '<h3 class="cf-h">La contrition</h3>' +
      '<p class="cf-lead">La contrition est le regret d’avoir offensé Dieu, avec la ferme résolution de ne plus pécher. Elle est <b>parfaite</b> quand on regrette ses péchés par amour de Dieu, infiniment bon ; <b>imparfaite</b> (attrition) quand on les regrette surtout par crainte de l’enfer ou à cause de leur laideur : elle suffit avec l’absolution du prêtre.</p>' +
      '<p class="cf-lead">Sans ferme propos, il n’y a pas de vraie contrition : choisissez un point précis sur lequel vous corriger, et une occasion de péché à fuir.</p>' +
      cfPr('Acte de contrition', '', 'Mon Dieu, j’ai un très grand regret de vous avoir offensé, parce que vous êtes infiniment bon, infiniment aimable, et que le péché vous déplaît. Je prends la ferme résolution, avec le secours de votre sainte grâce, de ne plus vous offenser et de faire pénitence.') +
      cfPr('Actus contritionis', 'Deus meus, ex toto corde pǽnitet me ómnium meórum peccatórum, eáque detéstor, quia peccándo non solum pœnas a te juste statútas promértus sum, sed præsértim quia offéndi te, summum bonum, ac dignum qui super ómnia dilígaris. Ideo fírmiter propóno, adjuvánte grátia tua, de cétero me non peccatúrum peccandíque occasiónes próximas fugitúrum. Amen.', 'Mon Dieu, je regrette de tout mon cœur tous mes péchés et je les déteste, parce qu’en péchant j’ai mérité les peines que vous avez justement établies, mais surtout parce que je vous ai offensé, vous le bien suprême, digne d’être aimé par-dessus toute chose. C’est pourquoi je prends la ferme résolution, avec le secours de votre grâce, de ne plus pécher et de fuir les occasions prochaines de péché. Ainsi soit-il.');
    if (i === 3) { const list = cfList(d);
      return '<h3 class="cf-h">Au confessionnal</h3><p class="cf-lead">À genoux, on attend que le prêtre ouvre la grille. Voici le déroulement traditionnel.</p>' +
        '<ol class="cf-flow">' +
        '<li><span class="cf-who">Vous</span> Faites le signe de croix et dites : <q>Bénissez-moi, mon Père, parce que j’ai péché.</q><small>Benedic mihi, Pater, quia peccávi.</small></li>' +
        '<li><span class="cf-who pr">Le prêtre</span> vous bénit : <i>Dóminus sit in corde tuo et in lábiis tuis, ut digne et competénter confiteáris peccáta tua. In nómine Patris, et Fílii ✠, et Spíritus Sancti. Amen.</i><small>Que le Seigneur soit dans votre cœur et sur vos lèvres, pour que vous confessiez vos péchés dignement et comme il faut.</small></li>' +
        '<li><span class="cf-who">Vous</span> Dites la première partie du Confiteor : <q>Je confesse à Dieu tout-puissant, à la bienheureuse Marie toujours Vierge, à saint Michel Archange, à saint Jean-Baptiste, aux saints Apôtres Pierre et Paul, à tous les Saints, et à vous, mon Père, que j’ai beaucoup péché, en pensées, en paroles et en actions : c’est ma faute, c’est ma faute, c’est ma très grande faute.</q></li>' +
        '<li><span class="cf-who">Vous</span> <q>Ma dernière confession remonte à ' + (since ? since : '…') + '. Depuis, je m’accuse de :</q>' +
          (list.length ? '<ul class="cf-acc">' + list.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '<p class="cf-empty">Votre liste est vide : cochez vos péchés dans l’étape « Examen », ou dites-les simplement de mémoire.</p>') + '</li>' +
        '<li><span class="cf-who">Vous</span> Terminez : <q>Je m’accuse de ces péchés et de tous ceux dont je ne me souviens pas. J’en demande pardon à Dieu, et à vous, mon Père, la pénitence et l’absolution.</q><small>Puis, si l’on veut, la fin du Confiteor : « C’est pourquoi je supplie la bienheureuse Marie toujours Vierge… de prier pour moi le Seigneur notre Dieu. »</small></li>' +
        '<li><span class="cf-who pr">Le prêtre</span> donne des conseils et une <b>pénitence</b>. Écoutez-la bien (vous pouvez la noter après : « Ma pénitence » dans l’étape suivante).</li>' +
        '<li><span class="cf-who">Vous</span> Pendant que le prêtre donne l’absolution, dites l’<b>acte de contrition</b> à voix basse.' +
          '<small class="cf-abs"><i>Misereátur tui omnípotens Deus, et dimíssis peccátis tuis, perdúcat te ad vitam ætérnam. Amen. Indulgéntiam, absolutiónem et remissiónem peccatórum tuórum tríbuat tibi omnípotens et miséricors Dóminus. Amen. Dóminus noster Jesus Christus te absólvat ; et ego auctoritáte ipsíus te absólvo ab omni vínculo excommunicatiónis et interdícti, in quantum possum et tu índiges. Deínde ego te absólvo a peccátis tuis, in nómine Patris, et Fílii ✠, et Spíritus Sancti. Amen.</i><br>Que Dieu tout-puissant ait pitié de vous, qu’il vous pardonne vos péchés et vous conduise à la vie éternelle. Que le Seigneur tout-puissant et miséricordieux vous accorde le pardon, l’absolution et la rémission de vos péchés. Que notre Seigneur Jésus-Christ vous absolve ; et moi, par son autorité, je vous délie de tout lien d’excommunication et d’interdit, autant que je le peux et que vous en avez besoin. Et ensuite je vous absous de vos péchés, au nom du Père, et du Fils ✠, et du Saint-Esprit. Ainsi soit-il.</small>' +
          '<small class="cf-abs"><i>Pássio Dómini nostri Jesu Christi, mérita beátæ Maríæ Vírginis et ómnium Sanctórum, quidquid boni féceris et mali sustinúeris, sint tibi in remissiónem peccatórum, augméntum grátiæ et prǽmium vitæ ætérnæ. Amen.</i><br>Que la Passion de notre Seigneur Jésus-Christ, les mérites de la bienheureuse Vierge Marie et de tous les Saints, tout le bien que vous ferez et tout le mal que vous supporterez, vous obtiennent la rémission des péchés, l’accroissement de la grâce et la récompense de la vie éternelle. Ainsi soit-il.</small></li>' +
        '<li><span class="cf-who pr">Le prêtre</span> <i>Vade in pace.</i> (Allez en paix.) <span class="cf-who">Vous</span> <q>Deo grátias</q> ou <q>Merci, mon Père.</q> Puis retirez-vous pour faire votre pénitence.</li>' +
        '</ol>';
    }
    return '<h3 class="cf-h">Après la confession</h3>' +
      '<label class="cf-note"><span>Ma pénitence</span><input type="text" data-cf-pen value="' + esc(d.pen || '') + '" placeholder="Ex. : une dizaine de chapelet"></label>' +
      '<p class="cf-lead">Faites votre pénitence dès que possible, avec attention. Remerciez Dieu de son pardon, et gardez votre bonne résolution.</p>' +
      cfPr('Action de grâces après la confession', '', 'Mon Dieu, je vous remercie de tout mon cœur de m’avoir pardonné par votre infinie miséricorde. Me voici réconcilié avec vous : gardez-moi dans votre grâce. Je renouvelle ma résolution de ne plus vous offenser et de fuir les occasions de péché. Sainte Vierge Marie, mon ange gardien, mon saint patron, aidez-moi à être fidèle. Ainsi soit-il.') +
      '<button class="btn primary cf-done" data-cf="done">Ma confession est faite</button><p class="cf-priv">Enregistre la date d’aujourd’hui comme dernière confession et efface votre liste (la pénitence reste notée jusqu’à ce que vous l’effaciez).</p>';
  }
  function cfShow() {
    cqVu('cf', CF.i, CF_STEPS.length);
    const el = $('#confess'); if (!el) return;
    el.querySelectorAll('.cf-tabs button').forEach((b, i) => b.setAttribute('aria-pressed', i === CF.i));
    el.querySelector('.cf-in').innerHTML = cfStep(CF.i);
    el.querySelector('[data-cf="prev"]').disabled = CF.i === 0;
    const nx = el.querySelector('[data-cf="next"]'); nx.hidden = CF.i === CF_STEPS.length - 1; nx.textContent = (CF_STEPS[CF.i + 1] || '') + ' ›';
    el.querySelector('.spage-body').scrollTop = 0;
    const t = el.querySelector('.cf-tabs [aria-pressed="true"]'); if (t && t.scrollIntoView) try { t.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
  }
  function cfOpen(step) {
    let el = $('#confess');
    if (!el) {
      el = document.createElement('section'); el.id = 'confess'; el.className = 'spage cf'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Se confesser'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-cf="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Se confesser</h2></div>' +
        '<div class="cf-tabs" role="tablist">' + CF_STEPS.map((s, i) => '<button data-cf-step="' + i + '"><b>' + (i + 1) + '</b> ' + s + '</button>').join('') + '</div>' +
        '<div class="spage-body"><div class="sheet-in cf-in"></div><div class="sheet-in cf-nav"><button class="btn" data-cf="prev" aria-label="Étape précédente">‹</button><button class="btn primary" data-cf="next"></button></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-cf], [data-cf-step]'); if (!b) return;
        if (b.dataset.cfStep) { CF.i = +b.dataset.cfStep; cfShow(); return; }
        const a = b.dataset.cf;
        if (a === 'close') cfClose(); else if (a === 'prev') { CF.i = Math.max(0, CF.i - 1); cfShow(); } else if (a === 'next') { CF.i = Math.min(CF_STEPS.length - 1, CF.i + 1); cfShow(); }
        else if (a === 'done') { const d = cfData(); store('missel-conf-last', new Date().toISOString().slice(0, 10)); cfSave({ c: {}, note: '', pen: d.pen || '' }); deoGratias('Votre liste est effacée. Allez en paix.', 'Confession faite'); cfShow(); }
      });
      el.addEventListener('change', e => {
        const t = e.target, d = cfData();
        if (t.dataset.cfQ) { if (t.checked) d.c[t.dataset.cfQ] = 1; else delete d.c[t.dataset.cfQ]; cfSave(d);
          const st = el.querySelector('.spage-body').scrollTop; cfShow(); el.querySelector('.spage-body').scrollTop = st; }
        else if (t.dataset.cfN) { const n = Math.max(1, parseInt(t.value, 10) || 1); if (d.c[t.dataset.cfN]) { d.c[t.dataset.cfN] = n; cfSave(d); } }
        else if (t.hasAttribute('data-cf-last')) { if (t.value) store('missel-conf-last', t.value); else try { localStorage.removeItem('missel-conf-last'); } catch (er) {} }
      });
      el.addEventListener('input', e => { const t = e.target; if (t.hasAttribute('data-cf-note')) { const d = cfData(); d.note = t.value; cfSave(d); } else if (t.hasAttribute('data-cf-pen')) { const d = cfData(); d.pen = t.value; cfSave(d); } });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') cfClose(); });
    }
    CF.i = step || 0; cfShow();
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function cfClose() { const el = $('#confess'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.cfOpen = cfOpen;
  document.addEventListener('click', e => { const b = e.target.closest('[data-cf-open]'); if (!b) return; e.preventDefault(); cfOpen(); });
  // ------------------------------------------------------------------ widget de l'écran d'accueil (app des stores seulement ; préparé le 5 déc. 2026)
  // L'app donne au widget les 14 prochains jours (fête, couleur, classe) ; le widget (code natif dans tools/widget/) les affiche
  // sans rien calculer. Extension Capacitor maison « MissaleWidget » (à ajouter à l'emballage) ; sur le site, rien ne se passe.
  const WG_COL = { blanc: '#efe4c8', or: '#b8912e', rouge: '#b0201f', vert: '#2f7a4b', violet: '#6a3d8f', rose: '#b94c78', noir: '#2b2b2b' };
  function widgetSync() {
    const W = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.MissaleWidget; if (!W) return;
    try {
      const t = new Date(), jours = [];
      for (let k = 0; k < 14; k++) { const d = new Date(t.getFullYear(), t.getMonth(), t.getDate() + k), r = Calendar1962.computeDay(d);
        jours.push({ d: iso(d), t: dayTitle(r), c: r.color, hex: WG_COL[r.color] || '#7a6a4a', cl: classLbl(r.classe), nom: COLOR_NAME[r.color] }); }
      W.set({ json: JSON.stringify({ v: 1, jours }) }).catch(() => {});
    } catch (e) {}
  }
  setTimeout(widgetSync, 3000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) widgetSync(); });
  // ------------------------------------------------------------------ vie du saint du jour (demande de Ludwig, 5 déc. 2026)
  // Leçons historiques du Bréviaire romain (latin + français), tirées de Divinum Officium (MIT) par tools/saints.py → data/saints/MM.json
  const ST = { m: {} };
  async function stGet(d) {
    let r; try { r = Calendar1962.computeDay(d); } catch (e) { return null; }
    for (const k of [r.winner].concat(r.commemorations || []).filter(k => /^Sancti\/\d\d-/.test(k))) {
      const mo = k.slice(7, 9);
      const M = await (ST.m[mo] || (ST.m[mo] = getJSON('data/saints/' + mo + '.json').catch(e => { delete ST.m[mo]; return {}; })));
      const x = M[k] || M[k.replace(/[a-z]+$/, '')];
      if (x) { const t = x.t || (k === r.winner ? dayTitle(r) : '');
        return Object.assign({ k, saint: /^(S|SS|Ss|Ste|Stes|Sts|Les Ss|B|Bse|Bx)\.?\s/.test(t), t: t || dayTitle(r) }, x); }
    }
    return null;
  }
  async function stByKey(k) {
    const mo = k.slice(7, 9), M = await (ST.m[mo] || (ST.m[mo] = getJSON('data/saints/' + mo + '.json').catch(e => { delete ST.m[mo]; return {}; })));
    const x = M[k] || M[k.replace(/[a-z]+$/, '')]; return x ? Object.assign({ k, saint: true }, x) : null;
  }
  const stLang = () => store('missel-st-lang') || 'fr';
  async function stShow() {
    const el = $('#saint'); if (!el) return; const x = ST.key ? await stByKey(ST.key) : await stGet(ST.d), L = stLang();
    el.querySelectorAll('.of-lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.stL === L)));
    const box = el.querySelector('.cf-in'); if (!x) { box.innerHTML = '<p class="cf-lead">Pas de récit pour ce jour.</p>'; return; }
    const col = (a, cls, lg) => '<div class="of-col ' + cls + '" lang="' + lg + '">' + a.map(p => '<p>' + esc(p) + '</p>').join('') + '</div>';
    // la vie du saint se lit aussi à voix haute, avec la voix du téléphone (Ludwig, 7 déc. 2026)
    box.innerHTML = '<div class="st-hd"><h3 class="cf-h">' + esc(x.t) + '</h3>' + voixBtn(null, { t: 'Écouter la vie du saint', l: L === 'la' ? 'la' : 'fr', tts: () => (L === 'la' ? x.la : x.fr).join(' ') }) + '</div>' +
      (L === 'both' ? '<section class="of-part st-part">' + col(x.fr, 'fr', 'fr') + col(x.la, 'la', 'la') + '</section>' : '<section class="of-part one st-part">' + (L === 'la' ? col(x.la, 'la', 'la') : col(x.fr, 'fr', 'fr')) + '</section>') +
      '<p class="of-src">Leçon historique du Bréviaire romain, d’après Divinum Officium (licence MIT).</p>';
    el.querySelector('.spage-body').scrollTop = 0;
  }
  function stOpen(d, key) {
    let el = $('#saint');
    if (!el) {
      el = document.createElement('section'); el.id = 'saint'; el.className = 'spage cf of st'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Vie du saint'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-st="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Vie du saint</h2></div>' +
        '<div class="of-bar"><div class="of-lang" role="group" aria-label="Langue"><button data-st-l="fr">Français</button><button data-st-l="both">Les deux</button><button data-st-l="la">Latin</button></div></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { const b = e.target.closest('[data-st], [data-st-l]'); if (!b) return;
        if (b.dataset.stL) { store('missel-st-lang', b.dataset.stL); stShow(); } else stClose(); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') stClose(); });
    }
    ST.d = d || new Date(); ST.key = key || null; stShow();
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function stClose() { const el = $('#saint'); if (!el || el.hidden) return; voixStop(); el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  document.addEventListener('click', e => { const b = e.target.closest('[data-st-open], [data-st-key]'); if (!b) return; e.preventDefault(); if (b.dataset.stKey) stOpen(null, b.dataset.stKey); else stOpen(fromIso(b.dataset.stOpen)); });
  // ------------------------------------------------------------------ carnet de prière (demande de Ludwig, 5 déc. 2026)
  // Mes intentions, mes défunts, mes saints patrons (plusieurs) : SEULEMENT dans le téléphone (missel-intentions, missel-defunts,
  // missel-patrons) ; rappels par notifications du téléphone (LocalNotifications), jamais de serveur.
  const CN = { tab: 'int', q: '', all: null };
  const cnGet = k => { try { return JSON.parse(store(k) || '[]') || []; } catch (e) { return []; } };
  const cnSet = (k, v) => store(k, JSON.stringify(v));
  const cnId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const cnDate = s => { const d = fromIso(s); return d ? d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''; };
  // tous les saints qui ont une fête (titres français), pour choisir ses patrons
  async function cnSaints() {
    if (!CN.all) CN.all = getJSON('data/saints/liste.json').then(L => L.map(x => Object.assign({ md: x.k.slice(7, 12) }, x))).catch(e => { CN.all = null; return []; });
    return CN.all;
  }
  const mdFmt = md => { const [m, d] = md.split('-').map(Number); return new Date(2000, m - 1, d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }); };
  // résolutions : « tenue N jours sur M » et les deux boutons du jour
  function resStat(x) { const v = Object.values(x.log || {}), n = v.filter(Boolean).length; return v.length ? 'Tenue ' + n + ' jour' + (n > 1 ? 's' : '') + ' sur ' + v.length : 'Depuis le ' + cnDate(x.d); }
  function resBtns(x, td) { const v = (x.log || {})[td];
    return v === undefined ? '<span class="res-b"><button class="btn" data-res-mark="' + x.id + '|1">Tenue aujourd’hui</button><button class="btn" data-res-mark="' + x.id + '|0">Pas tenue</button></span>'
      : '<span class="res-ok">Aujourd’hui : ' + (v ? 'tenue, Deo gratias !' : 'pas tenue, on recommence demain.') + ' <button class="res-chg" data-res-mark="' + x.id + '|' + (v ? 0 : 1) + '">Changer</button></span>'; }
  document.addEventListener('click', e => { const b = e.target.closest('[data-res-mark]'); if (!b) return; e.preventDefault();
    const [id, v] = b.dataset.resMark.split('|'), td = iso(new Date());
    cnSet('missel-resol', cnGet('missel-resol').map(x => x.id === id ? Object.assign(x, { log: Object.assign({}, x.log, { [td]: +v }) }) : x));
    if (+v) deoGratias('Continuez demain, avec la grâce de Dieu.', 'Résolution tenue');
    if ($('#carnet') && !$('#carnet').hidden) cnShow(true); else if (S.sect === 'accueil') showAccueil(); });
  // examen particulier selon saint Ignace (Exercices spirituels, n° 24-31) (demande de Ludwig, 6 déc. 2026) :
  // un seul défaut (ou une vertu) à la fois ; le matin on se le propose, à midi et le soir on compte ses chutes, et on compare les jours.
  // missel-expart = {t: sujet, d: date de début, log: {iso: {m: chutes du matin à midi, s: de midi au soir}}}. Rien ne quitte le téléphone.
  const EX_IDEES = ['La médisance', 'L’impatience', 'La colère', 'La paresse au lever', 'Les jugements téméraires', 'La gourmandise', 'Les distractions volontaires dans la prière', 'L’orgueil (vouloir avoir raison)', 'La curiosité inutile (écrans)', 'La douceur envers le prochain', 'La présence de Dieu dans la journée', 'L’obéissance'];
  const exGet = () => { try { return JSON.parse(store('missel-expart') || 'null'); } catch (e) { return null; } };
  const exSet = v => store('missel-expart', v ? JSON.stringify(v) : '');
  function exHTML() {
    const X = exGet(), td = iso(new Date());
    let h = '<h3 class="cf-h">Mon examen particulier</h3><p class="cf-lead">La méthode de saint Ignace : on combat <b>un seul défaut</b> (ou on travaille une seule vertu) pendant plusieurs semaines. Le matin, on se le propose ; à midi puis le soir, on compte ses chutes et on demande pardon ; chaque jour, on compare avec la veille.</p>';
    if (!X) return h + '<form class="cn-add" data-cn-form="ex"><input type="text" maxlength="80" placeholder="Le défaut ou la vertu" aria-label="Sujet de l’examen particulier" list="exIdees"><datalist id="exIdees">' + EX_IDEES.map(t => '<option value="' + esc(t) + '">').join('') + '</datalist><button class="btn primary">Commencer</button></form>' +
      '<div class="ex-idees">' + EX_IDEES.map(t => '<button class="btn" data-ex-pick="' + esc(t) + '">' + esc(t) + '</button>').join('') + '</div>';
    const L = X.log[td] || { m: 0, s: 0 }, pm = new Date().getHours() >= 12;
    const cnt = (k, t) => '<div class="ex-c"><span>' + t + '</span><button class="ex-pm" data-ex-add="' + k + '|-1" aria-label="Une chute de moins">−</button><b aria-live="polite">' + (L[k] || 0) + '</b><button class="ex-pm" data-ex-add="' + k + '|1" aria-label="Une chute de plus">+</button></div>';
    // les 14 derniers jours : une barre par jour (chutes du jour), pour voir si l'on progresse
    const days = [...Array(14)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 13 + i); const k = iso(d), v = X.log[k]; return { k, n: v ? (v.m || 0) + (v.s || 0) : null, d }; });
    const mx = Math.max(3, ...days.map(x => x.n || 0));
    const nDays = Math.round((fromIso(td) - fromIso(X.d)) / 864e5) + 1;
    h += '<div class="ex-card"><p class="ex-k">Depuis ' + nDays + ' jour' + (nDays > 1 ? 's' : '') + '</p><p class="ex-t">' + esc(X.t) + '</p>' +
      '<p class="ex-q">' + (pm ? 'Ce soir : combien de fois depuis midi ? Et ce matin ?' : 'À midi : combien de fois depuis le lever ?') + '</p>' + cnt('m', 'Du lever à midi') + cnt('s', 'De midi au soir') +
      '<div class="ex-ch" role="img" aria-label="Chutes des 14 derniers jours">' + days.map(x => '<span class="ex-bar' + (x.k === td ? ' now' : '') + '" title="' + x.d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ' : ' + (x.n == null ? 'non noté' : x.n) + '"><i style="height:' + (x.n == null ? 0 : Math.max(4, Math.round(x.n / mx * 100))) + '%"></i><small>' + x.d.getDate() + '</small></span>').join('') + '</div>' +
      '<p class="cf-priv">Chaque barre : les chutes d’un jour. Elles doivent baisser peu à peu ; quand le défaut est vaincu, passez à un autre.</p>' +
      '<div class="nv-act"><button class="btn" data-ex-new="1">Changer de sujet</button></div></div>' +
      '<details class="cn-old"><summary>Comment faire</summary><p>Le matin, au lever, proposez-vous de vous garder de ce défaut. À midi, demandez à Dieu la grâce de vous rappeler combien de fois vous y êtes tombé, comptez-les, et proposez-vous de faire mieux jusqu’au soir. Le soir, faites de même pour l’après-midi, et comparez avec le matin et avec la veille. Saint Ignace conseille de porter la main à la poitrine, en signe de regret, chaque fois qu’on y tombe.</p></details>';
    return h;
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-ex-add], [data-ex-pick], [data-ex-new]'); if (!a) return; e.preventDefault();
    if (a.dataset.exPick) { exSet({ t: a.dataset.exPick, d: iso(new Date()), log: {} }); toast('Que Dieu vous aide.'); }
    else if (a.dataset.exNew) { if (!confirm('Changer de sujet ? Le suivi de « ' + (exGet() || {}).t + ' » sera effacé.')) return; exSet(null); }
    else { const X = exGet(); if (!X) return; const [k, d] = a.dataset.exAdd.split('|'), td = iso(new Date()), L = X.log[td] || { m: 0, s: 0 }; L[k] = Math.max(0, (L[k] || 0) + +d); X.log[td] = L; exSet(X); }
    cnShow(true); });
  async function cnHTML() {
    const tabs = [['jr', 'Journal'], ['ex', 'Examen'], ['int', 'Intentions'], ['def', 'Défunts'], ['pat', 'Patrons']];
    let h = '<div class="cn-tabs" role="tablist">' + tabs.map(([k, t]) => '<button data-cn-tab="' + k + '" aria-pressed="' + (CN.tab === k) + '">' + t + '</button>').join('') + '</div>';
    if (CN.tab === 'int') {
      // choix de Ludwig : aucun mot sur la réponse de Dieu ; on prie depuis N jours, puis « Rendre grâce » range l'intention dans « Anciennes intentions » (champ g = date)
      const A = cnGet('missel-intentions'), L = A.filter(x => !x.ok && !x.g), O = A.filter(x => x.ok || x.g), today = fromIso(iso(new Date()));
      const since = x => { const n = Math.round((today - fromIso(x.d)) / 864e5); return n <= 0 ? 'Confiée aujourd’hui' : 'Je prie pour cela depuis ' + n + ' jour' + (n > 1 ? 's' : ''); };
      h += '<p class="cf-lead">Notez ce que vous confiez à Dieu. Quand vous voulez la retirer, rendez grâce : elle va dans vos anciennes intentions.</p>' +
        '<form class="cn-add" data-cn-form="int"><input type="text" maxlength="200" placeholder="Une intention (ex. : la santé de ma mère)" aria-label="Nouvelle intention"><button class="btn primary">Ajouter</button></form>' +
        (L.length ? '<ul class="cn-l">' + L.map(x => '<li><div><b>' + esc(x.t) + '</b><small>' + since(x) + '</small></div><button class="btn" data-cn-grace="' + x.id + '">Rendre grâce</button></li>').join('') + '</ul>' : '<p class="cf-priv">Aucune intention pour l’instant.</p>');
      if (O.length) h += '<details class="cn-old"><summary>Anciennes intentions (' + O.length + ')</summary><ul class="cn-l">' + O.map(x => '<li><div><b>' + esc(x.t) + '</b><small>Confiée le ' + esc(cnDate(x.d)) + (x.g ? ' · grâce rendue le ' + esc(cnDate(x.g)) : '') + '</small></div><button class="cn-del" data-cn-del="int|' + x.id + '" aria-label="Supprimer">×</button></li>').join('') + '</ul></details>';
    } else if (CN.tab === 'jr') {
      // journal spirituel et résolutions (demande de Ludwig, 5 déc. 2026) : missel-resol [{id,t,d,log:{iso:1|0}}], missel-journal [{id,d,t}]
      const RS = cnGet('missel-resol'), J = cnGet('missel-journal'), td = iso(new Date());
      h += '<h3 class="cf-h">Mes résolutions</h3><p class="cf-lead">Une résolution à tenir (par exemple : ne pas médire, prier le chapelet chaque jour). Le soir, l’application vous demande si vous l’avez tenue.</p>' +
        '<form class="cn-add" data-cn-form="res"><input type="text" maxlength="160" placeholder="Une résolution" aria-label="Nouvelle résolution"><button class="btn primary">Ajouter</button></form>' +
        (RS.length ? '<ul class="cn-l">' + RS.map(x => '<li class="cn-res-i"><div><b>' + esc(x.t) + '</b><small>' + resStat(x) + '</small>' + resBtns(x, td) + '</div><button class="cn-del" data-cn-del="res|' + x.id + '" aria-label="Retirer">×</button></li>').join('') + '</ul>' : '') +
        '<h3 class="cf-h">Mon journal</h3><p class="cf-lead">Une grâce reçue, une pensée après la messe, une lumière dans la prière : notez-la, avec la date.</p>' +
        '<form class="cn-add cn-jr" data-cn-form="jr"><textarea rows="3" maxlength="4000" placeholder="Écrire…" aria-label="Nouvelle page du journal"></textarea><button class="btn primary">Enregistrer</button></form>' +
        (J.length ? '<ul class="cn-l cn-jl">' + J.map(x => '<li><div><small>' + esc(cnDate(x.d)) + '</small><p>' + esc(x.t) + '</p></div><button class="cn-del" data-cn-del="jr|' + x.id + '" aria-label="Supprimer">×</button></li>').join('') + '</ul>' : '') +
        '<p class="cf-priv">Rien ne quitte votre téléphone : pensez à le sauvegarder de temps en temps, pour ne rien perdre en changeant de téléphone.</p><div class="nv-act"><button class="btn" data-bk="save">Sauvegarder mes données</button></div>';
    } else if (CN.tab === 'ex') {
      h += exHTML();
    } else if (CN.tab === 'def') {
      const L = cnGet('missel-defunts');
      h += '<p class="cf-lead">Les personnes qui vous ont quitté. Le jour anniversaire de leur mort, et pendant le mois de novembre, l’application vous invite à prier pour elles.</p>' +
        '<form class="cn-add cn-add2" data-cn-form="def"><input type="text" maxlength="80" placeholder="Prénom et nom" aria-label="Nom du défunt"><label><span>Décédé(e) le</span><input type="date" aria-label="Date du décès (facultatif)"></label><button class="btn primary">Ajouter</button></form>' +
        (L.length ? '<ul class="cn-l">' + L.map(x => '<li><div><b>' + esc(x.n) + '</b><small>' + (x.d ? 'Décédé(e) le ' + esc(cnDate(x.d)) : 'Date non indiquée') + '</small></div><button class="cn-del" data-cn-del="def|' + x.id + '" aria-label="Supprimer">×</button></li>').join('') + '</ul>' +
          '<div class="nv-act"><button class="btn" data-home-open="prieres|deprofundis">De profundis</button><button class="btn" data-home-open="prieres|requiem">Prière pour les défunts</button></div>' : '<p class="cf-priv">Personne pour l’instant.</p>') +
        '<p class="cf-priv">' + (LN() ? 'Une notification vous le rappelle le jour anniversaire et le 2 novembre.' : 'Dans l’application installée depuis l’App Store ou le Play Store, une notification vous le rappelle.') + ' Rien ne quitte votre téléphone.</p>';
    } else {
      const P = cnGet('missel-patrons'), all = CN.allL = await cnSaints(), mine = P.map(k => all.find(x => x.k === k)).filter(Boolean);
      h += '<p class="cf-lead">Votre saint patron (celui de votre prénom, de votre baptême ou de votre confirmation), et ceux de vos proches : vous en choisissez autant que vous voulez. Le jour de leur fête, l’application vous le rappelle (et raconte leur vie, quand le bréviaire la donne).</p>' +
        (mine.length ? '<ul class="cn-l">' + mine.map(x => '<li><div><b>' + esc(x.t) + '</b><small>Fête le ' + esc(mdFmt(x.md)) + '</small></div>' + (x.vie ? '<button class="btn" data-st-key="' + x.k + '">Sa vie</button>' : '') + '<button class="cn-del" data-cn-del="pat|' + x.k + '" aria-label="Retirer">×</button></li>').join('') + '</ul>' : '') +
        '<label class="cn-q"><span>Ajouter un saint</span><input type="search" data-cn-q value="' + esc(CN.q) + '" placeholder="Tapez un nom : Joseph, Thérèse, Louis…"></label><ul class="cn-l cn-res"></ul>';
    }
    return h;
  }
  function cnRes() {
    const el = $('#carnet .cn-res'); if (!el || !CN.allL) return;
    // « saint Joseph », « st joseph », « Joseph » trouvent tous « St Joseph » : on ignore les mots saint/sainte/St/S./SS. des deux côtés (demande de Ludwig)
    const SW = /^(saint|sainte|saints|saintes|st|ste|sts|stes|ss|s|bienheureux|bienheureuse|bx)$/;
    const words = t => normQ(t).replace(/[.,;:’'()-]/g, ' ').split(/\s+/).filter(w => w && !SW.test(w));
    const qw = words(CN.q.trim()), q = qw.join(' '), P = cnGet('missel-patrons');
    const R = q.length < 2 ? [] : CN.allL.filter(x => { if (P.includes(x.k)) return false; const t = ' ' + words(x.t).join(' ') + ' '; return qw.every(w => t.includes(w)); })
      .sort((a, b) => (words(a.t)[0] === qw[0] ? 0 : 1) - (words(b.t)[0] === qw[0] ? 0 : 1)).slice(0, 30);
    el.innerHTML = R.map(x => '<li><div><b>' + esc(x.t) + '</b><small>Fête le ' + esc(mdFmt(x.md)) + '</small></div><button class="btn primary" data-cn-pat="' + x.k + '">Choisir</button></li>').join('') +
      (q.length >= 2 && !R.length ? '<li class="cn-none">Aucun saint trouvé avec ce nom.</li>' : '');
  }
  async function cnShow(keep) {
    const el = $('#carnet'); if (!el) return; const b = el.querySelector('.spage-body'), st = b.scrollTop;
    el.querySelector('.cf-in').innerHTML = await cnHTML(); cnRes(); b.scrollTop = keep ? st : 0;
    cnTabsFit(el.querySelector('.cn-tabs'));
  }
  // onglets du carnet : l'onglet choisi reste visible, fondu sur le bord où d'autres onglets sont cachés (audit du 18 déc. 2026)
  function cnTabsFit(t) {
    if (!t) return;
    const edge = () => { const m = t.scrollWidth - t.clientWidth; t.classList.toggle('fade-l', m > 2 && t.scrollLeft > 2); t.classList.toggle('fade-r', m > 2 && t.scrollLeft < m - 2); };
    const a = t.querySelector('[aria-pressed="true"]');
    if (a) { const r = a.getBoundingClientRect(), R = t.getBoundingClientRect(), M = 44;
      if (r.right > R.right - M) t.scrollLeft += r.right - R.right + M; else if (r.left < R.left + M) t.scrollLeft -= R.left + M - r.left; }
    edge(); t.addEventListener('scroll', edge, { passive: true });
    requestAnimationFrame(edge);
  }
  // rappels : patrons (chaque année, le jour de la fête à 8 h), défunts (anniversaire à 9 h, et le 2 novembre)
  async function cnNotif() {
    const N = LN(); if (!N) return;
    try {
      const old = []; for (let i = 0; i < 100; i++) old.push({ id: 5500 + i }); await N.cancel({ notifications: old }).catch(() => {});
      const all = await cnSaints(), L = [];
      cnGet('missel-patrons').slice(0, 30).forEach((k, i) => { const x = all.find(y => y.k === k); if (!x) return; const [m, d] = x.md.split('-').map(Number);
        L.push({ id: 5500 + i, title: 'Fête de votre saint patron', body: x.t + ' : priez-le aujourd’hui de veiller sur vous.', schedule: { on: { month: m, day: d, hour: 8, minute: 0 }, allowWhileIdle: true }, extra: { open: 'pat|' + k } }); });
      const D = cnGet('missel-defunts');
      D.filter(x => x.d).slice(0, 60).forEach((x, i) => { const dd = fromIso(x.d);
        L.push({ id: 5530 + i, title: 'Anniversaire de la mort de ' + x.n, body: 'Priez pour le repos de son âme : « Donnez-lui, Seigneur, le repos éternel. »', schedule: { on: { month: dd.getMonth() + 1, day: dd.getDate(), hour: 9, minute: 0 }, allowWhileIdle: true }, extra: { open: 'prieres|requiem' } }); });
      if (D.length) L.push({ id: 5599, title: 'Jour des morts', body: 'Aujourd’hui, priez pour vos défunts : ' + D.slice(0, 4).map(x => x.n).join(', ') + (D.length > 4 ? '…' : '') + '.', schedule: { on: { month: 11, day: 2, hour: 9, minute: 0 }, allowWhileIdle: true }, extra: { open: 'cn|def' } });
      if (L.length) { const perm = await N.requestPermissions(); if (perm && perm.display !== 'granted') return; await N.schedule({ notifications: L }); }
    } catch (e) {}
  }
  function cnOpen(tab) {
    let el = $('#carnet');
    if (!el) {
      el = document.createElement('section'); el.id = 'carnet'; el.className = 'spage cf cn'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Mon carnet de prière'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-cn-close="1" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Mon carnet</h2></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('submit', e => { const f = e.target.closest('[data-cn-form]'); if (!f) return; e.preventDefault();
        const [a, b] = f.querySelectorAll('input, textarea'); const v = a.value.trim(); if (!v) { a.focus(); return; }
        if (f.dataset.cnForm === 'ex') { exSet({ t: v, d: iso(new Date()), log: {} }); toast('Que Dieu vous aide.'); }
        else if (f.dataset.cnForm === 'res') { const L = cnGet('missel-resol'); L.push({ id: cnId(), t: v, d: iso(new Date()), log: {} }); cnSet('missel-resol', L); }
        else if (f.dataset.cnForm === 'jr') { const L = cnGet('missel-journal'); L.unshift({ id: cnId(), t: v, d: iso(new Date()) }); cnSet('missel-journal', L); toast('C’est noté.'); }
        else if (f.dataset.cnForm === 'int') { const L = cnGet('missel-intentions'); L.unshift({ id: cnId(), t: v, d: iso(new Date()) }); cnSet('missel-intentions', L); }
        else { const L = cnGet('missel-defunts'); L.push({ id: cnId(), n: v, d: b.value || '' }); cnSet('missel-defunts', L); cnNotif(); toast('Requiescat in pace.'); }
        cnShow(true); });
      el.addEventListener('input', e => { if (e.target.hasAttribute('data-cn-q')) { CN.q = e.target.value; cnRes(); } });
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-cn-tab], [data-cn-close], [data-cn-grace], [data-cn-del], [data-cn-pat]'); if (!b) return;
        if (b.dataset.cnTab) { CN.tab = b.dataset.cnTab; cnShow(); return; }
        if (b.dataset.cnClose) { cnClose(); return; }
        if (b.dataset.cnGrace) { if (!confirm('Rendre grâce à Dieu pour cette intention ? Elle ira dans « Anciennes intentions ».')) return;
          cnSet('missel-intentions', cnGet('missel-intentions').map(x => x.id === b.dataset.cnGrace ? Object.assign(x, { g: iso(new Date()) }) : x)); deoGratias('Cette intention rejoint vos anciennes intentions.', 'Action de grâce'); cnShow(true); return; }
        if (b.dataset.cnDel) { const [t, id] = b.dataset.cnDel.split('|'), k = { int: 'missel-intentions', def: 'missel-defunts', pat: 'missel-patrons', res: 'missel-resol', jr: 'missel-journal' }[t];
          if (t !== 'pat' && !confirm('Supprimer ?')) return;
          cnSet(k, cnGet(k).filter(x => (t === 'pat' ? x : x.id) !== id)); if (t === 'def' || t === 'pat') cnNotif(); cnShow(true); return; }
        if (b.dataset.cnPat) { const P = cnGet('missel-patrons'); if (!P.includes(b.dataset.cnPat)) P.push(b.dataset.cnPat); cnSet('missel-patrons', P); CN.q = ''; cnNotif(); toast('Saint patron ajouté.'); cnShow(true); return; }
      });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') cnClose(); });
    }
    if (tab) CN.tab = tab; cnShow();
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function cnClose() { const el = $('#carnet'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); if (S.sect === 'accueil') showAccueil(); }
  window.cnOpen = cnOpen;
  setTimeout(() => { if (LN() && (cnGet('missel-patrons').length || cnGet('missel-defunts').length)) cnNotif(); }, 3500);
  document.addEventListener('click', e => { const b = e.target.closest('[data-cn-open]'); if (!b) return; e.preventDefault(); cnOpen(b.dataset.cnOpen === '1' ? null : b.dataset.cnOpen); });

  // Apprendre à lire le grégorien (demande de Ludwig, 6 déc. 2026) : seize leçons (approfondies le même jour), chacune avec une petite partition à écouter.
  // Les exemples sont écrits ici en gabc (pas de données à télécharger). missel-greg = [leçons comprises].
  const GR = [
    ['Le chant de l’Église', 'Le chant grégorien est le chant propre de l’Église romaine. Il porte le nom du pape <b>saint Grégoire le Grand</b> (590-604), à qui la tradition attribue sa mise en ordre ; ses mélodies ont été fixées entre le VIII<sup>e</sup> et le X<sup>e</sup> siècle. Oublié et déformé avec le temps, il a été restauré au XIX<sup>e</sup> siècle par les moines de <b>Solesmes</b>, à partir des plus anciens manuscrits, puis publié dans l’<b>édition vaticane</b> voulue par saint Pie X. <br><br>Trois choses le caractérisent : il est chanté <b>à l’unisson</b> (une seule mélodie, tous ensemble), <b>sans accompagnement obligé</b>, et <b>en latin</b>, sur les paroles mêmes de la liturgie. Ce n’est pas un ornement de la messe : c’est la prière de la messe, chantée. Écoutez ce Kyrie très simple, celui des messes de semaine.', 545],
    ['La portée', 'Le grégorien s’écrit sur une portée de <b>quatre lignes</b> (et non cinq), qui délimitent trois interlignes. Les notes sont <b>carrées</b>, héritières de l’écriture à la plume d’oie. Une note peut être <b>sur une ligne</b> (la ligne la traverse) ou <b>dans un interligne</b>. Si la mélodie monte ou descend trop, on ajoute une petite <b>ligne supplémentaire</b>. On lit de gauche à droite, et chaque note se chante sur la syllabe écrite dessous. Ici, la gamme de do à do, en montant.', '(c4) Do(c) ré(d) mi(e) fa(f) sol(g) la(h) si(i) do(j) (::)'],
    ['Les clés', 'Au début de chaque ligne, une <b>clé</b> donne le nom d’une note. La <b>clé d’ut</b> (deux petits carrés l’un au-dessus de l’autre) désigne la ligne du <b>do</b> ; la <b>clé de fa</b> (avec une petite queue à gauche) désigne la ligne du <b>fa</b>. La clé se place sur la 2<sup>e</sup>, la 3<sup>e</sup> ou la 4<sup>e</sup> ligne (comptées <b>à partir du bas</b>), selon la hauteur de la mélodie : on la déplace pour que les notes restent sur la portée. Les trois notes ci-dessous sont trois do, écrits avec trois clés différentes.', '(c4) do(j) (::) (c3) do(h) (::) (f3) fa(h) do(l) (::)'],
    ['Nommer les notes', 'Pour lire une note : partez de la clé, puis comptez en montant ou en descendant, <b>ligne, interligne, ligne</b>… chaque position est la note suivante de la gamme (do, ré, mi, fa, sol, la, si, do). Avec la clé d’ut, la note juste au-dessus de la clé est ré, celle juste au-dessous est si. Avec la clé de fa, juste au-dessus c’est sol, juste au-dessous mi. Essayez de nommer les notes de cet exemple, puis touchez « Écouter » pour vérifier : do, ré, mi, ré, do, si, do.', '(c3) do(h) ré(i) mi(j) ré(i) do(h) si(g) do.(h) (::)'],
    ['Le guidon', 'À la fin de chaque ligne de partition, une toute petite note, le <b>guidon</b>, annonce la première note de la ligne suivante : la voix sait où aller avant de tourner les yeux. Il ne se chante pas. Dans l’exemple, le guidon à la fin de la première ligne annonce le sol qui commence la seconde.', '(c4) Le(f) gui(g)don(h) an(h)non(g)ce(h) (g+) (z) la(g) sui(h)te.(g) (::)'],
    ['Les intervalles', 'L’écart entre deux notes s’appelle un <b>intervalle</b>. Deux notes voisines (do-ré) font une <b>seconde</b> ; en sautant une note (do-mi), une <b>tierce</b> ; puis la <b>quarte</b> (do-fa) et la <b>quinte</b> (do-sol). Sur la portée, c’est facile à voir : une seconde va d’une ligne à l’interligne voisin ; une tierce, d’une ligne à la ligne suivante (ou d’un interligne au suivant). Attention : entre <b>mi et fa</b>, et entre <b>si et do</b>, l’écart est plus petit (un <b>demi-ton</b>) que entre les autres notes (un ton) : chantez-les bien serrés. Pour chanter juste un grand intervalle, pensez dans votre tête aux notes qui sont entre les deux.', '(c4) do(c) ré,(d) (;) do(c) mi,(e) (;) do(c) fa,(f) (;) do(c) sol.(g) (::)'],
    ['Les notes simples', 'Le <b>punctum</b> est le carré de base. La <b>virga</b> a une petite queue à droite : elle se chante comme le punctum, et marque souvent une note un peu plus haute que ses voisines. Les <b>losanges</b> (punctum inclinatum) se trouvent en descendant, après une note plus haute : on les chante légèrement, sans traîner, comme on descend un escalier.', '(c4) Punc(h)tum(h) vir(hv)ga(hv) lo(hGFE)san(e)ges.(e) (::)'],
    ['Les neumes de deux notes', 'Quand plusieurs notes sont chantées sur la même syllabe, elles forment un <b>neume</b>. Le <b>podatus</b> (ou pes) : deux notes l’une au-dessus de l’autre, qui <b>montent</b> ; on chante d’abord celle <b>du bas</b>. La <b>clivis</b> : deux notes qui <b>descendent</b>, reliées par un trait à gauche ; on chante d’abord celle du haut. Retenez : dans un neume, on lit toujours de gauche à droite, et de bas en haut quand les notes sont superposées.', '(c4) po(gh)da(h)tus,(h) (,) cli(hg)vis,(g) (;) mon(fh)ter,(h) des(hf)cen(f)dre.(f) (::)'],
    ['Les neumes de trois notes', 'Trois notes <b>bas-haut-bas</b> : le <b>torculus</b>. Trois notes <b>haut-bas-haut</b> : le <b>porrectus</b>, dont les deux premières notes sont dessinées par un trait oblique (on chante le haut du trait, puis le bas, puis la troisième note). Trois notes qui <b>montent</b> : le <b>scandicus</b>. Trois notes qui <b>descendent</b> : le <b>climacus</b>, une virga suivie de losanges.', '(c4) tor(ghg)cu(f)lus(f) (,) por(hgh)rec(g)tus(g) (;) scan(ghi)di(h)cus(h) (,) cli(iHG)ma(f)cus.(f) (::)'],
    ['Les neumes composés', 'Les neumes plus longs sont faits de neumes simples mis bout à bout : il suffit de les décomposer. Un torculus suivi d’une note qui remonte : <b>torculus resupinus</b>. Un porrectus suivi d’une note qui redescend : <b>porrectus flexus</b>. Un podatus suivi de deux losanges : <b>pes subbipunctis</b>. Lisez lentement, note après note : ce sont toujours les mêmes briques.', '(c4) re(ghgh)su(g)pi(g)nus,(g) (;) fle(hghg)xus,(g) (;) sub(ghGF)bi(f)punc(g)tis.(g) (::)'],
    ['Les notes répétées', 'Deux ou trois petites notes sur la même ligne, côte à côte, forment une <b>distropha</b> ou une <b>tristropha</b> : on les chante comme une seule note tenue deux ou trois temps, avec une très légère reprise de la voix sur chacune, sans couper le son. On les rencontre souvent sur les notes do et fa.', '(c4) Dis(hh)tro(g)pha,(g) (;) tris(hhh)tro(g)pha.(g) (::)'],
    ['Les notes d’ornement', 'Le <b>quilisma</b>, note dentelée, se trouve en montant : on appuie et on allonge un peu la note qui le précède, puis on passe le quilisma légèrement. L’<b>oriscus</b>, petite note en forme de vague, se chante léger, en prolongeant l’élan de la note d’avant. La <b>note liquescente</b>, plus petite, se trouve sur les syllabes qui finissent par une consonne sonore (m, n, l, r…) ou une diphtongue : on la chante doucement, en passant à la syllabe suivante.', '(c4) qui(gwh)lis(h)ma,(h) (;) o(ho)ris(g)cus,(g) (;) li(hg~)ques(g)cen(gf~)te.(f) (::)'],
    ['Le rythme', 'En grégorien, il n’y a pas de mesure à battre : <b>toutes les notes ont à peu près la même durée</b>, et c’est le texte qui donne le mouvement, comme quand on lit à voix haute. Les notes se groupent naturellement par <b>deux ou par trois</b>. Le <b>point</b> après une note double sa durée, surtout à la fin des phrases. Le petit <b>trait horizontal</b> (épisème) l’allonge légèrement. Le petit <b>trait vertical</b> sous une note (ictus, dans les éditions de Solesmes) marque un appui très léger, qui aide à grouper les notes. L’accent latin est <b>léger et élevé</b>, jamais lourd.', '(c4) Ré(g\')gem(h) ve(h_)ni(g)tú(h\')rum(hi) Dó(g)mi(f)num,(g.) (;) ve(h)ní(i)te,(h) a(g_)do(f)ré(g)mus.(g.) (::)'],
    ['Les barres et les signes', 'Les <b>barres</b> sont les respirations du chant : le <b>quart de barre</b> (petite pause, sans forcément respirer), la <b>demi-barre</b> (on peut respirer), la <b>grande barre</b> (on respire, fin de phrase) et la <b>double barre</b> (fin de la pièce, ou changement de chœur). L’<b>astérisque</b> (*) montre jusqu’où chante le chantre seul (l’intonation) ; tout le monde continue ensuite. « <b>ij</b> » ou « <b>iij</b> » : la phrase se chante deux ou trois fois. Le <b>bémol</b> baisse le si d’un demi-ton, jusqu’au mot suivant ou jusqu’à la prochaine barre ; le <b>bécarre</b> l’annule.', '(c4) Ky(f)ri(g)e(h) *(,) e(h)lé(ixhi)i(hg)son.(g.) <i>iij.</i>(::) bé(ixi)mol,(h) (;) bé(iyi)car(h)re.(h) (::)'],
    ['Lire une pièce entière', 'Devant une pièce nouvelle, procédez dans l’ordre. <b>1.</b> Regardez la <b>clé</b> et le numéro du <b>mode</b>. <b>2.</b> Lisez le <b>texte latin</b> à voix haute, lentement, en marquant légèrement les accents. <b>3.</b> <b>Nommez les notes</b> à voix basse, phrase par phrase, d’une barre à l’autre. <b>4.</b> Chantez la mélodie sur « la », sans les paroles. <b>5.</b> Chantez enfin avec le texte, en gardant les notes égales et la phrase souple. Essayez avec cet <i>Adoro te</i>, une hymne de saint Thomas d’Aquin : toutes les strophes se chantent sur la même mélodie.', 3020],
    ['Les huit modes', 'Le grégorien n’utilise ni majeur ni mineur, mais <b>huit modes</b>, chacun avec sa couleur. Un mode se reconnaît à sa <b>finale</b> (la note sur laquelle la pièce s’achève) et à sa <b>dominante</b> (la note autour de laquelle tourne la mélodie) : mode I, finale ré et dominante la ; II, ré et fa ; III, mi et do ; IV, mi et la ; V, fa et do ; VI, fa et la ; VII, sol et ré ; VIII, sol et do. Les modes impairs montent au-dessus de la finale, les modes pairs tournent autour. Le numéro du mode est souvent écrit au début de la pièce. Ce Salve Regina du ton simple est du 5<sup>e</sup> mode : écoutez comme il se pose sur le fa.', 2435],
    ['Les trois styles', 'On distingue trois manières d’habiller le texte. Le style <b>syllabique</b> : une note par syllabe, ou presque, comme dans le Credo et les réponses ; c’est le plus facile, on y apprend à lire. Le style <b>neumatique</b> : deux, trois ou quatre notes par syllabe, comme dans beaucoup de Kyrie et d’hymnes. Le style <b>mélismatique</b> : de longues vocalises (des <b>mélismes</b>) sur une seule syllabe, comme dans le Graduel et l’Alléluia, réservés en général à la schola. Écoutez le Credo III : presque une note par syllabe.', 749],
    ['La psalmodie', 'Les psaumes se chantent sur des <b>tons psalmodiques</b>, des formules simples, une par mode. Chaque verset a deux moitiés, séparées dans le livre par un astérisque. On chante : une <b>intonation</b> (deux ou trois notes, au premier verset seulement), puis la <b>teneur</b>, une seule note où l’on récite presque tout le texte, puis la <b>médiante</b> (une petite cadence au milieu, à l’astérisque), de nouveau la teneur, et la <b>terminaison</b> à la fin du verset. Les deux chœurs alternent les versets. Une <b>antienne</b> encadre le psaume, et son mode donne le ton. Dans l’Asperges me, écoutez le verset du psaume Miserere et le Gloria Patri récités sur la teneur.', 497],
    ['Prononcer le latin', 'À l’église, on prononce le latin <b>à la romaine</b>. Les voyelles sont pures : <b>u</b> se dit « ou » (Dóminus = Dóminous), <b>e</b> se dit « é », et il n’y a <b>pas de son nasal</b> : « in » se dit « ine », « an » se dit « âne », « um » se dit « oum ». <b>æ</b> et <b>œ</b> se disent « é ». Devant e, i, æ, œ : <b>c</b> se dit « tch » (cælum = tchélum), <b>g</b> se dit « dj » (Génitum = djénitoum), et <b>sc</b> se dit « ch » (descendit = déchéndit). <b>ti</b> suivi d’une voyelle se dit « tsi » (grátia = grâtsia). <b>gn</b> se dit comme dans « agneau », <b>j</b> comme « y » (Jesus = Yésous), <b>ch</b> comme « k », et <b>h</b> se dit « k » dans mihi et nihil. L’accent écrit sur une syllabe (Dóminus) montre où porter la voix, légèrement. Écoutez l’Ave Maria chanté.', 1860],
    ['Les chants du propre', 'Le <b>propre</b>, ce sont les chants qui changent chaque jour. L’<b>introït</b> accompagne l’entrée du prêtre : une antienne, un verset de psaume, le Gloria Patri, et l’antienne reprise. Le <b>graduel</b>, après l’épître, est un chant de méditation, très orné. L’<b>alléluia</b>, joyeux, prépare l’évangile ; en temps de pénitence, il est remplacé par le <b>trait</b>. L’<b>offertoire</b> accompagne l’offrande du pain et du vin, et la <b>communion</b> est chantée pendant la communion des fidèles. Ces chants sont dans le <b>Graduel</b> ; ils sont souvent confiés à la schola, et l’on peut les chanter sur un ton de psaume si on ne peut pas faire mieux. Écoutez l’introït de la messe du jour de Noël, <i>Puer natus est</i>.', 72],
    ['Le Kyriale', 'L’<b>ordinaire</b> chanté (Kyrie, Gloria, Sanctus, Agnus, et Ite missa est) est rassemblé dans le <b>Kyriale</b>, en dix-huit messes numérotées, avec plusieurs Credo et des chants au choix. Chaque messe convient à certains jours : la I<sup>re</sup> au temps pascal, la IV<sup>e</sup> aux fêtes des Apôtres, la IX<sup>e</sup> et la X<sup>e</sup> aux fêtes de la Vierge, la XI<sup>e</sup> aux dimanches de l’année, la XVII<sup>e</sup> aux dimanches de l’Avent et du Carême, la XVIII<sup>e</sup> aux jours de semaine de l’Avent et du Carême, la VIII<sup>e</sup> (messe des Anges) aux fêtes. Dans l’appli, la messe du Kyriale conseillée est indiquée en haut de la messe du jour, et on peut en choisir une autre. Écoutez le Kyrie de la messe des Anges.', 1184],
    ['Les antiennes à la Vierge', 'Chaque jour, après complies, l’Église salue la Vierge par une antienne qui change avec les saisons : <b>Alma Redemptoris Mater</b> de l’Avent au 2 février, <b>Ave Regina cælorum</b> du 2 février au Mercredi saint, <b>Regina cæli</b> de Pâques à la Pentecôte, et <b>Salve Regina</b> de la Trinité jusqu’à l’Avent. Elles existent en ton solennel et en <b>ton simple</b>, plus facile, qu’on chante souvent à la fin de la messe ou de la prière en famille. Écoutez le Regina cæli du ton simple.', 2290],
    ['Les livres de chant', 'Le <b>Graduel romain</b> contient les chants de la messe (le propre de chaque jour et le Kyriale). L’<b>Antiphonaire</b> contient les chants de l’office (antiennes, psaumes, hymnes, répons). Le <b>Liber usualis</b>, « livre d’usage », réunit l’essentiel des deux pour les dimanches et les fêtes : c’est le livre des chantres et des fidèles. Il existe aussi de petits recueils pour les paroisses. Toutes les partitions de l’appli viennent de ces livres, en notation carrée, telle que vous venez d’apprendre à la lire.', null],
    ['Chanter à la messe', 'Les fidèles ont leur part du chant : les <b>réponses</b> (Amen ; Et cum spíritu tuo ; Deo grátias ; Habémus ad Dóminum ; Dignum et justum est), et l’<b>ordinaire</b> : Kyrie, Gloria, Credo, Sanctus et Agnus Dei, que l’on trouve dans le <b>Kyriale</b> (la messe du Kyriale change selon le temps et la fête : ouvrez la messe du jour, elle est indiquée en haut). Le prêtre entonne seul le Gloria et le Credo ; on continue avec lui. Quelques conseils : écoutez la schola et suivez-la, chantez léger sans forcer, respirez aux barres, et laissez le texte guider la mélodie. Voici un Ite missa est, avec sa réponse Deo grátias : la dernière réponse de la messe.', 620],
  ];
  // leçons comprises : missel-greg = [titres des leçons] (les anciens numéros sont ignorés)
  const grDone = () => { try { return (JSON.parse(store('missel-greg') || '[]') || []).filter(x => typeof x === 'string'); } catch (x) { return []; } };
  // exercices proposés après certaines leçons
  const GR_EX = { 'La portée': ['ligne'], 'Nommer les notes': ['nom-c4', 'nom-cles'], 'Les intervalles': ['hautbas', 'intervalle', 'voix-note'], 'Les neumes de trois notes': ['neume'], 'Les barres et les signes': ['signes'], 'Lire une pièce entière': ['voix-gamme', 'voix-phrase'] };
  function grOpen(go) {
    let el = $('#gregorien');
    if (!el) {
      el = document.createElement('section'); el.id = 'gregorien'; el.className = 'spage cf gr'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Apprendre à lire le grégorien'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-gr="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Le grégorien</h2></div><div class="spage-body"><div class="sheet-in cf-in gr-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { const b = e.target.closest('[data-gr]'); if (!b) return;
        if (b.dataset.gr === 'close') { grClose(); return; }
        const i = +b.dataset.gr, t = GR[i][0], L = grDone();
        if (!L.includes(t)) L.push(t); store('missel-greg', JSON.stringify(L)); b.closest('.gr-l').classList.add('gr-done'); b.textContent = 'Compris';
        grHead();
        if (GR.every(x => L.includes(x[0]))) deoGratias('Vous savez lire une partition grégorienne. Continuez chaque jour avec l’exercice du jour, et chantez à la messe !', 'Toutes les leçons');
        const nx = el.querySelectorAll('.gr-l')[i + 1]; if (nx) setTimeout(() => nx.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape' && $('#grex')?.hidden !== false) grClose(); });
    }
    const done = grDone(), best = gxBest();
    el.querySelector('.gr-in').innerHTML = '<div class="gr-head"></div>' +
      GR.map(([t, p, g], i) => '<section class="gr-l' + (done.includes(t) ? ' gr-done' : '') + '" style="--i:' + Math.min(i, 6) + '"><p class="gr-n">Leçon ' + (i + 1) + ' sur ' + GR.length + '</p><h3 class="cf-h">' + t + '</h3><p>' + p + '</p>' +
        (g == null ? '' : '<div class="chant" ' + (typeof g === 'number' ? 'data-id="' + g + '"' : 'data-gabc="' + esc('name:' + t + ';\noffice-part:kyriale;\nmode:;\n%%\n' + g) + '"') + ' data-label="' + esc(t) + '" data-auto="1"><div class="chant-bar"><button class="play" data-act="play">' + PLAY_SVG + '<span>Écouter</span></button></div><div class="score"></div></div>') +
        (GR_EX[t] ? '<div class="gx-list">' + GR_EX[t].map(k => gxBtn(k, best)).join('') + '</div>' : '') +
        '<div class="nv-act"><button class="btn' + (done.includes(t) ? '' : ' primary') + '" data-gr="' + i + '">' + (done.includes(t) ? 'Compris' : 'J’ai compris') + '</button></div></section>').join('');
    grHead();
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
    // partitions gravées quand elles approchent de l'écran (24 leçons : pas tout d'un coup)
    const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { io.unobserve(x.target); renderScore(x.target); } }), { root: el.querySelector('.spage-body'), rootMargin: '400px 0px' });
    setTimeout(() => el.querySelectorAll('.gr-in .chant').forEach(b => io.observe(b)), 80);
    el.querySelector('.spage-body').scrollTop = 0;
    if (go === 'jour') setTimeout(() => gxOpen(gxToday()), 350);
  }
  // en haut : avancement, exercice du jour, tous les exercices
  function grHead() {
    const el = $('#gregorien'); if (!el) return; const h = el.querySelector('.gr-head'), done = grDone().filter(t => GR.some(x => x[0] === t)).length, k = gxToday(), E = GX[k], today = gxDoneToday(), best = gxBest();
    h.innerHTML = '<p class="cf-lead">' + GR.length + ' leçons pour apprendre à lire et à chanter le grégorien, même sans avoir jamais lu une note, avec des exercices pour l’œil, pour l’oreille et pour la voix. Touchez « Écouter » pour entendre chaque exemple : la note chantée s’allume.</p>' +
      '<div class="cq-tot"><span><b>Leçons comprises</b><em>' + done + ' / ' + GR.length + '</em></span>' + cqBar(Math.round(100 * done / GR.length)) + '</div>' +
      '<button class="gx-day' + (today ? ' ok' : '') + '" data-gx="' + k + '"><span class="gx-day-k">L’exercice du jour' + (today ? ' · fait' : '') + '</span><b>' + esc(E.t) + '</b><span>' + esc(E.s) + '</span></button>' +
      '<details class="gx-all"><summary>Tous les exercices</summary><div class="gx-list">' + Object.keys(GX).filter(x => !GX[x].hide).map(x => gxBtn(x, best)).join('') + '</div></details>' +
      '<div class="gx-wk" aria-live="polite"></div>';
    wkLoad().then(W => { const b = h.querySelector('.gx-wk'); if (!b || !W.it) return; const it = W.it;
      b.innerHTML = '<p class="gx-day-k">Le chant de la semaine</p><h3 class="cf-h">' + esc(it.lt) + '</h3><p class="cf-lead">' + esc(it.t) + ' · ' + esc(it.when || '') + '</p>' +
        '<div class="chant" data-id="' + it.ids[0] + '" data-label="' + esc(it.lt) + '" data-auto="1"><div class="chant-bar"><button class="play" data-act="play">' + PLAY_SVG + '<span>Écouter</span></button></div><div class="score"></div></div>' +
        (W.ph.length ? '<div class="nv-act"><button class="btn primary" data-gx="voix-semaine">Le chanter avec le micro (' + W.ph.length + ' phrase' + (W.ph.length > 1 ? 's' : '') + ')</button></div>' : '');
      b.classList.add('in'); renderScore(b.querySelector('.chant')); }).catch(() => {});
  }
  function grClose() { const el = $('#gregorien'); if (!el || el.hidden) return; { const c = $('#catechese'); if (c && !c.hidden) cqShow(); } if (Player.box && el.contains(Player.box)) Player.stop(); el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.grOpen = grOpen;
  document.addEventListener('click', e => { const b = e.target.closest('[data-gr-open]'); if (b) { e.preventDefault(); grOpen(b.dataset.grOpen); } });

  // ------------------------------------------------------------------ Exercices de grégorien (demande de Ludwig, 6 déc. 2026)
  // Lire (nommer les notes, neumes, signes), entendre (plus haut ou plus bas, intervalles) et chanter juste (micro).
  // Le micro sert seulement à mesurer la hauteur de la voix, sur le téléphone : rien n'est enregistré ni envoyé.
  // missel-grex = { clé: meilleur score en % } ; missel-grex-jour = date du dernier exercice du jour fait.
  const GX_NOMS = ['do', 'ré', 'mi', 'fa', 'sol', 'la', 'si'], GX_L = 'abcdefghijklm', GX_SC = [0, 2, 4, 5, 7, 9, 11], GX_DO = 55;
  const GX_CLE = { c4: ['j', 0, 'clé d’ut sur la 4e ligne'], c3: ['h', 0, 'clé d’ut sur la 3e ligne'], c2: ['f', 0, 'clé d’ut sur la 2e ligne'], f3: ['h', 3, 'clé de fa sur la 3e ligne'] };
  const gxSt = (cle, l) => GX_L.indexOf(l) - GX_L.indexOf(GX_CLE[cle][0]) + GX_CLE[cle][1];
  const gxDeg = (cle, l) => ((gxSt(cle, l) % 7) + 7) % 7;
  const gxMidi = (cle, l) => { const st = gxSt(cle, l); return GX_DO + 12 * Math.floor(st / 7) + GX_SC[((st % 7) + 7) % 7]; };
  const gxR = a => a[Math.floor(Math.random() * a.length)];
  const gxBest = () => { try { return JSON.parse(store('missel-grex') || '{}') || {}; } catch (e) { return {}; } };
  const gxDoneToday = () => store('missel-grex-jour') === iso(new Date());
  // l'exercice du jour change chaque jour et fait tourner tous les exercices
  const gxToday = () => { const K = Object.keys(GX).filter(k => !GX[k].hide), d = new Date(), n = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return K[n % K.length]; };
  const gxBtn = (k, best) => '<button class="gx-b" data-gx="' + k + '"><span class="gx-ic" aria-hidden="true">' + (GX[k].v ? '♪' : GX[k].ear ? '◉' : '✎') + '</span><span><b>' + esc(GX[k].t) + '</b><small>' + (best[k] != null ? 'Meilleur score : ' + best[k] + ' %' : esc(GX[k].s)) + '</small></span></button>';
  const gxG = g => 'name:;\noffice-part:kyriale;\nmode:;\n%%\n' + g;
  // les exercices : t titre, s sous-titre, n nombre de questions, q() une question { g: partition, ear: notes jouées sans partition, o: choix, ok, ex: explication, play: notes jouées après la réponse }
  // ou, pour la voix (v), seq() la suite de notes à chanter { g, notes: [[midi, nom]], first: donner seulement la 1re note }
  const GX = {
    'ligne': { t: 'Ligne ou interligne ?', s: 'Repérer où est posée une note', n: 8, q() { const l = gxR('defghijk'.split('')), on = 'dfhj'.includes(l);
      return { g: '(c4) (' + l + ')', o: ['Sur une ligne', 'Dans un interligne'], ok: on ? 0 : 1, ex: on ? 'La ligne traverse la note : elle est sur une ligne.' : 'La note est entre deux lignes : dans un interligne.' }; } },
    'nom-c4': { t: 'Nommer les notes (clé d’ut)', s: 'La clé d’ut sur la 4e ligne, la plus courante', n: 10, q() { const l = gxR('cdefghijk'.split('')), d = gxDeg('c4', l);
      return { g: '(c4) (' + l + ')', o: GX_NOMS, ok: d, ex: 'La clé montre le do ; en comptant ligne, interligne, ligne… depuis le do, on arrive à ' + GX_NOMS[d] + '.', play: [gxMidi('c4', l)] }; } },
    'nom-cles': { t: 'Nommer les notes (toutes les clés)', s: 'Clés d’ut et de fa à différentes hauteurs', n: 10, q() { const c = gxR(Object.keys(GX_CLE)), l = gxR('cdefghijk'.split('')), d = gxDeg(c, l);
      return { g: '(' + c + ') (' + l + ')', o: GX_NOMS, ok: d, ex: 'Avec la ' + GX_CLE[c][2] + ', cette note est un ' + GX_NOMS[d] + '.', play: [gxMidi(c, l)] }; } },
    'neume': { t: 'Quel est ce neume ?', s: 'Podatus, clivis, torculus, porrectus…', n: 8, q() { const b = GX_L.indexOf(gxR('efg'.split(''))), L = i => GX_L[i], U = i => GX_L[i].toUpperCase();
      const N = [['Podatus', L(b) + L(b + 2)], ['Clivis', L(b + 2) + L(b)], ['Torculus', L(b) + L(b + 2) + L(b + 1)], ['Porrectus', L(b + 2) + L(b) + L(b + 1)], ['Scandicus', L(b) + L(b + 1) + L(b + 2)], ['Climacus', L(b + 2) + U(b + 1) + U(b)]];
      const k = Math.floor(Math.random() * N.length), hint = ['deux notes qui montent ; on chante celle du bas d’abord', 'deux notes qui descendent', 'bas, haut, bas', 'haut, bas (le trait oblique), haut', 'trois notes qui montent', 'une note haute, puis des losanges qui descendent'][k];
      return { g: '(c4) (' + N[k][1] + ')', o: N.map(x => x[0]), ok: k, ex: N[k][0] + ' : ' + hint + '.', play: N[k][1].toLowerCase().split('').map(x => gxMidi('c4', x)) }; } },
    'signes': { t: 'Quel est ce signe ?', s: 'Point, épisème, quilisma, bémol, barres', n: 8, q() { const S = [['Le point', '(g) (h.)', 'il double la durée de la note.'], ['L’épisème', '(g) (h_)', 'le petit trait allonge un peu la note.'], ['Le quilisma', '(f) (gwh)', 'la note dentelée se chante légère.'], ['Le bémol', '(h) (ixi) (h)', 'il baisse le si d’un demi-ton.'], ['La grande barre', '(g) (h) (:) (g) (h)', 'on respire.'], ['La double barre', '(g) (h) (g) (::)', 'c’est la fin.']];
      const k = Math.floor(Math.random() * S.length), o = [k]; while (o.length < 4) { const r = Math.floor(Math.random() * S.length); if (!o.includes(r)) o.push(r); } o.sort(() => Math.random() - 0.5);
      return { g: '(c4) ' + S[k][1], o: o.map(i => S[i][0]), ok: o.indexOf(k), ex: S[k][0] + ' : ' + S[k][2] }; } },
    'hautbas': { t: 'Plus haut ou plus bas ?', s: 'Entraîner l’oreille, sans partition', ear: 1, n: 10, q() { const a = Math.floor(Math.random() * 6), d = gxR([-3, -2, -1, 0, 1, 2, 3, 1, -1]), b = Math.max(0, Math.min(8, a + d));
      const m = i => GX_DO + 12 * Math.floor(i / 7) + GX_SC[i % 7], ok = b > a ? 0 : b < a ? 1 : 2;
      return { ear: [m(a), m(b)], o: ['Plus haute', 'Plus basse', 'La même'], ok, ex: ['La deuxième note monte.', 'La deuxième note descend.', 'Les deux notes sont pareilles.'][ok], qt: 'La deuxième note est-elle plus haute, plus basse, ou la même ?' }; } },
    'intervalle': { t: 'Reconnaître l’intervalle', s: 'Seconde, tierce, quarte ou quinte, à l’oreille', ear: 1, n: 10, q() { const a = Math.floor(Math.random() * 4), k = Math.floor(Math.random() * 4), m = i => GX_DO + 12 * Math.floor(i / 7) + GX_SC[i % 7];
      return { ear: [m(a), m(a + k + 1)], o: ['Une seconde', 'Une tierce', 'Une quarte', 'Une quinte'], ok: k, ex: ['Seconde : deux notes voisines, ' + GX_NOMS[a] + '-' + GX_NOMS[(a + 1) % 7] + '.', 'Tierce : une note sautée, ' + GX_NOMS[a] + '-' + GX_NOMS[(a + 2) % 7] + '.', 'Quarte : ' + GX_NOMS[a] + '-' + GX_NOMS[(a + 3) % 7] + '.', 'Quinte : ' + GX_NOMS[a] + '-' + GX_NOMS[(a + 4) % 7] + ', un grand saut lumineux.'][k], qt: 'Quel est l’écart entre ces deux notes ?' }; } },
    'voix-note': { t: 'Chantez la note', s: 'Justesse : écouter, puis chanter la même note', v: 1, n: 5, seq() { const d = Math.floor(Math.random() * 6), l = GX_L[GX_L.indexOf('c') + d];
      return { g: '(c4) (' + l + ')', notes: [[gxMidi('c4', l), GX_NOMS[d]]] }; } },
    'voix-gamme': { t: 'Chantez la gamme', s: 'Do, ré, mi, fa, sol, puis redescendre', v: 1, n: 1, seq() { const L = 'cdefgfedc'.split('');
      return { g: '(c4) ' + L.map(l => '(' + l + ')').join(' ') + ' (::)', notes: L.map(l => [gxMidi('c4', l), GX_NOMS[gxDeg('c4', l)]]) }; } },
    'voix-semaine': { t: 'Le chant de la semaine', s: 'Chanter, phrase par phrase, le chant de la semaine', v: 1, n: 1, hide: 1, seq() { const S = GXS, P = (WK.ph || [])[S.i] || (WK.ph || [])[0]; return P ? { g: P.g, notes: P.notes } : GX['voix-gamme'].seq(); } },
    'voix-phrase': { t: 'Lire et chanter une phrase', s: 'Déchiffrer seul : on ne vous donne que la première note', v: 1, n: 2, seq() { let i = 0; const L = [0]; for (let k = 0; k < 4; k++) { i = Math.max(0, Math.min(5, i + gxR([-1, 1, 1, 2, -2, 1]))); L.push(i); } L.push(gxR([0, 1, 2]));
      const ls = L.map(d => GX_L[GX_L.indexOf('c') + d]);
      return { g: '(c4) ' + ls.map(l => '(' + l + ')').join(' ') + ' (::)', notes: ls.map(l => [gxMidi('c4', l), GX_NOMS[gxDeg('c4', l)]]), first: 1 }; } },
  };
  // ---- le chant de la semaine (demande de Ludwig) : un vrai chant de la bibliothèque, choisi selon le temps liturgique,
  // découpé en phrases (aux barres) que l'on chante note à note avec le micro. Pas de quiz pour le grégorien : seulement chanter.
  const WK_LIST = { Adventus: ['rorate', 'creatoralme', 'veniemmanuel', 'alma'], Nativitatis: ['puernatus', 'jesuredemptor', 'alma'], Epiphaniae: ['puernatus', 'jesuredemptor', 'alma'],
    'post Epiphaniam': ['jesudulcis', 'alma', 'subtuum', 'adoro', 'avemaria-greg'], Septuagesimae: ['avereg', 'ubicaritas', 'salvemater'], Quadragesimae: ['attende', 'parce', 'audibenigne', 'avereg'],
    Passionis: ['vexilla', 'stabat', 'pangelingua', 'avereg'], 'Octava Paschae': ['victimae', 'reginacaeli'], Paschale: ['reginacaeli', 'ofilii', 'victimae'], Ascensionis: ['reginacaeli', 'ofilii'],
    'Octava Pentecostes': ['venisancte', 'venicreator'], 'post Pentecosten': ['salve', 'adoro', 'tantum', 'osalutaris', 'aveverum', 'ubicaritas', 'avemaris', 'subtuum', 'jesudulcis', 'inviolata', 'salvemater', 'animachristi', 'tedeum'] };
  const WK = { k: null, it: null, ph: null };
  function wkPick() { const d = new Date(); let se = 'post Pentecosten'; try { se = Calendar1962.computeDay(d).season || se; } catch (e) {}
    const L = WK_LIST[se] || WK_LIST['post Pentecosten'], w = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 4) / 7); return L[w % L.length]; }
  const WK_CLEF = { c1: ['d', 0], c2: ['f', 0], c3: ['h', 0], c4: ['j', 0], f2: ['f', 3], f3: ['h', 3], f4: ['j', 3] };
  function wkPhrases(gabc) {   // [{ g: partition de la phrase, notes: [[midi, « sol · Ave »]] }]
    const body = gabc.split('%%').pop(), cm = /\(([cf][1-4])\)/.exec(body), clef = cm ? cm[1] : 'c4', C = WK_CLEF[clef] || WK_CLEF.c4, out = [];
    let cur = { g: '', notes: [] }, flat = new Set(), re = /([^()]*)\(([^)]*)\)/g, m;
    const push = () => { if (cur.notes.length >= 3) out.push({ g: '(' + clef + ') ' + cur.g + ' (::)', notes: cur.notes }); cur = { g: '', notes: [] }; flat = new Set(); };
    while ((m = re.exec(body)) && out.length < 4) { const tx = m[1], nt = m[2]; if (/^[cf][1-4]$/.test(nt)) continue;
      if (/[:;]/.test(nt) && !/[a-m]/i.test(nt.replace(/[:;'`,]/g, ''))) { push(); continue; }
      const syl = tx.replace(/<[^>]*>|\{|\}|[*†]/g, '').trim(), ns = [];
      for (let i = 0; i < nt.length; i++) { const ch = nt[i], l = ch.toLowerCase(); if (!/[a-m]/.test(l) || (i && nt[i - 1] === '[')) continue;
        if (nt[i + 1] === 'x') { flat.add(l); i++; continue; } if (nt[i + 1] === 'y') { flat.delete(l); i++; continue; }
        if (nt[i + 1] === '+') continue;   // guidon de fin de ligne
        const st = GX_L.indexOf(l) - GX_L.indexOf(C[0]) + C[1], dg = ((st % 7) + 7) % 7; ns.push([GX_DO + 12 * Math.floor(st / 7) + GX_SC[dg] - (flat.has(l) ? 1 : 0), GX_NOMS[dg] + (syl ? ' · ' + syl : '')]); }
      if (!ns.length) { if (tx.trim()) cur.g += tx + '()'; continue; }
      if (!syl && !cur.notes.length && !out.length) continue;   // notes sans paroles avant le début du chant
      cur.g += tx + '(' + nt + ')'; cur.notes = cur.notes.concat(ns);
      const endWord = /\s/.test(body[re.lastIndex] || ' ');
      if ((cur.notes.length >= 12 && endWord) || cur.notes.length >= 20) push(); }
    push(); return out;
  }
  async function wkLoad() { const k = wkPick(); if (WK.k === k && WK.ph) return WK;
    const lib = await (S.chantLib || (S.chantLib = getJSON('data/chants_lib.json'))), it = lib.flatMap(x => x.items).find(x => x.k === k);
    const g = it && it.ids && it.ids[0] ? await gabc(it.ids[0]) : null; WK.k = k; WK.it = it; WK.ph = g ? wkPhrases(g) : []; GX['voix-semaine'].n = Math.max(1, WK.ph.length); return WK; }
  let GXS = null;   // l'exercice en cours
  // ---- son : une petite synthèse (comme les partitions), jouée par un élément <audio>
  let GXA = null;
  function gxPlay(ms, unit = 0.75) {
    const sr = 22050; let t = 0; const T = ms.map(m => { const o = { m, t }; t += 1; return o; });
    const n = Math.ceil((t * unit + 0.9) * sr), x = new Float32Array(n), A = Math.floor(0.03 * sr), R = Math.floor(0.22 * sr);
    T.forEach(e => { const inc = 440 * Math.pow(2, (e.m - 69) / 12) / sr, s0 = Math.floor((e.t * unit + 0.05) * sr), len = Math.floor(unit * 0.94 * sr); let ph = 0;
      for (let k = 0; k < len + R && s0 + k < n; k++) { const env = k < A ? k / A : k < len ? 1 : Math.exp(-5 * (k - len) / R), tri = 4 * Math.abs(ph - Math.floor(ph + 0.5)) - 1;
        x[s0 + k] += env * (0.55 * tri + 0.16 * Math.sin(4 * Math.PI * ph) + 0.12 * Math.sin(2 * Math.PI * ph)); ph += inc; if (ph >= 1) ph -= 1; } });
    let lp = 0; for (let i = 0; i < n; i++) { lp += 0.35 * (x[i] - lp); x[i] = lp; }
    try { if (Player.box) Player.stop(); } catch (e) {}
    if (!GXA) { GXA = new Audio(); GXA.setAttribute('playsinline', ''); }
    if (GXA._u) URL.revokeObjectURL(GXA._u); GXA._u = URL.createObjectURL(wavBlob({ getChannelData: () => x, sampleRate: sr }));
    GXA.src = GXA._u; GXS && (GXS.mute = Date.now() + (t * unit + 0.5) * 1000); const pr = GXA.play(); if (pr && pr.catch) pr.catch(() => {});
  }
  // ---- micro : hauteur de la voix par autocorrélation, sur le téléphone
  const GXM = { st: null, ctx: null, an: null, buf: null, raf: 0 };
  async function gxMicOn() { if (GXM.st) return true;
    try { GXM.st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { return false; }
    const C = window.AudioContext || window.webkitAudioContext; GXM.ctx = new C(); try { await GXM.ctx.resume(); } catch (e) {}
    const src = GXM.ctx.createMediaStreamSource(GXM.st); GXM.an = GXM.ctx.createAnalyser(); GXM.an.fftSize = 2048; src.connect(GXM.an); GXM.buf = new Float32Array(2048); return true; }
  function gxMicOff() { cancelAnimationFrame(GXM.raf); if (GXM.st) GXM.st.getTracks().forEach(t => t.stop()); if (GXM.ctx) GXM.ctx.close().catch(() => {}); GXM.st = GXM.ctx = GXM.an = null; }
  function gxPitch() { const b = GXM.buf, sr = GXM.ctx.sampleRate; GXM.an.getFloatTimeDomainData(b);
    let rms = 0; for (let i = 0; i < b.length; i++) rms += b[i] * b[i]; if (Math.sqrt(rms / b.length) < 0.01) return 0;
    const N = b.length, lo = Math.floor(sr / 1000), hi = Math.min(Math.floor(sr / 65), N - 2), c = new Float32Array(hi + 2); let mx = 0;
    for (let l = lo; l <= hi + 1; l++) { let s = 0; for (let i = 0; i < N - l; i++) s += b[i] * b[i + l]; c[l] = s; if (l <= hi && s > mx) mx = s; }
    for (let l = lo + 1; l <= hi; l++) if (c[l] > c[l - 1] && c[l] >= c[l + 1] && c[l] > 0.86 * mx) { const a = c[l - 1], m = c[l], z = c[l + 1], dn = a - 2 * m + z; return sr / (l + (dn ? (a - z) / (2 * dn) : 0)); }
    return 0; }
  // écart en cents avec la note visée, sans tenir compte de l'octave (voix d'homme, de femme ou d'enfant)
  const gxCents = (f, m) => { const c = 1200 * Math.log2(f / (440 * Math.pow(2, (m - 69) / 12))); return ((c % 1200) + 1800) % 1200 - 600; };
  // ---- la page d'exercice
  function gxOpen(k) {
    let el = $('#grex');
    if (!el) {
      el = document.createElement('section'); el.id = 'grex'; el.className = 'spage cf gx'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Exercice'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-gxa="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Exercice</h2></div><div class="spage-body"><div class="sheet-in cf-in gx-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', gxClick);
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') gxClose(); });
    }
    GXS = { k, i: 0, ok: 0, q: null, done: false };
    el.querySelector('h2').textContent = GX[k].t;
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
    if (GX[k].v) gxVoiceIntro(); else gxQ();
  }
  function gxClose() { const el = $('#grex'); if (!el || el.hidden) return; gxMicOff(); try { GXA && GXA.pause(); } catch (e) {} GXS = null;
    el.classList.remove('open'); setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450);
    grHead(); const ex = document.querySelectorAll('#gregorien .gx-b'), best = gxBest(); ex.forEach(b => b.outerHTML = gxBtn(b.dataset.gx, best)); }
  window.gxOpen = gxOpen;
  // les boutons d'exercice (leçons, exercice du jour, tous les exercices, chant de la semaine) : il manquait ce lien, ils n'ouvraient rien
  document.addEventListener('click', e => { const b = e.target.closest('[data-gx]'); if (b && GX[b.dataset.gx]) { e.preventDefault(); gxOpen(b.dataset.gx); } });
  const gxBox = () => $('#grex .gx-in');
  const gxScore = g => '<div class="chant gx-sc" data-gabc="' + esc(gxG(g)) + '"><div class="score"></div></div>';
  const gxDots = () => { const S = GXS, n = GX[S.k].n; return n > 1 ? '<div class="gx-dots" aria-label="Question ' + (S.i + 1) + ' sur ' + n + '">' + Array.from({ length: n }, (_, j) => '<i class="' + (j < S.i ? 'p' : j === S.i ? 'c' : '') + '"></i>').join('') + '</div>' : ''; };
  function gxQ() {
    const S = GXS, E = GX[S.k], q = S.q = E.q(), box = gxBox(); S.answered = false;
    box.innerHTML = gxDots() + '<div class="gx-card">' + '<p class="gx-qt">' + esc(q.qt || (q.g && E.t.startsWith('Nommer') ? 'Quelle est cette note ?' : E.t)) + '</p>' +
      (q.g ? gxScore(q.g) : '<button class="gx-ear" data-gxa="ear" aria-label="Écouter"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>Écouter</span></button>') +
      '<div class="gx-o' + (q.o.length > 4 ? ' many' : '') + '">' + q.o.map((o, j) => '<button data-gxo="' + j + '" style="--i:' + j + '">' + esc(o) + '</button>').join('') + '</div><p class="gx-ex" aria-live="polite"></p><div class="gx-next"></div></div>';
    const sc = box.querySelector('.gx-sc'); if (sc) renderScore(sc);
    if (q.ear) setTimeout(() => gxPlay(q.ear), 250);
  }
  function gxEnd(score, n) {
    const S = GXS, pct = Math.round(100 * score / n), B = gxBest(); if (B[S.k] == null || pct > B[S.k]) B[S.k] = pct; store('missel-grex', JSON.stringify(B));
    { const before = dnStats(), c0 = dnCrowns(before).n; dnLogQuiz('gx-' + S.k, score); S.gain = dnAfter(before, 600, c0); }   // chaque note juste, chaque bonne réponse : une couronne (une fois par jour et par exercice)
    if (S.k === gxToday()) store('missel-grex-jour', iso(new Date()));
    gxMicOff(); S.done = true;
    gxBox().innerHTML = '<div class="gx-card gx-end"><p class="gx-big">' + score + ' / ' + n + '</p><p>' + (pct >= 90 ? 'Excellent ! Votre œil et votre oreille progressent.' : pct >= 60 ? 'Bien ! Encore un peu d’entraînement et ce sera parfait.' : 'Continuez : relisez la leçon, puis recommencez. Chaque jour un peu, et cela viendra.') + '</p>' +
      (S.gain > 0 ? '<p class="cz-pts">+ ' + S.gain + ' couronne' + (S.gain > 1 ? 's' : '') + '</p>' : '') +
      '<div class="nv-act"><button class="btn primary" data-gxa="again">Recommencer</button><button class="btn" data-gxa="close">Retour aux leçons</button></div></div>';
    if (pct >= 60 && navigator.vibrate) try { navigator.vibrate(20); } catch (e) {}
  }
  function gxClick(e) {
    const S = GXS; if (!S) return;
    const a = e.target.closest('[data-gxa]'), o = e.target.closest('[data-gxo]');
    if (a) { const x = a.dataset.gxa;
      if (x === 'close') gxClose(); else if (x === 'again') gxOpen(S.k); else if (x === 'ear') gxPlay(S.q.ear);
      else if (x === 'next') { S.i++; if (S.i >= GX[S.k].n) gxEnd(S.ok, GX[S.k].n); else gxQ(); }
      else if (x === 'mic') gxVoiceStart(); else if (x === 'tone') gxPlay([S.seq.notes[S.seq.first ? 0 : S.j][0]]);
      else if (x === 'phrase') gxPlay(S.seq.notes.map(n => n[0])); else if (x === 'skip') gxVoiceNext(false);
      return; }
    if (o && !S.answered) { const q = S.q, j = +o.dataset.gxo, good = j === q.ok; S.answered = true; if (good) S.ok++;
      const box = gxBox(); box.querySelectorAll('[data-gxo]').forEach(b => { const k = +b.dataset.gxo; b.disabled = true; if (k === q.ok) b.classList.add('good'); else if (k === j) b.classList.add('bad'); });
      box.querySelector('.gx-ex').innerHTML = '<b>' + (good ? 'Juste !' : 'Pas tout à fait.') + '</b> ' + esc(q.ex);
      box.querySelector('.gx-next').innerHTML = '<button class="btn primary" data-gxa="next">' + (S.i + 1 >= GX[S.k].n ? 'Voir le résultat' : 'Suivant') + '</button>';
      if (q.play) gxPlay(q.play); if (navigator.vibrate) try { navigator.vibrate(good ? 12 : [20, 40, 20]); } catch (er) {}
    }
  }
  // ---- exercices de voix
  function gxVoiceIntro() {
    gxBox().innerHTML = '<div class="gx-card"><p class="gx-qt">Chanter juste</p><p>L’appli joue une note ; vous la chantez sur « la » ou « ou », d’une voix posée. Une aiguille montre si vous êtes <b>trop bas</b>, <b>juste</b> ou <b>trop haut</b>. Hommes, femmes et enfants : chantez à la hauteur qui vous est naturelle, l’octave ne compte pas.</p>' +
      '<p class="gx-priv">Le micro sert seulement à mesurer la hauteur de votre voix, ici, sur le téléphone : rien n’est enregistré ni envoyé.</p><div class="nv-act"><button class="btn primary" data-gxa="mic">Autoriser le micro et commencer</button></div><p class="gx-ex"></p></div>';
  }
  async function gxVoiceStart() {
    const S = GXS; if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)) { gxBox().querySelector('.gx-ex').textContent = 'Ce téléphone ne permet pas d’utiliser le micro ici.'; return; }
    const ok = await gxMicOn(); if (!ok) { gxBox().querySelector('.gx-ex').textContent = 'Le micro n’est pas autorisé. Vous pouvez l’autoriser dans les réglages du téléphone, puis réessayer.'; return; }
    S.ok = 0; S.i = 0; S.tot = 0; if (S.k === 'voix-semaine') await wkLoad(); gxVoiceSeq();
  }
  function gxVoiceSeq() {
    const S = GXS, E = GX[S.k]; S.seq = E.seq(); S.j = 0; S.tot = (S.tot || 0) + S.seq.notes.length;
    gxBox().innerHTML = gxDots() + '<div class="gx-card"><p class="gx-qt"></p>' + gxScore(S.seq.g) + '<div class="gx-meter" aria-hidden="true"><span class="gx-lo">trop bas</span><span class="gx-mid"></span><span class="gx-hi">trop haut</span><i class="gx-needle"></i><b class="gx-hold"></b></div><p class="gx-state" aria-live="polite">Chantez…</p>' +
      '<div class="nv-act gx-vb"><button class="btn" data-gxa="tone">' + (S.seq.first ? 'Donner la première note' : 'Écouter la note') + '</button>' + (S.seq.notes.length > 1 ? '<button class="btn" data-gxa="phrase">Écouter tout</button>' : '') + '<button class="btn" data-gxa="skip">Passer</button></div></div>';
    renderScore(gxBox().querySelector('.gx-sc')); gxVoiceShow();
    setTimeout(() => gxPlay([S.seq.notes[0][0]]), 300);
    S.hold = 0; S.last = performance.now(); cancelAnimationFrame(GXM.raf); GXM.raf = requestAnimationFrame(gxLoop);
  }
  function gxVoiceShow() { const S = GXS, [, nm] = S.seq.notes[S.j], n = S.seq.notes.length;
    gxBox().querySelector('.gx-qt').textContent = 'Chantez : ' + nm + (n > 1 ? ' (note ' + (S.j + 1) + ' sur ' + n + ')' : '');
  }
  function gxVoiceNext(good) {
    const S = GXS; if (good) S.ok++;
    S.j++; S.hold = 0;
    if (S.j < S.seq.notes.length) { gxVoiceShow(); if (!S.seq.first) gxPlay([S.seq.notes[S.j][0]]); return; }
    S.i++; const E = GX[S.k];
    if (S.i >= E.n) { const tot = S.tot || E.n * S.seq.notes.length; gxEnd(Math.min(S.ok, tot), tot); return; }
    gxVoiceSeq();
  }
  function gxLoop(now) {
    const S = GXS; if (!S || S.done || !GXM.an) return;
    GXM.raf = requestAnimationFrame(gxLoop);
    if (now - (S.tick || 0) < 45) return; const dt = Math.min(200, now - (S.tick || now)); S.tick = now;
    const box = gxBox(), nd = box.querySelector('.gx-needle'), st = box.querySelector('.gx-state'), hb = box.querySelector('.gx-hold'); if (!nd) return;
    if (S.mute && Date.now() < S.mute) { st.textContent = 'Écoutez…'; nd.style.opacity = .25; return; }
    const f = gxPitch(); if (!f) { st.textContent = 'Chantez…'; nd.style.opacity = .25; S.hold = Math.max(0, S.hold - dt); hb.style.width = (100 * S.hold / 700) + '%'; return; }
    const c = gxCents(f, S.seq.notes[S.j][0]), x = Math.max(-100, Math.min(100, c));
    nd.style.opacity = 1; nd.style.left = (50 + x / 2) + '%';
    const good = Math.abs(c) < 30; nd.classList.toggle('good', good);
    st.textContent = good ? 'Juste !' : c < 0 ? 'Un peu trop bas : montez' : 'Un peu trop haut : descendez';
    S.hold = good ? S.hold + dt : Math.max(0, S.hold - dt * 0.5); hb.style.width = Math.min(100, 100 * S.hold / 700) + '%';
    if (S.hold >= 700) { if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {} st.textContent = 'Bravo !'; S.hold = 0; gxVoiceNext(true); }
  }

  // L'Imitation de Jésus-Christ (trad. Lamennais, domaine public ; data/imitation.json fait par tools/imitation.py) : un chapitre par jour.
  // missel-imit = {i: prochain chapitre (0-113), d: date du dernier « J'ai lu », t: chapitre lu ce jour-là, lu: [chapitres lus]}. Rien ne quitte le téléphone.
  const IM = { data: null, view: null, list: false };
  // fonctions (et non const) : le programme du jour (qzPlan, plus haut) les appelle avant que ce bloc soit lu
  var IM_N = [25, 12, 59, 18], IM_B = ['premier', 'deuxième', 'troisième', 'quatrième'];
  function imGet() { try { return Object.assign({ i: 0, lu: [] }, JSON.parse(store('missel-imit') || '{}')); } catch (e) { return { i: 0, lu: [] }; } }
  function imSet(o) { store('missel-imit', JSON.stringify(o)); }
  function imRef(k) { const N = [25, 12, 59, 18], B = ['premier', 'deuxième', 'troisième', 'quatrième']; let b = 0; while (b < 3 && k >= N[b]) k -= N[b++]; return 'Livre ' + B[b] + ', chapitre ' + (k + 1); }
  // le chapitre du jour : celui lu aujourd'hui, sinon le prochain
  function imToday() { const o = imGet(); return o.d === iso(new Date()) && o.t != null ? o.t : o.i % 114; }
  const imLoad = () => IM.data || (IM.data = getJSON('data/imitation.json').catch(e => { IM.data = null; throw e; }));
  async function imShow() {
    const el = $('#imit'), box = el.querySelector('.cf-in'); let D;
    try { D = await imLoad(); } catch (e) { box.innerHTML = '<p class="cf-lead">Le texte n’a pas pu être chargé. Vérifiez la connexion, puis réessayez.</p>'; return; }
    const o = imGet(), lu = new Set(o.lu);
    if (IM.list) {
      let h = '<p class="cf-lead">' + lu.size + ' chapitre' + (lu.size > 1 ? 's' : '') + ' lu' + (lu.size > 1 ? 's' : '') + ' sur 114. Touchez un chapitre pour le lire.</p>', k = 0;
      IM_N.forEach((n, b) => { h += '<h3 class="cf-h">Livre ' + IM_B[b] + '</h3><ul class="im-l">';
        for (let c = 0; c < n; c++, k++) h += '<li><button data-im-ch="' + k + '"' + (lu.has(k) ? ' class="lu"' : '') + '><span>' + (c + 1) + '</span>' + esc(D.ch[k].t) + '</button></li>';
        h += '</ul>'; });
      box.innerHTML = h; el.querySelector('.spage-body').scrollTop = 0; return;
    }
    const k = IM.view != null ? IM.view : imToday(), c = D.ch[k], today = k === imToday() && IM.view == null;
    const readToday = o.d === iso(new Date()) && o.t === k;
    box.innerHTML = '<p class="im-ref">' + (today ? 'Chapitre du jour · ' : '') + imRef(k) + '</p><h3 class="cf-h im-t">' + esc(c.t) + '</h3>' +
      '<div class="im-txt">' + c.p.map(x => x.startsWith('<h4>') ? x : '<p>' + x + '</p>').join('') + '</div>' +
      (c.r.length ? '<h4 class="im-rh">Réflexion</h4><div class="im-txt im-r">' + c.r.map(x => '<p>' + x + '</p>').join('') + '</div>' : '') +
      '<div class="nv-act">' + (readToday ? '<p class="im-ok">Lu aujourd’hui. Demain : ' + imRef((k + 1) % 114).toLowerCase() + '.</p>' :
        lu.has(k) && !today ? '<p class="im-ok">Chapitre déjà lu.</p>' : '<button class="btn primary" data-im-lu="' + k + '">J’ai lu ce chapitre</button>') +
      '<button class="btn" data-im-list="1">Tous les chapitres</button></div>' +
      '<p class="of-src">' + esc(D.src) + '.</p>';
    el.querySelector('.spage-body').scrollTop = 0;
  }
  function imOpen(k) {
    return lvOpen('im', k);  // même page de livre ancien que les autres livres (demande de Ludwig)
    let el = $('#imit');
    if (!el) {
      el = document.createElement('section'); el.id = 'imit'; el.className = 'spage cf of im'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'L’Imitation de Jésus-Christ'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-im="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>L’Imitation</h2></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { const b = e.target.closest('[data-im], [data-im-ch], [data-im-lu], [data-im-list]'); if (!b) return;
        if (b.dataset.imCh) { IM.view = +b.dataset.imCh; IM.list = false; IM.back = true; imShow(); }
        else if (b.dataset.imList) { IM.list = true; IM.view = null; imShow(); }
        else if (b.dataset.imLu) { const k = +b.dataset.imLu, o = imGet(); if (!o.lu.includes(k)) o.lu.push(k);
          // le chapitre du jour fait avancer la lecture ; un autre chapitre est seulement coché
          if (IM.view == null || k === o.i % 114) { o.i = (k + 1) % 114; o.d = iso(new Date()); o.t = k; }
          imSet(o); deoGratias('Un pas de plus dans l’Imitation de Jésus-Christ.', 'Chapitre lu'); imShow(); }
        // Retour : chapitre ouvert depuis la liste → la liste ; liste ou autre chapitre → le chapitre du jour ; sinon on ferme
        else if (IM.view != null && IM.back) { IM.view = null; IM.back = false; IM.list = true; imShow(); }
        else if (IM.list || IM.view != null) { IM.list = false; IM.view = null; imShow(); }
        else imClose(); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') imClose(); });
    }
    IM.list = false; IM.back = false; IM.view = k != null ? k : null; imShow();
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function imClose() { const el = $('#imit'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); if (S.sect === 'accueil') showAccueil(); }
  window.imOpen = imOpen;
  document.addEventListener('click', e => { const b = e.target.closest('[data-im-open]'); if (!b) return; e.preventDefault(); imOpen(); });

  // ------------------------------------------------------------------ partager une prière ou un verset en image (demande de Ludwig, 5 déc. 2026)
  // Image 1080 × 1350 dessinée dans un canvas : vitrail de l'app en fond, carte claire, titre, texte, référence, « Missale Fidelium ».
  let IMG_V = null;
  const imgLoad = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });
  function imgWrap(ctx, text, maxW) { const out = [];
    for (const para of text.split('\n')) { const w = para.split(/\s+/).filter(Boolean); let line = '';
      if (!w.length) { out.push(''); continue; }
      for (const x of w) { const t = line ? line + ' ' + x : x; if (ctx.measureText(t).width > maxW && line) { out.push(line); line = x; } else line = t; }
      out.push(line); }
    return out; }
  // l'image a la forme d'une carte de prière (demande de Ludwig, 8 déc. 2026) : fond de la carte, double filet doré, motif en haut et en bas,
  // titre souligné de points, indications en rouge (balisées ⟨…⟩ dans le texte). Texte long : plusieurs images (1/3, 2/3…), jamais coupé.
  const ORN = ['M60 4c-10 10-26 12-40 6c-10-4-20 2-18 10c2 7 12 6 12 0', 'M60 4c10 10 26 12 40 6c10-4 20 2 18 10c-2 7-12 6-12 0', 'M60 4v14M54 11h12'];
  function imgOrn(ctx, cx, y, w, flip) { const k = w / 120; ctx.save(); ctx.translate(cx, y); if (flip) ctx.scale(1, -1); ctx.scale(k, k); ctx.translate(-60, 0);
    ctx.strokeStyle = '#b08a3e'; ctx.fillStyle = '#b08a3e'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ORN.forEach(d => ctx.stroke(new Path2D(d)));
    ctx.beginPath(); ctx.arc(60, 24, 3, 0, 7); ctx.fill(); ctx.restore(); }
  function imgLines(ctx, text, maxW, fs) {
    const F = r => (r ? 'italic 400 ' + Math.round(fs * .86) : '400 ' + fs) + 'px "EB Garamond", serif', out = [];
    let pn = 0;
    for (const para of text.split('\n')) { pn++;
      if (!para.trim()) { if (out.length && out[out.length - 1] !== null) out.push(null); continue; }
      const tok = []; let rub = false;
      para.split(/([⟨⟩])/).forEach(x => { if (x === '⟨') rub = true; else if (x === '⟩') rub = false; else x.split(/\s+/).filter(Boolean).forEach(w => tok.push({ w, rub })); });
      let line = [], lw = 0;
      for (const t of tok) { ctx.font = F(t.rub); const tw = ctx.measureText(t.w).width, sp = line.length ? ctx.measureText(' ').width : 0;
        if (line.length && lw + sp + tw > maxW) { out.push({ t: line, w: lw, pn }); line = []; lw = 0; }
        t.x = lw + (line.length ? sp : 0); t.f = F(t.rub); line.push(t); lw = t.x + tw; }
      if (line.length) out.push({ t: line, w: lw, pn });
    }
    while (out.length && out[out.length - 1] === null) out.pop();
    return out;
  }
  async function imgMake(title, text, ref, all) {
    const W = 1080, H = 1350;
    try { await document.fonts.ready; await Promise.all(['400 40px "EB Garamond"', 'italic 400 40px "EB Garamond"', '700 40px "Alegreya Sans SC"'].map(f => document.fonts.load(f))); } catch (e) {}
    const cs = getComputedStyle(document.body), V = (n, d) => cs.getPropertyValue(n).trim() || d;
    const acc = V('--acc', '#6a3d9a'), sheet = V('--sheet', '#fdfaf4'), ink = V('--ink', '#2a2230'), rubC = V('--rubric', '#b0201f'), soft = V('--ink-soft', '#6b5f73');
    if (!IMG_V) IMG_V = await imgLoad('icons/vitrail.svg');
    const X = 64, Y = 70, CW = W - 128, CH = H - 180, PX = X + 80, PW = CW - 160;
    const mk = document.createElement('canvas').getContext('2d');
    // titre (2 lignes au plus) puis zone du texte
    mk.font = '700 50px "Alegreya Sans SC", sans-serif'; mk.letterSpacing = '3px'; const TL = imgWrap(mk, title, PW).slice(0, 2); mk.letterSpacing = '0px';
    const top = Y + 150 + TL.length * 60 + 50, bottom = Y + CH - 140 - (ref ? 60 : 0), room = bottom - top;
    let fs = 46, L, lh;
    for (; fs >= 34; fs -= 2) { L = imgLines(mk, text, PW, fs); lh = fs * 1.4; if (L.reduce((h, l) => h + (l ? lh : lh * .5), 0) <= room) break; }
    if (fs < 34) { fs = 34; lh = fs * 1.4; L = imgLines(mk, text, PW, fs); }
    // découpe en pages
    const pages = []; let cur = [], h = 0;
    const hOf = A => A.reduce((x, l) => x + (l ? lh : lh * .5), 0);
    for (const l of L) { const lh2 = l ? lh : lh * .5;
      if (h + lh2 > room && cur.length) { if (!l) { pages.push(cur); cur = []; h = 0; continue; }
        // on ne coupe pas un paragraphe : ses premières lignes passent aussi à l'image suivante
        const k = cur.findIndex(x => x && x.pn === l.pn), rest = k > 0 ? cur.splice(k) : [];
        pages.push(cur); cur = rest; h = hOf(cur); }
      cur.push(l); h += lh2; }
    if (cur.length) pages.push(cur);
    const blobs = [];
    for (let pi = 0; pi < pages.length; pi++) {
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const ctx = cv.getContext('2d');
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b1d3f'); g.addColorStop(1, '#120c1c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      if (IMG_V) { const r = Math.max(W / IMG_V.width, H / IMG_V.height); ctx.globalAlpha = .85; ctx.drawImage(IMG_V, (W - IMG_V.width * r) / 2, 0, IMG_V.width * r, IMG_V.height * r); ctx.globalAlpha = 1; }
      // la carte : fond de la carte de l'app (vitrail très pâle derrière le texte), ombre
      const rr = (x, y, w, hh, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, hh, r) : ctx.rect(x, y, w, hh); };
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 14; ctx.fillStyle = sheet; rr(X, Y, CW, CH, 44); ctx.fill(); ctx.restore();
      ctx.save(); rr(X, Y, CW, CH, 44); ctx.clip(); if (IMG_V) { const r = Math.max(CW / IMG_V.width, CH / IMG_V.height); ctx.globalAlpha = .07; ctx.drawImage(IMG_V, X + (CW - IMG_V.width * r) / 2, Y + (CH - IMG_V.height * r) * .3, IMG_V.width * r, IMG_V.height * r); ctx.globalAlpha = 1; } ctx.restore();
      // double filet doré
      ctx.strokeStyle = '#b08a3e'; ctx.lineWidth = 5; rr(X + 2.5, Y + 2.5, CW - 5, CH - 5, 42); ctx.stroke();
      ctx.globalAlpha = .7; ctx.lineWidth = 2.5; rr(X + 16, Y + 16, CW - 32, CH - 32, 30); ctx.stroke(); ctx.globalAlpha = 1;
      // motifs en haut et en bas
      ctx.fillStyle = sheet; ctx.fillRect(W / 2 - 170, Y + 8, 340, 18); ctx.fillRect(W / 2 - 170, Y + CH - 26, 340, 18);
      imgOrn(ctx, W / 2, Y + 14, 300, false); imgOrn(ctx, W / 2, Y + CH - 14, 300, true);
      // titre souligné de points
      let y = Y + 150; ctx.textAlign = 'center'; ctx.fillStyle = acc; ctx.font = '700 50px "Alegreya Sans SC", sans-serif'; ctx.letterSpacing = '3px';
      let tw = 0; for (const l of TL) { ctx.fillText(l, W / 2, y); tw = Math.max(tw, ctx.measureText(l).width); y += 60; }
      ctx.letterSpacing = '0px'; ctx.fillStyle = '#b08a3e'; for (let x = W / 2 - tw / 2; x < W / 2 + tw / 2; x += 11) { ctx.beginPath(); ctx.arc(x, y - 38, 2.4, 0, 7); ctx.fill(); }
      // texte, centré verticalement s'il tient sur une seule image
      const P = pages[pi], hP = P.reduce((hh, l) => hh + (l ? lh : lh * .5), 0); y = top + (pages.length === 1 ? (room - hP) / 2 : 0) + fs * .8;
      ctx.textAlign = 'left';
      for (const l of P) { if (!l) { y += lh * .5; continue; } const x0 = W / 2 - l.w / 2;
        for (const t of l.t) { ctx.font = t.f; ctx.fillStyle = t.rub ? rubC : ink; ctx.fillText(t.w, x0 + t.x, y); } y += lh; }
      ctx.textAlign = 'center';
      if (ref) { ctx.font = 'italic 400 38px "EB Garamond", serif'; ctx.fillStyle = soft; ctx.fillText(ref, W / 2, Y + CH - (pages.length > 1 ? 140 : 110)); }
      if (pages.length > 1) { ctx.font = '700 30px "Alegreya Sans SC", sans-serif'; ctx.fillStyle = soft; ctx.fillText((pi + 1) + ' / ' + pages.length, W / 2, Y + CH - 96); }
      ctx.font = '700 36px "Alegreya Sans SC", sans-serif'; ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; ctx.fillText('Missale Fidelium', W / 2, H - 42); ctx.shadowBlur = 0;
      blobs.push(await new Promise(ok => cv.toBlob(ok, 'image/png')));
    }
    return all ? blobs : blobs[0];
  }
  async function imgShare(title, text, ref) {
    toast('Image en préparation…');
    const blobs = (await imgMake(title, text, ref, true)).filter(Boolean); if (!blobs.length) { toast('L’image n’a pas pu être créée.'); return; }
    const base = 'Missale-Fidelium-' + Date.now(), names = blobs.map((b, i) => base + (blobs.length > 1 ? '-' + (i + 1) : '') + '.png');
    const C = window.Capacitor && window.Capacitor.Plugins, Fs = C && C.Filesystem, Sh = C && C.Share;
    if (Fs && Sh) { try { const files = [];
      for (let i = 0; i < blobs.length; i++) { const b64 = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blobs[i]); });
        files.push((await Fs.writeFile({ path: names[i], data: b64, directory: 'CACHE' })).uri); }
      await Sh.share(files.length > 1 ? { title, files, dialogTitle: 'Partager les images' } : { title, url: files[0], dialogTitle: 'Partager l’image' }); return; } catch (e) { if (/cancel/i.test(String(e && e.message))) return; } }
    const files = typeof File === 'function' ? blobs.map((b, i) => new File([b], names[i], { type: 'image/png' })) : null;
    if (files && navigator.canShare && navigator.canShare({ files })) { try { await navigator.share({ files, title }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    blobs.forEach((b, i) => setTimeout(() => { const url = URL.createObjectURL(b), a = document.createElement('a'); a.href = url; a.download = names[i]; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 120000); }, i * 400));
    toast(blobs.length > 1 ? blobs.length + ' images enregistrées dans vos Téléchargements.' : 'Image enregistrée dans vos Téléchargements.');
  }
  window.imgMake = imgMake;
  // prière : le texte affiché (français, ou latin selon la langue choisie)
  document.addEventListener('click', e => { const b = e.target.closest('[data-img-share="prayer"]'); if (!b) return; e.preventDefault();
    const sec = b.closest('.pc-face') || b.closest('section'), t = sec.querySelector('h3').textContent.trim(), body = sec.querySelector('.prv') || sec.querySelector('.prl');
    imgShare(t, imgText(body), ''); });
  // texte d'une prière pour l'image : un paragraphe par ligne, indications en rouge entre ⟨ ⟩
  function imgText(body) {
    const ps = body.querySelectorAll('p, .sep'); if (!ps.length) return body.innerText.replace(/\n{3,}/g, '\n\n').trim();
    return [...ps].map(p => { if (p.classList.contains('sep')) return '';
      const c = p.cloneNode(true); c.querySelectorAll('button, .cross + .cross').forEach(x => x.remove()); c.querySelectorAll('.lit-r').forEach(x => x.prepend(' '));
      c.querySelectorAll('.rub').forEach(x => { x.textContent = '⟨' + x.textContent.replace(/^\((.*)\)$/, '$1') + '⟩'; });
      return (p.classList.contains('rub') ? '⟨' + c.textContent.replace(/[⟨⟩]/g, '') + '⟩' : c.textContent).replace(/\s+/g, ' ').trim(); }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  // ------------------------------------------------------------------ versets et passages : surligner, enregistrer, partager (demande de Ludwig, 5 déc. 2026)
  // Toucher un verset (Bible) ou un paragraphe (autres livres) le choisit et ouvre une fiche au même style que les couronnes
  // (pas de barre en bas : Ludwig ne l'aimait pas). Surlignages : missel-surligne {clé: couleur} ; passages : missel-passages.
  // Clés : « b|titre du livre biblique|chapitre|verset » et « l|livre|chapitre|paragraphe ». Tout reste sur le téléphone.
  const VS_C = [['or', 'Doré'], ['rose', 'Rose'], ['vert', 'Vert'], ['bleu', 'Bleu']];
  const vsHL = () => { try { return JSON.parse(localStorage.getItem('missel-surligne') || '{}'); } catch (e) { return {}; } };
  const vsPS = () => { try { return JSON.parse(localStorage.getItem('missel-passages') || '[]'); } catch (e) { return []; } };
  const vsKey = x => { if (x.classList.contains('bi-v')) { const ch = x.closest('.bi-ch'); return 'b|' + ch.dataset.bkT + '|' + ch.dataset.bkC + '|' + x.dataset.v; } return 'l|' + LVR.id + '|' + LVR.k + '|' + x.dataset.pa; };
  const vsTxt = x => { const c = x.cloneNode(true); c.querySelectorAll('sup').forEach(s => s.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); };
  function vsInfo(sel) {
    if (sel[0].classList.contains('bi-v')) { const ch = sel[0].closest('.bi-ch'), vs = sel.filter(x => x.closest('.bi-ch') === ch), n = vs.map(x => +x.dataset.v).sort((a, b) => a - b);
      const nm = ch.dataset.bkT.replace(/^Évangile selon /, ''), ref = nm + ' ' + ch.dataset.bkC + ', ' + (n.length > 1 && n[n.length - 1] - n[0] === n.length - 1 ? n[0] + '-' + n[n.length - 1] : n.join('.'));
      return { vs, ref, txt: vs.map(vsTxt).join(' '), book: 'La Sainte Bible', b: 'bi', bt: ch.dataset.bkT, c: +ch.dataset.bkC }; }
    const B = lvBook(LVR.id); return { vs: sel, ref: B[6] + ' · ' + lvLabel(LVR.id, LVR.k), txt: sel.map(vsTxt).join('\n\n'), book: B[1], b: LVR.id, k: LVR.k };
  }
  function vsClear(el) { (el || document).querySelectorAll('.bi-v.sel, .lv-pa.sel').forEach(x => x.classList.remove('sel')); }
  function vsCard(el) {
    const sel = [...el.querySelectorAll('.bi-v.sel, .lv-pa.sel')]; if (!sel.length) return; const I = vsInfo(sel), HL = vsHL(), anyHl = I.vs.some(x => HL[vsKey(x)]);
    const keys = I.vs.map(vsKey), saved = vsPS().some(p => p.keys && p.keys.join() === keys.join());
    const old = document.querySelector('.vs-scrim'); if (old) old.remove();
    const sc = document.createElement('div'); sc.className = 'sugg-scrim vs-scrim'; sc.setAttribute('role', 'dialog'); sc.setAttribute('aria-modal', 'true');
    const short = I.txt.length > 260 ? I.txt.slice(0, 250).replace(/\s\S*$/, '') + '…' : I.txt, nb = I.vs.length, w = I.b === 'bi' ? 'verset' : 'passage';
    sc.innerHTML = '<div class="sugg upd-card vs-card"><p class="dn-k">' + nb + ' ' + w + (nb > 1 ? 's' : '') + ' choisi' + (nb > 1 ? 's' : '') + '</p><p class="sugg-t">' + esc(I.ref) + '</p>' +
      '<blockquote class="vs-q">' + esc(short) + '</blockquote>' +
      '<p class="vs-l">Surligner</p><div class="vs-cols">' + VS_C.map(([c, n]) => '<button class="vs-c" data-vs-hl="' + c + '" style="--hl:var(--hl-' + c + ')" aria-label="' + n + '"></button>').join('') +
        (anyHl ? '<button class="vs-c vs-none" data-vs-hl="" aria-label="Enlever le surlignage">✕</button>' : '') + '</div>' +
      '<div class="vs-act"><button data-vs="save"' + (saved ? ' disabled' : '') + '>' + (saved ? '★ Déjà enregistré' : '☆ Enregistrer dans mes passages') + '</button><button data-vs="img">Partager en image</button></div>' +
      '<div class="sugg-b"><button data-vs="more">Choisir d’autres ' + w + 's</button><button class="upd-ok" data-vs="no">Terminé</button></div></div>';
    document.body.appendChild(sc);
    const close = clr => { sc.classList.add('out'); setTimeout(() => sc.remove(), 300); if (clr) vsClear(el); };
    sc.addEventListener('click', e => { if (e.target === sc) return close(true); const b = e.target.closest('[data-vs], [data-vs-hl]'); if (!b) return;
      if (b.dataset.vsHl != null) { const H = vsHL(); I.vs.forEach(x => { const k = vsKey(x); if (b.dataset.vsHl) { H[k] = b.dataset.vsHl; x.dataset.hl = b.dataset.vsHl; } else { delete H[k]; delete x.dataset.hl; } });
        store('missel-surligne', JSON.stringify(H)); close(true); return; }
      const a = b.dataset.vs;
      if (a === 'save') { const P = vsPS(); P.unshift({ keys, ref: I.ref, t: I.txt, book: I.book, b: I.b, bt: I.bt, c: I.c, k: I.k, at: Date.now() }); store('missel-passages', JSON.stringify(P));
        b.disabled = true; b.textContent = '★ Enregistré'; toast('Enregistré dans « Mes passages » (Lectures de l’année).'); return; }
      if (a === 'img') { imgShare(I.book, I.txt, I.ref); close(true); return; }
      close(a !== 'more'); });
  }
  document.addEventListener('click', e => { const v = e.target.closest('#bible .bi-v, #livre .bi-v, #livre .lv-pa'); if (!v) return;
    if (v.closest('#livre') && lvEdge(e.clientX)) return; // bord de la page : on tourne la page
    const sp = v.closest('.spage'); if (v.classList.contains('sel')) { v.classList.remove('sel'); if (sp.querySelector('.bi-v.sel, .lv-pa.sel')) vsCard(sp); return; }
    v.classList.add('sel'); vsCard(sp); });
  // « Mes passages » : liste des versets et passages enregistrés
  function psOpen() {
    let el = $('#passages');
    if (!el) {
      el = document.createElement('section'); el.id = 'passages'; el.className = 'spage cf'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Mes passages'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-ps="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Mes passages</h2></div><div class="spage-body"><div class="sheet-in cf-in ps-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', async e => { const b = e.target.closest('[data-ps], [data-ps-go], [data-ps-del], [data-ps-img]'); if (!b) return; const P = vsPS();
        if (b.dataset.ps === 'close') return psClose();
        if (b.dataset.psDel != null) { P.splice(+b.dataset.psDel, 1); store('missel-passages', JSON.stringify(P)); psShow(); return; }
        const x = P[+(b.dataset.psGo ?? b.dataset.psImg)]; if (!x) return;
        if (b.dataset.psImg != null) return imgShare(x.book, x.t, x.ref);
        if (x.b === 'bi') { const PL = await biPlan(), bi = PL.livres.findIndex(L => L[1] === x.bt), d = PL.jours.findIndex(r => r.some(([q, c]) => q === bi && c === x.c)); psClose(); lvOpen('bi', d >= 0 ? d : 0); }
        else { psClose(); lvOpen(x.b, x.k); } });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') psClose(); });
    }
    psShow(); el.querySelector('.spage-body').scrollTop = 0;
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function psShow() { const P = vsPS();
    $('#passages .ps-in').innerHTML = !P.length ? '<p class="cf-lead">Aucun passage pour l’instant. Dans la Bible ou un livre, touchez un verset ou un paragraphe, puis « Enregistrer dans mes passages ».</p>'
      : '<p class="cf-lead">' + P.length + ' passage' + (P.length > 1 ? 's' : '') + ' enregistré' + (P.length > 1 ? 's' : '') + ' sur ce téléphone.</p>' + P.map((x, i) => '<article class="ps-it"><p class="ps-r">' + esc(x.ref) + '</p><blockquote>' + esc(x.t.length > 340 ? x.t.slice(0, 330).replace(/\s\S*$/, '') + '…' : x.t) + '</blockquote>' +
        '<div class="ps-b"><button data-ps-go="' + i + '">Lire</button><button data-ps-img="' + i + '">Partager</button><button data-ps-del="' + i + '">Retirer</button></div></article>').join(''); }
  function psClose() { const el = $('#passages'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden && !document.querySelector('.spage.open:not(#passages)')) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); const lx = $('#lxpage'); if (lx && !lx.hidden) lxShow(); }
  document.addEventListener('click', e => { if (e.target.closest('[data-ps-open]')) psOpen(); });
  window.psOpen = psOpen;

  // ------------------------------------------------------------------ sauvegarde / restauration (demande de Ludwig, 5 déc. 2026)
  // Toutes les clés « missel-… » du téléphone dans un fichier JSON que la personne garde où elle veut (aucun serveur).
  // Sont laissées de côté : les voix téléchargées (propres à l'appareil) et les très grosses valeurs (caches).
  const BK_SKIP = /^missel-(voix|voix-idx|voix-base|voix-ok|sugg-log)$/;
  function bkData() { const o = {};
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k || !k.startsWith('missel-') || BK_SKIP.test(k)) continue; const v = localStorage.getItem(k); if (v != null && v.length < 300000) o[k] = v; } } catch (e) {}
    return { app: 'Missale Fidelium', v: 1, date: new Date().toISOString(), data: o }; }
  async function bkSave() {
    const bk = bkData();
    try { const all = await phAll(), ph = {}; for (const [k, b] of Object.entries(all)) ph[k] = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); }); if (Object.keys(ph).length) bk.photos = ph; } catch (e) {}
    const txt = JSON.stringify(bk), fname = 'Missale-Fidelium-sauvegarde-' + iso(new Date()) + '.json';
    const C = window.Capacitor && window.Capacitor.Plugins, Fs = C && C.Filesystem, Sh = C && C.Share;
    // application installée : fichier écrit dans le cache, puis feuille de partage (Fichiers, iCloud Drive, Google Drive, mail…)
    if (Fs && Sh) { try { const r = await Fs.writeFile({ path: fname, data: txt, directory: 'CACHE', encoding: 'utf8' });
      await Sh.share({ title: fname, url: r.uri, dialogTitle: 'Enregistrer la sauvegarde' }); toast('Sauvegarde prête.'); return; } catch (e) { if (/cancel/i.test(String(e && e.message))) return; } }
    const file = typeof File === 'function' ? new File([txt], fname, { type: 'application/json' }) : null;
    if (file && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: fname }); toast('Sauvegarde prête.'); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    const url = URL.createObjectURL(new Blob([txt], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 120000);
    toast('Sauvegarde enregistrée dans vos Téléchargements.');
  }
  function bkLoad() {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json,text/plain';
    inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; let o;
      try { o = JSON.parse(await f.text()); } catch (e) { alert('Ce fichier n’est pas une sauvegarde de Missale Fidelium.'); return; }
      if (!o || o.app !== 'Missale Fidelium' || !o.data) { alert('Ce fichier n’est pas une sauvegarde de Missale Fidelium.'); return; }
      const n = Object.keys(o.data).length, d = o.date ? new Date(o.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
      if (!confirm('Restaurer la sauvegarde' + (d ? ' du ' + d : '') + ' ? Vos données actuelles sur ce téléphone seront remplacées par celles du fichier.')) return;
      try { for (const [k, v] of Object.entries(o.photos || {})) if (/^ph-/.test(k) && /^data:image\//.test(v)) await phPut(k, await (await fetch(v)).blob()); } catch (e) {}
      try { Object.entries(o.data).forEach(([k, v]) => { if (k.startsWith('missel-') && typeof v === 'string') localStorage.setItem(k, v); }); } catch (e) { alert('La restauration n’a pas pu se faire (mémoire du téléphone pleine ?).'); return; }
      toast('Sauvegarde restaurée (' + n + ' éléments).'); setTimeout(() => location.reload(), 1200); };
    inp.click();
  }
  // ------------------------------------------------------------------ sauvegarde automatique iCloud / Google (demande de Ludwig : cochée de base)
  // Extension native « MissaleCloud » (tools/cloud/, à ajouter à l'emballage) : iCloud clé-valeur (iOS), fichier + Auto Backup (Android).
  // Les données vont dans le compte de l'utilisateur, jamais chez l'éditeur. Sur le site web : rien ne part.
  const CLOUD = { ready: false, t: 0 };
  const cloudP = () => { const C = window.Capacitor && window.Capacitor.Plugins; return C && C.MissaleCloud; };
  const cloudOn = () => store('missel-cloud') !== '0';
  async function cloudSave() {
    const P = cloudP(); if (!P || !cloudOn() || !CLOUD.ready) return;
    const o = bkData(); let json = JSON.stringify(o);
    // iCloud : 1 Mo au plus → on retire d'abord les plus gros éléments (fond d'écran…)
    if (json.length > 950000) { Object.entries(o.data).sort((a, b) => b[1].length - a[1].length).some(([k]) => { delete o.data[k]; json = JSON.stringify(o); return json.length <= 950000; }); }
    try { await P.save({ json }); store('missel-cloud-date', new Date().toISOString()); } catch (e) {}
  }
  window.__cloudSoon = () => { if (!CLOUD.ready || !cloudP()) return; clearTimeout(CLOUD.t); CLOUD.t = setTimeout(cloudSave, 5000); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') cloudSave(); });
  // nouveau téléphone : rien ici mais une sauvegarde dans iCloud / Google → proposer de la remettre
  async function cloudCheck() {
    const P = cloudP(); if (!P || !cloudOn()) { CLOUD.ready = true; return; }
    const mine = ['missel-profil', 'missel-journal', 'missel-intentions', 'missel-defunts', 'missel-patrons', 'missel-bible', 'missel-imit', 'missel-resol', 'missel-vd', 'missel-expart'];
    const empty = !mine.some(k => store(k));
    if (empty) try {
      const r = await P.load(), o = r && r.json ? JSON.parse(r.json) : null;
      if (o && o.app === 'Missale Fidelium' && o.data && Object.keys(o.data).length) {
        const d = o.date ? new Date(o.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
        if (confirm('Une sauvegarde de Missale Fidelium' + (d ? ' du ' + d : '') + ' a été trouvée dans votre compte ' + (r.where || 'du téléphone') + '. La remettre sur ce téléphone ?')) {
          Object.entries(o.data).forEach(([k, v]) => { if (k.startsWith('missel-') && typeof v === 'string') try { localStorage.setItem(k, v); } catch (e) {} });
          toast('Sauvegarde remise en place.'); setTimeout(() => location.reload(), 1200); return; }
      } } catch (e) {}
    CLOUD.ready = true; cloudSave();
  }
  setTimeout(cloudCheck, 1500);
  { const c = $('#optCloud'); if (c) { c.checked = cloudOn();
    c.onchange = async () => { store('missel-cloud', c.checked ? '1' : '0'); const P = cloudP();
      if (c.checked) { cloudSave(); toast(P ? 'Sauvegarde automatique activée.' : 'Elle se fera dans l’application installée.'); }
      else { if (P) try { await P.clear(); } catch (e) {} toast('Sauvegarde automatique arrêtée' + (P ? ' : la copie dans votre compte est effacée.' : '.')); } }; } }
  document.addEventListener('click', e => { const b = e.target.closest('[data-bk]'); if (!b) return; e.preventDefault(); if (b.dataset.bk === 'save') bkSave(); else bkLoad(); });

  // ------------------------------------------------------------------ le mois du moment (carte de l'accueil, rappel le 1er du mois)
  // [titre, explication, bouton, ouverture] ; ouverture = clé d'une prière (data-home-open « prieres|… ») ou « ro » (chapelet)
  var MOIS = [
    ['Le mois du saint Nom de Jésus', 'Janvier honore le saint Nom de Jésus, donné à l’Enfant le jour de sa circoncision : « Il n’y a pas sous le ciel d’autre nom par lequel nous devions être sauvés. »', 'Litanies du saint Nom de Jésus', 'lit-nomjesus'],
    ['Le mois de la Sainte Famille', 'Février regarde la maison de Nazareth : Jésus, Marie et Joseph, modèle de toutes les familles chrétiennes.', 'Prière pour la famille', 'famille'],
    ['Le mois de saint Joseph', 'Mars est consacré à saint Joseph, protecteur de l’Église, patron de la bonne mort et des pères de famille.', 'Litanies de saint Joseph', 'lit-joseph'],
    ['Le mois du Saint-Sacrement', 'Avril, au temps de Pâques, honore la sainte Eucharistie, que le Seigneur nous a laissée le Jeudi saint.', 'Âme du Christ', 'anima'],
    ['Le mois de Marie', 'Mai est le mois de la Vierge Marie : on fleurit ses statues, on dit chaque jour le chapelet ou les litanies de Lorette.', 'Litanies de la Sainte Vierge', 'lit-lorette'],
    ['Le mois du Sacré-Cœur', 'Juin est consacré au Cœur de Jésus, qui a tant aimé les hommes ; c’est le mois de la fête du Sacré-Cœur.', 'Litanies du Sacré-Cœur', 'lit-sacrecoeur'],
    ['Le mois du Précieux Sang', 'Juillet honore le Sang de Jésus, versé pour notre salut ; sa fête est le 1er juillet.', 'Âme du Christ', 'anima'],
    ['Le mois du Cœur immaculé de Marie', 'Août, mois de l’Assomption, honore le Cœur immaculé de Marie ; on lui consacre sa vie et sa famille.', 'Consécration à Marie', 'montfort'],
    ['Le mois de Notre-Dame des Douleurs', 'Septembre médite les sept douleurs de la Vierge Marie au pied de la Croix ; sa fête est le 15 septembre.', 'Litanies de Notre-Dame des Douleurs', 'lit-douleurs'],
    ['Le mois du Rosaire', 'Octobre est le mois du Rosaire : l’Église demande de dire le chapelet chaque jour, en famille si possible.', 'Dire le chapelet', 'ro'],
    ['Le mois des défunts', 'Novembre est consacré aux âmes du purgatoire : on prie pour ses défunts, on visite les cimetières, on fait dire des messes.', 'De profundis', 'deprofundis'],
    ['Le mois de l’Immaculée Conception', 'Décembre, au temps de l’Avent, honore l’Immaculée Conception de la Vierge Marie, fêtée le 8 décembre.', 'Souvenez-vous', 'memorare']];
  // enrichi (6 déc. 2026) : d'autres prières du mois (déjà dans l'app, jamais inventées), la pratique traditionnelle et les fêtes à venir
  // MOIS_PLUS[mois] = [[clé de prière, titre]…, pratique]
  const MOIS_PLUS = [
    [[['jesus-priere', 'Prière de Jésus']], 'Dire souvent, avec respect, le saint Nom de Jésus, et s’incliner en l’entendant, comme le prêtre à la messe.'],
    [[['famille', 'Pour la famille'], ['fam-benir', 'Bénir les enfants']], 'Prier ensemble chaque soir en famille, et bénir ses enfants avant qu’ils s’endorment.'],
    [[['joseph-leon', 'Prière à saint Joseph'], ['joseph-messe', 'À saint Joseph avant la messe']], 'Le mercredi est le jour de saint Joseph : on lui confie son travail, sa famille et la grâce d’une bonne mort.'],
    [[['aveverum', 'Salut, vrai Corps'], ['osalutaris-pr', 'Ô Hostie salutaire']], 'Faire une visite au Saint-Sacrement, et la communion spirituelle les jours où l’on ne peut pas communier.'],
    [[['memorare', 'Souvenez-vous'], ['avemaris', 'Salut, étoile de la mer']], 'Dire chaque jour le chapelet ou les litanies devant une image de Marie, fleurie pour l’occasion.'],
    [[['cor-jesu', 'Invocations au Sacré-Cœur'], ['consecr-mm', 'Consécration au Sacré-Cœur']], 'Communier le premier vendredi du mois en réparation, et consacrer sa famille au Sacré-Cœur.'],
    [[['aveverum', 'Salut, vrai Corps']], 'Offrir au Père le Sang de Jésus pour les pécheurs et pour les âmes du purgatoire.'],
    [[['totus', 'Je suis tout à vous'], ['subtuum', 'Sous votre protection']], 'Le premier samedi du mois, en l’honneur du Cœur immaculé de Marie : confession, communion, chapelet et un quart d’heure de méditation sur ses mystères.'],
    [[['salveregina-pr', 'Salut, ô Reine']], 'Méditer les sept douleurs de Marie, par exemple une chaque jour de la semaine.'],
    [[['fatima', 'Prière de Fatima'], ['lit-lorette', 'Litanies de la Sainte Vierge']], 'Dire le chapelet chaque jour en méditant ses mystères, en famille si possible.'],
    [[['purgatoire', 'Pour les âmes du purgatoire'], ['requiem', 'Pour les défunts']], 'Du 1er au 8 novembre, une indulgence plénière, applicable seulement aux défunts, peut être gagnée chaque jour en visitant un cimetière et en priant pour eux, aux conditions habituelles.'],
    [[['avemaris', 'Salut, étoile de la mer'], ['subtuum', 'Sous votre protection']], 'Préparer Noël avec Marie : la neuvaine de l’Immaculée Conception (du 29 novembre au 7 décembre), puis une bonne confession avant la fête.']];
  function moisFetes(d) {   // fêtes de 1re et 2e classe qui restent dans le mois (hors dimanches)
    const L = [], m = d.getMonth();
    for (let x = new Date(d.getFullYear(), m, d.getDate() + 1); x.getMonth() === m && L.length < 3; x.setDate(x.getDate() + 1)) {
      let r; try { r = Calendar1962.computeDay(x); } catch (e) { break; } if (!r || r.sunday || !/^I{1,2}$/.test(r.classe) || /Feria|Hebdomad|Quat(t)?uor|Vigilia|infra|Sabbato|Dominica/i.test(r.title || '')) continue;
      L.push(x.getDate() + (x.getDate() === 1 ? 'er' : '') + ' : ' + dayTitle(r)); }
    return L;
  }
  function moisHTML(d) {
    const [t, x, b, k] = MOIS[d.getMonth()], [ex, pr] = MOIS_PLUS[d.getMonth()], fe = moisFetes(d);
    const it = [[k, b]].concat(ex.filter(([e]) => e !== k)), li = ([kk, tt]) => '<li' + (dnHas('mois|' + kk) ? ' class="dn-on"' : '') + '><button class="qz-go" ' + (kk === 'ro' ? 'data-ro-open="1"' : 'data-home-open="prieres|' + kk + '"') + '><b>' + esc(tt) + '</b></button>' + dnCk('mois|' + kk, tt) + '</li>';
    // dans la carte du jour, tout en haut de l'accueil, sous la messe du jour (demande de Ludwig)
    // petite flèche pour replier le mois et ne garder que la messe du jour (choix gardé dans missel-mois-off), avec animation
    const off = store('missel-mois-off') === '1';
    return '<button class="hm-mois-tog" data-mois-tog="1" aria-expanded="' + !off + '" aria-label="' + (off ? 'Afficher le mois du moment' : 'Réduire : seulement la messe du jour') + '"><svg viewBox="0 0 20 12" aria-hidden="true"><path d="M2 2l8 8 8-8"/></svg></button>' +
      '<div class="hm-mois' + (off ? ' off' : '') + '"><div class="hm-mois-in"><p class="hm-k">' + esc(t) + '</p><p class="hm-s">' + esc(x) + '</p>' +
      '<ul class="hm-obl dn-l hm-mois-l">' + it.map(li).join('') + '</ul>' +
      '<p class="hm-s hm-mois-pr"><b>Pratique du mois.</b> ' + esc(pr) + '</p>' +
      (fe.length ? '<p class="hm-s hm-mois-fe"><b>Fêtes à venir.</b> ' + fe.map(esc).join(' · ') + '</p>' : '') +
      (d.getMonth() === 10 ? '<div class="hm-row"><button data-cn-open="def">Mes défunts</button></div>' : '') + '</div></div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-mois-tog]'); if (!b) return; const m = b.parentNode.querySelector('.hm-mois'); if (!m) return;
    const off = !m.classList.contains('off'); m.classList.toggle('off', off); store('missel-mois-off', off ? '1' : '0');
    b.setAttribute('aria-expanded', !off); b.setAttribute('aria-label', off ? 'Afficher le mois du moment' : 'Réduire : seulement la messe du jour'); });
  // ------------------------------------------------------------------ rappels de pénitence et du mois (ids 6000-6099 et 6100-6111)
  async function penReminders(c) {
    const N = LN(); if (!N) return; c = c || notifCfg();
    lvReminders(c);
    await N.cancel({ notifications: Array.from({ length: 112 }, (_, i) => ({ id: 6000 + i })) }).catch(() => {});
    const L = [], now = new Date(), at = (d, h) => { const [H, M] = h.split(':').map(Number); return new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1, H, M); };
    for (let k = 1; k <= 60 && L.length < 90; k++) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + k); let day; try { day = Calendar1962.computeDay(d); } catch (e) { continue; }
      const ob = obligations(day), has = re => ob.find(([t]) => re.test(t)); let msg = null, key = 'veille';
      const fo = has(/^Fête d’obligation/), je = has(/^Jeûne et abstinence/), qt = has(/^Quatre-Temps/), ab = has(/^Abstinence de viande/);
      if (fo) msg = ['Demain : ' + fo[0].replace(/^Fête d’obligation : /, ''), 'Fête d’obligation : la messe est obligatoire, comme un dimanche.'];
      else if (je) msg = ['Demain : jeûne et abstinence', je[1]];
      else if (qt) msg = ab ? ['Demain : Quatre-Temps et abstinence', ab[1] + ' ' + qt[1]] : ['Demain : Quatre-Temps', qt[1]];
      else if (ab) { key = 'vendredi'; msg = ['Demain, vendredi : abstinence', ab[1]]; }
      if (!msg || !c[key] || !c[key].on) continue;
      const w = at(d, c[key].h); if (w > now) L.push({ id: 6000 + L.length, title: msg[0], body: msg[1], schedule: { at: w, allowWhileIdle: true }, extra: { open: 'regles' } });
    }
    if (c.mois && c.mois.on) for (let k = 1; k <= 12; k++) {
      const d = new Date(now.getFullYear(), now.getMonth() + k, 1), [H, M] = c.mois.h.split(':').map(Number), m = MOIS[d.getMonth()];
      L.push({ id: 6100 + k - 1, title: m[0], body: m[1], schedule: { at: new Date(d.getFullYear(), d.getMonth(), 1, H, M), allowWhileIdle: true }, extra: { open: m[3] === 'ro' ? 'ro' : 'prieres|' + m[3] } });
    }
    if (!L.length) return;
    try { const perm = await N.requestPermissions(); if (perm && perm.display !== 'granted') return; await N.schedule({ notifications: L }); } catch (e) {}
  }
  // ------------------------------------------------------------------ « Les règles » : jeûne, abstinence, fêtes d'obligation (même droit que obligations())
  function rgOpen() {
    cqVu('rg', 0, 1);
    let el = $('#regles');
    if (!el) {
      el = document.createElement('section'); el.id = 'regles'; el.className = 'spage cf of rg'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Les règles'); el.hidden = true;
      const sec = (t, L) => '<h4 class="bi-h">' + t + '</h4>' + L.map(p => '<p class="rg-p">' + p + '</p>').join('');
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-rg="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Les règles</h2></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in"><p class="cf-lead">Ce que l’Église demande à tous les catholiques, simplement expliqué. Les malades, les femmes enceintes, les travailleurs de force et les personnes fragiles sont dispensés du jeûne ; en cas de doute, demandez à un prêtre.</p>' +
        sec('La messe le dimanche et les fêtes d’obligation', ['Chaque dimanche, on assiste à la messe et l’on s’abstient des travaux qui empêchent de sanctifier le jour du Seigneur.', 'En France, quatre fêtes sont d’obligation comme un dimanche : <b>Noël</b>, <b>l’Ascension</b>, <b>l’Assomption</b> (15 août) et <b>la Toussaint</b> (1er novembre).', 'Dans le droit universel, il y en a dix : s’y ajoutent le 1er janvier, l’Épiphanie, la Saint-Joseph, la Fête-Dieu, la Saint-Pierre et Saint-Paul et l’Immaculée Conception. En France, la messe n’y est pas obligatoire, mais beaucoup y vont par dévotion.']) +
        sec('L’abstinence', ['S’abstenir de viande (le poisson, les œufs et le laitage sont permis), <b>dès 14 ans</b>.', 'Chaque <b>vendredi</b>, en souvenir de la Passion, sauf si c’est une grande fête. En France, hors Carême, on peut la remplacer par une autre pénitence : une prière, une privation, une aumône.', 'Et le <b>mercredi des Cendres</b> et le <b>Vendredi saint</b>.']) +
        sec('Le jeûne', ['Ne prendre qu’<b>un seul vrai repas</b> dans la journée ; une petite collation le matin et le soir est permise. Pour les personnes <b>de 18 à 59 ans</b>.', 'Il est obligatoire le <b>mercredi des Cendres</b> et le <b>Vendredi saint</b>.', 'Selon la discipline traditionnelle (avant 1966), beaucoup le gardent aussi tous les jours de semaine du <b>Carême</b>, aux <b>Quatre-Temps</b> et aux vigiles de grandes fêtes : c’est facultatif aujourd’hui, mais recommandé.']) +
        sec('Le jeûne avant la communion', ['Pour communier, ne rien manger ni boire, sauf de l’eau, pendant <b>une heure</b> avant la communion. Selon la règle de Pie XII (1957), souvent gardée dans les communautés traditionnelles : trois heures pour la nourriture, une heure pour les boissons.']) +
        sec('Se confesser et communier', ['Se confesser <b>au moins une fois par an</b>, et communier <b>au moins une fois au temps de Pâques</b>.']) +
        '<p class="of-src">Droit de l’Église (Code de droit canonique, canons 1246 à 1253) et règles des évêques de France.</p></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target.closest('[data-rg]')) rgClose(); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') rgClose(); });
    }
    el.querySelector('.spage-body').scrollTop = 0;
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function rgClose() { const el = $('#regles'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.rgOpen = rgOpen;
  // Catéchèse (demande de Ludwig) : petit bouton livre à côté des réglages, en haut de la page Aujourd'hui (#catBtn) ; ni dans Messe, ni en carte en bas — comprendre la messe, les sacrements, les règles de l'Église
  // Rubriques repliables comme les réglages (demande de Ludwig, 6 déc. 2026), avec l'avancement de chaque partie.
  // missel-cq = { clé: { p: [parties vues], n: nombre de parties } } ; le grégorien lit missel-greg.
  const cqAll = () => { try { return JSON.parse(store('missel-cq') || '{}') || {}; } catch (e) { return {}; } };
  function cqVu(k, part, n) {
    const A = cqAll(), o = A[k] || { p: [] }; o.n = n; if (!o.p.includes(part)) o.p.push(part); A[k] = o; store('missel-cq', JSON.stringify(A));
    const el = $('#catechese'); if (el && !el.hidden) cqShow();
  }
  window.cqVu = cqVu;
  const cqPct = k => { if (k === 'pc') { const o = lvGet('pc'); return Math.round(100 * Math.min((o.lu || []).length, 88) / 88); }
    if (k === 'st') { const o = lvGet('st'), n = lvBook('st')[3]; return Math.round(100 * Math.min((o.lu || []).length, n) / n); }
    if (k === 'gr') { const L = grDone(); return Math.round(100 * GR.filter(x => L.includes(x[0])).length / GR.length); }
    const o = cqAll()[k]; return o && o.n ? Math.round(100 * Math.min(o.p.length, o.n) / o.n) : 0; };
  const CQ_IC = {
    doc: '<path d="M12 3v18M7 8h10"/><path d="M5 21h14"/>',
    messe: '<path d="M7 3h10c0 5-2 8-5 8s-5-3-5-8z"/><path d="M12 11v7M8 21h8M10 18h4"/>',
    sac: '<path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
    vie: '<path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5v13c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z"/><path d="M12 6v13.5"/>',
    chant: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>' };
  // [clé de rubrique, titre, sous-titre, couleur, [[clé d'avancement, attribut, titre, description]]]
  const CQ = [
    ['doc', 'La doctrine chrétienne', 'Le Catéchisme de saint Pie X et la Somme de saint Thomas', '#8a6a2a', [
      ['pc', 'data-lv-open="pc"', 'Catéchisme de saint Pie X', 'Le Grand catéchisme en questions et réponses : le Credo, la prière, les commandements, les sacrements, les vertus'],
      ['st', 'data-lv-open="st"', 'Somme théologique de saint Thomas', 'Un article par jour : la question posée et la réponse du Docteur angélique, sans les objections']]],
    ['messe', 'La messe', 'Le déroulement, les mots, les ornements et les gestes', '#b3473b', [
      ['guide', 'data-cq="guide"', 'Découvrir la messe tridentine', 'Le guide pour débuter : déroulement, gestes, communion…'],
      ['lex', 'data-lex-open="1"', 'Lexique de la liturgie', 'Introït, chasuble, secrète, Quatre-Temps… les mots de la messe expliqués'],
      ['orn', 'data-orn-open="1"', 'Ornements et gestes du prêtre', 'Les vêtements, les couleurs, les vases sacrés et le sens des gestes de la messe'],
      ['qz-messe', 'data-cqz="messe"', 'Petit quiz', 'Quelques questions pour vérifier ce que vous avez compris, et gagner des couronnes']]],
    ['sac', 'Les sacrements', 'Les sacrements, les bénédictions et la confession', '#3d7be0', [
      ['rt', 'data-rt-open="1"', 'Sacrements et bénédictions', 'Baptême, confirmation, mariage, malades, funérailles, bénir sa maison'],
      ['cf', 'data-cf-open="1"', 'La confession', 'Examen de conscience et déroulement de la confession'],
      ['qz-sac', 'data-cqz="sac"', 'Petit quiz', 'Quelques questions pour vérifier ce que vous avez compris, et gagner des couronnes']]],
    ['vie', 'La vie chrétienne', 'Ce que l’Église demande à tous les catholiques', '#2f9a72', [
      ['cmd', 'data-cmd-open="1"', 'Les commandements', 'Les dix commandements de Dieu et les commandements de l’Église'],
      ['rg', 'data-rg-open="1"', 'Les règles de l’Église', 'La messe du dimanche, les fêtes d’obligation, le jeûne et l’abstinence'],
      ['qz-vie', 'data-cqz="vie"', 'Petit quiz', 'Quelques questions pour vérifier ce que vous avez compris, et gagner des couronnes']]],
    ['chant', 'Le chant grégorien', 'Apprendre à lire les partitions de la messe', '#7a4fb0', [
      ['gr', 'data-gr-open="1"', 'Apprendre à lire le grégorien', 'Des leçons courtes, chacune avec un exemple à écouter']]],
  ];
  const cqBar = p => '<span class="cq-pg" aria-hidden="true"><i style="width:' + p + '%"></i></span>';
  function cqShow() {
    const el = $('#catechese'); if (!el) return; const box = el.querySelector('.cq-in');
    const open = new Set([...box.querySelectorAll('details[open]')].map(d => d.dataset.cqg));
    const all = CQ.flatMap(g => g[4].map(x => cqPct(x[0]))), tot = Math.round(all.reduce((a, b) => a + b, 0) / all.length);
    box.innerHTML = cqHTML(open);
  }
  function cqHTML(open) {
    const all = CQ.flatMap(g => g[4].map(x => cqPct(x[0]))), tot = Math.round(all.reduce((a, b) => a + b, 0) / all.length);
    return '<p class="cf-lead">Pour comprendre ce que l’on vit : la messe, les sacrements et ce que l’Église demande.</p>' +
      '<div class="cq-tot"><span><b>Mon avancement</b><em>' + tot + ' %</em></span>' + cqBar(tot) + '</div>' +
      CQ.map(([g, t, sub, col, L], gi) => { const ps = L.map(x => cqPct(x[0])), gp = Math.round(ps.reduce((a, b) => a + b, 0) / ps.length);
        return '<details class="sgrp cq-g" data-cqg="' + g + '" style="--gc:' + col + ';--i:' + gi + '"' + (open.has(g) ? ' open' : '') + '><summary><i class="sgrp-ic"><svg viewBox="0 0 24 24" aria-hidden="true">' + CQ_IC[g] + '</svg></i>' +
          '<span class="sgrp-t">' + esc(t) + '<small>' + (gp >= 100 ? 'Terminé' : gp ? gp + ' % parcouru' : esc(sub)) + '</small>' + cqBar(gp) + '</span><svg class="sgrp-chev" viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8"/></svg></summary>' +
          '<div class="sgrp-in libfeat cq-list">' + L.map(([k, at, bt, d], j) => { const p = ps[j];
            return '<button class="wide cq-it' + (p >= 100 ? ' cq-ok' : '') + '" ' + at + '><b>' + esc(bt) + (p >= 100 ? '<span class="cq-done" aria-label="terminé">✓</span>' : '') + '</b><span>' + esc(d) + '</span><span class="cq-row">' + cqBar(p) + '<em>' + (p >= 100 ? 'Terminé' : p ? p + ' %' : 'Pas commencé') + '</em></span></button>'; }).join('') + '</div></details>'; }).join('');
  }
  function cqOpen() {
    let el = $('#catechese');
    if (!el) {
      el = document.createElement('section'); el.id = 'catechese'; el.className = 'spage cf cq'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Catéchèse'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-cq="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Catéchèse</h2></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in cq-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { const b = e.target.closest('[data-cq]'); if (!b) return; if (b.dataset.cq === 'guide') { cqVu('guide', 0, 1); openGuide(false); } else cqClose(); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape' && !document.querySelector('.spage.open:not(#catechese)')) cqClose(); });
    }
    cqShow();
    el.querySelector('.spage-body').scrollTop = 0;
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function cqClose() { const el = $('#catechese'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.cqOpen = cqOpen;
  // Petits quiz de la Catéchèse (demande de Ludwig, 6 déc. 2026) : pas pour le grégorien. Après chaque réponse, l'explication et « J'ai compris ».
  // Chaque bonne réponse donne une couronne (une fois par jour et par quiz, voir dnCrowns) (missel-cq['qz-<rubrique>'].p = questions réussies, .f = quiz terminé).
  // CZ[rubrique] = [titre, [[question, [bonne réponse, autres…], explication]]]
  const CZ = {
    messe: ['La messe', [
      ['Que veut dire « Alléluia » ?', ['Louez Dieu', 'Gloire au Père', 'Ainsi soit-il', 'Seigneur, prenez pitié'], 'C’est un mot hébreu. On ne le chante plus de la Septuagésime à Pâques : le Trait le remplace.'],
      ['Quelle est la couleur de l’Avent et du Carême ?', ['Le violet', 'Le vert', 'Le rouge', 'Le blanc'], 'Le violet est la couleur de la pénitence et de l’attente.'],
      ['Quelle couleur pour les martyrs et la Pentecôte ?', ['Le rouge', 'Le violet', 'Le vert', 'Le noir'], 'Le rouge rappelle le sang des martyrs et le feu de l’Esprit Saint.'],
      ['Comment s’appelle le vêtement du dessus, à la couleur du jour, que le prêtre porte pour dire la messe ?', ['La chasuble', 'L’aube', 'La chape', 'L’amict'], 'La chasuble signifie la charité et le joug léger du Christ. L’aube est la longue tunique blanche portée dessous.'],
      ['Sur quel linge pose-t-on l’hostie et le calice ?', ['Le corporal', 'Le purificatoire', 'La pale', 'Le manipule'], 'Le corporal est un linge carré étendu sur l’autel. Le purificatoire sert à essuyer le calice, la pale le couvre.'],
      ['Quel vase sacré contient les hosties gardées au tabernacle ?', ['Le ciboire', 'Le calice', 'Les burettes', 'L’ostensoir'], 'Le calice reçoit le vin qui devient le Sang du Christ ; l’ostensoir sert à exposer l’hostie à l’adoration.'],
      ['Qu’est-ce que l’introït ?', ['Le chant d’entrée de la messe', 'La prière avant la communion', 'Le sermon du prêtre', 'Le dernier évangile'], 'Ses premiers mots donnent souvent son nom au dimanche : Gaudete, Lætare…'],
      ['Qu’est-ce que le Canon ?', ['La grande prière dite à voix basse, où a lieu la consécration', 'Le chant d’entrée de la messe', 'La lecture de l’évangile', 'La bénédiction finale'], 'Le Canon va de la fin du Sanctus jusqu’au Pater. C’est le cœur de la messe.'],
      ['Que se passe-t-il à la consécration ?', ['Le pain et le vin deviennent le Corps et le Sang du Christ', 'Le prêtre bénit les fidèles', 'On chante le Credo', 'Le prêtre se lave les mains'], 'Le prêtre dit les paroles du Christ. On se met à genoux.']]],
    sac: ['Les sacrements', [
      ['Combien y a-t-il de sacrements ?', ['Sept', 'Trois', 'Cinq', 'Dix'], 'Le baptême, la confirmation, l’eucharistie, la pénitence, l’extrême-onction, l’ordre et le mariage.'],
      ['Avec quoi baptise-t-on ?', ['De l’eau naturelle', 'De l’huile', 'Du vin', 'Du sel'], 'On verse l’eau sur la tête en disant : « Je te baptise au nom du Père, et du Fils, et du Saint-Esprit. »'],
      ['En cas de danger de mort, qui peut baptiser ?', ['Toute personne qui veut faire ce que fait l’Église', 'Seulement un évêque', 'Seulement un prêtre', 'Personne'], 'En cas d’urgence, n’importe qui peut baptiser, en versant l’eau avec les paroles du baptême.'],
      ['Qui se donne le sacrement de mariage ?', ['Les époux eux-mêmes', 'Le prêtre seul', 'Les témoins', 'Les parents'], 'Les époux se donnent le sacrement par leur consentement ; le prêtre le reçoit au nom de l’Église.'],
      ['Quel sacrement donne-t-on aux malades en danger de mort ?', ['L’extrême-onction', 'La confirmation', 'L’ordre', 'Le baptême'], 'Le prêtre fait des onctions d’huile sainte : le sacrement fortifie l’âme et peut soulager le corps.'],
      ['Que faut-il pour bien se confesser ?', ['Examiner sa conscience, regretter ses péchés, les avouer et faire sa pénitence', 'Seulement dire ses péchés', 'Seulement les regretter en silence', 'Réciter un chapelet avant'], 'Il faut un vrai regret de ses péchés (la contrition) et la ferme résolution de ne plus les commettre.'],
      ['Quels péchés doit-on obligatoirement confesser ?', ['Tous les péchés mortels, avec leur nombre', 'Seulement le plus grave', 'Seulement les péchés véniels', 'Ceux dont on se souvient sans chercher'], 'Confesser aussi ses péchés véniels n’est pas obligatoire, mais c’est très utile.'],
      ['Que fait-on après l’absolution ?', ['On accomplit la pénitence donnée par le prêtre', 'On recommence sa confession', 'On attend une lettre', 'Rien du tout'], 'La pénitence répare en partie le mal fait par le péché.']]],
    vie: ['La vie chrétienne', [
      ['Quelles sont les fêtes d’obligation en France, en plus des dimanches ?', ['Noël, l’Ascension, l’Assomption et la Toussaint', 'Toutes les fêtes de saints', 'L’Épiphanie et la Chandeleur', 'Il n’y en a aucune'], 'Dans le droit universel, il y en a dix ; en France, ces quatre-là sont gardées comme un dimanche.'],
      ['Quel jour de la semaine fait-on abstinence de viande ?', ['Le vendredi', 'Le lundi', 'Le samedi', 'Le dimanche'], 'En souvenir de la Passion du Christ, sauf si c’est une grande fête.'],
      ['À partir de quel âge garde-t-on l’abstinence ?', ['14 ans', '7 ans', '18 ans', '21 ans'], 'Le poisson, les œufs et le laitage sont permis.'],
      ['Quels jours le jeûne est-il obligatoire ?', ['Le mercredi des Cendres et le Vendredi saint', 'Tous les dimanches', 'Le jour de Noël', 'Chaque premier vendredi du mois'], 'Pour les personnes de 18 à 59 ans. Beaucoup le gardent aussi pendant le Carême.'],
      ['Que veut dire jeûner ?', ['Ne prendre qu’un seul vrai repas, avec une petite collation le matin et le soir', 'Ne rien manger pendant trois jours', 'Ne manger que du pain', 'Ne pas boire d’eau'], 'Les malades, les femmes enceintes et les personnes fragiles en sont dispensés.'],
      ['Combien de temps faut-il jeûner avant de communier ?', ['Une heure (l’eau est permise)', 'Toute la journée', 'Dix minutes', 'Il n’y a pas de règle'], 'Selon la règle de Pie XII, beaucoup gardent trois heures pour la nourriture et une heure pour les boissons.'],
      ['Au minimum, combien de fois doit-on se confesser ?', ['Une fois par an', 'Une fois dans sa vie', 'Chaque semaine', 'Seulement avant son mariage'], 'Et communier au moins une fois au temps de Pâques. Se confesser plus souvent est vivement conseillé.']]],
  };
  const CZ_N = Object.values(CZ).reduce((a, g) => a + g[1].length, 0);
  let CZS = null;
  function czOpen(g) {
    let el = $('#cqquiz');
    if (!el) {
      el = document.createElement('section'); el.id = 'cqquiz'; el.className = 'spage cf gx cz'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Petit quiz'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-cza="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Petit quiz</h2></div><div class="spage-body"><div class="sheet-in cf-in gx-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', czClick);
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') czClose(); });
    }
    const o = cqAll()['qz-' + g] || {};
    CZS = { g, i: 0, ok: 0, nw: 0, old: new Set(o.p || []), answered: false };
    el.querySelector('h2').textContent = /^pcc?-/.test(g) ? (g[2] === 'c' ? 'Quiz du chapitre' : 'Quiz de la leçon') : 'Quiz : ' + CZ[g][0].toLowerCase();
    el.querySelector('.spage-body').scrollTop = 0;
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
    czQ();
  }
  function czClose() { const el = $('#cqquiz'); if (!el || el.hidden) return; CZS = null; el.classList.remove('open');
    if ($('#settings').hidden && !document.querySelector('.spage.open')) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450);
    const c = $('#catechese'); if (c && !c.hidden) cqShow(); }
  const czBox = () => $('#cqquiz .gx-in');
  function czQ() {
    const S = CZS, L = CZ[S.g][1], q = L[S.i], o = q[1].map((t, j) => [t, j]);
    for (let j = o.length - 1; j > 0; j--) { const r = Math.floor(Math.random() * (j + 1)); [o[j], o[r]] = [o[r], o[j]]; }
    S.answered = false;
    czBox().innerHTML = '<div class="gx-dots" aria-label="Question ' + (S.i + 1) + ' sur ' + L.length + '">' + L.map((_, j) => '<i class="' + (j < S.i ? 'p' : j === S.i ? 'c' : '') + '"></i>').join('') + '</div>' +
      '<div class="gx-card"><p class="cz-qt">' + esc(q[0]) + '</p><div class="gx-o cz-o">' + o.map(([t, j], k) => '<button data-czo="' + j + '" style="--i:' + k + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<p class="gx-ex" aria-live="polite"></p><div class="gx-next"></div></div>';
    czBox().closest('.spage-body').scrollTop = 0;
  }
  function czEnd() {
    const S = CZS, L = CZ[S.g][1], k = 'qz-' + S.g, before = dnStats(), c0 = dnCrowns(before).n;
    const A = cqAll(), o = A[k] || { p: [] }; o.n = L.length; o.f = 1; o.p = [...new Set([...(o.p || []), ...S.good])]; A[k] = o; store('missel-cq', JSON.stringify(A));
    dnLogQuiz(S.g, S.ok); const pct = Math.round(100 * S.ok / L.length), gain = dnAfter(before, 500, c0);
    czBox().innerHTML = '<div class="gx-card gx-end"><p class="gx-big">' + S.ok + ' / ' + L.length + '</p><p>' + (pct >= 90 ? 'Excellent ! Vous avez bien compris.' : pct >= 60 ? 'Bien ! Relisez les points manqués, et ce sera parfait.' : (/^pcc?-/.test(S.g) ? 'Relisez la leçon, puis recommencez : cela viendra.' : 'Relisez cette partie de la Catéchèse, puis recommencez : cela viendra.')) + '</p>' +
      '<p class="cz-pts">' + (gain > 0 ? '+ ' + gain + ' couronne' + (gain > 1 ? 's' : '') : S.ok ? 'Les couronnes de ce quiz sont déjà comptées aujourd’hui : revenez demain, la constance aussi est récompensée.' : 'Relisez, puis recommencez : chaque bonne réponse donne une couronne.') + '</p>' +
      '<div class="nv-act"><button class="btn primary" data-cza="again">Recommencer</button><button class="btn" data-cza="close">' + (/^pcc?-/.test(S.g) ? 'Retour à la leçon' : 'Retour à la Catéchèse') + '</button></div></div>';
    if (pct >= 60 && navigator.vibrate) try { navigator.vibrate(20); } catch (e) {}
  }
  function czClick(e) {
    const S = CZS; if (!S) return;
    const a = e.target.closest('[data-cza]'), b = e.target.closest('[data-czo]');
    if (a) { const x = a.dataset.cza;
      if (x === 'close') czClose(); else if (x === 'again') czOpen(S.g);
      else if (x === 'next') { S.i++; if (S.i >= CZ[S.g][1].length) czEnd(); else czQ(); }
      return; }
    if (b && !S.answered) { const j = +b.dataset.czo, good = j === 0; S.answered = true; S.good = S.good || [];
      if (good) { S.ok++; S.good.push(S.i); if (!S.old.has(S.i)) S.nw++; }
      const box = czBox(); box.querySelectorAll('[data-czo]').forEach(x => { const k = +x.dataset.czo; x.disabled = true; if (k === 0) x.classList.add('good'); else if (k === j) x.classList.add('bad'); });
      box.querySelector('.gx-ex').innerHTML = '<b>' + (good ? 'Juste !' : 'Pas tout à fait.') + '</b> ' + esc(CZ[S.g][1][S.i][2]);
      box.querySelector('.gx-next').innerHTML = '<button class="btn primary" data-cza="next">J’ai compris</button>';
      const n = box.querySelector('.gx-next'); if (n.scrollIntoView) n.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      if (navigator.vibrate) try { navigator.vibrate(good ? 12 : [20, 40, 20]); } catch (er) {}
    }
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-cqz]'); if (b) czOpen(b.dataset.cqz); });
  // Quiz du catéchisme de saint Pie X (demande de Ludwig, 6 déc. 2026) : après chaque leçon, et à la fin de chaque chapitre.
  // Rien n'est inventé : la question est celle du catéchisme, la bonne réponse est la réponse du livre (début de phrase),
  // les autres choix sont des réponses du livre à d'autres questions du même chapitre ; l'explication redonne la réponse entière.
  const pcPlain = h => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  const pcChapKey = r => (r || '').replace(/ · (§|\d+\/\d+).*$/, '');
  function pcPairs(c) {   // [question, réponse] d'une leçon
    const P = []; let q = null;
    c.x.forEach(x => { if (x.startsWith('<h4>')) return; const t = pcPlain(x);
      if (x.startsWith('<b class="lv-q">') || /\?\s*[°.]?\s*$/.test(t)) { q = [t.replace(/\s*[°.]\s*$/, ''), '']; P.push(q); }
      else if (q) q[1] += (q[1] ? ' ' : '') + t; });
    return P.filter(([a, b]) => b.length >= 25 && !/^(Oui|Non)\b/.test(b));
  }
  function pcShort(q, a) {   // la réponse sans la reprise de la question, coupée à la première phrase
    const QW = new Set(q.toLowerCase().split(/[^a-zà-ÿœ]+/)), w = a.split(' '); let i = 0;
    const inQ = x => { const t = x.toLowerCase().split(/[^a-zà-ÿœ]+/).filter(Boolean); return t.length > 0 && t.every(y => QW.has(y)); };
    while (i < w.length && !/^parce$/i.test(w[i]) && inQ(w[i])) i++;
    while (i < w.length && i >= 3 && /^[^A-Za-zÀ-ÿ0-9«]+$/.test(w[i])) i++;
    let t = i >= 3 && w.slice(i).join(' ').length >= 20 ? '… ' + w.slice(i).join(' ') : a;
    const m = t.slice(12).search(/[.;](\s|$)/); if (m >= 0) t = t.slice(0, m + 13);
    if (t.length > 150) t = t.slice(0, t.lastIndexOf(' ', 145)) + '…';
    return t.replace(/[,:;]$/, '…');
  }
  function pcQuiz(D, ks, n, seed) {   // n questions prises dans les leçons ks
    const all = [], pool = [];
    ks.forEach(k => pcPairs(D.ch[k]).forEach(p => { all.push(p); pool.push(pcShort(p[0], p[1])); }));
    let near = [];   // si le chapitre a trop peu de réponses, on prend aussi celles des leçons voisines
    if (pool.length < 4) [ks[0] - 1, ks[ks.length - 1] + 1].forEach(k => { if (D.ch[k]) pcPairs(D.ch[k]).forEach(p => near.push(pcShort(p[0], p[1]))); });
    const step = all.length / Math.min(n, all.length), L = [];
    for (let j = 0; j < Math.min(n, all.length); j++) {
      const i = Math.floor((j + (seed % 2 ? .5 : 0)) * step) % all.length, [q, a] = all[i], ok = pool[i], pq = /^…? ?parce que/i.test(ok);
      const oth = pool.concat(near).filter(t => t !== ok);
      oth.sort((x, y) => (/^…? ?parce que/i.test(y) === pq) - (/^…? ?parce que/i.test(x) === pq) || ((x.length * 7 + i * 13 + seed) % 11) - ((y.length * 7 + i * 13 + seed) % 11));
      const wr = []; oth.forEach(t => { if (wr.length < 2 && !wr.includes(t)) wr.push(t); });
      if (wr.length) L.push([q, [ok].concat(wr), a.length > 600 ? a.slice(0, a.lastIndexOf(' ', 590)) + '…' : a]);
    }
    return L;
  }
  function pcChapter(D, k) { const key = pcChapKey(D.ch[k].r), ks = []; D.ch.forEach((c, j) => { if (pcChapKey(c.r) === key) ks.push(j); }); return ks; }
  async function pcQuizOpen(k, chap) {
    let D; try { D = await lvLoad('pc'); } catch (e) { return; }
    const ks = chap ? pcChapter(D, k) : [k], g = chap ? 'pcc-' + ks[0] : 'pc-' + k, L = pcQuiz(D, ks, chap ? 6 : 3, ks[0]);
    if (!L.length) return;
    const c = D.ch[ks[0]], ch = pcChapKey(c.r).replace(/^Grand catéchisme · /, '');
    CZ[g] = [chap ? 'Le ' + ch.replace(/^[^·]*· /, '').toLowerCase() + ' (' + c.p.split(' — ')[0].toLowerCase() + ')' : 'la leçon « ' + D.ch[k].t.replace(/ \(\d+\/\d+\)$/, '') + ' »', L];
    czOpen(g);
  }
  function pcQuizHTML(D, k) {   // boutons à la fin d'une leçon lue
    const ks = pcChapter(D, k), A = cqAll(), done = g => (A[g] || {}).f, last = ks[ks.length - 1] === k;
    return '<div class="pc-qz"><p class="pc-qz-t">Pour retenir la leçon</p><button class="btn primary" data-pcq="' + k + '">' + (done('qz-pc-' + k) ? 'Refaire le petit quiz' : 'Petit quiz de la leçon') + '</button>' +
      (last ? '<button class="btn" data-pcq="' + k + '" data-pcq-ch="1">' + (done('qz-pcc-' + ks[0]) ? 'Refaire le quiz du chapitre' : 'Quiz du chapitre') + '</button><small>Vous avez fini ce chapitre : quelques questions sur l’ensemble.</small>' : '') + '</div>';
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-pcq]'); if (b) pcQuizOpen(+b.dataset.pcq, !!b.dataset.pcqCh); });
  window.czOpen = czOpen;
  // ------------------------------------------------------------------ Lexique de la liturgie (demande de Ludwig, 6 déc. 2026) : dans la Catéchèse ;
  // les titres de la messe qui sont dans le lexique sont soulignés en pointillé : les toucher affiche la définition.
  // LEX = [terme, définition, autres noms (titres de la messe, latin)]
  const LEX = [
    ['Ablutions', 'Après la communion, le servant verse du vin, puis du vin et de l’eau, sur les doigts du prêtre au-dessus du calice ; le prêtre les boit pour que rien des saintes espèces ne se perde, puis essuie le calice avec le purificatoire.', []],
    ['Absoute', 'Prières dites après la messe des funérailles, autour du cercueil : le prêtre l’asperge d’eau bénite et l’encense, puis on chante le Libera me.', ['Libera me']],
    ['Acolyte', 'Servant qui porte les cierges, présente les burettes et aide le prêtre à l’autel. C’était aussi le dernier des ordres mineurs.', []],
    ['Agnus Dei', '« Agneau de Dieu » : prière dite trois fois avant la communion, en se frappant la poitrine. Aux messes des morts, on demande le repos éternel au lieu de « prenez pitié de nous ».', []],
    ['Alléluia', 'Mot hébreu qui veut dire « louez Dieu ». Chant joyeux avant l’évangile, avec un verset. Il disparaît de la Septuagésime à Pâques, remplacé par le Trait.', ['Alleluia']],
    ['Amict', 'Linge blanc que le prêtre pose d’abord sur ses épaules et autour du cou. Il signifie le « casque du salut » qui garde des tentations.', []],
    ['Antienne', 'Courte phrase chantée avant et après un psaume, qui en donne le sens pour la fête. L’introït, l’offertoire et la communion sont des antiennes.', []],
    ['Antienne à la Vierge', 'Chant à la Sainte Vierge qui change selon le temps : Alma Redemptoris Mater de l’Avent au 2 février, Ave Regina caelorum jusqu’au Jeudi saint, Regina caeli au temps pascal, Salve Regina le reste de l’année. On le chante souvent après la messe.', []],
    ['Après la messe', 'Quand le prêtre a quitté l’autel, on reste un moment pour l’action de grâces : remercier Dieu pour la messe et pour la communion reçue. On chante souvent une antienne à la Vierge et un chant de sortie.', []],
    ['Aspersion', 'Avant la grand-messe du dimanche, le prêtre bénit les fidèles avec l’eau bénite en chantant l’Asperges me (au temps pascal : Vidi aquam). Elle rappelle le baptême.', ['Asperges me', 'Vidi aquam']],
    ['Aube', 'Longue tunique blanche portée sous la chasuble. Elle rappelle la pureté du baptême.', []],
    ['Autel', 'La table de pierre où le sacrifice de la messe est offert. Il contient des reliques de martyrs. Le prêtre le baise souvent, car il représente le Christ.', []],
    ['Avent', 'Les quatre semaines avant Noël : on se prépare à la venue du Seigneur. Couleur violette ; le Gloria n’est pas dit le dimanche.', []],
    ['Benedicamus Domino', '« Bénissons le Seigneur » : remplace l’Ite missa est quand une autre cérémonie suit aussitôt la messe, une procession par exemple.', []],
    ['Bréviaire', 'Le livre de l’office divin, que les prêtres prient chaque jour : matines, laudes, prime, tierce, sexte, none, vêpres et complies.', ['Office divin']],
    ['Burettes', 'Deux petits vases de verre qui contiennent le vin et l’eau de la messe.', []],
    ['Calice', 'Coupe sacrée, en or ou en argent doré à l’intérieur, où le vin devient le Sang du Christ à la consécration.', []],
    ['Canon', 'La grande prière, dite à voix basse, de la fin du Sanctus jusqu’au Pater. C’est le cœur de la messe : la consécration y a lieu. Il ne change presque jamais.', ['Canon de la messe', 'Canon Missae']],
    ['Carême', 'Les quarante jours de pénitence du mercredi des Cendres à Pâques. Couleur violette ; ni Gloria ni Alléluia.', []],
    ['Célébrant', 'Le prêtre qui dit la messe.', []],
    ['Chant de sortie', 'Cantique chanté pendant que le prêtre et les servants retournent à la sacristie. Il ne fait pas partie de la messe : on le choisit selon le temps ou la fête.', []],
    ['Chape', 'Grand manteau de cérémonie, ouvert devant, porté aux processions, à l’aspersion, aux vêpres et aux bénédictions.', []],
    ['Chasuble', 'Le vêtement du dessus, à la couleur du jour, que le prêtre porte pour dire la messe. Elle signifie la charité et le joug léger du Christ.', []],
    ['Chœur', 'La partie de l’église autour de l’autel, réservée au clergé et aux servants. C’est aussi le groupe des chanteurs.', []],
    ['Ciboire', 'Vase sacré avec un couvercle, qui contient les hosties pour la communion des fidèles et qu’on garde au tabernacle.', []],
    ['Classe', 'Le rang d’un jour liturgique : Ire classe (les plus grandes fêtes), IIe classe, IIIe classe, et IVe classe (simple mémoire).', []],
    ['Collecte', 'La première oraison de la messe, dite après le Gloria. Elle « rassemble » la prière de tous et donne le sens de la fête.', ['Oraison', 'Oratio']],
    ['Commémoraison', 'Oraison d’un autre saint ou d’un autre jour, ajoutée après celle du jour quand deux fêtes tombent ensemble.', ['Commemoratio']],
    ['Communion', 'Recevoir le Corps du Christ. C’est aussi l’antienne chantée pendant ou après la communion des fidèles.', ['Communio', 'Communion des fidèles']],
    ['Conclusion', 'Fin de la messe : le prêtre dit « Ite, missa est » (ou « Benedicamus Domino »), bénit les fidèles qui sont à genoux, puis lit le dernier évangile. On fait la génuflexion à « Et Verbum caro factum est ».', []],
    ['Confiteor', '« Je confesse » : la confession des péchés au début de la messe, faite par le prêtre puis par les servants au nom des fidèles. On la redit avant la communion des fidèles.', []],
    ['Consécration', 'Le moment où le prêtre dit les paroles du Christ sur le pain et le vin, qui deviennent le Corps et le Sang de Jésus. On se met à genoux.', []],
    ['Corporal', 'Linge carré, plié en neuf, étendu sur l’autel : on y pose l’hostie et le calice.', []],
    ['Crédence', 'Petite table à côté de l’autel où l’on pose les burettes, le plateau et le voile huméral.', []],
    ['Credo', '« Je crois » : le symbole de Nicée, dit après l’évangile les dimanches et aux grandes fêtes. On se met à genoux à « Et incarnatus est ».', []],
    ['Dalmatique', 'Vêtement à manches du diacre, à la couleur du jour. Celui du sous-diacre s’appelle la tunique.', ['Tunique']],
    ['Dernier évangile', 'Le début de l’évangile de saint Jean (« Au commencement était le Verbe »), lu à la fin de la messe. On fait la génuflexion à « Et Verbum caro factum est ».', ['Dernier Évangile', 'Initium sancti Evangelii']],
    ['Diacre', 'Ministre ordonné qui chante l’évangile et aide le prêtre à la messe solennelle.', []],
    ['Dominus vobiscum', '« Le Seigneur soit avec vous. » On répond : « Et cum spiritu tuo » (« Et avec votre esprit »).', []],
    ['Doxologie', 'Formule de louange à la Trinité, comme le Gloria Patri, ou la fin du Canon : « Per ipsum, et cum ipso, et in ipso ».', ['Gloria Patri']],
    ['Élévation', 'Après la consécration, le prêtre élève l’hostie puis le calice pour qu’on les adore. On regarde et on dit « Mon Seigneur et mon Dieu ».', []],
    ['Encens', 'Résine qu’on brûle dans l’encensoir. Sa fumée qui monte est l’image de la prière qui monte vers Dieu.', ['Encensement', 'Encensoir', 'Thuriféraire']],
    ['Épître', 'La lecture tirée des lettres des Apôtres (ou d’un autre livre de la Bible), lue avant le graduel, du côté de l’épître (à droite quand on regarde l’autel).', ['Epistola', 'Leçon', 'Lectio']],
    ['Étole', 'Longue bande d’étoffe portée au cou par le prêtre (croisée sur la poitrine à la messe) et en écharpe par le diacre. Signe du pouvoir sacré.', []],
    ['Évangile', 'La lecture de la vie et des paroles de Jésus. On l’écoute debout ; on fait trois petits signes de croix (front, bouche, cœur) au début.', ['Evangelium']],
    ['Férie', 'Jour de semaine sans fête de saint : on reprend la messe du dimanche précédent ou celle du temps.', []],
    ['Génuflexion', 'Fléchir le genou droit jusqu’à terre devant le Saint-Sacrement. Devant l’autel sans le Saint-Sacrement, on s’incline.', []],
    ['Gloria', '« Gloire à Dieu au plus haut des cieux » : hymne des anges à Noël, dit aux dimanches (sauf Avent et Carême) et aux fêtes.', ['Gloria in excelsis']],
    ['Graduel', 'Chant entre l’épître et l’évangile. Son nom vient des marches (gradus) de l’ambon où on le chantait. C’est aussi le livre des chants de la messe.', ['Graduale', 'Graduel et Trait']],
    ['Grand-messe', 'Messe chantée : le prêtre chante certaines parties et la schola ou les fidèles chantent le reste. Si diacre et sous-diacre y sont, c’est une messe solennelle.', ['Messe chantée', 'Missa cantata', 'Messe solennelle']],
    ['Hostie', 'Le pain sans levain, rond et mince, qui devient le Corps du Christ. Le mot veut dire « victime offerte ».', []],
    ['Introït', 'Le chant d’entrée de la messe : une antienne, un verset de psaume et le Gloria Patri. Ses premiers mots donnent souvent son nom au dimanche (Gaudete, Lætare…).', ['Introitus']],
    ['Ite missa est', '« Allez, c’est l’envoi » : le renvoi à la fin de la messe. On répond « Deo gratias ». C’est de là que vient le mot « messe ».', []],
    ['Kyriale', 'Le recueil des chants de l’ordinaire (Kyrie, Gloria, Credo, Sanctus, Agnus) : dix-huit messes et des chants au choix, selon les fêtes.', []],
    ['Kyrie', '« Seigneur, ayez pitié » : neuf invocations en grec (trois Kyrie, trois Christe, trois Kyrie), dites après l’introït.', ['Kyrie eleison']],
    ['Lavabo', 'Le prêtre se lave le bout des doigts après l’offertoire, en disant le psaume « Lavabo inter innocentes » : signe de la pureté du cœur.', []],
    ['Manipule', 'Petite bande d’étoffe portée au bras gauche par le prêtre à la messe. Il rappelait le mouchoir qui essuie les larmes et la sueur du travail.', []],
    ['Mémento', 'Deux prières du Canon : pour les vivants avant la consécration, pour les défunts après. Le prêtre s’arrête pour prier pour ceux qu’il veut recommander.', ['Memento']],
    ['Messe basse', 'Messe lue, sans chant, avec un ou deux servants. Certaines prières sont dites à voix haute, d’autres à voix basse.', ['Missa lecta']],
    ['Messe des catéchumènes', 'La première partie de la messe, jusqu’au Credo : prières, lectures et instruction. Autrefois, ceux qui se préparaient au baptême la suivaient, puis sortaient.', []],
    ['Messe des fidèles', 'La deuxième partie de la messe, de l’offertoire à la fin : le sacrifice et la communion.', []],
    ['Missel', 'Le livre qui contient toutes les prières et lectures de la messe pour chaque jour de l’année.', []],
    ['Nappe d’autel', 'Les trois nappes de lin blanc qui couvrent l’autel.', []],
    ['Nef', 'La grande partie de l’église où se tiennent les fidèles.', []],
    ['Octave', 'Les huit jours qui prolongent une grande fête : en 1962, il reste les octaves de Noël, de Pâques et de la Pentecôte.', []],
    ['Offertoire', 'Le moment où le prêtre offre le pain et le vin, et l’antienne chantée à ce moment. Commence alors la messe des fidèles.', ['Offertorium']],
    ['Orate fratres', '« Priez, mes frères, pour que mon sacrifice et le vôtre soit agréé de Dieu. » On répond par le Suscipiat.', ['Suscipiat']],
    ['Ordinaire', 'Les parties de la messe qui ne changent pas (ou presque) : prières au bas de l’autel, Kyrie, Gloria, Credo, Canon… Le contraire du Propre.', ['Ordinaire de la messe', 'Ordo Missae']],
    ['Ordo', 'Le calendrier qui dit, pour chaque jour, quelle messe et quel office dire, avec leur couleur.', []],
    ['Ostensoir', 'Pièce d’orfèvrerie en forme de soleil où l’on expose l’hostie consacrée à l’adoration, pour le salut du Saint-Sacrement.', []],
    ['Pale', 'Petit carton carré couvert de lin qu’on pose sur le calice.', []],
    ['Patène', 'Petite assiette d’or où l’on pose la grande hostie.', []],
    ['Pater', 'Le Notre Père, chanté ou dit par le prêtre après le Canon. Les fidèles répondent la dernière demande : « Sed libera nos a malo ».', ['Pater noster', 'Notre Père']],
    ['Postcommunion', 'L’oraison dite après la communion, pour demander les fruits du sacrement.', ['Postcommunio']],
    ['Préface', 'Le chant d’action de grâces qui précède le Canon, de « Sursum corda » (« Élevons nos cœurs ») au Sanctus. Elle change selon le temps et la fête.', ['Præfatio', 'Sursum corda']],
    ['Prières après la messe', 'Après la messe basse : trois Ave Maria, le Salve Regina, une oraison et l’invocation à saint Michel, demandées par Léon XIII.', ['Prières léonines']],
    ['Prières au bas de l’autel', 'Le début de la messe : le psaume Judica me et le Confiteor, dits par le prêtre et les servants au pied des marches.', ['Judica me', 'Incipit']],
    ['Prières avant la communion', 'Après l’Agnus Dei, le prêtre dit à voix basse trois prières pour se préparer à communier, puis communie. Il montre ensuite l’hostie aux fidèles (« Ecce Agnus Dei ») et l’on dit trois fois « Domine, non sum dignus » avant de recevoir la communion.', ['Préparation à la Communion', 'Préparation à la communion']],
    ['Propre', 'Les parties de la messe qui changent chaque jour : introït, oraisons, lectures, graduel, offertoire, communion…', ['Propre du jour', 'Propre du temps', 'Propre des saints']],
    ['Purificatoire', 'Linge blanc avec lequel le prêtre essuie le calice et ses doigts.', []],
    ['Quatre-Temps', 'Trois jours de jeûne et de prière (mercredi, vendredi, samedi) au début de chaque saison, pour sanctifier l’année et prier pour les vocations.', []],
    ['Requiem', 'La messe des morts, en noir, qui commence par « Requiem æternam » (« Donnez-leur le repos éternel »).', []],
    ['Rogations', 'Les jours de prière (25 avril et les trois jours avant l’Ascension) pour demander la bénédiction de Dieu sur les récoltes, avec les litanies des saints.', []],
    ['Rubrique', 'Les règles écrites en rouge (ruber) dans le missel, qui disent quoi faire.', []],
    ['Sanctuaire', 'La partie de l’église où se trouve l’autel, séparée de la nef par le banc de communion.', ['Banc de communion']],
    ['Sanctus', '« Saint, saint, saint » : le chant des anges, à la fin de la préface. La clochette sonne.', ['Benedictus']],
    ['Schola', 'Le petit chœur de chanteurs qui chante le grégorien.', []],
    ['Secrète', 'L’oraison dite à voix basse à la fin de l’offertoire, sur les dons offerts.', ['Secreta']],
    ['Septuagésime', 'Les trois dimanches avant le Carême (Septuagésime, Sexagésime, Quinquagésime) : on quitte l’Alléluia et on se prépare à la pénitence. Couleur violette.', []],
    ['Séquence', 'Long chant poétique après l’alléluia à Pâques (Victimæ paschali), à la Pentecôte (Veni Sancte Spiritus), à la Fête-Dieu (Lauda Sion), aux Sept Douleurs (Stabat Mater) et aux messes des morts (Dies iræ).', ['Sequentia']],
    ['Sermon', 'Après l’évangile, le prêtre peut prêcher : il explique l’évangile ou l’épître du jour, ou un point de la foi. Le sermon ne fait pas partie du texte de la messe ; on s’assoit pour l’écouter.', []],
    ['Servant de messe', 'Celui qui répond au prêtre au nom des fidèles et l’aide à l’autel.', []],
    ['Sous-diacre', 'Ministre qui chante l’épître et sert le diacre à la messe solennelle.', []],
    ['Surplis', 'Vêtement blanc et léger, plus court que l’aube, porté par les clercs et les servants au chœur.', []],
    ['Tabernacle', 'Petite armoire fermée à clé, sur l’autel, où l’on garde le Saint-Sacrement. La lampe rouge allumée à côté signale la présence de Jésus.', []],
    ['Temps après la Pentecôte', 'La longue saison qui va de la Pentecôte à l’Avent (jusqu’à 24 dimanches). Couleur verte : l’espérance et la croissance de l’Église.', ['Temps après l’Épiphanie']],
    ['Temps de la Passion', 'Les deux dernières semaines du Carême. Les croix et les statues sont voilées de violet ; on omet le psaume Judica me au début de la messe et le Gloria Patri à l’introït et au Lavabo.', []],
    ['Temps pascal', 'De Pâques à la Pentecôte : cinquante jours de joie. Couleur blanche, Alléluia partout, Regina Cæli au lieu de l’Angélus.', []],
    ['Trait', 'Chant grave, fait de versets de psaume, qui remplace l’Alléluia de la Septuagésime à Pâques et aux messes des morts.', ['Tractus']],
    ['Vêpres', 'La prière du soir de l’office divin, souvent chantée le dimanche dans les paroisses, avec le Magnificat.', []],
    ['Vigile', 'Le jour qui précède une grande fête, avec sa messe propre ; autrefois jour de jeûne.', []],
    ['Voile de calice', 'Le voile, à la couleur du jour, qui couvre le calice avant l’offertoire et après la communion. On pose la bourse dessus.', ['Bourse']],
    ['Voile huméral', 'Long voile posé sur les épaules pour tenir l’ostensoir à la bénédiction, ou la patène par le sous-diacre.', []],
  ];
  const lexNorm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/[’']/g, ' ').replace(/[^a-z ]/g, '').replace(/\s+/g, ' ').trim();
  const LEX_MAP = new Map(); LEX.forEach((e, i) => [e[0]].concat(e[2]).forEach(n => { const k = lexNorm(n); if (!LEX_MAP.has(k)) LEX_MAP.set(k, i); }));
  const lexFind = s => { const k = lexNorm(s); return LEX_MAP.has(k) ? LEX_MAP.get(k) : -1; };
  function lexShow(q) {
    const el = $('#lexique'); if (!el) return; const n = lexNorm(q), box = el.querySelector('.lex-l');
    const L = LEX.map((e, i) => [e, i]).filter(([e]) => !n || lexNorm(e[0] + ' ' + e[2].join(' ') + ' ' + e[1]).includes(n));
    if (n) { const nm = e => lexNorm(e[0] + ' ' + e[2].join(' ')).includes(n) ? 0 : 1; L.sort((x, y) => nm(x[0]) - nm(y[0])); }
    let h = '', letter = '', j = 0;
    L.forEach(([e, i]) => { const l = lexNorm(e[0]).charAt(0).toUpperCase();
      if (l !== letter && !n) { h += '<h3 class="lex-ab">' + l + '</h3>'; letter = l; }
      h += '<details class="lex-e" style="--i:' + Math.min(j++, 12) + '" data-lex="' + i + '"><summary>' + esc(e[0]) + (e[2].length ? '<small>' + esc(e[2].slice(0, 2).join(', ')) + '</small>' : '') + '</summary><p>' + esc(e[1]) + '</p></details>'; });
    box.innerHTML = h || '<p class="cf-lead">Aucun mot trouvé.</p>';
  }
  function lexOpen(i) {
    let el = $('#lexique');
    if (!el) {
      el = document.createElement('section'); el.id = 'lexique'; el.className = 'spage cf lex'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Lexique de la liturgie'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-lex-x="1" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Lexique</h2></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in"><p class="cf-lead">Les mots de la messe et de la liturgie, simplement expliqués. Dans la messe, les titres soulignés en pointillé s’expliquent aussi d’un toucher.</p>' +
        '<label class="lex-s"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input type="search" placeholder="Chercher un mot…" aria-label="Chercher un mot" data-lex-q="1"></label><div class="lex-l"></div></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target.closest('[data-lex-x]')) lexClose(); });
      el.addEventListener('input', e => { if (e.target.dataset.lexQ) lexShow(e.target.value); });
      el.addEventListener('toggle', e => { const d = e.target; if (d.classList && d.classList.contains('lex-e') && d.open) cqVu('lex', +d.dataset.lex, LEX.length); }, true);
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') lexClose(); });
    }
    el.querySelector('[data-lex-q]').value = ''; lexShow('');
    el.querySelector('.spage-body').scrollTop = 0;
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
    if (i != null && i >= 0) setTimeout(() => { const d = el.querySelector('[data-lex="' + i + '"]'); if (d) { d.open = true; d.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }, 320);
  }
  function lexClose() { const el = $('#lexique'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden && !document.querySelector('.spage.open')) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.lexOpen = lexOpen;
  // ------------------------------------------------------------------ Les commandements (demande de Ludwig, 6 déc. 2026) : dans la Catéchèse, « La vie chrétienne ».
  // Aucun texte n'est écrit par nous : formules du Catéchisme de saint Pie X (trad. 1906, déjà dans l'appli, data/livres/pc.json),
  // forme rimée traditionnelle des anciens catéchismes français (domaine public), et Exode 20, 1-17 dans la Bible Crampon (data/bible/01.json).
  // [formule du Catéchisme de saint Pie X, forme rimée traditionnelle, chapitre du catéchisme à ouvrir]
  const CMD_D = [
    ['Tu n’auras pas d’autre Dieu en ma présence.', 'Un seul Dieu tu adoreras, et aimeras parfaitement.', 33],
    ['Tu n’emploieras pas en vain le nom de Dieu.', 'Dieu en vain tu ne jureras, ni autre chose pareillement.', 35],
    ['Rappelle-toi de sanctifier les fêtes.', 'Les dimanches tu garderas, en servant Dieu dévotement.', 36],
    ['Honore ton père et ta mère.', 'Tes père et mère honoreras, afin de vivre longuement.', 37],
    ['Tu ne tueras pas.', 'Homicide point ne seras, de fait ni volontairement.', 38],
    ['Tu ne feras pas d’impureté.', 'Luxurieux point ne seras, de corps ni de consentement.', 39],
    ['Tu ne voleras pas.', 'Le bien d’autrui tu ne prendras, ni retiendras à ton escient.', 40],
    ['Tu ne diras pas de faux témoignage.', 'Faux témoignage ne diras, ni mentiras aucunement.', 41],
    ['Tu ne désireras pas la femme d’autrui.', 'L’œuvre de chair ne désireras qu’en mariage seulement.', 39],
    ['Tu ne désireras pas le bien d’autrui.', 'Biens d’autrui ne convoiteras, pour les avoir injustement.', 42]];
  const CMD_E = [
    ['Entendre la messe tous les dimanches et les autres fêtes commandées.', 44],
    ['Jeûner pendant le Carême, aux Quatre-Temps et pour les Vigiles commandées ; ne pas manger de viande les jours défendus.', 45],
    ['Se confesser au moins une fois l’an et communier à Pâques, chacun dans sa paroisse.', 45],
    ['Payer les dîmes dues à l’Église, selon les usages.', 43],
    ['Ne pas célébrer de mariages en temps prohibé, c’est-à-dire du premier dimanche de l’Avent à l’Épiphanie et du premier jour de Carême à l’octave de Pâques.', 46]];
  const CMD_ER = ['Les fêtes tu sanctifieras, qui te sont de commandement.', 'Les dimanches messe ouïras, et les fêtes pareillement.', 'Tous tes péchés confesseras, à tout le moins une fois l’an.',
    'Ton Créateur tu recevras, au moins à Pâques humblement.', 'Quatre-Temps, Vigiles jeûneras, et le Carême entièrement.', 'Vendredi chair ne mangeras, ni le samedi mêmement.'];
  function cmdOpen() {
    let el = $('#commandements');
    if (!el) {
      el = document.createElement('section'); el.id = 'commandements'; el.className = 'spage cf orn cmd'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Les commandements'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-cmd-x="1" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Les commandements</h2></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in"><div class="orn-tabs" role="tablist"><button role="tab" data-cmd-t="0">De Dieu</button><button role="tab" data-cmd-t="1">De l’Église</button></div><div class="orn-l"></div></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target.closest('[data-cmd-x]')) { cmdClose(); return; } const t = e.target.closest('[data-cmd-t]'); if (t) cmdShow(+t.dataset.cmdT);
        const r = e.target.closest('[data-cmd-lv]'); if (r) { lvOpen('pc', +r.dataset.cmdLv); const lv = $('#livre'); if (lv) lv.style.zIndex = '75'; } });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') cmdClose(); });
    }
    cmdShow(0); el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  const cmdRead = k => '<button class="cmd-lv" data-cmd-lv="' + k + '">Lire l’explication du catéchisme ›</button>';
  function cmdShow(i) {
    const el = $('#commandements'), L = el.querySelector('.orn-l'); el.querySelectorAll('[data-cmd-t]').forEach(b => b.setAttribute('aria-selected', +b.dataset.cmdT === i)); cqVu('cmd', i, 2);
    if (i === 0) {
      L.innerHTML = '<h3 class="cf-h">Les dix commandements de Dieu</h3><p class="cf-lead">« Je suis le Seigneur ton Dieu. » En italique, la forme rimée des anciens catéchismes, pour les apprendre par cœur.</p>' +
        CMD_D.map(([a, b, k], j) => '<div class="orn-e" style="--i:' + j + '"><span class="orn-n" aria-hidden="true">' + (j + 1) + '</span><div><b>' + esc(a) + '</b><p class="cmd-r">' + esc(b) + '</p>' + cmdRead(k) + '</div></div>').join('') +
        '<details class="more cmd-ex"><summary>Le texte de la Bible : Exode 20, 1-17</summary><div class="cmd-bib">…</div></details>' +
        '<p class="cmd-src">Sources : Catéchisme de saint Pie X (traduction française de 1906) ; forme rimée des anciens catéchismes français ; Bible Crampon (1923).</p>';
      const d = L.querySelector('.cmd-ex'); d.addEventListener('toggle', () => { if (!d.open || d.dataset.ok) return; d.dataset.ok = '1';
        getJSON('data/bible/01.json').then(b => { const v = (b.c[19] || []).slice(0, 17); d.querySelector('.cmd-bib').innerHTML = v.map((x, j) => '<p><sup>' + (j + 1) + '</sup> ' + x + '</p>').join(''); })
          .catch(() => { d.querySelector('.cmd-bib').textContent = 'Texte indisponible hors connexion pour le moment.'; }); });
    } else {
      L.innerHTML = '<h3 class="cf-h">Les commandements de l’Église</h3><p class="cf-lead">Selon le Catéchisme de saint Pie X, les préceptes de l’Église sont au nombre de cinq.</p>' +
        CMD_E.map(([a, k], j) => '<div class="orn-e" style="--i:' + j + '"><span class="orn-n" aria-hidden="true">' + (j + 1) + '</span><div><b>' + esc(a) + '</b>' + cmdRead(k) + '</div></div>').join('') +
        '<h3 class="cf-h">La forme rimée des anciens catéchismes</h3>' +
        CMD_ER.map((a, j) => '<div class="orn-e" style="--i:' + (j + 5) + '"><span class="orn-n" aria-hidden="true">' + (j + 1) + '</span><div><p class="cmd-r">' + esc(a) + '</p></div></div>').join('') +
        '<p class="cmd-src">Les règles d’aujourd’hui (messe du dimanche, jeûne et abstinence) sont détaillées dans « Les règles de l’Église ». Sources : Catéchisme de saint Pie X (traduction française de 1906) ; anciens catéchismes français.</p>';
    }
    el.querySelector('.spage-body').scrollTop = 0;
  }
  function cmdClose() { const el = $('#commandements'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden && !document.querySelector('.spage.open')) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.cmdOpen = cmdOpen;
  document.addEventListener('click', e => { if (e.target.closest('[data-cmd-open]')) { e.preventDefault(); cmdOpen(); } });
  // ------------------------------------------------------------------ Ornements et gestes du prêtre (demande de Ludwig, 6 déc. 2026) : dans la Catéchèse.
  // Des explications seulement (aucune prière) : vêtements dans l'ordre où le prêtre les met, couleurs, vases et linges, gestes de la messe.
  // OR = [titre de rubrique, intro, [[nom, explication, couleur facultative]]]
  const OR = [
    ['Les vêtements du prêtre', 'Le prêtre les met à la sacristie, dans cet ordre, en disant pour chacun une courte prière du Missel. Chaque vêtement rappelle une vertu.', [
      ['La soutane', 'La robe noire que le prêtre porte tous les jours. Pour la messe, il met les ornements par-dessus.'],
      ['L’amict', 'Un linge blanc posé sur les épaules et noué autour de la poitrine. Il signifie le « casque du salut », qui garde des mauvaises pensées.'],
      ['L’aube', 'La longue tunique blanche qui descend jusqu’aux pieds. Elle rappelle la pureté de l’âme, lavée dans le sang de l’Agneau.'],
      ['Le cordon', 'La ceinture qui serre l’aube à la taille. Il signifie la chasteté.'],
      ['Le manipule', 'Une petite bande d’étoffe attachée à l’avant-bras gauche, portée seulement pour la messe. Il rappelle le travail, la peine et les larmes, et la récompense promise à ceux qui sèment dans les larmes.'],
      ['L’étole', 'Une longue bande d’étoffe passée au cou. À la messe, le prêtre la croise sur la poitrine. C’est le signe du pouvoir sacré du prêtre ; le diacre la porte en écharpe, sur l’épaule gauche.'],
      ['La chasuble', 'Le grand vêtement du dessus, à la couleur du jour, souvent marqué d’une croix. Elle signifie la charité et le joug du Christ, « doux et léger ».'],
      ['Et aussi', 'Le diacre porte la dalmatique et le sous-diacre la tunique, deux vêtements à manches courtes. La chape, grand manteau ouvert devant, sert aux processions, aux vêpres, à l’aspersion et au salut du Saint-Sacrement. Le surplis, blanc et court, est porté au chœur. La barrette, bonnet carré à cornes, se porte pour aller à l’autel et quand le prêtre est assis.'],
    ]],
    ['Les couleurs', 'La couleur de la chasuble, de l’étole, du manipule et du voile de calice change avec le temps et la fête. Le drap d’or peut remplacer le blanc, le rouge et le vert.', [
      ['Le blanc', 'La joie, la pureté et la gloire : temps de Noël et temps pascal, fêtes du Seigneur, de la Vierge, des anges, des saints qui ne sont pas martyrs.', '#f3efe2'],
      ['Le rouge', 'Le feu de l’Esprit-Saint et le sang versé : Pentecôte, fêtes de la Croix et du Précieux Sang, apôtres et martyrs.', '#a3262a'],
      ['Le vert', 'L’espérance et la vie qui grandit : les dimanches après l’Épiphanie et après la Pentecôte.', '#2f6b3a'],
      ['Le violet', 'La pénitence et l’attente : Avent, Septuagésime, Carême, Quatre-Temps, vigiles, Rogations.', '#5b2c6f'],
      ['Le rose', 'Une joie au milieu de la pénitence, deux fois par an : le 3e dimanche de l’Avent (Gaudete) et le 4e dimanche de Carême (Lætare).', '#d58fa8'],
      ['Le noir', 'Le deuil : le Vendredi saint et les messes des morts.', '#1c1c1c'],
    ]],
    ['Les vases et les linges sacrés', 'Ce qui touche le Corps et le Sang du Christ est fait de matières nobles et traité avec un grand respect.', [
      ['Le calice', 'La coupe, en or ou en argent doré à l’intérieur, où le vin devient le Sang du Christ.'],
      ['La patène', 'La petite assiette d’or où l’on pose la grande hostie. Elle sert aussi à recueillir les parcelles.'],
      ['Le ciboire', 'Le vase avec un couvercle, qui contient les hosties pour la communion des fidèles ; on le garde au tabernacle.'],
      ['L’ostensoir', 'Le soleil d’or où l’on expose l’hostie consacrée pour l’adoration et le salut du Saint-Sacrement.'],
      ['Le corporal', 'Le linge carré déplié sur l’autel, où reposent l’hostie et le calice. Il est rangé, plié, dans la bourse.'],
      ['Le purificatoire', 'Le linge qui sert à essuyer le calice et les doigts du prêtre.'],
      ['La pale', 'Le petit carré rigide, couvert de lin, posé sur le calice pour que rien n’y tombe.'],
      ['Le voile et la bourse', 'Le voile, à la couleur du jour, couvre le calice avant l’offertoire et après la communion ; la bourse, posée dessus, contient le corporal.'],
      ['Les burettes et le manuterge', 'Les burettes contiennent le vin et l’eau ; le manuterge est la petite serviette avec laquelle le prêtre s’essuie les doigts au lavabo.'],
    ]],
    ['Les gestes du prêtre à la messe', 'À la messe traditionnelle, chaque geste est réglé par les rubriques du Missel : il dit quelque chose de ce qui se passe.', [
      ['Tourné vers l’autel', 'Le prêtre et les fidèles regardent du même côté, vers la croix et le tabernacle, souvent vers l’orient où se lève le soleil, image du Christ qui reviendra. Le prêtre conduit son peuple vers Dieu.'],
      ['Le baiser de l’autel', 'Le prêtre baise souvent l’autel, en particulier avant de se tourner vers les fidèles pour dire « Dominus vobiscum ». L’autel représente le Christ, et il contient des reliques de martyrs.'],
      ['Les mains jointes et les mains étendues', 'Mains jointes quand il marche et pour beaucoup de prières ; mains étendues et élevées pour les oraisons, la préface et le Canon : c’est l’ancienne attitude de la prière, celle des premiers chrétiens.'],
      ['Dominus vobiscum', 'Tourné vers les fidèles, le prêtre ouvre puis rejoint les mains : il souhaite que le Seigneur soit avec eux. Les servants répondent pour tous : « Et cum spiritu tuo ».'],
      ['Le missel qui change de côté', 'L’épître se lit à droite (côté de l’épître), l’évangile à gauche (côté de l’évangile). Le servant transporte le missel à gauche pour l’évangile ; il le rapporte à droite après la communion, pour l’antienne de communion.'],
      ['Se frapper la poitrine', 'Signe d’humilité : au Confiteor (« mea culpa »), au « Nobis quoque peccatoribus » du Canon, à l’Agnus Dei et au « Domine, non sum dignus ».'],
      ['Les mains au-dessus du pain et du vin', 'Au « Hanc igitur », juste avant la consécration, le prêtre étend les mains au-dessus des offrandes, comme les prêtres de l’Ancien Testament au-dessus de la victime : le Christ va s’offrir pour nous.'],
      ['Les signes de croix sur les offrandes', 'Pendant le Canon, le prêtre trace de nombreux signes de croix sur l’hostie et le calice : le sacrifice de la messe est le même que celui de la Croix.'],
      ['La consécration et l’élévation', 'Penché sur l’autel, le prêtre dit à voix basse les paroles du Christ. Il fait la génuflexion, élève l’hostie pour qu’on l’adore, refait la génuflexion ; de même pour le calice. La clochette sonne.'],
      ['Le pouce et l’index joints', 'Après la consécration, le prêtre garde le pouce et l’index joints jusqu’aux ablutions, parce qu’ils ont touché le Corps du Christ : aucune parcelle ne doit se perdre.'],
      ['La voix basse', 'Le Canon est dit à voix basse : c’est le silence du sacrifice, comme au Calvaire. Seuls quelques mots sont dits à voix haute, comme « Nobis quoque peccatoribus » et la fin, « Per omnia sæcula sæculorum ».'],
      ['La bénédiction et le dernier évangile', 'Après l’Ite missa est, le prêtre bénit les fidèles (pas aux messes des morts), puis lit au côté de l’évangile le début de l’évangile de saint Jean, en faisant la génuflexion à « Et Verbum caro factum est ».'],
    ]],
  ];
  function orOpen() {
    let el = $('#ornements');
    if (!el) {
      el = document.createElement('section'); el.id = 'ornements'; el.className = 'spage cf orn'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Ornements et gestes du prêtre'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-orn-x="1" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Ornements et gestes</h2></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in"><p class="cf-lead">Ce que porte le prêtre, ce que signifient les couleurs, les vases sacrés, et le sens des gestes de la messe.</p>' +
        '<div class="orn-tabs" role="tablist">' + OR.map((s, i) => '<button role="tab" data-orn-t="' + i + '">' + ['Vêtements', 'Couleurs', 'Vases sacrés', 'Gestes'][i] + '</button>').join('') + '</div><div class="orn-l"></div></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target.closest('[data-orn-x]')) { orClose(); return; } const t = e.target.closest('[data-orn-t]'); if (t) orShow(+t.dataset.ornT); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') orClose(); });
    }
    orShow(0);
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function orShow(i) {
    const el = $('#ornements'), [t, intro, L] = OR[i];
    el.querySelectorAll('[data-orn-t]').forEach(b => b.setAttribute('aria-selected', +b.dataset.ornT === i)); cqVu('orn', i, OR.length);
    el.querySelector('.orn-l').innerHTML = '<h3 class="cf-h">' + esc(t) + '</h3><p class="cf-lead">' + esc(intro) + '</p>' +
      L.map(([n, x, c], j) => '<div class="orn-e" style="--i:' + j + '">' + (c ? '<span class="orn-c" style="--c:' + c + '" aria-hidden="true"></span>' : '<span class="orn-n" aria-hidden="true">' + (j + 1) + '</span>') + '<div><b>' + esc(n) + '</b><p>' + esc(x) + '</p></div></div>').join('');
    el.querySelector('.spage-body').scrollTop = 0;
  }
  function orClose() { const el = $('#ornements'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden && !document.querySelector('.spage.open')) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.orOpen = orOpen;
  document.addEventListener('click', e => { if (e.target.closest('[data-orn-open]')) { e.preventDefault(); orOpen(); } });
  // dans la messe : souligner les titres connus, et une bulle avec la définition quand on les touche
  function lexMark(root) { (root || document).querySelectorAll('#view .ph h3:not([data-lx]), #view .pc-face .ph h3:not([data-lx])').forEach(h => {
    const i = lexFind(h.textContent); h.dataset.lx = i; if (i >= 0) h.classList.add('lx-w'); }); }
  function lexPop(i, at) {
    document.querySelectorAll('.lex-pop').forEach(p => p.remove()); const e = LEX[i];
    const p = document.createElement('div'); p.className = 'lex-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', e[0]);
    p.innerHTML = '<p class="lex-pt">' + esc(e[0]) + '</p><p>' + esc(e[1]) + '</p><div class="lex-pb"><button class="btn" data-lex-more="' + i + '">Tout le lexique</button><button class="btn primary" data-lex-ok="1">Compris</button></div>';
    document.body.appendChild(p);
    const r = at.getBoundingClientRect(), w = Math.min(340, innerWidth - 32), left = Math.max(16, Math.min(innerWidth - w - 16, r.left));
    p.style.width = w + 'px'; p.style.left = left + 'px';
    const below = r.bottom + 10, h = p.offsetHeight; p.style.top = (below + h < innerHeight - 90 ? below : Math.max(16, r.top - h - 10)) + 'px';
    requestAnimationFrame(() => p.classList.add('on'));
  }
  const lexPopClose = () => document.querySelectorAll('.lex-pop').forEach(p => { p.classList.remove('on'); setTimeout(() => p.remove(), 250); });
  document.addEventListener('click', e => {
    const m = e.target.closest('[data-lex-more]'); if (m) { lexPopClose(); lexOpen(+m.dataset.lexMore); return; }
    if (e.target.closest('[data-lex-ok]')) { lexPopClose(); return; }
    if (e.target.closest('[data-lex-open]')) { e.preventDefault(); lexOpen(); return; }
    const h = e.target.closest('h3.lx-w'); if (h) { e.stopPropagation(); lexPop(+h.dataset.lx, h); return; }
    if (!e.target.closest('.lex-pop')) lexPopClose();
  }, true);
  { const v = $('#view'); if (v) new MutationObserver(() => lexMark(v)).observe(v, { childList: true, subtree: true }); }
  // ------------------------------------------------------------------ Lectures de l'année (demande de Ludwig, 5 déc. 2026)
  // « C » : une bibliothèque (couvertures de couleur, où l'on en est, ce qu'il reste à lire aujourd'hui) ;
  // « A » : chaque chapitre comme une page de livre ancien (parchemin, ruban, lettrine, sceau « J'ai lu »),
  // coupé en pages qu'on tourne en glissant le doigt, comme un vrai livre (pas de défilement vers le bas).
  // LV = [id, titre, auteur, nombre de chapitres, couleur de la couverture, unité, titre court]
  // (LV : la liste des livres, définie plus haut, avant le questionnaire)
  function lvBook(id) { return LV.find(x => x[0] === id); }
  function lvGet(id) { if (id === 'bi') return biGet(); if (id === 'im') return imGet();
    try { return Object.assign({ i: 0, lu: [] }, JSON.parse(store('missel-lv-' + id) || '{}')); } catch (e) { return { i: 0, lu: [] }; } }
  function lvSet(id, o) { store(id === 'bi' ? 'missel-bible' : id === 'im' ? 'missel-imit' : 'missel-lv-' + id, JSON.stringify(o)); }
  function lvToday(id) { if (id === 'bi') return biToday(); if (id === 'im') return imToday(); const o = lvGet(id), n = lvBook(id)[3]; return o.d === iso(new Date()) && o.t != null ? o.t : o.i % n; }
  function lvReadToday(id) { return lvGet(id).d === iso(new Date()); }
  // mes livres : choisis dans le questionnaire (profil.livres) ; anciens profils : souhaits « bible » et « imitation »
  function myBooks(P) { P = P || profil() || {}; if (Array.isArray(P.livres)) return P.livres.filter(lvBook);
    const b = P.buts || []; return ['bi', 'im'].filter(k => b.includes(k === 'bi' ? 'bible' : 'imitation')); }
  function lvSetMine(L) { const P = profil() || { buts: [], moments: [] }; P.livres = L; store('missel-profil', JSON.stringify(P)); lvReminders(); }
  const lvLabel = (id, k) => { const B = lvBook(id); return id === 'im' ? imRef(k) : B[5] + ' ' + (k + 1) + ' sur ' + B[3]; };

  // ---- C : la bibliothèque
  function lxOpen() {
    let el = $('#lxpage');
    if (!el) {
      el = document.createElement('section'); el.id = 'lxpage'; el.className = 'spage cf lx'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Lectures de l’année'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-lx="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Lectures de l’année</h2></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in lx-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { if (e.target.closest('[data-lx="close"]')) lxClose(); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape' && !document.querySelector('.spage.open:not(#lxpage)')) lxClose(); });
    }
    lxShow();
    el.querySelector('.spage-body').scrollTop = 0;
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function lxShow() {
    const el = $('#lxpage'); if (!el) return; const mine = myBooks();
    const cover = ([id, t, a, n, col]) => { const o = lvGet(id), k = lvToday(id), pct = Math.round(100 * (o.lu || []).length / n), rd = lvReadToday(id), started = (o.lu || []).length || o.d;
      return '<button class="lx-book" style="--bk:' + col + '" data-lv-open="' + id + '">' + (rd ? '<span class="lx-ok" aria-label="lu aujourd’hui">✓</span>' : '') +
        '<span class="lx-t">' + esc(t) + '</span><span class="lx-a">' + esc(a) + '</span>' +
        '<span class="lx-p">' + (o.fini ? n + ' / ' + n + ' · terminé' : (started ? k + 1 : 0) + ' / ' + n) + '</span>' +
        '<span class="lx-pb"><i style="width:' + (o.fini ? 100 : pct) + '%"></i></span></button>'; };
    const nps = vsPS().length;
    el.querySelector('.lx-in').innerHTML = '<p class="cf-lead">Un peu chaque jour : le téléphone garde la page où vous en êtes.</p>' +
      '<button class="lx-ps" data-ps-open="1"><span>★ Mes passages</span><small>' + (nps ? nps + ' verset' + (nps > 1 ? 's' : '') + ' ou passage' + (nps > 1 ? 's' : '') + ' enregistré' + (nps > 1 ? 's' : '') : 'Versets et passages que vous enregistrez') + '</small></button>' +
      lxTodayHTML(mine) +
      (mine.length ? '<p class="hm-k lx-k">Mes livres</p><div class="lx-shelf">' + LV.filter(B => mine.includes(B[0])).map(cover).join('') + '</div>' : '') +
      (LV.some(B => !mine.includes(B[0])) ? '<p class="hm-k lx-k">' + (mine.length ? 'À découvrir' : 'Choisissez un livre') + '</p><div class="lx-shelf">' + LV.filter(B => !mine.includes(B[0])).map(cover).join('') + '</div>' : '');
  }
  // Aujourd'hui (demande de Ludwig, 7 déc. 2026) : glisser une ligne vers la gauche pour la retirer (comme sur iPhone), vers la droite pour refermer ;
  // « Modifier » montre un − sur chaque livre et la liste des autres livres avec un +. L'avancée de lecture est gardée.
  let LXE = false, LXSW = 0;
  function lxTodayHTML(mine) {
    const edit = LXE || !mine.length, other = LV.filter(B => !mine.includes(B[0]));
    return '<div class="lx-today' + (edit ? ' lx-ed' : '') + '"><p class="hm-k lx-th"><span>Aujourd’hui</span><button class="lx-edit" data-lx-edit="1">' + (edit && mine.length ? 'Terminé' : 'Modifier') + '</button></p>' +
      (mine.length ? '' : '<p class="lx-none">Aucun livre dans vos lectures du jour : touchez + pour en ajouter.</p>') +
      mine.map((id, i) => { const B = lvBook(id), rd = lvReadToday(id);
        return '<div class="lx-row" data-lxr="' + id + '" style="--i:' + i + '"><button class="lx-del" data-lx-del="' + id + '" tabindex="-1">Retirer</button>' +
          '<div class="lx-fg"><button class="lx-tg minus" data-lx-del="' + id + '" aria-label="Retirer ' + esc(B[6]) + ' des lectures du jour"><i></i></button>' +
          '<button class="lx-go" data-lv-open="' + id + '"><span>' + esc(B[6]) + '<small>' + esc(lvLabel(id, lvToday(id))) + '</small></span><em class="' + (rd ? 'ok' : '') + '">' + (rd ? '✓ lu' : 'à lire') + '</em></button></div></div>'; }).join('') +
      (edit && other.length ? '<p class="lx-addk">Ajouter un livre</p>' + other.map((B, i) => '<div class="lx-row lx-plus" style="--i:' + (mine.length + i) + '"><div class="lx-fg"><button class="lx-tg plus" data-lx-add="' + B[0] + '" aria-label="Ajouter ' + esc(B[6]) + ' aux lectures du jour"><i></i></button>' +
        '<button class="lx-go" data-lx-add="' + B[0] + '"><span>' + esc(B[6]) + '<small>' + esc(B[2]) + '</small></span></button></div></div>').join('') : '') + '</div>';
  }
  const lxCalm = () => document.body.classList.contains('eco') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lxSet(id, on) {
    const mine = myBooks(); if (on ? mine.includes(id) : !mine.includes(id)) return;
    const row = document.querySelector('#lxpage .lx-row[data-lxr="' + id + '"]');
    const done = () => { lvSetMine(on ? mine.concat(id) : mine.filter(x => x !== id)); const sb = $('#lxpage .spage-body'), y = sb ? sb.scrollTop : 0; lxShow(); if (sb) sb.scrollTop = y;
      if (on) { const r = document.querySelector('#lxpage .lx-row[data-lxr="' + id + '"]'); if (r && !lxCalm() && r.animate) r.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,.7,.2,1)' }); }
      if (S.sect === 'accueil' && window.showAccueil) try { showAccueil(); } catch (e) {} };
    if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
    if (!on && row && !lxCalm() && row.animate) { const h = row.offsetHeight; row.style.overflow = 'hidden';
      row.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.3,.7,.2,1)', fill: 'forwards' }).onfinish = done; }
    else done();
  }
  function lxShut(except) { document.querySelectorAll('#lxpage .lx-row.open').forEach(r => { if (r !== except) { r.classList.remove('open'); r.querySelector('.lx-fg').style.width = ''; } }); }
  document.addEventListener('click', e => {
    if (!e.target.closest('#lxpage')) return;
    if (Date.now() - LXSW < 400) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const ed = e.target.closest('[data-lx-edit]'), del = e.target.closest('[data-lx-del]'), add = e.target.closest('[data-lx-add]');
    if (ed) { LXE = !LXE; lxShut(); const box = $('#lxpage .lx-today'); if (box) box.outerHTML = lxTodayHTML(myBooks()); return; }
    if (del) { e.stopPropagation(); lxSet(del.dataset.lxDel, false); return; }
    if (add) { e.stopPropagation(); lxSet(add.dataset.lxAdd, true); return; }
    const row = e.target.closest('.lx-row.open'); if (row) { e.preventDefault(); e.stopImmediatePropagation(); lxShut(); }
    else if (!e.target.closest('.lx-row')) lxShut();
  }, true);
  // le glissement
  (() => { let G = null; const W = 104;
    document.addEventListener('pointerdown', e => { const fg = e.target.closest('#lxpage .lx-row:not(.lx-plus) .lx-fg'); if (!fg || e.button > 0) return;
      const row = fg.parentNode; G = { fg, row, x: e.clientX, y: e.clientY, b: row.classList.contains('open') ? -W : 0, on: false, dx: 0 }; }, true);
    document.addEventListener('pointermove', e => { if (!G) return; const dx = e.clientX - G.x, dy = e.clientY - G.y;
      if (!G.on) { if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { G = null; return; } if (Math.abs(dx) < 10) return; G.on = true; lxShut(G.row); G.fg.style.transition = 'none'; }
      G.dx = Math.max(-W - 30, Math.min(0, G.b + dx)); G.fg.style.width = 'calc(100% - ' + -G.dx + 'px)'; }, true);
    const end = () => { if (!G) return; const g = G; G = null; if (!g.on) return; g.fg.style.transition = '';
      const open = g.dx < -W / 2; g.row.classList.toggle('open', open); g.fg.style.width = open ? 'calc(100% - ' + (W + 8) + 'px)' : '';
      if (open && navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
      LXSW = Date.now(); };  // un glissement n'ouvre pas le livre (voir le clic ci-dessus)
    document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
  })();
  function lxClose() { const el = $('#lxpage'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.lxOpen = lxOpen;
  document.addEventListener('click', e => { if (e.target.closest('[data-lx-open]')) { e.preventDefault(); lxOpen(); return; }
    const b = e.target.closest('[data-lv-open]'); if (!b) return; e.preventDefault(); const id = b.dataset.lvOpen;
    lvOpen(id); });

  // ---- A : la page de livre ancien, en pages à tourner
  const LVR = { id: null, k: 0, p: 0, n: 1, list: false, data: {} };
  const lvLoad = id => LVR.data[id] || (LVR.data[id] = (id === 'im' ? imLoad() : getJSON('data/livres/' + id + '.json')).catch(e => { LVR.data[id] = null; throw e; }));
  // un chapitre, quel que soit le livre : {ref, t, x: [html]}
  async function lvChapBi(k) {
    const P = await biPlan(), R0 = P.jours[k], parts = await Promise.all(R0.map(([b]) => biBook(b))); let last = -1; const x = [];
    R0.forEach(([b, c], j) => { const L = P.livres[b]; x.push('<h4>' + esc(b !== last ? L[1] : '') + (L[2] > 1 ? (b !== last ? ', chapitre ' : 'Chapitre ') + c : '') + '</h4>'); x.push(biCh(parts[j], c)); last = b; });
    return { ref: 'Jour ' + (k + 1) + ' sur 365', t: biRef(P, k), x, src: 'La Sainte Bible, traduction Crampon, édition de 1923 (domaine public), d’après Wikisource. Touchez des versets pour les surligner, les enregistrer ou les partager' };
  }
  function lvChap(id, D, k) {
    if (id === 'im') { const c = D.ch[k]; return { ref: imRef(k), t: c.t, x: c.p.concat(c.r.length ? ['<h4>Réflexion</h4>'].concat(c.r) : []) }; }
    const c = D.ch[k]; let n = 0; for (let j = 0; j <= k; j++) if (D.ch[j].p === c.p) n++;
    return { ref: c.r || (c.p ? c.p + ' · ' + (id === 'th' ? 'lecture ' : 'chapitre ') + n : ''), t: c.t, x: c.x };
  }
  async function lvShow() {
    const el = $('#livre'), B = lvBook(LVR.id), pg = el.querySelector('.lv-page'); let D;
    el.querySelector('.lv-bt').textContent = B[6];
    // ornements débloqués avec les couronnes (Mes couronnes)
    const cr = dnCrowns().n, dk = id => deco(id, cr), pa = dk('parch');
    el.style.setProperty('--rib', dk('ruban') || B[4]);
    ['velin', 'rose', 'gris'].forEach(x => el.classList.toggle('lv-p-' + x, pa === x)); el.classList.toggle('lv-nuit', !!dk('nuit'));
    el.classList.toggle('lv-illum', !!dk('lettrine')); el.classList.toggle('lv-gseal', !!dk('sceau')); LVR.orn = dk('orn') || '❦';
    if (LVR.id === 'bi') { LVR.list = false; }
    try { D = LVR.id === 'bi' ? { ch: [] } : await lvLoad(LVR.id); } catch (e) { pg.innerHTML = '<p class="cf-lead">Le texte n’a pas pu être chargé. Vérifiez la connexion, puis réessayez.</p>'; return; }
    const o = lvGet(LVR.id), lu = new Set(o.lu || []);
    if (LVR.list) {
      el.classList.add('lv-list'); let h = '<p class="cf-lead">' + lu.size + ' sur ' + B[3] + ' lus. Touchez ' + (LVR.id === 'st' ? 'un article' : 'un chapitre') + ' pour le lire.</p>', part = null;
      D.ch.forEach((c, k) => { const p = LVR.id === 'im' ? 'Livre ' + IM_B[imRef(k).includes('premier') ? 0 : imRef(k).includes('deuxième') ? 1 : imRef(k).includes('troisième') ? 2 : 3] : c.p;
        if (p !== part) { h += (part !== null ? '</ul>' : '') + (p ? '<h3 class="cf-h">' + esc(p) + '</h3>' : '') + '<ul class="im-l">'; part = p; }
        h += '<li><button data-lv-ch="' + k + '"' + (lu.has(k) ? ' class="lu"' : '') + '><span>' + (k + 1) + '</span>' + esc(c.t) + '</button></li>'; });
      pg.innerHTML = '<div class="lv-scroll">' + h + '</ul></div>'; LVR.n = 1; lvNav(); return;
    }
    el.classList.remove('lv-list');
    let c; try { c = LVR.id === 'bi' ? await lvChapBi(LVR.k) : lvChap(LVR.id, D, LVR.k); } catch (e) { pg.innerHTML = '<p class="cf-lead">Le texte n’a pas pu être chargé. Vérifiez la connexion, puis réessayez.</p>'; return; }
    const k = LVR.k, today = k === lvToday(LVR.id), rd = o.d === iso(new Date()) && o.t === k;
    const j0 = c.x.findIndex(x => !x.startsWith('<h4>')), drop = j0 >= 0 && !c.x[j0].startsWith('<b') && /^[A-Za-zÀ-ÿ«]/.test(c.x[j0].replace(/<[^>]+>/g, ''));
    const HL = vsHL(), body = c.x.map((x, j) => { if (x.startsWith('<h4>') || x.startsWith('<div')) return x; const key = 'l|' + LVR.id + '|' + k + '|' + j;
      return '<p class="lv-pa' + (j === j0 && drop ? ' lv-drop' : '') + '" data-pa="' + j + '"' + (HL[key] ? ' data-hl="' + HL[key] + '"' : '') + '>' + x + '</p>'; }).join('');
    pg.innerHTML = '<div class="lv-flow"><div class="lv-col">' +
      '<p class="lv-ref">' + (today ? 'Lecture du jour' + (c.ref ? ' · ' : '') : '') + esc(c.ref) + '</p><h3 class="lv-t">' + esc(c.t) + '</h3><p class="lv-au">' + esc(B[2]) + ' · ' + esc(B[1]) + '</p><p class="lv-orn" aria-hidden="true">' + LVR.orn + '</p>' +
      '<div class="lv-txt">' + body + '</div>' +
      '<div class="lv-end"><p class="lv-orn" aria-hidden="true">✠</p>' + (rd || (lu.has(k) && !today) ? '<p class="lv-ok">' + (rd ? 'Lu aujourd’hui. Demain : ' + esc(lvLabel(LVR.id, (k + 1) % B[3]).toLowerCase()) + '.' : LVR.id === 'pc' ? 'Leçon déjà lue.' : LVR.id === 'st' ? 'Article déjà lu.' : 'Chapitre déjà lu.') + '</p>'
        : '<button class="lv-seal" data-lv-lu="' + k + '"><span class="lv-wax" aria-hidden="true">✠</span><span><b>' + (LVR.id === 'st' ? 'J’ai lu cet article' : LVR.id === 'pc' ? 'J’ai lu cette leçon' : 'J’ai lu ce chapitre') + '</b><small>Touchez le sceau</small></span></button>') +
      (LVR.id === 'pc' && (rd || lu.has(k)) ? pcQuizHTML(D, k) : '') +
      '<p class="of-src">' + esc(c.src || D.src) + '.</p></div></div></div>';
    LVR.p = 0; requestAnimationFrame(() => { lvPaginate(); });
    // recompter quand la police est chargée et quand la taille du texte change (sinon du texte restait caché)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!LVR.list) lvPaginate(); });
    const colEl = el.querySelector('.lv-col');
    if (colEl && window.ResizeObserver) { if (LVR.ro) LVR.ro.disconnect(); let t0 = 0; LVR.ro = new ResizeObserver(() => { clearTimeout(t0); t0 = setTimeout(() => { if (!LVR.list && !LVR.sheet) lvPaginate(); }, 80); }); colEl.querySelectorAll('img').forEach(i => i.addEventListener('load', () => lvPaginate(), { once: true })); LVR.ro.observe(el.querySelector('.lv-flow')); [...colEl.children].forEach(c => LVR.ro.observe(c)); }
  }
  // découpe en pages : colonnes CSS de la largeur de la page ; on glisse d'une colonne à l'autre
  // ERREUR CORRIGÉE (signalée par Ludwig) : le nombre de pages était compté une seule fois, avant que la police soit chargée :
  // le texte s'allongeait ensuite et les dernières lignes restaient cachées. On recompte donc avec la position du dernier
  // élément, quand la police est prête et à chaque changement de taille du texte (ResizeObserver).
  function lvPaginate() {
    const el = $('#livre'), fl = el && el.querySelector('.lv-flow'), col = fl && fl.querySelector('.lv-col'); if (!col) return;
    // grand écran en largeur (Fold ouvert en position livre, iPad en paysage) : deux pages côte à côte, comme un livre ouvert
    const w = fl.clientWidth, h = fl.clientHeight, gap = parseFloat(getComputedStyle(col).columnGap) || 0, two = w >= 760 && w > h;
    el.classList.toggle('lv-two', two); col.style.columnWidth = (two ? (w - gap) / 2 : w) + 'px'; col.style.height = h + 'px'; LVR.w = w + gap;
    const x0 = col.getBoundingClientRect().left, last = col.lastElementChild, lr = last ? last.getBoundingClientRect() : null;
    const byLast = lr ? Math.floor((lr.right - x0 - 1) / LVR.w) + 1 : 1, bySw = Math.round((col.scrollWidth + gap) / LVR.w);
    LVR.n = Math.max(1, byLast, bySw);
    LVR.p = Math.min(LVR.p, LVR.n - 1); lvGo(LVR.p, true);
  }
  // tourner la page comme dans un vrai livre : une copie de la page se soulève et pivote autour du bord gauche (3D)
  // bords de la page (15 %) : tourner la page ; le reste : choisir des versets ou des passages
  function lvEdge(x) { const pg = $('#livre .lv-page'); if (!pg) return 0; const r = pg.getBoundingClientRect(); return x > r.right - r.width * .15 ? 1 : x < r.left + r.width * .15 ? -1 : 0; }
  const lvAnim = () => !document.body.classList.contains('eco') && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function lvSheet(page) {
    const el = $('#livre'), pg = el.querySelector('.lv-page'), fl = pg.querySelector('.lv-flow'), col = fl.querySelector('.lv-col');
    const sh = document.createElement('div'); sh.className = 'lv-sheet'; sh.setAttribute('aria-hidden', 'true');
    const c = fl.cloneNode(true), cc = c.querySelector('.lv-col'); cc.style.transition = 'none'; cc.style.transform = 'translateX(' + (-page * LVR.w) + 'px)';
    sh.appendChild(c); sh.insertAdjacentHTML('beforeend', '<i class="lv-shade"></i>'); pg.appendChild(sh);
    const r = fl.getBoundingClientRect(), pr = pg.getBoundingClientRect();
    Object.assign(sh.style, { left: (r.left - pr.left) + 'px', top: (r.top - pr.top) + 'px', width: r.width + 'px', height: r.height + 'px' });
    return sh;
  }
  const lvAngle = (sh, a) => { sh.style.transform = 'rotateY(' + a + 'deg)'; const sd = sh.querySelector('.lv-shade'); if (sd) sd.style.opacity = Math.min(1, Math.abs(a) / 120); };
  function lvTurn(dir, from) {
    const target = LVR.p + dir; if (target < 0 || target >= LVR.n) { if (LVR.sheet) lvCancel(); return; }
    if (!lvAnim()) { lvDrop(); lvGo(target, true); return; }
    let sh = LVR.sheet;
    if (!sh) { sh = dir > 0 ? lvSheet(LVR.p) : lvSheet(target); if (dir > 0) lvGo(target, true); lvAngle(sh, dir > 0 ? 0 : -180); void sh.offsetWidth; }
    LVR.sheet = null; sh.classList.add('go'); lvAngle(sh, dir > 0 ? -180 : 0);
    const done = () => { if (!sh.isConnected) return; if (dir < 0) lvGo(target, true); sh.remove(); };
    sh.addEventListener('transitionend', done, { once: true }); setTimeout(done, 700);
    if (dir < 0) lvNavAt(target);
  }
  function lvCancel() { const sh = LVR.sheet; if (!sh) return; LVR.sheet = null; const dir = sh.dataset.dir === '1' ? 1 : -1;
    sh.classList.add('go'); lvAngle(sh, dir > 0 ? 0 : -180);
    const done = () => { if (!sh.isConnected) return; if (dir > 0) lvGo(LVR.p - 1, true); sh.remove(); };
    sh.addEventListener('transitionend', done, { once: true }); setTimeout(done, 700); }
  function lvFinish() { const sh = LVR.sheet; if (!sh) return; LVR.sheet = null; const dir = sh.dataset.dir === '1' ? 1 : -1;
    sh.classList.add('go'); lvAngle(sh, dir > 0 ? -180 : 0); if (dir < 0) lvNavAt(LVR.p - 1);
    const done = () => { if (!sh.isConnected) return; if (dir < 0) lvGo(LVR.p - 1, true); sh.remove(); };
    sh.addEventListener('transitionend', done, { once: true }); setTimeout(done, 700); }
  function lvDrop() { if (LVR.sheet) { LVR.sheet.remove(); LVR.sheet = null; } }
  function lvGo(p, now) {
    const el = $('#livre'), col = el && el.querySelector('.lv-col'); if (!col) return;
    if (!now) { const d = p > LVR.p ? 1 : p < LVR.p ? -1 : 0; if (d && Math.abs(p - LVR.p) === 1) { lvTurn(d); return; } }
    LVR.p = Math.max(0, Math.min(LVR.n - 1, p));
    col.style.transition = 'none'; col.style.transform = 'translateX(' + (-LVR.p * LVR.w) + 'px)'; lvNav();
  }
  const lvNavAt = p => { const k = LVR.p; LVR.p = p; lvNav(); LVR.p = k; };
  function lvNav() {
    const el = $('#livre'), B = lvBook(LVR.id), o = lvGet(LVR.id), done = (o.lu || []).length;
    // comme une liseuse : page actuelle sur le nombre de pages, et ce qu'il reste dans le chapitre (demande de Ludwig)
    const rest = LVR.n - LVR.p - 1;
    el.querySelector('.lv-pn').textContent = LVR.list ? '' : 'Page ' + (LVR.p + 1) + ' sur ' + LVR.n + ' · ' + (rest ? rest + ' page' + (rest > 1 ? 's' : '') + ' restante' + (rest > 1 ? 's' : '') + (LVR.id === 'st' ? ' dans l’article' : ' dans le chapitre') : LVR.id === 'st' ? 'fin de l’article' : 'fin du chapitre');
    // barre = avancée dans le chapitre (demande de Ludwig) : elle s'allonge et brille de plus en plus jusqu'à la dernière page
    { const f = LVR.list ? 0 : (LVR.p + 1) / Math.max(1, LVR.n), bar = el.querySelector('.lv-bar i'); void done; void o;
      bar.style.width = Math.round(100 * f) + '%'; bar.style.setProperty('--glow', f.toFixed(3)); }
    el.querySelector('.lv-prog').textContent = LVR.list ? '' : lvLabel(LVR.id, LVR.k);
    el.querySelector('[data-lv="prev"]').disabled = LVR.list || LVR.p === 0;
    el.querySelector('[data-lv="next"]').disabled = LVR.list || LVR.p >= LVR.n - 1;
  }
  function lvOpen(id, k) {
    let el = $('#livre');
    if (!el) {
      el = document.createElement('section'); el.id = 'livre'; el.className = 'spage lv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Lecture'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-lv="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2 class="lv-bt"></h2><button class="lv-lst" data-lv="list" aria-label="Tous les chapitres"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg></button></div>' +
        '<span class="lv-rib" aria-hidden="true"></span><div class="lv-page"></div>' +
        '<div class="lv-foot"><button class="lv-arr" data-lv="prev" aria-label="Page précédente">‹</button><div class="lv-mid"><span class="lv-pn"></span><span class="lv-bar"><i></i></span><span class="lv-prog"></span></div><button class="lv-arr" data-lv="next" aria-label="Page suivante">›</button></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { const b = e.target.closest('[data-lv], [data-lv-ch], [data-lv-lu]'); if (!b) return;
        if (b.dataset.lvCh) { LVR.k = +b.dataset.lvCh; LVR.list = false; LVR.back = true; lvShow(); }
        else if (b.dataset.lvLu) lvMark(LVR.id, +b.dataset.lvLu, b);
        else if (b.dataset.lv === 'prev') lvGo(LVR.p - 1); else if (b.dataset.lv === 'next') lvGo(LVR.p + 1);
        else if (b.dataset.lv === 'list' && LVR.id === 'bi') biOpen('jours');
        else if (b.dataset.lv === 'list') { LVR.list = !LVR.list; if (!LVR.list) LVR.k = lvToday(LVR.id); lvShow(); }
        // Retour : chapitre ouvert depuis la liste → la liste ; liste → le chapitre du jour ; sinon on ferme
        else if (LVR.back) { LVR.back = false; LVR.list = true; lvShow(); }
        else if (LVR.list) { LVR.list = false; LVR.k = lvToday(LVR.id); lvShow(); }
        else lvClose(); });
      // tourner les pages : glisser le doigt (la page suit), ou toucher les bords
      const pgEl = el.querySelector('.lv-page'); let g = null;
      pgEl.addEventListener('touchstart', e => { if (LVR.list || e.touches.length !== 1) { g = null; return; } const t = e.touches[0]; g = { x: t.clientX, y: t.clientY, t: performance.now(), mode: null, dx: 0 }; }, { passive: true });
      pgEl.addEventListener('touchmove', e => { if (!g) return; const t = e.touches[0], dx = t.clientX - g.x, dy = t.clientY - g.y;
        if (!g.mode) { if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) g.mode = 'h'; else if (Math.abs(dy) > 10) { g = null; return; } else return; }
        if (e.cancelable) e.preventDefault(); g.dx = dx; const dir = dx < 0 ? 1 : -1;
        if (!lvAnim() || LVR.p + dir < 0 || LVR.p + dir >= LVR.n) return;
        if (LVR.sheet && +LVR.sheet.dataset.dir !== dir) lvCancelNow();
        if (!LVR.sheet) { const sh = dir > 0 ? lvSheet(LVR.p) : lvSheet(LVR.p - 1); sh.dataset.dir = dir; if (dir > 0) lvGo(LVR.p + 1, true); LVR.sheet = sh; }
        const w = pgEl.clientWidth, f = Math.min(1, Math.abs(dx) / w * 1.7);
        lvAngle(LVR.sheet, dir > 0 ? -180 * f : -180 + 180 * f); }, { passive: false });
      const lvCancelNow = () => { const sh = LVR.sheet; if (!sh) return; if (sh.dataset.dir === '1') lvGo(LVR.p - 1, true); sh.remove(); LVR.sheet = null; };
      const end = () => { if (!g) return; const k = g; g = null; if (k.mode !== 'h') return;
        const v = Math.abs(k.dx) / Math.max(1, performance.now() - k.t), go = Math.abs(k.dx) > 60 || (v > .3 && Math.abs(k.dx) > 20), dir = k.dx < 0 ? 1 : -1;
        if (!LVR.sheet) { if (go) lvGo(LVR.p + dir); return; }
        if (go && +LVR.sheet.dataset.dir === dir) lvFinish(); else lvCancel(); };
      pgEl.addEventListener('touchend', end); pgEl.addEventListener('touchcancel', end);
      pgEl.addEventListener('click', e => { if (LVR.list || e.target.closest('button, a') || LVR.n < 2) return; const z = lvEdge(e.clientX);
        if (z > 0) lvGo(LVR.p + 1); else if (z < 0) lvGo(LVR.p - 1); });
      document.addEventListener('keydown', e => { if (el.hidden) return; if (e.key === 'Escape') lvClose(); else if (e.key === 'ArrowRight') lvGo(LVR.p + 1); else if (e.key === 'ArrowLeft') lvGo(LVR.p - 1); });
      addEventListener('resize', () => { if (!el.hidden && !LVR.list) setTimeout(lvPaginate, 120); });
    }
    LVR.id = id; LVR.list = false; LVR.back = false; LVR.k = k != null ? k : lvToday(id); lvShow();
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function lvClose() { const el = $('#livre'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden && !document.querySelector('.spage.open')) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); lxShow(); if (S.sect === 'accueil') showAccueil(); }
  window.lvOpen = lvOpen;
  // « J'ai lu » : le sceau s'imprime, la lecture avance ; dernier chapitre → livre terminé, on propose le suivant
  function lvMark(id, k, btn) {
    const before = dnStats(), c0 = dnCrowns(before).n, B = lvBook(id), o = lvGet(id); o.lu = o.lu || []; if (!o.lu.includes(k)) o.lu.push(k);
    if (k === lvToday(id) || k === o.i % B[3]) { o.i = (k + 1) % B[3]; o.d = iso(new Date()); o.t = k; }
    const fin = k === B[3] - 1 && o.d === iso(new Date()); if (fin) o.fini = true;
    lvSet(id, o); if (!myBooks().includes(id)) lvSetMine(myBooks().concat(id)); else lvReminders();
    if (btn) btn.classList.add('stamp');
    setTimeout(() => { deoGratias(fin ? 'Vous avez terminé « ' + B[1] + ' ».' : 'Un pas de plus dans « ' + B[1] + ' ».', fin ? 'Livre terminé' : 'Chapitre lu'); lvShow(); lxShow(); if (fin) setTimeout(() => lvNext(id), 2900); else dnAfter(before, 2900, c0); }, btn ? 450 : 0);
  }
  // livre fini : que lire ensuite ?
  function lvNext(id) {
    const mine = myBooks(), cand = LV.filter(B => B[0] !== id && !mine.includes(B[0]) && !lvGet(B[0]).fini);
    const el = document.createElement('div'); el.className = 'sugg-scrim'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = '<div class="sugg upd-card lx-next"><p class="sugg-t">Que lire ensuite ?</p><p class="sugg-p">Vous avez fini « ' + esc(lvBook(id)[1]) + ' ». Choisissez le prochain livre : un chapitre par jour.</p>' +
      '<div class="lx-shelf">' + cand.map(([b, t, a, n, col]) => '<button class="lx-book" style="--bk:' + col + '" data-lvn="' + b + '"><span class="lx-t">' + esc(t) + '</span><span class="lx-a">' + esc(a) + '</span><span class="lx-p">' + n + ' chapitres</span></button>').join('') + '</div>' +
      '<div class="sugg-b"><button data-lvn="again">Relire ce livre</button><button class="upd-ok" data-lvn="no">Plus tard</button></div></div>';
    document.body.appendChild(el);
    el.addEventListener('click', e => { const b = e.target.closest('[data-lvn]') || (e.target === el ? { dataset: { lvn: 'no' } } : null); if (!b) return; const v = b.dataset.lvn;
      if (v === 'again') { const o = lvGet(id); o.i = 0; o.lu = []; o.fini = false; lvSet(id, o); }
      else if (v !== 'no') { lvSetMine(myBooks().filter(x => x !== id).concat(v)); setTimeout(() => { lvClose(); lvOpen(v); }, 320); }
      el.classList.add('out'); setTimeout(() => el.remove(), 300); lxShow(); });
  }
  // rappel du soir : seulement si la lecture du jour n'est pas faite (ids 6200-6206 : les 7 prochains jours)
  async function lvReminders(c) {
    const N = LN(); if (!N) return;
    try {
      await N.cancel({ notifications: Array.from({ length: 7 }, (_, i) => ({ id: 6200 + i })) }).catch(() => {});
      c = c || notifCfg(); const mine = myBooks(); if (!c.lect || !c.lect.on || !mine.length) return;
      const [h, m] = (c.lect.h || '20:30').split(':').map(Number), now = new Date(), L = [];
      for (let j = 0; j < 7; j++) { const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + j, h, m);
        if (d <= now) continue;
        const todo = j === 0 ? mine.filter(id => !lvReadToday(id)) : mine; if (!todo.length) continue;
        L.push({ id: 6200 + j, title: 'Votre lecture du jour', body: todo.map(id => lvBook(id)[6] + ' : ' + lvLabel(id, (lvToday(id) + j) % lvBook(id)[3]).replace(/ sur \d+$/, '').toLowerCase()).join(' · ') + '. L’avez-vous lue aujourd’hui ?', schedule: { at: d, allowWhileIdle: true }, extra: { open: 'lect' } }); }
      if (L.length) { const perm = await N.requestPermissions(); if (perm && perm.display !== 'granted') return; await N.schedule({ notifications: L }); }
    } catch (e) {}
  }
  setTimeout(() => { try { if (LN() && profil()) lvReminders(); } catch (e) {} }, 3200);
  document.addEventListener('click', e => { const b = e.target.closest('[data-cq-open]'); if (!b) return; e.preventDefault(); const k = b.dataset.cqOpen;
    if (k === 'guide') openGuide(false); else if (k === 'rt') rtOpen(); else if (k === 'cf') cfOpen(); else if (k === 'rg') rgOpen(); else cqOpen(); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-rg-open]'); if (!b) return; e.preventDefault(); rgOpen(); });

  // Sacrements et bénédictions (data/rituel.json, fait par tools/rituel.py : Rituel romain 1952, traduction de l'app) : un guide pour suivre les rites.
  const RT = { data: null, k: null };
  const rtLoad = () => RT.data || (RT.data = getJSON('data/rituel.json').catch(e => { RT.data = null; throw e; }));
  const rtLine = x => esc(x).replace(/^(V\.|R\.)/, '<span class="of-r">$1</span>').replace(/✠/g, '<span class="of-r">✠</span>');
  async function rtShow() {
    const el = $('#rituel'), box = el.querySelector('.cf-in'), bar = el.querySelector('.of-bar'); let D;
    try { D = await rtLoad(); } catch (e) { box.innerHTML = '<p class="cf-lead">Le texte n’a pas pu être chargé. Vérifiez la connexion, puis réessayez.</p>'; return; }
    const r = RT.k && D.rites.find(x => x.k === RT.k); bar.hidden = !r; if (r) cqVu('rt', r.k, D.rites.length);
    if (!r) {
      box.innerHTML = '<p class="cf-lead">Le déroulement des sacrements et des bénédictions selon le Rituel romain, avec les paroles du prêtre en latin et en français : pour suivre, et pour savoir quoi préparer.</p><div class="libfeat rt-l">' +
        D.rites.map(x => '<button class="wide" data-rt-k="' + x.k + '"><b>' + esc(x.t) + '</b><span>' + esc(x.s) + '</span></button>').join('') +
        '<button class="wide" data-rg-open="1"><b>Les règles de l’Église</b><span>La messe du dimanche, les fêtes d’obligation, le jeûne et l’abstinence</span></button></div>';
      el.querySelector('.spage-body').scrollTop = 0; return;
    }
    const L = store('missel-rit-lang') || 'both';
    bar.querySelectorAll('[data-rt-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.rtL === L));
    const col = (a, cls, lg) => '<div class="of-col ' + cls + '" lang="' + lg + '">' + a.map(p => '<p>' + rtLine(p) + '</p>').join('') + '</div>';
    box.innerHTML = '<h3 class="cf-h">' + esc(r.t) + '</h3>' + r.i.map(p => '<p class="cf-lead">' + esc(p) + '</p>').join('') +
      r.e.map(e => '<section class="rt-e"><h4 class="bi-h">' + esc(e.h) + '</h4><p class="rub">' + esc(e.r) + '</p>' +
        (e.x.length ? '<div class="of-part' + (L === 'both' ? '' : ' one') + '">' + (L !== 'fr' ? col(e.x.map(x => x[0]), 'la', 'la') : '') + (L !== 'la' ? col(e.x.map(x => x[1]), 'fr', 'fr') : '') + '</div>' : '') + '</section>').join('') +
      '<p class="of-src">' + esc(D.src) + ' Un guide pour suivre : seul le livre liturgique du prêtre fait foi.</p>';
    el.querySelector('.spage-body').scrollTop = 0;
  }
  function rtOpen(k) {
    let el = $('#rituel');
    if (!el) {
      el = document.createElement('section'); el.id = 'rituel'; el.className = 'spage cf of rt'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Sacrements et bénédictions'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-rt="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Sacrements</h2></div>' +
        '<div class="of-bar" hidden><div class="of-lang" role="group" aria-label="Langue"><button data-rt-l="fr">Français</button><button data-rt-l="both">Les deux</button><button data-rt-l="la">Latin</button></div></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { const b = e.target.closest('[data-rt], [data-rt-l], [data-rt-k]'); if (!b) return;
        if (b.dataset.rtL) { store('missel-rit-lang', b.dataset.rtL); rtShow(); }
        else if (b.dataset.rtK) { RT.k = b.dataset.rtK; rtShow(); }
        else if (RT.k) { RT.k = null; rtShow(); }
        else rtClose(); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') rtClose(); });
    }
    RT.k = k || null; rtShow();
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function rtClose() { const el = $('#rituel'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.rtOpen = rtOpen;
  document.addEventListener('click', e => { const b = e.target.closest('[data-rt-open]'); if (!b) return; e.preventDefault(); rtOpen(); });

  // La Bible en un an (Crampon 1923, domaine public ; data/bible/NN.json + plan.json faits par tools/bible.py).
  // missel-bible = {i: prochain jour (0-364), d: date du dernier « J'ai lu », t: jour lu ce jour-là, lu: [jours lus]}. Rien ne quitte le téléphone.
  const BI = { plan: null, books: {}, view: null, nav: null };
  function biGet() { try { return Object.assign({ i: 0, lu: [] }, JSON.parse(store('missel-bible') || '{}')); } catch (e) { return { i: 0, lu: [] }; } }
  function biToday() { const o = biGet(); return o.d === iso(new Date()) && o.t != null ? o.t : o.i % 365; }
  const biPlan = () => BI.plan || (BI.plan = getJSON('data/bible/plan.json').catch(e => { BI.plan = null; throw e; }));
  const biBook = i => BI.books[i] || (BI.books[i] = getJSON('data/bible/' + String(i).padStart(2, '0') + '.json').catch(e => { delete BI.books[i]; throw e; }));
  // « Genèse 1-3 · Matthieu 2 » : chapitres groupés par livre
  function biRef(P, day) { const g = []; for (const [b, c] of P.jours[day]) { const l = g[g.length - 1]; if (l && l[0] === b && l[2] === c - 1) l[2] = c; else g.push([b, c, c]); }
    return g.map(([b, a, z]) => { const L = P.livres[b]; return L[2] === 1 ? L[4] : L[4] + ' ' + (a === z ? a : a + '-' + z); }).join(' · '); }
  const biCh = (bk, c, HL = vsHL()) => '<div class="bi-ch" data-bk-t="' + esc(bk.t) + '" data-bk-c="' + c + '">' + bk.c[c - 1].map((v, k) => '<span class="bi-v" data-v="' + (k + 1) + '"' + (HL['b|' + bk.t + '|' + c + '|' + (k + 1)] ? ' data-hl="' + HL['b|' + bk.t + '|' + c + '|' + (k + 1)] + '"' : '') + '><sup>' + (k + 1) + '</sup>' + v + '</span> ').join('') + '</div>';
  async function biShow() {
    const el = $('#bible'), box = el.querySelector('.cf-in'); let P;
    const fail = () => { box.innerHTML = '<p class="cf-lead">Le texte n’a pas pu être chargé. Vérifiez la connexion, puis réessayez.</p>'; };
    try { P = await biPlan(); } catch (e) { fail(); return; }
    const o = biGet(), lu = new Set(o.lu), body = el.querySelector('.spage-body');
    if (BI.nav === 'livres') {   // tous les livres
      let h = '<p class="cf-lead">' + lu.size + ' jour' + (lu.size > 1 ? 's' : '') + ' lu' + (lu.size > 1 ? 's' : '') + ' sur 365. Touchez un livre pour lire un chapitre.</p>';
      [['AT', 'Ancien Testament'], ['NT', 'Nouveau Testament']].forEach(([k, t]) => { h += '<h3 class="cf-h">' + t + '</h3><ul class="bi-books">';
        P.livres.forEach((L, i) => { if (L[3] === k) h += '<li><button data-bi-book="' + i + '">' + esc(L[1]) + '</button></li>'; }); h += '</ul>'; });
      box.innerHTML = h; body.scrollTop = 0; return;
    }
    if (BI.nav != null && BI.nav.startsWith('b')) {   // un livre : ses chapitres
      const i = +BI.nav.slice(1), L = P.livres[i];
      box.innerHTML = '<h3 class="cf-h">' + esc(L[1]) + '</h3><div class="bi-chs">' + Array.from({ length: L[2] }, (_, c) => '<button data-bi-ch="' + i + '|' + (c + 1) + '">' + (c + 1) + '</button>').join('') + '</div>';
      body.scrollTop = 0; return;
    }
    if (BI.view) {   // un chapitre choisi
      const [i, c] = BI.view; let bk; try { bk = await biBook(i); } catch (e) { fail(); return; }
      box.innerHTML = '<h3 class="cf-h">' + esc(bk.t) + (P.livres[i][2] > 1 ? ', chapitre ' + c : '') + '</h3>' + biCh(bk, c) +
        '<div class="nv-act">' + (c > 1 ? '<button class="btn" data-bi-ch="' + i + '|' + (c - 1) + '">Chapitre ' + (c - 1) + '</button>' : '') + (c < P.livres[i][2] ? '<button class="btn" data-bi-ch="' + i + '|' + (c + 1) + '">Chapitre ' + (c + 1) + '</button>' : '') + '</div>' +
        '<p class="of-src">La Sainte Bible, traduction Crampon, édition de 1923 (domaine public), d’après Wikisource.</p>';
      body.scrollTop = 0; return;
    }
    // la lecture du jour
    const day = BI.day != null ? BI.day : biToday(), R = P.jours[day], readToday = o.d === iso(new Date()) && o.t === day;
    let parts; try { parts = await Promise.all(R.map(([b]) => biBook(b))); } catch (e) { fail(); return; }
    let h = '<p class="im-ref">' + (BI.day == null ? 'Lecture du jour · ' : '') + 'Jour ' + (day + 1) + ' sur 365</p><h3 class="cf-h im-t">' + esc(biRef(P, day)) + '</h3>', last = -1;
    R.forEach(([b, c], k) => { const L = P.livres[b]; h += '<h4 class="bi-h">' + esc(b !== last ? L[1] : '') + (L[2] > 1 ? (b !== last ? ', chapitre ' : 'Chapitre ') + c : '') + '</h4>' + biCh(parts[k], c); last = b; });
    h += '<div class="nv-act">' + (readToday ? '<p class="im-ok">Lu aujourd’hui. Demain : jour ' + ((day + 1) % 365 + 1) + ', ' + esc(biRef(P, (day + 1) % 365)) + '.</p>' :
      lu.has(day) ? '<p class="im-ok">Jour déjà lu.</p>' : '<button class="btn primary" data-bi-lu="' + day + '">J’ai lu ce jour</button>') +
      '<button class="btn" data-bi-nav="jours">Les 365 jours</button><button class="btn" data-bi-nav="livres">Tous les livres</button></div>' +
      '<p class="of-src">La Sainte Bible, traduction Crampon, édition de 1923 (domaine public), d’après Wikisource. Chaque jour, quelques chapitres de l’Ancien Testament et un passage du Nouveau Testament ou des Psaumes.</p>';
    box.innerHTML = h; body.scrollTop = 0;
  }
  async function biDays() {
    const el = $('#bible'), box = el.querySelector('.cf-in'), P = await biPlan(), o = biGet(), lu = new Set(o.lu);
    box.innerHTML = '<p class="cf-lead">' + lu.size + ' jour' + (lu.size > 1 ? 's' : '') + ' lu' + (lu.size > 1 ? 's' : '') + ' sur 365. Touchez un jour pour le lire.</p><div class="nv-act"><button class="btn" data-bi-nav="livres">Tous les livres de la Bible</button></div><ul class="im-l">' +
      P.jours.map((_, k) => '<li><button data-bi-day="' + k + '"' + (lu.has(k) ? ' class="lu"' : '') + '><span>' + (k + 1) + '</span>' + esc(biRef(P, k)) + '</button></li>').join('') + '</ul>';
    const cur = box.querySelector('[data-bi-day="' + (o.i % 365) + '"]'); el.querySelector('.spage-body').scrollTop = cur ? Math.max(0, cur.offsetTop - 120) : 0;
  }
  // pile de navigation : Retour remonte d'un cran
  const biRender = () => BI.nav === 'jours' ? biDays() : biShow();
  // la lecture du jour s'ouvre dans la page de livre (comme tous les livres) ; cette page sert à choisir un jour ou un chapitre (« jours »)
  function biOpen(mode) {
    if (mode !== 'jours') return lvOpen('bi');
    let el = $('#bible');
    if (!el) {
      el = document.createElement('section'); el.id = 'bible'; el.className = 'spage cf of im bi'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'La Bible en un an'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-bi="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>La Bible en un an</h2></div>' +
        '<div class="spage-body"><div class="sheet-in cf-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => { const b = e.target.closest('[data-bi], [data-bi-nav], [data-bi-book], [data-bi-ch], [data-bi-day], [data-bi-lu]'); if (!b) return;
        if (b.dataset.biNav) { BI.stack.push([BI.nav, BI.view, BI.day]); BI.nav = b.dataset.biNav; BI.view = null; }
        else if (b.dataset.biBook) { BI.stack.push([BI.nav, BI.view, BI.day]); BI.nav = 'b' + b.dataset.biBook; }
        else if (b.dataset.biCh) { if (!BI.view) BI.stack.push([BI.nav, BI.view, BI.day]); BI.view = b.dataset.biCh.split('|').map(Number); BI.nav = null; }
        else if (b.dataset.biDay) { biClose(); lvOpen('bi', +b.dataset.biDay); return; }
        else if (b.dataset.biLu) { const k = +b.dataset.biLu, before = dnStats(), c0 = dnCrowns(before).n, o = biGet(); if (!o.lu.includes(k)) o.lu.push(k);
          if (BI.day == null || k === o.i % 365) { o.i = (k + 1) % 365; o.d = iso(new Date()); o.t = k; }
          if (k === 364 && o.d === iso(new Date())) { o.fini = true; setTimeout(() => lvNext('bi'), 2900); } store('missel-bible', JSON.stringify(o)); lvReminders(); deoGratias('« Ta parole est une lampe pour mes pieds » (Ps\u00a0118,\u00a0105).', 'Lecture du jour faite'); if (k !== 364) dnAfter(before, 2900, c0); }
        else if (BI.stack.length) [BI.nav, BI.view, BI.day] = BI.stack.pop();
        else { biClose(); return; }
        biRender(); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') biClose(); });
    }
    BI.nav = 'jours'; BI.view = null; BI.day = null; BI.stack = []; biRender();
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function biClose() { const el = $('#bible'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); if (S.sect === 'accueil') showAccueil(); }
  window.biOpen = biOpen;
  document.addEventListener('click', e => { const b = e.target.closest('[data-bi-open]'); if (!b) return; e.preventDefault(); biOpen(); });
  // cartes de l'accueil : fête d'un de mes patrons, anniversaire d'un défunt, mois de novembre
  async function cnHome(d = new Date()) {
    const md = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    let h = ''; const P = cnGet('missel-patrons');
    if (P.some(k => k.slice(7, 12) === md)) { const all = await cnSaints();
      for (const x of all.filter(y => P.includes(y.k) && y.md === md)) h += '<section class="part hm-vc hm-pat"><p class="hm-k">Fête de votre saint patron</p><p class="hm-t">' + esc(x.t) + '</p><p class="hm-s">Bonne fête ! Priez-le aujourd’hui de veiller sur vous.</p><div class="hm-row"><button data-st-key="' + x.k + '">Lire sa vie</button></div></section>'; }
    const D = cnGet('missel-defunts'), ann = D.filter(x => x.d && x.d.slice(5) === md);
    for (const x of ann) { const n = d.getFullYear() - +x.d.slice(0, 4);
      h += '<section class="part hm-vc"><p class="hm-k">Anniversaire de décès' + (n > 0 ? ' · ' + n + ' an' + (n > 1 ? 's' : '') : '') + '</p><p class="hm-t">' + esc(x.n) + '</p><p class="hm-s">Donnez-lui, Seigneur, le repos éternel, et que la lumière sans fin brille pour lui.</p><div class="hm-row"><button data-home-open="prieres|deprofundis">De profundis</button></div></section>'; }
    // le soir (dès 18 h) : les résolutions pas encore cochées aujourd'hui
    const td = iso(d), RS = d.getHours() >= 18 ? cnGet('missel-resol').filter(x => (x.log || {})[td] === undefined) : [];
    if (RS.length) h += '<section class="part hm-res"><p class="hm-k">Mes résolutions</p><p class="hm-s">Les avez-vous tenues aujourd’hui ?</p><ul class="hm-obl">' +
      RS.map(x => '<li><b>' + esc(x.t) + '</b>' + resBtns(x, td) + '</li>').join('') + '</ul></section>';
    if (d.getMonth() === 10 && D.length && !ann.length) h += '<section class="part hm-vc"><p class="hm-k">Novembre · le mois des défunts</p><p class="hm-s">Priez pour vos défunts : ' + esc(D.slice(0, 5).map(x => x.n).join(', ')) + (D.length > 5 ? '…' : '') + '.</p><div class="hm-row"><button data-cn-open="def">Mes défunts</button><button data-home-open="prieres|deprofundis">De profundis</button></div></section>';
    return h;
  }
  // ------------------------------------------------------------------ neuvaines (demande de Ludwig, 5 déc. 2026)
  // Neuf jours de prière avant une grande fête (ou pour une intention, à tout moment). Intentions du jour rédigées pour l'app ;
  // prières reprises de data/prieres.json. Suivi et rappels SEULEMENT dans le téléphone (missel-neuv ; LocalNotifications dans l'app des stores).
  const NV_FIN = 'Puis un Notre Père, un Je vous salue Marie et un Gloire au Père.';
  const NV_FIN_LA = 'Deinde Pater noster, Ave María et Glória Patri.';
  const NV_LIST = [
    { k: 'immaculee', t: 'Neuvaine à l’Immaculée Conception', f: 'Immaculée Conception (8 décembre)', pr: ['memorare'], d: y => new Date(y, 10, 29),
      i: ['Pour la pureté du cœur et du corps.', 'Pour être délivré du péché et de ses occasions.', 'Pour l’Église, qu’elle reste fidèle et sainte.', 'Pour les familles chrétiennes.', 'Pour les enfants et les jeunes, que Marie les garde.', 'Pour la conversion des pécheurs.', 'Pour les prêtres, qu’ils soient purs et saints.', 'Pour la France et son retour à la foi.', 'Pour se consacrer tout entier à Marie.'], la: ['Pro munditia cordis et corporis.', 'Ut a peccato eiusque occasionibus liberemur.', 'Pro sancta Ecclesia, ut fidelis et sancta permaneat.', 'Pro familiis christianis.', 'Pro pueris et adulescentibus, ut eos Maria custodiat.', 'Pro conversione peccatorum.', 'Pro sacerdotibus, ut puri et sancti sint.', 'Pro Gallia, ut ad fidem redeat.', 'Ut nos totos Mariæ consecremus.'] },
    { k: 'noel', t: 'Neuvaine de Noël', f: 'Noël (25 décembre)', pr: ['avemaris'], d: y => new Date(y, 11, 16),
      i: ['Pour préparer notre cœur à recevoir l’Enfant Jésus.', 'Pour l’humilité, à l’exemple de la crèche.', 'Pour la pauvreté de cœur et le détachement.', 'Pour les familles, à l’exemple de la Sainte Famille.', 'Pour les pauvres, les sans-abri et ceux qui seront seuls à Noël.', 'Pour les enfants qui vont naître et leurs mères.', 'Pour la paix dans les cœurs et entre les peuples.', 'Pour ceux qui ne connaissent pas encore le Christ.', 'Pour faire une bonne confession et une sainte communion à Noël.'], la: ['Ut cor nostrum ad Infantem Iesum suscipiendum præparemus.', 'Pro humilitate, ad exemplum præsepis.', 'Pro paupertate spiritus et cordis abnegatione.', 'Pro familiis, ad exemplum Sanctæ Familiæ.', 'Pro pauperibus, pro iis qui domo carent et qui in Nativitate Domini soli erunt.', 'Pro infantibus nascituris eorumque matribus.', 'Pro pace in cordibus et inter gentes.', 'Pro iis qui Christum nondum cognoscunt.', 'Ut in Nativitate Domini bene confiteamur et sancte communicemus.'] },
    { k: 'lourdes', t: 'Neuvaine à Notre-Dame de Lourdes', f: 'Apparition de Lourdes (11 février)', pr: ['subtuum', 'memorare'], d: y => new Date(y, 1, 2),
      i: ['Pour les malades, de corps et d’âme.', 'Pour l’esprit de pénitence.', 'Pour la conversion des pécheurs, comme Marie l’a demandé.', 'Pour ceux qui soignent les malades.', 'Pour les mourants.', 'Pour les pèlerins de Lourdes.', 'Pour aimer la prière du chapelet.', 'Pour l’humilité, à l’exemple de sainte Bernadette.', 'Pour une intention personnelle que je confie à Marie.'], la: ['Pro infirmis, corpore et anima.', 'Pro spiritu pænitentiæ.', 'Pro conversione peccatorum, ut Maria petivit.', 'Pro iis qui infirmos curant.', 'Pro morientibus.', 'Pro peregrinis Lapurdensibus.', 'Ut Rosarium amemus.', 'Pro humilitate, ad exemplum sanctæ Bernardæ.', 'Pro intentione mea, quam Mariæ committo.'] },
    { k: 'joseph', t: 'Neuvaine à saint Joseph', f: 'Saint Joseph (19 mars)', pr: ['joseph-leon'], d: y => new Date(y, 2, 10),
      i: ['Pour les pères de famille.', 'Pour les travailleurs et ceux qui cherchent un travail.', 'Pour la sainte Église, dont saint Joseph est le patron.', 'Pour la pureté et la fidélité des époux.', 'Pour les familles en difficulté.', 'Pour les vocations.', 'Pour les exilés et les migrants, comme la Sainte Famille en Égypte.', 'Pour obtenir une bonne mort.', 'Pour une intention personnelle que je confie à saint Joseph.'], la: ['Pro patribus familias.', 'Pro opificibus et pro iis qui opus quærunt.', 'Pro sancta Ecclesia, cuius sanctus Ioseph est patronus.', 'Pro castitate et fidelitate coniugum.', 'Pro familiis in angustiis positis.', 'Pro vocationibus.', 'Pro exsulibus et advenis, sicut Sancta Familia in Ægypto.', 'Ut bonam mortem obtineamus.', 'Pro intentione mea, quam sancto Ioseph committo.'] },
    { k: 'esprit', t: 'Neuvaine à l’Esprit Saint', f: 'Pentecôte', pr: ['venicreator', 'venisancte'], d: y => { const e = easterOf(y); return new Date(y, e.getMonth(), e.getDate() + 40); },
      i: ['Pour recevoir le don de sagesse.', 'Pour recevoir le don d’intelligence.', 'Pour recevoir le don de conseil.', 'Pour recevoir le don de force.', 'Pour recevoir le don de science.', 'Pour recevoir le don de piété.', 'Pour recevoir le don de crainte de Dieu.', 'Pour ceux qui vont recevoir la confirmation.', 'Pour l’unité et la sainteté de l’Église.'], la: ['Ut donum sapientiæ accipiamus.', 'Ut donum intellectus accipiamus.', 'Ut donum consilii accipiamus.', 'Ut donum fortitudinis accipiamus.', 'Ut donum scientiæ accipiamus.', 'Ut donum pietatis accipiamus.', 'Ut donum timoris Domini accipiamus.', 'Pro iis qui sacramentum Confirmationis recepturi sunt.', 'Pro unitate et sanctitate Ecclesiæ.'] },
    { k: 'sacrecoeur', t: 'Neuvaine au Sacré-Cœur', f: 'Sacré-Cœur de Jésus', pr: ['cor-jesu', 'consecr-mm'], d: y => { const e = easterOf(y); return new Date(y, e.getMonth(), e.getDate() + 59); },
      i: ['Pour aimer Jésus comme il nous aime.', 'Pour réparer les offenses faites au Sacré-Cœur.', 'Pour les pécheurs endurcis.', 'Pour les familles consacrées au Sacré-Cœur.', 'Pour les prêtres.', 'Pour les âmes tièdes, qu’elles deviennent ferventes.', 'Pour la paix dans le monde.', 'Pour les agonisants.', 'Pour une intention personnelle que je confie au Sacré-Cœur.'], la: ['Ut Iesum diligamus, sicut ipse nos dilexit.', 'Ut iniurias Sacratissimo Cordi illatas reparemus.', 'Pro peccatoribus obduratis.', 'Pro familiis Sacratissimo Cordi consecratis.', 'Pro sacerdotibus.', 'Pro animabus tepidis, ut ferventes fiant.', 'Pro pace in mundo.', 'Pro agonizantibus.', 'Pro intentione mea, quam Sacratissimo Cordi committo.'] },
    { k: 'assomption', t: 'Neuvaine à l’Assomption', f: 'Assomption (15 août)', pr: ['avemaris', 'memorare'], d: y => new Date(y, 7, 6),
      i: ['Pour désirer le Ciel.', 'Pour la France, consacrée à Notre-Dame.', 'Pour les mères de famille.', 'Pour les personnes âgées.', 'Pour les âmes du purgatoire.', 'Pour garder la foi dans les épreuves.', 'Pour les vocations religieuses.', 'Pour vivre dans la grâce de Dieu.', 'Pour une sainte mort, entre les bras de Marie.'], la: ['Ut cælestia desideremus.', 'Pro Gallia, Dominæ nostræ consecrata.', 'Pro matribus familias.', 'Pro senibus.', 'Pro animabus in purgatorio.', 'Ut fidem in tribulationibus servemus.', 'Pro vocationibus religiosis.', 'Ut in gratia Dei vivamus.', 'Ut sancte moriamur, in brachiis Mariæ.'] },
    { k: 'defunts', t: 'Neuvaine pour les défunts', f: 'Commémoraison des fidèles défunts (2 novembre)', pr: ['deprofundis', 'requiem'], d: y => new Date(y, 9, 24),
      i: ['Pour les défunts de ma famille.', 'Pour mes amis et bienfaiteurs défunts.', 'Pour les âmes les plus délaissées du purgatoire.', 'Pour les prêtres défunts.', 'Pour ceux qui sont morts subitement.', 'Pour les âmes qui sont près d’entrer au Ciel.', 'Pour ceux qui sont morts à la guerre.', 'Pour les défunts de ma paroisse.', 'Pour tous les fidèles défunts.'], la: ['Pro defunctis familiæ meæ.', 'Pro amicis et benefactoribus meis defunctis.', 'Pro animabus in purgatorio maxime derelictis.', 'Pro sacerdotibus defunctis.', 'Pro iis qui subita morte decesserunt.', 'Pro animabus quæ proxime in cælum ingressuræ sunt.', 'Pro iis qui in bello ceciderunt.', 'Pro defunctis parochiæ meæ.', 'Pro omnibus fidelibus defunctis.'] },
    { k: 'libre', t: 'Neuvaine à Notre-Dame pour une intention', f: '', pr: ['memorare'], d: null,
      i: Array(9).fill('Pour l’intention que je confie à Notre-Dame.'), la: Array(9).fill('Pro intentione quam Dominæ nostræ committo.') },
  ];
  const nvGet = () => { try { return JSON.parse(store('missel-neuv') || '{}') || {}; } catch (e) { return {}; } };
  const nvSave = o => store('missel-neuv', JSON.stringify(o));
  const nvDay = (x, d = new Date()) => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - fromIso(x.d0)) / 864e5) + 1;
  // prochaine date de début (cette année si elle n'est pas finie, sinon l'an prochain)
  function nvNext(n, d = new Date()) {
    if (!n.d) return null; const t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    let s = n.d(t.getFullYear()); if ((t - s) / 864e5 > 8) s = n.d(t.getFullYear() + 1); return s;
  }
  // neuvaines en cours (jour 1 à 9) ; une neuvaine finie depuis plus de 2 jours est oubliée
  function nvActive(d = new Date()) {
    const o = nvGet(); let ch = false; const r = [];
    for (const [k, x] of Object.entries(o)) { const n = NV_LIST.find(y => y.k === k), j = nvDay(x, d);
      if (!n || j > 11) { delete o[k]; ch = true; } else if (j >= 1 && j <= 9) r.push([n, x, j]); }
    if (ch) nvSave(o); return r;
  }
  // neuvaines dont la période est en cours aujourd'hui : [[neuvaine, jour]]
  const nvMoment = (d = new Date()) => NV_LIST.map(n => { const s = nvNext(n, d); return [n, s ? nvDay({ d0: iso(s) }, d) : 0]; }).filter(([, j]) => j >= 1 && j <= 9);
  // « Afficher la neuvaine du moment sur l'accueil » : un souhait de « Mon guide de prière » (profil.buts) ; sans guide, gardé à part
  // option « Afficher la neuvaine du moment sur l'accueil » retirée (Ludwig, 6 déc. 2026) : la neuvaine du moment est dans Prières, « En ce moment »
  const nvHome = () => false;
  function nvHomeSet(on) {
    const P = profil(); if (!P) { store('missel-neuv-home', on ? '1' : '0'); return; }
    P.buts = (P.buts || []).filter(x => x !== 'neuvaine'); if (on) P.buts.push('neuvaine'); store('missel-profil', JSON.stringify(P));
  }
  // (nvHomeSet : appelle aussi nvAnnounce, plus bas)
  const NV = { k: null };
  const nvFmt = d => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  function nvListHTML() {
    const o = nvGet(), act = nvActive(), now = new Date();
    const intro = '<p class="cf-lead">Une neuvaine, c’est neuf jours de prière, souvent pour se préparer à une grande fête, comme les Apôtres avec la Vierge Marie avant la Pentecôte. Chaque jour : une intention, une prière, puis un Notre Père, un Je vous salue Marie et un Gloire au Père.</p>';
    // la neuvaine du moment (période en cours d'après le calendrier) : tout en haut, en surbrillance
    const mom = nvMoment(now).filter(([n]) => !act.some(a => a[0] === n));
    let h = '';
    if (mom.length || act.length) h += '<h3 class="cf-h">En ce moment</h3><ul class="nv-l">' +
      mom.map(([n, j]) => '<li class="nv-now"><button class="qz-go" data-nv="' + n.k + '"><em class="nv-tag">Neuvaine du moment</em><b>' + esc(n.t) + '</b><span>Aujourd’hui : jour ' + j + ' sur 9 · avant ' + esc(n.f) + '</span></button></li>').join('') +
      act.map(([n, x, j]) => '<li class="nv-now"><button class="qz-go" data-nv="' + n.k + '"><em class="nv-tag">Commencée</em><b>' + esc(n.t) + '</b><span>Jour ' + j + ' sur 9' + ((x.done || []).includes(j) ? ' · fait aujourd’hui ✓' : ' · à prier aujourd’hui') + '</span></button></li>').join('') + '</ul>';
    h += intro;
    const rest = NV_LIST.filter(n => !act.some(a => a[0] === n.k) && !mom.some(m => m[0] === n)).map(n => [n, nvNext(n, now)]).sort((a, b) => (a[1] || 9e15) - (b[1] || 9e15));
    h += '<h3 class="cf-h">Les neuvaines</h3><ul class="nv-l">' + rest.map(([n, s]) => { const e = s && new Date(s.getFullYear(), s.getMonth(), s.getDate() + 8);
      return '<li><button class="qz-go" data-nv="' + n.k + '"><b>' + esc(n.t) + '</b><span>' + (s ? 'Du ' + nvFmt(s) + ' au ' + nvFmt(e) + (n.f ? ' · avant ' + esc(n.f) : '') : 'À commencer quand vous voulez') + '</span></button></li>'; }).join('') + '</ul>';
    return h;
  }
  async function nvOneHTML(n) {
    const o = nvGet(), x = o[n.k], j = x ? nvDay(x) : 0, on = x && j >= 1 && j <= 9, s = nvNext(n), vd = NV.vd || (on ? j : 1);
    let h = '<h3 class="cf-h">' + esc(n.t) + '</h3>' + (n.f ? '<p class="cf-lead">Pour préparer la fête : ' + esc(n.f) + '.</p>' : '');
    if (!on) {
      const inP = s && (new Date() - s) / 864e5 >= 0;

      h += '<p class="cf-lead">' + (s ? (inP ? 'Elle a commencé le ' + nvFmt(s) + ' : vous pouvez la prendre en route, ou la faire en entier à partir d’aujourd’hui.' : 'Elle commence le ' + nvFmt(s) + ' ; vous pouvez aussi la faire dès aujourd’hui.') : 'Confiez à Notre-Dame une intention, pendant neuf jours.') + '</p><div class="nv-act">' +
        (s && inP ? '<button class="btn primary" data-nv-start="' + iso(s) + '">Suivre la neuvaine (jour ' + (nvDay({ d0: iso(s) })) + ')</button>' : '') +
        '<button class="btn' + (s && inP ? '' : ' primary') + '" data-nv-start="' + iso(new Date()) + '">Commencer aujourd’hui</button></div>';
    } else {
      h += '<div class="nv-dots" aria-label="Jour ' + j + ' sur 9">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => '<i class="' + ((x.done || []).includes(d) ? 'ok' : d === j ? 'cur' : d < j ? 'miss' : '') + (d === vd && vd !== j ? ' vd' : '') + '">' + d + '</i>').join('') + '</div>';
      h += '<p class="nv-int"><b>Jour ' + vd + ' · ' + (vd === j ? 'intention du jour' : 'intention') + '</b>' + esc(n.i[vd - 1]) + (n.la ? '<i lang="la">' + esc(n.la[vd - 1]) + '</i>' : '') + '</p>';
    }
    const data = await (S.prieres || (S.prieres = getJSON('data/prieres.json'))), all = data.flatMap(g => g.items);
    h += n.pr.map(k => all.find(y => y.k === k)).filter(Boolean).map(prayerHTML).join('') + '<p class="cf-lead nv-fin">' + NV_FIN + '<br><span lang="la">' + NV_FIN_LA + '</span></p>';
    if (on) {
      const dn = (x.done || []).includes(j);
      h += (dn ? '<p class="cf-lead nv-ok">Prière du jour faite. Deo gratias.</p>' : '') +   // le bouton « J'ai prié » est la bougie en bas de la carte (Ludwig, 6 déc. 2026)
        '<label class="cf-note nv-h"><span>Rappel chaque jour à</span><input type="time" data-nv-h value="' + esc(x.h || '20:00') + '"></label>' +
        '<p class="cf-priv">' + (LN() ? 'Une notification vous rappelle la neuvaine chaque jour à cette heure.' : 'Dans l’application installée depuis l’App Store ou le Play Store, une notification vous la rappelle chaque jour.') + ' Rien ne quitte votre téléphone.</p>' +
        '<div class="nv-act"><button class="btn" data-nv-stop="1">Arrêter cette neuvaine</button></div>';
    }
    return h;
  }
  // rappels : une notification par jour restant, à l'heure choisie (identifiants 5000 + n° de la neuvaine × 10 + jour)
  async function nvNotif(k) {
    const N = LN(); if (!N) return; const i = NV_LIST.findIndex(n => n.k === k), n = NV_LIST[i], x = nvGet()[k];
    try {
      await N.cancel({ notifications: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => ({ id: 5000 + i * 10 + d })) }).catch(() => {});
      if (!x) return; const perm = await N.requestPermissions(); if (perm && perm.display !== 'granted') return;
      const [hh, mm] = (x.h || '20:00').split(':').map(Number), d0 = fromIso(x.d0), now = new Date(), L = [];
      for (let d = 1; d <= 9; d++) { const at = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate() + d - 1, hh, mm); if (at > now && !(x.done || []).includes(d))
        L.push({ id: 5000 + i * 10 + d, title: n.t + ' · jour ' + d, body: n.i[d - 1], schedule: { at, allowWhileIdle: true }, extra: { open: 'nv|' + k } }); }
      if (L.length) await N.schedule({ notifications: L });
    } catch (e) {}
  }
  async function nvAnnounce() {
    const N = LN(); if (!N) return;
    try {
      await N.cancel({ notifications: NV_LIST.map((_, i) => ({ id: 5900 + i })) }).catch(() => {});
      if (!nvHome()) return; const now = new Date(), L = [];
      NV_LIST.forEach((n, i) => { const s = nvNext(n, now); if (!s) return; let at = new Date(s.getFullYear(), s.getMonth(), s.getDate(), 9, 0);
        if (at <= now) { const s2 = n.d(s.getFullYear() + 1); at = new Date(s2.getFullYear(), s2.getMonth(), s2.getDate(), 9, 0); }
        L.push({ id: 5900 + i, title: 'Une neuvaine commence aujourd’hui', body: n.t + ' : neuf jours de prière pour préparer ' + n.f + '.', schedule: { at, allowWhileIdle: true }, extra: { open: 'nv|' + n.k } }); });
      if (L.length) { const perm = await N.requestPermissions(); if (perm && perm.display !== 'granted') return; await N.schedule({ notifications: L }); }
    } catch (e) {}
  }
  async function nvShow() {
    const el = $('#neuv'); if (!el) return; const n = NV_LIST.find(y => y.k === NV.k);
    el.querySelector('.spage-head h2').textContent = n ? 'Neuvaine' : 'Neuvaines'; el.querySelector('.nv-fsbtn').hidden = !n; if (!n) nvFull(false);
    el.querySelector('.cf-in').innerHTML = n ? await nvOneHTML(n) : nvListHTML();
    el.querySelector('.nv-fsbtn').hidden = true;   // le bouton plein écran est sur la carte (Ludwig, 6 déc. 2026)
    // carte de la neuvaine : plein écran en haut à droite, flèches ‹ › pour passer d'un jour à l'autre, comme toutes les cartes
    if (n) { const c = el.querySelector('.cf-in .pcard'); if (c) { cfsAdd(c, 'nv'); const vd = NV.vd || ((nvGet()[n.k] && nvDay(nvGet()[n.k])) || 1), d = Math.min(9, Math.max(1, vd)); c.classList.add('has-pcfoot');
      c.insertAdjacentHTML('beforeend', '<div class="dk-foot pc-foot"><button class="dk-arr" data-nv-day="-1" aria-label="Jour précédent"' + (d <= 1 ? ' disabled' : '') + '>‹</button><span class="dk-n">Jour ' + d + ' / 9</span><button class="dk-arr" data-nv-day="1" aria-label="Jour suivant"' + (d >= 9 ? ' disabled' : '') + '>›</button></div>');
        // bougie « J'ai prié » comme sur les cartes de prière, pour le jour d'aujourd'hui
        const x = nvGet()[n.k], j = x ? nvDay(x) : 0; if (x && j >= 1 && j <= 9 && d === j) { const dn = (x.done || []).includes(j); c.classList.add('has-candle');
          c.querySelector(':scope > .pc-foot [data-nv-day="1"]').insertAdjacentHTML('beforebegin', '<button type="button" class="pr-candle' + (dn ? ' on' : '') + (NV.lit ? ' pop' : '') + '" data-nv-done="' + j + '" aria-pressed="' + dn + '" aria-label="J’ai prié aujourd’hui"><svg viewBox="0 0 20 28" aria-hidden="true"><path class="cd-fl" d="M10 1.5c2.6 3 3.6 5.2 3.6 7a3.6 3.6 0 0 1-7.2 0c0-1.8 1-4 3.6-7z"/><path class="cd-wk" d="M10 10.5v3"/><rect class="cd-bd" x="5.5" y="13.5" width="9" height="13" rx="1.6"/></svg><span class="cd-off">J’ai prié</span><span class="cd-on">Deo gratias</span></button>'); }
        NV.lit = false; } }
    el.querySelector('.spage-body').scrollTop = 0;
  }
  function nvOpen(k) {
    let el = $('#neuv');
    if (!el) {
      el = document.createElement('section'); el.id = 'neuv'; el.className = 'spage cf nv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Neuvaines'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-nv-back="1" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Neuvaines</h2><button class="ib flat tog nv-fsbtn" data-nv-fs="1" aria-label="Plein écran" title="Plein écran" aria-pressed="false" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>' +
        '<button class="ib nv-fsback" data-nv-fs="0" aria-label="Quitter le plein écran" title="Quitter le plein écran"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button>' +
        '<div class="spage-body"><div class="sheet-in cf-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => {
        const fs = e.target.closest('[data-nv-fs]'); if (fs) { nvFull(fs.dataset.nvFs === '1'); cfsSync(); return; }
        const dy = e.target.closest('[data-nv-day]'); if (dy) { const n = NV_LIST.find(y => y.k === NV.k), x = n && nvGet()[n.k], cur = NV.vd || (x ? nvDay(x) : 1); NV.vd = Math.min(9, Math.max(1, cur + +dy.dataset.nvDay));
          const c0 = el.querySelector('.cf-in .pcard'), st = el.querySelector('.spage-body').scrollTop; nvShow().then(() => { el.querySelector('.spage-body').scrollTop = st; const c = el.querySelector('.cf-in .pcard'), ni = el.querySelector('.nv-int');
            if (!document.body.classList.contains('eco')) [ni, c].forEach(z => z && z.animate && z.animate([{ opacity: .3, transform: 'translateX(' + (+dy.dataset.nvDay * 30) + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3,.7,.2,1)' })); }); return; }
        const b = e.target.closest('[data-nv], [data-nv-back], [data-nv-start], [data-nv-done], [data-nv-stop]'); if (!b) return;
        if (b.dataset.nv) { NV.k = b.dataset.nv; NV.vd = 0; nvShow(); return; }
        if (b.dataset.nvBack) { if (NV.k && !NV.only) { NV.k = null; nvShow(); } else nvClose(); return; }
        const o = nvGet();
        if (b.dataset.nvStart) { o[NV.k] = { d0: b.dataset.nvStart, done: [], h: (o[NV.k] || {}).h || '20:00' }; nvSave(o); nvNotif(NV.k); toast('Neuvaine commencée : bonne prière !'); nvShow(); }
        else if (b.dataset.nvDone) { const x = o[NV.k]; if (!x) return; const j = +b.dataset.nvDone; x.done = x.done || [];
          if (x.done.includes(j)) x.done = x.done.filter(d => d !== j); else { x.done.push(j); NV.lit = true; if (j === 9) deoGratias('Les neuf jours sont terminés.', 'Neuvaine finie'); else deoGratias('Jour ' + j + ' de la neuvaine.', 'Prière faite'); }
          try { dnToggle('nv|' + NV.k + '|' + j); } catch (er) {}   // une couronne par jour de neuvaine prié
          nvSave(o); nvNotif(NV.k); const st = el.querySelector('.spage-body').scrollTop; nvShow().then(() => { el.querySelector('.spage-body').scrollTop = st; }); }
        else if (b.dataset.nvStop) { if (!confirm('Arrêter cette neuvaine ?')) return; delete o[NV.k]; nvSave(o); nvNotif(NV.k); NV.k = null; nvShow(); }
      });
      el.addEventListener('change', e => { const t = e.target; if (t.hasAttribute('data-nv-home')) { nvHomeSet(t.checked); nvAnnounce(); toast(t.checked ? 'La neuvaine du moment sera sur l’accueil.' : 'La neuvaine du moment n’est plus sur l’accueil.'); return; }
        if (!t.hasAttribute('data-nv-h') || !t.value) return; const o = nvGet(); if (!o[NV.k]) return; o[NV.k].h = t.value; nvSave(o); nvNotif(NV.k); toast('Rappel à ' + t.value.replace(':', ' h ')); });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') nvClose(); });
    }
    NV.k = k || null; NV.only = !!k; NV.vd = 0; nvFull(false); nvShow();
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  // plein écran de la neuvaine (demande de Ludwig, 7 déc. 2026), comme le bréviaire : la tête de page se cache, le bouton rond la fait revenir ;
  // toujours à la taille de base en ouvrant
  function nvFull(on) { const el = $('#neuv'); if (!el) return; const was = el.classList.contains('nv-full'); el.classList.toggle('nv-full', on);
    const b = el.querySelector('.nv-fsbtn'); if (b) b.setAttribute('aria-pressed', String(on));
    const bx = el.querySelector('.cf-in'); if (was !== on && bx && bx.animate && !document.body.classList.contains('eco'))
      bx.animate(on ? [{ transform: 'scale(.94)', opacity: .6 }, { transform: 'none', opacity: 1 }] : [{ transform: 'scale(1.03)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.3,.7,.2,1)' }); }
  function nvClose() { const el = $('#neuv'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); if (S.sect === 'accueil') showAccueil(); }
  window.nvOpen = nvOpen;
  document.addEventListener('click', e => { const b = e.target.closest('[data-nv-open]'); if (!b) return; e.preventDefault(); nvOpen(b.dataset.nvOpen === '1' ? null : b.dataset.nvOpen); });
  // ------------------------------------------------------------------ liturgie des heures (demande de Ludwig, 3 déc. 2026)
  // Bréviaire romain, rubriques de 1960, latin + français : textes de Divinum Officium (licence MIT), préparés à l'avance
  // par tools/office_build.py (data/office/). Les jours consultés sont gardés par le service worker (hors ligne ensuite).
  const OF_HOURS = [['matines', 'Matines'], ['laudes', 'Laudes'], ['prime', 'Prime'], ['tierce', 'Tierce'], ['sexte', 'Sexte'], ['none', 'None'], ['vepres', 'Vêpres'], ['complies', 'Complies']];
  const OF = { d: null, h: null, idx: null, months: {}, packs: {} };
  const ofLang = () => store('missel-office-lang') === 'la' ? 'la' : 'fr';
  function ofHourNow(d = new Date()) {
    const h = d.getHours();
    return h < 5 ? 'matines' : h < 8 ? 'laudes' : h < 9 ? 'prime' : h < 12 ? 'tierce' : h < 14 ? 'sexte' : h < 17 ? 'none' : h < 20 ? 'vepres' : 'complies';
  }
  const ofJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  // Petit Office de la Sainte Vierge (demande de Ludwig, 5 déc. 2026) : tools/parvum_build.py → data/parvum.json
  async function pvLoad(isoD, hour) {
    const P = await (OF.pvData || (OF.pvData = ofJSON('data/parvum.json').catch(e => { OF.pvData = null; throw e; })));
    const row = P.days[isoD]; if (!row) return null;
    const ids = P.lists[row[OF_HOURS.findIndex(x => x[0] === hour)]] || [];
    return { t: 'Officium parvum Beatæ Mariæ Virginis', parts: ids.map(id => P.parts[id]).filter(Boolean) };
  }
  async function ofLoad(isoD, hour) {
    if (OF.pv) return pvLoad(isoD, hour);
    if (!OF.idx) OF.idx = await ofJSON('data/office/index.json');
    if (isoD < OF.idx.from || isoD > OF.idx.to) return null;
    const m = isoD.slice(0, 7);
    if (!OF.months[m]) OF.months[m] = ofJSON('data/office/jours/' + m + '.json').catch(e => { delete OF.months[m]; throw e; });
    const day = (await OF.months[m])[isoD]; if (!day) return null;
    // paquet commun (psaumes, hymnes, ordinaire : chargé une fois) + paquet du mois (propre)
    for (const k of ['commun', m]) if (!OF.packs[k]) OF.packs[k] = ofJSON('data/office/parts/' + k + '.json').catch(e => { delete OF.packs[k]; throw e; });
    const [c, pm] = await Promise.all([OF.packs.commun, OF.packs[m]]);
    return { t: day.t, parts: (day.h[hour] || []).map(id => pm[id] || c[id]).filter(Boolean) };
  }
  // balisage préparé par l'outil : <r>…</r> rubrique rouge, <t>…</t> titre ; tout le reste est déjà échappé
  const ofLine = l => l.replace(/<t>(.*?)<\/t>/g, '<span class="of-t">$1</span>').replace(/<r>(.*?)<\/r>/g, '<span class="of-r">$1</span>');
  function ofPart(p, lang) {
    const col = (a, cls) => '<div class="of-col ' + cls + '">' + a.map(l => /^<t>/.test(l) ? '<h4>' + ofLine(l) + '</h4>' : '<p>' + ofLine(l) + '</p>').join('') + '</div>';
    if (lang === 'la') return '<section class="of-part one">' + col(p.la, 'la') + '</section>';
    if (lang === 'fr') return '<section class="of-part one">' + col(p.fr.length ? p.fr : p.la, 'fr') + '</section>';
    return '<section class="of-part">' + col(p.la, 'la') + col(p.fr, 'fr') + '</section>';
  }
  // chaque partie de l'heure est une carte de prière (demande de Ludwig, 5 déc. 2026) : recto dans la langue choisie,
  // verso dans l'autre ; on la retourne en la touchant ou en la faisant glisser (mêmes gestes que les prières)
  function ofCard(p, lang) {
    const strip = l => l.replace(/<[^>]+>/g, '').trim();
    const title = a => { const ps = a.findIndex(l => /^<r>(Psalmus|Psaume|Canticum|Cantique)[^<]*<\/r>$/.test(l)), tt = a.findIndex(l => /^<t>/.test(l));
      // « Psaumes » + premier psaume : la carte prend le nom du psaume
      if (ps >= 0 && (tt < 0 || /^(Psalmi|Psaumes)$/.test(strip(a[tt])))) return { t: strip(a[ps]), a: a.filter((_, j) => j !== ps && j !== tt) };
      return tt < 0 ? { t: '', a } : { t: strip(a[tt]), a: a.filter((_, j) => j !== tt) }; };
    const fr = title(p.fr && p.fr.length ? p.fr : p.la), la = title(p.la);
    const body = a => a.map(l => /^<t>/.test(l) ? '<h4>' + ofLine(l) + '</h4>' : '<p>' + ofLine(l) + '</p>').join('');
    const face = (cls, t, a, lg, hint) => '<div class="pc-face ' + cls + '"><div class="ph"><h3>' + esc(t || (lg === 'la' ? 'Oratio' : 'Prière')) + '</h3></div><span class="pc-rule" aria-hidden="true"></span>' +
      '<div class="of-col ' + lg + '" lang="' + lg + '">' + body(a) + '</div><p class="pc-hint"><span class="pc-flip">↻</span> ' + hint + '</p></div>';
    const F = ['fr', fr.t, fr.a, 'Touchez pour le latin'], L = ['la', la.t, la.a, 'Touchez pour le français'], [A, B] = lang === 'la' ? [L, F] : [F, L];
    return '<section class="pcard pc-two of-card"><div class="pc-in">' + face('pc-fr', A[1], A[2], A[0], A[3]) + face('pc-la', B[1], B[2], B[0], B[3]) + '</div></section>';
  }
  async function ofShow(dir) {
    const el = $('#office'); if (!el) return;
    const d = OF.d, isoD = iso(d), lang = ofLang();
    el.querySelectorAll('.of-hours button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ofH === OF.h));
    el.querySelectorAll('.of-lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ofL === lang));
    let feast = ''; try { const c = Calendar1962.computeDay(d); feast = c.titleFr || c.title || ''; el.style.setProperty('--of-c', 'var(--lit-' + (c.color || 'blanc') + ', var(--acc))'); } catch (e) {}
    el.querySelector('.of-date').innerHTML = '<b>' + esc(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })) + '</b>' + (feast ? '<span>' + esc(feast) + '</span>' : '');
    const box = el.querySelector('.of-in'); box.innerHTML = '<div class="of-wait"><span class="pdf-spin"></span> Préparation de l’office…</div>';
    const want = isoD + OF.h + lang + OF.pv;
    el.querySelectorAll('.of-kind button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ofK === (OF.pv ? '1' : '0'))));
    el.querySelector('.spage-head h2').textContent = OF.pv ? 'Petit Office' : 'Liturgie des heures';
    let r = null, err = false; try { r = await ofLoad(isoD, OF.h); } catch (e) { err = true; }
    if (want !== iso(OF.d) + OF.h + ofLang() + OF.pv) return; // l'utilisateur a changé d'heure entre-temps
    if (!r) { box.innerHTML = '<p class="of-none">' + (err ? 'L’office n’a pas pu être chargé. Vérifiez la connexion : une fois ouvert, chaque jour reste disponible hors ligne.' : 'L’office de ce jour n’est pas encore dans l’application.') + '</p>'; return; }
    const hn = OF_HOURS.find(x => x[0] === OF.h)[1];
    // cartes en plein écran (demande de Ludwig) : une carte par écran, on passe à la suivante en glissant vers le haut
    // reprendre l'heure à la carte où on l'avait laissée (même jour, même heure, dans les 6 heures) (Ludwig, 7 déc. 2026)
    const i0 = 0;   // toujours à la première carte (Ludwig, 6 déc. 2026 : plus de reprise à la carte où l'on s'était arrêté)
    box._ofk = isoD + OF.h + OF.pv;
    el.classList.toggle('of-cards', mcOn());
    if (mcOn()) { deckBuild(box, r.parts.map(p => ofCard(p, lang)).join(''), i0); }
    // dernière carte : la bougie « J'ai prié » (Deo gratias, une couronne), comme sur les cartes de prière (Ludwig, 6 déc. 2026)
    if (mcOn() && isoD === iso(new Date())) { const L = box.querySelectorAll('.dk-stack > .dk-card'), c = L[L.length - 1], f = c && c.querySelector(':scope > .dk-cfoot');
      if (f) { const dk = 'of|' + (OF.pv ? 'pv-' : '') + OF.h, on = dnHas(dk); c.classList.add('has-candle');
        f.querySelector('[data-dk="next"]').insertAdjacentHTML('beforebegin', '<button type="button" class="pr-candle' + (on ? ' on' : '') + '" data-done="' + esc(dk) + '" data-dg-k="Office prié" data-dg-s="' + esc((OF.pv ? 'Petit Office de la Sainte Vierge · ' : '') + ((OF_HOURS.find(x => x[0] === OF.h) || [, ''])[1])) + '" aria-pressed="' + on + '" aria-label="J’ai prié' + (on ? ' : fait' : ' : à faire') + '"><svg viewBox="0 0 20 28" aria-hidden="true"><path class="cd-fl" d="M10 1.5c2.6 3 3.6 5.2 3.6 7a3.6 3.6 0 0 1-7.2 0c0-1.8 1-4 3.6-7z"/><path class="cd-wk" d="M10 10.5v3"/><rect class="cd-bd" x="5.5" y="13.5" width="9" height="13" rx="1.6"/></svg><span class="cd-off">J’ai prié</span><span class="cd-on">Deo gratias</span></button>'); } }
    else { box.classList.remove('deck'); box._dk = null; box.innerHTML = r.parts.map(p => ofPart(p)).join(''); }
    el.querySelector('.of-src').textContent = 'Textes : Divinum Officium (' + (OF.pv ? 'Petit Office de la Sainte Vierge' : 'Bréviaire romain') + ', rubriques de 1960), licence MIT. ' + r.t;
    el.querySelector('.of-sum b').textContent = hn; el.querySelector('.of-sum small').textContent = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + (OF.pv ? ' · Petit Office' : '');
    ofDeck(el);
    el.querySelector('.spage-body').scrollTop = 0;
    ofDeck(el);
  }
  // ------------------------------------------------------------------ jeu de cartes (demande de Ludwig, 5 déc. 2026)
  // Les cartes sont empilées comme un jeu : on voit le bord des suivantes ; « suivante » (glisser vers la gauche, flèche ›)
  // jette la carte du dessus sur le côté et tire la suivante du paquet ; « précédente » la reprend de la défausse.
  // Glisser de côté retourne toujours la carte (français / latin). À l'ouverture, les cartes sont distribuées.
  // flèches ‹ › et « Ensuite » sur chaque carte ; refait quand des cartes s'ajoutent (la messe arrive par paquets : sinon la 4e carte affichait « Fin de la messe »)
  function deckFeet(box) { const cards = [...box.querySelectorAll('.dk-stack > .pcard')]; cards.forEach(c => { const o = c.querySelector(':scope > .dk-cfoot'); if (o) o.remove(); });
    if (!box.classList.contains('mc-meas')) { const ms = box.classList.contains('mc-deck'); box.classList.add('dk-cf'); cards.forEach((c, j) => { const nx = cards[j + 1];
      c.insertAdjacentHTML('beforeend', '<div class="dk-foot dk-cfoot"><button class="dk-arr" data-dk="prev" aria-label="Carte précédente"' + (j === 0 ? ' disabled' : '') + '>‹</button><span class="dk-n">' + esc(!ms ? (j + 1) + ' / ' + cards.length : nx ? 'Ensuite : ' + (nx.dataset.toc || '') : 'Fin de la messe') + '</span><button class="dk-arr" data-dk="next" aria-label="Carte suivante"' + (nx ? '' : ' disabled') + '>›</button></div>'); }); }
  }
  function deckBuild(box, html, i0) {
    box.classList.add('deck'); box.innerHTML = '<div class="dk-stack">' + html + '</div><div class="dk-foot"><button class="dk-arr" data-dk="prev" aria-label="Carte précédente">‹</button><span class="dk-n"></span><button class="dk-arr" data-dk="next" aria-label="Carte suivante">›</button></div>';
    box._dk = { i: i0 || 0 }; const cards = [...box.querySelectorAll('.dk-stack > .pcard')], calm = document.body.classList.contains('eco');
    // messe : les flèches et « Ensuite : … » sont sur chaque carte et la suivent quand elle bouge (Ludwig, 6 déc. 2026)
    deckFeet(box);
    cards.forEach((c, j) => { c.classList.add('dk-card'); if (!calm) { c.style.transition = 'none'; c.style.transform = 'translate(30px, 70vh) rotate(' + (8 + j * 3) + 'deg)'; c.style.opacity = '0'; } });
    if (calm) return deckLay(box);
    void box.offsetWidth; requestAnimationFrame(() => { cards.forEach((c, j) => { c.style.transition = ''; c.style.transitionDelay = Math.min(j, 4) * 70 + 'ms'; }); deckLay(box);
      setTimeout(() => cards.forEach(c => { c.style.transitionDelay = ''; }), 900); });
  }
  // retour au début de la messe : la première carte revient en glissant sur le dessus du paquet (Ludwig, 7 déc. 2026)
  function deckTop(box, calm) {
    const cards = [...box.querySelectorAll('.dk-stack > .dk-card')], n = cards.length, old = cards[box._dk.i], c0 = cards[0];
    if (calm || !c0 || !old || box._dk.i < 2) { box._dk.i = 0; deckLay(box); return; }
    c0.style.transition = 'none'; c0.style.display = ''; c0.style.opacity = '1'; c0.style.transform = 'translate(-118%, -24px) rotate(-13deg)'; c0.style.zIndex = n + 2;
    void c0.offsetWidth; c0.style.transition = '';
    box._dk.i = 0; deckLay(box);
    // l'ancienne carte reste dessous le temps que la première arrive, puis s'efface
    old.style.display = ''; old.style.zIndex = n - 1; old.style.opacity = '1'; old.style.transform = 'translateY(14px) scale(.93)';
    c0.style.zIndex = n + 2;
    setTimeout(() => { if (box._dk.i === 0) deckLay(box); }, 600);
  }
  function deckLay(box) {
    const st = box._dk, cards = [...box.querySelectorAll('.dk-stack > .dk-card')], n = cards.length; st.i = Math.max(0, Math.min(n - 1, st.i));
    cards.forEach((c, j) => { const r = j - st.i; c.style.opacity = ''; c.style.zIndex = n - Math.abs(r);
      c.classList.toggle('dk-cur', r === 0); c.classList.toggle('dk-r1', r === 1); c.setAttribute('aria-hidden', String(r !== 0));
      // les cartes du dessous dépassent en bas, en portrait comme en paysage (Ludwig, 6 déc. 2026) : on compense le rétrécissement, qui les cachait derrière une carte haute
      { const k = Math.min(Math.max(r, 0), 3), sc = 1 - k * .035, H = c.offsetHeight || box.clientHeight || 0;
        c.style.transform = r < 0 ? 'translate(-118%, -24px) rotate(-13deg)' : r === 0 ? '' : 'translateY(' + Math.round(k * 7 + H * (1 - sc) / 2) + 'px) scale(' + sc + ')'; }
      if (r < 0 || r > 3) c.style.opacity = '0';
      // seules les cartes autour de celle qu'on lit restent affichées (200 cartes superposées faisaient planter Safari sur iPhone)
      c.style.display = r < -1 || r > 3 ? 'none' : ''; });
    { const nx = cards[st.i + 1], dn = box.querySelector(':scope > .dk-foot .dk-n');
      // messe : en bas, ce qui vient ensuite (on sait toujours où l'on va, Ludwig, 8 déc. 2026)
      if (box.classList.contains('mc-deck')) dn.textContent = nx ? 'Ensuite : ' + (nx.dataset.toc || '') : n ? 'Fin de la messe' : '';
      else dn.textContent = n ? (st.i + 1) + ' / ' + n : ''; }
    if (box._ofk) store('missel-ofpos', JSON.stringify({ k: box._ofk, i: st.i, t: Date.now() }));
    box.querySelector(':scope > .dk-foot [data-dk="prev"]').disabled = st.i === 0; box.querySelector(':scope > .dk-foot [data-dk="next"]').disabled = st.i >= n - 1;
    const cur = cards[st.i]; if (cur) cur.querySelectorAll('.pc-face').forEach(f => { f.scrollTop = 0; });
    box.classList.toggle('dk-start', st.i < 2);
    if (cur && cur.classList.contains('pc-two') && box.classList.contains('mc-deck')) flipShow(cur);   // la flèche › bouge un peu sur les premières cartes
    if (box.classList.contains('mc-deck') && !box.classList.contains('mc-meas') && n > 1 && st.i >= n - 1) S.msEnd = true;   // bout de la messe atteint
    if (cur && box.classList.contains('mc-deck')) { const a = document.querySelector('#toc [data-r="' + cur.id + '"]'); document.querySelectorAll('#toc .cur, #tocSide .cur').forEach(x => x.classList.remove('cur')); if (a) { a.classList.add('cur'); $('#ddLbl').textContent = a.textContent; const sa = document.querySelector('#tocSide [data-r="' + cur.id + '"]'); if (sa) sa.classList.add('cur'); } }
  }
  const deckGo = (box, d) => { if (!box || !box._dk) return; if (box.classList.contains('mc-deck')) { const k = +(store('missel-dk-n') || 0); if (k < 9) store('missel-dk-n', String(k + 1)); } const n = box.querySelectorAll('.dk-stack > .dk-card').length, i = box._dk.i + d; if (i < 0 || i >= n) return deckLay(box); box._dk.i = i; deckLay(box); };
  document.addEventListener('click', e => { const b = e.target.closest('[data-ms-pr]'); if (!b) return; const c = b.dataset.msPr; setSect('prieres'); if (c !== '*') setTimeout(() => setLibCat(c), 80); else setTimeout(() => setLibCat(''), 80); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-dk]'); if (b) deckGo(b.closest('.deck'), b.dataset.dk === 'next' ? 1 : -1); });
  (() => { let g = null;
    document.addEventListener('keydown', e => { const box = document.querySelector('.spage.open .deck') || document.querySelector('#view .mc-deck'); if (!box) return; if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') deckGo(box, 1); else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') deckGo(box, -1); });
  })();
  addEventListener('scroll', () => { if (S.sect === 'messe' && !document.querySelector('#view .mc-deck') && S.view !== 'avenir' && innerHeight + scrollY >= document.documentElement.scrollHeight - 60 && scrollY > 400) S.msEnd = true; }, { passive: true });
  // ------------------------------------------------------------------ la messe en cartes (demande de Ludwig, 6 déc. 2026)
  // option des réglages : après le rappel « mode avion », l'ordinaire et le propre du jour défilent carte par carte, écran allumé
  // « Affichage en cartes » (Réglages, demande de Ludwig, 6 déc. 2026) : activé par défaut ; désactivé, prières et Office en page simple, messe sans cartes
  // les cartes ne servent qu'au téléphone tenu en portrait (demande de Ludwig, 6 déc. 2026) : en paysage ou sur tablette, page simple
  function cardsOK() { const w = innerWidth, h = innerHeight; return h > w ? w <= 760 && h >= 560 : h <= 500 && w >= 560; }   // téléphone droit, ou téléphone couché (demande de Ludwig, 7 déc. 2026) ; pas l'écran extérieur du Flip ni la tablette
  function msLand() { return innerWidth > innerHeight && innerHeight <= 500; }   // téléphone couché : la carte de la messe prend tout l'écran (hors encoche)
  function mcPref() { return true; }  // toujours en cartes : l'option a été retirée des réglages (Ludwig, 7 déc. 2026)
  function mcOn() { return mcPref() && cardsOK(); }
  const cardsSync = () => document.body.classList.toggle('nocards', !mcOn());
  cardsSync();
  addEventListener('resize', () => { clearTimeout(cardsSync.t); cardsSync.t = setTimeout(() => { if (document.activeElement && document.activeElement.matches('#view textarea, #view input, #view select')) return;   // clavier ouvert (notes de sermon) : on ne refait pas les cartes
    const was = !document.body.classList.contains('nocards'), now = mcOn(); cardsSync();
    const msWas = document.body.classList.contains('ms-deck'), msNow = msCards() && cardsOK() && S.sect === 'messe' && S.view !== 'avenir';
    if (msWas !== msNow || (msNow && Math.abs((msFit.h || 0) - innerHeight) > 40)) { const bx = document.querySelector('#view .mc-deck'); msDeck.keep = msDeck.keep ? msDeck.keep : msWas && msNow && bx && bx._dk ? bx._dk.i : 0; const fl = msWas && msNow ? deckFlipped() : -1; showView(); if (fl >= 0) deckReflip(fl); }   // plein écran ou rotation : la carte retournée reste retournée (Ludwig, 8 déc. 2026)
    if (was !== now) { if (S.sect === 'prieres' && S.libSel.prieres) showLib('prieres'); if ($('#office') && !$('#office').hidden) ofShow(); } }, 250); });
  // ------------------------------------------------------------------ la messe en cartes (demande de Ludwig, 6 déc. 2026)
  // option à part (bouton en haut de la page Messe, et Réglages › Messe) : chaque bulle de la messe devient une carte ;
  // recto = latin + traduction, verso = la partition (s'il y en a une). On glisse vers la gauche pour la partie suivante, vers la droite pour revenir ; toucher retourne la carte.
  function msCards() { return store('missel-mscartes') !== '0'; }   // en cartes sauf si on a choisi « En défilement » dans les Réglages
  // la messe en cartes garde l'écran allumé (Ludwig, 7 déc. 2026) ; repris quand on revient dans l'appli
  async function msWake() { const on = document.body.classList.contains('ms-deck') && S.sect === 'messe' && document.visibilityState === 'visible';
    try { if (on && !msWake.l && 'wakeLock' in navigator) { msWake.l = await navigator.wakeLock.request('screen'); msWake.l.addEventListener('release', () => { msWake.l = null; }); }
      else if (!on && msWake.l) { await msWake.l.release(); msWake.l = null; } } catch (e) {} }
  document.addEventListener('visibilitychange', () => msWake());
  // une carte par partie de la messe (demande de Ludwig, 6 déc. 2026) : recto = texte (latin + traduction), verso = partition.
  // Le texte trop long est réduit pour tenir sur la carte ; au-delà d'une taille lisible, il défile dans la carte (la carte reste fixe).
  // Préparé groupe par groupe sans figer l'écran (la messe entière a beaucoup de parties).
  async function msDeck() {
    const id = msDeck.id = (msDeck.id || 0) + 1;
    const v = $('#view'), secs = [...v.querySelectorAll(':scope > section.part')]; if (!secs.length) return;
    const G = [];
    secs.forEach(p => { const h = p.querySelector('.ph h3'), t = h ? h.textContent.trim() : '', alt = p.querySelector('.ph .alt'), ph = p.querySelector('.ph'); if (ph) ph.remove();
      if (t || !G.length) G.push({ t: t || 'La messe', a: alt ? alt.textContent.trim() : '', toc: p.dataset.toc || t, n: [p] }); else G[G.length - 1].n.push(p); });
    G.forEach(g => { g.sc = g.n.flatMap(p => [...p.querySelectorAll('.chant, .sc-side')]); g.sc.forEach(c => c.remove());
      g.n.forEach(p => { p.classList.add('mc-sec'); p.removeAttribute('data-toc'); p.removeAttribute('id'); p.querySelectorAll('details').forEach(d => { d.open = true; }); p.remove(); }); });
    // première carte = la bulle du jour (nom de la messe, date, couleur, classe…), comme en haut de la page (demande de Ludwig, 7 déc. 2026)
    { const di = $('#day .day-in'); if (di && di.querySelector('.day-title')) G.unshift({ t: '', a: '', toc: 'Le jour', day: true, n: [di.cloneNode(true)], sc: [] }); }
    // dernière carte : après la messe, l'action de grâces ; et la préparation à la communion (Ludwig, 7 déc. 2026)
    { const el = document.createElement('section'); el.className = 'part mc-sec mc-after';
      // propositions revues (Ludwig, 6 déc. 2026) : action de grâces, mes prières, un chapelet, Te Deum, mon carnet ; plus les prières de Léon XIII
      el.innerHTML = '<p class="mc-after-t">La messe est finie : prenez quelques minutes pour remercier Dieu.</p><div class="mc-after-b">' +
        '<button type="button" class="btn primary" data-ms-pr="Après la communion">Action de grâces</button>' +
        '<button type="button" class="btn" data-ms-pr="*">Mes prières</button>' +
        '<button type="button" class="btn" data-ro-open="1">Un chapelet</button>' +
        '<button type="button" class="btn" data-ms-pr="Action de grâces">Te Deum et Magnificat</button>' +
        '<button type="button" class="btn" data-cn-open="1">Mes intentions</button>' +
        '<button type="button" class="btn" data-ms-pr="Avant la communion">Se préparer à la communion</button></div>' +
        '<p class="mc-after-n">Jeûne eucharistique : ne rien manger ni boire (sauf l’eau et les remèdes) une heure avant la communion. La discipline de 1957 demandait trois heures.</p>';
      G.push({ t: 'Après la messe', a: '', toc: 'Après la messe', n: [el], sc: [] }); }
    const head = (t, a) => '<div class="ph"><h3>' + esc(t) + '</h3>' + (a ? '<span class="alt">' + esc(a) + '</span>' : '') + '</div><span class="pc-rule" aria-hidden="true"></span>';
    const hint = t => '<p class="pc-hint"><span class="pc-flip">↻</span> ' + t + '</p>';
    const box = document.createElement('div'); box.className = 'mc-deck'; v.appendChild(box);
    window.scrollTo(0, 0); msFit();
    // carte de mesure, cachée, de la même taille que les vraies : on y cherche la taille de texte qui tient
    const meas = document.createElement('div'); meas.className = 'mc-deck mc-meas'; { const br = box.getBoundingClientRect(); meas.style.height = br.height + 'px'; meas.style.width = br.width + 'px'; } v.appendChild(meas);
    deckBuild(meas, '<section class="pcard mc-card"><div class="pc-in"><div class="pc-face pc-fr">' + head('Mesure', 'x') + '<div class="mc-body"></div>' + hint('x') + '</div></div></section>');
    const face = meas.querySelector('.pc-fr'), body = face.querySelector('.mc-body'), over = () => face.scrollHeight > face.clientHeight + 1;
    const fit = g => { face.querySelector('.ph h3').textContent = g.t; g.n.forEach(p => body.appendChild(p)); let z = 1;
      g.scroll = over();   // taille du texte normale ; trop long : il défile dans la carte (demande de Ludwig)
      g.z = z; const f = document.createDocumentFragment(); g.n.forEach(p => f.appendChild(p)); g.f = f; body.style.zoom = 1; };
    const cardHTML = (g, gi) => g.day ? '<section class="pcard mc-card mc-day' + (g.scroll ? ' mc-scroll' : '') + '" id="r' + gi + '" data-toc="Le jour"><div class="pc-in"><div class="pc-face pc-fr"><div class="day-band" aria-hidden="true"></div><div class="mc-body"></div>' + '<div class="dk-guide" role="note" aria-label="Comment utiliser les cartes"><p class="dkg-t">Comment suivre la messe</p><div class="dkg-g">' +
      '<div class="dkg-r"><span class="dkg-i" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/><path d="M21 12H9"/></svg></span><span><b>Glissez</b><i class="dkg-l"> vers la gauche</i> : partie suivante</span></div>' +
      '<div class="dkg-r"><span class="dkg-i" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3"/><path d="M18 3v4h-4M6 21v-4h4"/></svg></span><span><b>Partition</b><i class="dkg-l"> en bas</i> : la partition<i class="dkg-l"> au dos</i></span></div>' +
      '<div class="dkg-r"><span class="dkg-i" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h10"/></svg></span><span><b>Le menu</b><i class="dkg-l"> en haut</i> : les parties</span></div>' +
      '<div class="dkg-r"><span class="dkg-i" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/><path d="M3 12h12"/></svg></span><span><b>Glissez</b><i class="dkg-l"> vers la droite</i> : partie précédente</span></div></div></div>' + '</div></div></section>' : '<section class="pcard mc-card' + (g.sc.length ? ' pc-two' : '') + (g.scroll ? ' mc-scroll' : '') + '" id="r' + gi + '" data-toc="' + esc(g.toc) + '"><div class="pc-in"><div class="pc-face pc-fr">' + head(g.t, g.a) + '<div class="mc-body"' + (g.z < 1 ? ' style="zoom:' + g.z.toFixed(3) + '"' : '') + '></div>' +
      (g.sc.length ? hint('Bouton « Partition » en bas : la partition est au dos') + '</div><div class="pc-face pc-la" aria-hidden="true">' + head(g.t, g.a) + '<div class="mc-body mc-sc"></div>' + hint('Bouton « Texte » en bas : retour au texte') : '') + '</div></div></section>';
    const fill = (card, g) => { card.querySelector('.pc-fr .mc-body').appendChild(g.f); if (g.sc.length) { const b = card.querySelector('.pc-la .mc-body'); g.sc.forEach(c => b.appendChild(c)); } };
    let built = false, waiting = [];
    const flush = () => {
      if (!waiting.length) return;
      if (!built) { deckBuild(box, waiting.map(([g, gi]) => cardHTML(g, gi)).join('')); box.querySelectorAll('.dk-card').forEach((c, i) => fill(c, waiting[i][0])); built = true; }
      else { const st = box.querySelector('.dk-stack'), tmp = document.createElement('div'); tmp.innerHTML = waiting.map(([g, gi]) => cardHTML(g, gi)).join('');
        [...tmp.children].forEach((c, i) => { c.classList.add('dk-card'); c.style.opacity = '0'; st.appendChild(c); fill(c, waiting[i][0]); }); deckFeet(box); deckLay(box); }
      waiting = [];
    };
    for (let gi = 0; gi < G.length; gi++) {
      fit(G[gi]); waiting.push([G[gi], gi]);
      if (!built ? gi >= 3 || gi === G.length - 1 : waiting.length >= 6) flush();
      if (built) { await new Promise(r => setTimeout(r, 0)); if (id !== msDeck.id || !box.isConnected) { meas.remove(); return; } }
    }
    flush(); meas.remove();
    const k = msDeck.keep; msDeck.keep = 0; if (k > 0 && box._dk) { box._dk.i = Math.min(k, box.querySelectorAll('.dk-stack > .dk-card').length - 1); deckLay(box); }   // on tourne le téléphone : on reste sur la même partie
    afterView();   // sommaire complet (menu des parties) une fois toutes les cartes prêtes
    dkShow(box);
  }
  // prières et chants en cartes : même petit geste de retournement, la première fois
  new MutationObserver(() => { if (S.sect === 'messe') return; const c = document.querySelector('#view .pcard.pc-two'); if (c) flipShow(c); }).observe(document.querySelector('#view'), { childList: true });
  // montrer sans tutoriel (Ludwig, 8 déc. 2026 : les gens ne lisent pas le tutoriel) :
  // tant qu'on n'a jamais changé de carte, la première carte se décale toute seule vers la gauche puis revient, pour montrer qu'on la glisse ;
  // tant qu'on n'a jamais retourné de carte, la première carte à partition se soulève un peu, comme pour se retourner
  function dkShow(box) {
    { const d = box && box.querySelector('.mc-day .pc-fr'); if (d && d.scrollHeight > d.clientHeight + 1) d.closest('.mc-day').classList.add('mc-scroll'); }   // petit écran : la première carte défile
    if (document.body.classList.contains('eco') || !box || !box.isConnected) return;
    clearTimeout(dkShow.t); dkShow.t = setTimeout(() => {
      if (!box.isConnected || +(store('missel-dk-n') || 0) >= 3 || box._dk.i !== 0) return;
      const c = box.querySelector('.dk-card.dk-cur'); if (!c || !c.animate || c.style.transition === 'none') return;
      c.animate([{ transform: 'none' }, { transform: 'translateX(-34%) rotate(-5deg)', offset: .45 }, { transform: 'translateX(-34%) rotate(-5deg)', offset: .6 }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.4,.1,.3,1)' });
    }, 1800);
  }
  function flipShow(c) {
    if (true || !c || flipShow.done || +(store('missel-flip-n') || 0) > 0 || document.body.classList.contains('eco')) return;
    const pin = c.querySelector('.pc-in'); if (!pin || !pin.animate) return; flipShow.done = true;
    setTimeout(() => { if (!c.isConnected || c.classList.contains('flip')) return;
      pin.animate([{ transform: 'none' }, { transform: 'translateY(-8px) rotateY(32deg) scale(1.03)', offset: .4 }, { transform: 'translateY(-8px) rotateY(32deg) scale(1.03)', offset: .55 }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.4,.1,.3,1)' });
      const h = c.querySelector('.pc-fr .pc-hint'); if (h && h.animate) h.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 700, delay: 1100, iterations: 2 }); }, 900);
  }
  window.msFitNow = () => msFit(); window.deckLayNow = b => deckLay(b);
  function msFit() { const box = document.querySelector('#view .mc-deck'); if (!box) return;
    // la page est peut-être encore en train d'arriver (animation, ex. retour du calendrier) : on remesure quand elle est en place
    { const v = $('#view'), an = v && v.getAnimations ? v.getAnimations() : []; if (an.length && !msFit.w) { msFit.w = 1; Promise.all(an.map(x => x.finished.catch(() => 0))).then(() => { msFit.w = 0; const b = document.querySelector('#view .mc-deck'); if (b) { msFit(); if (b._dk) deckLay(b); } }); } }
    // ce qui est en bas de l'écran : la barre des onglets (téléphone droit) ou toute la bulle du haut (téléphone couché)
    const low = lowEdge();
    msFit.h = innerHeight; requestAnimationFrame(mcDayFit); if (document.body.classList.contains('ms-full')) { box.style.height = ''; return; }   // plein écran : taille donnée par le CSS
    // pliant posé en chevalet : la carte s'arrête au-dessus de la barre posée sur le pli, jamais dans le pli
    let lim = innerHeight - low; if (Fold.mode === 'tabletop') { const top = box.getBoundingClientRect().top + window.scrollY; lim = Math.min(lim, parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--seg-top-h')) || lim, ...['.tabs', '.top'].map(sel => { const e = document.querySelector(sel); if (!e || getComputedStyle(e).display === 'none') return Infinity; const r = e.getBoundingClientRect(); return r.height && r.top > top + 80 ? r.top : Infinity; })) - 14; }
    box.style.height = Math.max(160, lim - (box.getBoundingClientRect().top + window.scrollY) - 4 - 18) + 'px'; }   // 18 px : place pour le bord des cartes du dessous
  // 1re carte de la messe (copie de la bulle du jour) : si son contenu dépasse la carte, on la resserre (mc-t1, puis mc-t2 : moins de marges,
  // titre latin et explications du mode d'emploi cachés) pour que tout se lise sans défiler ; sinon, elle défile (téléphone couché).
  // Recalculée quand la carte ou son contenu change de taille (ResizeObserver : rotation, plein écran, choix du Credo ou des chants).
  function mcDayFit() { const f = document.querySelector('#view .mc-deck:not(.mc-meas) .mc-day .pc-fr'); if (!f) return;
    if (mcDayFit.el !== f && window.ResizeObserver) { if (!mcDayFit.ro) mcDayFit.ro = new ResizeObserver(() => requestAnimationFrame(mcDayFit)); else mcDayFit.ro.disconnect();
      mcDayFit.ro.observe(f); const b = f.querySelector('.mc-body'); if (b) mcDayFit.ro.observe(b); mcDayFit.el = f; }
    if (!f.clientHeight) return;
    const c = f.closest('.mc-day'), over = () => f.scrollHeight > f.clientHeight + 1;
    c.classList.remove('mc-t1', 'mc-t2', 'mc-over'); if (over()) { c.classList.add('mc-t1'); if (over()) { c.classList.add('mc-t2'); if (over()) c.classList.add('mc-over'); } } }
  // plein écran (demande de Ludwig, 7 déc. 2026) : choix gardé ; sans choix, plein écran seulement sur téléphone couché
  // aussi pour la messe en page (demande de Ludwig, 7 déc. 2026) : les barres ne se cachent plus en défilant, seulement avec ce bouton
  function msFull(deck) { const v = store('missel-msplein'); return v ? v === '1' : !!deck && msLand(); }
  function msFullSync(deck, v) { const on = S.sect === 'messe' && v !== 'avenir' && msFull(deck); document.body.classList.toggle('ms-full', on); const b = $('#msFsBtn'); if (b) b.setAttribute('aria-pressed', String(on)); cfsSync(); }
  // sans tout reconstruire : on change la mise en page, la carte en cours reste, avec une petite animation (la carte s'agrandit ou se resserre, les barres apparaissent en fondu)
  function msFullSet(on) { store('missel-msplein', on ? '1' : '0'); const t = document.querySelector('.top'), n = document.querySelector('.tabs'); if (t) t.classList.remove('hide'); if (n) n.classList.remove('hide');
    const deck = document.body.classList.contains('ms-deck'), y = scrollY; msFullSync(deck, S.view);
    if (deck) { msFit(); const bx = document.querySelector('#view .mc-deck'); if (bx && bx._dk) deckLay(bx); window.scrollTo(0, 0); } else requestAnimationFrame(() => window.scrollTo(0, y));
    if (document.body.classList.contains('eco')) return;
    const v = deck ? document.querySelector('#view .mc-deck') : $('#view');
    if (v && v.animate) v.animate(on ? [{ transform: 'scale(.92)', opacity: .5 }, { transform: 'scale(1.015)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }] : [{ transform: 'scale(1.04)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.3,.7,.2,1)' });
    if (!on) [t, n].forEach(e => e && e.animate && e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' })); }
  function msSet(on) { store('missel-mscartes', on ? '1' : '0'); const b = $('#msCdBtn'); if (b) { b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Messe en page' : 'Messe en cartes'); }
    if ($('#optMsCards')) $('#optMsCards').checked = on; if ($('#optMsMode')) $('#optMsMode').value = on ? '1' : '0'; if (S.sect === 'messe') { showView(); window.scrollTo(0, 0); } }
  function ofDeck() {} // hauteur des cartes : mise en page en colonne (CSS), plus de calcul (il bouclait en paysage)
  function ofOpen(hour, pv) {
    let el = $('#office');
    if (!el) {
      el = document.createElement('section'); el.id = 'office'; el.className = 'spage of'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Liturgie des heures'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-of="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Liturgie des heures</h2><button class="ib flat tog of-fsbtn" data-of="fs" aria-label="Plein écran" title="Plein écran" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>' +
        '<button class="ib of-fsback" data-of="fs" aria-label="Quitter le plein écran" title="Quitter le plein écran"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button>' +
        '<button class="of-sum" data-of="bar" aria-expanded="false"><span><b></b><small></small></span><em>Changer</em><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8l5 5 5-5"/></svg></button>' +
        '<div class="of-fold"><div class="of-fold-in"><div class="of-bar"><div class="of-day"><button data-of="prev" aria-label="Jour précédent">‹</button><div class="of-date"></div><button data-of="next" aria-label="Jour suivant">›</button></div>' +
        '<div class="of-kind" role="group" aria-label="Office"><button data-of-k="0">Office du jour</button><button data-of-k="1">Petit Office de la Vierge</button></div>' +
        '<div class="of-hours" role="tablist">' + OF_HOURS.map(([k, t]) => '<button data-of-h="' + k + '">' + t + '</button>').join('') + '</div>' +
        '<div class="of-lang" role="group" aria-label="Recto des cartes"><span>Recto</span><button data-of-l="fr">Français</button><button data-of-l="la">Latin</button></div><p class="of-src"></p></div></div></div>' +
        '<div class="spage-body"><div class="sheet-in of-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-of], [data-of-h], [data-of-l], [data-of-k]'); if (!b) return;
        if (b.dataset.ofK) { OF.pv = b.dataset.ofK === '1'; store('missel-office-pv', OF.pv ? '1' : '0'); ofShow(OF.pv ? 1 : -1); return; }
        if (b.dataset.ofH) { setTimeout(() => { el.classList.remove('of-open'); el.querySelector('.of-sum').setAttribute('aria-expanded', 'false'); }, 350); const i0 = OF_HOURS.findIndex(x => x[0] === OF.h); OF.h = b.dataset.ofH; ofShow(OF_HOURS.findIndex(x => x[0] === OF.h) > i0 ? 1 : -1);
          try { b.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' }); } catch (e) {} return; }
        if (b.dataset.ofL) { store('missel-office-lang', b.dataset.ofL); ofShow(); return; }
        const a = b.dataset.of;
        if (a === 'bar') { const on = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', on); el.classList.toggle('of-open', on); return; }
        if (a === 'fs') { ofFull(!el.classList.contains('of-full'), true); return; }
        if (a === 'close') ofClose();
        else if (a === 'prev' || a === 'next') { const d = new Date(OF.d); d.setDate(d.getDate() + (a === 'next' ? 1 : -1)); OF.d = d; ofShow(a === 'next' ? 1 : -1); }
      });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') ofClose(); });
    }
    OF.d = new Date(); OF.h = hour || ofHourNow(); OF.pv = pv != null ? pv : store('missel-office-pv') === '1'; ofShow();
    ofFull(false, false);  // toujours à la taille de base en ouvrant (Ludwig, 7 déc. 2026)
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
    const t = el.querySelector('.of-hours [aria-pressed="true"]'); if (t && t.scrollIntoView) try { t.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) {}
  }
  // plein écran du bréviaire (demande de Ludwig, 6 déc. 2026), comme pour la messe : la tête de page et la barre de l'heure se cachent,
  // le bouton rond en haut à droite les fait revenir ; choix gardé (missel-ofplein)
  function ofFull(on, anim) { const el = $('#office'); if (!el) return; store('missel-ofplein', on ? '1' : '0'); el.classList.toggle('of-full', on); cfsSync(); if (on) { el.classList.remove('of-open'); const sm = el.querySelector('.of-sum'); if (sm) sm.setAttribute('aria-expanded', 'false'); }
    const b = el.querySelector('.of-fsbtn'); if (b) b.setAttribute('aria-pressed', String(on));
    const box = el.querySelector('.of-in.deck'); if (box && box._dk) requestAnimationFrame(() => deckLay(box));
    if (!anim || document.body.classList.contains('eco') || !box || !box.animate) return;
    box.animate(on ? [{ transform: 'scale(.92)', opacity: .5 }, { transform: 'scale(1.015)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }] : [{ transform: 'scale(1.04)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.3,.7,.2,1)' });
    if (!on) el.querySelectorAll('.spage-head, .of-sum').forEach(e => e.animate && e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' })); }
  function ofClose() { const el = $('#office'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.ofOpen = ofOpen;
  // ------------------------------------------------------------------ lectures du jour (demande de Ludwig, 5 déc. 2026)
  // l'épître et l'évangile de la messe du jour, pris dans les textes de la messe de l'app ; en français d'abord, latin au choix
  const LC = { d: null, cache: {} };
  const lcLang = () => store('missel-lect-lang') || 'fr';
  function lcLoad(d) {
    const k = iso(d);
    return LC.cache[k] || (LC.cache[k] = (async () => {
      const day = Calendar1962.computeDay(d), ctx = await buildMass(day, S.variant[k]);
      const get = n => sec(ctx.m, n) || null;
      return { day, ep: get('Lectio'), ev: get('Evangelium') };
    })().catch(e => { delete LC.cache[k]; throw e; }));
  }
  // référence biblique : la ligne « !Matt 2:1-12 » devient « Matt 2, 1-12 »
  const lcRef = t => { const l = String(t || '').split('\n').find(x => /^!\s*\S/.test(x)); return l ? l.replace(/^!\s*/, '').replace(/(\d):(\d)/g, '$1, $2').replace(/\.\s*$/, '') : ''; };
  async function lcRefs(d) { const r = await lcLoad(d); return { ep: lcRef(r.ep && (r.ep.la || r.ep.fr)), ev: lcRef(r.ev && (r.ev.la || r.ev.fr)) }; }
  function lcPart(title, s, lang, fait) {
    if (!s) return '';
    const head = '<p class="of-k">' + esc(title) + voixBtn(voixKey(s.la), { tts: s.fr || '', fait }) + '</p>';
    let fr = s.fr || s.la;
    if (lang === 'fr') return head + '<section class="of-part one lc-txt"><div class="of-col fr">' + fmt(fr, { lang: 'fr' }) + '</div></section>';
    return head + '<section class="of-part lc-txt"><div class="of-col fr">' + fmt(fr, { lang: 'fr' }) + '</div><div class="of-col la" lang="la">' + fmt(s.la || '', { lang: 'la' }) + '</div></section>';
  }
  // ------------------------------------------------------------------ voix de synthèse (demande de Ludwig, 5 déc. 2026)
  // Lectures audio fabriquées hors ligne (tools/voix/, moteur Chatterbox, 2 voix d'homme, français et latin) et publiées dans voix/
  // sur le site (index : voix/index.json). On ne télécharge que ce qu'on choisit (Réglages › Voix) : les fichiers restent dans le
  // téléphone (Cache Storage « missel-voix », gardé par le service worker) et marchent sans internet. Les essais (voix/essai/) sont
  // dans l'application. Un bouton « Écouter » n'apparaît que si le texte est téléchargé. Plus tard (stores) : paquets du store,
  // derrière la même fonction voixTelecharger.
  const VOIX_CACHE = 'missel-voix';
  const VOIX_NOMS = { basse: ['Voix de basse', 'Homme, voix très grave'], chaude: ['Voix chaude', 'Homme, voix grave et chaleureuse'] };
  const voixBase = () => { const b = store('missel-voix-base'); return b != null ? b : (/github\.io$/.test(location.hostname) ? '' : APP_URL); };
  const voixCfg = () => { try { return Object.assign({ v: 'basse', l: 'fr' }, JSON.parse(store('missel-voix') || '{}')); } catch (e) { return { v: 'basse', l: 'fr' }; } };
  const voixSet = o => store('missel-voix', JSON.stringify(Object.assign(voixCfg(), o)));
  const voixLangs = (c = voixCfg()) => c.l === 'fr+la' ? ['fr', 'la'] : [c.l];
  const voixOk = () => { try { return JSON.parse(store('missel-voix-ok') || '{}') || {}; } catch (e) { return {}; } };
  const voixUrl = (v, l, id) => voixBase() + 'voix/' + v + '/' + l + '/' + id + '.mp3';
  // même empreinte que tools/voix/textes.py : FNV-1a 32 bits sur le texte latin brut de la lecture
  function voixKey(s) { let h = 0x811c9dc5; s = String(s || ''); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return 'l' + h.toString(16).padStart(8, '0'); }
  const VOIX = { idx: null, map: null, sel: new Set(), busy: null };
  function voixIdxSet(d) {
    VOIX.idx = d; VOIX.map = {};
    if (d) for (const [p, x] of Object.entries(d.packs || {})) for (const id of x.ids) (VOIX.map[id] || (VOIX.map[id] = [])).push(p);
  }
  try { voixIdxSet(JSON.parse(store('missel-voix-idx') || 'null')); } catch (e) {}
  async function voixIndex() {
    try {
      const r = await fetch(voixBase() + 'voix/index.json', { cache: 'no-cache' });
      if (r.ok) { const d = await r.json(); voixIdxSet(d); store('missel-voix-idx', JSON.stringify(d)); }
    } catch (e) {}
    return VOIX.idx;
  }
  // le texte id est-il téléchargé pour cette voix et cette langue ?
  function voixHas(id, v, l) { const ok = voixOk()[v + '/' + l] || [], ps = (VOIX.map && VOIX.map[id]) || []; return ps.some(p => ok.includes(p)); }
  // bouton « Écouter » (ou « Français » / « Latin » si les deux langues sont choisies) ; ids : un texte ou une suite de textes
  function voixBtn(ids, o = {}) {
    const c = voixCfg(), list = [].concat(ids).filter(Boolean);
    let ls = [];
    if (VOIX.map && list.length) { ls = (o.l ? [o.l] : voixLangs(c)).filter(l => list.every(id => voixHas(id, c.v, l)));
      if (!ls.length && o.l) ls = voixLangs(c).filter(l => list.every(id => voixHas(id, c.v, l))).slice(0, 1); }
    if (!ls.length) return ttsBtn(o);
    return '<span class="vxp">' + ls.map(l => '<button class="vxp-b" data-voix="' + list.join(',') + '" data-voix-l="' + l + '"' + (o.chain ? ' data-voix-chain="' + o.chain + '"' : '') + (o.fait ? ' data-fait="' + esc(o.fait) + '"' : '') +
      ' aria-label="Écouter' + (l === 'la' ? ' en latin' : ' en français') + ' (voix de synthèse)">' + PLAY_SVG + STOP_SVG + (ls.length > 1 ? '<b>' + l.toUpperCase() + '</b>' : '') + '</button>').join('') + '</span>';
  }
  // ---- voix du téléphone (Ludwig, 7 déc. 2026) : tant que les voix de l'appli ne sont pas téléchargées, le bouton lit le texte
  // avec la synthèse vocale intégrée du téléphone (rien n'est envoyé : tout se passe dans le téléphone). Voix d'homme choisie
  // d'abord (noms connus sur iPhone, Android, Windows) ; réglable dans Réglages › Voix. Le latin est lu par une voix italienne
  // d'homme s'il y en a une (prononciation à la romaine), sinon par la voix française.
  const TTS = { t: [], id: 0, ok: typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined' };
  const TTS_H = /thomas|daniel|nicolas|\bpaul|henri|claude|mathieu|jacques|guillaume|antoine|r[ée]mi|eddy|reed|rocko|grandpa|luca|cosimo|giorgio|diego|\bmale|homme/i;
  const TTS_F = /female|femme|am[ée]lie|audrey|aur[ée]lie|marie|julie|denise|hortense|virginie|alice|federica|paola|elsa|isabella|chiara|sara\b|flo\b|sandy|shelley|grandma|c[ée]line|l[ée]a\b|jacqueline|sylvie/i;
  const ttsAll = () => { try { return speechSynthesis.getVoices() || []; } catch (e) { return []; } };
  const ttsHomme = v => TTS_H.test(v.name) && !TTS_F.test(v.name);
  function ttsVoice(l) {
    const all = ttsAll();
    if (l === 'la') { const it = all.find(v => /^it/i.test(v.lang) && ttsHomme(v)); if (it) return it; }
    const fr = all.filter(v => /^fr/i.test(v.lang)), want = store('missel-tts-v'), w = want && fr.find(v => v.voiceURI === want);
    return w || fr.find(ttsHomme) || fr.find(v => !TTS_F.test(v.name)) || fr[0] || null;
  }
  // le texte, sans les signes de la liturgie, coupé en phrases courtes (les téléphones coupent les longs passages)
  function ttsMorceaux(t) {
    t = String(t || '').replace(/<[^>]+>/g, ' ').replace(/^\s*!.*$/gm, ' ').replace(/[*+†✠℣℟_~^]|\b[vr]\.\s/gi, ' ').replace(/\s+/g, ' ').trim();
    const out = []; let cur = '';
    const bouts = t.split(/(?<=[.;:!?»])\s+/).flatMap(x => x.length > 220 ? x.split(/(?<=,)\s+/) : [x]);   // phrase trop longue : coupée aux virgules, puis regroupée
    for (const ph of bouts) { if ((cur + ' ' + ph).length > 220 && cur) { out.push(cur); cur = ph; } else cur = cur ? cur + ' ' + ph : ph; }
    if (cur) out.push(cur); return out;
  }
  // texte lisible tiré d'un bout de page (sans les boutons ni les gestes)
  function ttsDeHTML(h) { const d = document.createElement('div'); d.innerHTML = h; d.querySelectorAll('button, .ro-more, .vx-gen, .ro-la, .vx-la').forEach(e => e.remove());
    d.querySelectorAll('p, b, h3, li, div').forEach(e => e.insertAdjacentText('beforeend', ' . ')); return d.textContent.replace(/(\s*\.\s*){2,}/g, '. '); }
  function ttsBtn(o) {
    if (!TTS.ok || !o.tts) return ''; const txt = typeof o.tts === 'function' ? o.tts() : o.tts; if (!txt) return '';
    TTS.t.push(txt);
    return '<span class="vxp"><button class="vxp-b" data-tts="' + (TTS.t.length - 1) + '" data-tts-l="' + (o.l || 'fr') + '"' + (o.chain ? ' data-voix-chain="' + o.chain + '"' : '') + (o.fait ? ' data-fait="' + esc(o.fait) + '"' : '') +
      ' aria-label="' + esc(o.t || 'Écouter') + ' (voix du téléphone)">' + PLAY_SVG + STOP_SVG + '</button></span>';
  }
  // iPhone : sans ce réglage, la voix peut sortir dans l'écouteur (comme un appel) au lieu du haut-parleur ou du casque (Ludwig, 7 déc. 2026).
  // On met le son en mode « lecture » et on joue un très court son muet pendant le toucher, ce qui ouvre la sortie normale.
  let TTS_SIL = null;
  function sonSortie() {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    try { if (!TTS_SIL) { const n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), w = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
        w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
        TTS_SIL = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); TTS_SIL.setAttribute('playsinline', ''); }
      TTS_SIL.currentTime = 0; const pr = TTS_SIL.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
  }
  function ttsPlay(btn) {
    sonSortie();
    const parts = ttsMorceaux(TTS.t[+btn.dataset.tts]), l = btn.dataset.ttsL || 'fr', v = ttsVoice(l), id = ++TTS.id; let i = 0;
    try { speechSynthesis.cancel(); } catch (e) {}
    const next = () => { if (id !== TTS.id || VP.btn !== btn) return;
      if (i >= parts.length) { const ch = VP.chain; voixFait(btn); voixStop(); if (ch) voixChain(ch); return; }
      const u = new SpeechSynthesisUtterance(parts[i++]); u.lang = v ? v.lang : (l === 'la' ? 'it-IT' : 'fr-FR'); if (v) u.voice = v;
      u.rate = .92; u.pitch = v && ttsHomme(v) ? 1 : .8;   // voix grave si le téléphone n'a pas de voix d'homme reconnue
      u.onend = next; u.onerror = ev => { if (id === TTS.id && ev.error !== 'interrupted' && ev.error !== 'canceled') voixStop(); };
      speechSynthesis.speak(u); };
    next();
  }
  if (TTS.ok) try { speechSynthesis.getVoices(); speechSynthesis.addEventListener('voiceschanged', () => voixRender()); } catch (e) {}
  // chapelet et chemin de croix : la lecture s'arrête à la fin de l'étape, on avance soi-même (Ludwig, 7 déc. 2026)
  // lu jusqu'au bout : les cases se cochent toutes seules (Ludwig, 7 déc. 2026) — épître, évangile (« clé@date » sur la page des lectures),
  // et « J'ai prié » de la carte de prière (Angélus…). Une case déjà cochée n'est jamais décochée.
  function voixFait(btn) {
    try { (btn.dataset.fait || '').split(',').filter(Boolean).forEach(x => { const [k, d] = x.split('@'), dd = d ? fromIso(d) : new Date(); if (!dnHas(k, dd)) dnToggle(k, dd); });
      const c = btn.closest('.pcard'), cd = c && c.querySelector('.pr-candle:not(.on)'); if (cd) dnToggle(cd.dataset.done); } catch (e) {}
  }
  // lecture : un seul son à la fois ; « chain » : à la fin, le chapelet ou le chemin de croix passe à l'étape suivante et la lit
  const VP = { a: null, btn: null, q: [], l: 'fr', v: 'basse', url: null, chain: null };
  function voixStop() {
    if (VP.a) { VP.a.onended = null; VP.a.pause(); }
    if (TTS.ok && VP.btn && VP.btn.dataset.tts) { TTS.id++; try { speechSynthesis.cancel(); } catch (e) {} }
    if (VP.btn) { VP.btn.classList.remove('on'); VP.btn.setAttribute('aria-pressed', 'false'); }
    VP.btn = null; VP.q = []; VP.chain = null;
    if (VP.url) { URL.revokeObjectURL(VP.url); VP.url = null; }
  }
  function voixAudio(src) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
    if (!VP.a) { VP.a = new Audio(); VP.a.setAttribute('playsinline', ''); }
    VP.a.onended = voixNext; VP.a.src = src;
    return VP.a.play();
  }
  async function voixNext() {
    const id = VP.q.shift();
    if (!id) { const ch = VP.chain; if (VP.btn) voixFait(VP.btn); voixStop(); if (ch) voixChain(ch); return; }
    let blob = null;
    try { const r = await (await caches.open(VOIX_CACHE)).match(voixUrl(VP.v, VP.l, id)); if (r) blob = await r.blob(); } catch (e) {}
    if (!VP.btn) return;
    if (!blob) return voixNext();
    if (VP.url) URL.revokeObjectURL(VP.url);
    VP.url = URL.createObjectURL(blob);
    voixAudio(VP.url).catch(() => voixStop());
  }
  function voixPlay(btn) {
    const same = VP.btn === btn; voixStop(); if (same) return;
    VP.btn = btn; btn.classList.add('on'); btn.setAttribute('aria-pressed', 'true');
    VP.chain = btn.dataset.voixChain || null;
    if (btn.dataset.tts != null) { ttsPlay(btn); return; }
    VP.q = btn.dataset.voix.split(','); VP.l = btn.dataset.voixL; VP.v = voixCfg().v;
    voixNext();
  }
  function voixChain(ch) {
    const el = ch === 'ro' ? $('#rosary') : $('#viacrucis'); if (!el || el.hidden) return;
    const before = ch === 'ro' ? RO.i : VX.i;
    if (ch === 'ro') roGo(1); else vxGo(1);
    if ((ch === 'ro' ? RO.i : VX.i) === before) return;
    setTimeout(() => { const b = el.querySelector('.ro-text [data-voix], .ro-text [data-tts]'); if (b && !el.hidden) voixPlay(b); }, 700);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-voix], [data-tts]'); if (b) { e.preventDefault(); e.stopPropagation(); voixPlay(b); return; }
    const t = e.target.closest('[data-voix-essai]'); if (t) { e.preventDefault(); const same = VP.btn === t; voixStop(); if (same) return;
      VP.btn = t; t.classList.add('on'); voixAudio('voix/essai/' + t.dataset.voixEssai + '.mp3').catch(() => voixStop()); VP.a.onended = () => voixStop(); }
  }, true);

  // ---- Réglages › Voix
  const voixMo = n => n >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' Go' : Math.max(1, Math.round(n / 1e6)) + ' Mo';
  const VOIX_GR = [['Prières', ['prieres', 'chapelet', 'croix']], ['Épîtres et évangiles', ['avent', 'noel', 'careme', 'paques', 'pentecote', 'saints']]];
  const voixTaille = (p, c = voixCfg()) => { const x = VOIX.idx && VOIX.idx.packs[p]; return x ? voixLangs(c).reduce((a, l) => a + ((x.size || {})[c.v + '/' + l] || 0), 0) : 0; };
  const voixPret = (p, c = voixCfg()) => voixLangs(c).every(l => (voixOk()[c.v + '/' + l] || []).includes(p));
  function voixHTML() {
    const c = voixCfg(), I = VOIX.idx;
    let h = '<p class="vo-note"><b>Voix de synthèse</b> : les textes sont lus par un ordinateur, avec deux voix d’homme, en français et en latin (latin à la romaine). Téléchargez seulement ce que vous voulez écouter : tout reste dans le téléphone et marche ensuite sans internet. Le bouton « Écouter » apparaît alors à côté des textes.</p>';
    h += '<div class="vo-t">Voix</div><div class="vo-vs">' + Object.entries(VOIX_NOMS).map(([k, [t, d]]) =>
      '<div class="vo-v' + (c.v === k ? ' on' : '') + '"><button class="vo-pick" data-vo-v="' + k + '" aria-pressed="' + (c.v === k) + '"><b>' + t + '</b><small>' + d + '</small></button>' +
      (I ? '<div class="vo-es"><button class="vo-essai" data-voix-essai="' + k + '-fr" aria-label="Essai en français">' + PLAY_SVG + 'Essai</button><button class="vo-essai" data-voix-essai="' + k + '-la" aria-label="Essai en latin">' + PLAY_SVG + 'Latin</button></div>' : '') + '</div>').join('') + '</div>';
    h += '<div class="vo-t">Langue</div><div class="vo-seg">' + [['fr', 'Français'], ['la', 'Latin'], ['fr+la', 'Les deux']].map(([k, t]) => '<button data-vo-l="' + k + '" aria-pressed="' + (c.l === k) + '">' + t + '</button>').join('') + '</div>';
    // la voix du téléphone, en attendant les voix de l'appli (Ludwig, 7 déc. 2026)
    if (TTS.ok) { const fr = ttsAll().filter(v => /^fr/i.test(v.lang)), want = store('missel-tts-v') || '';
      h += '<div class="vo-t">Voix du téléphone</div><p class="vo-note">Tant que les voix ci-dessus ne sont pas téléchargées, le bouton « Écouter » lit le texte avec la voix du téléphone.</p>' +
        '<div class="vo-tts"><select id="ttsSel" aria-label="Voix du téléphone"><option value="">Automatique (voix d’homme)</option>' +
        fr.map(v => '<option value="' + esc(v.voiceURI) + '"' + (v.voiceURI === want ? ' selected' : '') + '>' + esc(v.name.replace(/\s*\(.*\)$/, '')) + (ttsHomme(v) ? ' · homme' : '') + '</option>').join('') + '</select>' +
        ttsBtn({ t: 'Essai', tts: 'Voici la voix qui lira les lectures et les prières.' }) + '</div>'; }
    if (!I) return h + '<p class="vo-none">Les voix ne sont pas encore disponibles : elles arriveront dans une prochaine mise à jour. Vous pourrez alors les essayer, puis choisir quoi télécharger.</p>';
    const all = VOIX_GR[1][1], allOn = all.every(p => VOIX.sel.has(p) || voixPret(p, c));
    h += '<div class="vo-t">Contenu à télécharger</div>';
    for (const [g, ps] of VOIX_GR) {
      h += '<div class="vo-g"><div class="vo-gt">' + g + '</div>';
      if (g !== 'Prières') h += '<label class="vo-pk vo-all"><input type="checkbox" data-vo-all="1"' + (allOn ? ' checked' : '') + '><span>Toute l’année<small>' + voixMo(all.reduce((a, p) => a + voixTaille(p, c), 0)) + '</small></span></label>';
      for (const p of ps) { const x = I.packs[p]; if (!x) continue; const ok = voixPret(p, c);
        h += '<label class="vo-pk' + (ok ? ' ok' : '') + '"><input type="checkbox" data-vo-pk="' + p + '"' + (VOIX.sel.has(p) ? ' checked' : '') + '><span>' + esc(x.t.replace(/^Lectures · /, '')) +
          '<small>' + voixMo(voixTaille(p, c)) + (ok ? ' · <em>téléchargé</em>' : '') + '</small></span></label>'; }
      h += '</div>';
    }
    const sel = [...VOIX.sel], dl = sel.filter(p => !voixPret(p, c)), del = sel.filter(p => voixLangs(c).some(l => (voixOk()[c.v + '/' + l] || []).includes(p)));
    if (VOIX.busy) h += '<div class="vo-prog"><progress max="1" value="' + VOIX.busy.f + '"></progress><span>' + esc(VOIX.busy.t) + '</span><button class="btn" data-vo-stop="1">Arrêter</button></div>';
    else h += '<div class="vo-act"><button class="btn primary" data-vo-dl="1"' + (dl.length ? '' : ' disabled') + '>Télécharger' + (dl.length ? ' (' + voixMo(dl.reduce((a, p) => a + voixTaille(p, c), 0)) + ')' : '') + '</button>' +
      '<button class="btn" data-vo-del="1"' + (del.length ? '' : ' disabled') + '>Supprimer</button></div>';
    const used = Object.entries(voixOk()).reduce((a, [vl, ps]) => a + ps.reduce((b, p) => b + (((I.packs[p] || {}).size || {})[vl] || 0), 0), 0);
    h += '<p class="vo-foot">' + (used ? 'Voix dans le téléphone : environ ' + voixMo(used) + '.' : 'Aucune voix téléchargée pour l’instant.') + ' Cochez puis touchez « Télécharger » ou « Supprimer ».</p>';
    return h;
  }
  function voixRender() { const b = $('#voixBox'); if (b) b.innerHTML = voixHTML(); }
  document.addEventListener('change', e => { if (e.target.id !== 'ttsSel') return; store('missel-tts-v', e.target.value); voixStop(); toast('Voix du téléphone choisie'); });
  async function voixOuvrir() { voixRender(); await voixIndex(); voixRender(); }
  // télécharger les paquets choisis (voix et langues du réglage) ; un fichier déjà là n'est pas repris
  async function voixTelecharger(packs) {
    const c = voixCfg(), I = VOIX.idx; if (!I || VOIX.busy) return;
    let cache; try { cache = await caches.open(VOIX_CACHE); } catch (e) { alert('Ce téléphone ne permet pas de garder les voix.'); return; }
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    const jobs = [];
    for (const p of packs) for (const l of voixLangs(c)) jobs.push([p, l, I.packs[p].ids]);
    const tot = jobs.reduce((a, j) => a + j[2].length, 0); let n = 0, err = 0;
    VOIX.busy = { f: 0, t: 'Préparation…', stop: false }; voixRender();
    for (const [p, l, ids] of jobs) {
      let bad = 0, i = 0;
      const one = async id => {
        const u = voixUrl(c.v, l, id);
        if (await cache.match(u)) return;
        try { const r = await fetch(u, { cache: 'no-store' }); if (r.ok) await cache.put(u, r); else if (r.status !== 404) bad++; } catch (e) { bad++; }
      };
      const work = async () => { while (i < ids.length && !VOIX.busy.stop) { const id = ids[i++]; await one(id); n++;
        VOIX.busy.f = n / tot; VOIX.busy.t = (I.packs[p].t || p).replace(/^Lectures · /, '') + ' · ' + (l === 'fr' ? 'français' : 'latin') + ' · ' + Math.round(100 * n / tot) + ' %';
        const pr = $('#voixBox progress'), sp = $('#voixBox .vo-prog span'); if (pr) pr.value = VOIX.busy.f; if (sp) sp.textContent = VOIX.busy.t; } };
      await Promise.all([work(), work(), work(), work()]);
      if (VOIX.busy.stop) break;
      if (bad) { err += bad; continue; }
      const ok = voixOk(), k = c.v + '/' + l; ok[k] = [...new Set((ok[k] || []).concat(p))]; store('missel-voix-ok', JSON.stringify(ok));
    }
    const stopped = VOIX.busy.stop; VOIX.busy = null; if (!stopped && !err) VOIX.sel.clear(); voixRender();
    if (err) alert('Certaines voix n’ont pas pu être téléchargées (connexion ?). Touchez de nouveau « Télécharger » : ce qui est déjà là est gardé.');
  }
  // supprimer : on garde les fichiers encore utiles à un autre paquet téléchargé (une lecture peut servir à plusieurs temps)
  async function voixSupprimer(packs) {
    const c = voixCfg(), I = VOIX.idx; if (!I) return;
    let cache; try { cache = await caches.open(VOIX_CACHE); } catch (e) { return; }
    const ok = voixOk();
    for (const l of voixLangs(c)) {
      const k = c.v + '/' + l, rest = (ok[k] || []).filter(p => !packs.includes(p)), keep = new Set(rest.flatMap(p => (I.packs[p] || {}).ids || []));
      for (const p of packs) for (const id of (I.packs[p] || {}).ids || []) if (!keep.has(id)) await cache.delete(voixUrl(c.v, l, id));
      ok[k] = rest;
    }
    store('missel-voix-ok', JSON.stringify(ok)); VOIX.sel.clear(); voixRender();
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('#voixBox [data-vo-v], #voixBox [data-vo-l], #voixBox [data-vo-dl], #voixBox [data-vo-del], #voixBox [data-vo-stop]'); if (!t) return;
    if (t.dataset.voV) { voixSet({ v: t.dataset.voV }); voixRender(); }
    else if (t.dataset.voL) { voixSet({ l: t.dataset.voL }); voixRender(); }
    else if (t.dataset.voDl) voixTelecharger([...VOIX.sel].filter(p => !voixPret(p)));
    else if (t.dataset.voDel) { const ps = [...VOIX.sel]; if (confirm('Supprimer du téléphone les voix cochées ?')) voixSupprimer(ps); }
    else if (t.dataset.voStop && VOIX.busy) VOIX.busy.stop = true;
  });
  document.addEventListener('change', e => {
    const t = e.target; if (!t.closest || !t.closest('#voixBox')) return;
    if (t.dataset.voPk) { t.checked ? VOIX.sel.add(t.dataset.voPk) : VOIX.sel.delete(t.dataset.voPk); voixRender(); }
    else if (t.dataset.voAll) { for (const p of VOIX_GR[1][1]) { if (t.checked) { if (!voixPret(p)) VOIX.sel.add(p); } else VOIX.sel.delete(p); } voixRender(); }
  });
  async function lcShow(focus) {
    const el = $('#lectures'); if (!el) return;
    const d = LC.d, lang = lcLang(), want = iso(d) + lang;
    el.querySelectorAll('.of-lang button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lcL === lang));
    let r = null; try { r = Calendar1962.computeDay(d); el.style.setProperty('--of-c', 'var(--lit-' + (r.color || 'blanc') + ', var(--acc))'); } catch (e) {}
    el.querySelector('.of-date').innerHTML = '<b>' + esc(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })) + '</b>' + (r ? '<span>' + esc(dayTitle(r)) + '</span>' : '');
    const box = el.querySelector('.of-in'); box.innerHTML = '<div class="of-wait"><span class="pdf-spin"></span> Préparation des lectures…</div>';
    let L = null; try { L = await lcLoad(d); } catch (e) {}
    if (want !== iso(LC.d) + lcLang()) return;
    if (!L || (!L.ep && !L.ev)) { box.innerHTML = '<p class="of-none">Les lectures de ce jour n’ont pas pu être chargées. Vérifiez la connexion.</p>'; return; }
    box.innerHTML = '<div id="lc-ep">' + lcPart('Épître', L.ep, lang, 'ep@' + iso(d)) + '</div><div id="lc-ev">' + lcPart('Évangile', L.ev, lang, 'ev@' + iso(d)) + '</div>' +
      '<div class="lc-done">' + (L.ep ? '<span>' + dnCk('ep', 'Épître lue', d) + 'J’ai lu l’épître</span>' : '') + (L.ev ? '<span>' + dnCk('ev', 'Évangile lu', d) + 'J’ai lu l’évangile</span>' : '') + '</div>' +
      '<div class="hm-row lc-more"><button class="btn" data-lc="messe">Toute la messe du jour</button><button class="btn" data-dn-open="1">Mes couronnes</button></div>';
    const body = el.querySelector('.spage-body'), t = focus === 'ev' && L.ep ? box.querySelector('#lc-ev') : null;
    body.scrollTop = 0; if (t) body.scrollTop = t.getBoundingClientRect().top - body.getBoundingClientRect().top - 8;
  }
  function lcOpen(focus, d) {
    let el = $('#lectures');
    if (!el) {
      el = document.createElement('section'); el.id = 'lectures'; el.className = 'spage of lc'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Lectures du jour'); el.hidden = true;
      el.innerHTML = '<div class="spage-head"><button class="spage-back" data-lc="close" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Lectures du jour</h2></div>' +
        '<div class="of-bar"><div class="of-day"><button data-lc="prev" aria-label="Jour précédent">‹</button><div class="of-date"></div><button data-lc="next" aria-label="Jour suivant">›</button></div>' +
        '<div class="of-lang" role="group" aria-label="Langue"><button data-lc-l="fr">Français</button><button data-lc-l="both">Français et latin</button></div></div>' +
        '<div class="spage-body"><div class="sheet-in of-in"></div></div>';
      document.body.appendChild(el);
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-lc], [data-lc-l]'); if (!b) return;
        if (b.dataset.lcL) { store('missel-lect-lang', b.dataset.lcL); lcShow(); return; }
        const a = b.dataset.lc;
        if (a === 'close') lcClose();
        else if (a === 'messe') { const d = LC.d; lcClose(); S.view = 'messe'; setSect('messe'); go(d); }
        else { const d = new Date(LC.d); d.setDate(d.getDate() + (a === 'next' ? 1 : -1)); LC.d = d; lcShow(); }
      });
      document.addEventListener('keydown', e => { if (!el.hidden && e.key === 'Escape') lcClose(); });
    }
    LC.d = d || new Date(); lcShow(focus);
    el.hidden = false; void el.offsetWidth; el.classList.add('open'); document.documentElement.classList.add('noscroll');
  }
  function lcClose() { const el = $('#lectures'); if (!el || el.hidden) return; el.classList.remove('open'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    setTimeout(() => { el.hidden = true; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 450); }
  window.lcOpen = lcOpen;
  document.addEventListener('click', e => { const b = e.target.closest('[data-lc-open]'); if (!b) return; e.preventDefault(); lcOpen(b.dataset.lcOpen); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-office-open], [data-pv-open]'); if (!b) return; e.preventDefault(); ofOpen(null, b.hasAttribute('data-pv-open') ? true : false); });
  const JOUR = 'Ma journée de prière', FAV = 'Mes favoris';
  const DAY_PLAN = [
    // « Avant la messe » : n'est plus affiché depuis le retrait des lieux de messe (Ludwig, 8 déc. 2026)
    ['messe', 'Avant la messe', '', [['actiones', 'En arrivant à l’église'], ['intention', 'Offrir la messe à une intention'], ['marie-messe', ''], ['joseph-messe', ''], ['thomasante', 'Si vous allez communier'], ['nonsum', 'Juste avant la communion']]],
    ['matin', 'Le matin', 'Au lever', [['signe', 'En se levant'], ['matin', ''], ['offrande', 'Offrir sa journée à Dieu'], ['pater', ''], ['ave', ''], ['credo', ''], ['foi', 'Actes de foi, d’espérance et de charité'], ['angele', 'À son ange gardien']]],
    ['jour', 'Au fil de la journée', 'Angélus à 6 h, à midi et à 18 h ; chapelet', [['angelus', 'À 6 h, à midi et à 18 h (Reine du ciel au temps pascal)'], ['travail', 'Avant le travail ou les études'], ['chapelet', 'Le chapelet, si possible chaque jour'], ['jesus-priere', 'À répéter dans la journée'], ['misericorde-15h', 'À 15 h, l’heure de la mort du Christ']]],
    ['repas', 'Les repas', 'Avant et après', [['benedicite', 'Avant le repas'], ['graces', 'Après le repas']]],
    ['soir', 'Le soir', 'Avant de dormir', [['examen', 'D’abord, quelques minutes'], ['contrition', 'Demander pardon'], ['soir', ''], ['subtuum', 'Se confier à la Vierge Marie'], ['nunc-dimittis', ''], ['visita', 'Au moment de s’endormir']]],
  ];
  // moment de la journée selon l'heure : matin jusqu'à 10 h, repas vers midi et vers 19 h 30, soir après 20 h 30
  function dayMoment(d = new Date()) {
    const m = d.getHours() * 60 + d.getMinutes();
    if (m < 600) return 'matin'; if (m >= 690 && m < 810) return 'repas'; if (m >= 1140 && m < 1230) return 'repas'; if (m >= 1230 || m < 240) return 'soir'; return 'jour';
  }
  // chemin de croix : pas tous les vendredis de l'année — l'usage est de le faire les vendredis de Carême
  // (dès le vendredi après les Cendres, jusqu'au temps de la Passion) et surtout le Vendredi saint
  // jours où l'on propose le chemin de croix en grand dans Prières : chaque vendredi, et tous les jours du Carême
  function vcSuggest(d = new Date()) {
    const t = vcToday(d); if (t) return t;
    let r = null; try { r = Calendar1962.computeDay(d); } catch (e) { return d.getDay() === 5 ? 'Vendredi' : ''; }
    const w = r.weekname || '', s = r.season || '';
    if (/^Quad\d/.test(w) || (w === 'Quadp3' && d.getDay() >= 3) || /Quadragesimae|Passionis/.test(s)) return 'Carême'; // du mercredi des Cendres au Samedi saint (pas la Septuagésime)
    return d.getDay() === 5 ? 'Vendredi' : '';
  }
  // Rogations (rubriques de 1960) : litanies majeures le 25 avril (le mardi suivant si c'est le jour de Pâques),
  // litanies mineures les lundi, mardi et mercredi avant l'Ascension ; on chante les litanies des saints, en procession.
  function rogToday(d = new Date()) {
    const y = d.getFullYear(), e = easterOf(y), j = new Date(y, d.getMonth(), d.getDate()), dfe = Math.round((j - e) / 864e5);
    const m25 = new Date(y, 3, 25), maj = +m25 === +e ? new Date(y, 3, 27) : m25;
    if (+j === +maj) return 'majeures';
    if (dfe >= 36 && dfe <= 38) return 'mineures';
    return '';
  }
  function vcToday(d = new Date()) {
    if (d.getDay() !== 5) return '';
    let r = null; try { r = Calendar1962.computeDay(d); } catch (e) { return ''; }
    const w = r.weekname || '', s = r.season || '';
    if (/^Quad6/.test(w) || /Passione et Morte/.test(r.title || '')) return 'Vendredi saint';
    if (w === 'Quadp3' || /Quadragesimae|Passionis/.test(s)) return 'Vendredi de Carême';
    return '';
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-vc-open], [data-home-vc], [data-home-jour]'); if (!b) return;
    if (b.dataset.vcOpen || b.dataset.homeVc) { vxOpen(); return; }
    if (b.dataset.homeJour) { setSect('prieres'); setTimeout(() => setLibCat(JOUR), 60); }
  });
  function libItems(kind, data) {
    const items = [];
    if (kind === 'prieres') {
      for (const g of data) for (const it of g.items)
        items.push({ key: it.k, grp: g.sec, mom: g.mom || PR_MOM[g.sec] || 'maison', title: pick(it.t), sub: it.lt || '', now: (Array.isArray(it.days) && it.days.includes(new Date().getDay())) || (Array.isArray(it.hr) && new Date().getHours() >= it.hr[0] && new Date().getHours() <= it.hr[1]), text: flat(pick(it.tr)) + ' ' + flat(it.la), html: () => prayerHTML(it) });
      return items;
    }
    const now = chantSeasons(S.date || new Date());
    const badge = it => it.season && now.has(it.season) ? '<span class="nowtag">En ce moment</span>' : '';
    for (const it of mcLoad())
      items.push({ key: 'mc-' + it.id, grp: 'Mes cantiques', title: it.t, sub: it.when || '', text: flat(it.r) + ' ' + flat(it.c), html: () => cantHTML(it, true) });
    for (const g of data) for (const it of g.items) {
      const b = badge(it);
      if (it.kind === 'greg') items.push({ key: it.k, grp: g.sec, title: it.lt, sub: it.t + ' · ' + it.when, now: !!b, text: flat(it.la) + ' ' + flat(it.fr), html: () => gregHTML(it, b) });
      else items.push({ key: it.k, grp: g.sec, title: it.t, sub: it.when, now: !!b, text: flat(it.r) + ' ' + flat(it.c), html: () => cantHTML(it, false, b) });
    }
    return items;
  }
  const LIB_MOM = [['messe', 'Pendant la messe'], ['apres', 'Après la messe'], ['maison', 'Chez soi et hors de la messe']];
  async function showLib(kind) {
    const isCh = kind === 'chants';
    if (!$('#view').querySelector('.librow, .libback')) $('#view').innerHTML = '<div class="loading">Chargement…</div>';
    let data;
    try {
      data = await (isCh ? (S.chantLib || (S.chantLib = getJSON('data/chants_lib.json'))) : (S.prieres || (S.prieres = getJSON('data/prieres.json'))));
      if (isCh && !S.polyData) S.polyData = await getJSON('data/poly.json').catch(() => ({}));
    }
    catch (e) { if (isCh) S.chantLib = null; else S.prieres = null; $('#view').innerHTML = '<div class="err">Le contenu n’a pas pu être chargé.</div>'; return; }
    if (S.sect !== kind) return;
    const items = libItems(kind, data);
    const sel = items.find(x => x.key === S.libSel[kind]);
    { // catégories pour le menu déroulant (Ludwig, 8 déc. 2026)
      const cs = []; for (const x of items) if (!cs.includes(x.grp)) cs.push(x.grp);
      if (isCh && !cs.includes('Mes cantiques')) cs.unshift('Mes cantiques');
      const n = c => items.filter(x => x.grp === c).length; let L;
      if (isCh) L = cs.map(c => ({ c, n: n(c) }));
      else { L = [{ c: JOUR }]; const done = new Set();
        LIB_MOM.forEach(([m, t]) => cs.filter(c => !done.has(c) && items.some(x => x.grp === c && x.mom === m)).forEach((c, i) => { done.add(c); L.push({ c, n: n(c), h: i ? '' : t }); }));
        cs.filter(c => !done.has(c)).forEach((c, i) => L.push({ c, n: n(c), h: i ? '' : 'Autres' })); }
      // « Mes favoris » tout en haut du menu (Ludwig, 7 déc. 2026)
      L.unshift({ c: FAV, n: libFav(kind).filter(k => items.some(x => x.key === k)).length });
      S.libCats = S.libCats || {}; S.libCats[kind] = L; S.libItems = S.libItems || {}; S.libItems[kind] = items; }
    Player.stop();
    $('#qn').textContent = ''; $('#qPrev').hidden = $('#qNext').hidden = true;
    let h;
    const q0 = ($('#q').value || '').trim();
    document.body.classList.toggle('lib-list', !sel);
    if (sel) {
      // un seul texte, avec retour à la liste
      const showTg = !isCh || sel.html().includes('chfr');
      document.body.classList.toggle('no-score', !/class="(chant|poly)\b/.test(sel.html()));
      h = '<button class="libback" data-lib-back="1">‹ ' + (S.libFrom && S.libFrom.lib === kind ? 'Aujourd’hui' : S.libCat[kind] && !q0 ? esc(S.libCat[kind]) : (isCh ? 'Tous les chants' : 'Toutes les prières')) + '</button>' + sel.html();
      // prières de la même rubrique : on passe de l'une à l'autre comme dans un jeu de cartes (glisser haut / bas, flèches)
      if (!isCh) { const sib = favSib(kind, items, sel), k = sib.indexOf(sel); S.prSib = sib.map(x => x.key);
      }   // plus de flèches ni de « 1 / 16 » sous la carte de prière (demande de Ludwig : la carte reste fixe)
      const chCd = isCh && mcOn();
      if (isCh) { S.chSib = favSib(kind, items, sel).map(x => x.key); const k = S.chSib.indexOf(sel.key);
      }
      { const sb = $('#chScBtn'); if (sb) { sb.disabled = chCd; sb.title = chCd ? 'Partitions : au dos de la carte' : 'Partitions'; } }
      $('#view').innerHTML = h;
      if (chCd) chCard();
      { const fx = mcOn() && document.querySelectorAll('#view .pcard').length === 1; pcFix(fx);
        // en-tête au style du bréviaire : « ‹ Retour » à gauche, la rubrique au milieu
        const bk = document.querySelector('#view > .libback'); if (fx && bk) { const hd = document.createElement('div'); hd.className = 'spage-head pc-head';
          hd.innerHTML = '<button class="spage-back" data-lib-back="1" aria-label="Retour"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2></h2>';
          hd.querySelector('h2').textContent = bk.textContent.replace(/^‹\s*/, ''); bk.replaceWith(hd);
          // plein écran de la carte (Ludwig, 7 déc. 2026), comme le bréviaire et la neuvaine : bouton aux quatre coins, bouton rond pour revenir
          cfsAdd(document.querySelector('#view .pcard'), 'pc');
          // flèches ‹ › sur la carte pour passer à la prière (au chant) d'à côté, comme à la messe (Ludwig, 6 déc. 2026)
          { const L = (isCh ? S.chSib : S.prSib) || [], k = L.indexOf(sel.key), all = S.libItems && S.libItems[kind] || [], nx = all.find(x => x.key === L[k + 1]), pc = document.querySelector('#view .pcard');
            if (pc && L.length > 1 && k >= 0) { pc.classList.add('has-pcfoot'); pc.insertAdjacentHTML('beforeend', '<div class="dk-foot pc-foot"><button class="dk-arr" data-prgo="-1" aria-label="' + (isCh ? 'Chant précédent' : 'Prière précédente') + '"' + (k === 0 ? ' disabled' : '') + '>‹</button><span class="dk-n">' + (nx ? 'Ensuite : ' + esc(nx.title) : (k + 1) + ' / ' + L.length) + '</span><button class="dk-arr" data-prgo="1" aria-label="' + (isCh ? 'Chant suivant' : 'Prière suivante') + '"' + (nx ? '' : ' disabled') + '>›</button></div>'); } } }
        // bougie « J'ai prié » sur la carte de prière : on l'allume, « Deo gratias », une couronne (Ludwig, 6 déc. 2026)
        { const pc = document.querySelector('#view .pcard'); if (fx && pc && S.sect === 'prieres' && sel && sel.key) { const dk = 'prieres|' + sel.key, on = dnHas(dk);
          if (!pc.querySelector(':scope > .pc-foot')) { pc.classList.add('has-pcfoot'); pc.insertAdjacentHTML('beforeend', '<div class="dk-foot pc-foot"><span class="dk-n"></span></div>'); }
          const f = pc.querySelector(':scope > .pc-foot'), nx = f.querySelector('[data-prgo="1"]'); pc.classList.add('has-candle');
          const cb = '<button type="button" class="pr-candle' + (on ? ' on' : '') + '" data-done="' + esc(dk) + '" data-dg-k="Prière faite" data-dg-s="' + esc('« ' + sel.title + ' »') + '" aria-pressed="' + on + '" aria-label="J’ai prié' + (on ? ' : fait' : ' : à faire') + '"><svg viewBox="0 0 20 28" aria-hidden="true"><path class="cd-fl" d="M10 1.5c2.6 3 3.6 5.2 3.6 7a3.6 3.6 0 0 1-7.2 0c0-1.8 1-4 3.6-7z"/><path class="cd-wk" d="M10 10.5v3"/><rect class="cd-bd" x="5.5" y="13.5" width="9" height="13" rx="1.6"/></svg><span class="cd-off">J’ai prié</span><span class="cd-on">Deo gratias</span></button>';
          if (nx) nx.insertAdjacentHTML('beforebegin', cb); else f.insertAdjacentHTML('beforeend', cb); } }
        if (!fx) pcFull(false); }
      // indulgence de la prière, en bas du recto (ou de la page)
      { const key = S.libSel.prieres; if (S.sect === 'prieres' && key && IND[key]) { const fr = document.querySelector('#view .pcard .pc-fr'), hint = fr && fr.querySelector('.pc-hint');
          if (hint) hint.insertAdjacentHTML('beforebegin', indHTML(key)); else if (fr) fr.insertAdjacentHTML('beforeend', indHTML(key)); else { const sec = document.querySelector('#view section'); if (sec) sec.insertAdjacentHTML('beforeend', indHTML(key)); } } }
      // étoile : mettre la prière ou le chant en favori (Ludwig, 7 déc. 2026)
      { const kd = S.sect, key = S.libSel[kd]; if (key && (kd === 'prieres' || kd === 'chants')) { const on = libFav(kd).includes(key), st = document.createElement('button');
          st.type = 'button'; st.className = 'libstar' + (on ? ' on' : ''); st.dataset.libFav = key; st.setAttribute('aria-pressed', String(on)); st.setAttribute('aria-label', on ? 'Retirer des favoris' : 'Ajouter aux favoris');
          st.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>';
          const hd = document.querySelector('#view .pc-head .pc-tools') || document.querySelector('#view .pc-head'), bk = document.querySelector('#view > .libback'); if (hd) hd.prepend(st); else if (bk) bk.after(st); } }
      afterView();
      setHeadH();
      pcDeal(S.prDir === 'down' ? 'down' : S.prDir ? 'dk' : true); S.prDir = 0;
      return;
    }
    // sans recherche : les catégories (quelques boutons) ; dans une catégorie : ses titres ; avec recherche : les résultats
    const q = normQ(($('#q').value || '').trim());
    const cat = S.libCat[kind];
    const rows = list => '<div class="liblist">' + list.map((x, n) => '<button class="librow" style="--i:' + Math.min(n, 10) + '" data-lib-open="' + esc(x.key) + '"><span class="lt">' + esc(x.title) + (x.now ? '<span class="nowtag">En ce moment</span>' : '') + '</span>' + (x.sub ? '<span class="ls">' + esc(x.sub) + '</span>' : '') + '</button>').join('') + '</div>';
    h = '';
    if (q) {
      const shown = items.filter(x => normQ(x.title + ' ' + x.sub).includes(q)).concat(items.filter(x => !normQ(x.title + ' ' + x.sub).includes(q) && normQ(x.text).includes(q)));
      $('#qn').textContent = shown.length + (shown.length > 1 ? ' résultats' : ' résultat');
      h = shown.length ? rows(shown) : '<p class="libempty">Aucun résultat pour « ' + esc($('#q').value.trim()) + ' ».</p>';
    } else if (cat === JOUR && !isCh) {
      // la journée d'un catholique : chaque moment avec ses prières, dans l'ordre
      const by = k => items.find(x => x.key === k);
      h = '<button class="libback" data-lib-cat="">‹ Toutes les prières</button><h2 class="libgrp">' + JOUR + '</h2>' +
        '<p class="libnote">Les prières que fait chaque jour un catholique. Le moment de la journée est signalé.</p>' +
        // le moment présent en premier, puis les autres dans l'ordre de la journée
        DAY_PLAN.filter(p => p[0] !== 'messe').sort((a, b) => (b[0] === dayMoment()) - (a[0] === dayMoment())).map(([id, t, sub, keys]) => { const list = keys.map(([k, hint]) => { const x = by(k); return x ? Object.assign({}, x, { sub: hint || x.sub }) : null; }).filter(Boolean);
          return '<section class="libday' + (id === dayMoment() ? ' now' : '') + '"><h3 class="libgrp libday-h">' + t + (id === dayMoment() ? '<span class="nowtag">Maintenant</span>' : '') + '<small>' + sub + '</small></h3>' + rows(list) + '</section>'; }).join('');
    } else if (cat === FAV) {
      const list = libFav(kind).map(k => items.find(x => x.key === k)).filter(Boolean);
      h = '<button class="libback" data-lib-cat="">‹ ' + (isCh ? 'Tous les chants' : 'Toutes les prières') + '</button><h2 class="libgrp">' + FAV + '</h2>' +
        (list.length ? '<p class="libnote">Le dernier ajouté est en premier. Pour en retirer un, ouvrez-le et touchez l’étoile.</p>' + rows(list)
          : '<p class="libempty">Aucun favori pour l’instant. Ouvrez ' + (isCh ? 'un chant' : 'une prière') + ' et touchez l’étoile en haut : ' + (isCh ? 'il' : 'elle') + ' apparaîtra ici.</p>');
    } else if (cat) {
      const list = items.filter(x => x.grp === cat);
      h = '<button class="libback" data-lib-cat="">‹ ' + (isCh ? 'Tous les chants' : 'Toutes les prières') + '</button><h2 class="libgrp">' + esc(cat) + '</h2>' +
        (cat === 'Mes cantiques' ? '<button class="mcadd" data-mc-add="1">+ Ajouter un cantique</button>' : '') +
        (list.length ? rows(list) : '<p class="libempty">Aucun cantique ajouté pour l’instant.</p>');
    } else {
      const now = items.filter(x => x.now);
      // onglet « Prier » : Prières et Chants côte à côte (15 déc. 2026)
      h += '<div class="seg2" role="tablist" aria-label="Prier"><button role="tab" data-sect-go="prieres" aria-selected="' + !isCh + '">Prières</button><button role="tab" data-sect-go="chants" aria-selected="' + isCh + '">Chants</button></div>';
      // la neuvaine du moment, à côté du chapelet du moment (Ludwig, 6 déc. 2026) : celle qu'on a commencée, sinon celle dont c'est la période
      let nvB = '';
      if (!isCh) { try { const act = nvActive(), seen = new Set();
        act.forEach(([n, , j]) => { seen.add(n.k); nvB += '<button style="--i:' + (now.length + seen.size) + '" data-nv-open="' + n.k + '">' + esc(n.t) + ' · jour ' + j + '</button>'; });
        nvMoment().forEach(([n, j]) => { if (seen.has(n.k)) return; seen.add(n.k); nvB += '<button style="--i:' + (now.length + seen.size) + '" data-nv-open="' + n.k + '">' + esc(n.t) + ' · jour ' + j + '</button>'; }); } catch (e) {} }
      // le vendredi, jour de la Passion : le chemin de croix aussi (Ludwig, 6 déc. 2026)
      if (!isCh && new Date().getDay() === 5) nvB += '<button style="--i:' + (now.length + 6) + '" data-vc-open="1">Le chemin de croix</button>';
      // les favoris : seulement dans le menu déroulant, plus sur la page (Ludwig, 7 déc. 2026)
      if (now.length || nvB) h += '<h2 class="libgrp">En ce moment</h2><div class="libnow">' + now.map((x, n) => '<button style="--i:' + n + '" data-lib-open="' + esc(x.key) + '">' + esc(x.title) + '</button>').join('') + nvB + '</div>';
      const cats = [];
      for (const x of items) if (!cats.includes(x.grp)) cats.push(x.grp);
      if (isCh && !cats.includes('Mes cantiques')) cats.unshift('Mes cantiques');
      const catBtn = (c, ci) => '<button class="libcat" style="--i:' + (ci + 2) + '" data-lib-cat="' + esc(c) + '"><span>' + esc(c) + ' <b>' + items.filter(x => x.grp === c).length + '</b></span></button>';
      if (isCh) { /* « Apprendre à lire le grégorien » : dans l'onglet Apprendre (15 déc. 2026) */ }  // l'exercice du jour est dans « Apprendre à lire le grégorien », plus sur l'accueil des Chants (Ludwig, 7 déc. 2026)
      // les catégories ne sont plus des boutons : elles sont dans le menu déroulant en haut (Ludwig, 8 déc. 2026)
      else {
        // en tête : la journée de prière ; le chapelet et le chemin de croix sont en haut de l'écran (bulles) — demande de Ludwig.
        // Le chemin de croix garde en plus sa grande carte les jours où l'Église le recommande : le vendredi et pendant le Carême.
        const vcNow = vcSuggest();
        // refonte du 14 déc. 2026 : deux listes groupées avec icônes (comme les Réglages) ;
        // le chapelet et le chemin de croix sont des rangées nommées au lieu de deux icônes sans texte en haut.
        h += '<h2 class="libgrp">Prier</h2><div class="libfeat">' +
          '<button class="libfeat-jour" data-lib-cat="' + JOUR + '"><b>Ma journée de prière</b><span>Matin, Angélus, repas, soir et examen de conscience</span></button>' +
          '<button data-ro-open="1"><b>Le chapelet</b><span>' + 'Aujourd’hui, les mystères ' + roDaySet() + '</span></button>' +
          // le jour où il est proposé : un sous-titre comme les autres rangées, avec un point de couleur liturgique (avant : grosse étiquette .nowtag, 18 déc. 2026)
          '<button data-vc-open="1"><b>Le chemin de croix</b><span' + (vcNow ? ' class="lr-now">' + ({ 'Vendredi': 'Aujourd’hui, vendredi', 'Carême': 'Pendant le Carême', 'Vendredi saint': 'Aujourd’hui, Vendredi saint', 'Vendredi de Carême': 'Aujourd’hui, vendredi de Carême' }[vcNow] || vcNow) : '>Les 14 stations, une par écran') + '</span></button>' +
          '<button data-nv-open="1"><b>Neuvaines</b><span>Neuf jours de prière avant les grandes fêtes</span></button>' +
          // un seul bouton « Bréviaire » (demande de Ludwig) : l'office du jour et le Petit Office de la Vierge, au choix en haut de la page
          '<button data-office-open="1"><b>Bréviaire</b><span>Office du jour et Petit Office de la Vierge</span></button>' +
                    // « Mon carnet » et les notes de sermons sont dans l'onglet Moi (15 déc. 2026)
          '</div>';
        // trois grands moments : pendant la messe, après la messe, chez soi (choix de Ludwig)
      }
      // (plus de bulle « Toutes les catégories sont dans le menu Catégories » : retirée à la demande de Ludwig, 6 déc. 2026)
    }
    pcFix(false);
    $('#view').innerHTML = h;
    afterView();
    setHeadH();
  }
  // ouverture animée depuis la bulle touchée (catégories, prières, chants, chapelet, chemin de croix)
  let OPEN_AT = null;
  document.addEventListener('pointerdown', e => { const b = e.target.closest('.libcat, .librow, .libfeat button, .libnow button, .hm-row button, [data-ro-open], [data-vc-open], .libback'); if (!b) { OPEN_AT = null; return; } const cs = getComputedStyle(b);
    OPEN_AT = { r: b.getBoundingClientRect(), back: b.classList.contains('libback'), t: Date.now(), bg: { backgroundColor: cs.backgroundColor, backgroundImage: cs.backgroundImage, border: cs.border, boxShadow: cs.boxShadow, rad: parseFloat(cs.borderTopLeftRadius) || 16 } }; }, true);
  // la nouvelle page sort de la bulle touchée et grandit jusqu'à sa taille (le fond d'écran reste visible)
  const BUBBLE_SEL = '.hm-row button, .hm-go, .hm-list button, .libcat, .librow, .libfeat button, .libnow button, [data-ro-open], [data-vc-open], .today-card .hm-go';
  document.addEventListener('click', e => {
    const b = e.target.closest(BUBBLE_SEL); if (!b || b.closest('.tour, .rosary')) return;
    // une fois la nouvelle page dessinée : chapelet / chemin de croix s'ils s'ouvrent, sinon la page
    setTimeout(() => { const ov = ['#rosary', '#viacrucis'].map(s => $(s)).find(x => x && !x.hidden); openFrom(ov || $('#view')); }, 90);
  }, true);
  // ouverture « à la manière d'iOS » : la nouvelle page s'ouvre depuis la bulle touchée — la fenêtre part du cadre de la bulle
  // (coins arrondis) et s'agrandit jusqu'à l'écran avec un léger ressort ; le contenu grossit un peu en même temps ; le fond reste visible
  // chapelet et chemin de croix : la page descend du haut de l'écran et y remonte en se fermant (demande de Ludwig, 6 déc. 2026)
  const slideCalm = () => document.body.classList.contains('eco') || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function slideIn(el) { OPEN_AT = null; if (el._sl) { el._sl.cancel(); el._sl = null; } if (slideCalm() || !el.animate) return;
    el.animate([{ transform: 'translateY(-105%)' }, { transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.32,.72,0,1)' }); }
  function slideOut(el) { if (slideCalm() || !el.animate) { el.hidden = true; return; }
    const a = el._sl = el.animate([{ transform: 'none' }, { transform: 'translateY(-105%)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = () => { if (el._sl !== a) return; el._sl = null; el.hidden = true; a.cancel(); }; }
  function openFrom(el) {
    if (!el || !OPEN_AT || Date.now() - OPEN_AT.t > 1500 || document.body.classList.contains('eco') || matchMedia('(prefers-reduced-motion: reduce)').matches) { OPEN_AT = null; return; }
    const r = OPEN_AT.r, back = OPEN_AT.back, OPEN_AT_BG = OPEN_AT.bg; OPEN_AT = null;
    if (back) { el.classList.remove('open-back'); void el.offsetWidth; el.classList.add('open-back'); return; }
    if (!el.animate) return;
    // la page s'ouvre DEPUIS la bulle touchée (demande de Ludwig) : la bulle grandit jusqu'à remplir l'écran,
    // et le texte de la nouvelle page, d'abord écrit en tout petit au centre de la bulle, grandit avec elle
    const e = el.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, bg = OPEN_AT_BG;
    if (!e.width || !r.width) return;
    const ease = 'cubic-bezier(.32,.72,0,1)', D = 600;
    const vis0 = Math.max(0, e.top), visH = Math.max(1, Math.min(e.bottom, vh) - vis0);
    const s = Math.max(.12, Math.min(.5, r.height * 2.2 / visH, r.width / e.width));
    // point de la page placé au centre de la bulle : le centre de la partie visible
    const ox = vw / 2 - e.left, oy = vis0 + visH / 2 - e.top;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const tx = cx - (e.left + ox), ty = cy - (e.top + oy);
    const vb = Math.max(0, e.height - (vh - e.top));
    // la bulle elle-même (même fond que la bulle touchée), derrière le texte
    const g = document.createElement('div'); g.className = 'open-bubble'; g.setAttribute('aria-hidden', 'true');
    if (bg) Object.assign(g.style, { backgroundColor: bg.backgroundColor, backgroundImage: bg.backgroundImage, border: bg.border, boxShadow: bg.boxShadow });
    el.parentNode.insertBefore(g, el);
    const R0 = bg ? bg.rad : 18;
    g.animate([
      { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: R0 + 'px', opacity: 1 },
      { left: '0px', top: '0px', width: vw + 'px', height: vh + 'px', borderRadius: '0px', opacity: 1, offset: .7 },
      { left: '0px', top: '0px', width: vw + 'px', height: vh + 'px', borderRadius: '0px', opacity: 0 },
    ], { duration: D, easing: ease, fill: 'forwards' }).onfinish = () => g.remove();
    el.animate([
      { transformOrigin: `${ox}px ${oy}px`, transform: `translate(${tx}px, ${ty}px) scale(${s})`, clipPath: `inset(${Math.max(0, oy - r.height / 2 / s)}px ${Math.max(0, ox - r.width / 2 / s)}px ${Math.max(0, e.height - oy - r.height / 2 / s)}px ${Math.max(0, ox - r.width / 2 / s)}px round ${R0 / s}px)`, opacity: .9 },
      { transformOrigin: `${ox}px ${oy}px`, transform: 'translate(0px, 0px) scale(1)', clipPath: `inset(0px 0px ${vb}px 0px round 0px)`, opacity: 1, offset: .999 },
      { transformOrigin: `${ox}px ${oy}px`, transform: 'none', clipPath: 'none', opacity: 1 },
    ], { duration: D, easing: ease });
  }
  // ouverte depuis « Aujourd'hui » (mon programme du jour…) : « Retour » ramène à Aujourd'hui, au même endroit (demande de Ludwig, 5 déc. 2026)
  // prières : plus de « bulle » qui s'ouvre (Ludwig trouvait ça bizarre) : l'écran glisse de haut en bas, comme les autres pages
  // indulgences attachées aux prières (Ludwig, 7 déc. 2026), d'après le Manuel des indulgences (Enchiridion indulgentiarum, 4e éd., 1999)
  const IND_P = ['Indulgence partielle', 'Pour la personne en état de grâce, qui récite la prière avec un cœur contrit.'];
  const IND = { foi: IND_P, esperance: IND_P, charite: IND_P, contrition: IND_P, spirituelle: IND_P, anima: IND_P, signe: IND_P, credo: IND_P,
    magnificat: IND_P, angelus: IND_P, reginacaeli: IND_P, memorare: IND_P, subtuum: IND_P, 'salveregina-pr': IND_P, avemaris: IND_P, angele: IND_P,
    'lit-lorette': IND_P, 'lit-joseph': IND_P, 'lit-sacrecoeur': IND_P, 'lit-nomjesus': IND_P, 'lit-saints': IND_P,
    enego: ['Indulgence plénière les vendredis de Carême', 'Récitée après la communion devant une image du Christ crucifié ; les autres jours, indulgence partielle.'],
    tedeum: ['Indulgence partielle', 'Indulgence plénière quand il est récité publiquement le 31 décembre, en action de grâces pour l’année écoulée.'],
    requiem: ['Indulgence partielle', 'Applicable seulement aux défunts. Du 1er au 8 novembre, visiter un cimetière en priant pour les défunts donne une indulgence plénière pour eux.'],
    chapelet: ['Indulgence plénière', 'Chapelet récité dans une église ou un oratoire, en famille, en communauté ou en association : cinq dizaines sans interruption, en méditant les mystères. Ailleurs, indulgence partielle.'],
    cheminacroix: ['Indulgence plénière', 'Chemin de croix fait devant des stations légitimement érigées, en passant de l’une à l’autre et en méditant la Passion.'] };
  function indHTML(k) { const x = IND[k]; if (!x) return ''; return '<details class="pr-ind"><summary>' + esc(x[0]) + '</summary><p>' + esc(x[1]) + '</p>' + (/plénière/.test(x[0] + x[1]) ? '<p class="ind-h">Conditions de l’indulgence plénière :</p><ul>' + IND_COND.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul><p>Une seule indulgence plénière par jour.</p>' : '') + '<p class="pr-ind-src">D’après le Manuel des indulgences (1999).</p></details>'; }
  // favoris des prières et des chants : gardés sur le téléphone (missel-libfav)
  // en parcourant ses favoris, on glisse d'un favori à l'autre
  function favSib(kd, items, sel) { if (S.libCat[kd] === FAV) { const f = libFav(kd).map(k => items.find(x => x.key === k)).filter(Boolean); if (f.includes(sel)) return f; } return items.filter(x => x.grp === sel.grp); }
  function libFav(kd) { try { const o = JSON.parse(store('missel-libfav') || '{}'); return Array.isArray(o[kd]) ? o[kd] : []; } catch (e) { return []; } }
  document.addEventListener('click', e => { const b = e.target.closest('[data-lib-fav]'); if (!b) return; e.stopPropagation();
    let o = {}; try { o = JSON.parse(store('missel-libfav') || '{}') || {}; } catch (x) {} const kd = S.sect, k = b.dataset.libFav, L = Array.isArray(o[kd]) ? o[kd] : [];
    const on = !L.includes(k); o[kd] = on ? [k, ...L] : L.filter(x => x !== k); store('missel-libfav', JSON.stringify(o));
    b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-label', on ? 'Retirer des favoris' : 'Ajouter aux favoris');
    if (!document.body.classList.contains('eco') && b.animate) b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 320, easing: 'ease-out' });
    toast(on ? 'Ajouté à vos favoris' : 'Retiré de vos favoris'); });
  function openLib(key, from) { S.libFrom = from ? { sect: from, lib: S.sect } : null; S.libSel[S.sect] = key; window.scrollTo(0, 0); Head.show();
    if (S.sect === 'prieres') { OPEN_AT = null; S.prDir = 'down'; Promise.resolve(showLib(S.sect)); return; }
    Promise.resolve(showLib(S.sect)).then(() => openFrom($('#view'))); }
  function setLibCat(c) { S.libCat[S.sect] = c || null; S.libSel[S.sect] = null; window.scrollTo(0, 0); Head.show();
    if (S.sect === 'prieres') { OPEN_AT = null; Promise.resolve(showLib(S.sect)).then(pgDown); return; }
    Promise.resolve(showLib(S.sect)).then(() => openFrom($('#view'))); }
  function backLib() { if (S.libFrom && S.libFrom.lib === S.sect) { const f = S.libFrom; S.libFrom = null; S.libSel[S.sect] = null; setSect(f.sect); return; }
    S.libSel[S.sect] = null; window.scrollTo(0, 0); Head.show(); Promise.resolve(showLib(S.sect)).then(() => openFrom($('#view'))); }

  // ------------------------------------------------------------------ « Mes cantiques » : gardés seulement sur ce téléphone (localStorage)
  const MC_KEY = 'missel-mescantiques';
  function mcLoad() { try { const v = JSON.parse(store(MC_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function mcSave(list) { store(MC_KEY, JSON.stringify(list)); return store(MC_KEY) === JSON.stringify(list); }
  const mcLines = t => t.split('\n').map(l => l.trim()).filter(Boolean);
  function openMc(id) {
    const it = id ? mcLoad().find(x => x.id === id) : null;
    S.mcEdit = it ? it.id : null;
    $('#mcTtl').textContent = it ? 'Modifier le cantique' : 'Nouveau cantique';
    $('#mcT').value = it ? it.t : '';
    $('#mcW').value = it ? (it.when || '') : '';
    $('#mcR').value = it && it.r ? it.r.join('\n') : '';
    $('#mcC').value = it ? it.c.map(v => v.join('\n')).join('\n\n') : '';
    S.mcPh = it && it.ph ? it.ph.slice() : []; S.mcPhNew = {}; mcPhList();
    const d = $('#mcDlg'); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  function closeMc() { const d = $('#mcDlg'); if (d.close) d.close(); else d.removeAttribute('open'); }
  // « ‹ Retour » des pages de saisie : glisse vers la droite puis ferme
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-dlg-back]'); if (!b) return; const d = b.closest('dialog'); if (!d) return;
    if (document.body.classList.contains('eco')) { d.close(); return; } d.classList.add('out'); setTimeout(() => { d.classList.remove('out'); if (d.open) d.close(); }, 290); });
  $('#mcForm').addEventListener('submit', async e => {
    e.preventDefault();
    const t = $('#mcT').value.trim();
    const c = $('#mcC').value.replace(/\r/g, '').split(/\n\s*\n/).map(mcLines).filter(v => v.length);
    if (!t) return;
    if (!c.length && !S.mcPh.length) { alert('Ajoutez les couplets, ou au moins une photo de la partition.'); return; }
    const list = mcLoad(), old = list.find(x => x.id === S.mcEdit);
    const it = { id: S.mcEdit || Date.now().toString(36), t, when: $('#mcW').value.trim(), r: mcLines($('#mcR').value), c };
    if (S.mcPh.length) it.ph = S.mcPh.slice();
    // photos : d'abord enregistrées dans le téléphone, puis on oublie celles qu'on a retirées
    try { for (const k of S.mcPh) if (S.mcPhNew[k]) await phPut(k, S.mcPhNew[k]); } catch (err) { alert('Les photos n’ont pas pu être enregistrées sur ce téléphone (mémoire pleine ?).'); return; }
    if (old && old.ph) old.ph.filter(k => !S.mcPh.includes(k)).forEach(k => phDel(k));
    const i = list.findIndex(x => x.id === it.id);
    if (i >= 0) list[i] = it; else list.unshift(it);
    if (!mcSave(list)) { alert('Le cantique n’a pas pu être enregistré sur ce téléphone (stockage bloqué ou plein).'); return; }
    closeMc();
    S.libSel.chants = 'mc-' + it.id; S.libCat.chants = 'Mes cantiques'; window.scrollTo(0, 0); showChants();
  });
  function mcDelete(id) {
    const list = mcLoad(), it = list.find(x => x.id === id);
    if (!it || !confirm('Supprimer « ' + it.t + ' » de ce téléphone ?')) return;
    mcSave(list.filter(x => x.id !== id)); (it.ph || []).forEach(k => phDel(k));
    S.libSel.chants = null; S.libCat.chants = 'Mes cantiques'; window.scrollTo(0, 0); showChants();
  }

  // ------------------------------------------------------------------ photos de partition dans « Mes cantiques » (Ludwig, 8 déc. 2026)
  // La photo reste dans le téléphone (IndexedDB), réduite à 1800 px et en JPEG pour prendre peu de place. Elle s'affiche au dos de la carte du cantique.
  const PH = { db: null, url: {} };
  function phDB() { if (PH.db) return PH.db; PH.db = new Promise((ok, ko) => { const r = indexedDB.open('missel-photos', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('p'); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); return PH.db; }
  const phTx = (mode, f) => phDB().then(db => new Promise((ok, ko) => { const t = db.transaction('p', mode), st = t.objectStore('p'), r = f(st); t.oncomplete = () => ok(r && r.result); t.onerror = () => ko(t.error); }));
  const phPut = (k, blob) => phTx('readwrite', st => st.put(blob, k));
  const phGet = k => phTx('readonly', st => st.get(k));
  const phDel = k => phTx('readwrite', st => st.delete(k)).catch(() => {});
  const phAll = () => phDB().then(db => new Promise((ok, ko) => { const o = {}, r = db.transaction('p').objectStore('p').openCursor(); r.onsuccess = () => { const c = r.result; if (!c) return ok(o); o[c.key] = c.value; c.continue(); }; r.onerror = () => ko(r.error); }));
  function phShrink(file) { return new Promise((ok, ko) => { const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const k = Math.min(1, 1800 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas');
      cv.width = Math.round(im.naturalWidth * k); cv.height = Math.round(im.naturalHeight * k); const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
      URL.revokeObjectURL(u); cv.toBlob(b => b ? ok(b) : ko(new Error('photo')), 'image/jpeg', 0.82); };
    im.onerror = () => { URL.revokeObjectURL(u); ko(new Error('photo')); }; im.src = u; }); }
  async function phSrc(k) { if (PH.url[k]) return PH.url[k]; const b = (S.mcPhNew && S.mcPhNew[k]) || await phGet(k).catch(() => null); if (!b) return ''; return (PH.url[k] = URL.createObjectURL(b)); }
  function phFill(root) { (root || document).querySelectorAll('img[data-mcph]:not([src])').forEach(async im => { const u = await phSrc(im.dataset.mcph); if (u) im.src = u; else im.closest('.mcph-one') && im.closest('.mcph-one').classList.add('mcph-miss'); }); }
  new MutationObserver(() => phFill()).observe(document.body, { childList: true, subtree: true });
  function mcPhHTML(it) {
    if (!it.ph || !it.ph.length) return '';
    return '<div class="chant-wrap mcph">' + it.ph.map((k, i) => '<figure class="mcph-one"><img data-mcph="' + esc(k) + '" alt="Partition : ' + esc(it.t) + (it.ph.length > 1 ? ', page ' + (i + 1) : '') + '">' +
      '<button class="mcph-zoom" data-mcph-zoom="' + esc(k) + '" aria-label="Agrandir la partition"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M7 2a5 5 0 1 0 0 10A5 5 0 0 0 7 2zm3.6 8.6L14 14M7 5v4M5 7h4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>' +
      '<p class="mcph-missp">Photo introuvable sur ce téléphone</p></figure>').join('') + '</div>';
  }
  // liste des photos dans le formulaire
  function mcPhList() { const box = $('#mcPhL'); if (!box) return;
    box.innerHTML = S.mcPh.map((k, i) => '<span class="mcph-th"><img data-mcph="' + esc(k) + '" alt="Page ' + (i + 1) + '"><button type="button" data-mcph-rm="' + esc(k) + '" aria-label="Retirer la page ' + (i + 1) + '">×</button></span>').join('');
    phFill(box); }
  $('#mcPhIn').addEventListener('change', async e => { const fs = [...(e.target.files || [])]; e.target.value = ''; if (!fs.length) return;
    const st = $('#mcPhSt'); st.textContent = 'Préparation de ' + (fs.length > 1 ? 'des photos' : 'la photo') + '…';
    for (const f of fs) { try { const b = await phShrink(f), k = 'ph-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); S.mcPhNew[k] = b; S.mcPh.push(k); } catch (err) { alert('Cette image n’a pas pu être lue.'); } }
    st.textContent = ''; mcPhList(); });
  $('#mcPhL').addEventListener('click', e => { const b = e.target.closest('[data-mcph-rm]'); if (!b) return; const k = b.dataset.mcphRm; S.mcPh = S.mcPh.filter(x => x !== k); delete S.mcPhNew[k]; mcPhList(); });
  // agrandir : la photo seule sur tout l'écran, on zoome avec deux doigts ou en touchant
  document.addEventListener('click', async e => { const b = e.target.closest('[data-mcph-zoom]'); if (!b) return; e.preventDefault(); e.stopPropagation();
    const u = await phSrc(b.dataset.mcphZoom); if (!u) return;
    const o = document.createElement('div'); o.className = 'mcph-big'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Partition agrandie');
    o.innerHTML = '<button class="mcph-x" aria-label="Fermer">‹ Retour</button><div class="mcph-sc"><img src="' + u + '" alt="Partition agrandie"></div>';
    document.body.appendChild(o); document.documentElement.classList.add('noscroll'); requestAnimationFrame(() => o.classList.add('open'));
    o.querySelector('img').addEventListener('click', ev => ev.currentTarget.classList.toggle('z2'));
    o.querySelector('.mcph-x').onclick = () => { o.classList.remove('open'); document.documentElement.classList.remove('noscroll'); setTimeout(() => o.remove(), document.body.classList.contains('eco') ? 0 : 300); };
  }, true);

  // ------------------------------------------------------------------ signaler un bug
  function bugInfo() {
    const v = (document.querySelector('script[src*="app.js"]') || {}).src || '';
    const ver = (v.match(/[?&]v=([^&]+)/) || [])[1] || 'dev';
    return [
      'Version : ' + ver,
      'Section : ' + S.sect + (S.sect === 'messe' ? ' (' + S.view + ', ' + (S.date ? iso(S.date) : '') + ')' : S.libSel[S.sect] ? ' (' + S.libSel[S.sect] + ')' : ''),
      'Langue : ' + S.vl + ' · texte : ' + S.lang + ' · thème : ' + (store('missel-theme') || 'auto') + ' · style : classique',
      'Écran : ' + window.innerWidth + '×' + window.innerHeight + (matchMedia('(display-mode: standalone)').matches ? ' · app installée' : ' · navigateur'),
      'Appareil : ' + navigator.userAgent
    ].join('\n');
  }
  // même fenêtre pour « Signaler un bug » et « Proposer une idée »
  let fbMode = 'bug';
  function bugReport() { return ($('#bugTxt').value || '').trim() + '\n\n---\n' + (fbMode === 'idee' ? bugInfo().split('\n')[0] : bugInfo()); }
  function openFeedback(mode) {
    fbMode = mode; const idea = mode === 'idee';
    $('#bugTtl').textContent = idea ? 'Proposer une idée' : 'Signaler un bug';
    $('#bugLbl').textContent = idea ? 'Quelle fonction ou amélioration aimeriez-vous ?' : 'Que s’est-il passé ?';
    $('#bugTxt').placeholder = idea ? 'Ex. : pouvoir noter mes intentions de messe, ajouter un chant, un mode gros caractères…' : 'Ex. : la partition de l’Introït ne s’affiche pas le dimanche 6 décembre…';
    $('#bugInfo').textContent = idea ? 'la version de l’application' : 'version, section et date affichées, langue, thème, taille de l’écran et modèle d’appareil';
    $('#bugWhere').textContent = EDITEUR.email ? 'Le message s’ouvrira dans votre messagerie, adressé à ' + EDITEUR.email + '.' : 'Le message s’ouvrira sur la page GitHub du projet (un compte GitHub est nécessaire). Vous pouvez aussi le copier.';
    const d = $('#bugDlg'); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
  }
  $('#bugOpen').onclick = () => openFeedback('bug');
  $('#ideaOpen').onclick = () => openFeedback('idee');
  // « Annuler » remplacé par « ‹ Retour » en haut (data-dlg-back)
  $('#bugCopy').onclick = async () => {
    try { await navigator.clipboard.writeText(bugReport()); $('#bugCopy').textContent = 'Copié ✓'; setTimeout(() => { $('#bugCopy').textContent = 'Copier'; }, 1600); }
    catch (e) { alert(bugReport()); }
  };
  $('#bugForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!($('#bugTxt').value || '').trim()) return;
    const title = (fbMode === 'idee' ? 'Idée : ' : 'Bug : ') + $('#bugTxt').value.trim().split('\n')[0].slice(0, 70);
    const url = EDITEUR.email
      ? 'mailto:' + EDITEUR.email + '?subject=' + encodeURIComponent('[Missale Fidelium] ' + title) + '&body=' + encodeURIComponent(bugReport())
      : BUG_URL + '?title=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(bugReport());
    window.open(url, '_blank');
    $('#bugDlg').close(); $('#bugTxt').value = '';
  });

  // ------------------------------------------------------------------ mentions légales
  function legalHTML() {
    const v = x => x ? esc(x) : '<span class="todo">[à compléter]</span>';
    const nom = EDITEUR.nom ? esc(EDITEUR.nom) : '<span class="todo">[nom de l’éditeur à compléter]</span>';
    return `
    <p class="g-lead">Informations prévues par la loi pour la confiance dans l’économie numérique (LCEN, art. 6) et par le Règlement général sur la protection des données (RGPD).</p>
    <section><h3>Éditeur de l’application</h3><dl>
      <dt>Nom</dt><dd>${v(EDITEUR.nom)}</dd>
      <dt>Forme juridique</dt><dd>${v(EDITEUR.forme)}</dd>
      <dt>Adresse</dt><dd>${v(EDITEUR.adresse)}</dd>
      <dt>Immatriculation</dt><dd>${v(EDITEUR.immatriculation)} <small>(SIREN, RCS ou n° RNA)</small></dd>
      <dt>Directeur de la publication</dt><dd>${v(EDITEUR.directeur)}</dd>
      <dt>Contact</dt><dd>${v(EDITEUR.email)}</dd>
    </dl></section>
    <section><h3>Hébergement</h3>
      <p>La version web est hébergée par <b>GitHub, Inc.</b> (service GitHub Pages), 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis — github.com.</p>
      <p>Les versions pour téléphone sont distribuées par l’App Store (Apple Distribution International) et Google Play (Google Ireland Limited), selon leurs propres conditions.</p></section>
    <section><h3>Données personnelles</h3>
      <ul class="g-ul">
        <li><b>Aucune donnée personnelle n’est collectée</b> par ${nom} : pas de compte, pas de publicité, pas de statistiques de fréquentation, pas de traceur.</li>
        <li>Vos réglages, vos cantiques ajoutés (« Mes cantiques », avec leurs photos de partition) et votre fond d’écran sont enregistrés <b>uniquement sur votre appareil</b> (stockage local du navigateur ou de l’application). Ils ne sont jamais envoyés. Vous pouvez les effacer à tout moment en supprimant les données de l’application.</li>
        <li><b>Signaler un bug</b> et <b>Proposer une idée</b> : rien n’est envoyé automatiquement. Si vous choisissez d’envoyer un rapport, il contient votre message et des informations techniques (version, section et date affichées, langue, thème, taille d’écran, modèle d’appareil). Il est transmis par votre messagerie ou par GitHub, selon votre choix, et sert seulement à corriger le problème.</li>
        <li>Lors du premier chargement de la version web, l’hébergeur (GitHub) peut enregistrer des données techniques de connexion (adresse IP, date) dans ses journaux, selon sa propre politique de confidentialité.</li>
        <li>Conformément au RGPD, vous disposez d’un droit d’accès, de rectification et d’effacement. Pour l’exercer : ${v(EDITEUR.email)}. Vous pouvez aussi saisir la CNIL (cnil.fr).</li>
      </ul></section>
    <section><h3>Cookies</h3><p>L’application n’utilise aucun cookie.</p></section>
    <section><h3>Propriété intellectuelle et licences</h3>
      <p>L’application (code, mise en page, traductions et textes rédigés pour elle) est éditée par ${nom}. Elle s’appuie sur des œuvres libres, utilisées selon leurs licences :</p>
      <ul class="g-ul">
        <li><b>Textes du missel, calendrier et traductions</b> : projet Divinum Officium, licence MIT.</li>
        <li><b>Partitions grégoriennes</b> : transcriptions GregoBase réunies par le projet jgabc, domaine public (Unlicense) ; gravure par Exsurge (licence MIT).</li>
        <li><b>Partitions à plusieurs voix</b> : Mutopia Project, domaine public (Tantum ergo de Haydn, Adeste fideles, Minuit chrétiens d’Adam), gravées avec LilyPond (polices sous licence SIL OFL).</li>
        <li><b>Ave Maria de Lourdes</b> : mélodie populaire, domaine public.</li>
        <li><b>Cantiques français</b> : textes anciens du domaine public.</li>
        <li><b>Export PDF</b> : pdfmake, licence MIT.</li>
        <li><b>Polices</b> : EB Garamond, Alegreya Sans SC, Crimson Text — SIL Open Font License 1.1.</li>
      </ul></section>
    <section><h3>Responsabilité</h3>
      <p>Les textes liturgiques et les traductions sont proposés pour la prière et l’étude personnelles. Malgré le soin apporté, des erreurs peuvent subsister : en cas de doute, le missel imprimé fait foi. Merci de signaler toute erreur avec le bouton « Signaler un bug ».</p>
      <p>Les cantiques ajoutés dans « Mes cantiques » restent sous la responsabilité de l’utilisateur, pour son usage personnel.</p></section>
    <section><h3>Droit applicable</h3><p>Les présentes mentions sont soumises au droit français.</p></section>`;
  }
  $('#legalOpen').onclick = () => {
    $('#legalBody').innerHTML = legalHTML();
    const d = $('#legal'); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
    $('#legalBody').scrollTop = 0;
  };
  $('#legalX').onclick = () => $('#legal').close();
  $('#legalGo').onclick = () => $('#legal').close();

  // ------------------------------------------------------------------ guide pour débuter (ouvert à la première visite, puis depuis les réglages)
  function openGuide(first) {
    const d = $('#guide');
    $('#guideGo').textContent = first ? 'Commencer' : 'Fermer';
    if (d.showModal) { if (!d.open) d.showModal(); } else d.setAttribute('open', '');
    $('#guideBody').scrollTop = 0;
    document.documentElement.classList.add('noscroll');
  }
  function closeGuide() { const d = $('#guide'); if (d.close) d.close(); else { d.removeAttribute('open'); onGuideClosed(); } }
  function onGuideClosed() { store('missel-guide', '1'); if ($('#settings').hidden) document.documentElement.classList.remove('noscroll'); }
  $('#guide').addEventListener('close', onGuideClosed);
  $('#guideGo').onclick = closeGuide;
  $('#guideX').onclick = closeGuide;
  $('#guideOpen').onclick = () => openGuide(false);

  // ------------------------------------------------------------------ visite guidée : bulles qui montrent chaque partie et les gestes
  // (ouverte à la première visite, puis depuis les réglages). Chaque étape : page à ouvrir, élément à mettre en lumière, geste montré.
  const TOUR = [
    { t: 'Bienvenue', p: 'Une courte visite pour prendre Missale Fidelium en main. Vous pouvez la passer à tout moment.', ic: 'logo', sect: 'accueil' },
    { sel: '.tabs', g: 'tap', a: 'À vous : touchez un des cinq onglets.', t: 'Cinq onglets', p: 'Aujourd’hui (ce qu’il y a à faire aujourd’hui), Messe (la messe et le calendrier), Prier (prières et chants), Apprendre (catéchèse, lectures, grégorien) et Moi (mon carnet, mes couronnes, les réglages).' },
    { g: 'swipe', a: 'À vous : glissez le doigt sur le texte, vers la gauche ou la droite.', act: 'swipe', t: 'Glissez pour changer de page', p: 'Glissez le doigt vers la gauche ou la droite sur le texte : la page voisine arrive sous le doigt. Après Moi, on revient à Aujourd’hui.' },
    { sect: 'accueil', sel: ['main #view .today-card .hm-go', 'main #view .today-card', 'main #view > :first-child'], g: 'tap', a: 'À vous : touchez « Voir la messe du jour ».', t: 'Aujourd’hui', p: 'La fête du jour et sa couleur liturgique (l’icône à côté de « Voir la messe du jour » crée le PDF de la messe, à imprimer ou partager), ce que l’Église demande ce jour-là, votre programme de prière, votre prochaine messe, le chapelet et les chants du moment.' },
    { sect: 'messe', sel: '#chScBtn', skip: () => msCards(), g: 'tap', a: 'À vous : touchez la bulle des partitions.', t: 'Partitions ou texte seul', p: 'La bulle des partitions, en haut : en couleur, les partitions grégoriennes sont affichées ; transparente, il ne reste que le texte, plus facile à lire.' },
    { sect: 'messe', sel: ['#ddBtn', '.tocside'], g: 'tap', a: 'À vous : touchez ce menu.', after: 'dd', t: 'Aller à une partie', p: 'Ce menu mène directement à l’Introït, au Kyrie, à l’Évangile… La recherche trouve un mot dans la messe.' },
    { sect: 'messe', sel: ['main #view .kychip-b', 'main #view .kychip'], g: 'tap', a: 'À vous : touchez « Changer ».', t: 'Les chants de l’ordinaire', p: 'Tout en haut de la messe : la messe du Kyriale conseillée pour ce jour. Ce n’est qu’un conseil : « Changer » permet de prendre une autre messe, ou de choisir chaque chant (ad libitum compris), pour toutes les messes ou pour celle-ci seulement.' },
    { sect: 'messe', sel: 'main #view .play', g: 'tap', a: 'À vous : touchez « Jouer la partition ».', after: 'play', needScore: true, t: 'Écouter le chant', p: '« Jouer la partition » fait entendre la mélodie, note par note, pour apprendre le chant.' },
    { sect: 'messe', g: 'scroll', a: 'À vous : faites défiler le texte vers le bas.', act: 'scroll', t: 'Faites défiler', p: 'Le texte défile, les barres restent en place. Chaque page garde l’endroit où vous en étiez.' },
    { sect: 'messe', sel: '#calBtn', g: 'tap', a: 'À vous : touchez le calendrier.', after: 'cal', t: 'Le calendrier', p: 'Choisissez un autre jour : toute l’application passe à cette date. « Retour à aujourd’hui » pour revenir. Vos jours de messe y sont entourés ; l’icône PDF à côté de « Voir la messe » crée le PDF du jour choisi.' },
    { sect: 'prieres', sel: ['main #view .libfeat [data-lib-cat]', 'main #view > :first-child'], g: 'tap', a: 'À vous : touchez « Ma journée de prière ».', t: 'Prières', p: 'Dans la liste « Prier » : votre journée de prière, le chapelet, le chemin de croix, les neuvaines et le bréviaire ; en haut, « Chants » passe aux chants. Votre journée de prière (matin, repas, soir, examen de conscience), le guide pour se confesser, la liturgie des heures (le bréviaire du jour, en latin et en français) et les prières par moment.' },
    { sect: 'prieres', list: true, sel: ['.libfeat [data-ro-open]', '#roBtn'], g: 'tap', a: 'À vous : touchez « Le chapelet ».', after: 'ro', t: 'Le chapelet', p: 'Les grains à l’écran : touchez-les pour avancer, ou faites-les tourner du doigt. Chaque mystère a son vitrail et sa méditation ; dans les options, choisissez le style du chapelet.' },
    { sect: 'chants', sel: ['main #view .seg2', 'main #view > :first-child'], a: 'À vous : touchez « En ce moment » ou une catégorie.', t: 'Chants', p: 'Chants grégoriens et cantiques, avec partition et mélodie. Les bulles en haut affichent ou masquent les traductions et les partitions (en couleur : affichées ; transparentes : masquées). Vous pouvez aussi ajouter vos propres cantiques.' },
    { sect: 'apprendre', sel: ['main #view .ap-cq', 'main #view > :first-child'], t: 'Apprendre', p: 'Les Lectures de l’année (la Bible en un an, l’Imitation, les grands livres spirituels), et la catéchèse : la messe, les sacrements, la vie chrétienne, la doctrine et le chant grégorien, avec votre avancement et de petits quiz.' },
    { sect: 'moi', sel: ['main #view .lr-set', 'main #view > :first-child'], t: 'Moi', p: 'Votre carnet de prière, vos notes de sermons, vos couronnes, votre guide de prière, puis les réglages, ce tutoriel et les nouveautés. Tout reste sur votre téléphone.' },
    { sect: 'accueil', sel: ['main #view .hm-lc [data-lc-open="ev"]', 'main #view .hm-lc'], g: 'tap', a: 'À vous : touchez « Évangile ».', t: 'Lectures du jour', p: 'Touchez « Épître » ou « Évangile » pour les lire, en français ; « Français et latin » ajoute le texte latin. Les flèches passent au jour d’avant ou d’après. Si les voix des lectures sont téléchargées, « Écouter l’épître et l’évangile » les lit à la suite.' },
    { sect: 'accueil', sel: ['main #view .hm-st'], t: 'La vie du saint', p: 'Les jours de fête d’un saint, l’accueil raconte sa vie, telle que le bréviaire la lit à Matines. « Lire la suite » l’ouvre en entier, en français, en latin ou les deux.' },
    { t: 'Les Rogations', p: 'Le 25 avril et les trois jours avant l’Ascension, l’accueil vous propose les litanies des saints, que l’Église chante ces jours-là pour les récoltes et le travail des hommes.', ic: 'logo' },
    { sect: 'accueil', sel: ['main #view .dn-ck', 'main #view .hm-lc'], t: 'Prières faites et couronnes', p: 'Touchez la case ronde à côté d’une prière ou d’une lecture quand c’est fait : la barre dorée avance, et des couronnes s’obtiennent (« Mes couronnes »).' },
    { t: 'Écouter avec les voix', p: 'Dans Réglages › Voix : choisissez une voix d’homme (voix de basse ou voix chaude), le français, le latin ou les deux, puis ce que vous voulez écouter (prières, chapelet, chemin de croix, épîtres et évangiles par temps de l’année). Une fois téléchargé, un bouton « Écouter » apparaît à côté des textes ; dans le chapelet, la lecture enchaîne les grains toute seule. Ce sont des voix de synthèse.', ic: 'logo' },
    { sect: 'accueil', t: 'Vous êtes prêt', p: 'Bonne prière ! Cette visite reste disponible dans l’onglet Moi.', ic: 'ok', last: true },
  ];
  const TOUR_IC = {
    logo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5C4 4.7 4.7 4 5.5 4H10c1.1 0 2 .9 2 2v14c0-1.1-.9-2-2-2H4zM20 5.5c0-.8-.7-1.5-1.5-1.5H14c-1.1 0-2 .9-2 2v14c0-1.1.9-2 2-2h6z"/></svg>',
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    tap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1.5a1.5 1.5 0 0 1 3 0V11m0-.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.6-2.2L4.6 15.6a1.5 1.5 0 0 1 2.3-1.9L9 16"/></svg>',
    swipe: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 8l3-3M4 8l3 3M20 16H4m16 0l-3-3m3 3l-3 3"/></svg>',
    scroll: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M12 3l-4 4M12 3l4 4M12 21l-4-4M12 21l4-4"/></svg>',
  };
  // nouveautés : à chaque mise à jour qui ajoute des fonctions, une courte visite qui montre SEULEMENT ce qui est nouveau
  // (id = date de la mise à jour ; la dernière entrée est montrée une fois après la mise à jour, puis jamais plus)
  const NEWS = [
    { id: '2026-12-01', steps: [
      { t: 'Nouveautés', p: 'Ce qui a changé dans cette mise à jour, en quelques bulles.', ic: 'logo' },
      { sel: '#gear', g: 'tap', a: 'À vous : touchez les réglages.', after: 'settings', t: 'Le tutoriel', p: 'Une visite guidée de toute l’application, avec les gestes. Elle se trouve dans les réglages, rubrique « Aide ».' },
      { sel: '#gear', g: 'tap', a: 'À vous : touchez les réglages.', after: 'settings', t: 'Économie d’énergie', p: 'Dans les réglages, rubrique « Apparence » : sans animations ni verre flouté, pour les téléphones anciens ou lents et pour économiser la batterie. En « Auto », elle s’active toute seule quand il le faut.' },
      { sel: '#gear', g: 'tap', a: 'À vous : touchez les réglages.', after: 'settings', t: 'Votre icône', p: 'Dans les réglages, rubrique « Apparence », choisissez l’icône de l’application : Classique, Sombre, Verre, Verre teinté, ou sur un fond vert, jaune, rose, violet, bleu ou rouge.' },
      { g: 'swipe', a: 'À vous : glissez le doigt sur le texte, vers la gauche ou la droite.', act: 'swipe', t: 'Plus fluide', p: 'En glissant, la page d’à côté arrive déjà sous le doigt, et chaque page garde l’endroit où vous en étiez.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-01b', steps: [
      { t: 'Nouveautés', p: 'De nouveaux chants et de nouvelles prières.', ic: 'logo' },
      { sel: '.tabs button[data-sect="chants"]', g: 'tap', a: 'À vous : touchez « Chants ».', t: '21 chants grégoriens de plus', p: 'Avec leur partition, la mélodie et la traduction : Veni Emmanuel, Stabat Mater, Pange lingua, Lauda Sion, Dies iræ, Te Joseph… et deux sections nouvelles : Sacré-Cœur et saints, défunts.' },
      { sel: '.tabs button[data-sect="prieres"]', g: 'tap', a: 'À vous : touchez « Prières ».', t: 'De nouvelles prières', p: 'Le chemin de croix, des psaumes (Miserere, Le Seigneur est mon berger…), les litanies du Sacré-Cœur et du saint Nom de Jésus, saint Antoine, la croix de saint Benoît…' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-01c', steps: [
      { t: 'Nouveautés', p: 'Deux nouveautés dans les Prières.', ic: 'logo' },
      { sel: '.tabs button[data-sect="prieres"]', g: 'tap', a: 'À vous : touchez « Prières ».', t: 'Ma journée de prière', p: 'En haut des Prières : les prières de chaque jour, dans l’ordre — le matin, l’Angélus et la journée, les repas, le soir avec l’examen de conscience. Le moment présent est signalé, et rappelé sur la page Aujourd’hui.' },
      { sel: ['.libfeat [data-vc-open]', '#vcBtn'], g: 'tap', a: 'À vous : touchez le chemin de croix.', t: 'Le chemin de croix', p: 'Les 14 stations, une par écran, avec la prière, une courte méditation et une strophe du Stabat Mater. Il est proposé chaque vendredi et pendant le Carême.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-01d', steps: [
      { t: 'Nouveautés', p: 'Encore des prières.', ic: 'logo' },
      { sel: '.tabs button[data-sect="prieres"]', g: 'tap', a: 'À vous : touchez « Prières ».', t: 'Les 150 psaumes', p: 'Tous les psaumes, en latin et en français, dans « Chez soi » : « Les 150 psaumes ». Les prières après la communion sont maintenant avec celles de la messe, et le De profundis est dans « Pour les défunts ».' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-02', steps: [
      { t: 'Nouveautés', p: 'Un chapelet à l’écran, et le nom du pape dans les prières.', ic: 'logo' },
      { sel: '.tabs button[data-sect="prieres"]', g: 'tap', a: 'À vous : touchez « Prières ».', t: 'Le chapelet interactif', p: 'En haut des Prières, « Prier le chapelet » : les grains défilent, touchez-les pour avancer ou faites-les tourner du doigt. Vibration à chaque grain, écran toujours allumé, affichage de nuit. Les mystères lumineux sont en option.' },
      { sect: 'prieres', list: true, sel: ['.libfeat [data-ro-open]', '#roBtn'], g: 'tap', a: 'À vous : touchez « Le chapelet ».', after: 'ro', t: 'Essayez', p: 'Touchez les grains, ou faites-les tourner. Le bouton en haut à droite ouvre les options.' },
      { t: 'Le nom du pape', p: 'Dans la messe et dans la prière pour le Pape, le nom du pape actuel, Léon XIV, remplace « N. ». S’il y a un nouveau pape, l’application le met à jour toute seule.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-02b', steps: [
      { sel: '.tabs button[data-sect="prieres"]', g: 'tap', a: 'À vous : touchez « Prières ».', t: 'Le chemin de croix à l’écran', p: 'Comme le chapelet : les 14 stations en cercle, touchez pour avancer ou faites tourner du doigt. Vibration, écran allumé, affichage de nuit.' },
      { sect: 'prieres', list: true, sel: ['.libfeat [data-vc-open]', '#vcBtn'], g: 'tap', a: 'À vous : touchez le chemin de croix.', after: 'vx', t: 'Essayez', p: 'Touchez le cercle pour passer à la station suivante.', },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-02c', steps: [
      { t: 'Nouveautés', p: 'Le chapelet et le chemin de croix s’embellissent.', ic: 'logo' },
      { sel: '.tabs button[data-sect="prieres"]', g: 'tap', a: 'À vous : touchez « Prières ».', t: 'En tête des Prières', p: '« Ma journée de prière » d’abord, puis le chapelet et le chemin de croix côte à côte. Chaque rubrique s’ouvre maintenant depuis la bulle touchée.' },
      { sect: 'prieres', list: true, sel: ['.libfeat [data-ro-open]', '#roBtn'], g: 'tap', a: 'À vous : touchez « Le chapelet ».', after: 'ro', t: 'Vitraux et styles', p: 'À chaque dizaine, le vitrail du mystère s’affiche avec son fruit, puis touchez pour revenir aux grains ; de même pour chaque station. Les mystères lumineux sont proposés le jeudi. Dans les options : le style du chapelet (couleur du jour, rubis, or, perle…).' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-02d', steps: [
      { t: 'Nouveautés', p: 'Sur la page Aujourd’hui : ce que l’Église demande ce jour-là (messe du dimanche, fêtes d’obligation, abstinence, jeûne), et le chemin de croix les vendredis de Carême.', ic: 'logo' },
      { sel: '.tabs button[data-sect="accueil"]', g: 'tap', a: 'À vous : touchez « Aujourd’hui ».', t: 'Mon guide de prière', p: 'Un programme du jour composé selon vos souhaits et vos moments de prière. Vous pouvez le modifier dans les réglages.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-02e', steps: [
      { sel: '.tabs button[data-sect="prieres"]', g: 'tap', a: 'À vous : touchez « Prières ».', t: 'Ma journée de prière', p: 'Le moment « Avant la messe » y apparaît, avec le jour et l’heure de votre messe.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-02f', steps: [
      { t: 'Nouveautés', p: 'Quand vous touchez une bulle, elle s’agrandit jusqu’à remplir l’écran avec son contenu.', ic: 'logo' },
      { sel: '.tabs button[data-sect="prieres"]', g: 'tap', a: 'À vous : touchez « Prières ».', t: 'Prières aux saints', p: 'Une nouvelle rubrique : saint Antoine de Padoue (et sa prière pour retrouver un objet perdu), saint François, sainte Thérèse, saint Louis, sainte Anne et bien d’autres.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-03a', steps: [
      { t: 'Nouveautés : trouver une messe', p: 'Touchez une église sur la carte ou dans la liste : sa fiche s’ouvre avec ses messes (grand-messe ou messe basse, célébrant), « Ajouter en favori », puis « Y aller » (Plans, Google Maps ou Waze).', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-03b', steps: [
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-03c', steps: [
      { t: 'Nouveautés', p: 'Une nouvelle carte, plus douce, en clair et en sombre, avec un bouton pour la voir en plein écran. Et vos messes basses deviennent un agenda : cochez les jours et les heures où vous y allez (par exemple lundi et mardi à 10 h).', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-03d', steps: [
      { t: 'Nouveautés', p: 'Vos messes, sur la page Aujourd’hui, portent maintenant la couleur liturgique du jour et le nom de la fête. Touchez une messe : le calendrier s’ouvre à ce jour-là, où vos jours de messe sont entourés.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-03e', steps: [
      { t: 'Nouveautés', p: 'Sur la page Aujourd’hui, une petite icône à côté de « Voir la messe du jour » crée le PDF de la messe du jour : téléchargez-le, partagez-le ou imprimez-le.', ic: 'logo' },
      { sect: 'accueil', sel: ['main #view #hmPdf', 'main #view .today-card'], g: 'tap', a: 'À vous : touchez l’icône PDF.', t: 'PDF de la messe', p: 'Touchez l’icône : le PDF de la messe du jour se prépare, puis choisissez Télécharger, Partager ou Imprimer.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-03f', steps: [
      { t: 'Nouveautés', p: 'La barre du haut change selon la page : la carte des messes et le calendrier sont dans Messe ; le chapelet et le chemin de croix dans Prières ; dans Chants, deux bulles pour afficher ou masquer les traductions et les partitions (la même bulle des partitions est aussi dans Messe) (en couleur : affichées ; transparentes : masquées).', ic: 'logo' },
      { sect: 'prieres', sel: ['.libfeat [data-ro-open]', '#roBtn'], g: 'tap', a: 'À vous : touchez le chapelet.', after: 'ro', t: 'Chapelet et chemin de croix', p: 'En haut de la page Prières : le chapelet (les grains) et le chemin de croix (la croix), toujours à portée de main.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-03g', steps: [
      { t: 'Nouveautés', p: 'Le chapelet a de plus gros grains, et pendant les premières prières (Credo, Notre Père, les trois Ave, Gloire au Père) on suit aussi le grain sur le chapelet. En haut du chapelet et du chemin de croix, la bulle FR / LA choisit le français ou le latin. Et chapelet et chemin de croix repartent toujours du début.', ic: 'logo' },
      { sect: 'prieres', sel: ['.libfeat [data-ro-open]', '#roBtn'], g: 'tap', a: 'À vous : touchez le chapelet.', after: 'ro', t: 'Français ou latin', p: 'Dans le chapelet, touchez la bulle FR en haut pour prier en latin (LA), et touchez-la encore pour revenir au français.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-03h', steps: [
      { t: 'Nouveautés', p: 'Le chemin de croix se prie aussi en latin du début à la fin, avec la prière préparatoire et la prière finale (bulle FR / LA en haut). Dans le chapelet, la croix reste à l’endroit : on monte de la croix vers la médaille, et les gros grains prennent la couleur du jour, en plus foncé.', ic: 'logo' },
      { sel: '#gear', g: 'tap', a: 'À vous : touchez les réglages.', after: 'settings', t: 'Partager et donner votre avis', p: 'Dans les réglages, rubrique « L’application » : « Partager l’application » pour la faire connaître à vos amis et à votre paroisse, et « Donner mon avis » sur l’App Store ou le Play Store. Merci !' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-03i', steps: [
      { t: 'Nouveautés', p: 'Deux nouveautés dans la page Prières : un guide pour se confesser (examen de conscience, contrition, déroulement au confessionnal) et la liturgie des heures, le bréviaire du jour en latin et en français.', ic: 'logo' },
      { sect: 'accueil', sel: '#catBtn', g: 'tap', a: 'À vous : touchez « Catéchèse », en haut, puis « La confession ».', t: 'Se confesser', p: 'Cinq étapes : se préparer, l’examen de conscience (cochez ce que vous avez à dire : ça reste dans votre téléphone et s’efface après la confession), la contrition, ce que l’on dit au confessionnal, et après.' },
      { sect: 'prieres', list: true, sel: ['.libfeat [data-cn-open]'], g: 'tap', a: 'À vous : touchez « Mon carnet de prière ».', t: 'Mon carnet de prière', p: 'Vos intentions (depuis combien de jours vous priez pour elles ; « Rendre grâce » les range dans vos anciennes intentions), vos défunts (rappel le jour anniversaire et en novembre) vos saints patrons, autant que vous voulez (rappel le jour de leur fête), et votre journal : vos résolutions (le soir, l’application demande si vous les avez tenues) et vos notes. Tout reste dans votre téléphone.' },
      { sect: 'prieres', list: true, sel: ['.libfeat [data-nv-open]'], g: 'tap', a: 'À vous : touchez « Neuvaines ».', t: 'Les neuvaines', p: 'Neuf jours de prière avant les grandes fêtes (Immaculée Conception, Noël, saint Joseph, Pentecôte, Sacré-Cœur, Assomption…) ou pour une intention : chaque jour une intention et une prière, une case à cocher, et un rappel à l’heure choisie. La neuvaine du moment est tout en haut, en surbrillance. Choisissez « La neuvaine du moment » dans Mon guide de prière : elle entre dans votre programme du jour, et une notification vous prévient quand une neuvaine commence.' },
      { sect: 'prieres', list: true, sel: ['.libfeat [data-office-open]'], g: 'tap', a: 'À vous : touchez « Bréviaire ».', t: 'Le bréviaire', p: 'Matines, Laudes, Prime, Tierce, Sexte, None, Vêpres et Complies du jour, selon le Bréviaire romain de 1962 ; l’heure du moment s’ouvre d’elle-même. En haut, passez de « Office du jour » à « Petit Office de la Vierge », l’office marial plus court que prient beaucoup de fidèles.' },
      { sect: 'accueil', list: true, sel: '#lxBtn', t: 'L’Imitation de Jésus-Christ', p: 'Dans « Lectures de l’année » : le grand livre de la vie intérieure, un chapitre chaque jour avec la réflexion qui le suit. « J’ai lu ce chapitre » vous garde la page : demain, le suivant. « Tous les chapitres » montre ce que vous avez lu.' },
      { sect: 'accueil', list: true, sel: '#lxBtn', t: 'La Bible en un an', p: 'Dans « Lectures de l’année » : toute la Bible en 365 jours (traduction Crampon) : chaque jour quelques chapitres de l’Ancien Testament et un passage du Nouveau Testament ou des Psaumes. « J’ai lu ce jour » vous garde la page. « Tous les livres » pour lire n’importe quel chapitre.' },
      { sect: 'accueil', sel: ['#catBtn'], t: 'Catéchèse', p: 'Le petit livre à côté des réglages, en haut de la page Aujourd’hui, ouvre la catéchèse : le guide pour découvrir la messe tridentine, les sacrements et bénédictions (baptême, et comment baptiser en cas d’urgence, confirmation, mariage, malades, funérailles, bénir sa maison, avec les paroles du prêtre en latin et en français), la confession et les règles de l’Église.' },
      { t: 'Partager en image', p: 'Une prière ou un verset à offrir : dans une prière, touchez la petite icône d’image à côté du titre ; dans « La Bible en un an », touchez un ou plusieurs versets, puis « Partager en image ». Une jolie carte avec le vitrail part par message, WhatsApp ou mail.', ic: 'logo' },
      { sect: 'accueil', sel: ['main #view .hm-mois'], t: 'Le mois du moment', p: 'Chaque mois a sa dévotion : saint Joseph en mars, Marie en mai, le Sacré-Cœur en juin, le Rosaire en octobre, les défunts en novembre… L’accueil vous la rappelle, avec la prière qui va avec ; une notification l’annonce le 1er du mois.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05a', steps: [
      { t: 'Nouveautés', p: 'Debout, assis, à genoux, signes de croix : ce sont des usages, qui changent selon les pays et les communautés, pas des obligations. Ils sont maintenant signalés « Usage des fidèles », et on peut les masquer dans les réglages. On peut aussi choisir les chants de l’ordinaire, lire l’épître et l’évangile du jour depuis la page Aujourd’hui, et le programme du jour montre la prière du moment.', ic: 'logo' },
      { sect: 'messe', sel: ['main #view .kychip-b', 'main #view .kychip'], g: 'tap', a: 'À vous : touchez « Changer ».', t: 'Choisir les chants', p: 'La messe du Kyriale indiquée pour le jour est un conseil. Touchez « Changer » : une autre messe entière, ou chaque chant (Kyrie, Gloria, Credo, Sanctus, Agnus Dei, ad libitum compris), pour toutes les messes ou pour celle-ci seulement.' },
      { sect: 'accueil', sel: ['main #view .hm-plan .qz-now', 'main #view .hm-plan'], t: 'Mon programme du jour', p: 'La prière du moment est mise en valeur (« En ce moment »). L’Angélus trois fois par jour, le chemin de croix le vendredi et en Carême, la messe si une de vos messes a lieu aujourd’hui (sinon l’évangile du jour), et les heures de l’office choisies dans le questionnaire.' },
      { sect: 'accueil', sel: ['main #view .hm-lc [data-lc-open="ev"]', 'main #view .hm-lc'], g: 'tap', a: 'À vous : touchez « Évangile ».', t: 'Lectures du jour', p: 'Touchez « Épître » ou « Évangile » pour les lire, en français ; « Français et latin » ajoute le texte latin. Les flèches passent au jour d’avant ou d’après.' },
      { t: 'L’Angélus chanté', p: 'Dans la prière de l’Angélus, un bouton « Chanter l’Angélus avec les partitions » : les versets et l’oraison sur une note, et l’Ave Maria grégorien. Au temps pascal, le Regina cæli.', ic: 'logo' },
      { t: 'Le chapelet en plein écran', p: 'Dans le chapelet, faites glisser le texte vers le haut pour qu’il prenne tout l’écran, et vers le bas pour revoir les grains (ou touchez la petite barre). À la fin, le Salve Regina peut se chanter avec sa partition, affichée en grand.', ic: 'logo' },
      { sel: '#gear', g: 'tap', a: 'À vous : touchez les réglages.', after: 'settings', t: 'Des réglages mieux rangés', p: 'Les réglages sont rangés par rubriques : Apparence, Textes et langues, Messe et chants, Prière, Aide, L’application. Touchez une rubrique pour l’ouvrir. En haut de la messe, un bouton affiche ou masque les usages des fidèles.' },
      { t: 'C’est tout !', p: 'Bonne messe avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05b', steps: [
      { t: 'Nouveautés', p: 'Cochez vos prières faites, gagnez des couronnes, et recevez un rappel à chaque moment de prière.', ic: 'logo' },
      { sect: 'accueil', sel: ['main #view .hm-plan .dn-ck', 'main #view .hm-plan'], t: 'Cocher ses prières', p: 'À côté de chaque prière du programme du jour, et de l’épître et de l’évangile, une case ronde : touchez-la quand c’est fait. La barre dorée montre où vous en êtes aujourd’hui.' },
      { sect: 'accueil', sel: ['main #view .hm-plan [data-dn-open]', 'main #view .hm-plan'], t: 'Mes couronnes', p: 'Des couronnes à obtenir (7 évangiles, une semaine de prière de suite, 21 Angélus…) et des niveaux, de Catéchumène à Âme d’oraison. Tout reste sur votre téléphone.' },
      { t: 'Des rappels pour tout', p: 'Dans l’application installée, une notification arrive à chaque moment de votre programme : lectures du jour, heures de l’office, chemin de croix le vendredi, et avant vos messes (la veille, le matin et 30 minutes avant). Les heures se règlent dans Réglages › Prière.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05c', steps: [
      { t: 'Prier avec ses amis', p: 'Dans « Mes couronnes », touchez « Envoyer mes couronnes » : un lien part par message à qui vous voulez. Votre ami l’ouvre et vous ajoute ; il voit votre niveau, vos séries et vos couronnes. Renvoyez le lien de temps en temps pour qu’il voie vos progrès. Pour ajouter un ami, ouvrez son lien ou collez-le dans « Ajouter un ami ». Aucun serveur : tout passe par vos messages.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05d', steps: [
      { sect: 'accueil', sel: ['main #view .today-card .hm-gomap', 'main #view .today-card'], t: 'Y aller, dès le haut', p: 'Le même petit bouton est aussi dans la première bulle, à côté du PDF : il mène à la prochaine de vos messes.' },
      { t: 'Barres toujours visibles', p: 'Les barres du haut et du bas restent maintenant à l’écran. Elles ne se cachent qu’en lisant la messe, ou un chant ouvert avec sa partition.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne messe avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05e', steps: [
      { sel: '#gear', g: 'tap', a: 'À vous : touchez les réglages.', after: 'settings', t: 'Les voix', p: 'Nouvelle rubrique « Voix » dans les réglages : faites lire les prières, le chapelet, le chemin de croix et les lectures du jour par une voix d’homme, en français ou en latin. Vous ne téléchargez que ce que vous voulez ; tout reste dans le téléphone. Les voix arrivent dans une prochaine mise à jour.' },
      { t: 'Le français partout', p: 'Toutes les messes de l’année ont maintenant leur traduction française complète, comme le Christ-Roi ou les saints papes.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05i', steps: [
      { sect: 'accueil', sel: ['main #view .hm-lc'], t: 'Écouter les lectures', p: 'Sur l’accueil, « Écouter l’épître et l’évangile » lit les deux lectures du jour à la suite, avec la voix choisie (une fois les voix des lectures téléchargées dans Réglages › Voix).' },
      { t: 'Les Rogations', p: 'Le 25 avril et les trois jours avant l’Ascension, l’accueil vous propose les litanies des saints.', ic: 'logo' },
      { sect: 'prieres', list: true, sel: ['.libfeat [data-nv-open]'], g: 'tap', a: 'À vous : touchez « Neuvaines ».', t: 'Les neuvaines', p: 'Dans Prières : neuf jours de prière avant les grandes fêtes, avec une intention chaque jour et un rappel. La neuvaine du moment est tout en haut, en surbrillance. Choisissez « La neuvaine du moment » dans Mon guide de prière : elle entre dans votre programme du jour, et une notification vous prévient quand une neuvaine commence.' },
      { sect: 'prieres', list: true, sel: ['.libfeat [data-office-open]'], g: 'tap', a: 'À vous : touchez « Bréviaire ».', t: 'Petit Office de la Sainte Vierge', p: 'L’office marial que beaucoup de fidèles prient chaque jour : plus court que le bréviaire, toujours le même avec quelques changements selon le temps (Avent, Noël, temps pascal). Dans « Bréviaire », en haut, passez de « Office du jour » à « Petit Office de la Vierge ».' },
      { sect: 'accueil', sel: ['main #view .hm-st'], t: 'La vie du saint', p: 'Les jours de fête d’un saint, l’accueil raconte sa vie, telle que le bréviaire la lit à Matines ; « Lire la suite » l’ouvre en entier.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05j', steps: [
      { sect: 'prieres', list: true, sel: ['.libfeat [data-cn-open]'], g: 'tap', a: 'À vous : touchez « Mon carnet de prière ».', t: 'Mon carnet de prière', p: 'Dans Prières : vos intentions, vos défunts et vos saints patrons (autant que vous voulez). L’accueil et une notification vous préviennent le jour de leur fête et à l’anniversaire de vos défunts. Tout reste dans votre téléphone.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05k', steps: [
      { sect: 'accueil', list: true, sel: '#lxBtn', t: 'L’Imitation de Jésus-Christ', p: 'Dans « Lectures de l’année » : le grand livre de la vie intérieure, un chapitre chaque jour avec la réflexion qui le suit. « J’ai lu ce chapitre » vous garde la page : demain, le suivant. « Tous les chapitres » montre ce que vous avez lu.' },
      { t: 'C’est tout !', p: 'Bonne lecture avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05l', steps: [
      { sect: 'accueil', list: true, sel: '#lxBtn', t: 'La Bible en un an', p: 'Dans « Lectures de l’année » : toute la Bible en 365 jours (traduction Crampon) : chaque jour quelques chapitres de l’Ancien Testament et un passage du Nouveau Testament ou des Psaumes. « J’ai lu ce jour » vous garde la page. « Tous les livres » pour lire n’importe quel chapitre.' },
      { t: 'C’est tout !', p: 'Bonne lecture avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05m', steps: [
      { sect: 'prieres', list: true, sel: ['.libfeat [data-office-open]'], g: 'tap', a: 'À vous : touchez « Bréviaire ».', t: 'Le bréviaire', p: 'Matines, Laudes, Prime, Tierce, Sexte, None, Vêpres et Complies du jour, selon le Bréviaire romain de 1962 ; l’heure du moment s’ouvre d’elle-même. En haut, passez de « Office du jour » à « Petit Office de la Vierge », l’office marial plus court que prient beaucoup de fidèles.' },
      { sect: 'accueil', sel: ['#catBtn'], t: 'Catéchèse', p: 'Le petit livre à côté des réglages, en haut de la page Aujourd’hui, ouvre la catéchèse : le guide pour découvrir la messe tridentine, les sacrements et bénédictions (baptême, et comment baptiser en cas d’urgence, confirmation, mariage, malades, funérailles, bénir sa maison, avec les paroles du prêtre en latin et en français), la confession et les règles de l’Église.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05n', steps: [
      { sect: 'accueil', sel: ['main #view .hm-mois'], t: 'Le mois du moment', p: 'Chaque mois a sa dévotion : saint Joseph en mars, Marie en mai, le Sacré-Cœur en juin, le Rosaire en octobre, les défunts en novembre… L’accueil vous la rappelle, avec la prière qui va avec ; une notification l’annonce le 1er du mois.' },
      { t: 'Jeûnes et fêtes d’obligation', p: 'La veille d’un jour de jeûne, d’abstinence ou d’une fête d’obligation, une notification vous prévient le soir (le jeudi soir pour le vendredi). « Les règles », sur l’accueil ou dans la Catéchèse, explique simplement ce que l’Église demande. Les rappels se règlent dans les notifications.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05o', steps: [
      { sect: 'prieres', list: true, sel: ['.libfeat [data-cn-open]'], g: 'tap', a: 'À vous : touchez « Mon carnet de prière ».', t: 'Mon journal spirituel', p: 'Dans « Mon carnet », nouvel onglet « Journal » : notez vos résolutions (le soir, l’accueil vous demande si vous les avez tenues, et compte les jours) et vos pensées, une grâce reçue, une lumière dans la prière. Tout reste dans votre téléphone.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05p', steps: [
      { sel: '#gear', g: 'tap', a: 'À vous : touchez les réglages.', after: 'settings', t: 'Sauvegarder mes données', p: 'Votre carnet, votre journal, vos intentions et votre avancée restent dans votre téléphone. Dans les réglages, rubrique de l’application : « Sauvegarder mes données » crée un fichier à garder (dans vos fichiers, par mail…), et « Restaurer une sauvegarde » le recharge sur un nouveau téléphone.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05q', steps: [
      { t: 'Partager en image', p: 'Une prière ou un verset à offrir : dans une prière, touchez la petite icône d’image à côté du titre ; dans « La Bible en un an », touchez un ou plusieurs versets, puis « Partager en image ». Une jolie carte avec le vitrail part par message, WhatsApp ou mail.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05r', steps: [
      { t: 'Cartes de prière', p: 'Chaque prière s’affiche maintenant comme une carte de prière : le français au recto, le latin au verso. Touchez la carte, ou faites-la glisser du doigt, pour la retourner.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05s', steps: [
      { sect: 'accueil', sel: ['#catBtn'], t: 'Catéchèse', p: 'Les sacrements et bénédictions ont quitté la page Prières : ils sont maintenant dans la Catéchèse : le petit livre à côté des réglages, en haut de la page Aujourd’hui, avec le guide pour découvrir la messe tridentine, la confession et les règles de l’Église.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05t', steps: [
      { sect: 'accueil', sel: ['main #view .today-card'], t: 'Le mois dans la carte du jour', p: 'Le mois du moment (par exemple le mois de l’Immaculée Conception) est maintenant dans la carte du haut, avec la messe du jour. La petite flèche en bas à droite le replie pour ne garder que la messe du jour.' },
      { sect: 'accueil', list: true, sel: '#lxBtn', t: 'Lectures de l’année', p: 'La Bible en un an et l’Imitation de Jésus-Christ sont réunies sous un seul bouton, « Lectures de l’année », qui montre où vous en êtes.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05u', steps: [
      { sel: '#gear', g: 'tap', a: 'À vous : touchez les réglages.', after: 'settings', t: 'Sauvegarde automatique', p: 'Dans l’application installée, vos données (carnet, journal, intentions, avancée des lectures, réglages) sont gardées toutes seules dans le compte de votre téléphone, et reviennent sur un nouveau téléphone. Personne d’autre n’y a accès. La case est dans les réglages, rubrique de l’application.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05v', steps: [
      { sect: 'accueil', list: true, sel: '#lxBtn', t: 'La bibliothèque', p: '« Lectures de l’année » devient une bibliothèque : chaque livre a sa couverture et montre où vous en êtes. Nouveau : l’Introduction à la vie dévote de saint François de Sales, un chapitre par jour.' },
      { t: 'Comme un vrai livre', p: 'Chaque chapitre s’ouvre comme une page de livre ancien. Glissez le doigt sur le côté pour tourner les pages, puis touchez le sceau « J’ai lu ce chapitre ». Un rappel vous attend le soir si la lecture n’est pas faite, et quand un livre est fini, on vous propose le suivant.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05w', steps: [
      { sect: 'accueil', list: true, sel: '#lxBtn', t: 'Un vrai livre en plein écran', p: 'Les livres et la Bible s’ouvrent maintenant sur tout l’écran, sans texte caché. La page se tourne comme une vraie page, et en bas vous voyez « Page 3 sur 12 » et combien il en reste dans le chapitre.' },
      { t: 'Surligner et garder', p: 'Touchez un verset ou un paragraphe : vous pouvez le surligner en couleur, l’enregistrer dans « Mes passages » (dans les Lectures de l’année) ou le partager en image. Touchez les bords de la page pour la tourner.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05x', steps: [
      { sect: 'accueil', list: true, sel: '#lxBtn', t: 'Le Combat spirituel', p: 'Nouveau livre dans les Lectures de l’année : Le Combat spirituel de Laurent Scupoli, suivi de « La paix de l’âme ». 81 chapitres, un par jour, dans la traduction ancienne du Père Brignon.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05y', steps: [
      { sect: 'prieres', list: true, sel: ['.tabs [data-sect="prieres"]'], t: 'Cartes en plein écran', p: 'Chaque prière est maintenant une grande carte qui prend tout l’écran. Elle arrive comme une carte qu’on tire d’un jeu. Touchez-la ou glissez de côté pour la retourner en latin.' },
      { t: 'L’Office en jeu de cartes', p: 'La Liturgie des heures et le Petit Office de la Vierge sont maintenant un jeu de cartes : une carte par partie (psaume, capitule, Magnificat, oraison…). Glissez vers le haut ou touchez › pour tirer la carte suivante. « Changer » en haut permet de choisir l’heure et le jour.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-05z', steps: [
      { sect: 'prieres', list: true, sel: ['.tabs [data-sect="prieres"]'], t: 'D’une prière à l’autre', p: 'Dans une rubrique (pendant la messe, après la messe…), chaque prière est une carte : elle reste en place, son texte défile dedans, et la toucher la retourne.' },
      { t: 'Le chapelet en carte', p: 'Dans le chapelet pas à pas, quand vous faites glisser le texte vers le haut, la prière s’affiche en grande carte de prière.', ic: 'logo' },
      { t: 'Deux pages sur grand écran', p: 'Sur un téléphone pliable ouvert ou une tablette en largeur, les livres s’ouvrent sur deux pages, comme un vrai livre.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-06a', steps: [
      { t: 'La barre du chapitre', p: 'Dans les livres, la petite barre en bas suit votre lecture du chapitre : elle se remplit et s’illumine à mesure que vous avancez.', ic: 'logo' },
      { t: 'Une croix pour finir', p: 'Quand vous avez lu un chapitre, « Deo grátias » s’affiche maintenant avec une croix dorée.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-06b', steps: [
      { sel: '.tabs button[data-sect="messe"]', t: 'Avant la messe', p: 'En touchant l’onglet Messe, un rappel vous invite à mettre le téléphone en mode avion et à couper les notifications et le son. Vous pouvez ne plus l’afficher.' },
      { sect: 'accueil', sel: '#gear', t: 'Les réglages', p: 'Le bouton des réglages est maintenant seulement en haut de la page Aujourd’hui.' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-06c', steps: [
      { t: 'Les gestes des cartes', p: 'Pour les cartes de la messe et de la Liturgie des heures : glissez vers la gauche pour la carte suivante, vers la droite pour la précédente, et touchez la carte pour la retourner (latin, traduction ou partition).', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-06d', steps: [
      { t: 'Retourner une carte', p: 'Touchez une carte : elle se soulève et se retourne comme dans un jeu de cartes, avec un reflet doré. Le texte de la messe a retrouvé sa taille normale ; s’il est long, il défile dans la carte.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07a', steps: [
      { t: 'Les cartes en largeur', p: 'Tournez le téléphone : les cartes restent. Pour la messe, la carte prend tout l’écran, sans passer sous l’encoche. Le bouton plein écran (quatre petits coins) cache la barre du haut et celle du bas ; en plein écran, le bouton rond fait revenir les barres. La première carte de la messe montre le jour : nom de la messe, couleur, classe.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },    { id: '2026-12-07b', steps: [
      { sect: 'messe', sel: ['#view .dk-cur > .cfs', '#day > .cfs'], t: 'Plein écran', p: 'Le bouton rond en haut à droite de la carte agrandit la carte sur tout l’écran ; touchez-le encore pour la rétrécir. Le bouton violet en haut à gauche retourne la carte du côté de la partition.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },    { id: '2026-12-07c', steps: [
      { t: 'Les chants en cartes', p: 'Dans Chants, chaque chant ouvert est une carte : le texte devant, la partition derrière (touchez la carte pour la retourner). La carte reste en place : seul le texte défile.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },    { id: '2026-12-07d', steps: [
      { t: 'Prières et chants en cartes', p: 'Les cartes des prières et des chants ont le même format que celles de la messe : elles restent en place, leur texte défile dedans, et les toucher les retourne. On ne glisse plus d’une prière ou d’un chant à l’autre.', ic: 'logo' },
      { t: 'Mes couronnes', p: 'Les récompenses de vos prières s’appellent maintenant des couronnes : « Mes couronnes » sur la page Aujourd’hui.', ic: 'logo' },
      { t: 'Des cartes qui restent en place', p: 'Messe, prières et chants : la carte reste fixe et seul son texte défile quand il est long. Toutes les bulles ont maintenant les couleurs des cartes, avec leur bord doré.', ic: 'logo' },
      { t: 'Avant de jouer une partition', p: 'Avant de jouer une partition à voix haute, l’application demande si vous êtes dans une église, pour que le son ne parte pas d’un coup pendant la messe.', ic: 'logo' },
      { sect: 'chants', t: 'La traduction des chants', p: 'Dans les chants, le bouton des traductions, en haut, affiche ou cache la traduction ; elle est présentée comme celle de la messe.', ic: 'logo' },
      { sect: 'prieres', t: 'Comme le bréviaire', p: 'Prières, chants, bréviaire et lectures s’ouvrent désormais sur toute la hauteur de l’écran, avec un fond uni et un simple « Retour » en haut.', ic: 'logo' },
      { sect: 'messe', t: 'La messe toujours en cartes', p: 'À chaque ouverture de l’appli, et une fois la messe finie, la messe repart en cartes, à la première carte. La recherche trouve aussi les prières de l’ordinaire, comme le Confiteor, et ouvre la bonne carte.', ic: 'logo' },
      { sect: 'messe', t: 'Pendant la messe', p: 'L’écran reste allumé pendant la messe en cartes. Touchez le bas d’une carte pour passer à la suivante, pincez-la pour grossir ou réduire le texte. Dans les réglages, le mode église rend l’écran sombre et doux.', ic: 'logo' },
      { sect: 'messe', t: 'Après la messe', p: 'La dernière carte propose l’action de grâces, le Te Deum, les prières après la messe basse et la préparation à la communion.', ic: 'logo' },
      { sect: 'prieres', t: 'Vos favoris', p: 'Touchez l’étoile en haut d’une prière ou d’un chant : il apparaît dans « Mes favoris », en haut de la liste.', ic: 'logo' },
      { t: 'Rappels et hors ligne', p: 'Dans les réglages : un rappel de confession le samedi, et « Tout télécharger » pour que tout marche sans réseau. Un appui long sur l’icône de l’appli ouvre la messe du jour, le bréviaire ou le chapelet.', ic: 'logo' },
      { sect: 'prieres', t: 'Les indulgences', p: 'En bas des prières qui en ont une (Angélus, Souvenez-vous, litanies, chapelet, chemin de croix…), touchez « Indulgence » pour voir ce qu’elle demande, d’après le Manuel des indulgences.', ic: 'logo' },
      { t: 'Le calendrier moderne', p: 'Dans les réglages, rubrique « Affichage », choisissez le calendrier 1962 ou le calendrier moderne : l’accueil et le calendrier montrent alors les fêtes du calendrier actuel, avec l’année A, B ou C. La messe reste celle du missel de 1962.', ic: 'logo' },
      { sect: 'accueil', t: 'Un seul style', p: 'L’appli garde désormais un seul style, plus simple et plus lisible : l’effet de verre a été retiré.', ic: 'logo' },
      { sect: 'messe', t: 'Téléphones pliants', p: 'Ouvert à moitié comme un livre, la carte de la messe s’étale sur les deux écrans : le texte à gauche, la partition à droite. Posé en chevalet, le texte reste en haut. Rien ne tombe dans le pli.', ic: 'ok' },
      { sect: 'accueil', sel: '#lxBtn', t: 'Les lectures de l’année', p: 'Les lectures de l’année (la Bible en un an, l’Imitation, les livres) s’ouvrent maintenant par le petit livre en haut de la page Aujourd’hui, à côté du chapelet. Se confesser est dans la Catéchèse.', ic: 'ok' },
      { t: 'Le bréviaire en plein écran', p: 'Dans le bréviaire, le bouton aux quatre petits coins (en haut à droite) cache la tête de page et la barre de l’heure : les cartes prennent tout l’écran. Le bouton rond, en bas à droite, les fait revenir. Votre choix est gardé.', ic: 'ok' },
      { sect: 'prieres', sel: ['.libfeat [data-cn-open]'], t: 'L’examen particulier', p: 'Dans « Mon carnet de prière », onglet Examen : la méthode de saint Ignace. Choisissez un seul défaut à combattre (ou une vertu), comptez vos chutes à midi et le soir, et voyez sur 14 jours si vous progressez. Tout reste dans votre téléphone.', ic: 'ok' },
      { sect: 'chants', sel: ['.libfeat [data-gr-open]'], t: 'Apprendre à lire le grégorien', p: 'En haut de la page Chants : six leçons courtes (la portée, les clés, les notes, les neumes, les signes) avec un petit exemple à écouter. Ensuite, vous suivrez sans peine les partitions de la messe.', ic: 'ok' },
      { sect: 'prieres', t: 'Pour les prêtres et les vocations', p: 'Une nouvelle rubrique dans les Prières : pour les prêtres, pour les vocations, « Priez le maître de la moisson », Notre-Dame Reine du clergé, et l’oraison du Missel pour un prêtre défunt. Le jeudi, jour du sacerdoce, elle est signalée « En ce moment » ; un rappel le jeudi soir peut être activé dans les réglages.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07e', steps: [
      { sect: 'accueil', list: true, sel: '#lxBtn', t: 'Sainte Thérèse : Histoire d’une âme', p: 'Un nouveau livre dans les Lectures de l’année (l’icône du livre, en haut d’Aujourd’hui) : l’Histoire d’une âme de sainte Thérèse de l’Enfant-Jésus, édition de 1912. Le récit de sa vie en lectures d’un quart d’heure, puis ses conseils, ses prières, ses lettres et ses poésies.', ic: 'ok' },
      { sect: 'chants', sel: ['.libfeat [data-gr-open]'], t: 'Le grégorien en 24 leçons', p: 'Le cours de grégorien (en haut de la page Chants) compte maintenant 24 leçons, pensées pour quelqu’un qui n’a jamais lu de musique : la portée, les clés, le nom des notes, les neumes, le rythme, les modes, la psalmodie, le latin chanté. Chaque leçon montre un vrai chant et se termine par « J’ai compris ».', ic: 'ok' },
      { sect: 'chants', sel: ['.libfeat [data-gr-open]'], t: 'Les exercices et l’exercice du jour', p: 'Des exercices pour lire (nommer les notes, reconnaître les neumes), pour l’oreille (plus haut ou plus bas, les intervalles) et pour la voix : l’application écoute votre voix et vous dit si vous chantez juste. Rien n’est enregistré ni envoyé. Chaque jour, un nouvel exercice vous attend dans « Apprendre à lire le grégorien », même quand les leçons sont finies.', ic: 'ok' },
      { sect: 'accueil', sel: ['#catBtn'], t: 'Les petits quiz de la Catéchèse', p: 'Dans chaque rubrique de la Catéchèse (la messe, les sacrements, la vie chrétienne), un petit quiz pour vérifier ce que vous avez compris. Après chaque réponse, une courte explication, puis « J’ai compris ». Chaque bonne réponse trouvée pour la première fois donne un point pour vos couronnes, et trois nouvelles couronnes sont à gagner.', ic: 'ok' },
      { sect: 'accueil', sel: ['#catBtn'], t: 'La Catéchèse en rubriques', p: 'La Catéchèse est rangée en rubriques, comme les réglages : la messe, les sacrements, la vie chrétienne, le chant grégorien. Chaque partie montre où vous en êtes, et « Mon avancement » en haut fait le total.', ic: 'ok' },
      { sect: 'accueil', sel: ['#catBtn'], t: 'Le lexique de la liturgie', p: 'Dans la Catéchèse : introït, secrète, chasuble, Quatre-Temps… près de cent mots de la messe expliqués simplement, avec une recherche. Dans la messe, les titres soulignés en pointillé s’expliquent d’un toucher.', ic: 'ok' },
      { sect: 'accueil', sel: ['#catBtn'], t: 'Ornements et gestes du prêtre', p: 'Dans la Catéchèse : les vêtements du prêtre dans l’ordre où il les met, ce que disent les couleurs, les vases et linges sacrés, et le sens des gestes de la messe (mains étendues, baiser de l’autel, pouce et index joints…).', ic: 'ok' },
      { sect: 'prieres', t: 'La prière du soir en famille', p: 'Une nouvelle rubrique dans les Prières, « Le soir en famille » : sept cartes à faire glisser (se rassembler, dire merci, demander pardon, Notre Père et Je vous salue, les intentions des enfants, confier la nuit, bénir les enfants), avec ce que dit le père et ce que tous répondent. Uniquement des prières traditionnelles. Le soir, elle apparaît dans « En ce moment ».', ic: 'ok' },
      { t: 'Grand texte', p: 'Dans les réglages, rubrique Affichage : « Grand texte » agrandit le texte de la messe, des prières et des cartes, le rend plus contrasté, et élargit les boutons. Pratique pour les yeux fatigués.', ic: 'ok' },
      { sect: 'prieres', t: 'La neuvaine du moment', p: 'En haut de la page Prières, dans « En ce moment », la neuvaine en cours apparaît à côté du chapelet du jour, avec le jour où vous en êtes. Touchez-la pour prier. Le vendredi, le chemin de croix y est aussi.', ic: 'ok' },
      { sect: 'accueil', list: true, sel: '#lxBtn', t: 'Choisir ses lectures du jour', p: 'Dans les Lectures de l’année, rubrique « Aujourd’hui » : glissez un livre vers la gauche pour faire apparaître « Retirer », comme sur iPhone, et vers la droite pour refermer. « Modifier » affiche un moins rouge pour retirer un livre et un plus vert pour en ajouter un. Votre avancée de lecture est gardée.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07f', steps: [
      { sect: 'prieres', t: 'Le chemin de croix en cartes', p: 'Comme pour le chapelet : touchez le texte de la station, ou le bouton FR / LA en haut, et la carte se retourne pour passer du français au latin. Cela marche aussi quand la carte est agrandie.', ic: 'ok' },
      { t: 'Toujours la taille de base', p: 'En passant d’une page à l’autre, les cartes de la messe, du bréviaire, du chapelet et du chemin de croix reviennent à leur taille de base, jamais en plein écran. Tout est en cartes : l’option « Affichage en cartes » a donc été retirée des réglages.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07g', steps: [
      { sect: 'prieres', t: 'La neuvaine en plein écran', p: 'Dans une neuvaine, le bouton aux quatre petits coins, en haut à droite, met la neuvaine en plein écran ; le bouton rond en bas à droite la remet à sa taille de base.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07h', steps: [
      { sect: 'chants', t: 'Prières et chants en plein écran', p: 'Quand une prière ou un chant est ouvert en carte, le bouton aux quatre petits coins, en haut à droite à côté de l’étoile, met la carte en plein écran. Le bouton rond en bas à droite la remet à sa taille de base, comme pour la messe, le bréviaire et la neuvaine. En changeant de page, la carte revient toujours à sa taille de base.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07i', steps: [
      { sect: 'prieres', t: 'Agrandir le chemin de croix', p: 'Comme pour le chapelet, la petite poignée au-dessus du texte du chemin de croix agrandit la carte ; touchez-la encore pour la remettre à sa taille de base.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07j', steps: [
      { sect: 'prieres', t: 'Le cadre doré du chapelet et du chemin de croix', p: 'Agrandies, les cartes du chapelet et du chemin de croix ont le même cadre que les autres cartes, avec les motifs dorés en haut et en bas ; le texte défile à l’intérieur et s’efface avant les motifs.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07k', steps: [
      { sect: 'chants', sel: ['.libfeat [data-gr-open]'], t: 'L’exercice du jour', p: 'L’exercice de grégorien du jour se trouve maintenant dans « Apprendre à lire le grégorien », en haut de la page des leçons.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07l', steps: [
      { sect: 'accueil', t: 'Les Confessions de saint Augustin', p: 'Nouveau livre dans les Lectures de l’année : les Confessions de saint Augustin, en 274 lectures, livre après livre. Ajoutez-le à vos lectures du jour pour en lire un passage chaque jour.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07m', steps: [
      { sect: 'accueil', t: 'L’Abandon à la Providence divine', p: 'Nouveau livre dans les Lectures de l’année : L’Abandon à la Providence divine du P. de Caussade, le traité puis ses lettres de direction, en 125 lectures.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07n', steps: [
      { sect: 'accueil', t: 'Le Traité de l’amour de Dieu', p: 'Nouveau livre dans les Lectures de l’année : le Traité de l’amour de Dieu de saint François de Sales, dans son texte de 1616, en 203 lectures.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07o', steps: [
      { sect: 'accueil', t: 'Le Catéchisme de saint Pie X', p: 'Dans la Catéchèse, nouvelle rubrique « La doctrine chrétienne » : le Grand catéchisme de saint Pie X, en questions et réponses, une leçon courte par jour (traduction française de 1906). Il est aussi dans les Lectures de l’année.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true },
    ] },
    { id: '2026-12-07p', steps: [
      { sect: 'accueil', t: 'Quiz du catéchisme', p: 'Après chaque leçon du Catéchisme de saint Pie X, un petit quiz de trois questions, et à la fin de chaque chapitre, un quiz sur l’ensemble. Les questions et les réponses sont celles du catéchisme lui-même. Chaque bonne réponse trouvée une première fois compte pour vos couronnes.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-07q', steps: [
      { sect: 'accueil', t: 'Des couronnes pour tout', p: 'Chaque prière cochée, chaque bonne réponse aux quiz et chaque chapitre lu vous donne une couronne. La régularité est récompensée : une par jour de prière, deux de plus quand tout le programme est fait, cinq par semaine de suite, et dix par haut fait.', ic: 'ok' },
      { sect: 'accueil', t: 'Ce que vos couronnes débloquent', p: 'Plus vous avez de couronnes, plus vous débloquez d’ornements pour vos livres : parchemins, couleur du signet, lettrines enluminées, ornements, parchemin bleu nuit et sceau d’or. Choisissez-les dans « Mes couronnes ».', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-07r', steps: [
      { sect: 'accueil', t: 'Icônes et fonds d’écran à débloquer', p: 'Vos couronnes débloquent aussi de nouvelles icônes pour l’appli, des fonds d’écran vitraux (Annonciation, Nativité, Résurrection, Pentecôte, Couronnement de Marie) et, à 120 couronnes, votre propre photo en fond d’écran. Tout se choisit dans « Mes couronnes ».', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-07s', steps: [
      { sect: 'accueil', t: 'Encore plus à débloquer', p: 'Avec vos couronnes : la couleur de l’appli, des coins enluminés et un petit vitrail du jour sur la carte du jour, de nouveaux grains pour le chapelet (nacre, ambre, jade, cèdre, vermeil), une cloche pour les rappels, un ruban et un sceau sur les cartes de la messe, et le titre que vos amis voient à côté de votre prénom. Tout se choisit dans « Mes couronnes ».', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-07t', steps: [
      { sect: 'accueil', sel: ['main #view .hm-mois'], t: 'Le mois du moment, plus complet', p: 'La carte du mois propose maintenant plusieurs prières à cocher (elles comptent pour vos couronnes), la pratique traditionnelle du mois et les grandes fêtes à venir.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-07u', steps: [
      { sect: 'chants', sel: ['.libfeat [data-gr-open]'], t: 'Le chant de la semaine', p: 'Dans « Apprendre à lire le grégorien » : chaque semaine, un chant choisi selon le temps liturgique (cette semaine de l’Avent, l’Alma Redemptoris Mater). Écoutez-le, puis chantez-le phrase par phrase avec le micro : une aiguille vous dit si vous êtes juste. Rien n’est enregistré.', ic: 'ok' },
      { sect: 'chants', t: 'Les exercices rapportent des couronnes', p: 'Chaque note juste et chaque bonne réponse aux exercices de grégorien donne une couronne, une fois par jour pour chaque exercice. Les boutons des exercices s’ouvrent de nouveau correctement.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-07v', steps: [
      { sect: 'accueil', sel: ['#catBtn'], t: 'La Somme théologique de saint Thomas', p: 'Nouveau livre dans les Lectures de l’année et dans la Catéchèse (La doctrine chrétienne) : un article par jour, la question posée et la réponse de saint Thomas, sans les objections. Traduction de l’abbé Drioux (1851).' },
      { t: 'Catéchisme relu', p: 'Des phrases abîmées par la lecture des vieux scans ont été corrigées dans le Catéchisme de saint Pie X et dans ses quiz.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-07w', steps: [
      { sect: 'messe', t: 'Le déroulement de la messe revu', p: 'Dans « Messe entière », le Sanctus et l’Agnus Dei ont maintenant chacun leur carte, suivie des prières avant la communion. Chaque « Dominus vobiscum » est à sa place, au début de la Collecte, de l’Évangile, de l’Offertoire, de la Préface et de la Postcommunion.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-07x', steps: [
      { sect: 'messe', t: 'La messe en paysage', p: 'Téléphone couché : les indications en rouge sont au-dessus, sur toute la largeur, et chaque phrase latine a sa traduction juste en face, en gris clair et en italique, comme en portrait.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-07y', steps: [
      { sect: 'messe', t: 'La communion des fidèles', p: 'Dans « Messe entière », une carte à part montre l’Ecce Agnus Dei et les trois « Dómine, non sum dignus », avec le geste : on se frappe la poitrine à chacun. Les ablutions suivent sur leur propre carte.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-07z', steps: [
      { sect: 'messe', sel: ['main #credoPick'], t: 'Choisir le Credo', p: 'En haut de la messe, à côté du bouton PDF, un menu choisit le Credo chanté (Credo I à VI) quand la messe en a un. Le choix vaut pour toutes les messes.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08a', steps: [
      { sect: 'prieres', t: 'Partager une carte de prière', p: 'Le bouton « Partager en image » d’une prière donne maintenant la carte elle-même : cadre doré, motifs en haut et en bas, indications en rouge. Une longue prière n’est plus coupée : elle est partagée en plusieurs images (1/3, 2/3…).', ic: 'ok' },
      { t: 'Indications corrigées', p: 'Dans le Te Deum et d’autres prières, les indications comme « On s’incline » s’affichent en rouge, sans signes bizarres autour.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08b', steps: [
      { sect: 'messe', sel: ['main #view .mc-deck [data-dk="next"]'], t: 'Des flèches sur les cartes de la messe', p: 'En bas de chaque carte de la messe, une flèche › passe à la carte suivante et une flèche ‹ revient à la précédente. On peut toujours glisser la carte vers la gauche ou vers la droite. Sur les premières cartes, la flèche › bouge un peu pour montrer le chemin.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08c', steps: [
      { t: 'Une application plus simple', p: 'La carte des lieux de messe, « Trouver une messe », « Mes messes » et les rappels avant la messe ont été retirés. Missale Fidelium se consacre à la messe, aux chants et à la prière. L’application ne demande plus jamais votre position.', ic: 'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08d', steps: [
      { sect:'messe', sel:['#view'], t:'Toujours la messe entière', p:'La messe s’affiche maintenant toujours en entier : l’ordinaire et le propre du jour, du début à la fin. Le choix « Propre / Messe entière » a été retiré.', ic:'ok' },
      { sect:'chants', sel:['#view'], t:'Venez, divin Messie : la partition', p:'Le cantique de l’Avent « Venez, divin Messie » a maintenant sa partition (mélodie seule) que l’on peut écouter, et deux couplets de plus.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08e', steps: [
      { sect:'messe', sel:['#view'], t:'Les cartes s’expliquent toutes seules', p:'La première carte de la messe montre comment faire : glisser pour avancer, toucher pour voir la partition. En bas de chaque carte, vous voyez ce qui vient ensuite.', ic:'ok' },
      { sect:'messe', sel:['#view'], t:'Le sermon', p:'Après l’évangile, une carte « Sermon » permet de noter ce que vous voulez retenir. Vos notes restent sur votre téléphone, avec celles des messes précédentes.', ic:'ok' },
      { sect:'messe', sel:['#view'], t:'Le Credo au choix', p:'Au dos de la carte Credo, à côté de la partition, choisissez le Credo que l’on chante.', ic:'ok' },
      { sect:'messe', sel:['#view'], t:'Antienne et chant de sortie', p:'Après la messe, deux cartes : l’antienne à la Vierge (celle du temps, ou une autre au choix) et un chant de sortie, avec leurs partitions. Puis l’action de grâces.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08f', steps: [
      { sect:'messe', sel:['#view'], t:'Les chants de sortie dès la première carte', p:'Sur la première carte de la messe, choisissez un ou deux chants de sortie. Ils viennent à la fin de la messe, chacun sur sa carte avec sa partition.', ic:'ok' },
      { sect:'messe', sel:['#view'], t:'Revenir en arrière', p:'Le petit mode d’emploi de la première carte rappelle aussi qu’on glisse vers la droite pour revenir à la partie précédente.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08g', steps: [
      { sect:'prieres', sel:['#ddBtn'], t:'Les catégories dans un menu', p:'Comme pour les parties de la messe, toutes les catégories de prières sont maintenant dans le menu « Catégories », en haut à côté de « Rechercher ».', ic:'ok' },
      { sect:'chants', sel:['#ddBtn'], t:'Pareil pour les chants', p:'Antiennes à la Vierge, mes cantiques, chants du temps… : tout est dans le menu « Catégories » en haut de la page Chants.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08h', steps: [
      { sect:'messe', sel:['#calBtn'], t:'Le calendrier, comme le chapelet', p:'Le calendrier s’ouvre maintenant sur sa propre page. « ‹ Retour » vous ramène à la messe, à l’endroit ou à la carte où vous étiez.', ic:'ok' },
      { sect:'messe', sel:['#view'], t:'Une carte plus grande', p:'La carte de la messe prend plus de place sur l’écran. Et en revenant à la Messe depuis un autre onglet, vous retrouvez la carte où vous étiez.', ic:'ok' },
      { sect:'accueil', sel:['#gear'], t:'Cartes ou défilement : dans les Réglages', p:'Le bouton des cartes a quitté le haut de la Messe. Pour lire la messe en cartes ou en défilement, allez dans Réglages › Messe et chants › Affichage de la messe.', ic:'ok' },
      { sect:'messe', sel:['#day'], t:'Le Credo en semaine', p:'Les jours où les rubriques ne prévoient pas le Credo, la première carte propose « Ajouter le Credo », si votre prêtre le dit. Et en plein écran, une carte retournée reste du côté de la partition. En cartes, la bulle des partitions disparaît du haut : les partitions sont au dos des cartes.', ic:'ok' },
      { sect:'chants', sel:['#ddBtn'], t:'Votre partition en photo', p:'Dans Chants › Mes cantiques, « Ajouter un cantique » permet maintenant de prendre la partition en photo (une photo par page). Elle s’affiche au dos de la carte du cantique, et la loupe l’agrandit. La photo reste dans votre téléphone.', ic:'ok' },
      { sect:'messe', sel:['#view .dk-cur > .cfs', '#day > .cfs'], t:'Plein écran sur la carte', p:'Le bouton pour agrandir ou rétrécir est maintenant sur la carte, en haut à droite : à la messe, dans les prières, les chants et le bréviaire.', ic:'ok' },
      { sect:'messe', sel:['#view .dk-cur .cpl', '#view .cpl'], t:'La partition d’un geste', p:'Quand une carte a une partition, un bouton violet avec une note apparaît en haut à gauche : la carte se retourne du côté de la partition.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08i', steps: [
      { sect:'messe', sel:['#view .mc-deck'], t:'Des partitions plus grandes', p:'Au dos des cartes, les partitions sont plus grandes. Pincez la partition avec deux doigts pour l’agrandir ou la réduire, comme pour le texte : elle se redessine à la nouvelle taille, et ce réglage est gardé.', ic:'ok' },
      { sect:'messe', sel:['#view .dk-cur > .cpl', '#view .cpl'], t:'Voir la partition d’un geste', p:'Le bouton avec une note, en haut à gauche de la carte, la retourne du côté de la partition. Le bouton d’agrandissement, en haut à droite, est posé sur chaque carte et part avec elle.', ic:'ok' },
      { sect:'messe', sel:['#gear'], t:'Les réglages sur chaque page', p:'Le bouton des réglages est revenu tout en haut à droite, sur toutes les pages : Aujourd’hui, Prières, Messe et Chants. Dans la Messe, le calendrier est juste à côté.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08j', steps: [
      { sect:'accueil', sel:['#lxBtn'], t:'Les lectures de l’année sur Aujourd’hui', p:'Le petit livre des lectures (la Bible en un an, l’Imitation, les livres) est maintenant en haut de la page Aujourd’hui. Dans Chants, le bouton des traductions a quitté la barre du haut : le réglage reste dans les Réglages.', ic:'ok' },
      { sect:'chants', sel:['#ddBtn'], t:'Créer un cantique : une vraie page', p:'Créer un cantique, proposer une messe ou signaler une faute s’ouvre maintenant sur une page entière, comme le bréviaire, avec « ‹ Retour » en haut à gauche.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08k', steps: [
      { sect:'messe', sel:['#view .dk-cur', '#view .mc-deck'], t:'Les cartes à la couleur du jour', p:'Le cadre, les motifs et les boutons de toutes les cartes (messe, prières, chants, bréviaire) prennent la couleur liturgique du jour : violet, blanc et or, rouge, vert, rose ou noir.', ic:'ok' },
      { sect:'prieres', sel:['#ddBtn'], t:'Retourner une prière d’un geste', p:'Sur les cartes de prière, le bouton en haut à gauche (l’icône de traduction) retourne la carte vers l’autre langue, comme le bouton partition des chants.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08l', steps: [
      { sect:'accueil', sel:['#gear'], t:'Les pages descendent d’en haut', p:'Le bréviaire, les réglages, les lectures, les livres et les pages pour créer un cantique ou proposer une messe s’ouvrent maintenant en descendant du haut de l’écran. Sur les petits téléphones, les boutons du haut sont aussi un peu plus grands.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08m', steps: [
      { sect:'prieres', sel:['.libfeat [data-ro-open]', '#roBtn'], t:'Le chapelet descend d’en haut', p:'Le chapelet et le chemin de croix s’ouvrent eux aussi en descendant du haut de l’écran, et remontent quand on touche « Retour ».', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08n', steps: [
      { sect:'messe', sel:['#calBtn'], t:'Le calendrier descend d’en haut', p:'Le calendrier s’ouvre lui aussi en descendant du haut de l’écran, et remonte quand on le referme.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08o', steps: [
      { sect:'messe', sel:['#view .dk-cur', '#view .mc-deck'], t:'Cadres et motifs dorés', p:'Sur toutes les cartes, le contour et les petits motifs restent dorés. Les boutons des cartes, eux, prennent la couleur liturgique du jour.', ic:'ok' },
      { sect:'prieres', sel:['.libfeat [data-ro-open]', '#roBtn'], t:'Chapelet : le bouton traduction', p:'Dans le chapelet et le chemin de croix, le petit bouton en haut à gauche du texte passe du français au latin, comme sur les cartes de prière.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08p', steps: [
      { sect:'messe', sel:['#view .sortie-row', '#day'], t:'Chants de sortie : deux menus', p:'Sur la première carte de la messe, choisissez d’abord une catégorie (cantiques, à la Vierge, au Saint-Sacrement…), puis le chant de cette catégorie. La carte du sermon offre aussi plus de place pour écrire.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08q', steps: [
      { sect:'messe', sel:['#view .dk-cur .dk-cfoot', '#view .mc-deck'], t:'Les flèches suivent la carte', p:'À la messe, les flèches ‹ › et « Ensuite » sont attachées à chaque carte : elles bougent avec elle quand vous la faites glisser.', ic:'ok' },
      { sect:'prieres', sel:['#ddBtn'], t:'Flèches sur les prières et les chants', p:'Sur une carte de prière ou de chant, les flèches ‹ › en bas passent à la prière (ou au chant) d’à côté dans la même rubrique, comme en glissant.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08r', steps: [
      { sect:'messe', sel:['#tabGrip', '.tabs'], t:'Cacher la barre du bas', p:'Glissez la barre du bas vers le bas pour la cacher : la carte s’agrandit. La petite flèche au-dessus le rappelle ; une fois la barre cachée, elle pointe vers le haut : glissez vers le haut tout en bas de l’écran (ou touchez la flèche) pour la faire revenir.', ic:'ok' },
      { sect:'messe', sel:['#view .sortie-row', '#day'], t:'Chants du temps', p:'Avec « Selon le temps », un second menu propose tous les chants qui conviennent en ce moment.', ic:'ok' },
      { sect:'prieres', sel:['.libfeat [data-ro-open]', '#roBtn'], t:'Chapelet en carte', p:'Dans le chapelet et le chemin de croix, une petite flèche montre qu’on peut agrandir la carte en glissant vers le haut. En plein écran, le bouton en haut à droite (ou glisser vers le bas) la réduit, et les flèches ‹ › sont sur la carte.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08s', steps: [
      { sect:'accueil', sel:['#catBtn'], t:'Les commandements', p:'Dans la Catéchèse, rubrique « La vie chrétienne » : les dix commandements de Dieu et les commandements de l’Église, selon le Catéchisme de saint Pie X, avec la forme rimée des anciens catéchismes et le texte de l’Exode.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08t', steps: [
      { sect:'prieres', sel:['.libfeat [data-ro-open]', '#roBtn'], t:'Chapelet : bouton plein écran', p:'Dans le chapelet et le chemin de croix, le bouton en haut à droite affiche la prière en grande carte, et la réduit. Glisser le doigt sur le texte, à gauche ou à droite, passe simplement à la prière suivante ou précédente.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08u', steps: [
      { sect:'prieres', t:'Neuvaines : jours et plein écran', p:'Sur la carte d’une neuvaine, les flèches en bas passent d’un jour à l’autre, avec l’intention de chaque jour. Le bouton en haut à droite met la carte en plein écran.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08v', steps: [
      { sect:'prieres', t:'La bougie « J’ai prié »', p:'En bas de chaque carte de prière, touchez la bougie quand vous avez prié : elle s’allume, « Deo gratias », et vous gagnez une couronne.', ic:'ok' },
      { sect:'messe', t:'Antienne et chant de sortie', p:'Sur la première carte de la messe, et dans la bulle de la messe du jour d’Aujourd’hui : choisissez l’antienne à la Vierge, puis le chant de sortie (catégorie, puis chant). Le PDF les imprime avec leurs partitions.', ic:'ok' },
      { sect:'accueil', t:'Credo et chants depuis Aujourd’hui', p:'Dans la bulle de la messe du jour, le petit bouton « Credo et chants de fin » permet de choisir le Credo, l’antienne et le chant de sortie.', ic:'ok' },
      { sect:'messe', t:'Après la messe', p:'La dernière carte propose l’action de grâces, vos prières, un chapelet, le Te Deum et vos intentions.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08w', steps: [
      { sect:'prieres', sel:['.libfeat [data-ro-open]', '#roBtn'], t:'Chapelet et chemin de croix', p:'En plein écran, le fond de la carte montre le vitrail du mystère médité, ou l’image de la station ; les cartes suivantes se devinent en dessous.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08x', steps: [
      { sect:'prieres', t:'Neuvaines : la bougie', p:'Sur la carte de la neuvaine, la bougie « J’ai prié » s’allume pour le jour d’aujourd’hui : « Deo gratias », et une couronne.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08y', steps: [
      { sect:'prieres', t:'Bréviaire : la bougie', p:'Le bréviaire s’ouvre toujours à la première carte. Sur la dernière, la bougie « J’ai prié » : « Deo gratias », et une couronne.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z1', steps: [
      { sect:'prieres', sel:['.libfeat [data-ro-open]', '#roBtn'], t:'Chapelet : un vrai paquet de cartes', p:'En plein écran, chaque prière du chapelet et du chemin de croix est une carte, avec son vitrail : en glissant ou avec les flèches, elle part sur le côté et la suivante monte du paquet.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z2', steps: [
      { sect:'prieres', t:'Deo gratias', p:'Quand vous allumez la bougie « J’ai prié » (prières, neuvaines, bréviaire), le grand « Deo gratias » apparaît, comme après un chapitre lu ; vos couronnes s’affichent ensuite.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z3', steps: [
      { sect:'prieres', t:'Glisser d’une prière à l’autre', p:'Sur une carte de prière ou de chant, glissez à gauche ou à droite : la carte part, et vous voyez déjà dessous la prière ou le chant suivant. Le chapelet et le chemin de croix font de même.', ic:'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z4', steps: [
      { sect:'messe', t:'Des cartes aux couleurs du jour', p:'Le fond des cartes rappelle la chasuble du prêtre, dans la couleur liturgique du jour : blanc, rouge, vert, violet, rose ou noir. Pour la messe, le bréviaire, les neuvaines, les prières et les chants.', ic:'logo' },
      { sect:'prieres', t:'Chapelet et chemin de croix', p:'Chaque carte montre l’image du mystère ou de la station, dès la première prière.', ic:'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z5', steps: [
      { sect:'prieres', t:'La carte se retourne', p:'Au chapelet et au chemin de croix en grand, touchez le milieu de la carte ou le bouton de traduction : toute la carte se retourne pour passer du français au latin, comme à la messe.', ic:'tap' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z6', steps: [
      { sect:'prieres', t:'Le style des cartes', p:'Dans les Réglages, choisissez le fond des cartes : Parchemin (crème en clair, gris en sombre), Chasuble (le tissu de la chasuble du jour) ou Teinté (le parchemin prend la couleur liturgique du jour, avec un voile pour bien lire).', ic:'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z7', steps: [
      { sect:'prieres', t:'Des cartes en verre', p:'Dans les Réglages, Style des cartes : Verre donne une vitre floutée, claire en mode clair et foncée en mode sombre. Verre teinté du jour la colore de la couleur liturgique du jour.', ic:'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z8', steps: [
      { sect:'accueil', t:'Bulles plus simples', p:'Les bulles et les fenêtres n’ont plus de vitrail : un fond uni en style Classique, du verre en style Verre, en clair comme en sombre.', ic:'logo' },
      { sect:'prieres', t:'Cartes neutres', p:'Nouveau choix dans Style des cartes : Neutre, un fond uni clair ou foncé.', ic:'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z9', steps: [
      { t:'Le style Verre', p:'Dans Réglages › Affichage, choisissez le style : Normal (barres et bulles à fond uni) ou Verre (verre dépoli). Puis Clair ou Sombre juste en dessous.', ic:'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z10', steps: [
      { t:'Style des cartes automatique', p:'Par défaut, les cartes suivent le style de l’application : fond uni en Normal, verre en Verre, clair ou sombre selon le thème. Dans les Réglages, vous pouvez aussi choisir Parchemin, Parchemin teinté du jour ou Chasuble du jour.', ic:'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z11', steps: [
      { sect:'prieres', t:'FR ou LA', p:'Sur les cartes des prières, du bréviaire, du chapelet et du chemin de croix, le bouton rond en haut à gauche montre la langue affichée : FR en français, LA en latin. Touchez-le pour passer de l’une à l’autre.', ic:'tap' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z12', steps: [
      { sect:'prieres', list: true, sel:['.libfeat [data-sn-open]'], t:'Mes notes de sermons', p:'À chaque messe, la carte « Sermon » repart vide. Vos notes sont rangées dans Prières › Mes notes de sermons, avec la date et la messe. Elles restent sur votre téléphone.', ic:'tap' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z13', steps: [
      { sect:'messe', t:'Partition et texte', p:'Sur une carte de la messe avec partition, le bouton en haut à gauche montre une note côté texte, et une icône de texte côté partition : touchez-le pour revenir au texte.', ic:'tap' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z14', steps: [
      { sect:'messe', t:'Chaque titre s’explique', p:'Tous les titres des cartes de la messe sont soulignés de petits points : touchez-les pour savoir ce que c’est et ce qui se passe à ce moment de la messe.', ic:'tap' },
      { sect:'messe', t:'Introït, Graduel, Offertoire, Communion', p:'Sous la partition, chaque ligne latine a maintenant sa traduction en gris juste dessous, comme pour le reste de la messe.', ic:'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z15', steps: [
      { sect:'messe', t:'Une carte par chant', p:'Le Graduel, l’Alléluia (ou le Trait en Carême) et la Séquence ont chacun leur carte, avec leur partition.', ic:'logo' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z16', steps: [
      { sect:'prieres', t:'Mes favoris', p:'Touchez l’étoile en haut d’une prière ou d’un chant. Vous le retrouvez dans « Mes favoris », tout en haut de la page et en premier dans le menu des catégories.', ic: 'tap' },
      { t:'Quoi de neuf, plus discret', p:'Après une mise à jour, une petite bulle en bas propose de voir les nouveautés. Elles restent dans les réglages, rubrique Aide : « Quoi de neuf ».', ic: 'logo' },
      { sect:'accueil', t:'Mon programme du jour en haut', p:'Sur la page Aujourd’hui, votre programme du jour est maintenant tout en haut, avant la fête du jour.', ic: 'scroll' },
      { t:'Écouter avec la voix du téléphone', p:'Épître et évangile du jour, Angélus, chapelet et chemin de croix : touchez « Écouter », le texte est lu par la voix du téléphone. La voix se choisit dans les réglages, rubrique Voix.', ic: 'tap' },
      { t:'Chapelet et chemin de croix', p:'Touchez à droite des grains (ou du cercle) pour avancer, à gauche pour revenir en arrière. Le bouton des options ouvre et ferme le panneau ; vos choix sont gardés.', ic: 'tap' },
      { sect:'chants', t:'Chants : latin ou français', p:'Sur la carte d’un chant grégorien, le bouton LA / FR en haut à gauche passe du texte latin à sa traduction française, qui s’écrit comme à la machine à écrire. Toucher le milieu de la carte la retourne vers la partition.', ic: 'tap' },
      { sect:'messe', sel:'#msTop', t:'Revenir au début de la messe', p:'Le bouton à la flèche, entre le menu des parties et la recherche, ramène à la première carte de la messe.', ic: 'tap' },
      { sect:'messe', t:'La carte garde toute la place', p:'Si vous avez caché la barre du bas, la carte de la messe reste agrandie quand vous revenez d’un autre onglet.', ic: 'swipe' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z17', steps: [
      { sect:'accueil', t:'Une phrase à chaque ouverture', p:'Sous « Bonjour », une petite phrase change à chaque ouverture : un verset de l’Écriture, ou un rappel selon le moment (chapelet, Angélus, examen du soir, neuvaine…).', ic: 'logo' },
      { sect:'prieres', t:'Vos favoris dans le menu', p:'Vos prières et chants favoris se trouvent dans le menu des catégories, en premier : « Mes favoris ».', ic: 'tap' },
      { t:'La voix sur le haut-parleur', p:'Sur iPhone, la lecture à voix haute sort maintenant sur le haut-parleur ou le casque, et non plus dans l’écouteur.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z18', steps: [
      { t:'Mes couronnes dans les réglages', p:'Dans les réglages, la ligne « Mes couronnes » ouvre directement la page de vos couronnes.', ic: 'tap' },
      { t:'Les cases se cochent toutes seules', p:'Quand l’épître, l’évangile ou l’Angélus est lu à voix haute jusqu’au bout, la case est cochée pour vous.', ic: 'ok' },
      { t:'La vie du saint à voix haute', p:'Dans la vie du saint du jour, touchez « Écouter la vie du saint » : le récit est lu par la voix du téléphone.', ic: 'tap' },
      { t:'Annonce des mystères et des stations', p:'Dans les options du chapelet et du chemin de croix, décochez « Annonce » pour ne plus voir le vitrail plein écran entre chaque dizaine ou chaque station.', ic: 'tap' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-08z19', steps: [
      { sect:'chants', t:'Ton simple ou ton solennel', p:'Les antiennes à la Vierge (Salve Regina, Alma Redemptoris Mater, Ave Regina cælorum, Regina cæli) ont deux mélodies. Au dos de la carte, touchez « Ton simple » ou « Ton solennel » : votre choix est retenu pour ce chant, et aussi à la messe.', ic: 'tap' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-14', steps: [
      { t:'Un nouveau visage', p:'Missale Fidelium a été redessiné : des titres plus grands, une écriture plus lisible pour les boutons, des bulles plus légères et un fond plus discret, pour que le texte de la messe et des prières passe en premier.', ic: 'ok' },
      { sect:'prieres', sel:['.libfeat [data-ro-open]'], t:'Prières, mieux rangées', p:'Le chapelet et le chemin de croix ne sont plus de petites icônes en haut : ils sont dans la liste « Prier », avec la journée de prière, les neuvaines et le bréviaire. « Mon carnet » réunit votre carnet et vos notes de sermons.', ic: 'tap' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-14b', steps: [
      { sect:'messe', sel:['#cardDock'], t:'Les boutons sous la carte', p:'Il n’y a plus de boutons sur les cartes. Une barre sous la carte, à portée du pouce, réunit tout : carte précédente et suivante, partition ou latin, « J’ai prié », plein écran. En plein écran, le bouton « Réduire » est au même endroit.', ic: 'tap' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-15', steps: [
      { sel: ['.tabs'], t:'Cinq onglets, chaque chose à sa place', p:'Aujourd’hui, Messe, Prier, Apprendre et Moi. Plus d’icônes sans nom en haut de l’écran : tout a un nom et une seule place.', ic: 'ok' },
      { sect:'prieres', sel:['main #view .seg2'], t:'Prier', p:'Les prières et les chants sont dans le même onglet : touchez « Prières » ou « Chants » en haut.', ic: 'tap' },
      { sect:'apprendre', sel:['main #view > :first-child'], t:'Apprendre', p:'La catéchèse, les Lectures de l’année, le grégorien et le lexique, autrefois derrière les petites icônes en haut d’Aujourd’hui.', ic: 'tap' },
      { sect:'moi', sel:['main #view .lr-set', 'main #view > :first-child'], t:'Moi', p:'Votre carnet, vos notes de sermons, vos couronnes, votre guide de prière, et les réglages (la roue n’est plus en haut de l’écran). Le Credo se choisit sur la première carte de la messe.', ic: 'tap' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-15b', steps: [
      { t:'De vrais vitraux', p:'Le chapelet et le chemin de croix commencent à recevoir de vrais vitraux à l’ancienne, comme dans les cathédrales du Moyen Âge : l’Annonciation, la Visitation, la Nativité, la Présentation, la Crucifixion, la Résurrection et la 3e station. Les autres arrivent bientôt.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-15c', steps: [
      { t:'Cartes plus grandes', p:'Les cartes des prières, des chants et des neuvaines prennent maintenant toute la largeur et toute la hauteur de l’écran, comme celles de la messe.', ic: 'ok' },
      { t:'Téléphone couché', p:'Quand le téléphone est couché, la barre des cartes passe en colonne fine sur le côté droit : tout l’écran reste pour le texte.', ic: 'ok' },
      { t:'Plein écran comme un livre', p:'En plein écran, la barre des cartes se cache. Touchez la carte une fois pour la faire revenir ; elle se cache de nouveau toute seule.', ic: 'tap' },
      { t:'Style Verre partout', p:'Si vous avez choisi le style Verre dans les réglages, toutes les listes, menus et barres sont maintenant en verre, en clair comme en sombre.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-15d', steps: [
      { t:'Les réponses de la messe', p:'Toutes les réponses entre le prêtre et les fidèles sont maintenant écrites sur les cartes : Orémus avant les oraisons, Deo grátias après l’épître, Glória tibi, Dómine et Laus tibi, Christe à l’évangile, Per ómnia sǽcula sæculórum avant la préface, et à la fin du dernier évangile.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-15e', steps: [
      { t:'Partition et traduction', p:'Toucher une carte ne la retourne plus. Pour voir la partition ou l’autre langue, touchez « Partition » ou « Latin » dans la barre sous la carte. Pour changer de carte : glissez à gauche ou à droite.', ic: 'ok' },
      { t:'Plein écran corrigé', p:'En plein écran, la carte reste dans l’écran, loin de l’encoche et de la barre du téléphone. En sortant du plein écran, la barre des cartes ne passe plus sur les onglets.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-18', steps: [
      { t:'Affichage corrigé', p:'Une vingtaine de défauts d’affichage corrigés sur tous les écrans : boutons qui se chevauchaient ou sortaient de l’écran, textes coupés, petite flèche posée sur le texte.', ic: 'ok' },
      { t:'Première carte de la messe', p:'Le mode d’emploi se lit en entier, et la carte tient sur deux colonnes quand le téléphone est couché.', ic: 'ok' },
      { t:'Barre des cartes', p:'Elle ne passe plus sur le calendrier, ni sur le chapelet et le chemin de croix agrandis.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
    { id: '2026-12-18b', steps: [
      { t:'Mon guide de prière', p:'En style Verre, la liste des livres défile de nouveau : on peut en choisir plusieurs et passer à la suite.', ic: 'ok' },
      { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }
    ] },
  ];
  const NEWS_ID = NEWS.length ? NEWS[NEWS.length - 1].id : '';
  const Tour = { i: 0, el: null, steps: TOUR };
  function tourTarget(st) {
    for (const s of [].concat(st.sel || [])) { const el = document.querySelector(s); if (el && getComputedStyle(el).visibility !== 'hidden') { const r = el.getBoundingClientRect(); if (r.width && r.height && r.bottom > 0 && r.top < window.innerHeight) return el; } }
    return null;
  }
  function startTour(steps) {
    Tour.steps = (steps || TOUR).filter(x => !x.skip || !x.skip());
    closeDD(); if (!$('#settings').hidden) closeSettings();
    if (Tour.el) Tour.el.remove();
    const el = document.createElement('div'); el.className = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'tourT');
    el.innerHTML = '<div class="tour-hole"></div><div class="tour-hand" aria-hidden="true"><i></i></div>' +
      '<div class="tour-card upd-card"><div class="upd-ic" id="tourIc"></div><h2 id="tourT"></h2><p id="tourP"></p><p class="tour-do" id="tourDo"></p>' +
      '<div class="tour-dots" aria-hidden="true"></div>' +
      '<div class="tour-btns"><button class="tour-skip" data-tour="skip">Passer</button><button class="tour-prev" data-tour="prev" aria-label="Étape précédente">‹</button><button class="upd-ok tour-next" data-tour="next">Suivant</button></div></div>';
    el.querySelector('.tour-dots').innerHTML = Tour.steps.map(() => '<b></b>').join('');
    document.body.appendChild(el); Tour.el = el;
    el.addEventListener('click', e => { const b = e.target.closest('[data-tour]'); if (!b) return; const a = b.dataset.tour; if (a === 'next') tourGo(Tour.i + 1); else if (a === 'prev') tourGo(Tour.i - 1); else endTour(); });
    window.scrollTo(0, 0);
    tourGo(0);
  }
  function tourGo(i) {
    if (i >= Tour.steps.length) return endTour();
    if (i < 0) return;
    tourCleanup(Tour.steps[Tour.i]);
    Tour.i = i; Tour.done = false; const st = Tour.steps[i], el = Tour.el;
    if (st.sect && st.sect !== S.sect) { setSect(st.sect); window.scrollTo(0, 0); }
    if (st.list && S.sect === 'prieres' && (S.libCat.prieres || S.libSel.prieres)) { S.libCat.prieres = null; S.libSel.prieres = null; showLib('prieres'); window.scrollTo(0, 0); }
    // l'étape « Écouter le chant » a besoin des partitions (on a pu choisir « texte seul » juste avant)
    if (st.needScore && S.mode !== 'chant') setMode('chant', true);
    Head.show();
    // l'élément à toucher dans la page : on l'amène au milieu de l'écran (sinon il peut être caché par une barre ou hors de l'écran)
    { const t0 = [].concat(st.sel || []).map(s => document.querySelector(s)).find(Boolean); if (t0 && !t0.closest('.top, .tabs')) { const r = t0.getBoundingClientRect(); if (r.top < innerHeight * 0.25 || r.bottom > innerHeight * 0.6) t0.scrollIntoView({ block: 'center' }); } }
    const card = el.querySelector('.tour-card');
    // première bulle : cachée jusqu'à sa place définitive (sinon elle apparaît un instant en haut à gauche), puis elle grandit
    if (card.classList.contains('tour-placed')) { card.classList.remove('tour-in', 'tour-grow'); void card.offsetWidth; card.classList.add('tour-in'); }
    $('#tourIc').innerHTML = TOUR_IC[st.ic || st.g || 'logo'];
    $('#tourT').textContent = st.t; $('#tourP').textContent = st.p;
    $('#tourDo').textContent = st.a || ''; $('#tourDo').hidden = !st.a; $('#tourDo').classList.remove('ok');
    Tour.scroll0 = window.scrollY;
    el.querySelectorAll('.tour-dots b').forEach((b, k) => b.classList.toggle('on', k === i));
    el.querySelector('.tour-prev').hidden = i === 0;
    el.querySelector('.tour-skip').hidden = !!st.last;
    el.querySelector('.tour-next').textContent = st.last ? 'Terminer' : i === 0 ? 'Commencer' : 'Suivant';
    // attendre la fin des animations de page (bulle du haut, glissement) avant de mesurer
    // (la bulle du haut peut aussi être en train de revenir, cachée par le défilement) ; on se recale encore un peu après
    setTimeout(() => tourPlace(st), 380); setTimeout(() => { if (Tour.el && Tour.steps[Tour.i] === st) tourPlace(st); }, 900);
    el.querySelector('.tour-next').focus({ preventScroll: true });
  }
  function tourPlace(st) {
    const el = Tour.el; if (!el) return;
    const hole = el.querySelector('.tour-hole'), hand = el.querySelector('.tour-hand'), card = el.querySelector('.tour-card');
    let W = window.innerWidth, H = window.innerHeight, t = tourTarget(st);
    // élément de la page caché (sous une barre ou hors de l'écran) : on l'amène au milieu, puis on se recale
    { const t0 = [].concat(st.sel || []).map(s => document.querySelector(s)).find(e => e && !e.closest('.top, .tabs'));
      if (t0 && Tour.fixed !== st) { const r0 = t0.getBoundingClientRect(), tb = document.querySelector('.top').getBoundingClientRect();
        const hidden = !t || r0.bottom > H - 20 || r0.top < 0 || (r0.top < tb.bottom && r0.bottom > tb.top);
        if (hidden) { Tour.fixed = st; t0.scrollIntoView({ block: 'center' }); setTimeout(() => { if (Tour.el && Tour.steps[Tour.i] === st) tourPlace(st); }, 350); } } }
    el.classList.toggle('has-hole', !!t);
    hand.className = 'tour-hand' + (st.g ? ' g-' + st.g : '');
    let r = null;
    if (t) {
      const b = t.getBoundingClientRect(), pad = 6;
      r = { x: Math.max(4, b.left - pad), y: Math.max(4, b.top - pad), w: Math.min(W - 8, b.width + pad * 2), h: Math.min(H - 8, b.height + pad * 2) };
      if (r.y + r.h > H - 4) r.h = H - 4 - r.y;
      const rad = parseFloat(getComputedStyle(t).borderTopLeftRadius) || 12;
      Object.assign(hole.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', borderRadius: Math.min(rad + pad, r.h / 2) + 'px' });
    } else Object.assign(hole.style, { left: W / 2 + 'px', top: H / 2 + 'px', width: '0px', height: '0px' });
    // le doigt : sur l'élément (toucher), au milieu de l'écran (glisser, défiler)
    const hx = r ? r.x + r.w / 2 : W / 2, hy = r ? r.y + r.h / 2 : Math.max(110, H * 0.27);
    Object.assign(hand.style, { left: hx + 'px', top: hy + 'px' });
    // la bulle : sous l'élément s'il est en haut de l'écran, au-dessus sinon ; au centre s'il n'y a rien à montrer
    const cw = Math.min(360, W - 24); card.style.width = cw + 'px';
    const ch = card.offsetHeight, gap = 12, fits = y => r ? (y + ch <= r.y - 4 || y >= r.y + r.h + 4) && y >= 8 && y + ch <= H - 8 : true;
    let top, left = Math.round((W - cw) / 2);
    if (!r) top = st.g ? Math.max(Math.max(110, H * 0.27) + 110, Math.min(H - ch - 12, H * 0.5)) : (H - ch) / 2;
    else {
      const extra = st.g === 'tap' ? 30 : 0, below = r.y + r.h + gap + extra, above = r.y - ch - gap - extra;
      const below0 = r.y + r.h + gap, above0 = r.y - ch - gap;
      top = [r.y + r.h / 2 < H / 2 ? below : above, r.y + r.h / 2 < H / 2 ? above : below, below0, above0].find(fits);
      if (top === undefined) {
        // pas de place au-dessus ni au-dessous (écran en paysage) : la bulle se met à côté de l'élément
        const sw = Math.min(340, Math.max(r.x - 16, W - r.x - r.w - 16));
        if (sw >= 220) { card.style.width = sw + 'px'; left = r.x + r.w / 2 < W / 2 ? Math.round(r.x + r.w + 10) : Math.round(r.x - sw - 10); top = Math.max(8, Math.min(H - card.offsetHeight - 8, r.y + r.h / 2 - card.offsetHeight / 2)); }
        else {
          // la bulle cacherait l'élément : s'il est dans la page, on le fait remonter juste sous la bulle du haut, puis on se recale
          const tEl = tourTarget(st), tb = document.querySelector('.top').getBoundingClientRect();
          if (tEl && !tEl.closest('.top, .tabs') && Tour.lifted !== st) { Tour.lifted = st; window.scrollBy(0, r.y - Math.max(8, tb.bottom + 8)); setTimeout(() => { if (Tour.el && Tour.steps[Tour.i] === st) tourPlace(st); }, 350); }
          top = r.y > H / 2 ? 8 : H - ch - 8;
        }
      }
    }
    // la bulle reste toujours entière dans l'écran (sur un écran très bas, elle défile à l'intérieur)
    const chNow = card.offsetHeight; top = Math.max(8, Math.min(top, H - chNow - 8));
    card.style.left = left + 'px';
    card.style.top = Math.round(top) + 'px';
    if (!card.classList.contains('tour-placed')) { card.classList.add('tour-first'); void card.offsetWidth; card.classList.add('tour-placed', 'tour-grow'); requestAnimationFrame(() => requestAnimationFrame(() => card.classList.remove('tour-first'))); }
  }
  // l'action montrée est faite : petite coche, puis étape suivante
  function tourDone() {
    if (!Tour.el || Tour.done) return; Tour.done = true;
    const d = $('#tourDo'); if (d && d.textContent) { d.classList.add('ok'); d.textContent = '✓ Bravo !'; }
    const i = Tour.i; setTimeout(() => { if (Tour.el && Tour.i === i) tourGo(i + 1); }, 700);
  }
  // remettre l'application comme avant après une étape (menu ouvert, réglages, calendrier, musique…)
  function tourCleanup(st) {
    if (!st || !st.after) return;
    try {
      if (st.after === 'dd') closeDD();
      if (st.after === 'play') Player.stop();
      if (st.after === 'cal') { calClose(); if (S.view === 'avenir') { S.view = 'messe'; if (S.sect === 'messe') showView(); } }
      if (st.after === 'settings' && !$('#settings').hidden) closeSettings();
      if (st.after === 'ro') roClose();
      if (st.after === 'vx') vxClose();
    } catch (e) {}
  }
  // pendant la visite : on ne peut toucher que l'élément montré (ou la bulle) ; le toucher fait avancer la visite
  window.addEventListener('click', e => {
    if (!Tour.el || !e.isTrusted) return;
    if (e.target.closest('.tour-card')) return;
    const st = Tour.steps[Tour.i], t = tourTarget(st);
    if (t && !st.act && (t === e.target || t.contains(e.target))) { setTimeout(tourDone, 60); return; }
    e.preventDefault(); e.stopPropagation();
  }, true);
  // glisser : seulement à l'étape qui le demande ; défiler : toujours permis, la bulle suit
  window.tourAllowsSwipe = () => !Tour.el || (Tour.steps[Tour.i] || {}).act === 'swipe';
  document.addEventListener('missel:sect', e => { if (Tour.el && (Tour.steps[Tour.i] || {}).act === 'swipe' && e.detail && e.detail.swipe) setTimeout(tourDone, 350); });
  addEventListener('scroll', () => {
    if (!Tour.el) return; const st = Tour.steps[Tour.i];
    if (st.act === 'scroll' && window.scrollY - Tour.scroll0 > 150) tourDone();
    clearTimeout(Tour.sc); Tour.sc = setTimeout(() => { if (Tour.el) tourPlace(Tour.steps[Tour.i]); }, 120);
  }, { passive: true });
  function endTour() {
    const el = Tour.el; if (!el) return;
    // après la visite complète, les nouveautés déjà connues ne sont pas remontrées
    tourCleanup(Tour.steps[Tour.i]);
    store('missel-tour', '1'); store('missel-guide', '1'); store('missel-news', NEWS_ID); Tour.el = null;
    el.classList.add('out'); setTimeout(() => el.remove(), 220);
    if ($('#settings').hidden) document.documentElement.classList.remove('noscroll');
    Head.show();
  }
  addEventListener('resize', () => { if (Tour.el) tourPlace(Tour.steps[Tour.i]); });
  // au démarrage et après la fenêtre « Mise à jour installée » : visite complète la première fois, sinon les nouveautés pas encore vues
  // fermer la visite sans la marquer comme vue (la fenêtre de mise à jour passe d'abord)
  window.tourAbort = function () { if (!Tour.el) return; Tour.el.remove(); Tour.el = null; if ($('#settings').hidden) document.documentElement.classList.remove('noscroll'); };
  window.maybeTour = function () {
    if (window.missel_upd || Tour.el || document.querySelector('.upd-scrim') || document.querySelector('dialog[open]') || !S.cal) return;
    if (!profil() && !store('missel-profil-later') && !document.querySelector('.qz')) { qzOpen(false); return; }
    setTimeout(() => window.maybeSugg && window.maybeSugg(), 2500);
    // premier lancement : visite courte (bienvenue, les quatre pages, la messe du jour) ; la visite complète reste dans les réglages (Ludwig, 7 déc. 2026)
    if (!store('missel-tour')) startTour([TOUR[0], TOUR[1], TOUR[3], { sect: 'accueil', t: 'Vous êtes prêt', p: 'Le reste se découvre au fil des nouveautés. La visite complète se trouve dans les réglages. Bonne prière !', ic: 'ok', last: true }]);
    else if (NEWS_ID && store('missel-news') !== NEWS_ID) {
      // toutes les nouveautés pas encore vues, à la suite (pas seulement la dernière) ; un seul « C'est tout » à la fin
      const k = NEWS.findIndex(n => n.id === store('missel-news')), L = NEWS.slice(k >= 0 ? k + 1 : Math.max(0, NEWS.length - 3));
      const steps = L.flatMap(n => n.steps.filter(st => !st.last)); steps.push(NEWS[NEWS.length - 1].steps.find(st => st.last) || { t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true });
      newsPill(steps); }
  };
  // « Quoi de neuf » beaucoup moins présent (Ludwig, 7 déc. 2026) : plus de visite qui s'ouvre toute seule,
  // juste une petite bulle en bas quelques secondes ; « Voir » ouvre les nouveautés, sinon elles sont dans les réglages
  function newsPill(steps) {
    const n = steps.filter(st => !st.last).length; if (!n) { store('missel-news', NEWS_ID); return; }
    if (document.querySelector('.news-pill')) return;
    // attendre que l'appli soit vraiment à l'écran (pas cachée, pas de fenêtre ouverte) : sinon la bulle passait sans être vue
    const libre = () => document.visibilityState === 'visible' && !document.querySelector('.upd-scrim, dialog[open]') && !Tour.el;
    if (!libre()) { setTimeout(() => newsPill(steps), 1500); return; }
    const el = document.createElement('div'); el.className = 'news-pill'; el.setAttribute('role', 'status');
    el.innerHTML = '<span>Quoi de neuf : ' + n + (n > 1 ? ' nouveautés' : ' nouveauté') + '</span><button type="button" class="np-go">Voir</button><button type="button" class="np-x" aria-label="Fermer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button>';
    // marquée « vue » seulement après 4 s vraiment à l'écran, ou si on la touche
    let vu = 0, tm, tick; const marque = () => store('missel-news', NEWS_ID);
    const close = () => { clearTimeout(tm); clearInterval(tick); if (!el.isConnected) return; el.classList.add('out'); setTimeout(() => el.remove(), 460); };
    el.querySelector('.np-go').onclick = () => { marque(); close(); startTour(steps); };
    el.querySelector('.np-x').onclick = () => { marque(); close(); };
    document.body.appendChild(el);
    tick = setInterval(() => { if (document.visibilityState !== 'visible') return; vu += 250; if (vu === 4000) marque(); if (vu >= 10000) close(); }, 250);   // 10 s à l'écran (Ludwig)
  }
  // dans les réglages : les nouveautés des dernières mises à jour
  function newsRecent() { const L = NEWS.slice(-3), steps = L.flatMap(n => n.steps.filter(st => !st.last)); steps.push({ t: 'C’est tout !', p: 'Bonne prière avec Missale Fidelium.', ic: 'ok', last: true }); return steps; }
  document.addEventListener('keydown', e => {
    if (!Tour.el) return;
    if (e.key === 'Escape') endTour(); else if (e.key === 'ArrowRight') tourGo(Tour.i + 1); else if (e.key === 'ArrowLeft') tourGo(Tour.i - 1);
  });
  $('#tourOpen').onclick = () => startTour(TOUR);
  // bouton « début de la messe » entre le menu des parties et la recherche (Ludwig, 7 déc. 2026)
  $('#msTop').onclick = () => { const box = document.querySelector('#view .mc-deck'), calm = document.body.classList.contains('eco'), b = $('#msTop');
    if (b.animate && !calm) b.animate([{ transform: 'none' }, { transform: 'translateY(-4px)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
    if (box && box._dk) { if (box._dk.i) deckTop(box, calm); window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); return; }
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); };
  { const nb = $('#newsOpen'); if (nb) nb.onclick = () => startTour(newsRecent()); }
  $('#guideBody').addEventListener('click', e => {
    const a = e.target.closest('a[href^="#g"]'); if (!a) return;
    e.preventDefault();
    const t = document.getElementById(a.getAttribute('href').slice(1));
    const gb = $('#guideBody'); if (t) gb.scrollTo({ top: t.getBoundingClientRect().top - gb.getBoundingClientRect().top + gb.scrollTop - 4, behavior: 'smooth' });
  });

  // ------------------------------------------------------------------ événements
  document.addEventListener('click', async e => {
    { const ld = e.target.closest('[data-lib-dd]'); if (ld) { e.preventDefault(); closeDD(); $('#q').value = ''; setLibCat(ld.dataset.libDd); return; } }
    const a = e.target.closest('#toc a, #tocSide a');
    const toc = $('#toc');
    if (a) {
      e.preventDefault();
      closeDD();
      $('#ddLbl').textContent = a.textContent;
      const t = document.getElementById(a.dataset.r);
      if (t && t.closest('.mc-deck')) { const box = t.closest('.mc-deck'); box._dk.i = [...box.querySelectorAll('.dk-card')].indexOf(t); deckLay(box); window.scrollTo({ top: 0, behavior: 'smooth' });
        document.querySelectorAll('#toc .cur, #tocSide .cur').forEach(x => x.classList.remove('cur')); a.classList.add('cur'); return; }
      if (t) {
        Head.lock(1400); Head.hide();
        const go2 = smooth => window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - 10, behavior: smooth ? 'smooth' : 'auto' });
        go2(true);
        // les partitions au-dessus peuvent finir de se graver pendant le défilement : recaler à l'arrivée
        [600, 1100].forEach(ms => setTimeout(() => { if (Math.abs(t.getBoundingClientRect().top - 10) > 6) go2(false); }, ms));
        document.querySelectorAll('#toc .cur, #tocSide .cur').forEach(x => x.classList.remove('cur')); a.classList.add('cur');
      }
      return;
    }
    if (!e.target.closest('.dd')) closeDD();
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.ddOpen) { const b = $('#ddBtn'); if (b && !b.hidden) { window.scrollTo({ top: 0, behavior: 'smooth' }); Head.show(); setTimeout(() => b.click(), 250); } return; }
    if (t.id === 'ddBtn') { const open = $('#toc').hidden; $('#toc').hidden = !open; t.setAttribute('aria-expanded', String(open)); if (open) { Head.show(); const c = $('#toc .cur'); if (c) c.scrollIntoView({ block: 'nearest' }); } return; }
    if (t.id === 'qNext') { stepSearch(1); return; }
    if (t.id === 'qPrev') { stepSearch(-1); return; }
    if (t.id === 'pdfBtn') { exportPDF(pdfDlg(t)); return; }
    if (t.id === 'hmPdf') { homePdf(t); return; }
    if (t.dataset.pdfDay) { homePdf(t, fromIso(t.dataset.pdfDay)); return; }
    if (t.dataset.pdf) { pdfAction(t.dataset.pdf); return; }
    if (t.dataset.themeSet) { setTheme(t.dataset.themeSet); return; }
    if (t.dataset.styleSet) { setStyle(t.dataset.styleSet);
      if (!document.body.classList.contains('eco')) document.querySelectorAll('.top, .tabs, #view .part, #view .day').forEach(x => x.animate && x.animate([{ opacity: .4, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' }));
      return; }
    if (t.dataset.mode) { setMode(t.dataset.mode, true); return; }
    if (t.dataset.libOpen) { openLib(t.dataset.libOpen); return; }
    if (t.dataset.libBack) { backLib(); return; }
    if (t.dataset.libCat !== undefined) { setLibCat(t.dataset.libCat); return; }
    if (t.dataset.mcAdd) { openMc(); return; }
    if (t.dataset.mcEdit) { openMc(t.dataset.mcEdit); return; }
    if (t.dataset.mcDel) { mcDelete(t.dataset.mcDel); return; }
    if (t.dataset.cal && t.closest('#calpg')) {
      // page calendrier (façon chapelet, Ludwig, 8 déc. 2026) : choisir un jour change la date de toute l'app ; la messe derrière suit
      S.calSel = fromIso(t.dataset.cal); S.calMonth = new Date(S.calSel.getFullYear(), S.calSel.getMonth(), 1);
      S.date = new Date(S.calSel); const h = '#' + iso(S.date); if (location.hash !== h) history.replaceState(null, '', h);
      const pg = $('#calpg'), y = pg.scrollTop, inList = !!t.closest('.cal-list'); calShow(); pg.scrollTop = inList ? 0 : y; render();
      return;
    }
    if (t.dataset.cal) {
      // choisir un jour dans le calendrier change la date de toute l'app (Propre et Messe entière suivent)
      S.calSel = fromIso(t.dataset.cal); S.calMonth = new Date(S.calSel.getFullYear(), S.calSel.getMonth(), 1);
      S.date = new Date(S.calSel); const h = '#' + iso(S.date); if (location.hash !== h) history.replaceState(null, '', h);
      const y = window.scrollY, inList = !!t.closest('.cal-list');
      showView(); if (!inList) window.scrollTo(0, y); else window.scrollTo({ top: 0, behavior: 'smooth' });
      render().then(() => { if (!inList) window.scrollTo(0, y); });
      return;
    }
    if (t.dataset.todayMass) { calClose(); const td = new Date(); S.calSel = td; S.calMonth = null; S.view = 'messe'; go(td); return; }
    if (t.dataset.calnav) { S.calMonth = new Date(S.calMonth.getFullYear(), S.calMonth.getMonth() + +t.dataset.calnav, 1); { const td = new Date(); S.calSel = td.getFullYear() === S.calMonth.getFullYear() && td.getMonth() === S.calMonth.getMonth() ? td : new Date(S.calMonth); } if (t.closest('#calpg')) { const pg = $('#calpg'), y = pg.scrollTop; calShow(); pg.scrollTop = y; return; } const y = window.scrollY; showView(); window.scrollTo(0, y); return; }
    if (t.dataset.date) { calClose(); S.view = 'messe'; go(fromIso(t.dataset.date)); return; }
    if (t.dataset.lang) { setLang(t.dataset.lang, true); return; }
    if (t.dataset.sect) { setSect(t.dataset.sect); return; }
    if (t.dataset.view === 'avenir') { calOpen(); return; }
    if (t.dataset.view) { if (t.dataset.view === 'avenir') { S.calSel = new Date(S.date); S.calMonth = null; } S.view = t.dataset.view; store('missel-view', 'messe'); showView(); return; }
    if (t.dataset.variant) { S.variant[iso(S.date)] = +t.dataset.variant; render(); return; }
    const pbox = t.closest('.poly');
    if (pbox) {
      const k = pbox.dataset.poly, pc = S.polyData && S.polyData[k];
      if (t.dataset.pvoice !== undefined) {
        const v = +t.dataset.pvoice; S.polyVoice[k] = v;
        pbox.querySelectorAll('[data-pvoice]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.pvoice === v)));
        pbox.querySelector('.chant-name').textContent = v < 0 ? 'Toutes les voix' : pc.voices[v].name + ' en avant, les autres doucement';
        if (Player.box === pbox) Player.playPoly(pbox, pc, v);
        return;
      }
      if (t.dataset.act === 'play' && pc) { if (Player.box === pbox) { Player.stop(); return; } egliseOK(() => Player.playPoly(pbox, pc, S.polyVoice[k] !== undefined ? S.polyVoice[k] : -1)); }
      return;
    }
    const box = t.closest('.chant');
    if (box && t.dataset.act === 'score') {
      const el = box.querySelector('.score');
      if (box._score && !el.hidden) { el.hidden = true; t.setAttribute('aria-expanded', 'false'); t.textContent = 'Afficher la partition'; return; }
      t.setAttribute('aria-expanded', 'true'); t.textContent = 'Masquer la partition';
      el.hidden = false;
      await renderScore(box);
      layoutScore(box);
      return;
    }
    if (box && t.dataset.act === 'play') {
      if (Player.box === box) { Player.stop(); return; }
      egliseOK(() => Player.play(box));
    }
  });
  $('#prev').onclick = () => { const d = new Date(S.date); d.setDate(d.getDate() - 1); go(d); };
  $('#next').onclick = () => { const d = new Date(S.date); d.setDate(d.getDate() + 1); go(d); };
  $('#today').onclick = () => go(new Date());
  $('#datePick').onchange = e => { const d = fromIso(e.target.value); if (d) go(d); };
  $('#dateBtn').onclick = e => { const i = $('#datePick'); if (e.target !== i && i.showPicker) { try { i.showPicker(); } catch (x) {} } };
  // réglages : une page à part qui glisse depuis la droite ; le geste « retour » du téléphone la ferme
  // « Tout télécharger » (Ludwig, 7 déc. 2026) : chaque fichier passe par le service worker, qui le garde dans le téléphone
  document.addEventListener('click', async e => { const b = e.target.closest('#dlAll'); if (!b || b.disabled) return; const sub = $('#dlAllSub');
    b.disabled = true; let L = [];
    try { L = await (await fetch('tout.json', { cache: 'no-cache' })).json(); } catch (x) { b.disabled = false; toast('Pas de connexion : réessayez avec du réseau.'); return; }
    L = L.filter(([u]) => { const m = /data\/v_([a-z]+)_/.exec(u); return !m || m[1] === S.vl; });
    const tot = L.reduce((a, [, n]) => a + n, 0); let done = 0, bad = 0, k = 0;
    const show = () => { b.textContent = Math.round(done / tot * 100) + ' %'; if (sub) sub.textContent = (done / 1e6).toFixed(0) + ' Mo sur ' + (tot / 1e6).toFixed(0) + ' Mo…'; };
    const next = async () => { while (k < L.length) { const [u, n] = L[k++]; try { const r = await fetch(u); if (!r.ok) bad++; else await r.arrayBuffer(); } catch (x) { bad++; } done += n; show(); } };
    show(); await Promise.all([next(), next(), next(), next()]);
    b.disabled = false; b.textContent = bad ? 'Réessayer' : 'Téléchargé'; if (sub) sub.textContent = bad ? bad + ' fichier(s) n’ont pas pu être téléchargés : réessayez avec une meilleure connexion.' : 'Tout est dans le téléphone : l’appli marche sans réseau.';
    if (!bad) toast('Tout est téléchargé.'); });
  document.addEventListener('click', e => { const b = e.target.closest('[data-calset]'); if (!b) return; store('missel-cal', b.dataset.calset); calSetSync();
    if (S.sect === 'accueil') showAccueil(); else if (S.sect === 'messe') { if (S.day) render(); } });
  // grand texte (demande de Ludwig, 6 déc. 2026) : missel-gros = '1'
  const grosSync = () => { const on = store('missel-gros') === '1'; document.documentElement.classList.toggle('gros', on); const c = $('#optGros'); if (c) c.checked = on; };
  grosSync();
  document.addEventListener('change', e => { if (e.target.id !== 'optGros') return; store('missel-gros', e.target.checked ? '1' : '0'); grosSync();
    const v = $('#view'); if (v && v.animate && !document.body.classList.contains('eco')) v.animate([{ opacity: .3, transform: 'scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.3,.7,.2,1)' });
    if (S.sect === 'messe') setTimeout(() => { const bx = document.querySelector('#view .mc-deck'); if (bx && bx._dk) deckLay(bx); document.querySelectorAll('.chant').forEach(b => { if (b._score) layoutScore(b, true); }); }, 60); });
  function calSetSync() { const v = calModern() ? 'moderne' : '1962'; document.querySelectorAll('[data-calset]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.calset === v))); }
  function openSettings() {
    calSetSync();
    // à chaque ouverture des réglages, toutes les rubriques sont refermées (Ludwig, 7 déc. 2026)
    if ($('#settings').hidden) { document.querySelectorAll('#settings details[open]').forEach(d => { d.open = false; }); const sb = document.querySelector('#settings .spage-body'); if (sb) sb.scrollTop = 0; }
    { const box = $('#notifBox'); if (box) box.innerHTML = notifHTML(); }
    if (document.querySelector('#settings .sgrp[data-sgrp="voix"][open]')) voixOuvrir();
    const pg = $('#settings'), sc = $('#setScrim');
    if (!pg.hidden && pg.classList.contains('open')) return;
    clearTimeout(pg._t);
    pg.style.transition = ''; pg.style.transform = '';
    pg.hidden = false; sc.hidden = false; void pg.offsetWidth;
    pg.classList.add('open'); sc.classList.add('show');
    $('#gear').setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('noscroll');
    try { history.pushState({ settings: 1 }, '', location.href); } catch (e) {}
  }
  function closeSettings(fromHistory) {
    const pg = $('#settings'), sc = $('#setScrim');
    if (pg.hidden) return;
    pg.classList.remove('open'); sc.classList.remove('show');
    $('#gear').setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('noscroll');
    clearTimeout(pg._t);
    pg._t = setTimeout(() => { pg.hidden = true; sc.hidden = true; pg.style.transition = ''; pg.style.transform = ''; sc.style.opacity = ''; }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 500);
    if (!fromHistory && history.state && history.state.settings) { try { history.back(); } catch (e) {} }
  }
  $('#setScrim').onclick = () => closeSettings();
  // téléphone : la feuille des réglages descend du haut ; la remonter (poignée en bas) la ferme
  (function () {
    const pg = $('#settings'), sc = $('#setScrim'), phone = () => matchMedia('(max-width: 760px)').matches;
    let dg = null;
    pg.querySelector('.spage-grip').addEventListener('pointerdown', e => {
      if (!phone()) return;
      dg = { y: e.clientY, t: performance.now(), dy: 0, id: e.pointerId, on: false };
    });
    window.addEventListener('pointermove', e => {
      if (!dg || e.pointerId !== dg.id) return;
      const dy = e.clientY - dg.y;
      if (!dg.on) { if (Math.abs(dy) < 6) return; dg.on = true; pg.style.transition = 'none'; }
      dg.dy = dy < 0 ? dy : dy * 0.15;
      pg.style.transform = 'translateY(' + dg.dy + 'px)';
      sc.style.opacity = String(Math.max(0, 1 + dg.dy / pg.offsetHeight));
    });
    const end = e => {
      if (!dg || e.pointerId !== dg.id) return;
      const g = dg; dg = null;
      if (!g.on) return;
      const v = -g.dy / Math.max(1, performance.now() - g.t);
      if (-g.dy > pg.offsetHeight * 0.22 || (v > 0.5 && -g.dy > 40)) {
        pg.style.transition = 'transform .3s ease-out'; pg.style.transform = 'translateY(-105%)';
        sc.style.opacity = '';
        closeSettings();
      } else {
        pg.style.transition = 'transform .45s var(--bounce)'; pg.style.transform = '';
        sc.style.opacity = '';
        setTimeout(() => { if (!dg) pg.style.transition = ''; }, 460);
      }
    };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
  })();
  window.addEventListener('popstate', () => { if (!$('#settings').hidden) closeSettings(true); });
  $('#gear').onclick = () => openSettings();
  // bouton Calendrier (en haut, sur toutes les pages) : ouvre le calendrier de la messe
  function openCalAt(d) {
    S.date = new Date(d);
    const hs = '#' + iso(S.date); if (location.hash !== hs) history.replaceState(null, '', hs);
    if (S.sect !== 'messe') setSect('messe');
    render(); calOpen(d);
  }
  // le calendrier est une page à part, comme le chapelet (Ludwig, 8 déc. 2026) : « ‹ Retour » ramène à la messe, à l'endroit (ou la carte) où l'on était
  function calOpen(d) {
    if (S.view === 'avenir') S.view = 'messe';
    S.calSel = new Date(d || S.date); S.calMonth = null;
    let el = $('#calpg');
    if (!el) { el = document.createElement('section'); el.id = 'calpg'; el.className = 'rosary calpg'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Calendrier'); el.hidden = true;
      el.innerHTML = '<div class="ro-head"><button class="ro-x" data-cal-x="1" aria-label="Retour à la messe"><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M10 2L2 10l8 8"/></svg><span>Retour</span></button><h2>Calendrier</h2><span class="ro-sp" aria-hidden="true"></span></div><div class="cal-in"></div>';
      document.body.appendChild(el); el.addEventListener('click', e => { if (e.target.closest('[data-cal-x]')) calClose(); }); }
    calShow(); el.scrollTop = 0; el.hidden = false; document.documentElement.classList.add('noscroll'); document.body.classList.add('cal-on'); slideIn(el);
    $('#calBtn').setAttribute('aria-pressed', 'true');
  }
  function calShow() { const el = $('#calpg'); if (!el) return; el.querySelector('.cal-in').innerHTML = upcomingHTML(); }
  function calClose(quiet) { const el = $('#calpg'); if (!el || el.hidden) return; $('#calBtn').setAttribute('aria-pressed', 'false');
    setTimeout(() => { const b = document.querySelector('#view .mc-deck'); if (b && window.msFitNow) { b.style.transition = 'height .3s var(--spring)'; msFitNow(); if (b._dk) deckLayNow(b); setTimeout(() => { b.style.transition = ''; }, 350); } }, 650);   // la carte reprend sa taille exacte une fois la page en place
    const done = () => { el.hidden = true; el.classList.remove('cal-out'); document.body.classList.remove('cal-on'); if ($('#settings').hidden && !document.body.classList.contains('ro-open')) document.documentElement.classList.remove('noscroll'); };
    if (quiet || document.body.classList.contains('eco') || !el.animate) return done();
    const an = el.animate([{ transform: 'none' }, { transform: 'translateY(-105%)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' }); an.onfinish = () => { done(); an.cancel(); }; }
  $('#calBtn').onclick = () => calOpen();
  $('#setBack').onclick = () => closeSettings();
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#settings').hidden && !document.querySelector('dialog[open]')) closeSettings(); });
  // réglages : les rubriques ouvertes restent ouvertes d'une fois sur l'autre (sur ce téléphone seulement)
  { let op = []; try { op = JSON.parse(store('missel-set-open') || '[]'); } catch (e) {}
    document.querySelectorAll('#settings .sgrp').forEach(d => { /* rubriques toujours refermées à l'ouverture (Ludwig, 7 déc. 2026) */
      d.addEventListener('toggle', () => { if (d.open && d.dataset.sgrp === 'voix') voixOuvrir(); store('missel-set-open', JSON.stringify([...document.querySelectorAll('#settings .sgrp[open]')].map(x => x.dataset.sgrp))); }); }); }
  // à côté de « PDF de la messe » : afficher ou masquer les usages des fidèles (même réglage que dans les réglages)
  const EYE = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.6-4.5 7-4.5S15 8 15 8s-2.6 4.5-7 4.5S1 8 1 8z" fill="none" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="2"/></svg>';
  const EYE_OFF = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 8s2.6-4.5 7-4.5S15 8 15 8s-2.6 4.5-7 4.5S1 8 1 8zM2.5 13.5l11-11" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
  function gesBtn() { const on = gestesOn(); return '<button class="pdfbtn ges-tg" data-ges-tg="1" aria-pressed="' + on + '" title="Positions et gestes des fidèles (debout, assis, à genoux…)">' + (on ? EYE : EYE_OFF) + '<span>Usages<span class="lg"> des fidèles</span></span></button>'; }
  document.addEventListener('click', e => { const b = e.target.closest('[data-ges-tg]'); if (!b) return;
    const on = !gestesOn(); store('missel-gestes', on ? '1' : '0'); if ($('#optGestes')) $('#optGestes').checked = on;
    b.outerHTML = gesBtn(); const y = window.scrollY; showView(); window.scrollTo(0, y); });
  if ($('#optMsCards')) $('#optMsCards').onchange = e => msSet(e.target.checked);
  if ($('#optMsMode')) { $('#optMsMode').value = msCards() ? '1' : '0'; $('#optMsMode').onchange = e => msSet(e.target.value === '1'); }
  { const b = $('#msCdBtn'); if (b) { b.onclick = () => msSet(!msCards()); b.setAttribute('aria-pressed', String(msCards())); } }
  { const b = $('#msFsBtn'); if (b) b.onclick = () => msFullSet(!document.body.classList.contains('ms-full')); }
  if ($('#optCards')) $('#optCards').onchange = e => { store('missel-cartes', e.target.checked ? '1' : '0'); cardsSync(); if (S.ctx) render(); if (S.sect === 'prieres' && S.libSel.prieres) showLib('prieres'); if ($('#office') && !$('#office').hidden) ofShow(); };
  $('#optGestes').onchange = e => { store('missel-gestes', e.target.checked ? '1' : '0'); document.querySelectorAll('[data-ges-tg]').forEach(x => { x.outerHTML = gesBtn(); }); showView(); };
  $('#optRub').onchange = e => { document.body.classList.toggle('no-rub', !e.target.checked); store('missel-rub', e.target.checked ? '1' : '0'); };
  $('#optCredo').onchange = e => { store('missel-credo', e.target.value); credoSync(e.target.value); if (S.ctx && S.day) S.ctx.kyriale = kyriale(S.day, S.ctx.m, S.ctx); showView(); };
  $('#vlang').onchange = e => setVl(e.target.value);
  $('#plPause').onclick = () => Player.pause();
  $('#plStop').onclick = () => Player.stop();
  $('#plTempo').oninput = e => { Player.tempo = +e.target.value; Player.restart(); };
  $('#plUp').onclick = () => { Player.key++; $('#plKey').textContent = (Player.key > 0 ? '+' : '') + Player.key; Player.restart(); };
  $('#plDown').onclick = () => { Player.key--; $('#plKey').textContent = (Player.key > 0 ? '+' : '') + Player.key; Player.restart(); };
  window.addEventListener('hashchange', () => { const d = fromIso(location.hash.slice(1)); if (d && iso(d) !== iso(S.date)) { S.date = d; render(); } });
  window.addEventListener('resize', setHeadH);

  // barre du haut : cachée quand on descend dans le texte, revient quand on remonte
  const Head = {
    el: document.querySelector('.top'), last: 0, until: 0,
    nav: document.querySelector('.tabs'),
    hide() { this.el.classList.add('hide'); if (this.nav) this.nav.classList.add('hide'); },
    show() { this.el.classList.remove('hide'); if (this.nav) this.nav.classList.remove('hide'); },
    lock(ms) { this.until = Date.now() + ms; },
    canHide() { return (S.sect === 'chants' && !!S.libSel.chants && !!document.querySelector('#view .score')); },
    onScroll() {
      const y = window.scrollY, dy = y - this.last;
      if (Date.now() < this.until) { this.last = y; return; }
      // les barres ne se cachent qu'en lisant un chant ouvert avec sa partition ; ailleurs elles restent toujours là (demande de Ludwig, 5 déc. 2026).
      // La messe : plus jamais en défilant ; seulement avec le bouton à 3 traits (demande de Ludwig, 7 déc. 2026)
      if (!this.canHide()) { this.show(); this.last = y; return; }
      if (y < 80 || y + window.innerHeight >= document.documentElement.scrollHeight - 40) this.show();
      else if (dy > 6) this.hide();
      else if (dy < -10) this.show();
      this.last = y;
    },
  };
  window.addEventListener('scroll', () => Head.onScroll(), { passive: true });

  // ------------------------------------------------------------------ téléphones pliants
  // Mode livre (pli vertical) : latin à gauche, traduction à droite, de part et d'autre de la charnière.
  // Mode chevalet (pli horizontal) : texte en haut, lecteur en bas.
  const Fold = {
    mode: 'none',
    detect() {
      const root = document.documentElement;
      const segs = (window.viewport && window.viewport.segments) || null;
      const posture = navigator.devicePosture ? navigator.devicePosture.type : '';
      let mode = 'none';
      if (segs && segs.length === 2) {
        const [a, b] = segs;
        if (Math.abs(a.top - b.top) < 2 && b.left >= a.right - 1) {
          mode = 'book';
          root.style.setProperty('--seg-a-w', a.width + 'px');
          root.style.setProperty('--seg-b-w', b.width + 'px');
          root.style.setProperty('--hinge', Math.max(0, b.left - a.right) + 'px');
        } else if (Math.abs(a.left - b.left) < 2 && b.top >= a.bottom - 1) {
          mode = 'tabletop';
          root.style.setProperty('--seg-top-h', a.height + 'px');
          root.style.setProperty('--seg-bot-top', b.top + 'px');
          root.style.setProperty('--seg-bot-h', b.height + 'px');
        }
      } else if (false && posture === 'folded' && innerWidth > innerHeight) {
        // désactivé : sans les deux écrans (segments), « plié » peut aussi être le mode tente (en A, un seul écran utilisé) ;
        // on garde alors l'affichage paysage normal plutôt que de couper l'écran en deux
        // pliure signalée sans segments : on suppose la charnière au milieu
        mode = 'tabletop';
        root.style.setProperty('--seg-top-h', Math.round(innerHeight / 2) + 'px');
        root.style.setProperty('--seg-bot-top', Math.round(innerHeight / 2) + 'px');
        root.style.setProperty('--seg-bot-h', Math.round(innerHeight / 2) + 'px');
      }
      root.classList.toggle('fold-book', mode === 'book');
      root.classList.toggle('fold-tabletop', mode === 'tabletop');
      if (mode !== this.mode) {
        this.mode = mode;
        const st = $('#foldState');
        if (st) st.textContent = mode === 'book' ? 'Écran pliant en mode livre : latin à gauche, traduction à droite.' : mode === 'tabletop' ? 'Écran pliant en mode chevalet : texte en haut, lecteur en bas.' : '';
        if (mode === 'tabletop' && S.ctx && !Player.box) $('#player').hidden = false;
        if (mode !== 'tabletop' && !Player.box) $('#player').hidden = true;
        setTimeout(() => document.querySelectorAll('.chant').forEach(b => { if (b._score && Player.box !== b) layoutScore(b, true); }), 60);
        setTimeout(() => { const bx = document.querySelector('#view .mc-deck'); if (bx) { msFit(); if (bx._dk) deckLay(bx); } }, 80);
      }
    },
  };
  window.addEventListener('resize', () => Fold.detect());
  try { if (navigator.devicePosture) navigator.devicePosture.addEventListener('change', () => Fold.detect()); } catch (e) {}
  try { if (window.viewport && window.viewport.addEventListener) window.viewport.addEventListener('segmentschange', () => Fold.detect()); } catch (e) {}

  // ------------------------------------------------------------------ démarrage
  (async function init() {
    setLang(store('missel-lang') || 'both');
    setMode(store('missel-mode') || 'chant');
    if (store('missel-rub') === '0') { $('#optRub').checked = false; document.body.classList.add('no-rub'); }
    if (store('missel-gestes') === '0') $('#optGestes').checked = false;
    if ($('#optCards')) $('#optCards').checked = mcPref(); if ($('#optMsCards')) $('#optMsCards').checked = msCards();
    S.view = 'messe';   // toujours la messe entière (Ludwig, 8 déc. 2026)
    const cr = store('missel-credo'); if (cr) $('#optCredo').value = cr;
    try {
      const choice = VL[store('missel-vl')] ? store('missel-vl') : 'auto';
      S.vl = choice === 'auto' ? autoVl() : choice;
      $('#vlang').value = choice;
      const [cal, chants, ola, ov, tv] = await Promise.all([getJSON('data/calendar.json'), getJSON('data/chants.json'), getJSON('data/o_la.json'), getJSON('data/o_' + dataVl() + '.json'), getJSON('data/t_' + dataVl() + '.json')]);
      S.cal = cal; S.chants = chants; S.ordo = { la: ola, fr: ov }; S.titles = tv;
      Calendar1962.init(cal);
    } catch (e) {
      console.error(e);
      $('#day .day-in').innerHTML = '<div class="err">Le missel n’a pas pu être chargé. Rechargez la page.</div>';
      return;
    }
    S.date = fromIso(location.hash.slice(1)) || new Date();
    await render();
    if (!location.hash.slice(1)) setSect('accueil');
    Fold.detect();
    // la visite guidée s'ouvre une fois, à la première ouverture (et une fois pour ceux qui avaient déjà l'application)
    maybeTour();
  })();
})();

// Tous les formats sauf le téléphone en portrait (paysage, clapets fermés, tablettes, pliants ouverts) : la barre des onglets entre dans la bulle du haut (entre le titre et les boutons carte/calendrier/réglages) ;
// en portrait, elle revient en bas de l'écran.
(function placeTabs() {
  const nav = document.querySelector('.tabs'), bar = document.querySelector('.top .bar'), find = document.getElementById('calBtn');
  if (!nav || !bar || !find) return;
  // le nom de chaque onglet dans un <span class="tl"> : caché quand la barre est dans la bulle, pour que l'icône soit bien centrée
  nav.querySelectorAll('button').forEach(b => b.childNodes.forEach(n => { if (n.nodeType === 3 && n.textContent.trim()) { const sp = document.createElement('span'); sp.className = 'tl'; sp.textContent = n.textContent; b.replaceChild(sp, n); if (!b.getAttribute('aria-label')) b.setAttribute('aria-label', sp.textContent.trim()); } }));
  const home = document.createComment('tabs'); nav.parentNode.insertBefore(home, nav);
  const mq = matchMedia('(orientation: landscape) and (min-width: 560px), (max-height: 480px) and (max-width: 559px), (min-width: 700px)');
  const apply = () => {
    if (mq.matches) { if (nav.parentNode !== bar) bar.insertBefore(nav, document.getElementById('roBtn') || find); requestAnimationFrame(side); }
    else if (nav.parentNode === bar) home.parentNode.insertBefore(nav, home);
    requestAnimationFrame(() => { const t = document.querySelector('.top'); if (t) document.documentElement.style.setProperty('--head-h', t.offsetHeight + 'px'); });
  };
  // marge égale des deux côtés de la petite bulle des onglets = la plus large des deux zones (titre à gauche, boutons à droite)
  const side = () => {
    if (nav.parentNode !== bar || getComputedStyle(nav).position !== 'absolute') return;
    const b = bar.getBoundingClientRect();
    // bug du paysage (signalé par Ludwig) : la bulle des onglets changeait de largeur et de place à chaque page.
    // On réserve donc la même place sur toutes les pages : le titre le plus long (« Aujourd'hui ») et le plus de boutons à droite (Messe : 4).
    const st = bar.querySelector('.secttl'); let left = 0;
    if (st) { const m = st.cloneNode(false); m.removeAttribute('id'); m.style.cssText = 'position:absolute;visibility:hidden;display:block;white-space:nowrap;width:auto';
      bar.appendChild(m); const x0 = st.offsetWidth ? st.getBoundingClientRect().left - b.left : 16;
      // marge intérieure gauche du titre comptée toujours pareil (6 px), même sur Messe où elle vaut 0 : sinon la place changeait de 6 px d'une page à l'autre
      const pl = parseFloat(getComputedStyle(m).paddingLeft) || 0;
      for (const t of ['Aujourd’hui', 'Prières', 'Messe', 'Chants', 'Apprendre', 'Moi']) { m.textContent = t; left = Math.max(left, x0 + m.offsetWidth - pl + 6); } m.remove(); }
    // à droite : la place réelle du groupe de boutons le plus large, quelle que soit la page (18 déc. 2026 : la pastille « Calendrier »,
    // avec son mot, est bien plus large qu'un bouton rond ; l'ancien calcul « 4 boutons ronds » chevauchait l'onglet Moi sur pliant ouvert,
    // ou au contraire écrasait les onglets quand il mesurait la pastille). Les boutons cachés sur la page en cours sont affichés un instant pour être mesurés.
    const pr = parseFloat(getComputedStyle(bar).paddingRight) || 8;
    const grp = ids => { let w = 0; ids.map(i => document.getElementById(i)).filter(x => x && x.parentNode === bar).forEach(x => {
      const old = x.style.getPropertyValue('display'), oldP = x.style.getPropertyPriority('display');
      if (!x.offsetWidth) x.style.setProperty('display', 'inline-flex', 'important');
      if (x.offsetWidth) w += x.offsetWidth + 8; x.style.setProperty('display', old, oldP); }); return w; };
    const right = pr + Math.max(grp(['chScBtn', 'calBtn']), grp(['chTrBtn', 'chScBtn']));
    bar.style.setProperty('--tabs-side', Math.ceil(Math.max(left, right) + 10) + 'px');
  };
  if (window.ResizeObserver) { const ro = new ResizeObserver(() => side()); bar.querySelectorAll('.brand, .secttl, #calBtn').forEach(e => ro.observe(e)); ro.observe(bar); }
  apply(); side();
  // les boutons de droite changent selon la page (et sur le calendrier) : recalculer la place des onglets
  new MutationObserver(() => requestAnimationFrame(side)).observe(document.body, { attributes: true, attributeFilter: ['data-sect', 'data-view'] });
  addEventListener('resize', () => setTimeout(() => { apply(); side(); }, 150));
  if (mq.addEventListener) mq.addEventListener('change', apply); else mq.addListener(apply);
})();
// barre du bas (téléphone couché, en paysage seulement) : la glisser vers le bas la cache, vers le haut la fait revenir ;
// une petite flèche au-dessus l'indique (vers le bas ; vers le haut quand elle est cachée). Seules la barre, la flèche et une fine bande
// tout en bas réagissent, et le fond ne défile pas pendant ce geste (Ludwig, 6 déc. 2026)
(function barSlide() {
  const top = document.querySelector('.top'); if (!top) return;
  const g = document.createElement('button'); g.type = 'button'; g.id = 'tabGrip'; g.className = 'tab-grip';
  g.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 5 6-5"/></svg>'; document.body.appendChild(g);
  const strip = document.createElement('div'); strip.className = 'bar-catch'; strip.setAttribute('aria-hidden', 'true'); document.body.appendChild(strip);
  const land = matchMedia('(orientation: landscape)'), nav = document.querySelector('.tabs');
  let off = false; try { off = localStorage.getItem('missel-bar-off') === '1'; } catch (e) {}
  // portrait : la barre des onglets ; paysage : toute la bulle, qui est alors en bas de l'écran
  // seulement sur l'onglet Messe (Ludwig, 18 déc. 2026) : ailleurs la flèche flottait sur le texte (« Neuf jours ⌄ de prière ») et la barre reste toujours affichée
  const tgt = () => { if (document.body.dataset.sect !== 'messe') return null;
    if (nav && !nav.closest('.top') && getComputedStyle(nav).position === 'fixed' && getComputedStyle(nav).display !== 'none') return nav;
    if (land.matches && getComputedStyle(top).display !== 'none' && getComputedStyle(top).position === 'fixed' && getComputedStyle(top).bottom !== 'auto' && parseFloat(getComputedStyle(top).bottom) < innerHeight / 2) return top; return null; };
  const ok = () => !!tgt();
  const sync = () => { const T = tgt(), on = !!T, was = document.body.classList.contains('bar-off'); document.body.classList.toggle('bar-off', on && off);
    if (was !== (on && off) && !inSet) requestAnimationFrame(() => fit()); document.body.classList.toggle('bar-tabs', T === nav); g.hidden = !on; strip.hidden = !(on && off);
    if (on && T.offsetHeight) document.documentElement.style.setProperty('--grip-b', Math.round((parseFloat(getComputedStyle(T).bottom) || 0) + T.offsetHeight - 6) + 'px');
    g.setAttribute('aria-label', off ? 'Réafficher la barre du bas' : 'Cacher la barre du bas'); };
  // la carte de la messe s'agrandit (ou se resserre) en douceur
  const refit = () => { const box = document.querySelector('#view .mc-deck'), calm = document.body.classList.contains('eco'), pcs = box ? [] : [...document.querySelectorAll('#view .pcard .pc-face')];
    const tr = 'height .4s var(--spring), min-height .4s var(--spring)';   // même durée et même courbe que la barre : la carte suit la barre, sans retard
    if (!calm) { if (box) box.style.transition = tr; pcs.forEach(c => { c.dataset.trOld = c.style.transition || ''; c.style.transition = tr; });
      setTimeout(() => { if (box) box.style.transition = ''; pcs.forEach(c => { c.style.transition = c.dataset.trOld || ''; delete c.dataset.trOld; }); }, 460); }
    if (window.msFitNow) msFitNow(); if (box && box._dk && window.deckLayNow) deckLayNow(box); if (!box && pcs.length && window.pcDealNow) pcDealNow(); };
  let inSet = false;
  const set = v => { if (v === off) return; off = v; try { localStorage.setItem('missel-bar-off', v ? '1' : '0'); } catch (e) {} inSet = true; sync(); inSet = false;
    refit(); };
  // sans animation : la carte prend tout de suite la place que laisse la barre (cachée ou non)
  const fit = () => { if (window.msFitNow) msFitNow(); const box = document.querySelector('#view .mc-deck'); if (box && box._dk && window.deckLayNow) deckLayNow(box); if (!box && document.querySelector('#view .pcard') && window.pcDealNow) pcDealNow(); };
  // en arrivant sur un onglet (Messe surtout) : on revérifie l'état de la barre du bas, puis la taille de la carte (Ludwig, 7 déc. 2026)
  window.barCheck = () => { sync(); fit(); };
  g.addEventListener('click', () => set(!off));
  let t0 = null;
  const st = e => { if (!ok() || e.touches.length !== 1) return; const el = e.target;
    if (el.closest && el.closest('input, select, textarea, .ddlist, #toc, #tocSide')) return; t0 = { y: e.touches[0].clientY, x: e.touches[0].clientX }; };
  const mv = e => { if (!t0) return; const t = e.touches[0], dy = t.clientY - t0.y, dx = t.clientX - t0.x;
    if (Math.abs(dy) > 6 && Math.abs(dy) > Math.abs(dx) && e.cancelable) e.preventDefault();   // le fond ne bouge pas
    if (dy > 24 && !off) { t0 = null; set(true); } else if (dy < -20 && off) { t0 = null; set(false); } };
  const en = () => { t0 = null; };
  for (const el of [top, nav, g, strip].filter(Boolean)) { el.addEventListener('touchstart', st, { passive: true }); el.addEventListener('touchmove', mv, { passive: false }); el.addEventListener('touchend', en); el.addEventListener('touchcancel', en); }
  addEventListener('resize', () => requestAnimationFrame(sync)); try { land.addEventListener('change', () => setTimeout(() => { sync(); refit(); }, 300)); } catch (e) {}
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class', 'data-sect'] });
  sync(); setTimeout(() => { sync(); if (window.msFitNow) msFitNow(); }, 600);
})();

// ==========================================================================
// Barre de carte (refonte du 14 déc. 2026, demande de Ludwig : « j'aime pas les boutons sur les cartes,
// surtout le plein écran, pas très utilisable avec le doigt tout en haut »).
// Les boutons posés sur la carte (plein écran en haut à droite, traduction / partition en haut à gauche,
// flèches et bougie en bas) sont cachés ; une seule barre, sous la carte, à portée du pouce, les remplace.
// Elle ne fait que toucher les vrais boutons de la carte en cours : rien ne change dans la logique des cartes.
// ==========================================================================
(function () {
  const B = document.body, H = document.documentElement;
  const dock = document.createElement('nav'); dock.id = 'cardDock'; dock.className = 'cdock'; dock.setAttribute('aria-label', 'Actions de la carte'); dock.hidden = true;
  document.body.appendChild(dock);
  const IC = {
    prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    sc: '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><ellipse cx="6.5" cy="18" rx="2.5" ry="2"/><ellipse cx="16.5" cy="16" rx="2.5" ry="2"/></svg>',
    tx: '<svg viewBox="0 0 24 24"><path d="M5 6h14M5 10h14M5 14h10M5 18h8"/></svg>',
    tr: '<svg viewBox="0 0 24 24"><path d="M4 5h8M8 3v2M6 5c0 4 2 7 5 8M10 5c0 3-2 6-5 8"/><path d="M13 20l4-9 4 9M14.5 17h5"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    small: '<svg viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>',
    candle: '<svg viewBox="0 0 24 24"><path d="M12 3c1.6 2 1.6 3.4 0 4.6C10.4 6.4 10.4 5 12 3z"/><rect x="9.5" y="9" width="5" height="12" rx="1"/></svg>'
  };
  // la carte en cours = celle qui est au milieu de l'écran (messe, prière, chant, bréviaire, neuvaine, chapelet agrandi)
  function curCard() {
    if (!dock.hidden) dock.style.pointerEvents = 'none';
    const el = document.elementFromPoint(innerWidth / 2, innerHeight * .45);
    dock.style.pointerEvents = '';
    if (!el || !el.closest) return null;
    const c = el.closest('.pcard:not(.pc-peek), .rosary.ro-full .ro-card');
    if (!c || c.closest('.mc-meas')) return null;
    // prière ou chant affichés en page (pas en carte : Flip fermé, tablette) : pas de barre, la carte garde ses boutons
    if (c.closest('#view') && !c.closest('.mc-deck') && !B.classList.contains('pc-fix')) return null;
    if (covered(c)) return null;
    return c;
  }
  // une page posée par-dessus la carte (calendrier, réglages, autre page, fenêtre) : pas de barre.
  // Test explicite, car pendant l'animation d'ouverture la page est encore hors de l'écran et elementFromPoint voit la carte.
  function covered(c) {
    const zOf = o => o.tagName === 'DIALOG' ? 1e6 : (parseInt(getComputedStyle(o).zIndex, 10) || 0);
    const host = c.closest('.spage, .rosary'), hz = host ? zOf(host) : 0;
    for (const o of document.querySelectorAll('.spage:not([hidden]), .rosary:not([hidden]), dialog[open]')) {
      if (o.contains(c) || !o.getClientRects().length) continue;
      if (o.classList.contains('spage') && o.id === 'settings' && !o.classList.contains('open')) continue;   // réglages en train de se fermer
      if (zOf(o) >= hz) return true;
    }
    return false;
  }
  function act(c) {
    if (!c) return null;
    const ro = c.classList.contains('ro-card'), host = ro ? c.closest('.rosary') : c;
    const q = s => host.querySelector(s);
    const foot = ro ? q('.ro-cfoot') : (c.querySelector(':scope > .dk-foot') || (c.closest('.mc-deck') && !c.querySelector(':scope > .dk-foot') ? c.closest('.mc-deck').querySelector(':scope > .dk-foot') : null));
    const arrows = foot ? [...foot.querySelectorAll('.dk-arr')] : [];
    const head = c.closest('#view') && document.querySelector('#view .pc-head');
    return {
      ro, prev: arrows[0] || null, next: arrows.length > 1 ? arrows[arrows.length - 1] : null,
      flip: ro ? q('.ro-tr') : c.querySelector(':scope > .cpl:not(.cpl-ch)'),
      chtr: ro ? null : c.querySelector(':scope > .cpl-ch'),
      full: ro ? q('.ro-fx') : (c.querySelector(':scope > .cfs') || (head && head.querySelector('.cfs'))),
      candle: ro ? null : (foot && foot.querySelector('.pr-candle')) || c.querySelector('.pr-candle'),
      label: foot && foot.querySelector('.dk-n') ? foot.querySelector('.dk-n').textContent.trim() : ''
    };
  }
  const btn = (k, ic, lab, on, dis) => '<button type="button" class="cd-b cd-' + k + '" data-cd="' + k + '"' + (on ? ' aria-pressed="true"' : '') + (dis ? ' disabled' : '') + ' aria-label="' + lab + '">' + ic + (k === 'prev' || k === 'next' ? '' : '<span>' + lab + '</span>') + '</button>';
  let A = null, sig = '', shown = false, raf = 0;
  // plein écran : la barre se cache et revient d'un toucher sur la carte, comme dans une liseuse (Ludwig, 15 déc. 2026)
  let peek = false, peekT = 0, wasFull = false;
  function peekFor(ms) { peek = true; clearTimeout(peekT); peekT = setTimeout(() => { peek = false; sig = ''; soon(); }, ms); sig = ''; soon(); }
  // téléphone couché : barre en colonne fine à droite, toute la hauteur pour le texte (Ludwig, 15 déc. 2026)
  // très petit écran (Flip fermé, ≤ 500 px de haut) aussi : chaque ligne de hauteur compte (audit du 18 déc. 2026)
  const sideMode = () => innerHeight <= 600 && (innerWidth > innerHeight || innerHeight <= 500);
  function render() {
    raf = 0;
    const c = curCard(), a = act(c);
    const has = !!(a && (a.prev || a.next || a.flip || a.full || a.candle || a.chtr));
    if (!has) { if (shown) { shown = false; dock.hidden = true; B.classList.remove('has-dock'); H.classList.remove('dock-side'); H.style.setProperty('--dock-sp', '0px'); H.style.setProperty('--dock-sr', '0px'); refit(); } A = null; sig = ''; wasFull = false; return; }
    A = a;
    const flipped = !a.ro && c.classList.contains('flip');
    const isSc = a.flip && a.flip.classList.contains('cpl-sc');
    const laNow = a.ro ? (a.flip && /LA/.test(a.flip.textContent)) : flipped;
    const fullOn = a.ro ? true : !!(a.full && a.full.getAttribute('aria-pressed') === 'true');
    // chapelet / chemin de croix agrandis : l'en-tête reste, ce n'est pas un plein écran de liseuse ; la barre reste et la carte s'arrête au-dessus (audit du 18 déc. 2026)
    const lis = fullOn && !a.ro;
    if (lis && !wasFull) { wasFull = true; peekFor(2600); return; }   // en entrant en plein écran, la barre se montre un instant puis se cache
    if (!lis && wasFull) { wasFull = false; peek = false; clearTimeout(peekT); [250, 600, 1100].forEach(t => setTimeout(() => { sig = ''; soon(); }, t)); }   // sortie du plein écran : les onglets reviennent en glissant, on se recale sur eux
    const off = lis && !peek, side = sideMode();
    const parts = [
      a.prev ? btn('prev', IC.prev, 'Précédente', false, a.prev.disabled) : '<i class="cd-sp"></i>',
      '<div class="cd-mid">',
      a.flip ? (isSc ? btn('flip', flipped ? IC.tx : IC.sc, flipped ? 'Texte' : 'Partition', false) : btn('flip', IC.tr, a.ro ? (laNow ? 'Français' : 'Latin') : (flipped ? 'Français' : 'Latin'), false)) : '',
      a.chtr ? btn('chtr', IC.tr, c.classList.contains('ch-fr') ? 'Latin' : 'Traduction', c.classList.contains('ch-fr')) : '',
      a.candle ? btn('candle', IC.candle, 'J’ai prié', a.candle.classList.contains('on')) : '',
      a.full ? btn('full', fullOn ? IC.small : IC.full, fullOn ? 'Réduire' : 'Plein écran', fullOn) : '',
      '</div>',
      a.next ? btn('next', IC.next, 'Suivante', false, a.next.disabled) : '<i class="cd-sp"></i>',
      a.label ? '<p class="cd-lab">' + a.label.replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]) + '</p>' : ''
    ].join('');
    // position : juste au-dessus de ce qui est en bas de l'écran (onglets, ou bulle du haut en paysage), sinon au-dessus de la barre du téléphone
    const sb = parseFloat(getComputedStyle(H).paddingBottom) || 0, st = parseFloat(getComputedStyle(H).paddingTop) || 0;
    let low = sb + 10;
    for (const s of ['.tabs', '.top']) { const e = document.querySelector(s); if (!e) continue; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || e.classList.contains('hide') || +cs.opacity < .5) continue;
      const r = e.getBoundingClientRect(); if (!r.height || r.top < innerHeight / 2 || r.top >= innerHeight) continue;
      dock.style.pointerEvents = 'none'; const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); dock.style.pointerEvents = '';   // la barre elle-même est ignorée (sinon, posée sur la place des onglets cachés par une page, elle se gardait cette place : bréviaire)
      if (hit && (e.contains(hit) || hit === e)) low = Math.max(low, innerHeight - r.top + 8); }
    const nsig = parts + '|' + Math.round(low) + '|' + off + '|' + side;
    if (nsig === sig) return; sig = nsig;
    dock.innerHTML = parts;
    dock.classList.toggle('cd-side', side); H.classList.toggle('dock-side', side && !lis);
    dock.classList.toggle('cd-off', off);
    if (side) { dock.style.bottom = 'auto'; dock.style.top = Math.round(st + (innerHeight - st - low) / 2) + 'px'; }
    else { dock.style.top = ''; dock.style.bottom = low + 'px'; }
    if (!shown) { shown = true; dock.hidden = false; B.classList.add('has-dock');
      if (dock.animate && !off && !B.classList.contains('eco') && !matchMedia('(prefers-reduced-motion: reduce)').matches) dock.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.3,.7,.2,1)' }); }
    // place laissée à la carte : rien en plein écran (la barre passe par-dessus quand on la rappelle)
    const lab = dock.querySelector('.cd-lab') ? (innerHeight <= 500 ? 18 : 22) + 10 : 0;   // + 10 : l'étiquette ne se pose pas sur le bord des cartes du paquet (bréviaire, audit du 18 déc. 2026)
    H.style.setProperty('--dock-sp', (lis || side ? 0 : dock.offsetHeight + low + 6 + lab) + 'px');
    H.style.setProperty('--dock-sr', (side && !lis ? dock.offsetWidth + 14 : 0) + 'px');
    refit();
  }
  // plein écran, barre cachée : un toucher sur la carte la fait revenir (sans retourner la carte ni changer de grain)
  let pd = null, swallow = false;
  addEventListener('pointerdown', e => { pd = { x: e.clientX, y: e.clientY, t: Date.now() }; }, true);
  addEventListener('pointerup', e => {
    const d = pd; pd = null;
    if (!shown || !dock.classList.contains('cd-off') || !d) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || Date.now() - d.t > 500) return;
    const c = curCard(); if (!c || !c.contains(e.target) || e.target.closest('button, a, input, select, textarea, summary, label, .chant, .score')) return;
    e.stopPropagation(); swallow = true; setTimeout(() => { swallow = false; }, 450);
    peekFor(4000);
  }, true);
  addEventListener('click', e => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, true);
  let fitT = 0;
  function refit() { clearTimeout(fitT); fitT = setTimeout(() => { try { if (window.msFitNow && document.querySelector('#view .mc-deck')) msFitNow(); if (window.pcDealNow && B.classList.contains('pc-fix')) pcDealNow(); } catch (e) {} }, 60); }
  const soon = () => { if (!raf) raf = requestAnimationFrame(render); };
  dock.addEventListener('click', e => {
    const b = e.target.closest('[data-cd]'); if (!b || !A) return;
    const t = { prev: A.prev, next: A.next, flip: A.flip, chtr: A.chtr, full: A.full, candle: A.candle }[b.dataset.cd];
    if (t && !t.disabled) { t.click(); if (navigator.vibrate && b.dataset.cd !== 'full') try { navigator.vibrate(8); } catch (_) {} }
    if (peek) peekFor(4000);   // on s'en sert : elle reste encore un moment
    sig = ''; setTimeout(soon, 30); setTimeout(soon, 450); setTimeout(soon, 900);
  });
  let tailT = 0;   // nouveau calcul une fois les pages arrivées (leurs animations ne préviennent pas)
  new MutationObserver(() => { soon(); clearTimeout(tailT); tailT = setTimeout(() => { sig = ''; soon(); }, 520); }).observe(B, { attributes: true, attributeFilter: ['class', 'aria-pressed', 'hidden', 'disabled'], subtree: true, childList: true });
  addEventListener('resize', soon); addEventListener('scroll', soon, { passive: true });
  ['touchend', 'animationend', 'transitionend'].forEach(ev => document.addEventListener(ev, () => setTimeout(soon, 60), { passive: true }));
  setTimeout(soon, 800);
})();
