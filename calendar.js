// Calendrier du Missel romain 1962 (rubriques de 1960).
// Logique adaptée de Divinum Officium (occurrence / préséance), données en JSON.
(function (root) {
  'use strict';
  let CAL = null;

  function ydays(d, m, y) { return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5) + 1; }
  function dow(d, m, y) { return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); }
  function leap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function pad(n) { return String(n).padStart(2, '0'); }

  function easter(y) {
    const G = y % 19, C = Math.floor(y / 100);
    const H = (C - Math.floor(C / 4) - Math.floor((8 * C + 13) / 25) + 19 * G + 15) % 30;
    const I = H - Math.floor(H / 28) * (1 - Math.floor(H / 28) * Math.floor(29 / (H + 1)) * Math.floor((21 - G) / 11));
    const J = (y + Math.floor(y / 4) + I + 2 - C + Math.floor(C / 4)) % 7;
    const L = I - J;
    const month = 3 + Math.floor((L + 40) / 44);
    const day = L + 28 - 31 * Math.floor(month / 4);
    return [day, month, y];
  }

  function advent1(y) {
    const xmas = ydays(25, 12, y);
    const xd = dow(25, 12, y) || 7;
    return xmas - xd - 21;
  }

  function getweek(d, m, y) {
    const t = ydays(d, m, y);
    const a1 = advent1(y);
    const christmas = ydays(25, 12, y);
    if (t >= a1) {
      if (t < christmas) {
        const n = 1 + Math.floor((t - a1) / 7);
        if (m === 11 || d < 25) return 'Adv' + n;
      }
      return 'Nat' + d;
    }
    const ordtime = 6 + 7 - dow(6, 1, y);
    if (m === 1 && t < ordtime) return 'Nat' + pad(d);
    const e = easter(y), te = ydays(e[0], e[1], y);
    if (t < te - 63) return 'Epi' + (Math.floor((t - ordtime) / 7) + 1);
    if (t < te - 56) return 'Quadp1';
    if (t < te - 49) return 'Quadp2';
    if (t < te - 42) return 'Quadp3';
    if (t < te) return 'Quad' + (1 + Math.floor((t - (te - 42)) / 7));
    if (t < te + 56) return 'Pasc' + Math.floor((t - te) / 7);
    const n = Math.floor((t - (te + 49)) / 7);
    if (n < 23) return 'Pent' + pad(n);
    const wdist = Math.floor((a1 - t + 6) / 7);
    if (wdist < 2) return 'Pent24';
    if (n === 23) return 'Pent23';
    return 'PentEpi' + (8 - wdist);
  }

  // Quatre-Temps de septembre : mercredi, vendredi, samedi après le 3e dimanche de septembre
  function septEmber(d, m, y) {
    if (m !== 9) return null;
    const first = 1 + ((7 - dow(1, 9, y)) % 7); // premier dimanche de septembre
    const third = first + 14;
    const diff = d - third;
    if (diff === 3) return 'Tempora/093-3';
    if (diff === 5) return 'Tempora/093-5';
    if (diff === 6) return 'Tempora/093-6';
    return null;
  }

  function getSday(m, d, y) {
    if (leap(y) && m === 2) {
      if (d === 24) d = 29; else if (d > 24) d -= 1;
    }
    return pad(m) + '-' + pad(d);
  }

  function transferTable(y) {
    const e = easter(y);
    let em = e[1] * 100 + e[0];
    const letter = (em - 319 + (e[1] === 4 ? 1 : 0)) % 7;
    const L = 'abcdefg';
    const T = CAL.transfers;
    const out = {};
    const isJanFeb = k => /^(01|02-[01]|02-2[01239])/.test(k) || /=(01|02-[01]|02-2[0123])/.test(k);
    function add(name, filter) {
      const t = T[name]; if (!t) return;
      for (const k in t) {
        const line = k + '=' + t[k];
        if (filter === 1 && isJanFeb(line)) continue;
        if (filter === 2 && !/^(01|02-[01]|02-2[01239])/.test(k)) continue;
        out[k] = t[k];
      }
    }
    const isleap = leap(y);
    add(L[letter], isleap ? 1 : 0);
    add(String(em), isleap ? 1 : 0);
    if (isleap) {
      em++; if (em === 332) em = 401;
      add(L[(letter - 6 + 7) % 7], 2);
      add(String(em), 2);
    }
    return out;
  }

  function isTransferedAway(file, tr) {
    const f = file.replace(/^Sancti\//, '');
    if (!f) return false;
    for (const k in tr) {
      const v = tr[k];
      if (!v || /dirge|Hy/i.test(k)) continue;
      if (/Tempora/i.test(v) && !/Epi1-0/i.test(v)) continue;
      if (v.indexOf(k) === 0) continue;
      if (/v\s*$/i.test(v)) continue;
      const vals = v.split('~');
      if (vals[0] === f || (/Tempora/.test(f) && v === f)) return true;
    }
    return false;
  }

  function rankOf(rel) {
    const r = CAL.ranks[rel];
    return r ? r[0] : null; // [title, type, num, commune]
  }
  function info(rel) { return CAL.ranks[rel]; }
  function exists(rel) { return !!CAL.ranks[rel]; }
  function sancti(f) { return /^(Tempora|Commune)\//.test(f) ? f : 'Sancti/' + f.replace(/^\.\.\//, ''); }

  function season(weekname, d, m) {
    if (/^Adv/.test(weekname)) return 'Adventus';
    if (/^Nat/.test(weekname)) return (m === 1 && d >= 6) ? 'Epiphaniae' : 'Nativitatis';
    if (/^Epi/.test(weekname)) return (m === 1 && d <= 13) ? 'Epiphaniae' : 'post Epiphaniam';
    if (/^Quadp/.test(weekname)) return 'Septuagesimae';
    if (/^Quad[56]/.test(weekname)) return 'Passionis';
    if (/^Quad/.test(weekname)) return 'Quadragesimae';
    if (/^Pasc0/.test(weekname)) return 'Octava Paschae';
    if (/^Pasc[1-5]/.test(weekname)) return 'Paschale';
    if (/^Pasc6/.test(weekname)) return 'Ascensionis';
    if (/^Pasc7/.test(weekname)) return 'Octava Pentecostes';
    return 'post Pentecosten';
  }

  function isPaschal(s) { return /Pasch|Ascensionis|Octava Pentecostes/.test(s); }

  function liturgicalColor(title) {
    const t = title || '';
    if (/(?:Beat|Sanct)(?:ae|æ) Mari/.test(t) && !/Vigil/.test(t)) return 'blanc';
    if (/(?:Vigilia Pentecostes|Quattuor Temporum Pentecostes|Decollatione|Martyr|Reliquia)/i.test(t)) return 'rouge';
    if (/(?:Defunctorum|Parasceve|Morte)/i.test(t)) return 'noir';
    if (/^In Vigilia Ascensionis|^In Vigilia Epiphaniæ/.test(t)) return 'blanc';
    if (/^Dominica III Adventus|^Dominica IV in Quadragesima/.test(t)) return 'rose';
    if (/(?:Vigilia|Quattuor|Rogatio|Passion|Palmis|gesim|(?:Majoris )?Hebdomadæ(?: Sanctæ)?|Sabbato Sancto|Dolorum|Ciner|Adventus)/i.test(t) && !/commemoratione|votivum/i.test(t)) return 'violet';
    if (/(?:Conversione|Dedicatione|Cathedra|oann|Pasch|Confessor|Ascensio|Cena)/i.test(t)) return 'blanc';
    if (/(?:Pentecosten(?!.*infra octavam)|Epiphaniam|post octavam)/i.test(t)) return 'vert';
    if (/(?:Pentecostes|Evangel|Innocentium|Sanguinis|Cruc|Apostol)/i.test(t)) return 'rouge';
    if (/(?:heri|cras|Augustis|Septembris|Octobris|Novembris|curr)/i.test(t)) return 'vert';
    return 'blanc';
  }

  function classOf(num, title, file, d, m) {
    if (/^Commune\/C10/.test(file)) return 'IV';
    if (/^Tempora\//.test(file)) {
      if (num >= 6) return 'I';
      if (/Dominica/i.test(title)) return 'II';
      if (/Quatt?uor|Vigilia/i.test(title)) return 'II';
      if (/^Tempora\/Adv/.test(file)) return (m === 12 && d >= 17) ? 'II' : 'III';
      if (/^Tempora\/(Quad\d|Quadp3-[3-6])/.test(file)) return 'III';
      if (num >= 5) return 'II';
      return 'IV';
    }
    if (num >= 6) return 'I';
    if (num >= 5) return 'II';
    if (num >= 2) return 'III';
    return 'IV';
  }

  // Classe 1962 d'un jour du Temps (corrige les rangs "anciens" de certains fichiers)
  function temporalNum(tfile, trank) {
    return trank ? trank[2] : 0;
  }

  // fêtes blanches de Ire classe : affichées en doré (choix de Ludwig).
  // Restent en blanc : Noël, l'octave de Noël (1er janvier), l'Épiphanie et le Jeudi saint.
  function goldIf(color, num, title) {
    const keepWhite = /C(œ|oe|e)na Domini|Nativitat(e|is) Domini|Octav(a|æ|ae) Nativitatis|Epiphani/i.test(title || '');
    return color === 'blanc' && num >= 6 && !keepWhite ? 'or' : color;
  }
  function computeDay(date) {
    const d = date.getDate(), m = date.getMonth() + 1, y = date.getFullYear();
    const wd = dow(d, m, y);
    const weekname = getweek(d, m, y);
    const sday = getSday(m, d, y);
    const tr = transferTable(y);
    const seas = season(weekname, d, m);

    // ---- Temporal
    let tday = 'Tempora/' + weekname + (/^Nat/.test(weekname) ? '' : '-' + wd);
    const se = septEmber(d, m, y);
    if (se) tday = se;
    let tempTransfer = tr[tday] || CAL.tempora[tday] || '';
    let extraTrans = [];
    if (tempTransfer.indexOf('~') >= 0) {
      const parts = tempTransfer.split('~');
      tempTransfer = parts.shift();
      if (/Tempora/i.test(parts[0] || '')) tday = parts.shift();
      extraTrans = parts;
    }
    let tfile = /Tempora/i.test(tempTransfer) ? tempTransfer : tday;

    // ---- Sanctoral transfers for this day
    let transfer = '', transfers = [];
    if (tr[sday]) {
      transfers = tr[sday].split('~').filter(Boolean).map(f => /tempora/i.test(f) ? f : sancti(f));
      transfer = transfers.shift() || '';
    }
    if (/tempora/i.test(transfer)) { tfile = transfer; transfer = transfers.shift() || ''; }
    if (tfile && isTransferedAway(tfile, tr)) tfile = '';
    if (tfile && !exists(tfile)) tfile = '';

    let trank = tfile ? rankOf(tfile) : null;
    if (!trank) { trank = null; }

    // ---- Sanctoral
    const kal = CAL.kal[sday];
    let commemo = kal ? kal.files.map(sancti) : [];
    let sfile = commemo.shift() || '';
    if (/Sancti/.test(transfer)) { sfile = transfer; commemo = transfers; }
    else if (sfile && isTransferedAway(sfile, tr)) sfile = '';
    if (m === 2 && (d === 22 || d === 23) && leap(y)) {
      sfile = /02-23o/.test(sfile) ? '' : (/02-23/.test(sfile) ? 'Sancti/02-23r' : sfile);
      commemo = commemo.filter(f => !/02-23o/.test(f));
    }
    if (sfile && !exists(sfile)) sfile = '';
    let srank = sfile ? rankOf(sfile) : null;

    // Fête mobile placée par le Temps (ex. Christ-Roi)
    if (tempTransfer && !/Tempora/.test(tempTransfer)) {
      const tt = sancti(tempTransfer);
      const ttr = exists(tt) ? rankOf(tt) : null;
      if (ttr) {
        if (!srank || ttr[2] >= srank[2]) { if (sfile) commemo.unshift(sfile); sfile = tt; srank = ttr; }
        else commemo.unshift(tt);
      }
    }

    const tnum = trank ? trank[2] : 0;
    let snum = srank ? srank[2] : 0;
    const tname = trank ? trank[0] || (info(tfile) || [])[1] : '';
    const ttitle = tfile ? (info(tfile)[1] || '') : '';
    const sRule = sfile ? (info(sfile)[3] || []).join('\n') : '';

    // Règles 1960 de suppression
    let dropSaint = false, dropTemp = false;
    if (srank) {
      if ((tnum >= 6 && snum < 6) ||
        (/vigil/i.test(srank.join(' ')) && wd === 0 && m < 12) ||
        (wd === 0 && ((tnum >= 6 && snum < 6) || (tnum >= 5 && snum < 5)))) {
        dropSaint = true;
      } else if ((snum >= 6 && tnum < 6 && !(tnum === 2.1 || tnum === 3.9 || tnum === 4.9 || /Dominica/i.test(ttitle))) ||
        (/Dominica/i.test(ttitle) && tnum <= 5 && snum >= 5 && /Festum Domini/i.test(sRule))) {
        dropTemp = true;
      }
    }
    if (dropSaint) { sfile = ''; srank = null; snum = 0; commemo = []; }

    // Ste Marie le samedi
    let isSatBVM = false;
    if (wd === 6 && tnum < 1.4 && snum < 1.4 && !dropTemp) {
      const c10 = 'Commune/C10' + (/^Adv/.test(weekname) ? 'a' : (m === 1 || (m === 2 && d === 1)) ? 'b' : /^(Epi|Quad)/.test(weekname) ? 'c' : /^Pasc/.test(weekname) ? 'Pasc' : '');
      if (exists(c10)) { isSatBVM = true; tfile = c10; }
    }

    if (/^(Adv|Quad)/.test(weekname) && snum > 6 && !/12-24/.test(sfile)) snum = 6.01;

    let sanctoral = false;
    if (!snum || snum <= 1.1 || isSatBVM) sanctoral = false;
    else if (snum > tnum || dropTemp) sanctoral = true;
    else if (/Dominica/i.test(ttitle)) {
      if (tnum <= 5 && (snum >= 6 || (snum >= 5 && /Festum Domini/i.test(sRule)))) sanctoral = true;
      else if (srank && /Conceptione Immaculata/.test(srank[0] + (info(sfile)[1] || ''))) sanctoral = true;
    } else if (srank && srank[1] === 'Vigilia' && /Adv/.test(weekname) && !/Quatt?uor/.test(ttitle)) sanctoral = true;

    let winner, commemorations = [];
    if (sanctoral) {
      winner = sfile;
      if (tfile && !dropTemp && snum < 7 && tnum >= (snum >= 5 ? 2.1 : 1.5)) commemorations.push(tfile);
      // 1960 : le dimanche est toujours commémoré, même devant une fête de Ire classe
      else if (tfile && wd === 0 && /-0$|-0r$/.test(tfile)) commemorations.push(tfile);
      // fête de IIIe classe : jusqu'à deux commémoraisons (la férie privilégiée puis un saint)
      if (snum < 5 && commemo[0]) commemorations.push(commemo[0]);
      else if (!commemorations.length && commemo[0]) commemorations.push(commemo[0]);
    } else {
      winner = tfile || sfile;
      if (sfile && !dropSaint && winner !== sfile) commemorations.push(sfile);
      commemorations = commemorations.concat(commemo.filter(f => f && f !== winner));
    }
    commemorations = commemorations.filter(f => exists(f) && f !== winner);
    // pas de commémoraison : à la Vigile de Noël, de l'octave de Noël, ni d'un simple jour de férie (« Die … Januarii »)
    if (/12-24/.test(winner)) commemorations = [];
    // fête du Seigneur qui prend la place du dimanche (ex. Christ-Roi) : le dimanche n'est pas commémoré
    if (/Festum Domini/i.test(((info(winner) || [])[3] || []).join(' '))) commemorations = commemorations.filter(f => !/^Tempora\/.*-0r?$/.test(f));
    commemorations = commemorations.filter(f => !/^Tempora\/Nat\d/.test(f) && !/^Feria$/.test((rankOf(f) || [])[1] || ''));
    const wnum = (rankOf(winner) || [0, 0, 0])[2];
    // 1960 : nombre de commémoraisons limité
    if (wnum >= 6) commemorations = commemorations.filter(f => /Tempora\/(Adv\d|Quad\d|093-)/.test(f) || (wd === 0 && /^Tempora\/.*-0r?$/.test(f))).slice(0, 1);
    else if (wnum >= 5 || /^Tempora\/093-|Quattuor/.test(winner + ' ' + ((info(winner) || [])[1] || ''))) commemorations = commemorations.slice(0, 1);
    else commemorations = commemorations.slice(0, 2);
    // une simple commémoraison (rang ≤ 1.1) d'un saint ne se fait pas aux fériés majeures privilégiées
    const winfo = info(winner) || [];
    const wtitle = winfo[1] || '';
    return {
      date: new Date(y, m - 1, d),
      weekname, season: seas, paschal: isPaschal(seas), dow: wd,
      winner, commemorations,
      rank: wnum, classe: classOf(wnum, wtitle, winner, d, m),
      title: wtitle, titleFr: winfo[2] || '',
      color: goldIf(liturgicalColor(wtitle + ' ' + (isSatBVM ? 'Beatæ Mariæ' : '')), wnum, wtitle),
      temporal: tfile, sanctoral: sfile,
      sunday: wd === 0,
    };
  }

  root.Calendar1962 = { init: c => { CAL = c; }, computeDay, easter, getweek, liturgicalColor };
  if (typeof module !== 'undefined') module.exports = root.Calendar1962;
})(typeof window !== 'undefined' ? window : globalThis);

