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
