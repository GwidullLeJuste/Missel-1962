// Captures de l'application sur tous les formats d'écran demandés par Ludwig (règle de CLAUDE.md).
// Usage : node tools/captures-formats.js [adresse] [dossier] [page] [--rapide]
//   adresse : http://localhost:8765/ par défaut ; page : accueil | messe | prieres | chants (messe par défaut)
//   --rapide : 2 versions (Verre sombre + Classique clair) au lieu des 4 (clair/sombre × Verre/Classique)
// Les téléphones pliants sont imités avec window.viewport.segments (comme Chrome sur ces appareils) :
// « livre » = deux moitiés côte à côte, « mi-plié » = posé sur la table, écran du haut et écran du bas.
const { chromium } = require('playwright');
// économie d'énergie forcée pendant le test (ECO=on node …) ; désactivée par défaut pour des résultats réguliers
const ECO = process.env.ECO === 'on' ? 'on' : 'off';
const args = process.argv.slice(2).filter(a => !a.startsWith('--'));
const URL = args[0] || 'http://localhost:8765/', OUT = args[1] || '.', SECT = args[2] || 'messe';
const QUICK = process.argv.includes('--rapide');
// comme les DOMRect du vrai navigateur : left, top, width, height, right, bottom
const R = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top });
const H2 = (w, h, gap = 0) => [R(0, 0, w, Math.floor((h - gap) / 2)), R(0, Math.ceil((h + gap) / 2), w, Math.floor((h - gap) / 2))];
const V2 = (w, h, gap = 0) => [R(0, 0, Math.floor((w - gap) / 2), h), R(Math.ceil((w + gap) / 2), 0, Math.floor((w - gap) / 2), h)];
const FORMATS = [
  ['telephone-portrait', 390, 844, true],
  ['telephone-paysage', 844, 390, true],
  ['tablette-portrait', 820, 1180, false],
  ['tablette-paysage', 1180, 820, false],
  ['ordinateur', 1440, 900, false],
  ['clapet-petit-ecran', 412, 350, true],            // écran extérieur (ex. Motorola Razr fermé)
  ['clapet-ouvert', 412, 915, true],
  ['clapet-mi-plie', 412, 915, true, H2(412, 915)],  // à moitié plié, posé
  ['fold-petit-ecran', 344, 882, true],              // écran extérieur (ex. Galaxy Z Fold fermé)
  ['fold-ouvert', 884, 1104, true],
  ['fold-livre', 884, 1104, true, V2(884, 1104)],    // tenu comme un livre
  ['fold-mi-plie', 1104, 884, true, H2(1104, 884)],  // à moitié plié, posé
  ['passeport-petit-ecran', 412, 798, true],         // format passeport fermé (écran extérieur large)
  ['passeport-ouvert', 841, 701, true],
  ['passeport-livre', 841, 701, true, V2(841, 701)],
  ['passeport-mi-plie', 701, 841, true, H2(701, 841)],
  ['passeport-tente', 720, 540, true, null, 'folded'], // plié en A (mode tente), un seul écran, en paysage
];
const VERSIONS = QUICK ? [['dark', 'glass'], ['light', 'classic']] : [['light', 'glass'], ['dark', 'glass'], ['light', 'classic'], ['dark', 'classic']];
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const [name, w, h, mob, segs, posture] of FORMATS) for (const [scheme, style] of VERSIONS) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: mob, hasTouch: true, colorScheme: scheme, locale: 'fr-FR', serviceWorkers: 'block' });
    await c.addInitScript(([segs, style, posture, ECO]) => {
      try { localStorage.setItem('missel-guide', '1'); localStorage.setItem('missel-tour', '1'); localStorage.setItem('missel-news', 'zzzz'); localStorage.setItem('missel-eco', ECO); localStorage.setItem('missel-style', style); } catch (e) {}
      if (posture) try { Object.defineProperty(navigator, 'devicePosture', { value: { type: posture, addEventListener() {} }, configurable: true }); } catch (e) {}
      if (segs) try { Object.defineProperty(window, 'viewport', { value: { segments: segs }, configurable: true }); } catch (e) { window.viewport = { segments: segs }; }
    }, [segs || null, style, posture || null, ECO]);
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL, { waitUntil: 'networkidle' }); await p.waitForTimeout(1200);
    await p.evaluate(() => { if (window.tourAbort) window.tourAbort(); }); // pas de bulles de visite sur les captures
    await p.evaluate(s => { const t = document.querySelector('.tabs button[data-sect="' + s + '"]'); if (t) t.click(); }, SECT);
    await p.waitForTimeout(1200);
    const info = await p.evaluate(() => ({ ov: document.documentElement.scrollWidth > innerWidth + 1, fold: ['fold-book', 'fold-tabletop'].find(k => document.documentElement.classList.contains(k)) || '' }));
    const file = `${OUT}/${name}-${scheme}-${style}.png`;
    await p.screenshot({ path: file });
    const ok = !errs.length && !info.ov; if (!ok) bad++;
    console.log((ok ? 'ok   ' : 'PROBL') + ' ' + name.padEnd(22) + scheme.padEnd(6) + style.padEnd(8) + (info.fold ? ' [' + info.fold + ']' : '') + (info.ov ? ' DÉBORDE EN LARGEUR' : '') + (errs.length ? ' ERREUR: ' + errs[0] : ''));
    await c.close();
  }
  await b.close(); console.log(bad ? bad + ' problème(s)' : 'Tous les formats : aucun problème'); process.exit(bad ? 1 : 0);
})();