// ====================================================================================================
// Calendrier liturgique moderne (Calendrier romain général, avec les principales fêtes propres à la France)
// Option des réglages (demande de Ludwig) : il ne change que l'affichage du calendrier ; la messe reste celle du missel de 1962.
(function (root) {
  'use strict';
  const W = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const ORD = n => n === 1 ? '1re' : n + 'e', ORDM = n => n === 1 ? '1er' : n + 'e';
  const add = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); return x; };
  const same = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  const diff = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
  const sunOnOrBefore = d => add(d, -d.getDay());
  function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
  const adv1 = y => { const c = new Date(y, 11, 25); return add(c, -(c.getDay() || 7) - 21); };
  // [nom, rang (S solennité, F fête, FS fête du Seigneur, M mémoire, m mémoire facultative), couleur]
  const SANCT = {
    '01-01': ['Sainte Marie, Mère de Dieu', 'S', 'blanc'], '01-02': ['Saint Basile le Grand et saint Grégoire de Nazianze', 'M', 'blanc'], '01-03': ['Le saint Nom de Jésus', 'm', 'blanc'],
    '01-07': ['Saint Raymond de Peñafort', 'm', 'blanc'], '01-13': ['Saint Hilaire', 'm', 'blanc'], '01-17': ['Saint Antoine, abbé', 'M', 'blanc'], '01-20': ['Saint Fabien ou saint Sébastien', 'm', 'rouge'],
    '01-21': ['Sainte Agnès', 'M', 'rouge'], '01-22': ['Saint Vincent', 'm', 'rouge'], '01-24': ['Saint François de Sales', 'M', 'blanc'], '01-25': ['Conversion de saint Paul', 'F', 'blanc'],
    '01-26': ['Saint Timothée et saint Tite', 'M', 'blanc'], '01-27': ['Sainte Angèle Merici', 'm', 'blanc'], '01-28': ['Saint Thomas d’Aquin', 'M', 'blanc'], '01-31': ['Saint Jean Bosco', 'M', 'blanc'],
    '02-02': ['Présentation du Seigneur au Temple', 'FS', 'blanc'], '02-03': ['Saint Blaise ou saint Anschaire', 'm', 'rouge'], '02-05': ['Sainte Agathe', 'M', 'rouge'], '02-06': ['Saint Paul Miki et ses compagnons', 'M', 'rouge'],
    '02-08': ['Saint Jérôme Émilien ou sainte Joséphine Bakhita', 'm', 'blanc'], '02-10': ['Sainte Scholastique', 'M', 'blanc'], '02-11': ['Notre-Dame de Lourdes', 'm', 'blanc'], '02-14': ['Saint Cyrille et saint Méthode, patrons de l’Europe', 'F', 'blanc'],
    '02-17': ['Les sept saints fondateurs des Servites', 'm', 'blanc'], '02-21': ['Saint Pierre Damien', 'm', 'blanc'], '02-22': ['La Chaire de saint Pierre', 'F', 'blanc'], '02-23': ['Saint Polycarpe', 'M', 'rouge'], '02-27': ['Saint Grégoire de Narek', 'm', 'blanc'],
    '03-04': ['Saint Casimir', 'm', 'blanc'], '03-07': ['Sainte Perpétue et sainte Félicité', 'M', 'rouge'], '03-08': ['Saint Jean de Dieu', 'm', 'blanc'], '03-09': ['Sainte Françoise Romaine', 'm', 'blanc'], '03-17': ['Saint Patrick', 'm', 'blanc'],
    '03-18': ['Saint Cyrille de Jérusalem', 'm', 'blanc'], '03-19': ['Saint Joseph, époux de la Vierge Marie', 'S', 'blanc'], '03-23': ['Saint Turibio de Mogrovejo', 'm', 'blanc'], '03-25': ['Annonciation du Seigneur', 'S', 'blanc'],
    '04-02': ['Saint François de Paule', 'm', 'blanc'], '04-04': ['Saint Isidore', 'm', 'blanc'], '04-05': ['Saint Vincent Ferrier', 'm', 'blanc'], '04-07': ['Saint Jean-Baptiste de La Salle', 'M', 'blanc'], '04-11': ['Saint Stanislas', 'M', 'rouge'],
    '04-13': ['Saint Martin Ier', 'm', 'rouge'], '04-21': ['Saint Anselme', 'm', 'blanc'], '04-23': ['Saint Georges ou saint Adalbert', 'm', 'rouge'], '04-24': ['Saint Fidèle de Sigmaringen', 'm', 'rouge'], '04-25': ['Saint Marc, évangéliste', 'F', 'rouge'],
    '04-28': ['Saint Pierre Chanel ou saint Louis-Marie Grignion de Montfort', 'm', 'blanc'], '04-29': ['Sainte Catherine de Sienne, patronne de l’Europe', 'F', 'blanc'], '04-30': ['Saint Pie V', 'm', 'blanc'],
    '05-01': ['Saint Joseph, travailleur', 'm', 'blanc'], '05-02': ['Saint Athanase', 'M', 'blanc'], '05-03': ['Saint Philippe et saint Jacques, apôtres', 'F', 'rouge'], '05-10': ['Saint Jean d’Avila', 'm', 'blanc'],
    '05-12': ['Saint Nérée et saint Achille, ou saint Pancrace', 'm', 'rouge'], '05-13': ['Notre-Dame de Fatima', 'm', 'blanc'], '05-14': ['Saint Matthias, apôtre', 'F', 'rouge'], '05-18': ['Saint Jean Ier', 'm', 'rouge'],
    '05-20': ['Saint Bernardin de Sienne', 'm', 'blanc'], '05-21': ['Saint Christophe Magallanes et ses compagnons', 'm', 'rouge'], '05-22': ['Sainte Rita de Cascia', 'm', 'blanc'], '05-25': ['Saint Bède le Vénérable, saint Grégoire VII ou sainte Marie-Madeleine de Pazzi', 'm', 'blanc'],
    '05-26': ['Saint Philippe Néri', 'M', 'blanc'], '05-27': ['Saint Augustin de Cantorbéry', 'm', 'blanc'], '05-29': ['Saint Paul VI', 'm', 'blanc'], '05-30': ['Sainte Jeanne d’Arc, patronne secondaire de la France', 'M', 'blanc'], '05-31': ['Visitation de la Vierge Marie', 'F', 'blanc'],
    '06-01': ['Saint Justin', 'M', 'rouge'], '06-02': ['Saint Marcellin et saint Pierre', 'm', 'rouge'], '06-03': ['Saint Charles Lwanga et ses compagnons', 'M', 'rouge'], '06-05': ['Saint Boniface', 'M', 'rouge'], '06-06': ['Saint Norbert', 'm', 'blanc'],
    '06-09': ['Saint Éphrem', 'm', 'blanc'], '06-11': ['Saint Barnabé, apôtre', 'M', 'rouge'], '06-13': ['Saint Antoine de Padoue', 'M', 'blanc'], '06-19': ['Saint Romuald', 'm', 'blanc'], '06-21': ['Saint Louis de Gonzague', 'M', 'blanc'],
    '06-22': ['Saint Paulin de Nole, ou saint Jean Fisher et saint Thomas More', 'm', 'blanc'], '06-24': ['Nativité de saint Jean-Baptiste', 'S', 'blanc'], '06-27': ['Saint Cyrille d’Alexandrie', 'm', 'blanc'], '06-28': ['Saint Irénée', 'M', 'rouge'],
    '06-29': ['Saint Pierre et saint Paul, apôtres', 'S', 'rouge'], '06-30': ['Les premiers martyrs de l’Église de Rome', 'm', 'rouge'],
    '07-03': ['Saint Thomas, apôtre', 'F', 'rouge'], '07-04': ['Sainte Élisabeth de Portugal', 'm', 'blanc'], '07-05': ['Saint Antoine-Marie Zaccaria', 'm', 'blanc'], '07-06': ['Sainte Maria Goretti', 'm', 'rouge'], '07-09': ['Saint Augustin Zhao Rong et ses compagnons', 'm', 'rouge'],
    '07-11': ['Saint Benoît, patron de l’Europe', 'F', 'blanc'], '07-13': ['Saint Henri', 'm', 'blanc'], '07-14': ['Saint Camille de Lellis', 'm', 'blanc'], '07-15': ['Saint Bonaventure', 'M', 'blanc'], '07-16': ['Notre-Dame du Mont-Carmel', 'm', 'blanc'],
    '07-20': ['Saint Apollinaire', 'm', 'rouge'], '07-21': ['Saint Laurent de Brindes', 'm', 'blanc'], '07-22': ['Sainte Marie Madeleine', 'F', 'blanc'], '07-23': ['Sainte Brigitte, patronne de l’Europe', 'F', 'blanc'], '07-24': ['Saint Charbel Makhlouf', 'm', 'blanc'],
    '07-25': ['Saint Jacques, apôtre', 'F', 'rouge'], '07-26': ['Saint Joachim et sainte Anne', 'M', 'blanc'], '07-29': ['Sainte Marthe, sainte Marie et saint Lazare', 'M', 'blanc'], '07-30': ['Saint Pierre Chrysologue', 'm', 'blanc'], '07-31': ['Saint Ignace de Loyola', 'M', 'blanc'],
    '08-01': ['Saint Alphonse-Marie de Liguori', 'M', 'blanc'], '08-02': ['Saint Eusèbe de Verceil ou saint Pierre-Julien Eymard', 'm', 'blanc'], '08-04': ['Saint Jean-Marie Vianney, curé d’Ars', 'M', 'blanc'], '08-05': ['Dédicace de la basilique Sainte-Marie-Majeure', 'm', 'blanc'],
    '08-06': ['Transfiguration du Seigneur', 'FS', 'blanc'], '08-07': ['Saint Sixte II et ses compagnons, ou saint Gaétan', 'm', 'rouge'], '08-08': ['Saint Dominique', 'M', 'blanc'], '08-09': ['Sainte Thérèse-Bénédicte de la Croix, patronne de l’Europe', 'F', 'rouge'],
    '08-10': ['Saint Laurent', 'F', 'rouge'], '08-11': ['Sainte Claire', 'M', 'blanc'], '08-12': ['Sainte Jeanne-Françoise de Chantal', 'm', 'blanc'], '08-13': ['Saint Pontien et saint Hippolyte', 'm', 'rouge'], '08-14': ['Saint Maximilien-Marie Kolbe', 'M', 'rouge'],
    '08-15': ['Assomption de la Vierge Marie', 'S', 'blanc'], '08-16': ['Saint Étienne de Hongrie', 'm', 'blanc'], '08-19': ['Saint Jean Eudes', 'm', 'blanc'], '08-20': ['Saint Bernard', 'M', 'blanc'], '08-21': ['Saint Pie X', 'M', 'blanc'], '08-22': ['La Vierge Marie, Reine', 'M', 'blanc'],
    '08-23': ['Sainte Rose de Lima', 'm', 'blanc'], '08-24': ['Saint Barthélemy, apôtre', 'F', 'rouge'], '08-25': ['Saint Louis, roi de France', 'M', 'blanc'], '08-27': ['Sainte Monique', 'M', 'blanc'], '08-28': ['Saint Augustin', 'M', 'blanc'], '08-29': ['Martyre de saint Jean-Baptiste', 'M', 'rouge'],
    '09-03': ['Saint Grégoire le Grand', 'M', 'blanc'], '09-08': ['Nativité de la Vierge Marie', 'F', 'blanc'], '09-09': ['Saint Pierre Claver', 'm', 'blanc'], '09-12': ['Le saint Nom de Marie', 'm', 'blanc'], '09-13': ['Saint Jean Chrysostome', 'M', 'blanc'],
    '09-14': ['La Croix glorieuse', 'FS', 'rouge'], '09-15': ['Notre-Dame des Douleurs', 'M', 'blanc'], '09-16': ['Saint Corneille et saint Cyprien', 'M', 'rouge'], '09-17': ['Saint Robert Bellarmin ou sainte Hildegarde de Bingen', 'm', 'blanc'], '09-19': ['Saint Janvier', 'm', 'rouge'],
    '09-20': ['Saint André Kim Tae-gon, saint Paul Chong Ha-sang et leurs compagnons', 'M', 'rouge'], '09-21': ['Saint Matthieu, apôtre et évangéliste', 'F', 'rouge'], '09-23': ['Saint Pio de Pietrelcina', 'M', 'blanc'], '09-26': ['Saint Côme et saint Damien', 'm', 'rouge'],
    '09-27': ['Saint Vincent de Paul', 'M', 'blanc'], '09-28': ['Saint Venceslas, ou saint Laurent Ruiz et ses compagnons', 'm', 'rouge'], '09-29': ['Saint Michel, saint Gabriel et saint Raphaël, archanges', 'F', 'blanc'], '09-30': ['Saint Jérôme', 'M', 'blanc'],
    '10-01': ['Sainte Thérèse de l’Enfant-Jésus, patronne secondaire de la France', 'M', 'blanc'], '10-02': ['Les saints Anges gardiens', 'M', 'blanc'], '10-04': ['Saint François d’Assise', 'M', 'blanc'], '10-05': ['Sainte Faustine Kowalska', 'm', 'blanc'], '10-06': ['Saint Bruno', 'm', 'blanc'],
    '10-07': ['Notre-Dame du Rosaire', 'M', 'blanc'], '10-09': ['Saint Denis et ses compagnons', 'M', 'rouge'], '10-11': ['Saint Jean XXIII', 'm', 'blanc'], '10-14': ['Saint Calixte Ier', 'm', 'rouge'], '10-15': ['Sainte Thérèse d’Avila', 'M', 'blanc'],
    '10-16': ['Sainte Hedwige ou sainte Marguerite-Marie Alacoque', 'm', 'blanc'], '10-17': ['Saint Ignace d’Antioche', 'M', 'rouge'], '10-18': ['Saint Luc, évangéliste', 'F', 'rouge'], '10-19': ['Saint Jean de Brébeuf, saint Isaac Jogues et leurs compagnons, ou saint Paul de la Croix', 'm', 'rouge'],
    '10-22': ['Saint Jean-Paul II', 'm', 'blanc'], '10-23': ['Saint Jean de Capistran', 'm', 'blanc'], '10-24': ['Saint Antoine-Marie Claret', 'm', 'blanc'], '10-28': ['Saint Simon et saint Jude, apôtres', 'F', 'rouge'],
    '11-01': ['Tous les Saints', 'S', 'blanc'], '11-02': ['Commémoration de tous les fidèles défunts', 'D', 'violet'], '11-03': ['Saint Martin de Porrès', 'm', 'blanc'], '11-04': ['Saint Charles Borromée', 'M', 'blanc'], '11-09': ['Dédicace de la basilique du Latran', 'FS', 'blanc'],
    '11-10': ['Saint Léon le Grand', 'M', 'blanc'], '11-11': ['Saint Martin de Tours', 'M', 'blanc'], '11-12': ['Saint Josaphat', 'M', 'rouge'], '11-15': ['Saint Albert le Grand', 'm', 'blanc'], '11-16': ['Sainte Marguerite d’Écosse ou sainte Gertrude', 'm', 'blanc'],
    '11-17': ['Sainte Élisabeth de Hongrie', 'M', 'blanc'], '11-18': ['Dédicace des basiliques de saint Pierre et de saint Paul', 'm', 'blanc'], '11-21': ['Présentation de la Vierge Marie', 'M', 'blanc'], '11-22': ['Sainte Cécile', 'M', 'rouge'],
    '11-23': ['Saint Clément Ier ou saint Colomban', 'm', 'rouge'], '11-24': ['Saint André Dung-Lac et ses compagnons', 'M', 'rouge'], '11-25': ['Sainte Catherine d’Alexandrie', 'm', 'rouge'], '11-30': ['Saint André, apôtre', 'F', 'rouge'],
    '12-03': ['Saint François Xavier', 'M', 'blanc'], '12-04': ['Saint Jean de Damas', 'm', 'blanc'], '12-06': ['Saint Nicolas', 'm', 'blanc'], '12-07': ['Saint Ambroise', 'M', 'blanc'], '12-08': ['Immaculée Conception de la Vierge Marie', 'S', 'blanc'],
    '12-09': ['Saint Juan Diego', 'm', 'blanc'], '12-10': ['Notre-Dame de Lorette', 'm', 'blanc'], '12-11': ['Saint Damase Ier', 'm', 'blanc'], '12-12': ['Notre-Dame de Guadalupe', 'm', 'blanc'], '12-13': ['Sainte Lucie', 'M', 'rouge'], '12-14': ['Saint Jean de la Croix', 'M', 'blanc'],
    '12-21': ['Saint Pierre Canisius', 'm', 'blanc'], '12-23': ['Saint Jean de Kenty', 'm', 'blanc'], '12-26': ['Saint Étienne, premier martyr', 'F', 'rouge'], '12-27': ['Saint Jean, apôtre et évangéliste', 'F', 'blanc'], '12-28': ['Les saints Innocents', 'F', 'rouge'],
    '12-29': ['Saint Thomas Becket', 'm', 'rouge'], '12-31': ['Saint Sylvestre Ier', 'm', 'blanc'] };
  const RANK = { S: 'Solennité', F: 'Fête', FS: 'Fête', M: 'Mémoire', m: 'Mémoire facultative', D: 'Commémoration' };
  const key = d => String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const yearCache = {};
  // fêtes mobiles et solennités déplacées d'une année civile
  function yearData(y) {
    if (yearCache[y]) return yearCache[y];
    const E = easter(y), mv = {};
    const put = (d, v) => { mv[key(d)] = v; };
    // Épiphanie en France : dimanche entre le 2 et le 8 janvier ; Baptême le dimanche suivant (le lundi si l'Épiphanie tombe le 7 ou le 8)
    let ep = new Date(y, 0, 2); while (ep.getDay() !== 0) ep = add(ep, 1);
    const bap = ep.getDate() >= 7 ? add(ep, 1) : add(ep, 7);
    put(ep, ['Épiphanie du Seigneur', 'S', 'blanc', 1]); put(bap, ['Baptême du Seigneur', 'FS', 'blanc', 2]);
    put(add(E, -46), ['Mercredi des Cendres', 'X', 'violet', 1]);
    put(add(E, -7), ['Dimanche des Rameaux et de la Passion', 'X', 'rouge', 1]);
    put(add(E, -3), ['Jeudi saint', 'X', 'blanc', 1]); put(add(E, -2), ['Vendredi saint', 'X', 'rouge', 1]); put(add(E, -1), ['Samedi saint', 'X', 'violet', 1]);
    put(E, ['Dimanche de Pâques, Résurrection du Seigneur', 'S', 'blanc', 1]); put(add(E, 7), ['Dimanche de la Divine Miséricorde (2e dimanche de Pâques)', 'X', 'blanc', 1]);
    put(add(E, 39), ['Ascension du Seigneur', 'S', 'blanc', 1]); put(add(E, 49), ['Dimanche de Pentecôte', 'S', 'rouge', 1]);
    put(add(E, 50), ['La Bienheureuse Vierge Marie, Mère de l’Église', 'M', 'blanc', 5]);
    put(add(E, 56), ['La Sainte Trinité', 'S', 'blanc', 2]); put(add(E, 63), ['Le Saint-Sacrement du Corps et du Sang du Christ', 'S', 'blanc', 2]);
    put(add(E, 68), ['Le Sacré-Cœur de Jésus', 'S', 'blanc', 2]); put(add(E, 69), ['Le Cœur immaculé de Marie', 'M', 'blanc', 5]);
    const a1 = adv1(y); put(add(a1, -7), ['Notre-Seigneur Jésus-Christ, Roi de l’univers', 'S', 'blanc', 2]);
    put(new Date(y, 11, 25), ['Nativité du Seigneur (Noël)', 'S', 'blanc', 1]);
    // Sainte Famille : dimanche dans l'octave de Noël, sinon le 30 décembre
    let sf = new Date(y, 11, 26); while (sf.getDay() !== 0 && sf.getDate() < 31) sf = add(sf, 1); if (sf.getDay() !== 0) sf = new Date(y, 11, 30);
    put(sf, ['La Sainte Famille de Jésus, Marie et Joseph', 'FS', 'blanc', 2]);
    // solennités empêchées : déplacées
    const moved = {};
    const lvl1 = d => { const k = key(d), m = mv[k]; if (m && m[3] === 1) return true; const t = diff(d, E); if (t >= -6 && t <= 7) return true; if (d.getDay() === 0 && (diff(d, add(E, -46)) > 0 && t < 0 || t > 0 && t <= 49 || d >= a1 && d.getMonth() === 11 && d.getDate() < 25)) return true; return false; };
    // saint Joseph : dans la Semaine sainte → samedi avant les Rameaux ; un dimanche de Carême → lundi
    { let j = new Date(y, 2, 19), t = diff(j, E); if (t >= -7 && t <= -1) j = add(E, -8); else if (j.getDay() === 0) j = add(j, 1); moved['03-19'] = j; }
    // Annonciation : dans la Semaine sainte ou l'octave de Pâques → lundi après le 2e dimanche de Pâques ; un dimanche de Carême → lundi
    { let a = new Date(y, 2, 25), t = diff(a, E); if (t >= -7 && t <= 7) a = add(E, 8); else if (a.getDay() === 0) a = add(a, 1); moved['03-25'] = a; }
    // Immaculée Conception un dimanche de l'Avent → lundi 9 décembre
    { const ic = new Date(y, 11, 8); moved['12-08'] = ic.getDay() === 0 ? add(ic, 1) : ic; }
    // autres solennités du sanctoral tombant un jour de premier rang ou sur une solennité mobile → jour libre suivant
    for (const k of Object.keys(SANCT)) { if (SANCT[k][1] !== 'S' || moved[k]) continue; const [mm, dd] = k.split('-').map(Number); let d = new Date(y, mm - 1, dd);
      if (k === '01-01' || k === '11-01' || k === '08-15' || k === '06-29' && false) { moved[k] = d; continue; }
      while (lvl1(d) || (mv[key(d)] && mv[key(d)][1] === 'S')) d = add(d, 1); moved[k] = d; }
    return (yearCache[y] = { E, mv, moved, a1, ep, bap });
  }
  function computeDay(d0) {
    const d = new Date(d0.getFullYear(), d0.getMonth(), d0.getDate()), y = d.getFullYear(), Y = yearData(y), E = Y.E, t = diff(d, E), dow = d.getDay(), k = key(d);
    const a1 = Y.a1, prevA1 = adv1(y - 1), ash = add(E, -46), pent = add(E, 49);
    const ly = d >= a1 ? y + 1 : y, cyc = ['C', 'A', 'B'][ly % 3], wcyc = ly % 2 === 0 ? 'II' : 'I';
    // temps liturgique
    let season, seasonName, tTitle, color = 'vert', privileged = false, sundayHigh = false;
    const christmasStart = new Date(y, 11, 25);
    if (d >= a1 && d < christmasStart) { season = 'avent'; color = 'violet'; const w = Math.floor(diff(d, a1) / 7) + 1;
      if (dow === 0) { tTitle = ORDM(w) + ' dimanche de l’Avent'; sundayHigh = true; if (w === 3) color = 'rose'; }
      else if (d.getDate() >= 17) { tTitle = W[dow].replace(/^./, c => c.toUpperCase()) + ' ' + d.getDate() + ' décembre (férie de l’Avent)'; privileged = true; }
      else tTitle = W[dow].replace(/^./, c => c.toUpperCase()) + ' de la ' + ORD(w) + ' semaine de l’Avent'; }
    else if (d >= christmasStart || d <= Y.bap) { season = 'noel'; color = 'blanc';
      if (d.getMonth() === 11 && d.getDate() >= 26 || d.getMonth() === 0 && d.getDate() === 1) { tTitle = W[dow].replace(/^./, c => c.toUpperCase()) + ' dans l’octave de Noël'; privileged = true; }
      else if (dow === 0) { tTitle = '2e dimanche après Noël'; }
      else tTitle = W[dow].replace(/^./, c => c.toUpperCase()) + ' du temps de Noël'; }
    else if (d >= ash && d < add(E, -7)) { season = 'careme'; color = 'violet'; privileged = true; const L1 = add(E, -42);
      if (d < L1) tTitle = W[dow].replace(/^./, c => c.toUpperCase()) + ' après les Cendres';
      else { const w = Math.floor(diff(d, L1) / 7) + 1; if (dow === 0) { tTitle = ORDM(w) + ' dimanche de Carême'; sundayHigh = true; if (w === 4) color = 'rose'; } else tTitle = W[dow].replace(/^./, c => c.toUpperCase()) + ' de la ' + ORD(w) + ' semaine de Carême'; } }
    else if (t >= -7 && t < 0) { season = 'semaine-sainte'; color = 'violet'; privileged = true; tTitle = W[dow].replace(/^./, c => c.toUpperCase()) + ' saint'; }
    else if (t >= 0 && t <= 49) { season = 'paques'; color = 'blanc'; const w = Math.floor(t / 7) + 1;
      if (t <= 7) { tTitle = W[dow].replace(/^./, c => c.toUpperCase()) + ' dans l’octave de Pâques'; privileged = true; }
      else if (dow === 0) { tTitle = ORDM(w) + ' dimanche de Pâques'; sundayHigh = true; } else tTitle = W[dow].replace(/^./, c => c.toUpperCase()) + ' de la ' + ORD(w) + ' semaine de Pâques'; }
    else { season = 'ordinaire'; color = 'vert'; let w;
      if (d < ash) w = Math.floor(diff(d, add(Y.bap, Y.bap.getDay() === 1 ? -1 : 0)) / 7) + 1;
      else w = 34 - Math.floor(diff(add(a1, -7), sunOnOrBefore(d)) / 7);
      tTitle = dow === 0 ? ORDM(w) + ' dimanche du temps ordinaire' : W[dow].replace(/^./, c => c.toUpperCase()) + ' de la ' + ORD(w) + ' semaine du temps ordinaire'; }
    // célébration du jour
    const mvd = Y.mv[k];
    let title = tTitle, rank = dow === 0 ? 'Dimanche' : 'Férie', sub = '', c = color;
    const sanctKey = Object.keys(Y.moved).find(x => same(Y.moved[x], d));
    let s = sanctKey ? SANCT[sanctKey] : (SANCT[k] && !(SANCT[k][1] === 'S' && Y.moved[k] && !same(Y.moved[k], d)) ? SANCT[k] : null);
    if (mvd) { title = mvd[0]; rank = RANK[mvd[1]] || (dow === 0 ? 'Dimanche' : 'Jour saint'); c = mvd[2];
      if (mvd[1] === 'M' && s && s[1] !== 'S') sub = 'et ' + s[0]; s = s && s[1] === 'S' && mvd[3] > 1 ? s : null; }
    if (s) { const r = s[1];
      const high = mvd && mvd[3] === 1 || season === 'semaine-sainte' || (t >= 0 && t <= 7) || d.getTime() === ash.getTime();
      if (r === 'S' && !high) { title = s[0]; rank = RANK.S; c = s[2]; sub = ''; }
      else if (r === 'D' && !(mvd && mvd[3] === 1)) { title = s[0]; rank = RANK.D; c = s[2]; }
      else if (r === 'FS' && !high && !sundayHigh && !mvd) { title = s[0]; rank = RANK.F; c = s[2]; }
      else if (r === 'F' && dow !== 0 && !high && !mvd) { title = s[0]; rank = RANK.F; c = s[2]; }
      else if ((r === 'M' || r === 'm') && dow !== 0 && !high && !mvd) {
        if (privileged) sub = 'Commémoration possible : ' + s[0];
        else if (r === 'M') { title = s[0]; rank = RANK.M; c = s[2]; }
        else sub = 'ou ' + s[0] + ' (mémoire facultative)'; } }
    // samedi du temps ordinaire sans mémoire : mémoire facultative de la Vierge Marie
    if (season === 'ordinaire' && dow === 6 && rank === 'Férie' && !sub) sub = 'ou Sainte Marie le samedi (mémoire facultative)';
    // solennités blanches : en doré comme les fêtes de Ire classe du calendrier 1962 (Ludwig) ; Noël, 1er janvier, Épiphanie et Jeudi saint restent blancs
    if (rank === 'Solennité' && c === 'blanc' && !/Nativité du Seigneur|Noël|Mère de Dieu|Épiphanie|Cène du Seigneur|Jeudi saint/i.test(title)) c = 'or';
    return { modern: true, title, rank, sub, color: c, season, cycle: cyc, wcycle: wcyc, sunday: dow === 0, big: rank === 'Solennité' || dow === 0 && sundayHigh };
  }
  root.CalendarModern = { computeDay, easter };
  if (typeof module !== 'undefined') module.exports.CalendarModern = root.CalendarModern;
})(typeof window !== 'undefined' ? window : globalThis);
